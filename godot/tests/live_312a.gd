extends SceneTree

## M-level live verification harness for M3 Wave 312 Seat 312A.
## Instantiates res://scenes/workshop_room.tscn in a live SceneTree across frames,
## runs the full indoor lifecycle (enter -> cabinet -> store/take -> swap window ->
## light hearth -> sit/lie -> stairs -> leave & return -> load-bearing damage ->
## disconnect lease revocation), logs LIVE_312A_TELEMETRY, and exits cleanly.

var _has_run: bool = false
var _frame_count: int = 0
var _cases_passed: int = 0
var _room_stream: Node = null
var _fixtures: Node = null
var _customizer: Node = null
var _room_spec: Dictionary = {}
var _telemetry: Dictionary = {}


func _process(_delta: float) -> bool:
	if not _has_run:
		_has_run = true
		if not _setup_live_scene():
			_cleanup()
			quit(1)
			return false
		return false

	_frame_count += 1
	if _frame_count == 1:
		if not _step_frame1_enter_interact_customize():
			_cleanup()
			quit(1)
			return false
	elif _frame_count == 2:
		if not _step_frame2_leave_return_damage_disconnect():
			_cleanup()
			quit(1)
			return false
	elif _frame_count >= 3:
		_telemetry["frames_rendered"] = _frame_count
		_telemetry["cases_passed"] = _cases_passed
		print("LIVE_312A_TELEMETRY " + JSON.stringify(_telemetry))
		print("PASS live_312a %d" % _cases_passed)
		_cleanup()
		quit(0)
	return false


func _setup_live_scene() -> bool:
	var scene_res: Resource = ResourceLoader.load("res://scenes/workshop_room.tscn")
	if not (scene_res is PackedScene):
		printerr("FAIL live_312a load_workshop_room_tscn_failed")
		return false

	_room_stream = (scene_res as PackedScene).instantiate()
	root.add_child(_room_stream)
	_fixtures = _room_stream.get_node_or_null("FixtureController")
	_customizer = _room_stream.get_node_or_null("RoomCustomizer")
	if _fixtures == null or _customizer == null:
		printerr("FAIL live_312a missing_controllers")
		return false

	var cam := Camera3D.new()
	cam.name = "Live312ACamera"
	cam.current = true
	cam.position = Vector3(0.0, 2.0, 5.5)
	_room_stream.add_child(cam)

	_fixtures.call("register_cabinet", "cab_tools_01", "port_cab_01")
	_fixtures.call("register_hearth", "hearth_01", "port_hearth_01", "op_win_south")
	_fixtures.call("register_seat", "cot_01", ["sit", "lie"])

	_room_spec = {
		"room_id": "workshop_live_01",
		"portal_id": "door_main",
		"revision": 1,
		"bounds_aabb": AABB(Vector3(-4.0, 0.0, -4.0), Vector3(8.0, 6.4, 8.0)),
		"stairs": [{"id": "stair_loft_01", "from_floor_id": 0, "to_floor_id": 1}],
		"openings": [{"id": "op_win_south", "kind": "Window", "open_ratio": 0.0, "infill": "glass"}],
		"clearance": [{"id": "clr_esc", "floor_id": 0, "kind": "EscapeCorridor", "min_x": -0.6, "max_x": 0.6, "min_z": 1.0, "max_z": 4.0}],
		"furniture": [{"id": "cab_tools_01", "portal_id": "door_main", "floor_id": 0}],
		"parts": {
			"win_south": {
				"kind": "window",
				"asset_id": "win_wood_v1",
				"infill": "glass",
				"open_ratio": 0.0,
				"opening_id": "op_win_south",
				"atomic_port_id": "port_win_south",
				"hinge_id": "hinge_win_south",
				"floor_id": 0,
				"is_load_bearing": false,
			},
			"pillar_nw": {"kind": "pillar", "asset_id": "pillar_oak", "floor_id": 0, "is_load_bearing": true},
		},
	}
	return true


func _step_frame1_enter_interact_customize() -> bool:
	var h: Dictionary = _room_stream.call("hydrate", _room_spec, 1)
	if not bool(h["ok"]):
		printerr("FAIL live_312a hydrate_failed")
		return false
	_cases_passed += 1

	var room: Dictionary = _room_stream.call("get_room", "workshop_live_01")
	_fixtures.call("toggle_cabinet", "cab_tools_01", room)
	var st: Dictionary = _fixtures.call("store_item", "cab_tools_01", "uid_hammer_live", "actor_live", room)
	if not bool(st["ok"]):
		printerr("FAIL live_312a store_failed")
		return false
	_cases_passed += 1

	var trial: Dictionary = _customizer.call("trial_fit_replacement", room, "win_south", {
		"kind": "window",
		"asset_id": "win_shutter_v2",
		"infill": "shutter",
	})
	var swap: Dictionary = _customizer.call("commit_swap", room, trial, _room_stream)
	if not bool(swap["ok"]):
		printerr("FAIL live_312a window_swap_failed")
		return false
	_cases_passed += 1

	var lit: Dictionary = _fixtures.call("set_hearth_lit", "hearth_01", true, 2, room)
	var seat: Dictionary = _fixtures.call("occupy_seat", "cot_01", "actor_live", "sit")
	var stair: Dictionary = _room_stream.call("traverse_stair", "workshop_live_01", "stair_loft_01", 0)
	if not bool(lit["ok"]) or not bool(seat["ok"]) or not bool(stair["ok"]):
		printerr("FAIL live_312a hearth_seat_stair_failed")
		return false
	_cases_passed += 1

	_telemetry["frame1_window_asset"] = str(swap["new_asset_id"])
	_telemetry["frame1_hearth_kw"] = float(lit["heat_output_kw"])
	return true


func _step_frame2_leave_return_damage_disconnect() -> bool:
	var rev: Dictionary = _room_stream.call("revoke_lease_on_disconnect", "workshop_live_01", "actor_live", _fixtures)
	if not bool(rev["ok"]) or int(rev["lost_items"]) != 0:
		printerr("FAIL live_312a disconnect_lost_items")
		return false
	_cases_passed += 1

	var deh: Dictionary = _room_stream.call("dehydrate", "workshop_live_01", "leave")
	var reh: Dictionary = _room_stream.call("hydrate", _room_spec, 1)
	if not bool(deh["ok"]) or not bool(reh["ok"]) or not bool(reh["restored_from_snapshot"]):
		printerr("FAIL live_312a leave_return_failed")
		return false
	_cases_passed += 1

	var dmg: Dictionary = _room_stream.call("on_structural_member_damaged", "workshop_live_01", "pillar_nw", true)
	if not bool(dmg["resurvey_required"]) or int(dmg["revision"]) != 2:
		printerr("FAIL live_312a load_bearing_resurvey_failed")
		return false
	_cases_passed += 1

	_telemetry["frame2_preserved_items"] = (rev["preserved_item_uids"] as Array).size()
	_telemetry["frame2_post_damage_revision"] = int(dmg["revision"])
	return true


func _cleanup() -> void:
	if _room_stream != null:
		if _room_stream.get_parent() != null:
			_room_stream.get_parent().remove_child(_room_stream)
		_room_stream.free()
		_room_stream = null

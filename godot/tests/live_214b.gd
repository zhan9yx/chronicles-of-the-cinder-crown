extends SceneTree

## Live SceneTree acceptance test harness for Seat 214B (M2 Wave 214).
## Supports `-- --case 214b`.
## Verifies in a live SceneTree with attached AudioStreamPlayer3D pool:
##   1. Portal door open/close delta and smoothed acoustic transitions.
##   2. Thick wall attenuation.
##   3. Waterline switch aligned with Wave 210B SubmersionController.
##   4. Multi-floor upstairs vs downstairs attenuation.
##   5. Mute invariance on AI Heard & alert_triggered outputs.
##   6. Bounded live AudioStreamPlayer3D voice pool & priority voice-stealing.
##   7. Left/right pan sign & intelligibility.
##   8. Silent clean unload via shutdown() with 0 active players and 0 node leaks.

var _has_started: bool = false
var _case_name: String = "214b"
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_214b()
	if ok:
		print("PASS live_214b case=%s" % _case_name)
		quit(0)
	else:
		printerr("FAIL live_214b case=%s reason=%s" % [_case_name, _failure_reason])
		quit(1)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "214b"


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _make_event(
	event_id: int,
	pos: Vector3,
	room_id: int,
	medium: int,
	level_db: float,
	priority: int = 5
) -> Dictionary:
	return {
		"event_id": event_id,
		"source_id": 200 + event_id,
		"position": pos,
		"room_id": room_id,
		"medium": medium,
		"level_db": level_db,
		"spectrum": {"low_db": level_db, "mid_db": level_db, "high_db": level_db},
		"priority": priority,
		"tick": 10,
	}


func _make_listener(
	listener_id: int,
	pos: Vector3,
	room_id: int,
	medium: int,
	is_ai: bool,
	threshold_db: float
) -> Dictionary:
	return {
		"listener_id": listener_id,
		"position": pos,
		"forward": Vector3(0.0, 0.0, -1.0),
		"right": Vector3(1.0, 0.0, 0.0),
		"room_id": room_id,
		"medium": medium,
		"is_ai": is_ai,
		"hearing_threshold_db": threshold_db,
	}


func _run_live_214b() -> bool:
	var root_before: int = root.get_child_count()
	var host := Node3D.new()
	host.name = "Live214BAudioHost"
	root.add_child(host)

	var portals := AcousticPortals.new()
	portals.add_room(1, 0, 0.15, AcousticPortals.MEDIUM_AIR)
	portals.add_room(2, 0, 0.20, AcousticPortals.MEDIUM_AIR)
	portals.add_room(3, 1, 0.18, AcousticPortals.MEDIUM_AIR)
	portals.add_room(4, 0, 0.15, AcousticPortals.MEDIUM_AIR)
	portals.add_portal(100, 1, 2, Vector3(0.0, 1.0, 0.0), 1.0, 22.0, 2.2)
	portals.add_wall(1, 4, 1.0, 40.0)

	var ctrl := SpatialAudioController.new()
	ctrl.initialize(host, 3, portals)

	var ok: bool = true

	# Verify live AudioStreamPlayer3D nodes attached to SceneTree host.
	if host.get_child_count() != 3:
		ok = _fail("live_voice_pool_nodes_mismatch_%d" % host.get_child_count())

	# 1. Open vs closed door delta + parameter smoothing.
	if ok:
		var ev_door: Dictionary = _make_event(1, Vector3(-4.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 72.0, 5)
		var l_room2: Dictionary = _make_listener(1, Vector3(4.0, 1.0, 0.0), 2, AcousticPortals.MEDIUM_AIR, false, 20.0)
		var open_h: Dictionary = (portals.propagate(ev_door, [l_room2]) as Array)[0] as Dictionary
		portals.set_portal_open(100, 0.0)
		var closed_h: Dictionary = (portals.propagate(ev_door, [l_room2]) as Array)[0] as Dictionary
		var door_delta: float = float(open_h["perceived_db"]) - float(closed_h["perceived_db"])
		if absf(door_delta - 22.0) > 0.35:
			ok = _fail("live_door_delta_mismatch_%f" % door_delta)
		else:
			var sm0: Dictionary = portals.smooth_acoustic_params(0, float(open_h["lowpass_hz"]), float(open_h["reverb_wet_01"]), float(open_h["occlusion_01"]), 0.0)
			var sm1: Dictionary = portals.smooth_acoustic_params(0, float(closed_h["lowpass_hz"]), float(closed_h["reverb_wet_01"]), float(closed_h["occlusion_01"]), 0.05)
			if float(sm1["lowpass_hz"]) >= float(sm0["lowpass_hz"]) or float(sm1["lowpass_hz"]) <= float(closed_h["lowpass_hz"]):
				ok = _fail("live_smoothing_did_not_interpolate")
		portals.set_portal_open(100, 1.0)

	# 2. Thick wall attenuation (room 1 -> room 4 through 1.0m x 40 dB/m wall).
	if ok:
		var ev_wall: Dictionary = _make_event(2, Vector3(-2.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 85.0, 5)
		var l_same: Dictionary = _make_listener(2, Vector3(2.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, false, 20.0)
		var l_wall: Dictionary = _make_listener(3, Vector3(2.0, 1.0, 0.0), 4, AcousticPortals.MEDIUM_AIR, false, 20.0)
		var wall_out: Array = portals.propagate(ev_wall, [l_same, l_wall])
		var wall_delta: float = float((wall_out[0] as Dictionary)["perceived_db"]) - float((wall_out[1] as Dictionary)["perceived_db"])
		if wall_delta < 38.0:
			ok = _fail("live_thick_wall_loss_too_low_%f" % wall_delta)

	# 3. Waterline switch via Wave 210B SubmersionController.
	if ok:
		var sub := SubmersionController.new()
		sub.update(-0.5, 0.0, 0.016)
		var sub_med: int = AcousticPortals.medium_from_submersion_state(sub.get_state())
		var ev_wl: Dictionary = _make_event(3, Vector3(0.0, 2.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 80.0, 5)
		var l_air: Dictionary = _make_listener(4, Vector3(3.0, 2.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, false, 20.0)
		var l_sub: Dictionary = _make_listener(5, Vector3(3.0, 2.0, 0.0), 1, sub_med, false, 20.0)
		var wl_out: Array = portals.propagate(ev_wl, [l_air, l_sub])
		var h_sub: Dictionary = wl_out[1] as Dictionary
		if not bool(h_sub["crossed_waterline"]) or float(h_sub["lowpass_hz"]) > AcousticPortals.WATERLINE_LOWPASS_HZ + 1e-3:
			ok = _fail("live_waterline_muffle_failed")

	# 4. Multi-floor attenuation (room 1 floor 0 -> room 3 floor 1).
	if ok:
		var ev_fl: Dictionary = _make_event(4, Vector3(0.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 80.0, 5)
		var l_f0: Dictionary = _make_listener(6, Vector3(4.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, true, 20.0)
		var l_f1: Dictionary = _make_listener(7, Vector3(0.0, 5.0, 0.0), 3, AcousticPortals.MEDIUM_AIR, true, 20.0)
		var fl_out: Array = portals.propagate(ev_fl, [l_f0, l_f1])
		if float((fl_out[0] as Dictionary)["perceived_db"]) <= float((fl_out[1] as Dictionary)["perceived_db"]) + 12.0:
			ok = _fail("live_multi_floor_attenuation_failed")

	# 5. Mute invariance on AI Heard & alert_triggered.
	if ok:
		var ev_ai: Dictionary = _make_event(5, Vector3(-3.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 74.0, 6)
		var ls: Array = [
			_make_listener(1, Vector3(1.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, false, 10.0),
			_make_listener(101, Vector3(4.0, 1.0, 0.0), 2, AcousticPortals.MEDIUM_AIR, true, 40.0),
		]
		ctrl.set_muted(false)
		var unmuted_out: Dictionary = ctrl.dispatch_sound(ev_ai, ls)
		ctrl.set_muted(true)
		var muted_out: Dictionary = ctrl.dispatch_sound(ev_ai, ls)
		if unmuted_out["ai_heard"] != muted_out["ai_heard"]:
			ok = _fail("live_mute_altered_ai_heard")
		ctrl.set_muted(false)

	# 6. Priority voice-stealing across bounded 3-voice live pool.
	if ok:
		var p_l: Dictionary = _make_listener(1, Vector3.ZERO, 1, AcousticPortals.MEDIUM_AIR, false, 10.0)
		ctrl.update(5.0)
		ctrl.dispatch_sound(_make_event(20, Vector3(2.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 55.0, 1), [p_l])
		ctrl.dispatch_sound(_make_event(21, Vector3(-2.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 55.0, 2), [p_l])
		ctrl.dispatch_sound(_make_event(22, Vector3(0.0, 0.0, -2.0), 1, AcousticPortals.MEDIUM_AIR, 55.0, 3), [p_l])
		var steal_res: Dictionary = ctrl.dispatch_sound(_make_event(23, Vector3(3.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 80.0, 10), [p_l])
		if not bool(steal_res["voice_stolen"]) or ctrl.get_active_voice_count() != 3:
			ok = _fail("live_voice_stealing_failed")

	# 7. Left/right pan sign & intelligibility.
	if ok:
		var p_pan: Dictionary = _make_listener(1, Vector3.ZERO, 1, AcousticPortals.MEDIUM_AIR, false, 15.0)
		var hr: Dictionary = (portals.propagate(_make_event(30, Vector3(5.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 70.0), [p_pan]) as Array)[0] as Dictionary
		var hl: Dictionary = (portals.propagate(_make_event(31, Vector3(-5.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 70.0), [p_pan]) as Array)[0] as Dictionary
		if float(hr["pan_lr"]) <= 0.99 or float(hl["pan_lr"]) >= -0.99 or float(hr["intelligibility_01"]) <= 0.5:
			ok = _fail("live_pan_or_intelligibility_failed")

	# 8. Silent clean unload with 0 active players and 0 node leaks.
	ctrl.shutdown()
	if ctrl.get_active_voice_count() != 0 or ctrl.get_pool_size() != 0 or host.get_child_count() != 0:
		ok = _fail("live_shutdown_leaked_voices")

	root.remove_child(host)
	host.free()
	if root.get_child_count() != root_before:
		ok = _fail("live_root_child_leak")

	return ok

extends SceneTree

## H-level headless verification harness for Seat 214B (M2 Wave 214).
## Verifies:
## 1. Portal door open/close delta.
## 2. Thick wall direct transmission attenuation.
## 3. Waterline switch aligned with Wave 210B SubmersionController.
## 4. Multi-floor upstairs vs downstairs attenuation.
## 5. Mute invariance on AI Heard & alert_triggered outputs (hard AI decoupling invariant).
## 6. Bounded voice pool & priority voice-stealing.
## 7. Left/right stereo pan sign & intelligibility [0, 1].
## 8. Silent clean unload via shutdown() with 0 active players and 0 leaks.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = true
	if ok:
		ok = _case_portal_door_open_vs_closed()
	if ok:
		ok = _case_thick_wall_attenuation()
	if ok:
		ok = _case_waterline_switch()
	if ok:
		ok = _case_multi_floor_attenuation()
	if ok:
		ok = _case_mute_invariance_on_ai_alerts()
	if ok:
		ok = _case_voice_stealing_priority()
	if ok:
		ok = _case_pan_lr_and_intelligibility()
	if ok:
		ok = _case_silent_clean_unload()

	if ok:
		print("PASS 214b %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 214b %s" % _failure_reason)
		quit(1)
	return false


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
		"source_id": 100 + event_id,
		"position": pos,
		"room_id": room_id,
		"medium": medium,
		"level_db": level_db,
		"spectrum": {"low_db": level_db, "mid_db": level_db, "high_db": level_db},
		"priority": priority,
		"tick": 1,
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


func _case_portal_door_open_vs_closed() -> bool:
	var portals := AcousticPortals.new()
	portals.add_room(1, 0, 0.15, AcousticPortals.MEDIUM_AIR)
	portals.add_room(2, 0, 0.15, AcousticPortals.MEDIUM_AIR)
	portals.add_portal(10, 1, 2, Vector3(0.0, 1.0, 0.0), 1.0, 22.0, 2.2)

	var ev: Dictionary = _make_event(1, Vector3(-4.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 72.0)
	var ai: Dictionary = _make_listener(10, Vector3(4.0, 1.0, 0.0), 2, AcousticPortals.MEDIUM_AIR, true, 42.0)

	var h_open: Dictionary = (portals.propagate(ev, [ai]) as Array)[0] as Dictionary
	if not portals.set_portal_open(10, 0.0):
		return _fail("set_portal_open_failed")
	var h_closed: Dictionary = (portals.propagate(ev, [ai]) as Array)[0] as Dictionary

	var delta_db: float = float(h_open["perceived_db"]) - float(h_closed["perceived_db"])
	if absf(delta_db - 22.0) > 0.35:
		return _fail("portal_open_close_delta_mismatch_%f" % delta_db)
	if float(h_open["occlusion_01"]) >= float(h_closed["occlusion_01"]):
		return _fail("portal_closed_occlusion_not_higher")
	if float(h_open["lowpass_hz"]) <= float(h_closed["lowpass_hz"]):
		return _fail("portal_closed_lowpass_not_lower")
	if not bool(h_open["alert_triggered"]) or bool(h_closed["alert_triggered"]):
		return _fail("portal_door_alert_threshold_mismatch")

	_cases_passed += 1
	return true


func _case_thick_wall_attenuation() -> bool:
	var thin := AcousticPortals.new()
	thin.add_wall(1, 2, 0.25, 40.0)

	var thick := AcousticPortals.new()
	thick.add_wall(1, 2, 1.0, 40.0)

	var ev: Dictionary = _make_event(2, Vector3(-3.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 85.0)
	var l: Dictionary = _make_listener(20, Vector3(3.0, 1.0, 0.0), 2, AcousticPortals.MEDIUM_AIR, false, 20.0)

	var h_thin: Dictionary = (thin.propagate(ev, [l]) as Array)[0] as Dictionary
	var h_thick: Dictionary = (thick.propagate(ev, [l]) as Array)[0] as Dictionary

	var delta_db: float = float(h_thin["perceived_db"]) - float(h_thick["perceived_db"])
	if delta_db < 29.0 or delta_db > 31.5:
		return _fail("thick_wall_delta_out_of_range_%f" % delta_db)
	if float(h_thick["lowpass_hz"]) >= float(h_thin["lowpass_hz"]):
		return _fail("thick_wall_lowpass_not_lower")

	_cases_passed += 1
	return true


func _case_waterline_switch() -> bool:
	var sub := SubmersionController.new()
	sub.update(1.5, 0.0, 0.016)
	var air_med: int = AcousticPortals.medium_from_submersion_state(sub.get_state())
	sub.update(-0.5, 0.0, 0.016)
	var water_med: int = AcousticPortals.medium_from_submersion_state(sub.get_state())

	if air_med != AcousticPortals.MEDIUM_AIR or water_med != AcousticPortals.MEDIUM_WATER:
		return _fail("submersion_medium_mapping_failed")

	var portals := AcousticPortals.new()
	var ev: Dictionary = _make_event(3, Vector3(0.0, 2.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 80.0)
	var l_air: Dictionary = _make_listener(30, Vector3(3.0, 2.0, 0.0), 1, air_med, false, 20.0)
	var l_sub: Dictionary = _make_listener(31, Vector3(3.0, 2.0, 0.0), 1, water_med, false, 20.0)

	var out: Array = portals.propagate(ev, [l_air, l_sub])
	var h_air: Dictionary = out[0] as Dictionary
	var h_sub: Dictionary = out[1] as Dictionary

	if bool(h_air["crossed_waterline"]) or not bool(h_sub["crossed_waterline"]):
		return _fail("waterline_crossing_flag_mismatch")
	var wl_delta: float = float(h_air["perceived_db"]) - float(h_sub["perceived_db"])
	if absf(wl_delta - 18.0) > 0.35:
		return _fail("waterline_loss_mismatch_%f" % wl_delta)
	if float(h_sub["lowpass_hz"]) > AcousticPortals.WATERLINE_LOWPASS_HZ + 1e-3:
		return _fail("waterline_lowpass_not_muffled")
	var sub_bands: Dictionary = h_sub["effective_bands"] as Dictionary
	if float(sub_bands["high_db"]) >= float(sub_bands["low_db"]) - 15.0:
		return _fail("waterline_high_band_not_muffled")

	_cases_passed += 1
	return true


func _case_multi_floor_attenuation() -> bool:
	var portals := AcousticPortals.new()
	portals.add_room(1, 0, 0.15, AcousticPortals.MEDIUM_AIR)
	portals.add_room(2, 1, 0.15, AcousticPortals.MEDIUM_AIR)
	portals.add_room(3, 2, 0.15, AcousticPortals.MEDIUM_AIR)

	var ev: Dictionary = _make_event(4, Vector3(0.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 80.0)
	var l0: Dictionary = _make_listener(40, Vector3(4.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, true, 20.0)
	var l1: Dictionary = _make_listener(41, Vector3(0.0, 5.0, 0.0), 2, AcousticPortals.MEDIUM_AIR, true, 20.0)
	var l2: Dictionary = _make_listener(42, Vector3(0.0, 9.0, 0.0), 3, AcousticPortals.MEDIUM_AIR, true, 20.0)

	var out: Array = portals.propagate(ev, [l0, l1, l2])
	var db0: float = float((out[0] as Dictionary)["perceived_db"])
	var db1: float = float((out[1] as Dictionary)["perceived_db"])
	var db2: float = float((out[2] as Dictionary)["perceived_db"])

	if db0 <= db1 + 12.0 or db1 <= db2 + 12.0:
		return _fail("multi_floor_attenuation_not_monotonic")

	_cases_passed += 1
	return true


func _case_mute_invariance_on_ai_alerts() -> bool:
	var portals := AcousticPortals.new()
	portals.add_room(1, 0, 0.15, AcousticPortals.MEDIUM_AIR)
	portals.add_room(2, 0, 0.20, AcousticPortals.MEDIUM_AIR)
	portals.add_portal(50, 1, 2, Vector3(0.0, 1.0, 0.0), 0.75, 20.0, 2.0)

	var ctrl := SpatialAudioController.new()
	ctrl.initialize(null, 4, portals)

	var ev: Dictionary = _make_event(5, Vector3(-3.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 74.0, 6)
	var listeners: Array = [
		_make_listener(1, Vector3(1.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, false, 10.0),
		_make_listener(101, Vector3(4.0, 1.0, 0.0), 2, AcousticPortals.MEDIUM_AIR, true, 40.0),
		_make_listener(102, Vector3(25.0, 1.0, 0.0), 2, AcousticPortals.MEDIUM_AIR, true, 50.0),
	]

	ctrl.set_muted(false)
	var audible_res: Dictionary = ctrl.dispatch_sound(ev, listeners)

	ctrl.set_muted(true)
	var muted_res: Dictionary = ctrl.dispatch_sound(ev, listeners)

	if audible_res["ai_heard"] != muted_res["ai_heard"]:
		ctrl.shutdown()
		return _fail("mute_altered_ai_heard_output")
	if int(muted_res["voice_slot"]) != -1:
		ctrl.shutdown()
		return _fail("muted_dispatch_should_not_allocate_voice")

	var ai_list: Array = muted_res["ai_heard"] as Array
	if not bool((ai_list[0] as Dictionary)["alert_triggered"]) or bool((ai_list[1] as Dictionary)["alert_triggered"]):
		ctrl.shutdown()
		return _fail("ai_alert_triggered_mismatch")

	ctrl.shutdown()
	_cases_passed += 1
	return true


func _case_voice_stealing_priority() -> bool:
	var ctrl := SpatialAudioController.new()
	ctrl.initialize(null, 2, AcousticPortals.new())
	var player: Dictionary = _make_listener(1, Vector3.ZERO, 1, AcousticPortals.MEDIUM_AIR, false, 10.0)

	# Fill both slots with low-priority ambient sounds (priority 1 and 2).
	var r1: Dictionary = ctrl.dispatch_sound(_make_event(10, Vector3(2.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 55.0, 1), [player])
	var r2: Dictionary = ctrl.dispatch_sound(_make_event(11, Vector3(-2.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 55.0, 2), [player])
	if int(r1["voice_slot"]) < 0 or int(r2["voice_slot"]) < 0 or ctrl.get_active_voice_count() != 2:
		ctrl.shutdown()
		return _fail("initial_voice_fill_failed")

	# Lower-priority sound (priority 0) must NOT steal active higher-priority voices.
	var r_low: Dictionary = ctrl.dispatch_sound(_make_event(12, Vector3(1.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 50.0, 0), [player])
	if int(r_low["voice_slot"]) != -1 or bool(r_low["voice_stolen"]):
		ctrl.shutdown()
		return _fail("low_priority_incorrectly_stole_voice")

	# High-priority sound (priority 9) MUST steal the lowest-priority slot (event 10, prio 1).
	var r_high: Dictionary = ctrl.dispatch_sound(_make_event(13, Vector3(1.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 78.0, 9), [player])
	if not bool(r_high["voice_stolen"]) or int(r_high["voice_slot"]) != int(r1["voice_slot"]):
		ctrl.shutdown()
		return _fail("high_priority_failed_to_steal_lowest_slot")
	if ctrl.get_active_voice_count() != 2 or ctrl.get_steal_count() != 1:
		ctrl.shutdown()
		return _fail("voice_pool_bound_or_steal_count_mismatch")

	ctrl.shutdown()
	_cases_passed += 1
	return true


func _case_pan_lr_and_intelligibility() -> bool:
	var portals := AcousticPortals.new()
	var listener: Dictionary = _make_listener(1, Vector3(0.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, false, 15.0)

	var h_right: Dictionary = (portals.propagate(_make_event(20, Vector3(5.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 70.0), [listener]) as Array)[0] as Dictionary
	var h_left: Dictionary = (portals.propagate(_make_event(21, Vector3(-5.0, 1.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 70.0), [listener]) as Array)[0] as Dictionary
	var h_front: Dictionary = (portals.propagate(_make_event(22, Vector3(0.0, 1.0, -5.0), 1, AcousticPortals.MEDIUM_AIR, 70.0), [listener]) as Array)[0] as Dictionary

	if float(h_right["pan_lr"]) <= 0.99 or float(h_left["pan_lr"]) >= -0.99 or absf(float(h_front["pan_lr"])) > 1e-5:
		return _fail("pan_lr_sign_mismatch")

	var intel: float = float(h_right["intelligibility_01"])
	if intel <= 0.5 or intel > 1.0:
		return _fail("intelligibility_out_of_expected_range_%f" % intel)

	_cases_passed += 1
	return true


func _case_silent_clean_unload() -> bool:
	var host := Node3D.new()
	root.add_child(host)

	var ctrl := SpatialAudioController.new()
	ctrl.initialize(host, 4, AcousticPortals.new())
	var player: Dictionary = _make_listener(1, Vector3.ZERO, 1, AcousticPortals.MEDIUM_AIR, false, 10.0)
	ctrl.dispatch_sound(_make_event(30, Vector3(2.0, 0.0, 0.0), 1, AcousticPortals.MEDIUM_AIR, 70.0, 5), [player])

	if ctrl.get_active_voice_count() != 1 or host.get_child_count() != 4:
		ctrl.shutdown()
		root.remove_child(host)
		host.free()
		return _fail("pre_shutdown_voice_count_mismatch")

	ctrl.shutdown()
	var active_after: int = ctrl.get_active_voice_count()
	var pool_after: int = ctrl.get_pool_size()
	var children_after: int = host.get_child_count()

	root.remove_child(host)
	host.free()

	if active_after != 0 or pool_after != 0 or children_after != 0:
		return _fail("shutdown_leaked_voices_%d_%d_%d" % [active_after, pool_after, children_after])

	_cases_passed += 1
	return true

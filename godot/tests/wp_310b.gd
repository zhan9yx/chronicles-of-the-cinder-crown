extends SceneTree

## Headless Acceptance Test for M3 Wave 310 Seat 310B:
## EncounterHud present(encounterView, selection), read-only zero-RNG preview,
## Selecting -> Aiming -> PendingConfirm -> Settled/Cancelled state machine,
## rapid-press deduplication, failure reasons, mode-switch preservation,
## published-action-seq CombatFeedback gating, and accessibility scaling.

var _failures: Array[String] = []
var _case_count: int = 0
var _started: bool = false


func _process(_delta: float) -> bool:
	if _started:
		return true
	_started = true
	_run_all_tests()
	if _failures.is_empty():
		print("PASS 310b %d" % _case_count)
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL 310b: " + msg)
			print("FAIL 310b: " + msg)
		quit(1)
	return true


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)


func _sample_encounter_view() -> Dictionary:
	return {
		"mode": "turn_based",
		"turn_order": ["hero_warden", "npc_lyra", "ash_raider_01", "cult_priest_02"],
		"player": {
			"hp": 84.0,
			"max_hp": 100.0,
			"shield": 25.0,
			"max_shield": 50.0,
			"poise": 72.0,
			"max_poise": 100.0,
			"ap": 2,
			"max_ap": 3,
			"stamina": 70,
			"max_stamina": 100,
			"mana": 40,
			"accuracy_pct": 90,
			"attack_power": 28,
			"skill_range_m": 6.0,
			"statuses": ["燃烧", "护盾"],
			"broken_parts": [],
			"cooldowns": {"cinder_slash": 0.0, "ash_nova": 3.5},
		},
		"targets": [
			{
				"id": "ash_raider_01",
				"name": "灰烬掠夺者",
				"hp": 60.0,
				"max_hp": 80.0,
				"shield": 10.0,
				"max_shield": 20.0,
				"poise": 35.0,
				"max_poise": 60.0,
				"distance_m": 3.0,
				"evasion_pct": 10,
				"armor": 6,
				"broken_parts": ["left_arm"],
			},
			{
				"id": "cult_priest_02",
				"name": "灰烬祭司",
				"hp": 50.0,
				"max_hp": 50.0,
				"shield": 0.0,
				"max_shield": 20.0,
				"poise": 20.0,
				"max_poise": 40.0,
				"distance_m": 9.0,
				"evasion_pct": 5,
				"armor": 3,
				"broken_parts": [],
			},
		],
		"cast_bar": {
			"active": true,
			"skill_name": "烈焰咏唱",
			"progress01": 0.65,
			"interruptible": true,
		},
		"danger_zones": [
			{"id": "zone_oil_01", "kind": "oil_fire", "radius_m": 4.0},
		],
		"party_commands": ["一队护卫", "二队包抄祭司"],
	}


func _run_all_tests() -> void:
	_test_scene_load_and_readonly_zero_rng_preview()
	_test_state_machine_rapid_press_and_failure_reasons()
	_test_mode_switch_preserves_selection_and_real_costs()
	_test_combat_feedback_requires_published_action_seq()
	_test_accessibility_and_hud_controller_compat()


func _test_scene_load_and_readonly_zero_rng_preview() -> void:
	_case_count += 1
	var packed: Resource = load("res://scenes/encounter_hud.tscn")
	_assert(packed is PackedScene, "encounter_hud.tscn must load as PackedScene")
	if not (packed is PackedScene):
		return

	var hud_node: Node = (packed as PackedScene).instantiate()
	_assert(hud_node is EncounterHud, "encounter_hud.tscn root must be EncounterHud")
	if not (hud_node is EncounterHud):
		hud_node.free()
		return
	var hud: EncounterHud = hud_node as EncounterHud
	root.add_child(hud)

	var view: Dictionary = _sample_encounter_view()
	var view_before: String = JSON.stringify(view)
	var selection: Dictionary = {"skill_id": "cinder_slash", "target_id": "ash_raider_01"}
	var sel_before: String = JSON.stringify(selection)

	var snap1: Dictionary = hud.present(view, selection)
	var snap2: Dictionary = hud.present(view, selection)

	_assert(JSON.stringify(view) == view_before, "present() must not mutate encounter_view")
	_assert(JSON.stringify(selection) == sel_before, "present() must not mutate selection")
	_assert(JSON.stringify(snap1) == JSON.stringify(snap2), "present() preview must be deterministic with zero RNG")
	_assert(int(snap1.get("rng_calls", -1)) == 0, "present() must report 0 rng_calls")
	_assert(bool(snap1.get("turn_order_visible", false)), "turn order must be visible")
	_assert(int(snap1.get("danger_zone_count", 0)) == 1, "danger zone count must match")
	_assert(bool(snap1.get("cast_active", false)), "cast bar must be active")

	var next_tid: String = hud.cycle_target(1)
	_assert(next_tid == "ash_raider_01" or next_tid == "cult_priest_02", "cycle_target must select a valid target")

	root.remove_child(hud)
	hud.free()


func _test_state_machine_rapid_press_and_failure_reasons() -> void:
	_case_count += 1
	var packed: Resource = load("res://scenes/encounter_hud.tscn")
	if not (packed is PackedScene):
		return
	var hud: EncounterHud = (packed as PackedScene).instantiate() as EncounterHud
	root.add_child(hud)
	hud.present(_sample_encounter_view(), {"skill_id": "cinder_slash", "target_id": "ash_raider_01"})

	# Cooldown rejection returns explicit reason
	hud.begin_select("ash_nova")
	hud.begin_aim("ash_raider_01")
	var cd_fail: Dictionary = hud.request_confirm(1, 1, 10, 10, 1000)
	_assert(not bool(cd_fail.get("ok", true)) and str(cd_fail.get("reason", "")) == "SkillOnCooldown", "cooldown skill must reject with SkillOnCooldown")

	# Insufficient AP rejection returns explicit reason
	hud.begin_select("cinder_slash")
	hud.begin_aim("ash_raider_01")
	var ap_fail: Dictionary = hud.request_confirm(2, 5, 10, 0, 1005)
	_assert(not bool(ap_fail.get("ok", true)) and str(ap_fail.get("reason", "")) == "InsufficientAP", "insufficient AP must reject with InsufficientAP")

	# Valid confirm + rapid double-press emits ONLY ONCE
	var c1: Dictionary = hud.request_confirm(3, 1, 15, 0, 1010)
	var c2: Dictionary = hud.request_confirm(3, 1, 15, 0, 1012)
	var c3: Dictionary = hud.request_confirm(4, 1, 15, 0, 1014)
	_assert(bool(c1.get("ok", false)) and bool(c1.get("emitted", false)), "first confirm must emit")
	_assert(not bool(c2.get("ok", true)) and str(c2.get("reason", "")) == "DuplicateRapidPress", "second rapid press must be blocked")
	_assert(not bool(c3.get("ok", true)) and str(c3.get("reason", "")) == "DuplicateRapidPress", "third rapid press while pending must be blocked")
	_assert(hud.emitted_command_count == 1, "rapid presses must emit exactly 1 command")

	# Settle transitions PendingConfirm -> Settled and records latency
	var settled: Dictionary = hud.settle_action(42, true, 1, 15, 0, "", 1028)
	_assert(str(settled.get("state", "")) == "Settled", "settle_action ok must enter Settled")
	_assert(int(settled.get("input_to_feedback_latency_ms", -1)) == 18, "latency must equal 18ms")

	# Cancel transitions Selecting/Aiming -> Cancelled
	hud.begin_select("cinder_slash")
	var cancelled: Dictionary = hud.cancel_action("user_abort")
	_assert(str(cancelled.get("state", "")) == "Cancelled", "cancel_action must enter Cancelled")

	root.remove_child(hud)
	hud.free()


func _test_mode_switch_preserves_selection_and_real_costs() -> void:
	_case_count += 1
	var packed: Resource = load("res://scenes/encounter_hud.tscn")
	if not (packed is PackedScene):
		return
	var hud: EncounterHud = (packed as PackedScene).instantiate() as EncounterHud
	root.add_child(hud)
	hud.present(_sample_encounter_view(), {"skill_id": "cinder_slash", "target_id": "ash_raider_01"})
	hud.begin_select("cinder_slash")
	hud.begin_aim("ash_raider_01")
	hud.request_confirm(10, 1, 20, 5, 2000)
	hud.settle_action(101, true, 1, 20, 5, "", 2015)

	var sw: Dictionary = hud.switch_combat_mode("realtime")
	_assert(bool(sw.get("ok", false)), "switch_combat_mode realtime must succeed")
	_assert(str(sw.get("preserved_target_id", "")) == "ash_raider_01", "mode switch must preserve selected_target_id")
	_assert(str(sw.get("preserved_skill_id", "")) == "cinder_slash", "mode switch must preserve selected_skill_id")
	_assert(int(sw.get("preserved_spent_ap", -1)) == 1, "mode switch must preserve real_spent_ap")
	_assert(int((sw.get("preserved_spent_resources", {}) as Dictionary).get("stamina", -1)) == 20, "mode switch must preserve real spent stamina")

	root.remove_child(hud)
	hud.free()


func _test_combat_feedback_requires_published_action_seq() -> void:
	_case_count += 1
	var fb := CombatFeedback.new()
	root.add_child(fb)

	var bad_sfx: Dictionary = fb.trigger_sfx(999, "slash_hit", 100, 112)
	var bad_shake: Dictionary = fb.trigger_shake(999, 0.5, 120, 100, 112)
	var bad_trail: Dictionary = fb.trigger_skill_trail(999, "cinder_slash", Vector3.ZERO, Vector3(2, 0, 0), 100, 112)
	_assert(not bool(bad_sfx.get("ok", true)) and str(bad_sfx.get("reason", "")) == "UnpublishedActionSeq", "unpublished sfx must fail")
	_assert(not bool(bad_shake.get("ok", true)) and str(bad_shake.get("reason", "")) == "UnpublishedActionSeq", "unpublished shake must fail")
	_assert(not bool(bad_trail.get("ok", true)) and str(bad_trail.get("reason", "")) == "UnpublishedActionSeq", "unpublished trail must fail")
	_assert(fb.get_feedback_log().is_empty(), "unpublished feedback must emit zero log entries")

	_assert(fb.publish_action(77, {"skill_id": "cinder_slash"}), "publish_action(77) must succeed")
	var ok_sfx: Dictionary = fb.trigger_sfx(77, "slash_hit", 500, 514)
	var ok_shake: Dictionary = fb.trigger_shake(77, 0.4, 100, 500, 514)
	var ok_trail: Dictionary = fb.trigger_skill_trail(77, "cinder_slash", Vector3.ZERO, Vector3(3, 0, 0), 500, 514)
	_assert(bool(ok_sfx.get("ok", false)) and bool(ok_shake.get("ok", false)) and bool(ok_trail.get("ok", false)), "published action_seq must dispatch all feedback channels")
	_assert(fb.last_input_to_feedback_ms == 14, "feedback latency must be tracked")

	root.remove_child(fb)
	fb.free()


func _test_accessibility_and_hud_controller_compat() -> void:
	_case_count += 1
	var ctrl := HudController.new()
	var packed: Resource = load("res://scenes/encounter_hud.tscn")
	if not (packed is PackedScene):
		ctrl.free()
		return
	var hud: EncounterHud = (packed as PackedScene).instantiate() as EncounterHud
	root.add_child(ctrl)
	root.add_child(hud)
	ctrl.bind_encounter_hud(hud)

	var acc: Dictionary = ctrl.apply_accessibility_scale(true, 1.35)
	_assert(bool(acc.get("high_contrast", false)), "high contrast must enable")
	_assert(is_equal_approx(float(acc.get("font_scale", 0.0)), 1.35), "font scale must apply")

	var bridged: Dictionary = ctrl.present_encounter(_sample_encounter_view(), {"skill_id": "cinder_slash", "target_id": "ash_raider_01"})
	_assert(int(bridged.get("rng_calls", -1)) == 0, "HudController bridge must preserve zero RNG")

	root.remove_child(hud)
	root.remove_child(ctrl)
	hud.free()
	ctrl.free()

extends SceneTree

## M3-08 dual-mode combat interaction layer headless verification.
## 1. CombatFeedback: 310B action-seq gating, hit-stop scheduler, recoil, weapon intent cues,
##    archetype telegraph pool, wet / shock / burn / freeze hooks, status feedback, and zero
##    object churn while stepping.
## 2. CombatCamera: damped framing, soft lock bias, tactical overhead orbit with wall and
##    terrain avoidance, exact restore to 1P / 3P.
## 3. PlayerController: 0.14s input buffer, 0.12s coyote, 0.045s hit-stop, weapon-class
##    intents, stamina pacing, buffered combat action, dodge i-frames, lock-on cycling.
## 4. SeedCombatEcologyLoop bridge (native SeedCombatNode when loaded AND forced GDScript
##    fallback): lossless RealTime <-> TacticalTurns round trips, tactical previews and enemy
##    intents across all 8 archetypes, command staging, turn queue, enemy turns, event
##    routing, snapshot restore, and the player toggle driving clock + camera.
## 5. orphan_delta == 0 after teardown.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_m3_08_combat_interaction.gd

const FeedbackScript := preload("res://scripts/combat_feedback.gd")
const CameraScript := preload("res://scripts/combat_camera.gd")
const LoopScript := preload("res://scripts/seed_combat_ecology_loop.gd")
const PlayerScript := preload("res://scripts/player_controller.gd")

var _frame: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _orphan_baseline: int = 0
var _hook_calls: Dictionary = {}
var _native_available: bool = false
var _backends_run: Array[String] = []


func _check(cond: bool, label: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(label)
		printerr("[FAIL] %s" % label)


func _process(_delta: float) -> bool:
	_frame += 1
	if _frame == 1:
		_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		_native_available = ClassDB.class_exists(&"SeedCombatNode")
		_run_feedback_suite()
		_run_camera_suite()
		_run_player_suite()
		if _native_available:
			_run_bridge_suite(true)
		_run_bridge_suite(false)
		_run_player_dual_mode_suite()
		return false
	if _frame < 4:
		return false
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - _orphan_baseline
	_check(orphan_delta == 0, "orphan_delta == 0 (got %d)" % orphan_delta)
	var backends: String = ",".join(_backends_run)
	if _failures.is_empty():
		print("PASS headless_m3_08_combat_interaction checks=%d backends=%s orphan_delta=%d" % [_checks, backends, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_m3_08_combat_interaction %d/%d failed backends=%s" % [_failures.size(), _checks, backends])
		quit(1)
	return true


func _on_elemental_hook(profile: Dictionary) -> void:
	var fam: String = str(profile.get("family", ""))
	_hook_calls[fam] = int(_hook_calls.get(fam, 0)) + 1


# -----------------------------------------------------------------------------
# 1. CombatFeedback
# -----------------------------------------------------------------------------

func _run_feedback_suite() -> void:
	var fb: Node = FeedbackScript.new()
	root.add_child(fb)

	var bad: Dictionary = fb.call("play_weapon_intent", 5, "melee_slash", "swing")
	_check(not bool(bad["ok"]) and str(bad["reason"]) == "UnpublishedActionSeq", "fb: weapon cue on unpublished seq fails closed")
	_check(bool(fb.call("publish_action", 5, {})), "fb: publish seq 5")

	var swing: Dictionary = fb.call("play_weapon_intent", 5, "melee_slash", "swing", Vector3.ZERO, 100, 108)
	_check(bool(swing["ok"]) and str(swing["payload"]["cue_id"]) == "sword_swing", "fb: slash swing cue dispatched")
	_check(int(fb.get("last_input_to_feedback_ms")) == 8, "fb: swing latency tracked")
	var impact: Dictionary = fb.call("play_weapon_intent", 5, "melee_slash", "impact", Vector3(1, 0, 0))
	_check(bool(impact["ok"]), "fb: slash impact cue dispatched")
	_check(is_equal_approx(float(fb.call("get_hit_stop_remaining")), 0.045), "fb: slash impact schedules 0.045s hit-stop")
	var recoil: Vector3 = fb.call("get_recoil_offset")
	_check(recoil.x > 0.25 and is_zero_approx(recoil.z), "fb: directional recoil along impact dir")
	var dup: Dictionary = fb.call("play_weapon_intent", 5, "melee_slash", "impact")
	_check(str(dup.get("reason", "")) == "DuplicateFeedbackForActionSeq", "fb: duplicate impact deduped")

	var intents: Array = (FeedbackScript.WEAPON_INTENT_CUES as Dictionary).keys()
	_check(intents.size() == 11, "fb: 11 weapon intent cues")
	var seq: int = 100
	for intent_id: Variant in intents:
		seq += 1
		fb.call("publish_action", seq, {})
		var sw: Dictionary = fb.call("play_weapon_intent", seq, str(intent_id), "swing")
		_check(bool(sw["ok"]), "fb: swing cue for %s" % intent_id)
		var has_impact: bool = not str((FeedbackScript.WEAPON_INTENT_CUES[intent_id] as Dictionary)["impact_cue"]).is_empty()
		var im: Dictionary = fb.call("play_weapon_intent", seq, str(intent_id), "impact", Vector3.FORWARD)
		_check(bool(im["ok"]) == has_impact, "fb: impact cue presence for %s" % intent_id)

	# Hit-stop scheduler: max-merge, cap, freeze time scale, decay.
	fb.call("clear_state")
	fb.call("schedule_hit_stop", 0.03, "a")
	fb.call("schedule_hit_stop", 0.08, "b")
	fb.call("schedule_hit_stop", 0.02, "c")
	_check(is_equal_approx(float(fb.call("get_hit_stop_remaining")), 0.08), "fb: hit-stop keeps longest window")
	fb.call("schedule_hit_stop", 0.5, "d")
	_check(is_equal_approx(float(fb.call("get_hit_stop_remaining")), 0.12), "fb: hit-stop capped at 0.12s")
	var scale: float = fb.call("step", 0.05)
	_check(is_equal_approx(scale, 0.05), "fb: frozen frame time scale 0.05")
	fb.call("step", 0.2)
	_check(not bool(fb.call("is_hit_stopped")) and is_equal_approx(float(fb.call("step", 0.016)), 1.0), "fb: hit-stop decays to normal time")
	fb.call("push_recoil", Vector3(0, 0, -1), 0.6)
	for i: int in 30:
		fb.call("step", 0.016)
	_check((fb.call("get_recoil_offset") as Vector3) == Vector3.ZERO, "fb: recoil decays to rest")

	# Telegraph pool across all 8 archetypes.
	var archetypes: Array[String] = LoopScript.DUAL_ARCHETYPES
	for i: int in archetypes.size():
		var slot: int = fb.call("post_telegraph", "enemy_%d" % i, archetypes[i], "attack", Vector3(i, 0, 0), 300, 2.0, "hero", "w")
		_check(slot >= 0, "fb: telegraph slot for %s" % archetypes[i])
	var active: Array = fb.call("get_active_telegraphs")
	_check(active.size() == 8, "fb: 8 active telegraphs")
	var shapes: Dictionary = {}
	for t: Dictionary in active:
		shapes[t["shape"]] = true
	_check(shapes.size() == 8, "fb: 8 distinct archetype telegraph shapes")
	fb.call("post_telegraph", "enemy_0", archetypes[0], "advance", Vector3(9, 0, 0), 300)
	_check((fb.call("get_active_telegraphs") as Array).size() == 8, "fb: re-post refreshes same actor slot")
	for i: int in 40:
		fb.call("post_telegraph", "flood_%d" % i, "apex_boss", "attack", Vector3.ZERO, 5000)
	_check((fb.call("get_active_telegraphs") as Array).size() == int(fb.call("get_telegraph_pool_capacity")), "fb: telegraph pool bounded")
	fb.call("step", 0.35)
	_check((fb.call("get_active_telegraphs") as Array).size() == int(fb.call("get_telegraph_pool_capacity")) - 8, "fb: 300ms telegraphs expire")

	# Elemental hooks and status feedback.
	var hook := Callable(self, "_on_elemental_hook")
	for fam: String in ["wet", "shock", "burn", "freeze"]:
		_check(bool(fb.call("register_elemental_hook", fam, hook)), "fb: register %s hook" % fam)
	var rust_names: Dictionary = {
		"wet": "wet", "electro_charged": "shock", "shocked": "shock", "oil_ignition": "burn",
		"burning": "burn", "frozen": "freeze", "chilled": "freeze", "vaporize_dampen": "wet",
	}
	for reaction: String in rust_names:
		var r: Dictionary = fb.call("notify_elemental_reaction", reaction, "bruiser_1")
		_check(bool(r["ok"]) and str(r["family"]) == rust_names[reaction], "fb: %s -> %s" % [reaction, rust_names[reaction]])
	_check(int(_hook_calls.get("shock", 0)) == 2 and int(_hook_calls.get("burn", 0)) == 2 and int(_hook_calls.get("freeze", 0)) == 2 and int(_hook_calls.get("wet", 0)) == 2, "fb: hooks invoked per family")
	_check(not bool((fb.call("notify_elemental_reaction", "glitter", "x") as Dictionary)["ok"]), "fb: unknown reaction rejected")
	fb.call("set_status_feedback", "bruiser_1", "wet", true)
	fb.call("set_status_feedback", "bruiser_1", "burning", true)
	_check(str((fb.call("get_status_feedback", "bruiser_1") as Dictionary)["family"]) == "burn", "fb: burn dominates wet")
	fb.call("set_status_feedback", "bruiser_1", "burning", false)
	_check(str((fb.call("get_status_feedback", "bruiser_1") as Dictionary)["family"]) == "wet", "fb: wet remains after burn expires")
	fb.call("set_status_feedback", "bruiser_1", "wet", false)
	_check(not bool((fb.call("get_status_feedback", "bruiser_1") as Dictionary)["active"]), "fb: status feedback clears")

	# Zero object churn while stepping a busy feedback state.
	fb.call("schedule_hit_stop", 0.1)
	fb.call("push_recoil", Vector3.RIGHT, 1.0)
	var objects_before: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
	for i: int in 600:
		fb.call("step", 0.016)
	var objects_after: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
	_check(objects_after == objects_before, "fb: zero object churn over 600 steps")

	root.remove_child(fb)
	fb.free()


# -----------------------------------------------------------------------------
# 2. CombatCamera
# -----------------------------------------------------------------------------

func _run_camera_suite() -> void:
	var cam: Node3D = CameraScript.new()
	root.add_child(cam)

	cam.call("set_mode", 1)
	cam.call("set_orbit_angles", 0.4, deg_to_rad(-12.0))
	cam.call("step_framing", 1.0)
	var arm_rest: float = cam.call("step_framing", 0.016)
	_check(absf(arm_rest - 3.4) < 0.01, "cam: 3P framing settles at preset arm")
	var arm_wall: float = cam.call("step_framing", 0.016, 1.5)
	_check(arm_wall <= 1.5 - 0.17, "cam: wall pull-in is instant")
	var arm_ease: float = cam.call("step_framing", 0.016)
	_check(arm_ease > arm_wall and arm_ease < 3.4, "cam: push-out eases back")

	_check(bool(cam.call("acquire_lock", "bruiser_1", Vector3(0, 1, -8), Vector3.ZERO, true)), "cam: lock acquired")
	cam.call("set_orbit_angles", 1.2, deg_to_rad(-12.0))
	cam.call("step_framing", 0.016, -1.0, Vector3.ZERO, Vector3(0, 1, -8), true)
	var yaw_after: float = float((cam.call("get_camera_state") as Dictionary)["yaw_rad"])
	_check(yaw_after < 1.2 and yaw_after > 0.5, "cam: soft lock bias eases yaw toward target")
	cam.call("release_lock")

	cam.call("set_orbit_angles", 0.7, deg_to_rad(-10.0))
	var before: Dictionary = cam.call("get_camera_state")
	var tac: Dictionary = cam.call("enter_tactical_overhead", Vector3(3, 0, 1))
	_check(bool(tac["tactical_overhead"]) and str(tac["mode"]) == "tactical", "cam: tactical overhead engaged")
	_check(absf(rad_to_deg(float(tac["pitch_rad"])) + 56.0) < 0.01, "cam: elevated -56 deg pitch")
	cam.call("orbit_tactical", 0.5, deg_to_rad(-60.0), 20.0)
	var orb: Dictionary = cam.call("get_camera_state")
	_check(absf(rad_to_deg(float(orb["pitch_rad"])) + 80.0) < 0.01 and absf(float(orb["tactical_arm_length"]) - 14.0) < 0.001, "cam: tactical orbit pitch and zoom clamped")
	var open: Dictionary = cam.call("resolve_tactical_camera")
	_check((open["camera_pos"] as Vector3).y > 3.0 and not bool(open["wall_clipped"]), "cam: tactical camera elevated above focus")
	var walled: Dictionary = cam.call("resolve_tactical_camera", 4.0)
	_check(bool(walled["wall_clipped"]) and float(walled["effective_arm_length"]) < 4.0, "cam: tactical wall avoidance")
	cam.call("orbit_tactical", 0.0, deg_to_rad(48.0), -6.0)
	var terrain: Dictionary = cam.call("resolve_tactical_camera", -1.0, 30.0)
	_check(bool(terrain["terrain_clamped"]) and absf((terrain["camera_pos"] as Vector3).y - 31.2) < 0.001, "cam: terrain clearance clamp")
	var blockers: Array = [{"id": "wall", "aabb": AABB(Vector3(-1, 0, 2), Vector3(2, 6, 0.5))}]
	var dist: float = cam.call("probe_wall_distance", Vector3(0, 2, 0), Vector3(0, 2, 6), null, blockers)
	_check(absf(dist - 2.0) < 0.01, "cam: probe wall distance from synthetic blocker")
	_check(float(cam.call("probe_wall_distance", Vector3(0, 2, 0), Vector3(0, 2, -6), null, blockers)) < 0.0, "cam: clear probe returns -1")
	var restored: Dictionary = cam.call("exit_tactical_overhead")
	_check(bool(restored["restored"]) and int(restored["mode_enum"]) == int(before["mode_enum"]), "cam: restore mode")
	_check(is_equal_approx(float(restored["yaw_rad"]), float(before["yaw_rad"])) and is_equal_approx(float(restored["pitch_rad"]), float(before["pitch_rad"])), "cam: restore exact yaw and pitch")
	_check(not bool(cam.call("is_tactical_overhead")), "cam: tactical flag cleared")

	cam.call("set_mode", 0)
	cam.call("enter_tactical_overhead", Vector3.ZERO)
	var back_1p: Dictionary = cam.call("exit_tactical_overhead")
	_check(str(back_1p["mode"]) == "first_person" and not bool(back_1p["avatar_visible"]) and float(back_1p["arm_length"]) == 0.0, "cam: restore to ghost-free 1P")

	root.remove_child(cam)
	cam.free()


# -----------------------------------------------------------------------------
# 3. PlayerController real-time feel and weapon intents
# -----------------------------------------------------------------------------

func _new_player() -> CharacterBody3D:
	var p: CharacterBody3D = PlayerScript.new()
	root.add_child(p)
	p.set_physics_process(false)
	return p


func _free_node(n: Node) -> void:
	if n == null or not is_instance_valid(n):
		return
	if n.get_parent() != null:
		n.get_parent().remove_child(n)
	n.free()


func _refill(p: Node) -> void:
	p.call("step_coyote_and_buffer", 1.0, 1)
	p.call("restore_vitals", 0.0, 1000.0)


func _run_player_suite() -> void:
	var p: CharacterBody3D = _new_player()
	_check(is_equal_approx(float(p.get("input_buffer_window_sec")), 0.14), "pc: 0.14s input buffer")
	_check(is_equal_approx(float(p.get("coyote_time_sec")), 0.12), "pc: 0.12s coyote")
	_check(is_equal_approx(float(p.get("default_hit_stop_sec")), 0.045), "pc: 0.045s hit-stop")

	p.call("step_coyote_and_buffer", 0.016, 1)
	p.call("step_coyote_and_buffer", 0.10, 0)
	_check(bool(p.call("can_coyote_jump")), "pc: coyote jump inside 0.12s")
	p.call("step_coyote_and_buffer", 0.05, 0)
	_check(not bool(p.call("can_coyote_jump")), "pc: coyote expires after 0.12s")

	# Weapon intents per class.
	var cases: Array = [
		["sword", "sword", "", "attack", "melee_slash"],
		["sword", "sword", "", "thrust", "melee_thrust"],
		["sword", "sword", "", "heavy", "melee_heavy_smash"],
		["spear", "spear", "", "attack", "melee_thrust"],
		["warhammer", "hammer", "", "heavy", "melee_heavy_smash"],
		["bow", "bow", "", "attack", "bow_draw"],
		["bow", "bow", "", "release", "bow_release"],
		["sword", "sword", "test_buckler", "block", "shield_block"],
		["sword", "sword", "test_buckler", "parry", "shield_parry"],
		["sword", "sword", "test_buckler", "bash", "shield_bash"],
		["fire_staff", "fire_staff", "", "cast", "staff_spellcast"],
		["sword", "sword", "", "dodge", "dodge_roll"],
	]
	for c: Array in cases:
		p.call("set_held_equipment_instance", c[0], "", c[1], c[2], "", "shield" if not str(c[2]).is_empty() else "")
		var spec: Dictionary = p.call("resolve_weapon_combat_intent", c[3])
		_check(str(spec["intent_id"]) == c[4], "pc: %s/%s %s -> %s (got %s)" % [c[1], c[2], c[3], c[4], spec["intent_id"]])

	p.call("set_held_equipment_instance", "crossbow", "", "crossbow")
	_refill(p)
	var r1: Dictionary = p.call("request_combat_action", "attack")
	_check(str(r1["intent_id"]) == "crossbow_reload" and bool(r1["ok"]), "pc: unloaded crossbow reloads")
	_refill(p)
	var r2: Dictionary = p.call("request_combat_action", "attack")
	_check(str(r2["intent_id"]) == "crossbow_fire", "pc: loaded crossbow fires")
	_refill(p)
	_check(str((p.call("resolve_weapon_combat_intent", "attack") as Dictionary)["intent_id"]) == "crossbow_reload", "pc: crossbow needs reload after firing")

	# Stamina pacing.
	p.call("set_held_equipment_instance", "sword", "", "sword")
	_refill(p)
	p.call("restore_vitals", 0.0, -95.0)
	var tired: Dictionary = p.call("request_combat_action", "heavy")
	_check(not bool(tired["ok"]) and str(tired["reason"]) == "insufficient_stamina", "pc: heavy smash rejected without stamina")
	_refill(p)
	var st0: float = float((p.call("get_vitals") as Dictionary)["stamina"])
	var heavy: Dictionary = p.call("request_combat_action", "heavy")
	_check(bool(heavy["ok"]) and not bool(heavy["buffered"]), "pc: heavy smash issued")
	_check(is_equal_approx(st0 - float((p.call("get_vitals") as Dictionary)["stamina"]), 22.0), "pc: heavy smash spends 22 stamina")
	_check(bool(p.call("is_in_attack_recovery")), "pc: heavy smash enters recovery")

	# Buffered combat action fires on the first frame out of recovery (within 0.14s).
	p.call("step_coyote_and_buffer", 0.35, 1)
	var queued: Dictionary = p.call("request_combat_action", "attack")
	_check(bool(queued["buffered"]), "pc: attack during recovery is buffered")
	var res: Dictionary = p.call("step_coyote_and_buffer", 0.10, 1)
	_check((res["executed"] as Array).has("combat_action"), "pc: buffered attack fires when recovery ends")
	_check(str((p.call("get_dual_mode_state") as Dictionary)["last_intent"]["intent_id"]) == "melee_slash", "pc: buffered intent resolved to slash")
	_refill(p)
	p.call("request_combat_action", "heavy")
	p.call("request_combat_action", "attack")
	var stale: Dictionary = p.call("step_coyote_and_buffer", 0.2, 1)
	_check(not (stale["executed"] as Array).has("combat_action") and str((p.call("get_dual_mode_state") as Dictionary)["buffered_combat_action"]).is_empty(), "pc: buffered attack expires after 0.14s")

	# Hit-stop micro-freeze from impact; actions during it are buffered.
	_refill(p)
	var dur: float = p.call("on_combat_impact", "melee_slash", Vector3.RIGHT)
	_check(is_equal_approx(dur, 0.045) and bool(p.call("is_in_hit_stop")), "pc: slash impact hit-stop 0.045s")
	_check(bool((p.call("request_combat_action", "attack") as Dictionary)["buffered"]), "pc: attack during hit-stop buffered")
	p.call("tick_hit_stop", 0.05)
	_check(not bool(p.call("is_in_hit_stop")), "pc: hit-stop releases after 0.045s")
	var post: Dictionary = p.call("step_coyote_and_buffer", 0.016, 1)
	_check((post["executed"] as Array).has("combat_action"), "pc: hit-stop buffered attack fires")

	# Dodge roll i-frames.
	_refill(p)
	var hp0: float = float((p.call("get_vitals") as Dictionary)["hp"])
	var dodge: Dictionary = p.call("request_combat_action", "dodge")
	_check(bool(dodge["ok"]) and str(dodge["intent_id"]) == "dodge_roll" and bool(p.call("is_invulnerable")), "pc: dodge roll grants i-frames")
	p.call("apply_damage", 30.0)
	_check(is_equal_approx(float((p.call("get_vitals") as Dictionary)["hp"]), hp0), "pc: damage ignored during i-frames")

	# UI focus blocks combat.
	p.call("set_ui_focused", true)
	_check(str((p.call("request_combat_action", "attack") as Dictionary)["reason"]) == "ui_focus_active", "pc: UI focus blocks combat action")
	p.call("set_ui_focused", false)
	_free_node(p)

	# Soft lock-on cycling, left to right.
	var p2: CharacterBody3D = _new_player()
	var holder := Node3D.new()
	root.add_child(holder)
	var left := Node3D.new()
	left.name = "left_raider"
	var mid := Node3D.new()
	mid.name = "mid_raider"
	var right := Node3D.new()
	right.name = "right_raider"
	var far := Node3D.new()
	far.name = "far_raider"
	for n: Node3D in [left, mid, right, far]:
		holder.add_child(n)
	left.global_position = Vector3(-4, 0, -6)
	mid.global_position = Vector3(0.3, 0, -8)
	right.global_position = Vector3(5, 0, -5)
	far.global_position = Vector3(0, 0, -60)
	var cands: Array = [right, far, left, {"id": "mid_raider", "node": mid}]
	_check(str(p2.call("cycle_lock_on_target", cands, 1)) == "mid_raider", "pc: first lock picks nearest crosshair")
	_check(str(p2.call("cycle_lock_on_target", cands, 1)) == "right_raider", "pc: cycle right")
	_check(str(p2.call("cycle_lock_on_target", cands, 1)) == "left_raider", "pc: cycle wraps to leftmost")
	_check(str(p2.call("cycle_lock_on_target", cands, -1)) == "right_raider", "pc: cycle left wraps back")
	_check(str(p2.call("get_locked_target_id")) == "right_raider", "pc: lock state matches cycle")
	_free_node(p2)
	_free_node(holder)


# -----------------------------------------------------------------------------
# 4. Dual-mode bridge (native and fallback backends)
# -----------------------------------------------------------------------------

func _attach_loop(native: bool) -> Node3D:
	var loop: Node3D = LoopScript.new()
	root.add_child(loop)
	if native:
		loop.call("attach_dual_mode_combat")
	else:
		loop.call("attach_dual_mode_combat", LoopScript.DualModeFallback.new())
	return loop


func _run_bridge_suite(native: bool) -> void:
	var tag: String = "native" if native else "fallback"
	var loop: Node3D = _attach_loop(native)
	var backend: String = loop.call("get_dual_mode_backend_name")
	_check(backend == ("SeedCombatNode" if native else "external"), "%s: backend %s" % [tag, backend])
	_backends_run.append(tag)
	var fb: Node = FeedbackScript.new()
	root.add_child(fb)

	var start: Dictionary = loop.call("start_dual_mode_encounter", 7, false)
	_check(bool(start["ok"]) and int(start["combatant_count"]) == 9, "%s: 9-combatant showcase started" % tag)
	_check(str(loop.call("get_active_combat_clock")) == "real_time", "%s: starts in real_time" % tag)

	# Switching mid-windup carries the pending hit across both clocks.
	loop.call("start_dual_mode_encounter", 3, false)
	loop.call("submit_player_intent", "melee_slash", "bruiser_1")
	loop.call("step_dual_combat", 0.1)
	var mid_hp: float = float((loop.call("get_dual_combat_summary") as Dictionary)["combatants"]["bruiser_1"]["hp"])
	var mid_sw: Dictionary = loop.call("set_combat_clock", "tactical_turns")
	_check(bool(mid_sw["lossless"]) and int((mid_sw["receipt"] as Dictionary)["preserved_windups"]) >= 1, "%s: mid-windup switch preserves the pending swing" % tag)
	loop.call("set_combat_clock", "real_time")
	loop.call("step_dual_combat", 0.15)
	var landed_hp: float = float((loop.call("get_dual_combat_summary") as Dictionary)["combatants"]["bruiser_1"]["hp"])
	_check(is_equal_approx(mid_hp, 150.0) and landed_hp < mid_hp, "%s: preserved swing lands after returning to real time" % tag)
	loop.call("start_dual_mode_encounter", 7, false)

	# Real-time action resolves through frames (fractional ms carried).
	var hit: Dictionary = loop.call("submit_player_intent", "melee_slash", "bruiser_1")
	_check(bool(hit["ok"]), "%s: real-time slash accepted" % tag)
	var routed: int = 0
	for i: int in 16:
		var step: Dictionary = loop.call("step_dual_combat", 1.0 / 60.0)
		routed += int(loop.call("route_dual_events_to_feedback", step.get("events", []), fb))
	var summary_rt: Dictionary = loop.call("get_dual_combat_summary")
	_check(int(summary_rt["sim_ms"]) == 266, "%s: 16 frames at 60Hz advance 266ms (got %d)" % [tag, int(summary_rt["sim_ms"])])
	var bruiser_hp: float = float(summary_rt["combatants"]["bruiser_1"]["hp"])
	_check(bruiser_hp < 150.0, "%s: slash damaged bruiser (hp %.1f)" % [tag, bruiser_hp])
	_check((summary_rt["combatants"]["hero"]["cooldowns_ms"] as Dictionary).has("cinder_blade"), "%s: slash cooldown running" % tag)
	_check(int(summary_rt["status_count"]) > 0, "%s: burning status applied" % tag)
	_check(routed > 0 and bool((fb.call("get_status_feedback", "bruiser_1") as Dictionary)["active"]), "%s: events routed to elemental/status feedback" % tag)

	# Lossless mid-fight round trips.
	var to_tac: Dictionary = loop.call("set_combat_clock", "tactical_turns")
	_check(bool(to_tac["ok"]) and bool(to_tac["switched"]) and bool(to_tac["lossless"]), "%s: real_time -> tactical lossless %s" % [tag, to_tac.get("drift", [])])
	_check(int(to_tac["combatant_count"]) == 9, "%s: zero entity duplication" % tag)
	var summary_tac: Dictionary = loop.call("get_dual_combat_summary")
	_check(summary_tac["combatants"] == summary_rt["combatants"] and int(summary_tac["status_count"]) == int(summary_rt["status_count"]), "%s: HP/cooldowns/positions/statuses identical" % tag)
	var paused: Dictionary = loop.call("step_dual_combat", 0.5)
	_check(bool(paused.get("paused", false)) and int((loop.call("get_dual_combat_summary") as Dictionary)["sim_ms"]) == 266, "%s: tactical clock pauses simulation" % tag)
	for i: int in 3:
		var back: Dictionary = loop.call("toggle_combat_clock")
		var again: Dictionary = loop.call("toggle_combat_clock")
		_check(bool(back["lossless"]) and bool(again["lossless"]) and str(again["to"]) == "tactical_turns", "%s: round trip %d lossless" % [tag, i])
	var summary_rt2: Dictionary = loop.call("get_dual_combat_summary")
	_check(int(summary_rt2["mode_switches"]) == 7, "%s: 7 mode switches counted" % tag)
	_check(summary_rt2["combatants"] == summary_rt["combatants"], "%s: state unchanged after 7 switches" % tag)
	var noop: Dictionary = loop.call("set_combat_clock", "tactical_turns")
	_check(bool(noop["ok"]) and not bool(noop["switched"]), "%s: same-clock switch is a no-op" % tag)

	# Turn queue and movement range.
	var queue: Dictionary = loop.call("get_turn_queue")
	_check(str(queue["active_actor"]) == "hero" and (queue["order"] as Array).size() == 9, "%s: hero leads 9-slot turn queue" % tag)
	var mr: Dictionary = loop.call("get_movement_range", "hero")
	_check(int(mr["action_points"]) == 4 and is_equal_approx(float(mr["max_move_m"]), 12.0), "%s: 4 AP = 12m move range" % tag)

	# Tactical previews across all 8 archetypes.
	var hero_pos: Vector3 = summary_tac["combatants"]["hero"]["position"]
	var seen_arch: Dictionary = {}
	for id: Variant in summary_tac["combatants"]:
		var c: Dictionary = summary_tac["combatants"][id]
		if str(c["archetype"]).is_empty():
			continue
		var d: float = hero_pos.distance_to(c["position"])
		var wid: String = "skirmish_fang" if d <= 3.0 else "longbow_shot"
		var pv: Dictionary = loop.call("preview_tactical_command", "hero", wid, str(id))
		seen_arch[c["archetype"]] = true
		_check(bool(pv["ok"]) and pv["block_reason"] == null, "%s: preview vs %s ok (%s)" % [tag, c["archetype"], pv.get("block_reason")])
		_check(int(pv["action_ap_cost"]) == 1 and int(pv["total_ap_cost"]) == 1, "%s: preview AP vs %s" % [tag, c["archetype"]])
		_check(float(pv["expected_hit_chance01"]) >= 0.0 and float(pv["expected_damage_max"]) >= float(pv["expected_damage_min"]), "%s: preview hit/damage vs %s" % [tag, c["archetype"]])
		_check(pv.has("status_preview") and pv.has("environment_synergy") and pv.has("path_waypoints"), "%s: preview status/synergy/path vs %s" % [tag, c["archetype"]])
	_check(seen_arch.size() == 8, "%s: previews cover all 8 archetypes" % tag)
	var arc: Dictionary = loop.call("preview_tactical_command", "hero", "storm_arc", "caster_1")
	_check(str(arc["status_preview"]) == "shocked" and str(arc["element"]) == "lightning", "%s: lightning status preview" % tag)
	var mv: Dictionary = loop.call("preview_tactical_command", "hero", "", "", hero_pos + Vector3(4.0, 0.0, 0.0))
	_check(int(mv["movement_ap_cost"]) == 2 and (mv["path_waypoints"] as Array).size() == 3, "%s: 4m move costs 2 AP with path" % tag)
	var off_turn: Dictionary = loop.call("preview_tactical_command", "bruiser_1", "bruiser_cleave", "hero")
	_check(str(off_turn["block_reason"]) == "not_actors_turn", "%s: off-turn preview blocked" % tag)

	# Enemy intent telegraphing across all 8 archetypes.
	var intents: Array = loop.call("get_enemy_intents")
	var intent_arch: Dictionary = {}
	for it: Dictionary in intents:
		intent_arch[it["archetype"]] = true
		_check(LoopScript.DUAL_WEAPON_TABLE.has(it["weapon_id"]) and str(it["intent_kind"]) in ["attack", "advance", "retreat"], "%s: intent for %s" % [tag, it["archetype"]])
	_check(intents.size() == 8 and intent_arch.size() == 8, "%s: intents cover all 8 archetypes" % tag)
	fb.call("clear_state")
	_check(int(loop.call("telegraph_enemy_intents", fb)) == 8 and (fb.call("get_active_telegraphs") as Array).size() == 8, "%s: 8 telegraph markers posted" % tag)
	for alias: String in LoopScript.ARCHETYPE_LABEL_ALIASES:
		_check(LoopScript.DUAL_ARCHETYPES.has(LoopScript.resolve_archetype_id(alias)), "%s: alias %s resolves" % [tag, alias])

	# Stage and commit a move + attack.
	var swarm_pos: Vector3 = summary_tac["combatants"]["swarm_1"]["position"]
	var step_to: Vector3 = hero_pos + (swarm_pos - hero_pos).normalized() * 1.0
	var staged: Dictionary = loop.call("stage_tactical_command", "hero", "skirmish_fang", "swarm_1", step_to)
	_check(bool(staged["staged"]) and int(staged["total_ap_cost"]) == 2, "%s: move+attack staged for 2 AP" % tag)
	_check((loop.call("get_staged_commands") as Array).size() == 1, "%s: one staged command" % tag)
	var commit: Dictionary = loop.call("commit_staged_commands")
	_check(bool(commit["ok"]) and (commit["receipts"] as Array).size() == 2, "%s: staged command committed" % tag)
	var after_commit: Dictionary = loop.call("get_dual_combat_summary")
	_check(int(after_commit["combatants"]["hero"]["action_points"]) == 2, "%s: hero AP 4 -> 2" % tag)
	_check((after_commit["combatants"]["hero"]["position"] as Vector3).distance_to(step_to) < 0.01, "%s: hero moved to staged tile" % tag)

	# Snapshot restore determinism.
	var snap: String = loop.call("capture_dual_combat_state")
	loop.call("submit_dual_intent", {"actor_id": "hero", "kind": "end_turn"})
	var rs: Dictionary = loop.call("restore_dual_combat_state", snap)
	_check(bool(rs["ok"]) and (loop.call("get_dual_combat_summary") as Dictionary)["combatants"] == after_commit["combatants"], "%s: snapshot restore exact" % tag)
	_check(str((loop.call("get_turn_queue") as Dictionary)["active_actor"]) == "hero", "%s: restore returns turn to hero" % tag)

	# End the hero turn and play all enemy turns.
	loop.call("submit_dual_intent", {"actor_id": "hero", "kind": "end_turn"})
	var turns: Array = loop.call("resolve_enemy_turns")
	var all_ended: bool = turns.size() >= 1
	for t: Dictionary in turns:
		all_ended = all_ended and bool(t["end_turn_ok"])
	_check(all_ended and turns.size() <= 8, "%s: enemy turns resolved (%d)" % [tag, turns.size()])
	var q2: Dictionary = loop.call("get_turn_queue")
	_check(str(q2["active_actor"]) == "hero" and int(q2["round"]) == 2, "%s: back to hero in round 2" % tag)

	# Switch back to real time after tactical play, still lossless.
	var pre_back: Dictionary = loop.call("get_dual_combat_summary")
	var to_rt: Dictionary = loop.call("set_combat_clock", "real_time")
	_check(bool(to_rt["lossless"]) and (loop.call("get_dual_combat_summary") as Dictionary)["combatants"] == pre_back["combatants"], "%s: tactical -> real_time after turns lossless" % tag)
	_check((loop.call("get_staged_commands") as Array).is_empty(), "%s: staging cleared outside tactics" % tag)

	_free_node(fb)
	loop.call("detach_and_cleanup")
	_check(not bool(loop.call("has_dual_mode_backend")), "%s: backend detached" % tag)
	_free_node(loop)


# -----------------------------------------------------------------------------
# 5. Player toggle drives clock and tactical camera
# -----------------------------------------------------------------------------

func _run_player_dual_mode_suite() -> void:
	var p: CharacterBody3D = _new_player()
	var loop: Node3D = _attach_loop(_native_available)
	loop.call("start_dual_mode_encounter", 11, false)

	# Legacy toggle without a bound loop: flag only, camera untouched.
	p.call("set_first_person", false, false)
	p.call("set_camera_orbit", 30.0, -14.0, 4.5)
	var legacy_info: Dictionary = p.call("get_camera_mode_info")
	var toggled: Array = []
	p.connect("combat_mode_toggled", func(tb: bool) -> void: toggled.append(tb))
	p.call("toggle_combat_mode")
	_check(bool(p.call("is_turn_based_mode")) and toggled == [true], "dual: legacy toggle flips flag and emits")
	_check(not bool(p.call("is_tactical_camera_active")) and int((p.call("get_camera_mode_info") as Dictionary)["preset_index"]) == int(legacy_info["preset_index"]), "dual: legacy toggle leaves camera")
	p.call("toggle_combat_mode")

	# Bound loop: toggle switches the shared clock and the tactical camera.
	p.call("bind_combat_loop", loop)
	var hit: Dictionary = p.call("request_combat_action", "attack", "bruiser_1")
	_check(bool((hit.get("receipt", {}) as Dictionary).get("ok", false)), "dual: player slash forwarded to combat node")
	for i: int in 20:
		loop.call("step_dual_combat", 1.0 / 60.0)
	var pos_before: Vector3 = p.global_position
	var before: Dictionary = p.call("get_camera_mode_info")
	var hp_before: Dictionary = loop.call("get_dual_combat_summary")
	var enter: Dictionary = p.call("set_turn_based_mode", true)
	_check(bool(enter["changed"]) and bool((enter["bridge"] as Dictionary).get("lossless", false)), "dual: player toggle -> tactical lossless")
	_check(str(loop.call("get_active_combat_clock")) == "tactical_turns", "dual: combat node clock tactical")
	var tac_info: Dictionary = p.call("get_camera_mode_info")
	_check(bool(p.call("is_tactical_camera_active")) and str(tac_info["preset_id"]) == "tactical", "dual: tactical camera preset")
	_check(absf(float(tac_info["pitch_deg"]) + 56.0) < 0.01, "dual: tactical overhead pitch")
	var cc: Node = p.get_node_or_null("CombatCamera")
	_check(cc != null and bool(cc.call("is_tactical_overhead")), "dual: CombatCamera in tactical overhead")
	p.call("orbit_tactical_camera", 0.6, 1.0)
	var exit_res: Dictionary = p.call("set_turn_based_mode", false)
	_check(bool((exit_res["bridge"] as Dictionary).get("lossless", false)) and str(loop.call("get_active_combat_clock")) == "real_time", "dual: player toggle -> real_time lossless")
	var after: Dictionary = p.call("get_camera_mode_info")
	_check(int(after["preset_index"]) == int(before["preset_index"]) and is_equal_approx(float(after["heading_deg"]), float(before["heading_deg"])) and is_equal_approx(float(after["pitch_deg"]), float(before["pitch_deg"])), "dual: camera restored exactly")
	_check(not bool(cc.call("is_tactical_overhead")) and str((cc.call("get_camera_state") as Dictionary)["mode"]) == "third_person", "dual: CombatCamera restored to 3P")
	_check(p.global_position == pos_before, "dual: zero teleport across toggles")
	_check((loop.call("get_dual_combat_summary") as Dictionary)["combatants"] == hp_before["combatants"], "dual: shared combat state unchanged by toggles")

	loop.call("detach_and_cleanup")
	_free_node(loop)
	_free_node(p)

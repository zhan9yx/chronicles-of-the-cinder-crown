extends SceneTree

## Headless verification for Weapon Feel, 9-School Spell VFX Spine & Camera Juice.
## Verifies:
## 1. CombatFeedback hard invariants (11 WEAPON_INTENT_CUES, 4 ELEMENTAL_FAMILY_PROFILES,
##    0 object churn across 600 step() calls, fail-closed unpublished action_seq).
## 2. 14 WEAPON_STYLE_PROFILES + 9 SPELL_SCHOOL_PROFILES + 3-stage play_spell_stage.
## 3. SeedWeaponCombat 12+ style differentiation, 4-beat dual dagger combo, bow draw zoom/tremor,
##    shield parry/block/guard_break, and snapshot roundtrip.
## 4. CombatCamera draw zoom, FOV kick, recoil punch, and tactical overhead lossless restore.
## 5. PlayerController slot 9 bow, bow draw feel, recoil offset, and combat intent parity.
## 6. WorldCombatService canonical spine (EffectRoutes + CombatFeedback + 9-school selector +
##    slot 9 bow draw/release + dodge-cancel + 0 orphan leaks on shutdown).

const CombatFeedbackScript = preload("res://scripts/combat_feedback.gd")
const CombatCameraScript = preload("res://scripts/combat_camera.gd")
const WeaponCombatScript = preload("res://scripts/seed_weapon_combat.gd")
const PlayerControllerScript = preload("res://scripts/player_controller.gd")
const WorldCombatServiceScript = preload("res://scripts/world_services/world_combat_service.gd")
const WorldContextScript = preload("res://scripts/world_services/world_context.gd")
const EffectRoutesScript = preload("res://scripts/effect_routes.gd")
const VfxPoolScript = preload("res://scripts/vfx_pool.gd")

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL: " + msg)


func _initialize() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_verify_combat_feedback_spine()
	_verify_weapon_combat_styles()
	_verify_combat_camera_feel()
	_verify_player_controller_slot9_and_feel()
	_verify_world_combat_service_spine()

	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(after_orphans <= baseline_orphans, "Zero orphan node leaks after full suite (delta=%d)" % (after_orphans - baseline_orphans))

	if _failures.is_empty():
		print("PASS: headless_weapon_feel_and_spell_vfx (%d/%d checks passed)" % [_checks, _checks])
		quit(0)
	else:
		printerr("FAIL: headless_weapon_feel_and_spell_vfx (%d/%d passed, %d failed)" % [_checks - _failures.size(), _checks, _failures.size()])
		quit(1)


func _verify_combat_feedback_spine() -> void:
	_check(CombatFeedbackScript.WEAPON_INTENT_CUES.keys().size() == 11, "WEAPON_INTENT_CUES remains locked at 11 keys")
	_check(CombatFeedbackScript.ELEMENTAL_FAMILY_PROFILES.keys().size() == 4, "ELEMENTAL_FAMILY_PROFILES remains locked at 4 reaction families")
	_check(CombatFeedbackScript.WEAPON_STYLE_PROFILES.keys().size() >= 12, "WEAPON_STYLE_PROFILES defines >= 12 physical weapon styles")
	_check(CombatFeedbackScript.SPELL_SCHOOL_PROFILES.keys().size() == 9, "SPELL_SCHOOL_PROFILES defines all 9 canonical spell schools")

	var fb: CombatFeedback = CombatFeedbackScript.new()

	# Fail-closed unpublished action_seq on play_weapon_style & play_spell_stage
	var unpub_w: Dictionary = fb.play_weapon_style(999, "2h_hammer", "impact")
	_check(not bool(unpub_w.get("ok", true)) and str(unpub_w.get("reason", "")) == "UnpublishedActionSeq", "play_weapon_style fails closed on unpublished action_seq")
	var unpub_s: Dictionary = fb.play_spell_stage(999, "fire", "charge")
	_check(not bool(unpub_s.get("ok", true)) and str(unpub_s.get("reason", "")) == "UnpublishedActionSeq", "play_spell_stage fails closed on unpublished action_seq")
	_check(fb.rejected_count == 2, "rejected_count tracks unpublished weapon & spell rejections")

	# Reject unknown elemental reaction family (M3-08 invariant)
	var bad_elem: Dictionary = fb.notify_elemental_reaction("glitter", "wolf_01")
	_check(not bool(bad_elem.get("ok", true)), "notify_elemental_reaction rejects unknown family 'glitter'")

	# Verify all 14 weapon styles publish and dispatch cleanly
	var seq: int = 1
	for style_raw: Variant in CombatFeedbackScript.WEAPON_STYLE_PROFILES.keys():
		var style_id: String = str(style_raw)
		fb.publish_action(seq, {"style_id": style_id})
		var sw: Dictionary = fb.play_weapon_style(seq, style_id, "swing", {"origin": Vector3.ZERO, "forward": Vector3.FORWARD})
		var imp: Dictionary = fb.play_weapon_style(seq, style_id, "impact", {"origin": Vector3.ZERO, "forward": Vector3.FORWARD})
		_check(bool(sw.get("ok", false)) and bool(imp.get("ok", false)), "Weapon style '%s' dispatches swing and impact" % style_id)
		var dup: Dictionary = fb.play_weapon_style(seq, style_id, "swing")
		_check(not bool(dup.get("ok", true)) and str(dup.get("reason", "")) == "DuplicateFeedbackForActionSeq", "Weapon style deduplicates same (action_seq, channel)")
		seq += 1

	# Verify 3-stage spell pipeline across all 9 canonical schools + aliases
	var school_checks: Array = [
		["fire", "fire", "spell_orb"],
		["frost", "frost", "spell_orb_faceted"],
		["ice", "frost", "spell_orb_faceted"],
		["lightning", "lightning", "spell_lightning_chain"],
		["water", "water", "spell_orb"],
		["arcane", "arcane", "spell_beam"],
		["earth", "earth", "spell_pillar"],
		["nature", "nature", "spell_zone"],
		["heal", "nature", "spell_zone"],
		["shadow", "shadow", "spell_nova"],
		["holy", "holy", "spell_pillar"],
	]
	for row: Array in school_checks:
		fb.publish_action(seq, {"school": row[0]})
		var s1: Dictionary = fb.play_spell_stage(seq, str(row[0]), "charge")
		var s2: Dictionary = fb.play_spell_stage(seq, str(row[0]), "delivery")
		var s3: Dictionary = fb.play_spell_stage(seq, str(row[0]), "detonation", {"hit": true})
		_check(bool(s1.get("ok", false)) and bool(s2.get("ok", false)) and bool(s3.get("ok", false)), "3-stage spell dispatch succeeds for '%s'" % str(row[0]))
		var p2: Dictionary = s2.get("payload", {}) as Dictionary
		_check(str(p2.get("school_id", "")) == str(row[1]) and str(p2.get("actor_kind", "")) == str(row[2]), "Spell '%s' resolves school '%s' and delivery '%s'" % [str(row[0]), str(row[1]), str(row[2])])
		seq += 1

	var bad_school: Dictionary = fb.play_spell_stage(seq - 1, "glitter", "charge")
	_check(not bool(bad_school.get("ok", true)) and str(bad_school.get("reason", "")) == "UnknownSpellSchool", "play_spell_stage rejects unknown school")

	# Zero object churn across 600 step() calls
	fb.schedule_hit_stop(0.08, "test_churn")
	fb.push_recoil(Vector3.BACK, 0.7)
	var objs_before: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
	for _i: int in range(600):
		fb.step(0.016)
	var objs_after: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
	_check(objs_after == objs_before, "CombatFeedback.step(0.016) has zero object churn across 600 ticks (delta=%d)" % (objs_after - objs_before))

	fb.free()


func _verify_weapon_combat_styles() -> void:
	var wc: RefCounted = WeaponCombatScript.new()
	var spear: Dictionary = WeaponCombatScript.melee_move("polearm_spear", "primary_press", "spear", 1)
	var gs: Dictionary = WeaponCombatScript.melee_move("2h_greatsword", "primary_press", "greatsword", 1)
	var hammer: Dictionary = WeaponCombatScript.melee_move("2h_hammer", "heavy", "hammer", 3)
	var dagger: Dictionary = WeaponCombatScript.melee_move("dagger_dual", "primary_press", "dual_blades", 4)
	var bash: Dictionary = WeaponCombatScript.melee_move("sword_shield", "bash", "shield")

	_check(str(spear["action"]) == "thrust" and str(spear["actor_kind"]) == "thrust_lance" and int(spear["max_targets"]) == 1, "Spear uses linear thrust_lance single-target profile")
	_check(str(gs["actor_kind"]) == "heavy_cleave" and float(gs["arc_deg"]) >= 150.0 and float(gs["recovery"]) > float(spear["recovery"]), "2H greatsword uses wide 160-deg heavy_cleave with longer recovery than spear")
	_check(str(hammer["actor_kind"]) == "overhead_slam" and float(hammer["hitstop_s"]) >= 0.09, "2H hammer uses overhead_slam with >= 90ms hitstop")
	_check(str(dagger["actor_kind"]) == "dual_flurry_x" and int(dagger["combo_max_steps"]) == 4 and bool(dagger["is_finisher"]), "Dual daggers use 4-beat rapid dual_flurry_x cadence")
	_check(str(bash["action"]) == "bash" and str(bash["actor_kind"]) == "shield_bash", "Shield bash preserves round5 bash stats and shield_bash actor")

	# Bow progressive draw FOV zoom & full-draw tremor
	wc.drawing = true
	for _j: int in range(60):
		wc.step(0.02)
	_check(wc.get_draw_fov_offset_deg() <= -5.9, "Bow full draw reaches -6 deg FOV zoom (got %.2f)" % wc.get_draw_fov_offset_deg())
	_check(wc.get_draw_tremor_01() > 0.4, "Bow full-draw hold engages micro-tremor (got %.2f)" % wc.get_draw_tremor_01())

	# Shield parry / block / guard_break parity
	wc.cancel()
	wc.set_guard(true)
	var parry_res: Dictionary = wc.shield_result(20.0, Vector3.FORWARD, Vector3.FORWARD, 50.0)
	_check(str(parry_res["outcome"]) == "parry" and is_zero_approx(float(parry_res["damage"])), "Shield parry negates damage within PARRY_WINDOW_S")
	var block_res: Dictionary = wc.shield_result(20.0, Vector3.FORWARD, Vector3.FORWARD, 50.0)
	_check(str(block_res["outcome"]) == "block" and is_equal_approx(float(block_res["damage"]), 4.4), "Shield block reduces damage to 22 percent")
	var break_res: Dictionary = wc.shield_result(20.0, Vector3.FORWARD, Vector3.FORWARD, 1.0)
	_check(str(break_res["outcome"]) == "guard_break", "Low stamina shield hit triggers guard_break")

	# Combo snapshot roundtrip parity
	wc.advance_combo("dagger_dual", "dual_blades")
	wc.advance_combo("dagger_dual", "dual_blades")
	var snap1: Dictionary = wc.export_snapshot()
	var wc2: RefCounted = WeaponCombatScript.new()
	wc2.import_snapshot(snap1)
	var snap2: Dictionary = wc2.export_snapshot()
	_check(JSON.stringify(snap1) == JSON.stringify(snap2), "SeedWeaponCombat snapshot roundtrip is bit-identical")


func _verify_combat_camera_feel() -> void:
	var cam: CombatCamera = CombatCameraScript.new()
	cam.set_mode(CombatCameraScript.CameraMode.THIRD_PERSON)
	cam.set_draw_zoom(1.0, -6.0, 0.8)
	for _i: int in range(30):
		cam.step_framing(0.05)
	_check(cam.get_effective_fov() < 63.0, "CombatCamera draw zoom narrows smoothed FOV (got %.2f)" % cam.get_effective_fov())
	cam.set_draw_zoom(0.0, -6.0, 0.0)
	cam.trigger_fov_kick(4.0)
	cam.apply_recoil_impulse(Vector3(0.0, 0.0, 0.4))
	cam.add_combat_shake(0.35, Vector3.RIGHT)
	_check(cam.get_combat_camera_offset().length() > 0.0, "CombatCamera produces recoil/shake offset")
	var pre_state: Dictionary = cam.get_camera_state()
	cam.enter_tactical_overhead(Vector3(10.0, 0.0, -5.0))
	_check(cam.is_tactical_overhead(), "CombatCamera enters tactical overhead")
	cam.exit_tactical_overhead()
	var post_state: Dictionary = cam.get_camera_state()
	_check(int(post_state["mode_enum"]) == int(pre_state["mode_enum"]), "CombatCamera restores exact mode on tactical exit")
	cam.free()


func _verify_player_controller_slot9_and_feel() -> void:
	_check(PlayerControllerScript.VIEWMODEL_SLOT_ITEMS.has(9), "PlayerController VIEWMODEL_SLOT_ITEMS includes slot 9 bow")
	_check(str((PlayerControllerScript.VIEWMODEL_SLOT_ITEMS[9] as Dictionary).get("id", "")) == "bow", "Hotbar slot 9 maps to bow item id")
	var pc: PlayerController = PlayerControllerScript.new()
	pc.set_bow_draw_feel(1.0, 0.5)
	var feel: Dictionary = pc.get_bow_draw_feel_state()
	_check(float(feel.get("fov_offset_deg", 0.0)) <= -5.9 and float(feel.get("tremor_strength", 0.0)) > 0.5, "PlayerController bow draw feel applies -6 deg zoom and tremor")
	pc.apply_combat_recoil_offset(Vector3(0.2, 0.1, 0.4))
	_check((pc.get_bow_draw_feel_state().get("recoil_offset", Vector3.ZERO) as Vector3).length() > 0.0, "PlayerController converts combat recoil into local punch offset")
	pc.free()


func _verify_world_combat_service_spine() -> void:
	var host := Node3D.new()
	host.name = "MockWorldHost"
	root.add_child(host)

	var vfx: VfxPool = VfxPoolScript.new()
	vfx.name = "MockVfxPool"
	host.add_child(vfx)

	var ctx: WorldContext = WorldContextScript.new()
	ctx.world_root = host
	ctx.world_host = null

	var svc: WorldCombatService = WorldCombatServiceScript.new()
	_check(svc.configure(ctx) == OK, "WorldCombatService configures cleanly with CombatFeedback and EffectRoutes")
	_check(svc.get_combat_feedback() != null and svc.get_effect_routes() != null, "WorldCombatService owns CombatFeedback and EffectRoutes")

	# Verify 9-school selector cycling through all 9 schools
	var seen_schools: Dictionary = {}
	for _i: int in range(9):
		var cyc: Dictionary = svc.cycle_spell_school(1)
		_check(bool(cyc.get("ok", false)), "cycle_spell_school succeeds")
		seen_schools[str(cyc.get("school_id", ""))] = true
	_check(seen_schools.size() == 9, "Spell school selector cycles through all 9 canonical schools (got %d)" % seen_schools.size())

	# Verify dispatch_weapon_action_feedback publishes monotonic action_seq for melee & staff
	var r1: Dictionary = svc.dispatch_weapon_action_feedback("primary_press", {"combat_set": "2h_hammer", "kind": "hammer"}, {"action": "heavy", "hit_count": 1, "combo_step": 3}, Vector3.ZERO, Vector3.FORWARD)
	var r2: Dictionary = svc.dispatch_weapon_action_feedback("primary_press", {"combat_set": "magic_staff", "kind": "staff", "element": "lightning"}, {"action": "cast", "element": "lightning", "hit_count": 1}, Vector3.ZERO, Vector3.FORWARD)
	_check(bool(r1.get("ok", false)) and int(r1.get("action_seq", 0)) == 1, "dispatch_weapon_action_feedback publishes seq 1 for 2h_hammer")
	_check(bool(r2.get("ok", false)) and int(r2.get("action_seq", 0)) == 2 and str(r2.get("school_id", "")) == "lightning", "dispatch_weapon_action_feedback publishes seq 2 3-stage lightning spell")

	var telem_pre: Dictionary = svc.get_combat_spine_telemetry()
	_check(int(telem_pre.get("feedback_log_size", 0)) == 4, "Sequential spell staging defers detonation past frame 0 (log=%d)" % int(telem_pre.get("feedback_log_size", 0)))

	# Advance past flight delay so sequential detonation dispatches
	for _s: int in range(8):
		svc.step_combat_and_focus_fx(0.02)

	var telem: Dictionary = svc.get_combat_spine_telemetry()
	_check(int(telem.get("feedback_log_size", 0)) >= 5 and int(telem.get("rejected_feedback_count", -1)) == 0, "CombatFeedback log recorded all published events with 0 rejections")

	# Track 2B: Verify blade ribbon, hitspark_star, MultiMesh shard banks, OmniLight3D flash, and shared hit-flash overlay
	var ribbon_res: Dictionary = vfx.push_blade_sample("hero_main", Vector3.ZERO, Vector3(0.0, 1.0, 0.0), {"element": "fire"})
	vfx.push_blade_sample("hero_main", Vector3(0.2, 0.0, -0.3), Vector3(0.6, 1.0, -0.5), {"element": "fire"})
	_check(bool(ribbon_res.get("ok", false)), "VfxPool.push_blade_sample records live weapon blade segment")
	var spark_res: Dictionary = vfx.spawn_combat_actor("hitspark_star", Vector3(0.0, 1.0, -1.5), Vector3.FORWARD, {"element": "parry"})
	_check(bool(spark_res.get("ok", false)), "CombatVfxActors spawns hitspark_star")
	var spire_res: Dictionary = vfx.spawn_combat_actor("spell_orb_faceted", Vector3(0.0, 1.0, -2.0), Vector3.FORWARD, {"element": "frost"})
	_check(bool(spire_res.get("ok", false)) and str(spire_res.get("mesh_key", "")) == "frost_hex_spire", "Frost spell_orb_faceted uses sculpted frost_hex_spire geometry")
	var debris_n: int = vfx.spawn_shards("chamfered_debris", Vector3.ZERO, 6, Vector3.UP, Color.BROWN)
	var shard_n: int = vfx.spawn_shards("faceted_shard", Vector3.ZERO, 6, Vector3.UP, Color.CYAN)
	var spark_n: int = vfx.spawn_shards("diamond_spark", Vector3.ZERO, 6, Vector3.UP, Color.YELLOW)
	_check(debris_n == 6 and shard_n == 6 and spark_n == 6, "All 3 MultiMesh shard/debris/spark banks spawn cleanly")
	vfx.spawn_flash_light(Vector3(0.0, 1.2, -1.0), Color.ORANGE, 3.5, 6.0, 0.16)
	var dummy_mesh := MeshInstance3D.new()
	dummy_mesh.mesh = BoxMesh.new()
	host.add_child(dummy_mesh)
	_check(vfx.flash_target_hit(dummy_mesh, Color.WHITE, 0.09), "VfxPool.flash_target_hit attaches shared hit-flash overlay")
	for _t: int in range(20):
		vfx.step_combat_actors(0.016)
	_check(dummy_mesh.material_overlay == null, "Target hit-flash restores material_overlay after duration")
	host.remove_child(dummy_mesh)
	dummy_mesh.free()

	svc.on_dodge_cancelled_attack()

	# Clean shutdown: active_rid_holders == 0
	svc.shutdown()
	var shut: Dictionary = vfx.shutdown()
	_check(int(shut.get("active_rid_holders", -1)) == 0, "VfxPool.shutdown() leaves active_rid_holders == 0 (got %d)" % int(shut.get("active_rid_holders", -1)))
	root.remove_child(host)
	host.free()

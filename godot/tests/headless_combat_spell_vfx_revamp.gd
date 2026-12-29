extends SceneTree

## Headless verification for Track #14 (WP-COMBAT-SPELL-VFX-REVAMP):
## 1. All 6 VFX shaders load cleanly with 0 errors.
## 2. CombatVfxActors upgraded pool (48 actors, 8 OmniLight3D flashes, 4 MultiMesh banks,
##    22 actor kinds including spell_barrier/spell_aftermath/spell_heal_mandala,
##    5 new sculpted procedural mesh templates).
## 3. Full 4-phase spawn_spell_choreography across all 9 canonical schools + barrier/heal/aftermath
##    + spawn_mana_spiral + spawn_smoke_plume.
## 4. All martial actor kinds + CombatBladeRibbon across all 4 weapon_style modes.
## 5. CombatFeedback 4-stage charge/delivery/detonation/aftermath + fail-closed invariants + 0 object churn.
## 6. WaterSpellController.trigger_hydro_vfx + exact 0 mg conservation error.
## 7. Complete lifecycle expiration back to 0 active + VfxPool.shutdown() leaves
##    active_rid_holders == 0 and OBJECT_ORPHAN_NODE_COUNT delta == 0.

const CombatFeedbackScript = preload("res://scripts/combat_feedback.gd")
const CombatVfxActorsScript = preload("res://scripts/combat_vfx_actors.gd")
const CombatBladeRibbonScript = preload("res://scripts/combat_blade_ribbon.gd")
const VfxPoolScript = preload("res://scripts/vfx_pool.gd")
const WaterSpellScript = preload("res://scripts/water_spell.gd")

const VFX_SHADERS: Array[String] = [
	"res://shaders/seed_blade_ribbon.gdshader",
	"res://shaders/seed_vfx_slash.gdshader",
	"res://shaders/seed_vfx_beam_bolt.gdshader",
	"res://shaders/seed_vfx_volume_cel.gdshader",
	"res://shaders/seed_vfx_sigil.gdshader",
	"res://shaders/seed_hit_flash_overlay.gdshader",
]

const CANONICAL_SCHOOLS: Array[String] = [
	"fire", "frost", "lightning", "water", "arcane", "earth", "nature", "shadow", "holy",
]

const MARTIAL_KINDS: Array[String] = [
	"slash_arc", "heavy_cleave", "overhead_slam", "thrust_lance", "dual_flurry_x",
	"parry_dome", "shield_bash", "bow_trail", "bolt_streak", "hitspark_star",
]

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL: " + msg)


func _initialize() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_verify_vfx_shaders()
	_verify_combat_feedback_4phase()
	_verify_actors_choreography_ribbon_and_water()

	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = after_orphans - baseline_orphans
	_check(orphan_delta == 0, "Zero orphan node leaks after full Track 14 suite (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS: headless_combat_spell_vfx_revamp (%d/%d checks passed, orphan_delta=%d)" % [_checks, _checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL: headless_combat_spell_vfx_revamp (%d/%d passed, %d failed)" % [_checks - _failures.size(), _checks, _failures.size()])
		quit(1)


func _verify_vfx_shaders() -> void:
	for spath: String in VFX_SHADERS:
		_check(ResourceLoader.exists(spath), "Shader exists: %s" % spath)
		var res: Resource = load(spath)
		_check(res is Shader, "Shader loads as Shader resource: %s" % spath)
		if res is Shader:
			var sh: Shader = res as Shader
			_check(not sh.code.is_empty(), "Shader code non-empty: %s" % spath)


func _verify_combat_feedback_4phase() -> void:
	_check(CombatFeedbackScript.WEAPON_INTENT_CUES.keys().size() == 11, "WEAPON_INTENT_CUES stays strictly 11 keys")
	_check(CombatFeedbackScript.ELEMENTAL_FAMILY_PROFILES.keys().size() == 4, "ELEMENTAL_FAMILY_PROFILES stays strictly 4 keys")
	_check(CombatFeedbackScript.SPELL_SCHOOL_PROFILES.keys().size() == 9, "SPELL_SCHOOL_PROFILES stays strictly 9 keys")
	_check(CombatFeedbackScript.WEAPON_STYLE_PROFILES.keys().size() == 14, "WEAPON_STYLE_PROFILES retains all 14 styles")

	var fb: CombatFeedback = CombatFeedbackScript.new()

	# Fail-closed unpublished action_seq on aftermath stage
	var unpub_aft: Dictionary = fb.play_spell_stage(404, "fire", "aftermath")
	_check(not bool(unpub_aft.get("ok", true)) and str(unpub_aft.get("reason", "")) == "UnpublishedActionSeq", "play_spell_stage aftermath fails closed on unpublished action_seq")

	var seq: int = 1
	for school: String in CANONICAL_SCHOOLS:
		var prof: Dictionary = CombatFeedbackScript.get_spell_school_profile(school)
		_check(str(prof.get("aftermath_actor", "")) == "spell_aftermath", "School '%s' defines aftermath_actor" % school)
		_check(not str(prof.get("sigil_motif", "")).is_empty(), "School '%s' defines neutral sigil_motif" % school)
		_check(float(prof.get("light_energy", 0.0)) > 0.0, "School '%s' defines positive light_energy" % school)
		_check(float(prof.get("aftermath_duration_s", 0.0)) > 0.5, "School '%s' defines positive aftermath_duration_s" % school)

		fb.publish_action(seq, {"school": school})
		var r1: Dictionary = fb.play_spell_stage(seq, school, "charge")
		var r2: Dictionary = fb.play_spell_stage(seq, school, "delivery")
		var r3: Dictionary = fb.play_spell_stage(seq, school, "detonation", {"hit": true})
		var r4: Dictionary = fb.play_spell_stage(seq, school, "aftermath")
		_check(
			bool(r1.get("ok", false)) and bool(r2.get("ok", false)) and bool(r3.get("ok", false)) and bool(r4.get("ok", false)),
			"4-stage spell feedback succeeds for '%s'" % school
		)
		var p4: Dictionary = r4.get("payload", {}) as Dictionary
		_check(str(p4.get("actor_kind", "")) == "spell_aftermath" and str(p4.get("stage", "")) == "aftermath", "Stage 4 resolves spell_aftermath for '%s'" % school)
		seq += 1

	fb.publish_action(seq, {"school": "unknown"})
	var bad_school: Dictionary = fb.play_spell_stage(seq, "nonexistent_school", "aftermath")
	_check(not bool(bad_school.get("ok", true)) and str(bad_school.get("reason", "")) == "UnknownSpellSchool", "play_spell_stage rejects unknown school on aftermath")

	# Zero object churn across 600 step() ticks
	fb.schedule_hit_stop(0.08, "revamp_churn")
	fb.push_recoil(Vector3.BACK, 0.8)
	var objs_before: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
	for _i: int in range(600):
		fb.step(0.016)
	var objs_after: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
	_check(objs_after == objs_before, "CombatFeedback.step(0.016) has 0 object churn across 600 ticks (delta=%d)" % (objs_after - objs_before))

	fb.free()


func _verify_actors_choreography_ribbon_and_water() -> void:
	_check(CombatVfxActorsScript.DEFAULT_POOL_CAPACITY == 48, "CombatVfxActors DEFAULT_POOL_CAPACITY upgraded to 48")
	_check(CombatVfxActorsScript.FLASH_LIGHT_CAPACITY == 8, "CombatVfxActors FLASH_LIGHT_CAPACITY upgraded to 8")
	_check(CombatVfxActorsScript.ACTOR_KINDS.size() == 22, "CombatVfxActors defines all 22 actor kinds (19 existing + 3 new)")
	for new_k: String in ["spell_barrier", "spell_aftermath", "spell_heal_mandala"]:
		_check(CombatVfxActorsScript.is_supported_actor_kind(new_k), "CombatVfxActors supports '%s'" % new_k)

	var host := Node3D.new()
	host.name = "RevampTestHost"
	root.add_child(host)

	var vfx: VfxPool = VfxPoolScript.new()
	vfx.name = "RevampVfxPool"
	vfx.set_external_actor_stepping(true)
	host.add_child(vfx)

	# 1. Verify full 4-phase choreography across all 9 canonical schools
	for idx: int in range(CANONICAL_SCHOOLS.size()):
		var school: String = CANONICAL_SCHOOLS[idx]
		var orig := Vector3(float(idx) * 2.5, 0.2, 0.0)
		var tgt := orig + Vector3(0.0, 0.2, -5.5)
		var ch_res: Dictionary = vfx.spawn_spell_choreography(school, orig, tgt, {"radius": 1.35, "scale": 1.0})
		_check(
			bool(ch_res.get("ok", false)) and int(ch_res.get("phases_scheduled", 0)) == 4,
			"4-phase choreography schedules all 4 phases for '%s'" % school
		)

	# Verify pool telemetry right after spawning choreographies
	var stats_mid: Dictionary = vfx.get_pool_stats()
	var actor_stats: Dictionary = stats_mid.get("combat_actor_stats", {}) as Dictionary
	_check(int(actor_stats.get("pool_capacity", 0)) == 48, "Actor pool allocated 48 slots")
	_check(int(actor_stats.get("flash_light_capacity", 0)) == 8, "Flash light rig allocated 8 OmniLight3D nodes")
	_check(int(actor_stats.get("multimesh_banks", 0)) == 4, "MultiMesh pool allocated 4 banks")
	var bank_names: Array = actor_stats.get("bank_names", []) as Array
	_check(bank_names.has("voxel_smoke_mote"), "4th MultiMesh bank 'voxel_smoke_mote' present")
	_check(int(actor_stats.get("mesh_template_count", 0)) >= 36, "Mesh templates include all 5 new procedural meshes (got %d)" % int(actor_stats.get("mesh_template_count", 0)))
	_check(int(actor_stats.get("active_choreographies", 0)) > 0, "Deferred 4-phase choreography stages queued")
	_check(vfx.has_active_actors(), "VfxPool.has_active_actors() reports active choreographies/actors")

	# Direct spawn of 3 new canonical actor kinds + smoke plume + mana spiral
	var r_bar: Dictionary = vfx.spawn_combat_actor("spell_barrier", Vector3(0.0, 0.0, 2.0), Vector3.FORWARD, {"element": "barrier", "radius": 1.8})
	var r_heal: Dictionary = vfx.spawn_combat_actor("spell_heal_mandala", Vector3(3.0, 0.0, 2.0), Vector3.FORWARD, {"element": "heal", "radius": 2.0})
	var r_aft: Dictionary = vfx.spawn_combat_actor("spell_aftermath", Vector3(6.0, 0.0, 2.0), Vector3.FORWARD, {"element": "fire", "radius": 1.8})
	_check(bool(r_bar.get("ok", false)) and str(r_bar.get("mesh_key", "")) == "hex_barrier_dome", "spell_barrier uses hex_barrier_dome")
	_check(bool(r_heal.get("ok", false)) and str(r_heal.get("mesh_key", "")) == "sigil_disc", "spell_heal_mandala spawns cleanly")
	_check(bool(r_aft.get("ok", false)) and str(r_aft.get("mesh_key", "")) == "sigil_disc", "spell_aftermath spawns cleanly")

	var smoke_n: int = vfx.spawn_smoke_plume(Vector3(0.0, 0.4, 0.0), 8, 0.5)
	var spiral_n: int = vfx.spawn_mana_spiral(Vector3(1.0, 0.2, 0.0), 10, 1.2)
	_check(smoke_n == 8 and spiral_n == 10, "VfxPool.spawn_smoke_plume and spawn_mana_spiral populate 4th MultiMesh bank")

	# 2. Verify all martial actor kinds
	for mkind: String in MARTIAL_KINDS:
		var m_res: Dictionary = vfx.spawn_combat_actor(mkind, Vector3(0.0, 1.0, -2.0), Vector3.FORWARD, {
			"element": "parry" if mkind == "parry_dome" else "martial",
			"target_pos": Vector3(0.0, 1.0, -7.0),
			"combo_step": 3,
		})
		_check(bool(m_res.get("ok", false)), "Martial actor '%s' spawns cleanly" % mkind)

	# 3. Verify CombatBladeRibbon across all 4 weapon_style modes
	var ribbon_styles: Array[String] = ["agile", "heavy", "thrust", "arrow"]
	for s_idx: int in range(ribbon_styles.size()):
		var wstyle: String = ribbon_styles[s_idx]
		var em_id: String = "blade_%s" % wstyle
		var p1: Dictionary = vfx.push_blade_sample(em_id, Vector3(float(s_idx), 1.0, 0.0), Vector3(float(s_idx), 2.1, -0.2), {"weapon_style": wstyle})
		var p2: Dictionary = vfx.push_blade_sample(em_id, Vector3(float(s_idx) + 0.2, 1.0, -0.4), Vector3(float(s_idx) + 0.5, 2.0, -0.9), {"weapon_style": wstyle})
		var p3: Dictionary = vfx.push_blade_sample(em_id, Vector3(float(s_idx) + 0.4, 0.9, -0.8), Vector3(float(s_idx) + 0.9, 1.8, -1.5), {"weapon_style": wstyle})
		_check(
			bool(p1.get("ok", false)) and bool(p2.get("ok", false)) and bool(p3.get("ok", false)) and int(p3.get("weapon_style", -1)) == s_idx,
			"CombatBladeRibbon supports weapon_style '%s' (index=%d)" % [wstyle, s_idx]
		)
		vfx.stop_blade_ribbon(em_id)

	# 4. Verify WaterSpellController hydro VFX bridge + 0 mg conservation error
	var ws: WaterSpellController = WaterSpellScript.new()
	host.add_child(ws)
	_check(ws.register_water_store("reservoir", 50000000, 20000000), "WaterSpellController registers test water store")
	var caster: Dictionary = {"mana": 100.0, "cooldown_remaining_s": 0.0, "active_cast_seq": 0, "aim_dir": Vector3.FORWARD}
	var prep: Dictionary = ws.prepare_spell(
		caster,
		{"type": "water_store", "store_id": "reservoir"},
		"orb",
		{"type": "orb", "radius_m": 0.15, "speed_mps": 12.0},
		250.0,
		1001
	)
	_check(bool(prep.get("ok", false)), "WaterSpellController prepare_spell succeeds")
	var inj: Dictionary = prep.get("injection", {}) as Dictionary
	var stepped_mg: int = ws.step_spell_injection(inj, 0.25, 0.5)
	_check(stepped_mg > 0, "WaterSpellController step_spell_injection advances mass")
	ws.cancel_or_interrupt_spell(inj)
	_check(ws.get_conservation_error_mg() == 0, "WaterSpellController maintains exact 0 mg conservation error (got %d)" % ws.get_conservation_error_mg())

	for hkind: String in ["orb", "jet", "wave", "freeze", "thaw"]:
		var hvfx: Dictionary = ws.trigger_hydro_vfx(vfx, hkind, Vector3(0.0, 1.0, 0.0), Vector3(0.0, 1.0, -5.0), 4000000, 1.2)
		_check(
			bool(hvfx.get("ok", false)) and int(hvfx.get("droplets_spawned", 0)) > 0 and bool(hvfx.get("flash_triggered", false)),
			"WaterSpellController.trigger_hydro_vfx succeeds for '%s'" % hkind
		)
	_check(ws.get_conservation_error_mg() == 0, "WaterSpellController VFX bridge never mutates conservation ledger")

	# 5. Step through complete lifecycle until ALL actors, deferred stages, MultiMesh shards/smoke/motes,
	#    blade ribbons, and OmniLight3D flashes expire cleanly back to 0 active.
	for _tick: int in range(180):
		vfx.step_combat_actors(0.05)

	var stats_end: Dictionary = vfx.get_pool_stats()
	var end_actor_stats: Dictionary = stats_end.get("combat_actor_stats", {}) as Dictionary
	var end_ribbon_stats: Dictionary = stats_end.get("blade_ribbon_stats", {}) as Dictionary
	_check(not vfx.has_active_actors(), "All VFX actors, deferred phases, MultiMesh motes, lights, and ribbons expire to 0 active")
	_check(int(end_actor_stats.get("active_actors", -1)) == 0, "active_actors == 0 after full lifecycle")
	_check(int(end_actor_stats.get("active_shards", -1)) == 0, "active_shards (all 4 banks) == 0 after full lifecycle")
	_check(int(end_actor_stats.get("active_lights", -1)) == 0, "active_lights == 0 after full lifecycle")
	_check(int(end_actor_stats.get("active_choreographies", -1)) == 0, "active_choreographies == 0 after full lifecycle")
	_check(int(end_ribbon_stats.get("active_trails", -1)) == 0, "active_trails == 0 after full lifecycle")

	# 6. Clean teardown: active_rid_holders == 0 and 0 orphan nodes
	var shut: Dictionary = vfx.shutdown()
	_check(int(shut.get("active_rid_holders", -1)) == 0, "VfxPool.shutdown() leaves active_rid_holders == 0 (got %d)" % int(shut.get("active_rid_holders", -1)))
	# Idempotent second shutdown
	var shut2: Dictionary = vfx.shutdown()
	_check(int(shut2.get("active_rid_holders", -1)) == 0, "Second VfxPool.shutdown() is idempotent with active_rid_holders == 0")

	root.remove_child(host)
	host.free()

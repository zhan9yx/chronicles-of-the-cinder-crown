extends SceneTree

## Headless verification for Track #14 (WP-COMBAT-SPELL-VFX-REVAMP + Round-3 Polish):
## 1. All 6 VFX shaders load cleanly with 0 errors.
## 2. Explicit 3-tier intensity ladder (vfx_tier = 1 grounded_basic | 2 adventurer_skill | 3 epic_super_tier)
##    across melee swings, CombatBladeRibbon (Tier 1 hides HDR edge), CombatFeedback, and spell choreography.
## 3. 5 MultiMesh banks (192 capacity each, including "micro_flek") + spawn_elemental_particle_swarm
##    across all elemental, martial, and biological schools (zero built-in particle process materials).
## 4. All 27 actor kinds including 5 creature biological skill presets:
##    venom_sting, venom_spit, poison_cloud, spider_silk_shot, web_snare + bio choreography.
## 5. CombatFeedback 4-stage charge/delivery/detonation/aftermath + vfx_tier forwarding + 0 object churn.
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

const BIO_KINDS: Array[String] = [
	"venom_sting", "venom_spit", "poison_cloud", "spider_silk_shot", "web_snare",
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
	_verify_combat_feedback_4phase_and_tiers()
	_verify_actors_tiers_swarms_bio_ribbon_and_water()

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


func _verify_combat_feedback_4phase_and_tiers() -> void:
	_check(CombatFeedbackScript.WEAPON_INTENT_CUES.keys().size() == 11, "WEAPON_INTENT_CUES stays strictly 11 keys")
	_check(CombatFeedbackScript.ELEMENTAL_FAMILY_PROFILES.keys().size() == 4, "ELEMENTAL_FAMILY_PROFILES stays strictly 4 keys")
	_check(CombatFeedbackScript.SPELL_SCHOOL_PROFILES.keys().size() == 9, "SPELL_SCHOOL_PROFILES stays strictly 9 keys")
	_check(CombatFeedbackScript.WEAPON_STYLE_PROFILES.keys().size() == 14, "WEAPON_STYLE_PROFILES retains all 14 styles")

	# Verify resolve_vfx_tier across int and string tokens
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "grounded_basic"}) == 1, "resolve_vfx_tier maps grounded_basic -> 1")
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "adventurer_skill"}) == 2, "resolve_vfx_tier maps adventurer_skill -> 2")
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "epic_super_tier"}) == 3, "resolve_vfx_tier maps epic_super_tier -> 3")
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "basic"}) == 1, "resolve_vfx_tier maps basic -> 1")
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "ultimate"}) == 3, "resolve_vfx_tier maps ultimate -> 3")

	var fb: CombatFeedback = CombatFeedbackScript.new()

	# Fail-closed unpublished action_seq on aftermath stage
	var unpub_aft: Dictionary = fb.play_spell_stage(404, "fire", "aftermath")
	_check(not bool(unpub_aft.get("ok", true)) and str(unpub_aft.get("reason", "")) == "UnpublishedActionSeq", "play_spell_stage aftermath fails closed on unpublished action_seq")

	# Verify weapon style tier defaults (light swing = 1, finisher = 2, explicit override = 3)
	fb.publish_action(500, {})
	var w_light: Dictionary = fb.play_weapon_style(500, "1h_sword", "swing", {"combo_step": 1})
	_check(bool(w_light.get("ok", false)) and int((w_light.get("payload", {}) as Dictionary).get("vfx_tier", 0)) == 1, "Light weapon swing defaults to vfx_tier == 1")
	fb.publish_action(501, {})
	var w_fin: Dictionary = fb.play_weapon_style(501, "1h_sword", "impact", {"combo_step": 3, "is_finisher": true})
	_check(bool(w_fin.get("ok", false)) and int((w_fin.get("payload", {}) as Dictionary).get("vfx_tier", 0)) == 2, "Weapon finisher defaults to vfx_tier == 2")
	fb.publish_action(502, {})
	var w_epic: Dictionary = fb.play_weapon_style(502, "2h_greatsword", "impact", {"vfx_tier": "epic_super_tier"})
	_check(bool(w_epic.get("ok", false)) and int((w_epic.get("payload", {}) as Dictionary).get("vfx_tier", 0)) == 3, "Weapon impact forwards explicit vfx_tier == 3")

	var seq: int = 1
	for school: String in CANONICAL_SCHOOLS:
		var prof: Dictionary = CombatFeedbackScript.get_spell_school_profile(school)
		_check(str(prof.get("aftermath_actor", "")) == "spell_aftermath", "School '%s' defines aftermath_actor" % school)
		_check(not str(prof.get("sigil_motif", "")).is_empty(), "School '%s' defines neutral sigil_motif" % school)
		_check(float(prof.get("light_energy", 0.0)) > 0.0, "School '%s' defines positive light_energy" % school)
		_check(float(prof.get("aftermath_duration_s", 0.0)) > 0.5, "School '%s' defines positive aftermath_duration_s" % school)

		fb.publish_action(seq, {"school": school})
		var r1: Dictionary = fb.play_spell_stage(seq, school, "charge", {"vfx_tier": 1})
		var r2: Dictionary = fb.play_spell_stage(seq, school, "delivery", {"vfx_tier": 2})
		var r3: Dictionary = fb.play_spell_stage(seq, school, "detonation", {"hit": true, "vfx_tier": 3})
		var r4: Dictionary = fb.play_spell_stage(seq, school, "aftermath", {"vfx_tier": 3})
		_check(
			bool(r1.get("ok", false)) and bool(r2.get("ok", false)) and bool(r3.get("ok", false)) and bool(r4.get("ok", false)),
			"4-stage spell feedback succeeds for '%s'" % school
		)
		var p1: Dictionary = r1.get("payload", {}) as Dictionary
		var p4: Dictionary = r4.get("payload", {}) as Dictionary
		_check(int(p1.get("vfx_tier", 0)) == 1 and int(p4.get("vfx_tier", 0)) == 3, "Spell stages forward vfx_tier cleanly for '%s'" % school)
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


func _verify_actors_tiers_swarms_bio_ribbon_and_water() -> void:
	_check(CombatVfxActorsScript.DEFAULT_POOL_CAPACITY == 48, "CombatVfxActors DEFAULT_POOL_CAPACITY == 48")
	_check(CombatVfxActorsScript.MULTIMESH_BANK_CAPACITY == 192, "CombatVfxActors MULTIMESH_BANK_CAPACITY raised to 192")
	_check(CombatVfxActorsScript.FLASH_LIGHT_CAPACITY == 8, "CombatVfxActors FLASH_LIGHT_CAPACITY == 8")
	_check(CombatVfxActorsScript.ACTOR_KINDS.size() == 27, "CombatVfxActors defines all 27 actor kinds (22 + 5 bio kinds)")
	for req_k: String in ["spell_barrier", "spell_aftermath", "spell_heal_mandala", "venom_sting", "venom_spit", "poison_cloud", "spider_silk_shot", "web_snare"]:
		_check(CombatVfxActorsScript.is_supported_actor_kind(req_k), "CombatVfxActors supports '%s'" % req_k)

	var host := Node3D.new()
	host.name = "RevampTestHost"
	root.add_child(host)

	var vfx: VfxPool = VfxPoolScript.new()
	vfx.name = "RevampVfxPool"
	vfx.set_external_actor_stepping(true)
	host.add_child(vfx)

	# 1. Verify 3-tier escalation on melee swings (Tier 1 grounded vs Tier 2 skill vs Tier 3 epic)
	var m_t1: Dictionary = vfx.spawn_combat_actor("heavy_cleave", Vector3.ZERO, Vector3.FORWARD, {"vfx_tier": "grounded_basic"})
	var m_t2: Dictionary = vfx.spawn_combat_actor("heavy_cleave", Vector3(2.0, 0.0, 0.0), Vector3.FORWARD, {"vfx_tier": "adventurer_skill"})
	var m_t3: Dictionary = vfx.spawn_combat_actor("heavy_cleave", Vector3(4.0, 0.0, 0.0), Vector3.FORWARD, {"vfx_tier": "epic_super_tier"})
	_check(
		bool(m_t1.get("ok", false)) and int(m_t1.get("vfx_tier", 0)) == 1 and not bool(m_t1.get("has_core", true)) and is_zero_approx(float(m_t1.get("flash_energy", 1.0))),
		"Tier-1 grounded melee swing hides HDR core pass and emits zero explosion flash light"
	)
	_check(
		bool(m_t2.get("ok", false)) and int(m_t2.get("vfx_tier", 0)) == 2 and bool(m_t2.get("has_core", false)) and float(m_t2.get("flash_energy", 0.0)) > 2.0,
		"Tier-2 adventurer melee skill enables HDR core pass and flash light"
	)
	_check(
		bool(m_t3.get("ok", false)) and int(m_t3.get("vfx_tier", 0)) == 3 and float(m_t3.get("flash_energy", 0.0)) > float(m_t2.get("flash_energy", 0.0)),
		"Tier-3 epic melee skill escalates flash energy above Tier-2"
	)

	# 2. Verify 3-tier escalation on spell choreography (Tier 1 cantrip vs Tier 2 vs Tier 3 Overlord stack)
	var c_t1: Dictionary = vfx.spawn_spell_choreography("fire", Vector3(0.0, 0.2, 0.0), Vector3(0.0, 0.2, -5.0), {"vfx_tier": 1})
	var c_t2: Dictionary = vfx.spawn_spell_choreography("fire", Vector3(3.0, 0.2, 0.0), Vector3(3.0, 0.2, -5.0), {"vfx_tier": 2})
	var c_t3: Dictionary = vfx.spawn_spell_choreography("fire", Vector3(6.0, 0.2, 0.0), Vector3(6.0, 0.2, -5.0), {"vfx_tier": 3})
	_check(
		bool(c_t1.get("ok", false)) and int(c_t1.get("vfx_tier", 0)) == 1 and not bool(c_t1.get("phase1_has_sub", true)) and not bool(c_t1.get("phase1_has_sub2", true)) and float(c_t1.get("phase1_flash_energy", 9.0)) <= 1.3,
		"Tier-1 cantrip keeps compact single floor ring (has_sub == false, has_sub2 == false, flash <= 1.3)"
	)
	_check(
		bool(c_t2.get("ok", false)) and int(c_t2.get("vfx_tier", 0)) == 2 and not bool(c_t2.get("phase1_has_sub", true)),
		"Tier-2 adventurer spell uses clean dual-tier circle without Overlord cylinder"
	)
	_check(
		bool(c_t3.get("ok", false)) and int(c_t3.get("vfx_tier", 0)) == 3 and bool(c_t3.get("phase1_has_sub", false)) and bool(c_t3.get("phase1_has_sub2", false)),
		"Tier-3 epic spell spawns full Overlord/BG3 4-layer stack (rising rune cylinder + elevated crown)"
	)

	# 3. Verify full 4-phase choreography across all 9 canonical schools + bio schools ("venom", "silk")
	for idx: int in range(CANONICAL_SCHOOLS.size()):
		var school: String = CANONICAL_SCHOOLS[idx]
		var orig := Vector3(float(idx) * 2.5, 0.2, 0.0)
		var tgt := orig + Vector3(0.0, 0.2, -5.5)
		var ch_res: Dictionary = vfx.spawn_spell_choreography(school, orig, tgt, {"radius": 1.35, "scale": 1.0, "vfx_tier": 3})
		_check(
			bool(ch_res.get("ok", false)) and int(ch_res.get("phases_scheduled", 0)) == 4,
			"4-phase choreography schedules all 4 phases for '%s'" % school
		)

	var ch_venom: Dictionary = vfx.spawn_spell_choreography("venom", Vector3(0.0, 0.2, 3.0), Vector3(0.0, 0.2, -3.0), {"vfx_tier": 2})
	var ch_silk: Dictionary = vfx.spawn_spell_choreography("silk", Vector3(2.0, 0.2, 3.0), Vector3(2.0, 0.2, -3.0), {"vfx_tier": 2})
	_check(
		bool(ch_venom.get("ok", false)) and str(ch_venom.get("delivery_actor", "")) == "venom_spit" and str(ch_venom.get("detonation_actor", "")) == "poison_cloud",
		"Bio choreography 'venom' sequences venom_spit -> poison_cloud"
	)
	_check(
		bool(ch_silk.get("ok", false)) and str(ch_silk.get("delivery_actor", "")) == "spider_silk_shot" and str(ch_silk.get("detonation_actor", "")) == "web_snare",
		"Bio choreography 'silk' sequences spider_silk_shot -> web_snare"
	)

	# 4. Verify 5 MultiMesh banks + spawn_elemental_particle_swarm across all elements + bio + martial
	var stats_mid: Dictionary = vfx.get_pool_stats()
	var actor_stats: Dictionary = stats_mid.get("combat_actor_stats", {}) as Dictionary
	_check(int(actor_stats.get("pool_capacity", 0)) == 48, "Actor pool allocated 48 slots")
	_check(int(actor_stats.get("flash_light_capacity", 0)) == 8, "Flash light rig allocated 8 OmniLight3D nodes")
	_check(int(actor_stats.get("multimesh_banks", 0)) == 5, "MultiMesh pool allocated all 5 banks")
	var bank_names: Array = actor_stats.get("bank_names", []) as Array
	_check(bank_names.has("voxel_smoke_mote") and bank_names.has("micro_flek"), "MultiMesh banks include voxel_smoke_mote and micro_flek")
	_check(int(actor_stats.get("mesh_template_count", 0)) >= 38, "Mesh templates include all procedural meshes including spiderweb_snare_mesh & venom_droplet_cluster (got %d)" % int(actor_stats.get("mesh_template_count", 0)))

	for sw_school: String in ["fire", "frost", "lightning", "water", "holy", "nature", "venom", "silk", "shadow", "arcane", "earth", "martial"]:
		var sw_n: int = vfx.spawn_elemental_particle_swarm(sw_school, Vector3(0.0, 0.5, 0.0), 16, 2, Vector3.UP)
		_check(sw_n >= 6, "spawn_elemental_particle_swarm spawns micro-voxel particles for '%s' (got %d)" % [sw_school, sw_n])

	# 5. Verify direct spawn of all 5 creature biological skill actor kinds
	for bkind: String in BIO_KINDS:
		var b_res: Dictionary = vfx.spawn_combat_actor(bkind, Vector3(0.0, 0.5, 1.0), Vector3.FORWARD, {
			"target_pos": Vector3(0.0, 0.5, -5.0),
			"vfx_tier": 2,
		})
		_check(bool(b_res.get("ok", false)), "Creature bio actor '%s' spawns cleanly" % bkind)

	# 6. Verify all martial actor kinds
	for mkind: String in MARTIAL_KINDS:
		var m_res: Dictionary = vfx.spawn_combat_actor(mkind, Vector3(0.0, 1.0, -2.0), Vector3.FORWARD, {
			"element": "parry" if mkind == "parry_dome" else "martial",
			"target_pos": Vector3(0.0, 1.0, -7.0),
			"combo_step": 3,
			"vfx_tier": 2,
		})
		_check(bool(m_res.get("ok", false)), "Martial actor '%s' spawns cleanly" % mkind)

	# 7. Verify CombatBladeRibbon across all 4 weapon_style modes AND Tier 1 hiding HDR edge
	var r_t1_a: Dictionary = vfx.push_blade_sample("blade_t1_grounded", Vector3(0.0, 1.0, 0.0), Vector3(0.0, 2.0, -0.2), {"weapon_style": "agile", "vfx_tier": 1})
	var r_t1_b: Dictionary = vfx.push_blade_sample("blade_t1_grounded", Vector3(0.3, 1.0, -0.4), Vector3(0.6, 2.0, -0.8), {"weapon_style": "agile", "vfx_tier": 1})
	_check(
		bool(r_t1_a.get("ok", false)) and bool(r_t1_b.get("ok", false)) and int(r_t1_b.get("vfx_tier", 0)) == 1 and not bool(r_t1_b.get("edge_visible", true)),
		"CombatBladeRibbon vfx_tier == 1 hides additive HDR edge pass"
	)
	vfx.stop_blade_ribbon("blade_t1_grounded")

	var ribbon_styles: Array[String] = ["agile", "heavy", "thrust", "arrow"]
	for s_idx: int in range(ribbon_styles.size()):
		var wstyle: String = ribbon_styles[s_idx]
		var em_id: String = "blade_%s" % wstyle
		var p1: Dictionary = vfx.push_blade_sample(em_id, Vector3(float(s_idx), 1.0, 0.0), Vector3(float(s_idx), 2.1, -0.2), {"weapon_style": wstyle, "vfx_tier": 2})
		var p2: Dictionary = vfx.push_blade_sample(em_id, Vector3(float(s_idx) + 0.2, 1.0, -0.4), Vector3(float(s_idx) + 0.5, 2.0, -0.9), {"weapon_style": wstyle, "vfx_tier": 2})
		var p3: Dictionary = vfx.push_blade_sample(em_id, Vector3(float(s_idx) + 0.4, 0.9, -0.8), Vector3(float(s_idx) + 0.9, 1.8, -1.5), {"weapon_style": wstyle, "vfx_tier": 2})
		_check(
			bool(p1.get("ok", false)) and bool(p2.get("ok", false)) and bool(p3.get("ok", false)) and int(p3.get("weapon_style", -1)) == s_idx and bool(p3.get("edge_visible", false)),
			"CombatBladeRibbon supports weapon_style '%s' at Tier 2 with HDR edge (index=%d)" % [wstyle, s_idx]
		)
		vfx.stop_blade_ribbon(em_id)

	# 8. Verify WaterSpellController hydro VFX bridge + 0 mg conservation error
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

	# 9. Step through complete lifecycle until ALL actors, deferred stages, all 5 MultiMesh banks,
	#    blade ribbons, and OmniLight3D flashes expire cleanly back to 0 active.
	for _tick: int in range(200):
		vfx.step_combat_actors(0.05)

	var stats_end: Dictionary = vfx.get_pool_stats()
	var end_actor_stats: Dictionary = stats_end.get("combat_actor_stats", {}) as Dictionary
	var end_ribbon_stats: Dictionary = stats_end.get("blade_ribbon_stats", {}) as Dictionary
	_check(not vfx.has_active_actors(), "All VFX actors, deferred phases, 5 MultiMesh banks, lights, and ribbons expire to 0 active")
	_check(int(end_actor_stats.get("active_actors", -1)) == 0, "active_actors == 0 after full lifecycle")
	_check(int(end_actor_stats.get("active_shards", -1)) == 0, "active_shards (all 5 banks) == 0 after full lifecycle")
	_check(int(end_actor_stats.get("active_lights", -1)) == 0, "active_lights == 0 after full lifecycle")
	_check(int(end_actor_stats.get("active_choreographies", -1)) == 0, "active_choreographies == 0 after full lifecycle")
	_check(int(end_ribbon_stats.get("active_trails", -1)) == 0, "active_trails == 0 after full lifecycle")

	# 10. Clean teardown: active_rid_holders == 0 and 0 orphan nodes
	var shut: Dictionary = vfx.shutdown()
	_check(int(shut.get("active_rid_holders", -1)) == 0, "VfxPool.shutdown() leaves active_rid_holders == 0 (got %d)" % int(shut.get("active_rid_holders", -1)))
	var shut2: Dictionary = vfx.shutdown()
	_check(int(shut2.get("active_rid_holders", -1)) == 0, "Second VfxPool.shutdown() is idempotent with active_rid_holders == 0")

	root.remove_child(host)
	host.free()

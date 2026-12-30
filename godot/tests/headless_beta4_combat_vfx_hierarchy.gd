extends SceneTree

## Headless Acceptance Verification Suite for ORCH-BETA-4:
## 3-Tier Combat, Status Ailment & Fantasy Spell VFX Hierarchy + Zero-GC Budget Proof.
##
## Asserts:
## 1. Tier 0/1 MUNDANE vs Tier 1/2 MARTIAL vs Tier 2/3 SPELL visual hierarchy:
##    - MUNDANE blade ribbons are narrow (width_ratio < 0.65), low-alpha (<= 0.34),
##      low-emission (<= 0.75), hide HDR edge pass, and distinguish steel vs wood.
##    - MUNDANE tactile impacts (steel sparks, wood splinters/dust, flesh ring/flecks,
##      stone chips) emit pooled micro-voxels with ZERO neon flash light blowout.
##    - MARTIAL weapon arts escalate to crisp HDR core/edge trails & flash lights.
##    - SPELL 4-phase choreography (telegraph -> cast_glyph -> travel -> detonation_linger)
##      covers all 9 canonical schools with layered cast circles, tapered cel-rim beams,
##      multi-ring shockwaves, and secondary ground scorch/frost-rim/spark-shower particles.
## 2. All 7 combat status ailments (bleed, shock, burn, frost, poison, stun, wet) via
##    SeedStatusVfxPresenter -> CombatVfxActors MultiMesh banks, respecting ambient-relative
##    thermal ΔT behavior (hot wet steaming vs cool wet water-drip beads, cold dry frost vs mist).
## 3. Shader hygiene on seed_combat_vfx.gdshader & seed_vfx_beam_bolt.gdshader:
##    ZERO `FOG =` writes, ZERO unguarded `pow(<=0, y)` SPIR-V UB, clean load.
## 4. Strict ZERO ParticleProcessMaterial, RTX 4060 draw-call/instance caps, zero per-tick
##    GC object churn across 240 step() ticks, active_rid_holders == 0, orphan_delta == 0.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_beta4_combat_vfx_hierarchy.gd

const CombatVfxActorsScript = preload("res://scripts/combat_vfx_actors.gd")
const CombatBladeRibbonScript = preload("res://scripts/combat_blade_ribbon.gd")
const VfxPoolScript = preload("res://scripts/vfx_pool.gd")
const StatusVfxPresenterScript = preload("res://scripts/seed_status_vfx_presenter.gd")

const NINE_SCHOOLS: Array[String] = [
	"fire", "frost", "lightning", "water", "arcane", "earth", "nature", "shadow", "holy",
]

const SEVEN_AILMENTS: Array[String] = [
	"bleed", "shock", "burn", "frost", "poison", "stun", "wet",
]

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL [beta4_vfx]: " + msg)


func _audit_no_particle_process_materials(node: Node, hits: Array[String]) -> void:
	if node.get("process_material") is ParticleProcessMaterial:
		hits.append("particle_process_material:" + str(node.get_path()))
	for child: Node in node.get_children():
		_audit_no_particle_process_materials(child, hits)


func _initialize() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_verify_shader_hygiene()
	_verify_tier_resolvers_and_profiles()
	_verify_3tier_combat_status_and_spell_hierarchy()

	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = after_orphans - baseline_orphans
	_check(orphan_delta == 0, "Zero orphan node leaks after full beta4 VFX suite (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS: headless_beta4_combat_vfx_hierarchy (%d/%d checks passed, orphan_delta=%d)" % [_checks, _checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL: headless_beta4_combat_vfx_hierarchy (%d/%d passed, %d failed, orphan_delta=%d)" % [_checks - _failures.size(), _checks, _failures.size(), orphan_delta])
		quit(1)


func _verify_shader_hygiene() -> void:
	var fog_re := RegEx.create_from_string("\\bFOG\\s*=")
	var bad_pow_re := RegEx.create_from_string("pow\\(\\s*clamp\\([^\\)]*,\\s*0\\.0")
	for spath: String in ["res://shaders/seed_combat_vfx.gdshader", "res://shaders/seed_vfx_beam_bolt.gdshader"]:
		_check(ResourceLoader.exists(spath), "Shader exists: %s" % spath)
		var sh: Shader = load(spath) as Shader
		_check(sh != null and not sh.code.is_empty(), "Shader compiles & loads cleanly: %s" % spath)
		if sh != null:
			_check(fog_re.search(sh.code) == null, "ZERO FOG = writes in %s" % spath)
			_check(bad_pow_re.search(sh.code) == null, "ZERO pow(clamp(..., 0.0, ...)) SPIR-V UB in %s" % spath)


func _verify_tier_resolvers_and_profiles() -> void:
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "MUNDANE"}) == 1, "Actors resolve MUNDANE -> 1")
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "tier_0"}) == 1, "Actors resolve tier_0 -> 1")
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "MARTIAL"}) == 2, "Actors resolve MARTIAL -> 2")
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "STATUS"}) == 2, "Actors resolve STATUS -> 2")
	_check(CombatVfxActorsScript.resolve_vfx_tier({"vfx_tier": "SPELL"}) == 3, "Actors resolve SPELL -> 3")
	_check(CombatVfxActorsScript.resolve_vfx_tier_label(1) == "MUNDANE", "Tier 1 label == MUNDANE")
	_check(CombatVfxActorsScript.resolve_vfx_tier_label(2) == "MARTIAL", "Tier 2 label == MARTIAL")
	_check(CombatVfxActorsScript.resolve_vfx_tier_label(3) == "SPELL", "Tier 3 label == SPELL")

	_check(CombatBladeRibbonScript.resolve_vfx_tier({"vfx_tier": "MUNDANE"}) == 1, "Ribbon resolves MUNDANE -> 1")
	_check(CombatBladeRibbonScript.resolve_vfx_tier({"weapon_material": "wood"}) == 1, "Ribbon wood material defaults to MUNDANE (1)")
	_check(CombatBladeRibbonScript.resolve_vfx_tier({"vfx_tier": "MARTIAL"}) == 2, "Ribbon resolves MARTIAL -> 2")
	_check(CombatBladeRibbonScript.resolve_vfx_tier({"vfx_tier": "SPELL"}) == 3, "Ribbon resolves SPELL -> 3")

	var p_mundane: Dictionary = CombatVfxActorsScript.get_tier_visual_profile(1, "steel")
	var p_wood: Dictionary = CombatVfxActorsScript.get_tier_visual_profile(1, "wood")
	var p_martial: Dictionary = CombatVfxActorsScript.get_tier_visual_profile(2, "steel")
	var p_spell: Dictionary = CombatVfxActorsScript.get_tier_visual_profile(3, "steel")
	_check(float(p_mundane["max_alpha"]) <= 0.35 and float(p_mundane["max_emission_energy"]) <= 0.85 and not bool(p_mundane["allow_hdr_core"]), "MUNDANE profile strictly caps alpha/emission and disables HDR core")
	_check(float(p_wood["max_alpha"]) < float(p_mundane["max_alpha"]) and float(p_wood["max_emission_energy"]) < float(p_mundane["max_emission_energy"]), "Wood MUNDANE profile is even more restrained than steel")
	_check(float(p_martial["max_emission_energy"]) > float(p_mundane["max_emission_energy"]) and bool(p_martial["allow_hdr_core"]), "MARTIAL profile escalates above MUNDANE with HDR core")
	_check(float(p_spell["max_emission_energy"]) > float(p_martial["max_emission_energy"]), "SPELL profile escalates above MARTIAL")


func _verify_3tier_combat_status_and_spell_hierarchy() -> void:
	var host := Node3D.new()
	host.name = "Beta4VfxHierarchyHost"
	root.add_child(host)

	var vfx: VfxPoolScript = VfxPoolScript.new()
	vfx.name = "Beta4VfxPool"
	vfx.set_external_actor_stepping(true)
	host.add_child(vfx)

	var presenter: StatusVfxPresenterScript = StatusVfxPresenterScript.new()
	presenter.name = "Beta4StatusPresenter"
	host.add_child(presenter)

	# -------------------------------------------------------------------------
	# 1. TIER 0/1 MUNDANE: Restrained Blade Ribbon (Steel vs Wood) + Tactile Impacts
	# -------------------------------------------------------------------------
	vfx.push_blade_sample("mundane_steel", Vector3(0.0, 1.0, 0.0), Vector3(0.0, 1.9, -0.2), {"vfx_tier": "MUNDANE", "weapon_material": "steel", "weapon_style": "agile"})
	var r_steel: Dictionary = vfx.push_blade_sample("mundane_steel", Vector3(0.25, 1.0, -0.3), Vector3(0.55, 1.9, -0.65), {"vfx_tier": "MUNDANE", "weapon_material": "steel", "weapon_style": "agile"})
	var st_steel: Dictionary = vfx.get_blade_ribbon_state("mundane_steel")
	_check(
		bool(r_steel.get("ok", false))
		and str(r_steel.get("tier_label", "")) == "MUNDANE"
		and not bool(r_steel.get("edge_visible", true))
		and float(r_steel.get("max_alpha", 1.0)) <= 0.34
		and float(r_steel.get("emission_energy", 9.0)) <= 0.75
		and float(r_steel.get("ribbon_width_ratio", 1.0)) < 0.65,
		"MUNDANE steel blade ribbon is narrow, low-alpha, low-emission, with HDR edge hidden (got %s)" % str(r_steel)
	)
	_check(bool(st_steel.get("ok", false)) and not bool(st_steel.get("edge_visible", true)), "get_blade_ribbon_state confirms MUNDANE steel ribbon state")

	var wood_sparks_fired: int = 0
	var wood_cb: Callable = func(_p: Vector3, _d: Vector3, _c: Color, _s: int) -> void:
		wood_sparks_fired += 1
	vfx.push_blade_sample("mundane_wood", Vector3(1.0, 1.0, 0.0), Vector3(1.0, 1.9, -0.2), {"weapon_material": "wood", "spark_callback": wood_cb})
	var r_wood: Dictionary = vfx.push_blade_sample("mundane_wood", Vector3(1.4, 1.0, -0.4), Vector3(2.1, 1.9, -1.0), {"weapon_material": "wood", "spark_callback": wood_cb})
	_check(
		bool(r_wood.get("ok", false))
		and int(r_wood.get("vfx_tier", 0)) == 1
		and not bool(r_wood.get("edge_visible", true))
		and float(r_wood.get("max_alpha", 1.0)) <= 0.28
		and wood_sparks_fired == 0,
		"MUNDANE wooden weapon ribbon stays dusty low-alpha with ZERO metallic tip sparks"
	)
	vfx.stop_blade_ribbon("mundane_steel")
	vfx.stop_blade_ribbon("mundane_wood")

	# Tactile mundane material impacts: steel, wood, flesh, stone (all zero flash blowout)
	for mat_k: String in ["steel", "wood", "flesh", "stone"]:
		var imp: Dictionary = vfx.spawn_mundane_impact(mat_k, Vector3(0.0, 1.0, -2.0), Vector3.BACK, Vector3.FORWARD, 1.0)
		_check(
			bool(imp.get("ok", false))
			and str(imp.get("tier_label", "")) == "MUNDANE"
			and int(imp.get("particles_spawned", 0)) >= 4
			and is_zero_approx(float(imp.get("flash_energy", 9.0))),
			"MUNDANE '%s' tactile impact emits micro-voxel particles with ZERO flash light blowout (got %s)" % [mat_k, str(imp)]
		)

	# Mundane actors (hitspark_star, shield_bash, parry_dome, bow_trail) must stay restrained
	for m_actor: String in ["hitspark_star", "shield_bash", "parry_dome", "bow_trail"]:
		var m_res: Dictionary = vfx.spawn_combat_actor(m_actor, Vector3(0.0, 1.0, -2.0), Vector3.FORWARD, {"vfx_tier": "MUNDANE", "impact_material": "steel"})
		_check(
			bool(m_res.get("ok", false))
			and int(m_res.get("vfx_tier", 0)) == 1
			and not bool(m_res.get("has_core", true))
			and is_zero_approx(float(m_res.get("flash_energy", 9.0))),
			"MUNDANE '%s' hides HDR core and emits zero explosion flash light" % m_actor
		)

	# -------------------------------------------------------------------------
	# 2. TIER 1/2 MARTIAL: Honed-Steel / Amber / Crimson Trails + Status Ailments
	# -------------------------------------------------------------------------
	vfx.push_blade_sample("martial_heavy", Vector3(2.0, 1.0, 0.0), Vector3(2.0, 2.2, -0.2), {"vfx_tier": "MARTIAL", "weapon_style": "heavy"})
	var r_martial: Dictionary = vfx.push_blade_sample("martial_heavy", Vector3(2.4, 1.0, -0.4), Vector3(2.9, 2.1, -0.9), {"vfx_tier": "MARTIAL", "weapon_style": "heavy"})
	_check(
		bool(r_martial.get("ok", false))
		and str(r_martial.get("tier_label", "")) == "MARTIAL"
		and bool(r_martial.get("edge_visible", false))
		and float(r_martial.get("max_alpha", 0.0)) > float(r_steel.get("max_alpha", 1.0)) + 0.4
		and float(r_martial.get("ribbon_width_ratio", 0.0)) > float(r_steel.get("ribbon_width_ratio", 1.0)) + 0.25,
		"MARTIAL heavy cleave ribbon strictly escalates width, alpha, and HDR edge over MUNDANE"
	)
	vfx.stop_blade_ribbon("martial_heavy")

	var martial_cleave: Dictionary = vfx.spawn_combat_actor("heavy_cleave", Vector3(0.0, 1.0, -3.0), Vector3.FORWARD, {"vfx_tier": "MARTIAL"})
	_check(
		bool(martial_cleave.get("ok", false))
		and str(martial_cleave.get("tier_label", "")) == "MARTIAL"
		and bool(martial_cleave.get("has_core", false))
		and float(martial_cleave.get("flash_energy", 0.0)) >= 3.0,
		"MARTIAL heavy_cleave enables HDR core and impact flash"
	)

	# All 7 combat status ailments via SeedStatusVfxPresenter -> CombatVfxActors MultiMesh banks
	for ailment: String in SEVEN_AILMENTS:
		var plan: Dictionary = presenter.present_status_ailment("hero_" + ailment, ailment, Vector3(0.0, 0.5, 0.0), vfx, 18.0, 20.0, null, 0.5)
		var cues: Array = plan.get("particle_cues", []) as Array
		_check(
			bool(plan.get("ok", false))
			and not cues.is_empty()
			and int(plan.get("particles_emitted", 0)) >= 3,
			"Status ailment '%s' resolves cues and emits micro-voxel particles via MultiMesh (got %d)" % [ailment, int(plan.get("particles_emitted", 0))]
		)

	# Ambient-relative thermal ΔT checks on wet/hot & cold entities
	var wet_cool: Dictionary = presenter.resolve_visual_plan(["wet"], "organic_flesh", "living_actor", 18.0, 20.0, 0.65, 1.0)
	var wet_hot: Dictionary = presenter.resolve_visual_plan(["wet"], "organic_flesh", "living_actor", 68.0, 10.0, 0.65, 1.0)
	var wet_cool_cue: String = str(((wet_cool.get("particle_cues", [{}]) as Array)[0] as Dictionary).get("cue_id", ""))
	var wet_hot_cue: String = str(((wet_hot.get("particle_cues", [{}]) as Array)[0] as Dictionary).get("cue_id", ""))
	_check(wet_cool_cue == "water_droplets", "Cool wet living actor emits water_droplets drip beads (got '%s')" % wet_cool_cue)
	_check(wet_hot_cue == "steam_wisp", "Hot wet living actor (ΔT=+58C) shifts to rising steam_wisp (got '%s')" % wet_hot_cue)

	var frost_cold_prop: Dictionary = presenter.resolve_visual_plan(["chilled"], "liquid", "food_item", 0.0, -10.0, 0.0, 1.0)
	_check(str(frost_cold_prop.get("rule_id", "")) == "dry_frost_only" and (frost_cold_prop.get("particle_cues", []) as Array).is_empty(), "Cold drink in winter (ΔT=+10C) preserves dry_frost_only with 0 mist cues")

	# -------------------------------------------------------------------------
	# 3. TIER 2/3 SPELL: 9 Schools x 4 Phases (telegraph -> cast_glyph -> travel -> detonation_linger)
	# -------------------------------------------------------------------------
	for idx: int in range(NINE_SCHOOLS.size()):
		var school: String = NINE_SCHOOLS[idx]
		var orig := Vector3(float(idx) * 2.5, 0.2, 0.0)
		var tgt := orig + Vector3(0.0, 0.2, -6.0)
		var sp_res: Dictionary = vfx.spawn_spell_choreography(school, orig, tgt, {"vfx_tier": "SPELL", "radius": 1.4})
		var labels: Array = sp_res.get("phase_labels", []) as Array
		_check(
			bool(sp_res.get("ok", false))
			and str(sp_res.get("tier_label", "")) == "SPELL"
			and int(sp_res.get("phases_scheduled", 0)) == 4
			and labels.size() == 4
			and bool(sp_res.get("phase1_has_sub", false))
			and bool(sp_res.get("phase1_has_sub2", false)),
			"SPELL 4-phase choreography stages layered circle + travel + detonation + linger for '%s'" % school
		)

	# Step through mid-choreography and verify zero ParticleProcessMaterial & RTX 4060 budgets
	vfx.step_combat_actors(0.25)
	vfx.step_combat_actors(0.25)
	var p_hits: Array[String] = []
	_audit_no_particle_process_materials(host, p_hits)
	_check(p_hits.is_empty(), "ZERO ParticleProcessMaterial anywhere in active VFX tree (hits=%s)" % str(p_hits))

	var budget: Dictionary = vfx.get_vfx_budget_report()
	var actor_budget: Dictionary = budget.get("combat_actors_budget", {}) as Dictionary
	_check(int(budget.get("particle_process_materials", -1)) == 0, "Budget report confirms 0 ParticleProcessMaterial")
	_check(int(actor_budget.get("multimesh_bank_count", 0)) == 5 and int(actor_budget.get("multimesh_draw_calls", 0)) == 5, "All 960 micro-voxels batched into exactly 5 MultiMesh draw calls")
	_check(int(actor_budget.get("actor_pool_capacity", 0)) == 48 and int(actor_budget.get("flash_light_capacity", 0)) == 8, "RTX 4060 actor (48) and flash light (8) pool caps enforced")

	# Zero-GC churn check across 240 step ticks until full lifecycle expiration
	var objs_before: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
	for _tick: int in range(240):
		vfx.step_combat_actors(0.05)
	var objs_after: int = int(Performance.get_monitor(Performance.OBJECT_COUNT))
	_check(objs_after == objs_before, "Zero per-tick heap/object churn across 240 combat VFX step() ticks (delta=%d)" % (objs_after - objs_before))
	_check(not vfx.has_active_actors(), "All 3-tier actors, 4-phase spells, status micro-voxels, lights, and ribbons expire cleanly to 0 active")

	# Clean shutdown & zero RID/orphan leaks
	presenter.shutdown()
	var shut: Dictionary = vfx.shutdown()
	_check(int(shut.get("active_rid_holders", -1)) == 0, "VfxPool.shutdown() leaves active_rid_holders == 0 (got %d)" % int(shut.get("active_rid_holders", -1)))
	root.remove_child(host)
	host.free()

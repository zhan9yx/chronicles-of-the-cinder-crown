extends SceneTree

## Alpha-6 Automated Verification Gate (Single-Spine Canonical Architecture):
##   1. Live `SeedDestructionFireRuntime` + `WorldInteractionService` (`SeedVesselFillSpine` bridge)
##      + `SeedStatusVfxPresenter` (`CombatVfxActors` MultiMesh, 0 ParticleProcessMaterial):
##      - Chain 1: Bounded Fire Front (`<= MAX_FIRE_CELLS=48`) + downwind spread to live props + radiant vessel warming
##      - Chain 2: Filled water vessel dousing (`douse_fire_with_vessel`) + rain dousing (> 0.2) + oil-on-water burn + ΔT steam
##      - Chain 3: Conductive lightning/shock chain across wet ground -> shallow water -> live metal `iron_vein` -> wet crate,
##                 stopping at dry `ruin_pillar` insulator + NaN voltage guard
##      - Chain 4: Frost/cryo freezing wet surfaces & shallow water (`frost_01 >= 0.55` + shader overlay) + wet `frozen` vs dry `chilled`
##   2. Live `SeedRpgProgressionV2` Decoupled BG3 x MMO Progression & Multi-System Skill Contract:
##      - Preserves 100% existing `SeedRpgProgressionV2` features + BG3 action-economy slots & pluggable resource pools
##      - Multi-system skill registry (all 6 canonical systems + custom system) bridging chemistry_stimulus -> `SeedDestructionFireRuntime`
##      - Default `PassthroughProgressionProvider` + hot-swappable custom provider + fail-closed invalid provider rejection
##   3. Strict leak-free teardown (`orphan_delta == 0`) & zero `ParticleProcessMaterial`.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_alpha6_botw_chemistry_and_contract.gd

const WorldContextScript := preload("res://scripts/world_services/world_context.gd")
const WorldRegistryScript := preload("res://scripts/world_services/world_service_registry.gd")
const WorldBootstrapScript := preload("res://scripts/world_services/world_bootstrap.gd")
const WorldClockServiceScript := preload("res://scripts/world_services/world_clock_service.gd")
const WorldStreamingServiceScript := preload("res://scripts/world_services/world_streaming_service.gd")
const WorldCharacterServiceScript := preload("res://scripts/world_services/world_character_service.gd")
const WorldQuestServiceScript := preload("res://scripts/world_services/world_quest_service.gd")
const WorldSocietyServiceScript := preload("res://scripts/world_services/world_society_service.gd")
const WorldCombatServiceScript := preload("res://scripts/world_services/world_combat_service.gd")
const WorldInteractionServiceScript := preload("res://scripts/world_services/world_interaction_service.gd")
const DestructionFireScript := preload("res://scripts/seed_destruction_fire_runtime.gd")
const RpgProgressionScript := preload("res://scripts/seed_rpg_progression_v2.gd")
const CombatVfxActorsScript := preload("res://scripts/combat_vfx_actors.gd")

var _checks: int = 0
var _failures: Array[String] = []


class CustomTestProgressionProvider extends RpgProgressionScript.ProgressionProvider:
	func get_provider_id() -> String:
		return "custom_test_bg3_mmo_provider"

	func evaluate_xp_award(actor_state: Dictionary, event_descriptor: Dictionary) -> Dictionary:
		var raw_xp: float = maxf(0.0, float(event_descriptor.get("raw_xp", 0.0)))
		var bonus_mult: float = 1.25 if str(event_descriptor.get("kind", "")) == "chemistry_combo" else 1.0
		var awarded: float = raw_xp * bonus_mult
		var prev: float = maxf(0.0, float(actor_state.get("total_xp", 0.0)))
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": false,
			"raw_xp": raw_xp,
			"awarded_xp": awarded,
			"previous_total_xp": prev,
			"next_total_xp": prev + awarded,
		}

	func resolve_level_for_xp(total_xp: float, _actor_state: Dictionary = {}) -> Dictionary:
		var lvl: int = 1 + int(floor(maxf(0.0, total_xp) / 250.0))
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": false,
			"total_xp": maxf(0.0, total_xp),
			"level": lvl,
			"next_level_xp": float(lvl) * 250.0,
			"curve_locked": true,
		}

	func resolve_unlocked_slots(actor_state: Dictionary, registered_skills: Dictionary = {}) -> Dictionary:
		var lvl: int = maxi(1, int(actor_state.get("level", 1)))
		var unlocked: Array[String] = []
		var keys: Array = registered_skills.keys()
		keys.sort()
		for k_v: Variant in keys:
			var rec: Dictionary = registered_skills[k_v] as Dictionary
			var min_lvl: int = int((rec.get("slot_requirements", {}) as Dictionary).get("min_level", 1))
			if lvl >= min_lvl:
				unlocked.append(str(k_v))
		return {
			"ok": true,
			"provider_id": get_provider_id(),
			"is_placeholder": false,
			"unlocked_skill_ids": unlocked,
			"unbounded_slot_policy": false,
		}


class InvalidBrokenProvider extends RefCounted:
	func get_provider_id() -> String:
		return "broken_provider"


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_alpha6_botw_chemistry_and_contract: " + msg)


func _audit_no_particle_process_materials(node: Node, hits: Array[String]) -> void:
	if node is GPUParticles3D or node is CPUParticles3D:
		hits.append("particle_node:" + str(node.get_path()))
	if node.get("process_material") is ParticleProcessMaterial:
		hits.append("particle_process_material:" + str(node.get_path()))
	for child: Node in node.get_children():
		_audit_no_particle_process_materials(child, hits)


func _make_test_mesh(parent: Node3D, node_name: String, pos: Vector3) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = node_name
	mi.position = pos
	mi.mesh = BoxMesh.new()
	parent.add_child(mi)
	return mi


func _run() -> void:
	_check(DisplayServer.get_name().to_lower() == "headless", "Strictly headless execution")
	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var test_root := Node3D.new()
	test_root.name = "Alpha6CanonicalSpineTestRoot"
	root.add_child(test_root)

	var vfx_pool: Node3D = CombatVfxActorsScript.new()
	vfx_pool.name = "Alpha6CombatVfxActors"
	test_root.add_child(vfx_pool)

	var ctx := WorldContextScript.new()
	ctx.world_seed = 6060
	ctx.world_root = test_root
	ctx.fixed_tick_rate_hz = 20

	var registry := WorldRegistryScript.new()
	var boot_svc: Variant = WorldBootstrapScript.new()
	var clock_svc: Variant = WorldClockServiceScript.new()
	var stream_svc: Variant = WorldStreamingServiceScript.new()
	var char_svc: Variant = WorldCharacterServiceScript.new()
	var quest_svc: Variant = WorldQuestServiceScript.new()
	var society_svc: Variant = WorldSocietyServiceScript.new()
	var combat_svc: Variant = WorldCombatServiceScript.new()
	var inter_svc: Variant = WorldInteractionServiceScript.new()

	_check(registry.register_service(boot_svc) == OK, "Register WorldBootstrap")
	_check(registry.register_service(clock_svc) == OK, "Register WorldClockService")
	_check(registry.register_service(stream_svc) == OK, "Register WorldStreamingService")
	_check(registry.register_service(char_svc) == OK, "Register WorldCharacterService")
	_check(registry.register_service(quest_svc) == OK, "Register WorldQuestService")
	_check(registry.register_service(society_svc) == OK, "Register WorldSocietyService")
	_check(registry.register_service(combat_svc) == OK, "Register WorldCombatService")
	_check(registry.register_service(inter_svc) == OK, "Register WorldInteractionService")
	_check(registry.configure_all(ctx) == OK, "Configure unified service DAG (err=%s)" % registry.get_last_error())
	_check(registry.activate_all() == OK, "Activate unified service DAG")

	# Mount canonical live SeedDestructionFireRuntime + wire to SeedStatusVfxPresenter & WorldInteractionService
	var fire_rt: Node3D = DestructionFireScript.new()
	fire_rt.name = "SeedDestructionFireRuntime"
	test_root.add_child(fire_rt)
	var presenter: Variant = combat_svc.get_status_vfx_presenter()
	_check(presenter != null and is_instance_valid(presenter), "SeedStatusVfxPresenter mounted on WorldCombatService")
	fire_rt.call("bind_status_vfx_presenter", presenter, vfx_pool)
	fire_rt.call("set_ambient_temp_c", 12.0)
	inter_svc.bind_destruction_fire_runtime(fire_rt)

	# ==========================================================================
	# TEST 1: BotW Chain 1 - Live SeedDestructionFireRuntime Fire Spread, Cap & Vessel Warming
	# ==========================================================================
	fire_rt.call("register_destructible", {"id": "alpha6_brush_01", "kind": "dry_brush", "pos": Vector3(0.0, 0.0, 0.0)})
	fire_rt.call("register_destructible", {"id": "alpha6_crate_01", "kind": "wooden_crate", "pos": Vector3(2.4, 0.0, 0.0)})
	fire_rt.call("register_destructible", {"id": "alpha6_brush_02", "kind": "dry_brush", "pos": Vector3(4.8, 0.0, 0.0)})

	# Cold filled water vessel (10 C) mounted beside fire via SeedVesselFillSpine
	var fill_warm_res: Dictionary = inter_svc.fill_station_vessel("clear_water", "kettle_near_fire", 0.85, Vector3(0.8, 0.0, 0.6), 10.0)
	_check(bool(fill_warm_res.get("ok", false)), "Mounted cold vessel beside live fire prop")

	var ign_res: Dictionary = fire_rt.call("ignite_at", Vector3(0.0, 0.0, 0.0), 1.4) as Dictionary
	_check(bool(ign_res.get("ok", false)), "Live SeedDestructionFireRuntime ignited dry_brush at origin")

	var vessel_warmed_temp: float = 10.0
	var vessel_emitted_steam: bool = false
	for _s: int in range(12):
		fire_rt.call("step_runtime", 0.25, "clear", Vector3(4.5, 0.0, 0.0))
		var warmed_list: Array = inter_svc.step_vessel_fire_chemistry_bridge(0.5, 12.0)
		for wv_v: Variant in warmed_list:
			if wv_v is Dictionary and str((wv_v as Dictionary).get("vessel_id", "")) == "kettle_near_fire":
				vessel_warmed_temp = maxf(vessel_warmed_temp, float((wv_v as Dictionary).get("temp_after_c", 10.0)))
				if str((wv_v as Dictionary).get("vfx_kind", "")) == "rising_steam":
					vessel_emitted_steam = true

	var active_fires: Array = fire_rt.call("get_active_fire_cells") as Array
	_check(active_fires.size() >= 2, "Live fire front spread downwind across brush/crate props (cells=%d)" % active_fires.size())
	_check(vessel_warmed_temp > 38.0, "Cold vessel beside live fire warmed from 10C to %.1fC via thin bridge" % vessel_warmed_temp)
	_check(vessel_emitted_steam, "Warmed vessel crossed ΔT threshold and triggered rising_steam signal")

	# Stress bounded MAX_FIRE_CELLS cap (<= 48)
	for gx: int in range(8):
		for gz: int in range(8):
			fire_rt.call("ignite_at", Vector3(float(gx) * 3.0, 0.0, float(gz) * 3.0), 1.0)
	var capped_count: int = (fire_rt.call("get_active_fire_cells") as Array).size()
	_check(capped_count == DestructionFireScript.MAX_FIRE_CELLS and capped_count <= 64,
		"SeedDestructionFireRuntime strictly enforces MAX_FIRE_CELLS=%d (got %d)" % [DestructionFireScript.MAX_FIRE_CELLS, capped_count])

	# ==========================================================================
	# TEST 2: BotW Chain 2 - Vessel Dousing + Rain Dousing (>0.2) + Oil Burn + ΔT Steam
	# ==========================================================================
	fire_rt.call("clear_runtime")
	fire_rt.call("bind_status_vfx_presenter", presenter, vfx_pool)
	fire_rt.call("ignite_at", Vector3(0.0, 0.0, 0.0), 1.4)
	var bucket_fill: Dictionary = inter_svc.fill_station_vessel("clear_water", "douse_water_bucket", 0.90, Vector3(0.0, 0.0, 0.0), 14.0)
	_check(bool(bucket_fill.get("ok", false)), "Filled water bucket vessel for fire dousing")
	var vessel_douse: Dictionary = inter_svc.douse_fire_with_vessel("douse_water_bucket", Vector3(0.0, 0.0, 0.0), 3.0, 4.0)
	_check(bool(vessel_douse.get("ok", false)) and float(vessel_douse.get("fill_ratio_after", 1.0)) <= 0.001,
		"douse_fire_with_vessel drained water vessel cleanly")
	_check(int(vessel_douse.get("quenched_count", 0)) >= 1 and int(vessel_douse.get("remaining_fire_cells", 1)) == 0,
		"Water vessel douse extinguished live SeedDestructionFireRuntime flames (got %s)" % str(vessel_douse))
	_check(int(vessel_douse.get("steam_particles_emitted", 0)) > 0,
		"Water vessel douse forwarded ΔT steam VFX to SeedStatusVfxPresenter")

	# ΔT steam density: colder ambient (-5 C) strictly higher than warm ambient (38 C)
	fire_rt.call("ignite_at", Vector3(0.0, 0.0, 0.0), 1.4)
	fire_rt.call("ignite_at", Vector3(12.0, 0.0, 0.0), 1.4)
	var q_cold: Dictionary = fire_rt.call("quench_at", Vector3(0.0, 0.0, 0.0), 2.5, 6.0, "water_spell", -5.0) as Dictionary
	var q_warm: Dictionary = fire_rt.call("quench_at", Vector3(12.0, 0.0, 0.0), 2.5, 6.0, "water_spell", 38.0) as Dictionary
	_check(float(q_cold.get("steam_intensity_01", 0.0)) > float(q_warm.get("steam_intensity_01", 0.0)) + 0.1,
		"ΔT steam intensity strictly higher in -5C (%.3f) than 38C (%.3f)" % [
			float(q_cold.get("steam_intensity_01", 0.0)),
			float(q_warm.get("steam_intensity_01", 0.0)),
		])

	# Rain dousing (> 0.2) extinguishes brush fire while floating oil slick continues burning
	fire_rt.call("clear_runtime")
	fire_rt.call("bind_status_vfx_presenter", presenter, vfx_pool)
	fire_rt.call("ignite_at", Vector3(0.0, 0.0, 0.0), 1.2)
	fire_rt.call("ignite_oil_slick_at", Vector3(8.0, 0.0, 0.0), 4800.0, 1.2)
	var rain_res: Dictionary = fire_rt.call("apply_rain_douse", 0.75, 1.0, 6.0) as Dictionary
	_check((rain_res.get("quenched_cells", []) as Array).size() == 1 and int(rain_res.get("remaining_fire_cells", 0)) == 1,
		"Rain (>0.2) extinguished wood fire while floating oil slick stayed lit (got %s)" % str(rain_res))
	_check(int(rain_res.get("steam_particles_emitted", 0)) > 0, "Rain douse emitted bounded steam VFX")

	# ==========================================================================
	# TEST 3: BotW Chain 3 - Conductive Shock Chain + Insulator Stop + NaN Guard
	# ==========================================================================
	fire_rt.call("clear_runtime")
	fire_rt.call("bind_status_vfx_presenter", presenter, vfx_pool)
	fire_rt.call("mark_surface_chemistry_patch", Vector3(0.0, 0.0, 0.0), {"material": "stone", "wetness_01": 0.85, "entity_id": "wet_ground_0"})
	fire_rt.call("mark_surface_chemistry_patch", Vector3(2.2, 0.0, 0.0), {"material": "water", "is_shallow_water": true, "entity_id": "shallow_water_1"})
	fire_rt.call("register_destructible", {"id": "shock_iron_vein", "kind": "iron_vein", "pos": Vector3(4.4, 0.0, 0.0)})
	fire_rt.call("register_destructible", {"id": "shock_wet_crate", "kind": "wooden_crate", "pos": Vector3(6.6, 0.0, 0.0), "wetness_01": 0.75})
	fire_rt.call("register_destructible", {"id": "shock_dry_pillar", "kind": "ruin_pillar", "pos": Vector3(8.8, 0.0, 0.0), "wetness_01": 0.0})
	fire_rt.call("register_destructible", {"id": "shock_isolated_copper", "kind": "copper_vein", "pos": Vector3(11.0, 0.0, 0.0)})

	# NaN voltage guard fails closed cleanly
	var nan_shock: Dictionary = fire_rt.call("apply_shock_stimulus", Vector3(0.0, 0.0, 0.0), NAN, 3.0, 8, combat_svc) as Dictionary
	_check(not bool(nan_shock.get("ok", true)) and str(nan_shock.get("reason", "")) == "voltage_below_threshold",
		"NaN voltage_v guarded fail-closed in apply_shock_stimulus")

	combat_svc.clear_all_statuses()
	combat_svc.apply_status("wet", 8.0, 1.0, "test:rain_soak")
	var shock_res: Dictionary = fire_rt.call("apply_shock_stimulus", Vector3(0.0, 0.0, 0.0), 260.0, 2.8, 8, combat_svc) as Dictionary
	var shocked_props: Array = shock_res.get("shocked_props", []) as Array
	var shocked_ents: Array = shock_res.get("shocked_entities", []) as Array
	_check(bool(shock_res.get("ok", false)) and int(shock_res.get("chain_length", 0)) == 4,
		"Shock chain conducted wet ground -> shallow water -> iron_vein -> wet crate (got %s)" % str(shock_res))
	_check(shocked_props.has("shock_iron_vein") and shocked_props.has("shock_wet_crate"),
		"Shock chain energized metal prop and wet wooden crate")
	_check(not shocked_props.has("shock_dry_pillar") and not shocked_props.has("shock_isolated_copper"),
		"Dry stone pillar insulator stopped shock chain cleanly")
	_check(shocked_ents.has("wet_ground_0") and shocked_ents.has("shallow_water_1"),
		"Shock chain traversed wet ground and shallow water patches")
	_check(combat_svc.has_status("shocked"), "Wet combat actor received unified shocked status")
	_check(int((shock_res.get("vfx", {}) as Dictionary).get("particles_emitted", 0)) > 0,
		"Shock chain emitted bounded micro-voxel shocked VFX")

	# ==========================================================================
	# TEST 4: BotW Chain 4 - Ice / Frost Surface Freeze + Shader Overlay + Chilled vs Frozen
	# ==========================================================================
	fire_rt.call("clear_runtime")
	fire_rt.call("bind_status_vfx_presenter", presenter, vfx_pool)
	var frost_patch_mesh: MeshInstance3D = _make_test_mesh(test_root, "FrozenPuddleMesh", Vector3(0.0, 0.0, 0.0))
	fire_rt.call("mark_surface_chemistry_patch", Vector3(0.0, 0.0, 0.0), {
		"material": "stone", "wetness_01": 0.80, "host_node": frost_patch_mesh, "entity_id": "wet_target_slime"
	})
	fire_rt.call("mark_surface_chemistry_patch", Vector3(2.0, 0.0, 0.0), {
		"material": "water", "is_shallow_water": true
	})
	fire_rt.call("register_destructible", {"id": "dry_frost_pillar", "kind": "ruin_pillar", "pos": Vector3(1.5, 0.0, 0.0), "wetness_01": 0.0})

	combat_svc.clear_all_statuses()
	combat_svc.apply_status("wet", 8.0, 1.0, "test:wet_actor")
	var frost_res: Dictionary = fire_rt.call("apply_frost_stimulus", Vector3(1.0, 0.0, 0.0), 3.0, -20.0, 16.0, combat_svc) as Dictionary
	var frozen_patches: Array = frost_res.get("frozen_patches", []) as Array
	var chilled_props: Array = frost_res.get("chilled_props", []) as Array
	_check(frozen_patches.size() == 2, "Frost froze wet ground & shallow water into ice patches (got %s)" % str(frost_res))
	_check(chilled_props.has("dry_frost_pillar") and not (frost_res.get("frozen_props", []) as Array).has("dry_frost_pillar"),
		"Dry stone pillar chilled without freezing")
	_check(combat_svc.has_status("frozen"), "Wet combat actor froze into frozen status")
	var patch_snap: Dictionary = fire_rt.call("get_surface_chemistry_patch", Vector3(0.0, 0.0, 0.0)) as Dictionary
	_check(float(patch_snap.get("frost_01", 0.0)) >= 0.55 and bool(patch_snap.get("frozen", false)),
		"Frozen surface patch recorded frost_01 >= 0.55 (got %s)" % str(patch_snap))
	var frost_ov: Variant = frost_patch_mesh.get_instance_shader_parameter("instance_status_overlay")
	_check(frost_ov is Vector4 and (frost_ov as Vector4).x >= 0.55,
		"Frozen surface mesh received frost_01 shader overlay (got %s)" % str(frost_ov))
	_check(int(frost_res.get("particles_emitted", 0)) > 0, "Frost stimulus emitted bounded frost_mist VFX")

	combat_svc.clear_all_statuses()
	var frost_dry_res: Dictionary = fire_rt.call("apply_frost_stimulus", Vector3(1.5, 0.0, 0.0), 1.0, -14.0, 16.0, combat_svc) as Dictionary
	_check(str(frost_dry_res.get("applied_actor_status", "")) == "chilled" and combat_svc.has_status("chilled"),
		"Dry actor hit by frost receives chilled status")

	# ==========================================================================
	# TEST 5: Zero ParticleProcessMaterial & Bounded Surface VFX Cap Audit
	# ==========================================================================
	vfx_pool.step(0.05)
	var particle_hits: Array[String] = []
	_audit_no_particle_process_materials(test_root, particle_hits)
	_check(particle_hits.is_empty(), "ZERO ParticleProcessMaterial / GPUParticles3D / CPUParticles3D (hits=%s)" % str(particle_hits))

	var oversub_cells: Array[Dictionary] = []
	for bi: int in range(40):
		oversub_cells.append({"id": "cap_cell_%02d" % bi, "pos": Vector3(float(bi), 0.0, 0.0), "burning": true, "temp_c": 420.0})
	var cap_batch: Dictionary = presenter.present_surface_chemistry_batch(oversub_cells, 18.0, vfx_pool, 0.5, 16)
	_check(int(cap_batch.get("emitted_cells", 99)) <= 16 and int(cap_batch.get("dropped_by_cap", 0)) == 24,
		"SeedStatusVfxPresenter strictly bounds per-step surface VFX cues (got %s)" % str(cap_batch))

	# ==========================================================================
	# TEST 6: Canonical SeedRpgProgressionV2 Extended with Decoupled BG3 x MMO Contract
	# ==========================================================================
	var rpg: Node = RpgProgressionScript.new()
	rpg.name = "SeedRpgProgressionV2"
	test_root.add_child(rpg)
	# Existing SeedRpgProgressionV2 API stays 100% intact
	var hero_stats: Dictionary = rpg.call("compute_hero_stats") as Dictionary
	_check(int(hero_stats.get("max_hp", 0)) > 0, "Existing SeedRpgProgressionV2 compute_hero_stats intact")

	var summary0: Dictionary = rpg.call("get_progression_contract_summary") as Dictionary
	_check(str(summary0.get("provider_id", "")) == "passthrough_placeholder" and bool(summary0.get("is_placeholder_provider", false)),
		"SeedRpgProgressionV2 defaults to transparent PassthroughProgressionProvider")
	var xp_pass: Dictionary = rpg.call("evaluate_xp_award", {"total_xp": 120.0, "level": 3}, {"kind": "quest", "raw_xp": 80.0}) as Dictionary
	_check(bool(xp_pass.get("ok", false)) and absf(float(xp_pass.get("next_total_xp", 0.0)) - 200.0) < 0.01,
		"Passthrough provider accumulates raw XP without hardcoded curve")
	var lvl_pass: Dictionary = rpg.call("resolve_level_for_xp", 99999.0, {"level": 3}) as Dictionary
	_check(int(lvl_pass.get("level", 0)) == 3 and not bool(lvl_pass.get("curve_locked", true)),
		"Passthrough provider preserves level cleanly")

	# Multi-system skill registration (6 canonical systems + 1 open custom system)
	_check(bool((rpg.call("register_skill_system", "runecraft_art", {"origin": "custom"}) as Dictionary).get("ok", false)),
		"Open extension: register custom skill system on SeedRpgProgressionV2")
	var sample_skills: Array[Dictionary] = [
		{
			"skill_id": "spell_fireball_arc",
			"system_id": RpgProgressionScript.SYSTEM_DND_SPELL,
			"tags": ["evocation", "aoe", "fire"],
			"casting_cost": {"action": 1.0, "spell_slots": {"3": 1}},
			"chemistry_stimulus": {"element": "fire", "intensity_01": 1.4, "radius_m": 3.0},
			"slot_requirements": {"min_level": 5},
		},
		{
			"skill_id": "martial_thunder_cleave",
			"system_id": RpgProgressionScript.SYSTEM_MARTIAL_ART,
			"tags": ["melee", "weapon_art"],
			"casting_cost": {"action": 1.0, "stamina": 25.0, "cooldown_s": 4.0},
			"chemistry_stimulus": {"element": "lightning", "voltage_v": 240.0, "max_hops": 6},
			"slot_requirements": {"min_level": 1},
		},
		{
			"skill_id": "elem_rime_nova",
			"system_id": RpgProgressionScript.SYSTEM_ELEMENTAL_ART,
			"tags": ["cryo", "control"],
			"casting_cost": {"bonus_action": 1.0, "mana": 18.0, "cooldown_s": 6.0},
			"chemistry_stimulus": {"element": "ice", "target_temp_c": -22.0, "radius_m": 2.5},
			"slot_requirements": {"min_level": 2},
		},
		{
			"skill_id": "aura_tidal_ward",
			"system_id": RpgProgressionScript.SYSTEM_AURA_PASSIVE,
			"tags": ["aura", "defensive"],
			"casting_cost": {"reaction": 1.0, "qi": 10.0},
			"chemistry_stimulus": {"element": "water", "liters": 6.0},
			"slot_requirements": {"min_level": 1},
		},
		{
			"skill_id": "prof_venom_coat",
			"system_id": RpgProgressionScript.SYSTEM_PROFESSION_ART,
			"tags": ["alchemy", "coating"],
			"casting_cost": {"bonus_action": 1.0, "focus": 12.0},
			"chemistry_stimulus": {"element": "poison", "intensity_01": 0.9},
			"slot_requirements": {"min_level": 1},
		},
		{
			"skill_id": "racial_iron_stride",
			"system_id": RpgProgressionScript.SYSTEM_RACIAL_TRAIT,
			"tags": ["mobility", "racial"],
			"casting_cost": {"movement_m": 3.0},
			"chemistry_stimulus": {"element": "physical", "intensity_01": 0.6},
			"slot_requirements": {"min_level": 1},
		},
		{
			"skill_id": "rune_spark_sigil",
			"system_id": "runecraft_art",
			"tags": ["rune", "lightning"],
			"casting_cost": {"action": 1.0, "resource_pools": {"runic_charge": 2.0}},
			"chemistry_stimulus": {"element": "lightning", "voltage_v": 180.0},
			"slot_requirements": {"min_level": 3},
		},
	]
	for sk: Dictionary in sample_skills:
		_check(bool((rpg.call("register_contract_skill", sk) as Dictionary).get("ok", false)),
			"Registered contract skill on SeedRpgProgressionV2: " + str(sk["skill_id"]))
	_check((rpg.call("list_contract_skills") as Array).size() == 7, "All 7 multi-system contract skills indexed")
	_check((rpg.call("list_contract_skills", {"chemistry_element": "lightning"}) as Array).size() == 2,
		"Filter contract skills by chemistry_element works")

	# BG3 Action Economy + Pluggable Resource Pools + Atomic Spend + Turn Reset
	var econ: Dictionary = rpg.call("create_action_economy_state",
		{"action": 1.0, "bonus_action": 1.0, "reaction": 1.0, "movement_m": 9.0},
		{"spell_slots": {"1": 2, "3": 1}, "stamina": 40.0, "mana": 30.0, "qi": 15.0, "focus": 20.0, "runic_charge": 3.0}
	) as Dictionary
	var act1: Dictionary = rpg.call("evaluate_skill_activation", {"level": 1}, "martial_thunder_cleave", econ, true) as Dictionary
	_check(bool(act1.get("ok", false)) and float((econ["action_slots"] as Dictionary)["action"]) == 0.0 and absf(float((econ["resource_pools"] as Dictionary)["stamina"]) - 15.0) < 0.01,
		"BG3 action + stamina + cooldown deducted atomically")
	var slots_before: float = float(((econ["resource_pools"] as Dictionary)["spell_slots"] as Dictionary)["3"])
	var act_fail: Dictionary = rpg.call("evaluate_skill_activation", {"level": 1}, "spell_fireball_arc", econ, true) as Dictionary
	_check(not bool(act_fail.get("ok", true)) and float(((econ["resource_pools"] as Dictionary)["spell_slots"] as Dictionary)["3"]) == slots_before,
		"Insufficient action fails atomically with zero partial spell_slot deduction")
	_check(bool((rpg.call("evaluate_skill_activation", {"level": 1}, "elem_rime_nova", econ, true) as Dictionary).get("ok", false)), "bonus_action + mana deducted")
	_check(bool((rpg.call("evaluate_skill_activation", {"level": 1}, "aura_tidal_ward", econ, true) as Dictionary).get("ok", false)), "reaction + qi deducted")
	_check(bool((rpg.call("evaluate_skill_activation", {"level": 1}, "racial_iron_stride", econ, true) as Dictionary).get("ok", false)), "movement_m deducted")
	rpg.call("reset_turn_resources", econ, {}, 4.5)
	_check(float((econ["action_slots"] as Dictionary)["action"]) == 1.0 and not (econ["cooldowns_s"] as Dictionary).has("martial_thunder_cleave"),
		"reset_turn_resources refreshes BG3 action slots and ticks cooldowns")

	# Pluggable provider swap + fail-closed invalid provider check
	var invalid_swap: Dictionary = rpg.call("set_progression_provider", InvalidBrokenProvider.new()) as Dictionary
	_check(not bool(invalid_swap.get("ok", true)) and str(rpg.call("get_provider_id")) == "passthrough_placeholder",
		"Invalid progression provider rejected fail-closed")
	var swap_ok: Dictionary = rpg.call("set_progression_provider", CustomTestProgressionProvider.new()) as Dictionary
	_check(bool(swap_ok.get("ok", false)) and str(rpg.call("get_provider_id")) == "custom_test_bg3_mmo_provider",
		"Hot-swapped custom pluggable XP/level/slot provider on SeedRpgProgressionV2")
	var custom_xp: Dictionary = rpg.call("evaluate_xp_award", {"total_xp": 200.0}, {"kind": "chemistry_combo", "raw_xp": 100.0}) as Dictionary
	_check(absf(float(custom_xp.get("awarded_xp", 0.0)) - 125.0) < 0.01, "Custom provider applied chemistry_combo XP bonus")
	_check(int((rpg.call("resolve_level_for_xp", 550.0) as Dictionary).get("level", 0)) == 3, "Custom provider resolved level 3 for 550 XP")
	_check(not bool((rpg.call("evaluate_skill_activation", {"level": 2}, "spell_fireball_arc", econ, false) as Dictionary).get("ok", true)),
		"Custom provider gates level-5 skill at level 2")
	_check(bool((rpg.call("evaluate_skill_activation", {"level": 5}, "spell_fireball_arc", econ, false) as Dictionary).get("ok", false)),
		"Custom provider unlocks level-5 skill at level 5")

	# Bridge SeedRpgProgressionV2 skill chemistry_stimulus directly into live SeedDestructionFireRuntime
	fire_rt.call("clear_runtime")
	fire_rt.call("bind_status_vfx_presenter", presenter, vfx_pool)
	var fire_hook: Dictionary = rpg.call("resolve_skill_chemistry_hook", "spell_fireball_arc") as Dictionary
	var bridge_res: Dictionary = fire_rt.call("apply_skill_chemistry_stimulus", fire_hook.get("chemistry_stimulus", {}) as Dictionary, Vector3(0.0, 0.0, 0.0), combat_svc) as Dictionary
	_check(bool(bridge_res.get("ok", false)) and (fire_rt.call("get_active_fire_cells") as Array).size() == 1,
		"SeedRpgProgressionV2 skill chemistry_stimulus ignited live SeedDestructionFireRuntime directly")

	# Clean copy hygiene check (zero middot soup)
	var prog_src: String = FileAccess.get_file_as_string("res://scripts/seed_rpg_progression_v2.gd")
	_check(not prog_src.contains(" · "), "seed_rpg_progression_v2.gd contains zero middot soup")

	var contract_skill_count: int = (rpg.call("list_contract_skills") as Array).size()

	# ==========================================================================
	# TEST 7: Clean Teardown & Zero Orphan Node Leaks (`orphan_delta == 0`)
	# ==========================================================================
	fire_rt.call("clear_runtime")
	registry.shutdown_all()
	if is_instance_valid(vfx_pool):
		vfx_pool.queue_free()
	if is_instance_valid(test_root):
		test_root.queue_free()
	await process_frame
	await process_frame
	await process_frame

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	_check(orphan_delta == 0, "Zero orphan node leaks (orphan_delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS: headless_alpha6_botw_chemistry_and_contract (checks=%d, capped_fires=%d/%d, skills=%d, orphan_delta=%d)" % [
			_checks, capped_count, DestructionFireScript.MAX_FIRE_CELLS, contract_skill_count, orphan_delta
		])
		quit(0)
	else:
		print("FAIL: headless_alpha6_botw_chemistry_and_contract (%d/%d failures)" % [_failures.size(), _checks])
		for f: String in _failures:
			print("  - " + f)
		quit(1)

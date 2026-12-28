extends SceneTree

## Headless Integration Verification Suite:
## Living Society, 1,000+ NPC Crowd, 5 Capitals / 9 Towns, Biome Ecology,
## 14 Naming-Gated Evolutions, and Active Companion Party Combat.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_living_society_ecology.gd

const WorldContextScript = preload("res://scripts/world_services/world_context.gd")
const WorldServiceRegistryScript = preload("res://scripts/world_services/world_service_registry.gd")
const WorldBootstrapScript = preload("res://scripts/world_services/world_bootstrap.gd")
const WorldClockServiceScript = preload("res://scripts/world_services/world_clock_service.gd")
const WorldStreamingServiceScript = preload("res://scripts/world_services/world_streaming_service.gd")
const WorldCharacterServiceScript = preload("res://scripts/world_services/world_character_service.gd")
const WorldSocietyServiceScript = preload("res://scripts/world_services/world_society_service.gd")
const WorldCombatServiceScript = preload("res://scripts/world_services/world_combat_service.gd")
const SubsystemHubScript = preload("res://scripts/seed_subsystem_hub.gd")
const LivingSocietyScript = preload("res://scripts/seed_living_society_v2.gd")
const NpcEcologyScript = preload("res://scripts/seed_npc_ecology_runtime.gd")
const CombatLoopScript = preload("res://scripts/seed_combat_ecology_loop.gd")
const HydratorScript = preload("res://scripts/seed_asset_hydrator.gd")

var _checks: int = 0
var _failures: Array[String] = []


class MockWorldHost extends Node3D:
	var _soc_svc: Variant = null

	func get_society_service() -> Variant:
		return _soc_svc


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL living_society_ecology: " + msg)


func _test_single_living_society_and_regional_world() -> void:
	var host := MockWorldHost.new()
	host.name = "MockWorldHost"
	root.add_child(host)

	var reg: WorldServiceRegistry = WorldServiceRegistryScript.new()
	var boot := WorldBootstrapScript.new()
	var clock := WorldClockServiceScript.new()
	var stream := WorldStreamingServiceScript.new()
	var ch := WorldCharacterServiceScript.new()
	var soc := WorldSocietyServiceScript.new()
	var cb := WorldCombatServiceScript.new()
	for s: Variant in [boot, clock, stream, ch, soc, cb]:
		_check(reg.register_service(s) == OK, "Register service %s" % str(s.get_service_id()))
	host._soc_svc = soc

	var ctx: WorldContext = WorldContextScript.new()
	ctx.world_host = host
	ctx.world_root = host
	ctx.world_seed = 20261225
	ctx.is_headless = true
	_check(reg.configure_all(ctx) == OK, "Configure minimal service stack")
	_check(reg.activate_all() == OK, "Activate minimal service stack")

	# Attach SeedSubsystemHub -> must share WorldSocietyService's single SeedLivingSocietyV2!
	var hub: Node = SubsystemHubScript.attach_to_world(host, null, null)
	_check(hub != null and is_instance_valid(hub), "SeedSubsystemHub attached to host")
	_check(hub.call("get_living_society") == soc.get_living_society_v2(), "Single SeedLivingSocietyV2 shared between WorldSocietyService and SeedSubsystemHub")
	_check(bool(hub.call("is_living_society_shared")), "SeedSubsystemHub reports living_society_shared == true")
	_check(not bool(hub.call("owns_living_society")), "SeedSubsystemHub does not own duplicate SeedLivingSocietyV2")

	# Activate 5 capitals + 9 anchored towns + 7 trade corridors
	var living: SeedLivingSocietyV2 = soc.get_living_society_v2()
	var reg_res: Dictionary = living.register_world_settlement_hierarchy(null, 20261225, 2)
	_check(bool(reg_res.get("ok", false)), "register_world_settlement_hierarchy succeeded")
	_check(int(reg_res.get("capital_count", 0)) == 5, "Registered all 5 capitals")
	_check(int(reg_res.get("town_count", 0)) == 9, "Registered all 9 anchored towns")
	_check(int(reg_res.get("caravan_corridor_count", 0)) == 7, "Registered all 7 continental trade corridors")
	_check(living.get_npc_count() == 26, "Canonical Freeport roster preserved at 26")
	_check(living.get_regional_resident_count() >= 24, "Outer capitals and towns populated with >= 24 named NPCs")
	_check(living.get_total_named_npc_count() >= 50, "Total named NPCs across continent >= 50")

	# Verify regional dialogue, faction standing -> price feedback, caravan dispatch & raid disruption
	var dlg: Dictionary = living.get_context_dialogue("npc_ironvein_factor_helda")
	_check(bool(dlg.get("ok", false)) and str(dlg.get("district", "")) == "capital_copperanvil_ironvein", "Regional capital NPC dialogue works")
	var p_before: int = living.get_effective_regional_price("capital_copperanvil_ironvein", "iron_ingots")
	living.adjust_faction_reputation("iron_anvil_guild", 50)
	var p_after_rep: int = living.get_effective_regional_price("capital_copperanvil_ironvein", "iron_ingots")
	_check(p_after_rep < p_before, "Higher guild reputation reduces regional capital price (%d -> %d)" % [p_before, p_after_rep])

	var trade_res: Dictionary = soc.execute_regional_trade("capital_copperanvil_ironvein", "iron_ingots", 4, true)
	_check(bool(trade_res.get("ok", false)), "Regional market trade settles cleanly")

	var dispatch_ok: Dictionary = soc.dispatch_regional_caravan("west_trade", false)
	_check(bool(dispatch_ok.get("ok", false)) and int(dispatch_ok.get("trip_count", 0)) == 1, "Continental trade caravan dispatched cleanly")

	living.on_warfront_changed("capital_ironthorn_frostgate", "raid")
	var dispatch_blocked: Dictionary = soc.dispatch_regional_caravan("north_pass", false)
	_check(not bool(dispatch_blocked.get("ok", true)) and str(dispatch_blocked.get("reason", "")) == "corridor_raided", "Warfront raid disrupts regional caravan corridor")
	living.on_warfront_changed("capital_ironthorn_frostgate", "peace")

	# Proximity tier switching & deterministic capture/restore parity
	var tiers: Dictionary = living.update_region_proximity_tiers(Vector3(-4370.0, 128.0, -1790.0))
	_check(str(tiers.get("capital_copperanvil_ironvein", "")) == "near", "Ironvein becomes near when player arrives")
	_check(str(tiers.get("capital_morningstar_dawncrest", "")) == "dormant", "Distant Dawncrest remains dormant")

	var snap_a: Dictionary = living.capture_society_state()
	var digest_a: String = JSON.stringify(snap_a, "", true, true).sha256_text()
	_check(living.restore_society_state(snap_a), "Regional society state restores cleanly")
	var digest_b: String = JSON.stringify(living.capture_society_state(), "", true, true).sha256_text()
	_check(digest_a == digest_b, "Regional society capture->restore->capture SHA-256 is byte-exact")

	# M3-05 1,000+ NPC crowd activation via WorldSocietyService
	var eco := NpcEcologyScript.new()
	eco.name = "SeedNpcEcologyRuntime"
	host.add_child(eco)
	soc._npc_ecology = eco
	var pop_res: Dictionary = soc.activate_npc_population_crowd(1000, {"world_seed": 20261225, "quality": "High"})
	_check(bool(pop_res.get("ok", false)), "WorldSocietyService activates M3-05 1,000+ NPC crowd")
	var pop_sum: Dictionary = soc.get_npc_population_summary()
	_check(int(pop_sum.get("resident_count", 0)) == 1000, "M3-05 crowd hosts 1,000 deterministic residents")
	_check(soc.set_npc_population_quality("Low"), "M3-05 crowd switches quality tier cleanly")

	# Teardown without double-free or orphan leaks
	hub.call("cleanup")
	host.remove_child(hub)
	hub.free()
	reg.shutdown_all()
	host.remove_child(eco)
	eco.free()
	root.remove_child(host)
	host.free()


func _test_biome_ecology_evolutions_and_companion_combat() -> void:
	var wroot := Node3D.new()
	wroot.name = "EcologyCombatTestRoot"
	root.add_child(wroot)

	var hydrator := HydratorScript.new()
	var eco := NpcEcologyScript.new()
	eco.name = "SeedNpcEcologyRuntime"
	wroot.add_child(eco)
	eco.set_world_seed(20261225)

	# 1. Verify all 13 biome belts & first-class cfam_crow_base / cfam_wind_sprite_base
	_check(eco.get_biome_belt_specs().size() == 13, "SeedNpcEcologyRuntime exposes all 13 biome belts")
	var pools: Dictionary = eco.get_biome_ecology_pools()
	_check(pools.size() == 7, "SeedNpcEcologyRuntime exposes all 7 continental biome pools")

	var forest_batch: Array[Dictionary] = eco.spawn_biome_belt_encounter(hydrator, "silverwoods", Vector3(3558.0, 48.0, -2242.0), 4, 1)
	_check(forest_batch.size() == 4, "Spawned deterministic whispering_forest encounter batch")
	var stream_res: Dictionary = eco.update_biome_ecology_streaming(hydrator, Vector3(-1396.0, 248.0, -8342.0), "Low")
	_check(bool(stream_res.get("ok", false)) and str(stream_res.get("active_belt_id", "")) == "white_horn_range", "Biome streaming resolves alpine white_horn_range belt")
	_check(int(stream_res.get("despawned_now", 0)) == 4, "Biome streaming despawns out-of-range belt creatures cleanly")
	eco.clear_streamed_biome_creatures()

	# 2. Verify SeedNpcAgentNode (or parity fallback) planner + clade dignity on cfam_wind_sprite_base & cfam_crow_base
	var sprite_rec: Dictionary = eco.register_creature_from_spec(hydrator, {
		"id": "test_wind_sprite_01", "entry_id": "cfam_wind_sprite_base", "species_id": "wind_sprite",
		"family_id": "wind_sprite", "clade": "ethereal", "name_zh": "风精灵", "disposition": "hostile",
		"pos": Vector3(12.0, 0.0, 0.0), "max_hp": 70.0,
	})
	var crow_rec: Dictionary = eco.register_creature_from_spec(hydrator, {
		"id": "test_crow_01", "entry_id": "cfam_crow_base", "species_id": "crow",
		"family_id": "crow", "clade": "avian", "name_zh": "渡鸦", "disposition": "hostile",
		"pos": Vector3(14.0, 0.0, 0.0), "max_hp": 60.0,
	})
	var rain_plan: Dictionary = eco.evaluate_ecology_planner(crow_rec, {"hour": 14.0, "weather": "rain", "is_raining": true, "threat01": 0.0})
	_check(bool(rain_plan.get("ok", false)) and str(rain_plan.get("intent", "")) == "seek_shelter_rain", "Ecology planner selects seek_shelter_rain during rain")
	var dignity_cue: Dictionary = eco.resolve_emergent_animator_cue(sprite_rec, "tantrum")
	_check(bool(dignity_cue.get("dignity_rejected", false)), "Ethereal wind_sprite blocks forbidden tantrum action")

	# 3. Verify 14 naming-gated evolution paths & active Companion Party Combat (RealTime + TacticalTurns)
	var loop := CombatLoopScript.new()
	var att: Dictionary = loop.attach_to_world(wroot, eco, null, null, null)
	_check(bool(att.get("ok", false)), "SeedCombatEcologyLoop attached")
	_check(loop.get_supported_evolution_species().size() >= 12, "At least 12 naming-gated evolution paths available (%d)" % loop.get_supported_evolution_species().size())

	# Evolve wind_sprite -> zephyr_tempest_archsprite and verify auto-enlist into party companions
	loop.grant_naming_authority(4, 2, "player_hero")
	loop.set_player_mana(120)
	loop.set_creature_bond("test_wind_sprite_01", 0.85, true)
	var evo_res: Dictionary = loop.perform_naming_ritual("test_wind_sprite_01", "岚羽", {"player_pos": Vector3(12.0, 0.0, 2.0), "available_clearance_m": 4.0})
	_check(bool(evo_res.get("ok", false)) and str(evo_res.get("to_species", "")) == "zephyr_tempest_archsprite", "wind_sprite evolved to zephyr_tempest_archsprite")
	_check(loop.get_party_companions().size() == 1, "Evolved named retainer auto-enlisted into party companions")

	# Recruit an NPC companion + test stances + active RealTime strike on hostile crow
	var rec_npc: Dictionary = loop.register_party_companion({
		"id": "comp_warden_kael", "name_zh": "守卫凯尔", "role": "Warrior", "stance": "aggressive",
		"atk": 30.0, "pos": Vector3(13.5, 0.0, 0.5),
	})
	_check(bool(rec_npc.get("ok", false)), "Recruited NPC combat companion")
	var st_res: Dictionary = loop.set_companion_stance("test_wind_sprite_01", "aggressive")
	_check(bool(st_res.get("ok", false)), "Updated companion stance to aggressive")

	var crow_hp_before: float = float(loop.get_unit_state("test_crow_01").get("hp", 60.0))
	var step_rt: Dictionary = loop.step_ecology_and_combat(0.08, {"player_pos": Vector3(12.0, 0.0, 2.0), "hour": 12.0, "weather": "clear"})
	var rt_actions: Array = step_rt.get("companion_actions", []) as Array
	_check(rt_actions.size() >= 1, "Companions actively attacked hostile target in RealTime mode")
	_check(float(loop.get_unit_state("test_crow_01").get("hp", 60.0)) < crow_hp_before, "Hostile HP reduced by companion attack")

	# TacticalTurns companion turn resolution + F5/F9 bit-exact snapshot parity
	var tac_actions: Array[Dictionary] = loop.resolve_companion_tactical_turns("test_crow_01")
	_check(tac_actions.size() == 2, "TacticalTurns resolved actions for all living companions")

	var f5_json: String = loop.export_snapshot_json()
	var f5_sha: String = loop.compute_snapshot_sha256()
	loop.set_companion_stance("all", "hold", Vector3(5.0, 0.0, 5.0))
	_check(loop.compute_snapshot_sha256() != f5_sha, "Stance change mutated combat snapshot digest")
	_check(loop.import_snapshot_json(f5_json), "F9 restored combat snapshot with companions")
	_check(loop.compute_snapshot_sha256() == f5_sha, "F9 restored combat snapshot digest is bit-exact")

	loop.detach_and_cleanup()
	if loop.get_parent() != null:
		loop.get_parent().remove_child(loop)
	loop.free()
	eco.clear_actors()
	hydrator.clear_cache()
	root.remove_child(wroot)
	wroot.free()


func _run() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_nodes: int = get_node_count()
	var baseline_nav_maps: int = NavigationServer3D.get_maps().size()

	_test_single_living_society_and_regional_world()
	_test_biome_ecology_evolutions_and_companion_combat()
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var node_delta: int = get_node_count() - baseline_nodes
	var nav_delta: int = NavigationServer3D.get_maps().size() - baseline_nav_maps
	_check(orphan_delta == 0, "Zero orphan node leaks (delta=%d)" % orphan_delta)
	_check(node_delta == 0, "Zero leftover SceneTree nodes (delta=%d)" % node_delta)
	_check(nav_delta == 0, "Zero NavigationServer3D map leaks (delta=%d)" % nav_delta)

	if _failures.is_empty():
		print("PASS headless_living_society_ecology | checks=%d | failures=0" % _checks)
		quit(0)
	else:
		print("FAIL headless_living_society_ecology | checks=%d | failures=%d" % [_checks, _failures.size()])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)

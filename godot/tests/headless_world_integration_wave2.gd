extends SceneTree

## Wave 2 Headless End-to-End World Integration Suite:
## Verifies full boot, lifecycle, save/load parity, regional quest coverage &
## society aftermath, 17-race homeland spawn, single SeedLivingSocietyV2,
## M3-05 1,000+ NPC crowd, 14-settlement stations, shared SeedTerrainEditsNode,
## SeedStreamingGovernor, LifePanels + companion party sync, and SeedLocalDetail
## 24-stamp wilderness chunk mounting with zero orphan/node/RID leaks.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_world_integration_wave2.gd

const WorldContextScript = preload("res://scripts/world_services/world_context.gd")
const WorldServiceRegistryScript = preload("res://scripts/world_services/world_service_registry.gd")
const WorldBootstrapScript = preload("res://scripts/world_services/world_bootstrap.gd")
const WorldClockServiceScript = preload("res://scripts/world_services/world_clock_service.gd")
const WorldStreamingServiceScript = preload("res://scripts/world_services/world_streaming_service.gd")
const WorldCharacterServiceScript = preload("res://scripts/world_services/world_character_service.gd")
const WorldSocietyServiceScript = preload("res://scripts/world_services/world_society_service.gd")
const WorldQuestServiceScript = preload("res://scripts/world_services/world_quest_service.gd")
const WorldCombatServiceScript = preload("res://scripts/world_services/world_combat_service.gd")
const WorldInteractionServiceScript = preload("res://scripts/world_services/world_interaction_service.gd")
const WorldSaveServiceScript = preload("res://scripts/world_services/world_save_service.gd")
const WorldPresentationServiceScript = preload("res://scripts/world_services/world_presentation_service.gd")
const WorldDiagnosticsScript = preload("res://scripts/world_services/world_diagnostics.gd")
const WORLD_MAIN_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const WORLD_SEED: int = 20261225

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL wave2_integration: " + msg)


func _cleanup_temp_dir(dir_path: String) -> void:
	if not DirAccess.dir_exists_absolute(dir_path):
		return
	var da := DirAccess.open(dir_path)
	if da != null:
		da.include_hidden = true
		da.list_dir_begin()
		var item: String = da.get_next()
		while not item.is_empty():
			if item != "." and item != "..":
				var full: String = dir_path.path_join(item)
				if da.current_is_dir():
					_cleanup_temp_dir(full)
				else:
					DirAccess.remove_absolute(full)
			item = da.get_next()
		da.list_dir_end()
	DirAccess.remove_absolute(dir_path)


func _test_standalone_regional_quests_and_aftermath() -> void:
	var host := Node3D.new()
	host.name = "Wave2StandaloneHost"
	root.add_child(host)

	var reg: WorldServiceRegistry = WorldServiceRegistryScript.new()
	var services: Array = [
		WorldBootstrapScript.new(),
		WorldClockServiceScript.new(),
		WorldStreamingServiceScript.new(),
		WorldCharacterServiceScript.new(),
		WorldSocietyServiceScript.new(),
		WorldQuestServiceScript.new(),
		WorldCombatServiceScript.new(),
		WorldInteractionServiceScript.new(),
		WorldSaveServiceScript.new(),
		WorldPresentationServiceScript.new(),
		WorldDiagnosticsScript.new(),
	]
	for svc: Variant in services:
		_check(reg.register_service(svc) == OK, "Register service %s" % str(svc.get_service_id()))

	var ctx: WorldContext = WorldContextScript.new()
	ctx.world_root = host
	ctx.world_seed = WORLD_SEED
	ctx.world_seed_id = "cinder_crown_%d" % WORLD_SEED
	ctx.generator_version = 5
	ctx.quality_tier = "High"
	ctx.is_headless = true
	_check(reg.configure_all(ctx) == OK, "Standalone 11-service stack configures")
	_check(reg.activate_all() == OK, "Standalone 11-service stack activates")

	var soc: WorldSocietyService = reg.get_service(&"world_society") as WorldSocietyService
	var qs: WorldQuestService = reg.get_service(&"world_quest") as WorldQuestService
	var living: SeedLivingSocietyV2 = soc.get_living_society_v2()
	_check(living != null and is_instance_valid(living), "Standalone WorldSocietyService hosts SeedLivingSocietyV2")
	var hier: Dictionary = living.register_world_settlement_hierarchy(null, WORLD_SEED, 2)
	_check(bool(hier.get("ok", false)) and int(hier.get("capital_count", 0)) == 5 and int(hier.get("town_count", 0)) == 9,
		"Standalone SeedLivingSocietyV2 activates 5 capitals + 9 towns")

	# Verify 14-settlement regional quest profiles cover all 49 authored quests & 7 legacy NPC quests
	var profiles: Dictionary = WorldQuestService.get_all_settlement_quest_profiles()
	_check(profiles.size() == 14, "WorldQuestService defines all 14 atlas settlement quest profiles (got %d)" % profiles.size())
	var covered_authored: Dictionary = {}
	for site_id_v: Variant in profiles.keys():
		var site_id: String = str(site_id_v)
		var board: Dictionary = qs.get_regional_quest_board(201, site_id, {"tick": 120})
		_check(bool(board.get("ok", false)), "Regional quest board ok for %s" % site_id)
		_check(int(board.get("catalog_matches", 0)) >= 1, "Settlement %s maps >= 1 authored quest" % site_id)
		for row: Dictionary in qs.list_authored_quests_for_settlement(site_id):
			covered_authored[str(row.get("quest_id", ""))] = true
	_check(covered_authored.size() == 49, "All 49/49 authored quests reachable across 14 atlas settlements (got %d)" % covered_authored.size())

	var fp_board: Dictionary = qs.get_regional_quest_board(201, "pilot_port_hydro_megacity", {"tick": 120})
	_check(int(fp_board.get("legacy_npc_offer_count", 0)) == 7, "Freeport quest board surfaces all 7 migrated legacy NPC quests (got %d)" % int(fp_board.get("legacy_npc_offer_count", 0)))

	# Canonical region isolation stays intact while atlas town/biome aliases resolve cleanly
	var wrong_cap: Dictionary = qs.evaluate_authored_trigger("fp_corked_tide_chart", {"region_id": "capital_ironthorn_frostgate", "biome": "ocean_coast", "weather": "clear", "time_of_day": "day"})
	_check(not bool(wrong_cap.get("ok", true)) and str(wrong_cap.get("reason", "")) == "region_not_allowed",
		"Canonical pack region rejection remains strict for cross-capital mismatch")
	var town_match: Dictionary = qs.evaluate_authored_trigger("wb_moss_antler_crown", {
		"region_id": "town_oak_ring",
		"biome": "whispering_forest",
		"weather": "clear",
		"time_of_day": "day",
		"hidden_luck": 0.98,
		"recent_behaviors": ["camped_in_wilds", "explored_forest", "foraged_herbs", "followed_animal_tracks"],
		"world_state": {"lowTide": 1},
	})
	_check(str(town_match.get("reason", "")) != "region_not_allowed" and str(town_match.get("reason", "")) != "biome_not_allowed",
		"Anchored town_oak_ring + whispering_forest passes region & biome checks cleanly")

	# Regional aftermath -> WorldSocietyService reputation, price disruption, flag, and rumor feedback
	var rep_before: int = living.get_faction_standing("iron_anvil_guild")
	var price_before: int = living.get_effective_regional_price("capital_copperanvil_ironvein", "iron_ingots")
	var aft_rec: Dictionary = qs.apply_regional_society_aftermath(
		"iv_cold_anvil_sweat",
		"capital_copperanvil_ironvein",
		"commonwealth_copperanvil",
		12,
		-0.06,
		"iv_cold_anvil_sweat_done",
		"冷砧出汗"
	)
	_check(bool(aft_rec.get("flag_applied", false)), "Aftermath propagates unlock_flag into WorldSocietyService")
	_check(bool(aft_rec.get("reputation_applied", false)), "Aftermath propagates faction standing into SeedLivingSocietyV2")
	_check(bool(aft_rec.get("market_disruption_applied", false)), "Aftermath propagates trade_price_delta into WorldSocietyService market disruption")
	_check(not str(aft_rec.get("rumor_key", "")).is_empty(), "Aftermath seeds living-society rumor")
	_check(living.get_faction_standing("iron_anvil_guild") == rep_before + 12, "Iron Anvil Guild reputation increased by +12")
	var quotes_after: Dictionary = soc.get_effective_market_quotes("capital_copperanvil_ironvein")
	_check(quotes_after.has("iron_ingots"), "Disrupted regional commodity reflected in WorldSocietyService quotes")
	var price_after: int = living.get_effective_regional_price("capital_copperanvil_ironvein", "iron_ingots")
	_check(price_after != price_before, "Regional living society price responded to quest aftermath (%d -> %d)" % [price_before, price_after])

	# Standalone capture -> restore -> capture deterministic digest check
	var snap_a: Dictionary = reg.capture_all_state()
	var sha_a: String = WorldServiceRegistryScript.compute_digest_sha256(snap_a)
	_check(reg.restore_all_state(snap_a) == OK, "Standalone 11-service restore_all_state succeeds")
	var sha_b: String = WorldServiceRegistryScript.compute_digest_sha256(reg.capture_all_state())
	_check(sha_a == sha_b, "Standalone capture->restore->capture SHA-256 is byte-exact")

	reg.shutdown_all()
	root.remove_child(host)
	host.free()


func _test_live_world_default_and_save_parity(tmp_dir: String) -> void:
	var packed: PackedScene = ResourceLoader.load(WORLD_MAIN_SCENE_PATH) as PackedScene
	_check(packed != null, "Load res://scenes/seed_world_main.tscn")
	if packed == null:
		return

	var qs_path: String = tmp_dir.path_join("wave2_quicksave.json")
	var corrupt_path: String = tmp_dir.path_join("wave2_corrupt.json")
	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	world.configure_launch({
		"quality_tier": "High",
		"world_seed": WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"save_path": qs_path,
		"generator_version": 5,
		"visual_style_preset": "B",
	})
	root.add_child(world)
	await process_frame
	await physics_frame
	await process_frame

	# 1. Default Greyharbor Hydro-Mill spawn & 17 canonical races
	_check(world._active_district_id == "hydro_mill", "Default launch starts at Greyharbor hydro_mill")
	_check(SeedWorldMain.PLAYABLE_RACES.size() == 17, "SeedWorldMain.PLAYABLE_RACES exposes all 17 canonical races")
	_check(world.get_playable_races().size() == 17, "world.get_playable_races() returns all 17 canonical races")

	# 2. Wave 2 unified integration status audit
	var st: Dictionary = world.get_wave2_integration_status()
	_check(bool(st.get("ok", false)), "get_wave2_integration_status() ok")
	_check(bool(st.get("single_living_society", false)), "Single SeedLivingSocietyV2 shared between WorldSocietyService & SeedSubsystemHub")
	var lsum: Dictionary = st.get("living_society_summary", {}) as Dictionary
	_check(int(lsum.get("capital_count", 0)) == 5 and int(lsum.get("town_count", 0)) == 9,
		"Live world hosts 5 capitals + 9 towns in SeedLivingSocietyV2")
	var psum: Dictionary = st.get("npc_population_summary", {}) as Dictionary
	_check(int(psum.get("resident_count", 0)) == 1000, "Live M3-05 1,000+ NPC crowd active (count=%d)" % int(psum.get("resident_count", 0)))
	_check(bool(st.get("shared_terrain_edits_unified", false)), "Shared SeedTerrainEditsNode unified between WorldInteractionService & SeedTerrainStreamer")
	_check(bool(st.get("streaming_governor_active", false)), "Shared SeedStreamingGovernor active")
	_check(int(st.get("wilderness_hydrate_radius_chunks", 0)) >= 2, "Wilderness hydrate radius >= 2 chunks")
	_check(int(st.get("regional_station_count", 0)) >= 14, "14-settlement regional craft/market stations populated (count=%d)" % int(st.get("regional_station_count", 0)))
	_check(int(st.get("life_panels_revision", 0)) >= 1, "LifePanels synced live inside SeedHud on boot")
	_check(int(st.get("quest_settlement_count", 0)) == 14, "WorldQuestService covers all 14 atlas settlements")

	# 3. Companion party recruitment + stance + HUD LifePanels sync
	var rec_c: Dictionary = world.recruit_combat_companion({
		"id": "comp_wave2_warden",
		"name_zh": "铁棘守卫",
		"role": "Warrior",
		"stance": "aggressive",
		"atk": 28.0,
	})
	_check(bool(rec_c.get("ok", false)), "Recruited live combat companion via SeedWorldMain adapter")
	var lp_sync: Dictionary = world.sync_life_panels_and_party()
	_check(bool(lp_sync.get("ok", false)), "sync_life_panels_and_party() succeeds")

	# 4. Mutate regional society, 21 professions, and regional quest aftermath before F5
	var disp_res: Dictionary = world.dispatch_regional_caravan("west_trade", false)
	_check(bool(disp_res.get("ok", false)), "Dispatched continental west_trade caravan")
	var soc: WorldSocietyService = world.get_society_service()
	soc.apply_market_disruption("capital_copperanvil_ironvein", "iron_ingots", -10, 8, 1200, "wave2_probe")
	var rpg: Node = world._subsystem_hub.call("get_rpg_progression") as Node
	if rpg != null and rpg.has_method("award_profession_xp"):
		rpg.call("award_profession_xp", "smithing", 140)
	var board_iron: Dictionary = world.get_regional_quest_board("capital_copperanvil_ironvein", 201, {"tick": 140})
	_check(bool(board_iron.get("ok", false)) and int(board_iron.get("catalog_matches", 0)) >= 1, "Ironvein regional quest board active")

	# 5. Wilderness chunk dressing + SeedLocalDetail 24-stamp catalog sync
	var wild_res: Dictionary = world.update_wilderness_chunk_dressing(Vector3(-1660.0, 32.0, -590.0), 1)
	_check(bool(wild_res.get("ok", false)), "Wilderness chunk dressing updates outside capital")
	var ld_sum: Dictionary = world.get_wilderness_local_detail_summary()
	_check(int(ld_sum.get("stamp_catalog_size", 0)) == 24 or not bool(ld_sum.get("ok", false)),
		"SeedLocalDetail exposes 24-stamp wilderness catalog when LocalDetailsV6 is active")

	# 6. Full F5 -> mutate -> F9 save/load parity
	var f5: Dictionary = world.quick_save(qs_path)
	_check(bool(f5.get("ok", false)), "F5 quick_save succeeds with full Wave 1/2 state")
	_check(int(f5.get("npc_population_count", 0)) == 1000, "F5 receipt records 1,000 NPC population")
	_check(int(f5.get("companion_count", 0)) >= 1, "F5 receipt records live combat companions")

	# Mutate away
	world.set_party_companion_stance("comp_wave2_warden", "hold", Vector3(1.0, 0.0, 1.0))
	soc.clear_market_disruption("capital_copperanvil_ironvein", "iron_ingots")
	if rpg != null and rpg.has_method("award_profession_xp"):
		rpg.call("award_profession_xp", "smithing", 500)

	var f9: Dictionary = world.quick_load(qs_path)
	_check(bool(f9.get("ok", false)) and not bool(f9.get("rolled_back", true)), "F9 quick_load restores Wave 1/2 state cleanly")
	_check(int(f9.get("npc_population_count", 0)) == 1000, "F9 restored 1,000 NPC population")
	var post_cb_state: Dictionary = world.get_combat_service().capture_state()
	var post_cb_data: Dictionary = post_cb_state.get("data", post_cb_state) as Dictionary if (post_cb_state.get("data", null) is Dictionary) else post_cb_state
	var post_stances: Dictionary = post_cb_data.get("companion_stances", {}) as Dictionary
	_check(str(post_stances.get("comp_wave2_warden", "")) == "aggressive", "F9 restored companion stance back to aggressive")
	var post_quotes: Dictionary = soc.get_effective_market_quotes("capital_copperanvil_ironvein")
	_check(post_quotes.has("iron_ingots"), "F9 restored regional market disruption")

	# 7. Corrupt save atomic rollback check (invalid dungeon_floor > 100)
	var raw_saved: String = FileAccess.get_file_as_string(qs_path)
	var env_bad: Dictionary = JSON.parse_string(raw_saved) as Dictionary
	env_bad["dungeon_floor"] = 999
	env_bad.erase("payload_sha256")
	var wf := FileAccess.open(corrupt_path, FileAccess.WRITE)
	if wf != null:
		wf.store_string(JSON.stringify(env_bad))
		wf.close()
	var bad_load: Dictionary = world.quick_load(corrupt_path)
	_check(not bool(bad_load.get("ok", true)) and bool(bad_load.get("rolled_back", false)),
		"Corrupt dungeon_floor save triggers atomic rollback cleanly")

	world.cleanup()
	var rd_counts: Dictionary = world.get_rd_lifetime_counts()
	_check(int(rd_counts.get("mpm_total", -1)) == 0 and int(rd_counts.get("compositor_total", -1)) == 0,
		"Zero RD lifetime leaks after World 1 cleanup")
	root.remove_child(world)
	world.free()
	await process_frame
	await process_frame


func _test_homeland_origin_spawn_and_reload(tmp_dir: String) -> void:
	var packed: PackedScene = ResourceLoader.load(WORLD_MAIN_SCENE_PATH) as PackedScene
	if packed == null:
		return
	var qs_path: String = tmp_dir.path_join("wave2_homeland_quicksave.json")
	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	world.configure_launch({
		"quality_tier": "High",
		"world_seed": WORLD_SEED,
		"selected_character_id": "race_shield_dwarf",
		"character_entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"starting_origin_id": "copperanvil_ironvein",
		"use_homeland_spawn": true,
		"save_path": qs_path,
		"generator_version": 5,
		"visual_style_preset": "B",
	})
	root.add_child(world)
	await process_frame
	await physics_frame
	await process_frame

	var origin: Dictionary = world.get_active_origin_spawn()
	_check(str(origin.get("site_id", "")) == "capital_copperanvil_ironvein", "Homeland origin resolved to capital_copperanvil_ironvein")
	_check(world._active_district_id == "capital_copperanvil_ironvein", "Active district preserved as capital_copperanvil_ironvein (not overwritten by hydro_mill)")
	if world.player != null:
		var dist_to_ironvein: float = Vector2(world.player.global_position.x + 4370.0, world.player.global_position.z + 1790.0).length()
		_check(dist_to_ironvein < 120.0, "Player spawned at Ironvein Hold homeland (dist=%.1fm)" % dist_to_ironvein)

	var f5: Dictionary = world.quick_save(qs_path)
	_check(bool(f5.get("ok", false)) and str(f5.get("origin_site_id", "")) == "capital_copperanvil_ironvein",
		"Homeland F5 save records origin_site_id == capital_copperanvil_ironvein")
	var f9: Dictionary = world.quick_load(qs_path)
	_check(bool(f9.get("ok", false)) and str(f9.get("origin_site_id", "")) == "capital_copperanvil_ironvein",
		"Homeland F9 load restores origin_site_id == capital_copperanvil_ironvein")

	world.cleanup()
	root.remove_child(world)
	world.free()
	await process_frame
	await process_frame


func _run() -> void:
	if not ClassDB.class_exists(&"SeedRuntimeNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_nodes: int = get_node_count()
	var baseline_nav_maps: int = NavigationServer3D.get_maps().size()

	var tmp_dir: String = OS.get_temp_dir().path_join("wave2_e2e_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()])
	_test_standalone_regional_quests_and_aftermath()
	await _test_live_world_default_and_save_parity(tmp_dir)
	await _test_homeland_origin_spawn_and_reload(tmp_dir)
	_cleanup_temp_dir(tmp_dir)

	await process_frame
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var node_delta: int = get_node_count() - baseline_nodes
	var nav_delta: int = NavigationServer3D.get_maps().size() - baseline_nav_maps
	_check(orphan_delta == 0, "Zero orphan node leaks (delta=%d)" % orphan_delta)
	_check(node_delta == 0, "Zero leftover SceneTree nodes (delta=%d)" % node_delta)
	_check(nav_delta == 0, "Zero NavigationServer3D map leaks (delta=%d)" % nav_delta)

	if _failures.is_empty():
		print("PASS headless_world_integration_wave2 | checks=%d | failures=0 | orphan_delta=%d | node_delta=%d | nav_delta=%d" % [_checks, orphan_delta, node_delta, nav_delta])
		quit(0)
	else:
		print("FAIL headless_world_integration_wave2 | checks=%d | failures=%d" % [_checks, _failures.size()])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)

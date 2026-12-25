extends SceneTree

## M4-01 Headless Verification Suite:
## - All 11 promoted WorldServices unified 7-method lifecycle & replay determinism
## - SeedWorldMain service composition, legacy adapters & single-owner state parity
## - M2-08 town/capital precinct dressing & interactables wiring
## - M3-03 motion-verdict cape unlock gating
## - M3-04 SeedLivingSocietyV2 wiring inside WorldSocietyService
## - M3-06 SeedQuestRuntimeNode wiring inside WorldQuestService
## - M3-07/M3-08 dual-clock combat loop, tactical camera, CombatFeedback & flanker alias
## - M3-09 SeedFluidExchangeNode & M3-10 SeedTerrainEditsNode inside WorldInteractionService
## - M3-11 regional economy / market disruption hooks inside WorldSocietyService
## - M3-13 SeedSaveNode atomic checkpoint write, corruption detection & recovery
## - Zero orphan nodes and zero attributable RID leaks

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
const WardrobeRuntimeScript = preload("res://scripts/seed_wardrobe_runtime.gd")
const RegionalStreamScript = preload("res://scripts/seed_regional_stream.gd")
const WORLD_MAIN_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		push_error("M4-01 FAIL: " + msg)


func _build_standalone_stack(root_node: Node3D) -> Dictionary:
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
	ctx.world_root = root_node
	ctx.world_seed = 20261225
	ctx.world_seed_id = "cinder_crown_20261225"
	ctx.generator_version = 5
	ctx.quality_tier = "High"
	ctx.is_headless = true
	ctx.launch_config = {"visual_style_preset": "B", "save_path": "user://saves/m4_01_standalone.json"}
	return {"registry": reg, "context": ctx}


func _step_standalone_workload(reg: WorldServiceRegistry) -> Dictionary:
	var streaming: WorldStreamingService = reg.get_service(&"world_streaming") as WorldStreamingService
	var character: WorldCharacterService = reg.get_service(&"world_character") as WorldCharacterService
	var society: WorldSocietyService = reg.get_service(&"world_society") as WorldSocietyService
	var quest: WorldQuestService = reg.get_service(&"world_quest") as WorldQuestService
	var combat: WorldCombatService = reg.get_service(&"world_combat") as WorldCombatService
	var interaction: WorldInteractionService = reg.get_service(&"world_interaction") as WorldInteractionService
	var save_svc: WorldSaveService = reg.get_service(&"world_save") as WorldSaveService
	var presentation: WorldPresentationService = reg.get_service(&"world_presentation") as WorldPresentationService
	var diagnostics: WorldDiagnostics = reg.get_service(&"world_diagnostics") as WorldDiagnostics

	for tick: int in range(1, 13):
		_check(reg.tick_simulation_all(tick) == OK, "Tick %d succeeds" % tick)
		if tick == 3:
			streaming.set_focus_position(Vector3(-120.0, 2.0, -180.0))
			var eq_tx: Dictionary = character.execute_equipment_tx({"action": "equip", "slot_id": "cloak", "item_id": "c11_mhg_mudgator_carapace_greatcloak"})
			_check(bool(eq_tx.get("ok", false)), "Standalone character equipment tx commits")
			society.notify_weather_changed("rain")
			society.apply_market_disruption("harbor_quay", "flour_sacks", -20, 15, 2200, "harbor_squall")
		elif tick == 6:
			quest.accept_quest("q_m4_01_contract", {"stage": "in_progress"})
			combat.set_turn_based_mode(true, Vector3(4.0, 0.0, -6.0))
			var act: Dictionary = combat.submit_combat_action("slash", {"archetype": "flanker"})
			var act_payload: Dictionary = act.get("payload", {}) as Dictionary
			_check(str(act_payload.get("canonical_archetype", "")) == "skirmisher_mobile", "Standalone combat action resolves flanker -> skirmisher_mobile")
			interaction.toggle_door("door_harbor_gate")
		elif tick == 9:
			combat.set_turn_based_mode(false)
			quest.complete_quest("q_m4_01_contract")
			diagnostics.record_alert("m4_probe", "deterministic_check")
		reg.present_all(1.0 / 60.0)

	var snap: Dictionary = reg.capture_all_state()
	var env: Dictionary = save_svc.build_save_envelope(snap)
	_check(bool(save_svc.validate_save_envelope(env).get("ok", false)), "Standalone save envelope validates")
	var pre_digest: String = WorldServiceRegistryScript.compute_digest_sha256(snap)
	_check(reg.restore_all_state(snap) == OK, "Standalone restore_all_state succeeds")
	var post_snap: Dictionary = reg.capture_all_state()
	var post_digest: String = WorldServiceRegistryScript.compute_digest_sha256(post_snap)
	_check(pre_digest == post_digest, "Standalone capture->restore->capture digest invariant")
	presentation.set_style_preset("C")
	_check(presentation.get_style_preset() == "C", "Presentation style preset updates cleanly")
	return {"digest": pre_digest, "snapshot": snap}


func _verify_standalone_lifecycle() -> void:
	var root_a := Node3D.new()
	root_a.name = "M4StandaloneA"
	var root_b := Node3D.new()
	root_b.name = "M4StandaloneB"
	root.add_child(root_a)
	root.add_child(root_b)

	var sa: Dictionary = _build_standalone_stack(root_a)
	var sb: Dictionary = _build_standalone_stack(root_b)
	var reg_a: WorldServiceRegistry = sa["registry"] as WorldServiceRegistry
	var reg_b: WorldServiceRegistry = sb["registry"] as WorldServiceRegistry

	_check(reg_a.configure_all(sa["context"] as WorldContext) == OK, "Stack A configure_all OK")
	_check(reg_a.activate_all() == OK, "Stack A activate_all OK")
	_check(reg_b.configure_all(sb["context"] as WorldContext) == OK, "Stack B configure_all OK")
	_check(reg_b.activate_all() == OK, "Stack B activate_all OK")
	_check(reg_a.get_ordered_service_ids().size() == 11, "All 11 services booted in topological order")

	var res_a: Dictionary = _step_standalone_workload(reg_a)
	var res_b: Dictionary = _step_standalone_workload(reg_b)
	_check(str(res_a["digest"]) == str(res_b["digest"]), "Dual standalone stacks produce identical SHA-256 replay digest")

	reg_a.shutdown_all()
	reg_b.shutdown_all()
	_check(not reg_a.is_activated() and not reg_b.is_activated(), "Stacks A and B shut down cleanly")
	_check(root_a.get_child_count() == 0 and root_b.get_child_count() == 0, "Standalone roots have 0 leftover child nodes")

	root.remove_child(root_a)
	root.remove_child(root_b)
	root_a.free()
	root_b.free()


func _verify_m3_03_wardrobe_motion_verdicts() -> void:
	var pass_verdict: Dictionary = WardrobeRuntimeScript.get_motion_verdict("c11_mhg_mudgator_carapace_greatcloak", "c2_rc_race_morningstar_human")
	_check(bool(pass_verdict.get("motion_verified", false)), "M3-03 motion_verified == true for verified greatcloak")
	_check(str(pass_verdict.get("verdict", "")) in ["motion_verified_pass", "motion_partial_pass"], "M3-03 motion verdict loaded for verified greatcloak")
	var fit_ok: Dictionary = WardrobeRuntimeScript.inspect_fit("c2_rc_race_morningstar_human", "c11_mhg_mudgator_carapace_greatcloak")
	_check(bool(fit_ok.get("ok", false)), "M3-03 motion-verified cape passes inspect_fit")
	_check(str(fit_ok.get("runtime_status", "")) == "motion_verified_cloth", "M3-03 motion-verified cape exposes motion_verified_cloth status")
	var plan_ok: Dictionary = WardrobeRuntimeScript.make_mount_plan("c2_rc_race_morningstar_human", "c11_mhg_mudgator_carapace_greatcloak", "m4_test_cape_01")
	_check(bool(plan_ok.get("ok", false)), "M3-03 motion-verified cape produces runtime mount plan")

	var fail_verdict: Dictionary = WardrobeRuntimeScript.get_motion_verdict("c7_cloth_cape_crimson_velvet", "c2_rc_race_morningstar_human")
	_check(str(fail_verdict.get("verdict", "")) == "motion_clip_fail" and not bool(fail_verdict.get("motion_verified", true)), "M3-03 clip-failed cape retains motion_clip_fail verdict")
	var fit_fail: Dictionary = WardrobeRuntimeScript.inspect_fit("c2_rc_race_morningstar_human", "c7_cloth_cape_crimson_velvet")
	_check(not bool(fit_fail.get("ok", true)), "M3-03 clip-failed cape stays gated")
	_check(str(fit_fail.get("reason", "")) == "cloth_motion_unverified", "M3-03 clip-failed cape reports cloth_motion_unverified")


func _verify_m2_08_regional_precincts() -> void:
	var regional: Node3D = RegionalStreamScript.new()
	regional.name = "M4RegionalPrecinctProbe"
	root.add_child(regional)
	var atlas_res: JSON = ResourceLoader.load("res://data/world_atlas_v1.json") as JSON
	var atlas: Dictionary = atlas_res.data as Dictionary if atlas_res != null else {}
	var ground_fn := func(wx: float, wz: float) -> Dictionary:
		var best_y: float = 32.0
		var best_d2: float = INF
		for s_v: Variant in (atlas.get("sites", []) as Array):
			if s_v is Dictionary:
				var sd: Dictionary = s_v as Dictionary
				var dx: float = wx - float(sd.get("x", 0.0))
				var dz: float = wz - float(sd.get("z", 0.0))
				var d2: float = dx * dx + dz * dz
				if d2 < best_d2:
					best_d2 = d2
					best_y = float(sd.get("elevation_m", 32.0))
		return {"ok": true, "y_m": best_y, "height_m": best_y, "slope_deg": 1.5, "water_surface_y_m": best_y - 10.0, "in_capital_bounds": false, "biome_id": "temperate_meadow"}
	var outside_fn := func(_xz: Vector2) -> bool:
		return true
	var climate_fn := func(_wx: float, _wz: float) -> Dictionary:
		return {"biome_id": "temperate_meadow"}
	var hydrator: RefCounted = (ResourceLoader.load("res://scripts/seed_asset_hydrator.gd") as Script).new()
	regional.call("configure", atlas, 20261225, hydrator, ground_fn, outside_fn, [], climate_fn, ground_fn)
	var dressed: Dictionary = regional.call("dress_town_precincts", {"all_towns": true}) as Dictionary
	_check(bool(dressed.get("ok", false)) and int(dressed.get("placed", 0)) >= 30, "M2-08 SeedRegionalStream.dress_town_precincts() places props across regional towns (%d)" % int(dressed.get("placed", 0)))
	var p_sum: Dictionary = regional.call("get_town_precinct_summary") as Dictionary
	_check(int(p_sum.get("precinct_count", 0)) == 3, "M2-08 town precinct summary tracks all 3 dressed towns (%d)" % int(p_sum.get("precinct_count", 0)))
	var p_ints: Array = regional.call("get_town_precinct_interactables") as Array
	_check(p_ints.size() >= 1, "M2-08 town precinct dressing exports interactables (%d)" % p_ints.size())
	regional.call("clear_town_precincts")
	var p_after: Dictionary = regional.call("get_town_precinct_summary") as Dictionary
	_check(p_after.is_empty() or int(p_after.get("precinct_count", 0)) == 0, "M2-08 clear_town_precincts cleans dressed state cleanly")
	if hydrator.has_method("clear_cache"):
		hydrator.call("clear_cache")
	root.remove_child(regional)
	regional.free()


func _verify_live_world_main() -> void:
	var packed: PackedScene = ResourceLoader.load(WORLD_MAIN_SCENE_PATH) as PackedScene
	_check(packed != null, "Load seed_world_main.tscn")
	if packed == null:
		return

	var tmp_dir: String = OS.get_temp_dir().path_join("m4_01_world_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()])
	var qs_path: String = tmp_dir.path_join("quicksave.json")
	var cp_dir: String = tmp_dir.path_join("checkpoints")

	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	_check(world != null, "Instantiate SeedWorldMain")
	_check(bool(world.get_meta("m4_world_services_composed", false)), "Scene marks m4_world_services_composed metadata")

	world.configure_launch({
		"quality_tier": "High",
		"world_seed": 20261225,
		"selected_character_id": "race_morningstar_human",
		"save_path": qs_path,
		"generator_version": 5,
		"visual_style_preset": "B",
	})
	root.add_child(world)
	await process_frame
	await physics_frame
	await process_frame

	# 1. Service Registry & All 11 Active Services
	var reg: WorldServiceRegistry = world.get_world_service_registry()
	_check(reg != null and reg.is_activated(), "SeedWorldMain WorldServiceRegistry is active")
	var ordered_ids: PackedStringArray = reg.get_ordered_service_ids()
	_check(ordered_ids.size() == 11, "SeedWorldMain composed with all 11 WorldServices")
	_check(world.get_world_context() != null and world.get_world_context().world_host == world, "WorldContext bound to SeedWorldMain")
	for sid_str: String in ordered_ids:
		var svc: WorldServiceBase = reg.get_service(StringName(sid_str))
		_check(svc != null and svc.is_active(), "Service %s is active inside SeedWorldMain" % sid_str)

	# 2. Single-Owner State Parity (zero parallel mutable copies)
	var orig_dist: String = world._active_district_id
	world._active_district_id = "market_plaza"
	_check(world.get_streaming_service()._active_district_id == "market_plaza", "Single-owner parity: _active_district_id -> WorldStreamingService")
	world.get_streaming_service()._active_district_id = orig_dist
	_check(world._active_district_id == orig_dist, "Single-owner parity reverse: WorldStreamingService -> _active_district_id")

	var orig_day: int = world._world_day
	world._world_day = 4
	_check(world.get_clock_service()._world_day == 4, "Single-owner parity: _world_day -> WorldClockService")
	world._world_day = orig_day

	world._inventory["m4_probe_token"] = 7
	_check(int(world.get_society_service()._inventory.get("m4_probe_token", 0)) == 7, "Single-owner parity: _inventory -> WorldSocietyService")
	world._inventory.erase("m4_probe_token")

	world._active_hotbar_slot = 3
	_check(world.get_combat_service()._active_hotbar_slot == 3, "Single-owner parity: _active_hotbar_slot -> WorldCombatService")
	world.select_hotbar_slot(1)
	_check(world._active_hotbar_slot == 1 and world.get_combat_service()._active_hotbar_slot == 1, "Legacy select_hotbar_slot delegates cleanly")

	world._v7_style_preset_code = "C"
	_check(world.get_presentation_service()._style_preset == "C", "Single-owner parity: _v7_style_preset_code -> WorldPresentationService")
	world._v7_style_preset_code = "B"

	# 3. Legacy Adapter Methods
	var rt_st: Dictionary = world.get_runtime_status()
	_check(bool(rt_st.get("v5_relief_active", false)), "Legacy get_runtime_status() reports active v5 relief")
	_check(world.get_playable_races().size() == 6, "Legacy get_playable_races() returns 6 races")
	var v04: Dictionary = world.get_v04_status()
	_check(bool(v04.get("combat_ecology_active", false)), "Legacy get_v04_status() reports combat ecology active")
	var v07: Dictionary = world.get_v07_release_status()
	_check(str(v07.get("schema_version", "")) == "seed_v07_release_status_v1", "Legacy get_v07_release_status() intact")
	var rich: Dictionary = world.get_city_wilderness_richness_status()
	_check(bool(rich.get("ok", false)), "Legacy get_city_wilderness_richness_status() intact")
	var hydro_diag: Dictionary = world.get_hydro_alignment_diagnostics()
	_check(hydro_diag.has("wheel_dist_m"), "Legacy get_hydro_alignment_diagnostics() intact")

	# 4. M2-08 Capital + Town Precinct Dressing & Interactables Surfaced Through WorldStreamingService
	var town_dress: Dictionary = world.get_streaming_service().dress_town_precincts({"all_towns": true})
	_check(bool(town_dress.get("ok", false)) and int(town_dress.get("placed", 0)) >= 10, "M2-08 live WorldStreamingService.dress_town_precincts() places town props (%d)" % int(town_dress.get("placed", 0)))
	var precinct_ints: Array[Dictionary] = world.get_streaming_service().get_all_precinct_interactables()
	_check(precinct_ints.size() >= 1, "M2-08 capital + town precinct interactables surfaced via WorldStreamingService (%d)" % precinct_ints.size())
	world._refresh_interaction_magnet_pool()

	# 5. M3-03 Wardrobe Motion Summary via WorldCharacterService
	var motion_sum: Dictionary = world.get_character_service().get_wardrobe_motion_summary()
	_check(int(motion_sum.get("motion_verified_cloth_items", 0)) >= 29, "M3-03 WorldCharacterService reports >= 29 motion-verified garments (%d)" % int(motion_sum.get("motion_verified_cloth_items", 0)))
	_check(bool(world.get_character_service().inspect_wardrobe_fit("c11_mhg_mudgator_carapace_greatcloak").get("ok", false)), "M3-03 WorldCharacterService unlocks verified greatcloak")
	_check(not bool(world.get_character_service().inspect_wardrobe_fit("c7_cloth_cape_crimson_velvet").get("ok", true)), "M3-03 WorldCharacterService keeps clip-failed cape gated")

	# 6. M3-04 SeedLivingSocietyV2 + M3-11 Market Disruption in WorldSocietyService
	var soc: WorldSocietyService = world.get_society_service()
	_check(soc.is_living_society_v2_active(), "M3-04 SeedLivingSocietyV2 active inside WorldSocietyService")
	_check(soc.get_living_society_v2().get_npc_count() == 26, "M3-04 SeedLivingSocietyV2 hosts 26 canonical NPCs")
	var dis: Dictionary = soc.apply_market_disruption("harbor_quay", "flour_sacks", -25, 20, 2500, "harbor_blockade")
	var dis_rec: Dictionary = dis.get("disruption", {}) as Dictionary
	_check(bool(dis.get("ok", false)) and int(dis_rec.get("effective_price", 0)) > 0, "M3-11 market disruption applied")
	var quotes: Dictionary = soc.get_effective_market_quotes("harbor_quay")
	_check(quotes.has("flour_sacks"), "M3-11 effective market quote reflects disrupted item")
	_check(soc.clear_market_disruption("harbor_quay", "flour_sacks"), "M3-11 market disruption clears cleanly")

	# 7. M3-06 Unified Quest Graph in WorldQuestService
	var qs: WorldQuestService = world.get_quest_service()
	_check(qs.has_native_quest_runtime(), "M3-06 SeedQuestRuntimeNode wired inside WorldQuestService")
	var q_load: Dictionary = qs.load_compiled_quests("")
	_check(bool(q_load.get("ok", false)), "M3-06 WorldQuestService.load_compiled_quests succeeds")
	var q_offers: Dictionary = qs.discover_offers(1)
	_check(bool(q_offers.get("ok", false)), "M3-06 WorldQuestService.discover_offers succeeds")
	var q_journal: Dictionary = qs.get_active_journal()
	_check(bool(q_journal.get("ok", false)), "M3-06 WorldQuestService.get_active_journal succeeds")

	# 8. M3-07/M3-08 Dual-Clock Combat, Tactical Camera & Archetype Alias Bridge
	var cb: WorldCombatService = world.get_combat_service()
	_check(WorldCombatServiceScript.resolve_archetype_id("flanker") == "skirmisher_mobile", "M3-07/08 archetype alias bridge: flanker -> skirmisher_mobile")
	_check(WorldCombatServiceScript.resolve_archetype_id("boss_warden") == "apex_boss", "M3-07/08 archetype alias bridge: boss_warden -> apex_boss")
	_check(cb.get_combat_camera() != null and cb.get_combat_feedback() != null, "M3-08 CombatCamera & CombatFeedback active in WorldCombatService")
	cb.set_turn_based_mode(true, Vector3(0.0, 34.0, 0.0))
	_check(cb.get_combat_camera().is_tactical_overhead(), "M3-08 tactical overhead camera engages on turn-based mode")
	cb.set_turn_based_mode(false)
	_check(not cb.get_combat_camera().is_tactical_overhead(), "M3-08 tactical overhead camera exits cleanly")
	if world.player != null:
		_check(world.player.get("_combat_loop") == world._combat_ecology_loop, "M3-08 PlayerController bound to live SeedCombatEcologyLoop")

	# 9. M3-09 SeedFluidExchangeNode & M3-10 SeedTerrainEditsNode in WorldInteractionService
	var inter: WorldInteractionService = world.get_interaction_service()
	_check(inter.has_native_fluid_exchange(), "M3-09 SeedFluidExchangeNode wired inside WorldInteractionService")
	_check(bool(inter.get_water_budget().get("ok", false)), "M3-09 get_water_budget succeeds")
	_check(bool(inter.get_fluid_frame(0).get("ok", false)), "M3-09 get_fluid_frame succeeds")
	_check(inter.has_native_terrain_edits(), "M3-10 SeedTerrainEditsNode wired inside WorldInteractionService")
	var staged: Dictionary = inter.stage_terrain_edit_set({
		"scope": {"world": "cinder_crown_20261225", "domain": 0, "floor": 0, "region": "harbor_quay", "epoch": 1},
		"base_rev": 0,
		"rev": 1,
		"bricks": [{"coord": [0, 0, 0], "revision": 1, "dirty_mask": 1}],
		"collider_changes": [],
		"portal_changes": [],
		"water_revision": 0,
	})
	_check(bool(staged.get("ok", false)), "M3-10 stage_terrain_edit_set succeeds")
	var tok_dict: Dictionary = staged.get("token", {}) as Dictionary
	var tok_id: int = int(tok_dict.get("token_id", staged.get("token_id", -1)))
	_check(tok_id > 0 and inter.get_pending_terrain_edit_count() >= 1, "M3-10 staged edit tracks pending swap token")
	if tok_id > 0:
		var commit_res: Dictionary = inter.commit_terrain_edit_token(tok_id)
		_check(bool(commit_res.get("ok", false)), "M3-10 commit_terrain_edit_token commits staged edit")
		_check(inter.get_pending_terrain_edit_count() == 0, "M3-10 pending terrain edit count returns to 0 after commit")

	# 10. M3-13 SeedSaveNode Atomic F5/F9 Save + Checkpoint Corruption Recovery
	var sv: WorldSaveService = world.get_save_service()
	_check(sv.has_native_save_node(), "M3-13 SeedSaveNode wired inside WorldSaveService")
	var qsave: Dictionary = world.quick_save(qs_path)
	_check(bool(qsave.get("ok", false)), "Legacy F5 quick_save succeeds via WorldSaveService")
	var qload: Dictionary = world.quick_load(qs_path)
	_check(bool(qload.get("ok", false)), "Legacy F9 quick_load succeeds via WorldSaveService")

	var cp1: Dictionary = sv.quick_save_checkpoint("checkpoint_latest", cp_dir)
	var cp2: Dictionary = sv.quick_save_checkpoint("autosave", cp_dir)
	_check(bool(cp1.get("ok", false)) and bool(cp2.get("ok", false)), "M3-13 atomic checkpoints written")
	var latest_file: String = cp_dir.path_join("checkpoint_latest.seed")
	var disk_bytes: PackedByteArray = FileAccess.get_file_as_bytes(latest_file)
	if not disk_bytes.is_empty():
		disk_bytes[disk_bytes.size() - 1] ^= 1
		var wf := FileAccess.open(latest_file, FileAccess.WRITE)
		if wf != null:
			wf.store_buffer(disk_bytes)
			wf.close()
	var rec: Dictionary = sv.recover_checkpoint_slot("checkpoint_latest", cp_dir, str(world._world_seed))
	_check(bool(rec.get("ok", false)), "M3-13 recovers cleanly from healthy autosave when checkpoint_latest is corrupted")
	var rec_report: Dictionary = rec.get("report", {}) as Dictionary
	var sel: Dictionary = rec_report.get("selected", {}) as Dictionary
	_check(str(sel.get("slot", "")) == "autosave", "M3-13 recovery selects healthy autosave slot")

	# 11. Teardown & Resource Cleanup
	world.cleanup()
	var rd_counts: Dictionary = world.get_rd_lifetime_counts()
	_check(int(rd_counts.get("mpm_total", -1)) == 0 and int(rd_counts.get("compositor_total", -1)) == 0, "Zero RD lifetime leaks after cleanup")
	root.remove_child(world)
	world.free()
	_cleanup_temp_dir(tmp_dir)
	await process_frame
	await process_frame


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


func _run() -> void:
	if not ClassDB.class_exists(&"SeedRuntimeNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_nodes: int = get_node_count()
	var baseline_nav_maps: int = NavigationServer3D.get_maps().size()

	_verify_standalone_lifecycle()
	_verify_m3_03_wardrobe_motion_verdicts()
	_verify_m2_08_regional_precincts()
	await _verify_live_world_main()

	await process_frame
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_nodes: int = get_node_count()
	var final_nav_maps: int = NavigationServer3D.get_maps().size()
	var orphan_delta: int = final_orphans - baseline_orphans
	_check(orphan_delta == 0, "Zero orphan node leak (baseline=%d final=%d delta=%d)" % [baseline_orphans, final_orphans, orphan_delta])
	_check(final_nodes == baseline_nodes, "Zero leftover SceneTree nodes (baseline=%d final=%d)" % [baseline_nodes, final_nodes])
	_check(final_nav_maps == baseline_nav_maps, "Zero attributable NavigationServer3D map RID leaks (baseline=%d final=%d)" % [baseline_nav_maps, final_nav_maps])

	if _failures.is_empty():
		print("PASS M4-01 world services | checks=%d | failures=0 | orphan_delta=%d | nav_map_delta=%d" % [_checks, orphan_delta, final_nav_maps - baseline_nav_maps])
		quit(0)
	else:
		print("FAIL M4-01 world services | checks=%d | failures=%d" % [_checks, _failures.size()])
		for f: String in _failures:
			print("  - " + f)
		quit(1)

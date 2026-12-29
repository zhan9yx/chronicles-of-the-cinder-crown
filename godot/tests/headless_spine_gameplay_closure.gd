extends SceneTree

## End-to-End Playable RPG Gameplay Loop Closure Gate:
## Boots live `SeedWorldMain` headlessly and exercises all 4 closed RPG loops:
##   1. Quest Discovery (Notice Board + NPC Dialogue) -> Active Tracking
##   2. Combat <-> Creature AI <-> Status Chemistry <-> Equipment Wear <-> Loot -> XP -> Respawn
##   3. Enemy Strike (Unblocked + Blocked) -> Single Incoming Hit Pipeline -> HP/Status/Durability/Feedback
##   4. Cooking -> SeedVesselFillSpine Thermal VFX -> on_consume Buffs/Scald -> Trade -> Repair
##   5. Live Dialogue Quest Turn-In (Zero Manual Override) -> Gold/Item/XP/Reputation/Flags
##   6. Full Save -> Mutate -> Load Roundtrip Parity
##   7. Clean Teardown (orphan_delta == 0, node_delta == 0, nav_delta == 0, rejected_cmd == 0)
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_spine_gameplay_closure.gd

const WORLD_MAIN_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const WORLD_SEED: int = 20261229

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL gameplay_closure: " + msg)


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


func _find_quest_entry(world: SeedWorldMain, qid: String) -> Dictionary:
	for q_v: Variant in world._quests:
		if q_v is Dictionary and str((q_v as Dictionary).get("id", "")) == qid:
			return q_v as Dictionary
	return {}


func _total_monster_loot(inv: Dictionary) -> int:
	var total: int = 0
	for k: String in ["monster_fang", "slime_core", "iron_scrap", "wild_herb", "ember_shards", "venison", "iron_ore"]:
		total += int(inv.get(k, 0))
	return total


func _run() -> void:
	if not ClassDB.class_exists(&"SeedRuntimeNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_nodes: int = get_node_count()
	var baseline_nav_maps: int = NavigationServer3D.get_maps().size()

	var tmp_dir: String = OS.get_temp_dir().path_join("gameplay_closure_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()])
	var qs_path: String = tmp_dir.path_join("gameplay_closure_quicksave.json")

	var packed: PackedScene = ResourceLoader.load(WORLD_MAIN_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded live SeedWorldMain scene")
	if packed == null:
		_finish(baseline_orphans, baseline_nodes, baseline_nav_maps, tmp_dir)
		return

	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	world.configure_launch({
		"quality_tier": "High",
		"world_seed": WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"save_path": qs_path,
		"generator_version": 5,
		"visual_style_preset": "B",
		"sync_boot_for_tests": true,
	})
	root.add_child(world)
	await process_frame
	await physics_frame
	await process_frame
	if world.has_method("flush_pending_boot_work"):
		world.flush_pending_boot_work()
	await process_frame

	var combat_svc: WorldCombatService = world.get_combat_service()
	var society_svc: WorldSocietyService = world.get_society_service()
	var quest_svc: WorldQuestService = world.get_quest_service()
	var inter_svc: WorldInteractionService = world.get_interaction_service()

	_check(world.player != null and is_instance_valid(world.player), "Live player spawned")
	_check(combat_svc != null and society_svc != null and quest_svc != null and inter_svc != null, "All core world services mounted")
	_check(world._combat_ecology_loop != null and is_instance_valid(world._combat_ecology_loop), "Combat ecology loop live")
	_check(world._society_director != null and is_instance_valid(world._society_director), "Society dialogue director live")
	_check(world._station_economy != null and is_instance_valid(world._station_economy), "Station craft economy live")
	_check(inter_svc.get_vessel_fill_spine() != null, "SeedVesselFillSpine mounted on WorldInteractionService")

	# ==========================================================================
	# STEP 1: Quest Discovery (Notice Board + NPC Dialogue) & Active HUD Tracking
	# ==========================================================================
	var board_disc: Dictionary = world.discover_notice_board_quests("hydro_mill")
	_check(bool(board_disc.get("ok", false)), "Notice board quest discovery succeeds")
	_check(int(board_disc.get("total_available", 0)) >= 1, "Notice board exposes available quests (count=%d)" % int(board_disc.get("total_available", 0)))

	var accept_res: Dictionary = world.choose_society_dialogue_option("npc_guild_master_aldric", "quest_commission")
	_check(bool(accept_res.get("ok", false)), "Accept quest_frontier_wilds_bounty via Guild Master Aldric dialogue")
	_check(str(accept_res.get("trigger", "")) == "accept_quest", "Dialogue trigger == accept_quest (got=%s)" % str(accept_res.get("trigger", "")))

	var tracked_q: Dictionary = world.get_tracked_quest()
	_check(str(tracked_q.get("id", "")) == "quest_frontier_wilds_bounty", "Accepted quest automatically bound as tracked quest")
	_check(not world._quests.is_empty() and str((world._quests[0] as Dictionary).get("id", "")) == "quest_frontier_wilds_bounty",
		"Tracked quest promoted to top of HUD quest journal")
	var q_auth_active: Dictionary = quest_svc.get_legacy_npc_quest_state("quest_frontier_wilds_bounty")
	_check(str(q_auth_active.get("state", "")) == "active", "Authoritative WorldQuestService tracks quest_frontier_wilds_bounty as active")

	# ==========================================================================
	# STEP 2: Hostile Creature Combat + Chemistry Reaction + Loot + XP + Respawn + Quest Progress
	# ==========================================================================
	var unit_map: Dictionary = world._combat_ecology_loop.get("_unit_state") as Dictionary
	var target_id: String = ""
	for cid_v: Variant in unit_map.keys():
		var u_rec: Dictionary = unit_map[cid_v] as Dictionary
		if bool(u_rec.get("alive", false)) and str(u_rec.get("disposition", "hostile")) == "hostile" and not bool(u_rec.get("is_friendly", false)):
			target_id = str(cid_v)
			break
	_check(not target_id.is_empty(), "Found live hostile ecology creature for combat closure (id=%s)" % target_id)

	var target_pos: Vector3 = world._combat_ecology_loop.call("_get_creature_pos", target_id) as Vector3
	if world.player != null and not target_id.is_empty():
		world.player.global_position = target_pos + Vector3(0.0, 0.0, 2.2)
		world.player.set_camera_orbit(0.0, -8.0, 0.0)

	var weapon_dur_before: float = combat_svc.get_equipment_durability("weapon")
	var loot_before: int = _total_monster_loot(world._inventory)
	var copper_pre_combat: int = int(world._inventory.get("copper", 0))
	var xp_before_combat: int = int(world.get_combat_progression().get("hero_combat_xp", 0))

	# First land live Slot 1 melee swing to prove melee hit + real weapon durability wear
	world.select_hotbar_slot(1)
	var upos_m: Vector3 = world._combat_ecology_loop.call("_get_creature_pos", target_id) as Vector3
	world.player.global_position = upos_m + Vector3(0.0, 0.0, 1.8)
	world.player.set_camera_orbit(0.0, -6.0, 0.0)
	world._combat_ecology_loop.call("step_ecology_and_combat", 0.45, {
		"player_pos": world.player.global_position,
		"player_forward": Vector3(0.0, 0.0, -1.0),
	})
	world.trigger_primary_action()
	await process_frame

	var weapon_dur_after_melee: float = combat_svc.get_equipment_durability("weapon")
	_check(weapon_dur_after_melee < weapon_dur_before - 0.005,
		"Weapon durability_01 degraded from real melee attacks (before=%.4f after=%.4f)" % [weapon_dur_before, weapon_dur_after_melee])

	# Select a fresh live hostile with enough HP (>50) to survive Water so Lightning triggers wet + shocked chemistry
	var spell_target_id: String = ""
	for cid_alt: Variant in unit_map.keys():
		var u_alt: Dictionary = unit_map[cid_alt] as Dictionary
		if str(cid_alt) != target_id and bool(u_alt.get("alive", false)) and float(u_alt.get("hp", 0.0)) >= 60.0 and str(u_alt.get("disposition", "hostile")) == "hostile" and not bool(u_alt.get("is_friendly", false)):
			spell_target_id = str(cid_alt)
			break
	if spell_target_id.is_empty():
		var chk_alive: Dictionary = world._combat_ecology_loop.call("get_unit_state", target_id) as Dictionary
		if not chk_alive.is_empty() and bool(chk_alive.get("alive", false)):
			spell_target_id = target_id
	var cast_target_pos: Vector3 = world._combat_ecology_loop.call("_get_creature_pos", spell_target_id) as Vector3
	world.player.global_position = cast_target_pos + Vector3(0.0, 0.0, 2.2)
	var cast_fwd: Vector3 = (cast_target_pos - world.player.global_position).normalized()
	if cast_fwd.length_squared() < 0.01:
		cast_fwd = Vector3(0.0, 0.0, -1.0)
	var water_cast: Dictionary = world._combat_ecology_loop.call(
		"cast_elemental_staff",
		world.player.global_position,
		cast_fwd,
		"water",
		{"target_ids": [spell_target_id], "cast_point": cast_target_pos, "player_node": world.player}
	) as Dictionary
	_check(bool(water_cast.get("ok", false)), "Water spell cast succeeds against live creature")
	var shock_cast: Dictionary = world._combat_ecology_loop.call(
		"cast_elemental_staff",
		world.player.global_position,
		cast_fwd,
		"lightning",
		{"target_ids": [spell_target_id], "cast_point": cast_target_pos, "player_node": world.player}
	) as Dictionary
	_check(bool(shock_cast.get("ok", false)), "Lightning spell cast succeeds against wet creature")
	var saw_wet_shock_chem: bool = str(shock_cast.get("synergy", "")) == "chain_arc" or str(shock_cast.get("chemistry_reaction", "")) == "wet_lightning_electro_chain"
	if not saw_wet_shock_chem and shock_cast.get("synergies", null) is Array:
		for syn_v: Variant in (shock_cast["synergies"] as Array):
			var s_str: String = str(syn_v)
			if s_str.contains("chain_arc") or s_str.contains("electro"):
				saw_wet_shock_chem = true
				break
	if not saw_wet_shock_chem and shock_cast.get("hits", null) is Array:
		for h_v: Variant in (shock_cast["hits"] as Array):
			if h_v is Dictionary:
				var hd: Dictionary = h_v as Dictionary
				if str(hd.get("synergy", "")) == "chain_arc" or str(hd.get("chemistry_reaction", "")) == "wet_lightning_electro_chain":
					saw_wet_shock_chem = true
					break
	_check(saw_wet_shock_chem, "Water + Lightning triggered live chemistry reaction (cast=%s)" % JSON.stringify({
		"synergy": shock_cast.get("synergy", ""),
		"synergies": shock_cast.get("synergies", []),
		"chemistry_reaction": shock_cast.get("chemistry_reaction", ""),
	}))

	# Also verify canonical status chemistry channel resolution (burning + wet -> steam quench)
	var steam_chem: Dictionary = combat_svc.resolve_channel_interaction(
		{"archetype": "elemental_burst", "temperature_c": 220.0, "wetness_01": 0.0, "element": "fire"},
		"living_actor",
		"on_hit",
		"burning",
		false
	)
	_check(bool(steam_chem.get("ok", false)), "WP-STATUS-CHEMISTRY channel interaction pipeline responsive")

	# Finish off target with live Slot 1 melee swings if still alive
	var defeated_live: bool = false
	for swing_i: int in range(18):
		var cur_u: Dictionary = world._combat_ecology_loop.call("get_unit_state", target_id) as Dictionary
		if cur_u.is_empty() or not bool(cur_u.get("alive", false)):
			defeated_live = true
			break
		var upos: Vector3 = world._combat_ecology_loop.call("_get_creature_pos", target_id) as Vector3
		world.player.global_position = upos + Vector3(0.0, 0.0, 1.8)
		world.player.set_camera_orbit(0.0, -6.0, 0.0)
		world._combat_ecology_loop.call("step_ecology_and_combat", 0.45, {
			"player_pos": world.player.global_position,
			"player_forward": Vector3(0.0, 0.0, -1.0),
		})
		world.trigger_primary_action()
		await process_frame

	var post_u: Dictionary = world._combat_ecology_loop.call("get_unit_state", target_id) as Dictionary
	defeated_live = defeated_live or (not post_u.is_empty() and not bool(post_u.get("alive", true)))
	_check(defeated_live, "Hostile creature defeated cleanly via live melee + spell combat")

	var loot_after: int = _total_monster_loot(world._inventory)
	var copper_post_combat: int = int(world._inventory.get("copper", 0))
	var xp_after_combat: int = int(world.get_combat_progression().get("hero_combat_xp", 0))
	_check(loot_after > loot_before or copper_post_combat > copper_pre_combat,
		"Defeating creature granted real catalog loot into inventory (loot %d->%d copper %d->%d)" % [loot_before, loot_after, copper_pre_combat, copper_post_combat])
	_check(xp_after_combat > xp_before_combat,
		"Defeating creature awarded hero combat XP (%d->%d)" % [xp_before_combat, xp_after_combat])

	# Verify ecological corpse decay -> respawn transition initialized on SeedNpcEcologyRuntime
	if world._npc_ecology != null and world._npc_ecology.has_method("get_creature_by_id"):
		var eco_rec: Dictionary = world._npc_ecology.call("get_creature_by_id", target_id) as Dictionary
		if not eco_rec.is_empty():
			_check(not bool(eco_rec.get("alive", true)), "SeedNpcEcologyRuntime marked defeated creature alive=false")
			_check(float(eco_rec.get("corpse_decay_remaining_s", 0.0)) > 0.0 and float(eco_rec.get("respawn_cooldown_remaining_s", 0.0)) > 0.0,
				"Ecological corpse decay & respawn cooldown initialized (decay=%.1fs respawn=%.1fs)" % [
					float(eco_rec.get("corpse_decay_remaining_s", 0.0)),
					float(eco_rec.get("respawn_cooldown_remaining_s", 0.0)),
				])

	# Verify quest kill objective progressed & ready for turn-in
	var q_prog: Dictionary = world.get_quest_progress("quest_frontier_wilds_bounty")
	_check(bool(q_prog.get("objective_complete", false)) and int(q_prog.get("count", 0)) >= 1,
		"Creature defeat advanced quest_frontier_wilds_bounty kill objective (count=%d complete=%s)" % [
			int(q_prog.get("count", 0)), str(q_prog.get("objective_complete", false))
		])

	# ==========================================================================
	# STEP 3: Hostile Enemy Strike (Unblocked & Blocked) -> Single Incoming Hit Pipeline
	# ==========================================================================
	var vitals_before_hit: Dictionary = world.player.get_vitals()
	var hp_before_hit: float = float(vitals_before_hit.get("hp", 100.0))
	var armor_dur_before: float = combat_svc.get_equipment_durability("armor")
	var atk_back_pos: Vector3 = world.player.global_position + Vector3(0.0, 0.0, 2.0)

	var hit_res: Dictionary = world.resolve_enemy_attack_on_player(
		"goblin_raider_closure",
		18.0,
		atk_back_pos,
		{"species": "goblin_raider", "role": "assassin", "status_tag": "bleeding", "attack_element": "physical"}
	)
	_check(bool(hit_res.get("ok", false)), "Authoritative incoming hit pipeline resolved unblocked strike")
	var hit_report: Dictionary = world.get_last_incoming_hit_report()
	_check(str(hit_report.get("outcome", "")) == "hit", "Unblocked enemy strike produced outcome=hit (got=%s)" % str(hit_report.get("outcome", "")))
	var hp_after_hit: float = float(world.player.get_vitals().get("hp", 100.0))
	_check(hp_after_hit < hp_before_hit - 1.0, "Real player HP reduced on unblocked strike (%.1f -> %.1f)" % [hp_before_hit, hp_after_hit])
	_check(combat_svc.has_status("bleeding"), "Unblocked goblin strike applied bleeding status on player")
	var armor_dur_after: float = combat_svc.get_equipment_durability("armor")
	_check(armor_dur_after < armor_dur_before - 0.005, "Armor durability_01 degraded on incoming hit (%.4f -> %.4f)" % [armor_dur_before, armor_dur_after])

	# Also verify venom strike applies poisoned status
	var venom_res: Dictionary = world.resolve_enemy_attack_on_player(
		"venom_spider_closure",
		10.0,
		atk_back_pos,
		{"species": "venom_spider", "role": "assassin", "status_tag": "poisoned", "attack_element": "venom"}
	)
	_check(bool(venom_res.get("ok", false)) and combat_svc.has_status("poisoned"), "Hostile venom strike applied poisoned status on player")

	# Raise guard stance and step past parry window to verify sustained shield block (stamina + shield durability wear)
	world.select_hotbar_slot(1)
	world.trigger_alternate_action()
	_check(bool(world._combat_ecology_loop.call("is_guard_stance_active")), "Slot 1 alternate action raised guard stance")
	world._combat_ecology_loop.call("step_weapon_actions", 0.30)
	var shield_dur_before: float = combat_svc.get_equipment_durability("shield")
	var stam_before_block: float = float(world.player.get_vitals().get("stamina", 100.0))
	var player_fwd: Vector3 = world.call("_get_player_forward") as Vector3
	var front_atk_pos: Vector3 = world.player.global_position + player_fwd * 2.0

	var block_res: Dictionary = world.resolve_enemy_attack_on_player(
		"frontier_wolf_closure",
		16.0,
		front_atk_pos,
		{"species": "frost_wolf", "role": "vanguard", "status_tag": "bleeding", "attack_element": "physical"}
	)
	var block_report: Dictionary = world.get_last_incoming_hit_report()
	var block_outcome: String = str(block_report.get("outcome", ""))
	_check(bool(block_res.get("ok", false)) and (block_outcome == "block" or block_outcome == "parry"),
		"Guarded frontal strike resolved as block/parry (outcome=%s)" % block_outcome)
	var shield_dur_after: float = combat_svc.get_equipment_durability("shield")
	_check(shield_dur_after <= shield_dur_before - 0.0049,
		"Shield durability_01 degraded from blocking enemy strike (%.4f -> %.4f)" % [shield_dur_before, shield_dur_after])
	var stam_after_block: float = float(world.player.get_vitals().get("stamina", 100.0))
	if block_outcome == "block":
		_check(stam_after_block < stam_before_block - 0.5, "Blocking consumed player stamina (%.1f -> %.1f)" % [stam_before_block, stam_after_block])
	world.trigger_alternate_release()
	_check(not bool(world._combat_ecology_loop.call("is_guard_stance_active")), "Releasing guard lowers guard stance")

	# Guard regression: invalid/failed incoming attack must not leak stale wear/feedback report
	var invalid_hit: Dictionary = world.resolve_enemy_attack_on_player("invalid_zero_dmg", 0.0, front_atk_pos, {})
	_check(not bool(invalid_hit.get("ok", true)) and not invalid_hit.has("wear") and not invalid_hit.has("feedback"),
		"Failed incoming hit does not leak stale _last_incoming_hit_report wear/feedback")

	# ==========================================================================
	# STEP 4: Cook -> SeedVesselFillSpine Thermal VFX -> on_consume Buffs + Scald + Trade
	# ==========================================================================
	world._inventory["water_vials"] = maxi(int(world._inventory.get("water_vials", 0)), 4)
	world._inventory["herbs"] = maxi(int(world._inventory.get("herbs", 0)), 4)
	world._inventory["copper"] = maxi(int(world._inventory.get("copper", 0)), 50)

	var cook_res: Dictionary = world.execute_station_recipe("hot_cocoa_foam_marshmallow")
	_check(bool(cook_res.get("ok", false)), "Cooked hot_cocoa_foam_marshmallow at cooking hearth")
	var vfill: Dictionary = cook_res.get("vessel_fill", {}) as Dictionary
	var cocoa_vid: String = str(cook_res.get("vessel_id", ""))
	_check(bool(vfill.get("ok", false)) and not cocoa_vid.is_empty(),
		"Cooking mounted filled hot vessel in SeedVesselFillSpine (vessel_id=%s)" % cocoa_vid)
	var thermal_sig: Dictionary = cook_res.get("thermal_signal", {}) as Dictionary
	_check(bool(thermal_sig.get("active", false)) and float(thermal_sig.get("delta_t_c", 0.0)) > 20.0,
		"Hot cocoa vessel emitted active ambient-relative delta-T thermal VFX (active=%s dT=%.1fC)" % [
			str(thermal_sig.get("active", false)), float(thermal_sig.get("delta_t_c", 0.0))
		])

	var consume_res: Dictionary = world.consume_filled_vessel(cocoa_vid)
	_check(bool(consume_res.get("ok", false)), "Consumed hot cocoa vessel via on_consume spine")
	_check(combat_svc.has_status("warmed") and combat_svc.has_status("well_fed"),
		"Consuming 76C hot cocoa applied warmed + well_fed buffs (statuses=%s)" % str(combat_svc.get_unified_statuses().keys()))
	_check(float(consume_res.get("fill_ratio_after", 1.0)) <= 0.001, "Consumed vessel drained to empty (fill_ratio=0.0)")
	var sig_after: Dictionary = consume_res.get("thermal_signal_after", {}) as Dictionary
	_check(not bool(sig_after.get("active", true)), "Drained vessel deactivated thermal VFX signal")

	# Verify over-hot (>85C) vessel triggers scalded status via on_consume
	var scald_fill: Dictionary = world.fill_station_vessel("hearth_herb_stew", "closure_scald_bowl", 0.85, null, 96.0)
	_check(bool(scald_fill.get("ok", false)), "Mounted over-hot 96C stew vessel")
	var scald_consume: Dictionary = world.consume_filled_vessel("closure_scald_bowl")
	_check(bool(scald_consume.get("ok", false)) and combat_svc.has_status("scalded"),
		"Consuming over-hot 96C food triggered scalded status via on_consume")

	# Verify merchant trade sells catalog loot for copper
	world._inventory["monster_fang"] = maxi(int(world._inventory.get("monster_fang", 0)), 2)
	var copper_before_trade: int = int(world._inventory.get("copper", 0))
	var fang_before_trade: int = int(world._inventory.get("monster_fang", 0))
	var trade_res: Dictionary = world.execute_market_trade("monster_fang", 1, false)
	_check(bool(trade_res.get("ok", false)), "Merchant trade sold monster_fang loot")
	_check(int(world._inventory.get("copper", 0)) > copper_before_trade and int(world._inventory.get("monster_fang", 0)) == fang_before_trade - 1,
		"Merchant trade cleanly exchanged loot item for copper (%d -> %d)" % [copper_before_trade, int(world._inventory.get("copper", 0))])

	# Negative regression: unbacked regional buy/sell MUST fail cleanly with 0 rep gain, 0 market mutation, and 0 trade_count increment
	var living_v2: SeedLivingSocietyV2 = world.get_living_society_v2()
	if living_v2 != null and living_v2.is_regional_world_active():
		var saved_copper_for_reg: int = int(world._inventory.get("copper", 0))
		var rep_before_unbacked: int = living_v2.get_faction_standing("iron_anvil_guild")
		var price_before_unbacked: int = living_v2.get_effective_regional_price("capital_copperanvil_ironvein", "iron_ingots")
		var tcount_before_unbacked: int = int(society_svc.get("_trade_count"))

		world._inventory["copper"] = 5
		var bad_buy: Dictionary = world.execute_regional_trade("capital_copperanvil_ironvein", "iron_ingots", 2, true)
		_check(not bool(bad_buy.get("ok", true)) and str(bad_buy.get("reason", "")) == "insufficient_copper" and not bool(bad_buy.get("player_inventory_settled", true)),
			"Unbacked regional buy rejected with insufficient_copper (res=%s)" % JSON.stringify(bad_buy))
		_check(living_v2.get_faction_standing("iron_anvil_guild") == rep_before_unbacked,
			"Unbacked regional buy granted 0 faction reputation")
		_check(living_v2.get_effective_regional_price("capital_copperanvil_ironvein", "iron_ingots") == price_before_unbacked and int(society_svc.get("_trade_count")) == tcount_before_unbacked,
			"Unbacked regional buy caused 0 regional market mutation and 0 trade_count change")

		world._inventory["harbor_spices"] = 0
		var bad_sell: Dictionary = world.execute_regional_trade("capital_copperanvil_ironvein", "harbor_spices", 2, false)
		_check(not bool(bad_sell.get("ok", true)) and str(bad_sell.get("reason", "")) == "insufficient_stock" and not bool(bad_sell.get("player_inventory_settled", true)),
			"Unbacked regional sell rejected with insufficient_stock (res=%s)" % JSON.stringify(bad_sell))
		_check(living_v2.get_faction_standing("iron_anvil_guild") == rep_before_unbacked and int(society_svc.get("_trade_count")) == tcount_before_unbacked,
			"Unbacked regional sell caused 0 rep gain and 0 trade_count change")
		world._inventory["copper"] = saved_copper_for_reg

	# ==========================================================================
	# STEP 5: Repair Worn Weapon (Forge Station), Heavy-Wear Shield (+0.65 Kit -> Forge Full), & Zero-XP already_full
	# ==========================================================================
	world._inventory["iron_scrap"] = maxi(int(world._inventory.get("iron_scrap", 0)), 4)
	world._inventory["iron_ingots"] = maxi(int(world._inventory.get("iron_ingots", 0)), 4)
	world._inventory["timber"] = maxi(int(world._inventory.get("timber", 0)), 4)

	var rep_weapon: Dictionary = world.repair_player_equipment("weapon", false)
	_check(bool(rep_weapon.get("ok", false)) and not bool(rep_weapon.get("already_full", true)), "Repaired worn weapon at forge station")
	_check(int(rep_weapon.get("xp_awarded", 0)) == 20 and int(rep_weapon.get("profession_xp", 0)) == 20,
		"Forge station repair awarded exact profession_xp=20 (got=%d)" % int(rep_weapon.get("xp_awarded", 0)))
	_check(combat_svc.get_equipment_durability("weapon") >= 0.999,
		"Weapon durability_01 restored to 1.0 (now=%.4f)" % combat_svc.get_equipment_durability("weapon"))

	# Regression: repairing an already-full item MUST return already_full=true and award 0 XP
	var xp_map_before_full: Dictionary = (world._station_economy.get("_profession_xp") as Dictionary).duplicate(true)
	var smith_xp_before_full: int = int(xp_map_before_full.get("blacksmithing", 0))
	var rep_full: Dictionary = world.repair_player_equipment("weapon", false)
	var smith_xp_after_full: int = int((world._station_economy.get("_profession_xp") as Dictionary).get("blacksmithing", 0))
	_check(bool(rep_full.get("ok", false)) and bool(rep_full.get("already_full", false)),
		"Repairing already-full weapon returns already_full=true")
	_check(int(rep_full.get("xp_awarded", -1)) == 0 and int(rep_full.get("profession_xp", -1)) == 0 and smith_xp_after_full == smith_xp_before_full,
		"Repairing already-full weapon awards 0 XP (before=%d after=%d)" % [smith_xp_before_full, smith_xp_after_full])

	# Regression: field repair_kit on heavily worn shield (0.20) restores exact +0.65 (~0.85, NOT 1.0) and awards 14 XP
	var shield_now: float = combat_svc.get_equipment_durability("shield")
	if shield_now > 0.20:
		combat_svc.degrade_equipment("shield", shield_now - 0.20)
	_check(absf(combat_svc.get_equipment_durability("shield") - 0.20) < 0.01,
		"Shield degraded to 0.20 for field repair_kit delta verification (now=%.4f)" % combat_svc.get_equipment_durability("shield"))

	var kit_craft: Dictionary = world.execute_station_recipe("repair_kit")
	_check(bool(kit_craft.get("ok", false)), "Crafted field repair_kit at forge anvil")
	var rep_shield_kit: Dictionary = world.repair_player_equipment("shield", true)
	var shield_after_kit: float = combat_svc.get_equipment_durability("shield")
	_check(bool(rep_shield_kit.get("ok", false)) and str(rep_shield_kit.get("material_used", "")) == "repair_kit" and int(rep_shield_kit.get("xp_awarded", 0)) == 14,
		"Field repair_kit repaired shield with material_used=repair_kit and xp=14")
	_check(absf(shield_after_kit - 0.85) < 0.015,
		"Field repair_kit restored heavily worn shield by +0.65 to ~0.85, not 1.0 (now=%.4f)" % shield_after_kit)

	var rep_shield_forge: Dictionary = world.repair_player_equipment("shield", false)
	_check(bool(rep_shield_forge.get("ok", false)) and combat_svc.get_equipment_durability("shield") >= 0.999,
		"Forge station finished restoring shield from ~0.85 to 1.0 (now=%.4f)" % combat_svc.get_equipment_durability("shield"))

	# Regression: district transition emits district_visited and progresses quest_market_patrol_report naturally
	var patrol_acc: Dictionary = world.choose_society_dialogue_option("npc_guard_market_02", "quest_commission")
	_check(bool(patrol_acc.get("ok", false)) and str(patrol_acc.get("trigger", "")) == "accept_quest",
		"Accepted quest_market_patrol_report via npc_guard_market_02")
	var ft_res: Dictionary = world.fast_travel_to("market_plaza")
	_check(bool(ft_res.get("ok", false)), "Fast traveled to market_plaza")
	var patrol_prog: Dictionary = world.get_quest_progress("quest_market_patrol_report")
	_check(bool(patrol_prog.get("objective_complete", false)) and int(patrol_prog.get("count", 0)) >= 1,
		"Live district transition emitted district_visited and completed quest_market_patrol_report objective")

	# ==========================================================================
	# STEP 6: Complete & Turn In Quest via Live Dialogue (Zero Manual Override)
	# ==========================================================================
	var dlg_open_check: Dictionary = world._society_director.call("open_dialogue", "npc_guild_master_aldric", society_svc.build_society_world_ctx()) as Dictionary
	var has_turnin_choice: bool = false
	for ch_v: Variant in (dlg_open_check.get("choices", []) as Array):
		if ch_v is Dictionary and str((ch_v as Dictionary).get("option_id", "")) == "quest_commission" and str((ch_v as Dictionary).get("action_hint", "")) == "complete_quest":
			has_turnin_choice = true
			break
	_check(has_turnin_choice, "NPC dialogue dynamically surfaces complete_quest choice once objective is met")

	var copper_before_turnin: int = int(world._inventory.get("copper", 0))
	var xp_before_turnin: int = int(world.get_combat_progression().get("hero_combat_xp", 0))
	var crest_before_turnin: int = int(world._inventory.get("redsand_frill_crest", 0))

	var turnin_res: Dictionary = world.choose_society_dialogue_option("npc_guild_master_aldric", "quest_commission")
	_check(bool(turnin_res.get("ok", false)) and str(turnin_res.get("trigger", "")) == "complete_quest",
		"Turned in quest_frontier_wilds_bounty via live NPC dialogue without manual override (trigger=%s)" % str(turnin_res.get("trigger", "")))
	_check(int(world._inventory.get("copper", 0)) > copper_before_turnin,
		"Quest turn-in credited gold reward (%d -> %d)" % [copper_before_turnin, int(world._inventory.get("copper", 0))])
	_check(int(world._inventory.get("redsand_frill_crest", 0)) > crest_before_turnin,
		"Quest turn-in credited catalog item reward redsand_frill_crest (%d -> %d)" % [crest_before_turnin, int(world._inventory.get("redsand_frill_crest", 0))])
	_check(int(world.get_combat_progression().get("hero_combat_xp", 0)) > xp_before_turnin,
		"Quest turn-in credited progression XP (%d -> %d)" % [xp_before_turnin, int(world.get_combat_progression().get("hero_combat_xp", 0))])
	var q_entry_done: Dictionary = _find_quest_entry(world, "quest_frontier_wilds_bounty")
	_check(bool(q_entry_done.get("completed", false)), "Quest marked completed in live HUD journal")
	var soc_flags: Dictionary = (society_svc.capture_state().get("data", society_svc.capture_state()) as Dictionary).get("dialogue_flags", {}) as Dictionary
	_check(bool(soc_flags.get("flag_quest_frontier_wilds_bounty_completed", false)),
		"Quest completion world consequence flag persisted in WorldSocietyService")

	# ==========================================================================
	# STEP 7: Full Save -> Mutate/Reset -> Load Roundtrip Persistence
	# ==========================================================================
	# Keep one filled vessel and one damaged armor slot so roundtrip checks all state vectors
	var persist_vessel: Dictionary = world.fill_station_vessel("hearth_herb_stew", "closure_persist_bowl", 0.75)
	_check(bool(persist_vessel.get("ok", false)), "Prepared persistent filled vessel before save")

	var expected_copper: int = int(world._inventory.get("copper", 0))
	var expected_crests: int = int(world._inventory.get("redsand_frill_crest", 0))
	var expected_weapon_dur: float = combat_svc.get_equipment_durability("weapon")
	var expected_armor_dur: float = combat_svc.get_equipment_durability("armor")
	var expected_xp: int = int(world.get_combat_progression().get("hero_combat_xp", 0))

	var save_res: Dictionary = world.quick_save(qs_path)
	_check(bool(save_res.get("ok", false)), "Full playthrough quick_save succeeded")

	# Mutate every verified state vector away before reload
	world._inventory["copper"] = 1
	world._inventory["redsand_frill_crest"] = 0
	combat_svc.degrade_equipment("weapon", 0.45)
	combat_svc.remove_status("warmed")
	combat_svc.remove_status("well_fed")
	inter_svc.empty_world_vessel("closure_persist_bowl")
	for qi: int in range(world._quests.size()):
		if str((world._quests[qi] as Dictionary).get("id", "")) == "quest_frontier_wilds_bounty":
			(world._quests[qi] as Dictionary)["completed"] = false

	var load_res: Dictionary = world.quick_load(qs_path)
	_check(bool(load_res.get("ok", false)) and not bool(load_res.get("rolled_back", true)),
		"Full playthrough quick_load succeeded cleanly")

	_check(int(world._inventory.get("copper", -1)) == expected_copper,
		"Roundtrip preserved currency copper (%d == %d)" % [int(world._inventory.get("copper", -1)), expected_copper])
	_check(int(world._inventory.get("redsand_frill_crest", -1)) == expected_crests,
		"Roundtrip preserved quest reward inventory item (%d == %d)" % [int(world._inventory.get("redsand_frill_crest", -1)), expected_crests])
	_check(is_equal_approx(combat_svc.get_equipment_durability("weapon"), expected_weapon_dur),
		"Roundtrip preserved repaired weapon durability (%.4f == %.4f)" % [combat_svc.get_equipment_durability("weapon"), expected_weapon_dur])
	_check(is_equal_approx(combat_svc.get_equipment_durability("armor"), expected_armor_dur),
		"Roundtrip preserved worn armor durability (%.4f == %.4f)" % [combat_svc.get_equipment_durability("armor"), expected_armor_dur])
	_check(combat_svc.has_status("warmed") and combat_svc.has_status("well_fed"),
		"Roundtrip preserved active consumption buffs (warmed + well_fed)")
	_check(int(world.get_combat_progression().get("hero_combat_xp", -1)) == expected_xp,
		"Roundtrip preserved combat & quest XP (%d == %d)" % [int(world.get_combat_progression().get("hero_combat_xp", -1)), expected_xp])
	_check(bool(_find_quest_entry(world, "quest_frontier_wilds_bounty").get("completed", false)),
		"Roundtrip preserved completed quest state in journal")
	var post_vessel_snap: Dictionary = inter_svc.get_vessel_fill_spine().get_vessel_snapshot("closure_persist_bowl")
	_check(absf(float(post_vessel_snap.get("fill_ratio", 0.0)) - 0.75) < 0.02,
		"Roundtrip preserved station vessel fill_ratio (%.3f ~= 0.75)" % float(post_vessel_snap.get("fill_ratio", 0.0)))
	var post_flags: Dictionary = (society_svc.capture_state().get("data", society_svc.capture_state()) as Dictionary).get("dialogue_flags", {}) as Dictionary
	_check(bool(post_flags.get("flag_quest_frontier_wilds_bounty_completed", false)),
		"Roundtrip preserved quest world consequence flag")

	# Zero rejected Rust runtime commands across entire end-to-end session
	_check(int(world._rejected_cmd_count) == 0,
		"Zero rejected authoritative Rust runtime commands across full playthrough (rejected=%d)" % int(world._rejected_cmd_count))

	# ==========================================================================
	# STEP 8: Clean Teardown & Zero Leak Assertions
	# ==========================================================================
	world.cleanup()
	var rd_counts: Dictionary = world.get_rd_lifetime_counts()
	_check(int(rd_counts.get("mpm_total", -1)) == 0 and int(rd_counts.get("compositor_total", -1)) == 0,
		"Zero RD lifetime leaks after teardown")
	root.remove_child(world)
	world.free()
	await process_frame
	await process_frame

	_finish(baseline_orphans, baseline_nodes, baseline_nav_maps, tmp_dir)


func _finish(baseline_orphans: int, baseline_nodes: int, baseline_nav_maps: int, tmp_dir: String) -> void:
	_cleanup_temp_dir(tmp_dir)
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var node_delta: int = get_node_count() - baseline_nodes
	var nav_delta: int = NavigationServer3D.get_maps().size() - baseline_nav_maps
	_check(orphan_delta == 0, "Zero orphan node leaks (delta=%d)" % orphan_delta)
	_check(node_delta == 0, "Zero leftover SceneTree nodes (delta=%d)" % node_delta)
	_check(nav_delta == 0, "Zero NavigationServer3D map leaks (delta=%d)" % nav_delta)

	if _failures.is_empty():
		print("PASS headless_spine_gameplay_closure | checks=%d | failures=0 | orphan_delta=%d | node_delta=%d | nav_delta=%d" % [
			_checks, orphan_delta, node_delta, nav_delta
		])
		quit(0)
	else:
		print("FAIL headless_spine_gameplay_closure | checks=%d | failures=%d" % [_checks, _failures.size()])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)

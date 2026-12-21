extends SceneTree

## Headless Verification Suite for WP-V02-G:
## - Rust SeedSubsystemHubNode activation (39 newly activated unwired Rust modules)
## - Deterministic tick stepping + F5/F9 snapshot round-trip zero divergence
## - Expanded Living Society v2: >= 24 living NPCs across all 6 districts, 24h
##   daily schedules, rain shelter seeking, traveling caravan motion between
##   Outer Wilds and Market Square, rumor gossip propagation, faction reputation
##   pricing impact, and context-aware dialogue
## - Deepened RPG Progression v2: Main Class + all 7 Log-Horizon Sub-Professions,
##   skill cooldowns + mana/stamina combos, elemental synergies (wet+lightning,
##   wet+frost, oil+fire, water quench steam), equipment stat/wardrobe hooks,
##   Rank x Role + Commander encounters, and Naming-Gated Evolution
## - Unified SeedSubsystemHub.attach_to_world(...) idempotency (zero duplicate
##   nodes), 30 previously unwired Godot scripts activated, and 0 orphan leaks!
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v02_noncore_libs.gd

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, label: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(label)
		printerr("[FAIL] %s" % label)
	else:
		print("[PASS] %s" % label)


func _process(_delta: float) -> bool:
	if _ran:
		return true
	_ran = true
	_run_all_checks()
	return true


func _run_all_checks() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var world_root: Node3D = Node3D.new()
	world_root.name = "TestWorldRoot"
	root.add_child(world_root)

	# 1. Attach unified SeedSubsystemHub & test idempotency (zero duplicates)
	var hub_script: Script = load("res://scripts/seed_subsystem_hub.gd") as Script
	_check(hub_script != null, "seed_subsystem_hub.gd loaded cleanly")
	var hub: Node = hub_script.call("attach_to_world", world_root, null, null) as Node
	_check(hub != null and is_instance_valid(hub), "SeedSubsystemHub.attach_to_world returned valid hub")

	var hub_second: Node = hub_script.call("attach_to_world", world_root, null, null) as Node
	_check(hub_second == hub, "Second attach_to_world call returns singleton without duplicate nodes")
	_check(world_root.get_child_count() == 1, "World root has exactly 1 SeedSubsystemHub child")

	var diag: Dictionary = hub.get_diagnostics()
	var activated_godot_count: int = int(diag.get("activated_godot_script_count", 0))
	var activated_rust_count: int = int(diag.get("activated_rust_module_count", 0))
	print("[INFO] Activated Rust unwired modules: %d | Activated Godot unwired scripts: %d" % [
		activated_rust_count, activated_godot_count
	])
	_check(activated_godot_count >= 28, "At least 28 previously unwired Godot scripts activated (%d)" % activated_godot_count)
	_check(bool(diag.get("rust_hub_loaded", false)), "Rust SeedSubsystemHubNode loaded via GDExtension")
	_check(activated_rust_count == 39, "All 39 unwired Rust modules activated in SeedSubsystemHubNode (%d)" % activated_rust_count)

	# 2. Verify SeedSubsystemHubNode deterministic tick + F5/F9 snapshot round-trip zero divergence
	var rust_hub: Node = hub.get_rust_hub_node()
	_check(rust_hub != null, "Rust hub node handle available")
	if rust_hub != null:
		_check(bool(rust_hub.call("open_hub", 20261221)), "Rust hub open_hub(20261221) succeeded")
		var step1: Dictionary = rust_hub.call("step_subsystems", 12000000 * 120)
		_check(bool(step1.get("ok", false)) and int(step1.get("tick", 0)) == 120, "Rust hub stepped deterministically to tick 120")
		_check(int(step1.get("active_resident_count", 0)) >= 24, "Rust hub tracks >= 24 living residents")

		# Exercise cross-domain Rust commands
		var voyage: Dictionary = rust_hub.call("dispatch_caravan_voyage", false)
		_check(bool(voyage.get("ok", false)) and bool(voyage.get("buoyant_stable", false)), "Rust trade_routes voyage dispatch buoyant & valid")
		var craft: Dictionary = rust_hub.call("execute_craft_job", "player_hero", "quenched_steel_edge")
		_check(bool(craft.get("ok", false)), "Rust production crafting job succeeded")
		var sale: Dictionary = rust_hub.call("settle_shop_purchase", "player_hero", "offer_flour", 2)
		_check(bool(sale.get("ok", false)), "Rust estate shop sale + atomic port transfer succeeded")
		var talk: Dictionary = rust_hub.call("interact_resident", "npc_blacksmith_bren", "talk")
		_check(bool(talk.get("ok", false)), "Rust resident_actions talk succeeded")
		var noise: Dictionary = rust_hub.call("emit_noise_and_check_stealth", 2, Vector3(58.0, 12.0, -430.0), 82.0)
		_check(bool(noise.get("ok", false)) and int(noise.get("alerts_triggered", 0)) >= 1, "Rust acoustics stealth noise triggered guard alert & witness memory")
		var xfer: Dictionary = rust_hub.call("transfer_caravan_across_regions")
		_check(bool(xfer.get("ok", false)), "Rust region_transfer two-phase caravan transfer succeeded")
		var vedit: Dictionary = rust_hub.call("apply_structural_voxel_edit", Vector3i(3, 1, 3))
		_check(bool(vedit.get("ok", false)), "Rust voxel_edits structural edit committed")
		var branch: Dictionary = rust_hub.call("fork_rehearsal_branch", "rehearsal_v02")
		_check(bool(branch.get("ok", false)), "Rust world_branch rehearsal fork succeeded")

		# F5/F9 snapshot zero-divergence proof
		var snap_json: String = str(rust_hub.call("save_state"))
		var digest_before: String = str(rust_hub.call("get_state_digest"))
		_check(not snap_json.is_empty() and not digest_before.is_empty(), "Rust save_state produced non-empty snapshot & digest")

		# Step forward 60 ticks on original
		var fwd_a: Dictionary = rust_hub.call("step_subsystems", 12000000 * 60)
		var digest_after_a: String = str(fwd_a.get("state_digest", ""))

		# Load F5 snapshot back (F9 restore) and step forward the exact same 60 ticks
		_check(bool(rust_hub.call("load_state", snap_json)), "Rust load_state restored F5 snapshot")
		_check(str(rust_hub.call("get_state_digest")) == digest_before, "F9 restored state digest matches F5 exactly (0 divergence)")
		var fwd_b: Dictionary = rust_hub.call("step_subsystems", 12000000 * 60)
		var digest_after_b: String = str(fwd_b.get("state_digest", ""))
		_check(digest_after_a == digest_after_b, "Post-F9 stepped state digest is 100% byte-identical to pre-save run")

	# 3. Verify SeedLivingSocietyV2 (>= 24 living NPCs across all 6 districts, schedules, rain shelter, caravan, rumors, prices, dialogue)
	var soc: Node = hub.call("get_living_society") as Node
	_check(soc != null, "SeedLivingSocietyV2 attached")
	if soc != null:
		var npc_count: int = int(soc.call("get_npc_count"))
		_check(npc_count >= 24, "Living society has >= 24 NPCs (%d)" % npc_count)
		var dist_counts: Dictionary = soc.call("get_district_population_counts")
		var all_districts: Array[String] = ["hydro_mill", "harbor_quay", "market_plaza", "guild_terrace", "citadel_crown", "wilds_camp"]
		for d in all_districts:
			_check(int(dist_counts.get(d, 0)) >= 3, "District '%s' populated with >= 3 NPCs (%d)" % [d, int(dist_counts.get(d, 0))])

		# Record caravan start pos & step through morning -> rain shelter -> evening tavern
		var caravan_start: Vector3 = soc.get_npc_snapshot("npc_caravan_master_orrin")["pos"]
		var s_morning: Dictionary = soc.step_society(2.5, 9.0, "clear")
		_check(str(s_morning.get("shift", "")) == "morning_work", "Morning shift 09:00 active")
		var caravan_mid: Vector3 = soc.get_npc_snapshot("npc_caravan_master_orrin")["pos"]
		_check(caravan_start.distance_to(caravan_mid) > 5.0, "Traveling caravan moved along Outer Wilds -> Market corridor (%.1fm)" % caravan_start.distance_to(caravan_mid))

		# Rain triggers shelter seeking for outdoor non-guard residents
		var s_rain: Dictionary = soc.step_society(1.0, 14.0, "rain")
		_check(int(s_rain.get("sheltered_count", 0)) >= 15, "Rain shelter override sheltered >= 15 outdoor residents (%d)" % int(s_rain.get("sheltered_count", 0)))
		var bren_rain: Dictionary = soc.get_npc_snapshot("npc_blacksmith_bren")
		_check(bool(bren_rain.get("sheltered", false)), "Blacksmith Bren sought shelter during rain")
		var guard_rain: Dictionary = soc.get_npc_snapshot("npc_guard_market_02")
		_check(not bool(guard_rain.get("sheltered", false)), "City guard stayed on duty during rain")

		# Evening tavern shift & rumor gossip propagation
		var s_eve: Dictionary = soc.step_society(1.0, 19.5, "clear")
		_check(str(s_eve.get("shift", "")) == "evening_tavern", "Evening tavern shift 19:30 active")
		var gossip_res: Dictionary = soc.propagate_rumor(
			"npc_caravan_master_orrin",
			"npc_market_broker_mira",
			"npc_caravan_master_orrin",
			"wilds_wolf_pack_sighting"
		)
		_check(bool(gossip_res.get("ok", false)) and float(gossip_res.get("confidence", 0.0)) < 0.95, "Rumor gossip propagated with hop attenuation")

		# Faction reputation & dynamic supply/demand trade impact
		var price_before: int = int(soc.get_market_quotes()["flour_sacks"]["current_price"])
		var trade_res: Dictionary = soc.execute_market_trade("flour_sacks", 15, true, "harbor_merchants")
		_check(bool(trade_res.get("ok", false)), "Market purchase executed")
		var price_after_buy: int = int(trade_res.get("new_market_price", 0))
		_check(price_after_buy > price_before, "Buying 15 flour_sacks increased dynamic demand price (%d -> %d)" % [price_before, price_after_buy])
		soc.adjust_faction_reputation("harbor_merchants", 40)
		var price_after_rep: int = int(soc.get_market_quotes()["flour_sacks"]["current_price"])
		_check(price_after_rep < price_after_buy, "Higher Harbor Merchants reputation reduced price (%d -> %d)" % [price_after_buy, price_after_rep])

		# Context-aware dialogue
		var dlg: Dictionary = soc.get_context_dialogue("npc_market_broker_mira", {"sub_profession": "Alchemist"})
		_check(bool(dlg.get("ok", false)) and (dlg.get("choices", []) as Array).size() == 4, "Context dialogue returns 4 quick-reply choices")
		_check(not str(dlg.get("rumor_zh", "")).is_empty(), "Context dialogue surfaces propagated rumor")

	# 4. Verify SeedRpgProgressionV2 (7 Sub-Professions, Skills/Synergies, Equipment, RankxRole, Naming-Gated Evolution)
	var rpg: Node = hub.call("get_rpg_progression") as Node
	_check(rpg != null, "SeedRpgProgressionV2 attached")
	if rpg != null:
		for sp in ["Blacksmith", "Alchemist", "Chef", "Scribe", "Navigator", "BeastTamer", "Merchant"]:
			var sel: Dictionary = rpg.select_sub_profession(sp)
			_check(bool(sel.get("ok", false)) and str(sel.get("sub_profession", "")) == sp, "Log-Horizon sub-profession '%s' selectable" % sp)
		var xp_res: Dictionary = rpg.award_sub_profession_xp(240)
		_check(int(xp_res.get("rank", 1)) == 3, "Awarding 240 XP advances sub-profession to rank 3")

		# Equipment stat & wardrobe hook
		var stats_sword: Dictionary = rpg.compute_hero_stats()
		var eq_res: Dictionary = rpg.equip_item("c2_wep_copperanvil_runic_warhammer")
		_check(bool(eq_res.get("ok", false)), "Equipped Copperanvil Runic Warhammer")
		var stats_hammer: Dictionary = rpg.compute_hero_stats()
		_check(int(stats_hammer["atk"]) > int(stats_sword["atk"]), "Equipment swap dynamically updated hero ATK (%d -> %d)" % [int(stats_sword["atk"]), int(stats_hammer["atk"])])

		# Elemental synergies: wet + lightning, wet + frost, oil + fire, water quench steam
		var w1: Dictionary = rpg.cast_skill("water_jet", "goblin_chief_01")
		_check(bool(w1.get("ok", false)), "Cast water_jet applied wet state")
		var cd_block: Dictionary = rpg.cast_skill("water_jet", "goblin_chief_01")
		_check(not bool(cd_block.get("ok", true)) and str(cd_block.get("reason", "")) == "on_cooldown", "Active skill cooldown blocks immediate recast")
		var l1: Dictionary = rpg.cast_skill("storm_arc", "goblin_chief_01")
		_check((l1.get("synergies", []) as Array).has("wet_lightning_electro_chain"), "Wet + Lightning triggered electro_chain synergy")
		_check(int(l1.get("combo_count", 0)) >= 2, "Chained skill combo counter incremented")

		rpg.step_rpg(3.0) # clear cooldowns & regen mana
		rpg.cast_skill("water_jet", "frontier_golem_01")
		var f1: Dictionary = rpg.cast_skill("frost_lance", "frontier_golem_01")
		_check((f1.get("synergies", []) as Array).has("wet_frost_shatter_freeze"), "Wet + Frost triggered shatter_freeze synergy")

		rpg.step_rpg(3.0)
		rpg.cast_skill("oil_flask_toss", "redsand_frilldrake_boss")
		var fire1: Dictionary = rpg.cast_skill("ember_flare", "redsand_frilldrake_boss")
		_check((fire1.get("synergies", []) as Array).has("oil_fire_ignition_blaze"), "Oil + Fire triggered ignition_blaze synergy")

		rpg.step_rpg(3.0)
		var q1: Dictionary = rpg.cast_skill("water_jet", "redsand_frilldrake_boss")
		_check((q1.get("synergies", []) as Array).has("water_quench_steam"), "Burning + Water triggered water_quench_steam synergy")

		# Rank x Role + Commander overlay summary
		var sq: Dictionary = rpg.get_commander_squad_summary()
		_check((sq.get("commanders", []) as Array).size() >= 2, "Commander overlay active on Elite/Boss encounter leaders")
		var ranks: Dictionary = sq.get("by_rank", {}) as Dictionary
		_check(ranks.has("Fodder") and ranks.has("Normal") and ranks.has("Elite") and ranks.has("Boss"), "All 4 Ranks (Fodder/Normal/Elite/Boss) live in encounter roster")

		# Naming-Gated Evolution: unauthorized namer rejected, authorized namer succeeds
		var evo_denied: Dictionary = rpg.attempt_named_evolution("companion_wolf_01", "ashmane_direwolf", "rogue_stranger", "Shadow")
		_check(not bool(evo_denied.get("ok", true)) and str(evo_denied.get("reason", "")) == "unauthorized_namer", "Naming-gated evolution rejects unauthorized namer")
		var evo_ok: Dictionary = rpg.attempt_named_evolution("companion_wolf_01", "ashmane_direwolf", "player_hero", "Cinderfang")
		_check(bool(evo_ok.get("ok", false)) and str(evo_ok["unit"]["species_id"]) == "ashmane_direwolf", "Naming-gated evolution succeeded for authorized namer -> ashmane_direwolf")
		_check(str(evo_ok["unit"]["given_name"]) == "Cinderfang" and str(evo_ok["unit"]["rank"]) == "Elite", "Evolved companion received given_name & Elite rank promotion")

	# 5. Full unified F5/F9 Hub Save/Restore round-trip
	var full_snap: Dictionary = hub.save_full_hub_state()
	hub.step_all(0.5, 11.0, "clear")
	_check(hub.load_full_hub_state(full_snap), "Unified SeedSubsystemHub F5/F9 save/restore round-trip succeeded")

	# 6. Teardown & strict 0 orphan node leak check
	hub.cleanup()
	world_root.remove_child(hub)
	hub.free()
	root.remove_child(world_root)
	world_root.free()

	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked_orphans: int = after_orphans - baseline_orphans
	_check(leaked_orphans == 0, "Zero orphan node leaks after full teardown (delta=%d)" % leaked_orphans)

	print("=== WP-V02-G HEADLESS SUMMARY: %d/%d checks passed, %d failures ===" % [
		_checks - _failures.size(), _checks, _failures.size()
	])
	if _failures.is_empty():
		quit(0)
	else:
		for f in _failures:
			printerr("  FAILURE: %s" % f)
		quit(1)

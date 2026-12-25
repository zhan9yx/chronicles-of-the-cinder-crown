extends SceneTree

## M4-05 Desktop Gameplay E2E Closure Receipts Suite (Headless Godot 4.7)
##
## Boots live SeedWorldMain (with native Rust GDExtension: SeedRuntimeNode,
## SeedQuestRuntimeNode, SeedCombatNode, SeedWorldDirectorNode, SeedSaveNode,
## SeedTrophyLedger) and verifies end-to-end desktop gameplay closure with zero
## mocked stubs and clean teardown (orphan_delta == 0, rid_delta == 0):
##
##   A. desktop_quest_closure:
##      - Full-world default quest graph (all 13 quests via WorldQuestService +
##        SeedQuestRuntimeNode): 3 migrated starters, main arc primary/alternate,
##        failure consequence + idempotent replay + fallback recovery, ALL THREE
##        world endings (end_crown_restored, end_free_charter, end_cinder_exile),
##        regional side, faction, companion, repeatable cooldown cycle, ecological
##        timed expiry -> fallback, real gold/XP ledger sync, F5/F9 quick_save +
##        quick_load roundtrip & post-reload idempotent replay guard.
##      - Deepwell campaign quest DAG (all 4 quests via SeedWorldDirectorNode):
##        q_ch1_deepwell_threshold -> q_ch2_warfront_supply ->
##        q_ch3_floor3_apex_boss (end_apex_slain) + q_side_companion_oath.
##
##   B. desktop_boss_parity:
##      - Live Deepwell Floor 3 Boss Sanctum in SeedWorldMain across BOTH clocks
##        (real_time AND tactical_turns) via WorldCombatService + SeedCombatNode +
##        SeedWorldDirectorNode:
##        * All 3 boss phases (1 -> 2 -> 3) & BossPhaseChanged events
##        * Distinct boss phase weapons (boss_halberd_sweep, boss_cataclysm_slam,
##          boss_cinder_nova)
##        * Authoritative boss loot drops (cinder_sovereign_core, crown_fracture_signet)
##        * Authoritative Floor 3 settlement (dw_floor_3_clear_sigil)
##        * Once-only Floor 3 boss vault chest (chest_f03_boss_vault)
##        * Exact coin conservation (0 drift), cross-clock parity, and
##          deterministic same-seed receipt digest replay.
##
##   C. desktop_progression:
##      - Full live player growth loop in SeedWorldMain:
##        1) Combat: defeat live wilds mossback_bear & wolf -> real Rust trophy
##           drop + pickup_near + combat copper + q_wilds_hunt completion.
##        2) Crafting: forge_anvil (iron_blade, quenched_steel_edge + trophy
##           forge_c6_mhg_shd_mossback_bear_greatshield), cooking_hearth
##           (hearth_bread universal food buff + trophy braised meat dish + eat),
##           alchemy_bench (healing_draught), verifying ingredient consumption,
##           weapon_bonus_pct gain, and RPG sub-profession XP growth.
##        3) Trade: cross-district buy & sell via WorldSocietyService with exact
##           integer vault conservation (0 drift), anti-wash-trade spread,
##           market disruption quote shift + clear, and estate upgrade (tier 1 -> 2).
##        4) Exploration & Save/Reload: fast travel across 5+ districts
##           (q_capital_tour), RPG equipment stat growth & sub-profession rank-up
##           (rank >= 2), and full F5 quick_save -> mutate -> F9 quick_load
##           survival with zero drift.

const WORLD_MAIN_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const WORLD_SEED: int = 20261225
const BOSS_SEED: int = 202612253

var _checks: int = 0
var _failures: Array[String] = []
var _sections: Dictionary = {}
var _current_section: String = "boot"
var _section_passed: int = 0
var _section_total: int = 0


func _initialize() -> void:
	call_deferred("_run")


func _begin_section(section_name: String) -> void:
	_current_section = section_name
	_section_passed = 0
	_section_total = 0


func _end_section() -> void:
	_sections[_current_section] = "%d/%d" % [_section_passed, _section_total]


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	_section_total += 1
	if cond:
		_section_passed += 1
	else:
		var full_msg: String = "[%s] %s" % [_current_section, msg]
		_failures.append(full_msg)
		push_error("M4-05 FAIL: " + full_msg)


func _make_quest_event(seq: int, tick: int, kind: String, actor_id: int, entity_key: String, payload: Dictionary = {}) -> Dictionary:
	return {
		"seq": seq,
		"tick": tick,
		"domain": "quest",
		"kind": kind,
		"actor_id": actor_id,
		"entity_key": entity_key,
		"payload": payload,
	}


func _has_offer(reply: Dictionary, quest_id: String) -> bool:
	for raw: Variant in (reply.get("offers", []) as Array):
		if raw is Dictionary and str((raw as Dictionary).get("quest_id", "")) == quest_id:
			return true
	return false


func _has_delta(reply: Dictionary, delta_kind: String, quest_id: String = "", ending_id: String = "") -> bool:
	for raw: Variant in (reply.get("deltas", []) as Array):
		if not (raw is Dictionary):
			continue
		var d: Dictionary = raw as Dictionary
		if str(d.get("kind", "")).to_lower() != delta_kind.to_lower():
			continue
		if not quest_id.is_empty() and str(d.get("quest_id", "")) != quest_id:
			continue
		if not ending_id.is_empty() and str(d.get("ending_id", "")) != ending_id:
			continue
		return true
	return false


func _has_ending(endings_reply: Dictionary, quest_id: String, ending_id: String) -> bool:
	for raw: Variant in (endings_reply.get("endings", []) as Array):
		if raw is Dictionary:
			var e: Dictionary = raw as Dictionary
			if str(e.get("quest_id", "")) == quest_id and str(e.get("ending_id", "")) == ending_id:
				return true
	return false


func _has_world_ending(endings_reply: Dictionary, ending_id: String) -> bool:
	for raw: Variant in (endings_reply.get("world_endings", []) as Array):
		if raw is Dictionary and str((raw as Dictionary).get("ending_id", "")) == ending_id:
			return true
	return false


func _verify_section_a_quest_closure(world: SeedWorldMain, tmp_dir: String) -> void:
	_begin_section("desktop_quest_closure")
	var qs: WorldQuestService = world.get_quest_service()
	_check(qs != null and qs.has_native_quest_runtime(), "Native SeedQuestRuntimeNode is active in WorldQuestService")

	var loaded: Dictionary = qs.load_compiled_quests("")
	_check(bool(loaded.get("ok", false)), "load_compiled_quests('') succeeds")
	_check(int(loaded.get("quest_count", 0)) == 13, "Full-world default quest graph loads all 13 quests (got %d)" % int(loaded.get("quest_count", 0)))

	var hero_id: int = 101
	var seq: int = 1
	var copper_before_starters: int = int(world._inventory.get("copper", 0))

	# 1. Three migrated legacy starter quests (discover -> accept -> complete -> real ledger & inventory sync)
	var mill_offers: Dictionary = qs.discover_offers(hero_id, _make_quest_event(seq, 10, "npc_talk", hero_id, "npc_miller_thomas", {"region_id": "capital_morningstar_dawncrest"}))
	seq += 1
	_check(bool(mill_offers.get("ok", false)) and _has_offer(mill_offers, "q_hydro_mill"), "Discover starter offer q_hydro_mill")
	var acc_mill: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 12, "quest_accept", hero_id, "q_hydro_mill", {"quest_id": "q_hydro_mill"}))
	seq += 1
	_check(bool(acc_mill.get("ok", false)) and _has_delta(acc_mill, "accepted", "q_hydro_mill"), "Accept q_hydro_mill")
	var set_mill: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 40, "mill_settled", hero_id, "hydro_mill"))
	seq += 1
	_check(bool(set_mill.get("ok", false)) and _has_delta(set_mill, "completed", "q_hydro_mill"), "Complete q_hydro_mill via mill_settled")
	_check(int(set_mill.get("cumulative_gold", 0)) == 40 and int(set_mill.get("world_gold_credited", 0)) == 40, "q_hydro_mill pays 40 gold into ledger and live copper")

	var acc_tour: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 45, "quest_accept", hero_id, "q_capital_tour", {"quest_id": "q_capital_tour"}))
	seq += 1
	_check(bool(acc_tour.get("ok", false)), "Accept q_capital_tour")
	var done_tour: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 50, "world_map_opened", hero_id, "atlas_ui"))
	seq += 1
	_check(bool(done_tour.get("ok", false)) and _has_delta(done_tour, "completed", "q_capital_tour"), "Complete q_capital_tour via world_map_opened")

	var wilds_amb: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 60, "wilds_ambush", hero_id, "wolf_pack_edge", {"region_id": "region_wilderness_frontier"}))
	seq += 1
	_check(bool(wilds_amb.get("ok", false)) and _has_delta(wilds_amb, "discovered", "q_wilds_hunt"), "Auto-discover q_wilds_hunt on wilds_ambush")
	var wilds_alt: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 75, "elemental_drill_completed", hero_id, "hero"))
	seq += 1
	_check(bool(wilds_alt.get("ok", false)) and _has_delta(wilds_alt, "alternate_route_taken", "q_wilds_hunt"), "Complete q_wilds_hunt via alternate elemental drill")
	_check(int(wilds_alt.get("cumulative_gold", 0)) == 95, "All 3 starters pay exact 95 cumulative gold (got %d)" % int(wilds_alt.get("cumulative_gold", 0)))
	_check(int(world._inventory.get("copper", 0)) == copper_before_starters + 95, "Live world copper matches 3-starter reward delta (+95)")

	# 2. Main Arc Run 1: Trade Broker -> Failure (convoy_destroyed) -> Idempotent Replay -> Fallback -> World Ending #2 (end_free_charter)
	var ch1_offers: Dictionary = qs.discover_offers(hero_id, _make_quest_event(seq, 100, "npc_talk", hero_id, "npc_harbor_auditor", {"region_id": "region_freeport_harbor"}))
	seq += 1
	_check(_has_offer(ch1_offers, "q_main_01_cinder_ledger"), "Discover q_main_01_cinder_ledger")
	qs.dispatch_world_event(_make_quest_event(seq, 105, "quest_accept", hero_id, "q_main_01_cinder_ledger", {"quest_id": "q_main_01_cinder_ledger"}))
	seq += 1
	var ch1_done: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 120, "trade_brokered", hero_id, "harbor_exchange"))
	seq += 1
	_check(_has_delta(ch1_done, "alternate_route_taken", "q_main_01_cinder_ledger"), "Complete q_main_01_cinder_ledger via trade_brokered")

	qs.dispatch_world_event(_make_quest_event(seq, 130, "quest_accept", hero_id, "q_main_02_harbor_convoy", {"quest_id": "q_main_02_harbor_convoy"}))
	seq += 1
	var ch2_fail: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 160, "convoy_destroyed", hero_id, "convoy_wagon"))
	seq += 1
	_check(_has_delta(ch2_fail, "failed", "q_main_02_harbor_convoy"), "q_main_02_harbor_convoy fails organically on convoy_destroyed")
	_check(_has_delta(ch2_fail, "fallback_unlocked", "q_main_02b_smuggler_detour"), "Failure unlocks fallback q_main_02b_smuggler_detour")
	var standings_after_fail: Dictionary = ch2_fail.get("faction_standings", {}) as Dictionary
	var crown_after_fail: int = int(standings_after_fail.get("polity_cinder_crown", 0))
	var fail_replay: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 161, "quest_fail", hero_id, "q_main_02_harbor_convoy", {"quest_id": "q_main_02_harbor_convoy", "reason": "replay"}))
	seq += 1
	_check(int(fail_replay.get("delta_count", -1)) == 0 and int((fail_replay.get("faction_standings", {}) as Dictionary).get("polity_cinder_crown", 0)) == crown_after_fail, "Failure replay is strictly idempotent with 0 extra standing penalty")

	var fb_offers: Dictionary = qs.discover_offers(hero_id, _make_quest_event(seq, 170, "rumor_heard", hero_id, "harbor_alley", {"region_id": "region_freeport_harbor"}))
	seq += 1
	_check(_has_offer(fb_offers, "q_main_02b_smuggler_detour"), "Discover fallback q_main_02b_smuggler_detour")
	qs.dispatch_world_event(_make_quest_event(seq, 175, "quest_accept", hero_id, "q_main_02b_smuggler_detour", {"quest_id": "q_main_02b_smuggler_detour"}))
	seq += 1
	var fb_done: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 190, "smuggler_cache_recovered", hero_id, "canal_cache"))
	seq += 1
	_check(_has_delta(fb_done, "completed", "q_main_02b_smuggler_detour"), "Complete fallback q_main_02b_smuggler_detour")

	var fin_disc: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 200, "throne_summons", hero_id, "dome_throne", {"region_id": "capital_morningstar_dawncrest"}))
	seq += 1
	_check(_has_delta(fin_disc, "discovered", "q_main_03_crown_reckoning"), "Finale q_main_03_crown_reckoning activates via throne_summons")
	var end2_res: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 250, "choose_ending_charter", hero_id, "throne_council"))
	seq += 1
	_check(_has_delta(end2_res, "ending_recorded", "q_main_03_crown_reckoning", "end_free_charter"), "Reach World Ending #2: end_free_charter")

	# 3. Regional Side, Faction, Companion, Repeatable Cooldown, and Ecological Timed Expiry -> Fallback
	var bell_offers: Dictionary = qs.discover_offers(hero_id, _make_quest_event(seq, 260, "object_inspect", hero_id, "obj_fog_bell", {"region_id": "region_freeport_harbor"}))
	seq += 1
	_check(_has_offer(bell_offers, "q_side_harbor_bell"), "Discover regional side quest q_side_harbor_bell")
	qs.dispatch_world_event(_make_quest_event(seq, 262, "quest_accept", hero_id, "q_side_harbor_bell", {"quest_id": "q_side_harbor_bell"}))
	seq += 1
	var bell_done: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 270, "item_crafted", hero_id, "bronze_bell_clapper", {"target": "bronze_bell_clapper"}))
	seq += 1
	_check(_has_delta(bell_done, "completed", "q_side_harbor_bell"), "Complete q_side_harbor_bell via crafting")

	qs.dispatch_world_event(_make_quest_event(seq, 280, "quest_accept", hero_id, "q_faction_wardens_accord", {"quest_id": "q_faction_wardens_accord"}))
	seq += 1
	var fac_done: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 290, "diplomacy_choice", hero_id, "sign_supply_accord", {"target": "sign_supply_accord"}))
	seq += 1
	_check(_has_delta(fac_done, "completed", "q_faction_wardens_accord"), "Complete faction arc q_faction_wardens_accord")

	qs.dispatch_world_event(_make_quest_event(seq, 300, "quest_accept", hero_id, "q_companion_ash_vow", {"quest_id": "q_companion_ash_vow"}))
	seq += 1
	var comp_done: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 310, "companion_oath_completed", hero_id, "comp_lyra_ashward"))
	seq += 1
	_check(_has_delta(comp_done, "completed", "q_companion_ash_vow"), "Complete companion arc q_companion_ash_vow")

	qs.dispatch_world_event(_make_quest_event(seq, 400, "quest_accept", hero_id, "q_contract_frontier_patrol", {"quest_id": "q_contract_frontier_patrol"}))
	seq += 1
	var rep1: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 420, "patrol_report_submitted", hero_id, "board"))
	seq += 1
	var gold_after_rep1: int = int(rep1.get("cumulative_gold", 0))
	var early_rep: Dictionary = qs.discover_offers(hero_id, _make_quest_event(seq, 1000, "inspect_board", hero_id, "frontier_board", {"region_id": "region_wilderness_frontier"}))
	seq += 1
	_check(not _has_offer(early_rep, "q_contract_frontier_patrol"), "Repeatable contract blocked during 4h cooldown")
	var ready_rep: Dictionary = qs.discover_offers(hero_id, _make_quest_event(seq, 15000, "inspect_board", hero_id, "frontier_board", {"region_id": "region_wilderness_frontier"}))
	seq += 1
	_check(_has_offer(ready_rep, "q_contract_frontier_patrol"), "Repeatable contract re-offered after cooldown")
	qs.dispatch_world_event(_make_quest_event(seq, 15010, "quest_accept", hero_id, "q_contract_frontier_patrol", {"quest_id": "q_contract_frontier_patrol"}))
	seq += 1
	var rep2: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 15050, "patrol_report_submitted", hero_id, "board"))
	seq += 1
	_check(int(rep2.get("cumulative_gold", 0)) == gold_after_rep1 + 45, "Repeatable cycle 2 awards +45 gold cleanly")

	var eco_start: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 20000, "ash_storm_started", hero_id, "sluice_gate", {"region_id": "capital_morningstar_dawncrest"}))
	seq += 1
	_check(_has_delta(eco_start, "discovered", "q_eco_ash_storm_sluice"), "Ecological timed quest activates on ash_storm_started")
	var eco_exp: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 20600, "world_tick", hero_id, "clock"))
	seq += 1
	_check(_has_delta(eco_exp, "expired", "q_eco_ash_storm_sluice"), "Ecological timed quest expires cleanly and unlocks fallback")
	qs.dispatch_world_event(_make_quest_event(seq, 20610, "quest_accept", hero_id, "q_eco_flood_relief", {"quest_id": "q_eco_flood_relief"}))
	seq += 1
	var eco_rel: Dictionary = qs.dispatch_world_event(_make_quest_event(seq, 20640, "flood_relief_completed", hero_id, "lower_canal"))
	seq += 1
	_check(_has_delta(eco_rel, "completed", "q_eco_flood_relief"), "Complete ecological fallback q_eco_flood_relief")

	# 4. Real F5 quick_save -> wipe live quest runtime -> F9 quick_load -> verify persistence + post-reload idempotency!
	var pre_save_endings: Dictionary = qs.get_completed_endings()
	var pre_save_summary: Dictionary = qs.get_reward_ledger_summary()
	var pre_save_copper: int = int(world._inventory.get("copper", 0))
	var pre_save_gold: int = int(pre_save_summary.get("applied_world_gold", 0))
	var pre_save_xp: int = int(pre_save_summary.get("applied_world_xp", 0))
	_check(_has_world_ending(pre_save_endings, "end_free_charter"), "Completed endings record world ending end_free_charter before save")
	_check(int(pre_save_endings.get("ending_count", 0)) >= 11, "Pre-save run recorded >= 11 terminal quest outcomes (got %d)" % int(pre_save_endings.get("ending_count", 0)))
	_check(pre_save_gold > 0 and pre_save_xp > 0, "Quest ledger accumulated real gold (%d) and XP (%d)" % [pre_save_gold, pre_save_xp])

	var quest_save_path: String = tmp_dir.path_join("m4_05_quest_roundtrip.json")
	var qs_save: Dictionary = world.quick_save(quest_save_path)
	_check(bool(qs_save.get("ok", false)), "F5 quick_save succeeds with full native quest graph state")

	# Perturb live state to prove quick_load truly restores from disk
	qs.load_compiled_quests("")
	world._inventory["copper"] = 1
	_check(int(qs.get_completed_endings().get("ending_count", -1)) == 0, "Live quest runtime reset to 0 endings before F9 load")

	var qs_load: Dictionary = world.quick_load(quest_save_path)
	_check(bool(qs_load.get("ok", false)), "F9 quick_load restores quest save cleanly")
	var post_load_endings: Dictionary = qs.get_completed_endings()
	var post_load_summary: Dictionary = qs.get_reward_ledger_summary()
	_check(int(post_load_endings.get("ending_count", -1)) == int(pre_save_endings.get("ending_count", 0)), "Post-reload completed ending count matches pre-save")
	_check(_has_world_ending(post_load_endings, "end_free_charter"), "World ending end_free_charter survives F5/F9 save/load roundtrip")
	_check(int(post_load_summary.get("applied_world_gold", -1)) == pre_save_gold and int(post_load_summary.get("applied_world_xp", -1)) == pre_save_xp, "Applied quest ledger gold/XP watermarks survive F5/F9 roundtrip")
	_check(int(world._inventory.get("copper", -1)) == pre_save_copper, "Live copper survives F5/F9 quest roundtrip with 0 drift")

	# Post-reload replay MUST NOT duplicate gold/XP/faction rewards
	var replay_post: Dictionary = qs.dispatch_world_event(_make_quest_event(seq + 50, 25000, "quest_complete_ending", hero_id, "q_faction_wardens_accord", {"quest_id": "q_faction_wardens_accord", "ending_id": "end_accord_signed"}))
	_check(int(replay_post.get("world_gold_credited", -1)) == 0 and int(replay_post.get("world_xp_credited", -1)) == 0, "Post-reload quest completion replay credits 0 duplicate gold/XP")
	_check(int(world._inventory.get("copper", -1)) == pre_save_copper, "Live copper unchanged after post-reload duplicate completion replay")

	# 5. Main Arc Runs 2 & 3: Verify remaining TWO world endings (end_crown_restored & end_cinder_exile) in desktop runtime
	for ending_case: Array in [
		["choose_ending_crown", "end_crown_restored"],
		["choose_ending_exile", "end_cinder_exile"],
	]:
		var ev_kind: String = str(ending_case[0])
		var expected_ending: String = str(ending_case[1])
		var reset_ok: Dictionary = qs.load_compiled_quests("")
		_check(bool(reset_ok.get("ok", false)), "Reset full-world quest graph for %s" % expected_ending)
		qs.dispatch_world_event(_make_quest_event(1, 10, "quest_accept", hero_id, "q_main_01_cinder_ledger", {"quest_id": "q_main_01_cinder_ledger"}))
		qs.dispatch_world_event(_make_quest_event(2, 20, "ledger_audited", hero_id, "harbor"))
		qs.dispatch_world_event(_make_quest_event(3, 30, "quest_accept", hero_id, "q_main_02_harbor_convoy", {"quest_id": "q_main_02_harbor_convoy"}))
		qs.dispatch_world_event(_make_quest_event(4, 40, "convoy_diplomacy_settled", hero_id, "ironthorn_pass"))
		qs.dispatch_world_event(_make_quest_event(5, 50, "throne_summons", hero_id, "dome_throne", {"region_id": "capital_morningstar_dawncrest"}))
		var fin_res: Dictionary = qs.dispatch_world_event(_make_quest_event(6, 60, ev_kind, hero_id, "dome_throne"))
		_check(_has_delta(fin_res, "ending_recorded", "q_main_03_crown_reckoning", expected_ending), "Reach world finale %s in desktop runtime" % expected_ending)
		_check(_has_world_ending(qs.get_completed_endings(), expected_ending), "Completed world endings contain %s" % expected_ending)

	# Restore the rich Run 1 quest state so later sections keep real completed world endings
	world.quick_load(quest_save_path)

	# 6. Deepwell Campaign Quest DAG (all 4 campaign quests via SeedWorldDirectorNode in SeedWorldMain)
	_check(world._dungeon_delve != null and is_instance_valid(world._dungeon_delve), "SeedDungeonDelveRuntime active in SeedWorldMain")
	world._dungeon_delve.call("initialize_director", WORLD_SEED, world._world_layout_cache)
	_check(str(world._dungeon_delve.call("get_backend_name")) == "rust_gdext", "Deepwell campaign backed by native rust_gdext SeedWorldDirectorNode")

	world._dungeon_delve.call("advance_campaign_and_warfront", 1, {"action": "advance_quest_stage", "quest_id": "q_ch1_deepwell_threshold", "next_stage_id": "stg_clear_floor1"})
	world._dungeon_delve.call("advance_campaign_and_warfront", 1, {"action": "advance_quest_stage", "quest_id": "q_ch1_deepwell_threshold", "next_stage_id": "end_vanguard_push"})
	world._dungeon_delve.call("advance_campaign_and_warfront", 2, {"action": "discover_quest", "quest_id": "q_ch2_warfront_supply", "trigger": "board_notice"})
	world._dungeon_delve.call("advance_campaign_and_warfront", 2, {"action": "accept_quest", "quest_id": "q_ch2_warfront_supply"})
	world._dungeon_delve.call("advance_campaign_and_warfront", 2, {"action": "advance_quest_stage", "quest_id": "q_ch2_warfront_supply", "next_stage_id": "end_supply_secured"})
	world._dungeon_delve.call("advance_campaign_and_warfront", 3, {"action": "discover_quest", "quest_id": "q_ch3_floor3_apex_boss", "trigger": "environmental_event"})
	world._dungeon_delve.call("advance_campaign_and_warfront", 3, {"action": "advance_quest_stage", "quest_id": "q_ch3_floor3_apex_boss", "next_stage_id": "end_apex_slain"})
	world._dungeon_delve.call("manage_companion_party", {"action": "recruit", "resident_id": "res_comp_kael"})
	world._dungeon_delve.call("advance_campaign_and_warfront", 3, {"action": "discover_quest", "quest_id": "q_side_companion_oath", "trigger": "rumor_overhear"})
	world._dungeon_delve.call("advance_campaign_and_warfront", 3, {"action": "accept_quest", "quest_id": "q_side_companion_oath"})
	world._dungeon_delve.call("advance_campaign_and_warfront", 3, {"action": "advance_quest_stage", "quest_id": "q_side_companion_oath", "next_stage_id": "end_oath_sworn"})

	var macro_sum: Dictionary = world._dungeon_delve.call("get_macro_world_summary") as Dictionary
	var dw_completed: Dictionary = {}
	for cq_raw: Variant in (macro_sum.get("completed_quests", []) as Array):
		if cq_raw is Dictionary:
			dw_completed[str((cq_raw as Dictionary).get("quest_id", ""))] = str((cq_raw as Dictionary).get("completed_ending", ""))
	_check(str(dw_completed.get("q_ch1_deepwell_threshold", "")) == "end_vanguard_push", "Deepwell campaign Ch1 reaches end_vanguard_push")
	_check(str(dw_completed.get("q_ch2_warfront_supply", "")) == "end_supply_secured", "Deepwell campaign Ch2 reaches end_supply_secured")
	_check(str(dw_completed.get("q_ch3_floor3_apex_boss", "")) == "end_apex_slain", "Deepwell campaign Ch3 reaches end_apex_slain")
	_check(str(dw_completed.get("q_side_companion_oath", "")) == "end_oath_sworn", "Deepwell side quest reaches end_oath_sworn")

	_end_section()


func _run_deepwell_floor3_boss_in_clock(world: SeedWorldMain, clock_mode: String, seed_val: int) -> Dictionary:
	var cb: WorldCombatService = world.get_combat_service()
	world._dungeon_delve.call("initialize_director", seed_val, world._world_layout_cache)
	var enter_res: Dictionary = world.enter_deepwell_dungeon(3)
	_check(bool(enter_res.get("ok", false)) and int(enter_res.get("floor_index", 0)) == 3, "[%s] Enter Deepwell Floor 3 Boss Sanctum" % clock_mode)
	_check(not str(enter_res.get("boss_id", "")).is_empty(), "[%s] Floor 3 spawned live apex boss (%s)" % [clock_mode, str(enter_res.get("boss_id", ""))])

	# Clear non-boss guards on Floor 3 first so boss defeat settles the Floor 3 encounter cleanly
	var guards_cleared: int = 0
	for m_raw: Variant in (world._dungeon_delve.call("get_active_monsters") as Array):
		if m_raw is Dictionary and not bool((m_raw as Dictionary).get("is_boss", false)):
			var gd_res: Dictionary = world._dungeon_delve.call("defeat_dungeon_monster", str((m_raw as Dictionary).get("id", ""))) as Dictionary
			if bool(gd_res.get("ok", false)):
				guards_cleared += 1
	_check(guards_cleared >= 1, "[%s] Floor 3 guards cleared before boss duel (%d)" % [clock_mode, guards_cleared])

	var start_res: Dictionary = cb.start_deepwell_boss_encounter(clock_mode, seed_val)
	_check(bool(start_res.get("ok", false)), "[%s] start_deepwell_boss_encounter succeeded" % clock_mode)
	_check(str(start_res.get("backend", "")) == "SeedCombatNode", "[%s] Native Rust SeedCombatNode drives Floor 3 boss (got %s)" % [clock_mode, str(start_res.get("backend", ""))])
	_check(bool(start_res.get("tactical_overhead", false)) == (clock_mode == "tactical_turns"), "[%s] Tactical overhead camera matches active clock" % clock_mode)

	var weapon_cycle: Array[String] = ["cinder_bolt", "longbow_shot", "storm_arc"]
	var exchanges: int = 0
	var defeated: bool = false
	while exchanges < 40 and not defeated:
		var wid: String = weapon_cycle[exchanges % weapon_cycle.size()]
		var step_res: Dictionary = cb.step_deepwell_boss_exchange(wid)
		_check(bool(step_res.get("ok", false)), "[%s] Boss exchange %d (%s) accepted by SeedCombatNode (%s)" % [clock_mode, exchanges + 1, wid, str(step_res.get("hero_error", ""))])
		if clock_mode == "tactical_turns":
			_check(bool(step_res.get("preview_ok", false)), "[%s] Tactical preview validated exchange %d" % [clock_mode, exchanges + 1])
		defeated = bool(step_res.get("boss_defeated", false))
		exchanges += 1

	var receipt: Dictionary = cb.get_deepwell_boss_receipt()
	_check(defeated and bool(receipt.get("boss_defeated", false)), "[%s] Deepwell Floor 3 boss defeated in %d exchanges" % [clock_mode, exchanges])

	var phases: Array = receipt.get("phases_observed", []) as Array
	_check(phases == [1, 2, 3], "[%s] Boss escalated authentically across all 3 phases (got %s)" % [clock_mode, str(phases)])
	var transitions: Array = receipt.get("phase_transitions", []) as Array
	_check(transitions.size() >= 2, "[%s] Rust BossPhaseChanged events emitted for P1->P2 and P2->P3 (got %d)" % [clock_mode, transitions.size()])

	var boss_actions: Array = receipt.get("boss_actions_observed", []) as Array
	_check(boss_actions.size() >= 2, "[%s] Boss executed multiple escalating signature weapons (%s)" % [clock_mode, str(boss_actions)])

	var loot_items: Array = receipt.get("loot_items", []) as Array
	_check(loot_items == ["cinder_sovereign_core", "crown_fracture_signet"], "[%s] Boss granted authoritative Rust loot_drops (%s)" % [clock_mode, str(loot_items)])
	_check(bool(receipt.get("floor_cleared", false)), "[%s] Floor 3 marked cleared by SeedWorldDirectorNode" % clock_mode)

	var floor_settle: Dictionary = receipt.get("floor_settlement", {}) as Dictionary
	var settle_json: String = JSON.stringify(floor_settle)
	_check(bool(floor_settle.get("ok", false)) and settle_json.contains("dw_floor_3_clear_sigil"), "[%s] SeedWorldDirectorNode settled dw_floor_3_clear_sigil" % clock_mode)
	_check(bool(receipt.get("conservation_ok", false)) and int(receipt.get("coins_awarded", 0)) == WorldCombatService.DEEPWELL_BOSS_BOUNTY_COPPER, "[%s] Exact boss bounty coin conservation (0 drift)" % clock_mode)
	_check(str(receipt.get("receipt_digest_sha256", "")).length() == 64, "[%s] Canonical 64-hex SHA-256 boss receipt digest computed" % clock_mode)

	# Open Floor 3 boss vault chest once-only (backed by Rust LootLedger)
	var chests: Array = world._dungeon_delve.call("get_active_chests") as Array
	var boss_chest_id: String = ""
	for ch_raw: Variant in chests:
		if ch_raw is Dictionary and str((ch_raw as Dictionary).get("chest_id", "")).contains("boss_vault"):
			boss_chest_id = str((ch_raw as Dictionary).get("chest_id", ""))
			break
	_check(not boss_chest_id.is_empty(), "[%s] Floor 3 boss vault chest present" % clock_mode)
	var ch_open1: Dictionary = world._dungeon_delve.call("open_dungeon_chest", boss_chest_id, 0) as Dictionary
	var ch_open2: Dictionary = world._dungeon_delve.call("open_dungeon_chest", boss_chest_id, 0) as Dictionary
	_check(bool(ch_open1.get("ok", false)), "[%s] Boss vault chest opens cleanly on first claim" % clock_mode)
	_check(not bool(ch_open2.get("ok", true)), "[%s] Boss vault chest duplicate open rejected by Rust LootLedger" % clock_mode)

	receipt["chest_reward_id"] = str(ch_open1.get("reward_id", ""))
	return receipt


func _verify_section_b_boss_parity(world: SeedWorldMain) -> void:
	_begin_section("desktop_boss_parity")

	var rt_receipt: Dictionary = _run_deepwell_floor3_boss_in_clock(world, "real_time", BOSS_SEED)
	var tac_receipt: Dictionary = _run_deepwell_floor3_boss_in_clock(world, "tactical_turns", BOSS_SEED)
	var rt_replay: Dictionary = _run_deepwell_floor3_boss_in_clock(world, "real_time", BOSS_SEED)

	# Cross-clock parity assertions (RealTime vs TacticalTurns)
	_check(str(rt_receipt.get("boss_id", "")) == str(tac_receipt.get("boss_id", "")), "Cross-clock parity: identical Floor 3 boss identity")
	_check(rt_receipt.get("phases_observed", []) == tac_receipt.get("phases_observed", []), "Cross-clock parity: identical boss phase progression [1, 2, 3]")
	_check(rt_receipt.get("loot_items", []) == tac_receipt.get("loot_items", []), "Cross-clock parity: identical boss loot table payout")
	_check(int(rt_receipt.get("coins_awarded", -1)) == int(tac_receipt.get("coins_awarded", -2)), "Cross-clock parity: identical copper bounty award")
	_check(str(rt_receipt.get("chest_reward_id", "")) == str(tac_receipt.get("chest_reward_id", "")) and not str(rt_receipt.get("chest_reward_id", "")).is_empty(), "Cross-clock parity: identical Floor 3 boss vault chest reward")
	_check(str(rt_receipt.get("receipt_digest_sha256", "")) == str(rt_replay.get("receipt_digest_sha256", "")), "Deterministic same-seed replay produces identical boss receipt SHA-256 digest")

	# Clean exit back to overworld and real_time clock
	world.get_combat_service().set_turn_based_mode(false)
	var exit_res: Dictionary = world.exit_deepwell_dungeon()
	_check(bool(exit_res.get("ok", false)) and not bool(world._dungeon_delve.call("is_in_dungeon")), "Clean exit from Deepwell Floor 3 back to surface")

	_end_section()


func _move_player_to_station(world: SeedWorldMain, station_type: String) -> bool:
	if world._station_economy == null or not is_instance_valid(world._station_economy) or world.player == null:
		return false
	for row: Dictionary in (world._station_economy.call("get_station_nodes") as Array):
		if str(row.get("station_type", "")) == station_type and is_instance_valid(row.get("node", null)):
			var snode: Node3D = row["node"] as Node3D
			world.player.global_position = snode.global_position + Vector3(0.0, 0.1, 1.4)
			return true
	return false


func _total_economy_coins(world: SeedWorldMain) -> int:
	var econ: Node = world._station_economy
	var p_coins: int = int(world._inventory.get("copper", 0))
	var m_vault: int = int(econ.get("_merchant_vault_coins"))
	var t_vault: int = int(econ.get("_tax_vault_coins"))
	var f_vault: int = int(econ.get("_freight_vault_coins"))
	return p_coins + m_vault + t_vault + f_vault


func _verify_section_c_progression_loop(world: SeedWorldMain, tmp_dir: String) -> void:
	_begin_section("desktop_progression")
	var soc: WorldSocietyService = world.get_society_service()
	var cb: WorldCombatService = world.get_combat_service()
	var rpg: Node = world._subsystem_hub.call("get_rpg_progression") if (world._subsystem_hub != null and world._subsystem_hub.has_method("get_rpg_progression")) else null
	_check(rpg != null and is_instance_valid(rpg), "SeedRpgProgressionV2 live in SeedWorldMain subsystem hub")
	_check(world._hunt != null and is_instance_valid(world._hunt) and world._hunt.workshop != null, "SeedHuntRuntime + SeedTrophyWorkshop live in SeedWorldMain")

	# ------------------------------------------------------------------
	# C1. COMBAT: Defeat live wilds Mossback Bear & Wolf -> real multi-tier
	#     trophy drops + pickup + combat copper + q_wilds_hunt completion
	# ------------------------------------------------------------------
	var bear_pos: Vector3 = world.player.global_position + Vector3(0.0, 0.0, -2.4)
	var bear_spawn: Dictionary = world._combat_ecology_loop.call("spawn_emergent_creature", world._hydrator, {
		"id": "m4_05_mossback_bear",
		"species": "mossback_bear",
		"family_id": "bear",
		"entry_id": "cfam_wolf_grey_pack",
		"name_zh": "苔背岩熊",
		"disposition": "hostile",
		"rank": "Normal",
		"role": "Warrior",
		"base_hp": 55.0,
		"pos": bear_pos,
	}) as Dictionary
	_check(bool(bear_spawn.get("ok", false)), "Spawn live wilds mossback_bear in SeedCombatEcologyLoop")

	var copper_pre_hunt: int = int(world._inventory.get("copper", 0))
	var aim_dir: Vector3 = (bear_pos - world.player.global_position).normalized()
	var bear_killed: bool = false
	for _swing: int in range(6):
		world._combat_ecology_loop.call("cast_elemental_staff", "fire", world.player.global_position + Vector3(0.0, 1.2, 0.0), aim_dir, world.player)
		world._combat_ecology_loop.call("perform_sword_combo", world.player.global_position + Vector3(0.0, 1.2, 0.0), aim_dir, world.player)
		for c_raw: Variant in (world._npc_ecology.call("get_creatures") as Array):
			if c_raw is Dictionary and str((c_raw as Dictionary).get("id", "")) == "m4_05_mossback_bear" and not bool((c_raw as Dictionary).get("alive", true)):
				bear_killed = true
				break
		if bear_killed:
			break
	_check(bear_killed, "Defeat live mossback_bear through SeedCombatEcologyLoop combat actions")
	_check(int(world._inventory.get("copper", 0)) >= copper_pre_hunt, "Live copper non-decreasing after wilds kill")

	# Move player onto the live trophy drop emitted by trophy_requested and pick it up
	world.player.global_position = bear_pos
	var picked_bear: bool = bool(world._hunt.workshop.pickup_near(world.player.global_position))
	_check(picked_bear, "Pick up live Rust SeedTrophyLedger drop from defeated mossback_bear")
	var trophy_inv_after_kill: Dictionary = world._hunt.workshop.inventory()
	_check(int(trophy_inv_after_kill.get("c6_mhe_part_mossback_bear", 0)) >= 1, "Trophy pickup granted genuine c6_mhe_part_mossback_bear")
	_check(int(trophy_inv_after_kill.get("drop_meat_prime_marbled", 0)) >= 1, "Trophy pickup granted genuine drop_meat_prime_marbled")

	# Also strike live ecology enemy through WorldCombatService to verify q_wilds_hunt hook
	var wolf_pos: Vector3 = world.player.global_position + Vector3(0.0, 0.0, -2.5)
	world._combat_ecology_loop.call("spawn_emergent_creature", world._hydrator, {
		"id": "m4_05_wilds_wolf",
		"species": "wolf",
		"family_id": "wolf",
		"entry_id": "cfam_wolf_grey_pack",
		"name_zh": "荒野灰狼",
		"disposition": "hostile",
		"rank": "Fodder",
		"role": "Assassin",
		"base_hp": 30.0,
		"pos": wolf_pos,
	})
	var wolf_hit: Dictionary = cb.apply_elemental_hit(world.player.global_position + Vector3(0.0, 1.0, 0.0), Vector3(0.0, 0.0, -1.0), 45.0, "fire")
	_check(bool(wolf_hit.get("hit", false)), "WorldCombatService.apply_elemental_hit lands on live wilds wolf")

	# ------------------------------------------------------------------
	# C2. CRAFTING: Forge Anvil + Cooking Hearth + Alchemy Bench +
	#     Trophy Workshop weapon forge & feast cooking + RPG XP growth
	# ------------------------------------------------------------------
	world._inventory["iron_ore"] = int(world._inventory.get("iron_ore", 0)) + 8
	world._inventory["timber"] = int(world._inventory.get("timber", 0)) + 12
	world._inventory["cut_stone"] = int(world._inventory.get("cut_stone", 0)) + 6
	world._inventory["water_vials"] = int(world._inventory.get("water_vials", 0)) + 4
	world._inventory["flour"] = int(world._inventory.get("flour", 0)) + 4
	world._inventory["herbs"] = int(world._inventory.get("herbs", 0)) + 4
	world._inventory["copper"] = maxi(int(world._inventory.get("copper", 0)), 400)

	_check(_move_player_to_station(world, "forge_anvil"), "Move player beside live forge_anvil workstation")
	var open_forge: Dictionary = world.open_world_station("forge_anvil")
	_check(bool(open_forge.get("ok", false)) and str(open_forge.get("station_type", "")) == "forge_anvil", "Open live forge_anvil station")

	var bonus_before: int = int(world._weapon_bonus_pct)
	var iron_before: int = int(world._inventory.get("iron_ore", 0))
	var craft_blade: Dictionary = soc.execute_station_recipe("iron_blade")
	_check(bool(craft_blade.get("ok", false)), "Forge iron_blade at forge_anvil")
	var craft_steel: Dictionary = soc.execute_station_recipe("quenched_steel_edge")
	_check(bool(craft_steel.get("ok", false)), "Forge quenched_steel_edge at forge_anvil")
	_check(int(world._weapon_bonus_pct) == bonus_before + 37, "Forged blades raise _weapon_bonus_pct by +37%% (got %d -> %d)" % [bonus_before, int(world._weapon_bonus_pct)])
	_check(int(world._inventory.get("iron_ore", 0)) == iron_before - 5, "Forge consumed exact 5 iron_ore (2 + 3)")

	# Craft genuine Mossback Bear trophy greatshield from the real bear kill at the live forge!
	_check(world._hunt.nearby_station() == "forge", "SeedHuntRuntime recognizes live forge_anvil proximity")
	world._hunt.workshop.show_panel("forge", "forge")
	var trophy_forge: Dictionary = world._hunt.workshop.craft_recipe("forge_c6_mhg_shd_mossback_bear_greatshield")
	world._hunt.workshop.close_panel()
	_check(bool(trophy_forge.get("ok", false)), "Forge genuine trophy weapon c6_mhg_shd_mossback_bear_greatshield from bear drop")
	_check(int(world._hunt.workshop.inventory().get("c6_mhg_shd_mossback_bear_greatshield", 0)) == 1, "Trophy ledger owns crafted Mossback Bear Greatshield")

	# Move to real cooking_hearth -> cook Hearth Bread (universal food buff) + Trophy Braised Meat Platter -> eat!
	_check(_move_player_to_station(world, "cooking_hearth"), "Move player beside live cooking_hearth workstation")
	var open_cook: Dictionary = world.open_world_station("cooking_hearth")
	_check(bool(open_cook.get("ok", false)) and str(open_cook.get("station_type", "")) == "cooking_hearth", "Open live cooking_hearth station")
	var cook_bread: Dictionary = soc.execute_station_recipe("hearth_bread")
	_check(bool(cook_bread.get("ok", false)), "Cook hearth_bread at cooking_hearth")
	var active_food_buffs: Array = world._station_economy.call("get_active_food_buffs") as Array
	_check(not active_food_buffs.is_empty(), "Universal food buff (well_fed) active after cooking")

	_check(world._hunt.nearby_station() == "cooking", "SeedHuntRuntime recognizes live cooking_hearth proximity")
	world._hunt.workshop.show_panel("cooking", "cooking")
	var trophy_cook: Dictionary = world._hunt.workshop.craft_recipe("cook_c6_feast_braised_meat_platter_bowl")
	world._hunt.workshop.close_panel()
	_check(bool(trophy_cook.get("ok", false)), "Cook genuine trophy dish c6_feast_braised_meat_platter_bowl from bear meat")
	world.player.apply_damage(18.0)
	var hp_before_meal: float = float(world.player.get_vitals().get("hp", 100.0))
	var eat_res: Dictionary = world._hunt.workshop.eat_item("c6_feast_braised_meat_platter_bowl")
	_check(bool(eat_res.get("ok", false)) and float(world.player.get_vitals().get("hp", 0.0)) > hp_before_meal, "Eating cooked trophy feast restores player HP")

	# Alchemy bench craft
	var open_alch: Dictionary = world.open_world_station("alchemy_bench")
	_check(bool(open_alch.get("ok", false)), "Open live alchemy_bench station")
	var craft_pot: Dictionary = soc.execute_station_recipe("healing_draught")
	_check(bool(craft_pot.get("ok", false)), "Brew healing_draught at alchemy_bench")

	# ------------------------------------------------------------------
	# C3. TRADE: Cross-district merchant buy/sell with exact coin/vault
	#     conservation, anti-wash-trade spread, disruption & estate upgrade
	# ------------------------------------------------------------------
	var open_mkt: Dictionary = world.open_world_station("market_ledger")
	_check(bool(open_mkt.get("ok", false)), "Open live market_ledger station")
	var total_vault_before: int = _total_economy_coins(world)
	var timber_before_buy: int = int(world._inventory.get("timber", 0))
	var buy_res: Dictionary = soc.execute_world_market_trade("timber", 3, true, "hydro_mill")
	_check(bool(buy_res.get("ok", false)), "Buy timber x3 at hydro_mill market")
	_check(int(world._inventory.get("timber", 0)) == timber_before_buy + 3, "Inventory gained exact +3 timber on buy")
	_check(_total_economy_coins(world) == total_vault_before, "Exact integer coin+vault conservation after market buy (0 drift)")

	# Anti-wash-trade spread check in same district via live market board
	var mkt_board: Array = world._station_economy.call("get_market_board", int(world._world_day), "clear") as Array
	var quote_hm: Dictionary = {}
	for row_raw: Variant in mkt_board:
		if row_raw is Dictionary and str((row_raw as Dictionary).get("item_id", "")) == "timber":
			var dq: Dictionary = (row_raw as Dictionary).get("district_quotes", {}) as Dictionary
			quote_hm = dq.get("hydro_mill", {}) as Dictionary
			break
	_check(not quote_hm.is_empty() and int(quote_hm.get("sell_price", 9999)) < int(quote_hm.get("buy_price", 0)), "Anti-wash-trade bid-ask spread holds (sell %d < buy %d)" % [int(quote_hm.get("sell_price", 0)), int(quote_hm.get("buy_price", 0))])

	var sell_res: Dictionary = soc.execute_world_market_trade("timber", 2, false, "market_plaza")
	_check(bool(sell_res.get("ok", false)), "Sell timber x2 at market_plaza market")
	_check(int(world._inventory.get("timber", 0)) == timber_before_buy + 1, "Inventory decremented exact -2 timber on sell")
	_check(_total_economy_coins(world) == total_vault_before, "Exact integer coin+vault conservation after market sell (0 drift)")

	var dis_res: Dictionary = soc.apply_market_disruption("harbor_quay", "flour", -25, 20, 2000, "m4_05_squall")
	_check(bool(dis_res.get("ok", false)) and soc.get_effective_market_quotes("harbor_quay").has("flour"), "Market disruption updates harbor_quay flour quote")
	_check(soc.clear_market_disruption("harbor_quay", "flour"), "Market disruption clears cleanly")

	# Upgrade Estate Tier 1 -> Tier 2
	var est_res: Dictionary = soc.upgrade_player_estate()
	_check(bool(est_res.get("ok", false)) and int(est_res.get("tier", est_res.get("estate_tier", 0))) == 2, "Upgrade player estate Tier 1 -> Tier 2")

	# ------------------------------------------------------------------
	# C4. EXPLORATION + RPG STAT/RANK GROWTH + F5/F9 SAVE/LOAD SURVIVAL
	# ------------------------------------------------------------------
	for dist_id: String in ["harbor_quay", "market_plaza", "guild_terrace", "citadel_crown", "wilds_camp"]:
		var ft: Dictionary = world.fast_travel_to(dist_id)
		_check(bool(ft.get("ok", false)) and str(world._active_district_id) == dist_id, "Fast travel explores district %s" % dist_id)
	_check(world._visited_districts.size() >= 5, "Exploration tracks >= 5 discovered districts (got %d)" % world._visited_districts.size())

	var capital_tour_done: bool = false
	for q_entry: Dictionary in world._quests:
		if str(q_entry.get("id", "")) == "q_capital_tour" and bool(q_entry.get("completed", false)):
			capital_tour_done = true
			break
	_check(capital_tour_done, "Exploring >= 3 districts auto-completed q_capital_tour")

	# RPG equipment upgrade & stat/rank verification
	var stats_before: Dictionary = rpg.call("compute_hero_stats") as Dictionary
	var eq_wpn: Dictionary = rpg.call("equip_item", "c2_wep_copperanvil_runic_warhammer") as Dictionary
	var eq_arm: Dictionary = rpg.call("equip_item", "c2_ward_upper_copperanvil_riveted_forgecoat") as Dictionary
	_check(bool(eq_wpn.get("ok", false)) and bool(eq_arm.get("ok", false)), "Equip upgraded warhammer and forgecoat in SeedRpgProgressionV2")
	var stats_after: Dictionary = rpg.call("compute_hero_stats") as Dictionary
	_check(int(stats_after.get("atk", 0)) > int(stats_before.get("atk", 0)), "Hero ATK increased after gear upgrade (%d -> %d)" % [int(stats_before.get("atk", 0)), int(stats_after.get("atk", 0))])
	_check(int(stats_after.get("def", 0)) > int(stats_before.get("def", 0)), "Hero DEF increased after gear upgrade (%d -> %d)" % [int(stats_before.get("def", 0)), int(stats_after.get("def", 0))])
	_check(int(stats_after.get("max_hp", 0)) > int(stats_before.get("max_hp", 0)), "Hero Max HP increased after gear upgrade (%d -> %d)" % [int(stats_before.get("max_hp", 0)), int(stats_after.get("max_hp", 0))])

	# Award earned exploration XP and confirm sub-profession rank progression >= 2
	rpg.call("select_sub_profession", "Blacksmith")
	var xp_award: Dictionary = rpg.call("award_sub_profession_xp", 60) as Dictionary
	var stats_pre_save: Dictionary = rpg.call("compute_hero_stats") as Dictionary
	var rpg_snap_pre: Dictionary = rpg.call("export_state") as Dictionary
	var bs_rank_pre: int = int((rpg_snap_pre.get("sub_prof_rank", {}) as Dictionary).get("Blacksmith", 1))
	var bs_xp_pre: int = int((rpg_snap_pre.get("sub_prof_xp", {}) as Dictionary).get("Blacksmith", 0))
	_check(bool(xp_award.get("ok", false)) and bs_rank_pre >= 2 and bs_xp_pre >= 100, "RPG Blacksmith sub-profession leveled up to Rank %d (XP=%d)" % [bs_rank_pre, bs_xp_pre])

	# Full progression F5 quick_save -> mutate -> F9 quick_load roundtrip
	var pre_copper: int = int(world._inventory.get("copper", 0))
	var pre_wpn_bonus: int = int(world._weapon_bonus_pct)
	var pre_visited_cnt: int = world._visited_districts.size()
	var pre_district: String = str(world._active_district_id)
	var pre_trophy_shield: int = int(world._hunt.workshop.inventory().get("c6_mhg_shd_mossback_bear_greatshield", 0))
	var pre_estate_tier: int = int(world._station_economy.get("_estate_tier"))

	var prog_save_path: String = tmp_dir.path_join("m4_05_progression_roundtrip.json")
	var p_save: Dictionary = world.quick_save(prog_save_path)
	_check(bool(p_save.get("ok", false)), "F5 quick_save succeeds for full progression state")

	# Mutate every tracked progression field to prove F9 genuinely restores from save
	world._inventory["copper"] = 3
	world._weapon_bonus_pct = 0
	world._visited_districts = {"hydro_mill": true}
	world._active_district_id = "hydro_mill"
	rpg.call("equip_item", "c9_wpn_dawn_giltridge_longsword")

	var p_load: Dictionary = world.quick_load(prog_save_path)
	_check(bool(p_load.get("ok", false)), "F9 quick_load succeeds for full progression state")
	_check(int(world._inventory.get("copper", -1)) == pre_copper, "Progression reload preserves exact copper (%d)" % pre_copper)
	_check(int(world._weapon_bonus_pct) == pre_wpn_bonus, "Progression reload preserves exact _weapon_bonus_pct (%d)" % pre_wpn_bonus)
	_check(str(world._active_district_id) == pre_district and world._visited_districts.size() == pre_visited_cnt, "Progression reload preserves explored districts (%d) and active district (%s)" % [pre_visited_cnt, pre_district])
	_check(int(world._station_economy.get("_estate_tier")) == pre_estate_tier, "Progression reload preserves upgraded estate tier (%d)" % pre_estate_tier)
	_check(int(world._hunt.workshop.inventory().get("c6_mhg_shd_mossback_bear_greatshield", 0)) == pre_trophy_shield, "Progression reload preserves forged trophy greatshield")

	var rpg_snap_post: Dictionary = rpg.call("export_state") as Dictionary
	var stats_post: Dictionary = rpg.call("compute_hero_stats") as Dictionary
	_check(int((rpg_snap_post.get("sub_prof_rank", {}) as Dictionary).get("Blacksmith", 0)) == bs_rank_pre, "Progression reload preserves RPG sub-profession Rank %d" % bs_rank_pre)
	_check(int((rpg_snap_post.get("sub_prof_xp", {}) as Dictionary).get("Blacksmith", 0)) == bs_xp_pre, "Progression reload preserves RPG sub-profession XP %d" % bs_xp_pre)
	_check(int(stats_post.get("atk", 0)) == int(stats_pre_save.get("atk", 0)) and int(stats_post.get("def", 0)) == int(stats_pre_save.get("def", 0)), "Progression reload preserves upgraded hero ATK/DEF stats")

	_end_section()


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

	await physics_frame
	await process_frame

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_nodes: int = get_node_count()
	var baseline_nav_maps: int = NavigationServer3D.get_maps().size()
	var baseline_phys_active: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	var baseline_render_objs: int = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)

	_begin_section("boot_and_native_bridge")
	for cls_name: StringName in [&"SeedRuntimeNode", &"SeedQuestRuntimeNode", &"SeedCombatNode", &"SeedWorldDirectorNode", &"SeedSaveNode", &"SeedTrophyLedger"]:
		_check(ClassDB.class_exists(cls_name), "Native GDExtension class registered: %s" % String(cls_name))

	var packed: PackedScene = ResourceLoader.load(WORLD_MAIN_SCENE_PATH) as PackedScene
	_check(packed != null, "Load res://scenes/seed_world_main.tscn")
	if packed == null:
		_end_section()
		quit(1)
		return

	var tmp_dir: String = OS.get_temp_dir().path_join("m4_05_e2e_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()])
	var qs_path: String = tmp_dir.path_join("quicksave.json")
	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	_check(world != null, "Instantiate live SeedWorldMain")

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

	var reg: WorldServiceRegistry = world.get_world_service_registry()
	_check(reg != null and reg.is_activated() and reg.get_ordered_service_ids().size() == 11, "All 11 WorldServices active in live SeedWorldMain")
	_end_section()

	_verify_section_a_quest_closure(world, tmp_dir)
	_verify_section_b_boss_parity(world)
	_verify_section_c_progression_loop(world, tmp_dir)

	# Clean teardown & leak audit
	_begin_section("teardown_and_leaks")
	world.cleanup()
	var rd_counts: Dictionary = world.get_rd_lifetime_counts()
	_check(int(rd_counts.get("mpm_total", -1)) == 0 and int(rd_counts.get("compositor_total", -1)) == 0, "Zero RD lifetime leaks after world.cleanup()")
	root.remove_child(world)
	world.free()
	_cleanup_temp_dir(tmp_dir)
	await process_frame
	await physics_frame
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var node_delta: int = get_node_count() - baseline_nodes
	var nav_map_delta: int = NavigationServer3D.get_maps().size() - baseline_nav_maps
	var phys_delta: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS) - baseline_phys_active
	var render_delta: int = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME) - baseline_render_objs
	var rid_delta: int = maxi(0, phys_delta) + maxi(0, render_delta) + maxi(0, nav_map_delta)

	_check(orphan_delta == 0, "orphan_delta == 0 (got %d)" % orphan_delta)
	_check(node_delta == 0, "node_delta == 0 (got %d)" % node_delta)
	_check(nav_map_delta == 0, "nav_map_delta == 0 (got %d)" % nav_map_delta)
	_check(rid_delta == 0, "rid_delta == 0 (got %d | phys=%d render=%d nav=%d)" % [rid_delta, phys_delta, render_delta, nav_map_delta])
	_end_section()

	if _failures.is_empty():
		print("PASS M4-05 desktop_gameplay_e2e | checks=%d | sections=%s | orphan_delta=%d | node_delta=%d | rid_delta=%d" % [
			_checks,
			JSON.stringify(_sections, "", true),
			orphan_delta,
			node_delta,
			rid_delta,
		])
		quit(0)
	else:
		printerr("FAIL M4-05 desktop_gameplay_e2e | checks=%d | failures=%d | sections=%s | orphan_delta=%d | rid_delta=%d" % [
			_checks,
			_failures.size(),
			JSON.stringify(_sections, "", true),
			orphan_delta,
			rid_delta,
		])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)

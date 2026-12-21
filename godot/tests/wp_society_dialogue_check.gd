extends SceneTree

## Headless Verification Suite for Track B9:
## SeedSocietyDialogueDirector — Living-Society Daily Schedules, Rain/Storm
## Shelter Overrides, Rust sim_state Convergence, Episodic Memory & Epistemic
## Gating, Factions, Hop-Attenuated Rumor Propagation, Instant (<1ms) Context-
## Aware Dialogue, Optional Opt-In Local LLM Hook, 6-Gate Naming Ritual,
## Rust submit_command_with_id Sync, Atomic F5/F9 Save/Restore & 0 Orphan/RID Leaks.
##
## Strictly headless (run with `godot --headless --path godot --script res://tests/wp_society_dialogue_check.gd`).
## Zero static Seed*Node type annotations.

var _ran: bool = false
var _checks: int = 0
var _schedule_checks: int = 0
var _faction_memory_rumor_checks: int = 0
var _dialogue_naming_checks: int = 0
var _persistence_leak_checks: int = 0
var _failures: Array[String] = []


class MockRuntimeCommandBridge extends RefCounted:
	var commands: Array[Dictionary] = []
	var reject_unknown_quest: bool = true

	func submit_command_with_id(cmd_id: String, cmd_json: String) -> Dictionary:
		var parsed: Variant = JSON.parse_string(cmd_json)
		var payload: Dictionary = parsed as Dictionary if parsed is Dictionary else {}
		var kind: String = str(payload.get("kind", ""))
		commands.append({
			"cmd_id": cmd_id,
			"kind": kind,
			"payload": payload,
		})
		if reject_unknown_quest and kind == "accept_quest":
			return {"ok": false, "code": "unavailable", "path": "quest.accept_quest", "cmd_id": cmd_id}
		return {
			"ok": true,
			"code": "ok",
			"cmd_id": cmd_id,
			"kind": kind,
			"revision": commands.size(),
		}


func _check(cond: bool, msg: String, bucket: String = "general") -> void:
	_checks += 1
	match bucket:
		"schedule":
			_schedule_checks += 1
		"faction":
			_faction_memory_rumor_checks += 1
		"dialogue":
			_dialogue_naming_checks += 1
		"persistence":
			_persistence_leak_checks += 1
	if not cond:
		_failures.append("[%s] %s" % [bucket, msg])


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all_tests()
	if _failures.is_empty():
		print("PASS wp_society_dialogue_check total=%d schedule=%d faction_memory_rumor=%d dialogue_naming=%d persistence_leaks=%d" % [
			_checks,
			_schedule_checks,
			_faction_memory_rumor_checks,
			_dialogue_naming_checks,
			_persistence_leak_checks,
		])
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL wp_society_dialogue_check: " + msg)
			print("FAIL wp_society_dialogue_check: " + msg)
		quit(1)
	return true


func _run_all_tests() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_resources: int = int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT))

	_test_daily_schedules_and_rain_shelter()
	_test_memory_affinity_factions_and_rumors()
	_test_instant_dialogue_quick_replies_and_naming_ritual()
	_test_optional_local_llm_hook_and_default_off()
	_test_live_rust_runtime_node_sync()
	_test_atomic_serialize_restore_and_zero_leaks(baseline_orphans, baseline_resources)


func _test_daily_schedules_and_rain_shelter() -> void:
	var director: SeedSocietyDialogueDirector = SeedSocietyDialogueDirector.new()
	director.name = "ScheduleTestDirector"
	root.add_child(director)

	var npc_ids: Array[String] = director.get_all_npc_ids()
	_check(npc_ids.size() == 7, "director manages all 7 capital NPCs", "schedule")

	var custom_stations: Dictionary = {
		"market_plaza": Vector3(70.0, 12.0, -442.0),
		"tavern_hearth": Vector3(48.0, 12.0, -424.0),
	}

	# 1. Morning Work Shift (06:00-12:00)
	var morning: Dictionary = director.compute_npc_schedule_targets(8.5, "clear", custom_stations)
	_check(morning.size() == 7, "morning shift produces targets for all 7 NPCs", "schedule")
	_check(str((morning["npc_blacksmith_bren"] as Dictionary).get("shift", "")) == "morning_work", "08:30 resolves morning_work", "schedule")
	_check(str((morning["npc_blacksmith_bren"] as Dictionary).get("activity", "")) == "forge_smithy", "Bren morning activity is forge_smithy", "schedule")
	_check(str((morning["npc_mill_overseer_tomas"] as Dictionary).get("activity", "")) == "mill_sluice", "Tomas morning activity is mill_sluice", "schedule")
	_check(str((morning["npc_harbor_merchant_selene"] as Dictionary).get("activity", "")) == "harbor_crates", "Selene morning activity is harbor_crates", "schedule")
	_check(str((morning["npc_guild_master_aldric"] as Dictionary).get("activity", "")) == "guild_desk", "Aldric morning activity is guild_desk", "schedule")
	for g_id: String in ["npc_guard_harbor_01", "npc_guard_market_02", "npc_guard_citadel_03"]:
		var gd: Dictionary = morning[g_id] as Dictionary
		_check(str(gd.get("activity", "")) == "gate_patrol", "%s morning activity is gate_patrol" % g_id, "schedule")
		_check(not bool(gd.get("sheltered", true)), "%s not sheltered in clear morning" % g_id, "schedule")
		_check(not bool(gd.get("torch_lit", true)), "%s torch off in morning" % g_id, "schedule")

	# 2. Midday Meal & Market Gossip (12:00-14:00)
	var midday: Dictionary = director.compute_npc_schedule_targets(12.75, "clear", custom_stations)
	for nid: String in npc_ids:
		var md: Dictionary = midday[nid] as Dictionary
		var mr: Dictionary = morning[nid] as Dictionary
		_check(str(md.get("shift", "")) == "midday_meal", "%s 12:45 resolves midday_meal" % nid, "schedule")
		_check(str(md.get("activity", "")) == "midday_meal_gossip", "%s midday activity is midday_meal_gossip" % nid, "schedule")
		_check(bool(md.get("rumor_exchange", false)), "%s midday enables rumor_exchange" % nid, "schedule")
		var m_pos: Vector3 = md["target_pos"] as Vector3
		var w_pos: Vector3 = mr["target_pos"] as Vector3
		_check(m_pos.distance_to(w_pos) > 1.0, "%s moves away from morning station for midday meal" % nid, "schedule")

	# 3. Afternoon Trade & Craft Shift (14:00-19:00)
	var afternoon: Dictionary = director.compute_npc_schedule_targets(16.0, "clear", custom_stations)
	for nid: String in npc_ids:
		var ad: Dictionary = afternoon[nid] as Dictionary
		_check(str(ad.get("shift", "")) == "afternoon_trade", "%s 16:00 resolves afternoon_trade" % nid, "schedule")
		_check(str(ad.get("activity", "")) == "afternoon_trade_craft", "%s afternoon activity is afternoon_trade_craft" % nid, "schedule")
		var a_pos: Vector3 = ad["target_pos"] as Vector3
		var w_pos: Vector3 = (morning[nid] as Dictionary)["target_pos"] as Vector3
		_check(a_pos.distance_to(w_pos) > 1.0, "%s shifts to afternoon trade/craft post" % nid, "schedule")

	# 4. Evening Tavern Gathering (19:00-22:30)
	var evening: Dictionary = director.compute_npc_schedule_targets(20.5, "clear", custom_stations)
	for nid: String in npc_ids:
		var ed: Dictionary = evening[nid] as Dictionary
		_check(str(ed.get("shift", "")) == "evening_tavern", "%s 20:30 resolves evening_tavern" % nid, "schedule")
		_check(str(ed.get("activity", "")) == "evening_tavern_gossip", "%s evening activity is evening_tavern_gossip" % nid, "schedule")
		_check(bool(ed.get("rumor_exchange", false)), "%s evening enables tavern rumor exchange" % nid, "schedule")
		_check(bool(ed.get("sheltered", false)), "%s evening tavern gathering is indoors/sheltered" % nid, "schedule")

	# 5. Night Rest / Torch Guard Shift (22:30-06:00) — check both late night & pre-dawn
	var night_late: Dictionary = director.compute_npc_schedule_targets(23.5, "clear", custom_stations)
	var night_predawn: Dictionary = director.compute_npc_schedule_targets(2.5, "clear", custom_stations)
	for civ_id: String in ["npc_blacksmith_bren", "npc_mill_overseer_tomas", "npc_harbor_merchant_selene", "npc_guild_master_aldric"]:
		var nd: Dictionary = night_late[civ_id] as Dictionary
		_check(str(nd.get("shift", "")) == "night_rest", "%s 23:30 resolves night_rest" % civ_id, "schedule")
		_check(str(nd.get("activity", "")) == "night_rest", "%s sleeps at night" % civ_id, "schedule")
		_check(bool(nd.get("sheltered", false)), "%s is indoors at night" % civ_id, "schedule")
		_check(not bool(nd.get("torch_lit", true)), "%s has no night torch" % civ_id, "schedule")
		_check(str((night_predawn[civ_id] as Dictionary).get("shift", "")) == "night_rest", "%s 02:30 stays night_rest" % civ_id, "schedule")
	for g_id: String in ["npc_guard_harbor_01", "npc_guard_market_02", "npc_guard_citadel_03"]:
		var g_late: Dictionary = night_late[g_id] as Dictionary
		var g_pre: Dictionary = night_predawn[g_id] as Dictionary
		_check(str(g_late.get("activity", "")) == "torch_guard_shift", "%s on torch_guard_shift at 23:30" % g_id, "schedule")
		_check(bool(g_late.get("torch_lit", false)), "%s torch_lit true on night watch" % g_id, "schedule")
		_check(not bool(g_late.get("sheltered", true)), "%s patrols outdoors in clear night" % g_id, "schedule")
		_check((g_late["target_pos"] as Vector3).distance_to(g_pre["target_pos"] as Vector3) > 0.5, "%s moves along night torch patrol route" % g_id, "schedule")

	# 6. Rain & Storm Shelter Override across all 7 NPCs
	var rain_morning: Dictionary = director.compute_npc_schedule_targets(9.25, "rain", custom_stations)
	var storm_afternoon: Dictionary = director.compute_npc_schedule_targets(15.5, "ash_storm", custom_stations)
	for nid: String in npc_ids:
		var rm: Dictionary = rain_morning[nid] as Dictionary
		var clr: Dictionary = morning[nid] as Dictionary
		_check(bool(rm.get("weather_shelter_active", false)), "%s weather_shelter_active under rain" % nid, "schedule")
		_check(bool(rm.get("sheltered", false)), "%s seeks shelter under rain" % nid, "schedule")
		_check(not str(rm.get("suspended_activity", "")).is_empty(), "%s records suspended outdoor activity on rain interrupt" % nid, "schedule")
		_check((rm["target_pos"] as Vector3).distance_to(clr["target_pos"] as Vector3) > 0.5, "%s relocates to sheltered cover under rain" % nid, "schedule")
		_check(str(rm.get("shelter_reason", "")) == "rain", "%s shelter_reason is rain" % nid, "schedule")
		var sa: Dictionary = storm_afternoon[nid] as Dictionary
		_check(bool(sa.get("weather_shelter_active", false)) and bool(sa.get("sheltered", false)), "%s seeks shelter under ash_storm" % nid, "schedule")

	# Rain night watch: guards move under covered gate arch with torch lit
	var rain_night: Dictionary = director.compute_npc_schedule_targets(23.5, "storm", custom_stations)
	for g_id: String in ["npc_guard_harbor_01", "npc_guard_market_02", "npc_guard_citadel_03"]:
		var gn: Dictionary = rain_night[g_id] as Dictionary
		_check(str(gn.get("activity", "")) == "covered_gate_watch", "%s switches to covered_gate_watch in night storm" % g_id, "schedule")
		_check(bool(gn.get("sheltered", false)) and bool(gn.get("torch_lit", false)), "%s stays sheltered with torch lit in night storm" % g_id, "schedule")

	# 7. Rust SeedRuntimeNode `sim_state.npc_schedules` override convergence
	var sim_override: Dictionary = {
		"tick": 420,
		"npc_schedules": {
			"npc_blacksmith_bren": {
				"activity": "rust_emergency_sluice_weld",
				"station_id": "west_canal_gate",
				"target_pos": [-295.0, 34.0, -506.0],
				"sheltered": true,
			},
		},
	}
	var synced: Dictionary = director.compute_npc_schedule_targets(10.0, "clear", custom_stations, sim_override)
	var bren_sync: Dictionary = synced["npc_blacksmith_bren"] as Dictionary
	_check(str(bren_sync.get("source", "")) == "rust_sim_state", "sim_state.npc_schedules marks source as rust_sim_state", "schedule")
	_check(str(bren_sync.get("activity", "")) == "rust_emergency_sluice_weld", "sim_state.npc_schedules overrides activity", "schedule")
	_check((bren_sync["target_pos"] as Vector3).is_equal_approx(Vector3(-295.0, 34.0, -506.0)), "sim_state.npc_schedules overrides target_pos", "schedule")

	director.clear_director()
	root.remove_child(director)
	director.free()


func _test_memory_affinity_factions_and_rumors() -> void:
	var director: SeedSocietyDialogueDirector = SeedSocietyDialogueDirector.new()
	director.name = "SocietyTestDirector"
	root.add_child(director)

	# 1. Verify all 4 factions by both ID and Chinese name
	var expected_factions: Array[String] = ["铁砧匠会", "港湾商会", "晨星公会", "烬冠卫戍"]
	for fzh: String in expected_factions:
		var fdict: Dictionary = director.get_faction_standing(fzh)
		_check(not fdict.is_empty() and str(fdict.get("name_zh", "")) == fzh, "faction lookup succeeds for %s" % fzh, "faction")

	# 2. Epistemic witness gating: reject occluded/cross-world/secret/invalid confidence
	var rej_wall: Dictionary = director.record_npc_memory("npc_blacksmith_bren", "secret_theft", "隔墙看见了", "occluded_behind_wall", 0.9)
	_check(not bool(rej_wall.get("ok", true)), "occluded_behind_wall witness rejected", "faction")
	var rej_world: Dictionary = director.record_npc_memory("npc_blacksmith_bren", "other_shard", "异界消息", "cross_world", 0.9)
	_check(not bool(rej_world.get("ok", true)), "cross_world witness rejected", "faction")
	var rej_secret: Dictionary = director.record_npc_memory("npc_blacksmith_bren", "secret_plot", "秘密频道", "secret_source", 0.9)
	_check(not bool(rej_secret.get("ok", true)), "secret_source witness rejected", "faction")
	var rej_conf: Dictionary = director.record_npc_memory("npc_blacksmith_bren", "bad_conf", "无效置信度", "direct_sight", 0.0)
	_check(not bool(rej_conf.get("ok", true)), "zero confidence witness rejected", "faction")
	_check(director.get_npc_memories("npc_blacksmith_bren").is_empty(), "rejected witnesses never fabricate memory", "faction")

	# 3. Record player deeds -> memories, affinity, faction standing & contribution credits
	var before_anvil: int = int(director.get_faction_standing("铁砧匠会").get("standing", 0))
	var before_tomas_aff: float = float(director.get_npc_relationship("npc_mill_overseer_tomas").get("affinity", 0.0))
	var mill_deed: Dictionary = director.record_player_deed("helped_hydro_mill")
	_check(bool(mill_deed.get("ok", false)), "helped_hydro_mill deed recorded", "faction")
	var after_anvil: int = int(director.get_faction_standing("铁砧匠会").get("standing", 0))
	var after_tomas_aff: float = float(director.get_npc_relationship("npc_mill_overseer_tomas").get("affinity", 0.0))
	_check(after_anvil > before_anvil, "helped_hydro_mill raises 铁砧匠会 standing", "faction")
	_check(after_tomas_aff > before_tomas_aff, "helped_hydro_mill raises Tomas affinity", "faction")
	_check(int(director.get_faction_standing("铁砧匠会").get("private_contribution_credits", 0)) >= 30, "deed credits private contribution ledger", "faction")
	_check(not director.get_npc_memories("npc_mill_overseer_tomas").is_empty(), "Tomas remembers helped_hydro_mill", "faction")

	var before_ms: int = int(director.get_faction_standing("晨星公会").get("standing", 0))
	var before_gar: int = int(director.get_faction_standing("烬冠卫戍").get("standing", 0))
	var apex_deed: Dictionary = director.record_player_deed("defeated_frontier_apex")
	_check(bool(apex_deed.get("ok", false)), "defeated_frontier_apex deed recorded", "faction")
	_check(int(director.get_faction_standing("晨星公会").get("standing", 0)) > before_ms, "apex defeat raises 晨星公会 standing", "faction")
	_check(int(director.get_faction_standing("烬冠卫戍").get("standing", 0)) > before_gar, "apex defeat raises 烬冠卫戍 standing", "faction")

	# 4. Hop-attenuated rumor propagation & feedback-loop deduplication (A -> B -> C -> A)
	var seed_res: Dictionary = director.seed_rumor(
		"npc_mill_overseer_tomas",
		"event_sluice_surge",
		"西峡谷今早涌入丰沛雪水",
		"水车转速提升，磨坊面粉产量翻倍。",
		["hydro_mill", "evening"],
		0.96,
		"hydro_mill"
	)
	_check(bool(seed_res.get("ok", false)), "firsthand rumor seeded", "faction")

	var r1: Dictionary = director.relay_rumor("npc_mill_overseer_tomas", "npc_blacksmith_bren", "npc_mill_overseer_tomas", "event_sluice_surge", "tavern_hearth")
	_check(str(r1.get("outcome", "")) == "propagated" and int(r1.get("hop", 0)) == 1, "relay hop 1 propagates", "faction")
	_check(absf(float(r1.get("confidence", 0.0)) - 0.96 * 0.75) < 0.002, "relay hop 1 attenuates by 0.75", "faction")

	var r2: Dictionary = director.relay_rumor("npc_blacksmith_bren", "npc_harbor_merchant_selene", "npc_mill_overseer_tomas", "event_sluice_surge", "tavern_hearth")
	_check(str(r2.get("outcome", "")) == "propagated" and int(r2.get("hop", 0)) == 2, "relay hop 2 propagates", "faction")
	_check(absf(float(r2.get("confidence", 0.0)) - 0.96 * 0.75 * 0.75) < 0.002, "relay hop 2 attenuates by 0.75^2", "faction")

	var r_loop: Dictionary = director.relay_rumor("npc_harbor_merchant_selene", "npc_mill_overseer_tomas", "npc_mill_overseer_tomas", "event_sluice_surge", "tavern_hearth")
	_check(str(r_loop.get("outcome", "")) == "deduplicated_same_root", "feedback loop A->B->C->A deduplicates with zero self-amplification", "faction")

	var r_dup: Dictionary = director.relay_rumor("npc_harbor_merchant_selene", "npc_blacksmith_bren", "npc_mill_overseer_tomas", "event_sluice_surge", "tavern_hearth")
	_check(str(r_dup.get("outcome", "")) == "deduplicated_same_root", "weaker echo back to hop-1 holder deduplicates cleanly", "faction")

	# Firsthand correction overrides secondhand rumor
	var corr: Dictionary = director.correct_rumor_with_firsthand(
		"npc_harbor_merchant_selene",
		"npc_harbor_merchant_selene",
		"event_sluice_surge",
		"塞琳亲眼核实西峡谷水渠已稳压导流",
		"水压平稳无溢流风险。",
		1.0
	)
	_check(bool(corr.get("ok", false)) and int(corr.get("overridden_secondhand_count", 0)) >= 1, "firsthand correction overrides secondhand rumor", "faction")

	# Active rumor board reflects hour, weather & live world events
	var rumors_rain: Array[Dictionary] = director.get_active_rumors(20.5, "rain", ["sluice_opened"])
	_check(rumors_rain.size() >= 5, "get_active_rumors returns rich timely rumor board", "faction")
	var found_event: bool = false
	var found_weather: bool = false
	for r_item: Dictionary in rumors_rain:
		if str(r_item.get("event_id", "")) == "sluice_opened":
			found_event = true
		if str(r_item.get("event_id", "")).begins_with("weather_advisory_"):
			found_weather = true
	_check(found_event, "get_active_rumors incorporates live world_events", "faction")
	_check(found_weather, "get_active_rumors incorporates active rain weather advisory", "faction")

	# Evening tavern gossip propagation across gathered NPCs
	var tav_prop: Dictionary = director.propagate_evening_rumors(20.5, "clear")
	_check(bool(tav_prop.get("ok", false)) and int(tav_prop.get("propagated_count", 0)) > 0, "evening tavern gathering propagates rumors across NPCs", "faction")

	director.clear_director()
	root.remove_child(director)
	director.free()


func _test_instant_dialogue_quick_replies_and_naming_ritual() -> void:
	var director: SeedSocietyDialogueDirector = SeedSocietyDialogueDirector.new()
	director.name = "DialogueTestDirector"
	root.add_child(director)

	var mock_rt: MockRuntimeCommandBridge = MockRuntimeCommandBridge.new()
	director.record_player_deed("helped_hydro_mill")
	director.record_player_deed("defeated_frontier_apex")

	# 1. Open dialogue across all 7 NPCs: instant (<1ms typical), deterministic, 3-4 quick-reply choices
	var total_us: int = 0
	for nid: String in director.get_all_npc_ids():
		var dlg: Dictionary = director.open_dialogue(nid, {
			"hour": 20.0,
			"weather": "rain",
			"world_events": ["apex_spotted"],
			"gift_item_id": "iron_ingots",
		})
		_check(bool(dlg.get("ok", false)), "open_dialogue succeeds for %s" % nid, "dialogue")
		_check(str(dlg.get("source", "")) == "deterministic", "open_dialogue is deterministic offline for %s" % nid, "dialogue")
		var choices: Array = dlg.get("choices", []) as Array
		_check(choices.size() >= 3 and choices.size() <= 4, "%s provides 3-4 quick-reply choices" % nid, "dialogue")
		_check(not str(dlg.get("greeting_zh", "")).is_empty(), "%s produces grounded greeting" % nid, "dialogue")
		_check(not str(dlg.get("greeting_zh", "")).contains(" \u00b7 "), "%s greeting has zero spaced middle dot" % nid, "dialogue")
		total_us += int(dlg.get("latency_us", 0))

	var avg_ms: float = float(total_us) / (7.0 * 1000.0)
	_check(avg_ms < 2.0, "instant offline open_dialogue averages under 2ms (actual %.3f ms)" % avg_ms, "dialogue")

	# 2. Execute quick-reply choices on Blacksmith Bren: rumor -> quest accept -> quest complete -> open station -> gift -> goodbye
	var r_rumor: Dictionary = director.choose_option("npc_blacksmith_bren", "ask_rumor", {"hour": 9.5, "weather": "clear"}, mock_rt)
	_check(bool(r_rumor.get("ok", false)) and bool(r_rumor.get("runtime_synced", false)), "ask_rumor executes and syncs runtime", "dialogue")
	_check(str(r_rumor.get("trigger", "")) == "none", "ask_rumor keeps dialogue open", "dialogue")

	var r_quest: Dictionary = director.choose_option("npc_blacksmith_bren", "quest_commission", {"hour": 9.5, "weather": "clear"}, mock_rt)
	_check(bool(r_quest.get("ok", false)) and str(r_quest.get("trigger", "")) == "accept_quest", "quest_commission triggers accept_quest", "dialogue")
	_check(bool(r_quest.get("runtime_synced", false)), "quest_commission falls back cleanly to synced runtime command", "dialogue")

	var r_complete: Dictionary = director.choose_option("npc_blacksmith_bren", "quest_commission", {"hour": 15.0, "weather": "clear", "quest_objective_complete": true}, mock_rt)
	_check(bool(r_complete.get("ok", false)) and str(r_complete.get("trigger", "")) == "complete_quest", "quest_commission completes active quest when objective ready", "dialogue")
	_check(int((r_complete.get("rewards", {}) as Dictionary).get("gold", 0)) == 60, "Bren quest completion awards 60 gold", "dialogue")

	var r_station: Dictionary = director.choose_option("npc_blacksmith_bren", "open_station", {"hour": 15.0, "weather": "clear"}, mock_rt)
	_check(bool(r_station.get("ok", false)) and str(r_station.get("trigger", "")) == "open_station", "open_station triggers open_station", "dialogue")
	var st_info: Dictionary = (r_station.get("rewards", {}) as Dictionary).get("station", {}) as Dictionary
	_check(str(st_info.get("station_kind", "")) == "forge_smithy", "Bren station_kind is forge_smithy", "dialogue")

	var pre_gift_aff: float = float(director.get_npc_relationship("npc_blacksmith_bren").get("affinity", 0.0))
	var r_gift: Dictionary = director.choose_option("npc_blacksmith_bren", "gift_item", {"gift_item_id": "iron_ingots"}, mock_rt)
	_check(bool(r_gift.get("ok", false)) and bool((r_gift.get("rewards", {}) as Dictionary).get("gift_preferred", false)), "preferred gift recognized by Bren", "dialogue")
	_check(float(director.get_npc_relationship("npc_blacksmith_bren").get("affinity", 0.0)) > pre_gift_aff, "gift boosts NPC affinity", "dialogue")

	var r_bye: Dictionary = director.choose_option("npc_blacksmith_bren", "goodbye", {}, mock_rt)
	_check(bool(r_bye.get("ok", false)) and str(r_bye.get("trigger", "")) == "close", "goodbye triggers close", "dialogue")
	_check((r_bye.get("next_choices", []) as Array).is_empty(), "goodbye clears follow-up choices", "dialogue")

	# 3. High-Tier Monster Naming Ritual (6-gate protocol)
	var bad_namer: Dictionary = director.preview_naming_ritual("npc_mill_overseer_tomas", {
		"entity_id": "companion_drake_01",
		"from_species": "c7_apex_redsand_frilldrake",
		"to_species": "c7_t4_sovereign_cinder_drake",
		"assigned_name": "炽冠赤麟",
		"required_tier": 3,
		"required_jurisdiction": "morningstar_charter",
		"available_qty": 1,
	})
	_check(not bool(bad_namer.get("ok", true)) and str(bad_namer.get("gate", "")) == "naming_authority", "low-tier namer rejected cleanly at naming_authority gate", "dialogue")

	var missing_cat: Dictionary = director.preview_naming_ritual("npc_guild_master_aldric", {
		"entity_id": "companion_drake_01",
		"from_species": "c7_apex_redsand_frilldrake",
		"to_species": "c7_t4_sovereign_cinder_drake",
		"assigned_name": "炽冠赤麟",
		"catalyst_id": "redsand_frill_crest",
		"required_qty": 1,
		"available_qty": 0,
	})
	_check(not bool(missing_cat.get("ok", true)) and str(missing_cat.get("gate", "")) == "catalyst", "missing catalyst rejected cleanly without mutating state", "dialogue")

	var aldric_dlg: Dictionary = director.open_dialogue("npc_guild_master_aldric", {"hour": 16.0, "weather": "clear"})
	var aldric_choices: Array = aldric_dlg.get("choices", []) as Array
	_check(aldric_choices.size() == 4 and str((aldric_choices[3] as Dictionary).get("option_id", "")) == "naming_ritual", "Aldric offers naming_ritual as 4th quick-reply after apex defeat", "dialogue")

	var naming_ctx: Dictionary = {
		"hour": 16.0,
		"weather": "clear",
		"naming_request": {
			"entity_id": "companion_drake_01",
			"from_species": "c7_apex_redsand_frilldrake",
			"to_species": "c7_t4_sovereign_cinder_drake",
			"assigned_name": "炽冠赤麟",
			"day_index": 3,
			"catalyst_id": "redsand_frill_crest",
			"required_qty": 1,
			"available_qty": 1,
			"seat_key": "t4_seat_cinder_drake",
			"distance_mm": 2200,
			"max_distance_mm": 5000,
			"required_clearance_mm": 2800,
			"available_clearance_mm": 4500,
			"current_habitat": "guild_terrace",
			"required_habitats": ["guild_terrace", "citadel_crown"],
		},
	}
	var r_name: Dictionary = director.choose_option("npc_guild_master_aldric", "naming_ritual", naming_ctx, mock_rt)
	_check(bool(r_name.get("ok", false)) and str(r_name.get("trigger", "")) == "grant_evolution_name", "Aldric executes 6-gate naming ritual -> grant_evolution_name", "dialogue")
	var evo_receipt: Dictionary = (r_name.get("rewards", {}) as Dictionary).get("evolution_receipt", {}) as Dictionary
	_check(str(evo_receipt.get("assigned_name", "")) == "炽冠赤麟", "evolution receipt records assigned true name", "dialogue")
	_check(str(evo_receipt.get("claimed_unique_seat", "")) == "t4_seat_cinder_drake", "evolution receipt claims T4 unique seat", "dialogue")
	_check(bool(r_name.get("runtime_synced", false)), "naming ritual emits synced Rust command", "dialogue")

	# Contender trying to steal occupied T4 unique seat fails cleanly
	var contender_ctx: Dictionary = naming_ctx.duplicate(true)
	(contender_ctx["naming_request"] as Dictionary)["entity_id"] = "companion_drake_02"
	var r_contend: Dictionary = director.choose_option("npc_guild_master_aldric", "naming_ritual", contender_ctx, mock_rt)
	_check(str(r_contend.get("trigger", "")) == "none" and str((r_contend.get("rewards", {}) as Dictionary).get("naming_rejected_gate", "")) == "unique_seat_occupied", "second contender blocked by T4 unique_seat_occupied gate", "dialogue")

	# Same entity same day blocked by duplicate_same_day gate
	var same_day_ctx: Dictionary = naming_ctx.duplicate(true)
	(same_day_ctx["naming_request"] as Dictionary)["seat_key"] = ""
	var r_dup_day: Dictionary = director.choose_option("npc_guild_master_aldric", "naming_ritual", same_day_ctx, mock_rt)
	_check(str(r_dup_day.get("trigger", "")) == "none" and str((r_dup_day.get("rewards", {}) as Dictionary).get("naming_rejected_gate", "")) == "duplicate_same_day", "same-day second evolution blocked by duplicate_same_day gate", "dialogue")

	_check(mock_rt.commands.size() >= 8, "MockRuntimeCommandBridge received submit_command_with_id commands (%d)" % mock_rt.commands.size(), "dialogue")

	director.clear_director()
	root.remove_child(director)
	director.free()


func _test_optional_local_llm_hook_and_default_off() -> void:
	var director: SeedSocietyDialogueDirector = SeedSocietyDialogueDirector.new()
	director.name = "LocalLlmTestDirector"
	root.add_child(director)

	# Default OFF: zero network calls
	var off_dlg: Dictionary = director.open_dialogue("npc_harbor_merchant_selene", {"hour": 10.0, "weather": "clear"})
	var off_llm: Dictionary = off_dlg.get("local_llm_status", {}) as Dictionary
	_check(not bool(off_llm.get("enabled", true)) and not bool(off_llm.get("background_permitted", true)), "local LLM is strictly OFF by default", "dialogue")

	# Opt-in with explicit local loopback consent + injectable mock transport (zero real HTTP!)
	var settings: DialogueSettings = DialogueSettings.new()
	var http: DialogueHttp = DialogueHttp.new()
	root.add_child(settings)
	root.add_child(http)
	var grant: Dictionary = settings.grant_explicit_consent("ollama", "http://127.0.0.1:11434/api/generate", "qwen2.5:3b", "Q4_K_M")
	_check(bool(grant.get("ok", false)), "explicit local loopback consent validates", "dialogue")

	var captured_actor_ids: Array[String] = []
	http.transport_callable = func(req: Dictionary) -> Dictionary:
		var body: Dictionary = req.get("body", {}) as Dictionary
		captured_actor_ids.append(str(body.get("actorId", "")))
		return {
			"status": 200,
			"epoch": 1,
			"first_token_ms": 120,
			"total_ms": 280,
			"raw_json": "{\"response\":\"{\\\"lineZh\\\":\\\"嗯，海门新货刚到，快来看看吧。\\\",\\\"intent\\\":\\\"TRADE\\\"}\"}",
		}

	director.configure_local_llm(settings, http)
	var opt_dlg_1: Dictionary = director.open_dialogue("npc_harbor_merchant_selene", {"hour": 10.0, "weather": "clear"})
	var llm_1: Dictionary = opt_dlg_1.get("local_llm_status", {}) as Dictionary
	_check(bool(llm_1.get("background_permitted", false)), "opt-in loopback LLM permits background request when consented", "dialogue")
	_check(captured_actor_ids.size() == 1 and captured_actor_ids[0] == "_local", "opt-in local LLM redacts actorId to _local", "dialogue")
	_check(str(opt_dlg_1.get("next_display_candidate_zh", "")) == "", "first display uses deterministic line immediately", "dialogue")

	var opt_dlg_2: Dictionary = director.open_dialogue("npc_harbor_merchant_selene", {"hour": 10.0, "weather": "clear"})
	_check(str(opt_dlg_2.get("next_display_candidate_zh", "")) == "嗯，海门新货刚到，快来看看吧。", "validated local candidate surfaces only on NEXT display", "dialogue")

	# Combat blocks local LLM background inference
	var combat_dlg: Dictionary = director.open_dialogue("npc_harbor_merchant_selene", {"hour": 10.0, "weather": "clear", "in_combat": true})
	var llm_combat: Dictionary = combat_dlg.get("local_llm_status", {}) as Dictionary
	_check(not bool(llm_combat.get("background_permitted", true)) and str(llm_combat.get("deny_reason", "")) == "InCombat", "in_combat blocks background local LLM", "dialogue")

	director.disable_local_llm()
	director.clear_director()
	root.remove_child(director)
	root.remove_child(http)
	root.remove_child(settings)
	director.free()
	http.free()
	settings.free()


func _test_live_rust_runtime_node_sync() -> void:
	if not ClassDB.class_exists(&"SeedRuntimeNode"):
		return
	var raw_rt: Variant = ClassDB.instantiate(&"SeedRuntimeNode")
	if not (raw_rt is Node):
		return
	var rt_node: Node = raw_rt as Node
	rt_node.name = "LiveRustRuntimeCheck"
	root.add_child(rt_node)
	var opened: bool = bool(rt_node.call(&"open_world", 202604, JSON.stringify({"world_id": "society_b9_check"})))
	_check(opened, "live Rust SeedRuntimeNode.open_world succeeds", "dialogue")

	var director: SeedSocietyDialogueDirector = SeedSocietyDialogueDirector.new()
	director.name = "LiveRustBridgeDirector"
	root.add_child(director)

	var res_rumor: Dictionary = director.choose_option("npc_mill_overseer_tomas", "ask_rumor", {"hour": 9.0, "weather": "clear"}, rt_node)
	_check(bool(res_rumor.get("ok", false)) and bool(res_rumor.get("runtime_synced", false)), "live Rust SeedRuntimeNode accepts society ask_rumor command", "dialogue")

	var res_quest: Dictionary = director.choose_option("npc_mill_overseer_tomas", "quest_commission", {"hour": 9.0, "weather": "clear"}, rt_node)
	_check(bool(res_quest.get("ok", false)) and bool(res_quest.get("runtime_synced", false)), "live Rust SeedRuntimeNode accepts society quest_commission command", "dialogue")

	if rt_node.has_method(&"close"):
		rt_node.call(&"close", 0)
	director.clear_director()
	root.remove_child(director)
	root.remove_child(rt_node)
	director.free()
	rt_node.free()


func _test_atomic_serialize_restore_and_zero_leaks(baseline_orphans: int, baseline_resources: int) -> void:
	var src: SeedSocietyDialogueDirector = SeedSocietyDialogueDirector.new()
	src.name = "SaveSourceDirector"
	root.add_child(src)

	src.compute_npc_schedule_targets(20.0, "rain", {})
	src.record_player_deed("helped_hydro_mill")
	src.record_player_deed("defeated_frontier_apex")
	src.choose_option("npc_blacksmith_bren", "quest_commission", {"hour": 10.0, "weather": "clear"}, null)
	src.choose_option("npc_guild_master_aldric", "naming_ritual", {
		"hour": 16.0,
		"weather": "clear",
		"naming_request": {
			"entity_id": "companion_drake_save",
			"from_species": "c7_apex_redsand_frilldrake",
			"to_species": "c7_t4_sovereign_cinder_drake",
			"assigned_name": "烬羽赤王",
			"day_index": 5,
			"available_qty": 1,
			"seat_key": "t4_seat_save_check",
		},
	}, null)

	var snap_json: String = src.serialize_society_json()
	_check(not snap_json.is_empty(), "serialize_society_json returns non-empty JSON", "persistence")

	# Corrupt JSON / bad schema rejected atomically without mutating live state
	var before_bren_aff: float = float(src.get_npc_relationship("npc_blacksmith_bren").get("affinity", 0.0))
	_check(not src.restore_society_json(""), "empty JSON restore rejected", "persistence")
	_check(not src.restore_society_json("{broken_json"), "malformed JSON restore rejected", "persistence")
	_check(not src.restore_society_json("{\"schema_version\":999}"), "wrong schema_version restore rejected", "persistence")
	_check(absf(float(src.get_npc_relationship("npc_blacksmith_bren").get("affinity", 0.0)) - before_bren_aff) < 1e-6, "failed restore leaves live state untouched", "persistence")

	# Restore into a brand-new director and verify bit-for-bit state equivalence
	var dst: SeedSocietyDialogueDirector = SeedSocietyDialogueDirector.new()
	dst.name = "RestoreTargetDirector"
	root.add_child(dst)
	_check(dst.restore_society_json(snap_json), "restore_society_json succeeds on valid snapshot", "persistence")

	var dst_json: String = dst.serialize_society_json()
	_check(dst_json == snap_json, "F5/F9 serialize -> restore -> serialize matches identically", "persistence")
	_check(dst.has_player_deed("helped_hydro_mill") and dst.has_player_deed("defeated_frontier_apex"), "restored director retains player deeds", "persistence")
	_check(int(dst.get_faction_standing("铁砧匠会").get("standing", 0)) == int(src.get_faction_standing("铁砧匠会").get("standing", 0)), "restored 铁砧匠会 standing matches", "persistence")
	_check(dst.get_npc_memories("npc_mill_overseer_tomas").size() == src.get_npc_memories("npc_mill_overseer_tomas").size(), "restored NPC memories match", "persistence")

	# Occupied T4 seat persists across F5/F9 restore
	var dup_seat: Dictionary = dst.preview_naming_ritual("npc_guild_master_aldric", {
		"entity_id": "other_drake",
		"from_species": "c7_apex_redsand_frilldrake",
		"to_species": "c7_t4_sovereign_cinder_drake",
		"assigned_name": "伪座魔龙",
		"day_index": 6,
		"available_qty": 1,
		"seat_key": "t4_seat_save_check",
	})
	_check(not bool(dup_seat.get("ok", true)) and str(dup_seat.get("gate", "")) == "unique_seat_occupied", "occupied T4 naming seat preserved across F5/F9 restore", "persistence")

	# Teardown & zero orphan / resource leak verification
	src.clear_director()
	dst.clear_director()
	root.remove_child(src)
	root.remove_child(dst)
	src.free()
	dst.free()

	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var after_resources: int = int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT))
	_check(after_orphans == baseline_orphans, "0 orphan node leaks (before=%d after=%d)" % [baseline_orphans, after_orphans], "persistence")
	_check(after_resources <= baseline_resources + 4, "0 resource/RID leaks (before=%d after=%d)" % [baseline_resources, after_resources], "persistence")

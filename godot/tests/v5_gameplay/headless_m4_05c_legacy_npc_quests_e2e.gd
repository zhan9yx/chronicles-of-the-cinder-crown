extends SceneTree

## M4-05C Legacy NPC Quest Offers Authoritative Graph Migration E2E Suite (Headless Godot 4.7)
##
## Boots live SeedWorldMain (with native Rust GDExtension: SeedQuestRuntimeNode,
## SeedRuntimeNode, SeedSaveNode) and verifies all 7 migrated capital NPC quests
## in res://data/legacy_npc_quests_v1.json through both WorldQuestService and
## WorldSocietyService / SeedSocietyDialogueDirector:
##   - All 7 quests discovered, accepted, stage-transitioned, and resolved via
##     authoritative Rust SeedQuestRuntimeNode (73/73 total desktop graph quests)
##   - All 14 reachable endings (7 primary + 7 alternate) AND all 7 failure
##     consequences = 21/21 verified terminal outcomes
##   - Live copper, RPG XP, faction standing, NPC relationship & memory sync
##     with zero double-crediting and strict idempotency
##   - F5/F9 quick_save + quick_load roundtrip across completed, failed, and
##     mid-stage active quests + post-reload idempotency
##   - Clean teardown with orphan_delta == 0, node_delta == 0, rid_delta == 0

const WORLD_MAIN_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const WORLD_SEED: int = 20261225
const HERO_ACTOR_ID: int = 301

const EXPECTED_LEGACY_NPC_QUEST_IDS: Array[String] = [
	"quest_citadel_beacon_check",
	"quest_frontier_wilds_bounty",
	"quest_harbor_customs_manifest",
	"quest_harbor_night_lanterns",
	"quest_hydro_quench_sample",
	"quest_market_patrol_report",
	"quest_sluice_waterwheel_test",
]

var _checks: int = 0
var _failures: Array[String] = []
var _sections: Dictionary = {}
var _current_section: String = "boot"
var _section_passed: int = 0
var _section_total: int = 0

var _walked_quests: int = 0
var _walked_endings: int = 0
var _walked_failures: int = 0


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
		push_error("M4-05C FAIL: " + full_msg)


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


func _has_offer(reply: Dictionary, quest_id: String) -> bool:
	for raw: Variant in (reply.get("offers", []) as Array):
		if raw is Dictionary and str((raw as Dictionary).get("quest_id", "")) == quest_id:
			return true
	return false


func _has_ending(endings_reply: Dictionary, quest_id: String, ending_id: String) -> bool:
	for raw: Variant in (endings_reply.get("endings", []) as Array):
		if raw is Dictionary:
			var e: Dictionary = raw as Dictionary
			if str(e.get("quest_id", "")) == quest_id and str(e.get("ending_id", "")) == ending_id:
				return true
	return false


func _find_stage(q: Dictionary, stage_id: String) -> Dictionary:
	for raw: Variant in (q.get("stages", []) as Array):
		if raw is Dictionary and str((raw as Dictionary).get("id", "")) == stage_id:
			return raw as Dictionary
	return {}


func _reset_world_legacy_npc_state(world: SeedWorldMain, qs: WorldQuestService, soc: WorldSocietyService) -> void:
	qs.reset_legacy_npc_quest_runtime()
	if soc._society_director != null and is_instance_valid(soc._society_director):
		soc._society_director.call("reset_society")
		soc._society_director.call("bind_quest_service", qs)


func _verify_section_1_boot_and_manifest(world: SeedWorldMain) -> void:
	_begin_section("legacy_npc_boot_and_manifest")
	var qs: WorldQuestService = world.get_quest_service()
	var soc: WorldSocietyService = world.get_society_service()
	_check(qs != null, "WorldQuestService active in SeedWorldMain")
	_check(soc != null, "WorldSocietyService active in SeedWorldMain")
	_check(qs.has_native_legacy_npc_quest_runtime(), "Native SeedLegacyNpcQuestRuntimeNode active")
	_check(qs.has_legacy_npc_quests(), "Migrated legacy NPC quests loaded from res://data/legacy_npc_quests_v1.json")

	var counts: Dictionary = qs.get_all_loaded_quest_counts()
	_check(int(counts.get("default_quests", 0)) == 13, "Primary runtime hosts 13 full-world quests")
	_check(int(counts.get("authored_quests", 0)) == 49, "Authored runtime hosts 49 authored quests")
	_check(int(counts.get("total_service_quests", 0)) == 62, "Backward-compatible total_service_quests == 62")
	_check(int(counts.get("legacy_npc_quests", 0)) == 7, "Legacy NPC runtime hosts 7 migrated capital NPC quests")
	_check(int(counts.get("total_desktop_service_quests", 0)) == 69, "WorldQuestService hosts 69 quests (+4 Deepwell = 73/73)")

	var sum_wrap: Dictionary = qs.get_legacy_npc_quest_summary()
	var s: Dictionary = sum_wrap.get("summary", {}) as Dictionary
	_check(bool(sum_wrap.get("ok", false)), "Legacy NPC quest summary ok")
	_check(str(sum_wrap.get("content_digest_sha256", "")).length() == 64, "Bundle content SHA-256 digest is 64 hex chars")
	_check(str(sum_wrap.get("native_digest", "")).length() == 64, "Native Rust compiled story digest is 64 hex chars")
	_check(int(s.get("quest_count", 0)) == 7, "Summary declares 7 quests")
	_check(int(s.get("ending_count", 0)) == 14, "Summary declares 14 reachable endings")
	_check(int(s.get("failure_outcome_count", 0)) == 7, "Summary declares 7 failure outcomes")
	_check(int(s.get("total_terminal_outcomes", 0)) == 21, "Summary declares 21 total terminal outcomes")
	_check(int(s.get("stage_rule_count", 0)) == 28, "Summary declares 28 stage event rules")
	_check(int(s.get("unique_reward_count", 0)) == 14, "Summary declares 14 unique rewards")

	var loaded_ids: PackedStringArray = qs.get_legacy_npc_quest_ids()
	_check(loaded_ids.size() == 7, "Enumerated all 7 migrated NPC quest IDs")
	for qid: String in EXPECTED_LEGACY_NPC_QUEST_IDS:
		_check(loaded_ids.has(qid), "Migrated bundle contains %s" % qid)

	_check(soc._society_director != null and is_instance_valid(soc._society_director), "SeedSocietyDialogueDirector active")
	_check(bool(soc._society_director.call("has_authoritative_quest_graph")), "SeedSocietyDialogueDirector bound to authoritative WorldQuestService graph")

	# Discover every quest via native Rust discover_offers using its owning NPC
	for qid: String in EXPECTED_LEGACY_NPC_QUEST_IDS:
		var q: Dictionary = qs.get_legacy_npc_quest_spec(qid)
		var npc_id: String = str(q.get("npc_id", ""))
		var disc: Dictionary = qs.discover_legacy_npc_quests(HERO_ACTOR_ID, npc_id, 100)
		_check(bool(disc.get("ok", false)) and _has_offer(disc, qid), "Native discover_offers surfaces %s for %s" % [qid, npc_id])
		_check(qs.get_legacy_npc_quest_id_for_actor(npc_id) == qid, "Actor lookup maps %s -> %s" % [npc_id, qid])

	_end_section()


func _verify_section_2_all_7_quests_all_21_outcomes(world: SeedWorldMain) -> void:
	_begin_section("all_7_quests_all_21_terminal_outcomes")
	var qs: WorldQuestService = world.get_quest_service()
	var soc: WorldSocietyService = world.get_society_service()

	for qid: String in EXPECTED_LEGACY_NPC_QUEST_IDS:
		var q: Dictionary = qs.get_legacy_npc_quest_spec(qid)
		var npc_id: String = str(q.get("npc_id", ""))
		var faction_id: String = str(q.get("faction_id", ""))
		var start_stage: String = str(q.get("start_stage", ""))
		var verify_stage: String = str(q.get("verify_stage", ""))
		var primary_end: String = str(q.get("primary_ending", ""))
		var alt_end: String = str(q.get("alternate_ending", ""))

		# --- Outcome A & B: Primary and Alternate terminal endings ---
		for outcome_mode: String in ["primary", "alternate"]:
			_reset_world_legacy_npc_state(world, qs, soc)
			var target_end: String = primary_end if outcome_mode == "primary" else alt_end
			var end_stage: Dictionary = _find_stage(q, target_end)
			var expected_gold: int = int(end_stage.get("gold", 0))
			var expected_xp: int = int(end_stage.get("xp", 0))
			var expected_reward_id: String = str(end_stage.get("reward_id", ""))
			var expected_flag: String = str(end_stage.get("unlock_flag", ""))
			var expected_fdelta: int = int(end_stage.get("faction_delta", 0))

			var rel_before: Dictionary = soc._society_director.call("get_npc_relationship", npc_id) as Dictionary
			var fac_before: Dictionary = soc._society_director.call("get_faction_standing", faction_id) as Dictionary
			var copper_before: int = int(world._inventory.get("copper", 0))

			# 1. Accept via living dialogue -> authoritative Rust graph
			var acc: Dictionary = soc.choose_society_dialogue_option(npc_id, "quest_commission", {
				"actor_id": HERO_ACTOR_ID,
				"tick": 120,
			})
			_check(bool(acc.get("ok", false)) and str(acc.get("trigger", "")) == "accept_quest",
				"%s (%s): dialogue accept triggers accept_quest" % [qid, outcome_mode])
			var st_acc: Dictionary = qs.get_legacy_npc_quest_state(qid)
			_check(str(st_acc.get("state", "")) == "active" and str(st_acc.get("current_stage", "")) == start_stage,
				"%s (%s): native Rust graph enters start_stage %s" % [qid, outcome_mode, start_stage])

			# 2. Progress check before completion stays active with 0 gold
			var prog: Dictionary = soc.choose_society_dialogue_option(npc_id, "quest_commission", {
				"actor_id": HERO_ACTOR_ID,
				"tick": 130,
			})
			_check(bool(prog.get("ok", false)) and str(prog.get("trigger", "")) == "none",
				"%s (%s): progress check keeps quest active" % [qid, outcome_mode])
			_check(int(world._inventory.get("copper", -1)) == copper_before,
				"%s (%s): progress check credits 0 copper" % [qid, outcome_mode])

			# 3. Stage transition start_stage -> verify_stage via authentic world event
			var adv: Dictionary = soc.choose_society_dialogue_option(npc_id, "quest_commission", {
				"actor_id": HERO_ACTOR_ID,
				"tick": 150,
				"quest_stage_advance": true,
			})
			_check(bool(adv.get("ok", false)) and str(adv.get("trigger", "")) == "advance_quest",
				"%s (%s): stage advance triggers advance_quest" % [qid, outcome_mode])
			var st_mid: Dictionary = qs.get_legacy_npc_quest_state(qid)
			_check(str(st_mid.get("current_stage", "")) == verify_stage,
				"%s (%s): native Rust graph advances %s -> %s" % [qid, outcome_mode, start_stage, verify_stage])

			# 4. Complete terminal ending via dialogue turn-in
			var comp: Dictionary = soc.choose_society_dialogue_option(npc_id, "quest_commission", {
				"actor_id": HERO_ACTOR_ID,
				"tick": 180,
				"quest_objective_complete": true,
				"quest_outcome": outcome_mode,
			})
			var comp_rw: Dictionary = comp.get("rewards", {}) as Dictionary
			_check(bool(comp.get("ok", false)) and str(comp.get("trigger", "")) == "complete_quest",
				"%s (%s): turn-in triggers complete_quest" % [qid, outcome_mode])
			_check(str(comp_rw.get("ending_id", "")) == target_end,
				"%s (%s): records exact ending %s (got %s)" % [qid, outcome_mode, target_end, str(comp_rw.get("ending_id", ""))])
			_check(str(comp_rw.get("reward_id", "")) == expected_reward_id,
				"%s (%s): awards exact reward %s" % [qid, outcome_mode, expected_reward_id])
			_check(int(comp_rw.get("gold", -1)) == expected_gold and expected_gold > 0,
				"%s (%s): pays exact gold %d" % [qid, outcome_mode, expected_gold])
			_check(int(comp_rw.get("xp", -1)) == expected_xp and expected_xp > 0,
				"%s (%s): pays exact XP %d" % [qid, outcome_mode, expected_xp])
			_check(int(world._inventory.get("copper", -1)) == copper_before + expected_gold,
				"%s (%s): live copper credited ONCE (+%d, no double-credit)" % [qid, outcome_mode, expected_gold])
			_check(_has_ending(qs.get_legacy_npc_completed_endings(), qid, target_end),
				"%s (%s): native Rust completed_endings records %s" % [qid, outcome_mode, target_end])

			var aft: Dictionary = qs.get_legacy_npc_aftermath_summary()
			_check((aft.get("unlock_flags", []) as Array).has(expected_flag),
				"%s (%s): unlock flag %s recorded" % [qid, outcome_mode, expected_flag])

			var rel_after: Dictionary = soc._society_director.call("get_npc_relationship", npc_id) as Dictionary
			var fac_after: Dictionary = soc._society_director.call("get_faction_standing", faction_id) as Dictionary
			_check(float(rel_after.get("affinity", 0.0)) > float(rel_before.get("affinity", 0.0)),
				"%s (%s): NPC affinity increased" % [qid, outcome_mode])
			_check(int(rel_after.get("quests_completed", 0)) == int(rel_before.get("quests_completed", 0)) + 1,
				"%s (%s): NPC quests_completed incremented" % [qid, outcome_mode])
			_check(int(fac_after.get("standing", 0)) >= int(fac_before.get("standing", 0)) + expected_fdelta,
				"%s (%s): faction standing increased by at least +%d" % [qid, outcome_mode, expected_fdelta])

			# 5. Strict idempotency on replay & repeat dialogue
			var copper_post: int = int(world._inventory.get("copper", 0))
			var rep_native: Dictionary = qs.replay_legacy_npc_completion_event(HERO_ACTOR_ID, qid, target_end, 190)
			_check(int(rep_native.get("world_gold_credited", -1)) == 0 and int(rep_native.get("world_xp_credited", -1)) == 0,
				"%s (%s): native completion replay credits 0 gold/XP" % [qid, outcome_mode])
			var rep_dlg: Dictionary = soc.choose_society_dialogue_option(npc_id, "quest_commission", {
				"actor_id": HERO_ACTOR_ID,
				"tick": 200,
				"quest_objective_complete": true,
			})
			_check(str(rep_dlg.get("trigger", "")) == "none" and int(world._inventory.get("copper", -1)) == copper_post,
				"%s (%s): repeat dialogue turn-in is strictly idempotent" % [qid, outcome_mode])

			_walked_endings += 1

		# --- Outcome C: Authentic Failure Consequence via is_failure_transition ---
		_reset_world_legacy_npc_state(world, qs, soc)
		var fc: Dictionary = q.get("failure_consequence", {}) as Dictionary
		var expected_reason: String = str(fc.get("reason_code", ""))
		var expected_fail_delta: int = int(fc.get("faction_delta", 0))
		var expected_fail_flag: String = str(fc.get("unlock_flag", ""))
		var copper_pre_fail: int = int(world._inventory.get("copper", 0))

		var acc_f: Dictionary = soc.choose_society_dialogue_option(npc_id, "quest_commission", {
			"actor_id": HERO_ACTOR_ID,
			"tick": 300,
		})
		_check(bool(acc_f.get("ok", false)) and str(acc_f.get("trigger", "")) == "accept_quest",
			"%s (fail): accept succeeds before failure transition" % qid)
		var fac_pre_fail: int = int((soc._society_director.call("get_faction_standing", faction_id) as Dictionary).get("standing", 0))

		var fail_res: Dictionary = soc.choose_society_dialogue_option(npc_id, "quest_commission", {
			"actor_id": HERO_ACTOR_ID,
			"tick": 320,
			"quest_outcome": "fail",
		})
		var fail_rw: Dictionary = fail_res.get("rewards", {}) as Dictionary
		_check(bool(fail_res.get("ok", false)) and str(fail_res.get("trigger", "")) == "fail_quest",
			"%s (fail): dialogue failure triggers fail_quest" % qid)
		_check(int(fail_rw.get("gold", -1)) == 0 and int(fail_rw.get("xp", -1)) == 0 and int(world._inventory.get("copper", -1)) == copper_pre_fail,
			"%s (fail): failure pays 0 gold, 0 XP, leaves live copper unchanged" % qid)
		_check(str(fail_rw.get("reason_code", "")) == expected_reason,
			"%s (fail): failure records reason_code %s" % [qid, expected_reason])

		var st_fail: Dictionary = qs.get_legacy_npc_quest_state(qid)
		_check(str(st_fail.get("state", "")) == "failed" and bool(st_fail.get("failed", false)),
			"%s (fail): native Rust quest state transitions to failed" % qid)

		var aft_fail: Dictionary = qs.get_legacy_npc_aftermath_summary()
		_check((aft_fail.get("unlock_flags", []) as Array).has(expected_fail_flag),
			"%s (fail): failure unlock_flag %s recorded" % [qid, expected_fail_flag])
		var fac_post_fail: int = int((soc._society_director.call("get_faction_standing", faction_id) as Dictionary).get("standing", 0))
		_check(fac_post_fail == fac_pre_fail + expected_fail_delta and expected_fail_delta < 0,
			"%s (fail): faction standing applies negative penalty %d (%d -> %d)" % [qid, expected_fail_delta, fac_pre_fail, fac_post_fail])

		# Failure replay is strictly idempotent (0 extra standing penalty)
		var graph_fail_rep: Dictionary = qs.fail_legacy_npc_quest(HERO_ACTOR_ID, qid, 330, false)
		_check(int(graph_fail_rep.get("delta_count", -1)) == 0,
			"%s (fail): native failure replay emits 0 extra deltas" % qid)
		var dlg_fail_rep: Dictionary = soc.choose_society_dialogue_option(npc_id, "quest_commission", {
			"actor_id": HERO_ACTOR_ID,
			"tick": 340,
			"quest_outcome": "fail",
		})
		_check(str(dlg_fail_rep.get("trigger", "")) == "none",
			"%s (fail): repeat dialogue after failure stays idempotent" % qid)
		var fac_after_rep: int = int((soc._society_director.call("get_faction_standing", faction_id) as Dictionary).get("standing", 0))
		_check(fac_after_rep == fac_post_fail,
			"%s (fail): failure replay causes 0 extra standing loss" % qid)

		_walked_failures += 1
		_walked_quests += 1

	_check(_walked_quests == 7, "Walked all 7/7 migrated capital NPC quests (got %d)" % _walked_quests)
	_check(_walked_endings == 14, "Walked all 14/14 migrated NPC quest endings (got %d)" % _walked_endings)
	_check(_walked_failures == 7, "Walked all 7/7 migrated NPC failure outcomes (got %d)" % _walked_failures)
	_end_section()


func _verify_section_3_f5_f9_save_load(world: SeedWorldMain, tmp_dir: String) -> void:
	_begin_section("f5_f9_save_load_and_idempotency")
	var qs: WorldQuestService = world.get_quest_service()
	var soc: WorldSocietyService = world.get_society_service()
	_reset_world_legacy_npc_state(world, qs, soc)

	# Build a rich mixed state across ALL 7 NPC quests before F5:
	# - 3 primary completions: Bren, Selene, Aldric
	for npc_p: String in ["npc_blacksmith_bren", "npc_harbor_merchant_selene", "npc_guild_master_aldric"]:
		soc.choose_society_dialogue_option(npc_p, "quest_commission", {"actor_id": HERO_ACTOR_ID, "tick": 500})
		soc.choose_society_dialogue_option(npc_p, "quest_commission", {"actor_id": HERO_ACTOR_ID, "tick": 520, "quest_objective_complete": true, "quest_outcome": "primary"})

	# - 2 alternate completions: Tomas, Cass
	for npc_a: String in ["npc_mill_overseer_tomas", "npc_guard_harbor_01"]:
		soc.choose_society_dialogue_option(npc_a, "quest_commission", {"actor_id": HERO_ACTOR_ID, "tick": 540})
		soc.choose_society_dialogue_option(npc_a, "quest_commission", {"actor_id": HERO_ACTOR_ID, "tick": 560, "quest_objective_complete": true, "quest_outcome": "alternate"})

	# - 1 failure: Lin (quest_market_patrol_report)
	soc.choose_society_dialogue_option("npc_guard_market_02", "quest_commission", {"actor_id": HERO_ACTOR_ID, "tick": 580})
	soc.choose_society_dialogue_option("npc_guard_market_02", "quest_commission", {"actor_id": HERO_ACTOR_ID, "tick": 600, "quest_outcome": "fail"})

	# - 1 active mid-stage quest: Raine (quest_citadel_beacon_check advanced to report_citadel_readiness)
	soc.choose_society_dialogue_option("npc_guard_citadel_03", "quest_commission", {"actor_id": HERO_ACTOR_ID, "tick": 620})
	soc.choose_society_dialogue_option("npc_guard_citadel_03", "quest_commission", {"actor_id": HERO_ACTOR_ID, "tick": 640, "quest_stage_advance": true})

	var pre_endings: Dictionary = qs.get_legacy_npc_completed_endings()
	var pre_aft: Dictionary = qs.get_legacy_npc_aftermath_summary()
	var pre_copper: int = int(world._inventory.get("copper", 0))
	var pre_gold: int = int(pre_aft.get("applied_world_gold", 0))
	var pre_xp: int = int(pre_aft.get("applied_world_xp", 0))
	var pre_raine_st: Dictionary = qs.get_legacy_npc_quest_state("quest_citadel_beacon_check")
	_check(int(pre_endings.get("ending_count", 0)) == 5, "Pre-save runtime has 5 completed NPC quests")
	_check((pre_aft.get("failed_quests", {}) as Dictionary).has("quest_market_patrol_report"), "Pre-save runtime has failed quest_market_patrol_report")
	_check(str(pre_raine_st.get("current_stage", "")) == "report_citadel_readiness", "Pre-save quest_citadel_beacon_check active at report_citadel_readiness")
	_check(pre_gold == 60 + 45 + 120 + 38 + 30, "Pre-save gold ledger exact (293, got %d)" % pre_gold)

	# F5 Quick Save
	var save_path: String = tmp_dir.path_join("m4_05c_legacy_npc_quicksave.json")
	var save_res: Dictionary = world.quick_save(save_path)
	_check(bool(save_res.get("ok", false)), "F5 quick_save succeeds with migrated legacy NPC quest state")

	# Wipe live state to prove F9 genuinely restores from disk
	_reset_world_legacy_npc_state(world, qs, soc)
	world._inventory["copper"] = 1
	_check(int(qs.get_legacy_npc_completed_endings().get("ending_count", -1)) == 0, "Live legacy NPC runtime wiped before F9")
	_check(int(qs.get_legacy_npc_active_journal().get("entry_count", -1)) == 0, "Live legacy NPC journal wiped before F9")

	# F9 Quick Load
	var load_res: Dictionary = world.quick_load(save_path)
	_check(bool(load_res.get("ok", false)), "F9 quick_load restores legacy NPC quest save cleanly")

	var post_endings: Dictionary = qs.get_legacy_npc_completed_endings()
	var post_aft: Dictionary = qs.get_legacy_npc_aftermath_summary()
	_check(int(post_endings.get("ending_count", -1)) == 5, "Post-reload 5 completed NPC quests restored")
	_check(_has_ending(post_endings, "quest_hydro_quench_sample", "end_tempered_quench"), "Bren primary ending survives F5/F9")
	_check(_has_ending(post_endings, "quest_harbor_customs_manifest", "end_clean_tariff_clearance"), "Selene primary ending survives F5/F9")
	_check(_has_ending(post_endings, "quest_frontier_wilds_bounty", "end_bounty_full_dossier"), "Aldric primary ending survives F5/F9")
	_check(_has_ending(post_endings, "quest_sluice_waterwheel_test", "end_throttled_safe_flow"), "Tomas alternate ending survives F5/F9")
	_check(_has_ending(post_endings, "quest_harbor_night_lanterns", "end_harbor_quiet_curfew"), "Cass alternate ending survives F5/F9")
	_check((post_aft.get("failed_quests", {}) as Dictionary).has("quest_market_patrol_report"), "Lin failed quest survives F5/F9")
	_check(int(post_aft.get("applied_world_gold", -1)) == pre_gold and int(post_aft.get("applied_world_xp", -1)) == pre_xp,
		"Legacy NPC gold/XP watermarks survive F5/F9 with 0 drift")
	_check((post_aft.get("unlock_flags", []) as Array) == (pre_aft.get("unlock_flags", []) as Array),
		"Legacy NPC unlock flags survive F5/F9 verbatim")
	_check(int(world._inventory.get("copper", -1)) == pre_copper, "Live copper survives F5/F9 with 0 drift")

	# Mid-stage active quest Raine restored cleanly in BOTH WorldQuestService and SeedSocietyDialogueDirector
	var post_raine_st: Dictionary = qs.get_legacy_npc_quest_state("quest_citadel_beacon_check")
	var post_raine_dlg_st: Dictionary = soc._society_director.call("get_npc_quest_state", "npc_guard_citadel_03") as Dictionary
	_check(str(post_raine_st.get("state", "")) == "active" and str(post_raine_st.get("current_stage", "")) == "report_citadel_readiness",
		"Mid-stage quest_citadel_beacon_check restored at report_citadel_readiness")
	_check(str(post_raine_dlg_st.get("state", "")) == "active" and str(post_raine_dlg_st.get("stage", "")) == "report_citadel_readiness",
		"Dialogue director mirrors restored mid-stage quest_citadel_beacon_check")

	# Complete restored Raine quest post-reload -> earns fresh +65 gold / +110 XP
	var raine_fin: Dictionary = soc.choose_society_dialogue_option("npc_guard_citadel_03", "quest_commission", {
		"actor_id": HERO_ACTOR_ID,
		"tick": 700,
		"quest_objective_complete": true,
		"quest_outcome": "primary",
	})
	_check(bool(raine_fin.get("ok", false)) and str(raine_fin.get("trigger", "")) == "complete_quest",
		"Post-reload Raine quest completes cleanly")
	_check(int((raine_fin.get("rewards", {}) as Dictionary).get("gold", 0)) == 65,
		"Post-reload Raine primary ending awards fresh +65 gold")
	_check(int(world._inventory.get("copper", -1)) == pre_copper + 65,
		"Live copper reflects exact +65 post-reload payout")
	_check(int(qs.get_legacy_npc_completed_endings().get("ending_count", 0)) == 6,
		"Post-reload completed endings reaches 6")

	# Post-reload idempotent replay on already-completed Aldric quest -> 0 duplicate gold/XP
	var copper_after_raine: int = int(world._inventory.get("copper", 0))
	var post_rep: Dictionary = qs.replay_legacy_npc_completion_event(HERO_ACTOR_ID, "quest_frontier_wilds_bounty", "end_bounty_full_dossier", 720)
	_check(int(post_rep.get("world_gold_credited", -1)) == 0 and int(post_rep.get("world_xp_credited", -1)) == 0,
		"Post-reload duplicate completion replay credits 0 gold/XP")
	_check(int(world._inventory.get("copper", -1)) == copper_after_raine,
		"Live copper unchanged after post-reload duplicate completion replay")

	# Post-reload failure replay on already-failed Lin quest -> 0 extra deltas
	var fail_rep: Dictionary = qs.fail_legacy_npc_quest(HERO_ACTOR_ID, "quest_market_patrol_report", 730, false)
	_check(int(fail_rep.get("delta_count", -1)) == 0,
		"Post-reload duplicate failure replay emits 0 extra deltas")

	_end_section()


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

	var packed: PackedScene = ResourceLoader.load(WORLD_MAIN_SCENE_PATH) as PackedScene
	if packed == null:
		printerr("FAIL M4-05C: Could not load %s" % WORLD_MAIN_SCENE_PATH)
		quit(1)
		return

	var tmp_dir: String = OS.get_temp_dir().path_join("m4_05c_e2e_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()])
	var qs_path: String = tmp_dir.path_join("quicksave.json")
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

	_verify_section_1_boot_and_manifest(world)
	_verify_section_2_all_7_quests_all_21_outcomes(world)
	_verify_section_3_f5_f9_save_load(world, tmp_dir)

	# Section 4: Clean teardown & leak audit
	_begin_section("teardown_and_leaks")
	world.cleanup()
	var rd_counts: Dictionary = world.get_rd_lifetime_counts()
	_check(int(rd_counts.get("mpm_total", -1)) == 0 and int(rd_counts.get("compositor_total", -1)) == 0,
		"Zero RD lifetime leaks after world.cleanup()")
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

	var total_outcomes: int = _walked_endings + _walked_failures
	if _failures.is_empty():
		print("PASS M4-05C legacy_npc_quests_e2e | checks=%d | quests=%d/7 | endings=%d/14 | failures=%d/7 | outcomes=%d/21 | sections=%s | orphan_delta=%d | node_delta=%d | rid_delta=%d" % [
			_checks,
			_walked_quests,
			_walked_endings,
			_walked_failures,
			total_outcomes,
			JSON.stringify(_sections, "", true),
			orphan_delta,
			node_delta,
			rid_delta,
		])
		quit(0)
	else:
		printerr("FAIL M4-05C legacy_npc_quests_e2e | checks=%d | failures=%d | quests=%d/7 | endings=%d/14 | fail_outcomes=%d/7 | sections=%s" % [
			_checks,
			_failures.size(),
			_walked_quests,
			_walked_endings,
			_walked_failures,
			JSON.stringify(_sections, "", true),
		])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)

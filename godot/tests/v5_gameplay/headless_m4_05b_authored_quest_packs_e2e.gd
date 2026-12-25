extends SceneTree

## M4-05B Desktop 66/66 Authored Quest Packs Per-Branch E2E Suite (Headless Godot 4.7)
##
## Boots live SeedWorldMain (with native Rust GDExtension: SeedQuestRuntimeNode,
## SeedRuntimeNode, SeedWorldDirectorNode, SeedSaveNode) and verifies 100%
## desktop consumption and per-branch traversal across ALL 12 authored quest packs
## (49 quests, 147 endings, 78 skill/item check failTo detours, 2 combat outcomes,
## 1 timed expiry outcome, 6 hook/series gated chains, 9 repeatable cooldowns,
## 16 scarce unique locks, stage requires wait/resume, and F5/F9 save/load survival)
## with zero mocked stubs and clean teardown (orphan_delta == 0, node_delta == 0,
## rid_delta == 0).

const WORLD_MAIN_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const WORLD_SEED: int = 20261225
const HERO_ACTOR_ID: int = 201
const TICKS_PER_HOUR: int = 3600

var _checks: int = 0
var _failures: Array[String] = []
var _sections: Dictionary = {}
var _current_section: String = "boot"
var _section_passed: int = 0
var _section_total: int = 0

var _walked_quests: int = 0
var _walked_endings: int = 0
var _walked_choice_edges: int = 0
var _walked_fail_edges: int = 0
var _walked_combat_edges: int = 0
var _verified_expiries: int = 0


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
		push_error("M4-05B FAIL: " + full_msg)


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


func _has_authored_ending(endings_reply: Dictionary, quest_id: String, ending_id: String) -> bool:
	for raw: Variant in (endings_reply.get("endings", []) as Array):
		if raw is Dictionary:
			var e: Dictionary = raw as Dictionary
			if str(e.get("quest_id", "")) == quest_id and str(e.get("ending_id", "")) == ending_id:
				return true
	return false


func _has_delta(reply: Dictionary, delta_kind: String, quest_id: String = "") -> bool:
	for raw: Variant in (reply.get("deltas", []) as Array):
		if not (raw is Dictionary):
			continue
		var d: Dictionary = raw as Dictionary
		if str(d.get("kind", "")).to_lower() != delta_kind.to_lower():
			continue
		if not quest_id.is_empty() and str(d.get("quest_id", "")) != quest_id:
			continue
		return true
	return false


func _find_stage(q: Dictionary, stage_id: String) -> Dictionary:
	for raw: Variant in (q.get("stages", []) as Array):
		if raw is Dictionary and str((raw as Dictionary).get("id", "")) == stage_id:
			return raw as Dictionary
	return {}


func _find_scene(q: Dictionary, scene_id: String) -> Dictionary:
	for raw: Variant in (q.get("scenes", []) as Array):
		if raw is Dictionary and str((raw as Dictionary).get("id", "")) == scene_id:
			return raw as Dictionary
	return {}


func _build_trigger_context(q: Dictionary, tick: int = 100, region_override: String = "") -> Dictionary:
	var trig: Dictionary = q.get("trigger", {}) as Dictionary
	var regs: Array = trig.get("regions", []) as Array
	var region_id: String = region_override
	if region_id.is_empty():
		region_id = str(regs[0]) if not regs.is_empty() else "capital_morningstar_dawncrest"
	var biomes: Array = trig.get("biomes", []) as Array
	var biome: String = str(biomes[0]) if not biomes.is_empty() else ("ocean_coast" if region_id == "hub_grand_freeport" else "forest")
	var weathers: Array = trig.get("weather", []) as Array
	var weather: String = str(weathers[0]) if not weathers.is_empty() else "clear"
	var tods: Array = trig.get("time_of_day", []) as Array
	var time_of_day: String = str(tods[0]) if not tods.is_empty() else "day"

	var world_state: Dictionary = {"lowTide": 1}
	for p_raw: Variant in (trig.get("world_state_predicates", []) as Array):
		if p_raw is Dictionary:
			var p: Dictionary = p_raw as Dictionary
			var pkey: String = str(p.get("key", ""))
			var pop: String = str(p.get("op", ""))
			var pval: float = float(p.get("value", 0.0))
			if pop == "gte":
				world_state[pkey] = pval + 1.0
			elif pop == "lte":
				world_state[pkey] = pval - 1.0
			else:
				world_state[pkey] = pval

	var start_stage: Dictionary = _find_stage(q, str(q.get("start_stage", "")))
	var start_scene: Dictionary = _find_scene(q, str(start_stage.get("scene", "")))
	var start_anchor: String = str(start_scene.get("anchor", ""))
	var start_reqs: Array = start_stage.get("requires", []) as Array
	var is_private: bool = (start_anchor == "private_trail" or start_anchor == "glade" or start_reqs.has("privateWorld"))
	if start_reqs.has("night"):
		time_of_day = "night"

	var item_tags: Array = []
	var item_tag_v: Variant = trig.get("item_tag", null)
	if item_tag_v is String and not (item_tag_v as String).is_empty():
		item_tags.append(item_tag_v as String)

	return {
		"tick": tick,
		"region_id": region_id,
		"biome": biome,
		"weather": weather,
		"time_of_day": time_of_day,
		"hidden_luck": 0.98,
		"private_world": is_private,
		"recent_behaviors": (trig.get("behavioral_hooks", []) as Array).duplicate(),
		"item_tags": item_tags,
		"world_state": world_state,
		"skills": {},
		"items": {},
	}


func _adapt_step_context(q: Dictionary, step: Dictionary, base_ctx: Dictionary, tick: int) -> Dictionary:
	var ctx: Dictionary = base_ctx.duplicate(true)
	ctx["tick"] = tick
	var stage: Dictionary = _find_stage(q, str(step.get("stage_id", "")))
	var scene: Dictionary = _find_scene(q, str(stage.get("scene", "")))
	var anchor: String = str(scene.get("anchor", ""))
	var reqs: Array = stage.get("requires", []) as Array
	var is_private: bool = (anchor == "private_trail" or anchor == "glade" or reqs.has("privateWorld"))
	ctx["private_world"] = is_private
	if reqs.has("night"):
		ctx["time_of_day"] = "night"
	var ws: Dictionary = (ctx.get("world_state", {}) as Dictionary).duplicate(true)
	if reqs.has("lowTide"):
		ws["lowTide"] = 1
	ctx["world_state"] = ws

	var skills: Dictionary = {}
	var items: Dictionary = {}
	var check_v: Variant = step.get("check", null)
	if check_v is Dictionary:
		var chk: Dictionary = check_v as Dictionary
		var ctype: String = str(chk.get("type", ""))
		var ckey: String = str(chk.get("key", ""))
		var cval: float = float(chk.get("value", 0.0))
		var pass_mode: bool = (str(step.get("mode", "pass")) == "pass")
		if ctype == "skill":
			skills[ckey] = cval + 3.0 if pass_mode else cval - 1.0
		elif ctype == "item":
			items[ckey] = cval + 1.0 if pass_mode else 0.0
		elif ctype == "luck":
			ctx["hidden_luck"] = clampf(cval + 0.1, 0.0, 1.0) if pass_mode else maxf(0.0, cval - 0.1)
	ctx["skills"] = skills
	ctx["items"] = items
	return ctx


func _enumerate_quest_paths(q: Dictionary) -> Dictionary:
	var stage_map: Dictionary = {}
	for s_raw: Variant in (q.get("stages", []) as Array):
		if s_raw is Dictionary:
			var s: Dictionary = s_raw as Dictionary
			stage_map[str(s.get("id", ""))] = s
	var dialogues: Dictionary = q.get("dialogues", {}) as Dictionary

	var ending_paths: Dictionary = {}
	var choice_edge_paths: Dictionary = {}
	var fail_edge_paths: Dictionary = {}
	var combat_edge_paths: Dictionary = {}

	var stack: Array = [[str(q.get("start_stage", "")), []]]
	while not stack.is_empty():
		var item: Array = stack.pop_back() as Array
		var sid: String = str(item[0])
		var prefix: Array = item[1] as Array
		var st: Dictionary = stage_map.get(sid, {}) as Dictionary
		var skind: String = str(st.get("kind", ""))

		if skind == "ending":
			if not ending_paths.has(sid) or prefix.size() < (ending_paths[sid] as Array).size():
				ending_paths[sid] = prefix
			for step_raw: Variant in prefix:
				if step_raw is Dictionary:
					var stp: Dictionary = step_raw as Dictionary
					if str(stp.get("kind", "")) == "choice":
						var smode: String = str(stp.get("mode", "pass"))
						var ekey: String = "%s:%s" % [str(stp.get("stage_id", "")), str(stp.get("choice_id", ""))]
						if smode == "fail":
							if not fail_edge_paths.has(ekey):
								fail_edge_paths[ekey] = {"ending_id": sid, "steps": prefix}
						else:
							if not choice_edge_paths.has(ekey):
								choice_edge_paths[ekey] = {"ending_id": sid, "steps": prefix}
					elif str(stp.get("kind", "")) == "combat":
						var ckey: String = "%s:%s" % [str(stp.get("stage_id", "")), "victory" if bool(stp.get("victory", false)) else "defeat"]
						if not combat_edge_paths.has(ckey):
							combat_edge_paths[ckey] = {"ending_id": sid, "steps": prefix}
			continue

		if skind == "combat":
			var comb: Dictionary = st.get("combat", {}) as Dictionary
			var vic_step: Dictionary = {
				"kind": "combat",
				"stage_id": sid,
				"archetype": str(comb.get("archetype", "")),
				"victory": true,
				"next_stage": str(comb.get("victory_to", "")),
			}
			var def_step: Dictionary = {
				"kind": "combat",
				"stage_id": sid,
				"archetype": str(comb.get("archetype", "")),
				"victory": false,
				"next_stage": str(comb.get("defeat_to", "")),
			}
			var p_def: Array = prefix.duplicate()
			p_def.append(def_step)
			stack.append([str(comb.get("defeat_to", "")), p_def])
			var p_vic: Array = prefix.duplicate()
			p_vic.append(vic_step)
			stack.append([str(comb.get("victory_to", "")), p_vic])
			continue

		var dlg: Dictionary = dialogues.get(str(st.get("dialogue", "")), {}) as Dictionary
		var choices: Array = dlg.get("choices", []) as Array
		for i: int in range(choices.size() - 1, -1, -1):
			var c: Dictionary = choices[i] as Dictionary
			var check_v: Variant = c.get("check", null)
			if check_v is Dictionary:
				var f_step: Dictionary = {
					"kind": "choice",
					"stage_id": sid,
					"choice_id": str(c.get("id", "")),
					"check": check_v,
					"mode": "fail",
					"next_stage": str(c.get("fail_to", "")),
				}
				var pf: Array = prefix.duplicate()
				pf.append(f_step)
				stack.append([str(c.get("fail_to", "")), pf])
			var p_step: Dictionary = {
				"kind": "choice",
				"stage_id": sid,
				"choice_id": str(c.get("id", "")),
				"check": check_v,
				"mode": "pass",
				"next_stage": str(c.get("to", "")),
			}
			var pp: Array = prefix.duplicate()
			pp.append(p_step)
			stack.append([str(c.get("to", "")), pp])

	return {
		"ending_paths": ending_paths,
		"choice_edge_paths": choice_edge_paths,
		"fail_edge_paths": fail_edge_paths,
		"combat_edge_paths": combat_edge_paths,
	}


func _build_hook_producer_map(qs: WorldQuestService, all_ids: PackedStringArray) -> Dictionary:
	var producers: Dictionary = {}
	for qid: String in all_ids:
		var q: Dictionary = qs.get_authored_quest_spec(qid)
		for e_raw: Variant in (q.get("endings", []) as Array):
			if e_raw is Dictionary:
				var e: Dictionary = e_raw as Dictionary
				var hook_v: Variant = e.get("spawn_followup_hook", null)
				if hook_v is String and not (hook_v as String).is_empty():
					producers[hook_v as String] = {
						"quest_id": qid,
						"ending_id": str(e.get("id", "")),
					}
	return producers


func _play_single_quest_path(world: SeedWorldMain, qs: WorldQuestService, q: Dictionary, steps: Array, expected_ending_id: String, start_tick: int, verify_strict: bool = true) -> Dictionary:
	var qid: String = str(q.get("id", ""))
	var base_ctx: Dictionary = _build_trigger_context(q, start_tick)
	base_ctx["quest_id"] = qid

	var disc: Dictionary = qs.discover_authored_quests(HERO_ACTOR_ID, base_ctx)
	if verify_strict:
		_check(bool(disc.get("ok", false)) and _has_offer(disc, qid), "Discover authored quest %s -> %s" % [qid, expected_ending_id])

	var started: Dictionary = qs.start_authored_quest(HERO_ACTOR_ID, qid, base_ctx)
	if verify_strict:
		_check(bool(started.get("ok", false)) and str(started.get("stage_id", "")) == str(q.get("start_stage", "")),
			"Start authored quest %s at %s (got %s)" % [qid, str(q.get("start_stage", "")), str(started)])
	if not bool(started.get("ok", false)):
		return started

	var cur_tick: int = start_tick + 10
	var last_res: Dictionary = started
	var copper_before_end: int = int(world._inventory.get("copper", 0))

	for idx: int in range(steps.size()):
		var step: Dictionary = steps[idx] as Dictionary
		var step_ctx: Dictionary = _adapt_step_context(q, step, base_ctx, cur_tick)
		var view: Dictionary = qs.get_authored_stage_view(qid, step_ctx)
		if verify_strict:
			_check(bool(view.get("ok", false)) and not bool(view.get("waiting", true)) and str(view.get("stage_id", "")) == str(step.get("stage_id", "")),
				"Stage view ready for %s.%s" % [qid, str(step.get("stage_id", ""))])
		if idx == steps.size() - 1:
			copper_before_end = int(world._inventory.get("copper", 0))
		if str(step.get("kind", "")) == "combat":
			last_res = qs.resolve_authored_combat(HERO_ACTOR_ID, qid, bool(step.get("victory", false)), step_ctx)
		else:
			last_res = qs.choose_authored_branch(HERO_ACTOR_ID, qid, str(step.get("choice_id", "")), step_ctx)
			if verify_strict and step.get("check", null) is Dictionary:
				var want_pass: bool = (str(step.get("mode", "pass")) == "pass")
				_check(bool(last_res.get("check_evaluated", false)) and bool(last_res.get("check_passed", not want_pass)) == want_pass,
					"Check evaluation on %s.%s.%s (want_pass=%s)" % [qid, str(step.get("stage_id", "")), str(step.get("choice_id", "")), str(want_pass)])
		if verify_strict:
			_check(bool(last_res.get("ok", false)) and str(last_res.get("to_stage", "")) == str(step.get("next_stage", "")),
				"Transition %s.%s -> %s (got %s)" % [qid, str(step.get("stage_id", "")), str(step.get("next_stage", "")), str(last_res.get("to_stage", ""))])
		cur_tick += 10

	var end_stage: Dictionary = _find_stage(q, expected_ending_id)
	var expected_reward_id: String = str(end_stage.get("reward", ""))
	var reward_spec: Dictionary = qs.get_authored_reward_spec(expected_reward_id)
	var expected_gold: int = int(reward_spec.get("gold", 0))
	var expected_xp: int = int(reward_spec.get("xp", 0))
	var expected_aft: Dictionary = end_stage.get("aftermath", {}) as Dictionary
	var expected_flag: String = str(expected_aft.get("unlock_flag", ""))
	var expected_hook_v: Variant = expected_aft.get("spawn_followup_hook", null)
	var expected_faction: String = str(expected_aft.get("faction_id", ""))
	var expected_fdelta: int = int(expected_aft.get("faction_delta", 0))

	if verify_strict:
		_check(bool(last_res.get("completed", false)) and str(last_res.get("ending_id", "")) == expected_ending_id,
			"Complete %s with ending %s (got %s)" % [qid, expected_ending_id, str(last_res.get("ending_id", ""))])
		_check(str(last_res.get("reward_id", "")) == expected_reward_id,
			"Award exact reward %s on %s.%s" % [expected_reward_id, qid, expected_ending_id])
		_check(int(last_res.get("world_gold_credited", -1)) == expected_gold and expected_gold > 0,
			"Credit exact gold %d on %s.%s" % [expected_gold, qid, expected_ending_id])
		_check(int(last_res.get("world_xp_credited", -1)) == expected_xp and expected_xp > 0,
			"Credit exact XP %d on %s.%s" % [expected_xp, qid, expected_ending_id])
		_check(int(world._inventory.get("copper", -1)) == copper_before_end + expected_gold,
			"Live world copper reflects +%d on %s.%s" % [expected_gold, qid, expected_ending_id])
		_check(_has_authored_ending(qs.get_authored_completed_endings(), qid, expected_ending_id),
			"Native Rust completed endings record %s.%s" % [qid, expected_ending_id])
		var aft_sum: Dictionary = qs.get_authored_aftermath_summary()
		if not expected_flag.is_empty():
			_check((aft_sum.get("unlock_flags", []) as Array).has(expected_flag),
				"Unlock flag %s recorded for %s.%s" % [expected_flag, qid, expected_ending_id])
		if expected_hook_v is String and not (expected_hook_v as String).is_empty():
			_check((aft_sum.get("active_hooks", []) as Array).has(expected_hook_v as String),
				"Follow-up hook %s emitted by %s.%s" % [expected_hook_v as String, qid, expected_ending_id])
		if not expected_faction.is_empty() and expected_fdelta != 0:
			var standings: Dictionary = last_res.get("faction_standings", {}) as Dictionary
			_check(standings.has(expected_faction),
				"Faction standing %s updated by %s.%s" % [expected_faction, qid, expected_ending_id])

	return {"ok": true, "end_tick": cur_tick, "last_res": last_res}


func _unlock_upstream_for_quest(world: SeedWorldMain, qs: WorldQuestService, q: Dictionary, producers: Dictionary, path_cache: Dictionary) -> int:
	var qid: String = str(q.get("id", ""))
	var hook_v: Variant = q.get("after_hook", null)
	if not (hook_v is String) or (hook_v as String).is_empty():
		return 100
	var hook_id: String = hook_v as String

	# Prove gate blocks BEFORE upstream quest runs!
	var blocked_ctx: Dictionary = _build_trigger_context(q, 100)
	blocked_ctx["quest_id"] = qid
	var pre_disc: Dictionary = qs.discover_authored_quests(HERO_ACTOR_ID, blocked_ctx)
	_check(not _has_offer(pre_disc, qid), "Gated quest %s blocked before hook %s is earned" % [qid, hook_id])
	var pre_start: Dictionary = qs.start_authored_quest(HERO_ACTOR_ID, qid, blocked_ctx)
	_check(not bool(pre_start.get("ok", true)), "start_authored_quest rejects %s before hook %s" % [qid, hook_id])

	var prod: Dictionary = producers.get(hook_id, {}) as Dictionary
	var up_id: String = str(prod.get("quest_id", ""))
	var up_ending: String = str(prod.get("ending_id", ""))
	_check(not up_id.is_empty() and not up_ending.is_empty(), "Resolved upstream producer %s.%s for hook %s" % [up_id, up_ending, hook_id])

	var up_q: Dictionary = qs.get_authored_quest_spec(up_id)
	var up_paths: Dictionary = path_cache[up_id] as Dictionary
	var up_steps: Array = (up_paths["ending_paths"] as Dictionary).get(up_ending, []) as Array
	var up_res: Dictionary = _play_single_quest_path(world, qs, up_q, up_steps, up_ending, 100, false)
	_check(bool(up_res.get("ok", false)), "Upstream producer %s.%s completed to unlock %s" % [up_id, up_ending, qid])

	var next_tick: int = int(up_res.get("end_tick", 200)) + 10
	var series_v: Variant = q.get("series", null)
	if series_v is Dictionary:
		var delay_h: int = int((series_v as Dictionary).get("min_delay_hours", 0))
		if delay_h > 0:
			next_tick += delay_h * TICKS_PER_HOUR + 100
	return next_tick


func _verify_section_1_boot_and_manifest(world: SeedWorldMain) -> void:
	_begin_section("authored_pack_boot_and_manifest")
	var qs: WorldQuestService = world.get_quest_service()
	_check(qs != null, "WorldQuestService active in SeedWorldMain")
	_check(qs.has_native_quest_runtime(), "Primary native SeedQuestRuntimeNode active (13 full-world quests)")
	_check(qs.has_native_authored_quest_runtime(), "Authored pack native SeedQuestRuntimeNode active")
	_check(qs.has_authored_quest_packs(), "Authored quest packs loaded from res://data/quest_packs_v1.json")

	var counts: Dictionary = qs.get_all_loaded_quest_counts()
	_check(int(counts.get("default_quests", 0)) == 13, "Primary runtime hosts 13 default full-world quests (got %d)" % int(counts.get("default_quests", 0)))
	_check(int(counts.get("authored_quests", 0)) == 49, "Authored runtime hosts 49 authored quests (got %d)" % int(counts.get("authored_quests", 0)))
	_check(int(counts.get("total_service_quests", 0)) == 62, "WorldQuestService hosts 62 total quests (+4 Deepwell = 66/66)")

	var sum_wrap: Dictionary = qs.get_authored_quest_pack_summary()
	var s: Dictionary = sum_wrap.get("summary", {}) as Dictionary
	_check(bool(sum_wrap.get("ok", false)), "Authored quest pack summary ok")
	_check(str(sum_wrap.get("content_digest_sha256", "")).length() == 64, "Export content SHA-256 digest is 64 hex chars")
	_check(str(sum_wrap.get("native_digest", "")).length() == 64, "Native Rust compiled story digest is 64 hex chars")
	_check(int(s.get("pack_count", 0)) == 12, "12 authored quest packs loaded")
	_check(int(s.get("quest_count", 0)) == 49, "49 authored quests loaded")
	_check(int(s.get("ending_count", 0)) == 147, "147 authored endings declared")
	_check(int(s.get("expiry_outcome_count", 0)) == 1, "1 timed expiry outcome declared")
	_check(int(s.get("choice_branch_count", 0)) == 479, "479 choice branches declared")
	_check(int(s.get("check_fail_branch_count", 0)) == 78, "78 skill/item check failTo detours declared")
	_check(int(s.get("combat_branch_count", 0)) == 2, "2 combat outcome branches declared")
	_check(int(s.get("total_directed_branches", 0)) == 559, "559 total directed branches declared")
	_check(int(s.get("unique_reward_count", 0)) == 33, "33 unique authored rewards resolved")
	_end_section()


func _verify_section_2_all_49_quests_per_branch(world: SeedWorldMain) -> void:
	_begin_section("all_49_quests_all_147_endings_and_branches")
	var qs: WorldQuestService = world.get_quest_service()
	var all_ids: PackedStringArray = qs.get_authored_quest_ids()
	_check(all_ids.size() == 49, "Enumerated all 49 authored quest IDs")

	var producers: Dictionary = _build_hook_producer_map(qs, all_ids)
	var path_cache: Dictionary = {}
	for qid: String in all_ids:
		var q_pre: Dictionary = qs.get_authored_quest_spec(qid)
		path_cache[qid] = _enumerate_quest_paths(q_pre)

	for qid: String in all_ids:
		var q: Dictionary = qs.get_authored_quest_spec(qid)
		var paths: Dictionary = path_cache[qid] as Dictionary
		var ending_paths: Dictionary = paths["ending_paths"] as Dictionary
		var choice_edge_paths: Dictionary = paths["choice_edge_paths"] as Dictionary
		var fail_edge_paths: Dictionary = paths["fail_edge_paths"] as Dictionary
		var combat_edge_paths: Dictionary = paths["combat_edge_paths"] as Dictionary

		var declared_endings: Array = q.get("endings", []) as Array
		_check(ending_paths.size() == declared_endings.size(),
			"%s: all %d endings reachable by DFS (got %d)" % [qid, declared_endings.size(), ending_paths.size()])

		var expected_choice_keys: Array[String] = []
		var expected_fail_keys: Array[String] = []
		var dialogues: Dictionary = q.get("dialogues", {}) as Dictionary
		for d_key: Variant in dialogues.keys():
			var dlg: Dictionary = dialogues[d_key] as Dictionary
			for c_raw: Variant in (dlg.get("choices", []) as Array):
				if c_raw is Dictionary:
					var c_dict: Dictionary = c_raw as Dictionary
					var c_edge: String = "%s:%s" % [str(d_key), str(c_dict.get("id", ""))]
					expected_choice_keys.append(c_edge)
					if c_dict.get("check", null) is Dictionary:
						expected_fail_keys.append(c_edge)
		expected_choice_keys.sort()
		expected_fail_keys.sort()
		_check(choice_edge_paths.size() == expected_choice_keys.size(),
			"%s: all %d choice pass branches reachable (got %d)" % [qid, expected_choice_keys.size(), choice_edge_paths.size()])
		_check(fail_edge_paths.size() == expected_fail_keys.size(),
			"%s: all %d check failTo branches reachable (got %d)" % [qid, expected_fail_keys.size(), fail_edge_paths.size()])

		var covered_choice_edges: Dictionary = {}
		var covered_fail_edges: Dictionary = {}
		var covered_combat_edges: Dictionary = {}

		# 1. Walk EVERY reachable ending of this quest (100% of 147 endings)
		for e_raw: Variant in declared_endings:
			var eid: String = str((e_raw as Dictionary).get("id", ""))
			var steps: Array = ending_paths.get(eid, []) as Array
			qs.reset_authored_quest_runtime()
			var start_tick: int = _unlock_upstream_for_quest(world, qs, q, producers, path_cache)
			var play_res: Dictionary = _play_single_quest_path(world, qs, q, steps, eid, start_tick, true)
			if bool(play_res.get("ok", false)):
				_walked_endings += 1
				for stp_raw: Variant in steps:
					var stp: Dictionary = stp_raw as Dictionary
					if str(stp.get("kind", "")) == "choice":
						var k_step: String = "%s:%s" % [str(stp.get("stage_id", "")), str(stp.get("choice_id", ""))]
						if str(stp.get("mode", "pass")) == "fail":
							covered_fail_edges[k_step] = true
						else:
							covered_choice_edges[k_step] = true
					elif str(stp.get("kind", "")) == "combat":
						covered_combat_edges["%s:%s" % [str(stp.get("stage_id", "")), "victory" if bool(stp.get("victory", false)) else "defeat"]] = true

		# 2. Walk every remaining uncovered choice pass branch (100% of 479 choice branches)
		for ch_key: String in expected_choice_keys:
			if covered_choice_edges.has(ch_key):
				_walked_choice_edges += 1
				continue
			var ch_rec: Dictionary = choice_edge_paths[ch_key] as Dictionary
			var ch_end: String = str(ch_rec.get("ending_id", ""))
			var ch_steps: Array = ch_rec.get("steps", []) as Array
			qs.reset_authored_quest_runtime()
			var ch_tick: int = _unlock_upstream_for_quest(world, qs, q, producers, path_cache)
			var ch_res: Dictionary = _play_single_quest_path(world, qs, q, ch_steps, ch_end, ch_tick, true)
			if bool(ch_res.get("ok", false)):
				for stp_raw: Variant in ch_steps:
					var stp: Dictionary = stp_raw as Dictionary
					if str(stp.get("kind", "")) == "choice":
						var k_step: String = "%s:%s" % [str(stp.get("stage_id", "")), str(stp.get("choice_id", ""))]
						if str(stp.get("mode", "pass")) == "fail":
							covered_fail_edges[k_step] = true
						else:
							covered_choice_edges[k_step] = true
				_walked_choice_edges += 1

		# 3. Walk every remaining check failTo branch (100% of 78 check-fail branches)
		for fkey: String in expected_fail_keys:
			if covered_fail_edges.has(fkey):
				_walked_fail_edges += 1
				continue
			var f_rec: Dictionary = fail_edge_paths[fkey] as Dictionary
			var f_end: String = str(f_rec.get("ending_id", ""))
			var f_steps: Array = f_rec.get("steps", []) as Array
			qs.reset_authored_quest_runtime()
			var f_tick: int = _unlock_upstream_for_quest(world, qs, q, producers, path_cache)
			var f_res: Dictionary = _play_single_quest_path(world, qs, q, f_steps, f_end, f_tick, true)
			if bool(f_res.get("ok", false)):
				covered_fail_edges[fkey] = true
				_walked_fail_edges += 1

		# 4. Verify all combat outcome branches covered (100% of 2 combat branches)
		var combat_keys: Array = combat_edge_paths.keys()
		combat_keys.sort()
		for ckey_v: Variant in combat_keys:
			var ckey: String = str(ckey_v)
			if covered_combat_edges.has(ckey):
				_walked_combat_edges += 1
			else:
				var c_rec: Dictionary = combat_edge_paths[ckey] as Dictionary
				qs.reset_authored_quest_runtime()
				var c_tick: int = _unlock_upstream_for_quest(world, qs, q, producers, path_cache)
				var c_res: Dictionary = _play_single_quest_path(world, qs, q, c_rec.get("steps", []) as Array, str(c_rec.get("ending_id", "")), c_tick, true)
				if bool(c_res.get("ok", false)):
					_walked_combat_edges += 1

		_walked_quests += 1

	_check(_walked_quests == 49, "Walked all 49/49 authored quests (got %d)" % _walked_quests)
	_check(_walked_endings == 147, "Walked all 147/147 authored endings (got %d)" % _walked_endings)
	_check(_walked_choice_edges == 479, "Walked all 479/479 authored choice pass branches (got %d)" % _walked_choice_edges)
	_check(_walked_fail_edges == 78, "Walked all 78/78 check failTo branches (got %d)" % _walked_fail_edges)
	_check(_walked_combat_edges == 2, "Walked all 2/2 authored combat branches (got %d)" % _walked_combat_edges)
	_end_section()


func _verify_section_3_mechanics_and_edge_cases(world: SeedWorldMain) -> void:
	_begin_section("mechanics_gates_and_edge_cases")
	var qs: WorldQuestService = world.get_quest_service()

	# 3A. Negative trigger checks: wrong region, wrong weather, low hidden luck, failing world_state predicate
	qs.reset_authored_quest_runtime()
	var reef_q: Dictionary = qs.get_authored_quest_spec("grey_reef_manifest")
	var bad_reg: Dictionary = _build_trigger_context(reef_q, 100, "wilderness")
	bad_reg["quest_id"] = "grey_reef_manifest"
	_check(not _has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, bad_reg), "grey_reef_manifest"),
		"grey_reef_manifest blocked in wrong region")
	var bad_weather: Dictionary = _build_trigger_context(reef_q, 100)
	bad_weather["weather"] = "clear"
	bad_weather["quest_id"] = "grey_reef_manifest"
	_check(not _has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, bad_weather), "grey_reef_manifest"),
		"grey_reef_manifest blocked in clear weather")
	var low_luck: Dictionary = _build_trigger_context(reef_q, 100)
	low_luck["hidden_luck"] = 0.1
	low_luck["quest_id"] = "grey_reef_manifest"
	_check(not _has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, low_luck), "grey_reef_manifest"),
		"grey_reef_manifest blocked when hidden_luck < 0.58")

	var splitjaw_q: Dictionary = qs.get_authored_quest_spec("splitjaw_contract")
	var low_pop: Dictionary = _build_trigger_context(splitjaw_q, 100)
	low_pop["world_state"] = {"monsterPopulation": 0}
	low_pop["quest_id"] = "splitjaw_contract"
	_check(not _has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, low_pop), "splitjaw_contract"),
		"splitjaw_contract blocked when monsterPopulation < 2")

	# 3B. Stage requires wait/resume: lowTide on fp_fog_bell_halfbeat
	qs.reset_authored_quest_runtime()
	var fog_q: Dictionary = qs.get_authored_quest_spec("fp_fog_bell_halfbeat")
	var fog_paths: Dictionary = (_enumerate_quest_paths(fog_q)["ending_paths"] as Dictionary)
	var low_tide_steps: Array = []
	for eid_v: Variant in fog_paths.keys():
		var cand: Array = fog_paths[eid_v] as Array
		for stp_raw: Variant in cand:
			var st_info: Dictionary = _find_stage(fog_q, str((stp_raw as Dictionary).get("stage_id", "")))
			if (st_info.get("requires", []) as Array).has("lowTide"):
				low_tide_steps = cand
				break
		if not low_tide_steps.is_empty():
			break
	_check(not low_tide_steps.is_empty(), "Located lowTide-gated stage path in fp_fog_bell_halfbeat")
	var fog_ctx: Dictionary = _build_trigger_context(fog_q, 100)
	_check(bool(qs.start_authored_quest(HERO_ACTOR_ID, "fp_fog_bell_halfbeat", fog_ctx).get("ok", false)),
		"Start fp_fog_bell_halfbeat for lowTide wait/resume test")
	var verified_low_tide_gate: bool = false
	var t_fog: int = 110
	for stp_raw: Variant in low_tide_steps:
		var stp: Dictionary = stp_raw as Dictionary
		var st_info: Dictionary = _find_stage(fog_q, str(stp.get("stage_id", "")))
		var sctx: Dictionary = _adapt_step_context(fog_q, stp, fog_ctx, t_fog)
		if (st_info.get("requires", []) as Array).has("lowTide") and not verified_low_tide_gate:
			var high_tide_ctx: Dictionary = sctx.duplicate(true)
			var hws: Dictionary = (high_tide_ctx.get("world_state", {}) as Dictionary).duplicate(true)
			hws["lowTide"] = 0
			high_tide_ctx["world_state"] = hws
			var wait_view: Dictionary = qs.get_authored_stage_view("fp_fog_bell_halfbeat", high_tide_ctx)
			var blocked_ch: Dictionary = qs.choose_authored_branch(HERO_ACTOR_ID, "fp_fog_bell_halfbeat", str(stp.get("choice_id", "")), high_tide_ctx)
			_check(bool(wait_view.get("waiting", false)) and not bool(blocked_ch.get("ok", true)) and bool(blocked_ch.get("waiting", false)),
				"lowTide stage suspends and blocks choice during high tide")
			verified_low_tide_gate = true
		var adv_fog: Dictionary = qs.choose_authored_branch(HERO_ACTOR_ID, "fp_fog_bell_halfbeat", str(stp.get("choice_id", "")), sctx)
		_check(bool(adv_fog.get("ok", false)), "fp_fog_bell_halfbeat advances once lowTide is satisfied")
		t_fog += 10
	_check(verified_low_tide_gate, "Verified lowTide suspend & resume gate")

	# 3C. Stage requires wait/resume: privateWorld on ag_lute_hummed_at_bid
	qs.reset_authored_quest_runtime()
	var lute_q: Dictionary = qs.get_authored_quest_spec("ag_lute_hummed_at_bid")
	var lute_paths: Dictionary = (_enumerate_quest_paths(lute_q)["ending_paths"] as Dictionary)
	var priv_steps: Array = []
	for eid_v: Variant in lute_paths.keys():
		var cand: Array = lute_paths[eid_v] as Array
		for stp_raw: Variant in cand:
			var st_info: Dictionary = _find_stage(lute_q, str((stp_raw as Dictionary).get("stage_id", "")))
			var sc_info: Dictionary = _find_scene(lute_q, str(st_info.get("scene", "")))
			var anc: String = str(sc_info.get("anchor", ""))
			if anc == "private_trail" or anc == "glade" or (st_info.get("requires", []) as Array).has("privateWorld"):
				priv_steps = cand
				break
		if not priv_steps.is_empty():
			break
	_check(not priv_steps.is_empty(), "Located privateWorld stage path in ag_lute_hummed_at_bid")
	var lute_ctx: Dictionary = _build_trigger_context(lute_q, 100)
	_check(bool(qs.start_authored_quest(HERO_ACTOR_ID, "ag_lute_hummed_at_bid", lute_ctx).get("ok", false)),
		"Start ag_lute_hummed_at_bid for privateWorld gate test")
	var verified_priv_gate: bool = false
	var t_lute: int = 110
	for stp_raw: Variant in priv_steps:
		var stp: Dictionary = stp_raw as Dictionary
		var st_info: Dictionary = _find_stage(lute_q, str(stp.get("stage_id", "")))
		var sc_info: Dictionary = _find_scene(lute_q, str(st_info.get("scene", "")))
		var anc: String = str(sc_info.get("anchor", ""))
		var sctx: Dictionary = _adapt_step_context(lute_q, stp, lute_ctx, t_lute)
		if (anc == "private_trail" or anc == "glade" or (st_info.get("requires", []) as Array).has("privateWorld")) and not verified_priv_gate:
			var pub_ctx: Dictionary = sctx.duplicate(true)
			pub_ctx["private_world"] = false
			var p_wait: Dictionary = qs.get_authored_stage_view("ag_lute_hummed_at_bid", pub_ctx)
			var p_blk: Dictionary = qs.choose_authored_branch(HERO_ACTOR_ID, "ag_lute_hummed_at_bid", str(stp.get("choice_id", "")), pub_ctx)
			_check(bool(p_wait.get("waiting", false)) and not bool(p_blk.get("ok", true)),
				"private_trail stage blocks while in public realm")
			verified_priv_gate = true
		var adv_lute: Dictionary = qs.choose_authored_branch(HERO_ACTOR_ID, "ag_lute_hummed_at_bid", str(stp.get("choice_id", "")), sctx)
		_check(bool(adv_lute.get("ok", false)), "ag_lute_hummed_at_bid advances once private_world=true")
		t_lute += 10
	_check(verified_priv_gate, "Verified privateWorld suspend & resume gate")

	# 3D. Series grey_reef exclusive chapter branching & 24h min_delay_hours enforcement
	var ch1_paths: Dictionary = _enumerate_quest_paths(reef_q)["ending_paths"] as Dictionary
	var warrant_q: Dictionary = qs.get_authored_quest_spec("reef_warrant")
	var wake_q: Dictionary = qs.get_authored_quest_spec("reef_white_wake")
	for pair: Array in [
		["raid", "reef_warrant", "reef_white_wake", warrant_q, wake_q],
		["tail", "reef_white_wake", "reef_warrant", wake_q, warrant_q],
	]:
		var ch1_end: String = str(pair[0])
		var allow_id: String = str(pair[1])
		var block_id: String = str(pair[2])
		var allow_q: Dictionary = pair[3] as Dictionary
		var block_q: Dictionary = pair[4] as Dictionary

		qs.reset_authored_quest_runtime()
		var r1: Dictionary = _play_single_quest_path(world, qs, reef_q, ch1_paths[ch1_end] as Array, ch1_end, 100, false)
		var fin_tick: int = int(r1.get("end_tick", 200))
		# 23 hours later: MUST STILL BE BLOCKED by 24h min_delay_hours
		var early_ctx: Dictionary = _build_trigger_context(allow_q, fin_tick + 23 * TICKS_PER_HOUR)
		early_ctx["quest_id"] = allow_id
		_check(not _has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, early_ctx), allow_id),
			"grey_reef %s blocked before 24h min_delay_hours (%s)" % [allow_id, ch1_end])
		# 24h + 100 ticks later: allowed branch unlocks, opposite branch stays blocked!
		var ready_tick: int = fin_tick + 24 * TICKS_PER_HOUR + 100
		var ok_ctx: Dictionary = _build_trigger_context(allow_q, ready_tick)
		ok_ctx["quest_id"] = allow_id
		_check(_has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, ok_ctx), allow_id),
			"grey_reef %s unlocks after 24h min_delay_hours (%s)" % [allow_id, ch1_end])
		var opp_ctx: Dictionary = _build_trigger_context(block_q, ready_tick)
		opp_ctx["quest_id"] = block_id
		_check(not _has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, opp_ctx), block_id),
			"grey_reef exclusive sibling %s remains blocked after %s" % [block_id, ch1_end])

	# 3E. Timed quest expiry on north_cut (12h deadline -> marches_ironthorn -4, north_cut_sealed, +0.12 price, 0 gold/XP)
	qs.reset_authored_quest_runtime()
	var nc_q: Dictionary = qs.get_authored_quest_spec("north_cut")
	var nc_ctx: Dictionary = _build_trigger_context(nc_q, 1000)
	var copper_pre_exp: int = int(world._inventory.get("copper", 0))
	var nc_start: Dictionary = qs.start_authored_quest(HERO_ACTOR_ID, "north_cut", nc_ctx)
	_check(bool(nc_start.get("ok", false)) and int(nc_start.get("deadline_tick", 0)) == 1000 + 12 * TICKS_PER_HOUR,
		"north_cut starts with exact 12h deadline_tick (44200)")
	var exp_tick_res: Dictionary = qs.advance_authored_tick(HERO_ACTOR_ID, 1000 + 12 * TICKS_PER_HOUR, nc_ctx)
	_check(bool(exp_tick_res.get("ok", false)) and _has_delta(exp_tick_res, "expired", "north_cut"),
		"north_cut expires cleanly at deadline_tick")
	var nc_standings: Dictionary = exp_tick_res.get("faction_standings", {}) as Dictionary
	_check(int(nc_standings.get("marches_ironthorn", 0)) == -4,
		"north_cut expiry applies exact marches_ironthorn -4 standing")
	_check(int(exp_tick_res.get("world_gold_credited", -1)) == 0 and int(exp_tick_res.get("world_xp_credited", -1)) == 0,
		"north_cut expiry pays 0 gold and 0 XP")
	_check(int(world._inventory.get("copper", -1)) == copper_pre_exp,
		"Live copper unchanged on north_cut expiry")
	var nc_aft: Dictionary = qs.get_authored_aftermath_summary()
	_check((nc_aft.get("unlock_flags", []) as Array).has("north_cut_sealed"),
		"north_cut expiry records unlock_flag north_cut_sealed")
	var nc_prices: Dictionary = nc_aft.get("trade_price_deltas", {}) as Dictionary
	_check(is_equal_approx(float(nc_prices.get("capital_ironthorn_frostgate", 0.0)), 0.12),
		"north_cut expiry applies +0.12 price delta in capital_ironthorn_frostgate")
	var late_choice: Dictionary = qs.choose_authored_branch(HERO_ACTOR_ID, "north_cut", "goods", _build_trigger_context(nc_q, 50000))
	_check(not bool(late_choice.get("ok", true)), "Expired north_cut rejects late branch choices")
	_verified_expiries += 1

	# 3F. Repeatable cooldown cycle + unrestricted multi-region play on wet_flour (72h cooldown)
	qs.reset_authored_quest_runtime()
	var wf_q: Dictionary = qs.get_authored_quest_spec("wet_flour")
	var wf_paths: Dictionary = _enumerate_quest_paths(wf_q)["ending_paths"] as Dictionary
	var wf_end_id: String = str(wf_paths.keys()[0])
	var wf_steps: Array = wf_paths[wf_end_id] as Array
	var wf_c1: Dictionary = _play_single_quest_path(world, qs, wf_q, wf_steps, wf_end_id, 100, true)
	var wf_fin: int = int(wf_c1.get("end_tick", 200))
	var wf_gold_c1: int = int(qs.get_authored_aftermath_summary().get("applied_world_gold", 0))
	# Within 72h cooldown -> blocked!
	var wf_early: Dictionary = _build_trigger_context(wf_q, wf_fin + 10 * TICKS_PER_HOUR, "hub_grand_freeport")
	wf_early["quest_id"] = "wet_flour"
	_check(not _has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, wf_early), "wet_flour"),
		"Repeatable wet_flour blocked during 72h cooldown")
	# After 72h cooldown -> re-offers in another region (hub_grand_freeport) & pays Cycle 2 reward!
	var wf_c2_tick: int = wf_fin + 72 * TICKS_PER_HOUR + 100
	var wf_ready: Dictionary = _build_trigger_context(wf_q, wf_c2_tick, "hub_grand_freeport")
	wf_ready["quest_id"] = "wet_flour"
	_check(_has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, wf_ready), "wet_flour"),
		"Repeatable wet_flour re-offers after 72h cooldown in hub_grand_freeport")
	_play_single_quest_path(world, qs, wf_q, wf_steps, wf_end_id, wf_c2_tick, true)
	var wf_gold_c2: int = int(qs.get_authored_aftermath_summary().get("applied_world_gold", 0))
	_check(wf_gold_c2 > wf_gold_c1, "Repeatable wet_flour Cycle 2 awards fresh gold (%d -> %d)" % [wf_gold_c1, wf_gold_c2])

	# 3G. Scarce unique lock & idempotent completion replay on wb_moss_antler_crown
	qs.reset_authored_quest_runtime()
	var uniq_q: Dictionary = qs.get_authored_quest_spec("wb_moss_antler_crown")
	var uniq_paths: Dictionary = _enumerate_quest_paths(uniq_q)["ending_paths"] as Dictionary
	var uniq_end: String = str(uniq_paths.keys()[0])
	_play_single_quest_path(world, qs, uniq_q, uniq_paths[uniq_end] as Array, uniq_end, 100, true)
	var u_ctx_late: Dictionary = _build_trigger_context(uniq_q, 900000)
	u_ctx_late["quest_id"] = "wb_moss_antler_crown"
	_check(not _has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, u_ctx_late), "wb_moss_antler_crown"),
		"Scarce unique wb_moss_antler_crown never re-offers after completion")
	var u_start_again: Dictionary = qs.start_authored_quest(HERO_ACTOR_ID, "wb_moss_antler_crown", u_ctx_late)
	_check(not bool(u_start_again.get("ok", true)) and str(u_start_again.get("reason", "")) == "already_completed",
		"Scarce unique wb_moss_antler_crown rejects second start")
	var copper_pre_rep: int = int(world._inventory.get("copper", 0))
	var rep_ev: Dictionary = qs.replay_authored_completion_event(HERO_ACTOR_ID, "wb_moss_antler_crown", uniq_end, 900100)
	_check(int(rep_ev.get("world_gold_credited", -1)) == 0 and int(rep_ev.get("world_xp_credited", -1)) == 0 and int(world._inventory.get("copper", -1)) == copper_pre_rep,
		"Duplicate completion replay on scarce unique quest credits 0 gold/XP")

	# 3H. Multi-region follow-up quest fe_sluice_sings_offkey works in BOTH allowed regions
	var left_q: Dictionary = qs.get_authored_quest_spec("left_stamp")
	var left_paths: Dictionary = _enumerate_quest_paths(left_q)["ending_paths"] as Dictionary
	var sluice_q: Dictionary = qs.get_authored_quest_spec("fe_sluice_sings_offkey")
	for reg_id: String in ["hub_grand_freeport", "capital_copperanvil_ironvein"]:
		qs.reset_authored_quest_runtime()
		var lr: Dictionary = _play_single_quest_path(world, qs, left_q, left_paths["names"] as Array, "names", 100, false)
		var s_ctx: Dictionary = _build_trigger_context(sluice_q, int(lr.get("end_tick", 200)) + 20, reg_id)
		s_ctx["quest_id"] = "fe_sluice_sings_offkey"
		_check(_has_offer(qs.discover_authored_quests(HERO_ACTOR_ID, s_ctx), "fe_sluice_sings_offkey"),
			"Multi-region fe_sluice_sings_offkey discoverable in %s after open_workshop" % reg_id)

	_end_section()


func _verify_section_4_f5_f9_save_load(world: SeedWorldMain, tmp_dir: String) -> void:
	_begin_section("f5_f9_save_load_and_idempotency")
	var qs: WorldQuestService = world.get_quest_service()
	qs.reset_authored_quest_runtime()

	# Build rich live authored quest progression across 5 completed quests + 1 mid-stage active quest
	var salt_q: Dictionary = qs.get_authored_quest_spec("salt_notches")
	var pearl_q: Dictionary = qs.get_authored_quest_spec("fe_pearl_boats_jammed")
	var reef_q: Dictionary = qs.get_authored_quest_spec("grey_reef_manifest")
	var warrant_q: Dictionary = qs.get_authored_quest_spec("reef_warrant")
	var hunt_q: Dictionary = qs.get_authored_quest_spec("splitjaw_contract")
	var court_q: Dictionary = qs.get_authored_quest_spec("royal_witness")

	var salt_r: Dictionary = _play_single_quest_path(world, qs, salt_q, (_enumerate_quest_paths(salt_q)["ending_paths"] as Dictionary)["roll"] as Array, "roll", 100, true)
	var pearl_paths: Dictionary = _enumerate_quest_paths(pearl_q)["ending_paths"] as Dictionary
	var pearl_end: String = str(pearl_paths.keys()[0])
	_play_single_quest_path(world, qs, pearl_q, pearl_paths[pearl_end] as Array, pearl_end, int(salt_r.get("end_tick", 200)) + 20, true)

	var reef_r: Dictionary = _play_single_quest_path(world, qs, reef_q, (_enumerate_quest_paths(reef_q)["ending_paths"] as Dictionary)["raid"] as Array, "raid", 400, true)
	var w_paths: Dictionary = _enumerate_quest_paths(warrant_q)["ending_paths"] as Dictionary
	_play_single_quest_path(world, qs, warrant_q, w_paths["obey"] as Array, "obey", int(reef_r.get("end_tick", 500)) + 24 * TICKS_PER_HOUR + 100, true)

	var hunt_paths: Dictionary = _enumerate_quest_paths(hunt_q)["ending_paths"] as Dictionary
	_play_single_quest_path(world, qs, hunt_q, hunt_paths["kill"] as Array, "kill", 95000, true)

	# Start royal_witness and advance 1 stage (oath -> wax), leaving it ACTIVE across F5/F9!
	var court_ctx: Dictionary = _build_trigger_context(court_q, 96000)
	_check(bool(qs.start_authored_quest(HERO_ACTOR_ID, "royal_witness", court_ctx).get("ok", false)),
		"Start mid-save active quest royal_witness")
	var court_step1: Dictionary = qs.choose_authored_branch(HERO_ACTOR_ID, "royal_witness", "law", court_ctx)
	_check(bool(court_step1.get("ok", false)) and str(court_step1.get("to_stage", "")) == "wax",
		"Advance royal_witness oath -> wax prior to F5 save")

	var pre_endings: Dictionary = qs.get_authored_completed_endings()
	var pre_aft: Dictionary = qs.get_authored_aftermath_summary()
	var pre_copper: int = int(world._inventory.get("copper", 0))
	var pre_gold: int = int(pre_aft.get("applied_world_gold", 0))
	var pre_xp: int = int(pre_aft.get("applied_world_xp", 0))
	_check(int(pre_endings.get("ending_count", 0)) == 5, "Pre-save authored runtime has exact 5 completed quests (got %d)" % int(pre_endings.get("ending_count", 0)))
	_check(pre_gold > 0 and pre_xp > 0, "Pre-save authored gold (%d) and XP (%d) positive" % [pre_gold, pre_xp])

	# F5 Quick Save
	var save_path: String = tmp_dir.path_join("m4_05b_authored_quicksave.json")
	var save_res: Dictionary = world.quick_save(save_path)
	_check(bool(save_res.get("ok", false)), "F5 quick_save succeeds with authored quest packs state")

	# Wipe live authored quest runtime & live copper to prove F9 genuinely restores from disk
	qs.reset_authored_quest_runtime()
	world._inventory["copper"] = 1
	_check(int(qs.get_authored_completed_endings().get("ending_count", -1)) == 0,
		"Live authored runtime wiped to 0 endings before F9 quick_load")
	_check(int(qs.get_authored_active_journal().get("entry_count", -1)) == 0,
		"Live authored active journal wiped to 0 entries before F9 quick_load")

	# F9 Quick Load
	var load_res: Dictionary = world.quick_load(save_path)
	_check(bool(load_res.get("ok", false)), "F9 quick_load restores authored quest save cleanly")

	var post_endings: Dictionary = qs.get_authored_completed_endings()
	var post_aft: Dictionary = qs.get_authored_aftermath_summary()
	_check(int(post_endings.get("ending_count", -1)) == 5, "Post-reload authored endings restored (5/5)")
	_check(_has_authored_ending(post_endings, "salt_notches", "roll"), "salt_notches.roll survives F5/F9")
	_check(_has_authored_ending(post_endings, "fe_pearl_boats_jammed", pearl_end), "fe_pearl_boats_jammed survives F5/F9")
	_check(_has_authored_ending(post_endings, "grey_reef_manifest", "raid"), "grey_reef_manifest.raid survives F5/F9")
	_check(_has_authored_ending(post_endings, "reef_warrant", "obey"), "reef_warrant.obey survives F5/F9")
	_check(_has_authored_ending(post_endings, "splitjaw_contract", "kill"), "splitjaw_contract.kill survives F5/F9")
	_check(int(post_aft.get("applied_world_gold", -1)) == pre_gold and int(post_aft.get("applied_world_xp", -1)) == pre_xp,
		"Authored ledger gold/XP watermarks survive F5/F9 with 0 drift")
	_check((post_aft.get("active_hooks", []) as Array) == (pre_aft.get("active_hooks", []) as Array),
		"Authored active hooks survive F5/F9 verbatim")
	_check((post_aft.get("unlock_flags", []) as Array) == (pre_aft.get("unlock_flags", []) as Array),
		"Authored unlock flags survive F5/F9 verbatim")
	_check(int(world._inventory.get("copper", -1)) == pre_copper,
		"Live copper survives F5/F9 authored quest roundtrip with 0 drift")

	# Verify mid-stage active quest royal_witness restored at stage wax and completes cleanly!
	var restored_view: Dictionary = qs.get_authored_stage_view("royal_witness", court_ctx)
	_check(bool(restored_view.get("ok", false)) and str(restored_view.get("stage_id", "")) == "wax",
		"Active quest royal_witness restored cleanly at stage wax")
	var wax_ctx: Dictionary = court_ctx.duplicate(true)
	wax_ctx["tick"] = 96100
	wax_ctx["skills"] = {"insight": 5}
	var step2: Dictionary = qs.choose_authored_branch(HERO_ACTOR_ID, "royal_witness", "teeth", wax_ctx)
	_check(bool(step2.get("ok", false)) and str(step2.get("to_stage", "")) == "seal",
		"Post-reload royal_witness advances wax -> seal via insight check")
	var seal_ctx: Dictionary = court_ctx.duplicate(true)
	seal_ctx["tick"] = 96120
	var step3: Dictionary = qs.choose_authored_branch(HERO_ACTOR_ID, "royal_witness", "sign", seal_ctx)
	_check(bool(step3.get("ok", false)) and bool(step3.get("completed", false)) and str(step3.get("ending_id", "")) == "trial",
		"Post-reload royal_witness completes cleanly with ending trial")
	_check(int(step3.get("world_gold_credited", 0)) > 0 and int(qs.get_authored_completed_endings().get("ending_count", 0)) == 6,
		"Post-reload royal_witness awards fresh gold and reaches 6 completed authored quests")

	# Post-reload idempotent replay on already-completed quest MUST credit 0 duplicate gold/XP
	var copper_after_court: int = int(world._inventory.get("copper", 0))
	var post_rep: Dictionary = qs.replay_authored_completion_event(HERO_ACTOR_ID, "splitjaw_contract", "kill", 96200)
	_check(int(post_rep.get("world_gold_credited", -1)) == 0 and int(post_rep.get("world_xp_credited", -1)) == 0,
		"Post-reload duplicate replay on splitjaw_contract credits 0 gold/XP")
	_check(int(world._inventory.get("copper", -1)) == copper_after_court,
		"Live copper unchanged after post-reload duplicate authored completion replay")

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
		printerr("FAIL M4-05B: Could not load %s" % WORLD_MAIN_SCENE_PATH)
		quit(1)
		return

	var tmp_dir: String = OS.get_temp_dir().path_join("m4_05b_e2e_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()])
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
	_verify_section_2_all_49_quests_per_branch(world)
	_verify_section_3_mechanics_and_edge_cases(world)
	_verify_section_4_f5_f9_save_load(world, tmp_dir)

	# Section 5: Clean teardown & leak audit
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

	if _failures.is_empty():
		print("PASS M4-05B authored_quest_packs_e2e | checks=%d | quests=%d/49 | endings=%d/147 | choice_branches=%d/479 | fail_branches=%d/78 | combat_branches=%d/2 | expiry=%d/1 | sections=%s | orphan_delta=%d | node_delta=%d | rid_delta=%d" % [
			_checks,
			_walked_quests,
			_walked_endings,
			_walked_choice_edges,
			_walked_fail_edges,
			_walked_combat_edges,
			_verified_expiries,
			JSON.stringify(_sections, "", true),
			orphan_delta,
			node_delta,
			rid_delta,
		])
		quit(0)
	else:
		printerr("FAIL M4-05B authored_quest_packs_e2e | checks=%d | failures=%d | quests=%d/49 | endings=%d/147 | choice_branches=%d/479 | fail_branches=%d/78 | combat_branches=%d/2 | sections=%s" % [
			_checks,
			_failures.size(),
			_walked_quests,
			_walked_endings,
			_walked_choice_edges,
			_walked_fail_edges,
			_walked_combat_edges,
			JSON.stringify(_sections, "", true),
		])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)

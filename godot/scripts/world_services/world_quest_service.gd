class_name WorldQuestService
extends "res://scripts/world_services/world_service_base.gd"

## Service 6/11: Unified quest graph runtime (M3-06 SeedQuestRuntimeNode with
## pure-script fallback), campaign milestones, journal mirror, and hydro-mill
## contract lifecycle synchronized with Rust quest runtime.

# M1-11 canonical state keys
var _active_quests: Dictionary = {} # quest_id -> Dictionary{stage, accepted_tick}
var _completed_quests: PackedStringArray = PackedStringArray()
var _mill_contract_state: Dictionary = {"accepted": false, "settled": false, "flour_units": 0}

# M3-06 Native Rust SeedQuestRuntimeNode handle (strictly untyped Node)
var _quest_runtime_node: Node = null
var _owns_quest_runtime_node: bool = false
var _applied_ledger_gold: int = 0
var _applied_ledger_xp: int = 0

# Playable world journal & hydro-mill contract mirror (single owner)
var _mill_contract_settled: bool = false
var _quests: Array[Dictionary] = [
	{
		"id": "q_hydro_mill",
		"title": "重启灰帆港水磨坊并交付首批面粉",
		"detail": "向磨坊总监托马斯承接委托，开启水闸 [G] 令水轮做功研磨 >= 2 袋面粉，并用橡木水桶 [2] 舀水注满蓝石石槽 (>= 10 L) 后回报结算",
		"completed": false,
	},
	{
		"id": "q_capital_tour",
		"title": "巡行烬冠王城六大城区",
		"detail": "按 M 打开王城舆图查看港湾、集市、公会台地与王城穹顶",
		"completed": false,
	},
	{
		"id": "q_wilds_hunt",
		"title": "演武林缘狼群与元素作业",
		"detail": "在城外荒野或广场使用长剑 [1]、水/火术 [3/4] 或精铁矿镐 [5] 演武作业",
		"completed": false,
	},
]


func get_service_id() -> StringName:
	return &"world_quest"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"quest.active_quests",
		"quest.completed_quests",
		"quest.mill_contract_state",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_clock", "world_society"])


# ------------------------------------------------------------------------------
# M3-06 Unified Quest Graph Runtime (SeedQuestRuntimeNode + graceful fallback)
# ------------------------------------------------------------------------------

func has_native_quest_runtime() -> bool:
	return _quest_runtime_node != null and is_instance_valid(_quest_runtime_node)


func get_quest_runtime_node() -> Node:
	return _quest_runtime_node


func load_compiled_quests(compiled_json: String = "") -> Dictionary:
	if has_native_quest_runtime() and _quest_runtime_node.has_method("load_compiled_quests"):
		var raw: Variant = _quest_runtime_node.call("load_compiled_quests", compiled_json)
		var parsed: Dictionary = _parse_json_reply(raw, "load_compiled_quests")
		if bool(parsed.get("ok", false)):
			_applied_ledger_gold = 0
			_applied_ledger_xp = 0
		return parsed
	return {
		"ok": true,
		"fallback": true,
		"quest_count": _quests.size(),
	}


func discover_offers(actor_id: int, event_payload: Dictionary = {}) -> Dictionary:
	if has_native_quest_runtime() and _quest_runtime_node.has_method("discover_offers"):
		var ev_json: String = JSON.stringify(event_payload) if not event_payload.is_empty() else JSON.stringify({
			"domain": "quest",
			"kind": "talk_npc",
			"tick": maxi(0, _last_tick),
			"entity_key": "world",
		})
		var raw: Variant = _quest_runtime_node.call("discover_offers", actor_id, ev_json)
		return _parse_json_reply(raw, "discover_offers")
	var offers: Array = []
	for q: Dictionary in _quests:
		if not bool(q.get("completed", false)):
			offers.append({"quest_id": str(q.get("id", "")), "title": str(q.get("title", ""))})
	return {"ok": true, "fallback": true, "actor_id": actor_id, "offer_count": offers.size(), "offers": offers}


func dispatch_world_event(event_payload: Dictionary) -> Dictionary:
	if has_native_quest_runtime() and _quest_runtime_node.has_method("dispatch_world_event"):
		var raw: Variant = _quest_runtime_node.call("dispatch_world_event", JSON.stringify(event_payload))
		var parsed: Dictionary = _parse_json_reply(raw, "dispatch_world_event")
		if bool(parsed.get("ok", false)):
			_sync_native_quest_rewards(parsed)
			if _context != null:
				_context.emit_domain_event(&"quest.world_event_dispatched", {
					"kind": str(event_payload.get("kind", "")),
					"delta_count": int(parsed.get("delta_count", 0)),
					"world_gold_credited": int(parsed.get("world_gold_credited", 0)),
					"world_xp_credited": int(parsed.get("world_xp_credited", 0)),
				}, _last_tick)
		return parsed
	return {"ok": true, "fallback": true, "delta_count": 0, "deltas": [], "world_gold_credited": 0, "world_xp_credited": 0}


func _sync_native_quest_rewards(parsed: Dictionary) -> void:
	var cum_gold: int = maxi(0, int(parsed.get("cumulative_gold", _applied_ledger_gold)))
	var cum_xp: int = maxi(0, int(parsed.get("cumulative_xp", _applied_ledger_xp)))
	var gold_delta: int = maxi(0, cum_gold - _applied_ledger_gold)
	var xp_delta: int = maxi(0, cum_xp - _applied_ledger_xp)
	_applied_ledger_gold += gold_delta
	_applied_ledger_xp += xp_delta
	parsed["world_gold_credited"] = gold_delta
	parsed["world_xp_credited"] = xp_delta

	var w: Variant = _world()
	if w != null:
		if gold_delta > 0:
			w._inventory["copper"] = int(w._inventory.get("copper", 0)) + gold_delta
		if xp_delta > 0 and w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("get_rpg_progression"):
			var rpg: Variant = w._subsystem_hub.call("get_rpg_progression")
			if rpg != null and is_instance_valid(rpg) and rpg.has_method("award_sub_profession_xp"):
				rpg.call("award_sub_profession_xp", xp_delta)
		if gold_delta > 0:
			w.call("_refresh_hud_panels")

	var deltas_v: Variant = parsed.get("deltas", [])
	if deltas_v is Array:
		for d_raw: Variant in (deltas_v as Array):
			if not (d_raw is Dictionary):
				continue
			var d: Dictionary = d_raw as Dictionary
			var dkind: String = str(d.get("kind", "")).to_lower()
			var qid: String = str(d.get("quest_id", ""))
			if not qid.is_empty() and (dkind == "completed" or dkind == "ending_recorded"):
				if not _completed_quests.has(qid):
					_completed_quests.append(qid)
				_active_quests.erase(qid)
				for i: int in range(_quests.size()):
					if str(_quests[i].get("id", "")) == qid:
						_quests[i]["completed"] = true
						break


func get_reward_ledger_summary() -> Dictionary:
	return {
		"ok": true,
		"has_native_quest_runtime": has_native_quest_runtime(),
		"applied_world_gold": _applied_ledger_gold,
		"applied_world_xp": _applied_ledger_xp,
		"completed_endings": get_completed_endings(),
		"active_journal": get_active_journal(),
	}


func get_active_journal() -> Dictionary:
	if has_native_quest_runtime() and _quest_runtime_node.has_method("get_active_journal"):
		var raw: Variant = _quest_runtime_node.call("get_active_journal")
		var parsed: Dictionary = _parse_json_reply(raw, "get_active_journal")
		parsed["local_quests"] = _quests.duplicate(true)
		return parsed
	return {
		"ok": true,
		"fallback": true,
		"entry_count": _active_quests.size(),
		"entries": _active_quests.duplicate(true),
		"local_quests": _quests.duplicate(true),
	}


func get_completed_endings() -> Dictionary:
	if has_native_quest_runtime() and _quest_runtime_node.has_method("get_completed_endings"):
		var raw: Variant = _quest_runtime_node.call("get_completed_endings")
		return _parse_json_reply(raw, "get_completed_endings")
	return {
		"ok": true,
		"fallback": true,
		"ending_count": _completed_quests.size(),
		"world_ending_count": 0,
		"endings": Array(_completed_quests),
		"world_endings": [],
	}


# ------------------------------------------------------------------------------
# M1-11 Service Contract API
# ------------------------------------------------------------------------------

func accept_quest(quest_id: String, metadata: Dictionary = {}) -> Dictionary:
	var clean: String = quest_id.strip_edges()
	if clean.is_empty():
		return {"ok": false, "reason": "empty_quest_id"}
	if _completed_quests.has(clean):
		return {"ok": false, "reason": "already_completed"}
	_active_quests[clean] = {
		"stage": str(metadata.get("stage", "started")),
		"accepted_tick": _last_tick,
	}
	if has_native_quest_runtime() and _quest_runtime_node.has_method("accept_quest"):
		var actor_id: int = int(metadata.get("actor_id", 1))
		_quest_runtime_node.call("accept_quest", actor_id, clean, maxi(0, _last_tick))
	if _context != null:
		_context.emit_domain_event(&"quest.accepted", {"quest_id": clean}, _last_tick)
	return {"ok": true, "quest_id": clean}


func advance_quest_stage(quest_id: String, stage_id: String) -> Dictionary:
	if not _active_quests.has(quest_id):
		return {"ok": false, "reason": "quest_not_active"}
	var rec: Dictionary = _active_quests[quest_id] as Dictionary
	rec["stage"] = stage_id
	rec["updated_tick"] = _last_tick
	return {"ok": true, "quest_id": quest_id, "stage": stage_id}


func complete_quest(quest_id: String) -> Dictionary:
	if not _active_quests.has(quest_id):
		return {"ok": false, "reason": "quest_not_active"}
	_active_quests.erase(quest_id)
	if not _completed_quests.has(quest_id):
		_completed_quests.append(quest_id)
	var soc: Variant = _peer(&"world_society")
	if soc != null and soc.has_method("notify_quest_flag_changed"):
		soc.call("notify_quest_flag_changed", "flag_%s_completed" % quest_id, true)
	if _context != null:
		_context.emit_domain_event(&"quest.completed", {"quest_id": quest_id}, _last_tick)
	return {"ok": true, "quest_id": quest_id}


func get_quest_status(quest_id: String) -> String:
	if _completed_quests.has(quest_id):
		return "completed"
	if _active_quests.has(quest_id):
		return "active:%s" % str((_active_quests[quest_id] as Dictionary).get("stage", "started"))
	return "inactive"


func set_mill_contract_state(accepted: bool, settled: bool, flour_units: int) -> void:
	_mill_contract_settled = settled
	_mill_contract_state = {
		"accepted": accepted,
		"settled": settled,
		"flour_units": maxi(0, flour_units),
	}


# ------------------------------------------------------------------------------
# World Host Hydro-Mill Contract & Journal Completion Handlers
# ------------------------------------------------------------------------------

func sync_mill_quest_entry(st: Dictionary) -> void:
	var w: Variant = _world()
	var sluice_open: bool = bool(w._sluice_open) if w != null else false
	var q_stage: int = int(st.get("quest_stage", 0))
	var sacks: int = int(st.get("flour_sacks", 0))
	var trough_l: float = float(st.get("trough_liters", 0.0))
	var ready: bool = bool(st.get("ready_to_settle", false))
	set_mill_contract_state(q_stage >= 1, q_stage >= 3, sacks)
	var detail_str: String = ""
	match q_stage:
		0:
			detail_str = "向磨坊总监托马斯承接水磨坊委托 (当前未接单 | 水闸: %s)" % ("开启" if sluice_open else "关闭")
		1:
			detail_str = "开启水闸 [G] 磨制面粉 (%d/2 袋) 并用木桶 [2] 注入石槽 (%.1f/10.0 L)" % [sacks, trough_l]
		2:
			detail_str = "条件已满足 (面粉 %d/2 袋 | 石槽 %.1f/10.0 L)，向托马斯交付结算 (+120 铜币)" % [sacks, trough_l]
		_:
			detail_str = "已向磨坊总监托马斯完成权威交付并领取赏金 (+120 铜币 / +150 XP / +25 声望)"
	for i: int in range(_quests.size()):
		if str(_quests[i].get("id", "")) == "q_hydro_mill":
			_quests[i]["detail"] = detail_str
			_quests[i]["completed"] = (q_stage >= 3)
			_quests[i]["quest_stage"] = q_stage
			_quests[i]["ready_to_settle"] = ready
			break


func mill_accept_contract() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var res: Dictionary = w.call("submit_runtime_command", "mill_accept_contract", {}) as Dictionary
	if bool(res.get("ok", false)):
		w.call("_sync_mill_state_from_rust")
		accept_quest("q_hydro_mill", {"stage": "in_progress"})
		w.call("_play_sfx", "quest_chime")
		if w.hud != null:
			w.hud.show_toast("已承接磨坊总监托马斯委托: 磨粉 2 袋 + 石槽注水 10 L", 2.4)
			w.hud.push_log("承接 Rust 权威水磨坊委托 (Stage 1: InProgress)。", "action")
		w.call("_refresh_hud_panels")
	return res


func mill_settle_contract() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var res: Dictionary = w.call("submit_runtime_command", "mill_settle_contract", {}) as Dictionary
	if bool(res.get("ok", false)):
		var coins: int = int(res.get("coins_awarded", 120))
		var xp: int = int(res.get("xp_awarded", 150))
		var rep: int = int(res.get("reputation_awarded", 25))
		w._inventory["copper"] = int(w._inventory.get("copper", 0)) + coins
		w.call("_sync_mill_state_from_rust")
		complete_world_quest("q_hydro_mill")
		w.call("_play_sfx", "coin_clink")
		w.call("_play_sfx", "quest_chime")
		if w.hud != null:
			var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
			w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+%d 铜币 +%d XP" % [coins, xp], Color(1.0, 0.88, 0.34, 1.0), 1.35, w.player.camera if w.player != null else null)
			w.hud.show_toast("水磨坊委托权威结算完成: +%d 铜币 / +%d XP / +%d 公会声望!" % [coins, xp, rep], 2.8)
			w.hud.push_log("托马斯签发结算凭据 (%s): 交付 2 袋面粉，发放 +%d 铜币。" % [str(res.get("receipt_digest_sha256", "")).substr(0, 10), coins], "action")
		w.call("_refresh_hud_panels")
	else:
		w.call("_play_sfx", "ui_error")
		if w.hud != null:
			w.hud.show_toast("暂无法结算水磨坊委托 (%s)" % str(res.get("reason", "rejected")), 2.0)
	return res


func complete_world_quest(quest_id: String) -> void:
	var w: Variant = _world()
	if _active_quests.has(quest_id):
		complete_quest(quest_id)
	elif not _completed_quests.has(quest_id):
		_completed_quests.append(quest_id)
	for i: int in range(_quests.size()):
		if str(_quests[i]["id"]) == quest_id and not bool(_quests[i]["completed"]):
			_quests[i]["completed"] = true
			if w != null:
				w.call("_play_sfx", "quest_chime")
				if w.hud != null:
					w.hud.show_toast("任务达成: " + str(_quests[i]["title"]), 2.8)
					w.hud.push_log("任务达成: " + str(_quests[i]["title"]), "action")
				w.call("_refresh_hud_panels")
			return


func _parse_json_reply(raw: Variant, method_name: String) -> Dictionary:
	if raw is Dictionary:
		return (raw as Dictionary).duplicate(true)
	if raw is String:
		var parsed: Variant = JSON.parse_string(raw as String)
		if parsed is Dictionary:
			return parsed as Dictionary
	return {"ok": false, "reason": "invalid_%s_reply" % method_name}


func _instantiate_native_quest_node(context: WorldContext) -> void:
	_quest_runtime_node = null
	_owns_quest_runtime_node = false
	if context.quest_runtime_node != null and is_instance_valid(context.quest_runtime_node):
		_quest_runtime_node = context.quest_runtime_node
		return
	if context.world_root == null or not is_instance_valid(context.world_root):
		return
	var target_cls: StringName = &""
	if ClassDB.class_exists(&"SeedQuestRuntimeNode"):
		target_cls = &"SeedQuestRuntimeNode"
	elif ClassDB.class_exists(&"QuestRuntimeNode"):
		target_cls = &"QuestRuntimeNode"
	if target_cls == &"":
		return
	var raw_node: Variant = ClassDB.instantiate(target_cls)
	if raw_node is Node:
		_quest_runtime_node = raw_node as Node
		_quest_runtime_node.name = "SeedQuestRuntimeNode"
		attach_owned_node(_quest_runtime_node, context.world_root)
		_owns_quest_runtime_node = true
		context.quest_runtime_node = _quest_runtime_node


# ------------------------------------------------------------------------------
# Unified Service Lifecycle
# ------------------------------------------------------------------------------

func _on_configure(context: WorldContext) -> Error:
	_active_quests.clear()
	_completed_quests = PackedStringArray()
	_mill_contract_state = {"accepted": false, "settled": false, "flour_units": 0}
	_mill_contract_settled = false
	_applied_ledger_gold = 0
	_applied_ledger_xp = 0
	_instantiate_native_quest_node(context)
	return OK


func _on_capture_state() -> Dictionary:
	var out: Dictionary = {
		"active_quests": _active_quests.duplicate(true),
		"completed_quests": Array(_completed_quests),
		"mill_contract_state": _mill_contract_state.duplicate(true),
		"applied_ledger_gold": _applied_ledger_gold,
		"applied_ledger_xp": _applied_ledger_xp,
	}
	if has_native_quest_runtime() and _quest_runtime_node.has_method("capture_state_json"):
		out["native_quest_state_json"] = str(_quest_runtime_node.call("capture_state_json"))
	return out


func _on_restore_state(data: Dictionary) -> Error:
	_active_quests = (data.get("active_quests", {}) as Dictionary).duplicate(true)
	_completed_quests = PackedStringArray()
	for q_v: Variant in (data.get("completed_quests", []) as Array):
		_completed_quests.append(str(q_v))
	_mill_contract_state = (data.get("mill_contract_state", {}) as Dictionary).duplicate(true)
	_mill_contract_settled = bool(_mill_contract_state.get("settled", false))
	_applied_ledger_gold = maxi(0, int(data.get("applied_ledger_gold", 0)))
	_applied_ledger_xp = maxi(0, int(data.get("applied_ledger_xp", 0)))
	var native_json: String = str(data.get("native_quest_state_json", ""))
	if not native_json.is_empty() and has_native_quest_runtime() and _quest_runtime_node.has_method("restore_state_json"):
		var rres: Dictionary = _parse_json_reply(_quest_runtime_node.call("restore_state_json", native_json), "restore_state_json")
		if not bool(rres.get("ok", false)):
			return ERR_INVALID_DATA
	for i: int in range(_quests.size()):
		var qid: String = str(_quests[i].get("id", ""))
		_quests[i]["completed"] = _completed_quests.has(qid)
	return OK


func _on_shutdown() -> void:
	if _context != null and _owns_quest_runtime_node and _context.quest_runtime_node == _quest_runtime_node:
		_context.quest_runtime_node = null
	_quest_runtime_node = null
	_owns_quest_runtime_node = false

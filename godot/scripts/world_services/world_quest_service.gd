class_name WorldQuestService
extends "res://scripts/world_services/world_service_base.gd"

## Service 6/11: Unified quest graph runtime (M3-06 SeedQuestRuntimeNode with
## pure-script fallback), M4-05B desktop authored quest packs runtime
## (res://data/quest_packs_v1.json -> 12 packs / 49 quests / 147 endings),
## M4-05C migrated capital NPC commissions runtime
## (res://data/legacy_npc_quests_v1.json -> 7 quests / 14 endings / 7 failure outcomes),
## campaign milestones, journal mirror, and hydro-mill contract lifecycle
## synchronized with Rust quest runtime.

const AUTHORED_QUEST_PACKS_PATH: String = "res://data/quest_packs_v1.json"
const LEGACY_NPC_QUESTS_PATH: String = "res://data/legacy_npc_quests_v1.json"
const AUTHORED_TICKS_PER_HOUR: int = 3600

const CANONICAL_AUTHORED_REGIONS: Array[String] = [
	"hub_grand_freeport",
	"capital_morningstar_dawncrest",
	"capital_emeraldbough_whitebirch",
	"capital_copperanvil_ironvein",
	"capital_ironthorn_frostgate",
	"wilderness",
]

const FREEPORT_DISTRICT_IDS: Array[String] = [
	"hydro_mill",
	"harbor_quay",
	"market_plaza",
	"guild_terrace",
	"citadel_crown",
	"wilds_camp",
]

const WORLD_BIOME_TO_QUEST_BIOME: Dictionary = {
	"coastal_bay": "ocean_coast",
	"wildflower_meadow": "rolling_hills",
	"whispering_forest": "forest",
	"marsh_fen": "river_network",
	"terracotta_canyon": "rolling_hills",
	"highland_steppe": "rolling_hills",
	"basalt_gorge": "alpine_mountain",
	"alpine_snowpeak": "alpine_mountain",
}

const AUTHORED_FACTION_TO_LIVING_FACTION: Dictionary = {
	"kingdom_greyharbor_south": "harbor_merchants",
	"hub_grand_freeport": "harbor_merchants",
	"harbor_merchants": "harbor_merchants",
	"kingdom_morningstar": "morningstar_guild",
	"concord_emerald_bough": "morningstar_guild",
	"morningstar_guild": "morningstar_guild",
	"commonwealth_copperanvil": "iron_anvil_guild",
	"iron_anvil_guild": "iron_anvil_guild",
	"marches_ironthorn": "cinder_garrison",
	"cinder_garrison": "cinder_garrison",
}

const REGIONAL_SETTLEMENT_QUEST_MAP: Dictionary = {
	# 5 Frozen Capitals (world_atlas_v1.json)
	"pilot_port_hydro_megacity": {
		"site_id": "pilot_port_hydro_megacity",
		"name_zh": "灰帆港",
		"kind": "capital",
		"primary_quest_region": "hub_grand_freeport",
		"secondary_quest_regions": ["wilderness"],
		"quest_biome": "ocean_coast",
		"society_region_id": "market_plaza",
		"society_faction_id": "harbor_merchants",
		"staple_item_id": "flour_sacks",
		"rumor_origin_npc": "npc_harbor_merchant_selene",
		"includes_legacy_npc_quests": true,
	},
	"capital_morningstar_dawncrest": {
		"site_id": "capital_morningstar_dawncrest",
		"name_zh": "晨辉城",
		"kind": "capital",
		"primary_quest_region": "capital_morningstar_dawncrest",
		"secondary_quest_regions": ["wilderness"],
		"quest_biome": "rolling_hills",
		"society_region_id": "capital_morningstar_dawncrest",
		"society_faction_id": "morningstar_guild",
		"staple_item_id": "grain",
		"rumor_origin_npc": "npc_guild_master_aldric",
		"includes_legacy_npc_quests": false,
	},
	"capital_emeraldbough_whitebirch": {
		"site_id": "capital_emeraldbough_whitebirch",
		"name_zh": "白桦城",
		"kind": "capital",
		"primary_quest_region": "capital_emeraldbough_whitebirch",
		"secondary_quest_regions": ["wilderness"],
		"quest_biome": "forest",
		"society_region_id": "capital_emeraldbough_whitebirch",
		"society_faction_id": "morningstar_guild",
		"staple_item_id": "wild_herbs",
		"rumor_origin_npc": "npc_guild_master_aldric",
		"includes_legacy_npc_quests": false,
	},
	"capital_copperanvil_ironvein": {
		"site_id": "capital_copperanvil_ironvein",
		"name_zh": "铁脉城",
		"kind": "capital",
		"primary_quest_region": "capital_copperanvil_ironvein",
		"secondary_quest_regions": ["wilderness"],
		"quest_biome": "rolling_hills",
		"society_region_id": "capital_copperanvil_ironvein",
		"society_faction_id": "iron_anvil_guild",
		"staple_item_id": "iron_ingots",
		"rumor_origin_npc": "npc_blacksmith_bren",
		"includes_legacy_npc_quests": false,
	},
	"capital_ironthorn_frostgate": {
		"site_id": "capital_ironthorn_frostgate",
		"name_zh": "霜关城",
		"kind": "capital",
		"primary_quest_region": "capital_ironthorn_frostgate",
		"secondary_quest_regions": ["wilderness"],
		"quest_biome": "alpine_mountain",
		"society_region_id": "capital_ironthorn_frostgate",
		"society_faction_id": "cinder_garrison",
		"staple_item_id": "iron_ingots",
		"rumor_origin_npc": "npc_guard_citadel_03",
		"includes_legacy_npc_quests": false,
	},
	# 9 Anchored Towns (world_atlas_v1.json)
	"town_caravan_crossing": {
		"site_id": "town_caravan_crossing",
		"name_zh": "风帆驿镇",
		"kind": "town",
		"primary_quest_region": "wilderness",
		"secondary_quest_regions": ["hub_grand_freeport", "capital_morningstar_dawncrest"],
		"quest_biome": "rolling_hills",
		"society_region_id": "town_caravan_crossing",
		"society_faction_id": "harbor_merchants",
		"staple_item_id": "flour_sacks",
		"rumor_origin_npc": "npc_harbor_merchant_selene",
		"includes_legacy_npc_quests": false,
	},
	"town_silver_claim": {
		"site_id": "town_silver_claim",
		"name_zh": "青纹银镇",
		"kind": "town",
		"primary_quest_region": "wilderness",
		"secondary_quest_regions": ["capital_copperanvil_ironvein"],
		"quest_biome": "rolling_hills",
		"society_region_id": "town_silver_claim",
		"society_faction_id": "iron_anvil_guild",
		"staple_item_id": "iron_ingots",
		"rumor_origin_npc": "npc_blacksmith_bren",
		"includes_legacy_npc_quests": false,
	},
	"town_steppe": {
		"site_id": "town_steppe",
		"name_zh": "苍风集",
		"kind": "town",
		"primary_quest_region": "wilderness",
		"secondary_quest_regions": ["capital_copperanvil_ironvein"],
		"quest_biome": "rolling_hills",
		"society_region_id": "town_steppe",
		"society_faction_id": "morningstar_guild",
		"staple_item_id": "grain",
		"rumor_origin_npc": "npc_guild_master_aldric",
		"includes_legacy_npc_quests": false,
	},
	"town_observatory": {
		"site_id": "town_observatory",
		"name_zh": "云顶镇",
		"kind": "town",
		"primary_quest_region": "wilderness",
		"secondary_quest_regions": ["capital_ironthorn_frostgate"],
		"quest_biome": "alpine_mountain",
		"society_region_id": "town_observatory",
		"society_faction_id": "cinder_garrison",
		"staple_item_id": "iron_ingots",
		"rumor_origin_npc": "npc_guard_citadel_03",
		"includes_legacy_npc_quests": false,
	},
	"town_mistfen": {
		"site_id": "town_mistfen",
		"name_zh": "雾泽寨",
		"kind": "town",
		"primary_quest_region": "wilderness",
		"secondary_quest_regions": ["hub_grand_freeport", "capital_morningstar_dawncrest"],
		"quest_biome": "river_network",
		"society_region_id": "town_mistfen",
		"society_faction_id": "harbor_merchants",
		"staple_item_id": "wild_herbs",
		"rumor_origin_npc": "npc_harbor_merchant_selene",
		"includes_legacy_npc_quests": false,
	},
	"town_oak_ring": {
		"site_id": "town_oak_ring",
		"name_zh": "古橡镇",
		"kind": "town",
		"primary_quest_region": "wilderness",
		"secondary_quest_regions": ["capital_emeraldbough_whitebirch"],
		"quest_biome": "forest",
		"society_region_id": "town_oak_ring",
		"society_faction_id": "morningstar_guild",
		"staple_item_id": "wild_herbs",
		"rumor_origin_npc": "npc_guild_master_aldric",
		"includes_legacy_npc_quests": false,
	},
	"town_copper_springs": {
		"site_id": "town_copper_springs",
		"name_zh": "铜泉关",
		"kind": "town",
		"primary_quest_region": "wilderness",
		"secondary_quest_regions": ["capital_copperanvil_ironvein"],
		"quest_biome": "rolling_hills",
		"society_region_id": "town_copper_springs",
		"society_faction_id": "iron_anvil_guild",
		"staple_item_id": "iron_ingots",
		"rumor_origin_npc": "npc_blacksmith_bren",
		"includes_legacy_npc_quests": false,
	},
	"town_white_horn": {
		"site_id": "town_white_horn",
		"name_zh": "白角哨镇",
		"kind": "town",
		"primary_quest_region": "wilderness",
		"secondary_quest_regions": ["capital_ironthorn_frostgate"],
		"quest_biome": "alpine_mountain",
		"society_region_id": "town_white_horn",
		"society_faction_id": "cinder_garrison",
		"staple_item_id": "iron_ingots",
		"rumor_origin_npc": "npc_guard_citadel_03",
		"includes_legacy_npc_quests": false,
	},
	"town_eastmere": {
		"site_id": "town_eastmere",
		"name_zh": "东丘驿",
		"kind": "town",
		"primary_quest_region": "wilderness",
		"secondary_quest_regions": ["capital_emeraldbough_whitebirch", "capital_morningstar_dawncrest"],
		"quest_biome": "forest",
		"society_region_id": "town_eastmere",
		"society_faction_id": "morningstar_guild",
		"staple_item_id": "wild_herbs",
		"rumor_origin_npc": "npc_guild_master_aldric",
		"includes_legacy_npc_quests": false,
	},
}

# Cached parsed read-only authored quest pack catalog (pure Variant data, 0 nodes/RIDs)
static var _cached_authored_path: String = ""
static var _cached_authored_data: Dictionary = {}
static var _cached_authored_bundle_json: String = ""

# Cached parsed read-only migrated legacy NPC commissions catalog (pure Variant data, 0 nodes/RIDs)
static var _cached_legacy_npc_path: String = ""
static var _cached_legacy_npc_data: Dictionary = {}
static var _cached_legacy_npc_bundle_json: String = ""


static func clear_static_cache() -> void:
	_cached_authored_path = ""
	_cached_authored_data = {}
	_cached_authored_bundle_json = ""
	_cached_legacy_npc_path = ""
	_cached_legacy_npc_data = {}
	_cached_legacy_npc_bundle_json = ""

# M1-11 canonical state keys
var _active_quests: Dictionary = {} # quest_id -> Dictionary{stage, accepted_tick}
var _completed_quests: PackedStringArray = PackedStringArray()
var _mill_contract_state: Dictionary = {"accepted": false, "settled": false, "flour_units": 0}

# M3-06 Native Rust SeedQuestRuntimeNode handle (strictly untyped Node)
var _quest_runtime_node: Node = null
var _owns_quest_runtime_node: bool = false
var _applied_ledger_gold: int = 0
var _applied_ledger_xp: int = 0

# M4-05B Native Rust SeedQuestRuntimeNode for all 49 authored quest-pack quests
var _authored_pack_runtime_node: Node = null
var _owns_authored_pack_runtime_node: bool = false
var _authored_packs_loaded: bool = false
var _authored_packs_path: String = AUTHORED_QUEST_PACKS_PATH
var _authored_packs_digest: String = ""
var _authored_native_digest: String = ""
var _authored_pack_summary: Dictionary = {}
var _authored_quests_by_id: Dictionary = {}
var _authored_rewards_by_id: Dictionary = {}
var _authored_applied_ledger_gold: int = 0
var _authored_applied_ledger_xp: int = 0
var _authored_event_seq: int = 1
var _authored_unlock_flags: Dictionary = {}
var _authored_active_hooks: Dictionary = {}
var _authored_trade_price_deltas: Dictionary = {}
var _authored_claimed_rewards: Array = []
var _authored_quest_regions: Dictionary = {}
var _authored_expired_quests: Dictionary = {}

# M4-05C Native Rust SeedQuestRuntimeNode for all 7 migrated capital NPC quests
var _legacy_npc_runtime_node: Node = null
var _owns_legacy_npc_runtime_node: bool = false
var _legacy_npc_loaded: bool = false
var _legacy_npc_path: String = LEGACY_NPC_QUESTS_PATH
var _legacy_npc_digest: String = ""
var _legacy_npc_native_digest: String = ""
var _legacy_npc_summary: Dictionary = {}
var _legacy_npc_quests_by_id: Dictionary = {}
var _legacy_npc_by_actor_id: Dictionary = {}
var _legacy_npc_rewards_by_id: Dictionary = {}
var _legacy_npc_applied_ledger_gold: int = 0
var _legacy_npc_applied_ledger_xp: int = 0
var _legacy_npc_event_seq: int = 1
var _legacy_npc_unlock_flags: Dictionary = {}
var _legacy_npc_claimed_rewards: Array = []
var _legacy_npc_failed_quests: Dictionary = {}
var _society_aftermath_log: Array[Dictionary] = []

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
		"quest.authored_pack_state",
		"quest.legacy_npc_state",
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

	_credit_world_gold_and_xp(gold_delta, xp_delta)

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


func _credit_world_gold_and_xp(gold_delta: int, xp_delta: int) -> void:
	var w: Variant = _world()
	if w == null:
		return
	if gold_delta > 0:
		w._inventory["copper"] = int(w._inventory.get("copper", 0)) + gold_delta
	if xp_delta > 0 and w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("get_rpg_progression"):
		var rpg: Variant = w._subsystem_hub.call("get_rpg_progression")
		if rpg != null and is_instance_valid(rpg) and rpg.has_method("award_sub_profession_xp"):
			rpg.call("award_sub_profession_xp", xp_delta)
	if gold_delta > 0:
		w.call("_refresh_hud_panels")


func get_reward_ledger_summary() -> Dictionary:
	return {
		"ok": true,
		"has_native_quest_runtime": has_native_quest_runtime(),
		"has_authored_quest_packs": has_authored_quest_packs(),
		"has_legacy_npc_quests": has_legacy_npc_quests(),
		"applied_world_gold": _applied_ledger_gold + _authored_applied_ledger_gold + _legacy_npc_applied_ledger_gold,
		"applied_world_xp": _applied_ledger_xp + _authored_applied_ledger_xp + _legacy_npc_applied_ledger_xp,
		"default_applied_world_gold": _applied_ledger_gold,
		"default_applied_world_xp": _applied_ledger_xp,
		"authored_applied_world_gold": _authored_applied_ledger_gold,
		"authored_applied_world_xp": _authored_applied_ledger_xp,
		"authored_claimed_reward_count": _authored_claimed_rewards.size(),
		"legacy_npc_applied_world_gold": _legacy_npc_applied_ledger_gold,
		"legacy_npc_applied_world_xp": _legacy_npc_applied_ledger_xp,
		"legacy_npc_claimed_reward_count": _legacy_npc_claimed_rewards.size(),
		"completed_endings": get_completed_endings(),
		"authored_completed_endings": get_authored_completed_endings(),
		"legacy_npc_completed_endings": get_legacy_npc_completed_endings(),
		"legacy_npc_failed_quests": _legacy_npc_failed_quests.duplicate(true),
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
# M4-05B Desktop Authored Quest Packs Runtime (12 Packs / 49 Quests / 147 Endings)
# ------------------------------------------------------------------------------

func has_native_authored_quest_runtime() -> bool:
	return _authored_pack_runtime_node != null and is_instance_valid(_authored_pack_runtime_node)


func has_authored_quest_packs() -> bool:
	return _authored_packs_loaded and not _authored_quests_by_id.is_empty()


func get_authored_quest_runtime_node() -> Node:
	return _authored_pack_runtime_node


func get_authored_quest_pack_summary() -> Dictionary:
	return {
		"ok": _authored_packs_loaded,
		"path": _authored_packs_path,
		"has_native_runtime": has_native_authored_quest_runtime(),
		"content_digest_sha256": _authored_packs_digest,
		"native_digest": _authored_native_digest,
		"summary": _authored_pack_summary.duplicate(true),
		"quest_count": _authored_quests_by_id.size(),
		"reward_count": _authored_rewards_by_id.size(),
	}


func get_all_loaded_quest_counts() -> Dictionary:
	var default_count: int = _quests.size()
	if has_native_quest_runtime() and _quest_runtime_node.has_method("capture_state_json"):
		var snap: Dictionary = _parse_json_reply(_quest_runtime_node.call("capture_state_json"), "capture_state_json")
		var rt_v: Variant = snap.get("runtime", null)
		if rt_v is Dictionary:
			var comp_v: Variant = (rt_v as Dictionary).get("compiled", null)
			if comp_v is Dictionary and (comp_v as Dictionary).get("quests", null) is Dictionary:
				default_count = ((comp_v as Dictionary)["quests"] as Dictionary).size()
	var authored_count: int = _authored_quests_by_id.size()
	var legacy_npc_count: int = _legacy_npc_quests_by_id.size()
	return {
		"default_quests": default_count,
		"authored_quests": authored_count,
		"total_service_quests": default_count + authored_count,
		"legacy_npc_quests": legacy_npc_count,
		"total_desktop_service_quests": default_count + authored_count + legacy_npc_count,
	}


func get_authored_quest_ids() -> PackedStringArray:
	var keys: Array = _authored_quests_by_id.keys()
	keys.sort()
	var out: PackedStringArray = PackedStringArray()
	for k: Variant in keys:
		out.append(str(k))
	return out


func get_authored_quest_spec(quest_id: String) -> Dictionary:
	if not _authored_quests_by_id.has(quest_id):
		return {}
	return (_authored_quests_by_id[quest_id] as Dictionary).duplicate(true)


func get_authored_reward_spec(reward_id: String) -> Dictionary:
	if not _authored_rewards_by_id.has(reward_id):
		return {}
	return (_authored_rewards_by_id[reward_id] as Dictionary).duplicate(true)


func load_authored_quest_packs(json_path: String = AUTHORED_QUEST_PACKS_PATH) -> Dictionary:
	var target_path: String = json_path if not json_path.strip_edges().is_empty() else AUTHORED_QUEST_PACKS_PATH
	if _cached_authored_path != target_path or _cached_authored_data.is_empty() or _cached_authored_bundle_json.is_empty():
		if not FileAccess.file_exists(target_path):
			return {"ok": false, "reason": "authored_quest_packs_not_found", "path": target_path}
		var raw_text: String = FileAccess.get_file_as_string(target_path)
		var parsed_v: Variant = JSON.parse_string(raw_text)
		raw_text = ""
		if not (parsed_v is Dictionary):
			return {"ok": false, "reason": "invalid_authored_quest_packs_json", "path": target_path}
		var parsed_doc: Dictionary = parsed_v as Dictionary
		if not (parsed_doc.get("quests", null) is Dictionary) or not (parsed_doc.get("compiled_bundle", null) is Dictionary):
			return {"ok": false, "reason": "missing_quests_or_compiled_bundle", "path": target_path}
		_cached_authored_path = target_path
		_cached_authored_data = parsed_doc
		_cached_authored_bundle_json = JSON.stringify(_coerce_bundle_ints(parsed_doc["compiled_bundle"]))

	_authored_packs_path = target_path
	_authored_packs_digest = str(_cached_authored_data.get("content_digest_sha256", ""))
	_authored_pack_summary = (_cached_authored_data.get("summary", {}) as Dictionary).duplicate(true)
	_authored_quests_by_id = _cached_authored_data.get("quests", {}) as Dictionary
	_authored_rewards_by_id = _cached_authored_data.get("rewards", {}) as Dictionary

	_reset_authored_mutable_ledger()

	if has_native_authored_quest_runtime() and _authored_pack_runtime_node.has_method("load_compiled_quests"):
		var raw_load: Variant = _authored_pack_runtime_node.call("load_compiled_quests", _cached_authored_bundle_json)
		var loaded: Dictionary = _parse_json_reply(raw_load, "authored_load_compiled_quests")
		if not bool(loaded.get("ok", false)):
			_authored_packs_loaded = false
			return {
				"ok": false,
				"reason": "native_authored_bundle_load_failed",
				"error": str(loaded.get("error", "")),
				"path": target_path,
			}
		_authored_native_digest = str(loaded.get("content_digest", ""))
		_authored_packs_loaded = true
		return {
			"ok": true,
			"path": target_path,
			"pack_count": int(_authored_pack_summary.get("pack_count", 0)),
			"quest_count": int(loaded.get("quest_count", _authored_quests_by_id.size())),
			"ending_count": int(_authored_pack_summary.get("ending_count", 0)),
			"branch_count": int(_authored_pack_summary.get("total_directed_branches", 0)),
			"content_digest_sha256": _authored_packs_digest,
			"native_digest": _authored_native_digest,
		}

	_authored_packs_loaded = true
	return {
		"ok": true,
		"fallback": true,
		"path": target_path,
		"pack_count": int(_authored_pack_summary.get("pack_count", 0)),
		"quest_count": _authored_quests_by_id.size(),
		"ending_count": int(_authored_pack_summary.get("ending_count", 0)),
		"branch_count": int(_authored_pack_summary.get("total_directed_branches", 0)),
		"content_digest_sha256": _authored_packs_digest,
	}


func reset_authored_quest_runtime() -> Dictionary:
	return load_authored_quest_packs(_authored_packs_path)


func evaluate_authored_trigger(quest_id: String, context: Dictionary = {}) -> Dictionary:
	if not _authored_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_authored_quest", "quest_id": quest_id, "weight": 0.0}
	var q: Dictionary = _authored_quests_by_id[quest_id] as Dictionary
	var trig: Dictionary = q.get("trigger", {}) as Dictionary
	var alloc: Dictionary = q.get("allocation", {}) as Dictionary
	var tl_v: Variant = q.get("time_limit", null)

	var region_id: String = str(context.get("region_id", ""))
	var biome: String = str(context.get("biome", ""))
	var region_candidates: PackedStringArray = resolve_quest_region_candidates(region_id)
	var resolved_biome: String = resolve_quest_biome(biome, region_id)
	var weather: String = str(context.get("weather", ""))
	var time_of_day: String = str(context.get("time_of_day", ""))
	var hidden_luck: float = clampf(float(context.get("hidden_luck", 0.0)), 0.0, 1.0)
	var recent_behaviors: Array = context.get("recent_behaviors", []) as Array
	var item_tags: Array = context.get("item_tags", []) as Array
	var world_state: Dictionary = context.get("world_state", {}) as Dictionary

	if tl_v is Dictionary and str((tl_v as Dictionary).get("deadline_window", "")) == "storm_clears" and weather != "storm":
		return {"ok": false, "reason": "storm_weather_required", "quest_id": quest_id, "weight": 0.0}

	var req_hook: Variant = q.get("after_hook", null)
	if req_hook is String and not (req_hook as String).is_empty():
		if not bool(_authored_active_hooks.get(req_hook as String, false)):
			return {"ok": false, "reason": "missing_after_hook", "required_hook": req_hook, "quest_id": quest_id, "weight": 0.0}

	var alloc_regions: Array = alloc.get("regions", []) as Array
	var trig_regions: Array = trig.get("regions", []) as Array
	if not alloc_regions.is_empty() and not _any_region_matches(region_candidates, alloc_regions):
		return {"ok": false, "reason": "region_not_allowed", "quest_id": quest_id, "weight": 0.0}
	if not trig_regions.is_empty() and not _any_region_matches(region_candidates, trig_regions):
		return {"ok": false, "reason": "region_not_allowed", "quest_id": quest_id, "weight": 0.0}

	var trig_biomes: Array = trig.get("biomes", []) as Array
	if not trig_biomes.is_empty() and not trig_biomes.has(resolved_biome):
		return {"ok": false, "reason": "biome_not_allowed", "quest_id": quest_id, "weight": 0.0}

	var trig_weather: Array = trig.get("weather", []) as Array
	if not trig_weather.is_empty() and not trig_weather.has(weather):
		return {"ok": false, "reason": "weather_not_allowed", "quest_id": quest_id, "weight": 0.0}

	var trig_tod: Array = trig.get("time_of_day", []) as Array
	if not trig_tod.is_empty() and not trig_tod.has(time_of_day):
		return {"ok": false, "reason": "time_of_day_not_allowed", "quest_id": quest_id, "weight": 0.0}

	var min_luck: float = float(trig.get("min_hidden_luck", 0.0))
	if hidden_luck < min_luck:
		return {"ok": false, "reason": "hidden_luck_below_min", "quest_id": quest_id, "weight": 0.0}

	var beh_hooks: Array = trig.get("behavioral_hooks", []) as Array
	var item_tag_str: String = str(trig.get("item_tag", ""))
	var w: Variant = _world()
	for h_raw: Variant in beh_hooks:
		var h: String = str(h_raw)
		if h == "carried_item_tag":
			var has_tag: bool = item_tags.has(item_tag_str)
			if not has_tag and w != null and not item_tag_str.is_empty():
				has_tag = int(w._inventory.get(item_tag_str, 0)) > 0
			if not has_tag:
				return {"ok": false, "reason": "missing_item_tag", "item_tag": item_tag_str, "quest_id": quest_id, "weight": 0.0}
		elif not recent_behaviors.has(h):
			return {"ok": false, "reason": "missing_behavioral_hook", "hook": h, "quest_id": quest_id, "weight": 0.0}

	var preds: Array = trig.get("world_state_predicates", []) as Array
	for p_raw: Variant in preds:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		var pkey: String = str(p.get("key", ""))
		var pop: String = str(p.get("op", ""))
		var pval: float = float(p.get("value", 0.0))
		if not world_state.has(pkey):
			return {"ok": false, "reason": "missing_world_state_predicate", "predicate": pkey, "quest_id": quest_id, "weight": 0.0}
		var actual_val: float = float(world_state.get(pkey, 0.0))
		var pred_ok: bool = false
		if pop == "gte":
			pred_ok = actual_val >= pval
		elif pop == "lte":
			pred_ok = actual_val <= pval
		elif pop == "eq":
			pred_ok = is_equal_approx(actual_val, pval)
		if not pred_ok:
			return {"ok": false, "reason": "world_state_predicate_failed", "predicate": pkey, "quest_id": quest_id, "weight": 0.0}

	var curve: Dictionary = trig.get("luck_weight_curve", {}) as Dictionary
	var base_w: float = float(curve.get("base", 1.0))
	var gain_w: float = float(curve.get("gain", 0.0))
	var exp_w: float = float(curve.get("exponent", 1.0))
	var weight: float = clampf(base_w + gain_w * pow(hidden_luck, exp_w), 0.0, 1.0)
	return {"ok": true, "quest_id": quest_id, "weight": weight}


func discover_authored_quests(actor_id: int, context: Dictionary = {}) -> Dictionary:
	if not has_authored_quest_packs():
		return {"ok": false, "reason": "authored_quest_packs_not_loaded", "offer_count": 0, "offers": []}
	if not has_native_authored_quest_runtime():
		return {"ok": false, "reason": "native_authored_quest_runtime_unavailable", "offer_count": 0, "offers": []}

	var tick: int = maxi(0, int(context.get("tick", maxi(0, _last_tick))))
	var payload: Dictionary = {}
	var explicit_qid: String = str(context.get("quest_id", "")).strip_edges()
	if not explicit_qid.is_empty():
		payload["quest_id"] = explicit_qid

	var ev: Dictionary = {
		"domain": "quest",
		"kind": "quest_discover",
		"tick": tick,
		"actor_id": actor_id,
		"entity_key": explicit_qid if not explicit_qid.is_empty() else "authored_world",
		"payload": payload,
	}
	var native_res: Dictionary = _parse_json_reply(
		_authored_pack_runtime_node.call("discover_offers", actor_id, JSON.stringify(ev)),
		"authored_discover_offers"
	)
	if not bool(native_res.get("ok", false)):
		return native_res

	var eligible: Array = []
	for raw_offer: Variant in (native_res.get("offers", []) as Array):
		if not (raw_offer is Dictionary):
			continue
		var offer: Dictionary = raw_offer as Dictionary
		var qid: String = str(offer.get("quest_id", ""))
		if qid.is_empty() or not _authored_quests_by_id.has(qid):
			continue
		var trig_eval: Dictionary = evaluate_authored_trigger(qid, context)
		if not bool(trig_eval.get("ok", false)):
			continue
		var q: Dictionary = _authored_quests_by_id[qid] as Dictionary
		var enriched: Dictionary = offer.duplicate(true)
		enriched["pack_id"] = str(q.get("pack_id", ""))
		enriched["tier"] = str(q.get("tier", ""))
		enriched["trigger_weight"] = float(trig_eval.get("weight", 1.0))
		enriched["allowed_regions"] = (q.get("trigger", {}) as Dictionary).get("regions", []).duplicate()
		eligible.append(enriched)

	return {
		"ok": true,
		"actor_id": actor_id,
		"tick": tick,
		"offer_count": eligible.size(),
		"offers": eligible,
	}


static func get_all_settlement_quest_profiles() -> Dictionary:
	return REGIONAL_SETTLEMENT_QUEST_MAP.duplicate(true)


static func resolve_settlement_quest_profile(site_or_district_id: String) -> Dictionary:
	var clean: String = site_or_district_id.strip_edges()
	if REGIONAL_SETTLEMENT_QUEST_MAP.has(clean):
		return (REGIONAL_SETTLEMENT_QUEST_MAP[clean] as Dictionary).duplicate(true)
	if clean == "hub_grand_freeport" or clean == "kingdom_greyharbor_south" or FREEPORT_DISTRICT_IDS.has(clean):
		return (REGIONAL_SETTLEMENT_QUEST_MAP["pilot_port_hydro_megacity"] as Dictionary).duplicate(true)
	match clean:
		"kingdom_morningstar":
			return (REGIONAL_SETTLEMENT_QUEST_MAP["capital_morningstar_dawncrest"] as Dictionary).duplicate(true)
		"concord_emerald_bough":
			return (REGIONAL_SETTLEMENT_QUEST_MAP["capital_emeraldbough_whitebirch"] as Dictionary).duplicate(true)
		"commonwealth_copperanvil":
			return (REGIONAL_SETTLEMENT_QUEST_MAP["capital_copperanvil_ironvein"] as Dictionary).duplicate(true)
		"marches_ironthorn":
			return (REGIONAL_SETTLEMENT_QUEST_MAP["capital_ironthorn_frostgate"] as Dictionary).duplicate(true)
		"wilderness":
			return {
				"site_id": "wilderness",
				"name_zh": "大陆荒野",
				"kind": "wilderness",
				"primary_quest_region": "wilderness",
				"secondary_quest_regions": [],
				"quest_biome": "rolling_hills",
				"society_region_id": "wilds_camp",
				"society_faction_id": "morningstar_guild",
				"staple_item_id": "wild_herbs",
				"rumor_origin_npc": "npc_guild_master_aldric",
				"includes_legacy_npc_quests": false,
			}
	return (REGIONAL_SETTLEMENT_QUEST_MAP["pilot_port_hydro_megacity"] as Dictionary).duplicate(true)


static func resolve_quest_region_candidates(region_id: String) -> PackedStringArray:
	var clean: String = region_id.strip_edges()
	if clean.is_empty():
		return PackedStringArray([""])
	if CANONICAL_AUTHORED_REGIONS.has(clean):
		return PackedStringArray([clean])
	if clean == "pilot_port_hydro_megacity" or FREEPORT_DISTRICT_IDS.has(clean):
		return PackedStringArray(["hub_grand_freeport"])
	if REGIONAL_SETTLEMENT_QUEST_MAP.has(clean):
		var prof: Dictionary = REGIONAL_SETTLEMENT_QUEST_MAP[clean] as Dictionary
		var out := PackedStringArray()
		var prim: String = str(prof.get("primary_quest_region", ""))
		if not prim.is_empty():
			out.append(prim)
		for sec_v: Variant in (prof.get("secondary_quest_regions", []) as Array):
			var sec_s: String = str(sec_v)
			if not sec_s.is_empty() and not out.has(sec_s):
				out.append(sec_s)
		return out
	return PackedStringArray([clean])


static func resolve_quest_biome(raw_biome: String, region_id: String = "") -> String:
	var clean: String = raw_biome.strip_edges()
	if not clean.is_empty():
		if WORLD_BIOME_TO_QUEST_BIOME.has(clean):
			return str(WORLD_BIOME_TO_QUEST_BIOME[clean])
		return clean
	var clean_reg: String = region_id.strip_edges()
	if REGIONAL_SETTLEMENT_QUEST_MAP.has(clean_reg):
		return str((REGIONAL_SETTLEMENT_QUEST_MAP[clean_reg] as Dictionary).get("quest_biome", ""))
	if FREEPORT_DISTRICT_IDS.has(clean_reg):
		return "ocean_coast"
	return ""


static func _any_region_matches(candidates: PackedStringArray, allowed: Array) -> bool:
	for cand: String in candidates:
		if allowed.has(cand):
			return true
	return false


func list_authored_quests_for_settlement(site_or_district_id: String) -> Array[Dictionary]:
	var prof: Dictionary = resolve_settlement_quest_profile(site_or_district_id)
	var regions := PackedStringArray()
	var prim: String = str(prof.get("primary_quest_region", ""))
	if not prim.is_empty():
		regions.append(prim)
	for sec_v: Variant in (prof.get("secondary_quest_regions", []) as Array):
		var sec_s: String = str(sec_v)
		if not sec_s.is_empty() and not regions.has(sec_s):
			regions.append(sec_s)
	var q_biome: String = str(prof.get("quest_biome", ""))
	var out: Array[Dictionary] = []
	var keys: Array = _authored_quests_by_id.keys()
	keys.sort()
	for qid_v: Variant in keys:
		var qid: String = str(qid_v)
		var q: Dictionary = _authored_quests_by_id[qid] as Dictionary
		var trig: Dictionary = q.get("trigger", {}) as Dictionary
		var alloc: Dictionary = q.get("allocation", {}) as Dictionary
		var trig_regs: Array = trig.get("regions", []) as Array
		var alloc_regs: Array = alloc.get("regions", []) as Array
		if not alloc_regs.is_empty() and not _any_region_matches(regions, alloc_regs):
			continue
		if not trig_regs.is_empty() and not _any_region_matches(regions, trig_regs):
			continue
		var trig_biomes: Array = trig.get("biomes", []) as Array
		if not trig_biomes.is_empty() and not q_biome.is_empty() and not trig_biomes.has(q_biome):
			continue
		out.append({
			"quest_id": qid,
			"pack_id": str(q.get("pack_id", "")),
			"title_zh": str(q.get("title_zh", qid)),
			"tier": str(q.get("tier", "")),
			"regions": trig_regs.duplicate(),
			"biomes": trig_biomes.duplicate(),
		})
	return out


func discover_regional_settlement_quests(
	actor_id: int,
	site_or_district_id: String,
	context: Dictionary = {}
) -> Dictionary:
	var prof: Dictionary = resolve_settlement_quest_profile(site_or_district_id)
	var eff_tick: int = maxi(0, int(context.get("tick", maxi(0, _last_tick))))
	var search_regions: Array[String] = []
	var prim: String = str(prof.get("primary_quest_region", ""))
	if not prim.is_empty():
		search_regions.append(prim)
	for sec_v: Variant in (prof.get("secondary_quest_regions", []) as Array):
		var sec_s: String = str(sec_v)
		if not sec_s.is_empty() and not search_regions.has(sec_s):
			search_regions.append(sec_s)

	var seen: Dictionary = {}
	var merged_offers: Array = []
	var used_native: bool = has_native_authored_quest_runtime() and has_authored_quest_packs()
	if used_native:
		for reg_id: String in search_regions:
			var q_ctx: Dictionary = context.duplicate(true)
			q_ctx["region_id"] = reg_id
			if not q_ctx.has("biome"):
				q_ctx["biome"] = str(prof.get("quest_biome", "rolling_hills"))
			if not q_ctx.has("weather"):
				q_ctx["weather"] = "clear"
			if not q_ctx.has("time_of_day"):
				q_ctx["time_of_day"] = "day"
			if not q_ctx.has("hidden_luck"):
				q_ctx["hidden_luck"] = 0.75
			q_ctx["tick"] = eff_tick
			var disc: Dictionary = discover_authored_quests(actor_id, q_ctx)
			for off_v: Variant in (disc.get("offers", []) as Array):
				if off_v is Dictionary:
					var off: Dictionary = off_v as Dictionary
					var qid: String = str(off.get("quest_id", ""))
					if not qid.is_empty() and not seen.has(qid):
						seen[qid] = true
						merged_offers.append(off)
	else:
		for row: Dictionary in list_authored_quests_for_settlement(site_or_district_id):
			var qid_fb: String = str(row.get("quest_id", ""))
			if not qid_fb.is_empty() and not seen.has(qid_fb):
				seen[qid_fb] = true
				merged_offers.append(row)

	var legacy_offers: Array = []
	if bool(prof.get("includes_legacy_npc_quests", false)):
		if has_native_legacy_npc_quest_runtime() and has_legacy_npc_quests():
			var leg_res: Dictionary = discover_legacy_npc_quests(actor_id, "", eff_tick)
			legacy_offers = (leg_res.get("offers", []) as Array).duplicate(true)
		else:
			for lqid: String in get_legacy_npc_quest_ids():
				var lq: Dictionary = get_legacy_npc_quest_spec(lqid)
				legacy_offers.append({
					"quest_id": lqid,
					"npc_id": str(lq.get("npc_id", "")),
					"title_zh": str(lq.get("title_zh", lqid)),
				})

	return {
		"ok": true,
		"site_id": str(prof.get("site_id", site_or_district_id)),
		"name_zh": str(prof.get("name_zh", site_or_district_id)),
		"kind": str(prof.get("kind", "town")),
		"resolved_regions": search_regions,
		"quest_biome": str(prof.get("quest_biome", "")),
		"society_region_id": str(prof.get("society_region_id", "")),
		"society_faction_id": str(prof.get("society_faction_id", "")),
		"native_runtime": used_native,
		"offer_count": merged_offers.size(),
		"offers": merged_offers,
		"legacy_npc_offer_count": legacy_offers.size(),
		"legacy_npc_offers": legacy_offers,
		"catalog_matches": list_authored_quests_for_settlement(site_or_district_id).size(),
	}


func get_regional_quest_board(
	actor_id: int,
	site_or_district_id: String,
	context: Dictionary = {}
) -> Dictionary:
	return discover_regional_settlement_quests(actor_id, site_or_district_id, context)


func start_authored_quest(actor_id: int, quest_id: String, context: Dictionary = {}) -> Dictionary:
	if not has_authored_quest_packs() or not has_native_authored_quest_runtime():
		return {"ok": false, "reason": "authored_quest_runtime_unavailable", "quest_id": quest_id}
	if not _authored_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_authored_quest", "quest_id": quest_id}

	var tick: int = maxi(0, int(context.get("tick", maxi(0, _last_tick))))
	var skip_trigger: bool = bool(context.get("skip_trigger_check", false))
	if not skip_trigger:
		var trig_eval: Dictionary = evaluate_authored_trigger(quest_id, context)
		if not bool(trig_eval.get("ok", false)):
			return trig_eval

	# Confirm native Rust runtime agrees prerequisites, cooldowns, and unique locks are satisfied.
	var probe_ctx: Dictionary = context.duplicate(true)
	probe_ctx["quest_id"] = quest_id
	probe_ctx["tick"] = tick
	var probe_ev: Dictionary = {
		"domain": "quest",
		"kind": "quest_discover",
		"tick": tick,
		"actor_id": actor_id,
		"entity_key": quest_id,
		"payload": {"quest_id": quest_id},
	}
	var native_probe: Dictionary = _parse_json_reply(
		_authored_pack_runtime_node.call("discover_offers", actor_id, JSON.stringify(probe_ev)),
		"authored_discover_probe"
	)
	if not bool(native_probe.get("ok", false)) or int(native_probe.get("offer_count", 0)) <= 0:
		var reason: String = "prerequisite_or_cooldown_not_met"
		if _authored_expired_quests.has(quest_id):
			reason = "quest_expired"
		elif _has_authored_completed_ending(quest_id):
			var q_spec: Dictionary = _authored_quests_by_id[quest_id] as Dictionary
			var trig: Dictionary = q_spec.get("trigger", {}) as Dictionary
			if not bool(trig.get("repeatable", false)):
				reason = "already_completed"
			else:
				reason = "cooldown_active"
		return {"ok": false, "reason": reason, "quest_id": quest_id, "tick": tick}

	var accept_ev: Dictionary = {
		"seq": _alloc_authored_seq(),
		"tick": tick,
		"domain": "quest",
		"kind": "quest_accept",
		"actor_id": actor_id,
		"entity_key": quest_id,
		"payload": {"quest_id": quest_id},
	}
	var parsed: Dictionary = _parse_json_reply(
		_authored_pack_runtime_node.call("dispatch_world_event", JSON.stringify(accept_ev)),
		"authored_start_quest"
	)
	if not bool(parsed.get("ok", false)):
		return parsed

	var q: Dictionary = _authored_quests_by_id[quest_id] as Dictionary
	var start_region: String = str(context.get("region_id", ""))
	if start_region.is_empty():
		var regs: Array = (q.get("trigger", {}) as Dictionary).get("regions", []) as Array
		start_region = str(regs[0]) if not regs.is_empty() else "unrestricted"
	_authored_quest_regions[quest_id] = start_region

	var entry: Dictionary = _find_authored_active_entry(quest_id)
	var stage_id: String = str(entry.get("current_stage", str(q.get("start_stage", ""))))
	var deadline_tick: Variant = entry.get("deadline_tick", null)
	_active_quests[quest_id] = {
		"stage": stage_id,
		"accepted_tick": tick,
		"source": "authored_pack",
	}
	if _context != null:
		_context.emit_domain_event(&"quest.authored_started", {
			"quest_id": quest_id,
			"stage_id": stage_id,
			"region_id": start_region,
		}, tick)

	return {
		"ok": true,
		"quest_id": quest_id,
		"stage_id": stage_id,
		"region_id": start_region,
		"deadline_tick": deadline_tick,
		"delta_count": int(parsed.get("delta_count", 0)),
		"deltas": parsed.get("deltas", []),
	}


func get_authored_stage_view(quest_id: String, context: Dictionary = {}) -> Dictionary:
	if not has_authored_quest_packs() or not has_native_authored_quest_runtime():
		return {"ok": false, "reason": "authored_quest_runtime_unavailable", "quest_id": quest_id}
	if not _authored_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_authored_quest", "quest_id": quest_id}

	var entry: Dictionary = _find_authored_active_entry(quest_id)
	if entry.is_empty():
		return {"ok": false, "reason": "quest_not_active", "quest_id": quest_id}

	var stage_id: String = str(entry.get("current_stage", ""))
	var q: Dictionary = _authored_quests_by_id[quest_id] as Dictionary
	var stage: Dictionary = _find_authored_stage(q, stage_id)
	if stage.is_empty():
		return {"ok": false, "reason": "unknown_stage", "quest_id": quest_id, "stage_id": stage_id}

	var missing: Array[String] = _evaluate_stage_requirements(q, stage, context)
	if not missing.is_empty():
		return {
			"ok": true,
			"quest_id": quest_id,
			"stage_id": stage_id,
			"waiting": true,
			"missing_requires": missing,
			"objective_zh": str(stage.get("objective_zh", "")),
			"deadline_tick": entry.get("deadline_tick", null),
		}

	if str(stage.get("kind", "")) == "combat":
		return {
			"ok": true,
			"quest_id": quest_id,
			"stage_id": stage_id,
			"waiting": false,
			"is_combat": true,
			"combat": (stage.get("combat", {}) as Dictionary).duplicate(true),
			"objective_zh": str(stage.get("objective_zh", "")),
			"journal_zh": str(stage.get("journal_zh", "")),
			"deadline_tick": entry.get("deadline_tick", null),
		}

	var dlg_id: String = str(stage.get("dialogue", ""))
	var dialogues: Dictionary = q.get("dialogues", {}) as Dictionary
	var dlg: Dictionary = dialogues.get(dlg_id, {}) as Dictionary
	return {
		"ok": true,
		"quest_id": quest_id,
		"stage_id": stage_id,
		"waiting": false,
		"is_combat": false,
		"speaker": str(dlg.get("speaker", "")),
		"text": str(dlg.get("text", "")),
		"choices": (dlg.get("choices", []) as Array).duplicate(true),
		"objective_zh": str(stage.get("objective_zh", "")),
		"journal_zh": str(stage.get("journal_zh", "")),
		"clue_flavor_zh": stage.get("clue_flavor_zh", null),
		"deadline_tick": entry.get("deadline_tick", null),
	}


func choose_authored_branch(actor_id: int, quest_id: String, choice_id: String, context: Dictionary = {}) -> Dictionary:
	if not has_authored_quest_packs() or not has_native_authored_quest_runtime():
		return {"ok": false, "reason": "authored_quest_runtime_unavailable", "quest_id": quest_id}
	if not _authored_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_authored_quest", "quest_id": quest_id}

	var tick: int = maxi(0, int(context.get("tick", maxi(0, _last_tick))))
	var q: Dictionary = _authored_quests_by_id[quest_id] as Dictionary
	var entry: Dictionary = _find_authored_active_entry(quest_id)
	if entry.is_empty():
		return {"ok": false, "reason": "quest_not_active", "quest_id": quest_id}

	# Enforce deadline expiry before accepting a choice on or past deadline tick.
	var deadline_v: Variant = entry.get("deadline_tick", null)
	if deadline_v != null and tick >= int(deadline_v):
		var exp_res: Dictionary = advance_authored_tick(actor_id, tick, context)
		return {
			"ok": false,
			"expired": true,
			"reason": "deadline_expired",
			"quest_id": quest_id,
			"tick": tick,
			"tick_result": exp_res,
		}

	var view: Dictionary = get_authored_stage_view(quest_id, context)
	if not bool(view.get("ok", false)):
		return view
	if bool(view.get("waiting", false)):
		return {
			"ok": false,
			"waiting": true,
			"reason": "stage_requirement_not_met",
			"quest_id": quest_id,
			"stage_id": str(view.get("stage_id", "")),
			"missing_requires": view.get("missing_requires", []),
		}
	if bool(view.get("is_combat", false)):
		return {
			"ok": false,
			"is_combat": true,
			"reason": "combat_stage_requires_resolution",
			"quest_id": quest_id,
			"stage_id": str(view.get("stage_id", "")),
		}

	var from_stage: String = str(view.get("stage_id", ""))
	var chosen: Dictionary = {}
	for c_raw: Variant in (view.get("choices", []) as Array):
		if c_raw is Dictionary and str((c_raw as Dictionary).get("id", "")) == choice_id:
			chosen = c_raw as Dictionary
			break
	if chosen.is_empty():
		return {"ok": false, "reason": "unknown_choice_id", "quest_id": quest_id, "stage_id": from_stage, "choice_id": choice_id}

	var event_kind: String = "quest_choice"
	var check_evaluated: bool = false
	var check_passed: bool = true
	var check_v: Variant = chosen.get("check", null)
	if check_v is Dictionary:
		check_evaluated = true
		check_passed = _evaluate_choice_check(check_v as Dictionary, context)
		event_kind = "quest_choice_pass" if check_passed else "quest_choice_fail"

	var ev: Dictionary = {
		"seq": _alloc_authored_seq(),
		"tick": tick,
		"domain": "quest",
		"kind": event_kind,
		"actor_id": actor_id,
		"entity_key": choice_id,
		"payload": {
			"quest_id": quest_id,
			"target": choice_id,
		},
	}
	var parsed: Dictionary = _parse_json_reply(
		_authored_pack_runtime_node.call("dispatch_world_event", JSON.stringify(ev)),
		"authored_choose_branch"
	)
	if not bool(parsed.get("ok", false)):
		return parsed

	var sync_info: Dictionary = _sync_authored_quest_deltas(parsed, quest_id, tick, context)
	var expected_to: String = str(chosen.get("to", "")) if check_passed else str(chosen.get("fail_to", ""))
	var to_stage: String = str(sync_info.get("to_stage", expected_to))
	if not bool(sync_info.get("completed", false)) and _active_quests.has(quest_id):
		(_active_quests[quest_id] as Dictionary)["stage"] = to_stage

	return {
		"ok": true,
		"quest_id": quest_id,
		"choice_id": choice_id,
		"event_kind": event_kind,
		"from_stage": from_stage,
		"to_stage": to_stage,
		"check_evaluated": check_evaluated,
		"check_passed": check_passed,
		"completed": bool(sync_info.get("completed", false)),
		"ending_id": str(sync_info.get("ending_id", "")),
		"reward_id": str(sync_info.get("reward_id", "")),
		"unlock_flag": str(sync_info.get("unlock_flag", "")),
		"spawn_followup_hook": str(sync_info.get("spawn_followup_hook", "")),
		"trade_price_delta": float(sync_info.get("trade_price_delta", 0.0)),
		"world_gold_credited": int(parsed.get("world_gold_credited", 0)),
		"world_xp_credited": int(parsed.get("world_xp_credited", 0)),
		"cumulative_gold": int(parsed.get("cumulative_gold", 0)),
		"cumulative_xp": int(parsed.get("cumulative_xp", 0)),
		"faction_standings": parsed.get("faction_standings", {}),
		"delta_count": int(parsed.get("delta_count", 0)),
		"deltas": parsed.get("deltas", []),
	}


func resolve_authored_combat(actor_id: int, quest_id: String, victory: bool, context: Dictionary = {}) -> Dictionary:
	if not has_authored_quest_packs() or not has_native_authored_quest_runtime():
		return {"ok": false, "reason": "authored_quest_runtime_unavailable", "quest_id": quest_id}
	if not _authored_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_authored_quest", "quest_id": quest_id}

	var tick: int = maxi(0, int(context.get("tick", maxi(0, _last_tick))))
	var view: Dictionary = get_authored_stage_view(quest_id, context)
	if not bool(view.get("ok", false)):
		return view
	if bool(view.get("waiting", false)):
		return {"ok": false, "waiting": true, "reason": "stage_requirement_not_met", "quest_id": quest_id}
	if not bool(view.get("is_combat", false)):
		return {"ok": false, "reason": "current_stage_is_not_combat", "quest_id": quest_id, "stage_id": str(view.get("stage_id", ""))}

	var combat: Dictionary = view.get("combat", {}) as Dictionary
	var archetype: String = str(combat.get("archetype", ""))
	var from_stage: String = str(view.get("stage_id", ""))
	var event_kind: String = "quest_combat_victory" if victory else "quest_combat_defeat"
	var ev: Dictionary = {
		"seq": _alloc_authored_seq(),
		"tick": tick,
		"domain": "quest",
		"kind": event_kind,
		"actor_id": actor_id,
		"entity_key": archetype,
		"payload": {
			"quest_id": quest_id,
			"target": archetype,
		},
	}
	var parsed: Dictionary = _parse_json_reply(
		_authored_pack_runtime_node.call("dispatch_world_event", JSON.stringify(ev)),
		"authored_resolve_combat"
	)
	if not bool(parsed.get("ok", false)):
		return parsed

	var sync_info: Dictionary = _sync_authored_quest_deltas(parsed, quest_id, tick, context)
	var expected_to: String = str(combat.get("victory_to", "")) if victory else str(combat.get("defeat_to", ""))
	var to_stage: String = str(sync_info.get("to_stage", expected_to))
	if not bool(sync_info.get("completed", false)) and _active_quests.has(quest_id):
		(_active_quests[quest_id] as Dictionary)["stage"] = to_stage

	return {
		"ok": true,
		"quest_id": quest_id,
		"from_stage": from_stage,
		"to_stage": to_stage,
		"combat_archetype": archetype,
		"victory": victory,
		"completed": bool(sync_info.get("completed", false)),
		"ending_id": str(sync_info.get("ending_id", "")),
		"reward_id": str(sync_info.get("reward_id", "")),
		"unlock_flag": str(sync_info.get("unlock_flag", "")),
		"world_gold_credited": int(parsed.get("world_gold_credited", 0)),
		"world_xp_credited": int(parsed.get("world_xp_credited", 0)),
		"faction_standings": parsed.get("faction_standings", {}),
		"delta_count": int(parsed.get("delta_count", 0)),
		"deltas": parsed.get("deltas", []),
	}


func advance_authored_tick(actor_id: int, tick: int, context: Dictionary = {}) -> Dictionary:
	if not has_authored_quest_packs() or not has_native_authored_quest_runtime():
		return {"ok": false, "reason": "authored_quest_runtime_unavailable"}
	var safe_tick: int = maxi(0, tick)
	var ev: Dictionary = {
		"seq": _alloc_authored_seq(),
		"tick": safe_tick,
		"domain": "quest",
		"kind": "world_tick",
		"actor_id": actor_id,
		"entity_key": "clock",
		"payload": {},
	}
	var parsed: Dictionary = _parse_json_reply(
		_authored_pack_runtime_node.call("dispatch_world_event", JSON.stringify(ev)),
		"authored_world_tick"
	)
	if bool(parsed.get("ok", false)):
		_sync_authored_quest_deltas(parsed, "", safe_tick, context)
	return parsed


func replay_authored_completion_event(actor_id: int, quest_id: String, ending_id: String, tick: int = 0) -> Dictionary:
	if not has_native_authored_quest_runtime():
		return {"ok": false, "reason": "authored_quest_runtime_unavailable"}
	var ev: Dictionary = {
		"seq": _alloc_authored_seq(),
		"tick": maxi(0, tick),
		"domain": "quest",
		"kind": "quest_complete_ending",
		"actor_id": actor_id,
		"entity_key": quest_id,
		"payload": {
			"quest_id": quest_id,
			"ending_id": ending_id,
		},
	}
	var parsed: Dictionary = _parse_json_reply(
		_authored_pack_runtime_node.call("dispatch_world_event", JSON.stringify(ev)),
		"authored_replay_completion"
	)
	if bool(parsed.get("ok", false)):
		_sync_authored_quest_deltas(parsed, quest_id, maxi(0, tick), {})
	return parsed


func get_authored_active_journal() -> Dictionary:
	if has_native_authored_quest_runtime() and _authored_pack_runtime_node.has_method("get_active_journal"):
		return _parse_json_reply(_authored_pack_runtime_node.call("get_active_journal"), "authored_get_active_journal")
	return {"ok": true, "fallback": true, "entry_count": 0, "entries": []}


func get_authored_completed_endings() -> Dictionary:
	if has_native_authored_quest_runtime() and _authored_pack_runtime_node.has_method("get_completed_endings"):
		return _parse_json_reply(_authored_pack_runtime_node.call("get_completed_endings"), "authored_get_completed_endings")
	return {"ok": true, "fallback": true, "ending_count": 0, "world_ending_count": 0, "endings": [], "world_endings": []}


func get_authored_aftermath_summary() -> Dictionary:
	var flags: Array = _authored_unlock_flags.keys()
	flags.sort()
	var hooks: Array = _authored_active_hooks.keys()
	hooks.sort()
	return {
		"ok": true,
		"applied_world_gold": _authored_applied_ledger_gold,
		"applied_world_xp": _authored_applied_ledger_xp,
		"unlock_flags": flags,
		"active_hooks": hooks,
		"trade_price_deltas": _authored_trade_price_deltas.duplicate(true),
		"claimed_rewards": _authored_claimed_rewards.duplicate(true),
		"expired_quests": _authored_expired_quests.duplicate(true),
		"completed_endings": get_authored_completed_endings(),
	}


func _reset_authored_mutable_ledger() -> void:
	_authored_applied_ledger_gold = 0
	_authored_applied_ledger_xp = 0
	_authored_event_seq = 1
	_authored_unlock_flags.clear()
	_authored_active_hooks.clear()
	_authored_trade_price_deltas.clear()
	_authored_claimed_rewards.clear()
	_authored_quest_regions.clear()
	_authored_expired_quests.clear()


func _alloc_authored_seq() -> int:
	var seq: int = _authored_event_seq
	_authored_event_seq += 1
	return seq


func _find_authored_active_entry(quest_id: String) -> Dictionary:
	var journal: Dictionary = get_authored_active_journal()
	for raw: Variant in (journal.get("entries", []) as Array):
		if raw is Dictionary and str((raw as Dictionary).get("quest_id", "")) == quest_id:
			return raw as Dictionary
	return {}


func _has_authored_completed_ending(quest_id: String) -> bool:
	var endings: Dictionary = get_authored_completed_endings()
	for raw: Variant in (endings.get("endings", []) as Array):
		if raw is Dictionary and str((raw as Dictionary).get("quest_id", "")) == quest_id:
			return true
	return false


func _find_authored_stage(q: Dictionary, stage_id: String) -> Dictionary:
	for s_raw: Variant in (q.get("stages", []) as Array):
		if s_raw is Dictionary and str((s_raw as Dictionary).get("id", "")) == stage_id:
			return s_raw as Dictionary
	return {}


func _find_authored_scene(q: Dictionary, scene_id: String) -> Dictionary:
	for sc_raw: Variant in (q.get("scenes", []) as Array):
		if sc_raw is Dictionary and str((sc_raw as Dictionary).get("id", "")) == scene_id:
			return sc_raw as Dictionary
	return {}


func _evaluate_stage_requirements(q: Dictionary, stage: Dictionary, context: Dictionary) -> Array[String]:
	var missing: Array[String] = []
	var world_state: Dictionary = context.get("world_state", {}) as Dictionary
	var is_private: bool = bool(context.get("private_world", false))
	var tod: String = str(context.get("time_of_day", ""))

	for req_raw: Variant in (stage.get("requires", []) as Array):
		var req: String = str(req_raw)
		if req == "lowTide":
			if int(world_state.get("lowTide", 0)) != 1:
				missing.append("lowTide")
		elif req == "privateWorld":
			if not is_private:
				missing.append("privateWorld")
		elif req == "night":
			if tod != "night":
				missing.append("night")

	var scene_id: String = str(stage.get("scene", ""))
	if not scene_id.is_empty():
		var sc: Dictionary = _find_authored_scene(q, scene_id)
		var anchor: String = str(sc.get("anchor", ""))
		if (anchor == "private_trail" or anchor == "glade") and not is_private and not missing.has("privateWorld"):
			missing.append("privateWorld")

	return missing


func _evaluate_choice_check(check: Dictionary, context: Dictionary) -> bool:
	var ctype: String = str(check.get("type", ""))
	var ckey: String = str(check.get("key", ""))
	var needed: float = float(check.get("value", 0.0))
	if ctype == "skill":
		var skills: Dictionary = context.get("skills", {}) as Dictionary
		if not skills.has(ckey):
			return false
		return float(skills.get(ckey, 0.0)) >= needed
	if ctype == "item":
		var items: Dictionary = context.get("items", {}) as Dictionary
		if items.has(ckey):
			return float(items.get(ckey, 0.0)) >= needed
		var w: Variant = _world()
		if w != null and w._inventory.has(ckey):
			return float(w._inventory.get(ckey, 0.0)) >= needed
		return false
	if ctype == "luck":
		return float(context.get("hidden_luck", 0.0)) >= needed
	return false


func _sync_authored_quest_deltas(parsed: Dictionary, fallback_quest_id: String, tick: int, context: Dictionary) -> Dictionary:
	var cum_gold: int = maxi(0, int(parsed.get("cumulative_gold", _authored_applied_ledger_gold)))
	var cum_xp: int = maxi(0, int(parsed.get("cumulative_xp", _authored_applied_ledger_xp)))
	var gold_delta: int = maxi(0, cum_gold - _authored_applied_ledger_gold)
	var xp_delta: int = maxi(0, cum_xp - _authored_applied_ledger_xp)
	_authored_applied_ledger_gold += gold_delta
	_authored_applied_ledger_xp += xp_delta
	parsed["world_gold_credited"] = gold_delta
	parsed["world_xp_credited"] = xp_delta

	_credit_world_gold_and_xp(gold_delta, xp_delta)

	var out: Dictionary = {
		"to_stage": "",
		"completed": false,
		"ending_id": "",
		"reward_id": "",
		"unlock_flag": "",
		"spawn_followup_hook": "",
		"trade_price_delta": 0.0,
	}
	var deltas_v: Variant = parsed.get("deltas", [])
	if not (deltas_v is Array):
		return out

	for d_raw: Variant in (deltas_v as Array):
		if not (d_raw is Dictionary):
			continue
		var d: Dictionary = d_raw as Dictionary
		var dkind: String = str(d.get("kind", "")).to_lower()
		var qid: String = str(d.get("quest_id", fallback_quest_id))

		if dkind == "stage_advanced" or dkind == "alternate_route_taken":
			out["to_stage"] = str(d.get("to_stage", ""))
		elif dkind == "reward_paid":
			var rcpt_v: Variant = d.get("reward_receipt", null)
			if rcpt_v is Dictionary:
				var rcpt: Dictionary = rcpt_v as Dictionary
				if bool(rcpt.get("newly_paid", false)):
					out["reward_id"] = str(rcpt.get("reward_id", ""))
					_authored_claimed_rewards.append({
						"quest_id": qid,
						"ending_id": str(rcpt.get("ending_id", "")),
						"reward_id": str(rcpt.get("reward_id", "")),
						"gold": int(rcpt.get("gold", 0)),
						"xp": int(rcpt.get("xp", 0)),
						"tick": tick,
					})
		elif dkind == "completed":
			var eid: String = str(d.get("ending_id", ""))
			out["completed"] = true
			out["ending_id"] = eid
			if not eid.is_empty():
				out["to_stage"] = eid
			if not qid.is_empty():
				if not _completed_quests.has(qid):
					_completed_quests.append(qid)
				_active_quests.erase(qid)
				if _authored_quests_by_id.has(qid):
					var q: Dictionary = _authored_quests_by_id[qid] as Dictionary
					var end_stage: Dictionary = _find_authored_stage(q, eid)
					if not end_stage.is_empty():
						if str(out.get("reward_id", "")).is_empty():
							out["reward_id"] = str(end_stage.get("reward", ""))
						var aft: Dictionary = end_stage.get("aftermath", {}) as Dictionary
						var uflag: Variant = aft.get("unlock_flag", null)
						var uflag_s: String = ""
						if uflag is String and not (uflag as String).is_empty():
							uflag_s = uflag as String
							_authored_unlock_flags[uflag_s] = true
							out["unlock_flag"] = uflag_s
						var fhook: Variant = aft.get("spawn_followup_hook", null)
						if fhook is String and not (fhook as String).is_empty():
							_authored_active_hooks[fhook as String] = true
							out["spawn_followup_hook"] = fhook as String
						var pdelta: float = float(aft.get("trade_price_delta", 0.0))
						out["trade_price_delta"] = pdelta
						var reg: String = str(_authored_quest_regions.get(qid, str(context.get("region_id", "unrestricted"))))
						var cur_p: float = float(_authored_trade_price_deltas.get(reg, 0.0))
						_authored_trade_price_deltas[reg] = clampf(cur_p + pdelta, -0.25, 0.25)
						var aft_fid: String = str(aft.get("faction_id", ""))
						var aft_fdelta: int = int(aft.get("faction_delta", 0))
						apply_regional_society_aftermath(
							qid,
							reg,
							aft_fid,
							aft_fdelta,
							pdelta,
							uflag_s,
							str(q.get("title_zh", qid))
						)
		elif dkind == "expired":
			if not qid.is_empty():
				_active_quests.erase(qid)
				if _authored_quests_by_id.has(qid):
					var q_exp: Dictionary = _authored_quests_by_id[qid] as Dictionary
					var tl_v: Variant = q_exp.get("time_limit", null)
					if tl_v is Dictionary:
						var exp_aft: Dictionary = (tl_v as Dictionary).get("expired_aftermath", {}) as Dictionary
						var uflag_e: Variant = exp_aft.get("unlock_flag", null)
						var uflag_es: String = ""
						if uflag_e is String and not (uflag_e as String).is_empty():
							uflag_es = uflag_e as String
							_authored_unlock_flags[uflag_es] = true
						var fhook_e: Variant = exp_aft.get("spawn_followup_hook", null)
						if fhook_e is String and not (fhook_e as String).is_empty():
							_authored_active_hooks[fhook_e as String] = true
						var pdelta_e: float = float(exp_aft.get("price_delta", 0.0))
						var reg_e: String = str(_authored_quest_regions.get(qid, str(context.get("region_id", "unrestricted"))))
						var cur_pe: float = float(_authored_trade_price_deltas.get(reg_e, 0.0))
						_authored_trade_price_deltas[reg_e] = clampf(cur_pe + pdelta_e, -0.25, 0.25)
						var exp_fid: String = str(exp_aft.get("faction_id", ""))
						var exp_fdelta: int = int(exp_aft.get("faction_rep_delta", 0))
						_authored_expired_quests[qid] = {
							"expired_at_tick": tick,
							"unlock_flag": uflag_es,
							"faction_id": exp_fid,
							"faction_rep_delta": exp_fdelta,
							"price_delta": pdelta_e,
						}
						apply_regional_society_aftermath(
							qid,
							reg_e,
							exp_fid,
							exp_fdelta,
							pdelta_e,
							uflag_es,
							str(q_exp.get("title_zh", qid))
						)

	return out


func apply_regional_society_aftermath(
	quest_id: String,
	region_id: String,
	faction_id: String = "",
	faction_delta: int = 0,
	trade_price_delta: float = 0.0,
	unlock_flag: String = "",
	title_zh: String = ""
) -> Dictionary:
	var soc: Variant = _peer(&"world_society")
	if soc == null:
		var w: Variant = _world()
		if w != null and w.has_method("get_society_service"):
			soc = w.call("get_society_service")

	var prof: Dictionary = resolve_settlement_quest_profile(region_id if not region_id.strip_edges().is_empty() and region_id != "unrestricted" else faction_id)
	var soc_region: String = str(prof.get("society_region_id", "market_plaza"))
	var staple_item: String = str(prof.get("staple_item_id", "flour_sacks"))
	var living_faction: String = str(AUTHORED_FACTION_TO_LIVING_FACTION.get(faction_id.strip_edges(), str(prof.get("society_faction_id", "harbor_merchants"))))
	var rumor_origin: String = str(prof.get("rumor_origin_npc", "npc_harbor_merchant_selene"))

	var flag_applied: bool = false
	var rep_applied: bool = false
	var price_applied: bool = false
	var rumor_key: String = ""

	if soc != null:
		if not unlock_flag.strip_edges().is_empty() and soc.has_method("notify_quest_flag_changed"):
			var flag_token: String = unlock_flag if unlock_flag.begins_with("flag_") else ("flag_" + unlock_flag)
			flag_applied = bool(soc.call("notify_quest_flag_changed", flag_token, true))

		var living: Variant = soc.call("get_living_society_v2") if soc.has_method("get_living_society_v2") else null
		if living != null and is_instance_valid(living):
			if faction_delta != 0 and not living_faction.is_empty() and living.has_method("adjust_faction_reputation"):
				var rres: Variant = living.call("adjust_faction_reputation", living_faction, faction_delta)
				rep_applied = (rres is Dictionary and bool((rres as Dictionary).get("ok", false)))
			if (not unlock_flag.strip_edges().is_empty() or faction_delta != 0 or absf(trade_price_delta) > 1e-6) and living.has_method("seed_rumor"):
				var evt_id: String = "quest_aftermath:%s:%s" % [quest_id, unlock_flag if not unlock_flag.is_empty() else "settled"]
				var label_s: String = title_zh if not title_zh.strip_edges().is_empty() else quest_id
				var r_text: String = "%s的委托「%s」已经尘埃落定，行商与居民都在议论此事。" % [str(prof.get("name_zh", soc_region)), label_s]
				rumor_key = str(living.call("seed_rumor", rumor_origin, evt_id, r_text, 0.92))

		if absf(trade_price_delta) > 1e-6 and soc.has_method("apply_market_disruption"):
			var price_bps: int = clampi(int(round(trade_price_delta * 10000.0)), -5000, 5000) if absf(trade_price_delta) <= 2.0 else clampi(int(round(trade_price_delta)), -5000, 5000)
			if price_bps == 0:
				price_bps = 100 if trade_price_delta > 0.0 else -100
			var supply_delta: int = clampi(-int(round(float(price_bps) / 100.0)), -25, 25)
			var demand_delta: int = clampi(int(round(float(price_bps) / 125.0)), -25, 25)
			var mres: Variant = soc.call(
				"apply_market_disruption",
				soc_region,
				staple_item,
				supply_delta,
				demand_delta,
				price_bps,
				"quest_aftermath:" + quest_id
			)
			price_applied = (mres is Dictionary and bool((mres as Dictionary).get("ok", false)))

	var record: Dictionary = {
		"quest_id": quest_id,
		"region_id": region_id,
		"society_region_id": soc_region,
		"faction_id": faction_id,
		"living_faction_id": living_faction,
		"faction_delta": faction_delta,
		"trade_price_delta": trade_price_delta,
		"staple_item_id": staple_item,
		"unlock_flag": unlock_flag,
		"flag_applied": flag_applied,
		"reputation_applied": rep_applied,
		"market_disruption_applied": price_applied,
		"rumor_key": rumor_key,
	}
	_society_aftermath_log.append(record)
	while _society_aftermath_log.size() > 64:
		_society_aftermath_log.remove_at(0)
	if _context != null:
		_context.emit_domain_event(&"quest.regional_aftermath_applied", record, _last_tick)
	return record


func get_regional_society_aftermath_log() -> Array[Dictionary]:
	return _society_aftermath_log.duplicate(true)


# ------------------------------------------------------------------------------
# M4-05C Migrated Capital NPC Commissions Runtime (7 Quests / 14 Endings / 7 Failures)
# ------------------------------------------------------------------------------

func has_native_legacy_npc_quest_runtime() -> bool:
	return _legacy_npc_runtime_node != null and is_instance_valid(_legacy_npc_runtime_node)


func has_legacy_npc_quests() -> bool:
	return _legacy_npc_loaded and not _legacy_npc_quests_by_id.is_empty()


func get_legacy_npc_quest_runtime_node() -> Node:
	return _legacy_npc_runtime_node


func get_legacy_npc_quest_summary() -> Dictionary:
	return {
		"ok": _legacy_npc_loaded,
		"path": _legacy_npc_path,
		"has_native_runtime": has_native_legacy_npc_quest_runtime(),
		"content_digest_sha256": _legacy_npc_digest,
		"native_digest": _legacy_npc_native_digest,
		"summary": _legacy_npc_summary.duplicate(true),
		"quest_count": _legacy_npc_quests_by_id.size(),
		"reward_count": _legacy_npc_rewards_by_id.size(),
	}


func get_legacy_npc_quest_ids() -> PackedStringArray:
	var keys: Array = _legacy_npc_quests_by_id.keys()
	keys.sort()
	var out: PackedStringArray = PackedStringArray()
	for k: Variant in keys:
		out.append(str(k))
	return out


func get_legacy_npc_quest_id_for_actor(npc_id: String) -> String:
	return str(_legacy_npc_by_actor_id.get(npc_id.strip_edges(), ""))


func get_legacy_npc_quest_spec(quest_id: String) -> Dictionary:
	if not _legacy_npc_quests_by_id.has(quest_id):
		return {}
	return (_legacy_npc_quests_by_id[quest_id] as Dictionary).duplicate(true)


func get_legacy_npc_reward_spec(reward_id: String) -> Dictionary:
	if not _legacy_npc_rewards_by_id.has(reward_id):
		return {}
	return (_legacy_npc_rewards_by_id[reward_id] as Dictionary).duplicate(true)


func load_legacy_npc_quests(json_path: String = LEGACY_NPC_QUESTS_PATH) -> Dictionary:
	var target_path: String = json_path if not json_path.strip_edges().is_empty() else LEGACY_NPC_QUESTS_PATH
	if _cached_legacy_npc_path != target_path or _cached_legacy_npc_data.is_empty() or _cached_legacy_npc_bundle_json.is_empty():
		if not FileAccess.file_exists(target_path):
			return {"ok": false, "reason": "legacy_npc_quests_not_found", "path": target_path}
		var raw_text: String = FileAccess.get_file_as_string(target_path)
		var parsed_v: Variant = JSON.parse_string(raw_text)
		raw_text = ""
		if not (parsed_v is Dictionary):
			return {"ok": false, "reason": "invalid_legacy_npc_quests_json", "path": target_path}
		var parsed_doc: Dictionary = parsed_v as Dictionary
		if not (parsed_doc.get("quests", null) is Dictionary) or not (parsed_doc.get("compiled_bundle", null) is Dictionary):
			return {"ok": false, "reason": "missing_quests_or_compiled_bundle", "path": target_path}
		_cached_legacy_npc_path = target_path
		_cached_legacy_npc_data = parsed_doc
		_cached_legacy_npc_bundle_json = JSON.stringify(_coerce_bundle_ints(parsed_doc["compiled_bundle"]))

	_legacy_npc_path = target_path
	_legacy_npc_digest = str(_cached_legacy_npc_data.get("content_digest_sha256", ""))
	_legacy_npc_summary = (_cached_legacy_npc_data.get("summary", {}) as Dictionary).duplicate(true)
	_legacy_npc_quests_by_id = _cached_legacy_npc_data.get("quests", {}) as Dictionary
	_legacy_npc_rewards_by_id = _cached_legacy_npc_data.get("rewards", {}) as Dictionary
	_legacy_npc_by_actor_id.clear()
	for qid_v: Variant in _legacy_npc_quests_by_id.keys():
		var qid_s: String = str(qid_v)
		var qd: Dictionary = _legacy_npc_quests_by_id[qid_v] as Dictionary
		var actor_id_s: String = str(qd.get("npc_id", ""))
		if not actor_id_s.is_empty():
			_legacy_npc_by_actor_id[actor_id_s] = qid_s

	_reset_legacy_npc_mutable_ledger()

	if has_native_legacy_npc_quest_runtime() and _legacy_npc_runtime_node.has_method("load_compiled_quests"):
		var raw_load: Variant = _legacy_npc_runtime_node.call("load_compiled_quests", _cached_legacy_npc_bundle_json)
		var loaded: Dictionary = _parse_json_reply(raw_load, "legacy_npc_load_compiled_quests")
		if not bool(loaded.get("ok", false)):
			_legacy_npc_loaded = false
			return {
				"ok": false,
				"reason": "native_legacy_npc_bundle_load_failed",
				"error": str(loaded.get("error", "")),
				"path": target_path,
			}
		_legacy_npc_native_digest = str(loaded.get("content_digest", ""))
		_legacy_npc_loaded = true
		return {
			"ok": true,
			"path": target_path,
			"quest_count": int(loaded.get("quest_count", _legacy_npc_quests_by_id.size())),
			"ending_count": int(_legacy_npc_summary.get("ending_count", 0)),
			"failure_outcome_count": int(_legacy_npc_summary.get("failure_outcome_count", 0)),
			"total_terminal_outcomes": int(_legacy_npc_summary.get("total_terminal_outcomes", 0)),
			"content_digest_sha256": _legacy_npc_digest,
			"native_digest": _legacy_npc_native_digest,
		}

	_legacy_npc_loaded = true
	return {
		"ok": true,
		"fallback": true,
		"path": target_path,
		"quest_count": _legacy_npc_quests_by_id.size(),
		"ending_count": int(_legacy_npc_summary.get("ending_count", 0)),
		"failure_outcome_count": int(_legacy_npc_summary.get("failure_outcome_count", 0)),
		"total_terminal_outcomes": int(_legacy_npc_summary.get("total_terminal_outcomes", 0)),
		"content_digest_sha256": _legacy_npc_digest,
	}


func reset_legacy_npc_quest_runtime() -> Dictionary:
	for qid_v: Variant in _legacy_npc_quests_by_id.keys():
		var qid_s: String = str(qid_v)
		_active_quests.erase(qid_s)
		var c_idx: int = _completed_quests.find(qid_s)
		if c_idx >= 0:
			_completed_quests.remove_at(c_idx)
	var res: Dictionary = load_legacy_npc_quests(_legacy_npc_path)
	_sync_society_director_npc_quests()
	return res


func discover_legacy_npc_quests(actor_id: int, npc_id: String = "", tick: int = -1) -> Dictionary:
	if not has_legacy_npc_quests() or not has_native_legacy_npc_quest_runtime():
		return {"ok": false, "reason": "legacy_npc_quest_runtime_unavailable", "offer_count": 0, "offers": []}
	var eff_tick: int = maxi(0, tick if tick >= 0 else _last_tick)
	var clean_npc: String = npc_id.strip_edges()
	var payload: Dictionary = {"region_id": "hub_grand_freeport"}
	if not clean_npc.is_empty():
		payload["npc_id"] = clean_npc
		payload["target"] = clean_npc
	var ev: Dictionary = {
		"domain": "quest",
		"kind": "npc_hail" if not clean_npc.is_empty() else "quest_discover",
		"tick": eff_tick,
		"actor_id": actor_id,
		"entity_key": clean_npc if not clean_npc.is_empty() else "hub_grand_freeport",
		"payload": payload,
	}
	return _parse_json_reply(
		_legacy_npc_runtime_node.call("discover_offers", actor_id, JSON.stringify(ev)),
		"legacy_npc_discover_offers"
	)


func accept_legacy_npc_quest(actor_id: int, quest_id: String, tick: int = -1) -> Dictionary:
	if not has_legacy_npc_quests() or not has_native_legacy_npc_quest_runtime():
		return {"ok": false, "reason": "legacy_npc_quest_runtime_unavailable", "quest_id": quest_id}
	if not _legacy_npc_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_legacy_npc_quest", "quest_id": quest_id}
	var st_now: Dictionary = get_legacy_npc_quest_state(quest_id)
	var cur_state: String = str(st_now.get("state", "available"))
	if cur_state != "available":
		return {"ok": false, "reason": "quest_not_available", "state": cur_state, "quest_id": quest_id}

	var eff_tick: int = maxi(0, tick if tick >= 0 else _last_tick)
	var ev: Dictionary = {
		"seq": _alloc_legacy_npc_seq(),
		"tick": eff_tick,
		"domain": "quest",
		"kind": "quest_accept",
		"actor_id": actor_id,
		"entity_key": quest_id,
		"payload": {"quest_id": quest_id},
	}
	var parsed: Dictionary = _parse_json_reply(
		_legacy_npc_runtime_node.call("dispatch_world_event", JSON.stringify(ev)),
		"legacy_npc_accept_quest"
	)
	if not bool(parsed.get("ok", false)):
		return parsed

	var q: Dictionary = _legacy_npc_quests_by_id[quest_id] as Dictionary
	var entry: Dictionary = _find_legacy_npc_active_entry(quest_id)
	var stage_id: String = str(entry.get("current_stage", str(q.get("start_stage", ""))))
	_active_quests[quest_id] = {
		"stage": stage_id,
		"accepted_tick": eff_tick,
		"source": "legacy_npc_graph",
	}
	if _context != null:
		_context.emit_domain_event(&"quest.legacy_npc_accepted", {
			"quest_id": quest_id,
			"npc_id": str(q.get("npc_id", "")),
			"stage_id": stage_id,
		}, eff_tick)
	return {
		"ok": true,
		"quest_id": quest_id,
		"npc_id": str(q.get("npc_id", "")),
		"stage_id": stage_id,
		"state": "active",
		"delta_count": int(parsed.get("delta_count", 0)),
		"deltas": parsed.get("deltas", []),
	}


func advance_legacy_npc_quest(
	actor_id: int,
	quest_id: String,
	event_kind: String = "",
	target: String = "",
	tick: int = -1
) -> Dictionary:
	if not has_legacy_npc_quests() or not has_native_legacy_npc_quest_runtime():
		return {"ok": false, "reason": "legacy_npc_quest_runtime_unavailable", "quest_id": quest_id}
	if not _legacy_npc_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_legacy_npc_quest", "quest_id": quest_id}
	var entry: Dictionary = _find_legacy_npc_active_entry(quest_id)
	if entry.is_empty():
		return {"ok": false, "reason": "quest_not_active", "quest_id": quest_id}

	var q: Dictionary = _legacy_npc_quests_by_id[quest_id] as Dictionary
	var from_stage: String = str(entry.get("current_stage", ""))
	var eff_kind: String = event_kind.strip_edges()
	var eff_target: String = target.strip_edges()
	if eff_kind.is_empty():
		eff_kind = str(q.get("advance_event", ""))
	if eff_target.is_empty():
		eff_target = str(q.get("advance_target", ""))
	var eff_tick: int = maxi(0, tick if tick >= 0 else _last_tick)

	var ev: Dictionary = {
		"seq": _alloc_legacy_npc_seq(),
		"tick": eff_tick,
		"domain": "quest",
		"kind": eff_kind,
		"actor_id": actor_id,
		"entity_key": eff_target,
		"payload": {
			"quest_id": quest_id,
			"target": eff_target,
		},
	}
	var parsed: Dictionary = _parse_json_reply(
		_legacy_npc_runtime_node.call("dispatch_world_event", JSON.stringify(ev)),
		"legacy_npc_advance_quest"
	)
	if not bool(parsed.get("ok", false)):
		return parsed

	var sync_info: Dictionary = _sync_legacy_npc_deltas(parsed, quest_id, eff_tick)
	var post_entry: Dictionary = _find_legacy_npc_active_entry(quest_id)
	var to_stage: String = str(sync_info.get("to_stage", str(post_entry.get("current_stage", from_stage))))
	if not bool(sync_info.get("completed", false)) and not bool(sync_info.get("failed", false)) and _active_quests.has(quest_id):
		(_active_quests[quest_id] as Dictionary)["stage"] = to_stage

	return {
		"ok": true,
		"quest_id": quest_id,
		"from_stage": from_stage,
		"to_stage": to_stage,
		"completed": bool(sync_info.get("completed", false)),
		"failed": bool(sync_info.get("failed", false)),
		"ending_id": str(sync_info.get("ending_id", "")),
		"reward_id": str(sync_info.get("reward_id", "")),
		"unlock_flag": str(sync_info.get("unlock_flag", "")),
		"reason_code": str(sync_info.get("reason_code", "")),
		"faction_id": str(sync_info.get("faction_id", str(q.get("faction_id", "")))),
		"faction_delta": int(sync_info.get("faction_delta", 0)),
		"contribution_credits": int(sync_info.get("contribution_credits", 0)),
		"world_gold_credited": int(parsed.get("world_gold_credited", 0)),
		"world_xp_credited": int(parsed.get("world_xp_credited", 0)),
		"cumulative_gold": int(parsed.get("cumulative_gold", 0)),
		"cumulative_xp": int(parsed.get("cumulative_xp", 0)),
		"faction_standings": parsed.get("faction_standings", {}),
		"delta_count": int(parsed.get("delta_count", 0)),
		"deltas": parsed.get("deltas", []),
	}


func complete_legacy_npc_quest(
	actor_id: int,
	quest_id: String,
	outcome: String = "primary",
	tick: int = -1,
	auto_advance_if_at_start: bool = true
) -> Dictionary:
	if not has_legacy_npc_quests() or not has_native_legacy_npc_quest_runtime():
		return {"ok": false, "reason": "legacy_npc_quest_runtime_unavailable", "quest_id": quest_id}
	if not _legacy_npc_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_legacy_npc_quest", "quest_id": quest_id}

	var q: Dictionary = _legacy_npc_quests_by_id[quest_id] as Dictionary
	var eff_tick: int = maxi(0, tick if tick >= 0 else _last_tick)
	var clean_out: String = outcome.strip_edges()
	var target_ending: String = ""
	if clean_out.is_empty() or clean_out == "primary":
		target_ending = str(q.get("primary_ending", ""))
	elif clean_out == "alternate":
		target_ending = str(q.get("alternate_ending", ""))
	else:
		if clean_out == str(q.get("primary_ending", "")) or clean_out == str(q.get("alternate_ending", "")):
			target_ending = clean_out
	if target_ending.is_empty():
		return {"ok": false, "reason": "unknown_legacy_npc_ending", "quest_id": quest_id, "outcome": outcome}

	var entry: Dictionary = _find_legacy_npc_active_entry(quest_id)
	if entry.is_empty():
		return {"ok": false, "reason": "quest_not_active", "quest_id": quest_id}

	var cur_stage: String = str(entry.get("current_stage", ""))
	var start_stage: String = str(q.get("start_stage", ""))
	if cur_stage == start_stage:
		if not auto_advance_if_at_start:
			return {"ok": false, "reason": "stage_not_ready_for_turnin", "quest_id": quest_id, "stage_id": cur_stage}
		var adv: Dictionary = advance_legacy_npc_quest(actor_id, quest_id, "", "", eff_tick)
		if not bool(adv.get("ok", false)):
			return adv
		eff_tick += 1

	return advance_legacy_npc_quest(actor_id, quest_id, "npc_quest_turnin", target_ending, eff_tick)


func fail_legacy_npc_quest(
	actor_id: int,
	quest_id: String,
	tick: int = -1,
	use_stage_event: bool = true
) -> Dictionary:
	if not has_legacy_npc_quests() or not has_native_legacy_npc_quest_runtime():
		return {"ok": false, "reason": "legacy_npc_quest_runtime_unavailable", "quest_id": quest_id}
	if not _legacy_npc_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_legacy_npc_quest", "quest_id": quest_id}

	var q: Dictionary = _legacy_npc_quests_by_id[quest_id] as Dictionary
	var eff_tick: int = maxi(0, tick if tick >= 0 else _last_tick)
	var entry: Dictionary = _find_legacy_npc_active_entry(quest_id)
	if entry.is_empty():
		if _legacy_npc_failed_quests.has(quest_id):
			var fc_id: String = str((q.get("failure_consequence", {}) as Dictionary).get("reason_code", "explicit_failure"))
			var replay_ev: Dictionary = {
				"seq": _alloc_legacy_npc_seq(),
				"tick": eff_tick,
				"domain": "quest",
				"kind": "quest_fail",
				"actor_id": actor_id,
				"entity_key": quest_id,
				"payload": {"quest_id": quest_id, "reason": fc_id},
			}
			var rep_parsed: Dictionary = _parse_json_reply(
				_legacy_npc_runtime_node.call("dispatch_world_event", JSON.stringify(replay_ev)),
				"legacy_npc_fail_replay"
			)
			_sync_legacy_npc_deltas(rep_parsed, quest_id, eff_tick)
			rep_parsed["failed"] = true
			rep_parsed["idempotent_replay"] = true
			return rep_parsed
		return {"ok": false, "reason": "quest_not_active", "quest_id": quest_id}

	var cur_stage: String = str(entry.get("current_stage", ""))
	if use_stage_event and cur_stage == str(q.get("start_stage", "")):
		return advance_legacy_npc_quest(
			actor_id,
			quest_id,
			str(q.get("failure_event", "")),
			str(q.get("failure_target", "")),
			eff_tick
		)

	var reason_code: String = str((q.get("failure_consequence", {}) as Dictionary).get("reason_code", "explicit_failure"))
	var ev: Dictionary = {
		"seq": _alloc_legacy_npc_seq(),
		"tick": eff_tick,
		"domain": "quest",
		"kind": "quest_fail",
		"actor_id": actor_id,
		"entity_key": quest_id,
		"payload": {"quest_id": quest_id, "reason": reason_code},
	}
	var parsed: Dictionary = _parse_json_reply(
		_legacy_npc_runtime_node.call("dispatch_world_event", JSON.stringify(ev)),
		"legacy_npc_fail_quest"
	)
	if not bool(parsed.get("ok", false)):
		return parsed
	var sync_info: Dictionary = _sync_legacy_npc_deltas(parsed, quest_id, eff_tick)
	return {
		"ok": true,
		"quest_id": quest_id,
		"from_stage": cur_stage,
		"to_stage": str(q.get("failure_stage_id", "")),
		"completed": false,
		"failed": bool(sync_info.get("failed", true)),
		"reason_code": str(sync_info.get("reason_code", reason_code)),
		"unlock_flag": str(sync_info.get("unlock_flag", "")),
		"faction_id": str(sync_info.get("faction_id", str(q.get("faction_id", "")))),
		"faction_delta": int(sync_info.get("faction_delta", 0)),
		"world_gold_credited": int(parsed.get("world_gold_credited", 0)),
		"world_xp_credited": int(parsed.get("world_xp_credited", 0)),
		"faction_standings": parsed.get("faction_standings", {}),
		"delta_count": int(parsed.get("delta_count", 0)),
		"deltas": parsed.get("deltas", []),
	}


func replay_legacy_npc_completion_event(actor_id: int, quest_id: String, ending_id: String, tick: int = -1) -> Dictionary:
	if not has_native_legacy_npc_quest_runtime():
		return {"ok": false, "reason": "legacy_npc_quest_runtime_unavailable"}
	var eff_tick: int = maxi(0, tick if tick >= 0 else _last_tick)
	var ev: Dictionary = {
		"seq": _alloc_legacy_npc_seq(),
		"tick": eff_tick,
		"domain": "quest",
		"kind": "quest_complete_ending",
		"actor_id": actor_id,
		"entity_key": quest_id,
		"payload": {
			"quest_id": quest_id,
			"ending_id": ending_id,
		},
	}
	var parsed: Dictionary = _parse_json_reply(
		_legacy_npc_runtime_node.call("dispatch_world_event", JSON.stringify(ev)),
		"legacy_npc_replay_completion"
	)
	if bool(parsed.get("ok", false)):
		_sync_legacy_npc_deltas(parsed, quest_id, eff_tick)
	return parsed


func get_legacy_npc_quest_state(quest_id: String) -> Dictionary:
	if not _legacy_npc_quests_by_id.has(quest_id):
		return {"ok": false, "reason": "unknown_legacy_npc_quest", "quest_id": quest_id}
	var q: Dictionary = _legacy_npc_quests_by_id[quest_id] as Dictionary
	var state_str: String = "available"
	var current_stage: String = ""
	var ending_id: String = ""
	var available_routes: Array = []
	var failed: bool = false
	var failure_rec: Dictionary = {}

	var active_entry: Dictionary = _find_legacy_npc_active_entry(quest_id)
	if not active_entry.is_empty():
		state_str = "active"
		current_stage = str(active_entry.get("current_stage", ""))
		available_routes = (active_entry.get("available_routes", []) as Array).duplicate()
	elif _legacy_npc_failed_quests.has(quest_id):
		state_str = "failed"
		failed = true
		failure_rec = (_legacy_npc_failed_quests[quest_id] as Dictionary).duplicate(true)
	else:
		var endings: Dictionary = get_legacy_npc_completed_endings()
		for raw: Variant in (endings.get("endings", []) as Array):
			if raw is Dictionary and str((raw as Dictionary).get("quest_id", "")) == quest_id:
				state_str = "completed"
				ending_id = str((raw as Dictionary).get("ending_id", ""))
				break

	return {
		"ok": true,
		"quest_id": quest_id,
		"npc_id": str(q.get("npc_id", "")),
		"state": state_str,
		"current_stage": current_stage,
		"ending_id": ending_id,
		"failed": failed,
		"failure_record": failure_rec,
		"available_routes": available_routes,
		"authoritative_graph": has_native_legacy_npc_quest_runtime(),
	}


func get_legacy_npc_active_journal() -> Dictionary:
	if has_native_legacy_npc_quest_runtime() and _legacy_npc_runtime_node.has_method("get_active_journal"):
		return _parse_json_reply(_legacy_npc_runtime_node.call("get_active_journal"), "legacy_npc_get_active_journal")
	return {"ok": true, "fallback": true, "entry_count": 0, "entries": []}


func get_legacy_npc_completed_endings() -> Dictionary:
	if has_native_legacy_npc_quest_runtime() and _legacy_npc_runtime_node.has_method("get_completed_endings"):
		return _parse_json_reply(_legacy_npc_runtime_node.call("get_completed_endings"), "legacy_npc_get_completed_endings")
	return {"ok": true, "fallback": true, "ending_count": 0, "world_ending_count": 0, "endings": [], "world_endings": []}


func get_legacy_npc_aftermath_summary() -> Dictionary:
	var flags: Array = _legacy_npc_unlock_flags.keys()
	flags.sort()
	return {
		"ok": true,
		"applied_world_gold": _legacy_npc_applied_ledger_gold,
		"applied_world_xp": _legacy_npc_applied_ledger_xp,
		"unlock_flags": flags,
		"claimed_rewards": _legacy_npc_claimed_rewards.duplicate(true),
		"failed_quests": _legacy_npc_failed_quests.duplicate(true),
		"completed_endings": get_legacy_npc_completed_endings(),
	}


func _reset_legacy_npc_mutable_ledger() -> void:
	_legacy_npc_applied_ledger_gold = 0
	_legacy_npc_applied_ledger_xp = 0
	_legacy_npc_event_seq = 1
	_legacy_npc_unlock_flags.clear()
	_legacy_npc_claimed_rewards.clear()
	_legacy_npc_failed_quests.clear()


func _alloc_legacy_npc_seq() -> int:
	var seq: int = _legacy_npc_event_seq
	_legacy_npc_event_seq += 1
	return seq


func _find_legacy_npc_active_entry(quest_id: String) -> Dictionary:
	var journal: Dictionary = get_legacy_npc_active_journal()
	for raw: Variant in (journal.get("entries", []) as Array):
		if raw is Dictionary and str((raw as Dictionary).get("quest_id", "")) == quest_id:
			return raw as Dictionary
	return {}


func _find_legacy_npc_stage(q: Dictionary, stage_id: String) -> Dictionary:
	for s_raw: Variant in (q.get("stages", []) as Array):
		if s_raw is Dictionary and str((s_raw as Dictionary).get("id", "")) == stage_id:
			return s_raw as Dictionary
	return {}


func _sync_legacy_npc_deltas(parsed: Dictionary, fallback_quest_id: String, tick: int) -> Dictionary:
	var cum_gold: int = maxi(0, int(parsed.get("cumulative_gold", _legacy_npc_applied_ledger_gold)))
	var cum_xp: int = maxi(0, int(parsed.get("cumulative_xp", _legacy_npc_applied_ledger_xp)))
	var gold_delta: int = maxi(0, cum_gold - _legacy_npc_applied_ledger_gold)
	var xp_delta: int = maxi(0, cum_xp - _legacy_npc_applied_ledger_xp)
	_legacy_npc_applied_ledger_gold += gold_delta
	_legacy_npc_applied_ledger_xp += xp_delta
	parsed["world_gold_credited"] = gold_delta
	parsed["world_xp_credited"] = xp_delta

	_credit_world_gold_and_xp(gold_delta, xp_delta)

	var out: Dictionary = {
		"to_stage": "",
		"completed": false,
		"failed": false,
		"ending_id": "",
		"reward_id": "",
		"unlock_flag": "",
		"reason_code": "",
		"faction_id": "",
		"faction_delta": 0,
		"contribution_credits": 0,
	}
	var deltas_v: Variant = parsed.get("deltas", [])
	if not (deltas_v is Array):
		return out

	for d_raw: Variant in (deltas_v as Array):
		if not (d_raw is Dictionary):
			continue
		var d: Dictionary = d_raw as Dictionary
		var dkind: String = str(d.get("kind", "")).to_lower()
		var qid: String = str(d.get("quest_id", fallback_quest_id))

		if dkind == "stage_advanced" or dkind == "alternate_route_taken":
			out["to_stage"] = str(d.get("to_stage", ""))
		elif dkind == "faction_standing_changed":
			out["faction_id"] = str(d.get("faction_id", ""))
			out["faction_delta"] = int(d.get("faction_delta", 0))
		elif dkind == "reward_paid":
			var rcpt_v: Variant = d.get("reward_receipt", null)
			if rcpt_v is Dictionary:
				var rcpt: Dictionary = rcpt_v as Dictionary
				if bool(rcpt.get("newly_paid", false)):
					var r_id: String = str(rcpt.get("reward_id", ""))
					out["reward_id"] = r_id
					_legacy_npc_claimed_rewards.append({
						"quest_id": qid,
						"ending_id": str(rcpt.get("ending_id", "")),
						"reward_id": r_id,
						"gold": int(rcpt.get("gold", 0)),
						"xp": int(rcpt.get("xp", 0)),
						"tick": tick,
					})
		elif dkind == "completed":
			var eid: String = str(d.get("ending_id", ""))
			out["completed"] = true
			out["ending_id"] = eid
			if not eid.is_empty():
				out["to_stage"] = eid
			if not qid.is_empty():
				if not _completed_quests.has(qid):
					_completed_quests.append(qid)
				_active_quests.erase(qid)
				if _legacy_npc_quests_by_id.has(qid):
					var q: Dictionary = _legacy_npc_quests_by_id[qid] as Dictionary
					var end_stage: Dictionary = _find_legacy_npc_stage(q, eid)
					if not end_stage.is_empty():
						if str(out.get("reward_id", "")).is_empty():
							out["reward_id"] = str(end_stage.get("reward_id", ""))
						if str(out.get("faction_id", "")).is_empty():
							out["faction_id"] = str(end_stage.get("faction_id", str(q.get("faction_id", ""))))
						if int(out.get("faction_delta", 0)) == 0:
							out["faction_delta"] = int(end_stage.get("faction_delta", 0))
						out["contribution_credits"] = int(end_stage.get("contribution_credits", int(q.get("contribution_credits", 0))))
						var uflag: String = str(end_stage.get("unlock_flag", ""))
						if not uflag.is_empty():
							_legacy_npc_unlock_flags[uflag] = true
							out["unlock_flag"] = uflag
						apply_regional_society_aftermath(
							qid,
							str(q.get("region_id", "hub_grand_freeport")),
							str(out.get("faction_id", "")),
							int(out.get("faction_delta", 0)),
							0.0,
							uflag,
							str(q.get("title_zh", qid))
						)
		elif dkind == "failed":
			out["failed"] = true
			if not qid.is_empty():
				_active_quests.erase(qid)
				var qf: Dictionary = _legacy_npc_quests_by_id.get(qid, {}) as Dictionary
				var fc: Dictionary = qf.get("failure_consequence", {}) as Dictionary
				var rcode: String = str(fc.get("reason_code", str(d.get("detail", "failed"))))
				var f_fid: String = str(fc.get("faction_id", str(qf.get("faction_id", ""))))
				var f_delta: int = int(fc.get("faction_delta", 0))
				var f_flag: String = str(fc.get("unlock_flag", ""))
				out["reason_code"] = rcode
				out["faction_id"] = f_fid
				out["faction_delta"] = f_delta
				out["unlock_flag"] = f_flag
				out["to_stage"] = str(qf.get("failure_stage_id", ""))
				if not f_flag.is_empty():
					_legacy_npc_unlock_flags[f_flag] = true
				_legacy_npc_failed_quests[qid] = {
					"quest_id": qid,
					"failed_at_tick": tick,
					"reason_code": rcode,
					"faction_id": f_fid,
					"faction_delta": f_delta,
					"unlock_flag": f_flag,
				}
				apply_regional_society_aftermath(
					qid,
					str(qf.get("region_id", "hub_grand_freeport")),
					f_fid,
					f_delta,
					0.0,
					f_flag,
					str(qf.get("title_zh", qid))
				)

	return out


func _sync_society_director_npc_quests() -> void:
	var soc: Variant = _peer(&"world_society")
	if soc != null and soc.has_method("sync_society_director_quests"):
		soc.call("sync_society_director_quests")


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


func _coerce_bundle_ints(v: Variant) -> Variant:
	if v is float:
		var f: float = v as float
		if is_equal_approx(f, round(f)):
			return int(round(f))
		return f
	if v is Array:
		var out_arr: Array = []
		for item: Variant in (v as Array):
			out_arr.append(_coerce_bundle_ints(item))
		return out_arr
	if v is Dictionary:
		var out_dict: Dictionary = {}
		var d: Dictionary = v as Dictionary
		for k: Variant in d.keys():
			out_dict[k] = _coerce_bundle_ints(d[k])
		return out_dict
	return v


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


func _instantiate_authored_pack_node(context: WorldContext) -> void:
	_authored_pack_runtime_node = null
	_owns_authored_pack_runtime_node = false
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
		_authored_pack_runtime_node = raw_node as Node
		_authored_pack_runtime_node.name = "SeedAuthoredQuestRuntimeNode"
		attach_owned_node(_authored_pack_runtime_node, context.world_root)
		_owns_authored_pack_runtime_node = true


func _instantiate_legacy_npc_node(context: WorldContext) -> void:
	_legacy_npc_runtime_node = null
	_owns_legacy_npc_runtime_node = false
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
		_legacy_npc_runtime_node = raw_node as Node
		_legacy_npc_runtime_node.name = "SeedLegacyNpcQuestRuntimeNode"
		attach_owned_node(_legacy_npc_runtime_node, context.world_root)
		_owns_legacy_npc_runtime_node = true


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
	_authored_packs_loaded = false
	_authored_packs_path = AUTHORED_QUEST_PACKS_PATH
	_authored_packs_digest = ""
	_authored_native_digest = ""
	_authored_pack_summary = {}
	_authored_quests_by_id = {}
	_authored_rewards_by_id = {}
	_reset_authored_mutable_ledger()
	_legacy_npc_loaded = false
	_legacy_npc_path = LEGACY_NPC_QUESTS_PATH
	_legacy_npc_digest = ""
	_legacy_npc_native_digest = ""
	_legacy_npc_summary = {}
	_legacy_npc_quests_by_id = {}
	_legacy_npc_by_actor_id = {}
	_legacy_npc_rewards_by_id = {}
	_reset_legacy_npc_mutable_ledger()
	_society_aftermath_log.clear()
	_instantiate_native_quest_node(context)
	_instantiate_authored_pack_node(context)
	_instantiate_legacy_npc_node(context)
	if FileAccess.file_exists(AUTHORED_QUEST_PACKS_PATH):
		var load_res: Dictionary = load_authored_quest_packs(AUTHORED_QUEST_PACKS_PATH)
		if not bool(load_res.get("ok", false)):
			push_error("WorldQuestService failed to load authored quest packs: %s" % str(load_res))
	if FileAccess.file_exists(LEGACY_NPC_QUESTS_PATH):
		var legacy_res: Dictionary = load_legacy_npc_quests(LEGACY_NPC_QUESTS_PATH)
		if not bool(legacy_res.get("ok", false)):
			push_error("WorldQuestService failed to load legacy NPC quests: %s" % str(legacy_res))
	return OK


func _on_capture_state() -> Dictionary:
	var out: Dictionary = {
		"active_quests": _active_quests.duplicate(true),
		"completed_quests": Array(_completed_quests),
		"mill_contract_state": _mill_contract_state.duplicate(true),
		"applied_ledger_gold": _applied_ledger_gold,
		"applied_ledger_xp": _applied_ledger_xp,
		"authored_applied_ledger_gold": _authored_applied_ledger_gold,
		"authored_applied_ledger_xp": _authored_applied_ledger_xp,
		"authored_event_seq": _authored_event_seq,
		"authored_unlock_flags": _authored_unlock_flags.duplicate(true),
		"authored_active_hooks": _authored_active_hooks.duplicate(true),
		"authored_trade_price_deltas": _authored_trade_price_deltas.duplicate(true),
		"authored_claimed_rewards": _authored_claimed_rewards.duplicate(true),
		"authored_quest_regions": _authored_quest_regions.duplicate(true),
		"authored_expired_quests": _authored_expired_quests.duplicate(true),
		"legacy_npc_applied_ledger_gold": _legacy_npc_applied_ledger_gold,
		"legacy_npc_applied_ledger_xp": _legacy_npc_applied_ledger_xp,
		"legacy_npc_event_seq": _legacy_npc_event_seq,
		"legacy_npc_unlock_flags": _legacy_npc_unlock_flags.duplicate(true),
		"legacy_npc_claimed_rewards": _legacy_npc_claimed_rewards.duplicate(true),
		"legacy_npc_failed_quests": _legacy_npc_failed_quests.duplicate(true),
		"society_aftermath_log": _society_aftermath_log.duplicate(true),
	}
	if has_native_quest_runtime() and _quest_runtime_node.has_method("capture_state_json"):
		out["native_quest_state_json"] = str(_quest_runtime_node.call("capture_state_json"))
	if has_native_authored_quest_runtime() and _authored_packs_loaded and _authored_pack_runtime_node.has_method("capture_state_json"):
		out["authored_quest_state_json"] = str(_authored_pack_runtime_node.call("capture_state_json"))
	if has_native_legacy_npc_quest_runtime() and _legacy_npc_loaded and _legacy_npc_runtime_node.has_method("capture_state_json"):
		out["legacy_npc_quest_state_json"] = str(_legacy_npc_runtime_node.call("capture_state_json"))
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
	_authored_applied_ledger_gold = maxi(0, int(data.get("authored_applied_ledger_gold", 0)))
	_authored_applied_ledger_xp = maxi(0, int(data.get("authored_applied_ledger_xp", 0)))
	_authored_event_seq = maxi(1, int(data.get("authored_event_seq", 1)))
	_authored_unlock_flags = (data.get("authored_unlock_flags", {}) as Dictionary).duplicate(true)
	_authored_active_hooks = (data.get("authored_active_hooks", {}) as Dictionary).duplicate(true)
	_authored_trade_price_deltas = (data.get("authored_trade_price_deltas", {}) as Dictionary).duplicate(true)
	_authored_claimed_rewards = (data.get("authored_claimed_rewards", []) as Array).duplicate(true)
	_authored_quest_regions = (data.get("authored_quest_regions", {}) as Dictionary).duplicate(true)
	_authored_expired_quests = (data.get("authored_expired_quests", {}) as Dictionary).duplicate(true)
	_legacy_npc_applied_ledger_gold = maxi(0, int(data.get("legacy_npc_applied_ledger_gold", 0)))
	_legacy_npc_applied_ledger_xp = maxi(0, int(data.get("legacy_npc_applied_ledger_xp", 0)))
	_legacy_npc_event_seq = maxi(1, int(data.get("legacy_npc_event_seq", 1)))
	_legacy_npc_unlock_flags = (data.get("legacy_npc_unlock_flags", {}) as Dictionary).duplicate(true)
	_legacy_npc_claimed_rewards = (data.get("legacy_npc_claimed_rewards", []) as Array).duplicate(true)
	_legacy_npc_failed_quests = (data.get("legacy_npc_failed_quests", {}) as Dictionary).duplicate(true)
	_society_aftermath_log.clear()
	var aft_log_v: Variant = data.get("society_aftermath_log", [])
	if aft_log_v is Array:
		for rec_v: Variant in (aft_log_v as Array):
			if rec_v is Dictionary:
				_society_aftermath_log.append((rec_v as Dictionary).duplicate(true))

	var native_json: String = str(data.get("native_quest_state_json", ""))
	if not native_json.is_empty() and has_native_quest_runtime() and _quest_runtime_node.has_method("restore_state_json"):
		var rres: Dictionary = _parse_json_reply(_quest_runtime_node.call("restore_state_json", native_json), "restore_state_json")
		if not bool(rres.get("ok", false)):
			return ERR_INVALID_DATA

	var authored_json: String = str(data.get("authored_quest_state_json", ""))
	if not authored_json.is_empty() and has_native_authored_quest_runtime() and _authored_pack_runtime_node.has_method("restore_state_json"):
		var ares: Dictionary = _parse_json_reply(_authored_pack_runtime_node.call("restore_state_json", authored_json), "authored_restore_state_json")
		if not bool(ares.get("ok", false)):
			return ERR_INVALID_DATA

	var legacy_npc_json: String = str(data.get("legacy_npc_quest_state_json", ""))
	if not legacy_npc_json.is_empty() and has_native_legacy_npc_quest_runtime() and _legacy_npc_runtime_node.has_method("restore_state_json"):
		var lres: Dictionary = _parse_json_reply(_legacy_npc_runtime_node.call("restore_state_json", legacy_npc_json), "legacy_npc_restore_state_json")
		if not bool(lres.get("ok", false)):
			return ERR_INVALID_DATA

	for i: int in range(_quests.size()):
		var qid: String = str(_quests[i].get("id", ""))
		_quests[i]["completed"] = _completed_quests.has(qid)
	_sync_society_director_npc_quests()
	return OK


func _on_shutdown() -> void:
	if _context != null and _owns_quest_runtime_node and _context.quest_runtime_node == _quest_runtime_node:
		_context.quest_runtime_node = null
	_quest_runtime_node = null
	_owns_quest_runtime_node = false
	_authored_pack_runtime_node = null
	_owns_authored_pack_runtime_node = false
	_authored_packs_loaded = false
	_legacy_npc_runtime_node = null
	_owns_legacy_npc_runtime_node = false
	_legacy_npc_loaded = false

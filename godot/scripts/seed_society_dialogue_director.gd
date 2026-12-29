class_name SeedSocietyDialogueDirector
extends Node

## Living-Society Daily Schedules, Episodic Memory, Factions, Rumors,
## Context-Aware Instant Dialogue & High-Tier Naming Ritual Director (Track B9).
##
## Design guarantees:
## - Drives all 7 capital NPCs across 5 daily shifts (morning work, midday meal &
##   market gossip, afternoon trade & craft, evening tavern gathering, night rest /
##   torch guard shift) with automatic rain/storm shelter override and Rust
##   SeedRuntimeNode `sim_state.npc_schedules` convergence.
## - Implements witness-gated episodic memory, directional affinity/trust/fear,
##   4 capital factions with private contribution credit separation, and
##   (origin, event)-deduplicated hop-attenuated rumor propagation.
## - Delivers 100% deterministic, instant (< 1ms) offline dialogue with 3-4
##   contextual quick-reply choices, optional opt-in loopback LLM phrasing via
##   DialogueHttp / SeedLocalDialogueNode (default OFF, zero network without
##   explicit consent), atomic 6-gate high-tier monster naming ritual, and
##   clean Rust SeedRuntimeNode `submit_command_with_id` synchronization.
## - Zero static Seed*Node type annotations, zero orphan/RID leaks, atomic
##   F5/F9 JSON serialization & restore.

const SCHEMA_VERSION: int = 1
const RUMOR_HOP_DECAY: float = 0.75
const RUMOR_MIN_CONFIDENCE: float = 0.05
const RUMOR_MAX_HOPS: int = 8

const ADMISSIBLE_VISIBILITIES: Array[String] = [
	"direct_sight",
	"direct_hearing",
	"secondhand_rumor",
]

const REJECTED_VISIBILITIES: Array[String] = [
	"occluded_behind_wall",
	"cross_world",
	"secret_source",
]

const CAPITAL_NPC_IDS: Array[String] = [
	"npc_blacksmith_bren",
	"npc_mill_overseer_tomas",
	"npc_harbor_merchant_selene",
	"npc_guild_master_aldric",
	"npc_guard_harbor_01",
	"npc_guard_market_02",
	"npc_guard_citadel_03",
]

const FACTION_DEFS: Dictionary = {
	"iron_anvil_guild": {
		"faction_id": "iron_anvil_guild",
		"name_zh": "铁砧匠会",
		"name_en": "Iron Anvil Guild",
		"district": "hydro_mill",
		"initial_standing": 12,
		"jurisdiction": "copperanvil_forge",
	},
	"harbor_merchants": {
		"faction_id": "harbor_merchants",
		"name_zh": "港湾商会",
		"name_en": "Harbor Merchant League",
		"district": "harbor_quay",
		"initial_standing": 10,
		"jurisdiction": "harbor_customs",
	},
	"morningstar_guild": {
		"faction_id": "morningstar_guild",
		"name_zh": "晨星公会",
		"name_en": "Morningstar Guild",
		"district": "guild_terrace",
		"initial_standing": 15,
		"jurisdiction": "morningstar_charter",
	},
	"cinder_garrison": {
		"faction_id": "cinder_garrison",
		"name_zh": "烬冠卫戍",
		"name_en": "Cinder Crown Garrison",
		"district": "citadel_crown",
		"initial_standing": 10,
		"jurisdiction": "cinder_citadel_watch",
	},
}

const FACTION_ZH_TO_ID: Dictionary = {
	"铁砧匠会": "iron_anvil_guild",
	"港湾商会": "harbor_merchants",
	"晨星公会": "morningstar_guild",
	"烬冠卫戍": "cinder_garrison",
}

const NPC_ALIAS_MAP: Dictionary = {
	"bren": "npc_blacksmith_bren",
	"blacksmith": "npc_blacksmith_bren",
	"tomas": "npc_mill_overseer_tomas",
	"mill_overseer": "npc_mill_overseer_tomas",
	"selene": "npc_harbor_merchant_selene",
	"harbor_merchant": "npc_harbor_merchant_selene",
	"aldric": "npc_guild_master_aldric",
	"guild_master": "npc_guild_master_aldric",
	"cass": "npc_guard_harbor_01",
	"guard_harbor": "npc_guard_harbor_01",
	"lin": "npc_guard_market_02",
	"guard_market": "npc_guard_market_02",
	"raine": "npc_guard_citadel_03",
	"guard_citadel": "npc_guard_citadel_03",
}

const DEFAULT_STATION_ANCHORS: Dictionary = {
	"forge_smithy": Vector3(-284.0, 34.0, -493.5),
	"mill_sluice": Vector3(-301.0, 34.0, -509.0),
	"harbor_crates": Vector3(-206.0, 2.0, -178.0),
	"guild_desk": Vector3(-10.0, 42.0, -634.0),
	"gate_patrol_harbor": Vector3(-222.0, 2.0, -190.0),
	"gate_patrol_market": Vector3(60.0, 12.0, -432.0),
	"gate_patrol_citadel": Vector3(334.0, 136.0, -1080.0),
	"market_plaza": Vector3(68.0, 12.0, -440.0),
	"tavern_hearth": Vector3(48.0, 12.0, -424.0),
	"upper_inn_hearth": Vector3(-40.0, 86.0, -960.0),
	"shelter_hydro_mill": Vector3(-290.0, 34.0, -502.0),
	"shelter_harbor_quay": Vector3(-198.0, 2.0, -186.0),
	"shelter_market_plaza": Vector3(54.0, 12.0, -428.0),
	"shelter_guild_terrace": Vector3(-24.0, 42.0, -638.0),
	"shelter_citadel_crown": Vector3(342.0, 136.0, -1096.0),
}

const NPC_PROFILES: Dictionary = {
	"npc_blacksmith_bren": {
		"npc_id": "npc_blacksmith_bren",
		"name_zh": "铜砧铁匠布伦",
		"name_en": "Bren the Copperanvil Smith",
		"role": "blacksmith",
		"faction_id": "iron_anvil_guild",
		"district": "hydro_mill",
		"morning_activity": "forge_smithy",
		"morning_station": "forge_smithy",
		"morning_label_zh": "早班熔炉锻打与淬火",
		"afternoon_station": "forge_trade_counter",
		"afternoon_offset": Vector3(4.2, 0.0, 3.0),
		"meal_offset": Vector3(-3.5, 0.0, -2.0),
		"tavern_offset": Vector3(-2.6, 0.0, 1.8),
		"rest_pos": Vector3(-278.0, 34.0, -498.0),
		"shelter_key": "shelter_hydro_mill",
		"shelter_offset": Vector3(2.2, 0.0, 1.5),
		"home_yaw_deg": 145.0,
		"is_guard": false,
		"station_kind": "forge_smithy",
		"station_label_zh": "铜砧符文锻造台",
		"naming_tier": 2,
		"naming_jurisdiction": "copperanvil_forge",
		"style_tag": "gruff_artisan",
		"quest": {
			"quest_id": "quest_hydro_quench_sample",
			"title_zh": "淬火油槽与水车试炼",
			"objective_zh": "启动磨坊水轮并将清水注入铁匠淬火槽",
			"reward_gold": 60,
			"faction_delta": 14,
			"contribution_credits": 25,
		},
		"preferred_gifts": ["iron_ingots", "ember_shards", "slag_furnace_core", "quench_oil_flask"],
	},
	"npc_mill_overseer_tomas": {
		"npc_id": "npc_mill_overseer_tomas",
		"name_zh": "磨坊总监托马斯",
		"name_en": "Mill Overseer Tomas",
		"role": "mill_overseer",
		"faction_id": "iron_anvil_guild",
		"district": "hydro_mill",
		"morning_activity": "mill_sluice",
		"morning_station": "mill_sluice",
		"morning_label_zh": "早班巡检引水闸与九米水轮",
		"afternoon_station": "mill_flour_trade",
		"afternoon_offset": Vector3(3.5, 0.0, -2.5),
		"meal_offset": Vector3(2.8, 0.0, -2.4),
		"tavern_offset": Vector3(2.4, 0.0, 1.6),
		"rest_pos": Vector3(-307.0, 34.0, -514.0),
		"shelter_key": "shelter_hydro_mill",
		"shelter_offset": Vector3(-2.4, 0.0, -1.2),
		"home_yaw_deg": 35.0,
		"is_guard": false,
		"station_kind": "mill_workshop",
		"station_label_zh": "水车磨坊齿轮与粮袋台",
		"naming_tier": 1,
		"naming_jurisdiction": "copperanvil_forge",
		"style_tag": "precise_engineer",
		"quest": {
			"quest_id": "quest_sluice_waterwheel_test",
			"title_zh": "引水渠闸门与水轮转矩校验",
			"objective_zh": "开启西峡谷水闸并验证磨坊稳定输出面粉",
			"reward_gold": 50,
			"faction_delta": 12,
			"contribution_credits": 20,
		},
		"preferred_gifts": ["brass_pressure_valve", "flour_sacks", "water_vials", "hearth_bread"],
	},
	"npc_harbor_merchant_selene": {
		"npc_id": "npc_harbor_merchant_selene",
		"name_zh": "灰港海商塞琳",
		"name_en": "Harbor Merchant Selene",
		"role": "harbor_merchant",
		"faction_id": "harbor_merchants",
		"district": "harbor_quay",
		"morning_activity": "harbor_crates",
		"morning_station": "harbor_crates",
		"morning_label_zh": "早班核验港埠货箱与关税单",
		"afternoon_station": "harbor_stall_trade",
		"afternoon_offset": Vector3(-4.0, 0.0, 3.2),
		"meal_offset": Vector3(4.5, 0.0, 2.2),
		"tavern_offset": Vector3(0.0, 0.0, 3.2),
		"rest_pos": Vector3(-196.0, 2.0, -192.0),
		"shelter_key": "shelter_harbor_quay",
		"shelter_offset": Vector3(1.8, 0.0, -1.4),
		"home_yaw_deg": 180.0,
		"is_guard": false,
		"station_kind": "harbor_market",
		"station_label_zh": "灰港海商货栈交易台",
		"naming_tier": 1,
		"naming_jurisdiction": "harbor_customs",
		"style_tag": "savvy_merchant",
		"quest": {
			"quest_id": "quest_harbor_customs_manifest",
			"title_zh": "港埠货栈关税清单",
			"objective_zh": "核验双拱海门新抵货箱并送交市集掌柜台",
			"reward_gold": 45,
			"faction_delta": 14,
			"contribution_credits": 22,
		},
		"preferred_gifts": ["frost_crystals", "ancient_amber_resin", "grey_wolf_pelt", "flour_sacks"],
	},
	"npc_guild_master_aldric": {
		"npc_id": "npc_guild_master_aldric",
		"name_zh": "行会大掌柜奥德里克",
		"name_en": "Guild Master Aldric",
		"role": "guild_master",
		"faction_id": "morningstar_guild",
		"district": "guild_terrace",
		"morning_activity": "guild_desk",
		"morning_station": "guild_desk",
		"morning_label_zh": "早班坐镇行会公案审批委托",
		"afternoon_station": "guild_commission_board",
		"afternoon_offset": Vector3(-4.5, 0.0, -3.0),
		"meal_offset": Vector3(-1.5, 0.0, 3.6),
		"tavern_offset": Vector3(-3.0, 0.0, -2.2),
		"rest_pos": Vector3(-28.0, 42.0, -644.0),
		"shelter_key": "shelter_guild_terrace",
		"shelter_offset": Vector3(1.4, 0.0, 1.2),
		"home_yaw_deg": -115.0,
		"is_guard": false,
		"station_kind": "guild_hall",
		"station_label_zh": "晨星行会委托与印记台",
		"naming_tier": 4,
		"naming_jurisdiction": "morningstar_charter",
		"style_tag": "formal_chancellor",
		"quest": {
			"quest_id": "quest_frontier_wilds_bounty",
			"title_zh": "城外荒野清剿与生态调查",
			"objective_zh": "经西城门清剿荒野哥布林与灰狼，查明赤砂扇颈龙踪迹",
			"reward_gold": 120,
			"faction_delta": 18,
			"contribution_credits": 40,
		},
		"preferred_gifts": ["redsand_frill_crest", "drake_heat_scale", "mossback_hide", "guild_gate_pass"],
	},
	"npc_guard_harbor_01": {
		"npc_id": "npc_guard_harbor_01",
		"name_zh": "港门卫队长卡斯",
		"name_en": "Harbor Guard Captain Cass",
		"role": "town_guard",
		"faction_id": "cinder_garrison",
		"district": "harbor_quay",
		"morning_activity": "gate_patrol",
		"morning_station": "gate_patrol_harbor",
		"morning_label_zh": "早班巡防双拱海门与码头栈道",
		"afternoon_station": "harbor_gate_inspection",
		"afternoon_offset": Vector3(6.5, 0.0, 4.0),
		"meal_offset": Vector3(6.2, 0.0, -1.8),
		"tavern_offset": Vector3(3.4, 0.0, -2.0),
		"rest_pos": Vector3(-216.0, 2.0, -182.0),
		"night_patrol_a": Vector3(-224.0, 2.0, -192.0),
		"night_patrol_b": Vector3(-208.0, 2.0, -176.0),
		"shelter_key": "shelter_harbor_quay",
		"shelter_offset": Vector3(-2.0, 0.0, 2.2),
		"home_yaw_deg": 60.0,
		"is_guard": true,
		"station_kind": "garrison_post",
		"station_label_zh": "港门卫戍补给哨",
		"naming_tier": 1,
		"naming_jurisdiction": "cinder_citadel_watch",
		"style_tag": "stern_captain",
		"quest": {
			"quest_id": "quest_harbor_night_lanterns",
			"title_zh": "海门夜防与巡哨核验",
			"objective_zh": "协助核查港湾哨卡并通报荒野异常动向",
			"reward_gold": 40,
			"faction_delta": 12,
			"contribution_credits": 20,
		},
		"preferred_gifts": ["hearth_bread", "iron_ingots", "healing_tonic", "ember_oil"],
	},
	"npc_guard_market_02": {
		"npc_id": "npc_guard_market_02",
		"name_zh": "市集巡城卫兵琳",
		"name_en": "Market Watch Guard Lin",
		"role": "town_guard",
		"faction_id": "cinder_garrison",
		"district": "market_plaza",
		"morning_activity": "gate_patrol",
		"morning_station": "gate_patrol_market",
		"morning_label_zh": "早班巡逻港埠市集与阶梯口",
		"afternoon_station": "market_plaza_patrol",
		"afternoon_offset": Vector3(7.0, 0.0, -5.5),
		"meal_offset": Vector3(-4.8, 0.0, 2.5),
		"tavern_offset": Vector3(-1.2, 0.0, -3.5),
		"rest_pos": Vector3(56.0, 12.0, -430.0),
		"night_patrol_a": Vector3(58.0, 12.0, -434.0),
		"night_patrol_b": Vector3(74.0, 12.0, -444.0),
		"shelter_key": "shelter_market_plaza",
		"shelter_offset": Vector3(2.4, 0.0, -1.6),
		"home_yaw_deg": 20.0,
		"is_guard": true,
		"station_kind": "garrison_post",
		"station_label_zh": "市集治安执勤哨",
		"naming_tier": 1,
		"naming_jurisdiction": "cinder_citadel_watch",
		"style_tag": "vigilant_scout",
		"quest": {
			"quest_id": "quest_market_patrol_report",
			"title_zh": "市集秩序与西门警讯",
			"objective_zh": "查探西城门外草甸异响并回禀市集卫戍",
			"reward_gold": 40,
			"faction_delta": 10,
			"contribution_credits": 18,
		},
		"preferred_gifts": ["hearth_bread", "water_vials", "wolf_fang", "healing_tonic"],
	},
	"npc_guard_citadel_03": {
		"npc_id": "npc_guard_citadel_03",
		"name_zh": "上城禁卫雷恩",
		"name_en": "Citadel Sentinel Raine",
		"role": "town_guard",
		"faction_id": "cinder_garrison",
		"district": "citadel_crown",
		"morning_activity": "gate_patrol",
		"morning_station": "gate_patrol_citadel",
		"morning_label_zh": "早班值守上城瓮城与议政广场",
		"afternoon_station": "citadel_plaza_patrol",
		"afternoon_offset": Vector3(8.5, 0.0, -6.0),
		"meal_offset": Vector3(3.0, 0.0, -4.5),
		"tavern_offset": Vector3(4.5, 0.0, 2.0),
		"rest_pos": Vector3(340.0, 136.0, -1094.0),
		"night_patrol_a": Vector3(332.0, 136.0, -1078.0),
		"night_patrol_b": Vector3(352.0, 136.0, -1104.0),
		"shelter_key": "shelter_citadel_crown",
		"shelter_offset": Vector3(-1.8, 0.0, 2.0),
		"home_yaw_deg": 165.0,
		"is_guard": true,
		"station_kind": "garrison_post",
		"station_label_zh": "上城禁卫仪仗哨",
		"naming_tier": 2,
		"naming_jurisdiction": "cinder_citadel_watch",
		"style_tag": "solemn_sentinel",
		"quest": {
			"quest_id": "quest_citadel_beacon_check",
			"title_zh": "上城烽火与高台蓄水巡检",
			"objective_zh": "巡检高位蓄水池闸口与上城烽火台",
			"reward_gold": 65,
			"faction_delta": 15,
			"contribution_credits": 30,
		},
		"preferred_gifts": ["ember_shards", "iron_ingots", "redsand_frill_crest", "hearth_bread"],
	},
}

const DEED_TEMPLATES: Dictionary = {
	"helped_hydro_mill": {
		"title_zh": "重启磨坊水轮并疏通引水渠",
		"summary_zh": "你在西峡谷重启了九米大水轮并校准了引水渠水压。",
		"witness_npcs": ["npc_mill_overseer_tomas", "npc_blacksmith_bren"],
		"faction_deltas": {"iron_anvil_guild": 16, "morningstar_guild": 5},
		"affinity_delta": 0.18,
		"trust_delta": 0.16,
		"contribution_credits": 30,
		"rumor_origin": "npc_mill_overseer_tomas",
		"rumor_headline_zh": "磨坊九米大水轮重新满载运转，锻炉水压恢复如初",
		"rumor_detail_zh": "托马斯逢人便夸你疏通了西峡谷引水渠，连布伦的淬火槽都重新充盈起来。",
		"tags": ["hydro_mill", "waterwheel", "craft"],
	},
	"defeated_frontier_apex": {
		"title_zh": "击溃荒野废墟高阶霸主魔物",
		"summary_zh": "你在城外荒野遗迹正面击溃了高阶霸主魔物。",
		"witness_npcs": ["npc_guild_master_aldric", "npc_guard_harbor_01", "npc_guard_market_02", "npc_guard_citadel_03"],
		"faction_deltas": {"morningstar_guild": 20, "cinder_garrison": 18, "iron_anvil_guild": 6},
		"affinity_delta": 0.22,
		"trust_delta": 0.20,
		"contribution_credits": 55,
		"rumor_origin": "npc_guild_master_aldric",
		"rumor_headline_zh": "城外废墟霸主魔物遭击退，晨星公会已议定授名资格",
		"rumor_detail_zh": "行会与城防卫戍都已核实你的荒野战绩，奥德里克正在筹备高阶魔物真名授名卷轴。",
		"tags": ["frontier_apex", "combat", "naming_ritual"],
	},
	"assisted_harbor_trade": {
		"title_zh": "协助灰港海商核验关税货单",
		"summary_zh": "你及时核清了双拱海门商船货箱与港埠清单。",
		"witness_npcs": ["npc_harbor_merchant_selene", "npc_guard_harbor_01"],
		"faction_deltas": {"harbor_merchants": 16, "cinder_garrison": 5},
		"affinity_delta": 0.15,
		"trust_delta": 0.14,
		"contribution_credits": 25,
		"rumor_origin": "npc_harbor_merchant_selene",
		"rumor_headline_zh": "灰港新批冻原香料与炼金瓶顺利入库",
		"rumor_detail_zh": "塞琳称赞你办事利落，市集与港湾商队对你的商路信誉大为赞赏。",
		"tags": ["harbor", "trade", "market"],
	},
}

signal schedule_updated(hour: float, weather: String, shift: String)
signal dialogue_opened(npc_id: String, shift: String)
signal dialogue_option_executed(npc_id: String, option_id: String, trigger: String)
signal rumor_propagated(from_npc_id: String, to_npc_id: String, event_id: String, hop: int)
signal faction_standing_changed(faction_id: String, standing: int, tier_zh: String)

var _factions: Dictionary = {}
var _relationships: Dictionary = {}
var _memories: Dictionary = {}
var _rumors: Dictionary = {}
var _player_deeds: Dictionary = {}
var _npc_quests: Dictionary = {}
var _evolution_state: Dictionary = {}
var _last_schedule_targets: Dictionary = {}

var _epoch: int = 1
var _tick: int = 1
var _cmd_seq: int = 0
var _last_hour: float = 9.0
var _last_weather: String = "clear"
var _last_tavern_relay_bucket: int = -1

# Optional local-only LLM phrasing bridge (default OFF, zero network without explicit consent)
var _dialogue_settings: DialogueSettings = null
var _dialogue_http: DialogueHttp = null
var _local_dialogue_native: Node = null
var _owns_local_llm_nodes: bool = false

# M4-05C authoritative quest graph bridge (WorldQuestService owning native Rust SeedQuestRuntimeNode)
var _quest_service: Object = null


func _init() -> void:
	_reset_default_state()


func _exit_tree() -> void:
	clear_director()


func clear_director() -> void:
	_teardown_local_llm_nodes()
	_quest_service = null
	_factions.clear()
	_relationships.clear()
	_memories.clear()
	_rumors.clear()
	_player_deeds.clear()
	_npc_quests.clear()
	_evolution_state.clear()
	_last_schedule_targets.clear()
	_epoch = 1
	_tick = 1
	_cmd_seq = 0
	_last_hour = 9.0
	_last_weather = "clear"
	_last_tavern_relay_bucket = -1


func reset_society() -> void:
	_reset_default_state()
	sync_npc_quests_from_quest_service()


func bind_quest_service(quest_service: Object) -> void:
	_quest_service = quest_service
	sync_npc_quests_from_quest_service()


func get_bound_quest_service() -> Object:
	return _quest_service


func has_authoritative_quest_graph() -> bool:
	return _quest_service != null \
		and is_instance_valid(_quest_service) \
		and _quest_service.has_method(&"has_legacy_npc_quests") \
		and bool(_quest_service.call(&"has_legacy_npc_quests"))


func sync_npc_quests_from_quest_service() -> void:
	if not has_authoritative_quest_graph() or not _quest_service.has_method(&"get_legacy_npc_quest_state"):
		return
	for npc_id: String in CAPITAL_NPC_IDS:
		if not _npc_quests.has(npc_id):
			continue
		var qrec: Dictionary = (_npc_quests[npc_id] as Dictionary).duplicate(true)
		var qid: String = str(qrec.get("quest_id", ""))
		if qid.is_empty():
			continue
		var st_v: Variant = _quest_service.call(&"get_legacy_npc_quest_state", qid)
		if st_v is Dictionary and bool((st_v as Dictionary).get("ok", false)):
			var st: Dictionary = st_v as Dictionary
			qrec["state"] = str(st.get("state", qrec.get("state", "available")))
			qrec["stage"] = str(st.get("current_stage", ""))
			qrec["ending_id"] = str(st.get("ending_id", ""))
			qrec["failed"] = bool(st.get("failed", false))
			qrec["authoritative_graph"] = bool(st.get("authoritative_graph", true))
			_npc_quests[npc_id] = qrec


func get_npc_quest_state(npc_id: String) -> Dictionary:
	var cid: String = resolve_npc_id(npc_id)
	if not _npc_quests.has(cid):
		return {"ok": false, "reason": "unknown_npc", "npc_id": npc_id}
	sync_npc_quests_from_quest_service()
	var out: Dictionary = (_npc_quests[cid] as Dictionary).duplicate(true)
	out["ok"] = true
	out["npc_id"] = cid
	return out


func _reset_default_state() -> void:
	_factions.clear()
	_relationships.clear()
	_memories.clear()
	_rumors.clear()
	_player_deeds.clear()
	_npc_quests.clear()
	_last_schedule_targets.clear()

	_epoch = 1
	_tick = 1
	_cmd_seq = 0
	_last_hour = 9.0
	_last_weather = "clear"
	_last_tavern_relay_bucket = -1

	for fid_raw: Variant in FACTION_DEFS.keys():
		var fid: String = str(fid_raw)
		var fdef: Dictionary = FACTION_DEFS[fid] as Dictionary
		var init_st: int = int(fdef.get("initial_standing", 10))
		_factions[fid] = {
			"faction_id": fid,
			"name_zh": str(fdef.get("name_zh", fid)),
			"name_en": str(fdef.get("name_en", fid)),
			"district": str(fdef.get("district", "")),
			"jurisdiction": str(fdef.get("jurisdiction", "")),
			"standing": init_st,
			"tier_zh": _standing_tier_zh(init_st),
			"trade_discount_pct": _standing_discount_pct(init_st),
			"private_contribution_credits": 0,
			"stance": "Peace",
			"deeds_count": 0,
		}

	for npc_id: String in CAPITAL_NPC_IDS:
		_relationships[npc_id] = {
			"npc_id": npc_id,
			"affinity": 0.12,
			"trust": 0.22,
			"fear": 0.0,
			"tier_zh": _affinity_tier_zh(0.12),
			"evidence_ids": [],
			"gifts_received": 0,
			"quests_completed": 0,
			"dialogue_count": 0,
			"last_updated_tick": 0,
		}
		_memories[npc_id] = []
		var prof: Dictionary = NPC_PROFILES[npc_id] as Dictionary
		var q: Dictionary = (prof.get("quest", {}) as Dictionary).duplicate(true)
		_npc_quests[npc_id] = {
			"quest_id": str(q.get("quest_id", "")),
			"title_zh": str(q.get("title_zh", "")),
			"objective_zh": str(q.get("objective_zh", "")),
			"reward_gold": int(q.get("reward_gold", 40)),
			"faction_delta": int(q.get("faction_delta", 10)),
			"contribution_credits": int(q.get("contribution_credits", 15)),
			"state": "available",
		}

	_evolution_state = {
		"commit_seq": 0,
		"occupied_t4_seats": {},
		"named_entities": {},
		"last_evolution_day_by_entity": {},
	}

	_seed_baseline_capital_rumors()


func _seed_baseline_capital_rumors() -> void:
	seed_rumor(
		"npc_mill_overseer_tomas",
		"rumor_hydro_sluice_pressure",
		"西峡谷高位蓄水池开闸后，九米大水轮带动锻炉风箱稳步提速",
		"只要磨坊主闸全开，下峡谷石槽与锻造坊淬火槽就能靠真实水压不断补水。",
		["hydro_mill", "morning", "waterwheel"],
		0.95,
		"hydro_mill"
	)
	seed_rumor(
		"npc_harbor_merchant_selene",
		"rumor_harbor_frost_cargo",
		"双拱海门今晨新进一船寒霜炼金瓶与冻原毛皮",
		"塞琳提醒旅人，雨雾天码头吊机作业放缓，午后去市集摊位谈价更划算。",
		["harbor", "trade", "afternoon", "rain"],
		0.92,
		"harbor_quay"
	)
	seed_rumor(
		"npc_guild_master_aldric",
		"rumor_frontier_apex_sighting",
		"西门外荒野遗迹深处再度传出赤砂扇颈龙与熔渣魔像咆哮",
		"行会悬赏仍在加码，用水魔法给熔渣魔像降温再出手最稳妥。",
		["frontier_apex", "evening", "combat", "naming_ritual"],
		0.94,
		"guild_terrace"
	)
	seed_rumor(
		"npc_guard_citadel_03",
		"rumor_night_torch_patrol",
		"入夜后西城门外狼群瞳光渐盛，城防三哨已增派火炬巡逻",
		"夜班卫兵在港门、市集与上城瓮城之间轮换执炬，雨夜则退守拱廊避雨警戒。",
		["night", "garrison", "rain", "storm"],
		0.90,
		"citadel_crown"
	)
	seed_rumor(
		"npc_blacksmith_bren",
		"rumor_tavern_hearth_fellowship",
		"入夜总码头酒馆炉火正旺，工匠与海商常在那里互通城外消息",
		"傍晚七时后去酒馆小坐，最容易听见各城区最新行情与荒野霸主情报。",
		["tavern", "evening", "social"],
		0.93,
		"market_plaza"
	)


# =============================================================================
# 1. NPC Daily Schedule & Activity Director
# =============================================================================

static func normalize_hour(hour: float) -> float:
	if is_nan(hour) or is_inf(hour):
		return 9.0
	return fposmod(hour, 24.0)


static func normalize_weather(weather: String) -> String:
	var w: String = weather.strip_edges().to_lower()
	if w.is_empty():
		return "clear"
	return w


static func is_shelter_weather(weather: String) -> bool:
	var w: String = normalize_weather(weather)
	if w in ["rain", "heavy_rain", "storm", "thunderstorm", "ash_storm", "blizzard", "tempest", "squall"]:
		return true
	return w.contains("rain") or w.contains("storm") or w.contains("squall")


static func get_shift_for_hour(hour: float) -> String:
	var h: float = normalize_hour(hour)
	if h >= 6.0 and h < 12.0:
		return "morning_work"
	if h >= 12.0 and h < 14.0:
		return "midday_meal"
	if h >= 14.0 and h < 19.0:
		return "afternoon_trade"
	if h >= 19.0 and h < 22.5:
		return "evening_tavern"
	return "night_rest"


static func get_shift_label_zh(shift_id: String) -> String:
	match shift_id:
		"morning_work":
			return "晨间工坊与巡防班次"
		"midday_meal":
			return "午间市集用餐与闲谈"
		"afternoon_trade":
			return "午后商贸与技艺作业"
		"evening_tavern":
			return "傍晚酒馆炉火闲谈"
		"night_rest":
			return "夜间歇息与火炬巡夜"
		_:
			return "日常活动"


func get_all_npc_ids() -> Array[String]:
	var out: Array[String] = []
	for id: String in CAPITAL_NPC_IDS:
		out.append(id)
	return out


func resolve_npc_id(raw_id: String) -> String:
	var cleaned: String = raw_id.strip_edges()
	if NPC_PROFILES.has(cleaned):
		return cleaned
	var lc: String = cleaned.to_lower()
	if NPC_PROFILES.has(lc):
		return lc
	if NPC_ALIAS_MAP.has(lc):
		return str(NPC_ALIAS_MAP[lc])
	return cleaned


func compute_npc_schedule_targets(
	hour: float,
	weather: String,
	npc_stations: Dictionary,
	sim_state: Dictionary = {}
) -> Dictionary:
	var eff_hour: float = hour
	if (is_nan(eff_hour) or is_inf(eff_hour)) and sim_state.has("time_of_day_hours"):
		eff_hour = float(sim_state["time_of_day_hours"])
	eff_hour = normalize_hour(eff_hour)

	var eff_weather: String = normalize_weather(weather)
	if weather.strip_edges().is_empty() and sim_state.has("weather"):
		eff_weather = normalize_weather(str(sim_state["weather"]))

	if sim_state.has("tick"):
		_tick = maxi(_tick, int(sim_state["tick"]))

	var shift: String = get_shift_for_hour(eff_hour)
	var seeking_shelter: bool = is_shelter_weather(eff_weather)
	var ambient_temp_c: float = float(sim_state.get("ambient_temp_c", _estimate_temp_c(eff_hour, eff_weather)))
	var rust_schedules: Dictionary = _extract_rust_npc_schedules(sim_state)

	var targets: Dictionary = {}
	for npc_id: String in CAPITAL_NPC_IDS:
		var prof: Dictionary = NPC_PROFILES[npc_id] as Dictionary
		var is_guard: bool = bool(prof.get("is_guard", false))
		var faction_id: String = str(prof.get("faction_id", ""))
		var faction_zh: String = str((FACTION_DEFS.get(faction_id, {}) as Dictionary).get("name_zh", faction_id))

		var home_pos: Vector3 = _resolve_npc_home_pos(npc_id, prof, npc_stations)
		var market_anchor: Vector3 = _resolve_station_pos("market_plaza", npc_stations, DEFAULT_STATION_ANCHORS["market_plaza"])
		var tavern_anchor: Vector3 = _resolve_station_pos("tavern_hearth", npc_stations, DEFAULT_STATION_ANCHORS["tavern_hearth"])
		var upper_inn_anchor: Vector3 = _resolve_station_pos("upper_inn_hearth", npc_stations, DEFAULT_STATION_ANCHORS["upper_inn_hearth"])
		var shelter_key: String = str(prof.get("shelter_key", "shelter_market_plaza"))
		var shelter_base: Vector3 = _resolve_npc_shelter_pos(npc_id, shelter_key, prof, npc_stations, home_pos)

		var activity: String = ""
		var activity_label_zh: String = ""
		var station_id: String = ""
		var target_pos: Vector3 = home_pos
		var target_yaw: float = deg_to_rad(float(prof.get("home_yaw_deg", 0.0)))
		var anim_primitive: String = "idle"
		var move_speed: float = 1.85
		var sheltered: bool = false
		var weather_shelter_active: bool = false
		var shelter_reason: String = ""
		var suspended_activity: String = ""
		var torch_lit: bool = false
		var rumor_exchange: bool = false
		var source_tag: String = "schedule_director"

		# Base schedule per 5 time-of-day shifts
		match shift:
			"morning_work":
				activity = str(prof.get("morning_activity", "gate_patrol"))
				activity_label_zh = str(prof.get("morning_label_zh", "早班值守"))
				station_id = str(prof.get("morning_station", activity))
				target_pos = home_pos
				anim_primitive = "walk" if is_guard else ("inspect" if activity in ["mill_sluice", "harbor_crates"] else "work")
				if is_guard:
					var patrol_phase: float = sin((eff_hour - 6.0) * PI * 0.5)
					target_pos = home_pos + Vector3(patrol_phase * 3.5, 0.0, cos((eff_hour - 6.0) * PI * 0.5) * 2.0)
			"midday_meal":
				activity = "midday_meal_gossip"
				activity_label_zh = "午间市集用餐与闲谈"
				station_id = "market_meal_table"
				var meal_off: Vector3 = prof.get("meal_offset", Vector3.ZERO) as Vector3
				if npc_id == "npc_guard_citadel_03":
					target_pos = _resolve_station_pos("upper_inn_hearth", npc_stations, upper_inn_anchor) + meal_off
				else:
					target_pos = market_anchor + meal_off
				target_yaw = atan2(market_anchor.x - target_pos.x, market_anchor.z - target_pos.z)
				anim_primitive = "social"
				rumor_exchange = true
			"afternoon_trade":
				activity = "afternoon_trade_craft"
				activity_label_zh = "午后商贸交接与巡检" if is_guard else "午后商贸与工坊接单"
				station_id = str(prof.get("afternoon_station", "afternoon_trade"))
				var aft_off: Vector3 = prof.get("afternoon_offset", Vector3(3.0, 0.0, 2.0)) as Vector3
				target_pos = _resolve_station_pos(station_id, npc_stations, home_pos + aft_off)
				anim_primitive = "walk" if is_guard else "work"
			"evening_tavern":
				activity = "evening_tavern_gossip"
				activity_label_zh = "傍晚酒馆炉火闲谈与传闻交换"
				station_id = "tavern_hearth"
				var tav_off: Vector3 = prof.get("tavern_offset", Vector3.ZERO) as Vector3
				if npc_id == "npc_guard_citadel_03":
					target_pos = upper_inn_anchor + tav_off
					station_id = "upper_inn_hearth"
					target_yaw = atan2(upper_inn_anchor.x - target_pos.x, upper_inn_anchor.z - target_pos.z)
				else:
					target_pos = tavern_anchor + tav_off
					target_yaw = atan2(tavern_anchor.x - target_pos.x, tavern_anchor.z - target_pos.z)
				anim_primitive = "social"
				sheltered = true
				rumor_exchange = true
			"night_rest":
				if is_guard:
					activity = "torch_guard_shift"
					activity_label_zh = "夜间执炬巡夜值守"
					station_id = "night_torch_post"
					var pa: Vector3 = _resolve_station_pos(npc_id + "_night_a", npc_stations, prof.get("night_patrol_a", home_pos) as Vector3)
					var pb: Vector3 = _resolve_station_pos(npc_id + "_night_b", npc_stations, prof.get("night_patrol_b", home_pos + Vector3(6.0, 0.0, 4.0)) as Vector3)
					var night_t: float = 0.5 + 0.5 * sin(eff_hour * PI * 0.75)
					target_pos = pa.lerp(pb, night_t)
					var pdir: Vector3 = pb - pa
					if pdir.length_squared() > 1e-4:
						target_yaw = atan2(pdir.x, pdir.z)
					anim_primitive = "guard"
					torch_lit = true
					sheltered = false
				else:
					activity = "night_rest"
					activity_label_zh = "夜间回舍歇息"
					station_id = "quarters_rest"
					target_pos = _resolve_station_pos(npc_id + "_quarters", npc_stations, prof.get("rest_pos", home_pos + Vector3(4.0, 0.0, -4.0)) as Vector3)
					anim_primitive = "sleep"
					sheltered = true
					torch_lit = false

		# Apply Rust authoritative `sim_state.npc_schedules` override when present
		if rust_schedules.has(npc_id):
			var rs: Dictionary = rust_schedules[npc_id] as Dictionary
			source_tag = "rust_sim_state"
			if rs.has("activity") and not str(rs["activity"]).strip_edges().is_empty():
				activity = str(rs["activity"]).strip_edges()
			if rs.has("activity_label_zh") and not str(rs["activity_label_zh"]).strip_edges().is_empty():
				activity_label_zh = str(rs["activity_label_zh"]).strip_edges()
			if rs.has("station_id") and not str(rs["station_id"]).strip_edges().is_empty():
				station_id = str(rs["station_id"]).strip_edges()
			if rs.has("target_pos"):
				target_pos = _vec3_from_variant(rs["target_pos"], target_pos)
			elif rs.has("pos"):
				target_pos = _vec3_from_variant(rs["pos"], target_pos)
			if rs.has("target_yaw"):
				target_yaw = float(rs["target_yaw"])
			if rs.has("animation_primitive") and not str(rs["animation_primitive"]).strip_edges().is_empty():
				anim_primitive = str(rs["animation_primitive"]).strip_edges()
			if rs.has("sheltered"):
				sheltered = bool(rs["sheltered"])
			if rs.has("torch_lit"):
				torch_lit = bool(rs["torch_lit"])

		# Rain / Storm / Ash Storm shelter override (interrupts outdoor shifts cleanly)
		var rust_bypass_shelter: bool = rust_schedules.has(npc_id) and bool((rust_schedules[npc_id] as Dictionary).get("override_weather_shelter", false))
		if seeking_shelter and not rust_bypass_shelter:
			weather_shelter_active = true
			shelter_reason = eff_weather
			if not sheltered:
				suspended_activity = activity
				sheltered = true
				move_speed = 2.65
				target_pos = shelter_base
				if is_guard:
					activity = "covered_gate_watch"
					activity_label_zh = "雨雪天候退守城门拱廊警戒"
					station_id = shelter_key + "_arch"
					anim_primitive = "guard"
				else:
					activity = "seek_rain_shelter"
					activity_label_zh = "避雨退入屋檐与廊下躲避天候"
					station_id = shelter_key
					anim_primitive = "brace"

		var needs_dict: Dictionary = _compute_npc_needs(shift, eff_weather, sheltered, ambient_temp_c, is_guard, rumor_exchange)

		targets[npc_id] = {
			"npc_id": npc_id,
			"name_zh": str(prof.get("name_zh", npc_id)),
			"name_en": str(prof.get("name_en", npc_id)),
			"role": str(prof.get("role", "town_guard")),
			"faction_id": faction_id,
			"faction_zh": faction_zh,
			"district": str(prof.get("district", "")),
			"shift": shift,
			"shift_label_zh": get_shift_label_zh(shift),
			"activity": activity,
			"activity_label_zh": activity_label_zh,
			"station_id": station_id,
			"target_pos": target_pos,
			"target_yaw": target_yaw,
			"move_speed": move_speed,
			"animation_primitive": anim_primitive,
			"sheltered": sheltered,
			"weather_shelter_active": weather_shelter_active,
			"shelter_reason": shelter_reason,
			"suspended_activity": suspended_activity,
			"torch_lit": torch_lit,
			"rumor_exchange": rumor_exchange,
			"needs": needs_dict,
			"hour": snappedf(eff_hour, 0.01),
			"weather": eff_weather,
			"source": source_tag,
		}

	_last_hour = eff_hour
	_last_weather = eff_weather
	_last_schedule_targets = targets

	# During midday gossip or evening tavern gathering, auto-relay rumors once per hour bucket
	if shift == "evening_tavern" or shift == "midday_meal":
		var bucket: int = int(floor(eff_hour * 2.0))
		if bucket != _last_tavern_relay_bucket:
			_last_tavern_relay_bucket = bucket
			propagate_evening_rumors(eff_hour, eff_weather)

	schedule_updated.emit(eff_hour, eff_weather, shift)
	return targets


func get_last_schedule_snapshot() -> Dictionary:
	return _last_schedule_targets.duplicate(true)


func _resolve_npc_home_pos(npc_id: String, prof: Dictionary, npc_stations: Dictionary) -> Vector3:
	if npc_stations.has(npc_id):
		var raw: Variant = npc_stations[npc_id]
		if raw is Vector3:
			return raw as Vector3
		if raw is Dictionary:
			var d: Dictionary = raw as Dictionary
			if d.has("home_pos"):
				return _vec3_from_variant(d["home_pos"], Vector3.ZERO)
			if d.has("pos"):
				return _vec3_from_variant(d["pos"], Vector3.ZERO)
			if d.has("work_pos"):
				return _vec3_from_variant(d["work_pos"], Vector3.ZERO)

	var m_station: String = str(prof.get("morning_station", ""))
	if not m_station.is_empty() and npc_stations.has(m_station):
		return _vec3_from_variant(npc_stations[m_station], DEFAULT_STATION_ANCHORS.get(m_station, Vector3.ZERO) as Vector3)

	var m_act: String = str(prof.get("morning_activity", ""))
	if not m_act.is_empty() and npc_stations.has(m_act):
		return _vec3_from_variant(npc_stations[m_act], DEFAULT_STATION_ANCHORS.get(m_station, Vector3.ZERO) as Vector3)

	return DEFAULT_STATION_ANCHORS.get(m_station, Vector3.ZERO) as Vector3


func _resolve_npc_shelter_pos(
	npc_id: String,
	shelter_key: String,
	prof: Dictionary,
	npc_stations: Dictionary,
	home_pos: Vector3
) -> Vector3:
	if npc_stations.has(npc_id) and npc_stations[npc_id] is Dictionary:
		var d: Dictionary = npc_stations[npc_id] as Dictionary
		if d.has("shelter_pos"):
			return _vec3_from_variant(d["shelter_pos"], home_pos)
	var offset: Vector3 = prof.get("shelter_offset", Vector3(2.0, 0.0, 2.0)) as Vector3
	if npc_stations.has(shelter_key):
		return _vec3_from_variant(npc_stations[shelter_key], home_pos) + offset
	if npc_stations.has("rain_shelter"):
		return _vec3_from_variant(npc_stations["rain_shelter"], home_pos) + offset
	var fallback_shelter: Vector3 = DEFAULT_STATION_ANCHORS.get(shelter_key, home_pos + Vector3(3.0, 0.0, -3.0)) as Vector3
	return fallback_shelter + offset


func _resolve_station_pos(station_key: String, npc_stations: Dictionary, fallback: Vector3) -> Vector3:
	if npc_stations.has(station_key):
		return _vec3_from_variant(npc_stations[station_key], fallback)
	if npc_stations.has("stations") and npc_stations["stations"] is Dictionary:
		var st_dict: Dictionary = npc_stations["stations"] as Dictionary
		if st_dict.has(station_key):
			return _vec3_from_variant(st_dict[station_key], fallback)
	return fallback


func _extract_rust_npc_schedules(sim_state: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	if not sim_state.has("npc_schedules"):
		return out
	var raw: Variant = sim_state["npc_schedules"]
	if raw is Dictionary:
		var rd: Dictionary = raw as Dictionary
		for k_raw: Variant in rd.keys():
			var cid: String = resolve_npc_id(str(k_raw))
			if rd[k_raw] is Dictionary:
				out[cid] = rd[k_raw] as Dictionary
	elif raw is Array:
		for item: Variant in (raw as Array):
			if item is Dictionary:
				var d: Dictionary = item as Dictionary
				var cid: String = resolve_npc_id(str(d.get("npc_id", d.get("id", ""))))
				if not cid.is_empty():
					out[cid] = d
	return out


func _estimate_temp_c(hour: float, weather: String) -> float:
	var base_temp: float = 17.0
	if hour < 6.0 or hour >= 22.0:
		base_temp = 7.5
	elif hour >= 12.0 and hour < 16.0:
		base_temp = 21.0
	if weather.contains("blizzard"):
		return -6.0
	if weather.contains("storm") or weather.contains("rain"):
		return base_temp - 5.5
	return base_temp


func _compute_npc_needs(
	shift: String,
	weather: String,
	sheltered: bool,
	ambient_temp_c: float,
	is_guard: bool,
	socializing: bool
) -> Dictionary:
	var hunger: float = 0.25
	var warmth: float = 0.85
	var fatigue: float = 0.20
	var safety: float = 0.94
	var social: float = 0.65

	match shift:
		"morning_work":
			hunger = 0.22
			fatigue = 0.18
			social = 0.60
		"midday_meal":
			hunger = 0.62
			fatigue = 0.34
			social = 0.82
		"afternoon_trade":
			hunger = 0.30
			fatigue = 0.48
			social = 0.72
		"evening_tavern":
			hunger = 0.42
			fatigue = 0.60
			social = 0.92
		"night_rest":
			hunger = 0.28
			fatigue = 0.58 if is_guard else 0.78
			social = 0.45

	if is_shelter_weather(weather):
		warmth = 0.72 if sheltered else 0.38
		safety = 0.86 if sheltered else 0.62
	elif ambient_temp_c <= 0.0:
		warmth = 0.68 if sheltered else 0.28

	if socializing:
		social = minf(1.0, social + 0.12)

	var frost_urgency: float = clampf((1.0 - warmth) * 0.65 + (0.35 if ambient_temp_c <= 0.0 else 0.0), 0.0, 1.0)
	var social_urgency: float = clampf(1.0 - social, 0.0, 1.0)
	var dominant: String = "fatigue"
	var best_u: float = fatigue
	if frost_urgency > best_u:
		best_u = frost_urgency
		dominant = "frost_warmth"
	if hunger > best_u:
		best_u = hunger
		dominant = "hunger"
	if social_urgency > best_u:
		dominant = "social"

	return {
		"hunger_01": snappedf(hunger, 0.001),
		"warmth_01": snappedf(warmth, 0.001),
		"fatigue_01": snappedf(fatigue, 0.001),
		"safety_01": snappedf(safety, 0.001),
		"social_01": snappedf(social, 0.001),
		"ambient_temp_c": snappedf(ambient_temp_c, 0.1),
		"dominant_need": dominant,
	}


# =============================================================================
# 2. Memory, Affinity, Factions & Living Rumor Board
# =============================================================================

func get_faction_standing(faction_key: String) -> Dictionary:
	var fid: String = _resolve_faction_id(faction_key)
	if _factions.has(fid):
		return (_factions[fid] as Dictionary).duplicate(true)
	return {}


func get_all_factions() -> Dictionary:
	return _factions.duplicate(true)


func adjust_faction_standing(
	faction_key: String,
	delta: int,
	reason: String = "",
	contribution_credits: int = 0
) -> Dictionary:
	var fid: String = _resolve_faction_id(faction_key)
	if not _factions.has(fid):
		return {"ok": false, "reason": "unknown_faction", "faction_key": faction_key}
	var rec: Dictionary = _factions[fid] as Dictionary
	var next_standing: int = clampi(int(rec.get("standing", 0)) + delta, -100, 100)
	rec["standing"] = next_standing
	rec["tier_zh"] = _standing_tier_zh(next_standing)
	rec["trade_discount_pct"] = _standing_discount_pct(next_standing)
	rec["private_contribution_credits"] = maxi(0, int(rec.get("private_contribution_credits", 0)) + maxi(0, contribution_credits))
	if delta > 0:
		rec["deeds_count"] = int(rec.get("deeds_count", 0)) + 1
	if next_standing <= -45:
		rec["stance"] = "Hostile"
	else:
		rec["stance"] = "Peace"
	_factions[fid] = rec

	faction_standing_changed.emit(fid, next_standing, str(rec["tier_zh"]))
	var out: Dictionary = rec.duplicate(true)
	out["ok"] = true
	out["delta"] = delta
	out["reason"] = reason
	return out


func get_npc_relationship(npc_id: String) -> Dictionary:
	var cid: String = resolve_npc_id(npc_id)
	if _relationships.has(cid):
		return (_relationships[cid] as Dictionary).duplicate(true)
	return {}


func adjust_npc_relationship(
	npc_id: String,
	delta_affinity: float,
	delta_trust: float = 0.0,
	delta_fear: float = 0.0,
	evidence_id: String = ""
) -> Dictionary:
	var cid: String = resolve_npc_id(npc_id)
	if not _relationships.has(cid):
		return {"ok": false, "reason": "unknown_npc", "npc_id": npc_id}
	var rel: Dictionary = _relationships[cid] as Dictionary
	var next_aff: float = clampf(float(rel.get("affinity", 0.0)) + delta_affinity, -1.0, 1.0)
	var next_trust: float = clampf(float(rel.get("trust", 0.0)) + delta_trust, 0.0, 1.0)
	var next_fear: float = clampf(float(rel.get("fear", 0.0)) + delta_fear, 0.0, 1.0)
	rel["affinity"] = snappedf(next_aff, 0.0001)
	rel["trust"] = snappedf(next_trust, 0.0001)
	rel["fear"] = snappedf(next_fear, 0.0001)
	rel["tier_zh"] = _affinity_tier_zh(next_aff)
	rel["last_updated_tick"] = _tick

	var ev_clean: String = evidence_id.strip_edges()
	if not ev_clean.is_empty():
		var ev_ids: Array = rel.get("evidence_ids", []) as Array
		if not ev_ids.has(ev_clean):
			ev_ids.append(ev_clean)
		rel["evidence_ids"] = ev_ids

	_relationships[cid] = rel
	var out: Dictionary = rel.duplicate(true)
	out["ok"] = true
	return out


func record_npc_memory(
	npc_id: String,
	event_id: String,
	summary_zh: String,
	visibility: String = "direct_sight",
	confidence: float = 0.95,
	origin: String = "",
	hop: int = 0
) -> Dictionary:
	var cid: String = resolve_npc_id(npc_id)
	if not _memories.has(cid):
		return {"ok": false, "reject_reason": "unknown_npc"}
	var vis: String = visibility.strip_edges().to_lower()
	if REJECTED_VISIBILITIES.has(vis) or not ADMISSIBLE_VISIBILITIES.has(vis):
		return {"ok": false, "reject_reason": "inadmissible_visibility", "visibility": vis}
	if is_nan(confidence) or is_inf(confidence) or confidence <= 0.0 or confidence > 1.0:
		return {"ok": false, "reject_reason": "invalid_confidence"}
	var clean_event: String = event_id.strip_edges()
	if clean_event.is_empty():
		return {"ok": false, "reject_reason": "empty_event_id"}

	var eff_origin: String = origin.strip_edges()
	if eff_origin.is_empty():
		eff_origin = cid
	var ev_id: String = "ev:%s:%s:%s:%d" % [eff_origin, clean_event, cid, maxi(0, hop)]
	var entry: Dictionary = {
		"evidence_id": ev_id,
		"npc_id": cid,
		"event_id": clean_event,
		"summary_zh": summary_zh.strip_edges(),
		"visibility": vis,
		"confidence": snappedf(confidence, 0.0001),
		"origin": eff_origin,
		"hop": maxi(0, hop),
		"tick": _tick,
	}

	var list: Array = _memories[cid] as Array
	var replaced: bool = false
	for i: int in range(list.size()):
		var existing: Dictionary = list[i] as Dictionary
		if str(existing.get("event_id", "")) == clean_event and str(existing.get("origin", "")) == eff_origin:
			# Only upgrade if higher confidence or firsthand replacing secondhand
			if confidence >= float(existing.get("confidence", 0.0)) or (hop == 0 and int(existing.get("hop", 1)) > 0):
				list[i] = entry
			replaced = true
			break
	if not replaced:
		list.append(entry)
		if list.size() > 32:
			list.remove_at(0)
	_memories[cid] = list
	return {"ok": true, "evidence_id": ev_id, "entry": entry.duplicate(true)}


func get_npc_memories(npc_id: String) -> Array[Dictionary]:
	var cid: String = resolve_npc_id(npc_id)
	var out: Array[Dictionary] = []
	if not _memories.has(cid):
		return out
	for item: Variant in (_memories[cid] as Array):
		if item is Dictionary:
			out.append((item as Dictionary).duplicate(true))
	return out


func record_player_deed(deed_id: String, deed_info: Dictionary = {}) -> Dictionary:
	var clean_deed: String = deed_id.strip_edges()
	if clean_deed.is_empty():
		return {"ok": false, "reason": "empty_deed_id"}

	_tick += 1
	var tmpl: Dictionary = DEED_TEMPLATES.get(clean_deed, {}) as Dictionary
	var summary_zh: String = str(deed_info.get("summary_zh", tmpl.get("summary_zh", "你在烬冠城完成了重要义举。")))
	var title_zh: String = str(deed_info.get("title_zh", tmpl.get("title_zh", clean_deed)))
	var aff_delta: float = float(deed_info.get("affinity_delta", tmpl.get("affinity_delta", 0.12)))
	var trust_delta: float = float(deed_info.get("trust_delta", tmpl.get("trust_delta", 0.10)))
	var credits: int = int(deed_info.get("contribution_credits", tmpl.get("contribution_credits", 15)))

	var witnesses: Array[String] = []
	if deed_info.has("npc_id") and not str(deed_info["npc_id"]).strip_edges().is_empty():
		witnesses.append(resolve_npc_id(str(deed_info["npc_id"])))
	if deed_info.has("witness_npcs") and deed_info["witness_npcs"] is Array:
		for w_raw: Variant in (deed_info["witness_npcs"] as Array):
			var w_id: String = resolve_npc_id(str(w_raw))
			if NPC_PROFILES.has(w_id) and not witnesses.has(w_id):
				witnesses.append(w_id)
	if witnesses.is_empty() and tmpl.has("witness_npcs"):
		for w_raw: Variant in (tmpl["witness_npcs"] as Array):
			var w_id: String = resolve_npc_id(str(w_raw))
			if NPC_PROFILES.has(w_id) and not witnesses.has(w_id):
				witnesses.append(w_id)
	if witnesses.is_empty():
		witnesses.append("npc_guild_master_aldric")

	var updated_npcs: Array[String] = []
	var evidence_ids: Array[String] = []
	for w_npc: String in witnesses:
		var mem_res: Dictionary = record_npc_memory(w_npc, "deed_" + clean_deed, summary_zh, "direct_sight", 0.98, w_npc, 0)
		var ev_id: String = str(mem_res.get("evidence_id", ""))
		if not ev_id.is_empty():
			evidence_ids.append(ev_id)
		adjust_npc_relationship(w_npc, aff_delta, trust_delta, 0.0, ev_id)
		if clean_deed == "gifted_item" and _relationships.has(w_npc):
			var rel: Dictionary = _relationships[w_npc] as Dictionary
			rel["gifts_received"] = int(rel.get("gifts_received", 0)) + 1
			_relationships[w_npc] = rel
		elif clean_deed == "completed_quest" and _relationships.has(w_npc):
			var rel: Dictionary = _relationships[w_npc] as Dictionary
			rel["quests_completed"] = int(rel.get("quests_completed", 0)) + 1
			_relationships[w_npc] = rel
		updated_npcs.append(w_npc)

	var updated_factions: Dictionary = {}
	var faction_deltas: Dictionary = {}
	if deed_info.has("faction_deltas") and deed_info["faction_deltas"] is Dictionary:
		faction_deltas = deed_info["faction_deltas"] as Dictionary
	elif tmpl.has("faction_deltas"):
		faction_deltas = tmpl["faction_deltas"] as Dictionary
	elif deed_info.has("faction_id"):
		faction_deltas[str(deed_info["faction_id"])] = int(deed_info.get("faction_delta", 10))
	else:
		var first_prof: Dictionary = NPC_PROFILES.get(witnesses[0], {}) as Dictionary
		var fallback_fid: String = str(first_prof.get("faction_id", "morningstar_guild"))
		faction_deltas[fallback_fid] = int(deed_info.get("faction_delta", 8))

	for fk_raw: Variant in faction_deltas.keys():
		var fk: String = str(fk_raw)
		var f_res: Dictionary = adjust_faction_standing(fk, int(faction_deltas[fk_raw]), clean_deed, credits)
		if bool(f_res.get("ok", false)):
			updated_factions[str(f_res["faction_id"])] = f_res

	var rumor_origin: String = resolve_npc_id(str(deed_info.get("rumor_origin", tmpl.get("rumor_origin", witnesses[0]))))
	var rumor_headline: String = str(deed_info.get("rumor_headline_zh", tmpl.get("rumor_headline_zh", title_zh)))
	var rumor_detail: String = str(deed_info.get("rumor_detail_zh", tmpl.get("rumor_detail_zh", summary_zh)))
	var rumor_tags: Array = (deed_info.get("tags", tmpl.get("tags", ["player_deed"])) as Array).duplicate(true)
	if not rumor_tags.has("player_deed"):
		rumor_tags.append("player_deed")
	var seeded_rumor: Dictionary = seed_rumor(
		rumor_origin,
		"deed_" + clean_deed,
		rumor_headline,
		rumor_detail,
		rumor_tags,
		0.98,
		str((NPC_PROFILES.get(rumor_origin, {}) as Dictionary).get("district", "market_plaza"))
	)

	var deed_rec: Dictionary = {
		"deed_id": clean_deed,
		"title_zh": title_zh,
		"summary_zh": summary_zh,
		"tick": _tick,
		"witness_npcs": updated_npcs,
		"evidence_ids": evidence_ids,
		"count": int((_player_deeds.get(clean_deed, {}) as Dictionary).get("count", 0)) + 1,
	}
	_player_deeds[clean_deed] = deed_rec

	return {
		"ok": true,
		"deed": deed_rec.duplicate(true),
		"updated_npcs": updated_npcs,
		"updated_factions": updated_factions,
		"seeded_rumor": seeded_rumor,
	}


func has_player_deed(deed_id: String) -> bool:
	return _player_deeds.has(deed_id.strip_edges())


func seed_rumor(
	origin_npc_id: String,
	event_id: String,
	headline_zh: String,
	detail_zh: String,
	tags: Array = [],
	confidence: float = 0.95,
	district: String = ""
) -> Dictionary:
	var origin: String = resolve_npc_id(origin_npc_id)
	var clean_event: String = event_id.strip_edges()
	if origin.is_empty() or clean_event.is_empty():
		return {"ok": false, "reason": "empty_identifier"}
	if is_nan(confidence) or is_inf(confidence) or confidence <= 0.0 or confidence > 1.0:
		return {"ok": false, "reason": "invalid_confidence"}

	var root_key: String = _rumor_root_key(origin, clean_event)
	var clean_tags: Array[String] = []
	for t: Variant in tags:
		var ts: String = str(t).strip_edges().to_lower()
		if not ts.is_empty() and not clean_tags.has(ts):
			clean_tags.append(ts)

	var rec: Dictionary = _rumors.get(root_key, {}) as Dictionary
	if rec.is_empty():
		rec = {
			"root_key": root_key,
			"origin": origin,
			"event_id": clean_event,
			"headline_zh": headline_zh.strip_edges(),
			"detail_zh": detail_zh.strip_edges(),
			"district": district.strip_edges(),
			"tags": clean_tags,
			"seeded_tick": _tick,
			"holders": {},
		}
	else:
		rec["headline_zh"] = headline_zh.strip_edges()
		rec["detail_zh"] = detail_zh.strip_edges()
		if not clean_tags.is_empty():
			rec["tags"] = clean_tags

	var holders: Dictionary = rec.get("holders", {}) as Dictionary
	holders[origin] = {
		"holder": origin,
		"origin": origin,
		"visibility": "direct_sight",
		"confidence": snappedf(confidence, 0.0001),
		"hop": 0,
		"parent": "",
		"place": district.strip_edges(),
		"tick": _tick,
	}
	rec["holders"] = holders
	_rumors[root_key] = rec
	return {"ok": true, "root_key": root_key, "origin": origin, "event_id": clean_event}


func relay_rumor(
	from_npc_id: String,
	to_npc_id: String,
	origin_npc_id: String,
	event_id: String,
	place: String = "tavern_hearth"
) -> Dictionary:
	var from_id: String = resolve_npc_id(from_npc_id)
	var to_id: String = resolve_npc_id(to_npc_id)
	var origin_id: String = resolve_npc_id(origin_npc_id)
	var clean_event: String = event_id.strip_edges()

	var root_key: String = _rumor_root_key(origin_id, clean_event)
	if not _rumors.has(root_key):
		return {"ok": false, "outcome": "source_not_found"}

	var rec: Dictionary = _rumors[root_key] as Dictionary
	var holders: Dictionary = rec.get("holders", {}) as Dictionary
	if not holders.has(from_id):
		return {"ok": false, "outcome": "source_not_found"}

	# Strict (origin, event) root deduplication: never self-amplify A -> B -> C -> A
	if from_id == to_id or to_id == origin_id:
		return {"ok": true, "outcome": "deduplicated_same_root", "hop": 0, "confidence": float((holders[from_id] as Dictionary).get("confidence", 0.0))}

	var src: Dictionary = holders[from_id] as Dictionary
	var src_hop: int = int(src.get("hop", 0))
	if src_hop >= RUMOR_MAX_HOPS:
		return {"ok": true, "outcome": "attenuated_below_floor", "hop": src_hop, "confidence": 0.0}

	var next_hop: int = src_hop + 1
	var next_conf: float = float(src.get("confidence", 0.0)) * RUMOR_HOP_DECAY
	if next_conf < RUMOR_MIN_CONFIDENCE:
		return {"ok": true, "outcome": "attenuated_below_floor", "hop": next_hop, "confidence": snappedf(next_conf, 0.0001)}

	if holders.has(to_id):
		var existing: Dictionary = holders[to_id] as Dictionary
		var existing_vis: String = str(existing.get("visibility", "secondhand_rumor"))
		var existing_conf: float = float(existing.get("confidence", 0.0))
		if existing_vis == "direct_sight" or existing_vis == "direct_hearing" or existing_conf >= next_conf:
			return {
				"ok": true,
				"outcome": "deduplicated_same_root",
				"hop": int(existing.get("hop", 0)),
				"confidence": existing_conf,
			}

	_tick += 1
	holders[to_id] = {
		"holder": to_id,
		"origin": origin_id,
		"visibility": "secondhand_rumor",
		"confidence": snappedf(next_conf, 0.0001),
		"hop": next_hop,
		"parent": from_id,
		"place": place,
		"tick": _tick,
	}
	rec["holders"] = holders
	_rumors[root_key] = rec

	if _memories.has(to_id):
		record_npc_memory(to_id, clean_event, str(rec.get("headline_zh", "")), "secondhand_rumor", next_conf, origin_id, next_hop)

	rumor_propagated.emit(from_id, to_id, clean_event, next_hop)
	return {
		"ok": true,
		"outcome": "propagated",
		"from_npc_id": from_id,
		"to_npc_id": to_id,
		"origin": origin_id,
		"event_id": clean_event,
		"hop": next_hop,
		"confidence": snappedf(next_conf, 0.0001),
	}


func correct_rumor_with_firsthand(
	holder_npc_id: String,
	origin_npc_id: String,
	event_id: String,
	headline_zh: String,
	detail_zh: String,
	confidence: float = 1.0
) -> Dictionary:
	var holder: String = resolve_npc_id(holder_npc_id)
	var origin: String = resolve_npc_id(origin_npc_id)
	var clean_event: String = event_id.strip_edges()
	var overridden_count: int = 0

	for rk_raw: Variant in _rumors.keys():
		var rk: String = str(rk_raw)
		var rec: Dictionary = _rumors[rk] as Dictionary
		if str(rec.get("event_id", "")) != clean_event:
			continue
		var holders: Dictionary = rec.get("holders", {}) as Dictionary
		if holders.has(holder):
			var hrec: Dictionary = holders[holder] as Dictionary
			if str(hrec.get("visibility", "")) == "secondhand_rumor":
				holders.erase(holder)
				rec["holders"] = holders
				_rumors[rk] = rec
				overridden_count += 1

	var direct_key: String = _rumor_root_key(origin, clean_event)
	if not _rumors.has(direct_key):
		seed_rumor(origin, clean_event, headline_zh, detail_zh, ["firsthand_correction"], clampf(confidence, 0.1, 1.0))
	var drec: Dictionary = _rumors[direct_key] as Dictionary
	var dholders: Dictionary = drec.get("holders", {}) as Dictionary
	dholders[holder] = {
		"holder": holder,
		"origin": origin,
		"visibility": "direct_sight",
		"confidence": snappedf(clampf(confidence, 0.1, 1.0), 0.0001),
		"hop": 0,
		"parent": "",
		"place": "firsthand_verification",
		"tick": _tick,
	}
	drec["holders"] = dholders
	drec["headline_zh"] = headline_zh.strip_edges()
	drec["detail_zh"] = detail_zh.strip_edges()
	_rumors[direct_key] = drec

	return {
		"ok": true,
		"overridden_secondhand_count": overridden_count,
		"holder": holder,
		"event_id": clean_event,
	}


func propagate_evening_rumors(hour: float, weather: String = "clear") -> Dictionary:
	var h: float = normalize_hour(hour)
	var shift: String = get_shift_for_hour(h)
	var place: String = "tavern_hearth" if shift == "evening_tavern" else "market_plaza"
	var participants: Array[String] = [
		"npc_blacksmith_bren",
		"npc_mill_overseer_tomas",
		"npc_harbor_merchant_selene",
		"npc_guild_master_aldric",
		"npc_guard_harbor_01",
		"npc_guard_market_02",
	]
	if shift == "evening_tavern":
		participants.append("npc_guard_citadel_03")

	var propagated_count: int = 0
	var deduplicated_count: int = 0
	var keys: Array = _rumors.keys()
	keys.sort()

	for rk_raw: Variant in keys:
		var rec: Dictionary = _rumors[rk_raw] as Dictionary
		var origin_id: String = str(rec.get("origin", ""))
		var event_id: String = str(rec.get("event_id", ""))
		var holders: Dictionary = rec.get("holders", {}) as Dictionary

		# Pick the highest-confidence current holder among participants as storyteller
		var best_teller: String = ""
		var best_conf: float = -1.0
		for p_id: String in participants:
			if holders.has(p_id):
				var c: float = float((holders[p_id] as Dictionary).get("confidence", 0.0))
				if c > best_conf:
					best_conf = c
					best_teller = p_id

		if best_teller.is_empty():
			continue

		for listener_id: String in participants:
			if listener_id == best_teller:
				continue
			var res: Dictionary = relay_rumor(best_teller, listener_id, origin_id, event_id, place)
			var outcome: String = str(res.get("outcome", ""))
			if outcome == "propagated":
				propagated_count += 1
			elif outcome == "deduplicated_same_root":
				deduplicated_count += 1

	return {
		"ok": true,
		"hour": snappedf(h, 0.01),
		"weather": normalize_weather(weather),
		"place": place,
		"propagated_count": propagated_count,
		"deduplicated_count": deduplicated_count,
	}


func get_active_rumors(hour: float, weather: String = "clear", world_events: Array = []) -> Array[Dictionary]:
	var h: float = normalize_hour(hour)
	var w: String = normalize_weather(weather)
	var shift: String = get_shift_for_hour(h)

	# Ingest any live world_events into timely ephemeral/seeded rumors cleanly
	var dynamic_entries: Array[Dictionary] = []
	for ev_raw: Variant in world_events:
		var ev_id: String = ""
		var ev_headline: String = ""
		var ev_detail: String = ""
		var ev_origin: String = "npc_guild_master_aldric"
		var ev_tags: Array[String] = ["world_event"]
		if ev_raw is String:
			ev_id = str(ev_raw).strip_edges()
			if DEED_TEMPLATES.has(ev_id):
				var dt: Dictionary = DEED_TEMPLATES[ev_id] as Dictionary
				ev_headline = str(dt.get("rumor_headline_zh", ev_id))
				ev_detail = str(dt.get("rumor_detail_zh", ""))
				ev_origin = str(dt.get("rumor_origin", "npc_guild_master_aldric"))
			else:
				ev_headline = _world_event_headline_zh(ev_id)
				ev_detail = "全城居民都在议论近期的动向：%s。" % ev_headline
		elif ev_raw is Dictionary:
			var ed: Dictionary = ev_raw as Dictionary
			ev_id = str(ed.get("event_id", ed.get("id", "world_event"))).strip_edges()
			ev_headline = str(ed.get("headline_zh", ed.get("title_zh", _world_event_headline_zh(ev_id))))
			ev_detail = str(ed.get("detail_zh", ed.get("summary_zh", ev_headline)))
			ev_origin = resolve_npc_id(str(ed.get("origin", "npc_guild_master_aldric")))
		if not ev_id.is_empty():
			dynamic_entries.append({
				"rumor_id": "live:%s" % ev_id,
				"event_id": ev_id,
				"origin": ev_origin,
				"holders": [ev_origin],
				"holder_count": 1,
				"max_confidence": 0.99,
				"min_hop": 0,
				"headline_zh": ev_headline,
				"detail_zh": ev_detail,
				"tags": ev_tags,
				"timely_reason": "live_world_event",
				"score": 120.0,
			})

	# Weather-specific living rumor when raining/storming
	if is_shelter_weather(w):
		var w_headline: String = "烬尘风暴逼近，外港吊机与高台工事已启动防风遮护" if w == "ash_storm" else "连绵细雨让引水渠水位上涨，工匠与商贩纷纷转入廊下避雨"
		dynamic_entries.append({
			"rumor_id": "weather:%s" % w,
			"event_id": "weather_advisory_" + w,
			"origin": "npc_guard_harbor_01",
			"holders": ["npc_guard_harbor_01", "npc_mill_overseer_tomas"],
			"holder_count": 2,
			"max_confidence": 0.96,
			"min_hop": 0,
			"headline_zh": w_headline,
			"detail_zh": "各城区屋檐与拱廊已开放避雨，酒馆炉火提前生旺。",
			"tags": ["weather", w],
			"timely_reason": "active_weather_" + w,
			"score": 108.0,
		})

	var scored: Array[Dictionary] = []
	for item: Dictionary in dynamic_entries:
		scored.append(item)

	var rumor_keys: Array = _rumors.keys()
	rumor_keys.sort()
	for rk_raw: Variant in rumor_keys:
		var rec: Dictionary = _rumors[rk_raw] as Dictionary
		var holders_map: Dictionary = rec.get("holders", {}) as Dictionary
		if holders_map.is_empty():
			continue

		var holder_ids: Array[String] = []
		var max_conf: float = 0.0
		var min_hop: int = 99
		for hid_raw: Variant in holders_map.keys():
			var hid: String = str(hid_raw)
			holder_ids.append(hid)
			var hrec: Dictionary = holders_map[hid] as Dictionary
			max_conf = maxf(max_conf, float(hrec.get("confidence", 0.0)))
			min_hop = mini(min_hop, int(hrec.get("hop", 0)))
		holder_ids.sort()

		var tags_arr: Array = rec.get("tags", []) as Array
		var score: float = 50.0 + max_conf * 25.0 + float(holder_ids.size()) * 4.0
		var timely_reason: String = "capital_board"

		if tags_arr.has("player_deed"):
			score += 35.0
			timely_reason = "player_deed_echo"
		if shift == "morning_work" and (tags_arr.has("morning") or tags_arr.has("hydro_mill")):
			score += 18.0
			timely_reason = "morning_shift"
		elif shift == "midday_meal" and (tags_arr.has("trade") or tags_arr.has("market")):
			score += 18.0
			timely_reason = "midday_market"
		elif shift == "afternoon_trade" and (tags_arr.has("afternoon") or tags_arr.has("trade")):
			score += 18.0
			timely_reason = "afternoon_trade"
		elif shift == "evening_tavern" and (tags_arr.has("evening") or tags_arr.has("tavern")):
			score += 24.0
			timely_reason = "evening_tavern"
		elif shift == "night_rest" and (tags_arr.has("night") or tags_arr.has("garrison")):
			score += 22.0
			timely_reason = "night_watch"

		if tags_arr.has(w):
			score += 15.0
			timely_reason = "weather_match"

		scored.append({
			"rumor_id": str(rec.get("root_key", rk_raw)),
			"event_id": str(rec.get("event_id", "")),
			"origin": str(rec.get("origin", "")),
			"holders": holder_ids,
			"holder_count": holder_ids.size(),
			"max_confidence": snappedf(max_conf, 0.0001),
			"min_hop": min_hop,
			"headline_zh": str(rec.get("headline_zh", "")),
			"detail_zh": str(rec.get("detail_zh", "")),
			"tags": tags_arr.duplicate(true),
			"timely_reason": timely_reason,
			"score": score,
		})

	scored.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var sa: float = float(a.get("score", 0.0))
		var sb: float = float(b.get("score", 0.0))
		if absf(sa - sb) > 1e-4:
			return sa > sb
		return str(a.get("rumor_id", "")) < str(b.get("rumor_id", ""))
	)

	var out: Array[Dictionary] = []
	for entry: Dictionary in scored:
		var clean_entry: Dictionary = entry.duplicate(true)
		clean_entry.erase("score")
		out.append(clean_entry)
	return out


func _world_event_headline_zh(ev_id: String) -> String:
	match ev_id:
		"sluice_opened":
			return "西峡谷高位水闸全开，磨坊水车转矩达到峰值"
		"apex_spotted":
			return "斥候回报赤砂扇颈龙现身城外废墟高台"
		"storm_approaching":
			return "海港气压骤降，风暴雨云正自西海逼近"
		"festival_hearth":
			return "总码头酒馆今晚加燃炭火举办炉边市集夜话"
		_:
			return "城内传闻：%s" % ev_id


# =============================================================================
# 3. Optional Local-Only Loopback LLM Phrasing Bridge (Default OFF)
# =============================================================================

func configure_local_llm(settings_node: DialogueSettings, http_node: DialogueHttp = null) -> void:
	_teardown_local_llm_nodes()
	_dialogue_settings = settings_node
	_owns_local_llm_nodes = false
	if http_node != null:
		_dialogue_http = http_node
		if _dialogue_settings != null:
			_dialogue_http.bind_settings(_dialogue_settings)
	elif _dialogue_settings != null:
		_dialogue_http = DialogueHttp.new()
		_dialogue_http.name = "SocietyLocalDialogueHttp"
		add_child(_dialogue_http)
		_dialogue_http.bind_settings(_dialogue_settings)
		_owns_local_llm_nodes = true

	if ClassDB.class_exists(&"SeedLocalDialogueNode"):
		var raw_native: Variant = ClassDB.instantiate(&"SeedLocalDialogueNode")
		if raw_native is Node:
			_local_dialogue_native = raw_native as Node
			_local_dialogue_native.name = "SocietySeedLocalDialogueNode"
			add_child(_local_dialogue_native)
			_sync_local_dialogue_native()


func disable_local_llm() -> void:
	if _dialogue_http != null and is_instance_valid(_dialogue_http):
		_dialogue_http.cancel_pending("manual")
	if _local_dialogue_native != null and is_instance_valid(_local_dialogue_native):
		if _local_dialogue_native.has_method(&"on_revoke_consent"):
			_local_dialogue_native.call(&"on_revoke_consent")
	_teardown_local_llm_nodes()


func _teardown_local_llm_nodes() -> void:
	if _local_dialogue_native != null and is_instance_valid(_local_dialogue_native):
		if _local_dialogue_native.get_parent() == self:
			remove_child(_local_dialogue_native)
		_local_dialogue_native.free()
	_local_dialogue_native = null

	if _owns_local_llm_nodes and _dialogue_http != null and is_instance_valid(_dialogue_http):
		if _dialogue_http.get_parent() == self:
			remove_child(_dialogue_http)
		_dialogue_http.free()
	_dialogue_http = null
	_dialogue_settings = null
	_owns_local_llm_nodes = false


func _sync_local_dialogue_native() -> void:
	if _local_dialogue_native == null or not is_instance_valid(_local_dialogue_native):
		return
	if _dialogue_settings == null or not is_instance_valid(_dialogue_settings):
		return
	if _local_dialogue_native.has_method(&"configure_local_dialogue"):
		_local_dialogue_native.call(
			&"configure_local_dialogue",
			_dialogue_settings.enabled,
			_dialogue_settings.explicit_consent,
			_dialogue_settings.revoked,
			_dialogue_settings.remote_allowed,
			_dialogue_settings.provider,
			_dialogue_settings.endpoint,
			_dialogue_settings.model,
			_dialogue_settings.quantization,
			_dialogue_settings.no_redirect
		)


func _maybe_request_local_llm_phrasing(
	npc_id: String,
	prof: Dictionary,
	fallback_han_line: String,
	allowed_facts: Array[String],
	world_ctx: Dictionary
) -> Dictionary:
	# Strictly default OFF: zero outbound calls unless explicit user consent is active
	if _dialogue_settings == null or not is_instance_valid(_dialogue_settings):
		return {"enabled": false, "background_permitted": false, "deny_reason": "ConsentNotGranted"}
	if not _dialogue_settings.is_background_allowed():
		var chk: Dictionary = _dialogue_settings.validate_for_background()
		return {
			"enabled": false,
			"background_permitted": false,
			"deny_reason": str(chk.get("reason", "ConsentNotGranted")),
		}

	var in_combat: bool = bool(world_ctx.get("in_combat", false))
	var in_room: bool = bool(world_ctx.get("in_room", false))
	var p95_frame_ms: float = float(world_ctx.get("p95_frame_ms", 16.0))
	var style_tag: String = str(prof.get("style_tag", "plain"))

	var http_res: Dictionary = {}
	if _dialogue_http != null and is_instance_valid(_dialogue_http):
		http_res = _dialogue_http.suggest(
			allowed_facts,
			style_tag,
			_epoch,
			npc_id,
			fallback_han_line,
			{
				"in_combat": in_combat,
				"in_room": in_room,
				"p95_frame_ms": p95_frame_ms,
			}
		)

	var native_res: Dictionary = {}
	if _local_dialogue_native != null and is_instance_valid(_local_dialogue_native) and _local_dialogue_native.has_method(&"suggest"):
		_sync_local_dialogue_native()
		var raw_nat: String = str(_local_dialogue_native.call(
			&"suggest",
			JSON.stringify(allowed_facts),
			style_tag,
			_epoch,
			npc_id,
			fallback_han_line,
			in_combat,
			in_room,
			p95_frame_ms
		))
		var parsed_nat: Variant = JSON.parse_string(raw_nat)
		if parsed_nat is Dictionary:
			native_res = parsed_nat as Dictionary

	return {
		"enabled": true,
		"background_permitted": bool(http_res.get("background_permitted", false)),
		"request_id": int(http_res.get("request_id", 0)),
		"next_display_candidate": str(http_res.get("next_display_candidate", "")),
		"deny_reason": str(http_res.get("deny_reason", "")),
		"native_synced": bool(native_res.get("ok", false)),
	}


# =============================================================================
# 4. Instant Context-Aware Dialogue & High-Tier Naming Ritual Engine
# =============================================================================

func open_dialogue(npc_id: String, world_ctx: Dictionary = {}) -> Dictionary:
	var t0_us: int = Time.get_ticks_usec()
	var cid: String = resolve_npc_id(npc_id)
	if not NPC_PROFILES.has(cid):
		return {
			"ok": false,
			"reason": "unknown_npc",
			"npc_id": npc_id,
		}

	var prof: Dictionary = NPC_PROFILES[cid] as Dictionary
	var hour: float = normalize_hour(float(world_ctx.get("hour", _last_hour)))
	var weather: String = normalize_weather(str(world_ctx.get("weather", _last_weather)))
	var world_events: Array = world_ctx.get("world_events", []) as Array
	var shift: String = get_shift_for_hour(hour)
	var shelter_weather: bool = is_shelter_weather(weather)

	var rel: Dictionary = _relationships[cid] as Dictionary
	rel["dialogue_count"] = int(rel.get("dialogue_count", 0)) + 1
	_relationships[cid] = rel

	var faction_id: String = str(prof.get("faction_id", ""))
	var faction: Dictionary = get_faction_standing(faction_id)
	var memories: Array[Dictionary] = get_npc_memories(cid)
	var rumors: Array[Dictionary] = get_active_rumors(hour, weather, world_events)
	var featured_rumor: Dictionary = rumors[0] if not rumors.is_empty() else {}

	var greeting_zh: String = _compose_contextual_greeting(cid, prof, shift, weather, shelter_weather, rel, faction, memories)
	var han_fallback: String = _compose_clean_han_fallback(prof, shift, shelter_weather)
	var clean_facts: Array[String] = _collect_clean_han_facts(shift, shelter_weather, memories)
	var local_llm_status: Dictionary = _maybe_request_local_llm_phrasing(cid, prof, han_fallback, clean_facts, world_ctx)

	# If a previously validated local candidate exists for this actor & epoch, expose it cleanly
	var next_candidate: String = str(local_llm_status.get("next_display_candidate", ""))
	var choices: Array[Dictionary] = _build_dialogue_choices(cid, prof, rel, faction, world_ctx)

	var elapsed_us: int = maxi(1, Time.get_ticks_usec() - t0_us)
	dialogue_opened.emit(cid, shift)

	return {
		"ok": true,
		"npc_id": cid,
		"name_zh": str(prof.get("name_zh", cid)),
		"name_en": str(prof.get("name_en", cid)),
		"role": str(prof.get("role", "")),
		"district": str(prof.get("district", "")),
		"faction_id": faction_id,
		"faction_zh": str(faction.get("name_zh", "")),
		"faction_standing": int(faction.get("standing", 0)),
		"faction_tier_zh": str(faction.get("tier_zh", "中立")),
		"shift": shift,
		"shift_label_zh": get_shift_label_zh(shift),
		"hour": snappedf(hour, 0.01),
		"weather": weather,
		"sheltered": shelter_weather or shift == "evening_tavern" or (shift == "night_rest" and not bool(prof.get("is_guard", false))),
		"source": "deterministic",
		"greeting_zh": greeting_zh,
		"next_display_candidate_zh": next_candidate,
		"relationship": rel.duplicate(true),
		"memory_count": memories.size(),
		"featured_rumor": featured_rumor,
		"choices": choices,
		"local_llm_status": local_llm_status,
		"latency_us": elapsed_us,
		"latency_ms": snappedf(float(elapsed_us) / 1000.0, 0.001),
	}


func preview_naming_ritual(npc_id: String, request: Dictionary) -> Dictionary:
	var cid: String = resolve_npc_id(npc_id)
	if not NPC_PROFILES.has(cid):
		return {"ok": false, "gate": "unknown_npc", "reason_zh": "未找到对应的授名主祭。"}

	var prof: Dictionary = NPC_PROFILES[cid] as Dictionary
	var entity_id: String = str(request.get("entity_id", "")).strip_edges()
	var from_species: String = str(request.get("from_species", "")).strip_edges()
	var to_species: String = str(request.get("to_species", "")).strip_edges()
	var assigned_name: String = str(request.get("assigned_name", "")).strip_edges()
	var day_index: int = int(request.get("day_index", 1))

	if entity_id.is_empty() or from_species.is_empty() or to_species.is_empty() or assigned_name.is_empty():
		return {"ok": false, "gate": "schema", "reason_zh": "魔物实体、演化物种与真名均不可为空。"}
	if assigned_name.contains(" \u00b7 "):
		return {"ok": false, "gate": "schema", "reason_zh": "真名不可包含空格中点字符。"}

	var last_days: Dictionary = _evolution_state.get("last_evolution_day_by_entity", {}) as Dictionary
	if last_days.has(entity_id) and int(last_days[entity_id]) == day_index:
		return {"ok": false, "gate": "duplicate_same_day", "reason_zh": "该魔物今日已举行过真名演化仪式。"}

	# Gate (a): Naming authority, tier & jurisdiction
	var namer_tier: int = int(request.get("namer_tier", prof.get("naming_tier", 1)))
	var required_tier: int = int(request.get("required_tier", 3))
	var namer_jur: String = str(request.get("namer_jurisdiction", prof.get("naming_jurisdiction", "")))
	var required_jur: String = str(request.get("required_jurisdiction", "morningstar_charter"))
	if namer_tier < required_tier:
		return {
			"ok": false,
			"gate": "naming_authority",
			"reason_zh": "授名权限阶位不足，需由晨星公会大掌柜或更高阶位主祭主持。",
		}
	if not required_jur.is_empty() and namer_jur != required_jur:
		return {
			"ok": false,
			"gate": "naming_jurisdiction",
			"reason_zh": "授名管辖权不符，当前席位不在该管辖宪章之内。",
		}

	# Gate (b): Proximity check (mm)
	var dist_mm: int = int(request.get("distance_mm", 2500))
	var max_dist_mm: int = int(request.get("max_distance_mm", 5000))
	if dist_mm > max_dist_mm:
		return {"ok": false, "gate": "proximity", "reason_zh": "目标魔物距离祭坛过远，无法建立真名共鸣。"}

	# Gate (c): Witness & evidence chain
	var required_witnesses: int = int(request.get("required_witness_count", 2))
	var witnesses_raw: Array = request.get("witness_ids", [cid, "npc_guard_citadel_03"]) as Array
	var distinct_witnesses: Array[String] = []
	for w: Variant in witnesses_raw:
		var ws: String = str(w).strip_edges()
		if not ws.is_empty() and not distinct_witnesses.has(ws):
			distinct_witnesses.append(ws)
	if distinct_witnesses.size() < required_witnesses:
		return {"ok": false, "gate": "evidence_witness", "reason_zh": "在场见证人数量不足，仪式无法公证生效。"}

	var req_evidence: Array = request.get("required_evidence_ids", []) as Array
	var pres_evidence: Array = request.get("presented_evidence_ids", []) as Array
	if pres_evidence.is_empty() and has_player_deed("defeated_frontier_apex"):
		pres_evidence = (_player_deeds["defeated_frontier_apex"] as Dictionary).get("evidence_ids", []) as Array
	for req_ev: Variant in req_evidence:
		var req_s: String = str(req_ev)
		if not pres_evidence.has(req_s):
			return {"ok": false, "gate": "evidence_missing", "reason_zh": "缺少必要的荒野见证凭证：%s。" % req_s}

	# Gate (d): Catalyst availability
	var catalyst_id: String = str(request.get("catalyst_id", "redsand_frill_crest")).strip_edges()
	var required_qty: int = maxi(1, int(request.get("required_qty", 1)))
	var available_qty: int = int(request.get("available_qty", 0))
	if available_qty < required_qty:
		return {"ok": false, "gate": "catalyst", "reason_zh": "缺少授名触媒 %s（需 %d，现 %d）。" % [catalyst_id, required_qty, available_qty]}

	# Gate (e): T4 unique-seat contention
	var seat_key: String = str(request.get("seat_key", "")).strip_edges()
	var occupied: Dictionary = _evolution_state.get("occupied_t4_seats", {}) as Dictionary
	if not seat_key.is_empty() and occupied.has(seat_key) and str(occupied[seat_key]) != entity_id:
		return {"ok": false, "gate": "unique_seat_occupied", "reason_zh": "该高阶唯一真名席位已被其他魔物占据。"}

	# Gate (f): Body-fit & habitat clearance
	var req_clear_mm: int = int(request.get("required_clearance_mm", 2800))
	var avail_clear_mm: int = int(request.get("available_clearance_mm", 4200))
	var req_habitats: Array = request.get("required_habitats", []) as Array
	var cur_habitat: String = str(request.get("current_habitat", "guild_terrace"))
	if avail_clear_mm < req_clear_mm:
		return {"ok": false, "gate": "body_fit_clearance", "reason_zh": "场地净空不足以容纳演化后的高阶体型。"}
	if not req_habitats.is_empty() and not req_habitats.has(cur_habitat):
		return {"ok": false, "gate": "habitat_unsuitable", "reason_zh": "当前栖息环境不满足高阶演化需求。"}

	return {
		"ok": true,
		"entity_id": entity_id,
		"from_species": from_species,
		"to_species": to_species,
		"assigned_name": assigned_name,
		"catalyst_id": catalyst_id,
		"catalyst_to_consume": required_qty,
		"seat_to_claim": seat_key,
		"validated_gates": [
			"naming_authority",
			"proximity",
			"evidence_witness",
			"catalyst",
			"unique_seat",
			"body_fit_clearance",
		],
	}


func choose_option(
	npc_id: String,
	option_id: String,
	world_ctx: Dictionary = {},
	runtime_node: Object = null
) -> Dictionary:
	var cid: String = resolve_npc_id(npc_id)
	if not NPC_PROFILES.has(cid):
		return {"ok": false, "reason": "unknown_npc", "trigger": "none"}

	var prof: Dictionary = NPC_PROFILES[cid] as Dictionary
	var faction_id: String = str(prof.get("faction_id", ""))
	var hour: float = normalize_hour(float(world_ctx.get("hour", _last_hour)))
	var weather: String = normalize_weather(str(world_ctx.get("weather", _last_weather)))
	var world_events: Array = world_ctx.get("world_events", []) as Array
	var norm_opt: String = _normalize_option_id(option_id, cid, world_ctx)

	_tick += 1
	var trigger: String = "none"
	var response_zh: String = ""
	var rewards: Dictionary = {
		"affinity_delta": 0.0,
		"trust_delta": 0.0,
		"faction_standing_delta": 0,
		"contribution_credits": 0,
		"gold": 0,
		"items": [],
	}
	var cmd_kind: String = "npc_intent"
	var cmd_body: Dictionary = {
		"npc_id": cid,
		"option_id": norm_opt,
		"faction_id": faction_id,
		"hour": snappedf(hour, 0.01),
		"weather": weather,
	}

	match norm_opt:
		"ask_rumor":
			var rumors: Array[Dictionary] = get_active_rumors(hour, weather, world_events)
			var top_r: Dictionary = rumors[0] if not rumors.is_empty() else {}
			var headline: String = str(top_r.get("headline_zh", "城内一切运转安稳，引水渠与港口照常开放。"))
			var detail: String = str(top_r.get("detail_zh", "入夜去酒馆坐坐还能听见更多城外动向。"))
			response_zh = "%s压低声音道：%s。%s" % [str(prof["name_zh"]), headline, detail]
			var mem: Dictionary = record_npc_memory(cid, "shared_rumor_" + str(top_r.get("event_id", "local")), "与旅人交流了城内传闻。", "direct_hearing", 0.90, cid, 0)
			adjust_npc_relationship(cid, 0.04, 0.03, 0.0, str(mem.get("evidence_id", "")))
			rewards["affinity_delta"] = 0.04
			rewards["trust_delta"] = 0.03
			rewards["rumor_unlocked"] = top_r
			cmd_body["action"] = "ask_rumor"
			cmd_body["rumor_id"] = str(top_r.get("rumor_id", ""))
			trigger = "none"

		"quest_commission":
			sync_npc_quests_from_quest_service()
			var qrec: Dictionary = (_npc_quests.get(cid, {}) as Dictionary).duplicate(true)
			var qid: String = str(qrec.get("quest_id", ""))
			var qstate: String = str(qrec.get("state", "available"))
			var ready_to_turn_in: bool = _is_npc_quest_ready_for_turn_in(qid, qrec, world_ctx)
			var want_stage_advance: bool = bool(world_ctx.get("quest_stage_advance", false))
			var outcome_req: String = str(world_ctx.get("quest_outcome", "primary")).strip_edges()
			var want_fail: bool = bool(world_ctx.get("quest_failed", false)) or outcome_req.to_lower() == "fail"
			var actor_id_q: int = int(world_ctx.get("actor_id", 1))
			var ev_tick_q: int = int(world_ctx.get("tick", _tick))
			var has_auth_graph: bool = has_authoritative_quest_graph()

			if qstate == "available":
				var graph_acc: Dictionary = {}
				if has_auth_graph:
					graph_acc = _quest_service.call(&"accept_legacy_npc_quest", actor_id_q, qid, ev_tick_q) as Dictionary
					if not bool(graph_acc.get("ok", false)):
						return {
							"ok": false,
							"reason": str(graph_acc.get("reason", "authoritative_accept_failed")),
							"npc_id": cid,
							"option_id": norm_opt,
							"trigger": "none",
							"graph_result": graph_acc,
						}
					qrec["stage"] = str(graph_acc.get("stage_id", ""))
					qrec["authoritative_graph"] = true
				qrec["state"] = "active"
				_npc_quests[cid] = qrec
				var mem_q: Dictionary = record_npc_memory(cid, "accepted_" + qid, "旅人承接了委托：%s。" % str(qrec.get("title_zh", qid)), "direct_hearing", 0.95, cid, 0)
				adjust_npc_relationship(cid, 0.06, 0.05, 0.0, str(mem_q.get("evidence_id", "")))
				adjust_faction_standing(faction_id, 3, "accept_quest:" + qid, 5)
				rewards["affinity_delta"] = 0.06
				rewards["trust_delta"] = 0.05
				rewards["faction_standing_delta"] = 3
				rewards["contribution_credits"] = 5
				rewards["quest"] = qrec
				if not graph_acc.is_empty():
					rewards["graph_result"] = graph_acc
				response_zh = "%s郑重递过委任木牌：好！就托付给你了——%s（%s）。完成后务必回来复命。" % [
					str(prof["name_zh"]),
					str(qrec.get("title_zh", qid)),
					str(qrec.get("objective_zh", "")),
				]
				trigger = "accept_quest"
				cmd_kind = "accept_quest"
				cmd_body = {
					"quest_id": qid,
					"npc_id": cid,
					"faction_id": faction_id,
					"action": "accept_quest",
				}
			elif qstate == "active" and want_fail:
				var fail_fdelta: int = -5
				var fail_reason: String = "commission_failed"
				var graph_fail: Dictionary = {}
				if has_auth_graph:
					graph_fail = _quest_service.call(&"fail_legacy_npc_quest", actor_id_q, qid, ev_tick_q, true) as Dictionary
					if not bool(graph_fail.get("ok", false)):
						return {
							"ok": false,
							"reason": str(graph_fail.get("reason", "authoritative_fail_failed")),
							"npc_id": cid,
							"option_id": norm_opt,
							"trigger": "none",
							"graph_result": graph_fail,
						}
					fail_fdelta = int(graph_fail.get("faction_delta", fail_fdelta))
					fail_reason = str(graph_fail.get("reason_code", fail_reason))
					qrec["stage"] = ""
					qrec["failed"] = true
					qrec["authoritative_graph"] = true
				qrec["state"] = "failed"
				_npc_quests[cid] = qrec
				var mem_f: Dictionary = record_npc_memory(cid, "failed_" + qid, "旅人在委托「%s」中失利：%s。" % [str(qrec.get("title_zh", qid)), fail_reason], "direct_hearing", 0.95, cid, 0)
				adjust_npc_relationship(cid, -0.04, -0.05, 0.0, str(mem_f.get("evidence_id", "")))
				adjust_faction_standing(faction_id, fail_fdelta, "fail_quest:" + qid, 0)
				rewards["affinity_delta"] = -0.04
				rewards["trust_delta"] = -0.05
				rewards["faction_standing_delta"] = fail_fdelta
				rewards["contribution_credits"] = 0
				rewards["gold"] = 0
				rewards["xp"] = 0
				rewards["reason_code"] = fail_reason
				rewards["quest"] = qrec
				if not graph_fail.is_empty():
					rewards["graph_result"] = graph_fail
				response_zh = "%s叹了口气收起委任牌：委托「%s」未能如期达成（%s），此事已记入行会账册。" % [
					str(prof["name_zh"]),
					str(qrec.get("title_zh", qid)),
					fail_reason,
				]
				trigger = "fail_quest"
				cmd_kind = "npc_intent"
				cmd_body["action"] = "fail_quest"
				cmd_body["quest_id"] = qid
				cmd_body["reason_code"] = fail_reason
			elif qstate == "active" and want_stage_advance:
				var graph_adv: Dictionary = {}
				if has_auth_graph:
					graph_adv = _quest_service.call(
						&"advance_legacy_npc_quest",
						actor_id_q,
						qid,
						str(world_ctx.get("quest_event_kind", "")),
						str(world_ctx.get("quest_event_target", "")),
						ev_tick_q
					) as Dictionary
					if not bool(graph_adv.get("ok", false)):
						return {
							"ok": false,
							"reason": str(graph_adv.get("reason", "authoritative_advance_failed")),
							"npc_id": cid,
							"option_id": norm_opt,
							"trigger": "none",
							"graph_result": graph_adv,
						}
					qrec["stage"] = str(graph_adv.get("to_stage", qrec.get("stage", "")))
					qrec["authoritative_graph"] = true
					_npc_quests[cid] = qrec
				rewards["quest"] = qrec
				if not graph_adv.is_empty():
					rewards["graph_result"] = graph_adv
				response_zh = "%s颔首查验进展：委托「%s」已推进至下一阶段（%s），请继续完成最终回报。" % [
					str(prof["name_zh"]),
					str(qrec.get("title_zh", qid)),
					str(qrec.get("stage", "verify")),
				]
				trigger = "advance_quest"
				cmd_body["action"] = "advance_quest"
				cmd_body["quest_id"] = qid
				cmd_body["stage_id"] = str(qrec.get("stage", ""))
			elif qstate == "active" and ready_to_turn_in:
				var gold_r: int = int(qrec.get("reward_gold", 50))
				var xp_r: int = 0
				var f_delta: int = int(qrec.get("faction_delta", 12))
				var c_credits: int = int(qrec.get("contribution_credits", 20))
				var ending_id_s: String = ""
				var reward_id_s: String = ""
				var reward_items: Dictionary = {}
				var graph_comp: Dictionary = {}
				if has_auth_graph:
					graph_comp = _quest_service.call(
						&"complete_legacy_npc_quest",
						actor_id_q,
						qid,
						outcome_req,
						ev_tick_q,
						true
					) as Dictionary
					if not bool(graph_comp.get("ok", false)) or not bool(graph_comp.get("completed", false)):
						return {
							"ok": false,
							"reason": str(graph_comp.get("reason", "authoritative_complete_failed")),
							"npc_id": cid,
							"option_id": norm_opt,
							"trigger": "none",
							"graph_result": graph_comp,
						}
					gold_r = int(graph_comp.get("world_gold_credited", 0))
					xp_r = int(graph_comp.get("world_xp_credited", 0))
					f_delta = int(graph_comp.get("faction_delta", f_delta))
					c_credits = int(graph_comp.get("contribution_credits", c_credits))
					ending_id_s = str(graph_comp.get("ending_id", ""))
					reward_id_s = str(graph_comp.get("reward_id", ""))
					if not reward_id_s.is_empty() and _quest_service.has_method("get_legacy_npc_reward_spec"):
						var rspec: Dictionary = _quest_service.call(&"get_legacy_npc_reward_spec", reward_id_s) as Dictionary
						var raw_ritems: Variant = rspec.get("items", [])
						if raw_ritems is Array:
							for pair_v: Variant in (raw_ritems as Array):
								if pair_v is Array and (pair_v as Array).size() >= 2:
									var ritem_k: String = str((pair_v as Array)[0]).strip_edges()
									var ritem_q: int = maxi(1, int((pair_v as Array)[1]))
									if not ritem_k.is_empty():
										reward_items[ritem_k] = int(reward_items.get(ritem_k, 0)) + ritem_q
					qrec["ending_id"] = ending_id_s
					qrec["stage"] = ""
					qrec["authoritative_graph"] = true
					rewards["world_gold_already_credited"] = true
				qrec["state"] = "completed"
				_npc_quests[cid] = qrec
				record_player_deed("completed_quest", {
					"npc_id": cid,
					"faction_id": faction_id,
					"faction_delta": f_delta,
					"contribution_credits": c_credits,
					"title_zh": "完成委托：%s" % str(qrec.get("title_zh", qid)),
					"summary_zh": "你圆满完成了%s托付的委托：%s。" % [str(prof["name_zh"]), str(qrec.get("title_zh", qid))],
					"affinity_delta": 0.14,
					"trust_delta": 0.12,
				})
				rewards["affinity_delta"] = 0.14
				rewards["trust_delta"] = 0.12
				rewards["faction_id"] = faction_id
				rewards["faction_standing_delta"] = f_delta
				rewards["contribution_credits"] = c_credits
				rewards["gold"] = gold_r
				rewards["xp"] = xp_r
				if not reward_items.is_empty():
					rewards["items"] = reward_items
				if not ending_id_s.is_empty():
					rewards["ending_id"] = ending_id_s
				if not reward_id_s.is_empty():
					rewards["reward_id"] = reward_id_s
				if not graph_comp.is_empty():
					rewards["graph_result"] = graph_comp
				rewards["quest"] = qrec
				response_zh = "%s抚掌大笑：干得漂亮！这 %d 枚铜币与%s声望记功归你了。" % [
					str(prof["name_zh"]),
					gold_r,
					str((FACTION_DEFS.get(faction_id, {}) as Dictionary).get("name_zh", faction_id)),
				]
				trigger = "complete_quest"
				cmd_kind = "npc_intent"
				cmd_body["action"] = "complete_quest"
				cmd_body["quest_id"] = qid
				cmd_body["reward_gold"] = gold_r
				if not ending_id_s.is_empty():
					cmd_body["ending_id"] = ending_id_s
			elif qstate == "active":
				response_zh = "%s点头提醒：委托「%s」仍在进行中，目标为：%s。" % [
					str(prof["name_zh"]),
					str(qrec.get("title_zh", qid)),
					str(qrec.get("objective_zh", "")),
				]
				rewards["quest"] = qrec
				cmd_body["action"] = "quest_progress_check"
				cmd_body["quest_id"] = qid
				trigger = "none"
			elif qstate == "failed":
				response_zh = "%s沉声道：先前那桩委托已登记失利，不必再反复呈报。" % str(prof["name_zh"])
				rewards["quest"] = qrec
				cmd_body["action"] = "quest_failed_ack"
				trigger = "none"
			else:
				response_zh = "%s笑道：先前的委托已经圆满结案，整个城区都记得你的功劳。" % str(prof["name_zh"])
				rewards["quest"] = qrec
				cmd_body["action"] = "quest_completed_ack"
				trigger = "none"

		"open_station":
			var st_kind: String = str(prof.get("station_kind", "harbor_market"))
			var st_label: String = str(prof.get("station_label_zh", "工坊商贸台"))
			var cur_fac: Dictionary = get_faction_standing(faction_id)
			var disc_pct: int = int(cur_fac.get("trade_discount_pct", 0))
			adjust_npc_relationship(cid, 0.02, 0.02, 0.0, "")
			rewards["affinity_delta"] = 0.02
			rewards["trust_delta"] = 0.02
			rewards["station"] = {
				"station_kind": st_kind,
				"station_label_zh": st_label,
				"npc_id": cid,
				"faction_id": faction_id,
				"discount_pct": disc_pct,
			}
			response_zh = "%s侧身让出柜台：请便，%s已为你敞开%s。" % [
				str(prof["name_zh"]),
				st_label,
				("（享%s %d%% 声望折扣）" % [str(cur_fac.get("name_zh", "")), disc_pct]) if disc_pct > 0 else "",
			]
			trigger = "open_station"
			cmd_body["action"] = "open_station"
			cmd_body["station_kind"] = st_kind

		"gift_item":
			var gift_id: String = str(world_ctx.get("gift_item_id", "hearth_bread")).strip_edges()
			if gift_id.is_empty():
				gift_id = "hearth_bread"
			var pref_list: Array = prof.get("preferred_gifts", []) as Array
			var is_preferred: bool = pref_list.has(gift_id)
			var aff_gain: float = 0.16 if is_preferred else 0.08
			var trust_gain: float = 0.12 if is_preferred else 0.05
			var fac_gain: int = 8 if is_preferred else 4
			record_player_deed("gifted_item", {
				"npc_id": cid,
				"faction_id": faction_id,
				"faction_delta": fac_gain,
				"contribution_credits": 10 if is_preferred else 5,
				"affinity_delta": aff_gain,
				"trust_delta": trust_gain,
				"title_zh": "向%s赠礼" % str(prof["name_zh"]),
				"summary_zh": "你赠予%s一件心仪的 %s。" % [str(prof["name_zh"]), gift_id],
				"rumor_origin": cid,
				"rumor_headline_zh": "%s收下旅人所赠珍品，赞其颇具礼数" % str(prof["name_zh"]),
				"rumor_detail_zh": "这份赠礼让%s对你的好感与信赖显著提升。" % str(prof["name_zh"]),
				"tags": ["gift", "social"],
			})
			rewards["affinity_delta"] = aff_gain
			rewards["trust_delta"] = trust_gain
			rewards["faction_standing_delta"] = fac_gain
			rewards["contribution_credits"] = 10 if is_preferred else 5
			rewards["gifted_item_id"] = gift_id
			rewards["gift_preferred"] = is_preferred
			response_zh = "%s欣然收下 %s：%s" % [
				str(prof["name_zh"]),
				gift_id,
				"正合我意！这份情谊我会牢记在心。" if is_preferred else "多谢你的好意，我会妥善收好。",
			]
			trigger = "none"
			cmd_body["action"] = "gift_item"
			cmd_body["item_id"] = gift_id
			cmd_body["preferred"] = is_preferred

		"naming_ritual":
			var req: Dictionary = _resolve_naming_request(cid, prof, world_ctx)
			var preview: Dictionary = preview_naming_ritual(cid, req)
			if not bool(preview.get("ok", false)):
				response_zh = "%s摇头按住真名卷轴：仪式尚未满足条件——%s" % [
					str(prof["name_zh"]),
					str(preview.get("reason_zh", "六重门禁未全部通过。")),
				]
				rewards["naming_rejected_gate"] = str(preview.get("gate", "unknown"))
				trigger = "none"
				cmd_body["action"] = "naming_ritual_rejected"
				cmd_body["gate"] = str(preview.get("gate", "unknown"))
			else:
				var receipt: Dictionary = _commit_naming_ritual(cid, req, preview)
				var assigned_name: String = str(receipt["assigned_name"])
				var target_species: String = str(receipt["new_species"])
				var mem_ev: Dictionary = record_npc_memory(
					cid,
					"naming_ritual_" + str(receipt["entity_id"]),
					"主持了高阶魔物真名授名仪式，赐名「%s」。" % assigned_name,
					"direct_sight",
					1.0,
					cid,
					0
				)
				adjust_npc_relationship(cid, 0.18, 0.20, 0.0, str(mem_ev.get("evidence_id", "")))
				adjust_faction_standing(faction_id, 15, "naming_ritual:" + assigned_name, 35)
				seed_rumor(
					cid,
					"naming_" + str(receipt["entity_id"]),
					"晨星高台举行真名授名仪式，高阶魔物获赐真名「%s」" % assigned_name,
					"%s在见证人公证下完成了六重契约校验，将其升格为 %s。" % [str(prof["name_zh"]), target_species],
					["naming_ritual", "evening", "player_deed"],
					1.0,
					str(prof.get("district", "guild_terrace"))
				)
				rewards["affinity_delta"] = 0.18
				rewards["trust_delta"] = 0.20
				rewards["faction_standing_delta"] = 15
				rewards["contribution_credits"] = 35
				rewards["evolution_receipt"] = receipt
				response_zh = "%s高举真名印玺宣读誓词：以六重见证为凭，赐予尔之真名「%s」，演化位阶已定！" % [
					str(prof["name_zh"]),
					assigned_name,
				]
				trigger = "grant_evolution_name"
				cmd_body["action"] = "grant_evolution_name"
				cmd_body["entity_id"] = str(receipt["entity_id"])
				cmd_body["assigned_name"] = assigned_name
				cmd_body["new_species"] = target_species
				cmd_body["seat_key"] = str(receipt.get("claimed_unique_seat", ""))

		"goodbye":
			response_zh = "%s拱手道别：一路顺风，若城内外有新消息随时再来找我。" % str(prof["name_zh"])
			trigger = "close"
			cmd_body["action"] = "dialogue_close"

		_:
			return {
				"ok": false,
				"reason": "unknown_option",
				"npc_id": cid,
				"option_id": option_id,
				"trigger": "none",
			}

	var rt_res: Dictionary = _emit_runtime_command(runtime_node, cmd_kind, cmd_body)
	var updated_rel: Dictionary = get_npc_relationship(cid)
	var updated_fac: Dictionary = get_faction_standing(faction_id)
	var next_choices: Array[Dictionary] = []
	if trigger != "close":
		next_choices = _build_dialogue_choices(cid, prof, updated_rel, updated_fac, world_ctx)

	dialogue_option_executed.emit(cid, norm_opt, trigger)
	return {
		"ok": true,
		"npc_id": cid,
		"name_zh": str(prof.get("name_zh", cid)),
		"option_id": norm_opt,
		"trigger": trigger,
		"response_zh": response_zh,
		"rewards": rewards,
		"relationship": updated_rel,
		"faction": updated_fac,
		"next_choices": next_choices,
		"runtime_synced": bool(rt_res.get("synced", false)),
		"runtime_command_id": str(rt_res.get("command_id", "")),
		"runtime_receipt": rt_res.get("receipt", {}),
	}


func _resolve_naming_request(npc_id: String, prof: Dictionary, world_ctx: Dictionary) -> Dictionary:
	var raw: Dictionary = {}
	if world_ctx.has("naming_request") and world_ctx["naming_request"] is Dictionary:
		raw = (world_ctx["naming_request"] as Dictionary).duplicate(true)
	elif world_ctx.has("evolution_candidate") and world_ctx["evolution_candidate"] is Dictionary:
		raw = (world_ctx["evolution_candidate"] as Dictionary).duplicate(true)

	if not raw.has("entity_id"):
		raw["entity_id"] = "companion_cinder_drake_01"
	if not raw.has("from_species"):
		raw["from_species"] = "c7_apex_redsand_frilldrake"
	if not raw.has("to_species"):
		raw["to_species"] = "c7_t4_sovereign_cinder_drake"
	if not raw.has("assigned_name"):
		raw["assigned_name"] = "炽冠赤麟"
	if not raw.has("namer_tier"):
		raw["namer_tier"] = int(prof.get("naming_tier", 1))
	if not raw.has("namer_jurisdiction"):
		raw["namer_jurisdiction"] = str(prof.get("naming_jurisdiction", ""))
	if not raw.has("witness_ids"):
		raw["witness_ids"] = [npc_id, "npc_guard_citadel_03"]
	if not raw.has("available_qty"):
		var inv: Dictionary = world_ctx.get("player_inventory", {}) as Dictionary
		var cat_id: String = str(raw.get("catalyst_id", "redsand_frill_crest"))
		raw["available_qty"] = int(inv.get(cat_id, 1 if has_player_deed("defeated_frontier_apex") else 0))
	return raw


func _commit_naming_ritual(npc_id: String, req: Dictionary, preview: Dictionary) -> Dictionary:
	var seq: int = int(_evolution_state.get("commit_seq", 0)) + 1
	_evolution_state["commit_seq"] = seq

	var entity_id: String = str(preview["entity_id"])
	var seat_key: String = str(preview.get("seat_to_claim", ""))
	var day_index: int = int(req.get("day_index", 1))

	if not seat_key.is_empty():
		var occupied: Dictionary = _evolution_state.get("occupied_t4_seats", {}) as Dictionary
		occupied[seat_key] = entity_id
		_evolution_state["occupied_t4_seats"] = occupied

	var last_days: Dictionary = _evolution_state.get("last_evolution_day_by_entity", {}) as Dictionary
	last_days[entity_id] = day_index
	_evolution_state["last_evolution_day_by_entity"] = last_days

	var receipt: Dictionary = {
		"receipt_id": "evo_commit:%04d:%s" % [seq, entity_id],
		"commit_seq": seq,
		"namer_npc_id": npc_id,
		"entity_id": entity_id,
		"previous_species": str(preview["from_species"]),
		"new_species": str(preview["to_species"]),
		"assigned_name": str(preview["assigned_name"]),
		"consumed_catalyst_id": str(preview["catalyst_id"]),
		"consumed_catalyst_qty": int(preview["catalyst_to_consume"]),
		"claimed_unique_seat": seat_key,
		"day_index": day_index,
		"tick": _tick,
	}
	var named_map: Dictionary = _evolution_state.get("named_entities", {}) as Dictionary
	named_map[entity_id] = receipt.duplicate(true)
	_evolution_state["named_entities"] = named_map
	return receipt


func _compose_contextual_greeting(
	npc_id: String,
	prof: Dictionary,
	shift: String,
	weather: String,
	shelter_weather: bool,
	rel: Dictionary,
	faction: Dictionary,
	memories: Array[Dictionary]
) -> String:
	var name_zh: String = str(prof.get("name_zh", npc_id))
	var fac_zh: String = str(faction.get("name_zh", ""))
	var fac_tier: String = str(faction.get("tier_zh", "中立"))
	var rel_tier: String = str(rel.get("tier_zh", "熟识"))

	var parts: Array[String] = []
	if shelter_weather:
		var w_label: String = "烬尘风暴" if weather == "ash_storm" else "急雨"
		parts.append("%s抖落肩头水汽：外头%s正急，先在屋檐下避避风头吧。" % [name_zh, w_label])
	else:
		match shift:
			"morning_work":
				parts.append("%s正忙着%s，见你走近抬头致意。" % [name_zh, str(prof.get("morning_label_zh", "早班事务"))])
			"midday_meal":
				parts.append("%s端着热汤笑道：午间市集正热闹，趁歇脚一起聊聊近况？" % name_zh)
			"afternoon_trade":
				parts.append("%s整理着手头物件：午后商贸与工坊正顺手，有何需要尽管开口。" % name_zh)
			"evening_tavern":
				parts.append("%s举杯示意：傍晚酒馆炉火最暖，坐下听听各城区传来的新鲜消息吧。" % name_zh)
			"night_rest":
				if bool(prof.get("is_guard", false)):
					parts.append("%s握紧火炬低声道：夜班巡防不敢松懈，城外兽影活跃，行路多留神。" % name_zh)
				else:
					parts.append("%s揉了揉眉心：夜深了刚准备歇息，若是紧要事我还能为你处理。" % name_zh)

	if not memories.is_empty():
		var latest_mem: Dictionary = memories[memories.size() - 1]
		parts.append("我还记得——%s" % str(latest_mem.get("summary_zh", "")))
	elif has_player_deed("defeated_frontier_apex"):
		parts.append("全城都在传颂你在城外废墟击溃高阶魔物的壮举。")
	elif has_player_deed("helped_hydro_mill"):
		parts.append("西峡谷水轮重新转稳了，大伙儿都念着你的好。")

	parts.append("（%s声望：%s / 关系：%s）" % [fac_zh, fac_tier, rel_tier])
	return " ".join(parts)


func _compose_clean_han_fallback(prof: Dictionary, shift: String, shelter_weather: bool) -> String:
	if shelter_weather:
		return "外头风雨正急，先在廊下避避吧。"
	match shift:
		"morning_work":
			var role: String = str(prof.get("role", "town_guard"))
			if role == "blacksmith":
				return "炉火正旺，铁砧已经备好。"
			if role == "mill_overseer":
				return "水渠畅通，水轮转得正稳。"
			if role == "harbor_merchant":
				return "海门新货刚到，快来看看吧。"
			if role == "guild_master":
				return "行会公案已开，有何委托直说。"
			return "城防安稳，巡逻照常顺畅。"
		"midday_meal":
			return "午间市集热闹，坐下歇歇脚吧。"
		"afternoon_trade":
			return "午后工坊开张，买卖正好。"
		"evening_tavern":
			return "酒馆炉火正暖，来听听城中传闻。"
		_:
			return "夜色已深，城外行路务必小心。"


func _collect_clean_han_facts(shift: String, shelter_weather: bool, memories: Array[Dictionary]) -> Array[String]:
	var facts: Array[String] = []
	if shelter_weather:
		facts.append("外头风雨正急，众人都在廊下避雨。")
	if shift == "evening_tavern":
		facts.append("酒馆炉火正暖，各路旅人互通消息。")
	if has_player_deed("helped_hydro_mill"):
		facts.append("磨坊水轮转稳，渠水不断流进槽中。")
	if has_player_deed("defeated_frontier_apex"):
		facts.append("城外荒野霸主魔物已被旅人击退。")
	if facts.is_empty():
		facts.append("烬冠城各层台地今日照常运转。")
	# Ensure every fact passes DialogueHttp.is_clean_han_line strictly
	var validated: Array[String] = []
	for f: String in facts:
		if DialogueHttp.is_clean_han_line(f):
			validated.append(f)
			if validated.size() >= 4:
				break
	if validated.is_empty() and not memories.is_empty():
		validated.append("城中人都记得你近来的义举。")
	return validated


func _is_npc_quest_ready_for_turn_in(qid: String, qrec: Dictionary, world_ctx: Dictionary) -> bool:
	if bool(world_ctx.get("quest_objective_complete", false)):
		return true
	var prog_map_v: Variant = world_ctx.get("quest_progress_by_id", null)
	if prog_map_v is Dictionary and (prog_map_v as Dictionary).get(qid, null) is Dictionary:
		if bool(((prog_map_v as Dictionary)[qid] as Dictionary).get("objective_complete", false)):
			return true
	if has_authoritative_quest_graph() and not qid.is_empty():
		var cur_st: String = str(qrec.get("stage", ""))
		if cur_st.is_empty() and _quest_service.has_method("get_legacy_npc_quest_state"):
			var aqs: Dictionary = _quest_service.call(&"get_legacy_npc_quest_state", qid) as Dictionary
			cur_st = str(aqs.get("current_stage", ""))
		if not cur_st.is_empty() and _quest_service.has_method("get_legacy_npc_quest_spec"):
			var qspec: Dictionary = _quest_service.call(&"get_legacy_npc_quest_spec", qid) as Dictionary
			var ver_st: String = str(qspec.get("verify_stage", ""))
			var start_st: String = str(qspec.get("start_stage", ""))
			if not ver_st.is_empty() and cur_st == ver_st:
				return true
			if not start_st.is_empty() and cur_st != start_st and cur_st.ends_with("_verify"):
				return true
	return false


func _build_dialogue_choices(
	npc_id: String,
	prof: Dictionary,
	rel: Dictionary,
	faction: Dictionary,
	world_ctx: Dictionary
) -> Array[Dictionary]:
	sync_npc_quests_from_quest_service()
	var qrec: Dictionary = _npc_quests.get(npc_id, {}) as Dictionary
	var qid_c: String = str(qrec.get("quest_id", ""))
	var qstate: String = str(qrec.get("state", "available"))
	var q_ready_turnin: bool = (qstate == "active") and _is_npc_quest_ready_for_turn_in(qid_c, qrec, world_ctx)
	var quest_label: String = "承接委托：%s" % str(qrec.get("title_zh", "城区委托"))
	var quest_hint: String = "accept_quest" if qstate == "available" else "quest_status"
	if qstate == "active" and q_ready_turnin:
		quest_label = "交付委托：%s (+%d 铜币)" % [str(qrec.get("title_zh", "城区委托")), int(qrec.get("reward_gold", 50))]
		quest_hint = "complete_quest"
	elif qstate == "active":
		quest_label = "汇报或查看委托：%s" % str(qrec.get("title_zh", "城区委托"))
	elif qstate == "completed":
		quest_label = "回顾已完成委托"
	elif qstate == "failed":
		quest_label = "回顾已失利委托"

	var choices: Array[Dictionary] = [
		{
			"index": 1,
			"option_id": "ask_rumor",
			"label_zh": "打听城内传闻与风土消息",
			"intent": "RUMOR",
			"action_hint": "rumor",
			"enabled": true,
		},
		{
			"index": 2,
			"option_id": "quest_commission",
			"label_zh": quest_label,
			"intent": "CHAT",
			"action_hint": quest_hint,
			"enabled": true,
		},
		{
			"index": 3,
			"option_id": "open_station",
			"label_zh": "打开%s" % str(prof.get("station_label_zh", "交易与工坊台")),
			"intent": "TRADE",
			"action_hint": "open_station",
			"enabled": true,
		},
	]

	var naming_ready: bool = world_ctx.has("naming_request") \
		or world_ctx.has("evolution_candidate") \
		or (int(prof.get("naming_tier", 1)) >= 3 and (has_player_deed("defeated_frontier_apex") or int(faction.get("standing", 0)) >= 35 or float(rel.get("affinity", 0.0)) >= 0.35))

	if naming_ready:
		choices.append({
			"index": 4,
			"option_id": "naming_ritual",
			"label_zh": "举行高阶魔物真名授名仪式",
			"intent": "RECRUIT",
			"action_hint": "grant_evolution_name",
			"enabled": true,
		})
	elif world_ctx.has("gift_item_id") or bool(world_ctx.get("has_gift", false)):
		choices.append({
			"index": 4,
			"option_id": "gift_item",
			"label_zh": "赠予随身礼品结交情谊",
			"intent": "GIFT",
			"action_hint": "gift",
			"enabled": true,
		})
	else:
		choices.append({
			"index": 4,
			"option_id": "goodbye",
			"label_zh": "告辞离开",
			"intent": "CHAT",
			"action_hint": "close",
			"enabled": true,
		})

	return choices


func _normalize_option_id(raw_option: String, npc_id: String, world_ctx: Dictionary) -> String:
	var opt: String = raw_option.strip_edges().to_lower()
	match opt:
		"1", "rumor", "ask_rumor", "lore":
			return "ask_rumor"
		"2", "quest", "commission", "quest_commission", "accept_quest":
			return "quest_commission"
		"3", "trade", "craft", "station", "open_station", "station_service":
			return "open_station"
		"4":
			var prof: Dictionary = NPC_PROFILES.get(npc_id, {}) as Dictionary
			var rel: Dictionary = _relationships.get(npc_id, {}) as Dictionary
			var fac: Dictionary = get_faction_standing(str(prof.get("faction_id", "")))
			var choices: Array[Dictionary] = _build_dialogue_choices(npc_id, prof, rel, fac, world_ctx)
			if choices.size() >= 4:
				return str(choices[3].get("option_id", "goodbye"))
			return "goodbye"
		"gift", "gift_item":
			return "gift_item"
		"naming", "naming_ritual", "grant_evolution_name", "evolution_naming":
			return "naming_ritual"
		"close", "bye", "goodbye", "exit":
			return "goodbye"
		_:
			return opt


func _emit_runtime_command(runtime_node: Object, kind: String, body: Dictionary) -> Dictionary:
	_cmd_seq += 1
	var cmd_id: String = "soc_%05d_%s" % [_cmd_seq, kind]
	if runtime_node == null or not is_instance_valid(runtime_node):
		return {"synced": false, "command_id": cmd_id, "receipt": {"reason": "no_runtime_node"}}

	var payload: Dictionary = {"kind": kind, "body": body}
	var reply: Dictionary = _dispatch_to_runtime(runtime_node, cmd_id, payload)

	# If Rust QuestEngine does not pre-register this dialogue quest_id, mirror cleanly via npc_intent
	if kind == "accept_quest" and not bool(reply.get("ok", false)):
		_cmd_seq += 1
		var fallback_id: String = "soc_%05d_npc_intent" % _cmd_seq
		var fallback_payload: Dictionary = {"kind": "npc_intent", "body": body}
		var fallback_reply: Dictionary = _dispatch_to_runtime(runtime_node, fallback_id, fallback_payload)
		return {
			"synced": bool(fallback_reply.get("ok", false)),
			"command_id": fallback_id,
			"receipt": fallback_reply,
		}

	return {
		"synced": bool(reply.get("ok", false)),
		"command_id": cmd_id,
		"receipt": reply,
	}


func _dispatch_to_runtime(runtime_node: Object, cmd_id: String, payload: Dictionary) -> Dictionary:
	var raw_reply: Variant = null
	if runtime_node.has_method(&"submit_command_with_id"):
		raw_reply = runtime_node.call(&"submit_command_with_id", cmd_id, JSON.stringify(payload))
	elif runtime_node.has_method(&"dispatch_command_json"):
		var legacy: Dictionary = payload.duplicate(true)
		legacy["command_id"] = cmd_id
		raw_reply = runtime_node.call(&"dispatch_command_json", JSON.stringify(legacy))
	elif runtime_node.has_method(&"submit"):
		var epoch_v: int = int(runtime_node.call(&"get_epoch")) if runtime_node.has_method(&"get_epoch") else _epoch
		var rev_v: int = int(runtime_node.call(&"get_revision")) if runtime_node.has_method(&"get_revision") else 0
		var env: Dictionary = {
			"v": 1,
			"scope": {"epoch": epoch_v, "world": "default"},
			"commandId": cmd_id,
			"expectedRev": rev_v,
			"kind": str(payload.get("kind", "npc_intent")),
			"body": payload.get("body", {}),
		}
		raw_reply = runtime_node.call(&"submit", JSON.stringify(env).to_utf8_buffer())
	else:
		return {"ok": false, "reason": "unsupported_runtime_bridge"}

	if raw_reply is Dictionary:
		return (raw_reply as Dictionary).duplicate(true)
	if raw_reply is String and not (raw_reply as String).is_empty():
		var parsed: Variant = JSON.parse_string(raw_reply as String)
		if parsed is Dictionary:
			return (parsed as Dictionary).duplicate(true)
	return {"ok": false, "reason": "unparseable_runtime_reply"}


# =============================================================================
# 5. Atomic F5 / F9 Serialization & Restore
# =============================================================================

func serialize_society_json() -> String:
	var payload: Dictionary = {
		"schema_version": SCHEMA_VERSION,
		"epoch": _epoch,
		"tick": _tick,
		"cmd_seq": _cmd_seq,
		"last_hour": snappedf(_last_hour, 0.01),
		"last_weather": _last_weather,
		"last_tavern_relay_bucket": _last_tavern_relay_bucket,
		"factions": _factions,
		"relationships": _relationships,
		"memories": _memories,
		"rumors": _rumors,
		"player_deeds": _player_deeds,
		"npc_quests": _npc_quests,
		"evolution_state": _evolution_state,
	}
	return JSON.stringify(payload, "", true)


func restore_society_json(json_str: String) -> bool:
	if json_str.strip_edges().is_empty():
		return false
	var parser: JSON = JSON.new()
	if parser.parse(json_str) != OK:
		return false
	var parsed: Variant = parser.data
	if not (parsed is Dictionary):
		return false
	var data: Dictionary = _coerce_restored_value(parsed, "") as Dictionary
	if int(data.get("schema_version", -1)) != SCHEMA_VERSION:
		return false
	for req_key: String in ["factions", "relationships", "memories", "rumors", "player_deeds", "npc_quests", "evolution_state"]:
		if not data.has(req_key) or not (data[req_key] is Dictionary):
			return false

	# Validate required factions and NPCs exist in snapshot before mutating live state (atomic restore)
	var in_factions: Dictionary = data["factions"] as Dictionary
	for fid: String in FACTION_DEFS.keys():
		if not in_factions.has(fid) or not (in_factions[fid] is Dictionary):
			return false
	var in_rels: Dictionary = data["relationships"] as Dictionary
	for npc_id: String in CAPITAL_NPC_IDS:
		if not in_rels.has(npc_id) or not (in_rels[npc_id] is Dictionary):
			return false

	_epoch = maxi(1, int(data.get("epoch", 1)))
	_tick = maxi(1, int(data.get("tick", 1)))
	_cmd_seq = maxi(0, int(data.get("cmd_seq", 0)))
	_last_hour = normalize_hour(float(data.get("last_hour", 9.0)))
	_last_weather = normalize_weather(str(data.get("last_weather", "clear")))
	_last_tavern_relay_bucket = int(data.get("last_tavern_relay_bucket", -1))
	_factions = in_factions.duplicate(true)
	_relationships = in_rels.duplicate(true)
	_memories = (data["memories"] as Dictionary).duplicate(true)
	_rumors = (data["rumors"] as Dictionary).duplicate(true)
	_player_deeds = (data["player_deeds"] as Dictionary).duplicate(true)
	_npc_quests = (data["npc_quests"] as Dictionary).duplicate(true)
	_evolution_state = (data["evolution_state"] as Dictionary).duplicate(true)
	return true


static func _coerce_restored_value(val: Variant, key_name: String) -> Variant:
	if val is Dictionary:
		var out_d: Dictionary = {}
		for k_raw: Variant in (val as Dictionary).keys():
			var ks: String = str(k_raw)
			out_d[ks] = _coerce_restored_value((val as Dictionary)[k_raw], ks)
		return out_d
	if val is Array:
		var out_a: Array = []
		for item: Variant in (val as Array):
			out_a.append(_coerce_restored_value(item, ""))
		return out_a
	if val is float:
		var fv: float = val as float
		if key_name in ["affinity", "trust", "fear", "confidence", "last_hour", "hour"]:
			return fv
		if not is_nan(fv) and not is_inf(fv) and absf(fv - round(fv)) < 1e-9:
			return int(round(fv))
	return val


# =============================================================================
# Internal Helpers
# =============================================================================

func _resolve_faction_id(faction_key: String) -> String:
	var k: String = faction_key.strip_edges()
	if FACTION_DEFS.has(k):
		return k
	if FACTION_ZH_TO_ID.has(k):
		return str(FACTION_ZH_TO_ID[k])
	var lc: String = k.to_lower()
	if FACTION_DEFS.has(lc):
		return lc
	return k


static func _standing_tier_zh(standing: int) -> String:
	if standing <= -40:
		return "敌视"
	if standing < 0:
		return "冷淡"
	if standing < 25:
		return "中立"
	if standing < 55:
		return "友善"
	if standing < 80:
		return "信赖"
	return "崇敬"


static func _standing_discount_pct(standing: int) -> int:
	if standing >= 80:
		return 15
	if standing >= 55:
		return 10
	if standing >= 25:
		return 5
	return 0


static func _affinity_tier_zh(affinity: float) -> String:
	if affinity < -0.25:
		return "戒备"
	if affinity < 0.10:
		return "陌路"
	if affinity < 0.35:
		return "熟识"
	if affinity < 0.65:
		return "信赖"
	if affinity < 0.85:
		return "挚友"
	return "盟誓"


static func _rumor_root_key(origin_id: String, event_id: String) -> String:
	return "%s::%s" % [origin_id, event_id]


static func _vec3_from_variant(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		if d.has("x") or d.has("y") or d.has("z"):
			return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
		if d.has("pos"):
			return _vec3_from_variant(d["pos"], fallback)
	return fallback

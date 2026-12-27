class_name WorldSocietyService
extends "res://scripts/world_services/world_service_base.gd"

## Service 5/11: NPC daily schedules, living society v2 (M3-04 SeedLivingSocietyV2),
## living society dialogue choices, regional economy & market disruption hooks (M3-11),
## crafting stations, inventory, and player estate progression.

const LivingSocietyV2 = preload("res://scripts/seed_living_society_v2.gd")
const CapitalInteriorAndPatrol = preload("res://scripts/seed_capital_interior_and_patrol.gd")
const TRACK_B8_STATION_ECONOMY_PATH: String = "res://scripts/seed_station_craft_economy.gd"
const TRACK_B9_SOCIETY_DIRECTOR_PATH: String = "res://scripts/seed_society_dialogue_director.gd"

const CAMP_STATES: Array[String] = [
	"calm_routine",
	"curious_investigate",
	"horn_alarm_rally",
	"coordinated_engage",
	"retreat_burrow",
	"victory_celebrate",
]
const CAMP_ALARM_CHANNEL_SEC: float = 1.4
const CAMP_SEARCH_DECAY_SEC: float = 12.0
const CAMP_BAIT_RADIUS_M: float = 12.0

## Authoritative 35-species camp & wild monster AI doctrines live in Rust `seed_core::ecology_ai`
## and are queried through `SeedNpcAgentNode` (zero duplicated GDScript AI tables).

# M1-11 canonical state keys
var _npc_schedules: Dictionary = {} # npc_id -> Dictionary{role, district, last_tick}
var _dialogue_flags: Dictionary = {} # flag_id -> Variant
var _market_prices: Dictionary = {} # item_id -> int
var _estate_level: int = 1
var _trade_count: int = 0

# M3-04 SeedLivingSocietyV2 + M3-11 regional market disruption ledger
var _living_society_v2: SeedLivingSocietyV2 = null
var _settlement_node: Node = null # untyped SeedSettlementNode (zero static GDExt type)
var _rust_npc_agent: Node = null # untyped SeedNpcAgentNode (zero static GDExt type)
var _owns_rust_npc_agent: bool = false
var _market_disruptions: Dictionary = {} # "region_id:item_id" -> Dictionary
var _npc_population_active: bool = false
var _npc_population_quality: String = "High"
var _npc_population_count: int = 0
var _region_proximity_accum: float = 0.0
var _last_proximity_pos: Vector3 = Vector3(INF, INF, INF)
var _current_weather_id: String = "clear"
var _last_pop_dialogue_focus_id: String = ""
var _active_station_action: String = ""
var _npc_station_action_map: Dictionary = {}

# Track A3/B8/B9 single-owner society, economy & inventory state
var _npc_ecology: Node = null
var _using_track_a3_ecology: bool = false
var _ecology_pop_cache: Dictionary = {}
var _station_economy: Node = null
var _using_track_b8_economy: bool = false
var _society_director: Node = null
var _using_track_b9_society: bool = false
var _npc_schedule_accum: float = 0.0
var _npc_station_anchors: Dictionary = {}
var _npc_schedule_targets: Dictionary = {}
var _evening_rumors_day: int = -1
var _active_station_type: String = ""
var _last_station_payload: Dictionary = {}
var _last_society_factions: Dictionary = {}
var _last_society_rumors: Array = []
var _active_dialogue_npc: Dictionary = {}
var _rust_milled_flour_qty: int = 0
var _monster_camps: Dictionary = {} # camp_id -> Dictionary runtime state
var _active_camp_raid_pressures: Array[Dictionary] = []
var _camp_sim_accum: float = 0.0
var _inventory: Dictionary = {
	"arrow": 36,
	"bolt": 18,
	"copper": 35,
	"flour_sacks": 0,
	"flour": 0,
	"water_vials": 2,
	"iron_ingots": 2,
	"iron_ore": 4,
	"copper_ore": 2,
	"timber": 4,
	"herbs": 4,
	"venison": 2,
	"ember_shards": 2,
	"frost_crystals": 2,
	"hearth_bread": 1,
}


func get_service_id() -> StringName:
	return &"world_society"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"society.npc_schedules",
		"society.dialogue_flags",
		"society.market_prices",
		"society.estate_level",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_clock", "world_streaming", "world_character"])


# ------------------------------------------------------------------------------
# M3-04 Living Society v2 & M3-11 Regional Economy / Market Disruption API
# ------------------------------------------------------------------------------

func get_living_society_v2() -> SeedLivingSocietyV2:
	return _living_society_v2


func is_living_society_v2_active() -> bool:
	return _living_society_v2 != null and is_instance_valid(_living_society_v2)


func apply_market_disruption(
	region_id: String,
	item_id: String,
	supply_delta: int,
	demand_delta: int,
	price_bps: int = 0,
	reason: String = "market_shock"
) -> Dictionary:
	var clean_region: String = region_id.strip_edges()
	var clean_item: String = item_id.strip_edges()
	if clean_region.is_empty() or clean_item.is_empty():
		return {"ok": false, "reason": "invalid_disruption_target"}
	var dkey: String = "%s:%s" % [clean_region, clean_item]
	var base_price: int = int(_market_prices.get(clean_item, 20))
	var supply_val: int = maxi(1, 40 + supply_delta)
	var demand_val: int = maxi(1, 20 + demand_delta)
	var bps_mult: float = 1.0 + (float(price_bps) / 10000.0) if price_bps != 0 else clampf(float(demand_val) / float(supply_val) * 2.0, 0.5, 3.0)
	var shocked_price: int = clampi(int(round(float(base_price) * bps_mult)), 1, 10000)
	_market_prices[clean_item] = shocked_price

	var society_accepted: bool = false
	if is_living_society_v2_active():
		society_accepted = _living_society_v2.on_price_shock(clean_region, clean_item, supply_val, demand_val, price_bps)

	var record: Dictionary = {
		"region_id": clean_region,
		"item_id": clean_item,
		"supply_delta": supply_delta,
		"demand_delta": demand_delta,
		"price_bps": price_bps,
		"effective_price": shocked_price,
		"reason": reason.strip_edges(),
		"tick": _last_tick,
		"society_v2_applied": society_accepted,
	}
	_market_disruptions[dkey] = record
	if _context != null:
		_context.emit_domain_event(&"society.market_disrupted", record, _last_tick)
	return {"ok": true, "disruption": record.duplicate(true)}


func clear_market_disruption(region_id: String, item_id: String) -> bool:
	var dkey: String = "%s:%s" % [region_id.strip_edges(), item_id.strip_edges()]
	return _market_disruptions.erase(dkey)


func get_market_disruptions() -> Dictionary:
	return _market_disruptions.duplicate(true)


func get_effective_market_quotes(region_id: String = "") -> Dictionary:
	var quotes: Dictionary = {}
	if is_living_society_v2_active():
		quotes = _living_society_v2.get_market_quotes().duplicate(true)
	for item_k: Variant in _market_prices.keys():
		var item_s: String = str(item_k)
		if not quotes.has(item_s):
			quotes[item_s] = {"price": int(_market_prices[item_s]), "source": "world_society"}
		elif quotes[item_s] is Dictionary:
			(quotes[item_s] as Dictionary)["local_price"] = int(_market_prices[item_s])
	if not region_id.strip_edges().is_empty():
		var clean_r: String = region_id.strip_edges()
		for dk: Variant in _market_disruptions.keys():
			var rec: Dictionary = _market_disruptions[dk] as Dictionary
			if str(rec.get("region_id", "")) == clean_r:
				var it: String = str(rec.get("item_id", ""))
				quotes[it] = {
					"price": int(rec.get("effective_price", _market_prices.get(it, 10))),
					"disrupted": true,
					"reason": str(rec.get("reason", "market_shock")),
				}
	return quotes


func notify_weather_changed(weather_id: String, region_id: String = "") -> bool:
	var clean_wx: String = weather_id.strip_edges().to_lower()
	if not clean_wx.is_empty():
		if region_id.strip_edges().is_empty() or region_id.strip_edges() == "market_plaza":
			_current_weather_id = clean_wx
		var pop: Node = _get_live_npc_population()
		if pop != null and pop.has_method("set_weather"):
			pop.call("set_weather", clean_wx)
	if is_living_society_v2_active():
		return _living_society_v2.on_weather_changed(weather_id, region_id)
	return false


func _get_live_npc_population() -> Node:
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_npc_population"):
		var pop_v: Variant = _npc_ecology.call("get_npc_population")
		if pop_v is Node and is_instance_valid(pop_v):
			return pop_v as Node
	return null


func _station_type_to_action(station_type: String) -> String:
	match station_type.strip_edges().to_lower():
		"forge_anvil", "forge", "blacksmith":
			return "smith_hammer"
		"cooking_hearth", "cooking", "tavern":
			return "cook_stir"
		"alchemy_bench", "alchemy":
			return "inspect_clue"
		"market_ledger":
			return "read_book"
		_:
			return "talk_gesture"


func get_active_station_action() -> String:
	return _active_station_action


func get_npc_action_diversity() -> Dictionary:
	var pop: Node = _get_live_npc_population()
	if pop != null and pop.has_method("get_active_action_diversity"):
		var div: Dictionary = (pop.call("get_active_action_diversity") as Dictionary).duplicate(true)
		div["dialogue_focus_npc_id"] = _last_pop_dialogue_focus_id
		div["active_station_type"] = _active_station_type
		div["active_station_action"] = _active_station_action
		return div
	var fallback_counts: Dictionary = {}
	for npc_id_v: Variant in _npc_schedules.keys():
		var rec: Dictionary = _npc_schedules[npc_id_v] as Dictionary
		var act_s: String = str(rec.get("action", "idle"))
		fallback_counts[act_s] = int(fallback_counts.get(act_s, 0)) + 1
	return {
		"active_npc_count": _npc_schedules.size(),
		"unique_action_count": fallback_counts.size(),
		"action_counts": fallback_counts,
		"weather_id": _current_weather_id,
		"dialogue_focus_npc_id": _last_pop_dialogue_focus_id,
		"active_station_type": _active_station_type,
		"active_station_action": _active_station_action,
	}


func notify_warfront_changed(region_id: String, alert: String) -> bool:
	if is_living_society_v2_active():
		return _living_society_v2.on_warfront_changed(region_id, alert)
	return false


func notify_quest_flag_changed(flag_id: String, enabled: bool) -> bool:
	if is_living_society_v2_active():
		return _living_society_v2.on_quest_flag_changed(flag_id, enabled)
	return false


func _quality_to_settlement_code(tier: String) -> int:
	match tier.strip_edges().to_lower():
		"low":
			return 0
		"medium", "med":
			return 1
		"ultra":
			return 3
		_:
			return 2


func _build_population_anchors() -> Dictionary:
	var freeport_anchor: Vector3 = _npc_station_anchors.get("market_plaza", Vector3(68.0, 12.0, -438.0)) as Vector3
	return {
		"freeport": freeport_anchor,
		"morningstar": Vector3(4020.0, 18.0, 880.0),
		"emerald_bough": Vector3(4360.0, 52.0, -2020.0),
		"copperanvil": Vector3(-4370.0, 128.0, -1790.0),
		"ironthorn": Vector3(-950.0, 208.0, -5440.0),
		"steppe_nomad": Vector3(-3200.0, 112.0, -2600.0),
		"mistfen": Vector3(1580.0, 14.0, -515.0),
	}


func activate_npc_population_crowd(count: int = 1000, options: Dictionary = {}) -> Dictionary:
	if _npc_ecology == null or not is_instance_valid(_npc_ecology) or not _npc_ecology.has_method("spawn_npc_population"):
		return {"ok": false, "reason": "npc_ecology_unavailable"}
	var w: Variant = _world()
	var seed_val: int = int(options.get("world_seed", int(w._world_seed) if w != null else (_context.world_seed if _context != null else 20261221)))
	var quality_tier: String = str(options.get("quality", str(w._quality_tier) if w != null else (_context.quality_tier if _context != null else "High")))
	var hour_f: float = float(options.get("world_hours", float(w._world_minutes) / 60.0 if w != null else 8.5))
	var spawn_opts: Dictionary = {
		"world_seed": seed_val,
		"quality": quality_tier,
		"world_hours": hour_f,
		"hours_per_second": 0.0,
		"district_anchors": _build_population_anchors(),
	}
	for k: Variant in options.keys():
		spawn_opts[k] = options[k]
	var res: Variant = _npc_ecology.call("spawn_npc_population", maxi(1, count), spawn_opts)
	if res is Dictionary and bool((res as Dictionary).get("ok", false)):
		_npc_population_active = true
		_npc_population_quality = quality_tier
		var summary: Dictionary = (res as Dictionary).get("summary", {}) as Dictionary
		_npc_population_count = int(summary.get("resident_count", count))
		if _context != null:
			_context.emit_domain_event(&"society.npc_population_activated", {
				"resident_count": _npc_population_count,
				"quality": _npc_population_quality,
				"world_seed": seed_val,
			}, _last_tick)
		return res as Dictionary
	_npc_population_active = false
	_npc_population_count = 0
	return res as Dictionary if res is Dictionary else {"ok": false, "reason": "spawn_failed"}


func set_npc_population_quality(tier: String) -> bool:
	var clean: String = tier.strip_edges()
	if clean.is_empty():
		return false
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("set_npc_population_quality"):
		if bool(_npc_ecology.call("set_npc_population_quality", clean)):
			_npc_population_quality = clean
			return true
	return false


func get_npc_population_summary() -> Dictionary:
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_npc_population"):
		var pop: Variant = _npc_ecology.call("get_npc_population")
		if pop != null and is_instance_valid(pop) and pop.has_method("get_summary"):
			return pop.call("get_summary") as Dictionary
	return {}


func get_world_settlement_summary() -> Dictionary:
	var summary: Dictionary = _living_society_v2.get_world_settlement_summary() if is_living_society_v2_active() else {}
	summary["npc_population_active"] = _npc_population_active
	summary["npc_population_count"] = _npc_population_count
	summary["npc_population_quality"] = _npc_population_quality
	summary["native_settlement_node"] = _settlement_node != null and is_instance_valid(_settlement_node)
	return summary


func get_trade_caravan_statuses() -> Array[Dictionary]:
	if is_living_society_v2_active():
		return _living_society_v2.get_trade_caravan_statuses()
	return []


func dispatch_regional_caravan(corridor_id: String, stormy: bool = false) -> Dictionary:
	if not is_living_society_v2_active():
		return {"ok": false, "reason": "living_society_inactive"}
	return _living_society_v2.dispatch_trade_caravan_now(corridor_id, stormy)


func get_regional_faction_standing(region_id: String) -> Dictionary:
	if not is_living_society_v2_active():
		return {"ok": false, "reason": "living_society_inactive"}
	var fid: String = _living_society_v2.get_region_controlling_faction(region_id)
	return {
		"ok": true,
		"region_id": region_id,
		"faction_id": fid,
		"standing": _living_society_v2.get_faction_standing(fid),
		"price_multiplier": _living_society_v2.get_faction_price_multiplier(fid),
	}


func execute_regional_trade(region_id: String, item_id: String, qty: int, is_buy: bool) -> Dictionary:
	if not is_living_society_v2_active():
		return {"ok": false, "reason": "living_society_inactive"}
	var res: Dictionary = _living_society_v2.execute_regional_market_trade(region_id, item_id, qty, is_buy)
	if bool(res.get("ok", false)):
		_trade_count += 1
		if _context != null:
			_context.emit_domain_event(&"society.regional_trade_settled", res, _last_tick)
	return res


# ------------------------------------------------------------------------------
# BotW-Style Monster Camp State Machine, Alarm Propagation & Raid Pressure API
# ------------------------------------------------------------------------------

static func _day_phase_slot(hour_f: float) -> String:
	var h: float = fposmod(hour_f, 24.0)
	if h >= 5.0 and h < 7.5:
		return "dawn"
	if h >= 7.5 and h < 12.0:
		return "morning"
	if h >= 12.0 and h < 17.5:
		return "afternoon"
	if h >= 17.5 and h < 20.0:
		return "dusk"
	if h >= 20.0 and h < 23.0:
		return "night"
	return "midnight"


func register_monster_camp(camp_meta: Dictionary) -> Dictionary:
	var camp_id: String = str(camp_meta.get("camp_id", "")).strip_edges()
	if camp_id.is_empty():
		return {"ok": false, "reason": "invalid_camp_id"}
	if _monster_camps.has(camp_id):
		return {"ok": true, "camp_id": camp_id, "already_registered": true}
	var roster_runtime: Array[Dictionary] = []
	for r_v: Variant in (camp_meta.get("roster", []) as Array):
		if not (r_v is Dictionary):
			continue
		var r: Dictionary = r_v as Dictionary
		roster_runtime.append({
			"actor_id": str(r.get("actor_id", "")),
			"species": str(r.get("species", "goblin_scavenger")),
			"role": str(r.get("role", "grunt")),
			"tier": str(r.get("tier", "T0")),
			"anchor": str(r.get("anchor", "campfire")),
			"pos": r.get("anchor_pos", camp_meta.get("center", Vector3.ZERO)),
			"intent": "sentry_lookout_scan" if str(r.get("role", "")) in ["lookout", "horn_blower", "scout"] else "roast_food_at_fire",
			"alerted": false,
			"is_dozing": false,
			"distracted_by_bait": false,
		})
	var arch_s: String = str(camp_meta.get("archetype", "goblin_watchtower_camp"))
	var doc: Dictionary = get_camp_species_doctrine(arch_s)
	var rec: Dictionary = {
		"camp_id": camp_id,
		"archetype": arch_s,
		"faction": str(camp_meta.get("faction", "goblin_raiders")),
		"biome_id": str(camp_meta.get("biome_id", "wildflower_meadow")),
		"diurnal_type": str(camp_meta.get("diurnal_type", "diurnal")),
		"center": camp_meta.get("center", Vector3.ZERO),
		"alarm_radius_m": float(camp_meta.get("alarm_radius_m", 46.0)),
		"leash_radius_m": float(camp_meta.get("leash_radius_m", 72.0)),
		"campfire_pos": camp_meta.get("campfire_pos", camp_meta.get("center", Vector3.ZERO)),
		"lookout_pos": camp_meta.get("lookout_pos", camp_meta.get("center", Vector3.ZERO)),
		"weapon_rack_pos": camp_meta.get("weapon_rack_pos", camp_meta.get("center", Vector3.ZERO)),
		"burrow_entry_pos": camp_meta.get("burrow_entry_pos", camp_meta.get("center", Vector3.ZERO)),
		"loot_chest_pos": camp_meta.get("loot_chest_pos", camp_meta.get("center", Vector3.ZERO)),
		"day_night_schedule": (camp_meta.get("day_night_schedule", {}) as Dictionary).duplicate(true),
		"species_doctrine": doc,
		"species_signal_clip": str(doc.get("signal_clip", "blow_alarm_horn")),
		"species_engage_clip": str(doc.get("engage_clip", "attack")),
		"state": "calm_routine",
		"alert_level": 0,
		"suspicion_01": 0.0,
		"state_timer_s": 0.0,
		"alarm_propagated": false,
		"bait_active": false,
		"bait_pos": Vector3.ZERO,
		"raid_pressure_active": false,
		"last_phase_slot": "",
		"roster": roster_runtime,
	}
	_monster_camps[camp_id] = rec
	return {"ok": true, "camp_id": camp_id, "member_count": roster_runtime.size()}


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE and _owns_rust_npc_agent and _rust_npc_agent != null and is_instance_valid(_rust_npc_agent):
		if _rust_npc_agent.get_parent() != null:
			_rust_npc_agent.get_parent().remove_child(_rust_npc_agent)
		_rust_npc_agent.free()
		_rust_npc_agent = null
		_owns_rust_npc_agent = false


func _ensure_rust_npc_agent() -> Node:
	if _rust_npc_agent != null and is_instance_valid(_rust_npc_agent):
		return _rust_npc_agent
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("ensure_rust_npc_agent"):
		var shared: Variant = _npc_ecology.call("ensure_rust_npc_agent")
		if shared is Node and is_instance_valid(shared):
			_rust_npc_agent = shared as Node
			_owns_rust_npc_agent = false
			return _rust_npc_agent
	if ClassDB.class_exists(&"SeedNpcAgentNode") and ClassDB.can_instantiate(&"SeedNpcAgentNode"):
		var inst: Variant = ClassDB.instantiate(&"SeedNpcAgentNode")
		if inst is Node:
			_rust_npc_agent = inst as Node
			_rust_npc_agent.name = "SocietySeedNpcAgentNode"
			var parent_node: Node = _context.world_root if _context != null else null
			if parent_node != null and is_instance_valid(parent_node):
				attach_owned_node(_rust_npc_agent, parent_node)
				_owns_rust_npc_agent = false
			else:
				_owns_rust_npc_agent = true
			return _rust_npc_agent
	return null


func get_camp_species_doctrine(archetype: String) -> Dictionary:
	var clean: String = archetype.strip_edges().to_lower()
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("species_ai_doctrine_json"):
		var raw_doc: String = str(agent.call("species_ai_doctrine_json", clean))
		var parsed: Variant = JSON.parse_string(raw_doc)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			return parsed as Dictionary
	return {
		"species_id": clean if not clean.is_empty() else "goblin",
		"signal_clip": "blow_alarm_horn",
		"engage_clip": "attack",
		"retreat_clip": "run",
		"parley_ransom": false,
		"backend": "gdscript_minimal_fallback",
	}


func evaluate_camp_member_ai(camp: Dictionary, member: Dictionary, camp_ctx: Dictionary = {}) -> Dictionary:
	var agent: Node = _ensure_rust_npc_agent()
	var species_id: String = str(member.get("species", camp.get("archetype", "goblin")))
	var payload: Dictionary = camp_ctx.duplicate(true)
	if not payload.has("family_id"):
		payload["family_id"] = species_id
	if not payload.has("role"):
		payload["role"] = str(member.get("role", "grunt"))
	if not payload.has("tick"):
		payload["tick"] = maxi(0, _last_tick)
	var out: Dictionary = {"ok": false, "backend": "gdscript_minimal_fallback"}
	if agent != null and agent.has_method("decide_camp_life_json"):
		var raw_camp: String = str(agent.call("decide_camp_life_json", JSON.stringify(payload)))
		var parsed_camp: Variant = JSON.parse_string(raw_camp)
		if parsed_camp is Dictionary and bool((parsed_camp as Dictionary).get("ok", false)):
			out = parsed_camp as Dictionary
			out["backend"] = "SeedNpcAgentNode"
	if agent != null and agent.has_method("decide_species_behavior_json"):
		var raw_sp: String = str(agent.call("decide_species_behavior_json", species_id, JSON.stringify(payload)))
		var parsed_sp: Variant = JSON.parse_string(raw_sp)
		if parsed_sp is Dictionary and bool((parsed_sp as Dictionary).get("ok", false)):
			out["species_behavior"] = parsed_sp
			out["species_clip"] = str((parsed_sp as Dictionary).get("clip", ""))
	return out


func unregister_monster_camp(camp_id: String) -> bool:
	return _monster_camps.erase(camp_id.strip_edges())


func get_monster_camps() -> Dictionary:
	return _monster_camps.duplicate(true)


func get_monster_camp_state(camp_id: String) -> Dictionary:
	if not _monster_camps.has(camp_id):
		return {}
	return (_monster_camps[camp_id] as Dictionary).duplicate(true)


func get_active_camp_raid_pressures() -> Array[Dictionary]:
	return _active_camp_raid_pressures.duplicate(true)


func trigger_camp_intruder_sighting(camp_id: String, spotter_role: String, intruder_pos: Vector3,
		suspicion_01: float = 0.85) -> Dictionary:
	if not _monster_camps.has(camp_id):
		return {"ok": false, "reason": "unknown_camp"}
	var camp: Dictionary = _monster_camps[camp_id] as Dictionary
	var prev_state: String = str(camp.get("state", "calm_routine"))
	var susp: float = clampf(suspicion_01, 0.0, 1.0)
	camp["suspicion_01"] = maxf(float(camp.get("suspicion_01", 0.0)), susp)
	camp["state_timer_s"] = 0.0

	var woke_dozers: int = 0
	var rallied_count: int = 0
	var is_alarm_role: bool = spotter_role in ["lookout", "horn_blower", "drummer", "alpha"]
	var center: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
	var alarm_r: float = float(camp.get("alarm_radius_m", 46.0))
	var roster: Array = camp.get("roster", []) as Array

	for m_v: Variant in roster:
		if not (m_v is Dictionary):
			continue
		var m: Dictionary = m_v as Dictionary
		if bool(m.get("is_dozing", false)):
			m["is_dozing"] = false
			woke_dozers += 1

	var triggered_horn: bool = false
	var sp_signal: String = str(camp.get("species_signal_clip", "blow_alarm_horn"))
	var sp_engage: String = str(camp.get("species_engage_clip", "attack"))
	if is_alarm_role and not bool(camp.get("alarm_propagated", false)) and susp >= 0.40:
		camp["state"] = "horn_alarm_rally"
		camp["alert_level"] = 2
		camp["alarm_propagated"] = true
		triggered_horn = true
		for m_v: Variant in roster:
			if not (m_v is Dictionary):
				continue
			var m: Dictionary = m_v as Dictionary
			var mp: Vector3 = m.get("pos", center) as Vector3
			if mp.distance_to(center) <= alarm_r:
				m["alerted"] = true
				m["distracted_by_bait"] = false
				var is_spotter: bool = str(m.get("role", "")) == spotter_role
				var rust_dec: Dictionary = evaluate_camp_member_ai(camp, m, {
					"threat_level01": susp,
					"camp_alert_level": 0 if is_spotter else 2,
					"has_horn": is_spotter,
					"is_lookout": is_spotter,
					"is_unarmed": not is_spotter,
					"has_weapon_rack_nearby": not is_spotter,
					"camp_alarmed": not is_spotter,
					"target_distance_m": mp.distance_to(intruder_pos),
				})
				m["intent"] = str(rust_dec.get("intent", "blow_alarm_horn" if is_spotter else "grab_weapon_rack")) if bool(rust_dec.get("ok", false)) else ("blow_alarm_horn" if is_spotter else "grab_weapon_rack")
				m["species_clip"] = sp_signal if is_spotter else str(rust_dec.get("species_clip", sp_engage))
				rallied_count += 1
		if _context != null:
			_context.emit_domain_event(&"society.camp_horn_alarm", {
				"camp_id": camp_id,
				"spotter_role": spotter_role,
				"species_signal_clip": sp_signal,
				"rallied_count": rallied_count,
				"alarm_radius_m": alarm_r,
				"intruder_pos": [intruder_pos.x, intruder_pos.y, intruder_pos.z],
			}, _last_tick)
	elif susp >= 0.80:
		camp["state"] = "coordinated_engage"
		camp["alert_level"] = 3
		for m_v: Variant in roster:
			if m_v is Dictionary:
				var m: Dictionary = m_v as Dictionary
				var mp: Vector3 = m.get("pos", center) as Vector3
				m["alerted"] = true
				var rust_eng: Dictionary = evaluate_camp_member_ai(camp, m, {
					"threat_level01": susp,
					"camp_alert_level": 3,
					"camp_alarmed": true,
					"target_distance_m": mp.distance_to(intruder_pos),
				})
				m["intent"] = str(rust_eng.get("intent", "point_and_taunt")) if bool(rust_eng.get("ok", false)) else "point_and_taunt"
				m["species_clip"] = str(rust_eng.get("species_clip", sp_engage))
				rallied_count += 1
	elif susp >= 0.25 and prev_state == "calm_routine":
		camp["state"] = "curious_investigate"
		camp["alert_level"] = 1

	return {
		"ok": true,
		"camp_id": camp_id,
		"prev_state": prev_state,
		"state": str(camp["state"]),
		"species_signal_clip": sp_signal,
		"horn_alarm_triggered": triggered_horn,
		"woke_dozers": woke_dozers,
		"rallied_count": rallied_count,
	}


func drop_camp_food_bait(bait_pos: Vector3, bait_item_id: String = "roast_meat") -> Dictionary:
	var lured_camps: Array[String] = []
	var lured_actors: int = 0
	for cid_v: Variant in _monster_camps.keys():
		var cid: String = str(cid_v)
		var camp: Dictionary = _monster_camps[cid] as Dictionary
		if int(camp.get("alert_level", 0)) >= 2:
			continue
		var center: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
		var fire_pos: Vector3 = camp.get("campfire_pos", center) as Vector3
		if minf(center.distance_to(bait_pos), fire_pos.distance_to(bait_pos)) > CAMP_BAIT_RADIUS_M + 18.0:
			continue
		var camp_hit: bool = false
		for m_v: Variant in (camp.get("roster", []) as Array):
			if not (m_v is Dictionary):
				continue
			var m: Dictionary = m_v as Dictionary
			var mp: Vector3 = m.get("pos", center) as Vector3
			if mp.distance_to(bait_pos) <= CAMP_BAIT_RADIUS_M + 12.0:
				m["distracted_by_bait"] = true
				m["is_dozing"] = false
				var rust_bait: Dictionary = evaluate_camp_member_ai(camp, m, {
					"bait_food_nearby": true,
					"hunger01": 0.80,
					"threat_level01": 0.05,
				})
				m["intent"] = str(rust_bait.get("intent", "inspect_bait_food")) if bool(rust_bait.get("ok", false)) else "inspect_bait_food"
				lured_actors += 1
				camp_hit = true
		if camp_hit:
			camp["bait_active"] = true
			camp["bait_pos"] = bait_pos
			camp["state"] = "curious_investigate"
			camp["alert_level"] = 1
			camp["state_timer_s"] = 0.0
			lured_camps.append(cid)
			if _context != null:
				_context.emit_domain_event(&"society.camp_bait_distracted", {
					"camp_id": cid,
					"bait_item_id": bait_item_id,
					"lured_actors": lured_actors,
				}, _last_tick)
	return {"ok": true, "lured_camps": lured_camps, "lured_actors": lured_actors}


func report_camp_casualty_or_victory(camp_id: String, remaining_allies: int,
		leader_hp_ratio01: float, intruders_defeated: bool = false) -> Dictionary:
	if not _monster_camps.has(camp_id):
		return {"ok": false, "reason": "unknown_camp"}
	var camp: Dictionary = _monster_camps[camp_id] as Dictionary
	camp["state_timer_s"] = 0.0
	if intruders_defeated:
		camp["state"] = "victory_celebrate"
		camp["alert_level"] = 0
		camp["alarm_propagated"] = false
		camp["suspicion_01"] = 0.0
		for m_v: Variant in (camp.get("roster", []) as Array):
			if m_v is Dictionary:
				var m: Dictionary = m_v as Dictionary
				m["alerted"] = false
				var rust_win: Dictionary = evaluate_camp_member_ai(camp, m, {"victory_achieved": true})
				m["intent"] = str(rust_win.get("intent", "celebrate_chest_beat")) if bool(rust_win.get("ok", false)) else "celebrate_chest_beat"
	elif remaining_allies <= 1 or leader_hp_ratio01 <= 0.30:
		camp["state"] = "retreat_burrow"
		camp["alert_level"] = 3
		for m_v: Variant in (camp.get("roster", []) as Array):
			if m_v is Dictionary:
				var m: Dictionary = m_v as Dictionary
				var rust_ret: Dictionary = evaluate_camp_member_ai(camp, m, {
					"health_ratio01": leader_hp_ratio01,
					"hp_ratio": leader_hp_ratio01,
					"has_burrow_nearby": true,
					"threat_level01": 0.85,
				})
				m["intent"] = str(rust_ret.get("intent", "retreat_to_burrow")) if bool(rust_ret.get("ok", false)) else "retreat_to_burrow"
	return {"ok": true, "camp_id": camp_id, "state": str(camp["state"])}


func step_monster_camps(delta: float, hour_f: float, weather_id: String = "clear") -> Dictionary:
	var dt: float = maxf(0.0, delta)
	var phase_slot: String = _day_phase_slot(hour_f)
	var is_raining: bool = weather_id in ["rain", "storm", "heavy_rain"]
	var is_raid_window: bool = hour_f >= 18.5 or hour_f < 5.0
	_active_camp_raid_pressures.clear()

	for cid_v: Variant in _monster_camps.keys():
		var cid: String = str(cid_v)
		var camp: Dictionary = _monster_camps[cid] as Dictionary
		var st: String = str(camp.get("state", "calm_routine"))
		var timer_s: float = float(camp.get("state_timer_s", 0.0)) + dt
		camp["state_timer_s"] = timer_s

		if st == "horn_alarm_rally" and timer_s >= CAMP_ALARM_CHANNEL_SEC:
			camp["state"] = "coordinated_engage"
			camp["alert_level"] = 3
			camp["state_timer_s"] = 0.0
			st = "coordinated_engage"
			for m_v: Variant in (camp.get("roster", []) as Array):
				if m_v is Dictionary:
					(m_v as Dictionary)["intent"] = "point_and_taunt"
		elif st in ["curious_investigate", "victory_celebrate", "retreat_burrow", "coordinated_engage"] and timer_s >= CAMP_SEARCH_DECAY_SEC:
			camp["suspicion_01"] = maxf(0.0, float(camp.get("suspicion_01", 0.0)) - 0.35)
			if float(camp["suspicion_01"]) < 0.20:
				camp["state"] = "calm_routine"
				camp["alert_level"] = 0
				camp["alarm_propagated"] = false
				camp["bait_active"] = false
				camp["state_timer_s"] = 0.0
				st = "calm_routine"

		var sched: Dictionary = camp.get("day_night_schedule", {}) as Dictionary
		var base_intent: String = str(sched.get(phase_slot, "campfire_banter"))
		if is_raining and sched.has("weather_rain"):
			base_intent = str(sched.get("weather_storm" if weather_id == "storm" else "weather_rain", "cower_in_rain_shelter"))

		if st == "calm_routine" and str(camp.get("last_phase_slot", "")) != phase_slot:
			camp["last_phase_slot"] = phase_slot
			var roster: Array = camp.get("roster", []) as Array
			for idx: int in range(roster.size()):
				var m: Dictionary = roster[idx] as Dictionary
				if bool(m.get("distracted_by_bait", false)):
					continue
				var role: String = str(m.get("role", "grunt"))
				var is_sentry: bool = role in ["lookout", "horn_blower", "scout", "drummer"]
				var rust_step: Dictionary = evaluate_camp_member_ai(camp, m, {
					"hour": hour_f,
					"is_raining": is_raining,
					"is_rain_exposed": is_raining,
					"nearby_fire": true,
					"campfire_nearby": true,
					"has_lookout_post": is_sentry,
					"has_horn": is_sentry,
					"fatigue01": 0.85 if (is_sentry and phase_slot in ["midnight", "night"] and idx % 2 == 0) else 0.25,
				})
				if bool(rust_step.get("ok", false)):
					var r_intent: String = str(rust_step.get("intent", base_intent))
					m["intent"] = r_intent
					m["is_dozing"] = (r_intent == "sentry_doze_nod")
				else:
					m["intent"] = base_intent
					m["is_dozing"] = (base_intent == "sentry_doze_nod")

		var diurnal: String = str(camp.get("diurnal_type", "diurnal"))
		var raiding_now: bool = is_raid_window and (diurnal in ["nocturnal", "crepuscular"] or st in ["horn_alarm_rally", "coordinated_engage"]) and st != "retreat_burrow"
		camp["raid_pressure_active"] = raiding_now
		if raiding_now:
			var cp: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
			_active_camp_raid_pressures.append({
				"camp_id": cid,
				"archetype": str(camp.get("archetype", "")),
				"faction": str(camp.get("faction", "")),
				"center": cp,
				"alarm_radius_m": float(camp.get("alarm_radius_m", 46.0)),
				"state": st,
				"intensity_01": 0.85 if st == "coordinated_engage" else 0.45,
			})

	return {
		"camp_count": _monster_camps.size(),
		"phase_slot": phase_slot,
		"raid_pressure_count": _active_camp_raid_pressures.size(),
	}


func get_patrol_and_caravan_plan(corridor_id: String, atlas: Dictionary = {}, escort_strength: int = 1) -> Dictionary:
	var eff_atlas: Dictionary = atlas
	if eff_atlas.is_empty():
		var stream_svc: Variant = _peer(&"world_streaming")
		if stream_svc != null and stream_svc.has_method("wilderness_atlas"):
			eff_atlas = stream_svc.call("wilderness_atlas") as Dictionary
	var camp_list: Array = []
	for cv: Variant in _monster_camps.values():
		if cv is Dictionary:
			camp_list.append(cv)
	return CapitalInteriorAndPatrol.plan_caravan_route(corridor_id, eff_atlas, camp_list, escort_strength)


# ------------------------------------------------------------------------------
# M1-11 Service Contract API
# ------------------------------------------------------------------------------

func register_npc_schedule(npc_id: String, schedule: Dictionary) -> void:
	var clean: String = npc_id.strip_edges()
	if clean.is_empty():
		return
	_npc_schedules[clean] = schedule.duplicate(true)


func choose_dialogue_option(npc_id: String, option_id: String) -> Dictionary:
	var flag_key: String = "%s:%s" % [npc_id, option_id]
	_dialogue_flags[flag_key] = _last_tick
	if _context != null:
		_context.emit_domain_event(&"society.dialogue_chosen", {
			"npc_id": npc_id,
			"option_id": option_id,
		}, _last_tick)
	return {"ok": true, "npc_id": npc_id, "option_id": option_id, "flag_key": flag_key}


func execute_market_trade(item_id: String, qty: int, is_buy: bool, district_id: String = "") -> Dictionary:
	if item_id.strip_edges().is_empty() or qty <= 0:
		return {"ok": false, "reason": "invalid_trade_params"}
	var w: Variant = _world()
	if w != null and _station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("execute_trade"):
		return execute_world_market_trade(item_id, qty, is_buy, district_id)
	var unit_price: int = int(_market_prices.get(item_id, 10))
	_trade_count += 1
	var next_price: int = clampi(unit_price + (1 if is_buy else -1), 1, 10000)
	_market_prices[item_id] = next_price
	return {
		"ok": true,
		"item_id": item_id,
		"qty": qty,
		"is_buy": is_buy,
		"district_id": district_id,
		"unit_price": unit_price,
		"total_price": unit_price * qty,
		"new_unit_price": next_price,
	}


func get_society_summary() -> Dictionary:
	return {
		"npc_count": _npc_schedules.size(),
		"living_society_v2_active": is_living_society_v2_active(),
		"living_society_v2_npcs": _living_society_v2.get_npc_count() if is_living_society_v2_active() else 0,
		"living_society_v2_regional_npcs": _living_society_v2.get_regional_resident_count() if is_living_society_v2_active() else 0,
		"living_society_v2_total_named_npcs": _living_society_v2.get_total_named_npc_count() if is_living_society_v2_active() else 0,
		"npc_population_active": _npc_population_active,
		"npc_population_count": _npc_population_count,
		"dialogue_flag_count": _dialogue_flags.size(),
		"estate_level": _estate_level,
		"trade_count": _trade_count,
		"market_disruption_count": _market_disruptions.size(),
	}


# ------------------------------------------------------------------------------
# World Host Society, Station Craft Economy, Schedules & Dialogue Handlers
# ------------------------------------------------------------------------------

func init_station_economy() -> void:
	var w: Variant = _world()
	if w == null or not ResourceLoader.exists(TRACK_B8_STATION_ECONOMY_PATH):
		return
	var st_res: Resource = ResourceLoader.load(TRACK_B8_STATION_ECONOMY_PATH)
	if st_res is Script and (st_res as Script).can_instantiate():
		var st_inst: Variant = (st_res as Script).new()
		if st_inst is Node:
			_station_economy = st_inst as Node
			_station_economy.name = "SeedStationCraftEconomy"
			w.add_child(_station_economy)
			if _station_economy.has_method("populate_stations"):
				_station_economy.call("populate_stations", w._world_layout_cache)
			_using_track_b8_economy = true


func init_society_director() -> void:
	var w: Variant = _world()
	if w == null or not ResourceLoader.exists(TRACK_B9_SOCIETY_DIRECTOR_PATH):
		return
	var sc_res: Resource = ResourceLoader.load(TRACK_B9_SOCIETY_DIRECTOR_PATH)
	if not (sc_res is Script) or not (sc_res as Script).can_instantiate():
		return
	var sc_inst: Variant = (sc_res as Script).new()
	if not (sc_inst is Node):
		return
	_society_director = sc_inst as Node
	_society_director.name = "SeedSocietyDialogueDirector"
	w.add_child(_society_director)
	var q_svc: Variant = _peer(&"world_quest")
	if q_svc != null and _society_director.has_method("bind_quest_service"):
		_society_director.call("bind_quest_service", q_svc)
	build_npc_station_anchors()
	if _society_director.has_method("compute_npc_schedule_targets"):
		var sched: Variant = _society_director.call(
			"compute_npc_schedule_targets",
			float(w._world_minutes) / 60.0,
			str(w.WEATHER_MODES[w._weather_index]["id"]),
			_npc_station_anchors,
			w._last_sim_state
		)
		if sched is Dictionary:
			_npc_schedule_targets = sched as Dictionary
	_using_track_b9_society = true
	if is_living_society_v2_active():
		if w._subsystem_hub != null and is_instance_valid(w._subsystem_hub):
			if w._subsystem_hub.has_method("bind_living_society"):
				w._subsystem_hub.call("bind_living_society", _living_society_v2)
			var rust_hub: Variant = w._subsystem_hub.call("get_rust_hub_node") if w._subsystem_hub.has_method("get_rust_hub_node") else w._subsystem_hub
			if rust_hub is Node and is_instance_valid(rust_hub):
				_living_society_v2.bind_subsystem_hub(rust_hub as Node)
		if _settlement_node == null and ClassDB.class_exists(&"SeedSettlementNode") and ClassDB.can_instantiate(&"SeedSettlementNode"):
			var sn_inst: Variant = ClassDB.instantiate(&"SeedSettlementNode")
			if sn_inst is Node:
				_settlement_node = sn_inst as Node
				_settlement_node.name = "SeedSettlementNode"
				attach_owned_node(_settlement_node, _context.world_root if _context != null else w)
		_living_society_v2.register_world_settlement_hierarchy(
			_settlement_node,
			int(w._world_seed),
			_quality_to_settlement_code(str(w._quality_tier))
		)
	if not _npc_population_active and _npc_ecology != null and is_instance_valid(_npc_ecology):
		activate_npc_population_crowd(1000, {
			"world_seed": int(w._world_seed),
			"quality": str(w._quality_tier),
			"world_hours": float(w._world_minutes) / 60.0,
		})


func build_npc_station_anchors() -> void:
	var w: Variant = _world()
	_npc_station_anchors.clear()
	if w == null:
		return
	var spawns: Variant = w._world_layout_cache.get("district_spawns", {})
	if spawns is Dictionary:
		var sd: Dictionary = spawns as Dictionary
		if sd.has("market_plaza") and sd["market_plaza"] is Vector3:
			var mp: Vector3 = sd["market_plaza"] as Vector3
			_npc_station_anchors["market_plaza"] = mp
			_npc_station_anchors["tavern_hearth"] = mp + Vector3(-20.0, 0.0, 16.0)
	var raw_npcs: Variant = w._world_layout_cache.get("npc_stations", [])
	if raw_npcs is Array:
		for item: Variant in (raw_npcs as Array):
			if item is Dictionary:
				var nd: Dictionary = item as Dictionary
				var nid: String = str(nd.get("id", ""))
				var npos: Variant = nd.get("pos", null)
				if not nid.is_empty() and npos is Vector3:
					_npc_station_anchors[nid] = npos as Vector3


func step_society_schedules(delta: float) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var hour_f: float = float(w._world_minutes) / 60.0
	var w_id: String = str(w.WEATHER_MODES[w._weather_index]["id"])
	if is_living_society_v2_active():
		_living_society_v2.step_society(clampf(delta, 0.0, 0.1), hour_f, w_id)

	_camp_sim_accum += delta
	if _camp_sim_accum >= 0.25 and not _monster_camps.is_empty():
		step_monster_camps(_camp_sim_accum, hour_f, w_id)
		_camp_sim_accum = 0.0

	_current_weather_id = w_id.strip_edges().to_lower()
	if _npc_population_active and _npc_ecology != null and is_instance_valid(_npc_ecology):
		var cur_q: String = str(w._quality_tier)
		if cur_q != _npc_population_quality:
			set_npc_population_quality(cur_q)
		var pop: Node = _get_live_npc_population()
		if pop != null:
			pop.set("world_hours", hour_f)
			if pop.has_method("set_weather"):
				pop.call("set_weather", _current_weather_id)
			var dlg_open_pop: bool = w.hud != null and w.hud.is_npc_dialogue_open()
			var next_focus_id: String = str(_active_dialogue_npc.get("npc_id", "")) if dlg_open_pop else ""
			if next_focus_id != _last_pop_dialogue_focus_id:
				if not _last_pop_dialogue_focus_id.is_empty() and pop.has_method("clear_focus"):
					pop.call("clear_focus", _last_pop_dialogue_focus_id)
				_last_pop_dialogue_focus_id = ""
				if not next_focus_id.is_empty() and pop.has_method("set_focus"):
					if bool(pop.call("set_focus", next_focus_id, "dialogue")):
						_last_pop_dialogue_focus_id = next_focus_id
			if pop.has_method("set_station_context") and not _active_station_action.is_empty() and not next_focus_id.is_empty():
				pop.call("set_station_context", next_focus_id, _active_station_action)
				_npc_station_action_map[next_focus_id] = _active_station_action

	_region_proximity_accum += delta
	if w.player != null and is_instance_valid(w.player):
		var p_pos: Vector3 = w.player.global_position
		var moved_far: bool = not _last_proximity_pos.is_finite() or p_pos.distance_to(_last_proximity_pos) >= 48.0
		if _region_proximity_accum >= 1.0 or moved_far:
			_region_proximity_accum = 0.0
			_last_proximity_pos = p_pos
			if is_living_society_v2_active() and _living_society_v2.is_regional_world_active():
				_living_society_v2.update_region_proximity_tiers(p_pos)
			if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("update_biome_ecology_streaming"):
				_npc_ecology.call("update_biome_ecology_streaming", w._hydrator, p_pos, str(w._quality_tier))

	if _society_director == null or not is_instance_valid(_society_director):
		return
	_npc_schedule_accum += delta
	if _npc_schedule_accum >= 0.45 or _npc_schedule_targets.is_empty():
		_npc_schedule_accum = 0.0
		if _society_director.has_method("compute_npc_schedule_targets"):
			var sched: Variant = _society_director.call("compute_npc_schedule_targets", hour_f, w_id, _npc_station_anchors, w._last_sim_state)
			if sched is Dictionary:
				_npc_schedule_targets = sched as Dictionary
		if hour_f >= 19.0 and hour_f < 22.5 and _evening_rumors_day != int(w._world_day):
			_evening_rumors_day = int(w._world_day)
			if _society_director.has_method("propagate_evening_rumors"):
				_society_director.call("propagate_evening_rumors", hour_f, w_id)

	if _npc_ecology == null or not is_instance_valid(_npc_ecology) or not _npc_ecology.has_method("get_npcs"):
		return
	var npcs: Array = _npc_ecology.call("get_npcs") as Array
	var active_dlg_id: String = str(_active_dialogue_npc.get("npc_id", ""))
	var dlg_open: bool = w.hud != null and w.hud.is_npc_dialogue_open()
	for npc_raw: Variant in npcs:
		if not (npc_raw is Dictionary):
			continue
		var npc: Dictionary = npc_raw as Dictionary
		var n_node: Variant = npc.get("node", null)
		if not (n_node is Node3D) or not is_instance_valid(n_node):
			continue
		var raw_id: String = str(npc.get("id", ""))
		var cid: String = str(_society_director.call("resolve_npc_id", raw_id)) if _society_director.has_method("resolve_npc_id") else raw_id
		if dlg_open and (cid == active_dlg_id or raw_id == active_dlg_id):
			continue
		if not _npc_schedule_targets.has(cid):
			continue
		var t_rec: Dictionary = _npc_schedule_targets[cid] as Dictionary
		var tgt_pos: Vector3 = t_rec.get("target_pos", (n_node as Node3D).position) as Vector3
		var speed_mps: float = maxf(0.8, float(t_rec.get("move_speed", 1.85)))
		var cur_pos: Vector3 = (n_node as Node3D).position
		var diff_xz := Vector3(tgt_pos.x - cur_pos.x, 0.0, tgt_pos.z - cur_pos.z)
		var dist_xz: float = diff_xz.length()
		if dist_xz > 0.35 and dist_xz < 240.0:
			var step_d: float = minf(dist_xz, speed_mps * clampf(delta, 0.0, 0.1))
			var next_p: Vector3 = cur_pos + (diff_xz / dist_xz) * step_d
			if w._world_stream != null and is_instance_valid(w._world_stream) and w._world_stream.has_method("get_ground_height_at"):
				var gy: float = float(w._world_stream.call("get_ground_height_at", Vector2(next_p.x, next_p.z)))
				if absf(gy - tgt_pos.y) < 12.0:
					next_p.y = gy
				else:
					next_p.y = lerpf(cur_pos.y, tgt_pos.y, clampf(delta * 3.0, 0.0, 1.0))
			(n_node as Node3D).position = next_p
			npc["home_yaw"] = atan2(diff_xz.x, diff_xz.z)
		else:
			npc["home_yaw"] = float(t_rec.get("target_yaw", npc.get("home_yaw", 0.0)))


func open_world_station(station_type: String) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	if _station_economy == null or not is_instance_valid(_station_economy) or not _station_economy.has_method("open_station"):
		if w.hud != null:
			w.call("_refresh_hud_panels")
			w.hud.open_panel("inventory")
		return {"ok": false, "reason": "station_economy_unavailable"}

	var norm_st: String = map_station_kind(station_type)
	var sim_ctx: Dictionary = {
		"day": int(w._world_day),
		"weather": str(w.WEATHER_MODES[w._weather_index]["id"]),
	}
	var st_res: Dictionary = _station_economy.call("open_station", norm_st, _inventory, int(_inventory.get("copper", 0)), sim_ctx) as Dictionary
	if bool(st_res.get("ok", false)):
		_active_station_type = str(st_res.get("station_type", norm_st))
		_active_station_action = _station_type_to_action(_active_station_type)
		_last_station_payload = st_res.duplicate(true)
		w.call("_play_sfx", "ui_click")
		if w.hud != null:
			w.hud.update_station_panel(st_res, st_res.get("estate", {}) as Dictionary)
			w.call("_refresh_hud_panels")
			if _active_station_type == "market_ledger":
				w.hud.open_panel("workshop")
			else:
				w.hud.open_station_workshop(_last_station_payload)
			w.hud.show_toast("已开启工位: %s (副职 Lv.%d)" % [str(st_res.get("name_zh", _active_station_type)), int(st_res.get("profession_level", 1))], 2.0)
	return st_res


func execute_station_recipe(recipe_id: String) -> Dictionary:
	var w: Variant = _world()
	if w == null or _station_economy == null or not is_instance_valid(_station_economy) or not _station_economy.has_method("execute_recipe"):
		return {"ok": false, "reason": "station_economy_unavailable"}
	var coins_before: int = int(_inventory.get("copper", 0))
	var res: Dictionary = _station_economy.call("execute_recipe", recipe_id, _inventory, coins_before, w._runtime_node) as Dictionary
	if bool(res.get("ok", false)):
		_inventory["copper"] = int(res.get("coins", coins_before))
		var eff: Dictionary = res.get("effect", {}) as Dictionary
		if eff.has("weapon_bonus_pct"):
			w._weapon_bonus_pct = int(w._weapon_bonus_pct) + int(eff["weapon_bonus_pct"])
		var abuff: Dictionary = res.get("applied_buff", {}) as Dictionary
		if not abuff.is_empty():
			w.call("apply_player_buff",
				str(abuff.get("buff_id", "food_buff")),
				str(abuff.get("label_zh", abuff.get("buff_id", "餐饮增益"))),
				float(abuff.get("duration_s", 180.0)),
				Color(0.46, 0.88, 0.44, 1.0)
			)
		var craft_xp: int = int(res.get("xp_reward", res.get("profession_xp", 0)))
		if craft_xp > 0:
			_forward_rpg_sub_profession_xp(w, str(res.get("profession", "")), craft_xp)
		w.call("_play_sfx", "craft_anvil")
		if w.hud != null:
			var cam: Camera3D = w.player.camera if w.player != null else null
			var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
			w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+%d %s" % [int(res.get("output_qty", 1)), str(res.get("output_item", recipe_id))], Color(0.96, 0.88, 0.44, 1.0), 1.15, cam)
			w.hud.push_log("工位制作完成，获得 %s x%d。" % [str(res.get("output_item", recipe_id)), int(res.get("output_qty", 1))], "action")
			w.hud.show_toast("工位制作完成: %s (经验 +%d)" % [str(res.get("output_item", recipe_id)), int(res.get("profession_xp", 0))], 2.0)
		w.call("_update_environment_and_buffs", 0.0)
		w.call("_refresh_hud_panels")
	else:
		w.call("_play_sfx", "ui_error")
		if w.hud != null:
			w.hud.show_toast("制作未完成 (%s)" % str(res.get("reason", "材料不足")), 1.8)
	return res


func execute_world_market_trade(item_id: String, qty: int, is_buy: bool, district_id: String = "") -> Dictionary:
	var w: Variant = _world()
	if w == null or _station_economy == null or not is_instance_valid(_station_economy) or not _station_economy.has_method("execute_trade"):
		return {"ok": false, "reason": "station_economy_unavailable"}
	var dist: String = district_id if not district_id.is_empty() else str(w._active_district_id)
	var coins_before: int = int(_inventory.get("copper", 0))
	var res: Dictionary = _station_economy.call("execute_trade", item_id, qty, is_buy, _inventory, coins_before, w._runtime_node, dist) as Dictionary
	if bool(res.get("ok", false)):
		_trade_count += 1
		_inventory["copper"] = int(res.get("coins", coins_before))
		_forward_rpg_sub_profession_xp(w, "mercantile", maxi(6, qty * 4))
		w.call("_play_sfx", "coin_clink")
		if w.hud != null:
			w.hud.push_log("%s %s x%d，结余 %d 铜币。" % ["买入" if is_buy else "售出", item_id, qty, _inventory["copper"]], "action")
		w.call("_refresh_hud_panels")
	else:
		w.call("_play_sfx", "ui_error")
	return res


func upgrade_player_estate() -> Dictionary:
	var w: Variant = _world()
	if w == null or _station_economy == null or not is_instance_valid(_station_economy) or not _station_economy.has_method("upgrade_estate"):
		return {"ok": false, "reason": "station_economy_unavailable"}
	var coins_before: int = int(_inventory.get("copper", 0))
	var res: Dictionary = _station_economy.call("upgrade_estate", _inventory, coins_before, w._runtime_node) as Dictionary
	if bool(res.get("ok", false)):
		_estate_level = maxi(_estate_level + 1, int(res.get("estate_level", _estate_level + 1)))
		_inventory["copper"] = int(res.get("coins", coins_before))
		w.call("_play_sfx", "quest_chime")
		w.call("_refresh_hud_panels")
	else:
		w.call("_play_sfx", "ui_error")
	return res


func _forward_rpg_sub_profession_xp(w: Variant, station_profession: String, xp_delta: int) -> void:
	if w == null or xp_delta <= 0 or w._subsystem_hub == null or not is_instance_valid(w._subsystem_hub):
		return
	if not w._subsystem_hub.has_method("get_rpg_progression"):
		return
	var rpg: Variant = w._subsystem_hub.call("get_rpg_progression")
	if rpg == null or not is_instance_valid(rpg) or not rpg.has_method("award_sub_profession_xp"):
		return
	var sub_map: Dictionary = {
		"blacksmithing": "Blacksmith",
		"alchemy": "Alchemist",
		"cooking": "Chef",
		"mercantile": "Merchant",
	}
	var target_sub: String = str(sub_map.get(station_profession.strip_edges().to_lower(), ""))
	if not target_sub.is_empty() and rpg.has_method("select_sub_profession"):
		rpg.call("select_sub_profession", target_sub)
	rpg.call("award_sub_profession_xp", xp_delta)


func map_station_kind(raw_kind: String) -> String:
	var k: String = raw_kind.strip_edges().to_lower()
	match k:
		"forge", "forge_anvil", "forge_smithy", "copperanvil_forge", "anvil", "blacksmith":
			return "forge_anvil"
		"alchemy", "alchemy_bench", "workbench", "alchemical":
			return "alchemy_bench"
		"cooking", "cooking_hearth", "tavern", "hearth", "kitchen":
			return "cooking_hearth"
		_:
			return "market_ledger"


func build_society_world_ctx(extra: Dictionary = {}) -> Dictionary:
	var w: Variant = _world()
	var ctx: Dictionary = {
		"hour": float(w._world_minutes) / 60.0 if w != null else 9.5,
		"day": int(w._world_day) if w != null else 1,
		"weather": str(w.WEATHER_MODES[w._weather_index]["id"]) if w != null else "clear",
		"district": str(w._active_district_id) if w != null else "hydro_mill",
		"player_inventory": _inventory,
	}
	for k: Variant in extra.keys():
		ctx[k] = extra[k]
	return ctx


func open_dialogue_for_npc_meta(npc_id: String, kind: String, label: String) -> void:
	var w: Variant = _world()
	if w == null:
		return
	if _society_director != null and is_instance_valid(_society_director) and _society_director.has_method("open_dialogue"):
		var lookup_id: String = npc_id
		if lookup_id == "npc_miller_gareth":
			lookup_id = "npc_mill_overseer_tomas"
		elif lookup_id == "npc_harbor_vance":
			lookup_id = "npc_harbor_merchant_selene"
		elif lookup_id == "npc_citadel_warden":
			lookup_id = "npc_guard_citadel_03"
		var soc_id: String = str(_society_director.call("resolve_npc_id", lookup_id))
		var soc_dlg: Dictionary = _society_director.call("open_dialogue", soc_id, build_society_world_ctx()) as Dictionary
		if bool(soc_dlg.get("ok", false)):
			var raw_choices: Array = (soc_dlg.get("choices", []) as Array).duplicate(true)
			var greeting_txt: String = str(soc_dlg.get("greeting_zh", ""))
			if str(soc_dlg.get("npc_id", soc_id)) == "npc_mill_overseer_tomas":
				var ms: Dictionary = w.call("_sync_mill_state_from_rust") as Dictionary
				var m_stage: int = int(ms.get("quest_stage", 0))
				var m_sacks: int = int(ms.get("flour_sacks", 0))
				var m_trough: float = float(ms.get("trough_liters", 0.0))
				if m_stage == 0:
					greeting_txt = "磨坊总监托马斯: 渠道主闸正关着，水轮已停转。你若愿接下磨坊工单，开启水闸磨出 2 袋精磨面粉，再用橡木水桶往蓝石石槽注入 10 升清水，我按工会行规付你 120 铜币。"
					raw_choices.push_front({"id": "mill_accept", "label": "承接水磨坊工单 (磨粉 2 袋 + 注槽 10 L)"})
				elif m_stage == 1:
					greeting_txt = "磨坊总监托马斯: 工单正在进行中——当前精磨面粉 %d / 2 袋，蓝石石槽 %.1f / 10.0 升。需双项达标后方能签发结算凭据。" % [m_sacks, m_trough]
					raw_choices.push_front({"id": "mill_settle", "label": "核验交付进度 (面粉 %d/2 | 石槽 %.1f/10.0 L)" % [m_sacks, m_trough]})
				elif m_stage == 2:
					greeting_txt = "磨坊总监托马斯: 干得漂亮！主水轮做功充足，精磨面粉 %d 袋与蓝石石槽 %.1f 升清水皆已验讫，现在即可核销工单领取赏金。" % [m_sacks, m_trough]
					raw_choices.push_front({"id": "mill_settle", "label": "交付 2 袋精磨面粉并结算 (+120 铜币 / +150 XP)"})
				else:
					greeting_txt = "磨坊总监托马斯: 本批水磨坊工单已由工会账本核销入册，主水轮运转平稳。欢迎随时在工坊烘烤热麦饼或巡游港湾。"
			var soc_payload: Dictionary = {
				"ok": true,
				"kind": "npc",
				"npc_id": str(soc_dlg.get("npc_id", soc_id)),
				"name_zh": str(soc_dlg.get("name_zh", label)),
				"role": str(soc_dlg.get("role", kind.replace("npc_", ""))),
				"dialogue_line": greeting_txt,
				"choices": raw_choices,
				"faction_zh": str(soc_dlg.get("faction_zh", "")),
				"faction_tier_zh": str(soc_dlg.get("faction_tier_zh", "")),
				"shift_label_zh": str(soc_dlg.get("shift_label_zh", "")),
				"featured_rumor": soc_dlg.get("featured_rumor", {}),
				"society_driven": true,
			}
			_active_dialogue_npc = soc_payload.duplicate(true)
			w.call("_play_sfx", "ui_click")
			if w.hud != null:
				w.hud.open_npc_dialogue(soc_payload)
				w.hud.push_log(str(soc_payload["dialogue_line"]), "dialogue")
			w.call("submit_runtime_command", "interact_object", {
				"object_id": "door_millhouse_main",
				"npc_id": str(soc_payload["npc_id"]),
				"role": str(soc_payload["role"]),
			})
			return

	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("interact_nearest"):
		var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
		var res: Variant = _npc_ecology.call("interact_nearest", p_pos, w.call("_get_player_forward"), 5.5)
		if res is Dictionary and bool((res as Dictionary).get("ok", false)) and str((res as Dictionary).get("kind", "")) == "npc":
			w.call("_present_ecology_interaction", res as Dictionary)
			return

	var role: String = kind.replace("npc_", "")
	var fallback_line: String = "%s: 欢迎来到烬冠王城, 按 1/2/3 可直接交流、接取委托或交易补给。" % label
	match kind:
		"npc_miller":
			fallback_line = "水磨坊主加雷斯: 保持水闸开启让水车做功研磨面粉, 切 [2] 橡木水桶可接瀑布水倒入石槽!"
		"npc_harbor":
			fallback_line = "港务官万斯: 顺着主阶梯一路向上就是下城集市、公会台地与烬冠王城穹顶。"
		"npc_blacksmith", "blacksmith_npc":
			fallback_line = "铜砧铁匠布伦: 按 4 或 I 可在铁砧用铁锭与水样给晨曦长剑淬火增伤!"
		"npc_warden":
			fallback_line = "王城守望官: 此处俯瞰整座港湾水力城邦, 按 F2 可实时切换画质档位对比远景。"

	var payload: Dictionary = {
		"ok": true,
		"kind": "npc",
		"npc_id": npc_id,
		"name_zh": label,
		"role": role,
		"dialogue_line": fallback_line,
		"quest": {"id": "q_hydro_mill", "title": "重启水磨坊水轮", "reward_gold": 40},
		"trade_offers": [{"item_id": "hearth_bread", "name_zh": "热麦饼", "price_gold": 10}],
		"craft_recipes": [{"recipe_id": "quenched_blade", "name_zh": "水淬长剑开刃", "cost_gold": 0}] if kind.contains("blacksmith") else [],
	}
	w.call("_present_ecology_interaction", payload)


func choose_society_dialogue_option(npc_id: String, option_id: String, extra_ctx: Dictionary = {}) -> Dictionary:
	var w: Variant = _world()
	if w == null or _society_director == null or not is_instance_valid(_society_director) or not _society_director.has_method("choose_option"):
		return {"ok": false, "reason": "society_director_unavailable"}
	var res: Dictionary = _society_director.call("choose_option", npc_id, option_id, build_society_world_ctx(extra_ctx), w._runtime_node) as Dictionary
	if bool(res.get("ok", false)):
		choose_dialogue_option(npc_id, option_id)
		handle_society_dialogue_result(res)
	return res


func sync_society_director_quests() -> void:
	if _society_director != null and is_instance_valid(_society_director) and _society_director.has_method("sync_npc_quests_from_quest_service"):
		_society_director.call("sync_npc_quests_from_quest_service")


func handle_society_dialogue_result(res: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var trigger: String = str(res.get("trigger", "none"))
	var resp_zh: String = str(res.get("response_zh", ""))
	var rewards: Dictionary = res.get("rewards", {}) as Dictionary
	var cam: Camera3D = w.player.camera if w.player != null else null
	var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO

	var gold_delta: int = int(rewards.get("gold", 0))
	var already_credited: bool = bool(rewards.get("world_gold_already_credited", false))
	if gold_delta > 0:
		if not already_credited:
			_inventory["copper"] = int(_inventory.get("copper", 0)) + gold_delta
		w.call("_play_sfx", "coin_clink", p_pos)
		if w.hud != null:
			w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+%dg" % gold_delta, Color(1.0, 0.88, 0.34, 1.0), 1.25, cam)

	if w.hud != null and not resp_zh.is_empty():
		w.hud.push_log(resp_zh, "dialogue")

	match trigger:
		"open_station":
			var st_info: Dictionary = rewards.get("station", {}) as Dictionary
			var st_kind: String = str(st_info.get("station_kind", "market_ledger"))
			if w.hud != null:
				w.hud.close_npc_dialogue()
			open_world_station(st_kind)
		"accept_quest":
			w.call("_play_sfx", "quest_chime")
			var qrec: Dictionary = rewards.get("quest", {}) as Dictionary
			var qid: String = str(qrec.get("quest_id", ""))
			if not qid.is_empty():
				var exists: bool = false
				for q: Dictionary in w._quests:
					if str(q.get("id", "")) == qid:
						exists = true
						break
				if not exists:
					w._quests.append({
						"id": qid,
						"title": str(qrec.get("title_zh", qid)),
						"detail": str(qrec.get("objective_zh", "")),
						"completed": false,
					})
			if w.hud != null:
				w.hud.show_toast("承接委托: %s" % str(qrec.get("title_zh", qid)), 2.2)
				w.hud.update_npc_dialogue_response(resp_zh, res.get("next_choices", []) as Array)
		"complete_quest":
			var qrec_c: Dictionary = rewards.get("quest", {}) as Dictionary
			var qid_c: String = str(qrec_c.get("quest_id", ""))
			if qid_c == "q_hydro_mill":
				var settle_try: Dictionary = w.call("mill_settle_contract") as Dictionary
				if bool(settle_try.get("ok", false)) and w.hud != null:
					w.hud.close_npc_dialogue()
			else:
				w.call("_play_sfx", "quest_chime")
				if not qid_c.is_empty():
					w.call("_complete_quest", qid_c)
				if w.hud != null:
					w.hud.show_toast("委托完成: %s" % str(qrec_c.get("title_zh", "")), 2.4)
					w.hud.close_npc_dialogue()
		"fail_quest":
			var qrec_f: Dictionary = rewards.get("quest", {}) as Dictionary
			w.call("_play_sfx", "ui_error")
			if w.hud != null:
				w.hud.show_toast("委托失利: %s" % str(qrec_f.get("title_zh", "")), 2.4)
				w.hud.update_npc_dialogue_response(resp_zh, res.get("next_choices", []) as Array)
		"advance_quest":
			w.call("_play_sfx", "quest_chime")
			if w.hud != null:
				w.hud.update_npc_dialogue_response(resp_zh, res.get("next_choices", []) as Array)
		"grant_evolution_name":
			w.call("_play_sfx", "evolution_fanfare")
			var evo: Dictionary = rewards.get("evolution_receipt", {}) as Dictionary
			var aname: String = str(evo.get("assigned_name", "真名演化"))
			if w.hud != null:
				w.hud.spawn_world_popup(p_pos + Vector3(0.0, 2.0, 0.0), "TRUE NAME: %s!" % aname, Color(1.0, 0.86, 0.28, 1.0), 1.45, cam)
				w.hud.show_toast("真名授名仪式完成: 赐名「%s」!" % aname, 2.8)
				w.hud.update_npc_dialogue_response(resp_zh, res.get("next_choices", []) as Array)
		"close":
			w.call("_play_sfx", "ui_click")
			if w.hud != null:
				w.hud.close_npc_dialogue()
		_:
			w.call("_play_sfx", "ui_click")
			if w.hud != null:
				w.hud.update_npc_dialogue_response(resp_zh, res.get("next_choices", []) as Array)
	w.call("_refresh_hud_panels")


func on_hud_dialogue_choice(choice_id: String, npc_ctx: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var speaker: String = str(npc_ctx.get("name_zh", "居民"))
	var cam: Camera3D = w.player.camera if w.player != null else null
	var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO

	if choice_id == "mill_accept":
		var ares: Dictionary = w.call("mill_accept_contract") as Dictionary
		if w.hud != null:
			if bool(ares.get("ok", false)):
				w.hud.close_npc_dialogue()
			else:
				w.hud.show_toast("无法重复承接工单 (%s)" % str(ares.get("reason", "rejected")), 1.8)
		return
	if choice_id == "mill_settle":
		var sres_mill: Dictionary = w.call("mill_settle_contract") as Dictionary
		if w.hud != null:
			if bool(sres_mill.get("ok", false)):
				w.hud.close_npc_dialogue()
			else:
				var ms_err: Dictionary = w.call("_sync_mill_state_from_rust") as Dictionary
				w.hud.update_npc_dialogue_response(
					"磨坊总监托马斯: 尚未满足结算条件 (%s)——当前面粉 %d/2 袋，蓝石石槽 %.1f/10.0 L。" % [
						str(sres_mill.get("reason", "not_ready")),
						int(ms_err.get("flour_sacks", 0)),
						float(ms_err.get("trough_liters", 0.0)),
					],
					[{"id": "close", "label": "继续前往水磨坊作业"}]
				)
		return

	if bool(npc_ctx.get("society_driven", false)) and _society_director != null and is_instance_valid(_society_director):
		var nid: String = str(npc_ctx.get("npc_id", ""))
		var sres: Dictionary = choose_society_dialogue_option(nid, choice_id)
		if bool(sres.get("ok", false)):
			return

	match choice_id:
		"talk":
			if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("interact_nearest"):
				var next_res: Variant = _npc_ecology.call("interact_nearest", p_pos, w.call("_get_player_forward"), 5.5)
				if next_res is Dictionary and bool((next_res as Dictionary).get("ok", false)) and str((next_res as Dictionary).get("kind", "")) == "npc":
					w.hud.open_npc_dialogue(next_res as Dictionary)
					w.hud.push_log(str((next_res as Dictionary).get("dialogue_line", "")), "dialogue")
					return
			if w.hud != null:
				w.hud.show_toast("%s 点头致意, 继续忙碌手中的活计。" % speaker, 1.8)
				w.hud.close_npc_dialogue()
		"quest":
			var ms_q: Dictionary = w.call("_sync_mill_state_from_rust") as Dictionary
			var stage_q: int = int(ms_q.get("quest_stage", 0))
			if stage_q == 0:
				w.call("mill_accept_contract")
				if w.hud != null:
					w.hud.close_npc_dialogue()
			else:
				var try_settle: Dictionary = w.call("mill_settle_contract") as Dictionary
				if bool(try_settle.get("ok", false)) and w.hud != null:
					w.hud.close_npc_dialogue()
			w.call("_refresh_hud_panels")
		"trade":
			var sacks: int = int(_inventory.get("flour_sacks", 0))
			if sacks > 0:
				_inventory["flour_sacks"] = sacks - 1
				_inventory["copper"] = int(_inventory.get("copper", 0)) + 25
				var rust_item: String = "milled_flour" if _rust_milled_flour_qty > 0 else "wheat_grain"
				if _rust_milled_flour_qty > 0:
					_rust_milled_flour_qty -= 1
				w.call("submit_runtime_command", "trade_sell", {
					"item_id": rust_item,
					"quantity": 1,
					"unit_price_copper": 25,
				})
				if w.hud != null:
					w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+25g", Color(1.0, 0.88, 0.34, 1.0), 1.2, cam)
					w.hud.show_toast("与 %s 交易完成: 售出精磨面粉 +25 铜币!" % speaker, 2.0)
			else:
				_inventory["water_vials"] = int(_inventory.get("water_vials", 0)) + 1
				if w.hud != null:
					w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+1 Water Vial", Color(0.40, 0.84, 1.0, 1.0), 1.1, cam)
					w.hud.show_toast("从 %s 获赠补给: 净水瓶 +1!" % speaker, 1.8)
			if w.hud != null:
				w.hud.close_npc_dialogue()
			w.call("_refresh_hud_panels")
		"craft":
			if w.hud != null:
				w.hud.close_npc_dialogue()
				w.call("_refresh_hud_panels")
				w.hud.open_panel("inventory")


func on_hud_craft_requested(recipe_id: String) -> void:
	var w: Variant = _world()
	if w == null:
		return
	if w.hud != null and w.hud.is_station_workshop_open():
		for recipe: Dictionary in _last_station_payload.get("recipes", []):
			if recipe.get("recipe_id") == recipe_id and _last_station_payload.get("station_type") == _active_station_type:
				w.hud.show_station_craft_result(execute_station_recipe(recipe_id))
				return
		w.hud.show_station_craft_result({"ok": false, "reason": "recipe_not_at_station"})
		return
	var cam: Camera3D = w.player.camera if w.player != null else null
	var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
	if recipe_id != "hearth_bread" and recipe_id != "quenched_blade" and recipe_id != "ember_lantern":
		if _station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("execute_recipe"):
			execute_station_recipe(recipe_id)
			return
	match recipe_id:
		"hearth_bread":
			if int(_inventory.get("flour_sacks", 0)) >= 1 and int(_inventory.get("water_vials", 0)) >= 1:
				_inventory["flour_sacks"] = int(_inventory["flour_sacks"]) - 1
				_inventory["water_vials"] = int(_inventory["water_vials"]) - 1
				_inventory["hearth_bread"] = int(_inventory.get("hearth_bread", 0)) + 1
				if w.player != null:
					w.player.restore_vitals(35.0, 35.0)
				w.call("apply_player_buff", "well_fed", "Well-Fed", 120.0, Color(0.42, 0.86, 0.44, 1.0))
				w.call("_play_sfx", "craft_anvil", p_pos)
				w.call("submit_runtime_command", "craft_item", {
					"output_item": "hearth_bread",
					"output_qty": 1,
					"required_power_j": 0,
				})
				if w.hud != null:
					w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+1 Hearth Bread | Well-Fed!", Color(0.56, 0.96, 0.52, 1.0), 1.1, cam)
					w.hud.show_toast("烘烤麦饼成功: 生命与精力 +35, 获得 Well-Fed 增益!")
					w.hud.push_log("烘烤麦饼成功: 生命与精力 +35, 获得 Well-Fed 增益!", "action")
			else:
				w.call("_play_sfx", "ui_error", p_pos)
				if w.hud != null:
					w.hud.show_toast("材料不足: 需要精磨面粉 x1 + 净水瓶 x1")
		"quenched_blade":
			if int(_inventory.get("iron_ingots", 0)) >= 1 and int(_inventory.get("water_vials", 0)) >= 1:
				_inventory["iron_ingots"] = int(_inventory["iron_ingots"]) - 1
				_inventory["water_vials"] = int(_inventory["water_vials"]) - 1
				w._weapon_bonus_pct = int(w._weapon_bonus_pct) + 20
				w.call("apply_player_buff", "blade_quenched", "Blade Quenched +%d%%" % int(w._weapon_bonus_pct), -1.0, Color(0.96, 0.78, 0.28, 1.0))
				w.call("_play_sfx", "craft_anvil", p_pos)
				w.call("submit_runtime_command", "craft_item", {
					"output_item": "quenched_blade",
					"output_qty": 1,
					"required_power_j": 0,
				})
				if w.hud != null:
					w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "Blade Quenched +%d%%!" % int(w._weapon_bonus_pct), Color(1.0, 0.86, 0.34, 1.0), 1.15, cam)
					w.hud.show_toast("淬火锻刃成功: 晨曦长剑威力 +%d%%!" % int(w._weapon_bonus_pct))
					w.hud.push_log("淬火锻刃成功: 晨曦长剑威力 +%d%%!" % int(w._weapon_bonus_pct), "action")
			else:
				w.call("_play_sfx", "ui_error", p_pos)
				if w.hud != null:
					w.hud.show_toast("材料不足: 需要铁锭 x1 + 净水瓶 x1")
		"ember_lantern":
			if int(_inventory.get("ember_shards", 0)) >= 1 and int(_inventory.get("iron_ingots", 0)) >= 1:
				_inventory["ember_shards"] = int(_inventory["ember_shards"]) - 1
				_inventory["iron_ingots"] = int(_inventory["iron_ingots"]) - 1
				_inventory["copper"] = int(_inventory.get("copper", 0)) + 30
				w.call("_play_sfx", "coin_clink", p_pos)
				w.call("submit_runtime_command", "craft_item", {
					"output_item": "ember_lantern",
					"output_qty": 1,
					"required_power_j": 0,
				})
				if w.hud != null:
					w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.8, 0.0), "+30g", Color(1.0, 0.88, 0.34, 1.0), 1.15, cam)
					w.hud.show_toast("制成烬火提灯并售出: 获得 +30 铜币!")
					w.hud.push_log("制成烬火提灯并售出: 获得 +30 铜币!", "action")
			else:
				w.call("_play_sfx", "ui_error", p_pos)
				if w.hud != null:
					w.hud.show_toast("材料不足: 需要余烬结晶 x1 + 铁锭 x1")
	w.call("_refresh_hud_panels")


func cleanup_society_runtime() -> void:
	if _living_society_v2 != null and is_instance_valid(_living_society_v2):
		if _living_society_v2.caravan_arrived.is_connected(_on_living_caravan_arrived):
			_living_society_v2.caravan_arrived.disconnect(_on_living_caravan_arrived)
		if _living_society_v2.regional_caravan_disrupted.is_connected(_on_regional_caravan_disrupted):
			_living_society_v2.regional_caravan_disrupted.disconnect(_on_regional_caravan_disrupted)
		if _living_society_v2.rumor_propagated.is_connected(_on_living_rumor_propagated):
			_living_society_v2.rumor_propagated.disconnect(_on_living_rumor_propagated)
		_living_society_v2.cleanup()
	_living_society_v2 = null
	_settlement_node = null
	if _owns_rust_npc_agent and _rust_npc_agent != null and is_instance_valid(_rust_npc_agent):
		if _rust_npc_agent.get_parent() != null:
			_rust_npc_agent.get_parent().remove_child(_rust_npc_agent)
		_rust_npc_agent.free()
	_rust_npc_agent = null
	_owns_rust_npc_agent = false
	_npc_population_active = false
	_npc_population_count = 0
	_region_proximity_accum = 0.0
	_last_proximity_pos = Vector3(INF, INF, INF)
	_current_weather_id = "clear"
	_last_pop_dialogue_focus_id = ""
	_active_station_action = ""
	_npc_station_action_map.clear()
	if _station_economy != null and is_instance_valid(_station_economy) and _station_economy.has_method("clear_stations"):
		_station_economy.call("clear_stations")
	if _society_director != null and is_instance_valid(_society_director) and _society_director.has_method("clear_director"):
		_society_director.call("clear_director")
	if _npc_ecology != null and is_instance_valid(_npc_ecology):
		if _npc_ecology.has_method("clear_npc_population"):
			_npc_ecology.call("clear_npc_population")
		if _npc_ecology.has_method("clear_actors"):
			_npc_ecology.call("clear_actors")
	_active_dialogue_npc.clear()
	_npc_station_anchors.clear()
	_npc_schedule_targets.clear()
	_last_station_payload.clear()
	_last_society_factions.clear()
	_last_society_rumors.clear()
	_monster_camps.clear()
	_active_camp_raid_pressures.clear()
	_camp_sim_accum = 0.0


func _on_living_caravan_arrived(caravan_id: String, destination_district: String, trip_count: int) -> void:
	# Relieve active supply disruptions at the destination when a trade caravan delivers cargo.
	var cleared_keys: Array[String] = []
	for dk_v: Variant in _market_disruptions.keys():
		var dk: String = str(dk_v)
		var rec: Dictionary = _market_disruptions[dk] as Dictionary
		if str(rec.get("region_id", "")) == destination_district:
			var next_bps: int = int(rec.get("price_bps", 0)) - 1000
			if next_bps <= 0:
				cleared_keys.append(dk)
			else:
				rec["price_bps"] = next_bps
	for ck: String in cleared_keys:
		_market_disruptions.erase(ck)
	if _context != null:
		_context.emit_domain_event(&"society.caravan_arrived", {
			"caravan_id": caravan_id,
			"destination_district": destination_district,
			"trip_count": trip_count,
			"disruptions_relieved": cleared_keys.size(),
		}, _last_tick)


func _on_regional_caravan_disrupted(corridor_id: String, reason: String, region_id: String) -> void:
	if _context != null:
		_context.emit_domain_event(&"society.caravan_disrupted", {
			"corridor_id": corridor_id,
			"reason": reason,
			"region_id": region_id,
		}, _last_tick)


func _on_living_rumor_propagated(from_npc: String, to_npc: String, event_id: String, confidence: float) -> void:
	if _context != null:
		_context.emit_domain_event(&"society.rumor_propagated", {
			"from_npc": from_npc,
			"to_npc": to_npc,
			"event_id": event_id,
			"confidence": snappedf(confidence, 0.001),
		}, _last_tick)


# ------------------------------------------------------------------------------
# Unified Service Lifecycle
# ------------------------------------------------------------------------------

func _on_configure(context: WorldContext) -> Error:
	_npc_schedules.clear()
	_dialogue_flags.clear()
	_market_disruptions.clear()
	_market_prices = {
		"grain_sack": 12,
		"iron_ingot": 28,
		"timber_plank": 8,
	}
	_estate_level = 1
	_trade_count = 0

	if context.world_root != null and is_instance_valid(context.world_root):
		_living_society_v2 = LivingSocietyV2.new()
		_living_society_v2.name = "SeedLivingSocietyV2"
		attach_owned_node(_living_society_v2, context.world_root)
		_living_society_v2.initialize(null, null)
		if not _living_society_v2.caravan_arrived.is_connected(_on_living_caravan_arrived):
			_living_society_v2.caravan_arrived.connect(_on_living_caravan_arrived)
		if not _living_society_v2.regional_caravan_disrupted.is_connected(_on_regional_caravan_disrupted):
			_living_society_v2.regional_caravan_disrupted.connect(_on_regional_caravan_disrupted)
		if not _living_society_v2.rumor_propagated.is_connected(_on_living_rumor_propagated):
			_living_society_v2.rumor_propagated.connect(_on_living_rumor_propagated)
	return OK


func _on_tick_simulation(tick: int) -> void:
	for npc_id: String in _npc_schedules.keys():
		var rec: Dictionary = _npc_schedules[npc_id] as Dictionary
		rec["last_tick"] = tick
	if is_living_society_v2_active() and _world() == null:
		var dt_s: float = 1.0 / float(maxi(1, _context.fixed_tick_rate_hz if _context != null else 20))
		var clock_svc: Variant = _peer(&"world_clock")
		var hour_f: float = float(clock_svc.call("get_world_hour")) if (clock_svc != null and clock_svc.has_method("get_world_hour")) else 9.5
		_living_society_v2.step_society(dt_s, hour_f, "clear")
		if not _monster_camps.is_empty():
			step_monster_camps(dt_s, hour_f, "clear")


func _on_capture_state() -> Dictionary:
	var out: Dictionary = {
		"npc_schedules": _npc_schedules.duplicate(true),
		"dialogue_flags": _dialogue_flags.duplicate(true),
		"market_prices": _market_prices.duplicate(true),
		"estate_level": _estate_level,
		"trade_count": _trade_count,
		"market_disruptions": _market_disruptions.duplicate(true),
	}
	if is_living_society_v2_active():
		out["living_society_v2"] = _living_society_v2.capture_society_state()
	if _npc_population_active and _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("export_npc_population"):
		var pop_snap: Variant = _npc_ecology.call("export_npc_population")
		if pop_snap is Dictionary and not (pop_snap as Dictionary).is_empty():
			out["npc_population"] = (pop_snap as Dictionary).duplicate(true)
	if not _monster_camps.is_empty():
		out["monster_camps"] = _monster_camps.duplicate(true)
	return out


func _on_restore_state(data: Dictionary) -> Error:
	_npc_schedules = (data.get("npc_schedules", {}) as Dictionary).duplicate(true)
	_dialogue_flags = (data.get("dialogue_flags", {}) as Dictionary).duplicate(true)
	_market_prices = (data.get("market_prices", {}) as Dictionary).duplicate(true)
	_estate_level = maxi(1, int(data.get("estate_level", 1)))
	_trade_count = maxi(0, int(data.get("trade_count", 0)))
	_market_disruptions = (data.get("market_disruptions", {}) as Dictionary).duplicate(true)
	var ls_v: Variant = data.get("living_society_v2", null)
	if is_living_society_v2_active() and ls_v is Dictionary and not (ls_v as Dictionary).is_empty():
		if not _living_society_v2.restore_society_state(ls_v as Dictionary):
			return ERR_INVALID_DATA
	var pop_v: Variant = data.get("npc_population", null)
	if pop_v is Dictionary and not (pop_v as Dictionary).is_empty() and _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("restore_npc_population"):
		if bool(_npc_ecology.call("restore_npc_population", pop_v as Dictionary)):
			_npc_population_active = true
			_npc_population_count = int((pop_v as Dictionary).get("count", _npc_population_count))
	var camps_v: Variant = data.get("monster_camps", null)
	if camps_v is Dictionary:
		_monster_camps = (camps_v as Dictionary).duplicate(true)
	return OK


func _on_shutdown() -> void:
	cleanup_society_runtime()

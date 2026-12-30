class_name WorldSocietyService
extends "res://scripts/world_services/world_service_base.gd"

## Service 5/11: NPC daily schedules, living society v2 (M3-04 SeedLivingSocietyV2),
## living society dialogue choices, regional economy & market disruption hooks (M3-11),
## crafting stations, inventory, and player estate progression.

const LivingSocietyV2 = preload("res://scripts/seed_living_society_v2.gd")
const CapitalInteriorAndPatrol = preload("res://scripts/seed_capital_interior_and_patrol.gd")
const NpcSchedule = preload("res://scripts/npc_population/npc_schedule.gd")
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
var _last_pop_weather_id: String = ""
var _last_pop_dialogue_focus_id: String = ""
var _active_station_action: String = ""
var _npc_station_action_map: Dictionary = {}
var _tracked_quest_id: String = ""
var _quest_objective_progress: Dictionary = {} # quest_id -> {kind, count, target, objective_complete, advance_event, advance_target, base_detail, completed}
var _last_observed_district_id: String = ""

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
var _guard_intercept_accum: float = 0.0
var _last_guard_intercept_plan: Dictionary = {}
var _last_civic_cluster_actions: Dictionary = {}
var _town_crowd_sim_accum: float = 0.0
var _last_town_crowd_snapshots: Dictionary = {} # settlement_id -> Dictionary
var _last_caravan_convoy_layouts: Dictionary = {} # corridor_id -> Dictionary
var _active_world_events: Array = [] # ActiveWorldEvent dictionaries
var _world_event_cooldowns: Dictionary = {} # kind_str -> remaining_s (float)
var _world_event_war_alert: String = "peace"
var _last_world_event_decision: Dictionary = {}
var _last_world_event_tick: Dictionary = {}
var _current_sub_biome_id: String = "dawncrest_alluvial_farmland"
var _world_event_sim_accum: float = 0.0
var _env_hazard_eval_accum: float = 0.0
var _last_env_hazard_report: Dictionary = {}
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


func notify_world_disturbance(
	world_pos: Vector3,
	kind: String = "combat",
	radius_m: float = 28.0,
	duration_s: float = 12.0
) -> Dictionary:
	var clean_kind: String = kind.strip_edges().to_lower()
	if clean_kind.is_empty():
		clean_kind = "combat"
	var safe_r: float = clampf(radius_m, 4.0, 250.0)
	var safe_dur: float = clampf(duration_s, 1.0, 180.0)
	var pop: Node = _get_live_npc_population()
	var society_res: Dictionary = {}
	var society_pop_same: bool = false
	if is_living_society_v2_active():
		var bound_pop: Variant = _living_society_v2.get("_population")
		var bound_obj: Object = bound_pop.get_ref() if bound_pop is WeakRef else null
		if bound_obj == pop and pop != null:
			society_pop_same = true
		society_res = _living_society_v2.notify_world_disturbance(world_pos, clean_kind, safe_r, safe_dur)
	var pop_res: Dictionary = {}
	if pop != null and pop.has_method("notify_world_disturbance") and not society_pop_same:
		pop_res = pop.call("notify_world_disturbance", world_pos, clean_kind, safe_r, safe_dur) as Dictionary
	var pop_affected: int = int(society_res.get("population_affected", 0)) if society_pop_same else int(pop_res.get("affected_count", 0))
	var civilians_fleeing: int = int(society_res.get("civilians_fleeing", 0)) + (
		0 if society_pop_same else int(pop_res.get("civilians_fleeing", 0)) + int(pop_res.get("civilians_cowering", 0))
	)
	var guards_converging: int = int(society_res.get("guards_converging", 0)) + (
		0 if society_pop_same else int(pop_res.get("guards_converging", 0)) + int(pop_res.get("guards_engaging", 0))
	)
	return {
		"ok": bool(society_res.get("ok", false)) or bool(pop_res.get("ok", false)),
		"kind": clean_kind,
		"world_pos": world_pos,
		"radius_m": safe_r,
		"duration_s": safe_dur,
		"population_affected": pop_affected,
		"civilians_fleeing": civilians_fleeing,
		"guards_converging": guards_converging,
	}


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
	var clean: String = flag_id.strip_edges()
	if not clean.is_empty():
		_dialogue_flags[clean] = enabled
	if is_living_society_v2_active():
		return _living_society_v2.on_quest_flag_changed(clean, enabled)
	return not clean.is_empty()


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
		"village": Vector3(920.0, 22.0, 340.0),
		"frontier_outpost": Vector3(-1640.0, 64.0, -1280.0),
	}


func activate_npc_population_crowd(count: int = 1000, options: Dictionary = {}) -> Dictionary:
	if _npc_ecology == null or not is_instance_valid(_npc_ecology) or not _npc_ecology.has_method("spawn_npc_population"):
		return {"ok": false, "reason": "npc_ecology_unavailable"}
	var w: Variant = _world()
	var w_seed: Variant = w.get("_world_seed") if (w != null and is_instance_valid(w)) else null
	var w_tier: Variant = w.get("_quality_tier") if (w != null and is_instance_valid(w)) else null
	var w_mins: Variant = w.get("_world_minutes") if (w != null and is_instance_valid(w)) else null
	var seed_val: int = int(options.get("world_seed", int(w_seed) if w_seed != null else (_context.world_seed if _context != null else 20261221)))
	var quality_tier: String = str(options.get("quality", str(w_tier) if (w_tier != null and not str(w_tier).is_empty()) else (_context.quality_tier if _context != null else "High")))
	var hour_f: float = float(options.get("world_hours", float(w_mins) / 60.0 if w_mins != null else 8.5))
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
		return {"ok": false, "reason": "living_society_inactive", "player_inventory_settled": false}
	if qty <= 0:
		return {"ok": false, "reason": "invalid_qty", "player_inventory_settled": false}

	# Live hosted world MUST back every regional trade with real player copper/inventory BEFORE mutating market or rep.
	var enforce_wallet: bool = (_bound_host != null and is_instance_valid(_bound_host))
	var quoted_total: int = 0
	if enforce_wallet:
		var quoted_unit: int = maxi(1, _living_society_v2.get_effective_regional_price(region_id, item_id))
		quoted_total = quoted_unit * qty
		if is_buy:
			var cur_copper: int = int(_inventory.get("copper", 0))
			if cur_copper < quoted_total:
				return {
					"ok": false,
					"reason": "insufficient_copper",
					"region_id": region_id,
					"item_id": item_id,
					"qty": qty,
					"required_copper": quoted_total,
					"available_copper": cur_copper,
					"player_inventory_settled": false,
				}
		else:
			var cur_qty: int = int(_inventory.get(item_id, 0))
			if cur_qty < qty:
				return {
					"ok": false,
					"reason": "insufficient_stock",
					"region_id": region_id,
					"item_id": item_id,
					"qty": qty,
					"required_qty": qty,
					"available_qty": cur_qty,
					"player_inventory_settled": false,
				}

	var res: Dictionary = _living_society_v2.execute_regional_market_trade(region_id, item_id, qty, is_buy)
	if bool(res.get("ok", false)):
		_trade_count += 1
		var total_price: int = maxi(1, int(res.get("total_price", res.get("total_copper", quoted_total if quoted_total > 0 else qty * 10))))
		var settled_inv: bool = false
		if enforce_wallet:
			if is_buy:
				_inventory["copper"] = maxi(0, int(_inventory.get("copper", 0)) - total_price)
				_inventory[item_id] = int(_inventory.get(item_id, 0)) + qty
				settled_inv = true
			else:
				_inventory[item_id] = maxi(0, int(_inventory.get(item_id, 0)) - qty)
				_inventory["copper"] = int(_inventory.get("copper", 0)) + total_price
				settled_inv = true
			var w: Variant = _world()
			if w != null:
				w.call("_refresh_hud_panels")
		res["player_inventory_settled"] = settled_inv
		res["player_copper"] = int(_inventory.get("copper", 0))
		notify_gameplay_event("trade_completed", {
			"region_id": region_id,
			"item_id": item_id,
			"qty": qty,
			"is_buy": is_buy,
		})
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
			"hp_ratio": clampf(float(r.get("hp_ratio", 1.0)), 0.0, 1.0),
			"has_weapon": bool(r.get("has_weapon", true)),
			"intent": "sentry_lookout_scan" if str(r.get("role", "")) in ["lookout", "horn_blower", "scout"] else "roast_food_at_fire",
			"order_kind": "",
			"alerted": false,
			"is_dozing": false,
			"distracted_by_bait": false,
		})
	var arch_s: String = str(camp_meta.get("archetype", "goblin_watchtower_camp"))
	var doc: Dictionary = get_camp_species_doctrine(arch_s)
	var inferred_tier: int = _infer_camp_lair_tier(arch_s, int(camp_meta.get("lair_tier", 0)), roster_runtime.size())
	var nearby_raw: Array = camp_meta.get("nearby_camp_ids", []) as Array if camp_meta.get("nearby_camp_ids", []) is Array else []
	var nearby_ids: Array[String] = []
	for n_v: Variant in nearby_raw:
		var nid: String = str(n_v).strip_edges()
		if not nid.is_empty() and nid != camp_id:
			nearby_ids.append(nid)
	var rec: Dictionary = {
		"camp_id": camp_id,
		"archetype": arch_s,
		"faction": str(camp_meta.get("faction", "goblin_raiders")),
		"biome_id": str(camp_meta.get("biome_id", "wildflower_meadow")),
		"diurnal_type": str(camp_meta.get("diurnal_type", "diurnal")),
		"lair_tier": inferred_tier,
		"initial_member_count": maxi(roster_runtime.size(), int(camp_meta.get("initial_member_count", roster_runtime.size()))),
		"alpha_alive": bool(camp_meta.get("alpha_alive", true)),
		"center": camp_meta.get("center", Vector3.ZERO),
		"alarm_radius_m": float(camp_meta.get("alarm_radius_m", 46.0)),
		"leash_radius_m": float(camp_meta.get("leash_radius_m", 72.0)),
		"campfire_pos": camp_meta.get("campfire_pos", camp_meta.get("center", Vector3.ZERO)),
		"lookout_pos": camp_meta.get("lookout_pos", camp_meta.get("center", Vector3.ZERO)),
		"weapon_rack_pos": camp_meta.get("weapon_rack_pos", camp_meta.get("center", Vector3.ZERO)),
		"burrow_entry_pos": camp_meta.get("burrow_entry_pos", camp_meta.get("center", Vector3.ZERO)),
		"loot_chest_pos": camp_meta.get("loot_chest_pos", camp_meta.get("center", Vector3.ZERO)),
		"nearby_camp_ids": nearby_ids,
		"day_night_schedule": (camp_meta.get("day_night_schedule", {}) as Dictionary).duplicate(true),
		"species_doctrine": doc,
		"species_signal_clip": str(doc.get("signal_clip", "blow_alarm_horn")),
		"species_engage_clip": str(doc.get("engage_clip", "attack")),
		"state": "calm_routine",
		"alert_level": 0,
		"suspicion_01": 0.0,
		"state_timer_s": 0.0,
		"elapsed_alarm_s": 0.0,
		"alarm_propagated": false,
		"bait_active": false,
		"bait_pos": Vector3.ZERO,
		"last_intruder_pos": null,
		"raid_pressure_active": false,
		"formation_kind": "camp_routine",
		"burrow_reinforcements_spawned": 0,
		"last_collective_decision": {},
		"last_phase_slot": "",
		"roster": roster_runtime,
	}
	_monster_camps[camp_id] = rec
	return {"ok": true, "camp_id": camp_id, "member_count": roster_runtime.size(), "lair_tier": inferred_tier}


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


func _infer_camp_lair_tier(archetype: String, explicit_tier: int, member_count: int) -> int:
	if explicit_tier >= 1 and explicit_tier <= 3:
		return explicit_tier
	var lower: String = archetype.strip_edges().to_lower()
	if lower.contains("stronghold") or lower.contains("citadel") or lower.contains("keep") or member_count >= 6:
		return 3
	if lower.contains("watchtower") or lower.contains("warband") or lower.contains("den") or lower.contains("lair") or member_count >= 4:
		return 2
	return 1


func _vec3_to_arr(v: Variant) -> Array:
	if v is Vector3:
		var p: Vector3 = v as Vector3
		return [p.x, p.y, p.z]
	if v is Array and (v as Array).size() >= 3:
		return [float((v as Array)[0]), float((v as Array)[1]), float((v as Array)[2])]
	return [0.0, 0.0, 0.0]


func _arr_to_vec3(v: Variant, fallback: Vector3 = Vector3.ZERO) -> Vector3:
	if v is Vector3:
		return v as Vector3
	if v is Array and (v as Array).size() >= 3:
		var a: Array = v as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return fallback


func _gather_nearby_camp_refs(camp_id: String, camp: Dictionary, lair_tier: int) -> Dictionary:
	var ids: Array[String] = []
	var dists: Dictionary = {}
	var center: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
	var relay_range: float = 130.0 if lair_tier >= 3 else (90.0 if lair_tier == 2 else 0.0)
	var explicit_ids: Array = camp.get("nearby_camp_ids", []) as Array if camp.get("nearby_camp_ids", []) is Array else []
	if not explicit_ids.is_empty():
		for nid_v: Variant in explicit_ids:
			var nid: String = str(nid_v).strip_edges()
			if nid.is_empty() or nid == camp_id:
				continue
			ids.append(nid)
			if _monster_camps.has(nid):
				var other_center: Vector3 = (_monster_camps[nid] as Dictionary).get("center", Vector3.ZERO) as Vector3
				dists[nid] = center.distance_to(other_center)
		return {"ids": ids, "dists": dists, "relay_range_m": relay_range}
	if relay_range > 0.0:
		for other_v: Variant in _monster_camps.keys():
			var other_id: String = str(other_v)
			if other_id == camp_id:
				continue
			var other_center: Vector3 = (_monster_camps[other_id] as Dictionary).get("center", Vector3.ZERO) as Vector3
			var d: float = center.distance_to(other_center)
			if d <= relay_range:
				ids.append(other_id)
				dists[other_id] = d
	return {"ids": ids, "dists": dists, "relay_range_m": relay_range}


func decide_camp_collective(camp: Dictionary, hour_f: float, weather_id: String, intruder_pos: Variant = null) -> Dictionary:
	var cid: String = str(camp.get("camp_id", ""))
	var lair_tier: int = _infer_camp_lair_tier(str(camp.get("archetype", "")), int(camp.get("lair_tier", 0)), (camp.get("roster", []) as Array).size())
	var nearby_refs: Dictionary = _gather_nearby_camp_refs(cid, camp, lair_tier)
	var roster_payload: Array = []
	for m_v: Variant in (camp.get("roster", []) as Array):
		if not (m_v is Dictionary):
			continue
		var m: Dictionary = m_v as Dictionary
		roster_payload.append({
			"actor_id": str(m.get("actor_id", "")),
			"species_id": str(m.get("species", camp.get("archetype", "goblin"))),
			"role": str(m.get("role", "grunt")),
			"hp_ratio": clampf(float(m.get("hp_ratio", 1.0)), 0.0, 1.0),
			"pos": _vec3_to_arr(m.get("pos", camp.get("center", Vector3.ZERO))),
			"has_weapon": bool(m.get("has_weapon", true)),
		})
	var payload: Dictionary = {
		"camp_id": cid,
		"camp_species_id": str(camp.get("archetype", "goblin")),
		"lair_tier": lair_tier,
		"camp_state": str(camp.get("state", "calm_routine")),
		"members": roster_payload,
		"initial_member_count": int(camp.get("initial_member_count", roster_payload.size())),
		"intruder_pos": _vec3_to_arr(intruder_pos) if intruder_pos != null else null,
		"alpha_alive": bool(camp.get("alpha_alive", true)),
		"weapon_rack_pos": _vec3_to_arr(camp.get("weapon_rack_pos", camp.get("center", Vector3.ZERO))),
		"burrow_entry_pos": _vec3_to_arr(camp.get("burrow_entry_pos", camp.get("center", Vector3.ZERO))),
		"nearby_camp_ids": nearby_refs["ids"],
		"nearby_camp_distances_m": nearby_refs["dists"],
		"alarm_relay_range_m": float(nearby_refs["relay_range_m"]),
		"time_of_day_h": hour_f,
		"weather_rain": weather_id in ["rain", "storm", "heavy_rain"],
		"elapsed_alarm_s": float(camp.get("elapsed_alarm_s", 0.0)),
	}
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("decide_camp_collective_json"):
		var raw: String = str(agent.call("decide_camp_collective_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var res: Dictionary = parsed as Dictionary
			res["backend"] = "SeedNpcAgentNode"
			return res
	# Minimal deterministic fallback when native SeedNpcAgentNode is unloaded.
	var st: String = str(camp.get("state", "calm_routine"))
	var relay_list: Array[String] = []
	if st == "horn_alarm_rally" and lair_tier >= 2:
		for nid_v: Variant in (nearby_refs["ids"] as Array):
			relay_list.append(str(nid_v))
	var reinf: int = (1 if lair_tier == 2 else 2) if (lair_tier >= 2 and float(camp.get("elapsed_alarm_s", 0.0)) >= 6.0 and st in ["horn_alarm_rally", "coordinated_engage"]) else 0
	var fallback_orders: Array = []
	for rm_v: Variant in roster_payload:
		var rm: Dictionary = rm_v as Dictionary
		var unarmed: bool = not bool(rm.get("has_weapon", true))
		fallback_orders.append({
			"actor_id": str(rm.get("actor_id", "")),
			"role": str(rm.get("role", "grunt")),
			"intent": "grab_weapon_rack" if unarmed else ("point_and_taunt" if st == "coordinated_engage" else "campfire_banter"),
			"order_kind": "grab_weapon_rack" if unarmed else ("flank_pincer_slot" if st == "coordinated_engage" else "camp_routine_idle"),
			"target_pos": payload["weapon_rack_pos"] if unarmed else rm.get("pos", [0.0, 0.0, 0.0]),
			"formation_slot_index": null,
			"support_target_actor_id": null,
			"species_clip": "grab_weapon" if unarmed else "attack",
			"reason": "gdscript_minimal_fallback",
		})
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"camp_id": cid,
		"lair_tier": lair_tier,
		"camp_state": st,
		"member_orders": fallback_orders,
		"relay_alarm_to_camps": relay_list,
		"spawn_burrow_reinforcements": reinf,
		"formation_kind": "flank_pincer" if st in ["horn_alarm_rally", "coordinated_engage"] else "camp_routine",
		"raid_pressure_delta": 0.25 if st == "coordinated_engage" else (0.15 if st == "horn_alarm_rally" else 0.0),
	}


func _apply_collective_camp_orders_to_runtime(camp: Dictionary, decision: Dictionary) -> void:
	camp["formation_kind"] = str(decision.get("formation_kind", "camp_routine"))
	camp["last_collective_decision"] = decision.duplicate(true)
	var orders_by_id: Dictionary = {}
	for ov: Variant in (decision.get("member_orders", []) as Array):
		if ov is Dictionary:
			var od: Dictionary = ov as Dictionary
			var aid: String = str(od.get("actor_id", ""))
			if not aid.is_empty():
				orders_by_id[aid] = od
	var can_sync_eco: bool = _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("apply_creature_state_override") and _npc_ecology.has_method("get_creature_by_id")
	for m_v: Variant in (camp.get("roster", []) as Array):
		if not (m_v is Dictionary):
			continue
		var m: Dictionary = m_v as Dictionary
		var mid: String = str(m.get("actor_id", ""))
		if not orders_by_id.has(mid):
			continue
		var ord: Dictionary = orders_by_id[mid] as Dictionary
		m["intent"] = str(ord.get("intent", m.get("intent", "campfire_banter")))
		m["order_kind"] = str(ord.get("order_kind", ""))
		m["target_pos"] = _arr_to_vec3(ord.get("target_pos", null), m.get("pos", camp.get("center", Vector3.ZERO)) as Vector3)
		m["formation_slot_index"] = ord.get("formation_slot_index", null)
		m["support_target_actor_id"] = ord.get("support_target_actor_id", null)
		var sclip: String = str(ord.get("species_clip", ""))
		if not sclip.is_empty():
			m["species_clip"] = sclip
		if can_sync_eco:
			var existing: Variant = _npc_ecology.call("get_creature_by_id", mid)
			if existing is Dictionary and not (existing as Dictionary).is_empty():
				_npc_ecology.call("apply_creature_state_override", mid, {
					"tactical_order": str(ord.get("order_kind", "")),
					"emergent_state": str(ord.get("species_clip", ord.get("intent", ""))),
					"override_ai_ttl_s": 1.0,
				})


func resolve_civic_npc_cluster_step(
	profession: String,
	phase: String,
	weather: String = "clear",
	war_alert: String = "peace",
	extra_ctx: Dictionary = {}
) -> Dictionary:
	var payload: Dictionary = extra_ctx.duplicate(true)
	payload["profession"] = profession.strip_edges().to_lower()
	payload["schedule_phase"] = phase.strip_edges().to_lower()
	payload["weather"] = weather.strip_edges().to_lower()
	payload["war_alert"] = war_alert.strip_edges().to_lower()
	var out: Dictionary = {}
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("choreograph_npc_daily_json"):
		var raw: String = str(agent.call("choreograph_npc_daily_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			out = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
	if out.is_empty():
		var is_raid: bool = payload["war_alert"] == "raid"
		var is_guard: bool = payload["profession"] == "guard"
		out = {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"profession": payload["profession"],
			"schedule_phase": payload["schedule_phase"],
			"weather": payload["weather"],
			"war_alert": payload["war_alert"],
			"daily_activity": "respond_to_alert" if (is_guard and is_raid) else ("evacuate" if is_raid else "work"),
			"primary_action": "salute_guard" if is_guard else "walk",
			"upper_overlay": null,
			"facial_expression": "alert" if is_raid else "calm",
			"head_look_mode": "scan_horizon" if is_guard else "free",
			"transition_blend_ms": 240,
		}
	var cache_key: String = "%s:%s" % [payload["profession"], payload["schedule_phase"]]
	_last_civic_cluster_actions[cache_key] = out.duplicate(true)
	return out


func resolve_guard_raid_intercept(
	guard_ids: Array,
	raid_origin: Vector3,
	vip_pos: Vector3,
	options: Dictionary = {}
) -> Dictionary:
	if guard_ids.is_empty():
		return {"ok": false, "reason": "no_guards_available", "slots": [], "squad_directives": []}
	var protect_vip: bool = bool(options.get("protect_vip", vip_pos.distance_to(raid_origin) > 3.0))
	var formation_kind: String = "ProtectiveRing" if protect_vip else "Phalanx"
	var anchor_pos: Vector3 = vip_pos if protect_vip else (raid_origin.lerp(vip_pos, 0.5))
	var diff_xz: Vector2 = Vector2(raid_origin.x - anchor_pos.x, raid_origin.z - anchor_pos.z)
	var facing_xz: Array = [diff_xz.x, diff_xz.y] if diff_xz.length() > 0.01 else [0.0, 1.0]
	var spacing_m: float = maxf(1.2, float(options.get("spacing_m", 2.4)))
	var commander_id: String = str(options.get("commander_id", str(guard_ids[0])))
	var vip_ally_id: String = str(options.get("vip_ally_id", "vip_merchant"))
	var primary_target_id: String = str(options.get("primary_target_id", "raid_leader"))
	var agent: Node = _ensure_rust_npc_agent()

	var all_slots: Array = []
	var squads_brief: Array = []
	var backend: String = "gdscript_minimal_fallback"
	var batch_size: int = 6
	var squad_count: int = mini(4, int(ceili(float(guard_ids.size()) / float(batch_size))))
	for sq_idx: int in range(squad_count):
		var start_i: int = sq_idx * batch_size
		var end_i: int = mini(guard_ids.size(), start_i + batch_size)
		var members_payload: Array = []
		var member_ids: Array[String] = []
		for gi: int in range(start_i, end_i):
			var gid: String = str(guard_ids[gi])
			member_ids.append(gid)
			members_payload.append({
				"member_id": gid,
				"role": "tank" if (gi == start_i) else "warrior",
				"alive": true,
				"legs_intact": true,
			})
		squads_brief.append({
			"squad_index": sq_idx,
			"member_ids": member_ids,
			"living_count": member_ids.size(),
			"has_healer": false,
			"has_tank": true,
			"avg_hp_ratio01": 1.0,
			"reachable_to_primary": true,
			"flank_corridor_open": sq_idx >= 1,
			"trap_hazard_available": false,
			"friendly_fire_safe": true,
		})
		var slot_parsed: Dictionary = {}
		if agent != null and agent.has_method("compute_formation_slots_json"):
			var f_payload: Dictionary = {
				"formation_kind": formation_kind,
				"squad_index": sq_idx,
				"origin": [anchor_pos.x, anchor_pos.y, anchor_pos.z],
				"facing_xz": facing_xz,
				"spacing_m": spacing_m,
				"members": members_payload,
				"target_pos": [raid_origin.x, raid_origin.y, raid_origin.z],
			}
			var raw_f: String = str(agent.call("compute_formation_slots_json", JSON.stringify(f_payload)))
			var pf: Variant = JSON.parse_string(raw_f)
			if pf is Dictionary and bool((pf as Dictionary).get("ok", false)):
				slot_parsed = pf as Dictionary
				backend = "SeedNpcAgentNode"
		if not slot_parsed.is_empty():
			for sv: Variant in (slot_parsed.get("slots", []) as Array):
				all_slots.append(sv)
		else:
			for mi: int in range(member_ids.size()):
				var ang: float = TAU * float(mi) / float(maxi(1, member_ids.size()))
				var off_x: float = cos(ang) * spacing_m
				var off_z: float = sin(ang) * spacing_m
				all_slots.append({
					"seat_index": mi,
					"member_id": member_ids[mi],
					"role": "tank" if mi == 0 else "warrior",
					"world_pos": [anchor_pos.x + off_x, anchor_pos.y, anchor_pos.z + off_z],
					"offset_xz": [off_x, off_z],
					"is_frontline": true,
					"path_clear": true,
					"line_of_fire_clear": true,
				})

	var plan_parsed: Dictionary = {}
	if agent != null and agent.has_method("plan_squad_tactics_json"):
		var t_payload: Dictionary = {
			"encounter_id": str(options.get("encounter_id", "guard_raid_intercept")),
			"tick": maxi(0, _last_tick),
			"primary_target_id": primary_target_id,
			"vip_ally_id": vip_ally_id if protect_vip else "",
			"commander": {
				"commander_id": commander_id,
				"present_in_encounter": true,
				"alive": true,
				"authorized": true,
				"squad_index": 0,
			},
			"squads": squads_brief,
		}
		var raw_t: String = str(agent.call("plan_squad_tactics_json", JSON.stringify(t_payload)))
		var pt: Variant = JSON.parse_string(raw_t)
		if pt is Dictionary and bool((pt as Dictionary).get("ok", false)):
			plan_parsed = pt as Dictionary
			backend = "SeedNpcAgentNode"
	if plan_parsed.is_empty():
		var fb_dirs: Array = []
		for sb_v: Variant in squads_brief:
			var sb: Dictionary = sb_v as Dictionary
			fb_dirs.append({
				"squad_index": int(sb.get("squad_index", 0)),
				"directive": "protect_vip" if protect_vip else "focus_target",
				"tactics_order": "protect_ally" if protect_vip else "focus_healer",
				"target_unit_id": primary_target_id if not protect_vip else null,
				"protect_unit_id": vip_ally_id if protect_vip else null,
				"issued_by_commander": commander_id,
				"reason": "gdscript_minimal_fallback",
			})
		plan_parsed = {
			"ok": true,
			"commander_active": true,
			"commander_id": commander_id,
			"squad_directives": fb_dirs,
			"warnings": [],
		}

	var result: Dictionary = {
		"ok": true,
		"backend": backend,
		"formation_kind": formation_kind,
		"anchor_pos": anchor_pos,
		"raid_origin": raid_origin,
		"slots": all_slots,
		"raid_plan": plan_parsed,
		"squad_directives": plan_parsed.get("squad_directives", []),
	}
	_last_guard_intercept_plan = result.duplicate(true)
	return result


func get_last_guard_intercept_plan() -> Dictionary:
	return _last_guard_intercept_plan.duplicate(true)


# ------------------------------------------------------------------------------
# Living Town Collective NPC Crowd & Caravan Convoy Bridges (npc_social_group)
# ------------------------------------------------------------------------------

static func _hour_to_social_phase(hour_f: float) -> String:
	var h: float = fposmod(hour_f, 24.0)
	if h >= 5.0 and h < 7.5:
		return "dawn"
	if h >= 7.5 and h < 12.0:
		return "morning"
	if h >= 12.0 and h < 17.5:
		return "midday"
	if h >= 17.5 and h < 21.0:
		return "evening"
	return "night"


static func _normalize_social_phase(raw_phase: String) -> String:
	match raw_phase.strip_edges().to_lower():
		"dawn":
			return "dawn"
		"morning":
			return "morning"
		"midday", "afternoon":
			return "midday"
		"evening", "dusk":
			return "evening"
		"night", "midnight":
			return "night"
		_:
			return "morning"


static func _normalize_social_weather(raw_weather: String) -> Dictionary:
	match raw_weather.strip_edges().to_lower():
		"rain", "heavy_rain", "drizzle":
			return {"weather": "rain", "is_ashfall": false, "is_foggy": false}
		"storm", "thunderstorm":
			return {"weather": "storm", "is_ashfall": false, "is_foggy": false}
		"snow", "blizzard", "frost":
			return {"weather": "snow", "is_ashfall": false, "is_foggy": false}
		"ashfall", "ash":
			return {"weather": "clear", "is_ashfall": true, "is_foggy": false}
		"fog", "foggy", "mist", "misty":
			return {"weather": "clear", "is_ashfall": false, "is_foggy": true}
		_:
			return {"weather": "clear", "is_ashfall": false, "is_foggy": false}


static func _normalize_social_alert(raw_alert: String) -> String:
	match raw_alert.strip_edges().to_lower():
		"alert", "caution", "elevated":
			return "alert"
		"raid", "war", "siege":
			return "raid"
		_:
			return "peace"


static func _normalize_social_profession(raw_prof: String) -> String:
	match raw_prof.strip_edges().to_lower():
		"blacksmith", "smith":
			return "blacksmith"
		"cook", "chef":
			return "cook"
		"woodcutter", "lumberjack":
			return "woodcutter"
		"miner":
			return "miner"
		"fisher", "fisherman":
			return "fisher"
		"farmer":
			return "farmer"
		"scholar", "scribe":
			return "scholar"
		"bard", "minstrel":
			return "bard"
		"guard", "warden", "soldier":
			return "guard"
		"merchant", "trader", "vendor":
			return "merchant"
		"innkeeper", "bartender":
			return "innkeeper"
		"sweeper":
			return "sweeper"
		"courier", "messenger", "traveler":
			return "courier"
		"alchemist":
			return "alchemist"
		"healer", "cleric":
			return "healer"
		_:
			return "townsfolk"


static func _normalize_social_mood(raw_mood: String) -> String:
	match raw_mood.strip_edges().to_lower():
		"friendly":
			return "friendly"
		"cheerful", "happy":
			return "cheerful"
		"focused":
			return "focused"
		"stern":
			return "stern"
		"suspicious", "alert":
			return "suspicious"
		"tired", "drowsy":
			return "tired"
		"fearful", "fear":
			return "fearful"
		"pained", "pain":
			return "pained"
		"reverent":
			return "reverent"
		_:
			return "neutral"


static func _normalize_social_anchor_kind(raw_kind: String) -> String:
	match raw_kind.strip_edges().to_lower():
		"market_stall", "market":
			return "market_stall"
		"town_well", "well":
			return "town_well"
		"bard_stage", "stage":
			return "bard_stage"
		"tavern_hearth", "tavern", "hearth":
			return "tavern_hearth"
		"awning":
			return "awning"
		"inn_shelter", "inn":
			return "inn_shelter"
		"keep_shelter", "keep":
			return "keep_shelter"
		"shop_shutter", "shutter":
			return "shop_shutter"
		"gate_muster", "gate":
			return "gate_muster"
		"plaza_muster", "plaza":
			return "plaza_muster"
		_:
			return "market_stall"


func _normalize_social_members(actors: Array) -> Array:
	var out: Array = []
	for idx: int in range(actors.size()):
		var raw: Variant = actors[idx]
		if not (raw is Dictionary):
			continue
		var a: Dictionary = raw as Dictionary
		var aid: String = str(a.get("actor_id", a.get("id", "actor_%d" % idx))).strip_edges()
		if aid.is_empty():
			continue
		var rec: Dictionary = {
			"actor_id": aid,
			"profession": _normalize_social_profession(str(a.get("profession", a.get("role", "townsfolk")))),
			"pos": _vec3_to_arr(a.get("pos", a.get("position", Vector3.ZERO))),
			"mood": _normalize_social_mood(str(a.get("mood", "neutral"))),
			"is_on_duty": bool(a.get("is_on_duty", false)),
			"is_exposed": bool(a.get("is_exposed", true)),
			"injured": bool(a.get("injured", false)),
		}
		var pref_id: Variant = a.get("preferred_anchor_id", null)
		if pref_id != null and not str(pref_id).strip_edges().is_empty():
			rec["preferred_anchor_id"] = str(pref_id).strip_edges()
		out.append(rec)
	return out


func _normalize_social_anchors(anchors: Array) -> Array:
	var out: Array = []
	for idx: int in range(anchors.size()):
		var raw: Variant = anchors[idx]
		if not (raw is Dictionary):
			continue
		var a: Dictionary = raw as Dictionary
		var aid: String = str(a.get("anchor_id", a.get("id", "anchor_%d" % idx))).strip_edges()
		if aid.is_empty():
			continue
		var kind_s: String = _normalize_social_anchor_kind(str(a.get("kind", "market_stall")))
		var is_covered_default: bool = kind_s in ["awning", "inn_shelter", "keep_shelter", "tavern_hearth"]
		var is_indoor_default: bool = kind_s in ["inn_shelter", "keep_shelter", "tavern_hearth"]
		out.append({
			"anchor_id": aid,
			"kind": kind_s,
			"pos": _vec3_to_arr(a.get("pos", a.get("position", Vector3.ZERO))),
			"radius_m": maxf(0.0, float(a.get("radius_m", 0.0))),
			"capacity": maxi(0, int(a.get("capacity", 0))),
			"facing_yaw_rad": float(a.get("facing_yaw_rad", 0.0)),
			"is_covered": bool(a.get("is_covered", is_covered_default)),
			"is_indoor": bool(a.get("is_indoor", is_indoor_default)),
		})
	return out


func _collect_live_town_crowd_actors() -> Array:
	var out: Array = []
	if _npc_ecology != null and is_instance_valid(_npc_ecology) and _npc_ecology.has_method("get_npcs"):
		var npcs: Array = _npc_ecology.call("get_npcs") as Array
		for npc_v: Variant in npcs:
			if not (npc_v is Dictionary):
				continue
			var npc: Dictionary = npc_v as Dictionary
			var aid: String = str(npc.get("id", npc.get("actor_id", ""))).strip_edges()
			if aid.is_empty():
				continue
			var n_pos: Vector3 = Vector3.ZERO
			var n_node: Variant = npc.get("node", null)
			if n_node is Node3D and is_instance_valid(n_node):
				n_pos = (n_node as Node3D).position
			else:
				n_pos = _arr_to_vec3(npc.get("pos", Vector3.ZERO))
			out.append({
				"actor_id": aid,
				"profession": str(npc.get("profession", npc.get("role", "townsfolk"))),
				"pos": n_pos,
				"mood": str(npc.get("mood", "neutral")),
				"is_on_duty": bool(npc.get("is_on_duty", false)),
				"is_exposed": bool(npc.get("is_exposed", true)),
				"injured": bool(npc.get("injured", false)),
			})
	if out.is_empty() and not _npc_schedules.is_empty():
		var fallback_pos: Vector3 = _npc_station_anchors.get("market_plaza", Vector3.ZERO) as Vector3
		for npc_id_v: Variant in _npc_schedules.keys():
			var rec: Dictionary = _npc_schedules[npc_id_v] as Dictionary
			out.append({
				"actor_id": str(npc_id_v),
				"profession": str(rec.get("profession", rec.get("role", "townsfolk"))),
				"pos": rec.get("pos", fallback_pos),
				"is_on_duty": bool(rec.get("is_on_duty", false)),
				"is_exposed": bool(rec.get("is_exposed", true)),
				"injured": bool(rec.get("injured", false)),
			})
	return out


func _collect_live_town_crowd_anchors() -> Array:
	var out: Array = []
	for key_v: Variant in _npc_station_anchors.keys():
		var key_s: String = str(key_v).strip_edges()
		if key_s.is_empty():
			continue
		var pos_v: Variant = _npc_station_anchors[key_v]
		if not (pos_v is Vector3):
			continue
		var lower: String = key_s.to_lower()
		var kind_s: String = "market_stall"
		var cap: int = 12
		if lower.contains("tavern") or lower.contains("hearth"):
			kind_s = "tavern_hearth"
		elif lower.contains("bard") or lower.contains("stage"):
			kind_s = "bard_stage"
		elif lower.contains("well"):
			kind_s = "town_well"
		elif lower.contains("awning"):
			kind_s = "awning"
		elif lower.contains("keep") or lower.contains("citadel"):
			kind_s = "keep_shelter"
		elif lower.contains("inn"):
			kind_s = "inn_shelter"
		elif lower.contains("shutter") or lower.contains("forge") or lower.contains("smithy"):
			kind_s = "shop_shutter"
		elif lower.contains("gate"):
			kind_s = "gate_muster"
		elif lower.contains("plaza"):
			kind_s = "market_stall"
		out.append({
			"anchor_id": key_s,
			"kind": kind_s,
			"pos": pos_v as Vector3,
			"radius_m": 2.2 if kind_s in ["tavern_hearth", "bard_stage"] else 1.5,
			"capacity": cap,
		})
	return out


func step_town_social_crowd(
	settlement_id: String,
	phase_id: String,
	weather_id: String,
	war_alert_id: String,
	actors: Array,
	anchors: Array,
	tick_index: int = -1,
	extra_opts: Dictionary = {}
) -> Dictionary:
	var clean_settlement: String = settlement_id.strip_edges().to_lower()
	if clean_settlement.is_empty():
		clean_settlement = "freeport"
	var phase_norm: String = _normalize_social_phase(phase_id)
	var wx_info: Dictionary = _normalize_social_weather(weather_id)
	var weather_norm: String = str(wx_info["weather"])
	var is_ashfall: bool = bool(wx_info["is_ashfall"])
	var alert_norm: String = _normalize_social_alert(war_alert_id)
	var eff_tick: int = tick_index if tick_index >= 0 else maxi(0, _last_tick)
	var members_norm: Array = _normalize_social_members(actors)
	var anchors_norm: Array = _normalize_social_anchors(anchors)
	var inclement: bool = is_ashfall or (weather_norm in ["rain", "storm", "snow"])

	var mode: String = "social_clusters"
	var solver_method: String = "evaluate_social_clusters_json"
	var payload: Dictionary = {}

	if alert_norm in ["alert", "raid"]:
		mode = "raid_response"
		solver_method = "compute_raid_civilian_response_json"
		payload = {
			"members": members_norm,
			"anchors": anchors_norm,
			"war_alert": alert_norm,
		}
		if extra_opts.has("threat_origin") and extra_opts["threat_origin"] != null:
			payload["threat_origin"] = _vec3_to_arr(extra_opts["threat_origin"])
		if extra_opts.has("militia_actor_ids") and extra_opts["militia_actor_ids"] is Array:
			payload["militia_actor_ids"] = extra_opts["militia_actor_ids"]
		if extra_opts.has("min_muster_spacing_m"):
			payload["min_muster_spacing_m"] = float(extra_opts["min_muster_spacing_m"])
		if extra_opts.has("min_shelter_spacing_m"):
			payload["min_shelter_spacing_m"] = float(extra_opts["min_shelter_spacing_m"])
	elif inclement:
		mode = "shelter_migration"
		solver_method = "compute_shelter_migration_json"
		payload = {
			"members": members_norm,
			"shelters": anchors_norm,
			"weather": weather_norm,
			"is_ashfall": is_ashfall,
		}
		if extra_opts.has("min_spacing_m"):
			payload["min_spacing_m"] = float(extra_opts["min_spacing_m"])
	elif phase_norm in ["evening", "night"]:
		mode = "tavern_hearth"
		solver_method = "assign_tavern_hearth_seats_json"
		payload = {
			"members": members_norm,
			"hearths": anchors_norm,
			"schedule_phase": phase_norm,
			"weather": weather_norm,
			"is_ashfall": is_ashfall,
			"war_alert": alert_norm,
		}
		if extra_opts.has("ring_radius_m"):
			payload["ring_radius_m"] = float(extra_opts["ring_radius_m"])
		if extra_opts.has("min_spacing_m"):
			payload["min_spacing_m"] = float(extra_opts["min_spacing_m"])
	else:
		payload = {
			"members": members_norm,
			"anchors": anchors_norm,
			"schedule_phase": phase_norm,
			"weather": weather_norm,
			"is_ashfall": is_ashfall,
			"war_alert": alert_norm,
			"tick": eff_tick,
		}
		if extra_opts.has("gather_radius_m"):
			payload["gather_radius_m"] = float(extra_opts["gather_radius_m"])
		if extra_opts.has("turn_duration_ticks"):
			payload["turn_duration_ticks"] = maxi(1, int(extra_opts["turn_duration_ticks"]))

	var solver_res: Dictionary = {}
	var backend: String = "gdscript_minimal_fallback"
	var agent = _ensure_rust_npc_agent()
	if agent != null and agent.has_method(solver_method):
		var raw_res: String = str(agent.call(solver_method, JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary:
			solver_res = parsed as Dictionary
			backend = "SeedNpcAgentNode"

	if solver_res.is_empty():
		solver_res = _fallback_town_crowd_solve(mode, alert_norm, members_norm, anchors_norm)

	var snapshot: Dictionary = {
		"ok": bool(solver_res.get("ok", false)),
		"settlement_id": clean_settlement,
		"mode": mode,
		"solver_method": solver_method,
		"backend": backend,
		"phase_id": phase_norm,
		"weather_id": weather_norm,
		"is_ashfall": is_ashfall,
		"war_alert_id": alert_norm,
		"tick": eff_tick,
		"result": solver_res,
	}
	_last_town_crowd_snapshots[clean_settlement] = snapshot.duplicate(true)
	return snapshot


func _fallback_town_crowd_solve(mode: String, alert_norm: String, members_norm: Array, anchors_norm: Array) -> Dictionary:
	match mode:
		"raid_response":
			var orders: Array = []
			var evac_n: int = 0
			var barr_n: int = 0
			var def_n: int = 0
			var bell: bool = alert_norm == "raid"
			var urg: float = 1.0 if bell else 0.65
			for mv: Variant in members_norm:
				var m: Dictionary = mv as Dictionary
				var prof: String = str(m.get("profession", "townsfolk"))
				var inj: bool = bool(m.get("injured", false))
				var role_s: String = "evacuate_shelter"
				if not inj and prof == "guard":
					role_s = "muster_defense"
					def_n += 1
				elif not inj and prof in ["blacksmith", "alchemist", "innkeeper"]:
					role_s = "barricade_shop"
					barr_n += 1
				else:
					evac_n += 1
				orders.append({
					"actor_id": str(m.get("actor_id", "")),
					"profession": prof,
					"response": role_s,
					"target_anchor_id": null,
					"target_pos": m.get("pos", [0.0, 0.0, 0.0]),
					"safe_direction_xz": [0.0, 1.0],
					"facing_yaw_rad": 0.0,
					"urgency01": urg,
					"activity_hint": "salute_guard" if role_s == "muster_defense" else ("pull_lever" if role_s == "barricade_shop" else "run"),
				})
			return {
				"ok": true,
				"war_alert": alert_norm,
				"alert_active": true,
				"bell_rung": bell,
				"orders": orders,
				"evacuee_count": evac_n,
				"barricade_count": barr_n,
				"defender_count": def_n,
				"overflow_shelter_actor_ids": [],
			}
		"shelter_migration":
			var s_assign: Array = []
			var guard_n: int = 0
			var shelt_n: int = 0
			var overflow_s: Array = []
			var has_shelter: bool = not anchors_norm.is_empty()
			for mv: Variant in members_norm:
				var m: Dictionary = mv as Dictionary
				var prof: String = str(m.get("profession", "townsfolk"))
				var inj: bool = bool(m.get("injured", false))
				var exposed: bool = bool(m.get("is_exposed", true))
				var dir_s: String = "await_overflow"
				var cloak: bool = false
				if prof == "guard" and not inj:
					dir_s = "patrol_in_cloak"
					cloak = true
					guard_n += 1
				elif not exposed:
					dir_s = "already_sheltered"
					shelt_n += 1
				elif has_shelter:
					dir_s = "seek_shelter"
					shelt_n += 1
				else:
					overflow_s.append(str(m.get("actor_id", "")))
				s_assign.append({
					"actor_id": str(m.get("actor_id", "")),
					"profession": prof,
					"directive": dir_s,
					"target_shelter_id": null,
					"target_pos": m.get("pos", [0.0, 0.0, 0.0]),
					"facing_yaw_rad": 0.0,
					"cloak_raised": cloak,
					"distance_m": 0.0,
					"activity_hint": "patrol_cloak" if cloak else "seek_shelter",
				})
			return {
				"ok": true,
				"shelter_active": true,
				"assignments": s_assign,
				"sheltered_count": shelt_n,
				"guard_patrol_count": guard_n,
				"overflow_actor_ids": overflow_s,
			}
		"tavern_hearth":
			var t_assign: Array = []
			var on_duty: Array = []
			var overflow_t: Array = []
			var total_cap: int = 0
			var hearth_id: String = ""
			for av: Variant in anchors_norm:
				var a: Dictionary = av as Dictionary
				if str(a.get("kind", "")) in ["tavern_hearth", "bard_stage"]:
					total_cap += maxi(0, int(a.get("capacity", 0)))
					if hearth_id.is_empty():
						hearth_id = str(a.get("anchor_id", ""))
			for mv: Variant in members_norm:
				var m: Dictionary = mv as Dictionary
				var aid: String = str(m.get("actor_id", ""))
				if bool(m.get("is_on_duty", false)):
					on_duty.append(aid)
				elif t_assign.size() < total_cap and not hearth_id.is_empty():
					t_assign.append({
						"actor_id": aid,
						"profession": str(m.get("profession", "townsfolk")),
						"anchor_id": hearth_id,
						"slot_kind": "seated_hearth",
						"slot_index": t_assign.size(),
						"ring_layer": 1,
						"world_pos": m.get("pos", [0.0, 0.0, 0.0]),
						"facing_yaw_rad": 0.0,
						"activity_hint": "warm_hands_fire",
					})
				else:
					overflow_t.append(aid)
			return {
				"ok": true,
				"is_active": true,
				"assignments": t_assign,
				"overflow_actor_ids": overflow_t,
				"on_duty_actor_ids": on_duty,
			}
		_:
			# Form coherent merchant-customer & artisan social clusters around district anchors
			var clusters: Array = []
			var unassigned: Array = []
			if anchors_norm.is_empty():
				for mv: Variant in members_norm:
					unassigned.append(str((mv as Dictionary).get("actor_id", "")))
				return {
					"ok": true,
					"clusters": clusters,
					"unassigned_actor_ids": unassigned,
				}
			var by_anchor: Dictionary = {}
			for idx_m: int in range(members_norm.size()):
				var m: Dictionary = members_norm[idx_m] as Dictionary
				var m_pos: Vector3 = _arr_to_vec3(m.get("pos", [0.0, 0.0, 0.0]))
				var prof: String = str(m.get("profession", "townsfolk"))
				var best_a: Dictionary = anchors_norm[0] as Dictionary
				var best_score: float = 1e12
				for av: Variant in anchors_norm:
					var a: Dictionary = av as Dictionary
					var akind: String = str(a.get("kind", "market_stall"))
					var apos: Vector3 = _arr_to_vec3(a.get("pos", [0.0, 0.0, 0.0]))
					var dist_s: float = m_pos.distance_to(apos)
					# Profession-authentic anchor affinity (merchants -> stalls, artisans -> workshops, guards -> gates/plaza)
					if prof == "merchant" and akind == "market_stall":
						dist_s *= 0.45
					elif prof in ["blacksmith", "alchemist", "cook", "woodcutter"] and akind == "shop_shutter":
						dist_s *= 0.45
					elif prof == "guard" and akind in ["gate_muster", "plaza_muster"]:
						dist_s *= 0.50
					elif prof in ["bard", "innkeeper"] and akind in ["bard_stage", "tavern_hearth"]:
						dist_s *= 0.45
					if dist_s < best_score:
						best_score = dist_s
						best_a = a
				var aid_k: String = str(best_a.get("anchor_id", "anchor_0"))
				if not by_anchor.has(aid_k):
					by_anchor[aid_k] = {"anchor": best_a, "members": []}
				(by_anchor[aid_k]["members"] as Array).append(m)
			for ak: Variant in by_anchor.keys():
				var bucket: Dictionary = by_anchor[ak] as Dictionary
				var a_rec: Dictionary = bucket["anchor"] as Dictionary
				var m_list: Array = bucket["members"] as Array
				var a_pos: Vector3 = _arr_to_vec3(a_rec.get("pos", [0.0, 0.0, 0.0]))
				var rad_c: float = maxf(1.4, float(a_rec.get("radius_m", 1.8)))
				var cluster_members: Array = []
				var n_m: int = m_list.size()
				for slot_i: int in range(n_m):
					var m_d: Dictionary = m_list[slot_i] as Dictionary
					var ang_c: float = TAU * float(slot_i) / float(maxi(1, n_m))
					var slot_pos: Vector3 = a_pos + Vector3(cos(ang_c) * rad_c, 0.0, sin(ang_c) * rad_c)
					var prof_c: String = str(m_d.get("profession", "townsfolk"))
					var act_hint: String = "talk_gesture"
					if prof_c in ["blacksmith", "alchemist", "cook", "woodcutter"]:
						act_hint = "smith_hammer" if prof_c == "blacksmith" else ("cook_stir" if prof_c == "cook" else "inspect_clue")
					elif prof_c == "guard":
						act_hint = "salute_guard"
					elif prof_c == "courier":
						act_hint = "carry_crate"
					cluster_members.append({
						"actor_id": str(m_d.get("actor_id", "")),
						"profession": prof_c,
						"role": "speaker" if slot_i == 0 else "listener",
						"world_pos": _vec3_to_arr(slot_pos),
						"facing_yaw_rad": atan2(a_pos.x - slot_pos.x, a_pos.z - slot_pos.z),
						"activity_hint": act_hint,
					})
				clusters.append({
					"cluster_id": "cluster_%s" % str(ak),
					"anchor_id": str(ak),
					"anchor_kind": str(a_rec.get("kind", "market_stall")),
					"center_pos": _vec3_to_arr(a_pos),
					"members": cluster_members,
				})
			return {
				"ok": true,
				"clusters": clusters,
				"unassigned_actor_ids": unassigned,
			}


func build_settlement_social_anchors(settlement_id: String = "freeport") -> Array:
	var clean: String = settlement_id.strip_edges().to_lower()
	if clean.is_empty():
		clean = "freeport"
	var anchors_map: Dictionary = _build_population_anchors()
	var center: Vector3 = anchors_map.get(clean, anchors_map.get("freeport", Vector3.ZERO)) as Vector3
	return [
		{"anchor_id": "%s_market_stall" % clean, "kind": "market_stall", "pos": center + Vector3(0.0, 0.0, 0.0), "radius_m": 2.4, "capacity": 16},
		{"anchor_id": "%s_workshop_shutter" % clean, "kind": "shop_shutter", "pos": center + Vector3(14.0, 0.0, -8.0), "radius_m": 2.0, "capacity": 10},
		{"anchor_id": "%s_tavern_hearth" % clean, "kind": "tavern_hearth", "pos": center + Vector3(-16.0, 0.0, 12.0), "radius_m": 2.6, "capacity": 18, "is_covered": true, "is_indoor": true},
		{"anchor_id": "%s_rain_awning" % clean, "kind": "awning", "pos": center + Vector3(-6.0, 0.0, -10.0), "radius_m": 2.8, "capacity": 20, "is_covered": true, "is_indoor": false},
		{"anchor_id": "%s_gate_muster" % clean, "kind": "gate_muster", "pos": center + Vector3(0.0, 0.0, 26.0), "radius_m": 3.0, "capacity": 12},
	]


func evaluate_settlement_living_routine(
	settlement_id: String,
	hour_f: float,
	weather_id: String = "clear",
	war_alert_id: String = "peace",
	actors_override: Array = [],
	tick_index: int = -1
) -> Dictionary:
	var clean: String = settlement_id.strip_edges().to_lower()
	if clean.is_empty():
		clean = "freeport"
	var prof: Dictionary = NpcSchedule.resolve_settlement_schedule_profile(clean)
	var shifted_h: float = fposmod(hour_f + float(prof.get("dawn_shift_h", 0.0)), 24.0)
	var phase_id: String = _hour_to_social_phase(shifted_h)
	var sub_phase: String = NpcSchedule.day_sub_phase_at(shifted_h)
	var anchors: Array = build_settlement_social_anchors(clean)
	var actors: Array = actors_override
	if actors.is_empty():
		var center: Vector3 = (anchors[0] as Dictionary).get("pos", Vector3.ZERO) as Vector3 if not anchors.is_empty() else Vector3.ZERO
		actors = [
			{"actor_id": "%s_merchant_01" % clean, "profession": "merchant", "pos": center + Vector3(1.5, 0.0, 0.5)},
			{"actor_id": "%s_smith_01" % clean, "profession": "blacksmith", "pos": center + Vector3(12.0, 0.0, -7.0)},
			{"actor_id": "%s_courier_01" % clean, "profession": "courier", "pos": center + Vector3(-4.0, 0.0, 6.0)},
			{"actor_id": "%s_guard_01" % clean, "profession": "guard", "pos": center + Vector3(0.5, 0.0, 22.0), "is_on_duty": true},
			{"actor_id": "%s_bard_01" % clean, "profession": "bard", "pos": center + Vector3(-14.0, 0.0, 11.0)},
			{"actor_id": "%s_townsfolk_01" % clean, "profession": "townsfolk", "pos": center + Vector3(2.2, 0.0, -1.8)},
		]
	var snap: Dictionary = step_town_social_crowd(clean, phase_id, weather_id, war_alert_id, actors, anchors, tick_index)
	snap["sub_phase"] = sub_phase
	snap["day_period"] = NpcSchedule.day_period_name(shifted_h)
	snap["settlement_tier"] = str(prof.get("tier", "capital"))
	snap["lantern_plaza_active"] = bool(prof.get("lantern_plaza_active", true)) and (shifted_h >= NpcSchedule.DUSK_START_H or shifted_h < NpcSchedule.DAWN_START_H)
	return snap


func compute_corridor_caravan_convoy(
	corridor_id: String,
	waypoints: Array,
	progress_m: float,
	members: Array,
	options: Dictionary = {}
) -> Dictionary:
	var clean_corridor: String = corridor_id.strip_edges()
	if clean_corridor.is_empty():
		return {"ok": false, "error": "empty_corridor_id"}
	if waypoints.size() < 2:
		return {"ok": false, "error": "insufficient_corridor_points"}

	var corridor_pts: Array = []
	for wp_v: Variant in waypoints:
		corridor_pts.append(_vec3_to_arr(wp_v))

	var member_specs: Array = []
	for idx: int in range(members.size()):
		var mv: Variant = members[idx]
		if not (mv is Dictionary):
			continue
		var m: Dictionary = mv as Dictionary
		var aid: String = str(m.get("actor_id", m.get("id", "caravan_member_%d" % idx))).strip_edges()
		if aid.is_empty():
			continue
		var spec: Dictionary = {
			"actor_id": aid,
			"profession": _normalize_social_profession(str(m.get("profession", m.get("role", "guard")))),
			"alive": bool(m.get("alive", true)),
		}
		var pref_role: Variant = m.get("preferred_role", null)
		if pref_role != null and not str(pref_role).strip_edges().is_empty():
			spec["preferred_role"] = str(pref_role).strip_edges().to_lower()
		member_specs.append(spec)

	var payload: Dictionary = {
		"caravan_id": clean_corridor,
		"corridor_points": corridor_pts,
		"progress_distance_m": progress_m,
		"members": member_specs,
	}
	for opt_key: String in ["wagon_count", "spacing_m", "flank_offset_m", "vanguard_offset_m", "rearguard_offset_m"]:
		if options.has(opt_key):
			payload[opt_key] = options[opt_key]

	var agent = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("compute_caravan_convoy_slots_json"):
		var raw_convoy: String = str(agent.call("compute_caravan_convoy_slots_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_convoy)
		if parsed is Dictionary:
			var out_rust: Dictionary = parsed as Dictionary
			out_rust["backend"] = "SeedNpcAgentNode"
			if bool(out_rust.get("ok", false)):
				_last_caravan_convoy_layouts[clean_corridor] = out_rust.duplicate(true)
			return out_rust

	# Lightweight fallback when native SeedNpcAgentNode is unloaded in headless mocks.
	var p0: Vector3 = _arr_to_vec3(corridor_pts[0])
	var p1: Vector3 = _arr_to_vec3(corridor_pts[corridor_pts.size() - 1])
	var total_len: float = maxf(0.0, Vector2(p1.x - p0.x, p1.z - p0.z).length())
	var t: float = clampf(progress_m / maxf(0.001, total_len), 0.0, 1.0)
	var center_v: Vector3 = p0.lerp(p1, t)
	var inactive_ids: Array = []
	var member_slots: Array = []
	for sv: Variant in member_specs:
		var sp: Dictionary = sv as Dictionary
		if not bool(sp.get("alive", true)):
			inactive_ids.append(str(sp.get("actor_id", "")))
			continue
		var slot_role: String = str(sp.get("preferred_role", "merchant_lead" if str(sp.get("profession", "")) == "merchant" else "vanguard_scout"))
		member_slots.append({
			"actor_id": str(sp.get("actor_id", "")),
			"profession": str(sp.get("profession", "guard")),
			"role": slot_role,
			"arc_distance_m": clampf(progress_m, 0.0, total_len),
			"longitudinal_offset_m": 0.0,
			"lateral_offset_m": 0.0,
			"world_pos": [center_v.x, center_v.y, center_v.z],
			"heading_yaw_rad": atan2(p1.x - p0.x, p1.z - p0.z),
		})
	var fallback_out: Dictionary = {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"caravan_id": clean_corridor,
		"corridor_length_m": total_len,
		"progress_distance_m": clampf(progress_m, 0.0, total_len),
		"center_pos": [center_v.x, center_v.y, center_v.z],
		"center_heading_yaw_rad": atan2(p1.x - p0.x, p1.z - p0.z),
		"wagon_slots": [{
			"wagon_index": 0,
			"arc_distance_m": clampf(progress_m, 0.0, total_len),
			"world_pos": [center_v.x, center_v.y, center_v.z],
			"heading_yaw_rad": atan2(p1.x - p0.x, p1.z - p0.z),
		}],
		"member_slots": member_slots,
		"inactive_actor_ids": inactive_ids,
	}
	_last_caravan_convoy_layouts[clean_corridor] = fallback_out.duplicate(true)
	return fallback_out


func get_last_town_crowd_snapshot(settlement_id: String = "freeport") -> Dictionary:
	var key: String = settlement_id.strip_edges().to_lower()
	if key.is_empty():
		key = "freeport"
	if not _last_town_crowd_snapshots.has(key):
		return {}
	return (_last_town_crowd_snapshots[key] as Dictionary).duplicate(true)


# ------------------------------------------------------------------------------
# Regional World Event Scheduler Bridges (world_event_scheduler)
# ------------------------------------------------------------------------------

static func _war_alert_rank(alert_id: String) -> int:
	match _normalize_social_alert(alert_id):
		"raid":
			return 2
		"alert":
			return 1
		_:
			return 0


func _compute_aggregate_lair_raid_pressure() -> float:
	var max_p: float = 0.0
	for rp_v: Variant in _active_camp_raid_pressures:
		if rp_v is Dictionary:
			var intensity: float = float((rp_v as Dictionary).get("intensity_01", 0.0))
			if is_finite(intensity):
				max_p = maxf(max_p, clampf(intensity, 0.0, 1.0))
	return max_p


func _sync_world_event_alert(target_region: String, next_alert: String) -> void:
	var norm_next: String = _normalize_social_alert(next_alert)
	if norm_next == _world_event_war_alert:
		return
	var prev_alert: String = _world_event_war_alert
	_world_event_war_alert = norm_next
	var region_key: String = target_region.strip_edges()
	if region_key.is_empty():
		region_key = _current_sub_biome_id
	notify_warfront_changed(region_key, norm_next)
	if _context != null:
		_context.emit_domain_event(&"society.world_event_alert_changed", {
			"region_id": region_key,
			"prev_alert": prev_alert,
			"war_alert": norm_next,
		}, _last_tick)


func _compute_active_events_war_alert() -> String:
	var best_alert: String = "peace"
	var best_rank: int = 0
	for ev_v: Variant in _active_world_events:
		if not (ev_v is Dictionary):
			continue
		var ev: Dictionary = ev_v as Dictionary
		var st: String = str(ev.get("state", "spawning"))
		if st == "expired":
			continue
		var rec_alert: String = _normalize_social_alert(str(ev.get("recommended_war_alert", "peace")))
		if st == "resolving" and rec_alert == "raid":
			rec_alert = "alert"
		var r: int = _war_alert_rank(rec_alert)
		if r > best_rank:
			best_rank = r
			best_alert = rec_alert
	return best_alert


func _active_event_from_scheduled(ev: Dictionary) -> Dictionary:
	var raw_dur: float = float(ev.get("duration_s", 180.0))
	var total: float = raw_dur if (is_finite(raw_dur) and raw_dur > 0.0) else 180.0
	var spawning: float = maxf(1.0, minf(15.0, total * 0.25))
	var resolving: float = maxf(1.0, minf(20.0, total * 0.25))
	var active: float = maxf(10.0, total - spawning - resolving)
	var raw_cd: float = float(ev.get("cooldown_s", 0.0))
	var cd: float = raw_cd if (is_finite(raw_cd) and raw_cd > 0.0) else 0.0
	return {
		"event_id": str(ev.get("event_id", "")),
		"kind": str(ev.get("kind", "caravan_ambush")),
		"state": "spawning",
		"recommended_war_alert": _normalize_social_alert(str(ev.get("recommended_war_alert", "peace"))),
		"elapsed_s": 0.0,
		"spawning_duration_s": snappedf(spawning, 0.01),
		"active_duration_s": snappedf(active, 0.01),
		"resolving_duration_s": snappedf(resolving, 0.01),
		"resolved_early": false,
		"cooldown_s": snappedf(cd, 0.01),
	}


func schedule_regional_world_events(context: Dictionary, max_concurrent: int = 2) -> Dictionary:
	var eff_max: int = clampi(max_concurrent, 0, 16)
	var raw_weather: String = str(context.get("weather_id", context.get("weather", _current_weather_id)))
	var wx_info: Dictionary = _normalize_social_weather(raw_weather)
	var weather_norm: String = str(wx_info["weather"])
	var is_ashfall: bool = bool(context.get("is_ashfall", false)) or bool(wx_info["is_ashfall"])
	var is_foggy: bool = bool(context.get("is_foggy", false)) or bool(wx_info["is_foggy"])
	var phase_norm: String = _normalize_social_phase(str(context.get("phase", context.get("schedule_phase", "midday"))))
	if not context.has("phase") and not context.has("schedule_phase") and context.has("hour"):
		phase_norm = _hour_to_social_phase(float(context["hour"]))
	var sub_biome: String = str(context.get("sub_biome_id", _current_sub_biome_id)).strip_edges().to_lower()
	if sub_biome.is_empty():
		sub_biome = "dawncrest_alluvial_farmland"
	elif context.has("sub_biome_id"):
		_current_sub_biome_id = sub_biome
	var danger_tier: int = clampi(int(context.get("danger_tier", 1)), 1, 5)
	var pressure: float = _compute_aggregate_lair_raid_pressure()
	if context.has("lair_raid_pressure"):
		var raw_p: float = float(context["lair_raid_pressure"])
		pressure = clampf(raw_p, 0.0, 1.0) if is_finite(raw_p) else 0.0
	var seed_val: int = maxi(0, int(context.get("seed", 0)))
	var day_index: int = maxi(0, int(context.get("day_index", 0)))
	var nearby_settlement: String = str(context.get("nearby_settlement_id", "")).strip_edges()

	var active_ids: Array = []
	if context.has("active_event_ids") and context["active_event_ids"] is Array:
		for aid_v: Variant in (context["active_event_ids"] as Array):
			var aid_s: String = str(aid_v).strip_edges()
			if not aid_s.is_empty():
				active_ids.append(aid_s)
	else:
		for ev_v: Variant in _active_world_events:
			if ev_v is Dictionary and str((ev_v as Dictionary).get("state", "")) != "expired":
				active_ids.append(str((ev_v as Dictionary).get("event_id", "")))

	var cooldowns_arr: Array = []
	if context.has("cooldowns") and context["cooldowns"] is Array:
		cooldowns_arr = (context["cooldowns"] as Array).duplicate(true)
	else:
		for kind_k: Variant in _world_event_cooldowns.keys():
			var rem_s: float = float(_world_event_cooldowns[kind_k])
			if is_finite(rem_s) and rem_s > 0.0:
				cooldowns_arr.append({"kind": str(kind_k), "remaining_s": rem_s})

	var payload: Dictionary = {
		"seed": seed_val,
		"day_index": day_index,
		"phase": phase_norm,
		"weather": weather_norm,
		"is_ashfall": is_ashfall,
		"is_foggy": is_foggy,
		"sub_biome_id": sub_biome,
		"danger_tier": danger_tier,
		"lair_raid_pressure": pressure,
		"active_event_ids": active_ids,
		"cooldowns": cooldowns_arr,
	}
	if not nearby_settlement.is_empty():
		payload["nearby_settlement_id"] = nearby_settlement

	var decision: Dictionary = {}
	var backend: String = "gdscript_minimal_fallback"
	var agent = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("schedule_regional_world_events_json"):
		var raw_res: String = str(agent.call("schedule_regional_world_events_json", JSON.stringify(payload), eff_max))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			decision = parsed as Dictionary
			backend = "SeedNpcAgentNode"

	if decision.is_empty():
		decision = _fallback_schedule_regional_world_events(payload, eff_max)

	var existing_ids: Dictionary = {}
	for ev_v: Variant in _active_world_events:
		if ev_v is Dictionary:
			existing_ids[str((ev_v as Dictionary).get("event_id", ""))] = true

	for sched_v: Variant in (decision.get("scheduled", []) as Array):
		if not (sched_v is Dictionary):
			continue
		var sd: Dictionary = sched_v as Dictionary
		var eid: String = str(sd.get("event_id", ""))
		if not eid.is_empty() and not existing_ids.has(eid):
			_active_world_events.append(_active_event_from_scheduled(sd))
			existing_ids[eid] = true

	var agg_alert: String = _normalize_social_alert(str(decision.get("aggregate_war_alert", "peace")))
	var active_alert: String = _compute_active_events_war_alert()
	var effective_alert: String = agg_alert if _war_alert_rank(agg_alert) >= _war_alert_rank(active_alert) else active_alert
	_sync_world_event_alert(nearby_settlement if not nearby_settlement.is_empty() else sub_biome, effective_alert)

	decision["ok"] = bool(decision.get("ok", true))
	decision["backend"] = backend
	decision["is_ashfall"] = is_ashfall
	decision["is_foggy"] = is_foggy
	decision["lair_raid_pressure"] = pressure
	decision["recommended_war_alert"] = _world_event_war_alert
	_last_world_event_decision = decision.duplicate(true)
	return decision


func advance_world_event_lifecycle(dt_s: float) -> Dictionary:
	var dt: float = dt_s if (is_finite(dt_s) and dt_s > 0.0) else 0.0
	var expired_cds: Array[String] = []
	for kind_k: Variant in _world_event_cooldowns.keys():
		var rem: float = float(_world_event_cooldowns[kind_k]) - dt
		if not is_finite(rem) or rem <= 0.0:
			expired_cds.append(str(kind_k))
		else:
			_world_event_cooldowns[kind_k] = rem
	for ek: String in expired_cds:
		_world_event_cooldowns.erase(ek)

	if _active_world_events.is_empty():
		_sync_world_event_alert(_current_sub_biome_id, "peace")
		var empty_res: Dictionary = {
			"ok": true,
			"backend": "SeedNpcAgentNode" if (_ensure_rust_npc_agent() != null and _ensure_rust_npc_agent().has_method("advance_world_event_lifecycle_json")) else "gdscript_minimal_fallback",
			"events": [],
			"transitions": [],
			"expired_event_ids": [],
			"newly_started_cooldowns": [],
			"settlement_war_alert": "peace",
			"recommended_war_alert": "peace",
		}
		_last_world_event_tick = empty_res.duplicate(true)
		return empty_res

	var tick_res: Dictionary = {}
	var backend: String = "gdscript_minimal_fallback"
	var agent = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("advance_world_event_lifecycle_json"):
		var raw_tick: String = str(agent.call("advance_world_event_lifecycle_json", JSON.stringify(_active_world_events), dt))
		var parsed: Variant = JSON.parse_string(raw_tick)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			tick_res = parsed as Dictionary
			backend = "SeedNpcAgentNode"

	if tick_res.is_empty():
		tick_res = _fallback_advance_world_event_lifecycle(_active_world_events, dt)

	for cd_v: Variant in (tick_res.get("newly_started_cooldowns", []) as Array):
		if not (cd_v is Dictionary):
			continue
		var cd_rec: Dictionary = cd_v as Dictionary
		var kind_s: String = str(cd_rec.get("kind", "")).strip_edges()
		var cd_s: float = float(cd_rec.get("cooldown_s", 0.0))
		if not kind_s.is_empty() and is_finite(cd_s) and cd_s > 0.0:
			_world_event_cooldowns[kind_s] = maxf(float(_world_event_cooldowns.get(kind_s, 0.0)), cd_s)

	var next_active: Array = []
	for ev_v: Variant in (tick_res.get("events", []) as Array):
		if ev_v is Dictionary and str((ev_v as Dictionary).get("state", "")) != "expired":
			next_active.append((ev_v as Dictionary).duplicate(true))
	_active_world_events = next_active

	var next_alert: String = _normalize_social_alert(str(tick_res.get("settlement_war_alert", "peace")))
	_sync_world_event_alert(_current_sub_biome_id, next_alert)

	tick_res["ok"] = bool(tick_res.get("ok", true))
	tick_res["backend"] = backend
	tick_res["recommended_war_alert"] = next_alert
	_last_world_event_tick = tick_res.duplicate(true)
	return tick_res


func get_active_world_events() -> Array:
	return _active_world_events.duplicate(true)


func _fallback_schedule_regional_world_events(payload: Dictionary, max_concurrent: int) -> Dictionary:
	var sub_biome: String = str(payload.get("sub_biome_id", "unknown")).strip_edges().to_lower()
	if sub_biome.is_empty():
		sub_biome = "unknown"
	var active_set: Dictionary = {}
	for aid_v: Variant in (payload.get("active_event_ids", []) as Array):
		var s: String = str(aid_v).strip_edges().to_lower()
		if not s.is_empty():
			active_set[s] = true
	var active_count: int = active_set.size()
	var available_slots: int = maxi(0, max_concurrent - active_count)
	if available_slots == 0:
		return {
			"ok": true,
			"scheduled": [],
			"normalized_sub_biome": sub_biome,
			"active_count": active_count,
			"available_slots": 0,
			"skipped_duplicate_count": 0,
			"skipped_cooldown_count": 0,
			"aggregate_war_alert": "peace",
		}
	var cd_kinds: Dictionary = {}
	for cd_v: Variant in (payload.get("cooldowns", []) as Array):
		if cd_v is Dictionary:
			var rem: float = float((cd_v as Dictionary).get("remaining_s", 0.0))
			if is_finite(rem) and rem > 0.0:
				cd_kinds[str((cd_v as Dictionary).get("kind", ""))] = true

	var pressure: float = clampf(float(payload.get("lair_raid_pressure", 0.0)), 0.0, 1.0)
	var danger: int = clampi(int(payload.get("danger_tier", 1)), 1, 5)
	var phase: String = str(payload.get("phase", "midday"))
	var weather: String = str(payload.get("weather", "clear"))
	var is_ashfall: bool = bool(payload.get("is_ashfall", false))
	var is_foggy: bool = bool(payload.get("is_foggy", false))
	var day_i: int = int(payload.get("day_index", 0))
	var seed_i: int = int(payload.get("seed", 0))
	var settle: String = str(payload.get("nearby_settlement_id", "")).strip_edges().to_lower()
	var is_sub: bool = sub_biome in ["underdark_mycelium_cavern", "deepwell_salt_karst_darkriver"]
	var is_trade: bool = sub_biome in ["dawncrest_alluvial_farmland", "steppe_windgrass_plateau", "amber_canyon_badlands", "birch_sunlit_grove", "coastal_saltmarsh_harbor", "ancient_dense_pinewood"]
	var is_clear_day: bool = weather == "clear" and not is_ashfall and phase in ["dawn", "morning", "midday"]
	var is_night_dusk: bool = phase in ["evening", "night"]

	var specs: Array = []
	if pressure >= 0.70:
		specs.append(["warband_raid_march", "raid", 3 if (danger >= 3 or pressure >= 0.88) else 2, ("%s_outer_gate" % settle) if not settle.is_empty() else "frontier_warband_corridor", 240.0, 600.0, 1.45 + (pressure - 0.70) * 0.8, "orc"])
	if (sub_biome == "cinder_charred_thicket" and (is_ashfall or is_night_dusk or weather == "storm")) or (is_ashfall and is_night_dusk and not is_sub):
		var calert: String = "raid" if (danger >= 3 and pressure >= 0.65) else "alert"
		specs.append(["cinder_cult_ritual_surge", calert, clampi(danger, 1, 3), "geo_cinder_obsidian_fumarole_spire", 210.0, 540.0, 1.08 if (sub_biome == "cinder_charred_thicket" and is_ashfall) else 0.74, "fire_elemental"])
	if (sub_biome == "mistfen_willow_mire" and (phase == "night" or is_foggy or (phase == "evening" and weather == "rain"))) or (sub_biome == "coastal_saltmarsh_harbor" and phase == "night" and is_foggy):
		specs.append(["sunken_bell_mist_procession", "alert", clampi(danger, 1, 3), "labyrinth_03_sunken_bell_black_marsh_aqueduct", 220.0, 480.0, 1.04, "ghost"])
	if is_sub:
		specs.append(["side_well_deep_breach", "raid" if (pressure >= 0.70 or danger >= 4) else "alert", clampi(danger, 2, 3), "labyrinth_07_dwarven_geothermal_fissure" if sub_biome == "deepwell_salt_karst_darkriver" else "labyrinth_02_emerald_giant_root_cavern", 240.0, 540.0, 0.98 + float(danger) * 0.04, "kobold"])
	if danger >= 3:
		specs.append(["apex_beast_territory_hunt", "raid" if pressure >= 0.70 else "alert", 3, "frontier_apex_den", 300.0, 720.0, 0.72 + float(danger - 2) * 0.10, "troll"])
	if is_clear_day and is_trade and not is_foggy and pressure < 0.70:
		specs.append(["wayfarer_merchant_bivouac", "peace", 0, ("%s_road_bivouac" % settle) if not settle.is_empty() else "grain_road_camp", 300.0, 420.0, 0.78 - pressure * 0.28, null])
	if (is_trade and (is_clear_day or phase == "evening")) or (not is_sub and pressure >= 0.35):
		specs.append(["caravan_ambush", "raid" if pressure >= 0.70 else "alert", clampi(danger, 1, 3), ("%s_approach_road" % settle) if not settle.is_empty() else "grain_road_bridge", 180.0, 360.0, 0.70 + pressure * 0.35, "bandit"])

	var candidates: Array = []
	for sp_v: Variant in specs:
		var sp: Array = sp_v as Array
		var kind_s: String = str(sp[0])
		var h: int = absi(("%d:%d:%s:%s:%s" % [seed_i, day_i, phase, sub_biome, kind_s]).hash())
		var eid: String = "evt:%s:%s:d%03d:%s:%08x" % [kind_s, sub_biome, day_i, phase, h]
		candidates.append({
			"event_id": eid,
			"kind": kind_s,
			"sub_biome_id": sub_biome,
			"recommended_war_alert": str(sp[1]),
			"hostile_species_hint": sp[7],
			"recommended_lair_tier": int(sp[2]),
			"landmark_anchor_hint": str(sp[3]),
			"duration_s": float(sp[4]),
			"reward_tier": maxi(1, int(sp[2])),
			"spawn_budget": 3 if int(sp[2]) == 0 else (3 + int(sp[2])),
			"cooldown_s": float(sp[5]),
			"priority_score": snappedf(float(sp[6]), 0.0001),
		})
	candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var sa: float = float(a["priority_score"])
		var sb: float = float(b["priority_score"])
		if sa != sb:
			return sa > sb
		return str(a["event_id"]) < str(b["event_id"])
	)

	var scheduled: Array = []
	var skip_dup: int = 0
	var skip_cd: int = 0
	var agg_alert: String = "peace"
	for cand_v: Variant in candidates:
		if scheduled.size() >= available_slots:
			break
		var cand: Dictionary = cand_v as Dictionary
		var kind_c: String = str(cand["kind"])
		var prefix: String = "evt:%s:%s:" % [kind_c, sub_biome]
		var is_dup: bool = active_set.has(str(cand["event_id"]).to_lower()) or active_set.has(kind_c)
		if not is_dup:
			for ak_v: Variant in active_set.keys():
				if str(ak_v).begins_with(prefix):
					is_dup = true
					break
		if is_dup:
			skip_dup += 1
			continue
		if cd_kinds.has(kind_c):
			skip_cd += 1
			continue
		scheduled.append(cand)
		var ca: String = str(cand["recommended_war_alert"])
		if _war_alert_rank(ca) > _war_alert_rank(agg_alert):
			agg_alert = ca

	return {
		"ok": true,
		"scheduled": scheduled,
		"normalized_sub_biome": sub_biome,
		"active_count": active_count,
		"available_slots": available_slots,
		"skipped_duplicate_count": skip_dup,
		"skipped_cooldown_count": skip_cd,
		"aggregate_war_alert": agg_alert,
	}


func _fallback_advance_world_event_lifecycle(events: Array, dt_s: float) -> Dictionary:
	var dt: float = dt_s if (is_finite(dt_s) and dt_s > 0.0) else 0.0
	var by_id: Dictionary = {}
	for ev_v: Variant in events:
		if ev_v is Dictionary:
			var ev: Dictionary = (ev_v as Dictionary).duplicate(true)
			var eid: String = str(ev.get("event_id", "")).strip_edges()
			if eid.is_empty():
				eid = "evt:unnamed:%s" % str(ev.get("kind", "caravan_ambush"))
			if not by_id.has(eid):
				ev["event_id"] = eid
				by_id[eid] = ev
	var sorted_ids: Array = by_id.keys()
	sorted_ids.sort()

	var updated: Array = []
	var transitions: Array = []
	var expired_ids: Array = []
	var started_cds: Array = []
	var settle_alert: String = "peace"
	for id_v: Variant in sorted_ids:
		var ev: Dictionary = by_id[id_v] as Dictionary
		var t_spawn: float = maxf(0.0, float(ev.get("spawning_duration_s", 15.0)))
		var t_act: float = maxf(0.0, float(ev.get("active_duration_s", 120.0)))
		var t_res: float = maxf(0.0, float(ev.get("resolving_duration_s", 20.0)))
		var t_resolving: float = t_spawn + t_act
		var t_expired: float = t_resolving + t_res
		var cur_st: String = str(ev.get("state", "spawning"))
		var started_exp: bool = cur_st == "expired"
		var elapsed: float = maxf(0.0, float(ev.get("elapsed_s", 0.0))) + dt
		var kind_s: String = str(ev.get("kind", "caravan_ambush"))
		var eid_s: String = str(ev["event_id"])
		if bool(ev.get("resolved_early", false)) and cur_st in ["spawning", "active"]:
			transitions.append({"event_id": eid_s, "kind": kind_s, "from": cur_st, "to": "resolving"})
			cur_st = "resolving"
			elapsed = maxf(elapsed, t_resolving)
		if cur_st == "spawning" and elapsed >= t_spawn and (dt > 0.0 or t_spawn > 0.0):
			transitions.append({"event_id": eid_s, "kind": kind_s, "from": "spawning", "to": "active"})
			cur_st = "active"
		if cur_st == "active" and elapsed >= t_resolving and (dt > 0.0 or t_resolving > 0.0):
			transitions.append({"event_id": eid_s, "kind": kind_s, "from": "active", "to": "resolving"})
			cur_st = "resolving"
		if cur_st == "resolving" and elapsed >= t_expired and (dt > 0.0 or t_expired > 0.0):
			transitions.append({"event_id": eid_s, "kind": kind_s, "from": "resolving", "to": "expired"})
			cur_st = "expired"
		ev["state"] = cur_st
		ev["elapsed_s"] = snappedf(elapsed, 0.0001)
		var rec_a: String = _normalize_social_alert(str(ev.get("recommended_war_alert", "peace")))
		if cur_st in ["spawning", "active"]:
			if _war_alert_rank(rec_a) > _war_alert_rank(settle_alert):
				settle_alert = rec_a
		elif cur_st == "resolving":
			var capped: String = "alert" if rec_a == "raid" else rec_a
			if _war_alert_rank(capped) > _war_alert_rank(settle_alert):
				settle_alert = capped
		else:
			expired_ids.append(eid_s)
			if not started_exp:
				started_cds.append({"event_id": eid_s, "kind": kind_s, "cooldown_s": maxf(0.0, float(ev.get("cooldown_s", 0.0)))})
		updated.append(ev)

	return {
		"ok": true,
		"events": updated,
		"transitions": transitions,
		"expired_event_ids": expired_ids,
		"newly_started_cooldowns": started_cds,
		"settlement_war_alert": settle_alert,
	}


# ------------------------------------------------------------------------------
# Living Ecosystem Food-Chain & Migration Bridges (ecosystem_migration)
# ------------------------------------------------------------------------------

static func _ecosystem_trophic_rank(tier_id: String) -> int:
	match tier_id.strip_edges().to_lower():
		"ambient_prey":
			return 0
		"forager_herd":
			return 1
		"camp_raider":
			return 2
		"pack_predator", "nocturnal_stalker":
			return 3
		"apex_territorial":
			return 5
		_:
			return 0


static func _ecosystem_is_prey(tier_id: String) -> bool:
	var norm: String = tier_id.strip_edges().to_lower()
	return norm == "ambient_prey" or norm == "forager_herd"


static func _ecosystem_sub_biome_profiles() -> Dictionary:
	return {
		"birch_sunlit_grove": {"shelter": 0.72, "forage": 0.85, "volcanic": false, "subterranean": false, "trade": true, "neighbors": ["ancient_dense_pinewood", "dawncrest_alluvial_farmland", "highland_windswept_larch", "mistfen_willow_mire"]},
		"ancient_dense_pinewood": {"shelter": 0.86, "forage": 0.68, "volcanic": false, "subterranean": false, "trade": true, "neighbors": ["birch_sunlit_grove", "highland_windswept_larch", "mistfen_willow_mire", "underdark_mycelium_cavern"]},
		"mistfen_willow_mire": {"shelter": 0.70, "forage": 0.76, "volcanic": false, "subterranean": false, "trade": false, "neighbors": ["ancient_dense_pinewood", "birch_sunlit_grove", "coastal_saltmarsh_harbor", "underdark_mycelium_cavern"]},
		"highland_windswept_larch": {"shelter": 0.56, "forage": 0.52, "volcanic": false, "subterranean": false, "trade": false, "neighbors": ["alpine_frost_ridge", "ancient_dense_pinewood", "birch_sunlit_grove", "cinder_charred_thicket", "steppe_windgrass_plateau"]},
		"alpine_frost_ridge": {"shelter": 0.42, "forage": 0.25, "volcanic": false, "subterranean": false, "trade": false, "neighbors": ["cinder_charred_thicket", "deepwell_salt_karst_darkriver", "highland_windswept_larch"]},
		"cinder_charred_thicket": {"shelter": 0.35, "forage": 0.22, "volcanic": true, "subterranean": false, "trade": false, "neighbors": ["alpine_frost_ridge", "amber_canyon_badlands", "deepwell_salt_karst_darkriver", "highland_windswept_larch"]},
		"coastal_saltmarsh_harbor": {"shelter": 0.60, "forage": 0.72, "volcanic": false, "subterranean": false, "trade": true, "neighbors": ["amber_canyon_badlands", "dawncrest_alluvial_farmland", "mistfen_willow_mire"]},
		"steppe_windgrass_plateau": {"shelter": 0.32, "forage": 0.80, "volcanic": false, "subterranean": false, "trade": true, "neighbors": ["amber_canyon_badlands", "dawncrest_alluvial_farmland", "highland_windswept_larch"]},
		"amber_canyon_badlands": {"shelter": 0.50, "forage": 0.38, "volcanic": false, "subterranean": false, "trade": true, "neighbors": ["cinder_charred_thicket", "coastal_saltmarsh_harbor", "deepwell_salt_karst_darkriver", "steppe_windgrass_plateau"]},
		"dawncrest_alluvial_farmland": {"shelter": 0.64, "forage": 0.94, "volcanic": false, "subterranean": false, "trade": true, "neighbors": ["birch_sunlit_grove", "coastal_saltmarsh_harbor", "steppe_windgrass_plateau"]},
		"underdark_mycelium_cavern": {"shelter": 0.96, "forage": 0.48, "volcanic": false, "subterranean": true, "trade": false, "neighbors": ["ancient_dense_pinewood", "deepwell_salt_karst_darkriver", "mistfen_willow_mire"]},
		"deepwell_salt_karst_darkriver": {"shelter": 0.94, "forage": 0.34, "volcanic": false, "subterranean": true, "trade": false, "neighbors": ["alpine_frost_ridge", "amber_canyon_badlands", "cinder_charred_thicket", "underdark_mycelium_cavern"]},
	}


func resolve_diurnal_lair_shift(request: Dictionary) -> Dictionary:
	var species_id: String = str(request.get("species", request.get("species_id", ""))).strip_edges()
	if species_id.is_empty():
		return {"ok": false, "error": "missing_species", "backend": "gdscript_minimal_fallback"}
	var tier_id: String = str(request.get("tier", "forager_herd")).strip_edges().to_lower()
	if tier_id.is_empty():
		tier_id = "forager_herd"
	var phase_norm: String = _normalize_social_phase(str(request.get("phase", request.get("schedule_phase", "midday"))))
	if not request.has("phase") and not request.has("schedule_phase") and request.has("hour"):
		phase_norm = _hour_to_social_phase(float(request["hour"]))
	var raw_weather: String = str(request.get("weather_id", request.get("weather", _current_weather_id)))
	var wx_info: Dictionary = _normalize_social_weather(raw_weather)
	var weather_norm: String = str(wx_info["weather"])
	var is_ashfall: bool = bool(request.get("is_ashfall", false)) or bool(wx_info["is_ashfall"])
	var payload: Dictionary = {
		"species": species_id,
		"tier": tier_id,
		"phase": phase_norm,
		"weather": weather_norm,
		"is_ashfall": is_ashfall,
	}
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("resolve_diurnal_lair_shift_json"):
		var raw_res: String = str(agent.call("resolve_diurnal_lair_shift_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_resolve_diurnal_lair_shift(payload)


func _fallback_resolve_diurnal_lair_shift(payload: Dictionary) -> Dictionary:
	var species_id: String = str(payload.get("species", ""))
	var species_l: String = species_id.to_lower()
	var tier_id: String = str(payload.get("tier", "forager_herd")).to_lower()
	var phase: String = str(payload.get("phase", "midday")).to_lower()
	var weather: String = str(payload.get("weather", "clear")).to_lower()
	var is_ashfall: bool = bool(payload.get("is_ashfall", false))
	var severe: bool = weather == "storm" or is_ashfall
	var mild_inclement: bool = weather == "rain" or weather == "snow"
	var mode: String = "active_patrol"
	var vis: float = 0.72
	var cover: float = 16.0
	if species_l == "fire_elemental" and (weather == "rain" or weather == "storm"):
		mode = "storm_sheltering"
		vis = 0.28
		cover = 3.0
	elif species_l == "ice_elemental" and is_ashfall:
		mode = "storm_sheltering"
		vis = 0.24
		cover = 3.0
	elif _ecosystem_is_prey(tier_id):
		if severe or (tier_id == "ambient_prey" and weather == "snow"):
			mode = "storm_sheltering"
			vis = 0.14 if tier_id == "ambient_prey" else 0.20
			cover = 1.8 if tier_id == "ambient_prey" else 2.8
		elif phase == "night":
			mode = "lair_resting"
			vis = 0.15 if tier_id == "ambient_prey" else 0.22
			cover = 2.2 if tier_id == "ambient_prey" else 3.5
		else:
			mode = "foraging_open"
			vis = 0.90 if (tier_id == "forager_herd" and phase == "morning") else (0.56 if phase == "evening" else 0.76)
			cover = 24.0 if (tier_id == "forager_herd" and phase == "morning") else (11.0 if phase == "evening" else 15.0)
			if mild_inclement:
				vis *= 0.82
				cover *= 0.75
	elif severe:
		mode = "storm_sheltering"
		vis = 0.22
		cover = 3.2
	elif tier_id == "nocturnal_stalker":
		if phase == "evening" or phase == "night":
			mode = "nocturnal_prowl"
			vis = 0.90 if phase == "night" else 0.74
			cover = 22.0 if phase == "night" else 15.0
		else:
			mode = "lair_resting"
			vis = 0.14 if phase == "midday" else 0.24
			cover = 1.8 if phase == "midday" else 3.2
	elif phase == "night":
		mode = "lair_resting"
		vis = 0.24
		cover = 3.6
	else:
		mode = "active_patrol"
		vis = 0.88 if tier_id == "apex_territorial" else 0.80
		cover = 26.0 if tier_id == "apex_territorial" else 18.0
		if mild_inclement:
			vis *= 0.85
			cover *= 0.78
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"species": species_id,
		"mode": mode,
		"visibility_weight_01": snappedf(clampf(vis, 0.0, 1.0), 0.0001),
		"preferred_cover_distance_m": snappedf(maxf(1.5, cover), 0.01),
	}


func resolve_predator_prey_encounter(request: Dictionary) -> Dictionary:
	var predator: String = str(request.get("predator", request.get("predator_species", ""))).strip_edges()
	var prey: String = str(request.get("prey", request.get("prey_species", ""))).strip_edges()
	if predator.is_empty() or prey.is_empty():
		return {"ok": false, "error": "missing_species", "backend": "gdscript_minimal_fallback"}
	var pred_tier: String = str(request.get("predator_tier", "pack_predator")).strip_edges().to_lower()
	var prey_tier: String = str(request.get("prey_tier", "ambient_prey")).strip_edges().to_lower()
	var group_size: int = maxi(0, int(request.get("prey_group_size", 1)))
	var raw_wind: float = float(request.get("wind_dir_deg", 0.0))
	var wind_dir: float = raw_wind if is_finite(raw_wind) else 0.0
	var raw_dist: float = float(request.get("distance_m", 0.0))
	var seed_val: int = maxi(0, int(request.get("seed", 0)))
	if not is_finite(raw_dist):
		return {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"outcome": "ignore",
			"flee_bearing_deg": 0.0,
			"alert_radius_m": snappedf(clampf(28.0 + float(mini(group_size, 12)) * 0.75, 10.0, 96.0), 0.01),
			"pursuit_duration_s": 0.0,
		}
	var payload: Dictionary = {
		"predator": predator,
		"predator_tier": pred_tier,
		"prey": prey,
		"prey_tier": prey_tier,
		"prey_group_size": group_size,
		"wind_dir_deg": wind_dir,
		"distance_m": maxf(0.0, raw_dist),
		"seed": seed_val,
	}
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("resolve_predator_prey_encounter_json"):
		var raw_res: String = str(agent.call("resolve_predator_prey_encounter_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_resolve_predator_prey_encounter(payload)


func _fallback_resolve_predator_prey_encounter(payload: Dictionary) -> Dictionary:
	var predator: String = str(payload.get("predator", "")).to_lower()
	var pred_tier: String = str(payload.get("predator_tier", "pack_predator")).to_lower()
	var prey: String = str(payload.get("prey", "")).to_lower()
	var prey_tier: String = str(payload.get("prey_tier", "ambient_prey")).to_lower()
	var group_size: int = maxi(0, int(payload.get("prey_group_size", 1)))
	var wind_dir: float = float(payload.get("wind_dir_deg", 0.0))
	var dist: float = maxf(0.0, float(payload.get("distance_m", 0.0)))
	var seed_val: int = int(payload.get("seed", 0))
	var alert_r: float = snappedf(clampf(28.0 + float(mini(group_size, 12)) * 0.75, 10.0, 96.0), 0.01)
	if group_size == 0 or dist > alert_r:
		return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "ignore", "flee_bearing_deg": 0.0, "alert_radius_m": alert_r, "pursuit_duration_s": 0.0}
	var h: int = absi(("%d:%s:%s:%s:%s:%d" % [seed_val, predator, pred_tier, prey, prey_tier, group_size]).hash())
	var jitter_unit: float = float(h % 10000) / 10000.0
	var downwind: float = snappedf(fposmod(wind_dir + (jitter_unit - 0.5) * 16.0, 360.0), 0.01)
	if downwind >= 360.0:
		downwind = 0.0
	if pred_tier == "apex_territorial" and prey_tier == "apex_territorial":
		return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "apex_territorial_clash", "flee_bearing_deg": 0.0, "alert_radius_m": alert_r, "pursuit_duration_s": snappedf(25.0 + jitter_unit * 20.0, 0.01)}
	if predator == prey or (_ecosystem_is_prey(pred_tier) and _ecosystem_is_prey(prey_tier)):
		return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "ignore", "flee_bearing_deg": 0.0, "alert_radius_m": alert_r, "pursuit_duration_s": 0.0}
	var pred_rank: int = _ecosystem_trophic_rank(pred_tier)
	var prey_rank: int = _ecosystem_trophic_rank(prey_tier)
	if pred_rank < prey_rank:
		return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "scavenge_retreat", "flee_bearing_deg": downwind, "alert_radius_m": alert_r, "pursuit_duration_s": snappedf(10.0 + jitter_unit * 10.0, 0.01)}
	var is_stalker_or_pack: bool = pred_tier == "pack_predator" or pred_tier == "nocturnal_stalker"
	if prey_tier == "forager_herd":
		if group_size >= 10 and pred_tier != "apex_territorial":
			return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "defensive_circle", "flee_bearing_deg": 0.0, "alert_radius_m": alert_r, "pursuit_duration_s": snappedf(12.0 + jitter_unit * 8.0, 0.01)}
		if is_stalker_or_pack and dist <= alert_r * 0.60:
			return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "pack_ambush_hunt", "flee_bearing_deg": 0.0, "alert_radius_m": alert_r, "pursuit_duration_s": snappedf(18.0 + jitter_unit * 14.0, 0.01)}
		return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "herd_flee_downwind", "flee_bearing_deg": downwind, "alert_radius_m": alert_r, "pursuit_duration_s": snappedf(14.0 + jitter_unit * 12.0, 0.01)}
	if prey_tier == "ambient_prey":
		if is_stalker_or_pack and dist <= alert_r * 0.70:
			return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "pack_ambush_hunt", "flee_bearing_deg": 0.0, "alert_radius_m": alert_r, "pursuit_duration_s": snappedf(12.0 + jitter_unit * 10.0, 0.01)}
		return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "herd_flee_downwind", "flee_bearing_deg": downwind, "alert_radius_m": alert_r, "pursuit_duration_s": snappedf(10.0 + jitter_unit * 8.0, 0.01)}
	if is_stalker_or_pack and prey_tier == "camp_raider":
		return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "pack_ambush_hunt", "flee_bearing_deg": 0.0, "alert_radius_m": alert_r, "pursuit_duration_s": snappedf(16.0 + jitter_unit * 12.0, 0.01)}
	return {"ok": true, "backend": "gdscript_minimal_fallback", "outcome": "scavenge_retreat", "flee_bearing_deg": downwind, "alert_radius_m": alert_r, "pursuit_duration_s": snappedf(8.0 + jitter_unit * 8.0, 0.01)}


func step_biome_ecosystem_migration(populations: Array, context: Dictionary = {}) -> Dictionary:
	var raw_weather: String = str(context.get("weather_id", context.get("weather", _current_weather_id)))
	var wx_info: Dictionary = _normalize_social_weather(raw_weather)
	var weather_norm: String = str(wx_info["weather"])
	var is_ashfall: bool = bool(context.get("is_ashfall", false)) or bool(wx_info["is_ashfall"])
	var active_event_v: Variant = context.get("active_event", null)
	var active_event: Variant = null
	if active_event_v != null:
		var ev_s: String = str(active_event_v).strip_edges().to_lower()
		if not ev_s.is_empty():
			active_event = ev_s
	var day_index: int = maxi(0, int(context.get("day_index", 0)))
	var seed_val: int = maxi(0, int(context.get("seed", 0)))
	var sanitized_pops: Array = []
	for item_v: Variant in populations:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var sub_biome_id: String = str(item.get("sub_biome_id", "")).strip_edges().to_lower()
		var species_id: String = str(item.get("species", item.get("species_id", ""))).strip_edges()
		var tier_id: String = str(item.get("tier", "forager_herd")).strip_edges().to_lower()
		if sub_biome_id.is_empty() or species_id.is_empty():
			continue
		var raw_hunger: float = float(item.get("hunger_01", 0.0))
		var raw_threat: float = float(item.get("threat_pressure_01", 0.0))
		sanitized_pops.append({
			"sub_biome_id": sub_biome_id,
			"species": species_id,
			"tier": tier_id if not tier_id.is_empty() else "forager_herd",
			"headcount": maxi(0, int(item.get("headcount", 0))),
			"hunger_01": clampf(raw_hunger, 0.0, 1.0) if is_finite(raw_hunger) else 0.0,
			"threat_pressure_01": clampf(raw_threat, 0.0, 1.0) if is_finite(raw_threat) else 0.0,
			"home_lair_tier": clampi(int(item.get("home_lair_tier", 1)), 0, 3),
		})
	var payload: Dictionary = {
		"populations": sanitized_pops,
		"weather": weather_norm,
		"is_ashfall": is_ashfall,
		"active_event": active_event,
		"day_index": day_index,
		"seed": seed_val,
	}
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("step_biome_ecosystem_migration_json"):
		var raw_res: String = str(agent.call("step_biome_ecosystem_migration_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_step_biome_ecosystem_migration(payload)


func _fallback_step_biome_ecosystem_migration(payload: Dictionary) -> Dictionary:
	var profiles: Dictionary = _ecosystem_sub_biome_profiles()
	var pops: Array = payload.get("populations", []) as Array
	var weather: String = str(payload.get("weather", "clear")).to_lower()
	var is_ashfall: bool = bool(payload.get("is_ashfall", false))
	var active_event: String = str(payload.get("active_event", "")) if payload.get("active_event", null) != null else ""
	var biome_totals: Dictionary = {}
	var biome_prey: Dictionary = {}
	for pv: Variant in pops:
		if not (pv is Dictionary):
			continue
		var p: Dictionary = pv as Dictionary
		var bid: String = str(p.get("sub_biome_id", "")).to_lower()
		var hc: int = maxi(0, int(p.get("headcount", 0)))
		if not profiles.has(bid) or hc == 0:
			continue
		biome_totals[bid] = int(biome_totals.get(bid, 0)) + hc
		if _ecosystem_is_prey(str(p.get("tier", ""))):
			biome_prey[bid] = int(biome_prey.get(bid, 0)) + hc

	var decisions: Array = []
	for pv: Variant in pops:
		if not (pv is Dictionary):
			continue
		var p: Dictionary = pv as Dictionary
		var from_id: String = str(p.get("sub_biome_id", "")).to_lower()
		var hc: int = maxi(0, int(p.get("headcount", 0)))
		if not profiles.has(from_id) or hc == 0:
			continue
		var origin: Dictionary = profiles[from_id] as Dictionary
		var tier_id: String = str(p.get("tier", "forager_herd")).to_lower()
		var species_id: String = str(p.get("species", ""))
		var hunger: float = clampf(float(p.get("hunger_01", 0.0)), 0.0, 1.0)
		var threat: float = clampf(float(p.get("threat_pressure_01", 0.0)), 0.0, 1.0)
		var is_prey: bool = _ecosystem_is_prey(tier_id)
		var reason: String = ""
		var urgency: float = 0.0
		if is_ashfall and not bool(origin["subterranean"]):
			reason = "storm_ashfall_refuge"
			urgency = 0.86 if bool(origin["volcanic"]) else 0.68
		elif weather == "storm" and not bool(origin["subterranean"]) and float(origin["shelter"]) < 0.70:
			reason = "storm_ashfall_refuge"
			urgency = 0.56 + (0.75 - float(origin["shelter"])) * 0.45 + (0.14 if is_prey else 0.0)
		if active_event == "warband_raid_march" and tier_id == "camp_raider" and hc >= 2 and 0.80 > urgency:
			reason = "raid_staging_advance"
			urgency = 0.80
		elif active_event == "side_well_deep_breach" and bool(origin["subterranean"]) and not is_prey and 0.78 > urgency:
			reason = "event_pressure_shift"
			urgency = 0.78
		var threat_gate: float = 0.85 if tier_id == "apex_territorial" else 0.60
		if threat >= threat_gate:
			var tu: float = 0.60 + ((threat - threat_gate) / maxf(0.05, 1.0 - threat_gate)) * 0.36
			if tu > urgency:
				reason = "threat_evacuation"
				urgency = tu
		if hunger >= 0.65:
			var hu: float = 0.58 + ((hunger - 0.65) / 0.35) * 0.34
			if hu > urgency:
				reason = "hunger_forage_push"
				urgency = hu
		var b_total: int = int(biome_totals.get(from_id, 0))
		if hc >= 16 or b_total >= 28:
			var cr: float = maxf(float(hc) / 16.0, float(b_total) / 28.0)
			var ou: float = clampf(0.48 + (cr - 1.0) * 0.30, 0.48, 0.85)
			if ou > urgency:
				reason = "overcrowding_dispersal"
				urgency = ou
		if reason.is_empty():
			continue
		var best_to: String = ""
		var best_score: float = -9999.0
		for n_v: Variant in (origin["neighbors"] as Array):
			var nid: String = str(n_v)
			var dest: Dictionary = profiles[nid] as Dictionary
			var d_total: float = float(biome_totals.get(nid, 0))
			var d_prey: float = float(biome_prey.get(nid, 0))
			var crowd_pen: float = minf(1.0, d_total / 30.0)
			var score: float = 0.0
			if reason == "storm_ashfall_refuge":
				score = float(dest["shelter"]) * 1.15 + (0.25 if bool(dest["subterranean"]) else 0.0) - (0.60 if bool(dest["volcanic"]) else 0.0) - crowd_pen * 0.15
			elif reason == "hunger_forage_push":
				score = (minf(1.0, d_prey / 12.0) * 0.85 + float(dest["forage"]) * 0.40) if not is_prey else (float(dest["forage"]) * 1.05)
			elif reason == "raid_staging_advance":
				score = (0.55 if bool(dest["trade"]) else 0.0) + float(dest["forage"]) * 0.35 - (0.35 if bool(dest["subterranean"]) else 0.0)
			elif reason == "overcrowding_dispersal":
				score = (1.0 - crowd_pen) * 0.90 + float(dest["forage"]) * 0.30
			else:
				score = float(dest["shelter"]) * 0.70 - crowd_pen * 0.20
			if best_to.is_empty() or score > best_score or (score == best_score and nid < best_to):
				best_to = nid
				best_score = score
		if best_to.is_empty():
			continue
		var frac: float = (0.25 + urgency * 0.20) if reason == "overcrowding_dispersal" else (0.30 + urgency * 0.30 if reason == "raid_staging_advance" else 0.20 + urgency * 0.45)
		var count: int = clampi(int(round(float(hc) * frac)), 1, hc)
		decisions.append({
			"from_sub_biome": from_id,
			"to_sub_biome": best_to,
			"species": species_id,
			"migrating_count": count,
			"reason": reason,
			"urgency_01": snappedf(clampf(urgency, 0.0, 1.0), 0.0001),
		})
	decisions.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var ua: float = float(a["urgency_01"])
		var ub: float = float(b["urgency_01"])
		if ua != ub:
			return ua > ub
		if str(a["from_sub_biome"]) != str(b["from_sub_biome"]):
			return str(a["from_sub_biome"]) < str(b["from_sub_biome"])
		return str(a["to_sub_biome"]) < str(b["to_sub_biome"])
	)
	return {"ok": true, "backend": "gdscript_minimal_fallback", "decisions": decisions}


# ------------------------------------------------------------------------------
# Faction Diplomacy, Trade Route Economy & Bounty Board Bridges
# ------------------------------------------------------------------------------

static func _faction_economy_polities() -> Dictionary:
	return {
		"commonwealth_copperanvil": {
			"short_code": "cpa",
			"home_sub_biome": "amber_canyon_badlands",
			"surplus": ["iron_ore", "mithril_ingot", "arcane_crystal"],
			"imports": ["salted_cod", "sun_spices", "moon_silk"],
		},
		"concord_emerald_bough": {
			"short_code": "emb",
			"home_sub_biome": "birch_sunlit_grove",
			"surplus": ["timber", "moon_silk"],
			"imports": ["iron_ore", "mithril_ingot", "salted_cod"],
		},
		"kingdom_greyharbor_south": {
			"short_code": "grh",
			"home_sub_biome": "coastal_saltmarsh_harbor",
			"surplus": ["salted_cod", "sun_spices"],
			"imports": ["timber", "iron_ore", "mithril_ingot"],
		},
		"kingdom_morningstar": {
			"short_code": "msr",
			"home_sub_biome": "dawncrest_alluvial_farmland",
			"surplus": ["timber", "highland_wool"],
			"imports": ["arcane_crystal", "mithril_ingot", "sun_spices"],
		},
		"marches_ironthorn": {
			"short_code": "irt",
			"home_sub_biome": "alpine_frost_ridge",
			"surplus": ["highland_wool", "iron_ore"],
			"imports": ["sun_spices", "salted_cod", "timber", "arcane_crystal"],
		},
		"neutral_steppe_nomad_khanate": {
			"short_code": "snk",
			"home_sub_biome": "steppe_windgrass_plateau",
			"surplus": ["highland_wool", "sun_spices", "moon_silk"],
			"imports": ["iron_ore", "mithril_ingot", "timber"],
		},
	}


static func _faction_economy_commodities() -> Dictionary:
	return {
		"timber": {"base_price": 12.0, "danger_sens": 0.72, "source_biome": "birch_sunlit_grove"},
		"iron_ore": {"base_price": 18.0, "danger_sens": 0.90, "source_biome": "amber_canyon_badlands"},
		"mithril_ingot": {"base_price": 68.0, "danger_sens": 1.25, "source_biome": "deepwell_salt_karst_darkriver"},
		"sun_spices": {"base_price": 24.0, "danger_sens": 1.05, "source_biome": "coastal_saltmarsh_harbor"},
		"moon_silk": {"base_price": 42.0, "danger_sens": 1.10, "source_biome": "underdark_mycelium_cavern"},
		"salted_cod": {"base_price": 9.0, "danger_sens": 0.85, "source_biome": "coastal_saltmarsh_harbor"},
		"arcane_crystal": {"base_price": 54.0, "danger_sens": 1.20, "source_biome": "cinder_charred_thicket"},
		"highland_wool": {"base_price": 16.0, "danger_sens": 0.80, "source_biome": "highland_windswept_larch"},
	}


static func _faction_economy_corridors() -> Array:
	return [
		{"corridor_id": "east_forest", "polity_a": "concord_emerald_bough", "polity_b": "kingdom_greyharbor_south", "sub_biome_id": "birch_sunlit_grove", "distance_m": 4600, "base_hazard_01": 0.20, "base_transit_hours": 18},
		{"corridor_id": "frost_caravan_trail", "polity_a": "marches_ironthorn", "polity_b": "neutral_steppe_nomad_khanate", "sub_biome_id": "alpine_frost_ridge", "distance_m": 3650, "base_hazard_01": 0.34, "base_transit_hours": 22},
		{"corridor_id": "grain_road", "polity_a": "kingdom_greyharbor_south", "polity_b": "kingdom_morningstar", "sub_biome_id": "dawncrest_alluvial_farmland", "distance_m": 4200, "base_hazard_01": 0.14, "base_transit_hours": 14},
		{"corridor_id": "north_pass", "polity_a": "commonwealth_copperanvil", "polity_b": "marches_ironthorn", "sub_biome_id": "steppe_windgrass_plateau", "distance_m": 5200, "base_hazard_01": 0.36, "base_transit_hours": 28},
		{"corridor_id": "silverwood_grain_link", "polity_a": "concord_emerald_bough", "polity_b": "kingdom_morningstar", "sub_biome_id": "birch_sunlit_grove", "distance_m": 2950, "base_hazard_01": 0.18, "base_transit_hours": 12},
		{"corridor_id": "south_bay_charter", "polity_a": "kingdom_greyharbor_south", "polity_b": "neutral_steppe_nomad_khanate", "sub_biome_id": "coastal_saltmarsh_harbor", "distance_m": 3900, "base_hazard_01": 0.26, "base_transit_hours": 19},
		{"corridor_id": "steppe_spur", "polity_a": "commonwealth_copperanvil", "polity_b": "neutral_steppe_nomad_khanate", "sub_biome_id": "steppe_windgrass_plateau", "distance_m": 1450, "base_hazard_01": 0.22, "base_transit_hours": 9},
		{"corridor_id": "west_trade", "polity_a": "commonwealth_copperanvil", "polity_b": "kingdom_greyharbor_south", "sub_biome_id": "amber_canyon_badlands", "distance_m": 4800, "base_hazard_01": 0.24, "base_transit_hours": 20},
	]


static func _faction_normalize_polity_id(raw_id: String) -> String:
	var norm: String = raw_id.strip_edges().to_lower()
	match norm:
		"hub_grand_freeport", "pilot_port_hydro_megacity":
			return "kingdom_greyharbor_south"
		"capital_morningstar_dawncrest":
			return "kingdom_morningstar"
		"capital_emeraldbough_whitebirch":
			return "concord_emerald_bough"
		"capital_copperanvil_ironvein":
			return "commonwealth_copperanvil"
		"capital_ironthorn_frostgate":
			return "marches_ironthorn"
		"town_steppe":
			return "neutral_steppe_nomad_khanate"
		_:
			return norm


static func _faction_canonical_pair(raw_a: String, raw_b: String, polities: Dictionary) -> String:
	var a: String = _faction_normalize_polity_id(raw_a)
	var b: String = _faction_normalize_polity_id(raw_b)
	if a == b or not polities.has(a) or not polities.has(b):
		return ""
	return "%s::%s" % [a, b] if a < b else "%s::%s" % [b, a]


static func _faction_baseline_relation(a: String, b: String) -> float:
	var key: String = "%s::%s" % [a, b] if a < b else "%s::%s" % [b, a]
	match key:
		"commonwealth_copperanvil::concord_emerald_bough":
			return -0.35
		"commonwealth_copperanvil::marches_ironthorn":
			return 0.34
		"commonwealth_copperanvil::kingdom_greyharbor_south":
			return 0.12
		"commonwealth_copperanvil::kingdom_morningstar":
			return 0.10
		"commonwealth_copperanvil::neutral_steppe_nomad_khanate":
			return 0.22
		"concord_emerald_bough::kingdom_morningstar":
			return 0.32
		"concord_emerald_bough::kingdom_greyharbor_south":
			return 0.26
		"concord_emerald_bough::marches_ironthorn":
			return -0.08
		"concord_emerald_bough::neutral_steppe_nomad_khanate":
			return 0.04
		"kingdom_morningstar::marches_ironthorn":
			return -0.18
		"kingdom_greyharbor_south::kingdom_morningstar":
			return 0.08
		"kingdom_greyharbor_south::marches_ironthorn":
			return 0.16
		"kingdom_greyharbor_south::neutral_steppe_nomad_khanate":
			return 0.30
		"kingdom_morningstar::neutral_steppe_nomad_khanate":
			return 0.14
		"marches_ironthorn::neutral_steppe_nomad_khanate":
			return 0.18
		_:
			return 0.0


static func _faction_pair_stance(score: float) -> String:
	var s: float = clampf(score, -1.0, 1.0)
	if s >= 0.65:
		return "allied"
	if s >= 0.25:
		return "friendly"
	if s >= -0.20:
		return "neutral"
	if s >= -0.50:
		return "tense"
	if s >= -0.80:
		return "embargoed"
	return "at_war"


static func _faction_tariff_multiplier(stance: String, score: float) -> float:
	var s: float = clampf(score, -1.0, 1.0)
	var raw: float = 1.29
	match stance:
		"allied":
			raw = clampf(0.93 - (s - 0.65) * 0.22, 0.85, 0.95)
		"friendly":
			raw = clampf(1.10 - (s - 0.25) * 0.35, 0.96, 1.10)
		"neutral":
			raw = clampf(1.29 - (s + 0.20) * 0.35, 1.13, 1.29)
		"tense":
			raw = clampf(1.48 - (s + 0.50) * 0.35, 1.37, 1.48)
		"embargoed":
			raw = clampf(1.62 - (s + 0.80) * 0.25, 1.54, 1.62)
		"at_war":
			raw = 1.65
	return snappedf(clampf(raw, 0.85, 1.65), 0.0001)


static func _faction_caravan_safety(stance: String, score: float) -> float:
	var s: float = clampf(score, -1.0, 1.0)
	var adj: float = 0.0
	match stance:
		"allied":
			adj = 0.07
		"friendly":
			adj = 0.03
		"tense":
			adj = -0.05
		"embargoed":
			adj = -0.10
		"at_war":
			adj = -0.15
	return snappedf(clampf(0.72 + s * 0.46 + adj, 0.25, 1.25), 0.0001)


static func _faction_stable_hash(world_seed: int, day_index: int, tag: String) -> int:
	var h: int = (world_seed * 1103515245 + day_index * 12345 + 2166136261) & 0x7FFFFFFF
	for i: int in range(tag.length()):
		h = ((h ^ tag.unicode_at(i)) * 16777619) & 0x7FFFFFFF
	return absi(h)


func evaluate_polity_diplomacy(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	if not payload.has("day_index"):
		payload["day_index"] = 0
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("evaluate_polity_diplomacy_json"):
		var raw_res: String = str(agent.call("evaluate_polity_diplomacy_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_evaluate_polity_diplomacy(payload)


func _fallback_evaluate_polity_diplomacy(payload: Dictionary) -> Dictionary:
	var polities: Dictionary = _faction_economy_polities()
	var ids: Array = polities.keys()
	ids.sort()
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var day_index: int = maxi(0, int(payload.get("day_index", 0)))
	var prior_map: Dictionary = {}
	for entry_v: Variant in (payload.get("prior_relations", []) as Array if payload.get("prior_relations", []) is Array else []):
		if entry_v is Dictionary:
			var e: Dictionary = entry_v as Dictionary
			var pk: String = _faction_canonical_pair(str(e.get("polity_a", "")), str(e.get("polity_b", "")), polities)
			if not pk.is_empty():
				prior_map[pk] = clampf(float(e.get("relation_score", 0.0)), -1.0, 1.0)
	var incident_map: Dictionary = {}
	for inc_v: Variant in (payload.get("border_incidents", []) as Array if payload.get("border_incidents", []) is Array else []):
		if inc_v is Dictionary:
			var inc: Dictionary = inc_v as Dictionary
			var pk: String = _faction_canonical_pair(str(inc.get("polity_a", "")), str(inc.get("polity_b", "")), polities)
			if pk.is_empty():
				continue
			var sev: float = clampf(float(inc.get("severity_01", 0.0)), 0.0, 1.0)
			var cnt: int = maxi(1, int(inc.get("incident_count", 1)))
			var acc: Dictionary = incident_map.get(pk, {"w": 0.0, "c": 0}) as Dictionary
			acc["w"] = minf(12.0, float(acc["w"]) + sev * float(mini(cnt, 10)))
			acc["c"] = int(acc["c"]) + cnt
			incident_map[pk] = acc
	var trade_map: Dictionary = {}
	for tv_v: Variant in (payload.get("trade_volumes", []) as Array if payload.get("trade_volumes", []) is Array else []):
		if tv_v is Dictionary:
			var tv: Dictionary = tv_v as Dictionary
			var pk: String = _faction_canonical_pair(str(tv.get("polity_a", "")), str(tv.get("polity_b", "")), polities)
			if pk.is_empty():
				continue
			var acc_t: Dictionary = trade_map.get(pk, {"c": 0, "g": 0.0}) as Dictionary
			acc_t["c"] = int(acc_t["c"]) + maxi(0, int(tv.get("completed_caravans", 0)))
			acc_t["g"] = float(acc_t["g"]) + maxf(0.0, float(tv.get("gold_volume", 0.0)))
			trade_map[pk] = acc_t
	var treaty_map: Dictionary = {}
	for tr_v: Variant in (payload.get("active_treaties", []) as Array if payload.get("active_treaties", []) is Array else []):
		if tr_v is Dictionary:
			var tr: Dictionary = tr_v as Dictionary
			var pk: String = _faction_canonical_pair(str(tr.get("polity_a", "")), str(tr.get("polity_b", "")), polities)
			if not pk.is_empty():
				treaty_map[pk] = minf(1.0, float(treaty_map.get(pk, 0.0)) + clampf(float(tr.get("treaty_bonus_01", 0.0)), 0.0, 1.0))
	var threat_map: Dictionary = {}
	var raw_threats: Dictionary = payload.get("shared_monster_threat_01", {}) as Dictionary if payload.get("shared_monster_threat_01", {}) is Dictionary else {}
	for rk: Variant in raw_threats.keys():
		var np: String = _faction_normalize_polity_id(str(rk))
		if polities.has(np):
			threat_map[np] = maxf(float(threat_map.get(np, 0.0)), clampf(float(raw_threats[rk]), 0.0, 1.0))
	var relations: Array = []
	var tariff_sum: float = 0.0
	var most_hostile_pair: String = ""
	var most_hostile_score: float = 9.0
	var strongest_ally_pair: String = ""
	var strongest_ally_score: float = -9.0
	for i: int in range(ids.size()):
		for j: int in range(i + 1, ids.size()):
			var a: String = str(ids[i])
			var b: String = str(ids[j])
			var pk: String = "%s::%s" % [a, b]
			var prev_score: float = float(prior_map.get(pk, _faction_baseline_relation(a, b)))
			var prev_stance: String = _faction_pair_stance(prev_score)
			var inc_acc: Dictionary = incident_map.get(pk, {"w": 0.0, "c": 0}) as Dictionary
			var inc_pen: float = 0.0 if int(inc_acc["c"]) == 0 else minf(1.25, float(inc_acc["w"]) * 0.14 + float(mini(int(inc_acc["c"]), 10)) * 0.03)
			var trd_acc: Dictionary = trade_map.get(pk, {"c": 0, "g": 0.0}) as Dictionary
			var trd_bonus: float = minf(0.58, float(mini(int(trd_acc["c"]), 24)) * 0.02 + minf(0.28, float(trd_acc["g"]) / 6000.0))
			var threat_bonus: float = minf(float(threat_map.get(a, 0.0)), float(threat_map.get(b, 0.0))) * 0.28
			var treaty_bonus: float = float(treaty_map.get(pk, 0.0)) * 0.45
			var h: int = _faction_stable_hash(world_seed, day_index, "dip:" + pk)
			var drift: float = ((float(h % 1000) / 1000.0) - 0.5) * 0.03
			var score: float = snappedf(clampf(prev_score + trd_bonus + threat_bonus + treaty_bonus - inc_pen + drift, -1.0, 1.0), 0.0001)
			var stance: String = _faction_pair_stance(score)
			var tariff: float = _faction_tariff_multiplier(stance, score)
			var safety: float = _faction_caravan_safety(stance, score)
			var embargo: bool = stance == "embargoed" or stance == "at_war"
			var alert_hint: String = "raid" if stance == "at_war" else ("alert" if (embargo or stance == "tense") else "peace")
			tariff_sum += tariff
			if most_hostile_pair.is_empty() or score < most_hostile_score:
				most_hostile_pair = pk
				most_hostile_score = score
			if strongest_ally_pair.is_empty() or score > strongest_ally_score:
				strongest_ally_pair = pk
				strongest_ally_score = score
			relations.append({
				"polity_a": a,
				"polity_b": b,
				"previous_stance": prev_stance,
				"stance": stance,
				"relation_score": score,
				"relation_delta": snappedf(score - prev_score, 0.0001),
				"tariff_multiplier": tariff,
				"caravan_safety_modifier": safety,
				"border_incident_penalty": snappedf(inc_pen, 0.0001),
				"shared_threat_bonus": snappedf(threat_bonus, 0.0001),
				"trade_trust_bonus": snappedf(trd_bonus, 0.0001),
				"embargo_active": embargo,
				"war_alert_hint": alert_hint,
			})
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"world_seed": world_seed,
		"day_index": day_index,
		"polities": ids,
		"relations": relations,
		"most_hostile_pair": most_hostile_pair if not most_hostile_pair.is_empty() else null,
		"strongest_ally_pair": strongest_ally_pair if not strongest_ally_pair.is_empty() else null,
		"average_tariff_multiplier": snappedf(tariff_sum / float(relations.size()), 0.0001) if not relations.is_empty() else 1.0,
	}


func solve_trade_route_prices(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	if not payload.has("day_index"):
		payload["day_index"] = 0
	var raw_wx: String = str(payload.get("weather_id", payload.get("weather", _current_weather_id)))
	var wx_info: Dictionary = _normalize_social_weather(raw_wx)
	payload["weather"] = str(wx_info["weather"])
	payload["is_ashfall"] = bool(payload.get("is_ashfall", false)) or bool(wx_info["is_ashfall"])
	payload["is_foggy"] = bool(payload.get("is_foggy", false)) or bool(wx_info["is_foggy"])
	payload.erase("weather_id")
	if payload.has("diplomacy"):
		var dip_v: Variant = payload["diplomacy"]
		if not (dip_v is Dictionary) or not (dip_v as Dictionary).has("relations"):
			payload.erase("diplomacy")
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("solve_trade_route_prices_json"):
		var raw_res: String = str(agent.call("solve_trade_route_prices_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_solve_trade_route_prices(payload)


func _fallback_solve_trade_route_prices(payload: Dictionary) -> Dictionary:
	var polities: Dictionary = _faction_economy_polities()
	var commodities: Dictionary = _faction_economy_commodities()
	var corridors: Array = _faction_economy_corridors()
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var day_index: int = maxi(0, int(payload.get("day_index", 0)))
	var wx: String = str(payload.get("weather", "clear")).to_lower()
	var is_ash: bool = bool(payload.get("is_ashfall", false))
	var is_fog: bool = bool(payload.get("is_foggy", false))
	var dip: Dictionary = payload["diplomacy"] as Dictionary if (payload.has("diplomacy") and payload["diplomacy"] is Dictionary) else _fallback_evaluate_polity_diplomacy({"world_seed": world_seed, "day_index": day_index})
	var rel_map: Dictionary = {}
	for rv: Variant in (dip.get("relations", []) as Array if dip.get("relations", []) is Array else []):
		if rv is Dictionary:
			var r: Dictionary = rv as Dictionary
			var pk: String = _faction_canonical_pair(str(r.get("polity_a", "")), str(r.get("polity_b", "")), polities)
			if not pk.is_empty():
				rel_map[pk] = r
	var disrupt_map: Dictionary = {}
	for dv: Variant in (payload.get("route_disruptions", []) as Array if payload.get("route_disruptions", []) is Array else []):
		if dv is Dictionary:
			var d: Dictionary = dv as Dictionary
			var cid: String = str(d.get("corridor_id", "")).strip_edges().to_lower()
			if not cid.is_empty():
				disrupt_map[cid] = minf(1.0, float(disrupt_map.get(cid, 0.0)) + clampf(float(d.get("severity_01", 0.0)), 0.0, 1.0))
	var stock_map: Dictionary = {}
	if payload.has("local_stock_ratios") and payload["local_stock_ratios"] is Dictionary:
		var raw_stocks: Dictionary = payload["local_stock_ratios"] as Dictionary
		for sp_k: Variant in raw_stocks.keys():
			if raw_stocks[sp_k] is Dictionary:
				stock_map[_faction_normalize_polity_id(str(sp_k))] = raw_stocks[sp_k] as Dictionary
	var wx_haz: float = (0.24 if wx == "storm" else (0.14 if wx == "snow" else (0.06 if wx == "rain" else 0.0))) + (0.18 if is_ash else 0.0) + (0.08 if is_fog else 0.0)
	var wx_prem: float = (0.16 if wx == "storm" else (0.10 if wx == "snow" else (0.04 if wx == "rain" else 0.0))) + (0.14 if is_ash else 0.0) + (0.05 if is_fog else 0.0)
	var corridor_statuses: Array = []
	var p_tariffs: Dictionary = {}
	var p_hazards: Dictionary = {}
	var p_disrupts: Dictionary = {}
	var haz_sum: float = 0.0
	var disrupted_count: int = 0
	for c_v: Variant in corridors:
		var c: Dictionary = c_v as Dictionary
		var cid: String = str(c["corridor_id"])
		var pa: String = str(c["polity_a"])
		var pb: String = str(c["polity_b"])
		var pk: String = _faction_canonical_pair(pa, pb, polities)
		var rel: Dictionary = rel_map.get(pk, {}) as Dictionary
		var stance: String = str(rel.get("stance", "neutral"))
		var tariff: float = float(rel.get("tariff_multiplier", _faction_tariff_multiplier(stance, _faction_baseline_relation(pa, pb))))
		var safety: float = float(rel.get("caravan_safety_modifier", _faction_caravan_safety(stance, _faction_baseline_relation(pa, pb))))
		var dis_v: float = float(disrupt_map.get(cid, 0.0))
		var eff_haz: float = snappedf(clampf(float(c["base_hazard_01"]) + dis_v * 0.55 + wx_haz + (1.0 - safety) * 0.35, 0.0, 1.0), 0.0001)
		var st: String = "suspended" if (stance == "embargoed" or stance == "at_war" or eff_haz >= 0.85) else ("delayed" if eff_haz >= 0.62 else ("escorted" if eff_haz >= 0.38 else "active"))
		if dis_v >= 0.25 or st == "suspended":
			disrupted_count += 1
		haz_sum += eff_haz
		for pid: String in [pa, pb]:
			var ta: Array = p_tariffs.get(pid, []) as Array
			ta.append(tariff)
			p_tariffs[pid] = ta
			var ha: Array = p_hazards.get(pid, []) as Array
			ha.append(eff_haz)
			p_hazards[pid] = ha
			var da: Array = p_disrupts.get(pid, []) as Array
			da.append(dis_v)
			p_disrupts[pid] = da
		corridor_statuses.append({
			"corridor_id": cid,
			"polity_a": pa,
			"polity_b": pb,
			"sub_biome_id": str(c["sub_biome_id"]),
			"distance_m": int(c["distance_m"]),
			"stance": stance,
			"tariff_multiplier": snappedf(tariff, 0.0001),
			"effective_hazard_01": eff_haz,
			"disruption_01": snappedf(dis_v, 0.0001),
			"status": st,
		})
	var pids: Array = polities.keys()
	pids.sort()
	var cids: Array = commodities.keys()
	cids.sort()
	var markets: Array = []
	var price_lookup: Dictionary = {}
	for pid_v: Variant in pids:
		var pid: String = str(pid_v)
		var prof: Dictionary = polities[pid] as Dictionary
		var t_arr: Array = p_tariffs.get(pid, [1.15]) as Array
		var h_arr: Array = p_hazards.get(pid, [0.22]) as Array
		var d_arr: Array = p_disrupts.get(pid, [0.0]) as Array
		var t_sum: float = 0.0
		for v: Variant in t_arr:
			t_sum += float(v)
		var h_sum: float = 0.0
		for v: Variant in h_arr:
			h_sum += float(v)
		var d_sum: float = 0.0
		for v: Variant in d_arr:
			d_sum += float(v)
		var avg_t: float = t_sum / float(maxi(1, t_arr.size()))
		var mean_h: float = h_sum / float(maxi(1, h_arr.size()))
		var mean_d: float = d_sum / float(maxi(1, d_arr.size()))
		var prices: Array = []
		for comm_v: Variant in cids:
			var comm: String = str(comm_v)
			var cdef: Dictionary = commodities[comm] as Dictionary
			var is_surplus: bool = (prof["surplus"] as Array).has(comm)
			var is_import: bool = (prof["imports"] as Array).has(comm)
			var spec: float = 0.82 if is_surplus else (1.22 if is_import else 1.0)
			var stock_ratio: float = 1.0
			if stock_map.has(pid):
				var p_stock: Dictionary = stock_map[pid] as Dictionary
				if p_stock.has(comm):
					stock_ratio = clampf(float(p_stock[comm]), 0.50, 2.20)
			var scarcity_mul: float = (1.0 + (1.0 - stock_ratio) * 0.72) if stock_ratio < 1.0 else (1.0 - minf(1.0, stock_ratio - 1.0) * 0.22)
			var supply_demand: float = clampf(scarcity_mul, 0.65, 2.40)
			var iw: float = 1.0 if is_import else (0.22 if is_surplus else 0.55)
			var tf: float = 1.0 + (avg_t - 1.0) * (0.48 * iw + 0.14)
			var rdp: float = mean_h * 0.42 * float(cdef["danger_sens"]) * iw
			var dp: float = mean_d * 0.36 * float(cdef["danger_sens"]) * iw
			var noise: float = ((float(_faction_stable_hash(world_seed, day_index, pid + ":" + comm) % 1000) / 1000.0) - 0.5) * 0.08
			var base_p: float = float(cdef["base_price"])
			var unit_p: float = snappedf(maxf(1.0, base_p * spec * supply_demand * tf * (1.0 + rdp + dp + wx_prem) * (1.0 + noise)), 0.01)
			price_lookup[pid + ":" + comm] = unit_p
			prices.append({
				"commodity": comm,
				"base_price_gold": base_p,
				"unit_price_gold": unit_p,
				"supply_demand_factor": snappedf(supply_demand, 0.0001),
				"tariff_factor": snappedf(tf, 0.0001),
				"road_danger_premium": snappedf(rdp, 0.0001),
				"disruption_premium": snappedf(dp, 0.0001),
				"is_surplus_export": is_surplus,
			})
		markets.append({
			"polity_id": pid,
			"home_sub_biome": str(prof["home_sub_biome"]),
			"prices": prices,
			"average_tariff_multiplier": snappedf(avg_t, 0.0001),
			"mean_corridor_hazard_01": snappedf(mean_h, 0.0001),
		})
	var caravans: Array = []
	for idx: int in range(corridors.size()):
		var c: Dictionary = corridors[idx] as Dictionary
		var cs: Dictionary = corridor_statuses[idx] as Dictionary
		var cid: String = str(c["corridor_id"])
		var h: int = _faction_stable_hash(world_seed, day_index, "crv:" + cid)
		var orig: String = str(c["polity_a"]) if (h % 2 == 0) else str(c["polity_b"])
		var dest: String = str(c["polity_b"]) if (h % 2 == 0) else str(c["polity_a"])
		var manifest: Array = []
		var profit: float = 0.0
		var escort: int = 0
		if str(cs["status"]) != "suspended":
			var best_comm: String = str((polities[orig]["surplus"] as Array)[0])
			var p_o: float = float(price_lookup.get(orig + ":" + best_comm, 12.0))
			var p_d: float = float(price_lookup.get(dest + ":" + best_comm, 16.0))
			var units: int = 6 + (h % 13)
			profit = snappedf((p_d - p_o) * float(units), 0.01)
			manifest.append({"commodity": best_comm, "units": units, "origin_unit_price_gold": p_o, "destination_unit_price_gold": p_d})
			escort = clampi(int(ceil(float(cs["effective_hazard_01"]) * 8.0)) + (2 if profit > 180.0 else 1), 1, 10)
		var transit_h: int = maxi(1, int(round(float(c["base_transit_hours"]) * (1.0 + wx_haz * 1.4 + float(cs["disruption_01"]) * 0.9))))
		caravans.append({
			"caravan_id": "crv:%s:d%03d:%08x" % [cid, day_index, h],
			"corridor_id": cid,
			"origin_polity_id": orig,
			"destination_polity_id": dest,
			"sub_biome_id": str(c["sub_biome_id"]),
			"status": str(cs["status"]),
			"effective_hazard_01": float(cs["effective_hazard_01"]),
			"tariff_multiplier": float(cs["tariff_multiplier"]),
			"escort_strength": escort,
			"estimated_transit_hours": transit_h,
			"cargo_manifest": manifest,
			"expected_profit_gold": profit,
		})
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"world_seed": world_seed,
		"day_index": day_index,
		"weather": wx,
		"markets": markets,
		"corridor_statuses": corridor_statuses,
		"caravans": caravans,
		"average_route_hazard_01": snappedf(haz_sum / float(maxi(1, corridors.size())), 0.0001),
		"disrupted_corridor_count": disrupted_count,
	}


func generate_bounty_board_contracts(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	if not payload.has("day_index"):
		payload["day_index"] = 0
	if not payload.has("polity_id") or str(payload.get("polity_id", "")).strip_edges().is_empty():
		payload["polity_id"] = "kingdom_greyharbor_south"
	if not payload.has("region_sub_biome_id") or str(payload.get("region_sub_biome_id", "")).strip_edges().is_empty():
		payload["region_sub_biome_id"] = _current_sub_biome_id if not _current_sub_biome_id.is_empty() else "coastal_saltmarsh_harbor"
	if not payload.has("danger_tier"):
		payload["danger_tier"] = 1
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("generate_bounty_board_contracts_json"):
		var raw_res: String = str(agent.call("generate_bounty_board_contracts_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_generate_bounty_board_contracts(payload)


func _fallback_generate_bounty_board_contracts(payload: Dictionary) -> Dictionary:
	var polities: Dictionary = _faction_economy_polities()
	var biomes: Dictionary = _ecosystem_sub_biome_profiles()
	var commodities: Dictionary = _faction_economy_commodities()
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var day_index: int = maxi(0, int(payload.get("day_index", 0)))
	var pid: String = _faction_normalize_polity_id(str(payload.get("polity_id", "kingdom_greyharbor_south")))
	if not polities.has(pid):
		pid = "kingdom_greyharbor_south"
	var prof: Dictionary = polities[pid] as Dictionary
	var region_biome: String = str(payload.get("region_sub_biome_id", prof["home_sub_biome"])).strip_edges().to_lower()
	if not biomes.has(region_biome):
		region_biome = str(prof["home_sub_biome"])
	var danger: int = clampi(int(payload.get("danger_tier", 1)), 1, 5)
	var desired: int = clampi(int(payload["desired_count"]), 3, 6) if (payload.has("desired_count") and payload["desired_count"] != null) else 4
	var tier_name: String = "boss" if danger >= 4 else ("t3" if danger >= 3 else ("t2" if danger == 2 else "t1"))
	var kinds: Array[String] = ["monster_lair_cull", "caravan_escort", "bandit_bounty", "rare_harvest", "relic_recovery", "beast_hunt"]
	var reward_base: Dictionary = {"t1": 45, "t2": 115, "t3": 240, "boss": 500}
	var rep_base: Dictionary = {"t1": 12, "t2": 24, "t3": 40, "boss": 70}
	var exp_days: Dictionary = {"t1": 6, "t2": 5, "t3": 4, "boss": 3}
	var contracts: Array = []
	var imp_list: Array = prof["imports"] as Array
	for i: int in range(desired):
		var kind: String = kinds[i % kinds.size()]
		var h: int = _faction_stable_hash(world_seed, day_index, "%s:%s:%d" % [pid, kind, i])
		var target_comm: Variant = null
		var target_biome: String = region_biome
		var target_family: String = "bandit" if kind == "bandit_bounty" else ("wolf" if kind == "beast_hunt" else "goblin")
		var title: String = "Clear Frontier Threat"
		if kind == "rare_harvest" and not imp_list.is_empty():
			var comm_s: String = str(imp_list[h % imp_list.size()])
			target_comm = comm_s
			if commodities.has(comm_s):
				target_biome = str((commodities[comm_s] as Dictionary)["source_biome"])
			title = "Harvest %s Stock" % comm_s.replace("_", " ").capitalize()
		elif kind == "caravan_escort":
			title = "Escort Frontier Convoy"
		elif kind == "relic_recovery":
			target_biome = "underdark_mycelium_cavern"
			target_family = "kobold"
			title = "Recover Survey Relic"
		elif kind == "bandit_bounty":
			title = "Subdue Highway Outlaws"
		elif kind == "beast_hunt":
			title = "Track Predator Threat"
		else:
			title = "Cull Monster Lair"
		contracts.append({
			"contract_id": "bty:%s:%s:d%03d:%08x" % [str(prof["short_code"]), kind, day_index, h],
			"issuer_polity_id": pid,
			"kind": kind,
			"tier": tier_name,
			"title": title,
			"target_biome_id": target_biome,
			"target_family_id": target_family,
			"target_count": 1 if kind == "caravan_escort" or kind == "relic_recovery" else 3,
			"target_commodity": target_comm,
			"corridor_id": null,
			"reward_gold": int(reward_base.get(tier_name, 45)) + (h % 15),
			"reputation_delta": int(rep_base.get(tier_name, 12)),
			"expires_day": day_index + int(exp_days.get(tier_name, 5)),
			"urgency_01": snappedf(0.32 + float(h % 50) / 100.0, 0.0001),
			"source_reason": "frontier_patrol",
		})
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"world_seed": world_seed,
		"day_index": day_index,
		"polity_id": pid,
		"region_sub_biome_id": region_biome,
		"contracts": contracts,
		"refresh_day": day_index + 1,
		"highest_tier": tier_name,
	}


# ------------------------------------------------------------------------------
# World Quest Chain, Dungeon Delve & Exploration Discovery Bridges
# ------------------------------------------------------------------------------

static func _quest_delve_sub_biome_meta() -> Dictionary:
	return {
		"birch_sunlit_grove": {"default_theme": "fey_root_hollow", "megalith_id": "megalith_emerald_stag_waystone", "megalith_label": "Emerald Stag Waystone", "landmark_id": "mon_emeraldbough_stag_spirit_shrine", "side_shaft": "labyrinth_02_emerald_giant_root_cavern"},
		"ancient_dense_pinewood": {"default_theme": "ancient_crypt", "megalith_id": "megalith_silverwood_barrow_stele", "megalith_label": "Silverwood Barrow Stele", "landmark_id": "ruin_forest_broken_aqueduct_arch", "side_shaft": "labyrinth_01_old_capital_sunken_necropolis"},
		"mistfen_willow_mire": {"default_theme": "sunken_abbey", "megalith_id": "megalith_mistfen_drowned_obelisk", "megalith_label": "Mistfen Drowned Obelisk", "landmark_id": "cry_sunken_bell_weathered_mausoleum_tomb", "side_shaft": "labyrinth_03_sunken_bell_black_marsh_aqueduct"},
		"highland_windswept_larch": {"default_theme": "sunspire_tomb", "megalith_id": "megalith_highland_standing_dolmen", "megalith_label": "Highland Standing Dolmen", "landmark_id": "ruin_highland_standing_stone_dolmen", "side_shaft": "labyrinth_09_faulted_plateau_golden_ancient_well"},
		"alpine_frost_ridge": {"default_theme": "ancient_crypt", "megalith_id": "megalith_frostspine_granite_stele", "megalith_label": "Frostspine Granite Stele", "landmark_id": "c10_alp_snowclad_granite_megalith", "side_shaft": "labyrinth_06_frostspine_avalanche_ice_crevasse"},
		"cinder_charred_thicket": {"default_theme": "cinder_vault", "megalith_id": "megalith_cindercrown_obsidian_spire", "megalith_label": "Cindercrown Obsidian Spire", "landmark_id": "dng_volcanic_abyssal_gate_maw", "side_shaft": "labyrinth_12_cindercrown_volcanic_mana_abyss"},
		"coastal_saltmarsh_harbor": {"default_theme": "sunken_abbey", "megalith_id": "megalith_greysail_beacon_monolith", "megalith_label": "Greysail Beacon Monolith", "landmark_id": "ruin_coastal_broken_beacon_tower", "side_shaft": "labyrinth_04_greysail_sea_cave_smuggler_shaft"},
		"steppe_windgrass_plateau": {"default_theme": "sunspire_tomb", "megalith_id": "megalith_steppe_watch_cairn", "megalith_label": "Steppe Watch Cairn", "landmark_id": "ruin_steppe_crumbled_watch_minaret", "side_shaft": "labyrinth_08_ironthorn_border_sunken_redoubt"},
		"amber_canyon_badlands": {"default_theme": "sunspire_tomb", "megalith_id": "megalith_red_mesa_astrolabe_pillar", "megalith_label": "Red Mesa Astrolabe Pillar", "landmark_id": "des_sun_carved_canyon_sphinx_gate", "side_shaft": "labyrinth_11_starfall_mesa_astrolabe_chasm"},
		"dawncrest_alluvial_farmland": {"default_theme": "ancient_crypt", "megalith_id": "megalith_dawncrest_cenotaph_stone", "megalith_label": "Dawncrest Cenotaph Stone", "landmark_id": "cry_runic_hero_cenotaph_obelisk", "side_shaft": "labyrinth_10_ravencrown_sealed_bronze_catacomb"},
		"underdark_mycelium_cavern": {"default_theme": "fey_root_hollow", "megalith_id": "megalith_mycelium_ward_obelisk", "megalith_label": "Mycelium Ward Obelisk", "landmark_id": "dng_chained_obsidian_ward_pillar", "side_shaft": "labyrinth_05_mistfen_geothermal_glass_sinkhole"},
		"deepwell_salt_karst_darkriver": {"default_theme": "deepwell_mine", "megalith_id": "megalith_deepwell_seal_obelisk", "megalith_label": "Deepwell Seal Obelisk", "landmark_id": "mc_wild_deepwell_dungeon_gate", "side_shaft": "labyrinth_07_dwarven_geothermal_fissure"},
	}


static func _quest_delve_theme_meta(theme_id: String) -> Dictionary:
	match theme_id:
		"deepwell_mine":
			return {"label": "Deepwell Mine", "entrance": "dng_canyon_dwarven_sealed_vault_door", "setpiece": "dng_dwarven_pressure_plate_treasure_pedestal", "boss": "troll", "minion": "kobold"}
		"sunken_abbey":
			return {"label": "Sunken Abbey", "entrance": "dng_mire_sunken_cathedral_stair_portal", "setpiece": "dng_sunken_bell_reliquary_altar", "boss": "vampire", "minion": "ghoul"}
		"cinder_vault":
			return {"label": "Cinder Vault", "entrance": "dng_volcanic_abyssal_gate_maw", "setpiece": "dng_iron_gibbet_prisoner_cage", "boss": "dragonkin", "minion": "fire_elemental"}
		"fey_root_hollow":
			return {"label": "Fey Root Hollow", "entrance": "dng_forest_mossy_barrow_crypt_gate", "setpiece": "dng_chained_obsidian_ward_pillar", "boss": "treant", "minion": "cave_spider"}
		"sunspire_tomb":
			return {"label": "Sunspire Tomb", "entrance": "dng_canyon_dwarven_sealed_vault_door", "setpiece": "dng_dwarven_pressure_plate_treasure_pedestal", "boss": "griffin", "minion": "orc"}
		_:
			return {"label": "Ancient Crypt", "entrance": "dng_forest_mossy_barrow_crypt_gate", "setpiece": "dng_runic_summoning_circle_dais", "boss": "skeleton", "minion": "skeleton"}


static func _quest_delve_tier_index(tier_id: String) -> int:
	match tier_id:
		"t2":
			return 1
		"t3":
			return 2
		"boss":
			return 3
		_:
			return 0


static func _quest_delve_polity_hub(polity_id: String) -> String:
	match polity_id:
		"commonwealth_copperanvil":
			return "capital_copperanvil_ironvein"
		"concord_emerald_bough":
			return "capital_emeraldbough_whitebirch"
		"kingdom_morningstar":
			return "capital_morningstar_dawncrest"
		"marches_ironthorn":
			return "capital_ironthorn_frostgate"
		"neutral_steppe_nomad_khanate":
			return "town_steppe"
		_:
			return "hub_grand_freeport"


static func _quest_delve_clean_tier(raw_tier: Variant) -> String:
	var t: String = str(raw_tier).strip_edges().to_lower()
	if t in ["t1", "t2", "t3", "boss"]:
		return t
	return ""


func generate_dungeon_delve_plan(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	if not payload.has("sub_biome_id") or str(payload.get("sub_biome_id", "")).strip_edges().is_empty():
		payload["sub_biome_id"] = _current_sub_biome_id if not _current_sub_biome_id.is_empty() else "ancient_dense_pinewood"
	if payload.has("tier"):
		var ct: String = _quest_delve_clean_tier(payload["tier"])
		if ct.is_empty():
			payload["tier"] = "t1"
		else:
			payload["tier"] = ct
	else:
		payload["tier"] = "t1"
	if not payload.has("include_shortcut"):
		payload["include_shortcut"] = true
	for opt_k: String in ["theme_override", "active_event"]:
		if payload.has(opt_k) and (payload[opt_k] == null or str(payload[opt_k]).strip_edges().is_empty()):
			payload.erase(opt_k)
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("generate_dungeon_delve_plan_json"):
		var raw_res: String = str(agent.call("generate_dungeon_delve_plan_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_generate_dungeon_delve_plan(payload)


func _fallback_generate_dungeon_delve_plan(payload: Dictionary) -> Dictionary:
	var metas: Dictionary = _quest_delve_sub_biome_meta()
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var biome: String = str(payload.get("sub_biome_id", "ancient_dense_pinewood")).strip_edges().to_lower()
	if not metas.has(biome):
		biome = "ancient_dense_pinewood"
	var meta: Dictionary = metas[biome] as Dictionary
	var tier: String = _quest_delve_clean_tier(payload.get("tier", "t1"))
	if tier.is_empty():
		tier = "t1"
	var tier_idx: int = _quest_delve_tier_index(tier)
	var theme: String = str(payload.get("theme_override", meta["default_theme"])).strip_edges().to_lower()
	if not (theme in ["ancient_crypt", "deepwell_mine", "sunken_abbey", "cinder_vault", "fey_root_hollow", "sunspire_tomb"]):
		theme = str(meta["default_theme"])
	var tmeta: Dictionary = _quest_delve_theme_meta(theme)
	var base_h: int = _faction_stable_hash(world_seed, tier_idx, "dlv:%s:%s:%s" % [theme, biome, tier])
	var count: int = clampi(int(payload["desired_chambers"]), 5, 9) if (payload.has("desired_chambers") and payload["desired_chambers"] != null) else clampi(5 + tier_idx + (base_h % 2), 5, 9)
	var include_shortcut: bool = bool(payload.get("include_shortcut", true))
	var roles: Array[String] = ["entrance_portal", "trap_corridor", "barracks_encounter", "puzzle_seal_gate", "boss_sanctum"]
	if count >= 6:
		roles.append("treasure_vault")
	if count >= 7:
		roles.insert(4, "barracks_encounter")
	if count >= 8:
		roles.insert(3, "trap_corridor")
	if count >= 9:
		roles.insert(6, "puzzle_seal_gate")
	var boss_sp: String = str(tmeta["boss"]) if tier_idx >= 2 else str(tmeta["minion"])
	var boss_title: String = "%s of the %s" % [boss_sp.replace("_", " ").capitalize(), str(tmeta["label"])]
	var delve_id: String = "dlv:%s:%s:%s:%08x" % [theme, biome, tier, base_h]
	var chambers: Array = []
	var traps: int = 0
	var seals: int = 0
	var boss_id: String = ""
	var vault_id: Variant = null
	for i: int in range(roles.size()):
		var role: String = roles[i]
		var cid: String = "chm_%02d_%s" % [i, role]
		var pack_id: String = "pack_dungeon_entrances_and_portals" if role == "entrance_portal" else ("pack_dungeon_relics_and_chests" if role == "treasure_vault" else ("pack_dungeon_delver_and_traps" if (role == "trap_corridor" or role == "puzzle_seal_gate") else "pack_dungeon_chamber_setpieces"))
		if role == "trap_corridor":
			traps += 1 + int(tier_idx / 2)
		elif role == "puzzle_seal_gate":
			seals += 1
		elif role == "boss_sanctum":
			boss_id = cid
		elif role == "treasure_vault":
			vault_id = cid
		chambers.append({
			"chamber_id": cid,
			"index": i,
			"depth": i,
			"role": role,
			"label": "%s %s %d" % [str(tmeta["label"]), role.replace("_", " ").capitalize(), i],
			"pack_id": pack_id,
			"setpiece_asset_ids": [str(tmeta["entrance"]) if role == "entrance_portal" else str(tmeta["setpiece"])],
			"mechanism_tags": ["attune_fast_travel_waystone"] if role == "entrance_portal" else (["solve_runic_seal_gate"] if role == "puzzle_seal_gate" else (["disarm_pressure_plate"] if role == "trap_corridor" else (["open_reward_chest"] if role == "treasure_vault" else ["clear_chamber_patrol"]))),
			"guardian_species": null if (role == "entrance_portal" or role == "treasure_vault") else (boss_sp if role == "boss_sanctum" else str(tmeta["minion"])),
			"encounter_count": 0 if (role == "entrance_portal" or role == "treasure_vault") else (1 + tier_idx if role == "boss_sanctum" else 2 + tier_idx),
			"hazard_rating_01": snappedf(clampf(0.10 + float(i) * 0.12 + float(tier_idx) * 0.06, 0.05, 0.99), 0.0001),
			"has_healing_shrine": role == "entrance_portal" and tier_idx >= 1,
			"loot_cache_present": role == "treasure_vault" or (role == "boss_sanctum" and count == 5),
		})
	var corridors: Array = []
	for i: int in range(chambers.size() - 1):
		corridors.append({
			"from_chamber_id": str((chambers[i] as Dictionary)["chamber_id"]),
			"to_chamber_id": str((chambers[i + 1] as Dictionary)["chamber_id"]),
			"is_shortcut": false,
			"locked_by_seal": str((chambers[i] as Dictionary)["role"]) == "puzzle_seal_gate",
			"mechanism_tag": "dng_dlv_ancient_seal_obelisk_gate" if str((chambers[i] as Dictionary)["role"]) == "puzzle_seal_gate" else null,
			"traversal_m": 18 + ((base_h + i * 7) % 24),
		})
	var has_shortcut: bool = include_shortcut and chambers.size() >= 5
	if has_shortcut:
		corridors.append({
			"from_chamber_id": str((chambers[1] as Dictionary)["chamber_id"]),
			"to_chamber_id": str((chambers[3] as Dictionary)["chamber_id"]),
			"is_shortcut": true,
			"locked_by_seal": false,
			"mechanism_tag": "pull_dungeon_rune_lever",
			"traversal_m": 14,
		})
	var base_gold: int = [90, 220, 460, 920][tier_idx]
	var base_xp: int = [140, 290, 540, 980][tier_idx]
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"delve_id": delve_id,
		"world_seed": world_seed,
		"sub_biome_id": biome,
		"theme": theme,
		"tier": tier,
		"entrance_pack_id": "pack_dungeon_entrances_and_portals",
		"entrance_asset_id": str(tmeta["entrance"]),
		"linked_side_shaft_id": str(meta["side_shaft"]),
		"boss_species": boss_sp,
		"boss_title": boss_title,
		"referenced_packs": ["pack_dungeon_chamber_setpieces", "pack_dungeon_delver_and_traps", "pack_dungeon_entrances_and_portals", "pack_dungeon_relics_and_chests"],
		"entrance_chamber_id": str((chambers[0] as Dictionary)["chamber_id"]),
		"boss_chamber_id": boss_id,
		"treasure_vault_chamber_id": vault_id,
		"chambers": chambers,
		"corridors": corridors,
		"recommended_party_size": tier_idx + 1,
		"estimated_duration_min": count * 4 + tier_idx * 6 + (0 if has_shortcut else 3),
		"treasure_hoard": {
			"gold_reward": base_gold + (count - 5) * 18,
			"xp_reward": base_xp + (count - 5) * 24,
			"relic_tier": tier,
			"chest_asset_ids": ["rel_chest_ironbound_raider_hoard", "rel_chest_drow_obsidian_strongbox"] if tier_idx >= 2 else ["rel_chest_ironbound_raider_hoard"],
			"loot_tags": [theme, "tier_" + tier, "delve_completion_cache"],
		},
		"has_shortcut_edge": has_shortcut,
		"total_traps": traps,
		"total_seal_puzzles": seals,
	}


func compose_regional_quest_chain(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	if not payload.has("day_index"):
		payload["day_index"] = 0
	if not payload.has("polity_id") or str(payload.get("polity_id", "")).strip_edges().is_empty():
		payload["polity_id"] = "kingdom_greyharbor_south"
	if not payload.has("sub_biome_id") or str(payload.get("sub_biome_id", "")).strip_edges().is_empty():
		payload["sub_biome_id"] = _current_sub_biome_id if not _current_sub_biome_id.is_empty() else "coastal_saltmarsh_harbor"
	if not payload.has("danger_tier"):
		payload["danger_tier"] = 1
	if payload.has("tier"):
		var ct: String = _quest_delve_clean_tier(payload["tier"])
		if ct.is_empty():
			payload.erase("tier")
		else:
			payload["tier"] = ct
	for opt_k: String in ["active_event", "landmark_hint", "delve_theme_override"]:
		if payload.has(opt_k) and (payload[opt_k] == null or str(payload[opt_k]).strip_edges().is_empty()):
			payload.erase(opt_k)
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("compose_regional_quest_chain_json"):
		var raw_res: String = str(agent.call("compose_regional_quest_chain_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_compose_regional_quest_chain(payload)


func _fallback_compose_regional_quest_chain(payload: Dictionary) -> Dictionary:
	var polities: Dictionary = _faction_economy_polities()
	var metas: Dictionary = _quest_delve_sub_biome_meta()
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var day_index: int = maxi(0, int(payload.get("day_index", 0)))
	var pid: String = _faction_normalize_polity_id(str(payload.get("polity_id", "kingdom_greyharbor_south")))
	if not polities.has(pid):
		pid = "kingdom_greyharbor_south"
	var prof: Dictionary = polities[pid] as Dictionary
	var biome: String = str(payload.get("sub_biome_id", prof["home_sub_biome"])).strip_edges().to_lower()
	if not metas.has(biome):
		biome = str(prof["home_sub_biome"])
	var meta: Dictionary = metas[biome] as Dictionary
	var danger: int = clampi(int(payload.get("danger_tier", 1)), 1, 5)
	var tier: String = _quest_delve_clean_tier(payload.get("tier", ""))
	if tier.is_empty():
		tier = "boss" if danger >= 4 else ("t3" if danger == 3 else ("t2" if danger == 2 else "t1"))
	var tier_idx: int = _quest_delve_tier_index(tier)
	var stage_count: int = clampi(int(payload["desired_stages"]), 3, 5) if (payload.has("desired_stages") and payload["desired_stages"] != null) else clampi(3 + mini(tier_idx, 2), 3, 5)
	var h: int = _faction_stable_hash(world_seed, day_index, "qch:%s:%s:%s" % [pid, biome, tier])
	var delve: Dictionary = _fallback_generate_dungeon_delve_plan({
		"world_seed": world_seed + day_index * 31 + 17,
		"sub_biome_id": biome,
		"tier": tier,
		"theme_override": payload.get("delve_theme_override", meta["default_theme"]),
		"include_shortcut": true,
	})
	var hub_id: String = _quest_delve_polity_hub(pid)
	var landmark: String = str(payload.get("landmark_hint", meta["landmark_id"])).strip_edges().to_lower()
	if landmark.is_empty():
		landmark = str(meta["landmark_id"])
	var chain_id: String = "qch:%s:%s:%s:%08x" % [str(prof["short_code"]), biome, tier, h]
	var kinds: Array[String] = []
	if stage_count == 3:
		kinds.assign(["investigate_landmark", "defeat_boss", "report_to_guild"])
	elif stage_count == 4:
		kinds.assign(["investigate_landmark", "clear_outpost", "defeat_boss", "report_to_guild"])
	else:
		kinds.assign(["investigate_landmark", "clear_outpost", "solve_runic_seal", "defeat_boss", "report_to_guild"])
	var mult: float = [1.0, 1.75, 2.85, 4.25][tier_idx]
	var stages: Array = []
	var total_xp: int = 0
	var total_gold: int = 0
	var total_rep: int = 0
	for i: int in range(kinds.size()):
		var k: String = kinds[i]
		var xp: int = int(round((135.0 if k == "defeat_boss" else (70.0 if (k == "clear_outpost" or k == "solve_runic_seal") else 45.0)) * mult))
		var gold: int = int(round((92.0 if k == "defeat_boss" else (40.0 if (k == "clear_outpost" or k == "solve_runic_seal") else 26.0)) * mult))
		var rep: int = int(round((26.0 if k == "defeat_boss" else (14.0 if (k == "clear_outpost" or k == "solve_runic_seal") else 10.0)) * (1.0 + float(tier_idx) * 0.45)))
		total_xp += xp
		total_gold += gold
		total_rep += rep
		var tgt_lm: String = landmark if k == "investigate_landmark" else (str(meta["megalith_id"]) if k == "solve_runic_seal" else (str(delve["boss_chamber_id"]) if k == "defeat_boss" else (hub_id if k == "report_to_guild" else str(delve["linked_side_shaft_id"]))))
		stages.append({
			"stage_index": i,
			"stage_id": "%s:s%d" % [chain_id, i],
			"kind": k,
			"title": k.replace("_", " ").capitalize(),
			"objective_text": "Complete %s in %s." % [k.replace("_", " "), biome.replace("_", " ")],
			"target_sub_biome_id": biome,
			"target_landmark_id": tgt_lm,
			"target_species": str(delve["boss_species"]) if (k == "defeat_boss" or k == "clear_outpost") else null,
			"target_count": 3 + tier_idx if k == "clear_outpost" else 1,
			"reward_xp": xp,
			"reward_gold": gold,
			"reward_reputation": rep,
			"unlocks_delve_id": str(delve["delve_id"]) if (k == "investigate_landmark" or k == "solve_runic_seal") else null,
			"required_mechanism_tag": "attune_fast_travel_waystone" if k == "solve_runic_seal" else ("open_boss_reliquary" if k == "defeat_boss" else null),
		})
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"chain_id": chain_id,
		"world_seed": world_seed,
		"day_index": day_index,
		"polity_id": pid,
		"hub_landmark_id": hub_id,
		"sub_biome_id": biome,
		"tier": tier,
		"active_event": payload.get("active_event", null),
		"title": "Charter of %s" % biome.replace("_", " ").capitalize(),
		"summary_hook": "Survey %s and secure delve %s." % [str(meta["megalith_label"]), str(delve["delve_id"])],
		"linked_delve_id": str(delve["delve_id"]),
		"linked_delve_theme": str(delve["theme"]),
		"linked_megalith_id": str(meta["megalith_id"]),
		"antagonist_species": str(delve["boss_species"]),
		"stages": stages,
		"total_xp_reward": total_xp,
		"total_gold_reward": total_gold,
		"total_reputation_reward": total_rep,
		"recommended_level": [2, 8, 15, 24][tier_idx] + danger,
	}


func evaluate_exploration_discovery(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	for arr_k: String in ["explored_sub_biomes", "activated_megaliths", "cleared_delves", "slain_apex_species", "milestones_already_claimed"]:
		if not payload.has(arr_k) or not (payload[arr_k] is Array):
			payload[arr_k] = []
	if not payload.has("polity_reputation") or not (payload["polity_reputation"] is Dictionary):
		payload["polity_reputation"] = {}
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("evaluate_exploration_discovery_json"):
		var raw_res: String = str(agent.call("evaluate_exploration_discovery_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_evaluate_exploration_discovery(payload)


func _fallback_evaluate_exploration_discovery(payload: Dictionary) -> Dictionary:
	var metas: Dictionary = _quest_delve_sub_biome_meta()
	var eco_profiles: Dictionary = _ecosystem_sub_biome_profiles()
	var polities: Dictionary = _faction_economy_polities()
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var explored: Dictionary = {}
	for b_v: Variant in (payload.get("explored_sub_biomes", []) as Array):
		var bid: String = str(b_v).strip_edges().to_lower()
		if metas.has(bid):
			explored[bid] = true
	var meg_to_biome: Dictionary = {}
	for bid_v: Variant in metas.keys():
		var bid_s: String = str(bid_v)
		meg_to_biome[str((metas[bid_s] as Dictionary)["megalith_id"])] = bid_s
	var activated: Dictionary = {}
	for m_v: Variant in (payload.get("activated_megaliths", []) as Array):
		var mid: String = str(m_v).strip_edges().to_lower()
		if meg_to_biome.has(mid):
			activated[mid] = true
	var unique_delves: Dictionary = {}
	var cleared_themes: Dictionary = {}
	var biome_delve_counts: Dictionary = {}
	var biome_high_tier: Dictionary = {}
	for d_v: Variant in (payload.get("cleared_delves", []) as Array):
		if not (d_v is Dictionary):
			continue
		var d: Dictionary = d_v as Dictionary
		var db: String = str(d.get("sub_biome_id", "")).strip_edges().to_lower()
		if not metas.has(db):
			continue
		var dt: String = str(d.get("theme", (metas[db] as Dictionary)["default_theme"])).strip_edges().to_lower()
		var dr: String = _quest_delve_clean_tier(d.get("tier", "t1"))
		if dr.is_empty():
			dr = "t1"
		var did: String = str(d.get("delve_id", "")).strip_edges().to_lower()
		if did.is_empty():
			did = "unnamed:%s:%s" % [db, dt]
		var uk: String = "%s|%s|%s|%s" % [did, db, dt, dr]
		if not unique_delves.has(uk):
			unique_delves[uk] = true
			cleared_themes[dt] = true
			biome_delve_counts[db] = int(biome_delve_counts.get(db, 0)) + 1
			var prev_r: String = str(biome_high_tier.get(db, ""))
			if prev_r.is_empty() or _quest_delve_tier_index(dr) > _quest_delve_tier_index(prev_r):
				biome_high_tier[db] = dr
	var rep_norm: Dictionary = {}
	for rk: Variant in (payload.get("polity_reputation", {}) as Dictionary).keys():
		var np: String = _faction_normalize_polity_id(str(rk))
		if polities.has(np):
			var sc: int = int((payload["polity_reputation"] as Dictionary)[rk])
			if not rep_norm.has(np) or sc > int(rep_norm[np]):
				rep_norm[np] = sc
	var rep_pts: int = 0
	var ranked_cnt: int = 0
	for pk_v: Variant in rep_norm.keys():
		var sc: int = int(rep_norm[pk_v])
		var rnk: int = 4 if sc >= 800 else (3 if sc >= 500 else (2 if sc >= 250 else (1 if sc >= 100 else 0)))
		if rnk > 0:
			ranked_cnt += 1
		rep_pts += rnk
	var apex_allow: Array[String] = ["bear", "dragonkin", "fire_elemental", "griffin", "ice_elemental", "ogre", "snow_leopard", "treant", "troll", "vampire"]
	var apex_set: Dictionary = {}
	for a_v: Variant in (payload.get("slain_apex_species", []) as Array):
		var sp: String = str(a_v).strip_edges().to_lower()
		if sp in apex_allow:
			apex_set[sp] = true
	var claimed_set: Dictionary = {}
	for c_v: Variant in (payload.get("milestones_already_claimed", []) as Array):
		claimed_set[str(c_v).strip_edges().to_lower()] = true
	var mastery: float = snappedf(clampf(float(explored.size()) * 3.0 + float(activated.size()) * 2.0 + float(cleared_themes.size()) * 2.0 + float(biome_delve_counts.size()) * 0.5 + float(rep_pts) * 0.5 + float(apex_set.size()) * 1.0, 0.0, 100.0), 0.01)
	var rank_lbl: String = "Crown Chronicler" if mastery >= 90.0 else ("Realm Warden" if mastery >= 65.0 else ("Grand Cartographer" if mastery >= 40.0 else ("Pathfinder" if mastery >= 18.0 else "Wayfarer")))
	var biome_ids: Array = metas.keys()
	biome_ids.sort()
	var codex: Array = []
	var shrines: Array = []
	var hints: Array = []
	for b_id_v: Variant in biome_ids:
		var bid: String = str(b_id_v)
		var m: Dictionary = metas[bid] as Dictionary
		var is_exp: bool = explored.has(bid)
		var is_meg: bool = activated.has(str(m["megalith_id"]))
		var d_cnt: int = int(biome_delve_counts.get(bid, 0))
		var ws_ok: bool = is_meg or (is_exp and d_cnt > 0)
		if ws_ok:
			shrines.append({
				"shrine_id": "waystone:" + bid,
				"sub_biome_id": bid,
				"label": str(m["megalith_label"]),
				"asset_id": "rel_shrine_astral_fasttravel_obelisk",
				"unlock_reason": "megalith_attuned" if is_meg else "biome_delve_cleared",
			})
		var nbrs: Array = (eco_profiles.get(bid, {}) as Dictionary).get("neighbors", []) as Array
		codex.append({
			"sub_biome_id": bid,
			"megalith_id": str(m["megalith_id"]),
			"explored": is_exp,
			"megalith_activated": is_meg,
			"waystone_unlocked": ws_ok,
			"delves_cleared_count": d_cnt,
			"highest_delve_tier": biome_high_tier.get(bid, null),
			"completion_pct": snappedf(minf(100.0, (40.0 if is_exp else 0.0) + (35.0 if is_meg else 0.0) + (25.0 if d_cnt > 0 else 0.0)), 0.01),
			"recommended_theme": str(m["default_theme"]),
			"neighbor_sub_biomes": nbrs.duplicate(),
		})
		if not is_exp and hints.size() < 4:
			hints.append({
				"priority": 1,
				"sub_biome_id": bid,
				"action_kind": "sub_biome_explored",
				"target_id": bid,
				"hint_text": "Explore " + bid.replace("_", " ").capitalize(),
				"estimated_mastery_gain_pct": 3.0,
			})
	var milestones: Array = []
	var specs: Array = [
		["sub_biome_explored", "ms_sub_biome_pioneer", "Charted Frontiers", explored.size(), 3],
		["runic_megalith_activated", "ms_megalith_attuned", "Waystone Resonance", activated.size(), 3],
		["delve_cleared", "ms_delve_conqueror", "Sanctum Delver", unique_delves.size(), 2],
		["polity_reputation_rank", "ms_polity_envoy", "Chartered Envoy", ranked_cnt, 2],
		["apex_beast_slain", "ms_apex_hunter", "Apex Trophy Bearer", apex_set.size(), 1],
	]
	for sp_v: Variant in specs:
		var sp: Array = sp_v as Array
		if int(sp[3]) >= int(sp[4]):
			milestones.append({
				"kind": str(sp[0]),
				"milestone_id": str(sp[1]),
				"title": str(sp[2]),
				"achieved_count": int(sp[3]),
				"target_count": int(sp[4]),
				"already_claimed": claimed_set.has(str(sp[0])),
			})
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"world_seed": world_seed,
		"region_mastery_pct": mastery,
		"mastery_rank": rank_lbl,
		"explored_biome_count": explored.size(),
		"total_canonical_biomes": 12,
		"activated_megalith_count": activated.size(),
		"total_canonical_megaliths": 12,
		"cleared_delve_count": unique_delves.size(),
		"unique_themes_cleared": cleared_themes.size(),
		"slain_apex_count": apex_set.size(),
		"polities_ranked_count": ranked_cnt,
		"unlocked_waystone_shrines": shrines,
		"sub_biome_codex": codex,
		"milestones": milestones,
		"frontier_hints": hints,
	}


# ------------------------------------------------------------------------------
# Wave 17A-1 Seasonal Weather Fronts, Hazards & Harvest Yield Bridges
# ------------------------------------------------------------------------------

static func _weather_sub_biome_climates() -> Dictionary:
	return {
		"birch_sunlit_grove": {"base_temp_c": 14.0, "is_subterranean": false, "wind_exposure": 0.75, "base_moisture_01": 0.45},
		"ancient_dense_pinewood": {"base_temp_c": 9.0, "is_subterranean": false, "wind_exposure": 0.65, "base_moisture_01": 0.58},
		"mistfen_willow_mire": {"base_temp_c": 14.0, "is_subterranean": false, "wind_exposure": 0.70, "base_moisture_01": 0.88},
		"highland_windswept_larch": {"base_temp_c": 7.0, "is_subterranean": false, "wind_exposure": 1.25, "base_moisture_01": 0.48},
		"alpine_frost_ridge": {"base_temp_c": -6.0, "is_subterranean": false, "wind_exposure": 1.40, "base_moisture_01": 0.62},
		"cinder_charred_thicket": {"base_temp_c": 25.0, "is_subterranean": false, "wind_exposure": 1.05, "base_moisture_01": 0.22},
		"coastal_saltmarsh_harbor": {"base_temp_c": 13.0, "is_subterranean": false, "wind_exposure": 1.30, "base_moisture_01": 0.78},
		"steppe_windgrass_plateau": {"base_temp_c": 16.0, "is_subterranean": false, "wind_exposure": 1.28, "base_moisture_01": 0.30},
		"amber_canyon_badlands": {"base_temp_c": 28.0, "is_subterranean": false, "wind_exposure": 1.00, "base_moisture_01": 0.14},
		"dawncrest_alluvial_farmland": {"base_temp_c": 15.0, "is_subterranean": false, "wind_exposure": 0.85, "base_moisture_01": 0.50},
		"underdark_mycelium_cavern": {"base_temp_c": 13.0, "is_subterranean": true, "wind_exposure": 0.20, "base_moisture_01": 0.72},
		"deepwell_salt_karst_darkriver": {"base_temp_c": 10.0, "is_subterranean": true, "wind_exposure": 0.26, "base_moisture_01": 0.68},
	}


static func _weather_normalize_season(raw_season: Variant) -> String:
	match str(raw_season).strip_edges().to_lower():
		"high_summer", "summer":
			return "high_summer"
		"harvest_autumn", "autumn", "fall":
			return "harvest_autumn"
		"deep_winter", "winter":
			return "deep_winter"
		_:
			return "spring_bloom"


static func _weather_normalize_front(raw_front: Variant) -> String:
	match str(raw_front).strip_edges().to_lower():
		"gentle_rain", "rain", "heavy_rain", "drizzle":
			return "gentle_rain"
		"coastal_gale", "gale", "storm", "thunderstorm":
			return "coastal_gale"
		"alpine_blizzard", "blizzard", "snow", "frost":
			return "alpine_blizzard"
		"canyon_heatwave", "heatwave", "heat":
			return "canyon_heatwave"
		"mire_fog", "fog", "foggy", "mist", "misty":
			return "mire_fog"
		"volcanic_ashfall", "ashfall", "ash":
			return "volcanic_ashfall"
		_:
			return "clear_sky"


static func _weather_front_to_society_weather(front: String) -> String:
	match front:
		"gentle_rain":
			return "rain"
		"coastal_gale", "volcanic_ashfall":
			return "storm"
		"alpine_blizzard":
			return "snow"
		_:
			return "clear"


static func _weather_front_default_hazard(front: String) -> String:
	match front:
		"coastal_gale":
			return "gale_visibility"
		"alpine_blizzard":
			return "hypothermia_cold"
		"canyon_heatwave":
			return "desert_heatstroke"
		"mire_fog":
			return "mire_miasma"
		"volcanic_ashfall":
			return "ash_choke"
		_:
			return "none"


static func _weather_normalize_shelter(raw_shelter: Variant) -> String:
	match str(raw_shelter).strip_edges().to_lower():
		"campfire_tarp":
			return "campfire_tarp"
		"roadside_waystation":
			return "roadside_waystation"
		"cavern_outpost":
			return "cavern_outpost"
		"town_inn_hearth":
			return "town_inn_hearth"
		_:
			return "open_wilderness"


static func _weather_shelter_relief(shelter: String, hazard: String) -> float:
	if hazard == "none":
		return 0.0
	match hazard:
		"hypothermia_cold":
			match shelter:
				"campfire_tarp": return 0.38
				"roadside_waystation": return 0.72
				"cavern_outpost": return 0.76
				"town_inn_hearth": return 0.95
				_: return 0.0
		"desert_heatstroke":
			match shelter:
				"campfire_tarp": return 0.26
				"roadside_waystation": return 0.68
				"cavern_outpost": return 0.84
				"town_inn_hearth": return 0.90
				_: return 0.0
		"ash_choke":
			match shelter:
				"campfire_tarp": return 0.28
				"roadside_waystation": return 0.64
				"cavern_outpost": return 0.80
				"town_inn_hearth": return 0.92
				_: return 0.0
		"gale_visibility":
			match shelter:
				"campfire_tarp": return 0.32
				"roadside_waystation": return 0.70
				"cavern_outpost": return 0.86
				"town_inn_hearth": return 0.96
				_: return 0.0
		"mire_miasma":
			match shelter:
				"campfire_tarp": return 0.24
				"roadside_waystation": return 0.60
				"cavern_outpost": return 0.62
				"town_inn_hearth": return 0.90
				_: return 0.0
		_:
			return 0.0


static func _weather_shelter_thermal_stab(shelter: String) -> float:
	match shelter:
		"campfire_tarp": return 0.28
		"roadside_waystation": return 0.64
		"cavern_outpost": return 0.74
		"town_inn_hearth": return 0.92
		_: return 0.0


static func _weather_ambient_temp_c(climate: Dictionary, season: String, front: String, is_night: bool, elevation_m: float) -> float:
	var s_delta: float = 0.0
	match season:
		"high_summer": s_delta = 10.0
		"harvest_autumn": s_delta = -1.5
		"deep_winter": s_delta = -12.0
	var f_delta: float = 1.5
	match front:
		"gentle_rain": f_delta = -2.0
		"coastal_gale": f_delta = -4.0
		"alpine_blizzard": f_delta = -13.0
		"canyon_heatwave": f_delta = 12.0
		"mire_fog": f_delta = -1.0
		"volcanic_ashfall": f_delta = 5.0
	var n_delta: float = -5.0 if is_night else 0.0
	var is_sub: bool = bool(climate.get("is_subterranean", false))
	var damping: float = 0.15 if is_sub else 1.0
	var lapse: float = 0.0 if is_sub else -0.006 * elevation_m
	return float(climate.get("base_temp_c", 15.0)) + (s_delta + f_delta + n_delta) * damping + lapse


static func _weather_front_metrics(front: String, climate: Dictionary, intensity: float, severity_boost: float, local_roll: float) -> Dictionary:
	var i: float = clampf(intensity, 0.0, 1.0)
	var base_wind: float = 2.8 + i * 3.5
	var base_precip: float = 0.0
	var base_vis: float = 0.98 - i * 0.04
	var base_sev: float = 0.0
	match front:
		"gentle_rain":
			base_wind = 4.5 + i * 5.0
			base_precip = 0.35 + i * 0.40
			base_vis = 0.80 - i * 0.14
		"coastal_gale":
			base_wind = 14.0 + i * 12.0
			base_precip = 0.55 + i * 0.40
			base_vis = 0.54 - i * 0.24
			base_sev = 0.48 + i * 0.34
		"alpine_blizzard":
			base_wind = 15.5 + i * 13.5
			base_precip = 0.65 + i * 0.35
			base_vis = 0.38 - i * 0.20
			base_sev = 0.62 + i * 0.32
		"canyon_heatwave":
			base_wind = 6.0 + i * 7.5
			base_precip = 0.02
			base_vis = 0.84 - i * 0.16
			base_sev = 0.52 + i * 0.36
		"mire_fog":
			base_wind = 2.0 + i * 3.5
			base_precip = 0.18 + i * 0.26
			base_vis = 0.34 - i * 0.17
			base_sev = 0.36 + i * 0.32
		"volcanic_ashfall":
			base_wind = 8.5 + i * 10.5
			base_precip = 0.45 + i * 0.45
			base_vis = 0.36 - i * 0.19
			base_sev = 0.58 + i * 0.36
	var is_sub: bool = bool(climate.get("is_subterranean", false))
	var moisture: float = float(climate.get("base_moisture_01", 0.5))
	var wind_speed: float = maxf(0.4, base_wind * float(climate.get("wind_exposure", 1.0)) + (local_roll - 0.5) * 1.6)
	var precip: float = clampf(base_precip * (0.35 if is_sub else (0.75 + moisture * 0.35)), 0.0, 1.0)
	var vis: float = clampf(base_vis - (0.08 if severity_boost > 0.0 else 0.0), 0.15, 1.0)
	var sev: float = clampf(base_sev + severity_boost, 0.0, 1.0) if _weather_front_default_hazard(front) != "none" else 0.0
	return {"wind_speed_mps": wind_speed, "precipitation_01": precip, "visibility_factor": vis, "hazard_severity_01": sev}


static func _weather_effective_hazard(front: String, biome_id: String, season: String, is_night: bool) -> String:
	if front == "clear_sky":
		return "hypothermia_cold" if (biome_id == "alpine_frost_ridge" and (season == "deep_winter" or is_night)) else "none"
	if front == "gentle_rain":
		return "hypothermia_cold" if (biome_id == "alpine_frost_ridge" or (season == "deep_winter" and is_night)) else "none"
	return _weather_front_default_hazard(front)


static func _weather_seasonal_commodity_mult(season: String, commodity: String) -> float:
	match season:
		"high_summer":
			match commodity:
				"timber": return 1.06
				"iron_ore": return 0.96
				"mithril_ingot": return 0.98
				"sun_spices": return 1.30
				"moon_silk": return 0.96
				"salted_cod": return 1.04
				"arcane_crystal": return 0.92
				"highland_wool": return 0.94
		"harvest_autumn":
			match commodity:
				"timber": return 1.18
				"iron_ore": return 1.08
				"mithril_ingot": return 1.05
				"sun_spices": return 1.12
				"moon_silk": return 1.10
				"salted_cod": return 1.20
				"arcane_crystal": return 1.08
				"highland_wool": return 1.16
		"deep_winter":
			match commodity:
				"timber": return 0.76
				"iron_ore": return 0.90
				"mithril_ingot": return 0.96
				"sun_spices": return 0.62
				"moon_silk": return 0.68
				"salted_cod": return 0.78
				"arcane_crystal": return 1.18
				"highland_wool": return 0.72
		_:
			match commodity:
				"timber": return 1.16
				"iron_ore": return 1.04
				"mithril_ingot": return 1.00
				"sun_spices": return 0.94
				"moon_silk": return 1.22
				"salted_cod": return 1.10
				"arcane_crystal": return 0.96
				"highland_wool": return 1.24
	return 1.0


static func _weather_front_commodity_mod(front: String, commodity: String, home_sub_biome: String) -> float:
	match front:
		"clear_sky":
			if commodity == "salted_cod": return 0.06
			if commodity == "sun_spices": return 0.05
			return 0.02
		"gentle_rain":
			if commodity == "timber": return 0.06
			if commodity == "moon_silk": return 0.04
			if commodity == "iron_ore": return -0.04
			if commodity == "sun_spices": return -0.06
			return 0.0
		"coastal_gale":
			if commodity == "salted_cod": return -0.32
			if commodity == "timber": return -0.18
			if commodity == "sun_spices": return -0.16
			if commodity == "mithril_ingot": return -0.06
			return -0.12
		"alpine_blizzard":
			match commodity:
				"sun_spices": return -0.32
				"moon_silk": return -0.30
				"timber": return -0.24
				"salted_cod": return -0.22
				"highland_wool": return -0.20
				"iron_ore": return -0.16
				"mithril_ingot": return -0.10
				"arcane_crystal": return 0.06
		"canyon_heatwave":
			match commodity:
				"sun_spices": return 0.06
				"highland_wool": return -0.16
				"iron_ore": return -0.12
				"salted_cod": return -0.14
				"timber": return -0.10
				_: return -0.06
		"mire_fog":
			match commodity:
				"moon_silk": return 0.05
				"arcane_crystal": return -0.08
				"salted_cod": return -0.10
				"sun_spices": return -0.12
				_: return -0.04
		"volcanic_ashfall":
			match commodity:
				"arcane_crystal":
					return 0.10 if (home_sub_biome == "cinder_charred_thicket" or home_sub_biome == "amber_canyon_badlands") else 0.02
				"sun_spices": return -0.34
				"moon_silk": return -0.32
				"timber": return -0.26
				"highland_wool": return -0.22
				"salted_cod": return -0.20
				"iron_ore": return -0.10
				"mithril_ingot": return -0.08
	return 0.0


static func _weather_event_targets_and_front(event_id: String, biome_id: String, season: String) -> String:
	match event_id:
		"cinder_cult_ritual_surge":
			if biome_id in ["cinder_charred_thicket", "amber_canyon_badlands", "highland_windswept_larch", "steppe_windgrass_plateau"]:
				return "volcanic_ashfall"
		"sunken_bell_mist_procession":
			if biome_id in ["mistfen_willow_mire", "coastal_saltmarsh_harbor"]:
				return "mire_fog"
		"side_well_deep_breach":
			if biome_id == "deepwell_salt_karst_darkriver":
				return "volcanic_ashfall"
			if biome_id == "underdark_mycelium_cavern":
				return "mire_fog"
		"apex_beast_territory_hunt":
			if biome_id in ["alpine_frost_ridge", "highland_windswept_larch"]:
				return "alpine_blizzard" if (biome_id == "alpine_frost_ridge" or season == "deep_winter") else "coastal_gale"
		"warband_raid_march":
			if biome_id in ["steppe_windgrass_plateau", "highland_windswept_larch", "ancient_dense_pinewood"]:
				return "alpine_blizzard" if season == "deep_winter" else "coastal_gale"
		"caravan_ambush":
			if biome_id in ["dawncrest_alluvial_farmland", "ancient_dense_pinewood", "steppe_windgrass_plateau"]:
				return "mire_fog"
		"wayfarer_merchant_bivouac":
			if biome_id in ["dawncrest_alluvial_farmland", "birch_sunlit_grove"]:
				return "clear_sky"
	return ""


static func _weather_select_front(biome_id: String, climate: Dictionary, season: String, intensity: float, local_roll: float, synoptic_wave: float) -> String:
	if bool(climate.get("is_subterranean", false)):
		return "mire_fog" if (intensity >= 0.62 or float(climate.get("base_moisture_01", 0.5)) * local_roll >= 0.45) else "clear_sky"
	match biome_id:
		"alpine_frost_ridge":
			return "alpine_blizzard" if (season == "deep_winter" or intensity >= 0.56) else ("coastal_gale" if intensity >= 0.36 else "clear_sky")
		"cinder_charred_thicket":
			if intensity >= 0.60 or (season == "harvest_autumn" and local_roll >= 0.52):
				return "volcanic_ashfall"
			if season == "high_summer" and synoptic_wave >= 0.42:
				return "canyon_heatwave"
			return "volcanic_ashfall" if local_roll >= 0.78 else "clear_sky"
		"amber_canyon_badlands":
			if season == "high_summer" or (season != "deep_winter" and local_roll >= 0.48):
				return "canyon_heatwave"
			if intensity >= 0.68:
				return "coastal_gale"
			return "gentle_rain" if (intensity >= 0.55 and local_roll < 0.25) else "clear_sky"
		"mistfen_willow_mire":
			if intensity >= 0.78:
				return "coastal_gale"
			if local_roll >= 0.30 or season == "harvest_autumn":
				return "mire_fog"
			return "gentle_rain" if intensity >= 0.44 else "mire_fog"
		"coastal_saltmarsh_harbor":
			if intensity >= 0.64:
				return "coastal_gale"
			if season == "deep_winter" and intensity >= 0.52:
				return "alpine_blizzard"
			if intensity >= 0.42:
				return "gentle_rain"
			return "mire_fog" if local_roll >= 0.66 else "clear_sky"
		"highland_windswept_larch":
			if season == "deep_winter" and intensity >= 0.48:
				return "alpine_blizzard"
			if intensity >= 0.62:
				return "coastal_gale"
			return "gentle_rain" if intensity >= 0.44 else "clear_sky"
		"steppe_windgrass_plateau":
			if season == "deep_winter" and intensity >= 0.58:
				return "alpine_blizzard"
			if season == "high_summer" and local_roll >= 0.55:
				return "canyon_heatwave"
			if intensity >= 0.62:
				return "coastal_gale"
			return "gentle_rain" if intensity >= 0.48 else "clear_sky"
		"ancient_dense_pinewood":
			if season == "deep_winter" and intensity >= 0.50:
				return "alpine_blizzard"
			if intensity >= 0.58:
				return "gentle_rain"
			return "mire_fog" if local_roll >= 0.70 else "clear_sky"
		_:
			if season == "deep_winter" and intensity >= 0.68:
				return "alpine_blizzard"
			if intensity >= 0.76:
				return "coastal_gale"
			if intensity >= 0.50 or (season == "spring_bloom" and local_roll >= 0.52):
				return "gentle_rain"
			return "mire_fog" if (season == "harvest_autumn" and local_roll >= 0.72) else "clear_sky"


func forecast_regional_weather_front(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	if not payload.has("day_index"):
		payload["day_index"] = 0
	payload["season"] = _weather_normalize_season(payload.get("season", "spring_bloom"))
	for opt_k: String in ["active_event", "active_event_sub_biome_id"]:
		if payload.has(opt_k) and (payload[opt_k] == null or str(payload[opt_k]).strip_edges().is_empty()):
			payload.erase(opt_k)
	if payload.has("storm_intensity_bias_01") and payload["storm_intensity_bias_01"] == null:
		payload.erase("storm_intensity_bias_01")
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("forecast_regional_weather_front_json"):
		var raw_res: String = str(agent.call("forecast_regional_weather_front_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_forecast_regional_weather_front(payload)


func _fallback_forecast_regional_weather_front(payload: Dictionary) -> Dictionary:
	var climates: Dictionary = _weather_sub_biome_climates()
	var biome_ids: Array = climates.keys()
	biome_ids.sort()
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var start_day: int = maxi(0, int(payload.get("day_index", 0)))
	var season: String = _weather_normalize_season(payload.get("season", "spring_bloom"))
	var active_event: String = str(payload.get("active_event", "")).strip_edges().to_lower() if payload.has("active_event") else ""
	var explicit_biome: String = str(payload.get("active_event_sub_biome_id", "")).strip_edges().to_lower() if payload.has("active_event_sub_biome_id") else ""
	var has_bias: bool = payload.has("storm_intensity_bias_01")
	var bias_v: float = clampf(float(payload.get("storm_intensity_bias_01", 0.5)), 0.0, 1.0)
	var days: Array = []
	for offset: int in range(3):
		var day_idx: int = start_day + offset
		var base_wave: float = float(_faction_stable_hash(world_seed, day_idx, "syn:" + season) % 10000) / 10000.0
		var cycle_wave: float = sin(float(day_idx) * 0.62) * 0.14 + 0.50
		var wave: float = clampf(base_wave * 0.68 + cycle_wave * 0.32, 0.0, 1.0)
		if has_bias:
			wave = clampf(wave * 0.45 + bias_v * 0.55, 0.0, 1.0)
		var pressure_hpa: float = snappedf(1030.0 - wave * 56.0, 0.01)
		var front_counts: Dictionary = {}
		var biomes_out: Array = []
		for bid_v: Variant in biome_ids:
			var bid: String = str(bid_v)
			var climate: Dictionary = climates[bid] as Dictionary
			var local_roll: float = float(_faction_stable_hash(world_seed, day_idx, "wx:%s:%s" % [season, bid]) % 10000) / 10000.0
			var local_intensity: float = clampf(wave * 0.62 + local_roll * 0.38, 0.0, 1.0)
			var front: String = _weather_select_front(bid, climate, season, local_intensity, local_roll, wave)
			var overridden: bool = false
			if not active_event.is_empty():
				var ev_front: String = _weather_event_targets_and_front(active_event, bid, season)
				if ev_front.is_empty() and bid == explicit_biome:
					ev_front = "volcanic_ashfall" if active_event == "cinder_cult_ritual_surge" else ("mire_fog" if active_event == "sunken_bell_mist_procession" else ("clear_sky" if active_event == "wayfarer_merchant_bivouac" else "coastal_gale"))
				if not ev_front.is_empty():
					front = ev_front
					overridden = true
			var sev_boost: float = 0.22 if (overridden and _weather_front_default_hazard(front) != "none") else 0.0
			var metrics: Dictionary = _weather_front_metrics(front, climate, local_intensity, sev_boost, local_roll)
			var hazard: String = _weather_effective_hazard(front, bid, season, false)
			var temp_c: float = _weather_ambient_temp_c(climate, season, front, false, 0.0)
			front_counts[front] = int(front_counts.get(front, 0)) + 1
			biomes_out.append({
				"sub_biome_id": bid,
				"day_index": day_idx,
				"front": front,
				"society_weather": _weather_front_to_society_weather(front),
				"hazard_kind": hazard,
				"hazard_severity_01": snappedf(float(metrics["hazard_severity_01"]), 0.0001) if hazard != "none" else 0.0,
				"wind_speed_mps": snappedf(float(metrics["wind_speed_mps"]), 0.01),
				"precipitation_01": snappedf(float(metrics["precipitation_01"]), 0.0001),
				"visibility_factor": snappedf(float(metrics["visibility_factor"]), 0.0001),
				"ambient_temp_c": snappedf(temp_c, 0.01),
				"is_ashfall_overlay": front == "volcanic_ashfall",
				"is_foggy_overlay": front == "mire_fog",
				"event_overridden": overridden,
			})
		var dom_front: String = "clear_sky"
		var dom_count: int = 0
		var fc_keys: Array = front_counts.keys()
		fc_keys.sort()
		for fk_v: Variant in fc_keys:
			var fk: String = str(fk_v)
			if int(front_counts[fk]) > dom_count:
				dom_count = int(front_counts[fk])
				dom_front = fk
		days.append({
			"day_offset": offset,
			"day_index": day_idx,
			"synoptic_pressure_hpa": pressure_hpa,
			"front_wave_01": snappedf(wave, 0.0001),
			"dominant_front": dom_front,
			"biomes": biomes_out,
		})
	var day0: Dictionary = days[0] as Dictionary
	var severe_cnt: int = 0
	for bv: Variant in (day0["biomes"] as Array):
		if str((bv as Dictionary).get("hazard_kind", "none")) != "none":
			severe_cnt += 1
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"world_seed": world_seed,
		"start_day_index": start_day,
		"horizon_days": 3,
		"sub_biome_count": biome_ids.size(),
		"season": season,
		"active_event": active_event if not active_event.is_empty() else null,
		"regional_pressure_hpa": float(day0["synoptic_pressure_hpa"]),
		"dominant_front": str(day0["dominant_front"]),
		"severe_front_biome_count": severe_cnt,
		"days": days,
	}


func evaluate_environmental_hazard_and_shelter(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	if not payload.has("sub_biome_id") or str(payload.get("sub_biome_id", "")).strip_edges().is_empty():
		payload["sub_biome_id"] = _current_sub_biome_id if not _current_sub_biome_id.is_empty() else "dawncrest_alluvial_farmland"
	payload["season"] = _weather_normalize_season(payload.get("season", "spring_bloom"))
	payload["weather_front"] = _weather_normalize_front(payload.get("weather_front", "clear_sky"))
	payload["shelter"] = _weather_normalize_shelter(payload.get("shelter", "open_wilderness"))
	if not payload.has("exposure_minutes"):
		payload["exposure_minutes"] = 30.0
	for opt_k: String in ["hazard_kind", "mantle_kind", "active_event"]:
		if payload.has(opt_k) and (payload[opt_k] == null or str(payload[opt_k]).strip_edges().is_empty()):
			payload.erase(opt_k)
	for num_k: String in ["wind_speed_mps", "precipitation_01", "visibility_factor"]:
		if payload.has(num_k) and payload[num_k] == null:
			payload.erase(num_k)
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("evaluate_environmental_hazard_and_shelter_json"):
		var raw_res: String = str(agent.call("evaluate_environmental_hazard_and_shelter_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_evaluate_environmental_hazard_and_shelter(payload)


func _fallback_evaluate_environmental_hazard_and_shelter(payload: Dictionary) -> Dictionary:
	var climates: Dictionary = _weather_sub_biome_climates()
	var bid: String = str(payload.get("sub_biome_id", "dawncrest_alluvial_farmland")).strip_edges().to_lower()
	if not climates.has(bid):
		bid = "dawncrest_alluvial_farmland"
	var climate: Dictionary = climates[bid] as Dictionary
	var season: String = _weather_normalize_season(payload.get("season", "spring_bloom"))
	var front: String = _weather_normalize_front(payload.get("weather_front", "clear_sky"))
	var shelter: String = _weather_normalize_shelter(payload.get("shelter", "open_wilderness"))
	var is_night: bool = bool(payload.get("is_night", false))
	var elevation_m: float = clampf(float(payload.get("elevation_m", 0.0)), 0.0, 4000.0)
	var lantern_lit: bool = bool(payload.get("lantern_lit", false))
	var mantle_equipped: bool = bool(payload.get("mantle_equipped", false))
	var mantle_tag: String = str(payload.get("mantle_kind", "")).strip_edges().to_lower()
	var gear_insulation: float = clampf(float(payload.get("gear_insulation_01", 0.0)), 0.0, 1.0)
	var near_hearth: bool = bool(payload.get("near_hearth_or_fire", false))
	var wet: float = clampf(float(payload.get("wet_factor_01", 0.0)), 0.0, 1.0)
	var exposure_min: float = clampf(float(payload.get("exposure_minutes", 30.0)), 0.0, 1440.0)
	var has_event: bool = payload.has("active_event") and payload["active_event"] != null and not str(payload["active_event"]).strip_edges().is_empty()
	var ambient_temp: float = _weather_ambient_temp_c(climate, season, front, is_night, elevation_m)
	var def_metrics: Dictionary = _weather_front_metrics(front, climate, 0.65, 0.14 if has_event else 0.0, 0.50)
	var wind_speed: float = clampf(float(payload.get("wind_speed_mps", def_metrics["wind_speed_mps"])), 0.0, 60.0)
	var precip: float = clampf(float(payload.get("precipitation_01", def_metrics["precipitation_01"])), 0.0, 1.0)
	var base_vis: float = clampf(float(payload.get("visibility_factor", def_metrics["visibility_factor"])), 0.15, 1.0)
	var hazard: String = str(payload.get("hazard_kind", "")).strip_edges().to_lower() if payload.has("hazard_kind") else ""
	if not (hazard in ["none", "hypothermia_cold", "desert_heatstroke", "ash_choke", "gale_visibility", "mire_miasma"]):
		hazard = _weather_effective_hazard(front, bid, season, is_night)
	var raw_sev: float = 0.0
	if hazard != "none":
		var dur_f: float = clampf(0.80 + (exposure_min / 90.0) * 0.22, 0.72, 1.15)
		var ev_boost: float = 0.10 if has_event else 0.0
		var night_boost: float = 0.08 if is_night else 0.0
		var base_s: float = 0.0
		match hazard:
			"hypothermia_cold":
				base_s = 0.22 + clampf((8.0 - ambient_temp) / 30.0, 0.0, 1.0) * 0.56 + clampf(wind_speed / 28.0, 0.0, 1.0) * 0.24 + wet * 0.22 + night_boost
			"desert_heatstroke":
				base_s = 0.24 + clampf((ambient_temp - 26.0) / 22.0, 0.0, 1.0) * 0.62 + (-0.18 if is_night else 0.14)
			"ash_choke":
				base_s = 0.26 + precip * 0.42 + (1.0 - base_vis) * 0.36 + clampf(wind_speed / 30.0, 0.0, 1.0) * 0.12
			"gale_visibility":
				base_s = 0.18 + clampf(wind_speed / 26.0, 0.0, 1.0) * 0.50 + (1.0 - base_vis) * 0.38 + night_boost * 0.75
			"mire_miasma":
				base_s = 0.20 + (1.0 - base_vis) * 0.42 + precip * 0.22 + night_boost * 1.10
		raw_sev = clampf((base_s + ev_boost) * dur_f, 0.0, 1.0)
	var shelter_relief: float = _weather_shelter_relief(shelter, hazard)
	var after_shelter: float = raw_sev * (1.0 - shelter_relief)
	var lantern_bonus: float = 0.0
	if lantern_lit and hazard != "none":
		var base_l: float = 0.14 if hazard == "hypothermia_cold" else (0.34 if hazard == "gale_visibility" else (0.24 if hazard == "mire_miasma" else (0.16 if hazard == "ash_choke" else 0.04)))
		lantern_bonus = clampf(base_l * (1.15 if is_night else 1.0), 0.0, 0.45)
	var after_lantern: float = after_shelter * (1.0 - lantern_bonus)
	var mantle_bonus: float = 0.0
	if hazard != "none":
		var m_base: float = 0.0
		var m_syn: float = 0.0
		if mantle_equipped:
			match hazard:
				"hypothermia_cold":
					m_base = 0.36
					if mantle_tag.contains("frost") or mantle_tag.contains("fur") or mantle_tag.contains("wool"): m_syn = 0.18
				"ash_choke":
					m_base = 0.32
					if mantle_tag.contains("ash") or mantle_tag.contains("cinder") or mantle_tag.contains("veil"): m_syn = 0.20
				"desert_heatstroke":
					m_base = 0.30
					if mantle_tag.contains("sun") or mantle_tag.contains("linen") or mantle_tag.contains("sand"): m_syn = 0.18
				"mire_miasma":
					m_base = 0.26
					if mantle_tag.contains("mire") or mantle_tag.contains("wax") or mantle_tag.contains("moss"): m_syn = 0.16
				"gale_visibility":
					m_base = 0.22
					if mantle_tag.contains("gale") or mantle_tag.contains("storm") or mantle_tag.contains("wool"): m_syn = 0.14
		mantle_bonus = clampf(m_base + m_syn + gear_insulation * 0.25, 0.0, 0.72)
	var after_mantle: float = after_lantern * (1.0 - mantle_bonus)
	var hearth_bonus: float = 0.0
	if near_hearth and hazard != "none":
		match hazard:
			"hypothermia_cold": hearth_bonus = 0.30
			"mire_miasma": hearth_bonus = 0.16
			"gale_visibility": hearth_bonus = 0.12
			"ash_choke": hearth_bonus = 0.06
	var eff_sev: float = snappedf(clampf(after_mantle * (1.0 - hearth_bonus), 0.0, 1.0), 0.0001)
	var comfort: float = 20.0
	var stab: float = _weather_shelter_thermal_stab(shelter)
	var eff_temp: float = ambient_temp + (comfort - ambient_temp) * stab
	if mantle_equipped:
		if eff_temp < comfort:
			eff_temp += (comfort - eff_temp) * 0.25
		elif hazard == "desert_heatstroke":
			eff_temp -= (eff_temp - comfort) * 0.22
	if gear_insulation > 0.0 and eff_temp < comfort:
		eff_temp += (comfort - eff_temp) * gear_insulation * 0.20
	if near_hearth and eff_temp < comfort + 2.0:
		eff_temp += 8.0 * (1.0 - stab * 0.45)
	if lantern_lit and eff_temp < comfort:
		eff_temp += 1.5
	eff_temp = clampf(eff_temp, -45.0, 58.0)
	var vis_out: float = snappedf(clampf(base_vis + ((0.26 if is_night else 0.16) if lantern_lit else 0.0) + shelter_relief * 0.22, 0.15, 1.0), 0.0001)
	var stamina_mul: float = snappedf(clampf(1.0 + eff_sev * 1.65 + (0.20 if (wind_speed > 12.0 and shelter == "open_wilderness") else 0.0), 1.0, 2.85), 0.0001)
	var chip: float = snappedf((eff_sev - 0.55) * 20.0, 0.01) if eff_sev >= 0.55 else 0.0
	var hypo_risk: float = eff_sev if hazard == "hypothermia_cold" else (snappedf(clampf((2.0 - eff_temp) / 28.0, 0.0, 1.0) * (1.0 - shelter_relief), 0.0001) if eff_temp < 2.0 else 0.0)
	var heat_risk: float = eff_sev if hazard == "desert_heatstroke" else (snappedf(clampf((eff_temp - 33.0) / 18.0, 0.0, 1.0) * (1.0 - shelter_relief), 0.0001) if eff_temp > 33.0 else 0.0)
	var choke_risk: float = eff_sev if (hazard == "ash_choke" or hazard == "mire_miasma") else 0.0
	var is_safe: bool = (hazard == "none") or (eff_sev <= 0.18)
	var rating: String = "sheltered" if is_safe else ("tolerable" if eff_sev < 0.35 else ("straining" if eff_sev < 0.55 else ("severe" if eff_sev < 0.80 else "lethal")))
	var mits: Array[String] = []
	if shelter != "open_wilderness":
		mits.append("shelter_" + shelter)
	if lantern_lit:
		mits.append("offhand_lantern")
	if mantle_equipped:
		mits.append("cultural_mantle")
		if not mantle_tag.is_empty():
			mits.append("mantle_tag_" + mantle_tag)
	if gear_insulation > 0.01:
		mits.append("insulated_gear")
	if near_hearth:
		mits.append("hearth_fire_warmth")
	mits.sort()
	var note: String = "Conditions are mild; travel freely." if hazard == "none" else (("Refuge shields against " + hazard.replace("_", " ") + ".") if is_safe else (("Severe " + hazard.replace("_", " ") + ": seek roadside waystation or town inn hearth.") if eff_sev >= 0.55 else ("Active " + hazard.replace("_", " ") + ": keep mantle equipped and lantern ready.")))
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"sub_biome_id": bid,
		"season": season,
		"weather_front": front,
		"society_weather": _weather_front_to_society_weather(front),
		"hazard_kind": hazard,
		"shelter": shelter,
		"ambient_temp_c": snappedf(ambient_temp, 0.01),
		"effective_temp_c": snappedf(eff_temp, 0.01),
		"raw_hazard_severity_01": snappedf(raw_sev, 0.0001),
		"shelter_relief_01": snappedf(shelter_relief, 0.0001),
		"lantern_bonus_01": snappedf(lantern_bonus, 0.0001),
		"mantle_bonus_01": snappedf(mantle_bonus, 0.0001),
		"hearth_bonus_01": snappedf(hearth_bonus, 0.0001),
		"effective_hazard_severity_01": eff_sev,
		"stamina_drain_multiplier": stamina_mul,
		"visibility_factor": vis_out,
		"health_chip_per_min": chip,
		"hypothermia_risk_01": hypo_risk,
		"heatstroke_risk_01": heat_risk,
		"choke_miasma_risk_01": choke_risk,
		"shelter_recommended": eff_sev >= 0.35,
		"is_safe_refuge": is_safe,
		"comfort_rating": rating,
		"active_mitigations": mits,
		"survival_note": note,
	}


func _map_world_weather_to_front(weather_id: String, sub_biome_id: String, season: String) -> String:
	var w_norm: String = weather_id.strip_edges().to_lower()
	match w_norm:
		"alpine_blizzard", "blizzard", "snow", "snowstorm", "frost":
			return "alpine_blizzard"
		"volcanic_ashfall", "ashfall", "ash":
			return "volcanic_ashfall"
		"mire_fog", "fog", "mist", "miasma":
			return "mire_fog"
		"canyon_heatwave", "heatwave", "drought", "scorching":
			return "canyon_heatwave"
		"coastal_gale", "gale", "storm", "thunderstorm":
			return "coastal_gale"
		"gentle_rain", "rain", "drizzle":
			return "gentle_rain"
		_:
			if sub_biome_id == "alpine_frost_ridge" and season == "deep_winter":
				return "alpine_blizzard"
			if sub_biome_id == "amber_canyon_badlands" and season == "high_summer":
				return "canyon_heatwave"
			if sub_biome_id == "cinder_charred_thicket":
				return "volcanic_ashfall"
			if sub_biome_id == "mistfen_willow_mire":
				return "mire_fog"
			return "clear_sky"


func _resolve_world_season(day_index: int) -> String:
	var season_idx: int = posmod(int(day_index / 30), 4)
	match season_idx:
		0: return "spring_bloom"
		1: return "high_summer"
		2: return "harvest_autumn"
		_: return "deep_winter"


func _resolve_combat_service_peer() -> Variant:
	var peer: Variant = _peer(&"world_combat")
	if peer != null and is_instance_valid(peer):
		return peer
	var w: Variant = _world()
	if w != null:
		var wc: Variant = w.get("_svc_combat")
		if wc != null and is_instance_valid(wc):
			return wc
	return null


func step_live_environmental_hazards(delta: float, overrides: Dictionary = {}) -> Dictionary:
	var w: Variant = _world()
	var combat_svc: Variant = _resolve_combat_service_peer()
	var sub_biome_id: String = str(overrides.get("sub_biome_id", _current_sub_biome_id)).strip_edges().to_lower()
	if sub_biome_id.is_empty():
		sub_biome_id = "dawncrest_alluvial_farmland"
	var day_index: int = maxi(0, int(overrides.get("day_index", int(w._world_day) if w != null else 0)))
	var season: String = _weather_normalize_season(overrides.get("season", _resolve_world_season(day_index)))
	var raw_weather: String = str(overrides.get("weather_front", overrides.get("weather_id", _current_weather_id)))
	var front: String = _map_world_weather_to_front(raw_weather, sub_biome_id, season)
	var hour_f: float = float(overrides.get("hour", float(w._world_minutes) / 60.0 if w != null else 12.0))
	var is_night: bool = bool(overrides.get("is_night", hour_f < 6.0 or hour_f >= 20.0))
	var near_hearth: bool = bool(overrides.get("near_hearth_or_fire", false))
	var wet_factor: float = clampf(float(overrides.get("wet_factor_01", 0.0)), 0.0, 1.0)
	if combat_svc != null:
		if not overrides.has("near_hearth_or_fire") and combat_svc.has_method("has_status"):
			near_hearth = bool(combat_svc.call("has_status", "warm_hearth"))
		if not overrides.has("wet_factor_01"):
			if combat_svc.has_method("get_player_physical_state"):
				var pstate: Dictionary = combat_svc.call("get_player_physical_state") as Dictionary
				wet_factor = clampf(float(pstate.get("wetness_01", wet_factor)), 0.0, 1.0)
			elif combat_svc.has_method("has_status"):
				if bool(combat_svc.call("has_status", "soaked")):
					wet_factor = 0.95
				elif bool(combat_svc.call("has_status", "wet")):
					wet_factor = 0.65

	var req: Dictionary = {
		"sub_biome_id": sub_biome_id,
		"season": season,
		"weather_front": front,
		"shelter": str(overrides.get("shelter", "open_wilderness")),
		"is_night": is_night,
		"near_hearth_or_fire": near_hearth,
		"wet_factor_01": wet_factor,
		"lantern_lit": bool(overrides.get("lantern_lit", false)),
		"mantle_equipped": bool(overrides.get("mantle_equipped", false)),
		"mantle_kind": str(overrides.get("mantle_kind", "")),
		"gear_insulation_01": clampf(float(overrides.get("gear_insulation_01", 0.0)), 0.0, 1.0),
		"exposure_minutes": maxf(1.0, float(overrides.get("exposure_minutes", 30.0))),
	}
	if overrides.has("hazard_kind"):
		req["hazard_kind"] = str(overrides["hazard_kind"])
	if overrides.has("active_event"):
		req["active_event"] = str(overrides["active_event"])

	var report: Dictionary = evaluate_environmental_hazard_and_shelter(req)
	var applied_statuses: Array[String] = []
	if bool(report.get("ok", false)) and combat_svc != null and combat_svc.has_method("apply_status"):
		var hazard_kind: String = str(report.get("hazard_kind", "none"))
		var eff_sev: float = float(report.get("effective_hazard_severity_01", 0.0))
		var eff_temp_c: float = float(report.get("effective_temp_c", 18.0))
		var is_safe: bool = bool(report.get("is_safe_refuge", true))
		var dur_s: float = clampf(4.0 + eff_sev * 8.0 + maxf(0.0, delta), 4.0, 14.0)
		if not is_safe and eff_sev > 0.18 and hazard_kind != "none":
			match hazard_kind:
				"hypothermia_cold":
					var cold_id: String = "frostbitten" if (eff_sev >= 0.55 or eff_temp_c <= -5.0) else "chilled"
					combat_svc.call("apply_status", cold_id, dur_s, eff_sev, "env:hypothermia_cold")
					applied_statuses.append(cold_id)
				"desert_heatstroke":
					combat_svc.call("apply_status", "overheated", dur_s, eff_sev, "env:desert_heatstroke")
					applied_statuses.append("overheated")
				"ash_choke":
					combat_svc.call("apply_status", "poisoned", dur_s, eff_sev, "env:ash_choke")
					applied_statuses.append("poisoned")
					if eff_sev >= 0.55:
						combat_svc.call("apply_status", "silenced", minf(dur_s, 6.0), eff_sev, "env:ash_choke")
						applied_statuses.append("silenced")
				"mire_miasma":
					combat_svc.call("apply_status", "poisoned", dur_s, eff_sev, "env:mire_miasma")
					applied_statuses.append("poisoned")
				"gale_visibility":
					if eff_temp_c <= 8.0 and wet_factor >= 0.25:
						combat_svc.call("apply_status", "chilled", dur_s, eff_sev, "env:gale_visibility")
						applied_statuses.append("chilled")
	report["applied_statuses"] = applied_statuses
	_last_env_hazard_report = report.duplicate(true)
	return report


func get_last_environmental_hazard_report() -> Dictionary:
	return _last_env_hazard_report.duplicate(true)


func compute_seasonal_harvest_yields(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	if not payload.has("day_index"):
		payload["day_index"] = 0
	payload["season"] = _weather_normalize_season(payload.get("season", "spring_bloom"))
	for opt_k: String in ["active_event", "weather_front_override"]:
		if payload.has(opt_k) and (payload[opt_k] == null or str(payload[opt_k]).strip_edges().is_empty()):
			payload.erase(opt_k)
	if payload.has("weather_front_override"):
		payload["weather_front_override"] = _weather_normalize_front(payload["weather_front_override"])
	if not payload.has("biome_weather_overrides") or not (payload["biome_weather_overrides"] is Dictionary):
		payload["biome_weather_overrides"] = {}
	if not payload.has("polity_soil_quality_bias") or not (payload["polity_soil_quality_bias"] is Dictionary):
		payload["polity_soil_quality_bias"] = {}
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("compute_seasonal_harvest_yields_json"):
		var raw_res: String = str(agent.call("compute_seasonal_harvest_yields_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_compute_seasonal_harvest_yields(payload)


func _fallback_compute_seasonal_harvest_yields(payload: Dictionary) -> Dictionary:
	var polities: Dictionary = _faction_economy_polities()
	var commodities: Dictionary = _faction_economy_commodities()
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var day_index: int = maxi(0, int(payload.get("day_index", 0)))
	var season: String = _weather_normalize_season(payload.get("season", "spring_bloom"))
	var forecast: Dictionary = _fallback_forecast_regional_weather_front({
		"world_seed": world_seed,
		"day_index": day_index,
		"season": season,
		"active_event": payload.get("active_event", null),
	})
	var day0_fronts: Dictionary = {}
	for bv: Variant in (((forecast["days"] as Array)[0] as Dictionary)["biomes"] as Array):
		var b: Dictionary = bv as Dictionary
		day0_fronts[str(b["sub_biome_id"])] = str(b["front"])
	var biome_ov: Dictionary = {}
	for bk: Variant in (payload.get("biome_weather_overrides", {}) as Dictionary).keys():
		biome_ov[str(bk).strip_edges().to_lower()] = _weather_normalize_front((payload["biome_weather_overrides"] as Dictionary)[bk])
	var soil_bias_map: Dictionary = {}
	for sk: Variant in (payload.get("polity_soil_quality_bias", {}) as Dictionary).keys():
		soil_bias_map[str(sk).strip_edges().to_lower()] = clampf(float((payload["polity_soil_quality_bias"] as Dictionary)[sk]), -0.25, 0.25)
	var global_override: String = _weather_normalize_front(payload["weather_front_override"]) if payload.has("weather_front_override") else ""
	var pids: Array = polities.keys()
	pids.sort()
	var cids: Array = commodities.keys()
	cids.sort()
	var polities_out: Array = []
	var comm_sums: Dictionary = {}
	var rec_ratios: Dictionary = {}
	for pid_v: Variant in pids:
		var pid: String = str(pid_v)
		var prof: Dictionary = polities[pid] as Dictionary
		var home_biome: String = str(prof["home_sub_biome"])
		var front: String = str(biome_ov[home_biome]) if biome_ov.has(home_biome) else (global_override if not global_override.is_empty() else str(day0_fronts.get(home_biome, "clear_sky")))
		var soil_b: float = float(soil_bias_map.get(pid, 0.0))
		var p_yields: Array = []
		var p_ratios: Dictionary = {}
		var p_sum: float = 0.0
		for comm_v: Variant in cids:
			var comm: String = str(comm_v)
			var is_surplus: bool = (prof["surplus"] as Array).has(comm)
			var is_import: bool = (prof["imports"] as Array).has(comm)
			var base_s: float = _weather_seasonal_commodity_mult(season, comm)
			var wx_mod: float = _weather_front_commodity_mod(front, comm, home_biome)
			var spec_b: float = 0.14 if is_surplus else (-0.08 if is_import else 0.0)
			var jitter: float = ((float(_faction_stable_hash(world_seed, day_index, "hrv:%s:%s" % [pid, comm]) % 1000) / 1000.0) - 0.5) * 0.12
			var mul: float = snappedf(clampf(base_s + wx_mod + spec_b + soil_b + jitter, 0.45, 1.65), 0.0001)
			var grade: String = "blighted" if mul < 0.65 else ("poor" if mul < 0.85 else ("normal" if mul <= 1.15 else ("abundant" if mul <= 1.38 else "bumper")))
			var wnote: String = ("Favorable front boosts " + comm + " output") if wx_mod > 0.04 else (("Severe front reduces " + comm + " yield") if wx_mod < -0.18 else (("Front slows " + comm + " harvest") if wx_mod < -0.02 else ("Front leaves " + comm + " output steady")))
			comm_sums[comm] = float(comm_sums.get(comm, 0.0)) + mul
			p_sum += mul
			p_ratios[comm] = mul
			p_yields.append({
				"commodity": comm,
				"is_home_surplus": is_surplus,
				"base_seasonal_multiplier": snappedf(base_s, 0.0001),
				"weather_modifier": snappedf(wx_mod, 0.0001),
				"polity_specialty_bonus": snappedf(spec_b, 0.0001),
				"yield_multiplier": mul,
				"stock_ratio_hint": mul,
				"harvest_grade": grade,
				"weather_impact_note": wnote,
			})
		rec_ratios[pid] = p_ratios
		polities_out.append({
			"polity_id": pid,
			"home_sub_biome": home_biome,
			"active_front": front,
			"society_weather": _weather_front_to_society_weather(front),
			"yields": p_yields,
			"polity_average_multiplier": snappedf(p_sum / float(maxi(1, cids.size())), 0.0001),
		})
	var global_avgs: Dictionary = {}
	var scarce: Array[String] = []
	var bumper: Array[String] = []
	for comm_v: Variant in cids:
		var comm: String = str(comm_v)
		var avg: float = snappedf(float(comm_sums.get(comm, 0.0)) / float(maxi(1, pids.size())), 0.0001)
		global_avgs[comm] = avg
		if avg < 0.85:
			scarce.append(comm)
		elif avg > 1.15:
			bumper.append(comm)
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"world_seed": world_seed,
		"day_index": day_index,
		"season": season,
		"active_event": payload.get("active_event", null),
		"polities": polities_out,
		"commodity_global_averages": global_avgs,
		"recommended_stock_ratios": rec_ratios,
		"scarce_commodities": scarce,
		"bumper_commodities": bumper,
	}


func solve_seasonal_trade_route_prices(request: Dictionary = {}) -> Dictionary:
	var season: String = _weather_normalize_season(request.get("season", "spring_bloom"))
	var forecast_req: Dictionary = {
		"world_seed": maxi(0, int(request.get("world_seed", int(_context.world_seed) if _context != null else 0))),
		"day_index": maxi(0, int(request.get("day_index", 0))),
		"season": season,
	}
	var harvest_req: Dictionary = forecast_req.duplicate(true)
	if request.has("active_event") and request["active_event"] != null and not str(request["active_event"]).strip_edges().is_empty():
		forecast_req["active_event"] = request["active_event"]
		harvest_req["active_event"] = request["active_event"]
	for opt_k: String in ["weather_front_override", "biome_weather_overrides", "polity_soil_quality_bias"]:
		if request.has(opt_k):
			harvest_req[opt_k] = request[opt_k]
	var forecast: Dictionary = forecast_regional_weather_front(forecast_req)
	var harvest: Dictionary = compute_seasonal_harvest_yields(harvest_req)
	var trade_req: Dictionary = request.duplicate(true)
	for wx_only_k: String in ["season", "weather_front_override", "biome_weather_overrides", "polity_soil_quality_bias", "active_event"]:
		trade_req.erase(wx_only_k)
	if not trade_req.has("local_stock_ratios") or not (trade_req["local_stock_ratios"] is Dictionary) or (trade_req["local_stock_ratios"] as Dictionary).is_empty():
		trade_req["local_stock_ratios"] = (harvest.get("recommended_stock_ratios", {}) as Dictionary).duplicate(true)
	if not trade_req.has("weather") and not trade_req.has("weather_id"):
		var dom_front: String = str(forecast.get("dominant_front", "clear_sky"))
		trade_req["weather"] = _weather_front_to_society_weather(dom_front)
		trade_req["is_ashfall"] = bool(trade_req.get("is_ashfall", false)) or (dom_front == "volcanic_ashfall")
		trade_req["is_foggy"] = bool(trade_req.get("is_foggy", false)) or (dom_front == "mire_fog")
	var priced: Dictionary = solve_trade_route_prices(trade_req)
	priced["season"] = season
	priced["recommended_stock_ratios"] = (harvest.get("recommended_stock_ratios", {}) as Dictionary).duplicate(true)
	priced["weather_forecast_dominant_front"] = str(forecast.get("dominant_front", "clear_sky"))
	priced["seasonal_harvest_snapshot"] = harvest
	return priced


# ------------------------------------------------------------------------------
# Wave 18A-1 Deterministic Crafting, Biome Alchemy & Equipment Enchanting Bridges
# ------------------------------------------------------------------------------

static func _crafting_normalize_station(raw_station: Variant) -> String:
	var s: String = str(raw_station).strip_edges().to_lower()
	match s:
		"forge_anvil", "forge", "anvil", "smithy":
			return "forge_anvil"
		"alchemy_table", "alchemy_bench", "alchemy":
			return "alchemy_table"
		"enchanting_altar", "enchanting", "altar":
			return "enchanting_altar"
		"bowyer_bench", "bowyer", "fletcher":
			return "bowyer_bench"
		"jeweler_bench", "jeweler", "goldsmith":
			return "jeweler_bench"
		"cook_hearth", "cooking_hearth", "hearth", "cooking":
			return "cook_hearth"
		_:
			return "forge_anvil"


static func _crafting_normalize_infusion(raw_infusion: Variant) -> String:
	var s: String = str(raw_infusion).strip_edges().to_lower()
	match s:
		"pyromancy", "fire", "flame":
			return "pyromancy"
		"cryomancy", "frost", "ice":
			return "cryomancy"
		"stormcall", "lightning", "storm":
			return "stormcall"
		"verdant", "nature", "poison":
			return "verdant"
		"umbral", "shadow", "void":
			return "umbral"
		"astral", "holy", "star":
			return "astral"
		_:
			return ""


static func _crafting_canonical_recipes() -> Dictionary:
	return {
		"forge_ironthorn_longsword": {
			"output_item_id": "c9_wpn_ironthorn_longsword",
			"station": "forge_anvil",
			"favored_season": "deep_winter",
			"materials": {"iron_ore": 3, "timber": 1},
		},
		"forge_mithril_bastion_blade": {
			"output_item_id": "c3_ca_wep_mithril_inlaid_greataxe",
			"station": "forge_anvil",
			"favored_season": "harvest_autumn",
			"materials": {"mithril_ingot": 2, "iron_ore": 2, "highland_wool": 1},
		},
		"alch_hearthfire_salve": {
			"output_item_id": "tonic_hearthfire_salve",
			"station": "alchemy_table",
			"favored_season": "high_summer",
			"materials": {"sun_spices": 2, "salted_cod": 1},
		},
		"alch_mycelium_antidote": {
			"output_item_id": "tonic_mycelium_antidote",
			"station": "alchemy_table",
			"favored_season": "spring_bloom",
			"materials": {"arcane_crystal": 1, "sun_spices": 1, "timber": 1},
		},
		"ench_astral_ward_glyph": {
			"output_item_id": "rune_astral_ward_glyph",
			"station": "enchanting_altar",
			"favored_season": "harvest_autumn",
			"materials": {"arcane_crystal": 2, "moon_silk": 1},
		},
		"ench_cinder_rune_scroll": {
			"output_item_id": "rune_cinder_rune_scroll",
			"station": "enchanting_altar",
			"favored_season": "high_summer",
			"materials": {"arcane_crystal": 1, "sun_spices": 2, "moon_silk": 1},
		},
		"bow_heartwood_longbow": {
			"output_item_id": "c2_wep_emeraldbough_heartwood_longbow",
			"station": "bowyer_bench",
			"favored_season": "spring_bloom",
			"materials": {"timber": 3, "highland_wool": 1},
		},
		"bow_windblade_greatbow": {
			"output_item_id": "c11_mhg_windblade_wyvern_greatbow",
			"station": "bowyer_bench",
			"favored_season": "harvest_autumn",
			"materials": {"timber": 2, "moon_silk": 2, "iron_ore": 1},
		},
		"jwl_copperanvil_signet": {
			"output_item_id": "ring_copperanvil_signet",
			"station": "jeweler_bench",
			"favored_season": "deep_winter",
			"materials": {"mithril_ingot": 1, "arcane_crystal": 1},
		},
		"jwl_starfall_astrolabe_amulet": {
			"output_item_id": "amulet_starfall_astrolabe",
			"station": "jeweler_bench",
			"favored_season": "harvest_autumn",
			"materials": {"arcane_crystal": 2, "mithril_ingot": 1, "moon_silk": 1},
		},
		"cook_harbor_spiced_chowder": {
			"output_item_id": "meal_harbor_spiced_chowder",
			"station": "cook_hearth",
			"favored_season": "spring_bloom",
			"materials": {"salted_cod": 2, "sun_spices": 1},
		},
		"cook_frostmarch_hearth_stew": {
			"output_item_id": "meal_frostmarch_hearth_stew",
			"station": "cook_hearth",
			"favored_season": "deep_winter",
			"materials": {"salted_cod": 2, "sun_spices": 1, "timber": 1},
		},
	}


static func _crafting_biome_reagents() -> Dictionary:
	return {
		"sunleaf_blossom": {"label": "Sunleaf", "sub_biome_id": "birch_sunlit_grove", "bloom_season": "spring_bloom", "effect": "health_restore"},
		"resinous_pine_sap": {"label": "Pinesap", "sub_biome_id": "ancient_dense_pinewood", "bloom_season": "harvest_autumn", "effect": "stamina_surge"},
		"willow_mire_reed": {"label": "Mirereed", "sub_biome_id": "mistfen_willow_mire", "bloom_season": "harvest_autumn", "effect": "poison_ward"},
		"windlarch_lichen": {"label": "Windlichen", "sub_biome_id": "highland_windswept_larch", "bloom_season": "spring_bloom", "effect": "stamina_surge"},
		"frost_edelweiss": {"label": "Frostbloom", "sub_biome_id": "alpine_frost_ridge", "bloom_season": "deep_winter", "effect": "frost_resist"},
		"ember_cinder_cap": {"label": "Cindercap", "sub_biome_id": "cinder_charred_thicket", "bloom_season": "high_summer", "effect": "thermal_resist"},
		"sea_salt_kelp": {"label": "Saltkelp", "sub_biome_id": "coastal_saltmarsh_harbor", "bloom_season": "spring_bloom", "effect": "poison_ward"},
		"steppe_sage_root": {"label": "Steppesage", "sub_biome_id": "steppe_windgrass_plateau", "bloom_season": "high_summer", "effect": "stamina_surge"},
		"amber_cactus_dew": {"label": "Amberdew", "sub_biome_id": "amber_canyon_badlands", "bloom_season": "high_summer", "effect": "thermal_resist"},
		"dawncrest_golden_wheat": {"label": "Dawnwheat", "sub_biome_id": "dawncrest_alluvial_farmland", "bloom_season": "harvest_autumn", "effect": "health_restore"},
		"luminous_mycelium_spore": {"label": "Glowspore", "sub_biome_id": "underdark_mycelium_cavern", "bloom_season": "deep_winter", "effect": "arcane_focus"},
		"karst_brine_crystal": {"label": "Brinecrystal", "sub_biome_id": "deepwell_salt_karst_darkriver", "bloom_season": "deep_winter", "effect": "frost_resist"},
	}


static func _crafting_quality_from_score(score_01: float) -> Dictionary:
	var s: float = clampf(score_01, 0.0, 1.0)
	if s < 0.20:
		return {"tier": "common", "rank": 0}
	if s < 0.42:
		return {"tier": "fine", "rank": 1}
	if s < 0.65:
		return {"tier": "masterwork", "rank": 2}
	if s < 0.86:
		return {"tier": "relic", "rank": 3}
	return {"tier": "mythic", "rank": 4}


static func _crafting_infusion_meta(infusion: String) -> Dictionary:
	match infusion:
		"pyromancy":
			return {"catalyst": "sun_spices", "secondary": "iron_ore", "favored_season": "high_summer"}
		"cryomancy":
			return {"catalyst": "arcane_crystal", "secondary": "salted_cod", "favored_season": "deep_winter"}
		"stormcall":
			return {"catalyst": "mithril_ingot", "secondary": "arcane_crystal", "favored_season": "harvest_autumn"}
		"verdant":
			return {"catalyst": "timber", "secondary": "highland_wool", "favored_season": "spring_bloom"}
		"umbral":
			return {"catalyst": "moon_silk", "secondary": "arcane_crystal", "favored_season": "deep_winter"}
		"astral":
			return {"catalyst": "arcane_crystal", "secondary": "mithril_ingot", "favored_season": "harvest_autumn"}
		_:
			return {"catalyst": "arcane_crystal", "secondary": "iron_ore", "favored_season": "spring_bloom"}


func resolve_crafting_recipe(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	payload["recipe_id"] = str(payload.get("recipe_id", "forge_ironthorn_longsword")).strip_edges().to_lower()
	payload["station"] = _crafting_normalize_station(payload.get("station", "forge_anvil"))
	if payload.has("expected_station") and payload["expected_station"] != null and not str(payload["expected_station"]).strip_edges().is_empty():
		payload["expected_station"] = _crafting_normalize_station(payload["expected_station"])
	else:
		payload.erase("expected_station")
	if payload.has("polity_id") and (payload["polity_id"] == null or str(payload["polity_id"]).strip_edges().is_empty()):
		payload.erase("polity_id")
	payload["season"] = _weather_normalize_season(payload.get("season", "spring_bloom"))
	if not payload.has("inventory") or not (payload["inventory"] is Dictionary):
		payload["inventory"] = {}
	if not payload.has("required_materials_override") or not (payload["required_materials_override"] is Dictionary):
		payload["required_materials_override"] = {}
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("resolve_crafting_recipe_json"):
		var raw_res: String = str(agent.call("resolve_crafting_recipe_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_resolve_crafting_recipe(payload)


func _fallback_resolve_crafting_recipe(payload: Dictionary) -> Dictionary:
	var recipes: Dictionary = _crafting_canonical_recipes()
	var recipe_id: String = str(payload.get("recipe_id", "")).strip_edges().to_lower()
	var station: String = _crafting_normalize_station(payload.get("station", "forge_anvil"))
	var season: String = _weather_normalize_season(payload.get("season", "spring_bloom"))
	var qty: int = clampi(int(payload.get("quantity", 1)), 1, 20)
	var skill: int = clampi(int(payload.get("artisan_skill", 0)), 0, 100)
	var tier: int = clampi(int(payload.get("workbench_tier", 1)), 1, 3)
	var quality_bias: float = clampf(float(payload.get("quality_bias_01", 0.0)), 0.0, 1.0)
	var orig_inv: Dictionary = (payload.get("inventory", {}) as Dictionary).duplicate(true)
	var override_mats: Dictionary = (payload.get("required_materials_override", {}) as Dictionary)
	var has_def: bool = recipes.has(recipe_id)
	var has_custom: bool = not override_mats.is_empty()
	if not has_def and not has_custom:
		return {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"succeeded": false,
			"recipe_id": recipe_id,
			"output_item_id": "",
			"output_quantity": 0,
			"station_used": station,
			"required_station": str(payload.get("expected_station", station)),
			"station_mismatch": false,
			"failure_reason": "unknown_recipe",
			"quality_tier": "common",
			"quality_rank": 0,
			"masterwork_chance": 0.0,
			"output_power_multiplier": 1.0,
			"polity_affinity_bonus": 0.0,
			"seasonal_boon_bonus": 0.0,
			"consumed_materials": {},
			"missing_materials": {},
			"remaining_inventory": orig_inv,
			"deterministic_roll_01": 0.0,
			"crafting_note": "Recipe ID is not registered and no override materials were supplied.",
		}
	var def: Dictionary = (recipes[recipe_id] as Dictionary) if has_def else {}
	var req_station: String = str(payload.get("expected_station", def.get("station", station)))
	var out_item: String = str(def.get("output_item_id", "crafted_" + recipe_id))
	if station != req_station:
		return {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"succeeded": false,
			"recipe_id": recipe_id,
			"output_item_id": out_item,
			"output_quantity": 0,
			"station_used": station,
			"required_station": req_station,
			"station_mismatch": true,
			"failure_reason": "station_mismatch",
			"quality_tier": "common",
			"quality_rank": 0,
			"masterwork_chance": 0.0,
			"output_power_multiplier": 1.0,
			"polity_affinity_bonus": 0.0,
			"seasonal_boon_bonus": 0.0,
			"consumed_materials": {},
			"missing_materials": {},
			"remaining_inventory": orig_inv,
			"deterministic_roll_01": 0.0,
			"crafting_note": "Station mismatch: %s required, %s supplied." % [req_station, station],
		}
	var req_mats: Dictionary = {}
	var src_mats: Dictionary = override_mats if has_custom else (def.get("materials", {}) as Dictionary)
	for mk: Variant in src_mats.keys():
		var cnt: int = int(src_mats[mk])
		if cnt > 0:
			req_mats[str(mk)] = cnt * qty
	var missing: Dictionary = {}
	for mk: Variant in req_mats.keys():
		var need: int = int(req_mats[mk])
		var have: int = int(orig_inv.get(mk, 0))
		if have < need:
			missing[str(mk)] = need - have
	if not missing.is_empty():
		return {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"succeeded": false,
			"recipe_id": recipe_id,
			"output_item_id": out_item,
			"output_quantity": 0,
			"station_used": station,
			"required_station": req_station,
			"station_mismatch": false,
			"failure_reason": "insufficient_materials",
			"quality_tier": "common",
			"quality_rank": 0,
			"masterwork_chance": 0.0,
			"output_power_multiplier": 1.0,
			"polity_affinity_bonus": 0.0,
			"seasonal_boon_bonus": 0.0,
			"consumed_materials": {},
			"missing_materials": missing,
			"remaining_inventory": orig_inv,
			"deterministic_roll_01": 0.0,
			"crafting_note": "Insufficient trade commodities; inventory left untouched.",
		}
	var rem_inv: Dictionary = orig_inv.duplicate(true)
	var consumed: Dictionary = {}
	for mk: Variant in req_mats.keys():
		var need: int = int(req_mats[mk])
		var after: int = maxi(0, int(rem_inv.get(mk, 0)) - need)
		if after == 0:
			rem_inv.erase(mk)
		else:
			rem_inv[mk] = after
		consumed[str(mk)] = need
	var polity_id: String = str(payload.get("polity_id", "")).strip_edges().to_lower()
	var polity_bonus: float = 0.06 if not polity_id.is_empty() else 0.0
	var season_bonus: float = 0.05 if (has_def and str(def.get("favored_season", "")) == season) else (0.02 if season == "harvest_autumn" else 0.0)
	if bool(payload.get("festival_boon_active", false)):
		season_bonus = minf(0.10, season_bonus + 0.05)
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var roll_01: float = snappedf(float(_faction_stable_hash(world_seed, qty, "crf:%s:%s:%s:%s" % [recipe_id, station, polity_id, season]) % 10000) / 10000.0, 0.0001)
	var chance_base: float = (float(skill) / 100.0) * 0.50 + float(tier - 1) * 0.12 + polity_bonus + season_bonus + quality_bias * 0.10
	var mw_chance: float = snappedf(clampf(chance_base, 0.0, 1.0), 0.0001)
	var score_01: float = clampf(chance_base + (roll_01 - 0.5) * 0.14, 0.0, 1.0)
	var qinfo: Dictionary = _crafting_quality_from_score(score_01)
	var pwr: float = snappedf(clampf(1.0 + score_01 * 0.85, 1.0, 1.85), 0.0001)
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"succeeded": true,
		"recipe_id": recipe_id,
		"output_item_id": out_item,
		"output_quantity": qty,
		"station_used": station,
		"required_station": req_station,
		"station_mismatch": false,
		"failure_reason": null,
		"quality_tier": str(qinfo["tier"]),
		"quality_rank": int(qinfo["rank"]),
		"masterwork_chance": mw_chance,
		"output_power_multiplier": pwr,
		"polity_affinity_bonus": snappedf(polity_bonus, 0.0001),
		"seasonal_boon_bonus": snappedf(season_bonus, 0.0001),
		"consumed_materials": consumed,
		"missing_materials": {},
		"remaining_inventory": rem_inv,
		"deterministic_roll_01": roll_01,
		"crafting_note": "Crafted %dx %s (%s) at %s tier %d." % [qty, out_item, str(qinfo["tier"]), station, tier],
	}


func brew_alchemy_tonic(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	payload["station"] = _crafting_normalize_station(payload.get("station", "alchemy_table"))
	if not payload.has("sub_biome_id") or str(payload.get("sub_biome_id", "")).strip_edges().is_empty():
		payload["sub_biome_id"] = _current_sub_biome_id if not _current_sub_biome_id.is_empty() else "dawncrest_alluvial_farmland"
	payload["season"] = _weather_normalize_season(payload.get("season", "spring_bloom"))
	if not payload.has("reagents") or not (payload["reagents"] is Array):
		payload["reagents"] = ["sunleaf_blossom", "dawncrest_golden_wheat"]
	if payload.has("catalyst") and (payload["catalyst"] == null or str(payload["catalyst"]).strip_edges().is_empty()):
		payload.erase("catalyst")
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("brew_alchemy_tonic_json"):
		var raw_res: String = str(agent.call("brew_alchemy_tonic_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_brew_alchemy_tonic(payload)


func _fallback_brew_alchemy_tonic(payload: Dictionary) -> Dictionary:
	var station: String = _crafting_normalize_station(payload.get("station", "alchemy_table"))
	var sub_biome: String = str(payload.get("sub_biome_id", "dawncrest_alluvial_farmland")).strip_edges().to_lower()
	var climates: Dictionary = _weather_sub_biome_climates()
	if not climates.has(sub_biome):
		sub_biome = "dawncrest_alluvial_farmland"
	var season: String = _weather_normalize_season(payload.get("season", "spring_bloom"))
	var tier: int = clampi(int(payload.get("workbench_tier", 1)), 1, 3)
	var skill: int = clampi(int(payload.get("artisan_skill", 0)), 0, 100)
	var potency_bias: float = clampf(float(payload.get("potency_bias_01", 0.0)), 0.0, 1.0)
	var reagents: Array[String] = []
	for rv: Variant in (payload.get("reagents", []) as Array):
		var rn: String = str(rv).strip_edges().to_lower()
		if not rn.is_empty():
			reagents.append(rn)
	reagents.sort()
	if station != "alchemy_table" and station != "cook_hearth":
		return {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"succeeded": false,
			"failure_reason": "station_mismatch",
			"tonic_id": "",
			"tonic_name": "",
			"station_used": station,
			"sub_biome_id": sub_biome,
			"season": season,
			"canonical_reagents": reagents,
			"effect": "health_restore",
			"quality_tier": "common",
			"quality_rank": 0,
			"potency": 1.0,
			"duration_seconds": 30,
			"mitigated_hazard": "none",
			"hazard_mitigation_rating": 0.0,
			"catalyst_synergy_active": false,
			"biome_reagent_matches": 0,
			"seasonal_bloom_matches": 0,
			"synergy_bonus": 0.0,
			"brewing_note": "Cannot brew tonics at %s." % station,
		}
	if reagents.size() < 2 or reagents.size() > 3:
		return {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"succeeded": false,
			"failure_reason": "invalid_reagent_count",
			"tonic_id": "",
			"tonic_name": "",
			"station_used": station,
			"sub_biome_id": sub_biome,
			"season": season,
			"canonical_reagents": reagents,
			"effect": "health_restore",
			"quality_tier": "common",
			"quality_rank": 0,
			"potency": 1.0,
			"duration_seconds": 30,
			"mitigated_hazard": "none",
			"hazard_mitigation_rating": 0.0,
			"catalyst_synergy_active": false,
			"biome_reagent_matches": 0,
			"seasonal_bloom_matches": 0,
			"synergy_bonus": 0.0,
			"brewing_note": "Alchemy brewing requires 2 to 3 reagents.",
		}
	var catalog: Dictionary = _crafting_biome_reagents()
	var votes: Dictionary = {}
	var biome_matches: int = 0
	var season_matches: int = 0
	var primary_label: String = "Wayfarer"
	var got_label: bool = false
	for r_id: String in reagents:
		if catalog.has(r_id):
			var rd: Dictionary = catalog[r_id] as Dictionary
			if not got_label:
				primary_label = str(rd["label"])
				got_label = true
			if str(rd["sub_biome_id"]) == sub_biome:
				biome_matches += 1
			if str(rd["bloom_season"]) == season:
				season_matches += 1
			var eff: String = str(rd["effect"])
			votes[eff] = int(votes.get(eff, 0)) + 2
		else:
			votes["health_restore"] = int(votes.get("health_restore", 0)) + 1
	var eff_order: Array[String] = ["health_restore", "stamina_surge", "thermal_resist", "frost_resist", "poison_ward", "arcane_focus"]
	var chosen_effect: String = "health_restore"
	var best_votes: int = 0
	for ek: String in eff_order:
		var vc: int = int(votes.get(ek, 0))
		if vc > best_votes:
			best_votes = vc
			chosen_effect = ek
	var hazard_map: Dictionary = {
		"health_restore": "ash_choke",
		"stamina_surge": "gale_visibility",
		"thermal_resist": "desert_heatstroke",
		"frost_resist": "hypothermia_cold",
		"poison_ward": "mire_miasma",
		"arcane_focus": "none",
	}
	var cat_map: Dictionary = {
		"health_restore": "salted_cod",
		"stamina_surge": "highland_wool",
		"thermal_resist": "sun_spices",
		"frost_resist": "iron_ore",
		"poison_ward": "timber",
		"arcane_focus": "arcane_crystal",
	}
	var mitigated_hazard: String = str(hazard_map.get(chosen_effect, "none"))
	var catalyst: String = str(payload.get("catalyst", "")).strip_edges().to_lower()
	var cat_syn: bool = (not catalyst.is_empty()) and (catalyst == str(cat_map.get(chosen_effect, "")))
	var syn_bonus: float = snappedf(
		minf(float(biome_matches) * 0.12, 0.30)
		+ minf(float(season_matches) * 0.10, 0.24)
		+ (0.22 if cat_syn else 0.0)
		+ (0.10 if reagents.size() == 3 else 0.0),
		0.0001
	)
	var skill_ratio: float = float(skill) / 100.0
	var station_bonus: float = 0.14 if (station == "alchemy_table" or chosen_effect in ["health_restore", "stamina_surge"]) else 0.06
	var world_seed: int = maxi(0, int(payload.get("world_seed", 0)))
	var h_val: int = _faction_stable_hash(world_seed, reagents.size(), "alc:%s:%s:%s:%s:%s" % [station, sub_biome, season, ",".join(reagents), catalyst])
	var roll_01: float = float(h_val % 10000) / 10000.0
	var potency: float = snappedf(clampf(1.0 + skill_ratio * 0.42 + float(tier - 1) * 0.16 + station_bonus + syn_bonus + potency_bias * 0.15 + roll_01 * 0.06, 1.0, 2.5), 0.0001)
	var duration_s: int = clampi(int(round(60.0 + float(tier - 1) * 75.0 + skill_ratio * 150.0 + float(biome_matches) * 35.0 + float(season_matches) * 30.0 + (90.0 if cat_syn else 0.0) + (45.0 if reagents.size() == 3 else 0.0) + potency_bias * 45.0)), 30, 600)
	var mit_rating: float = 0.0
	if mitigated_hazard != "none":
		mit_rating = snappedf(clampf(0.14 + skill_ratio * 0.14 + float(tier - 1) * 0.06 + float(biome_matches) * 0.05 + float(season_matches) * 0.05 + (0.12 if cat_syn else 0.0) + potency_bias * 0.05, 0.0, 0.65), 0.0001)
	var qinfo: Dictionary = _crafting_quality_from_score((potency - 1.0) / 1.5)
	var vessel: String = "Broth" if station == "cook_hearth" else ("Elixir" if int(qinfo["rank"]) >= 3 else "Tonic")
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"succeeded": true,
		"failure_reason": null,
		"tonic_id": "tonic:%s:%s:%08x" % [chosen_effect, season, h_val & 0x7FFFFFFF],
		"tonic_name": "%s %s %s" % [primary_label, chosen_effect.replace("_", " ").capitalize(), vessel],
		"station_used": station,
		"sub_biome_id": sub_biome,
		"season": season,
		"canonical_reagents": reagents,
		"effect": chosen_effect,
		"quality_tier": str(qinfo["tier"]),
		"quality_rank": int(qinfo["rank"]),
		"potency": potency,
		"duration_seconds": duration_s,
		"mitigated_hazard": mitigated_hazard,
		"hazard_mitigation_rating": mit_rating,
		"catalyst_synergy_active": cat_syn,
		"biome_reagent_matches": biome_matches,
		"seasonal_bloom_matches": season_matches,
		"synergy_bonus": syn_bonus,
		"brewing_note": "Brewed %s at %s." % [chosen_effect, station],
	}


func temper_and_enchant_equipment(request: Dictionary = {}) -> Dictionary:
	var payload: Dictionary = request.duplicate(true)
	if not payload.has("world_seed"):
		payload["world_seed"] = maxi(0, int(_context.world_seed) if _context != null else 0)
	payload["weapon_id"] = str(payload.get("weapon_id", "c9_wpn_northmarch_wolftooth_axe")).strip_edges().to_lower()
	payload["station"] = _crafting_normalize_station(payload.get("station", "forge_anvil"))
	payload["season"] = _weather_normalize_season(payload.get("season", "spring_bloom"))
	for inf_k: String in ["existing_infusion", "requested_infusion"]:
		if payload.has(inf_k):
			var norm_inf: String = _crafting_normalize_infusion(payload[inf_k])
			if norm_inf.is_empty():
				payload.erase(inf_k)
			else:
				payload[inf_k] = norm_inf
	if not payload.has("catalysts") or not (payload["catalysts"] is Dictionary):
		payload["catalysts"] = {}
	if payload.has("available_gold") and payload["available_gold"] == null:
		payload.erase("available_gold")
	var agent: Node = _ensure_rust_npc_agent()
	if agent != null and agent.has_method("temper_and_enchant_equipment_json"):
		var raw_res: String = str(agent.call("temper_and_enchant_equipment_json", JSON.stringify(payload)))
		var parsed: Variant = JSON.parse_string(raw_res)
		if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
			var out: Dictionary = parsed as Dictionary
			out["backend"] = "SeedNpcAgentNode"
			return out
	return _fallback_temper_and_enchant_equipment(payload)


func _fallback_temper_and_enchant_equipment(payload: Dictionary) -> Dictionary:
	var weapon_id: String = str(payload.get("weapon_id", "")).strip_edges().to_lower()
	var station: String = _crafting_normalize_station(payload.get("station", "forge_anvil"))
	var season: String = _weather_normalize_season(payload.get("season", "spring_bloom"))
	var prev_lvl: int = clampi(int(payload.get("current_temper_level", 0)), 0, 10)
	var req_steps: int = clampi(int(payload.get("target_temper_steps", 1)), 0, 10)
	var tier: int = clampi(int(payload.get("station_tier", 1)), 1, 3)
	var skill: int = clampi(int(payload.get("artisan_skill", 0)), 0, 100)
	var existing_inf: String = _crafting_normalize_infusion(payload.get("existing_infusion", ""))
	var requested_inf: String = _crafting_normalize_infusion(payload.get("requested_infusion", ""))
	var orig_cats: Dictionary = (payload.get("catalysts", {}) as Dictionary).duplicate(true)
	if weapon_id.is_empty():
		return {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"succeeded": false,
			"failure_reason": "empty_weapon_id",
			"weapon_id": "",
			"weapon_archetype": "standard_armament",
			"station_used": station,
			"previous_temper_level": prev_lvl,
			"new_temper_level": prev_lvl,
			"levels_gained": 0,
			"at_temper_cap": prev_lvl >= 10,
			"active_infusion": existing_inf if not existing_inf.is_empty() else null,
			"infusion_changed": false,
			"quality_tier": "common",
			"quality_rank": 0,
			"attack_multiplier": 1.0,
			"elemental_bonus_damage": 0.0,
			"durability_bonus": 0,
			"gold_cost": 0,
			"required_materials": {},
			"consumed_materials": {},
			"missing_materials": {},
			"remaining_catalysts": orig_cats,
			"infusion_synergy_note": "Weapon ID cannot be empty.",
		}
	if station != "forge_anvil" and station != "enchanting_altar":
		return {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"succeeded": false,
			"failure_reason": "station_mismatch",
			"weapon_id": weapon_id,
			"weapon_archetype": "standard_armament",
			"station_used": station,
			"previous_temper_level": prev_lvl,
			"new_temper_level": prev_lvl,
			"levels_gained": 0,
			"at_temper_cap": prev_lvl >= 10,
			"active_infusion": existing_inf if not existing_inf.is_empty() else null,
			"infusion_changed": false,
			"quality_tier": "common",
			"quality_rank": 0,
			"attack_multiplier": 1.0,
			"elemental_bonus_damage": 0.0,
			"durability_bonus": 0,
			"gold_cost": 0,
			"required_materials": {},
			"consumed_materials": {},
			"missing_materials": {},
			"remaining_catalysts": orig_cats,
			"infusion_synergy_note": "Cannot temper or infuse at %s." % station,
		}
	var new_lvl: int = mini(10, prev_lvl + req_steps)
	var gained: int = new_lvl - prev_lvl
	var inf_changed: bool = (not requested_inf.is_empty()) and (requested_inf != existing_inf)
	var active_inf: String = requested_inf if inf_changed else existing_inf
	var req_mats: Dictionary = {}
	var gold_cost: int = 0
	for step_i: int in range(prev_lvl, new_lvl):
		var next_l: int = step_i + 1
		gold_cost += 35 + next_l * 25
		if next_l <= 4:
			req_mats["iron_ore"] = int(req_mats.get("iron_ore", 0)) + 1
		else:
			req_mats["mithril_ingot"] = int(req_mats.get("mithril_ingot", 0)) + 1
			if next_l >= 8:
				req_mats["arcane_crystal"] = int(req_mats.get("arcane_crystal", 0)) + 1
	if inf_changed and not active_inf.is_empty():
		var imeta: Dictionary = _crafting_infusion_meta(active_inf)
		var fee: int = 120 + tier * 30
		if str(imeta["favored_season"]) == season:
			fee -= int(fee / 10)
		gold_cost += fee
		var prim: String = str(imeta["catalyst"])
		var sec: String = str(imeta["secondary"])
		req_mats[prim] = int(req_mats.get(prim, 0)) + 1
		req_mats[sec] = int(req_mats.get(sec, 0)) + 1
	var missing: Dictionary = {}
	for mk: Variant in req_mats.keys():
		var need: int = int(req_mats[mk])
		var have: int = int(orig_cats.get(mk, 0))
		if have < need:
			missing[str(mk)] = need - have
	var gold_short: bool = payload.has("available_gold") and int(payload["available_gold"]) < gold_cost
	if bool(payload.get("enforce_costs", false)) and (not missing.is_empty() or gold_short):
		return {
			"ok": true,
			"backend": "gdscript_minimal_fallback",
			"succeeded": false,
			"failure_reason": "insufficient_catalysts" if not missing.is_empty() else "insufficient_gold",
			"weapon_id": weapon_id,
			"weapon_archetype": "standard_armament",
			"station_used": station,
			"previous_temper_level": prev_lvl,
			"new_temper_level": prev_lvl,
			"levels_gained": 0,
			"at_temper_cap": prev_lvl >= 10,
			"active_infusion": existing_inf if not existing_inf.is_empty() else null,
			"infusion_changed": false,
			"quality_tier": "common",
			"quality_rank": 0,
			"attack_multiplier": 1.0,
			"elemental_bonus_damage": 0.0,
			"durability_bonus": 0,
			"gold_cost": gold_cost,
			"required_materials": req_mats,
			"consumed_materials": {},
			"missing_materials": missing,
			"remaining_catalysts": orig_cats,
			"infusion_synergy_note": "Cost requirements unmet; armament left unchanged.",
		}
	var rem_cats: Dictionary = orig_cats.duplicate(true)
	var consumed: Dictionary = {}
	for mk: Variant in req_mats.keys():
		var need: int = int(req_mats[mk])
		var owned: int = int(rem_cats.get(mk, 0))
		var take: int = mini(owned, need)
		if take > 0:
			consumed[str(mk)] = take
			var after: int = owned - take
			if after == 0:
				rem_cats.erase(mk)
			else:
				rem_cats[mk] = after
	var temper_frac: float = float(new_lvl) / 10.0
	var skill_ratio: float = float(skill) / 100.0
	var atk_mul: float = snappedf(clampf(1.0 + temper_frac * (0.88 + skill_ratio * 0.12 + float(tier - 1) * 0.035 + (0.03 if station == "forge_anvil" else 0.0)), 1.0, 2.10), 0.0001)
	var elem_bonus: float = 0.0
	if not active_inf.is_empty():
		var imeta_b: Dictionary = _crafting_infusion_meta(active_inf)
		var cat_b: float = 0.04 if int(orig_cats.get(str(imeta_b["catalyst"]), 0)) > 0 else 0.0
		var sea_b: float = 0.03 if str(imeta_b["favored_season"]) == season else 0.0
		var alt_b: float = 0.04 if station == "enchanting_altar" else 0.0
		elem_bonus = snappedf(clampf(0.14 + temper_frac * 0.16 + skill_ratio * 0.08 + float(tier - 1) * 0.03 + alt_b + cat_b + sea_b + clampf(float(payload.get("synergy_bias_01", 0.0)), 0.0, 1.0) * 0.04, 0.0, 0.55), 0.0001)
	var dur_bonus: int = 0 if (new_lvl == 0 and gained == 0) else (new_lvl * 12 + (tier - 1) * 8 + (10 if (station == "forge_anvil" and new_lvl > 0) else 0))
	var q_tier: String = "mythic" if new_lvl >= 10 else ("relic" if new_lvl >= 8 else ("masterwork" if new_lvl >= 5 else ("fine" if (new_lvl >= 2 or not active_inf.is_empty()) else "common")))
	var q_rank: int = 4 if q_tier == "mythic" else (3 if q_tier == "relic" else (2 if q_tier == "masterwork" else (1 if q_tier == "fine" else 0)))
	return {
		"ok": true,
		"backend": "gdscript_minimal_fallback",
		"succeeded": true,
		"failure_reason": null,
		"weapon_id": weapon_id,
		"weapon_archetype": "standard_armament",
		"station_used": station,
		"previous_temper_level": prev_lvl,
		"new_temper_level": new_lvl,
		"levels_gained": gained,
		"at_temper_cap": new_lvl >= 10,
		"active_infusion": active_inf if not active_inf.is_empty() else null,
		"infusion_changed": inf_changed,
		"quality_tier": q_tier,
		"quality_rank": q_rank,
		"attack_multiplier": atk_mul,
		"elemental_bonus_damage": elem_bonus,
		"durability_bonus": dur_bonus,
		"gold_cost": gold_cost,
		"required_materials": req_mats,
		"consumed_materials": consumed,
		"missing_materials": {},
		"remaining_catalysts": rem_cats,
		"infusion_synergy_note": "Tempered %s to +%d at %s." % [weapon_id, new_lvl, station],
	}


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
		camp["elapsed_alarm_s"] = 0.0
		camp["last_intruder_pos"] = intruder_pos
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
		camp["last_intruder_pos"] = intruder_pos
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

	var relay_queue: Array[Dictionary] = []
	for cid_v: Variant in _monster_camps.keys():
		var cid: String = str(cid_v)
		var camp: Dictionary = _monster_camps[cid] as Dictionary
		var st: String = str(camp.get("state", "calm_routine"))
		var timer_s: float = float(camp.get("state_timer_s", 0.0)) + dt
		camp["state_timer_s"] = timer_s
		if st in ["horn_alarm_rally", "coordinated_engage"]:
			camp["elapsed_alarm_s"] = float(camp.get("elapsed_alarm_s", 0.0)) + dt
		else:
			camp["elapsed_alarm_s"] = 0.0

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
				camp["elapsed_alarm_s"] = 0.0
				camp["last_intruder_pos"] = null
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

		var collective: Dictionary = decide_camp_collective(camp, hour_f, weather_id, camp.get("last_intruder_pos", null))
		var next_st: String = str(collective.get("camp_state", st))
		if next_st in CAMP_STATES and next_st != st:
			camp["state"] = next_st
			st = next_st
			if st == "retreat_burrow":
				camp["alert_level"] = 3
		_apply_collective_camp_orders_to_runtime(camp, collective)

		var reinf_count: int = int(collective.get("spawn_burrow_reinforcements", 0))
		if reinf_count > 0 and int(camp.get("burrow_reinforcements_spawned", 0)) < reinf_count:
			var delta_spawn: int = reinf_count - int(camp.get("burrow_reinforcements_spawned", 0))
			camp["burrow_reinforcements_spawned"] = reinf_count
			if _context != null:
				_context.emit_domain_event(&"society.camp_burrow_reinforcement", {
					"camp_id": cid,
					"spawn_count": delta_spawn,
					"lair_tier": int(camp.get("lair_tier", 1)),
					"burrow_entry_pos": _vec3_to_arr(camp.get("burrow_entry_pos", camp.get("center", Vector3.ZERO))),
				}, _last_tick)

		for relay_v: Variant in (collective.get("relay_alarm_to_camps", []) as Array):
			var target_cid: String = str(relay_v).strip_edges()
			if not target_cid.is_empty() and target_cid != cid and _monster_camps.has(target_cid):
				var t_camp: Dictionary = _monster_camps[target_cid] as Dictionary
				if not bool(t_camp.get("alarm_propagated", false)) and int(t_camp.get("alert_level", 0)) < 2:
					var intr_pos: Vector3 = _arr_to_vec3(camp.get("last_intruder_pos", null), camp.get("center", Vector3.ZERO) as Vector3)
					relay_queue.append({"target_camp_id": target_cid, "source_camp_id": cid, "intruder_pos": intr_pos})

		var diurnal: String = str(camp.get("diurnal_type", "diurnal"))
		var pressure_delta: float = float(collective.get("raid_pressure_delta", 0.0))
		var raiding_now: bool = ((is_raid_window and diurnal in ["nocturnal", "crepuscular"]) or st in ["horn_alarm_rally", "coordinated_engage"]) and st != "retreat_burrow"
		camp["raid_pressure_active"] = raiding_now
		if raiding_now:
			var cp: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
			var base_intensity: float = 0.85 if st == "coordinated_engage" else 0.45
			_active_camp_raid_pressures.append({
				"camp_id": cid,
				"archetype": str(camp.get("archetype", "")),
				"faction": str(camp.get("faction", "")),
				"lair_tier": int(camp.get("lair_tier", 1)),
				"center": cp,
				"alarm_radius_m": float(camp.get("alarm_radius_m", 46.0)),
				"state": st,
				"formation_kind": str(camp.get("formation_kind", "camp_routine")),
				"intensity_01": clampf(base_intensity + maxf(0.0, pressure_delta) * 0.25, 0.1, 1.0),
			})

	var relayed_count: int = 0
	for rq: Dictionary in relay_queue:
		var r_res: Dictionary = trigger_camp_intruder_sighting(
			str(rq["target_camp_id"]),
			"lookout",
			rq["intruder_pos"] as Vector3,
			0.75
		)
		if bool(r_res.get("ok", false)):
			relayed_count += 1

	return {
		"camp_count": _monster_camps.size(),
		"phase_slot": phase_slot,
		"raid_pressure_count": _active_camp_raid_pressures.size(),
		"relayed_alarms": relayed_count,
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

	_guard_intercept_accum += delta
	if _guard_intercept_accum >= 1.0 and not _active_camp_raid_pressures.is_empty():
		_guard_intercept_accum = 0.0
		var top_raid: Dictionary = _active_camp_raid_pressures[0]
		var raid_pos: Vector3 = top_raid.get("center", Vector3.ZERO) as Vector3
		var vip_anchor: Vector3 = _npc_station_anchors.get("market_plaza", raid_pos) as Vector3
		resolve_guard_raid_intercept(["guard_01", "guard_02", "guard_03", "guard_04"], raid_pos, vip_anchor)

	_world_event_sim_accum += delta
	if _world_event_sim_accum >= 1.0:
		var ev_dt: float = _world_event_sim_accum
		_world_event_sim_accum = 0.0
		if not _active_world_events.is_empty() or not _world_event_cooldowns.is_empty():
			advance_world_event_lifecycle(ev_dt)
		var eff_pressure: float = _compute_aggregate_lair_raid_pressure()
		if eff_pressure > 0.0 or not _active_world_events.is_empty():
			schedule_regional_world_events({
				"seed": int(w._world_seed),
				"day_index": maxi(0, int(w._world_day)),
				"phase": _hour_to_social_phase(hour_f),
				"weather_id": w_id,
				"sub_biome_id": _current_sub_biome_id,
				"danger_tier": 2 if eff_pressure >= 0.4 else 1,
				"lair_raid_pressure": eff_pressure,
				"nearby_settlement_id": "freeport",
			}, 2)

	_town_crowd_sim_accum += delta
	if _town_crowd_sim_accum >= 1.0:
		_town_crowd_sim_accum = 0.0
		var crowd_phase: String = _hour_to_social_phase(hour_f)
		var crowd_alert: String = "raid" if (not _active_camp_raid_pressures.is_empty() or _world_event_war_alert == "raid") else _world_event_war_alert
		var crowd_actors: Array = _collect_live_town_crowd_actors()
		var crowd_anchors: Array = _collect_live_town_crowd_anchors()
		var active_settlement: String = _last_observed_district_id.strip_edges().to_lower()
		if not NpcSchedule.SETTLEMENT_SCHEDULE_PROFILES.has(active_settlement):
			active_settlement = "freeport"
		if crowd_anchors.is_empty():
			crowd_anchors = build_settlement_social_anchors(active_settlement)
		if not crowd_actors.is_empty() and not crowd_anchors.is_empty():
			step_town_social_crowd(active_settlement, crowd_phase, w_id, crowd_alert, crowd_actors, crowd_anchors, maxi(0, _last_tick))

	_current_weather_id = w_id.strip_edges().to_lower()
	_env_hazard_eval_accum += delta
	if _env_hazard_eval_accum >= 1.0:
		var hz_dt: float = _env_hazard_eval_accum
		_env_hazard_eval_accum = 0.0
		step_live_environmental_hazards(hz_dt, {
			"weather_id": _current_weather_id,
			"hour": hour_f,
			"day_index": maxi(0, int(w._world_day)),
		})
	if _npc_population_active and _npc_ecology != null and is_instance_valid(_npc_ecology):
		var cur_q: String = str(w._quality_tier)
		if cur_q != _npc_population_quality:
			set_npc_population_quality(cur_q)
		var pop: Node = _get_live_npc_population()
		if pop != null:
			pop.set("world_hours", hour_f)
			if pop.has_method("set_weather") and _current_weather_id != _last_pop_weather_id:
				pop.call("set_weather", _current_weather_id)
				_last_pop_weather_id = _current_weather_id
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
	var live_dist_id: String = str(w._active_district_id).strip_edges()
	if not live_dist_id.is_empty() and live_dist_id != _last_observed_district_id:
		var prev_dist_id: String = _last_observed_district_id
		_last_observed_district_id = live_dist_id
		if not prev_dist_id.is_empty():
			notify_gameplay_event("district_visited", {
				"district_id": live_dist_id,
				"from_district_id": prev_dist_id,
				"target": live_dist_id,
			})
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
		var vessel_recipe_id: String = str(res.get("vessel_recipe_id", "")).strip_edges()
		var consume_via_vessel: bool = bool(res.get("consume_via_vessel", false))
		var serving_temp_c: float = float(res.get("serving_temp_c", 62.0))
		if not vessel_recipe_id.is_empty():
			var inter_svc: Variant = _peer(&"world_interaction")
			if inter_svc != null and inter_svc.has_method("fill_station_vessel"):
				var vfill: Dictionary = inter_svc.call("fill_station_vessel", vessel_recipe_id) as Dictionary
				res["vessel_fill"] = vfill
				res["vessel_id"] = str(vfill.get("vessel_id", ""))
				res["thermal_signal"] = vfill.get("thermal_signal", {})
				notify_gameplay_event("vessel_filled", {
					"recipe_id": recipe_id,
					"vessel_recipe_id": vessel_recipe_id,
					"vessel_id": str(vfill.get("vessel_id", "")),
				})
		var abuff: Dictionary = res.get("applied_buff", {}) as Dictionary
		if not abuff.is_empty() and not consume_via_vessel:
			w.call("apply_player_buff",
				str(abuff.get("buff_id", "food_buff")),
				str(abuff.get("label_zh", abuff.get("buff_id", "餐饮增益"))),
				float(abuff.get("duration_s", 180.0)),
				Color(0.46, 0.88, 0.44, 1.0)
			)
			var cb_food: Variant = _peer(&"world_combat")
			if cb_food != null and cb_food.has_method("resolve_channel_interaction"):
				res["consume_interaction"] = cb_food.call(
					"resolve_channel_interaction",
					{"archetype": "food_item", "temperature_c": serving_temp_c, "wetness_01": 0.4},
					"living_actor",
					"on_consume",
					recipe_id,
					true
				)
		var craft_xp: int = int(res.get("xp_reward", res.get("profession_xp", 0)))
		if craft_xp > 0:
			_forward_rpg_sub_profession_xp(w, str(res.get("profession", "")), craft_xp)
		notify_gameplay_event("item_crafted", {
			"recipe_id": recipe_id,
			"output_item": str(res.get("output_item", recipe_id)),
			"output_qty": int(res.get("output_qty", 1)),
		})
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


func consume_item_or_vessel(target_id: String) -> Dictionary:
	var clean: String = target_id.strip_edges()
	if clean.is_empty():
		return {"ok": false, "reason": "empty_target_id"}
	var inter_svc: Variant = _peer(&"world_interaction")
	if inter_svc != null and inter_svc.has_method("find_filled_station_vessel_for_recipe") and inter_svc.has_method("consume_filled_vessel"):
		var matched_vid: String = str(inter_svc.call("find_filled_station_vessel_for_recipe", clean))
		if not matched_vid.is_empty():
			return inter_svc.call("consume_filled_vessel", matched_vid) as Dictionary
	var owned: int = int(_inventory.get(clean, 0))
	if owned <= 0:
		return {"ok": false, "reason": "item_or_vessel_not_available", "target_id": clean}
	_inventory[clean] = owned - 1
	var temp_c: float = 56.0
	if clean.contains("mint") or clean.contains("cold") or clean.contains("ice"):
		temp_c = 6.0
	elif clean.contains("cocoa"):
		temp_c = 76.0
	elif clean.contains("stew") or clean.contains("broth"):
		temp_c = 82.0
	elif clean.contains("healing"):
		temp_c = 28.0
	var interaction: Dictionary = {}
	var cb_svc: Variant = _peer(&"world_combat")
	if cb_svc != null and cb_svc.has_method("resolve_channel_interaction"):
		interaction = cb_svc.call(
			"resolve_channel_interaction",
			{"archetype": "food_item", "temperature_c": temp_c, "wetness_01": 0.5, "recipe_id": clean},
			"living_actor",
			"on_consume",
			clean,
			true
		) as Dictionary
	var w: Variant = _world()
	if clean.contains("healing") and cb_svc != null and cb_svc.has_method("apply_player_healing"):
		cb_svc.call("apply_player_healing", 45.0, 20.0)
	elif w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("restore_vitals"):
		w.player.restore_vitals(18.0, 24.0)
	if w != null:
		w.call("_update_environment_and_buffs", 0.0)
		w.call("_refresh_hud_panels")
	return {
		"ok": true,
		"consumed_item": clean,
		"remaining_qty": int(_inventory.get(clean, 0)),
		"consumed_temp_c": temp_c,
		"interaction": interaction,
		"applied_statuses": interaction.get("applied_statuses", []),
	}


func repair_player_equipment(slot_id: String = "weapon", use_repair_kit: bool = false) -> Dictionary:
	var w: Variant = _world()
	if w == null or _station_economy == null or not is_instance_valid(_station_economy) or not _station_economy.has_method("repair_equipment_at_station"):
		return {"ok": false, "reason": "station_economy_unavailable"}
	var cb_svc: Variant = _peer(&"world_combat")
	if cb_svc == null or not cb_svc.has_method("get_equipment_durability") or not cb_svc.has_method("repair_equipment"):
		return {"ok": false, "reason": "combat_service_unavailable"}
	var clean_slot: String = slot_id.strip_edges().to_lower()
	var dur_before: float = float(cb_svc.call("get_equipment_durability", clean_slot))
	var coins_before: int = int(_inventory.get("copper", 0))
	var rep_res: Dictionary = _station_economy.call(
		"repair_equipment_at_station",
		clean_slot,
		dur_before,
		_inventory,
		coins_before,
		use_repair_kit,
		w._runtime_node
	) as Dictionary
	if not bool(rep_res.get("ok", false)):
		w.call("_play_sfx", "ui_error")
		return rep_res
	if bool(rep_res.get("already_full", false)):
		rep_res["durability_after"] = dur_before
		rep_res["xp_awarded"] = 0
		return rep_res
	_inventory["copper"] = int(rep_res.get("coins", coins_before))
	var delta_restore: float = maxf(0.0, float(rep_res.get("restore_delta", 0.0)))
	var cb_rep_v: Variant = cb_svc.call("repair_equipment", clean_slot, delta_restore)
	var dur_after: float = float((cb_rep_v as Dictionary).get("durability_01", cb_svc.call("get_equipment_durability", clean_slot))) if (cb_rep_v is Dictionary) else float(cb_svc.call("get_equipment_durability", clean_slot))
	rep_res["durability_after"] = dur_after
	var xp_awarded: int = maxi(0, int(rep_res.get("profession_xp", 0)))
	rep_res["xp_awarded"] = xp_awarded
	if xp_awarded > 0:
		_forward_rpg_sub_profession_xp(w, "blacksmithing", xp_awarded)
	var mat_used: String = str(rep_res.get("material_used", "")).strip_edges()
	var repair_method: String = mat_used if not mat_used.is_empty() else ("coins" if int(rep_res.get("coins_spent", 0)) > 0 else "forge_station")
	notify_gameplay_event("equipment_repaired", {
		"slot_id": clean_slot,
		"method": repair_method,
		"material_used": mat_used,
		"durability_after": dur_after,
	})
	w.call("_play_sfx", "craft_anvil")
	if w.hud != null:
		w.hud.show_toast("装备修缮完成: %s 耐久度恢复至 %d%%" % [clean_slot, int(round(dur_after * 100.0))], 2.0)
		w.hud.push_log("铁匠工位修缮: %s 耐久 %.0f%% -> %.0f%%。" % [clean_slot, dur_before * 100.0, dur_after * 100.0], "action")
	w.call("_refresh_hud_panels")
	return rep_res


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
		"smithing": "Blacksmith",
		"alchemy": "Alchemist",
		"cooking": "Chef",
		"baking": "Chef",
		"brewing": "Chef",
		"mercantile": "Merchant",
		"trading": "Merchant",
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
		"quest_progress_by_id": _quest_objective_progress.duplicate(true),
	}
	for k: Variant in extra.keys():
		ctx[k] = extra[k]
	return ctx


func _build_quest_objective_spec(quest_id: String, base_detail: String = "") -> Dictionary:
	var spec: Dictionary = {
		"quest_id": quest_id,
		"kind": "generic",
		"count": 0,
		"target": 1,
		"objective_complete": false,
		"completed": false,
		"advance_event": "",
		"advance_target": "",
		"base_detail": base_detail,
	}
	match quest_id:
		"quest_frontier_wilds_bounty":
			spec["kind"] = "creature_kill"
			spec["advance_event"] = "frontier_raiders_cleared"
			spec["advance_target"] = "west_gate_wilds"
		"q_wilds_hunt":
			spec["kind"] = "creature_kill"
		"quest_hydro_quench_sample":
			spec["kind"] = "quench_water_drawn"
			spec["advance_event"] = "quench_water_drawn"
			spec["advance_target"] = "hydro_mill_trough"
		"quest_sluice_waterwheel_test":
			spec["kind"] = "sluice_toggled"
			spec["advance_event"] = "sluice_gate_verified"
			spec["advance_target"] = "west_canyon_sluice"
		"quest_harbor_customs_manifest":
			spec["kind"] = "chest_opened"
			spec["advance_event"] = "customs_crates_tallied"
			spec["advance_target"] = "twin_arch_quay"
		"quest_harbor_night_lanterns":
			spec["kind"] = "brazier_inspected"
			spec["advance_event"] = "harbor_lanterns_checked"
			spec["advance_target"] = "harbor_watch_posts"
		"quest_market_patrol_report":
			spec["kind"] = "district_visited"
			spec["advance_event"] = "west_meadow_scouted"
			spec["advance_target"] = "west_gate_meadow"
		"quest_citadel_beacon_check":
			spec["kind"] = "brazier_inspected"
			spec["advance_event"] = "citadel_beacon_inspected"
			spec["advance_target"] = "citadel_high_beacon"
		"q_ch1_deepwell_threshold":
			spec["kind"] = "dungeon_delve"
	return spec


func set_tracked_quest(quest_id: String) -> Dictionary:
	var clean_id: String = quest_id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_quest_id"}
	var w: Variant = _world()
	_tracked_quest_id = clean_id
	var found_title: String = clean_id
	if w != null and w._quests is Array:
		var idx: int = -1
		for i: int in range(w._quests.size()):
			var q: Dictionary = w._quests[i] as Dictionary
			if str(q.get("id", "")) == clean_id:
				idx = i
				found_title = str(q.get("title", clean_id))
				break
		if idx > 0:
			var moved: Dictionary = w._quests[idx]
			w._quests.remove_at(idx)
			w._quests.push_front(moved)
		w.call("_refresh_hud_panels")
	if _context != null:
		_context.emit_domain_event(&"society.quest_tracked", {
			"quest_id": clean_id,
			"title": found_title,
		}, _last_tick)
	return {"ok": true, "quest_id": clean_id, "title": found_title}


func get_tracked_quest() -> Dictionary:
	var w: Variant = _world()
	if w != null and w._quests is Array:
		for q: Dictionary in w._quests:
			if str(q.get("id", "")) == _tracked_quest_id and not _tracked_quest_id.is_empty():
				var out: Dictionary = q.duplicate(true)
				out["progress"] = get_quest_progress(_tracked_quest_id)
				return out
		for q_any: Dictionary in w._quests:
			if not bool(q_any.get("completed", false)):
				var out_any: Dictionary = q_any.duplicate(true)
				out_any["progress"] = get_quest_progress(str(q_any.get("id", "")))
				return out_any
	return {"id": _tracked_quest_id, "progress": get_quest_progress(_tracked_quest_id)}


func get_quest_progress(quest_id: String) -> Dictionary:
	var clean: String = quest_id.strip_edges()
	if not _quest_objective_progress.has(clean):
		return {}
	return (_quest_objective_progress[clean] as Dictionary).duplicate(true)


func discover_notice_board_quests(site_or_district_id: String = "") -> Dictionary:
	var w: Variant = _world()
	var target_site: String = site_or_district_id.strip_edges()
	if target_site.is_empty() and w != null:
		target_site = str(w._active_district_id)
	var board_res: Dictionary = {}
	var legacy_offers: Array = []
	var authored_offers: Array = []
	var q_svc: Variant = _peer(&"world_quest")
	if q_svc != null:
		if q_svc.has_method("get_regional_quest_board"):
			board_res = q_svc.call("get_regional_quest_board", 201, target_site, {}) as Dictionary
			if board_res.get("authored_offers", null) is Array:
				authored_offers = (board_res["authored_offers"] as Array).duplicate(true)
			if board_res.get("legacy_npc_offers", null) is Array:
				legacy_offers = (board_res["legacy_npc_offers"] as Array).duplicate(true)
		if legacy_offers.is_empty() and q_svc.has_method("get_legacy_npc_quest_ids"):
			for qid_s: String in (q_svc.call("get_legacy_npc_quest_ids") as PackedStringArray):
				var qst: Dictionary = q_svc.call("get_legacy_npc_quest_state", qid_s) as Dictionary
				if str(qst.get("state", "available")) == "available":
					var qspec: Dictionary = q_svc.call("get_legacy_npc_quest_spec", qid_s) as Dictionary
					legacy_offers.append({
						"quest_id": qid_s,
						"npc_id": str(qspec.get("npc_id", qst.get("npc_id", ""))),
						"title_zh": str(qspec.get("title_zh", qid_s)),
						"objective_zh": str(qspec.get("objective_zh", "")),
						"source": "notice_board",
					})
	return {
		"ok": true,
		"district_id": target_site,
		"legacy_npc_offers": legacy_offers,
		"authored_offers": authored_offers,
		"total_available": legacy_offers.size() + authored_offers.size(),
		"board_raw": board_res,
	}


func accept_board_quest(quest_id: String, source: String = "notice_board") -> Dictionary:
	var clean_qid: String = quest_id.strip_edges()
	if clean_qid.is_empty():
		return {"ok": false, "reason": "empty_quest_id"}
	var q_svc: Variant = _peer(&"world_quest")
	if q_svc != null and q_svc.has_method("get_legacy_npc_quest_spec"):
		var qspec: Dictionary = q_svc.call("get_legacy_npc_quest_spec", clean_qid) as Dictionary
		if not qspec.is_empty():
			var npc_id: String = str(qspec.get("npc_id", ""))
			if not npc_id.is_empty() and _society_director != null and is_instance_valid(_society_director):
				var dres: Dictionary = choose_society_dialogue_option(npc_id, "quest_commission")
				dres["source"] = source
				return dres
	var w: Variant = _world()
	if q_svc != null and q_svc.has_method("start_authored_quest"):
		var ares: Dictionary = q_svc.call("start_authored_quest", 201, clean_qid, {"skip_trigger_check": true}) as Dictionary
		if bool(ares.get("ok", false)):
			var title_s: String = str(ares.get("title", clean_qid))
			var detail_s: String = str(ares.get("objective", "完成悬赏委托目标"))
			if w != null:
				var exists_q: bool = false
				for q_it: Dictionary in w._quests:
					if str(q_it.get("id", "")) == clean_qid:
						exists_q = true
						break
				if not exists_q:
					w._quests.append({
						"id": clean_qid,
						"title": title_s,
						"detail": detail_s,
						"completed": false,
					})
			if not _quest_objective_progress.has(clean_qid):
				_quest_objective_progress[clean_qid] = _build_quest_objective_spec(clean_qid, detail_s)
			set_tracked_quest(clean_qid)
			ares["source"] = source
			return ares
	if q_svc != null and q_svc.has_method("accept_quest"):
		q_svc.call("accept_quest", clean_qid, "started")
	if w != null:
		var found_q: bool = false
		for q_e: Dictionary in w._quests:
			if str(q_e.get("id", "")) == clean_qid:
				found_q = true
				break
		if not found_q:
			w._quests.append({
				"id": clean_qid,
				"title": clean_qid,
				"detail": "完成告示板委托目标",
				"completed": false,
			})
	if not _quest_objective_progress.has(clean_qid):
		_quest_objective_progress[clean_qid] = _build_quest_objective_spec(clean_qid, "完成告示板委托目标")
	set_tracked_quest(clean_qid)
	return {"ok": true, "quest_id": clean_qid, "source": source}


func notify_gameplay_event(event_kind: String, payload: Dictionary = {}) -> Dictionary:
	var kind_s: String = event_kind.strip_edges()
	var w: Variant = _world()
	var progressed: Array[String] = []
	var q_svc: Variant = _peer(&"world_quest")

	if kind_s == "dungeon_entered" and w != null:
		var has_delve_q: bool = false
		for q_d: Dictionary in w._quests:
			if str(q_d.get("id", "")) == "q_ch1_deepwell_threshold":
				has_delve_q = true
				break
		if not has_delve_q:
			w._quests.append({
				"id": "q_ch1_deepwell_threshold",
				"title": "深井遗迹初探",
				"detail": "击败深井第 %d 层魔物并清剿本层" % int(payload.get("floor_index", 1)),
				"completed": false,
			})
		if not _quest_objective_progress.has("q_ch1_deepwell_threshold"):
			_quest_objective_progress["q_ch1_deepwell_threshold"] = _build_quest_objective_spec("q_ch1_deepwell_threshold", "击败深井魔物并清剿本层")
		if q_svc != null and q_svc.has_method("accept_quest"):
			q_svc.call("accept_quest", "q_ch1_deepwell_threshold", "floor_%d" % int(payload.get("floor_index", 1)))

	if kind_s == "creature_killed" and w != null:
		if not _quest_objective_progress.has("q_wilds_hunt"):
			for q_wh: Dictionary in w._quests:
				if str(q_wh.get("id", "")) == "q_wilds_hunt" and not bool(q_wh.get("completed", false)):
					_quest_objective_progress["q_wilds_hunt"] = _build_quest_objective_spec("q_wilds_hunt", str(q_wh.get("detail", "")))
					break

	var event_match_kind: String = kind_s
	if kind_s == "creature_killed":
		event_match_kind = "creature_kill"
	elif kind_s == "dungeon_monster_defeated" or kind_s == "dungeon_floor_cleared":
		event_match_kind = "dungeon_delve"

	for qid_v: Variant in _quest_objective_progress.keys():
		var qid: String = str(qid_v)
		var rec: Dictionary = _quest_objective_progress[qid] as Dictionary
		if bool(rec.get("completed", false)):
			continue
		var r_kind: String = str(rec.get("kind", ""))
		var r_adv_ev: String = str(rec.get("advance_event", ""))
		var matched: bool = (r_kind == event_match_kind) or (not r_adv_ev.is_empty() and r_adv_ev == kind_s)
		if not matched:
			continue
		var cur_cnt: int = int(rec.get("count", 0)) + 1
		var tgt_cnt: int = maxi(1, int(rec.get("target", 1)))
		rec["count"] = cur_cnt
		var became_complete: bool = cur_cnt >= tgt_cnt and not bool(rec.get("objective_complete", false))
		if cur_cnt >= tgt_cnt:
			rec["objective_complete"] = true
		_quest_objective_progress[qid] = rec
		progressed.append(qid)

		if became_complete and q_svc != null and q_svc.has_method("advance_legacy_npc_quest"):
			var qspec_chk: Dictionary = q_svc.call("get_legacy_npc_quest_spec", qid) as Dictionary if q_svc.has_method("get_legacy_npc_quest_spec") else {}
			if not qspec_chk.is_empty():
				q_svc.call(
					"advance_legacy_npc_quest",
					1,
					qid,
					str(rec.get("advance_event", "")),
					str(rec.get("advance_target", ""))
				)
				sync_society_director_quests()

		if w != null and w._quests is Array:
			for qi: int in range(w._quests.size()):
				var q_row: Dictionary = w._quests[qi] as Dictionary
				if str(q_row.get("id", "")) == qid:
					var base_d: String = str(rec.get("base_detail", q_row.get("detail", "")))
					if bool(rec.get("objective_complete", false)):
						q_row["detail"] = "%s (%d/%d 已达成，可回报交付)" % [base_d, mini(cur_cnt, tgt_cnt), tgt_cnt]
					else:
						q_row["detail"] = "%s (%d/%d)" % [base_d, cur_cnt, tgt_cnt]
					w._quests[qi] = q_row
					break

		if qid == "q_wilds_hunt" and bool(rec.get("objective_complete", false)) and w != null:
			rec["completed"] = true
			_quest_objective_progress[qid] = rec
			w.call("_complete_quest", "q_wilds_hunt")
		elif qid == "q_ch1_deepwell_threshold" and kind_s == "dungeon_floor_cleared" and w != null:
			rec["completed"] = true
			_quest_objective_progress[qid] = rec
			w.call("_complete_quest", "q_ch1_deepwell_threshold")

	if not progressed.is_empty():
		if w != null:
			w.call("_refresh_hud_panels")
		if _context != null:
			_context.emit_domain_event(&"society.quest_objective_progressed", {
				"event_kind": kind_s,
				"progressed_quests": progressed,
			}, _last_tick)
	return {"ok": true, "event_kind": kind_s, "progressed_quests": progressed}


func notify_district_visited(district_id: String) -> Dictionary:
	var clean_d: String = district_id.strip_edges()
	if clean_d.is_empty():
		return {"ok": false, "reason": "empty_district_id"}
	var prev_d: String = _last_observed_district_id
	_last_observed_district_id = clean_d
	return notify_gameplay_event("district_visited", {
		"district_id": clean_d,
		"from_district_id": prev_d,
		"target": clean_d,
	})


func _on_streaming_district_changed(ev: Dictionary) -> void:
	var payload_v: Variant = ev.get("payload", ev)
	var dist_id: String = str((payload_v as Dictionary).get("district_id", "")) if (payload_v is Dictionary) else ""
	if not dist_id.is_empty():
		notify_district_visited(dist_id)


func turn_in_quest(quest_id: String, npc_id: String = "") -> Dictionary:
	var clean_qid: String = quest_id.strip_edges()
	if clean_qid.is_empty():
		return {"ok": false, "reason": "empty_quest_id"}
	var target_npc: String = npc_id.strip_edges()
	var q_svc: Variant = _peer(&"world_quest")
	if target_npc.is_empty() and q_svc != null and q_svc.has_method("get_legacy_npc_quest_spec"):
		var qspec: Dictionary = q_svc.call("get_legacy_npc_quest_spec", clean_qid) as Dictionary
		target_npc = str(qspec.get("npc_id", ""))
	if not target_npc.is_empty() and _society_director != null and is_instance_valid(_society_director):
		return choose_society_dialogue_option(target_npc, "quest_commission")
	var w: Variant = _world()
	if w != null:
		w.call("_complete_quest", clean_qid)
	if q_svc != null and q_svc.has_method("complete_quest"):
		q_svc.call("complete_quest", clean_qid)
	return {"ok": true, "quest_id": clean_qid, "trigger": "complete_quest"}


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
				if not _quest_objective_progress.has(qid):
					_quest_objective_progress[qid] = _build_quest_objective_spec(qid, str(qrec.get("objective_zh", "")))
				set_tracked_quest(qid)
			if w.hud != null:
				w.hud.show_toast("承接委托: %s" % str(qrec.get("title_zh", qid)), 2.2)
				w.hud.update_npc_dialogue_response(resp_zh, res.get("next_choices", []) as Array)
		"complete_quest":
			var qrec_c: Dictionary = rewards.get("quest", {}) as Dictionary
			var qid_c: String = str(qrec_c.get("quest_id", ""))
			var r_items_v: Variant = rewards.get("items", null)
			if r_items_v is Dictionary:
				for rk_v: Variant in (r_items_v as Dictionary).keys():
					var rk: String = str(rk_v).strip_edges()
					var rqty: int = maxi(1, int((r_items_v as Dictionary)[rk_v]))
					if not rk.is_empty():
						_inventory[rk] = int(_inventory.get(rk, 0)) + rqty
			var xp_reward: int = int(rewards.get("xp", 0))
			if xp_reward > 0:
				var cb_xp: Variant = _peer(&"world_combat")
				if cb_xp != null and cb_xp.has_method("award_combat_xp"):
					cb_xp.call("award_combat_xp", xp_reward, "quest:" + qid_c)
			var f_id_c: String = str(rewards.get("faction_id", "")).strip_edges()
			var f_delta_c: int = int(rewards.get("faction_standing_delta", 0))
			if not f_id_c.is_empty() and f_delta_c != 0 and is_living_society_v2_active():
				_living_society_v2.adjust_faction_reputation(f_id_c, f_delta_c)
			if not qid_c.is_empty():
				notify_quest_flag_changed("flag_%s_completed" % qid_c, true)
				if _quest_objective_progress.has(qid_c):
					(_quest_objective_progress[qid_c] as Dictionary)["objective_complete"] = true
					(_quest_objective_progress[qid_c] as Dictionary)["completed"] = true
			if qid_c == "q_hydro_mill":
				var settle_try: Dictionary = w.call("mill_settle_contract") as Dictionary
				if bool(settle_try.get("ok", false)) and w.hud != null:
					w.hud.close_npc_dialogue()
			else:
				w.call("_play_sfx", "quest_chime")
				if not qid_c.is_empty():
					w.call("_complete_quest", qid_c)
					if _tracked_quest_id == qid_c:
						_tracked_quest_id = ""
						for q_next: Dictionary in w._quests:
							if not bool(q_next.get("completed", false)):
								_tracked_quest_id = str(q_next.get("id", ""))
								break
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
	_last_pop_weather_id = ""
	_last_pop_dialogue_focus_id = ""
	_active_station_action = ""
	_npc_station_action_map.clear()
	_tracked_quest_id = ""
	_quest_objective_progress.clear()
	_last_observed_district_id = ""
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
	_guard_intercept_accum = 0.0
	_last_guard_intercept_plan.clear()
	_last_civic_cluster_actions.clear()
	_town_crowd_sim_accum = 0.0
	_last_town_crowd_snapshots.clear()
	_last_caravan_convoy_layouts.clear()
	_active_world_events.clear()
	_world_event_cooldowns.clear()
	_world_event_war_alert = "peace"
	_last_world_event_decision.clear()
	_last_world_event_tick.clear()
	_world_event_sim_accum = 0.0
	_env_hazard_eval_accum = 0.0
	_last_env_hazard_report.clear()
	_current_sub_biome_id = "dawncrest_alluvial_farmland"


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
	_tracked_quest_id = ""
	_quest_objective_progress.clear()
	_last_pop_weather_id = ""
	_last_observed_district_id = ""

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


func _on_activate() -> Error:
	if _context != null:
		_context.subscribe_domain_event(get_service_id(), &"streaming.district_changed", Callable(self, "_on_streaming_district_changed"))
	return OK


func _on_tick_simulation(tick: int) -> void:
	for npc_id: String in _npc_schedules.keys():
		var rec: Dictionary = _npc_schedules[npc_id] as Dictionary
		rec["last_tick"] = tick
	if _world() == null:
		var dt_s: float = 1.0 / float(maxi(1, _context.fixed_tick_rate_hz if _context != null else 20))
		var clock_svc: Variant = _peer(&"world_clock")
		var hour_f: float = float(clock_svc.call("get_world_hour")) if (clock_svc != null and clock_svc.has_method("get_world_hour")) else 9.5
		if is_living_society_v2_active():
			_living_society_v2.step_society(dt_s, hour_f, _current_weather_id)
		if not _monster_camps.is_empty():
			step_monster_camps(dt_s, hour_f, _current_weather_id)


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
	if not _active_world_events.is_empty() or not _world_event_cooldowns.is_empty() or _world_event_war_alert != "peace":
		out["world_events"] = {
			"active_events": _active_world_events.duplicate(true),
			"cooldowns": _world_event_cooldowns.duplicate(true),
			"war_alert": _world_event_war_alert,
			"sub_biome_id": _current_sub_biome_id,
		}
	if not _tracked_quest_id.is_empty():
		out["tracked_quest_id"] = _tracked_quest_id
	if not _quest_objective_progress.is_empty():
		out["quest_objective_progress"] = _quest_objective_progress.duplicate(true)
	return out


func _on_restore_state(data: Dictionary) -> Error:
	_npc_schedules = (data.get("npc_schedules", {}) as Dictionary).duplicate(true)
	_dialogue_flags = (data.get("dialogue_flags", {}) as Dictionary).duplicate(true)
	_market_prices = (data.get("market_prices", {}) as Dictionary).duplicate(true)
	_estate_level = maxi(1, int(data.get("estate_level", 1)))
	_trade_count = maxi(0, int(data.get("trade_count", 0)))
	_market_disruptions = (data.get("market_disruptions", {}) as Dictionary).duplicate(true)
	_tracked_quest_id = str(data.get("tracked_quest_id", ""))
	_quest_objective_progress = (data.get("quest_objective_progress", {}) as Dictionary).duplicate(true)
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
	var wev_v: Variant = data.get("world_events", null)
	if wev_v is Dictionary:
		var wev: Dictionary = wev_v as Dictionary
		_active_world_events = (wev.get("active_events", []) as Array).duplicate(true)
		_world_event_cooldowns = (wev.get("cooldowns", {}) as Dictionary).duplicate(true)
		_world_event_war_alert = _normalize_social_alert(str(wev.get("war_alert", "peace")))
		_current_sub_biome_id = str(wev.get("sub_biome_id", _current_sub_biome_id))
	return OK


func _on_shutdown() -> void:
	cleanup_society_runtime()

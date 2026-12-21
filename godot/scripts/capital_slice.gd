class_name CapitalSlice
extends Node3D

## Deterministic pilot megacity showcase slice grounded in site_plan_metrics.json
## (Blueprint section 3.5 Seat 410A).
##
## Features:
## - show_route(id, season) binds harbor, guild street, workshops, residential terraces,
##   civic memorial axis, and high landmarks (L01..L20) with seasonal lighting + HLOD.
## - Real dual-branch gravity water supply, tax routes, gate curfew checks, and city memory
##   wired to CityNavigation and optional untyped Seed* runtime bridge.
## - Honest building entry classification (enterable / partial_enterable / shell_only):
##   NEVER fakes an entrance for shell_only buildings; uses neutral greybox descriptors prior
##   to art signoff.

const HLOD_SCRIPT = preload("res://scripts/megacity_hlod.gd")
const LIGHTING_SCRIPT = preload("res://scripts/city_lighting.gd")
const NAV_SCRIPT = preload("res://scripts/city_navigation.gd")
const VIEWPOINTS_SCRIPT = preload("res://scripts/city_viewpoints.gd")

const VALID_ENTRY_KINDS: Array[String] = ["enterable", "partial_enterable", "shell_only"]
const VALID_SEASONS: Array[String] = ["spring", "summer", "autumn", "winter"]

const SEASON_WEATHER_MAP: Dictionary = {
	"spring": "mist",
	"summer": "clear",
	"autumn": "overcast",
	"winter": "rain",
}

const ROUTE_CATALOG: Dictionary = {
	"harbor": {
		"id": "harbor",
		"zone": "A",
		"view_cone": "V6",
		"start": "L01",
		"goal": "L02",
		"nav_mode": "boat",
		"landmarks": ["L01", "L04", "L02", "L03"],
		"summary": "Sea Gate, Harbor Wharf, West Double-Chamber Ship Locks and Crane Bastion",
	},
	"guild_street": {
		"id": "guild_street",
		"zone": "B",
		"view_cone": "V3",
		"start": "L05",
		"goal": "L13",
		"nav_mode": "pedestrian",
		"landmarks": ["L05", "L06", "L07", "L13"],
		"summary": "Harbor Bridge, Customs Arcade, Port Market and Guild Street",
	},
	"workshops": {
		"id": "workshops",
		"zone": "C",
		"view_cone": "V7",
		"start": "L04",
		"goal": "L07",
		"nav_mode": "pedestrian",
		"landmarks": ["L08", "L09", "L10", "L11"],
		"summary": "River Gorge Hydro-Mills and Twin Multi-Arch Aqueducts",
	},
	"residential_terraces": {
		"id": "residential_terraces",
		"zone": "D",
		"view_cone": "V4",
		"start": "L12",
		"goal": "L15",
		"nav_mode": "pedestrian",
		"landmarks": ["L12", "L13", "L14", "L15", "L16"],
		"summary": "Terraced Artisan Guild Town and Inner Rampart Upper Terrace",
	},
	"civic_memorial_axis": {
		"id": "civic_memorial_axis",
		"zone": "E",
		"view_cone": "V2",
		"start": "L04",
		"goal": "L17",
		"nav_mode": "pedestrian",
		"landmarks": ["L04", "L05", "L07", "L12", "L15", "L17"],
		"summary": "Continuous ceremonial stair spine from Harbor Wharf to Acropolis Plaza",
	},
	"high_landmarks": {
		"id": "high_landmarks",
		"zone": "F",
		"view_cone": "V5",
		"start": "L17",
		"goal": "L20",
		"nav_mode": "pedestrian",
		"landmarks": ["L17", "L18", "L19", "L20"],
		"summary": "Acropolis Civic Plaza, Domed Hall, Spires, High Reservoir and +184m Keep",
	},
}

var viewpoints: Node = null
var hlod: Node = null
var lighting: Node = null
var navigation: Node = null
var _owned_helpers: Array = []

var _buildings: Dictionary = {}
var _city_memory: Array = []
var _active_route_state: Dictionary = {}
var _m3_bridge: Object = null


func _init() -> void:
	_build_honest_building_registry()


func _ready() -> void:
	ensure_subsystems()


func _exit_tree() -> void:
	cleanup()


func ensure_subsystems() -> void:
	if viewpoints == null:
		viewpoints = get_node_or_null("CityViewpoints")
		if viewpoints == null:
			viewpoints = VIEWPOINTS_SCRIPT.new()
			_owned_helpers.append(viewpoints)
	if hlod == null:
		hlod = get_node_or_null("MegacityHlod")
		if hlod == null:
			hlod = HLOD_SCRIPT.new()
			_owned_helpers.append(hlod)
	if lighting == null:
		lighting = get_node_or_null("CityLighting")
		if lighting == null:
			lighting = LIGHTING_SCRIPT.new()
			_owned_helpers.append(lighting)
	if navigation == null:
		navigation = get_node_or_null("CityNavigation")
		if navigation == null:
			navigation = NAV_SCRIPT.new()
			_owned_helpers.append(navigation)

	# Untyped optional M3 runtime bridge lookup (Iron Rule: zero static Seed*Node types).
	if _m3_bridge == null and ClassDB.class_exists("SeedWorldNode"):
		var inst = ClassDB.instantiate("SeedWorldNode")
		if inst != null:
			_m3_bridge = inst
			if inst is Node:
				_owned_helpers.append(inst)


func cleanup() -> void:
	for helper in _owned_helpers:
		if helper != null and is_instance_valid(helper):
			helper.free()
	_owned_helpers.clear()
	viewpoints = null
	hlod = null
	lighting = null
	navigation = null
	_m3_bridge = null


func _build_honest_building_registry() -> void:
	var specs: Array = [
		["L01", "Zone A", "partial_enterable", Vector3(0.0, 0.0, -8.0), Vector3(32.0, 24.0, 16.0), "gatehouse_archway"],
		["L02", "Zone A", "partial_enterable", Vector3(-560.0, 0.0, -128.0), Vector3(32.0, 10.0, 120.0), "lockmaster_control"],
		["L03", "Zone A", "shell_only", Vector3(360.0, 4.0, -40.0), Vector3(32.0, 24.0, 32.0), ""],
		["L04", "Zone A", "partial_enterable", Vector3(-240.0, 2.0, -184.0), Vector3(64.0, 14.0, 48.0), "wharf_shed"],
		["L05", "Zone B", "partial_enterable", Vector3(-148.0, 12.0, -310.0), Vector3(64.0, 12.0, 16.0), "bridge_tollhouse"],
		["L06", "Zone B", "enterable", Vector3(216.0, 12.0, -384.0), Vector3(64.0, 15.0, 32.0), "customs_arcade_hall"],
		["L07", "Zone B", "enterable", Vector3(48.0, 12.0, -424.0), Vector3(32.0, 15.0, 24.0), "port_market_hall"],
		["L08", "Zone C", "enterable", Vector3(-312.0, 34.0, -520.0), Vector3(40.0, 16.0, 48.0), "hydro_millhouse_interior"],
		["L09", "Zone C", "shell_only", Vector3(-448.0, 38.0, -624.0), Vector3(288.0, 24.0, 16.0), ""],
		["L10", "Zone C", "partial_enterable", Vector3(-648.0, 44.0, -688.0), Vector3(64.0, 18.0, 40.0), "upper_mill_gearroom"],
		["L11", "Zone C", "shell_only", Vector3(-432.0, 50.0, -880.0), Vector3(288.0, 24.0, 16.0), ""],
		["L12", "Zone D", "enterable", Vector3(144.0, 44.0, -656.0), Vector3(48.0, 14.0, 64.0), "guild_exchange_hall"],
		["L13", "Zone D", "enterable", Vector3(-48.0, 42.0, -640.0), Vector3(40.0, 18.0, 32.0), "artisan_workshop_floor"],
		["L14", "Zone D", "shell_only", Vector3(624.0, 40.0, -624.0), Vector3(160.0, 22.0, 32.0), ""],
		["L15", "Zone E", "partial_enterable", Vector3(216.0, 78.0, -864.0), Vector3(48.0, 22.0, 24.0), "inner_rampart_gatehouse"],
		["L16", "Zone E", "shell_only", Vector3(-40.0, 86.0, -960.0), Vector3(40.0, 20.0, 32.0), ""],
		["L17", "Zone F", "enterable", Vector3(344.0, 136.0, -1120.0), Vector3(64.0, 36.0, 88.0), "acropolis_domed_hall"],
		["L18", "Zone F", "shell_only", Vector3(192.0, 136.0, -1144.0), Vector3(48.0, 44.0, 32.0), ""],
		["L19", "Zone F", "shell_only", Vector3(344.0, 148.0, -1280.0), Vector3(48.0, 8.0, 48.0), ""],
		["L20", "Zone F", "enterable", Vector3(544.0, 152.0, -1184.0), Vector3(64.0, 32.0, 56.0), "eastern_keep_citadel"],
	]
	_buildings.clear()
	for s in specs:
		var bid: String = str(s[0])
		_buildings[bid] = {
			"id": bid,
			"zone_id": str(s[1]),
			"entry_kind": str(s[2]),
			"position_godot_m": s[3],
			"envelope_m": s[4],
			"interior_id": str(s[5]),
			"art_signed": false,
			"mesh_mode": "neutral_greybox",
		}


func get_building_manifest(landmark_id: String) -> Dictionary:
	if not _buildings.has(landmark_id):
		return {"ok": false, "reason": "unknown_landmark"}
	var rec: Dictionary = (_buildings[landmark_id] as Dictionary).duplicate(true)
	rec["ok"] = true
	return rec


func list_building_manifests() -> Array:
	var keys: Array = _buildings.keys()
	keys.sort()
	var out: Array = []
	for k in keys:
		out.append((_buildings[k] as Dictionary).duplicate(true))
	return out


func attempt_enter_building(landmark_id: String) -> Dictionary:
	if not _buildings.has(landmark_id):
		return {"ok": false, "reason": "unknown_landmark", "landmark_id": landmark_id}
	var rec: Dictionary = _buildings[landmark_id]
	var kind: String = str(rec["entry_kind"])
	if kind == "shell_only":
		return {
			"ok": false,
			"landmark_id": landmark_id,
			"entry_kind": "shell_only",
			"reason": "shell_only_no_interior",
			"fake_entrance_blocked": true,
		}
	return {
		"ok": true,
		"landmark_id": landmark_id,
		"entry_kind": kind,
		"interior_id": str(rec["interior_id"]),
		"portal_honest": true,
		"fake_entrance_blocked": false,
	}


func get_water_supply_state(season: String) -> Dictionary:
	var norm_season: String = season.strip_edges().to_lower()
	var flow_mul: float = 1.0
	match norm_season:
		"spring":
			flow_mul = 1.25
		"summer":
			flow_mul = 0.85
		"autumn":
			flow_mul = 1.05
		"winter":
			flow_mul = 0.92
		_:
			norm_season = "summer"
			flow_mul = 0.85

	return {
		"season": norm_season,
		"source_id": "L19",
		"source_datum_y_m": 148.0,
		"gravity_driven": true,
		"west_hydro_branch": {
			"chain": ["L19", "L11", "L09", "L08", "L02"],
			"flow_m3_s": snappedf(14.0 * flow_mul, 0.01),
			"mills_powered": true,
		},
		"east_civic_branch": {
			"chain": ["L19", "L17", "L12", "L06", "L01"],
			"flow_m3_s": snappedf(6.5 * flow_mul, 0.01),
			"cisterns_pressurized": true,
		},
	}


func evaluate_tax_route(
	origin_id: String,
	dest_id: String,
	cargo_value_gp: int,
	is_night_curfew: bool = false
) -> Dictionary:
	ensure_subsystems()
	var cart_actor: Dictionary = {
		"width_m": 2.4,
		"height_m": 2.8,
		"max_grade_deg": 15.0,
		"curfew_exempt": false,
	}
	var nav_res: Dictionary = navigation.call("route", cart_actor, origin_id, dest_id, "cart", int(navigation.rev), is_night_curfew)
	var passes_customs: bool = false
	var nodes: Array = nav_res.get("nodes", [])
	if nodes.has("L05") or nodes.has("L06") or nodes.has("L07"):
		passes_customs = true
	var tariff_rate: float = 0.05 if passes_customs else 0.02
	var tariff_gp: int = int(round(float(maxi(0, cargo_value_gp)) * tariff_rate))
	return {
		"ok": bool(nav_res.get("ok", false)),
		"origin_id": origin_id,
		"dest_id": dest_id,
		"passes_customs": passes_customs,
		"tariff_gp": tariff_gp,
		"night_curfew": is_night_curfew,
		"route": nav_res,
	}


func check_gate_access(gate_id: String, actor: Dictionary, is_night_curfew: bool = false) -> Dictionary:
	var exempt: bool = bool(actor.get("curfew_exempt", false))
	var has_pass: bool = bool(actor.get("gate_pass", false))
	if gate_id == "L15" and is_night_curfew and not exempt and not has_pass:
		return {
			"allowed": false,
			"gate_id": gate_id,
			"reason": "inner_rampart_night_curfew",
		}
	if gate_id == "L01" and is_night_curfew and not exempt and not has_pass:
		return {
			"allowed": false,
			"gate_id": gate_id,
			"reason": "sea_gate_chain_raised",
		}
	return {
		"allowed": true,
		"gate_id": gate_id,
		"reason": "cleared",
	}


func record_city_memory(event_id: String, zone_id: String, detail: Dictionary) -> Dictionary:
	var entry: Dictionary = {
		"seq": _city_memory.size() + 1,
		"event_id": event_id,
		"zone_id": zone_id,
		"detail": detail.duplicate(true),
		"m3_synced": _m3_bridge != null and _m3_bridge.has_method("record_city_memory"),
	}
	if entry["m3_synced"]:
		_m3_bridge.call("record_city_memory", event_id, zone_id, detail)
	_city_memory.append(entry)
	return entry.duplicate(true)


func get_city_memory() -> Array:
	return _city_memory.duplicate(true)


func show_route(
	id: String,
	season: String,
	weather_override: String = "",
	time_of_day: String = "day"
) -> Dictionary:
	ensure_subsystems()
	var route_key: String = id.strip_edges().to_lower()
	if not ROUTE_CATALOG.has(route_key):
		return {"ok": false, "reason": "unknown_route", "route_id": id}

	var norm_season: String = season.strip_edges().to_lower()
	if not VALID_SEASONS.has(norm_season):
		return {"ok": false, "reason": "unknown_season", "season": season}

	var spec: Dictionary = ROUTE_CATALOG[route_key]
	var weather: String = weather_override.strip_edges().to_lower()
	if weather.is_empty():
		weather = str(SEASON_WEATHER_MAP[norm_season])

	var cam_node: Node = get_node_or_null("MainCamera")
	var vp_res: Dictionary = viewpoints.call("select_viewpoint", str(spec["view_cone"]), cam_node, 65.0)
	var cam_pos: Vector3 = vp_res.get("camera_godot_m", Vector3.ZERO)

	var light_prof: Dictionary = lighting.call(
		"apply_light_profile",
		str(spec["zone"]),
		weather,
		{
			"view_cone_id": str(spec["view_cone"]),
			"camera_altitude_m": cam_pos.y,
			"platform": "vulkan",
			"quality_tier": "High",
		}
	)

	var actor: Dictionary = {
		"width_m": 0.6,
		"height_m": 1.75,
		"max_grade_deg": 27.0,
		"draft_m": 1.5,
		"curfew_exempt": false,
	}
	var is_night: bool = time_of_day.strip_edges().to_lower() == "night"
	var nav_res: Dictionary = navigation.call(
		"route",
		actor,
		str(spec["start"]),
		str(spec["goal"]),
		str(spec["nav_mode"]),
		int(navigation.rev),
		is_night
	)

	var bound_landmarks: Array = []
	for lm_id in spec["landmarks"]:
		var rec: Dictionary = _buildings[str(lm_id)]
		var lm_pos: Vector3 = rec["position_godot_m"]
		var dist: float = cam_pos.distance_to(lm_pos)
		var ring_res: Dictionary = hlod.call("choose_ring", 4.0, dist, {"cell_id": str(lm_id), "ready": true})
		bound_landmarks.append({
			"id": str(lm_id),
			"zone_id": str(rec["zone_id"]),
			"entry_kind": str(rec["entry_kind"]),
			"mesh_mode": str(rec["mesh_mode"]),
			"active_ring": int(ring_res["active_ring"]),
			"distance_m": snappedf(dist, 0.1),
		})

	var water_state: Dictionary = get_water_supply_state(norm_season)
	var gate_state: Dictionary = check_gate_access("L15", actor, is_night)

	_active_route_state = {
		"ok": true,
		"route_id": route_key,
		"season": norm_season,
		"weather": weather,
		"time_of_day": "night" if is_night else "day",
		"zone": str(spec["zone"]),
		"viewpoint": vp_res,
		"lighting_zone": str(light_prof.get("zone", spec["zone"])),
		"lighting_weather": str(light_prof.get("weather", weather)),
		"navigation": nav_res,
		"bound_landmarks": bound_landmarks,
		"water_supply": water_state,
		"gate_access": gate_state,
		"art_signoff_mode": "neutral_greybox_and_scale_only",
	}
	return _active_route_state.duplicate(true)

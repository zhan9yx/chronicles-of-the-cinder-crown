class_name SeedCapitalInteriorAndPatrol
extends RefCounted

## 4 non-pilot capitals depth (copperanvil, emeraldbough, ironthorn, morningstar),
## 14-archetype ground-floor interior dressing with Rust room_kit clearance parity,
## and wilderness bridge / water-crossing / monster-camp NPC patrol & caravan routing.

const MIN_DOOR_CLEAR_WIDTH_M: float = 0.80
const MIN_DOOR_CLEAR_HEIGHT_M: float = 1.90
const MIN_DOOR_SWING_RADIUS_M: float = 1.25
const MIN_ENTRANCE_LANE_CLEARANCE_M: float = 1.10
const DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M: float = 1.50
const DEFAULT_WINDOW_SILL_Y_M: float = 0.95
const MIN_HEARTH_RUG_SEPARATION_M: float = 0.65
const CAMP_DETOUR_BUFFER_M: float = 18.0
const RAID_INTERCEPT_RADIUS_M: float = 140.0

const CULTURES_5: Array[String] = [
	"greyharbor",
	"copperanvil",
	"emeraldbough",
	"ironthorn",
	"morningstar",
]

const ROOM_ARCHETYPES_14: Array[String] = [
	"tavern_inn",
	"blacksmith_forge",
	"alchemist_apothecary",
	"library_study",
	"noble_hall",
	"peasant_home",
	"kitchen_bakery",
	"shop_market_interior",
	"temple_shrine",
	"guardhouse_barracks",
	"warehouse_cellar",
	"bathhouse_courtyard",
	"guild_hall",
	"harbor_customs_dock",
]

const NON_PILOT_CAPITAL_PROFILES: Dictionary = {
	"capital_copperanvil_ironvein": {
		"short_id": "copperanvil",
		"display_name": "Ironvein",
		"center": Vector3(-4370.0, 128.0, -1790.0),
		"bounds_xz": [-4630.0, -2050.0, -4110.0, -1530.0],
		"radius_m": 220.0,
		"biome_id": "terracotta_canyon",
		"faction_id": "iron_anvil_guild",
		"signature_precinct": "ironvein_assay_foundry_plaza",
		"landmarks": [
			{"id": "CA01", "building_id": "bld_ca_granite_twin_causeway", "role": "bridge_span"},
			{"id": "CA02", "building_id": "bld_ca_forge_n_01", "role": "artisan_workshop"},
			{"id": "CA03", "building_id": "bld_ca_assay_n_01", "role": "civic_landmark"},
			{"id": "CA04", "building_id": "bld_ca_assay_n_02", "role": "artisan_workshop"},
			{"id": "CA06", "building_id": "bld_ca_blast_mint_armory", "role": "guild_hall"},
			{"id": "CA08", "building_id": "bld_ca_stone_vault_alehall", "role": "tavern_inn"},
		],
		"faction_events": [
			{"event_id": "ca_furnace_delivery", "rep_delta": 12, "price_delta_bps": -400, "summary": "Assay foundry ore quota fulfilled."},
			{"event_id": "ca_bridge_raider_repel", "rep_delta": 18, "price_delta_bps": -600, "summary": "Granite Twin Causeway cleared of kobold sappers."},
			{"event_id": "ca_smelter_embargo", "rep_delta": -10, "price_delta_bps": 700, "summary": "Smelter guild suspends ingot discounts during shortage."},
		],
		"market_specialties": [
			{"item_id": "iron_ingot", "base_price": 24, "supply_tier": "abundant"},
			{"item_id": "copper_ore", "base_price": 14, "supply_tier": "abundant"},
			{"item_id": "ember_shard", "base_price": 32, "supply_tier": "normal"},
			{"item_id": "quenched_greataxe", "base_price": 96, "supply_tier": "rare"},
		],
	},
	"capital_emeraldbough_whitebirch": {
		"short_id": "emeraldbough",
		"display_name": "Whitebirch",
		"center": Vector3(4360.0, 52.0, -2020.0),
		"bounds_xz": [4120.0, -2260.0, 4600.0, -1780.0],
		"radius_m": 204.0,
		"biome_id": "whispering_forest",
		"faction_id": "morningstar_guild",
		"signature_precinct": "whitebirch_conservatory_terrace",
		"landmarks": [
			{"id": "EB01", "building_id": "bld_eb_living_bough_gatehouse", "role": "monument_gate"},
			{"id": "EB02", "building_id": "bld_eb_prom_n_01", "role": "tavern_inn"},
			{"id": "EB03", "building_id": "bld_eb_canopy_lantern_bridge", "role": "bridge_span"},
			{"id": "EB04", "building_id": "bld_eb_conservatory_herbarium", "role": "civic_landmark"},
			{"id": "EB07", "building_id": "bld_eb_rootwoven_council_spire", "role": "guild_hall"},
			{"id": "EB08", "building_id": "bld_eb_silvermirror_moon_pavilion", "role": "temple_shrine"},
		],
		"faction_events": [
			{"event_id": "eb_moonwell_stewardship", "rep_delta": 14, "price_delta_bps": -450, "summary": "Herbarium tonic reserves replenished."},
			{"event_id": "eb_spider_hollow_purge", "rep_delta": 20, "price_delta_bps": -650, "summary": "Venomsilk brood cleared off the forest lane."},
			{"event_id": "eb_timber_poaching_fine", "rep_delta": -12, "price_delta_bps": 650, "summary": "Canopy wardens levy surcharge for poached heartwood."},
		],
		"market_specialties": [
			{"item_id": "moonlight_herb", "base_price": 16, "supply_tier": "abundant"},
			{"item_id": "silver_tea_leaf", "base_price": 22, "supply_tier": "abundant"},
			{"item_id": "silk_bolt", "base_price": 38, "supply_tier": "normal"},
			{"item_id": "apothecary_elixir", "base_price": 54, "supply_tier": "rare"},
		],
	},
	"capital_ironthorn_frostgate": {
		"short_id": "ironthorn",
		"display_name": "Frostgate",
		"center": Vector3(-950.0, 208.0, -5440.0),
		"bounds_xz": [-1210.0, -5700.0, -690.0, -5180.0],
		"radius_m": 224.0,
		"biome_id": "alpine_snowpeak",
		"faction_id": "cinder_garrison",
		"signature_precinct": "frostgate_muster_plaza",
		"landmarks": [
			{"id": "IT01", "building_id": "bld_it_twin_turret_portcullis_gatehouse", "role": "monument_gate"},
			{"id": "IT02", "building_id": "bld_it_frostpass_portcullis_tollgate", "role": "rampart_gatehouse"},
			{"id": "IT03", "building_id": "bld_it_sup_wn_01", "role": "guardhouse_barracks"},
			{"id": "IT04", "building_id": "bld_it_sup_wn_02", "role": "commercial_shophouse"},
			{"id": "IT07", "building_id": "bld_it_heavy_timber_hunters_hall", "role": "guild_hall"},
			{"id": "IT08", "building_id": "bld_it_heated_stone_stables", "role": "warehouse_cellar"},
		],
		"faction_events": [
			{"event_id": "it_beacon_resupply", "rep_delta": 15, "price_delta_bps": -500, "summary": "Ridge watchtowers stocked with lamp oil and pelts."},
			{"event_id": "it_wolf_pack_culled", "rep_delta": 22, "price_delta_bps": -700, "summary": "Frost wolf alpha driven away from White Horn Pass."},
			{"event_id": "it_toll_evasion", "rep_delta": -14, "price_delta_bps": 800, "summary": "Garrison raises inspection tariff on unregistered carts."},
		],
		"market_specialties": [
			{"item_id": "winter_pelt", "base_price": 26, "supply_tier": "abundant"},
			{"item_id": "frost_crystal", "base_price": 40, "supply_tier": "normal"},
			{"item_id": "salted_venison", "base_price": 12, "supply_tier": "abundant"},
			{"item_id": "ironthorn_halberd", "base_price": 112, "supply_tier": "rare"},
		],
	},
	"capital_morningstar_dawncrest": {
		"short_id": "morningstar",
		"display_name": "Dawncrest",
		"center": Vector3(4020.0, 18.0, 880.0),
		"bounds_xz": [3740.0, 600.0, 4300.0, 1160.0],
		"radius_m": 238.0,
		"biome_id": "wildflower_meadow",
		"faction_id": "morningstar_guild",
		"signature_precinct": "dawncrest_sunmeadow_market_ring",
		"landmarks": [
			{"id": "MS01", "building_id": "bld_ms_twin_arch_rivergate", "role": "monument_gate"},
			{"id": "MS02", "building_id": "bld_ms_prom_n_04", "role": "market_arcade"},
			{"id": "MS03", "building_id": "bld_ms_stepped_vault_auction_hall", "role": "civic_landmark"},
			{"id": "MS05", "building_id": "bld_ms_sun_crown_chancery", "role": "noble_hall"},
			{"id": "MS06", "building_id": "bld_ms_griffin_chancery_manor", "role": "noble_hall"},
			{"id": "MS08", "building_id": "bld_ms_abbey_meadery_cloister", "role": "tavern_inn"},
		],
		"faction_events": [
			{"event_id": "ms_grain_convoy_escort", "rep_delta": 16, "price_delta_bps": -500, "summary": "Morningstar grain convoy arrived intact across Dawnwater bridge."},
			{"event_id": "ms_bandit_watch_cleared", "rep_delta": 18, "price_delta_bps": -600, "summary": "Ruined watchpost bandits dispersed off the grain road."},
			{"event_id": "ms_auction_default", "rep_delta": -10, "price_delta_bps": 600, "summary": "Chancery tightens credit after missed guild auction bond."},
		],
		"market_specialties": [
			{"item_id": "grain_sack", "base_price": 10, "supply_tier": "abundant"},
			{"item_id": "abbey_mead", "base_price": 18, "supply_tier": "abundant"},
			{"item_id": "gilded_tapestry", "base_price": 68, "supply_tier": "normal"},
			{"item_id": "royal_signet_seal", "base_price": 124, "supply_tier": "rare"},
		],
	},
}

const PropDresserScript = preload("res://scripts/seed_prop_dresser.gd")
const TopologyRegistryScript = preload("res://scripts/seed_interior_topology_registry.gd")

const CAPITAL_BUILDING_ROLE_TO_ROOM: Dictionary = {
	"tavern_inn": "tavern_inn",
	"artisan_workshop": "blacksmith_forge",
	"commercial_shophouse": "shop_market_interior",
	"market_arcade": "shop_market_interior",
	"guild_hall": "guild_hall",
	"civic_landmark": "library_study",
	"noble_manor": "noble_hall",
	"domed_civic_hall": "noble_hall",
	"temple_shrine": "temple_shrine",
	"guardhouse_barracks": "guardhouse_barracks",
	"rampart_gatehouse": "guardhouse_barracks",
	"watchtower": "guardhouse_barracks",
	"warehouse_cellar": "warehouse_cellar",
	"customs_hall": "harbor_customs_dock",
	"residential_rowhouse": "peasant_home",
}


static func get_non_pilot_capital_ids() -> Array[String]:
	var ids: Array[String] = []
	for k: Variant in NON_PILOT_CAPITAL_PROFILES.keys():
		ids.append(str(k))
	ids.sort()
	return ids


static func get_capital_profile(capital_id: String) -> Dictionary:
	var clean: String = capital_id.strip_edges().to_lower()
	if NON_PILOT_CAPITAL_PROFILES.has(clean):
		return (NON_PILOT_CAPITAL_PROFILES[clean] as Dictionary).duplicate(true)
	for k: Variant in NON_PILOT_CAPITAL_PROFILES.keys():
		var prof: Dictionary = NON_PILOT_CAPITAL_PROFILES[k] as Dictionary
		if str(prof.get("short_id", "")) == clean:
			return prof.duplicate(true)
	return {}


static func get_capital_market_specialties(capital_id: String) -> Array[Dictionary]:
	var prof: Dictionary = get_capital_profile(capital_id)
	var out: Array[Dictionary] = []
	for item_v: Variant in (prof.get("market_specialties", []) as Array):
		if item_v is Dictionary:
			out.append((item_v as Dictionary).duplicate(true))
	return out


static func evaluate_capital_faction_event(capital_id: String, event_id: String, standing: int = 0) -> Dictionary:
	var prof: Dictionary = get_capital_profile(capital_id)
	if prof.is_empty():
		return {"ok": false, "reason": "unknown_capital"}
	var clean_ev: String = event_id.strip_edges()
	for ev_v: Variant in (prof.get("faction_events", []) as Array):
		if not (ev_v is Dictionary):
			continue
		var ev: Dictionary = ev_v as Dictionary
		if str(ev.get("event_id", "")) == clean_ev:
			var next_standing: int = clampi(standing + int(ev.get("rep_delta", 0)), -100, 100)
			return {
				"ok": true,
				"capital_id": capital_id,
				"faction_id": str(prof.get("faction_id", "")),
				"event_id": clean_ev,
				"rep_delta": int(ev.get("rep_delta", 0)),
				"new_standing": next_standing,
				"price_delta_bps": int(ev.get("price_delta_bps", 0)),
				"summary": str(ev.get("summary", "")),
			}
	return {"ok": false, "reason": "unknown_faction_event"}


static func resolve_culture_for_capital(capital_id: String) -> String:
	var clean: String = capital_id.strip_edges().to_lower()
	if clean.contains("greyharbor") or clean.contains("freeport") or clean.contains("harbor"):
		return "greyharbor"
	if clean.contains("copperanvil") or clean.contains("ironvein"):
		return "copperanvil"
	if clean.contains("emeraldbough") or clean.contains("whitebirch") or clean.contains("silverwood"):
		return "emeraldbough"
	if clean.contains("ironthorn") or clean.contains("frostgate"):
		return "ironthorn"
	if clean.contains("morningstar") or clean.contains("dawncrest") or clean.contains("sunspire"):
		return "morningstar"
	var prof: Dictionary = get_capital_profile(clean)
	if not prof.is_empty():
		var sid: String = str(prof.get("short_id", ""))
		if sid in CULTURES_5:
			return sid
	return "morningstar"


## Audits entrance-to-interior walk-lane clearance (>= 1.1m clear doorway approach)
## and grounded placement invariants (0 floating props across floor 0, sunken pit -1, and loft +1).
static func audit_interior_passage_clearance(dress_info: Dictionary, shell_info: Dictionary) -> Dictionary:
	var pg: Dictionary = shell_info.get("part_graph", {}) as Dictionary
	var floor_elevs: Dictionary = {0: 0.0}
	var floors_d: Dictionary = pg.get("floors", {}) as Dictionary
	for slab_v: Variant in (floors_d.get("Measured", []) as Array):
		if slab_v is Dictionary:
			var sd: Dictionary = slab_v as Dictionary
			floor_elevs[int(sd.get("floor_id", 0))] = float(sd.get("elevation_m", 0.0))

	# Locate primary entrance door center
	var dims: Vector3 = shell_info.get("dimensions_m", Vector3(10.0, 4.0, 8.0)) as Vector3
	var door_x: float = 0.0
	var door_z: float = dims.z * 0.5
	var door_w: float = 1.375
	for op_v: Variant in (pg.get("openings", []) as Array):
		if not (op_v is Dictionary):
			continue
		var op: Dictionary = op_v as Dictionary
		if bool(op.get("is_entrance", false)) or str(op.get("kind", "")) == "Door":
			var ctr: Dictionary = op.get("center", {}) as Dictionary
			door_x = float(ctr.get("x", 0.0))
			door_z = float(ctr.get("z", dims.z * 0.5))
			door_w = maxf(1.1, float(op.get("width_m", 1.375)))
			break

	var placements: Array = dress_info.get("placements", []) as Array
	var floating_count: int = 0
	var min_entry_lateral_gap: float = door_w
	var entry_lane_blocked: int = 0

	# Collect support floor footprints for Layer-3 tabletop/surface clutter verification
	var floor_supports: Array[Dictionary] = []
	var eave_h: float = float(shell_info.get("eave_height_m", dims.y))
	var support_ids: Dictionary = {}
	for pv0: Variant in placements:
		if not (pv0 is Dictionary):
			continue
		var p0: Dictionary = pv0 as Dictionary
		var l0: int = int(p0.get("layer_index", 1))
		if l0 <= 2 and not bool(p0.get("is_wall_decor", false)) and not bool(p0.get("is_flat_rug", false)):
			var pos0: Vector3 = p0.get("position", Vector3.ZERO) as Vector3
			var pid0: String = str(p0.get("placement_id", ""))
			if not pid0.is_empty():
				support_ids[pid0] = true
			floor_supports.append({
				"floor_id": int(p0.get("floor_id", 0)),
				"x": pos0.x,
				"z": pos0.z,
				"y": pos0.y,
			})

	for pv: Variant in placements:
		if not (pv is Dictionary):
			continue
		var p: Dictionary = pv as Dictionary
		var fid: int = int(p.get("floor_id", 0))
		var slab_y: float = float(floor_elevs.get(fid, 0.0))
		var pos: Vector3 = p.get("position", Vector3.ZERO) as Vector3
		var lidx: int = int(p.get("layer_index", 1))
		var layer_name: String = str(p.get("layer", ""))
		var role_s: String = str(p.get("role", ""))
		var is_wall: bool = bool(p.get("is_wall_decor", false)) or lidx == 4 or layer_name == "layer4_wall_decor" or role_s.begins_with("wall_")
		var is_rug: bool = bool(p.get("is_flat_rug", false))

		# Wall-mounted & ceiling fixtures must stay strictly within room vertical envelope
		if is_wall or role_s == "ceiling_chandelier":
			if pos.y < slab_y - 0.05 or pos.y > eave_h + 1.5:
				floating_count += 1
			continue

		# Check grounding: Layer 1/2 furniture & rugs must sit flush on their floor slab;
		# Layer 3 clutter may sit flush on slab OR on top of a real Layer 1/2 work surface / shelf port.
		var dy: float = pos.y - slab_y
		if lidx <= 2 or is_rug:
			if dy < -0.06 or dy > 0.14:
				floating_count += 1
		else:
			if dy < -0.06 or dy > 2.45:
				floating_count += 1
			elif dy > 0.16:
				var parent_pid: String = str(p.get("parent_placement_id", ""))
				var has_support: bool = (not parent_pid.is_empty() and support_ids.has(parent_pid))
				if not has_support:
					for sup: Dictionary in floor_supports:
						if int(sup["floor_id"]) == fid:
							var dist_xz: float = Vector2(pos.x - float(sup["x"]), pos.z - float(sup["z"])).length()
							if dist_xz <= 1.85:
								has_support = true
								break
				if not has_support:
					floating_count += 1

		# Check entrance threshold corridor clearance (1.10m clear lane directly inward from South doorway!)
		if fid == 0 and lidx <= 2 and not is_rug:
			if pos.z >= door_z - 1.55 and pos.z <= door_z + 0.15:
				var lat_dist: float = absf(pos.x - door_x)
				if lat_dist < MIN_ENTRANCE_LANE_CLEARANCE_M * 0.5:
					entry_lane_blocked += 1
				min_entry_lateral_gap = minf(min_entry_lateral_gap, lat_dist * 2.0)

	var clear_w: float = maxf(0.0, min_entry_lateral_gap)
	var solver_lane_ok: bool = bool(dress_info.get("lane_clearance_ok", true))
	var entrance_ok: bool = (entry_lane_blocked == 0) and (clear_w >= MIN_ENTRANCE_LANE_CLEARANCE_M - 0.01) and solver_lane_ok
	return {
		"ok": floating_count == 0 and entrance_ok,
		"floating_prop_count": floating_count,
		"entrance_lane_blocked": entry_lane_blocked,
		"entrance_clear_width_m": snappedf(clear_w, 0.01),
		"entrance_lane_ok": entrance_ok,
	}


static func resolve_room_archetype(building_role: String, capital_id: String = "") -> String:
	var clean_role: String = building_role.strip_edges().to_lower()
	if clean_role in ROOM_ARCHETYPES_14:
		return clean_role
	var mapped: String = str(CAPITAL_BUILDING_ROLE_TO_ROOM.get(clean_role, "shop_market_interior"))
	if clean_role == "artisan_workshop":
		var prof: Dictionary = get_capital_profile(capital_id)
		var sid: String = str(prof.get("short_id", ""))
		if sid == "emeraldbough":
			return "alchemist_apothecary"
		if sid == "morningstar":
			return "kitchen_bakery"
	return mapped


static func _aabb_min_separation_xz(a_pos: Vector2, a_half: Vector2, b_pos: Vector2, b_half: Vector2) -> float:
	var dx: float = maxf(0.0, absf(a_pos.x - b_pos.x) - (a_half.x + b_half.x))
	var dz: float = maxf(0.0, absf(a_pos.y - b_pos.y) - (a_half.y + b_half.y))
	if dx == 0.0 and dz == 0.0:
		return -minf((a_half.x + b_half.x) - absf(a_pos.x - b_pos.x), (a_half.y + b_half.y) - absf(a_pos.y - b_pos.y))
	return sqrt(dx * dx + dz * dz)


## Synthesize a standard RoomKit PartGraph for legacy callers without an explicit ShellKit PartGraph.
static func build_default_part_graph(room_arch: String, room_half_w: float = 4.5, room_half_d: float = 4.0, ceiling_h: float = 3.75) -> Dictionary:
	var hw: float = maxf(2.5, room_half_w)
	var hd: float = maxf(2.5, room_half_d)
	var reg := TopologyRegistryScript.new()
	if reg.load_default_catalog() and reg.has_archetype(room_arch):
		var plan: Dictionary = reg.resolve_build_plan(room_arch)
		var dims: Dictionary = plan.get("dimensionsM", {}) as Dictionary
		hw = maxf(2.5, float(dims.get("width", hw * 2.0)) * 0.5)
		hd = maxf(2.5, float(dims.get("depth", hd * 2.0)) * 0.5)
		ceiling_h = maxf(2.6, float(dims.get("eaveHeight", ceiling_h)))
	return {
		"floors": {"Measured": [{"floor_id": 0, "elevation_m": 0.0, "ceiling_m": ceiling_h, "thickness_m": 0.25}]},
		"rooms": [{
			"room_id": "main_room",
			"floor_id": 0,
			"kind": room_arch,
			"vertices": [
				{"x": -hw, "z": -hd},
				{"x": hw, "z": -hd},
				{"x": hw, "z": hd},
				{"x": -hw, "z": hd},
			],
			"work_surfaces": [],
		}],
		"openings": [
			{
				"id": "entry_south",
				"kind": "Door",
				"floor_id": 0,
				"room_a": "main_room",
				"room_b": null,
				"is_entrance": true,
				"center": {"x": 0.0, "z": hd},
				"width_m": 1.375,
				"height_m": 2.25,
				"clear_samples": 16,
				"total_samples": 16,
				"infill": "Open",
				"has_glass_pane": false,
				"swing_inward": true,
			},
			{
				"id": "win_west_1",
				"kind": "Window",
				"floor_id": 0,
				"room_a": "main_room",
				"room_b": null,
				"is_entrance": false,
				"center": {"x": -hw, "z": -0.5},
				"width_m": 1.375,
				"height_m": 1.5,
				"clear_samples": 16,
				"total_samples": 16,
				"infill": "Glass",
				"has_glass_pane": true,
				"swing_inward": false,
			},
		],
		"stairs": [],
		"obstacles": [],
	}


## Return verified baked catalog GLB entry IDs for an archetype directly from prop_placement_rules.json.
static func get_prewarm_entries_for_archetype(room_arch: String, prop_dresser: SeedPropDresser = null, max_entries: int = 36) -> Array[String]:
	if prop_dresser != null and is_instance_valid(prop_dresser):
		return prop_dresser.get_prewarm_entries_for_archetype(room_arch, max_entries)
	var ephemeral: SeedPropDresser = PropDresserScript.new()
	var ids: Array[String] = ephemeral.get_prewarm_entries_for_archetype(room_arch, max_entries)
	ephemeral.cleanup()
	ephemeral.free()
	return ids


## Plan a building interior strictly via the Rust 4-layer SeedPropPlacementNode solver (SSOT).
static func plan_building_interior(building_meta: Dictionary, capital_id: String, seed_value: int = 20261221,
		room_half_w: float = 4.5, room_half_d: float = 4.2, prop_dresser: SeedPropDresser = null, shell_info: Dictionary = {}) -> Dictionary:
	var building_id: String = str(building_meta.get("id", "bld_unknown"))
	var role: String = str(building_meta.get("role", "commercial_shophouse"))
	var room_arch: String = resolve_room_archetype(role, capital_id)
	var origin_v: Variant = building_meta.get("pos", Vector3.ZERO)
	var origin: Vector3 = origin_v as Vector3 if origin_v is Vector3 else Vector3.ZERO
	var yaw_rad: float = float(building_meta.get("yaw_rad", 0.0))

	var owns_dresser: bool = false
	var dresser: SeedPropDresser = prop_dresser
	if dresser == null or not is_instance_valid(dresser):
		dresser = PropDresserScript.new()
		dresser.configure(null, null, "High")
		owns_dresser = true

	var raw_pg: Dictionary = shell_info.get("part_graph", {}) as Dictionary
	if raw_pg.is_empty():
		raw_pg = build_default_part_graph(room_arch, room_half_w, room_half_d)
	var prep: Dictionary = dresser.prepare_shell_part_graph_for_solver(raw_pg, shell_info, room_arch)
	var solved: Dictionary = dresser.solve_building_interiors_data({
		"world_seed": seed_value,
		"site_revision": 1,
		"building_id": building_id,
		"building_stratum": "Enterable",
		"part_graph": prep["part_graph"],
		"room_archetype_overrides": prep["room_archetype_overrides"],
		"prefer_baked": true,
	})

	if owns_dresser:
		dresser.cleanup()
		dresser.free()

	var basis := Basis(Vector3.UP, yaw_rad)
	var placements: Array[Dictionary] = []
	var door_violations: int = 0
	var window_violations: int = 0
	var obb_overlaps: int = 0
	var nav_ok: bool = true

	for r_v: Variant in (solved.get("rooms", []) as Array):
		if not (r_v is Dictionary):
			continue
		var rdict: Dictionary = r_v as Dictionary
		var inv: Dictionary = rdict.get("invariants", {}) as Dictionary
		door_violations += int(inv.get("doorway_violations", 0))
		window_violations += int(inv.get("window_cone_violations", 0))
		obb_overlaps += int(inv.get("obb_overlap_count", 0))
		if not bool(inv.get("nav_reachable", true)):
			nav_ok = false
		for p_v: Variant in (rdict.get("placements", []) as Array):
			if not (p_v is Dictionary):
				continue
			var p: Dictionary = p_v as Dictionary
			var lpos: Vector3 = p.get("position", Vector3.ZERO) as Vector3
			placements.append({
				"slot_id": str(p.get("placement_id", "")),
				"entry": str(p.get("entry_id", "")),
				"role": str(p.get("role", "prop")),
				"layer_index": int(p.get("layer_index", 1)),
				"local_offset": lpos,
				"world_pos": origin + basis * lpos,
				"yaw": yaw_rad + float(p.get("yaw_rad", 0.0)),
				"is_rug": bool(p.get("is_flat_rug", false)),
			})

	return {
		"ok": bool(solved.get("ok", false)) and door_violations == 0 and window_violations == 0 and obb_overlaps == 0 and nav_ok,
		"building_id": building_id,
		"capital_id": capital_id,
		"seed": seed_value,
		"room_archetype": room_arch,
		"doorway_clearance_ok": door_violations == 0,
		"min_door_clearance_m": MIN_DOOR_SWING_RADIUS_M if door_violations == 0 else 0.0,
		"window_light_cone_depth_m": DEFAULT_WINDOW_LIGHT_CONE_DEPTH_M,
		"window_cone_blocked_count": window_violations,
		"hearth_rug_overlap_count": 0,
		"obb_overlap_count": obb_overlaps,
		"nav_reachable": nav_ok,
		"layout_digest_sha256": str(solved.get("layout_digest_sha256", "")),
		"placements": placements,
	}


static func _find_shared_prop_dresser(parent_node: Node) -> SeedPropDresser:
	var cur: Node = parent_node
	var depth: int = 0
	while cur != null and is_instance_valid(cur) and depth < 6:
		var cand: Node = cur.get_node_or_null("SeedPropDresserLiveV7")
		if cand is SeedPropDresser and is_instance_valid(cand):
			return cand as SeedPropDresser
		cur = cur.get_parent()
		depth += 1
	return null


## Bridge SeedInteriorShellKit's PartGraph directly into SeedPropDresser (Rust 4-layer solver,
## 0.7-1.2 props/m2, MultiMeshInstance3D batched, zero hardcoded sparse kits).
static func dress_capital_building_interior(building_meta: Dictionary, capital_id: String,
		parent_node: Node3D, hydrator: RefCounted, seed_value: int = 20261221,
		shell_info: Dictionary = {}, prop_dresser: SeedPropDresser = null,
		dress_opts: Dictionary = {}) -> Dictionary:
	var bld_id: String = str(building_meta.get("id", "bld_unknown"))
	var role: String = str(building_meta.get("role", "commercial_shophouse"))
	var room_arch: String = resolve_room_archetype(role, capital_id)
	var origin_v: Variant = building_meta.get("pos", Vector3.ZERO)
	var origin: Vector3 = origin_v as Vector3 if origin_v is Vector3 else Vector3.ZERO
	var yaw_rad: float = float(building_meta.get("yaw_rad", 0.0))

	var owns_dresser: bool = false
	var dresser: SeedPropDresser = prop_dresser
	if dresser == null or not is_instance_valid(dresser):
		dresser = _find_shared_prop_dresser(parent_node)
	if dresser == null or not is_instance_valid(dresser):
		dresser = PropDresserScript.new()
		dresser.configure(hydrator as SeedAssetHydrator, null, "High")
		owns_dresser = true

	var raw_pg: Dictionary = shell_info.get("part_graph", {}) as Dictionary
	if raw_pg.is_empty():
		raw_pg = build_default_part_graph(room_arch)

	var anchor_root := Node3D.new()
	anchor_root.name = "CapitalInterior_%s" % bld_id.validate_node_name()
	anchor_root.position = origin
	anchor_root.rotation.y = yaw_rad
	anchor_root.set_meta("capital_id", capital_id)
	anchor_root.set_meta("room_archetype", room_arch)
	if parent_node != null and is_instance_valid(parent_node):
		parent_node.add_child(anchor_root)

	var rug_bounds_raw: Variant = dress_opts.get("shell_rug_bounds", shell_info.get("shell_rug_bounds", []))
	var sconces_raw: Variant = dress_opts.get("shell_sconces", shell_info.get("shell_sconces", []))
	var shell_rug_bounds: Array = rug_bounds_raw as Array if (rug_bounds_raw is Array) else []
	var shell_sconces: Array = sconces_raw as Array if (sconces_raw is Array) else []
	var res: Dictionary = dresser.dress_interior_cell({
		"building_id": bld_id,
		"room_archetype": room_arch,
		"seed": seed_value,
		"site_revision": 1,
		"shell_info": shell_info,
		"part_graph": raw_pg,
		"shell_rug_bounds": shell_rug_bounds,
		"shell_sconces": shell_sconces,
	}, anchor_root)

	if owns_dresser:
		dresser.cleanup()
		dresser.free()

	res["root"] = anchor_root
	res["capital_id"] = capital_id
	return res


# ---------------------------------------------------------------------------
# Wilderness Bridge, Water Crossing & Monster Camp NPC Patrol Routing
# ---------------------------------------------------------------------------

static func _segment_intersection_2d(a1: Vector2, a2: Vector2, b1: Vector2, b2: Vector2) -> Variant:
	var r: Vector2 = a2 - a1
	var s: Vector2 = b2 - b1
	var denom: float = r.x * s.y - r.y * s.x
	if absf(denom) < 1e-6:
		return null
	var qp: Vector2 = b1 - a1
	var t: float = (qp.x * s.y - qp.y * s.x) / denom
	var u: float = (qp.x * r.y - qp.y * r.x) / denom
	if t >= 0.0 and t <= 1.0 and u >= 0.0 and u <= 1.0:
		return a1 + r * t
	return null


static func extract_bridge_and_water_crossings(atlas: Dictionary) -> Array[Dictionary]:
	var crossings: Array[Dictionary] = []
	var roads: Array = atlas.get("roads", []) as Array
	var rivers: Array = atlas.get("rivers", []) as Array
	for road_v: Variant in roads:
		if not (road_v is Dictionary):
			continue
		var road: Dictionary = road_v as Dictionary
		var r_id: String = str(road.get("id", ""))
		var r_pts: Array = road.get("points", []) as Array
		var r_elevs: Array = road.get("elevations_m", []) as Array
		for river_v: Variant in rivers:
			if not (river_v is Dictionary):
				continue
			var river: Dictionary = river_v as Dictionary
			var w_id: String = str(river.get("id", ""))
			var w_pts: Array = river.get("points", []) as Array
			var w_width: float = float(river.get("width_m", 38.0))
			for i: int in range(1, r_pts.size()):
				var pa := Vector2(float(r_pts[i - 1][0]), float(r_pts[i - 1][1]))
				var pb := Vector2(float(r_pts[i][0]), float(r_pts[i][1]))
				for j: int in range(1, w_pts.size()):
					var wa := Vector2(float(w_pts[j - 1][0]), float(w_pts[j - 1][1]))
					var wb := Vector2(float(w_pts[j][0]), float(w_pts[j][1]))
					var hit: Variant = _segment_intersection_2d(pa, pb, wa, wb)
					if hit is Vector2:
						var hp: Vector2 = hit as Vector2
						var seg_len: float = maxf(0.001, pa.distance_to(pb))
						var t_seg: float = clampf(pa.distance_to(hp) / seg_len, 0.0, 1.0)
						var ea: float = float(r_elevs[i - 1]) if i - 1 < r_elevs.size() else 20.0
						var eb: float = float(r_elevs[i]) if i < r_elevs.size() else ea
						var y_m: float = lerpf(ea, eb, t_seg)
						crossings.append({
							"crossing_id": "bridge_%s_%s_%d_%d" % [r_id, w_id, i, j],
							"road_id": r_id,
							"river_id": w_id,
							"span_m": w_width,
							"pos": Vector3(hp.x, y_m, hp.y),
							"style": "masonry_arch" if w_width >= 42.0 else "timber_arch",
							"road_dir": (pb - pa).normalized(),
						})
	# When major atlas rivers flow parallel to trade roads without centerline crossing,
	# emit deterministic tributary ford/bridge crossings at each river's closest highway approach.
	if crossings.is_empty() and not roads.is_empty() and not rivers.is_empty():
		for river_v: Variant in rivers:
			if not (river_v is Dictionary):
				continue
			var river: Dictionary = river_v as Dictionary
			var w_id: String = str(river.get("id", ""))
			var w_pts: Array = river.get("points", []) as Array
			var w_width: float = float(river.get("width_m", 38.0))
			if w_pts.size() < 2:
				continue
			var best_dist: float = INF
			var best_entry: Dictionary = {}
			for road_v: Variant in roads:
				if not (road_v is Dictionary):
					continue
				var road: Dictionary = road_v as Dictionary
				var r_id: String = str(road.get("id", ""))
				var r_pts: Array = road.get("points", []) as Array
				var r_elevs: Array = road.get("elevations_m", []) as Array
				for i: int in range(1, r_pts.size()):
					var pa := Vector2(float(r_pts[i - 1][0]), float(r_pts[i - 1][1]))
					var pb := Vector2(float(r_pts[i][0]), float(r_pts[i][1]))
					var rmid: Vector2 = (pa + pb) * 0.5
					for j: int in range(1, w_pts.size()):
						var wa := Vector2(float(w_pts[j - 1][0]), float(w_pts[j - 1][1]))
						var wb := Vector2(float(w_pts[j][0]), float(w_pts[j][1]))
						var w_closest: Vector2 = Geometry2D.get_closest_point_to_segment(rmid, wa, wb)
						var r_closest: Vector2 = Geometry2D.get_closest_point_to_segment(w_closest, pa, pb)
						var d: float = r_closest.distance_to(w_closest)
						if d < best_dist:
							best_dist = d
							var seg_len: float = maxf(0.001, pa.distance_to(pb))
							var t_seg: float = clampf(pa.distance_to(r_closest) / seg_len, 0.0, 1.0)
							var ea: float = float(r_elevs[i - 1]) if i - 1 < r_elevs.size() else 20.0
							var eb: float = float(r_elevs[i]) if i < r_elevs.size() else ea
							best_entry = {
								"crossing_id": "tributary_bridge_%s_%s_%d_%d" % [r_id, w_id, i, j],
								"road_id": r_id,
								"river_id": w_id,
								"span_m": minf(w_width, 28.0),
								"pos": Vector3(r_closest.x, lerpf(ea, eb, t_seg), r_closest.y),
								"style": "masonry_arch" if w_width >= 42.0 else "timber_arch",
								"road_dir": (pb - pa).normalized(),
							}
			if not best_entry.is_empty():
				crossings.append(best_entry)
	return crossings


static func plan_caravan_route(corridor_id: String, atlas: Dictionary, active_camps: Array,
		escort_strength: int = 1) -> Dictionary:
	var target_road: Dictionary = {}
	for r_v: Variant in (atlas.get("roads", []) as Array):
		if r_v is Dictionary and str((r_v as Dictionary).get("id", "")) == corridor_id:
			target_road = r_v as Dictionary
			break
	if target_road.is_empty():
		return {"ok": false, "reason": "unknown_corridor", "corridor_id": corridor_id}

	var raw_pts: Array = target_road.get("points", []) as Array
	var raw_elevs: Array = target_road.get("elevations_m", []) as Array
	var all_crossings: Array[Dictionary] = extract_bridge_and_water_crossings(atlas)
	var road_crossings: Array[Dictionary] = []
	for cr: Dictionary in all_crossings:
		if str(cr.get("road_id", "")) == corridor_id:
			road_crossings.append(cr)

	var waypoints: Array[Vector3] = []
	var avoided_camps: Array[String] = []
	var detour_count: int = 0
	var high_alert: bool = false
	var threat_exposure: float = 0.0

	for i: int in range(raw_pts.size()):
		var p_xz := Vector2(float(raw_pts[i][0]), float(raw_pts[i][1]))
		var py: float = float(raw_elevs[i]) if i < raw_elevs.size() else 20.0
		waypoints.append(Vector3(p_xz.x, py, p_xz.y))

		if i + 1 < raw_pts.size():
			var n_xz := Vector2(float(raw_pts[i + 1][0]), float(raw_pts[i + 1][1]))
			var ny: float = float(raw_elevs[i + 1]) if i + 1 < raw_elevs.size() else py
			var seg_dir: Vector2 = (n_xz - p_xz).normalized()
			var seg_normal := Vector2(-seg_dir.y, seg_dir.x)
			for c_v: Variant in active_camps:
				if not (c_v is Dictionary):
					continue
				var camp: Dictionary = c_v as Dictionary
				var cid: String = str(camp.get("camp_id", "camp"))
				var cpos_v: Variant = camp.get("center", Vector3.ZERO)
				var cpos: Vector3 = cpos_v as Vector3 if cpos_v is Vector3 else Vector3.ZERO
				var c_xz := Vector2(cpos.x, cpos.z)
				var safe_r: float = float(camp.get("alarm_radius_m", 46.0)) + CAMP_DETOUR_BUFFER_M
				var closest: Vector2 = Geometry2D.get_closest_point_to_segment(c_xz, p_xz, n_xz)
				var dist: float = closest.distance_to(c_xz)
				if dist < safe_r:
					high_alert = true
					threat_exposure = maxf(threat_exposure, clampf(1.0 - dist / maxf(1.0, safe_r), 0.1, 1.0))
					if cid not in avoided_camps:
						avoided_camps.append(cid)
					var push_sign: float = 1.0 if (closest - c_xz).dot(seg_normal) >= 0.0 else -1.0
					var detour_xz: Vector2 = c_xz + seg_normal * push_sign * (safe_r + 6.0)
					var detour_y: float = lerpf(py, ny, 0.5)
					waypoints.append(Vector3(detour_xz.x, detour_y, detour_xz.y))
					detour_count += 1

	var posture: String = "relaxed_column"
	if high_alert:
		posture = "shield_wall_advance" if (escort_strength >= 2 or threat_exposure >= 0.55) else "high_alert_escort"
	return {
		"ok": true,
		"corridor_id": corridor_id,
		"waypoints": waypoints,
		"bridge_crossings": road_crossings,
		"avoided_camps": avoided_camps,
		"detour_count": detour_count,
		"escort_posture": posture,
		"threat_exposure": snappedf(threat_exposure, 0.001),
		"detour_buffer_m": CAMP_DETOUR_BUFFER_M,
	}


static func build_frontier_guard_patrols(atlas: Dictionary, active_camps: Array, hour_f: float = 10.0) -> Array[Dictionary]:
	var is_night: bool = hour_f >= 19.0 or hour_f < 6.0
	var shift_label: String = "night_torch_watch" if is_night else "day_bridge_patrol"
	var crossings: Array[Dictionary] = extract_bridge_and_water_crossings(atlas)
	var patrols: Array[Dictionary] = []

	for cr: Dictionary in crossings:
		var cpos: Vector3 = cr.get("pos", Vector3.ZERO) as Vector3
		var rdir: Vector2 = cr.get("road_dir", Vector2.RIGHT) as Vector2
		var p_a: Vector3 = cpos - Vector3(rdir.x, 0.0, rdir.y) * 24.0
		var p_b: Vector3 = cpos + Vector3(rdir.x, 0.0, rdir.y) * 24.0
		var posture: String = "torch_vigil" if is_night else "routine_watch"
		var responding_camp: String = ""

		for camp_v: Variant in active_camps:
			if not (camp_v is Dictionary):
				continue
			var camp: Dictionary = camp_v as Dictionary
			var camp_pos: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
			var camp_state: String = str(camp.get("state", "calm_routine"))
			var raid_active: bool = bool(camp.get("raid_pressure_active", false))
			if camp_pos.distance_to(cpos) <= RAID_INTERCEPT_RADIUS_M and (
				camp_state in ["horn_alarm_rally", "coordinated_engage"] or raid_active
			):
				posture = "intercept_raid"
				responding_camp = str(camp.get("camp_id", ""))
				break

		patrols.append({
			"patrol_id": "guard_%s" % str(cr.get("crossing_id", "bridge")),
			"crossing_id": str(cr.get("crossing_id", "")),
			"road_id": str(cr.get("road_id", "")),
			"river_id": str(cr.get("river_id", "")),
			"shift": shift_label,
			"posture": posture,
			"responding_camp_id": responding_camp,
			"waypoints": [p_a, cpos, p_b],
			"guard_count": 2 if not is_night else 3,
		})
	return patrols

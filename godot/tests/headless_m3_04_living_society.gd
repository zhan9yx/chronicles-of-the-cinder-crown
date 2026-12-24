extends SceneTree

const Society = preload("res://scripts/seed_living_society_v2.gd")
const PopulationTier = preload("res://scripts/npc_population/npc_tier_policy.gd")
const CityNav = preload("res://scripts/city_navigation.gd")
const MERCHANT := "npc_market_broker_mira"
const CRAFTER := "npc_baker_marta"
const GUARD := "npc_guard_market_02"
const MILLER := "npc_mill_overseer_tomas"
const DAY := 1440

var _passed := 0
var _failed := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(value: bool, label: String) -> void:
	if value:
		_passed += 1
	else:
		_failed += 1
		printerr("FAIL M3-04: ", label)


func _new_society() -> Society:
	var society := Society.new()
	root.add_child(society)
	return society


func _bytes(society: Society) -> String:
	return JSON.stringify(society.capture_society_state(), "", true, true)


func _equal_bytes(left: String, right: String) -> bool:
	if left == right:
		return true
	var limit := mini(left.length(), right.length())
	for index in range(limit):
		if left[index] != right[index]:
			print("canonical mismatch near ", index, " ", left.substr(maxi(0, index - 54), 115),
				" versus ", right.substr(maxi(0, index - 54), 115))
			break
	return false


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "headless display")
	await physics_frame
	var orphan_start := Node.get_orphan_node_ids().size()
	var nodes_start := int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
	var maps_start := NavigationServer3D.get_maps().size()
	_test_shops_schedules_and_restore()
	_test_catch_up()
	await _test_population_and_navigation()
	await physics_frame
	await process_frame
	var orphan_delta := Node.get_orphan_node_ids().size() - orphan_start
	var node_delta := int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)) - nodes_start
	var map_delta := NavigationServer3D.get_maps().size() - maps_start
	_check(orphan_delta == 0, "zero orphan nodes")
	_check(node_delta == 0, "zero resident or population nodes retained")
	_check(map_delta == 0, "zero navigation-map RID leaks")
	print("M3-04 living_society passed=%d failed=%d orphan_delta=%d node_delta=%d navigation_map_rid_delta=%d" %
		[_passed, _failed, orphan_delta, node_delta, map_delta])
	quit(0 if _failed == 0 else 1)


func _test_shops_schedules_and_restore() -> void:
	var society := _new_society()
	var original := society.get_npc_snapshot(MERCHANT)
	_check(society.get_npc_count() == 26, "legacy roster initializes through normal entry point")
	_check(society.register_settlement_region({
		"id": "north_post", "x": 70.0, "z": 200.0, "elevation_m": 8.0, "population": 80,
		"layout": {"landmarks": [{"kind": "market", "position": [71.0, 201.0]}]},
		"supply": {"produces": ["grain"], "storage_capacity": 90, "food_demand_per_day": 8},
	}, ["market_plaza"]), "M2-05 settlement layout and supply payload registered")
	_check(society.bind_resident_settlement_plots(MERCHANT, {"id": "market/lot2", "position": [3.0, 3.0]},
		{"id": "market/stall9", "position": [5.0, 3.0]}, 0.0), "settlement lot and stall bound")
	_check(society.set_resident_relationship(MERCHANT, CRAFTER, 24), "relationship attached")
	_check(society.on_price_shock("market_plaza", "flour_sacks", 80, 15), "regional supply accepted")
	society.catch_up_region("market_plaza", 660)
	var shop := society.get_resident_shop(MERCHANT)
	_check(shop.open and shop.stock > 0 and shop.stall_id == "market/stall9", "open stall has restocked goods")
	_check(society.get_npc_snapshot(CRAFTER).inventory.get("hearth_bread", 0) == 3, "workstation produced a batch")
	_check(not society.deliver_craft_output(CRAFTER, 4) and society.deliver_craft_output(CRAFTER, 2)
		and society.get_npc_snapshot(CRAFTER).inventory.hearth_bread == 1, "market delivery transfers workshop inventory once")
	_check(society.execute_resident_shop_purchase(MERCHANT, int(shop.stock) + 1).ok == false, "oversell refused")
	_check(society.execute_resident_shop_purchase(MERCHANT, 2).ok, "purchase debits stall")
	_check(society.get_resident_shop(MERCHANT).stock == int(shop.stock) - 2, "finite stall stock")
	_check(society.on_weather_changed("rain"), "weather hook accepted")
	_check(society.get_npc_snapshot(MERCHANT).activity == "shelter", "merchant seeks rain shelter")
	_check(society.get_npc_snapshot(GUARD).activity == "patrol", "guard keeps rain patrol")
	_check(society.on_weather_changed("snow", "market_plaza"), "localized snow event accepted")
	_check(society.get_npc_snapshot(GUARD).activity == "shelter", "guard seeks severe weather shelter")
	_check(society.on_warfront_changed("market_plaza", "raid"), "raid hook accepted")
	_check(society.get_npc_snapshot(GUARD).activity == "respond_to_alert", "guard musters during a raid")
	_check(society.get_npc_snapshot(MERCHANT).activity == "evacuate", "merchant evacuates during a raid")
	_check(society.on_weather_changed("clear"), "weather restored")
	_check(society.on_warfront_changed("market_plaza", "peace"), "peace restored")
	_check(society.on_quest_flag_changed("flag_hydro_mill_restored", true), "quest flag accepted")
	_check(society.get_npc_snapshot(MILLER).activity == "quest_duty", "quest flag overrides shift")
	society.catch_up_region("market_plaza", 1200)
	_check(society.get_npc_snapshot(MERCHANT).activity == "social", "tavern shift")
	_check(not society.get_resident_shop(MERCHANT).open, "stall closes outside hours")
	society.catch_up_region("market_plaza", 1350)
	_check(society.get_npc_snapshot(MERCHANT).target_pos == Vector3(3, 0, 3), "sleep targets the lot")

	var restored := _new_society()
	var save: Dictionary = JSON.parse_string(JSON.stringify(society.export_state(), "", true, true))
	_check(restored.import_state(save), "hub v2 JSON save round-trip")
	_check(_equal_bytes(_bytes(restored), _bytes(society)), "authoritative JSON round-trip preserves the exact bytes")
	var restored_merchant := restored.get_npc_snapshot(MERCHANT)
	_check(restored_merchant.wardrobe_seed == original.wardrobe_seed, "wardrobe is stable across save/load")
	_check(restored_merchant.home_lot_id == "market/lot2" and restored_merchant.relationships[CRAFTER] == 24,
		"home and relationship survive save/load")
	var malformed := restored.capture_society_state()
	malformed.residents[MERCHANT].work_pos = [0]
	var preceding := _bytes(restored)
	_check(not restored.restore_society_state(malformed) and _bytes(restored) == preceding, "malformed restore is atomic")
	save.erase("living_society")
	var legacy := _new_society()
	_check(legacy.import_state(save) and legacy.get_npc_count() == 26, "legacy save still imports")
	legacy.free()
	restored.free()
	society.free()


func _world_inputs(society: Society) -> void:
	_check(society.on_weather_changed("storm", "market_plaza", 690, "storm"), "queue regional storm")
	_check(society.on_warfront_changed("market_plaza", "raid", 1011, "raid"), "queue raid")
	_check(society.on_price_shock("market_plaza", "flour_sacks", 0, 90, 15000, DAY + 19, "shortage"), "queue shortage")
	_check(society.on_warfront_changed("market_plaza", "peace", DAY + 161, "peace"), "queue peace")
	_check(society.on_weather_changed("clear", "market_plaza", DAY + 161, "clear"), "queue clear weather")
	_check(society.on_quest_flag_changed("flag_hydro_mill_restored", true, 750, "mill"), "queue quest update")


func _test_catch_up() -> void:
	var active := _new_society()
	var dormant := _new_society()
	var identity := dormant.get_npc_snapshot(MERCHANT)
	var named_anchor: Node = dormant.get_node("LivingNpc_" + MERCHANT)
	var old_anchor: WeakRef = weakref(named_anchor)
	_check(dormant.set_society_region_tier("market_plaza", "dormant"), "market becomes dormant")
	_check(old_anchor.get_ref() == null, "dormant region releases the named visual")
	_check(dormant.set_society_region_tier("hydro_mill", "mid"), "mid simulation tier set")
	_world_inputs(active)
	_world_inputs(dormant)
	var ending := 3 * DAY + 19
	for minute: int in range(511, ending + 1):
		active.catch_up_region("", minute)
	dormant.catch_up_region("market_plaza", DAY)
	_check(dormant.get_npc_snapshot(MERCHANT).current_district != "market_plaza", "resident evacuates to a safe adjacent region")
	var save: Dictionary = JSON.parse_string(_bytes(dormant))
	_check(dormant.restore_society_state(save), "re-entry snapshot with pending inputs restores")
	dormant.catch_up_region("market_plaza", DAY * 2 + 37)
	dormant.catch_up_region("market_plaza", ending)
	_check(dormant.set_society_region_tier("market_plaza", "near"), "market wakes")
	var returned := dormant.get_npc_snapshot(MERCHANT)
	_check(returned.current_district == "market_plaza", "displaced resident returns home")
	_check(returned.wardrobe_seed == identity.wardrobe_seed and returned.home_lot_id == identity.home_lot_id
		and returned.profession == identity.profession and returned.relationships == identity.relationships, "leave-and-return identity continuity")
	var equivalent := _bytes(dormant)
	_check(_equal_bytes(equivalent, _bytes(active)) and equivalent.sha256_text() == _bytes(active).sha256_text(),
		"minute-by-minute and dormant chunks have identical canonical bytes and SHA-256")
	var counts: Dictionary = dormant.get_society_region_summary("market_plaza").counts
	_check(counts.departure > 0 and counts.arrival > 0 and counts.restock > 0 and counts.production > 0,
		"chronological region summary has migrations and economy events")
	_check(not dormant.on_warfront_changed("market_plaza", "raid", DAY), "past input refused")
	dormant.catch_up_region("market_plaza", ending)
	_check(_bytes(dormant) == equivalent, "retry does not replay events")
	active.free()
	dormant.free()


func _test_population_and_navigation() -> void:
	var society := _new_society()
	var nav := CityNav.new()
	root.add_child(nav)
	var desc := {"schema": CityNav.M2_07_NAV_SCHEMA, "origin_q": [0, 0],
		"cell_q": 2000, "nx": 12, "nz": 12, "heights_q": [], "walkable_cells": "1".repeat(121),
		"doors": [{"door_id": "waypoint_probe", "interior": [4000, 0, 4000],
			"sill": [4000, 0, 3000], "landing": [4000, 0, 2500], "width_q": 2000,
			"outward_permille": [0, -1000], "building_id": "test", "footprint_id": "test",
			"street_y_q": 0, "riser_count": 0, "stoop_run_q": 500}],
		"walls": [], "obstacles": [], "pads": [], "treads": []}
	desc.heights_q.resize(144)
	desc.heights_q.fill(0)
	desc["parity_digest"] = CityNav.compute_bearing_parity_digest_m2_07(desc)
	var configured := nav.configure_bearing_navigation_m2_07(desc)
	_check(configured.ok, "M2-07 NavigationServer3D fixture builds")
	for frame: int in range(20):
		if nav.is_bearing_navigation_ready_m2_07():
			break
		await physics_frame
	_check(nav.is_bearing_navigation_ready_m2_07(), "bearing map is synchronized")
	society.bind_society_navigation(nav)
	var id := "npcpop_1225_0000"
	var society_population := society.create_population(1225, 1000, {"quality": "Low"},
		{id: {"region": "market_plaza", "home_lot_id": "surveyed/home", "workplace_id": "surveyed/work",
			"home": Vector3(2.0, 0.0, 2.0), "work": Vector3(7.0, 0.0, 7.0)}})
	_check(is_instance_valid(society_population) and society.get_npc_count() == 1026, "M3-05 population uses the same registry")
	if not is_instance_valid(society_population):
		nav.free()
		society.free()
		return
	var population := society_population as Society.SocietyPopulation
	var identity := population.get_identity(id)
	var record := society.get_npc_snapshot(id)
	_check(record.wardrobe_seed == str(identity.outfit_seed) and record.appearance.loadout == identity.loadout,
		"population appearance uses the registry's exact outfit seed and loadout")
	_check(record.home_lot_id == "surveyed/home" and record.workplace_id == "surveyed/work", "population row bound to a surveyed lot")
	var offset := int(record.schedule_offset_minutes)
	society.catch_up_region("", DAY + 360 - offset)
	var waypoints := nav.find_path_m2_07(Vector3(2, 0, 2), Vector3(7, 0, 7))
	_check(waypoints.size() > 1, "M2-07 finds the commute waypoints")
	var projection := population.authoritative_position(0)
	_check(projection.distance_to(Vector3(2, 0, 2)) > 0.25 and projection.distance_to(Vector3(7, 0, 7)) > 0.25,
		"population reads the society commute projection")
	var map_rids := nav.owned_rid_count_m2_07()
	var impostor: Node3D = population.get_impostor_batch()
	var batch_ref: WeakRef = weakref(impostor.multimesh)
	var mesh_ref: WeakRef = weakref(impostor.multimesh.mesh)
	for cycle: int in range(3):
		society.set_society_region_tier("market_plaza", "near")
		society.step_population_view(0.25, projection)
		_check(population.get_sim_tier(id) == PopulationTier.Sim.FULL, "near population has full simulation")
		society.set_society_region_tier("market_plaza", "mid")
		_check(population.get_sim_tier(id) == PopulationTier.Sim.MEDIUM, "mid region limits simulation fidelity")
		society.set_society_region_tier("market_plaza", "dormant")
		_check(population.get_sim_tier(id) == PopulationTier.Sim.ABSTRACT
			and population.get_vis_tier(id) == PopulationTier.Vis.CULLED, "dormant population releases its sim and appearance")
	_check(nav.owned_rid_count_m2_07() == map_rids, "society borrows navigation without allocating RIDs")
	society.free()
	_check(batch_ref.get_ref() == null and mesh_ref.get_ref() == null, "population render RIDs released")
	_check(is_instance_valid(nav), "society never frees navigation owned by its caller")
	nav.reset_bearing_navigation_m2_07()
	_check(nav.owned_rid_count_m2_07() == 0, "M2-07 owner frees its map, region and meshes")
	nav.free()

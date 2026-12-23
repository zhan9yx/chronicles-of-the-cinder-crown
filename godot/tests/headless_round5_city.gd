extends SceneTree

const Plan = preload("res://data/capital_site_plan.json")
const City = preload("res://scripts/seed_round5_city.gd")
const Fixtures = preload("res://scripts/seed_fixture_library.gd")
var failures := 0


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, message: String) -> void:
	if not ok:
		failures += 1
		push_error(message)


func _check_composed_plan(plan: Dictionary, hydrator: SeedAssetHydrator) -> void:
	var relief: Dictionary = preload("res://data/capital_relief_v05.json").data
	var cuts: Array = preload("res://data/capital_composition_v06.json").data.legacyTerraceCuts
	var stream := SeedWorldStream.new()
	stream.configure_relief_v5(relief, {})
	stream.configure_composition_v6(cuts.map(func(c: Dictionary): return c.terraceId), cuts)
	var terraces: Array = stream._apply_legacy_terrace_cuts(plan.terraces, stream._legacy_terrace_cuts_cache).terraces
	var connectors: Array = stream._apply_legacy_connector_cuts(plan.connectors, stream._legacy_terrace_cuts_cache, stream._relief_v5_bounds_xz).connectors
	stream.free()
	var city := SeedCityDresser.new()
	city.configure_relief_v5(relief, {})
	# The border tree, crane and lantern exist before the city pass runs.
	var occupied: Array[Dictionary] = [
		{"pos": Vector3(-160, 2, -98), "radius": 1.65},
		{"pos": Vector3(-152, 2, -154), "radius": 2.1},
		{"pos": Vector3(-147.8, 2, -192.4), "radius": 1.2},
	]
	city._build_exclusion_volumes(plan, {}, connectors, [], occupied)
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261221
	city._plan_connector_portals(connectors, terraces, rng)
	var report := city._plan_round5_city(plan, terraces, hydrator)
	print("ROUND5_COMPOSED ", report)
	_check(report.placed == 49 and report.rejected == 0 and report.missing.is_empty(), "All composed placements survive cuts and borders")
	_check(report.by_district.get("market_plaza") == 26 and not report.by_district.has("guild_terrace"), "Guild lamps move onto permanent storefronts")
	_check(city.audit_building_overlaps().overlap_count == 0, "No composed building overlaps")
	for rec: Dictionary in city.get_placed_props():
		if rec.get("round5_district") == "market_plaza":
			_check(rec.terrace_id.begins_with("t1_port_market_terrace_cutp"), "Actual market fragment ID")
	city.free()


func _run() -> void:
	var world := Node3D.new()
	root.add_child(world)
	var pool := Fixtures.Pool.new()
	world.add_child(pool)
	var city := SeedCityDresser.new()
	world.add_child(city)
	var hydrator := SeedAssetHydrator.new()
	var plan: Dictionary = Plan.data
	_check_composed_plan(plan, hydrator)
	var market := Vector3(68, 12, -440)
	city.configure_relief_v5(preload("res://data/capital_relief_v05.json").data, {})
	city._build_exclusion_volumes(plan, {}, plan.connectors)
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261221
	city._plan_connector_portals(plan.connectors, plan.terraces, rng)
	var report := city._plan_round5_city(plan, plan.terraces, hydrator)
	_check(report.missing.is_empty(), "Missing exact GLBs: %s" % str(report.missing))
	_check(report.rejected == 0 and report.placed == 49 and report.placed <= City.MAX_PLACEMENTS and report.by_district.market_plaza == 21, "Plaza foreground and bounded placement count")
	_check(city.audit_building_overlaps().overlap_count == 0, "No building overlaps")
	var ids := {}
	var plaza_sockets := 0
	var body := StaticBody3D.new()
	world.add_child(body)
	var planned := city.get_placed_props()
	for rec: Dictionary in planned:
		if not rec.has("round5_district"):
			continue
		var proto: Dictionary = city._prototype_cache[rec.entry_id]
		ids[rec.entry_id] = true
		_check(proto.hydrated_from == "catalog" and not proto.parts.is_empty(), "Real geometry for %s" % rec.entry_id)
		var host: Dictionary = plan.terraces.filter(func(t: Dictionary) -> bool: return t.id == rec.terrace_id)[0]
		_check(is_equal_approx(rec.pos.y, host.top_y), "Grounded on %s" % host.id)
		if proto.is_building:
			_check(City.add_open_colliders(body, rec, proto, 0.0) >= 2, "Authored wall sections leave a door")
		if rec.round5_district == "market_plaza":
			_check(City.clears_paths(rec.pos, rec.footprint_radius, market, plan.ceremonial_spine_waypoints), "Open market approaches")
			city._register_fixture_batch(pool, city, rec.entry_id, [rec], proto.fixture_sockets, 0.01, proto.fixture_transform)
			plaza_sockets += proto.fixture_sockets.size()
	for district: Dictionary in City.Layout.data.districts.values():
		for eid: String in district.assets:
			_check(ids.has(eid), "No accepted slot for %s" % eid)
	_check(not City.clears_paths(market + Vector3(0, 0, -10), 0.5, market, []), "Reject centerline")
	_check(not City.clears_paths(market + Vector3(18, 2, -28), 0.5, market, plan.ceremonial_spine_waypoints), "Reject diagonal spine")
	pool.update_viewer(market, "Low", -12.0)
	var night := pool.get_stats()
	_check(night.registered_sockets == plaza_sockets and plaza_sockets >= 10, "Real plaza sockets")
	_check(night.active_omni_lights == 6 and night.active_halos <= 18, "Night light pool respects low tier")
	var clock_verified := false
	for item: Dictionary in night.active_fixtures:
		if item.socket_id == "lantern_east":
			var p: Array = item.position
			clock_verified = Vector3(p[0], p[1], p[2]).is_equal_approx(market + Vector3(-8.375, 2.435, -9))
	_check(clock_verified, "Four-way clock uses GLB lens coordinates")
	pool.update_viewer(market, "High", 24.0)
	_check(pool.get_stats().active_omni_lights == 0, "Daytime switches lights off")
	var dresser := SeedPropDresser.new()
	world.add_child(dresser)
	_check(dresser.configure(hydrator).get("ok", false), "Native placement rules loaded")
	city.attach_prop_dresser(dresser)
	var buildings := city._register_capital_interiors_v7(20261221, 1, plan)
	_check("v1_guild_alchemist" in buildings and "v1_harbor_stable" not in buildings, "No taverns in stables")
	var mounted := 0
	var interior_sockets := 0
	var interior_ids := {}
	for bid in buildings:
		var before := dresser.get_building_digest(bid)
		var res := dresser.hydrate_building(bid)
		_check(res.get("ok", false), "Hydrated %s" % bid)
		interior_sockets += int(pool.get_stats().registered_sockets) - plaza_sockets
		mounted += int(res.get("mounted_placements", 0))
		for node in dresser.find_children("*", "Node3D", true, false):
			if node.has_meta("entry_id"):
				interior_ids[node.get_meta("entry_id")] = true
		dresser.dehydrate_building(bid)
		_check(not before.is_empty() and before == dresser.get_building_digest(bid), "Stable room digest for %s" % bid)
		_check(pool.get_stats().registered_sockets == plaza_sockets, "Interior unload unregisters lights")
	_check(mounted > 0, "Interior furniture mounted")
	_check(interior_ids.has("c9_exh_draped_cloak_mannequin") or interior_ids.has("c9_exh_carved_twinblade_rack"), "New display furniture mounts in at least one interior")
	_check(interior_sockets > 0 and interior_ids.has("mc_lit_eave_bracket_wall_sconce") \
		and interior_ids.has("mc_lit_tavern_brass_wall_lantern"), "Streamed interior wall fixtures")
	city.free()
	_check(pool.get_stats().registered_sockets == 0, "Removed district unregisters sockets")
	world.free()
	print("ROUND5_CITY plan=%s sockets=%d interior_mounts=%d interior_sockets=%d failures=%d" % [report, plaza_sockets, mounted, interior_sockets, failures])
	quit(1 if failures else 0)

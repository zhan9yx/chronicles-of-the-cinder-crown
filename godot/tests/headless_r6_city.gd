extends SceneTree

## godot --headless --path godot --script res://tests/headless_r6_city.gd
const Expansion = preload("res://scripts/seed_city_expansion.gd")
const Regional = preload("res://scripts/seed_regional_stream.gd")
const Composition = preload("res://scripts/seed_wilderness_composition.gd")
const Plan = preload("res://data/capital_site_plan.json")
const TOWN := "town_caravan_crossing"
const SEED := 20261221
var _errors := 0
var _checks := 0
var _hydrator := SeedAssetHydrator.new()
var _terrain := SeedTerrainStreamer.new()
var _pool := Expansion.WorldPool.shared()


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, reason: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		push_error(reason)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "headless only")
	_check(_pool.status().get("ok", false), "native asset pool missing %s" % _pool.status())
	if _errors == 0:
		_capital()
		_town()
	_terrain.free()
	print("R6_CITY checks=", _checks, " failures=", _errors)
	quit(1 if _errors else 0)


func _capital() -> void:
	var stream := SeedWorldStream.new()
	root.add_child(stream)
	var plan: Dictionary = Plan.data
	var relief: Dictionary = preload("res://data/capital_relief_v05.json").data
	var cuts: Array = preload("res://data/capital_composition_v06.json").data.legacyTerraceCuts
	stream.configure_relief_v5(relief, {})
	stream.configure_composition_v6(cuts.map(func(c: Dictionary): return c.terraceId), cuts)
	var terraces: Array = stream._apply_legacy_terrace_cuts(plan.terraces, stream._legacy_terrace_cuts_cache).terraces
	stream._terraces_cache = terraces
	var city := SeedCityDresser.new()
	stream.add_child(city)
	city.configure_relief_v5(relief, {})
	city._build_exclusion_volumes(plan, {}, plan.connectors)
	city._plan_round5_city(plan, terraces, _hydrator)
	var report := city._plan_expansion(plan, terraces, _hydrator)
	print("R6_CAPITAL ", report.by_district, " rejected=", report.rejected_by_reason)
	for district: String in ["market_plaza", "harbor_quay", "sea_gate", "west_gate"]:
		_check(report.by_district[district] > 0 and report.by_district[district] <= Expansion.BUDGETS[district], district)
	_check(report.by_district.inner_gate == 0, "removed Jolt slab cannot support inner gate props")
	_check(city.audit_building_overlaps().overlap_count == 0, "building overlaps")
	var seen := {}
	var anchors := Expansion.anchors(plan)
	for slot: Dictionary in report.slots:
		_check(not seen.has(slot.slot_id), "unique slot")
		seen[slot.slot_id] = true
		_check(_pool.is_reviewed(slot.entry_id) and city._prototype_cache[slot.entry_id].hydrated_from == "catalog", "approved geometry")
		_check(slot.support_gap_m <= Expansion.MAX_GAP_M and stream.get_ground_height_at(Vector2(slot.pos.x, slot.pos.z)) == slot.pos.y, "deck support")
		_check(Expansion.clears_doors(slot.pos, slot.radius, city.get_building_exclusion_rects()), "entrance apron")
		_check(city.Round5City.clears_paths(slot.pos, slot.radius, city._vec3(anchors[slot.district]),
			plan.ceremonial_spine_waypoints), "protected routes")
		for other: Dictionary in report.slots:
			if other.slot_id != slot.slot_id and slot.pos.distance_to(other.pos) < slot.radius + other.radius:
				_check(false, "infill intersected another slot")
	var slab := {"x_min": -4, "x_max": 4, "z_min": -4, "z_max": 4, "top_y": 0}
	var pit := func(p: Vector2) -> float: return -1.0 if p == Vector2.ONE else 0.0
	_check(city._deck_gap(Vector3.ZERO, 1.0, slab, pit) > Expansion.MAX_GAP_M, "unsupported corner")
	_check(not Expansion.clears_doors(Vector3(0, 0, 3), 0.4,
		[{"x0": -2, "x1": 2, "z0": -2, "z1": 2, "y": 0}]), "reject doorstep")
	var empty := Expansion.WorldPool.new()
	_check(Expansion.new(_hydrator, empty).select("market_plaza", "empty", 0, SEED).is_empty(), "no fallback on missing review")
	var picker := Expansion.new(_hydrator)
	var first := picker.select("market_plaza", "stable_bay", 0, SEED)
	picker.select("harbor_quay", "unrelated", 0, SEED)
	_check(not first.is_empty() and first == picker.select("market_plaza", "stable_bay", 0, SEED), "selection independent of request order")
	# Exercise the actual mounting path with a small crop of the market deck.
	# This also catches distant LOD thinning of a reserved slot.
	var crop := city._find_terrace_at(68, -455, 12, terraces).duplicate()
	crop.merge({"x_min": 43, "x_max": 93, "z_min": -468, "z_max": -444}, true)
	var mounted := city.dress_capital(_hydrator, {"district_spawns": {"market_plaza": plan.district_spawns.market_plaza}},
		{}, [crop], [])
	_check(mounted.round6_city.placed > 0, "market crop mounted")
	var active := {}
	for batch: MultiMeshInstance3D in city._multimesh_nodes:
		if batch.name.contains("_near_"):
			active[batch.get_meta("entry_id")] = batch.get_meta("instance_transforms")
	for slot: Dictionary in mounted.round6_city.slots:
		_check(city._collision_body.has_node("Col_" + slot.slot_id), "Jolt collider for " + slot.slot_id)
		var poses: Array = active.get(slot.entry_id, [])
		_check(poses.any(func(pose: Transform3D) -> bool: return pose.origin.distance_to(slot.pos) < 0.011),
			"batched mesh on deck " + slot.slot_id)
	stream.free()


func _ground(x: float, z: float) -> Dictionary:
	var sample := _terrain.sample_wilderness_biome_and_ground(Vector3(x, 0, z))
	sample.ok = sample.relief_grounded
	return sample


func _town() -> void:
	var generator := ClassDB.instantiate(&"SeedWorldGenNode") as Node
	var relief := FileAccess.get_file_as_string("res://data/capital_relief_v05.json")
	var config: Dictionary = generator.call("configure_relief_v5", SEED, relief, {"worker_threads": 1})
	_check(config.ok, "live relief")
	_terrain._v5_world_gen_node = generator
	_terrain._world_seed = SEED
	_terrain._relief_v5_active = true
	var stream := Regional.new()
	root.add_child(stream)
	var atlas: Dictionary = generator.call("get_world_atlas")
	atlas.sites = atlas.sites.filter(func(site: Dictionary) -> bool: return site.id == TOWN)
	stream.configure(atlas, SEED, _hydrator, _ground, func(_p: Vector2) -> bool: return true, [])
	var lots: Array = stream._site_lots[TOWN]
	var lanes := Composition.town_approaches(lots, stream._sections, Regional.BUILDINGS)
	var additions := lots.filter(func(lot: Dictionary) -> bool: return lot.has("round6_slot"))
	_check(not additions.is_empty() and additions.size() <= Expansion.BUDGETS[TOWN], "town budget")
	stream._new_group(TOWN, "town", Vector2(-1660, -590), 310.0, additions)
	var group: Dictionary = stream._groups[TOWN]
	var mounted := {}
	var hole := func(x: float, _z: float) -> Dictionary:
		return {"ok": true, "height_m": x, "water_surface_y_m": x - 2, "slope_deg": 0}
	var flood := func(_x: float, _z: float) -> Dictionary:
		return {"ok": true, "height_m": 31, "water_surface_y_m": 32, "slope_deg": 0}
	for job: Dictionary in group.jobs:
		_check(job.reservation_id == job.round6_slot and _pool.is_reviewed(job.entry), "stable reservation")
		var radius := stream._half_bounds(job.entry).length()
		_check(not stream._near_road(job.point, radius) and Composition.clears_town_approaches(job.point, radius, lanes), "road and door clearance")
		_check(is_nan(stream._bearing(job, stream._asset_rect(job.entry), group, hole)), "reject broken footing")
		_check(stream._mount(job, group, _ground, true), "synchronous town mount")
		if not is_instance_valid(job.node):
			continue
		mounted[job.round6_slot] = job.node.transform
		_check(job.node.has_node("HydratedCollision") and job.support_gap_m <= Expansion.MAX_GAP_M, "town support and collision")
	_check(not mounted.is_empty() and mounted.size() == additions.size(), "live town additions all supported")
	print("R6_CARAVAN planned=", additions.size(), " mounted=", mounted.size(), " rejected=", group.rejected)
	group.footprints.clear()
	for job: Dictionary in group.jobs:
		stream._mount(job, group, flood, true)
		_check(not is_instance_valid(job.node), "remove on flood")
	for job: Dictionary in group.jobs:
		stream._mount(job, group, _ground, true)
		if mounted.has(job.round6_slot):
			_check(is_instance_valid(job.node) and mounted[job.round6_slot] == job.node.transform, "replay original footing")
	stream.free()
	generator.free()

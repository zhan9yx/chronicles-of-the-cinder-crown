extends SceneTree

## Headless verifier for M2-06 Systemic Urban Streetwall & Focal Plaza Grammar.
## Run: godot --headless --path godot --script res://tests/headless_m2_plaza_grammar.gd

const Expansion = preload("res://scripts/seed_city_expansion.gd")
const Plan = preload("res://data/capital_site_plan.json")
const SEED := 20261224

var _checks := 0
var _errors := 0


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		push_error("M2_PLAZA_GRAMMAR FAIL: " + msg)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must run headless")
	var orphan_base := Node.get_orphan_node_ids().size()
	_verify_market_plaza_composition()
	_verify_all_district_frontages_and_door_clearance()
	_verify_street_builder_zoned_cross_sections()
	_verify_live_capital_plaza_mount()
	_check(Node.get_orphan_node_ids().size() == orphan_base, "zero orphan nodes leaked")
	print("M2_PLAZA_GRAMMAR checks=", _checks, " failures=", _errors)
	quit(1 if _errors > 0 else 0)


func _verify_market_plaza_composition() -> void:
	var plaza := Expansion.compose_plaza_plan("market_plaza")
	_check(plaza.get("archetype", "") == "market", "market_plaza uses market archetype")
	var center: Vector2 = plaza.get("plaza_center", Vector2.ZERO)
	var rings: Array = plaza.get("paving_rings", [])
	_check(rings.size() >= 3, "market plaza emits concentric paving rings")
	_check(rings[0].get("uv_mode", "") == "polar_plaza", "focal medallion uses polar_plaza UV mode")
	var arcs: Array = plaza.get("frontage_arcs", [])
	_check(arcs.size() >= 3, "market plaza defines enclosing perimeter frontage arcs")
	for arc: Dictionary in arcs:
		_check(int(arc.get("story_min", 0)) == 3 and int(arc.get("story_max", 0)) == 5,
			"core commercial streetwall enforces 3-5 story range")
		_check(bool(arc.get("has_colonnade", false)), "core market frontage has colonnade enclosure")

	var event_ring: Dictionary = plaza.get("reserved_event_ring", {})
	var event_inner: float = float(event_ring.get("inner_r", 0.0))
	var event_outer: float = float(event_ring.get("outer_r", 0.0))
	_check(event_outer - event_inner >= 2.0, "reserved central combat/event circulation zone is open")

	var slots: Array = plaza.get("slots", [])
	var focal_count := 0
	var seat_count := 0
	var stall_count := 0
	var lamp_count := 0
	var edge_count := 0

	for slot: Dictionary in slots:
		var pos: Vector2 = slot.offset
		var fwd := Vector2(sin(float(slot.yaw)), cos(float(slot.yaw)))
		var role: String = str(slot.get("slot_role", ""))
		var dist_center := pos.distance_to(center)
		match role:
			"focal_centerpiece":
				focal_count += 1
				_check(dist_center < 0.05, "focal centerpiece anchored at plaza center")
			"seating":
				seat_count += 1
				var to_center := (center - pos).normalized()
				_check(fwd.dot(to_center) > 0.85, "seating %s faces focal centerpiece" % slot.id)
				_check(dist_center >= event_outer, "seating %s stays outside open combat/event zone" % slot.id)
			"perimeter_stall":
				stall_count += 1
				var to_target := (Vector2(slot.facing_target) - pos).normalized()
				_check(fwd.dot(to_target) > 0.85, "perimeter stall %s faces inward toward shopper corridor" % slot.id)
				_check(dist_center >= event_outer, "stall %s stays outside open combat/event zone" % slot.id)
			"lamp":
				lamp_count += 1
				_check(dist_center >= event_outer, "lamp %s stays outside open combat/event zone" % slot.id)
			"foundation_edge":
				edge_count += 1
				_check(dist_center >= event_outer, "foundation edge %s stays outside open combat/event zone" % slot.id)

	_check(focal_count == 1, "exactly one focal centerpiece at market plaza")
	_check(seat_count >= 4, "concentric seating ring has >= 4 seats facing center")
	_check(stall_count >= 8, "perimeter frontage arcs have >= 8 inward-facing stalls")
	_check(lamp_count >= 2, "rhythmic radial lamps emitted")
	_check(edge_count >= 3, "building-base foundation edging emitted")

	# Confirm legacy 3x12 grid IDs are completely abolished
	for slot: Dictionary in slots:
		_check(not str(slot.id).begins_with("r6_"), "legacy 3x12 grid slot id abolished: %s" % slot.id)


func _verify_all_district_frontages_and_door_clearance() -> void:
	for district: String in Expansion.BUDGETS.keys():
		var slots := Expansion.frontage(district)
		_check(slots.size() >= Expansion.BUDGETS[district],
			"district %s generates enough composed sockets (%d >= %d)" % [district, slots.size(), Expansion.BUDGETS[district]])
		var ids := {}
		for slot: Dictionary in slots:
			_check(not ids.has(slot.id), "unique socket id in %s: %s" % [district, slot.id])
			ids[slot.id] = true
			_check(slot.has("slot_role") and slot.has("surface_zone"), "composed metadata present on %s" % slot.id)

	# Doorway apron protection check
	var test_buildings := [{"x0": -4.0, "x1": 4.0, "z0": -4.0, "z1": 4.0, "y": 12.0}]
	_check(not Expansion.clears_doors(Vector3(0.0, 12.0, 5.2), 0.6, test_buildings), "blocks doorstep inside 1.6m apron")
	_check(Expansion.clears_doors(Vector3(0.0, 12.0, 6.4), 0.6, test_buildings), "allows socket clear of 1.6m apron")


func _verify_street_builder_zoned_cross_sections() -> void:
	# 1. Commercial Market boulevard emits all 6 M1-04 SurfaceZone bands
	var market_sec := SeedStreetBuilder.resolve_street_cross_section("normal_street", 14.0, "market", false)
	var market_zones: Array[String] = []
	for band: Dictionary in market_sec["bands"]:
		market_zones.append(str(band["zone"]))
	for expected: String in ["carriageway", "gutter", "curb", "sidewalk", "greenbelt", "frontage"]:
		_check(expected in market_zones, "market street emits %s band (%s)" % [expected, str(market_zones)])

	# Verify monotonic lateral ordering from centerline outward
	var prev_outer := 0.0
	for band: Dictionary in market_sec["bands"]:
		var d_in := float(band["d_inner_m"])
		var d_out := float(band["d_outer_m"])
		_check(is_equal_approx(d_in, prev_outer) and d_out > d_in,
			"band %s is contiguous and monotonic [%f, %f]" % [band["zone"], d_in, d_out])
		_check(int(band["surface_zone_id"]) == SeedStreetBuilder.SURFACE_ZONE_IDS[band["zone"]],
			"band %s matches frozen M1-04 SurfaceZone ID" % band["zone"])
		prev_outer = d_out

	# 2. Build live 3D street network with market avenue + main ceremonial spine
	var graph := {
		"edges": [
			{
				"id": "market_high_street",
				"kind": "normal_street",
				"district_profile": "market",
				"width_m": 14.0,
				"waypoints": [[0.0, 12.0, 0.0], [28.0, 12.0, 0.0]],
			},
			{
				"id": "ceremonial_spine_avenue",
				"kind": "main_axis",
				"district_profile": "inner_city",
				"width_m": 16.0,
				"waypoints": [[0.0, 12.0, 24.0], [32.0, 12.0, 24.0]],
			},
		],
	}
	var net := SeedStreetBuilder.build_street_network(graph)
	root.add_child(net)
	var net_stats: Dictionary = net.get_meta("stats", {})
	var zone_counts: Dictionary = net_stats.get("surface_zone_counts", {})
	for expected: String in ["carriageway", "gutter", "curb", "sidewalk", "greenbelt", "frontage"]:
		_check(int(zone_counts.get(expected, 0)) >= 2,
			"built street network reports %s band on both edges (%s)" % [expected, str(zone_counts)])
	var market_node := net.get_node_or_null("ClimbingStreets/Street_market_high_street")
	_check(market_node != null, "market_high_street built")
	if market_node != null:
		var m_stats: Dictionary = market_node.get_meta("stats", {})
		_check(int(m_stats.get("triangle_count", 0)) >= 120,
			"zoned street emits rich multi-band 3D geometry (tris=%d)" % int(m_stats.get("triangle_count", 0)))
		_check(int(m_stats.get("collider_count", 0)) >= 1, "zoned street attaches walkable collider")
	net.free()


func _verify_live_capital_plaza_mount() -> void:
	var pool := Expansion.WorldPool.shared()
	if not pool.status().get("ok", false):
		_check(false, "native world asset pool unavailable: %s" % str(pool.status()))
		return
	var hydrator := SeedAssetHydrator.new()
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
	city._plan_round5_city(plan, terraces, hydrator)
	var report := city._plan_expansion(plan, terraces, hydrator)

	var all_slots: Array = report.get("slots", [])
	var market_slots: Array = all_slots.filter(func(s: Dictionary) -> bool: return s.district == "market_plaza")
	_check(market_slots.size() >= 10, "live Greyharbor market plaza mounts rich composed layout (%d)" % market_slots.size())
	_check(market_slots.any(func(s: Dictionary) -> bool: return str(s.slot_id) == "m2_market_focal_centerpiece"),
		"live market plaza mounts central focal centerpiece")
	_check(market_slots.any(func(s: Dictionary) -> bool: return str(s.slot_id).begins_with("m2_market_seat_ring_")),
		"live market plaza mounts concentric facing seating ring")
	_check(market_slots.any(func(s: Dictionary) -> bool: return str(s.slot_id).contains("_arc_stall_")),
		"live market plaza mounts perimeter frontage-aligned stalls")
	_check(market_slots.any(func(s: Dictionary) -> bool: return str(s.slot_id).begins_with("m2_market_foundation_edge_")),
		"live market plaza mounts building-base foundation edging")

	for slot: Dictionary in report.slots:
		_check(Expansion.clears_doors(slot.pos, slot.radius, city.get_building_exclusion_rects()),
			"zero door blocks on %s" % slot.slot_id)
		_check(slot.support_gap_m <= Expansion.MAX_GAP_M, "zero floating on %s" % slot.slot_id)
	stream.free()

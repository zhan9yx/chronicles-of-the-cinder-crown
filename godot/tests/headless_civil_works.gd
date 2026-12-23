extends SceneTree

## Run after building seed_gdext with godot --headless --path godot --script res://tests/headless_civil_works.gd
## Append -- --asset-survey for the independent catalog handoff. Exit 2 means
## the local bake differs from the plan, even if all surveyed foundations fit.
const SEED := 20261221
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(value: bool, message: String) -> void:
	if not value:
		failures += 1
		printerr("FAIL ", message)


func _asset_survey(buildings: Array, composition: Dictionary) -> int:
	var envelopes := {}
	for item: Dictionary in composition.assetEnvelopes:
		envelopes[item.assetId] = item.realBoundsM
	var uses := {}
	for building: Dictionary in buildings:
		var id: String = building.entry_id
		if not uses.has(id):
			uses[id] = []
		uses[id].append(building.placement_id)
	var review := []
	var affected := 0
	for id: String in uses:
		var file := "res://assets/catalog/%s.meta.json" % id
		var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(file)) if FileAccess.file_exists(file) else null
		var measured: Array = []
		var reason := "missing_or_inconsistent_sidecar"
		if data is Dictionary and data.get("entryId") == id and data.get("bounds") is Dictionary:
			var extent: Variant = data.bounds.get("size")
			if extent is Dictionary:
				for axis in ["x", "y", "z"]:
					var length_m: Variant = extent.get(axis)
					if (length_m is float or length_m is int) and is_finite(length_m) and length_m > 0.0:
						measured.append(length_m)
		var planned: Array = envelopes.get(id, [])
		if planned.size() != 3:
			reason = "missing_envelope"
		elif measured.size() == 3:
			var delta := 0.0
			for i in 3:
				delta = maxf(delta, absf(measured[i] - planned[i]))
			if delta <= 0.05:
				continue
			reason = "bounds_differ"
		affected += uses[id].size()
		review.append({"entry_id": id, "placement_ids": uses[id], "reason": reason,
			"planned_xyz_m": planned, "baked_xyz_m": measured})
	print("CAPITAL_ASSET_SURVEY ", JSON.stringify({"buildings": buildings.size(), "types": uses.size(),
		"review_count": review.size(), "affected": affected, "review": review}))
	return 2 if affected > 0 else 0


func _run() -> void:
	var world := ClassDB.instantiate(&"SeedWorldGenNode") as Node
	if world == null:
		quit(1)
		return
	root.add_child(world)
	var raw := FileAccess.get_file_as_string("res://data/capital_composition_v06.json")
	var site: Dictionary = world.call("solve_capital_site_v7", raw, {"seed": SEED, "strict_all_building_seats": true})
	var packet := SeedCityCompositionRuntime._site_draw_packet(site, SEED, site.get("region_id", ""))
	if not packet.get("ok", false) or not packet.has("foundations") or not packet.has("authored_roads"):
		printerr("Missing solved site data ", site.get("error", ""), " ", packet.get("error", ""))
		world.free()
		quit(1)
		return
	var count: int = packet.buildings.size()
	_check(count == 308 and packet.foundations.size() == count, "original capital and all parade lots solved")
	if "--asset-survey" in OS.get_cmdline_user_args():
		var status := _asset_survey(packet.buildings, JSON.parse_string(raw))
		world.free()
		quit(1 if failures > 0 else status)
		return
	var index := SeedMountainCity.CivilWorks.index_survey(packet)
	var building: Dictionary = packet.buildings[0]
	var broken: Dictionary = index.foundations[building.placement_id].duplicate(false)
	broken.max_air_gap_q = 51
	_check(SeedPlinthBuilder.build_surveyed_plinth(building, broken, {}).rejected, "reject >25 mm gap")
	broken.max_air_gap_q = 0
	broken.bearing_sources = ["macro_fallback"]
	_check(SeedPlinthBuilder.build_surveyed_plinth(building, broken, {}).rejected, "reject macro terrain")
	_check(SeedPlinthBuilder.build_surveyed_plinth(building, {}, {}).rejected, "reject missing plan")
	broken = index.foundations[building.placement_id].duplicate(false)
	broken.collision_segments = broken.collision_segments.slice(1)
	_check(SeedPlinthBuilder.build_surveyed_plinth(building, broken, {}).rejected, "reject missing wall collision")
	var city := SeedMountainCity.build_v6_composition_patch(packet)
	root.add_child(city)
	await physics_frame
	await physics_frame
	var stats: Dictionary = city.get_meta("stats")
	var works: Dictionary = stats.civil_works
	var audit := SeedMountainCity.audit_city_bearings(city, world)
	_check(stats.skipped_rejected_plinths == 0, "rejected foundations " + str(stats.rejected_plinths))
	_check(stats.building_count == count and stats.plinth_count == count, "all buildings mounted")
	_check(audit.ok and audit.v6_block_verified == count and audit.plinth_verified == count,
		"live bearing failures " + str(audit.failures.slice(0, 5)))
	_check(works.errors.is_empty(), "civil works errors " + str(works.errors.slice(0, 5)))
	_check(works.entrance_count == count and works.stair_steps > 0, "every threshold joined to a street")
	_check(works.deck_count >= 1 and works.pier_count >= 2, "surveyed elevated crossing")
	var expected_roads := 0
	for road: Dictionary in packet.authored_roads:
		if road.id.begins_with("st_"):
			expected_roads += 1
	_check(works.frontage_count == expected_roads and expected_roads >= 13, "all frontages have collision")
	var space := root.world_3d.direct_space_state
	var hits := 0
	for b: Dictionary in packet.buildings:
		var c := Vector3(b.center_xz[0], b.floor_y_m, b.center_xz[1])
		var hit := space.intersect_ray(PhysicsRayQueryParameters3D.create(c + Vector3.UP * 0.05, c - Vector3.UP * 0.05))
		if not hit.is_empty() and absf(hit.position.y - c.y) <= 0.025 and hit.collider.get_parent().get_meta("placement_id", "") == b.placement_id:
			hits += 1
		else:
			_check(false, "no matching floor collider for " + str(b.placement_id))
	var deck := city.get_node_or_null("VaultedBridges/Bridge_e_guild_overlook_walk")
	var h3 := Vector3(-184.0, 58.0, -584.0)
	var deck_hit := space.intersect_ray(PhysicsRayQueryParameters3D.create(h3 + Vector3.UP, h3 - Vector3.UP))
	_check(deck != null and deck_hit.get("collider") == deck and absf(deck_hit.position.y - h3.y) < 0.025,
		"H3 on actual balcony collision")
	# The walk and the shopping lane share XZ. The undercroft stays open.
	var lane := Vector3(-191.0, 44.0, -582.5)
	var below := space.intersect_ray(PhysicsRayQueryParameters3D.create(lane + Vector3.UP * 6.0, lane))
	_check(below.get("collider") != deck, "no bridge backfill in the lane")
	var landings := 0
	for path: Dictionary in packet.entrance_approaches:
		var p := SeedPlinthBuilder.parse_xyz_point(path.pathXyz[0], false)
		var q := SeedPlinthBuilder.parse_xyz_point(path.pathXyz[1], false)
		var mid := p.lerp(q, 0.50)
		var query := PhysicsRayQueryParameters3D.create(mid + Vector3.UP * 0.04, mid - Vector3.UP * 0.04)
		var hit := space.intersect_ray(query)
		if not hit.is_empty() and path.placementId in hit.collider.get_meta("placement_ids", []):
			landings += 1
	_check(landings == count, "landing colliders %d / %d" % [landings, count])
	print("CIVIL_WORKS buildings=%d floors=%d plinths=%d entrances=%d landings=%d streets=%d piers=%d gap_mm=%.3f failures=%d" %
		[count, hits, audit.plinth_verified, works.entrance_count, landings, works.frontage_count, works.pier_count,
		1000.0 * audit.max_plinth_gap_m, failures])
	city.free()
	world.free()
	quit(1 if failures > 0 else 0)

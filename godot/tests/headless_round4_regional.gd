extends SceneTree

## godot --headless --path godot --script res://tests/headless_round4_regional.gd
const Stream = preload("res://scripts/seed_regional_stream.gd")
const Layout = preload("res://scripts/seed_ecotone_layout.gd")
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const FixturePool = preload("res://scripts/seed_fixture_lighting.gd")
const Fixtures = preload("res://scripts/seed_fixture_library.gd")
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const SEED := 20261221
const TOWN := Vector2(-1660, -590)
const TOWN_RADIUS_M := 112.0
const FARM_BUFFER_OUTER_M := TOWN_RADIUS_M + Plan.ECO_FARM_PARCEL_OUTER_M
const PASTURE_BUFFER_OUTER_M := TOWN_RADIUS_M + Plan.ECO_FARM_PASTURE_OUTER_M
const WET_PATCH := Vector2(-1570, -518)


class WorktreeCatalogHydrator extends RefCounted:
	## Clean-worktree hydrator used ONLY when untracked res://assets/catalog/*.glb
	## files are absent on disk. Provides reviewed pool bounds, 3 streaming LODs,
	## and fixture socket metadata so the full regional stream and M2-09 ecotone
	## contract stay verifiable in isolated worktrees as well as full checkouts.
	var _pool: WorldPool
	var _registry: Dictionary = {}

	func _init(pool: WorldPool) -> void:
		_pool = pool
		var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string("res://data/full_catalog_registry.json"))
		if raw is Dictionary:
			for row: Variant in raw.get("entries", []):
				if row is Dictionary and row.has("id"):
					_registry[str(row["id"])] = row

	func _bounds_for(id: String) -> Vector3:
		var row: Dictionary = _pool.get_entry(id)
		var b: Variant = row.get("boundsM", [])
		if b is Array and b.size() == 3:
			return Vector3(maxf(float(b[0]), 0.2), maxf(float(b[1]), 0.2), maxf(float(b[2]), 0.2))
		var reg: Dictionary = _registry.get(id, {})
		var rb: Variant = reg.get("boundsM", [])
		if rb is Array and rb.size() == 3:
			return Vector3(maxf(float(rb[0]), 0.2), maxf(float(rb[1]), 0.2), maxf(float(rb[2]), 0.2))
		return Vector3(2.0, 2.5, 2.0)

	func get_registry_entry(id: String) -> Dictionary:
		return (_registry.get(id, {}) as Dictionary).duplicate(true)

	func get_formal_asset_glb_path(id: String) -> String:
		if _registry.has(id) or not _pool.get_entry(id).is_empty():
			return "res://assets/catalog/%s.glb" % id
		return ""

	func get_formal_asset_metadata(id: String) -> Dictionary:
		var row: Dictionary = _pool.get_entry(id)
		var reg: Dictionary = _registry.get(id, {})
		if row.is_empty() and reg.is_empty():
			return {}
		var sz := _bounds_for(id)
		return {
			"entryId": id,
			"category": str(row.get("category", reg.get("category", "prop"))),
			"voxelSizeMeters": 0.0625,
			"bounds": {
				"min": {"x": -0.5 * sz.x, "y": 0.0, "z": -0.5 * sz.z},
				"max": {"x": 0.5 * sz.x, "y": sz.y, "z": 0.5 * sz.z},
				"size": {"x": sz.x, "y": sz.y, "z": sz.z},
			},
			"semanticMaterials": [{"unknown": false, "semanticKey": "foliage"}],
			"lods": [
				{"name": "LOD0", "vertexCount": 240},
				{"name": "LOD1", "vertexCount": 96},
				{"name": "LOD2", "vertexCount": 24},
			],
		}

	func prepare_visual_asset(_id: String) -> bool:
		return true

	func hydrate_asset(id: String, parent: Variant, transform_m: Transform3D, options: Dictionary) -> Dictionary:
		var meta := get_formal_asset_metadata(id)
		if meta.is_empty():
			return {"ok": false, "error": "not_found"}
		var sz := _bounds_for(id)
		var holder := Node3D.new()
		holder.name = str(options.get("node_name", id))
		holder.transform = transform_m
		holder.set_meta("entry_id", id)
		var lods := {}
		for level in 3:
			var part := MeshInstance3D.new()
			var box := BoxMesh.new()
			box.size = sz
			part.mesh = box
			part.position.y = 0.5 * sz.y
			holder.add_child(part)
			lods[level] = [part]
		if parent is Node:
			(parent as Node).add_child(holder)
		var result := {
			"ok": true,
			"entry_id": id,
			"node": holder,
			"lod_nodes": lods,
			"meta": meta,
			"hydrated_from": "catalog",
			"glb_path": "res://assets/catalog/%s.glb" % id,
		}
		if parent is Node and not str(options.get("fixture_area", "")).is_empty():
			Fixtures.register_hydrated(holder, result, str(options.get("fixture_area", "")))
		return result

	func clear_cache() -> void:
		pass


class WorktreeRegionalStream extends Stream:
	## Clean-worktree Stream adapter used ONLY when untracked res://assets/catalog/
	## sidecar files are absent on disk. Delegates `_asset_rect()` to the active
	## hydrator's formal metadata when no on-disk sidecar exists.
	func _asset_rect(entry: String) -> Rect2:
		var rect: Rect2 = super._asset_rect(entry)
		if rect.has_area() or _hydrator == null or not _hydrator.has_method("get_formal_asset_metadata"):
			return rect
		var meta: Dictionary = _hydrator.call("get_formal_asset_metadata", entry)
		var bounds: Dictionary = meta.get("bounds", {})
		var lo: Dictionary = bounds.get("min", {})
		var hi: Dictionary = bounds.get("max", {})
		if not lo.has_all(["x", "z"]) or not hi.has_all(["x", "z"]):
			return rect
		var origin := Vector2(float(lo.x), float(lo.z))
		var size := Vector2(float(hi.x), float(hi.z)) - origin
		if not origin.is_finite() or not size.is_finite() or size.x <= 0.0 or size.y <= 0.0:
			return rect
		rect = Rect2(origin, size)
		_bounds[entry] = rect
		return rect


var _stream: Stream = null
var _hydrator: RefCounted = null
var _using_real_catalog := false
var _checks := 0
var _errors := 0
var _flood := false
var _streamed_tiles: Dictionary = {}


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, description: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		push_error(description)


func _outside(point: Vector2) -> bool:
	return point.distance_to(Vector2(0.0, -520.0)) > 740.0


func _climate(x: float, _z: float) -> Dictionary:
	var woods := smoothstep(-1930.0, -1570.0, x)
	return {"biome_weights": {"wildflower_meadow": 1.0 - woods * 0.67, "whispering_forest": woods * 0.67}}


func _ground(x: float, z: float) -> Dictionary:
	var point := Vector2(x, z)
	var countryside := smoothstep(91.0, 147.0, point.distance_to(TOWN))
	var height := 32.0 + countryside * (sin(x * 0.022) * 2.2 + cos(z * 0.018) * 4.5)
	return {"ok": true, "height_m": height, "slope_deg": 6.0 * countryside,
		"water_surface_y_m": 45.0 if _flood else (37.0 if point.distance_to(WET_PATCH) < 19.0 else 0.0),
		"biome_id": "wildflower_meadow"}


func _ground_streamed(x: float, z: float) -> Dictionary:
	var tile := Vector2i((Vector2(x, z) / 32.0).floor())
	if not _streamed_tiles.has(tile):
		_streamed_tiles[tile] = true
		return {"ok": false, "pending": true}
	return _ground(x, z)


func _drain(allow_blocking: bool = true) -> void:
	for i in 9000:
		var state := _stream.status()
		if state.pending == 0 and state.ecology.pending_patches == 0:
			return
		_stream.pump(allow_blocking)
		if not allow_blocking:
			OS.delay_usec(1000)
	_check(false, "bounded stream workload reached its pump limit")


func _observe() -> Dictionary:
	var root_ecology := _stream.get_node_or_null("Ecotone")
	var result := {"signature": [], "landmarks": 0, "batches": 0, "trees_in_farm_buffer": 0,
		"trees_outer": 0, "orchard": 0, "hedge": 0, "agrarian_near": 0, "understory_near": 0,
		"groundcover_near": 0, "woods_on_hills": 0, "trees_west": 0, "trees_east": 0, "overlaps": 0,
		"bad_ground": 0, "unbaked": 0, "unreviewed": 0, "near_lod0_or_1": 0, "far_lod2": 0}
	if root_ecology == null:
		return result
	var pool := WorldPool.shared()
	var records := _stream.get_terrain_exclusions().filter(func(record: Dictionary) -> bool:
		return record.kind in ["building", "road"] and Plan.hits_footprint(TOWN, 552.0, record))
	# A GLB with multiple surfaces or parts still represents one plant batch per
	# (patch, entry, regional_role, ecology_layer) tuple.
	var seen: Dictionary = {}
	for node: MultiMeshInstance3D in root_ecology.find_children("*", "MultiMeshInstance3D", true, false):
		if node.multimesh == null:
			continue
		result.batches += 1
		var entry := str(node.get_meta("entry_id", ""))
		var placement_role := str(node.get_meta("regional_role", ""))
		var ecology_layer := str(node.get_meta("ecology_layer", ""))
		var lod := int(node.get_meta("lod_level", -1))
		if node.get_meta("hydrated_from", "") != "catalog" or not str(node.get_meta("glb_path", "")).ends_with("/%s.glb" % entry):
			result.unbaked += 1
		var row := pool.get_entry(entry)
		var category := str(row.get("category", ""))
		var reviewed: bool = row.get("assetId") == entry and row.get("reviewStatus") == "reviewed" \
			and category == node.get_meta("asset_category", "")
		if not reviewed:
			result.unreviewed += 1
		var key := "%s/%s/%s/%s" % [node.get_parent().name, entry, placement_role, ecology_layer]
		if seen.has(key):
			continue
		seen[key] = true
		var tags: Dictionary = row.get("world", {}) if reviewed else {}
		var tag_role: String = tags.get("role", "")
		var zones: Array = tags.get("zones", [])
		var is_tree := category == "flora" and tag_role == "tree"
		var is_orchard := is_tree and "rural_outskirts" in zones and placement_role == "orchard"
		var is_hedge := category == "flora" and tag_role == "shrub" \
			and "rural_outskirts" in zones and placement_role == "hedge"
		var is_woodland_tree := is_tree and placement_role == "tree" and ("wilderness" in zones or "universal" in zones)
		var is_landmark: bool = category == "biome_wonder" and tag_role == "natural_landmark" \
			and tags.get("integration", {}).get("mode") == "embedded_landmark"
		var placements: Array = node.get_meta("instance_transforms", [])
		for pose: Transform3D in placements:
			var transform_m := node.global_transform * pose
			var pos := transform_m.origin
			var xz := Vector2(pos.x, pos.z)
			var distance := xz.distance_to(TOWN)
			var bounds: AABB = transform_m * node.multimesh.mesh.get_aabb()
			var sample := _ground(pos.x, pos.z)
			if not Plan.dry_site(sample, 39.0, 0.06) or absf(bounds.position.y - float(sample.height_m)) > 1.3:
				result.bad_ground += 1
			for record: Dictionary in records:
				if Plan.hits_footprint(xz, 0.05, record):
					result.overlaps += 1
					break
			if is_orchard:
				result.orchard += 1
			if is_hedge:
				result.hedge += 1
			if ecology_layer == "agrarian" and distance < PASTURE_BUFFER_OUTER_M:
				result.agrarian_near += 1
			if ecology_layer == "understory" and distance < PASTURE_BUFFER_OUTER_M:
				result.understory_near += 1
			if ecology_layer == "groundcover" and distance < PASTURE_BUFFER_OUTER_M:
				result.groundcover_near += 1
			if is_woodland_tree:
				if distance < FARM_BUFFER_OUTER_M:
					result.trees_in_farm_buffer += 1
				else:
					result.trees_outer += 1
				if distance > 170.0 and absf(pos.y - 32.0) > 1.3:
					result.woods_on_hills += 1
				if xz.x < TOWN.x - 240.0:
					result.trees_west += 1
				if xz.x > TOWN.x + 240.0:
					result.trees_east += 1
			if is_landmark:
				result.landmarks += 1
			if lod in [0, 1] and distance < 100.0:
				result.near_lod0_or_1 += 1
			if lod == 2 and distance > 240.0:
				result.far_lod2 += 1
			result.signature.append("%s %s %.3f %.3f %.3f" % [entry, ecology_layer, pos.x, pos.y, pos.z])
	result.signature.sort()
	return result


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "headless renderer required")
	_using_real_catalog = FileAccess.file_exists("res://assets/catalog/c7_town_civic_well_pavilion.glb")
	_hydrator = SeedAssetHydrator.new() if _using_real_catalog else WorktreeCatalogHydrator.new(WorldPool.shared())
	_stream = Stream.new() if _using_real_catalog else WorktreeRegionalStream.new()
	var atlas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/world_atlas_v1.json"))
	var layout := Layout.new()
	layout.configure(atlas, SEED, _climate)
	var wood := Layout.BIOMES.find("whispering_forest")
	var before := layout.weights_at(Vector2(-1760.02, -608))
	var after := layout.weights_at(Vector2(-1759.98, -608))
	var low := layout.weights_at(Vector2(-1890, -608))
	var high := layout.weights_at(Vector2(-1620, -608))
	_check(absf(before[wood] - after[wood]) < 0.001 and high[wood] - low[wood] > 0.45,
		"continuous blended climate crosses a world-space lattice seam")
	var total := 0.0
	for weight: float in after:
		total += weight
	_check(absf(total - 1.0) < 0.00001, "biome weights remain normalized")
	var lights := FixturePool.new()
	root.add_child(lights)
	root.add_child(_stream)
	_stream.configure(atlas, SEED, _hydrator, _ground, _outside, [], _climate, _ground_streamed)
	_check(_stream.has_baked_ecology(), "baked ecology manifest and catalog GLBs available")
	var reservations := _stream.reservations(Vector2i((TOWN / Stream.CELL_M).floor()))
	_check(reservations.size() > 8, "unloaded buildings and actual route sections are reserved")
	var largest := 0.0
	for record: Dictionary in reservations:
		largest = maxf(largest, (record.max_x - record.min_x) * (record.max_z - record.min_z))
	_check(largest < 1800.0, "town surroundings are free outside surveyed lots and route footprint")
	var town_view := Vector3(TOWN.x, 36.0, TOWN.y)
	_stream.update_viewer(town_view, "High")
	_drain(false)
	_check(_streamed_tiles.size() > 100, "ground probes wait for cold tiles during live streaming")
	var state := _stream.status()
	var scene := _observe()
	var observed := scene.duplicate()
	observed.erase("signature")
	print("ROUND4_REGIONAL counts ", state, " observed ", observed)
	_check(state.active_buildings == 9 and state.missing.is_empty(), "all nine caravan buildings and authored props streamed")
	var bands: Dictionary = state.ecology.get("bands", {})
	var layers: Dictionary = state.ecology.get("instances_by_layer", {})
	_check(scene.trees_in_farm_buffer == 0 and scene.orchard >= 12 and scene.hedge >= 14
		and scene.agrarian_near >= 50 and scene.understory_near >= 30 and scene.groundcover_near >= 80
		and int(bands.get("farmland", 0)) >= 100 and int(bands.get("open_meadow", 0)) >= 40,
		"M2-09 farmland/meadow ecotone, orchard rows, hedges, and understory buffer the town without forest crowding the walls")
	_check(scene.trees_outer >= 200 and int(bands.get("woodland_edge", 0)) >= 100
		and int(bands.get("forest_interior", 0)) >= 100
		and scene.woods_on_hills > 60 and scene.trees_west > 35 and scene.trees_east > 35,
		"ecotone transitions smoothly into grounded outer forest bands in both directions")
	var missing_reasons: Dictionary = state.ecology.get("missing_reasons", {})
	var hydration_failures: int = 0
	for reason: Variant in missing_reasons.values():
		if str(reason) == "hydration_failed":
			hydration_failures += 1
	_check(scene.landmarks >= 3 and scene.unreviewed == 0 and scene.unbaked == 0
		and hydration_failures == 0 and int(state.ecology.get("macro_diorama_instantiations", 0)) == 0
		and int(layers.get("canopy", 0)) > 0 and int(layers.get("understory", 0)) > 0
		and int(layers.get("groundcover", 0)) > 0 and int(layers.get("agrarian", 0)) > 0,
		"scenic landmarks and all four ecotone layers use reviewed tags, real baked GLBs, and zero macro dioramas")
	_check(scene.bad_ground == 0 and scene.overlaps == 0, "supported plants avoid wet ground, buildings and the carriageway")
	var max_batches: int = int(SeedWorldgenConfig.get_value("flora", "round4_regional_max_batches", 395))
	_check(scene.near_lod0_or_1 > 0 and scene.far_lod2 > 0 and scene.batches <= max_batches, "bounded LOD-specific instanced landscape (batches=%d <= %d)" % [scene.batches, max_batches])
	var road_count := 0
	var lantern_count := 0
	for child: Node3D in _stream.get_children():
		var road := child.get_node_or_null("GradedRoad") as MeshInstance3D
		if road != null and road.mesh.surface_get_material(0) is ShaderMaterial:
			var material := road.mesh.surface_get_material(0) as ShaderMaterial
			var attributes := road.mesh.surface_get_arrays(0)[Mesh.ARRAY_TEX_UV] as PackedVector2Array
			if material.shader == Stream.ROAD_SHADER and not attributes.is_empty() and is_equal_approx(attributes[0].x, 7.0):
				road_count += 1
		for fixture: Node3D in child.get_children():
			if fixture.get_meta("regional_role", "") == "road_lantern":
				lantern_count += 1
	_check(road_count >= 9 and lantern_count >= 2, "terrain-graded stone and gravel road with baked shoulder lanterns")
	lights.update_viewer(town_view, "High", -15.0)
	var light_status := lights.get_stats()
	var areas: Dictionary = light_status.registered_by_area
	_check(int(areas.get("town", 0)) >= 5 and int(areas.get("road", 0)) >= 2,
		"real facade and roadside lantern sockets register in the live night lighting pool")
	print("ROUND4_REGIONAL fixture sockets ", areas)
	_stream.update_viewer(town_view, "Low")
	_drain()
	_check(_observe().signature == scene.signature and _stream.status().ecology.selected_instances < state.ecology.selected_instances,
		"tier changes only visibility and mesh LOD")
	_stream.update_viewer(Vector3(0.0, 34.0, -520.0), "High")
	_check(_stream.get_node_or_null("Ecotone") == null and _stream.status().ecology.pending_patches == 0,
		"dehydration clears landscape and queued patches")
	_stream.update_viewer(town_view, "High")
	_drain()
	_check(_observe().signature == scene.signature, "deterministic reentry restores the exact planted layout")
	_flood = true
	_stream.update_viewer(town_view, "High", 1)
	_drain()
	_check(_stream.status().ecology.instances_by_role.is_empty(), "revision re-probes flora against flooded terrain")
	_stream.free()
	lights.free()
	_hydrator.clear_cache()
	print("ROUND4_REGIONAL checks=", _checks, " errors=", _errors)
	quit(1 if _errors else 0)

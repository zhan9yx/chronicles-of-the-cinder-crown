extends SceneTree

const Stream = preload("res://scripts/seed_regional_stream.gd")
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const Habitat = preload("res://scripts/seed_round5_habitat.gd")
const MicroLandscape = preload("res://scripts/seed_micro_landscape_runtime.gd")
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const ATLAS = preload("res://data/world_atlas_v1.json")
const RELIEF = preload("res://data/capital_relief_v05.json")
const CULVERT := "mc_wild_wooden_footbridge_culvert"
const ASH_SNAG := "c10_dsv_ash_charred_snag_trunk"
const SEED := 20261221
const TOWN := Vector3(-1660.0, 35.0, -590.0)
const BASALT := Vector3(-2660.0, 35.0, -2320.0)
const ROUND4_MEADOW_HIGH_TRIANGLES := 5877978
const ROUND4_MEADOW_LOW_TRIANGLES := 4163634

var _stream := Stream.new()
var _hydrator := SeedAssetHydrator.new()
var _authored_entries: Dictionary
var _asset_pool: WorldPool
var _bridge_center := Vector2.INF
var _bridge_axis := Vector2.RIGHT
var _channel := true
var _cold_tiles: Dictionary = {}
var _blocking_probes := 0
var _checks := 0
var _errors := 0


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, description: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		push_error(description)


func _outside(point: Vector2) -> bool:
	return point.distance_to(Vector2(0.0, -520.0)) > 740.0


func _climate(x: float, z: float) -> Dictionary:
	if z < -1600.0:
		return {"biome_weights": {"basalt_gorge": 0.64, "terracotta_canyon": 0.36}}
	var woods := smoothstep(-1930.0, -1570.0, x)
	return {"biome_weights": {"wildflower_meadow": 1.0 - woods * 0.67, "whispering_forest": woods * 0.67}}


func _ground(x: float, z: float) -> Dictionary:
	_blocking_probes += 1
	return _terrain(x, z)


func _ground_streamed(x: float, z: float) -> Dictionary:
	var tile := Vector2i((Vector2(x, z) / 32.0).floor())
	if not _cold_tiles.has(tile):
		_cold_tiles[tile] = true
		return {"ok": false, "pending": true}
	return _terrain(x, z)


func _terrain(x: float, z: float) -> Dictionary:
	var point := Vector2(x, z)
	var distance := point.distance_to(Vector2(TOWN.x, TOWN.z))
	var height := 32.0 + smoothstep(91.0, 147.0, distance) * (sin(x * 0.022) * 2.2 + cos(z * 0.018) * 4.5)
	var water := 0.0
	if _channel and point.distance_squared_to(_bridge_center) < 9.0 and absf((point - _bridge_center).dot(_bridge_axis)) < 0.50:
		height -= 1.0
		water = 31.2
	return {"ok": true, "height_m": height, "slope_deg": 6.0 * smoothstep(91.0, 147.0, distance),
		"water_surface_y_m": water, "biome_id": "wildflower_meadow" if z >= -1600.0 else "basalt_gorge"}


func _settle(point: Vector3, tier: String, revision: int = 0) -> void:
	_stream.update_viewer(point, tier, revision)
	for i in 7000:
		var state := _stream.status()
		if state.pending == 0 and state.ecology.pending_patches == 0:
			return
		_stream.pump()
	_check(false, "stream did not drain at %s" % point)


func _observe() -> Dictionary:
	var ecology := _stream.get_node_or_null("Ecotone")
	var result := {"ids": {}, "flora": {}, "rock_biomes": {}, "signature": PackedStringArray(),
		"draws": 0, "triangles": 0, "overlaps": 0, "bad_ground": 0}
	if ecology == null:
		return result
	var footprints := _stream.get_terrain_exclusions().filter(func(record: Dictionary) -> bool:
		return record.kind in ["building", "road", "river", "fixture", "town_lot"])
	for node: MultiMeshInstance3D in ecology.find_children("*", "MultiMeshInstance3D", true, false):
		var id: String = node.get_meta("entry_id", "")
		var poses: Array = node.get_meta("instance_transforms")
		var mm: MultiMesh = node.multimesh
		var count := mm.visible_instance_count if mm.visible_instance_count >= 0 else mm.instance_count
		result.signature.append("%s/%s %s" % [node.get_parent().name, id, poses])
		if count <= 0:
			continue
		var mesh: ArrayMesh = mm.mesh
		for surface in mesh.get_surface_count():
			if mesh.surface_get_primitive_type(surface) != Mesh.PRIMITIVE_TRIANGLES:
				continue
			var indices := mesh.surface_get_array_index_len(surface)
			var vertices := mesh.surface_get_array_len(surface)
			@warning_ignore("integer_division")
			result.triangles += (indices if indices > 0 else vertices) / 3 * count
			result.draws += 1
		var row := _asset_pool.get_entry(id)
		var category: String = row.get("category", "")
		var tags: Dictionary = row.get("world", {})
		var placement: Dictionary = tags.get("placement", {})
		var reviewed: bool = row.get("assetId") == id and row.get("reviewStatus") == "reviewed" \
			and category == node.get_meta("asset_category", "") \
			and placement.get("surface") == "ground" and placement.get("alignment") == "upright"
		_check(reviewed, "visible instance has reviewed ground placement tags %s" % id)
		var path := _hydrator.get_formal_asset_glb_path(id)
		var baked: bool = not path.is_empty() and node.get_meta("hydrated_from", "") == "catalog" \
			and node.get_meta("glb_path", "") == path
		_check(baked, "visible instance uses the exact baked asset %s" % id)
		if not reviewed or not baked:
			continue
		result.ids[id] = true
		if category == "flora":
			result.flora[id] = tags
		var integration: Dictionary = tags.integration
		if category == "biome_wonder" and tags.role == "natural_landmark" \
				and integration.mode == "embedded_landmark" and integration.baseProfile == "rock":
			for biome: String in tags.biomes:
				result.rock_biomes[biome] = true
		var radius := 0.05
		if category == "biome_wonder":
			var bounds: Dictionary = _hydrator.get_formal_asset_metadata(id).get("bounds", {})
			var minimum: Dictionary = bounds.get("min", {})
			var maximum: Dictionary = bounds.get("max", {})
			var x := maxf(absf(float(minimum.get("x", NAN))), absf(float(maximum.get("x", NAN))))
			var z := maxf(absf(float(minimum.get("z", NAN))), absf(float(maximum.get("z", NAN))))
			radius = Vector2(x, z).length()
			_check(is_finite(radius) and radius > 0.0, "landmark has measured support bounds %s" % id)
		var mesh_bounds := mesh.get_aabb()
		for i in count:
			var pose: Transform3D = node.global_transform * poses[i]
			var origin := Vector2(pose.origin.x, pose.origin.z)
			var sample := _terrain(origin.x, origin.y)
			var bottom: AABB = pose * mesh_bounds
			if not Plan.dry_site(sample, 39.0, 0.06) or absf(bottom.position.y - float(sample.height_m)) > 1.3:
				result.bad_ground += 1
			var margin := radius * pose.basis.get_scale().x if category == "biome_wonder" else radius
			for record: Dictionary in footprints:
				if Plan.hits_footprint(origin, margin, record):
					result.overlaps += 1
					break
	result.signature.sort()
	return result


func _round5_props() -> Dictionary:
	var props := {}
	for node: Node3D in _stream.find_children("*", "Node3D", true, false):
		var id: String = node.get_meta("entry_id", "")
		if not _authored_entries.has(id) or not node.has_meta("regional_role") or node is MultiMeshInstance3D:
			continue
		_check(node.get_meta("hydrated_from") == "catalog" and str(node.get_meta("glb_path")).ends_with("/%s.glb" % id),
			"mounted prop uses the exact baked asset %s" % id)
		props[id] = node
	return props


func _check_bridge(node: Node3D) -> void:
	var shapes := node.find_children("*", "CollisionShape3D", true, false)
	_check(not shapes.is_empty(), "surveyed culvert mounts solid collision")
	for shape: CollisionShape3D in shapes:
		_check(shape.shape is ConcavePolygonShape3D and str(shape.get_path()).contains("LOD0"),
			"culvert collision follows the deck and abutments and leaves an open channel")


func _check_async_reservations() -> void:
	var cell := Vector2i.ZERO
	for y in range(-36, -28):
		for x in range(-42, -36):
			var candidate := Vector2i(x, y)
			var center := (Vector2(candidate) + Vector2.ONE * 0.5) * Stream.CELL_M
			if Plan.is_cluster_cell(candidate, SEED) and not _stream._near_road(center, 23.0) \
					and not _stream._near_site(center, 24.0):
				cell = candidate
	if cell == Vector2i.ZERO:
		_check(false, "fixture has a cold wilderness scene candidate")
		return
	var center := (Vector2(cell) + Vector2.ONE * 0.5) * Stream.CELL_M
	var before := _blocking_probes
	_stream.update_viewer(Vector3(center.x, 34.0, center.y), "High")
	_check(_blocking_probes == before and not _stream._wild_cells.is_empty(), "viewer queues wild cells without blocking on terrain")
	_check(_stream.reservations_streamed(cell).pending, "live reservations wait for cold support")
	var reservations := _stream.reservations_streamed(cell)
	for i in 9:
		if not reservations.pending:
			break
		reservations = _stream.reservations_streamed(cell)
	_check(not reservations.pending and _blocking_probes == before, "retried reservations only consume streamed support")


func _check_scatter_ownership() -> void:
	var landscape := MicroLandscape.new()
	var stage := Node3D.new()
	root.add_child(stage)
	var result := landscape.attach_to_world(stage, SEED, _hydrator, [], {"scatter_count": 72})
	_check(result.get("ok", false) and result.get("scatter_total_count", 0) == 72, "72 legacy scatter records generated")
	var saved := landscape.serialize_state_json()
	var digest := landscape.get_state_digest()
	var scatter := landscape.get_node("BiomeCatalogScatter") as Node3D
	_check(scatter.visible and scatter.process_mode == Node.PROCESS_MODE_INHERIT, "v0.2 draws and processes its original scatter")
	var enabled := landscape.configure_habitat_v5(SEED, JSON.stringify(RELIEF.data), _hydrator)
	_check(enabled.get("ok", false) and not scatter.visible and scatter.process_mode == Node.PROCESS_MODE_DISABLED,
		"native habitat removes legacy scatter render and physics together")
	_check(landscape.serialize_state_json() == saved and landscape.get_state_digest() == digest,
		"native ownership keeps serialized legacy records and digest unchanged")
	var batches := scatter.find_children("*", "MultiMeshInstance3D", true, false)
	_check(not batches.is_empty(), "native ownership keeps the original scatter batches")
	for batch: MultiMeshInstance3D in batches:
		_check(batch.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF and not batch.is_visible_in_tree(),
			"legacy scatter batches remain hidden and shadow-free")
	var restored := landscape.restore_state_json(saved, stage, _hydrator)
	scatter = landscape.get_node("BiomeCatalogScatter") as Node3D
	_check(restored.get("ok", false) and restored.get("scatter_total_count", 0) == 72 \
		and landscape.get_state_digest() == digest and scatter.visible and scatter.process_mode == Node.PROCESS_MODE_INHERIT,
		"v0.2 restoration reactivates all legacy scatter records")
	stage.free()


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "headless renderer required")
	var catalog := Habitat.catalog(_hydrator)
	_authored_entries = catalog.entries
	_check(_authored_entries.size() == 15 and catalog.missing.is_empty(), "all 15 strict catalog assets: %s" % str(catalog.missing))
	_asset_pool = WorldPool.shared()
	root.add_child(_stream)
	_stream.configure(ATLAS.data, SEED, _hydrator, _ground, _outside, [], _climate, _ground_streamed)
	_check_async_reservations()
	for lot: Dictionary in _stream._site_lots["town_caravan_crossing"]:
		if lot.entry == CULVERT:
			_bridge_center = lot.point
			_bridge_axis = Vector2.RIGHT.rotated(-lot.yaw)
	_check(_bridge_center.is_finite(), "surveyed culvert lot in Caravan Crossing")
	_settle(TOWN, "High")
	var town := _observe()
	var props := _round5_props()
	for id: String in ["mc_wild_dry_stone_meadow_wall", "mc_wild_split_rail_pasture_fence",
			"mc_wild_meadow_wildflower_hedgerow", "mc_wild_stacked_cordwood_shelter", "mc_wild_hay_wain_roadside_cart", CULVERT]:
		_check(props.has(id), "Caravan Crossing mounts %s" % id)
	if props.has(CULVERT):
		_check_bridge(props[CULVERT])
	_check(town.flora.size() >= 2 and town.overlaps == 0 and town.bad_ground == 0,
		"town has distinct grounded catalog flora and clear footprints (overlaps=%d, bad_ground=%d)" % [town.overlaps, town.bad_ground])
	_settle(TOWN, "Low")
	var low := _observe()
	_check(low.triangles < town.triangles and low.draws <= town.draws, "Low reduces real triangles within the same layout")
	_check(town.triangles <= ROUND4_MEADOW_HIGH_TRIANGLES and low.triangles <= ROUND4_MEADOW_LOW_TRIANGLES,
		"same meadow fixture stays within the measured Round 4 triangle counts")
	_settle(BASALT, "High")
	var basalt := _observe()
	var ash: Dictionary = basalt.flora.get(ASH_SNAG, {})
	var volcanic := _asset_pool.canonical_biome("basalt_gorge")
	var canyon := _asset_pool.canonical_biome("terracotta_canyon")
	_check(basalt.ids.size() >= 3 and ash.get("role") == "tree" and volcanic in ash.get("biomes", []) \
		and ash.get("integration", {}).get("baseProfile") == "root" \
		and basalt.rock_biomes.has(volcanic) and basalt.rock_biomes.has(canyon) \
		and basalt.overlaps == 0 and basalt.bad_ground == 0,
		"basalt and canyon have the grounded ash snag and reviewed rock landmarks (overlaps=%d, bad_ground=%d)" % [basalt.overlaps, basalt.bad_ground])
	_settle(TOWN, "High")
	_check(_observe().signature == town.signature and _round5_props().has(CULVERT), "deterministic unload and reentry")
	_channel = false
	_settle(TOWN, "High", 1)
	var flat_town := _stream.status()
	_check(not _round5_props().has(CULVERT) and flat_town.crossings_without_bearing == 1 and flat_town.rejected == 0,
		"flat ground removes the optional crossing and records the unavailable bearing")
	for marker: Dictionary in [
		{"id": "mc_wild_crossroads_notice_board_lamp", "focus": Vector3(-1163.0, 34.0, -650.6)},
		{"id": "mc_wild_wayside_timber_mile_shrine", "focus": Vector3(-1981.562, 34.0, -617.5625)},
	]:
		_settle(marker.focus, "High", 1)
		_check(_round5_props().has(marker.id), "surveyed route mounts %s" % marker.id)
	_check(town.draws < 300 and basalt.draws < 300, "exterior instancing retains the existing draw ceiling")
	print("ROUND5_HABITAT meadow=%s basalt=%s props=%s draws=%d/%d triangles=%d/%d/%d" % [
		town.ids.keys(), basalt.ids.keys(), props.keys(), town.draws, basalt.draws, town.triangles, low.triangles, basalt.triangles])
	_stream.free()
	_check_scatter_ownership()
	_hydrator.clear_cache()
	print("ROUND5_HABITAT checks=%d errors=%d" % [_checks, _errors])
	quit(1 if _errors else 0)

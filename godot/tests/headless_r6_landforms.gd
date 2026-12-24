extends SceneTree

const SEED := 202604
const RELIEF_PLAN := "res://data/capital_relief_v05.json"
const ATLAS_PLAN := "res://data/world_atlas_v1.json"
const FAMILIES := ["impact", "volcanic", "erosion", "karst", "glacial", "coastal", "hydrothermal"]
const CAVE_FLOOR := 1 << 14

var failed := false


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, message: String) -> void:
	if not condition:
		failed = true
		printerr("FAIL R6 landforms: ", message)


func _run() -> void:
	if not ClassDB.class_exists(&"SeedWorldGenNode"):
		printerr("FAIL R6 landforms: SeedWorldGenNode is unavailable")
		quit(1)
		return
	var gen := ClassDB.instantiate(&"SeedWorldGenNode") as Node
	root.add_child(gen)
	if not gen.has_method("get_landforms_r6"):
		printerr("FAIL R6 landforms: the loaded terrain extension has no Round 6 bindings")
		gen.free()
		quit(1)
		return
	var plan := FileAccess.get_file_as_string(RELIEF_PLAN)
	var config: Dictionary = gen.call("configure_relief_v5", SEED, plan, {"worker_threads": 1, "landforms_r6": true})
	if not bool(config.get("ok", false)):
		printerr("FAIL R6 landforms: ", config)
		quit(1)
		return
	_check(config.landforms_r6 and config.revision.terrain_plan_digest != config.legacy_terrain_plan_digest,
		"enabled landforms have a distinct terrain plan digest")

	var atlas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(ATLAS_PLAN))
	var b: Array = atlas.bounds
	var world_bounds := Rect2(b[0], b[1], b[2] - b[0], b[3] - b[1])
	var registry: Dictionary = gen.call("get_landforms_r6", world_bounds)
	_check(bool(registry.get("ok", false)) and int(registry.get("version", 0)) > 0, "active surveyed world field")
	var families := {}
	var instances: Array = registry.get("instances", [])
	for instance: Dictionary in instances:
		var family: String = instance.generator
		if not families.has(family):
			families[family] = []
		families[family].append(instance)
		_check(float(instance.diameter_m) >= 30.0 and float(instance.diameter_m) <= 1500.0,
			"world-scale footprint for " + str(instance.id))
	var witnesses := {}
	for family: String in FAMILIES:
		var forms: Array = families.get(family, [])
		var witness := _find_relief_witness(gen, forms)
		_check(not witness.is_empty(), family + " changes the surveyed terrain")
		if not witness.is_empty():
			witnesses[family] = witness
	var pilot: Vector2 = Vector2(atlas.sites[0].x, atlas.sites[0].z)
	var protected_sample: Dictionary = gen.call("sample_relief_terrain_r6", pilot.x, pilot.y)
	_check(protected_sample.ok and not protected_sample.present, "protected pilot capital has no landform cut")

	if witnesses.has("volcanic"):
		_check_render_and_bearing(gen, plan, witnesses.volcanic)
	if witnesses.has("impact"):
		_check_watershed(gen, witnesses.impact)
	_check_inland_depression(gen, instances)
	await _check_cave(gen, families.get("karst", []))

	var legacy: Dictionary = gen.call("configure_relief_v5", SEED, plan, {"worker_threads": 1, "landforms_r6": false})
	_check(legacy.ok and not legacy.landforms_r6 and legacy.revision.terrain_plan_digest == config.legacy_terrain_plan_digest,
		"an older checkpoint can use the original terrain plan")
	var disabled: Dictionary = gen.call("get_landforms_r6", world_bounds)
	_check(not disabled.ok, "legacy terrain excludes engine landforms")
	gen.free()
	if not failed:
		print("PASS R6 landforms: ", instances.size(), " surveyed forms across seven families, native terrain, cave and drainage")
	quit(1 if failed else 0)


func _find_relief_witness(gen: Node, forms: Array) -> Dictionary:
	for form: Dictionary in forms:
		var center: Vector2 = form.center_xz
		var stride: float = float(form.diameter_m) / 12.0
		var best := {}
		var largest_delta: float = 1.0
		for iz: int in range(-4, 5):
			for ix: int in range(-4, 5):
				var p := (center + Vector2(ix, iz) * stride).floor() + Vector2(0.5, 0.5)
				var sample: Dictionary = gen.call("sample_relief_terrain_r6", p.x, p.y)
				var delta := absf(float(sample.get("height_delta_m", 0.0)))
				if sample.get("instance_id", "") == form.id and delta > largest_delta:
					best = sample
					best["xz"] = p
					largest_delta = delta
		if not best.is_empty():
			return best
	return {}


func _check_render_and_bearing(gen: Node, plan: String, witness: Dictionary) -> void:
	var p: Vector2 = witness.xz
	var tile := Vector2i(floori(p.x / 32.0), floori(p.y / 32.0))
	var near: Dictionary = gen.call("build_relief_tile_sync", tile.x, tile.y, 1)
	_check(near.ok and near.triangle_count > 0 and near.collider_triangle_count > 0, "Rust landform tile carries render and collision triangles")
	var support: Dictionary = gen.call("sample_support_v5", p.x, float(witness.height_m) + 100.0, p.y, 250.0, 1.0)
	_check(support.found and absf(float(support.y_m) - float(witness.height_m)) < 16.0,
		"authoritative bearing follows the modified terrain with hydrology and quantization")

	var camera := Vector3(p.x, float(witness.height_m) + 100.0, p.y)
	var ring: Dictionary = gen.call("build_relief_horizon", 1, camera, {
		"inner_radius_m": 0.0, "outer_radius_m": 128.0, "trim_city_sightline": false, "include_skirts": false,
	})
	_check(ring.ok and ring.triangle_count > 0 and ring.collider_triangle_count == 0, "Rust distant landform ring is visual only")
	var native_height_witness := false
	for v: Vector3 in ring.positions:
		if Vector2(v.x, v.z).distance_to(p) > 30.0:
			continue
		var expected: Dictionary = gen.call("sample_relief_terrain_r6", v.x, v.z)
		if expected.get("instance_id", "") == witness.instance_id and absf(float(expected.height_delta_m)) > 2.0:
			if absf(v.y - float(expected.height_m)) < 0.002:
				native_height_witness = true
				break
	_check(native_height_witness, "a native horizon vertex matches the same modified world column")

	var horizon := Horizon.new()
	root.add_child(horizon)
	var configured := horizon.configure_relief_v5(JSON.parse_string(plan), gen)
	var sample := horizon.sample_horizon_height(p.x, p.y)
	_check(configured.landforms_r6 and sample.landform_id == witness.instance_id
		and is_equal_approx(sample.height_m, witness.height_m), "Horizon reports the native source")
	horizon.free()


func _check_watershed(gen: Node, witness: Dictionary) -> void:
	var p: Vector2 = witness.xz
	var drain: Dictionary = gen.call("sample_landform_r6", p.x, p.y)
	var cell: Vector2 = drain.get("watershed_xz", Vector2.INF)
	_check(cell.is_finite(), "solved watershed cell")
	if not cell.is_finite():
		return
	var field: Dictionary = gen.call("sample_relief_terrain_r6", cell.x, cell.y)
	_check(field.present and absf(float(field.height_delta_m)) > 1.0, "watershed location intersects the terrain cut")
	_check(is_equal_approx(float(drain.watershed_height_m), float(field.height_m)),
		"drainage starts from the same landform-modified elevation")
	_check(float(drain.upstream_area_m2) > 0.0 and float(drain.watershed_carved_height_m) <= float(drain.watershed_filled_height_m),
		"drainage computes actual accumulation and channel incision")


func _check_inland_depression(gen: Node, forms: Array) -> void:
	# Probe the same 8 m lattice used by the basin solver, including cuts below sea level.
	for form: Dictionary in forms:
		if form.generator == "coastal":
			continue
		var center: Vector2 = form.center_xz
		var stride: float = float(form.diameter_m) / 18.0
		for iz: int in range(-7, 8):
			for ix: int in range(-7, 8):
				var p := ((center + Vector2(ix, iz) * stride) / 8.0).floor() * 8.0 + Vector2(4.0, 4.0)
				var terrain: Dictionary = gen.call("sample_relief_terrain_r6", p.x, p.y)
				if terrain.get("instance_id", "") != form.id or float(terrain.get("base_height_m", 0.0)) <= 0.0 or float(terrain.height_m) >= 0.0:
					continue
				_check(not terrain.is_open_sea, "an inland landform cut below the sea datum stays inland")
				var drain: Dictionary = gen.call("sample_landform_r6", p.x, p.y)
				if not drain.has("watershed_height_m"):
					continue
				if is_equal_approx(float(drain.watershed_height_m), float(terrain.height_m)) and int(drain.flow_direction) < 8 \
						and float(drain.watershed_filled_height_m) > float(drain.watershed_height_m):
					print("Inland depression ", form.id, " at ", p, " raw_m=", drain.watershed_height_m,
						" spill_m=", drain.watershed_filled_height_m, " flow_direction=", drain.flow_direction)
					return
	_check(false, "a landform depression below the sea datum has a solved flow direction and spill elevation")


func _check_cave(gen: Node, forms: Array) -> void:
	for form: Dictionary in forms:
		var center: Vector2 = form.center_xz
		var stride: float = float(form.diameter_m) / 18.0
		for ix: int in range(-6, 7):
			for iz: int in range(-6, 7):
				var p := ((center + Vector2(ix, iz) * stride) * 2.0).floor() * 0.5 + Vector2(0.25, 0.25)
				var sample: Dictionary = gen.call("sample_relief_terrain_r6", p.x, p.y)
				if not sample.has("cave_ceiling_depth_m"):
					continue
				var roof: float = sample.cave_ceiling_depth_m
				var floor_depth: float = sample.cave_floor_depth_m
				if roof < 3.0 or floor_depth - roof < 5.0:
					continue
				var y: float = float(sample.height_m) - (roof + floor_depth) * 0.5
				var hit: Dictionary = gen.call("sample_support_v5", p.x, y, p.y, 35.0, 2.0)
				if hit.found and (int(hit.flags) & CAVE_FLOOR) != 0 and float(hit.clearance_above_m) < 100.0:
					await _check_cave_collider(gen, p + Vector2(0.08, 0.04), hit)
					return
	_check(false, "karst has an actual supporting floor below a separate roof span")


func _check_cave_collider(gen: Node, point: Vector2, support: Dictionary) -> void:
	var tile := Vector2i(floori(point.x / 32.0), floori(point.y / 32.0))
	var lod: int = gen.call("canonical_support_lod", tile.x, tile.y)
	_check(lod == 0, "karst support uses the half-meter multispan tile")
	var packet: Dictionary = gen.call("build_relief_tile_sync", tile.x, tile.y, lod)
	var streamer := SeedTerrainStreamer.new()
	root.add_child(streamer)
	var config := streamer.configure_relief_v5(gen, {}, null, null, null, {"seed": SEED})
	var install := streamer.install_tile_packet_compat(packet)
	if not config.get("ok", false) or not install.get("ok", false):
		_check(false, "the production streamer installs the karst tile")
		streamer.free()
		return
	var chunk := streamer.get_chunk_node(tile.x, tile.y)
	var body := chunk.get_node_or_null("TerrainJoltBody") as StaticBody3D if chunk != null else null
	_check(body != null and body.get_meta("collision_kind", "") == "concave", "Jolt keeps the multispan collider")
	await physics_frame
	await physics_frame
	var floor_y := float(support.y_m)
	var ceiling_y := floor_y + float(support.clearance_above_m)
	var middle := Vector3(point.x, (floor_y + ceiling_y) * 0.5, point.y)
	var space := root.world_3d.direct_space_state
	var down := space.intersect_ray(PhysicsRayQueryParameters3D.create(middle, Vector3(point.x, floor_y - 1.0, point.y)))
	var up := space.intersect_ray(PhysicsRayQueryParameters3D.create(middle, Vector3(point.x, ceiling_y + 1.0, point.y)))
	_check(not down.is_empty() and absf((down.position as Vector3).y - floor_y) < 0.05, "Jolt hits the authoritative cave floor from inside")
	_check(not up.is_empty() and absf((up.position as Vector3).y - ceiling_y) < 0.05, "Jolt hits the separate cave roof from inside")
	print("Karst collision at ", point, " floor=", down.get("position"), " roof=", up.get("position"))
	streamer.free()

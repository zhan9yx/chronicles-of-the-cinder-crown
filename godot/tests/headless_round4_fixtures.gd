extends SceneTree

const Fixtures = preload("res://scripts/seed_fixture_library.gd")
const FixturePool = preload("res://scripts/seed_fixture_lighting.gd")
const TWINARM := "c10_urb_twinarm_iron_lamppost"
const ROAD_LANTERN := "c10_rdw_night_guide_stone_lantern"
const BRAZIER := "c10_run_stone_hand_brazier"

var _failures := 0
var _checks := 0


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var world := Node3D.new()
	world.name = "FixtureTestWorld"
	root.add_child(world)
	var pool := FixturePool.new()
	pool.name = "SeedFixtureLighting"
	world.add_child(pool)

	var city := Node3D.new()
	city.name = "City"
	world.add_child(city)
	var town := Node3D.new()
	town.name = "Town"
	world.add_child(town)
	var road := Node3D.new()
	road.name = "Road"
	world.add_child(road)
	var hydrator := SeedAssetHydrator.new()
	var twin_xform := Transform3D(Basis(Vector3.UP, PI / 2.0), Vector3(3.0, 0.0, 4.0))
	var twin := _mount(TWINARM, city, twin_xform, hydrator, "city")
	_mount(BRAZIER, city, Transform3D(Basis.IDENTITY, Vector3(6.0, 0.0, 3.0)), hydrator, "city")
	var road_lamp := _mount(ROAD_LANTERN, road, Transform3D(Basis.IDENTITY, Vector3(-4.0, 0.0, 1.0)), hydrator, "road")
	var house := hydrator.hydrate_asset("c7_town_housing_cottage_t1", town,
		Transform3D(Basis(Vector3.UP, -0.37), Vector3(10.0, 0.0, 3.5)),
		{"forbid_temp_fallback": true, "allow_registry_fallback": false, "collision": false})
	var house_node := house.get("node") as Node3D
	_check(house_node != null, "baked house available for supported facade")
	if house_node != null:
		var sconce := Fixtures.mount_wall_sconce(house_node, house, hydrator, "town")
		_check(sconce != null and sconce.get_parent() == house_node and is_equal_approx(sconce.position.x, 3.37),
			"baked sconce attaches to surveyed cottage facade")
		_check(Fixtures.mount_wall_sconce(house_node, house, hydrator, "town") == sconce,
			"sconce remount is idempotent")

	var baked_lens := _get_fixture_material(twin)
	_check(baked_lens != null and is_zero_approx(_emission(baked_lens)), "hydrated lens tracks daylight")
	pool.update_viewer(Vector3.ZERO, "High", 20.0)
	var lighting := pool.get_stats()
	_check(lighting.phase == "day" and lighting.active_omni_lights == 0 and lighting.active_halos == 0,
		"direct lights and halos off in daylight")
	_check(lighting.registered_sockets == 5 and lighting.registered_by_area == {"city": 3, "town": 1, "road": 1},
		"five declared fixtures registered from real city, town and road assets")

	pool.update_viewer(Vector3.ZERO, "High", 0.0)
	lighting = pool.get_stats()
	_check(lighting.phase == "twilight" and lighting.power_01 > 0.0 and lighting.power_01 < 1.0,
		"lights ramp through twilight")
	var twilight_power := float(lighting.power_01)
	pool.update_viewer(Vector3.ZERO, "High", -12.0)
	lighting = pool.get_stats()
	_check(lighting.phase == "night" and lighting.power_01 > twilight_power and lighting.active_omni_lights == 5,
		"native lights active at night")
	_check(lighting.active_emissive_lenses == 5 and lighting.active_halos == 5 and _emission(baked_lens) > 0.0,
		"emissive lenses and halos energized at night")
	var left := _active_socket(lighting, TWINARM, "left_wick")
	var expected := twin_xform * Vector3(-0.5625, 2.525, -0.0125)
	_check(not left.is_empty() and _vec(left.position).is_equal_approx(expected),
		"actual glTF wick follows placed lamppost yaw and translation")
	var native_positions: Array[Vector3] = []
	for child in pool.get_children():
		if child is OmniLight3D and child.visible:
			native_positions.append(child.global_position)
			_check(not child.shadow_enabled and child.light_energy > 0.0, "real OmniLight3D with shadow budget")
	var left_light_found := native_positions.any(func(point: Vector3) -> bool: return point.is_equal_approx(expected))
	_check(left_light_found, "native node placed at rotated wick")

	var selection_updates := int(lighting.selection_updates)
	for i in 20:
		pool.update_viewer(Vector3(0.01 * i, 0.0, 0.0), "High", -12.0)
	_check(pool.get_stats().selection_updates == selection_updates, "stationary and subthreshold calls reuse selection")
	if road_lamp != null:
		road_lamp.position += Vector3(29.0, 0.0, 5.0)
		Fixtures.invalidate(road_lamp)
		var moved := _active_socket(pool.get_stats(), ROAD_LANTERN, "chamber")
		_check(not moved.is_empty() and _vec(moved.position).is_equal_approx(Vector3(25.0, 1.3125, 6.0)),
			"regrounding refreshes registered fixture transform and grid")
	town.hide()
	_check(_active_socket(pool.get_stats(), Fixtures.SCONCE_ID, "wick").is_empty(), "hidden parent suppresses lights")
	town.show()
	_check(not _active_socket(pool.get_stats(), Fixtures.SCONCE_ID, "wick").is_empty(), "visible parent restores lights")
	road.free()
	_check(pool.get_stats().registered_sockets == 4, "unloaded road immediately removes registered sockets")
	_check(_active_socket(pool.get_stats(), ROAD_LANTERN, "chamber").is_empty(), "unloaded road releases its light")

	var next_wave := Node3D.new()
	next_wave.name = "Wave26C"
	world.add_child(next_wave)
	var raw_meta := {
		"lightSockets": [
			{"id": "sidecar_lens", "position": {"x": 1.0, "y": 2.0, "z": 3.0}, "color": [255, 204, 130], "radius": 7.0, "energy": 2.0},
			{"id": "sidecar_lens", "position": [4.0, 5.0, 6.0], "color": "#ffa165", "radius": 7.0, "energy": 2.0},
			{"id": "malformed", "position": [0, "invalid", 0], "radius": 7.0, "energy": 2.0},
		],
		"vfxAnchors": [
			{"id": "smoke", "kind": "smoke", "socketId": "sidecar_lens", "position": [9.0, 9.0, 9.0]},
			{"id": "flame_halo", "kind": "halo", "socketId": "sidecar_lens", "position": [1.0, 2.08, 3.0], "radius": 0.5},
		],
	}
	var sockets := Fixtures.sockets_for(TWINARM, raw_meta)
	_check(sockets.size() == 1 and sockets[0].id == "sidecar_lens" and sockets[0].source == "sidecar",
		"explicit fixtures replace legacy overlay and reject invalid or repeated sockets")
	var registered := Fixtures.register_hydrated(next_wave, {
		"ok": true, "entry_id": "wave26c_example_fixture", "hydrated_from": "catalog", "meta": raw_meta,
	}, "town")
	_check(registered == 1, "future sidecar follows production registration path")
	var sidecar := _active_socket(pool.get_stats(), "wave26c_example_fixture", "sidecar_lens")
	_check(not sidecar.is_empty() and sidecar.vfx_anchor_id == "flame_halo"
		and _vec(sidecar.position).is_equal_approx(Vector3(1.0, 2.0, 3.0))
		and _vec(sidecar.halo_position).is_equal_approx(Vector3(1.0, 2.08, 3.0)),
		"linked halo follows VFX anchor while native light keeps authored placement")

	for i in 80:
		pool.register_fixture(next_wave, TWINARM, "near_%02d" % i,
			Transform3D(Basis.IDENTITY, Vector3(float(i % 10), 0.0, float(i / 10))), sockets, "town")
	pool.update_viewer(Vector3.ZERO, "Ultra", -12.0)
	lighting = pool.get_stats()
	_check(lighting.active_omni_lights == lighting.omni_cap and lighting.omni_pool_size == lighting.omni_cap
		and lighting.active_halos == lighting.visual_cap, "Ultra bounds real light and visual allocation")
	pool.update_viewer(Vector3.ZERO, "Low", -12.0)
	lighting = pool.get_stats()
	_check(lighting.active_omni_lights == lighting.omni_cap and lighting.omni_pool_size == lighting.omni_cap
		and lighting.active_halos == lighting.visual_cap, "tier decrease releases excess native lights")
	next_wave.free()
	_check(pool.get_stats().registered_sockets == 4, "entire streamed batch unregisters through owner exit")
	pool.update_viewer(Vector3.ZERO, "Low", 30.0)
	var final := pool.get_stats()
	_check(final.active_omni_lights == 0 and final.active_emissive_lenses == 0 and is_zero_approx(_emission(baked_lens)),
		"return to daylight clears buffers and disables baked emission")
	_check_v7_batches(world, pool, hydrator)

	world.free()
	print("ROUND4_FIXTURES native_rendering_verified=false checks=%d failures=%d" % [_checks, _failures])
	quit(1 if _failures > 0 else 0)


func _check_v7_batches(world: Node3D, pool: FixturePool, hydrator: SeedAssetHydrator) -> void:
	var dresser := SeedPropDresser.new()
	dresser.name = "V7Dresser"
	world.add_child(dresser)
	var configured := dresser.configure(hydrator)
	_check(configured.get("ok", false), "v7 dresser configured with native placement and baked hydraulics")
	if not configured.get("ok", false):
		return
	var placements: Array[Dictionary] = []
	var entries := ["c10_rdw_fourway_wood_signpost", ROAD_LANTERN, BRAZIER, "c10_urb_stone_step_planter_pair", TWINARM]
	for i in range(entries.size()):
		placements.append({
			"entry_id": entries[i], "placement_id": "batch_%d" % i,
			"position": Vector3(4.0 * i, 0.0, -2.0), "collision_enabled": false,
		})
	var result := dresser._mount_exterior_district_nodes("fixture_batch_check", placements, "city")
	var merged := result.merged_clutter_mesh as MeshInstance3D
	_check(result.static_draw_calls == 5 and merged != null, "v7 mounts five static draw calls with long-tail lamppost")
	if merged != null:
		var colors: PackedColorArray = merged.mesh.surface_get_arrays(0)[Mesh.ARRAY_COLOR]
		var has_lit_vertices := false
		var has_unlit_vertices := false
		for color in colors:
			has_lit_vertices = has_lit_vertices or color.a > 0.9
			has_unlit_vertices = has_unlit_vertices or color.a < 0.1
			if has_lit_vertices and has_unlit_vertices:
				break
		_check(has_lit_vertices and has_unlit_vertices,
			"v7 merged mesh preserves the baked light surface mask without lighting the whole prop")
		_check(merged.material_override is ShaderMaterial and is_zero_approx(_emission(merged.material_override)),
			"v7 merged emissive material starts dark in daylight")
		pool.update_viewer(Vector3.ZERO, "High", -15.0)
		_check(_emission(merged.material_override) > 0.0, "v7 merged emissive mask follows night")
		var active := pool.get_stats().active_fixtures as Array
		_check(active.any(func(fixture: Dictionary) -> bool: return fixture.placement_id == "batch_4"),
			"v7 uses merged asset socket at actual placement")


func _mount(entry_id: String, holder: Node3D, placement: Transform3D,
		hydrator: SeedAssetHydrator, area: String) -> Node3D:
	var result := hydrator.hydrate_asset(entry_id, holder, placement, {
		"forbid_temp_fallback": true, "allow_registry_fallback": false, "collision": false,
	})
	var node := result.get("node") as Node3D
	_check(node != null and Fixtures.register_hydrated(node, result, area) > 0,
		"real baked fixture mounts from catalog %s" % entry_id)
	return node


func _active_socket(stats: Dictionary, entry_id: String, socket_id: String) -> Dictionary:
	for fixture: Dictionary in stats.active_fixtures:
		if fixture.entry_id == entry_id and fixture.socket_id == socket_id:
			return fixture
	return {}


func _get_fixture_material(node: Node) -> Material:
	if node == null:
		return null
	if node is MeshInstance3D and node.mesh != null:
		for surface in node.mesh.get_surface_count():
			var material: Material = node.get_active_material(surface)
			if material != null and str(material.get_meta("render_bucket", "")) == "emissive":
				return material
	for child: Node in node.get_children():
		var material := _get_fixture_material(child)
		if material != null:
			return material
	return null


func _emission(material: Material) -> float:
	return float(material.get_shader_parameter("emissive_strength")) if material is ShaderMaterial else 0.0


func _vec(raw: Array) -> Vector3:
	return Vector3(raw[0], raw[1], raw[2])


func _check(condition: bool, message: String) -> void:
	_checks += 1
	if not condition:
		_failures += 1
		printerr("FAIL ", message)

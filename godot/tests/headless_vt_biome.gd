extends SceneTree

## Run with godot --headless --path godot --script res://tests/headless_vt_biome.gd.

const PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CATALOG_PATH: String = "res://assets/catalog/catalog_manifest.json"
const TEST_SEED: int = 20261222
const TILE_X: int = -14
const TILE_Z: int = -13
const TILE_KEY: String = "-14_-13"

var _checks: int = 0
var _failures: int = 0


func _initialize() -> void:
	_run.call_deferred()


func _check(passed: bool, message: String) -> void:
	_checks += 1
	if not passed:
		_failures += 1
		printerr("FAIL headless_vt_biome ", message)


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		_check(false, "requires --headless")
		quit(1)
		return

	var hydrator := SeedAssetHydrator.new()
	var catalog: Dictionary = hydrator.set_catalog_manifest_path(CATALOG_PATH)
	_check(bool(catalog.get("ok", false)), "real catalog opened")
	var runtime := SeedMicroLandscapeRuntime.new()
	root.add_child(runtime)
	var configured: Dictionary = runtime.configure_habitat_v5(
		TEST_SEED, FileAccess.get_file_as_string(PLAN_PATH), hydrator
	)
	_check(bool(configured.get("ok", false)), "real Godot runtime configured GDExtension habitat")
	if bool(catalog.get("ok", false)) and bool(configured.get("ok", false)):
		var renderer: SeedHabitatRenderer = runtime.get_habitat_renderer() as SeedHabitatRenderer
		_test_native_packet(runtime, renderer)
		runtime.clear_world()
		_test_zone_seams(hydrator)
		_test_wildflower_lod(hydrator)

	runtime.free()
	print("headless_vt_biome checks=%d failures=%d" % [_checks, _failures])
	quit(0 if _failures == 0 else 1)


func _test_native_packet(runtime: SeedMicroLandscapeRuntime, renderer: SeedHabitatRenderer) -> void:
	runtime.set_habitat_focus_position(Vector3(-432.0, 22.0, -400.0), 72.0, 1080.0)
	var packet: Dictionary = runtime.sample_habitat_tile_v5(TILE_X, TILE_Z, 32.0, 7)
	_check(bool(packet.get("ok", false)) and int(packet.get("grass_count", 0)) > 0, "Rust sampled live coastal vegetation")
	seed(19019)
	var expected_random: int = randi()
	seed(19019)
	var tile: Node3D = runtime.apply_habitat_tile_v5(packet, 7)
	_check(randi() == expected_random, "visual sampling consumes no gameplay RNG")
	if tile == null:
		_check(false, "Rust packet built a live habitat tile")
		return

	var auth: Dictionary = renderer.get_tile_authoritative_data(TILE_KEY)
	var baseline: Dictionary = _grass_instances(tile)
	_check(auth["authoritative_instance_ids"] == packet["instance_ids"] and auth["positions"] == packet["positions"], "real procedural IDs and positions preserved")
	_check(baseline.size() == int(packet["grass_count"]), "each Rust grass clump has one render record")
	_check(int(renderer.get_active_stats()["resolved_catalog_species_count"]) > 0, "live tile uses catalog-backed vegetation")
	_audit_grass_cards(tile, baseline)

	for tier: String in ["Low", "Medium", "Ultra", "High"]:
		runtime.set_habitat_quality_tier(tier)
		var stats: Dictionary = runtime.get_habitat_stats()
		_check(int(stats["estimated_visible_triangles"]) <= int(stats["tier_triangle_budget"]), "%s respects foliage budget" % tier)
		_check(int(stats["grass_triangles"]) == int(stats["visible_grass_instance_count"]) * 8, "%s keeps the eight-triangle grass cost" % tier)
		_check(_grass_instances(tile) == baseline and renderer.get_tile_authoritative_data(TILE_KEY) == auth, "%s preserves style and authority" % tier)

	var ground: Dictionary = runtime.reground_habitat_tile_v5(TILE_KEY, func(_x: float, _z: float) -> float: return 30.0)
	var seated: Dictionary = _grass_instances(tile)
	var correctly_seated: bool = not seated.is_empty()
	for iid: int in seated:
		var before: Transform3D = baseline[iid]["transform"]
		var after: Transform3D = seated[iid]["transform"]
		correctly_seated = (
			correctly_seated and before.basis == after.basis and before.origin.x == after.origin.x
			and before.origin.z == after.origin.z and after.origin.y >= 29.80 and after.origin.y <= 29.92
			and baseline[iid]["color"] == seated[iid]["color"] and baseline[iid]["data"] == seated[iid]["data"]
		)
	_check(bool(ground.get("ok", false)) and correctly_seated, "reseating only moves rooted instances vertically")

	runtime.evict_habitat_tile_v5(TILE_KEY)
	var reloaded: Node3D = runtime.stream_habitat_tile_v5(TILE_X, TILE_Z, 32.0, 8)
	_check(reloaded != null and _grass_instances(reloaded) == baseline, "real unload and resample restore identical appearance")
	_check(runtime.apply_habitat_tile_v5(packet, 7) == null and runtime.apply_habitat_tile_v5({"ok": false}, 8) == null, "stale and failed packets are rejected")
	_check(renderer.has_tile(TILE_KEY), "rejected packets preserve the active tile")

	var foreign_packet: Dictionary = packet.duplicate()
	foreign_packet["plan_digest"] = "different_plan"
	foreign_packet["revision"] = 8
	var foreign: Node3D = runtime.apply_habitat_tile_v5(foreign_packet, 8)
	_check(foreign != null and _grass_instances(foreign) != baseline, "zone styling is applied on the live path only for its plan")


func _audit_grass_cards(tile: Node3D, records: Dictionary) -> void:
	var atlas: Image = null
	var species_seen: Dictionary = {}
	var batches_match: bool = true
	var turns: Dictionary = {}
	var tones: Dictionary = {}
	for child: Node in tile.get_children():
		if not (child is MultiMeshInstance3D) or child.get_meta("habitat_lod", "") != "grass_card":
			continue
		var batch: MultiMeshInstance3D = child as MultiMeshInstance3D
		var material: ShaderMaterial = batch.material_override as ShaderMaterial
		var arrays: Array = batch.multimesh.mesh.surface_get_arrays(0)
		var indices: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
		var species_id: String = str(batch.get_meta("species_id"))
		batches_match = (
			batches_match and indices.size() == 24 and batch.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			and material != null and not species_seen.has(species_id)
		)
		species_seen[species_id] = true
		if atlas == null and material != null:
			var tex: Texture2D = material.get_shader_parameter("albedo_tex")
			atlas = tex.get_image()
	for record: Dictionary in records.values():
		var tint: Color = record["color"]
		var xf: Transform3D = record["transform"]
		tones[snappedf(tint.r, 0.01)] = true
		turns[snappedf(xf.basis.y.length() / xf.basis.x.length(), 0.05)] = true
	_check(batches_match and not species_seen.is_empty(), "one eight-triangle draw batch per species with grass shadows off")
	_check(tones.size() >= 2 and turns.size() >= 2, "native groundcover varies in tone and silhouette proportions")
	_check(atlas != null and atlas.get_width() == atlas.get_height() * 4, "one shared four-page cutout texture")
	if atlas == null:
		return
	var cell: int = atlas.get_height()
	var masks: Dictionary = {}
	for page: int in range(4):
		var mask := PackedByteArray()
		mask.resize(cell * cell)
		var opaque: int = 0
		for y: int in range(cell):
			for x: int in range(cell):
				if atlas.get_pixel(page * cell + x, y).a > 0.5:
					mask[y * cell + x] = 1
					opaque += 1
		masks[hash(mask)] = true
		_check(opaque > 50 and opaque < cell * cell * 0.70, "page %d retains roots and transparent gaps" % page)
	_check(masks.size() == 4, "sward, fern, reed and bloom use distinct silhouettes")


func _test_zone_seams(hydrator: SeedAssetHydrator) -> void:
	var renderer := SeedHabitatRenderer.new()
	root.add_child(renderer)
	renderer.configure_ecological_zones(JSON.stringify({"habitatZones": [
		{"id": "c_scrub", "biome": "steppe", "polygonXZ": [[30, 0], [60, 0], [60, 32], [30, 32]]},
		{"id": "b_alpine", "biome": "gorge_alpine_conifer", "polygonXZ": [[0, 0], [45, 0], [45, 32], [0, 32]]},
		{"id": "a_invalid", "biome": "marsh", "polygonXZ": [[0, 0], "broken", [60, 32], [0, 32]]},
	]}), "test_zones")
	renderer.update_focus_position(Vector3(32, 4, 16))
	var species: String = "c10_bir_clover_wildflower_sward"
	var west: Dictionary = _fixture(0, 3, species, [11], [Vector3(31.85, 4, 16)])
	var east: Dictionary = _fixture(1, 3, species, [12, 13], [Vector3(32.15, 4, 16), Vector3(52, 4, 16)])
	var west_tile: Node3D = renderer.apply_habitat_tile(west, 1, hydrator)
	var east_tile: Node3D = renderer.apply_habitat_tile(east, 1, hydrator)
	var west_data: Dictionary = _grass_instances(west_tile)
	var east_data: Dictionary = _grass_instances(east_tile)
	var sampled: bool = west_data.has(11) and east_data.has(12) and east_data.has(13)
	_check(sampled, "valid zone fixtures create all three cards")
	if not sampled:
		renderer.free()
		return
	var left: Color = west_data[11]["color"]
	var right: Color = east_data[12]["color"]
	var dry: Color = east_data[13]["color"]
	_check(absf(left.r - right.r) < 0.04 and absf(left.b - right.b) < 0.04, "one alpine patch continues across the tile seam")
	_check(left.b > left.r and right.b > right.r and dry.r > dry.b * 1.6, "lexically first valid alpine zone is cool and adjacent scrub is straw-toned")

	var reversed: Dictionary = _fixture(1, 3, species, [13, 12], [Vector3(52, 4, 16), Vector3(32.15, 4, 16)])
	var replacement: Node3D = renderer.apply_habitat_tile(reversed, 1, hydrator)
	_check(_grass_instances(replacement) == east_data, "packet array order does not change per-ID style")

	renderer.set_exclusion_masks({"paved_polygons": [[[31.5, 15.0], [32.7, 15.0], [32.7, 17.0], [31.5, 17.0]]]})
	replacement = renderer.apply_habitat_tile(east, 1, hydrator)
	var remaining: Dictionary = _grass_instances(replacement)
	_check(remaining.size() == 1 and remaining.get(13, {}) == east_data[13], "paved exclusion removes its plant and retains neighboring instance style")
	renderer.free()


func _test_wildflower_lod(hydrator: SeedAssetHydrator) -> void:
	var renderer := SeedHabitatRenderer.new()
	root.add_child(renderer)
	var position := Vector3(16, 5, 16)
	var species_id: String = "c10_bir_bluebell_meadow_tuft"
	var packet: Dictionary = _fixture(0, 5, species_id, [31], [position])
	renderer.update_focus_position(position, 72.0, 1080.0)
	var tile: Node3D = renderer.apply_habitat_tile(packet, 1, hydrator)
	var near: MultiMeshInstance3D = _find_active_batch(tile, "lod0")
	_check(near != null and near.get_meta("hydrated_from") != "fallback", "wildflower near band keeps the catalog mesh")

	renderer.update_focus_position(position + Vector3(0, 0, 49), 72.0, 1080.0)
	var far: MultiMeshInstance3D = _find_active_batch(tile, "crown_proxy")
	_check(far != null, "same wildflower enters the far cutout batch")
	if far != null:
		var ids: PackedInt64Array = far.get_meta("authoritative_instance_ids")
		var tint: PackedColorArray = far.get_meta("instance_colors")
		var indices: PackedInt32Array = far.multimesh.mesh.surface_get_arrays(0)[Mesh.ARRAY_INDEX]
		_check(ids == PackedInt64Array([31]) and indices.size() == 36 and tint.size() == 1, "wildflower card keeps the source ID, twelve triangles and bloom albedo")
		if not tint.is_empty():
			_check(tint[0].a == 1.0 and tint[0].b > tint[0].r, "bluebell distance albedo retains its cooler channel")
		var xf: Transform3D = (far.get_meta("instance_transforms") as Array)[0]
		var aabb: AABB = far.multimesh.mesh.get_aabb()
		_check(absf((xf * aabb.position).y - position.y) < 0.01, "fitted wildflower card shares the grounded source root")
	renderer.free()


func _fixture(tile_x: int, layer: int, species: String, ids: Array, positions: Array) -> Dictionary:
	var names := PackedStringArray()
	var layers := PackedInt32Array()
	for _i: int in ids.size():
		names.append(species)
		layers.append(layer)
	return {
		"ok": true,
		"revision": 1,
		"plan_digest": "test_zones",
		"tile_x": tile_x,
		"tile_z": 0,
		"tile_size_m": 32.0,
		"instance_ids": PackedInt64Array(ids),
		"species_ids": names,
		"layers": layers,
		"positions": PackedVector3Array(positions),
	}


func _grass_instances(tile: Node3D) -> Dictionary:
	var records: Dictionary = {}
	if tile == null:
		return records
	for child: Node in tile.get_children():
		if not (child is MultiMeshInstance3D) or child.get_meta("habitat_lod", "") != "grass_card":
			continue
		var ids: PackedInt64Array = child.get_meta("authoritative_instance_ids")
		var xforms: Array = child.get_meta("instance_transforms")
		var colors: PackedColorArray = child.get_meta("instance_colors", PackedColorArray())
		var custom: PackedColorArray = child.get_meta("instance_custom_data", PackedColorArray())
		if colors.size() != ids.size() or custom.size() != ids.size() or xforms.size() != ids.size():
			continue
		for i: int in ids.size():
			records[ids[i]] = {"color": colors[i], "data": custom[i], "transform": xforms[i]}
	return records


func _find_active_batch(tile: Node3D, lod: String) -> MultiMeshInstance3D:
	if tile == null:
		return null
	for child: Node in tile.get_children():
		if child is MultiMeshInstance3D and child.visible and child.get_meta("habitat_lod", "") == lod:
			return child as MultiMeshInstance3D
	return null

extends SceneTree

const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const Catalog = preload("res://scripts/seed_catalog_spawner_registry.gd")
const Hydrator = preload("res://scripts/seed_asset_hydrator.gd")
const Ecotone = preload("res://scripts/seed_ecotone_stream.gd")
const PROTOTYPE := "c8_lnd_twin_falls_echo_pool"
const CALIBRATION := "hero_body_petite_088"
const CALIBRATION_STOUT := "hero_body_stout_114"
const KNOWN_GLTF := "res://assets/catalog/c4_wildlife_red_fox.glb"

var _checks := 0
var _failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, label: String) -> void:
	_checks += 1
	if not condition:
		_failures += 1
		push_error(label)


func _run() -> void:
	var native := WorldPool.shared()
	var available: bool = native.status().get("ok", false)
	_check(available, "the packaged world tags load through the Rust index: %s" % native.status())
	var prototype := native.get_entry(PROTOTYPE)
	_check(prototype.get("scaleSemantic") == "landform_prototype", "prototype fixture is canonical")
	_check_live_quality_blocked_zero(native)
	_test_stale_routes(native)
	_test_bake(native)
	if not available:
		_finish()
		return
	_test_selection(native)
	var installed := _test_stream(native)
	_finish(installed)


func _test_selection(published: WorldPool) -> void:
	var pool := WorldPool.new()
	var a := _tag("r6_pool_oak", "reviewed", 3.0)
	var b := _tag("r6_pool_pine", "reviewed", 6.0)
	var pending := _tag("r6_pool_pending", "pending_cloud_review", 3.0)
	var calibration := published.get_entry(CALIBRATION)
	calibration.reviewStatus = "reviewed"
	var generator_reference := published.get_entry(PROTOTYPE)
	generator_reference.reviewStatus = "reviewed"
	generator_reference.world = _tags("landform", "landform_generator")
	generator_reference.world.integration.baseProfile = "terrain"
	var document := {"schemaVersion": 1, "entries": [pending, b, calibration, a, generator_reference]}
	_check(pool.load_document(JSON.stringify(document)).get("ok", false), "valid independent tag snapshot")
	var query := {"category": "flora", "mode": "ecology_cluster", "role": "tree",
		"zone": "wilderness", "surface": "ground", "alignment": "upright", "base_profile": "root",
		"preferred_biome": "emerald_forest", "slope_deg": 20.0, "available_spacing_m": 5.0}
	_check(_ids(pool.query_candidates(query)) == ["r6_pool_oak", "r6_pool_pine"], "reviewed entries in stable canonical ID order")
	var inspected := pool.get_entry("r6_pool_pending")
	_check(inspected.get("reviewStatus") == "pending_cloud_review", "pending metadata remains inspectable")
	_check(pool.query_candidates({"category": "prop", "mode": "preview_only"}).is_empty(),
		"calibration preview_only row is excluded even if locally marked reviewed")
	var reference := pool.select_candidate({"category": "biome_wonder", "mode": "landform_generator"},
		49, "region/terrain/1")
	_check(reference.get("assetId") == PROTOTYPE and reference.get("previewOnlyMesh", false),
		"a reviewed prototype can supply a generator reference")
	_check(pool.query_candidates({"category": "biome_wonder", "mode": "embedded_landmark"}).is_empty(),
		"a generator reference cannot leak into the world-scale mesh pool")
	query.include_pending = true
	_check(_ids(pool.query_candidates(query)) == ["r6_pool_oak", "r6_pool_pine"], "production query cannot opt into pending rows")
	var selected: String = pool.select_candidate(query, 49, "lot/1").get("assetId", "")
	_check(not selected.is_empty(), "rendezvous fills an eligible slot")
	document.entries.reverse()
	_check(pool.load_document(JSON.stringify(document)).get("ok", false), "permuted source can be validated")
	_check(pool.select_candidate(query, 49, "lot/1").get("assetId", "") == selected, "rendezvous ignores source order")
	query.candidate_ids = PackedStringArray(["r6_pool_pending", "r6_pool_oak"])
	_check(pool.select_candidate(query, 49, "lot/1").get("assetId", "") == a.assetId, "availability filter precedes rendezvous")
	query.candidate_ids = PackedStringArray()
	_check(pool.select_candidate(query, 49, "lot/1").is_empty(), "empty allowlist has no fallback")
	query.erase("candidate_ids")
	_check(pool.select_candidate(query, 49, "").is_empty(), "stable slot ID cannot be empty")
	query.max_bounds_m = Vector3(4.0, 12.0, 12.0)
	_check(_ids(pool.query_candidates(query)) == [a.assetId], "bounds fit remains strict")
	query.slope_deg = 25.01
	_check(pool.query_candidates(query).is_empty(), "slope constraints are hard filters")
	document.entries.append(a)
	_check(not pool.load_document(JSON.stringify(document)).get("ok", false), "duplicate ID rejects the entire update")
	_check(pool.get_entry(a.assetId).get("assetId") == a.assetId, "failed update preserves the active snapshot")


func _check_live_quality_blocked_zero(pool: WorldPool) -> void:
	var reg_text := FileAccess.get_file_as_string(WorldPool.REGISTRY_PATH)
	var parsed: Variant = JSON.parse_string(reg_text)
	var quality_blocked_count := 0
	if parsed is Dictionary and parsed.get("entries") is Array:
		for row: Variant in parsed.entries:
			if row is Dictionary and str(row.get("worldBakeRoute", "")) == "quality_blocked":
				quality_blocked_count += 1
	_check(quality_blocked_count == 0,
		"live catalog has qualityBlocked == 0 after hero body parity remediation (found %d)" % quality_blocked_count)
	_check(pool.world_mesh_route(CALIBRATION) == "calibration_only",
		"hero_body_petite_088 cleared quality block and routes as calibration_only")
	_check(pool.world_mesh_route(CALIBRATION_STOUT) == "calibration_only",
		"hero_body_stout_114 cleared quality block and routes as calibration_only")


func _test_stale_routes(pool: WorldPool) -> void:
	_check(pool.world_mesh_route(PROTOTYPE, {"worldBakeRoute": "world_glb"}) == "landform_recipe",
		"stale world_glb route cannot override canonical landform metadata")
	_check(pool.world_mesh_route(CALIBRATION, {"worldBakeRoute": "world_glb"}) == "calibration_only",
		"stale world_glb route cannot override calibration_only metadata")
	_check(pool.world_mesh_route("r6_synthetic_blocked", {"worldBakeRoute": "quality_blocked"}) == "quality_blocked",
		"synthetic quality_blocked row is strictly quarantined by pool route rules")
	var registry := Catalog.new()
	var stale := [
		{"id": PROTOTYPE, "category": "biome_wonder", "worldBakeRoute": "world_glb", "baked": true},
		{"id": CALIBRATION, "category": "prop", "worldBakeRoute": "world_glb", "baked": true},
		{"id": "r6_synthetic_blocked", "category": "prop", "worldBakeRoute": "quality_blocked", "baked": true},
	]
	registry.load_from_entries(stale, {PROTOTYPE: true, CALIBRATION: true, "r6_synthetic_blocked": true})
	for row: Dictionary in stale:
		var entry := registry.get_entry(row.id)
		_check(not entry.get("baked", true) and entry.get("glb_res_path", "bad").is_empty(), "registry clears stale bake paths for " + row.id)
	_check(registry.pick_biome_nature("emerald_forest", 15.0, 1.0, false, 8, 5, false).is_empty(),
		"legacy selectors cannot draw a prototype")
	_check(FileAccess.file_exists(KNOWN_GLTF), "stale-route test has a real mesh override")
	var hydrator := Hydrator.new()
	hydrator.set_full_catalog_registry_path("res://nonexistent_r6_stale_registry.json")
	for id: String in [PROTOTYPE, CALIBRATION]:
		var result := hydrator.hydrate_asset(id, null, Transform3D.IDENTITY, {"glb_path": KNOWN_GLTF})
		_check(result.get("error") == "not_world_mesh" and result.get("node") == null,
			"hydrator rejects stale overrides without mounting " + id)
	var prototype_path := "res://assets/catalog/%s.glb" % PROTOTYPE
	_check(not hydrator.has_formal_asset("c4_wildlife_red_fox", {"glb_path": prototype_path}),
		"a different requested ID cannot launder a prototype mesh path")
	_check(hydrator.has_formal_asset("c4_wildlife_red_fox"),
		"explicit authored hydration still resolves a legal legacy asset")


func _test_bake(pool: WorldPool) -> void:
	var hydrator := Hydrator.new()
	var id := "c10_bir_tiered_canopy_ancient_oak"
	var row := pool.get_entry(id)
	var metadata := hydrator.get_formal_asset_metadata(id)
	_check(pool.bake_rejection(row, metadata).is_empty(), "matching live bake provides usable measured evidence")
	if metadata.is_empty():
		return
	var stale := metadata.duplicate(true)
	stale.bounds.size.y += 1.0
	_check(pool.bake_rejection(row, stale) == "stale_bake_bounds", "vertical extent drift blocks an old GLB")
	var unknown := metadata.duplicate(true)
	unknown.semanticMaterials[0].semanticKey = "unknown_solid"
	_check(pool.bake_rejection(row, unknown) == "unknown_semantic_material", "semantic fallback blocks a measured GLB")


func _test_stream(pool: WorldPool) -> int:
	var stream := Ecotone.new()
	var hydrator := Hydrator.new()
	var host := Node3D.new()
	root.add_child(host)
	var flat_ground := func(_x: float, _z: float) -> Dictionary:
		return {"ok": true, "slope_deg": 0.0, "height_m": 42.0, "water_surface_y_m": 0.0}
	var forest := func(_x: float, _z: float) -> Dictionary:
		return {"biome_weights": {"whispering_forest": 1.0}}
	var no_exclusions := func(_point: Vector2, _radius: float, _cultivated: bool, _ground: Callable) -> int:
		return 0
	stream.configure(host, {}, 52, hydrator, flat_ground, func(_point: Vector2) -> bool: return true,
		no_exclusions, forest, [], pool)
	_check(stream.enabled(), "real baked reviewed assets form ecotone groups")
	stream.update(Vector2(64.0, 64.0), "low", 1)
	for i in 150:
		if stream.status().batches > 0 or not stream.has_pending():
			break
		stream.step(Time.get_ticks_usec() + 20_000, flat_ground, true)
	var installed: int = stream.status().selected_instances
	_check(installed > 0, "real ecotone group mounts a visible native MultiMesh")
	for patch: Node in host.get_node_or_null("Ecotone").get_children() if host.has_node("Ecotone") else []:
		for batch: Node in patch.get_children():
			var id := str(batch.get_meta("entry_id", ""))
			_check(batch is MultiMeshInstance3D and pool.is_reviewed(id), "each mounted batch uses reviewed world metadata")
			_check(pool.world_mesh_route(id) == WorldPool.WORLD_MESH, "no prototype enters the streamed mesh hierarchy")
	stream.clear()
	host.free()
	hydrator.clear_cache()
	return installed


func _ids(rows: Array[Dictionary]) -> Array[String]:
	var ids: Array[String] = []
	for row: Dictionary in rows:
		ids.append(row.assetId)
	return ids


func _tags(role: String, mode: String) -> Dictionary:
	return {"role": role, "biomes": ["emerald_forest"], "cultures": ["universal"], "zones": ["wilderness"],
		"placement": {"surface": "ground", "alignment": "upright", "slopeMaxDeg": 25.0, "minSpacingM": 2.0},
		"integration": {"mode": mode, "baseProfile": "root"}, "rarity": "common"}


func _tag(id: String, review: String, width: float) -> Dictionary:
	return {"assetId": id, "category": "flora", "boundsM": [width, 5.0, 3.0],
		"previewOnlyMesh": false, "reviewStatus": review, "world": _tags("tree", "ecology_cluster")}


func _finish(installed: int = 0) -> void:
	print("R6 world asset pool checks=", _checks, " failures=", _failures, " streamed_instances=", installed)
	quit(1 if _failures > 0 else 0)

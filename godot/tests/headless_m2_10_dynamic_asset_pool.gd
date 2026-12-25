extends SceneTree

## M2-10 headless gate: dynamic world asset pool, save-stable rendezvous,
## semantic guards, missing-GLB fallback, budgeted async hydration and the
## catalog spawner slot lifecycle. Uses only repository data plus the tracked
## m1 sample GLBs, so it runs in a clean checkout without the baked catalog.

const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const Catalog = preload("res://scripts/seed_catalog_spawner_registry.gd")
const Hydrator = preload("res://scripts/seed_asset_hydrator.gd")

const M1 := "res://assets/m1_samples/%s.glb"
const COUNTER := "c1_furn_oak_abacus_shop_counter"
const WORKBENCH := "c1_furn_clockwork_alchemical_workbench"
const TROUGH := "c4_ca_furn_basalt_quenching_oil_trough"
const VANITY := "c5_furn_inn_copper_washbasin_mirror_vanity"
const HAMMER := "c2_wep_copperanvil_runic_warhammer"
const SWORD := "c9_wpn_dawn_giltridge_longsword"
const FURNISHING_IDS: Array[String] = [COUNTER, WORKBENCH, TROUGH, VANITY]

# Published by rust/seed_core/tests/m2_10_world_assets.rs.
const PARITY_SLOT_HASH := -8404714096589213634
const PARITY_DRAW_A := 7494265096808043053
const PARITY_LOG_A := 1395335319
const PARITY_COST_A3 := 5715293466624
const PARITY_WINNERS := "cddbbdabbbabbbbc"

var _checks := 0
var _failures := 0
var _sections: Dictionary = {}


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, label: String) -> void:
	_checks += 1
	if not condition:
		_failures += 1
		push_error("M2_10 FAIL: " + label)


func _run() -> void:
	var started := Time.get_ticks_msec()
	var shared := WorldPool.shared()
	_check(shared.status().get("ok", false), "native world asset index loads: %s" % shared.status())
	await _section("indexing", _test_indexing.bind(shared))
	await _section("semantic_guards", _test_semantic_guards.bind(shared))
	await _section("parity", _test_parity)
	await _section("minimal_churn", _test_minimal_churn)
	await _section("save_pinning", _test_save_pinning)
	await _section("missing_fallback", _test_missing_fallback.bind(shared))
	await _section("async_hydration", _test_async_hydration)
	await _section("hydrator_missing_glb", _test_hydrator_missing_glb.bind(shared))
	await _section("spawner_lifecycle", _test_spawner_lifecycle)
	await _section("coverage", _test_coverage.bind(shared))
	print("M2_10 sections ", _sections)
	print("M2_10_DYNAMIC_ASSET_POOL checks=", _checks, " failures=", _failures,
		" elapsed_ms=", Time.get_ticks_msec() - started)
	quit(1 if _failures > 0 else 0)


func _section(name: String, body: Callable) -> void:
	var before := _checks
	var failed_before := _failures
	await body.call()
	_sections[name] = "%d/%d" % [(_checks - before) - (_failures - failed_before), _checks - before]


# -----------------------------------------------------------------------------
# Fixtures
# -----------------------------------------------------------------------------

func _prop(id: String) -> Dictionary:
	return {"assetId": id, "category": "prop", "boundsM": [1, 2, 3], "previewOnlyMesh": false,
		"reviewStatus": "reviewed", "world": {"role": "prop", "biomes": ["universal"], "cultures": ["universal"],
			"zones": ["market"], "placement": {"surface": "table", "alignment": "upright", "slopeMaxDeg": 5,
				"minSpacingM": 0.25}, "integration": {"mode": "socket", "baseProfile": "none"}, "rarity": "common"}}


func _pool_of(rows: Array) -> WorldPool:
	var pool := WorldPool.new()
	var receipt := pool.load_document(JSON.stringify({"schemaVersion": 1, "entries": rows}))
	_check(receipt.get("ok", false) or receipt.get("error") == "native_world_asset_index_missing",
		"fixture document validates: %s" % receipt)
	pool.set_runtime_resolver(func(_id: String) -> bool: return true)
	return pool


func _catalog_rows(count: int, prefix: String) -> Array:
	var rows := []
	for i: int in count:
		rows.append(_prop("%s%04d" % [prefix, i]))
	return rows


func _picks(pool: WorldPool, query: Dictionary, slots: int, world_seed: int = 42) -> Array[String]:
	var out: Array[String] = []
	for i: int in slots:
		out.append(str(pool.select_slot(query, world_seed, "district/7/socket/%d" % i).get("intended_id", "")))
	return out


# -----------------------------------------------------------------------------
# 1. Indexing of the full 3,092-entry catalog
# -----------------------------------------------------------------------------

func _test_indexing(pool: WorldPool) -> void:
	var summary := pool.index_summary()
	_check(summary.entries == 3092, "pool indexes 3,092 entries (got %d)" % summary.entries)
	var categories: Dictionary = summary.fields.category
	_check(categories.size() == 16, "16 categories indexed (got %d)" % categories.size())
	var total := 0
	for category: String in categories:
		total += int(categories[category])
	_check(total == 3092, "category buckets partition the catalog")
	var packs: Dictionary = summary.fields.pack
	for pair: Array in [["pack_urban_section_kit", 32], ["pack_foundation_edge_kit", 36],
			["pack_streetwall_connectors", 24], ["pack_landform_local_details", 42],
			["pack_eco_canopy_clusters", 24]]:
		_check(int(packs.get(pair[0], 0)) == pair[1], "%s indexed with %d entries (got %s)" % [pair[0], pair[1], packs.get(pair[0])])
	for field: String in WorldPool.INDEX_FIELDS:
		_check(not (summary.fields[field] as Dictionary).is_empty(), "index field %s populated" % field)
	_check(int((summary.fields.worldBakeRoute as Dictionary).get("world_glb", 0)) == 2849, "2,849 world_glb routes indexed")
	_check(int((summary.fields.worldBakeRoute as Dictionary).get("landform_recipe", 0)) == 90, "90 landform recipes indexed")
	_check(int((summary.fields.worldBakeRoute as Dictionary).get("calibration_only", 0)) == 4, "4 calibration bodies indexed")
	# Indexed lookups agree with a linear scan.
	var linear := PackedStringArray()
	var ids: Array = pool._entries.keys()
	ids.sort()
	for id: String in ids:
		if "kingdom_morningstar" in pool._entries[id].world.cultures and pool._entries[id].category == "furnishing":
			linear.append(id)
	var furnishing := pool.index_lookup("category", "furnishing")
	var morningstar := pool.index_lookup("culture", "kingdom_morningstar")
	var both := PackedStringArray()
	for id: String in furnishing:
		if morningstar.has(id):
			both.append(id)
	_check(both == linear and not linear.is_empty(), "category x culture lookup matches linear scan (%d)" % linear.size())
	_check(pool.index_lookup("sizeClass", "medium").size() == 919, "919 medium entries via sizeClass index")
	_check(summary.semantic_violations == 0, "live catalog has zero purpose-rule violations")


# -----------------------------------------------------------------------------
# 2. Semantic guards
# -----------------------------------------------------------------------------

func _test_semantic_guards(pool: WorldPool) -> void:
	var modes := ["socket", "building_lot", "embedded_landmark", "ecology_cluster", "terrain_stamp", "actor",
		"wardrobe", "equipment", "vehicle", "landform_generator", "atmosphere", "narrative", "preview_only"]
	var placed := {}
	var leaks: Array[String] = []
	for category: String in pool.index_summary().fields.category:
		for mode: String in modes:
			for candidate: Dictionary in pool.query_slot_candidates({"category": category, "mode": mode}):
				placed[candidate.assetId] = true
				var route: String = candidate.route
				if (mode in WorldPool.STATIC_PLACEMENT_MODES) or not (mode in WorldPool.NON_MESH_MODES):
					if route != WorldPool.WORLD_MESH or route in WorldPool.NON_PLACEABLE_ROUTES:
						leaks.append("%s:%s:%s" % [candidate.assetId, mode, route])
				if mode == "preview_only":
					leaks.append("%s:preview_only" % candidate.assetId)
	_check(leaks.is_empty(), "no landform/calibration/blocked/fx/story/expression route leaks into mesh placement %s" % [leaks.slice(0, 5)])
	for id: String in pool.index_lookup("worldBakeRoute", "landform_recipe"):
		for mode: String in WorldPool.STATIC_PLACEMENT_MODES:
			if pool.qualify_slot_candidate(id, {"category": "biome_wonder", "mode": mode}).ok:
				leaks.append(id)
	for route: String in ["calibration_only", "weather_fx", "water_weather_fx", "story_data", "avatar_expression"]:
		for id: String in pool.index_lookup("worldBakeRoute", route):
			var row := pool.get_entry(id)
			for mode: String in WorldPool.STATIC_PLACEMENT_MODES:
				if pool.qualify_slot_candidate(id, {"category": row.category, "mode": mode}).ok:
					leaks.append("%s:%s" % [id, route])
	_check(leaks.is_empty(), "recipe, calibration, weather, story and expression IDs never qualify for static placement")
	var withheld := 0
	for id: String in pool._entries:
		if not placed.has(id):
			withheld += 1
			_check(pool.effective_route(id) in ["calibration_only", "avatar_expression", "polity_ui", "layout"],
				"only non-placeable routes are withheld (%s %s)" % [id, pool.effective_route(id)])
	_check(withheld == 35, "exactly 35 entries withheld from every consumer (got %d)" % withheld)
	var generator := pool.query_slot_candidates({"category": "biome_wonder", "mode": "landform_generator"})
	_check(generator.size() == 90, "landform generator draws only the 90 recipes")
	for pack: String in ["pack_urban_section_kit", "pack_foundation_edge_kit", "pack_streetwall_connectors"]:
		for id: String in pool.index_lookup("pack", pack):
			_check(placed.has(id), "new modular kit asset %s is a live placement candidate" % id)
	# Fountain never selected for storage; synthetic quality block is quarantined.
	var mislabelled := _prop("m210_marble_lion_fountain")
	mislabelled.category = "furnishing"
	mislabelled.world.role = "storage"
	mislabelled.world.placement.surface = "floor"
	var chest := _prop("m210_oak_storage_chest")
	chest.category = "furnishing"
	chest.world.role = "storage"
	chest.world.placement.surface = "floor"
	var blocked := chest.duplicate(true)
	blocked.assetId = "m210_blocked_chest"
	var fixture := _pool_of([mislabelled, chest, blocked])
	fixture.attach_registry_entries([
		{"id": "m210_marble_lion_fountain", "category": "furnishing", "sizeClass": "small", "worldBakeRoute": "world_glb"},
		{"id": "m210_oak_storage_chest", "category": "furnishing", "sizeClass": "small", "worldBakeRoute": "world_glb"},
		{"id": "m210_blocked_chest", "category": "furnishing", "sizeClass": "small", "worldBakeRoute": "quality_blocked"},
	])
	var storage := {"category": "furnishing", "mode": "socket", "role": "storage"}
	var ids: Array[String] = []
	for candidate: Dictionary in fixture.query_slot_candidates(storage):
		ids.append(candidate.assetId)
	_check(ids == ["m210_oak_storage_chest"], "fountain mislabelled as storage and blocked chest are rejected %s" % [ids])
	_check(fixture.semantic_violation("m210_marble_lion_fountain") == "SEM_WATER_FEATURE_ROLE", "purpose rule names the violation")
	_check(fixture.explain_slot_rejections(storage) == {"semantic": 1, "route_guard": 1}, "rejections are attributed per factor %s" % fixture.explain_slot_rejections(storage))
	_check(not fixture.admits_pinned("m210_blocked_chest"), "a quality-blocked pin is withdrawn")


# -----------------------------------------------------------------------------
# 3. Cross-language rendezvous parity
# -----------------------------------------------------------------------------

func _test_parity() -> void:
	var slot := WorldPool.hrw_slot_hash(42, "market/0")
	_check(slot == PARITY_SLOT_HASH, "slot hash matches Rust (%d)" % slot)
	var draw := WorldPool.hrw_draw(slot, "a")
	_check(draw == PARITY_DRAW_A, "draw matches Rust (%d)" % draw)
	_check(WorldPool.hrw_neg_log2_q30(draw) == PARITY_LOG_A, "Q30 log matches Rust")
	_check(WorldPool.hrw_neg_log2_q30(0) == 63 << 30, "Q30 log of zero draw")
	_check(WorldPool.hrw_cost(slot, "a", 3) == PARITY_COST_A3, "weighted cost matches Rust")
	var b := _prop("b")
	b.world.cultures = ["marches_ironthorn"]
	var c := _prop("c")
	c.world.rarity = "rare"
	var d := _prop("d")
	d.world.biomes = ["highland_alpine"]
	d.world.rarity = "uncommon"
	var pool := _pool_of([_prop("a"), b, c, d])
	var query := {"category": "prop", "mode": "socket", "preferred_culture": "marches_ironthorn",
		"preferred_biome": "highland_alpine"}
	var winners := ""
	for i: int in 16:
		winners += str(pool.select_slot(query, 42, "market/%d" % i).intended_id)
	_check(winners == PARITY_WINNERS, "16-slot winners match Rust (%s)" % winners)
	var tiers := {}
	for candidate: Dictionary in pool.query_slot_candidates(query):
		tiers[candidate.assetId] = [candidate.weight_exp, candidate.affinity]
	_check(tiers == {"a": [5, "neutral"], "b": [6, "exact"], "c": [3, "neutral"], "d": [5, "exact"]},
		"explicit affinity tiers and weights %s" % tiers)


# -----------------------------------------------------------------------------
# 4. Minimal churn when the catalog grows
# -----------------------------------------------------------------------------

func _test_minimal_churn() -> void:
	var query := {"category": "prop", "mode": "socket"}
	var base := _catalog_rows(60, "p")
	var reversed := base.duplicate(true)
	reversed.reverse()
	var grown := base.duplicate(true)
	grown.append_array(_catalog_rows(6, "q"))
	var before := _picks(_pool_of(base), query, 600)
	_check(before == _picks(_pool_of(reversed), query, 600), "rendezvous ignores catalog order")
	var after := _picks(_pool_of(grown), query, 600)
	var changed := 0
	var reshuffled := 0
	for i: int in before.size():
		if before[i] != after[i]:
			changed += 1
			if not after[i].begins_with("q"):
				reshuffled += 1
	_check(reshuffled == 0, "catalog growth never reshuffles a slot between old assets")
	# Expected k / (N + k) = 6 / 66 of 600 slots, about 55.
	_check(changed >= 25 and changed <= 95, "churn is O(k/N): %d of 600" % changed)


# -----------------------------------------------------------------------------
# 5. Historical save slot pinning
# -----------------------------------------------------------------------------

func _test_save_pinning() -> void:
	var query := {"category": "prop", "mode": "socket"}
	var v1 := _pool_of(_catalog_rows(40, "p"))
	v1.set_catalog_generation(1)
	var first: Array[String] = []
	for i: int in 120:
		var r := v1.resolve_slot_selection(query, 77, "town/3/socket/%d" % i)
		_check(r.source == "rendezvous" and r.catalog_gen == 1, "fresh slot drawn and pinned")
		first.append(str(r.intended_id))
	var saved := JSON.stringify(v1.export_pinned_slots())
	var rows := _catalog_rows(40, "p")
	rows.append_array(_catalog_rows(40, "a"))
	var v2 := _pool_of(rows)
	v2.set_catalog_generation(2)
	var imported := v2.import_pinned_slots(JSON.parse_string(saved))
	_check(imported.ok and imported.imported == 120, "pins import from a save")
	var moved_if_unpinned := 0
	var stable := 0
	for i: int in 120:
		var key := "town/3/socket/%d" % i
		var r := v2.resolve_slot_selection(query, 77, key)
		if r.source == "pinned" and r.intended_id == first[i] and r.catalog_gen == 1:
			stable += 1
		if str(v2.select_slot(query, 77, key).intended_id) != first[i]:
			moved_if_unpinned += 1
	_check(stable == 120, "all 120 pinned slots keep their saved asset after catalog growth (%d)" % stable)
	_check(moved_if_unpinned > 20, "without pins %d slots would have moved" % moved_if_unpinned)
	var new_ids := 0
	for i: int in range(120, 240):
		var r := v2.resolve_slot_selection(query, 77, "town/3/socket/%d" % i)
		_check(r.catalog_gen == 2, "new slot pinned under the new generation")
		if str(r.intended_id).begins_with("a"):
			new_ids += 1
	_check(new_ids > 30, "unexplored slots draw from the expanded catalog (%d)" % new_ids)
	_check(v2.export_pinned_slots().size() == 240, "export carries every pin")
	# Alias normalization and withdrawal.
	var fox := _prop("c4_wildlife_red_fox")
	var pool := _pool_of([fox, _prop("m210_lamp"), _prop("m210_crate")])
	var result := pool.import_pinned_slots([
		{"slot_key": "old/1", "canonical_id": "c5_fau_woodland_red_fox", "catalog_gen": 1, "pinned": true},
		{"slot_key": "old/2", "canonical_id": "m210_lamp", "catalog_gen": 1, "pinned": true}])
	_check(result.ok and pool.get_slot_pin("old/1").canonical_id == "c4_wildlife_red_fox", "retired alias normalized on import")
	_check(pool.resolve_slot_selection(query, 5, "old/1").intended_id == "c4_wildlife_red_fox", "renamed pin resolves to its canonical ID")
	pool.attach_registry_entries([{"id": "m210_lamp", "category": "prop", "worldBakeRoute": "quality_blocked"},
		{"id": "m210_crate", "category": "prop", "worldBakeRoute": "world_glb"},
		{"id": "c4_wildlife_red_fox", "category": "prop", "worldBakeRoute": "world_glb"}])
	var repinned := pool.resolve_slot_selection(query, 5, "old/2")
	_check(repinned.source == "repinned" and repinned.intended_id != "m210_lamp", "withdrawn pin redraws deterministically")
	_check(pool.get_slot_pin("old/2").canonical_id == repinned.intended_id, "repinned record persisted")
	# Explicit pins: alias normalized, generation recorded, honoured over rendezvous, removable.
	var pinned := pool.pin_slot_selection("manual/1", "c5_fau_woodland_red_fox", 7)
	_check(pinned.canonical_id == "c4_wildlife_red_fox" and pinned.catalog_gen == 7 and pinned.pinned,
		"explicit pin normalizes the alias and keeps its generation")
	var honoured := pool.resolve_slot_selection(query, 5, "manual/1")
	_check(honoured.intended_id == "c4_wildlife_red_fox" and honoured.source == "pinned" and honoured.catalog_gen == 7,
		"explicit pin wins over the rendezvous draw")
	_check(pool.pin_slot_selection("", "m210_crate").is_empty() and pool.pin_slot_selection("manual/2", " ").is_empty(),
		"empty slot key or asset ID never pins")
	_check(pool.unpin_slot("manual/1") and not pool.unpin_slot("manual/1") and pool.get_slot_pin("manual/1").is_empty(),
		"unpin removes the binding once")
	_check(not pool.import_pinned_slots([{"slot_key": "", "canonical_id": "x"}]).ok, "corrupt save rejected whole")
	_check(pool.resolve_slot_selection(query, 5, " ").is_empty(), "empty slot key never draws")


# -----------------------------------------------------------------------------
# 6. Missing-GLB deterministic fallback with telemetry
# -----------------------------------------------------------------------------

func _test_missing_fallback(shared: WorldPool) -> void:
	var pool := WorldPool.new()
	pool._index = shared._index
	pool._entries = shared._entries
	pool._status = shared._status
	var query := {"category": "furnishing", "mode": "socket", "role": "storage"}
	var key := ""
	var ranked: Array[Dictionary] = []
	for i: int in 64:
		ranked = pool.rank_slot_candidates(query, 9, "inn/2/storage/%d" % i)
		if ranked.size() > 3 and not str(ranked[0].size_class).is_empty():
			key = "inn/2/storage/%d" % i
			break
	_check(not key.is_empty(), "storage slot with ranked candidates")
	var intended: String = ranked[0].assetId
	var size_class: String = ranked[0].size_class
	var expected := ""
	for candidate: Dictionary in ranked.slice(1):
		if candidate.size_class == size_class:
			expected = candidate.assetId
			break
	pool.set_runtime_resolver(func(id: String) -> bool: return id != intended)
	var selection := pool.select_slot(query, 9, key)
	_check(selection.intended_id == intended, "intended pick is independent of disk state")
	_check(selection.realized_id == expected and selection.fallback, "next same-size HRW candidate substitutes (%s)" % selection.realized_id)
	_check(selection.warning == WorldPool.WARN_SUBSTITUTED, "substitution warning recorded")
	var telemetry := pool.get_slot_telemetry()
	_check(telemetry.substitutions == 1 and (telemetry.warnings as Array).size() == 1, "telemetry counts the substitution")
	_check(pool.select_slot(query, 9, key) == selection, "fallback is deterministic")
	pool.set_runtime_resolver(func(_id: String) -> bool: return false)
	var none := pool.select_slot(query, 9, key)
	_check(none.realized_id == "" and none.warning == WorldPool.WARN_UNRESOLVED, "no resolvable candidate yields an explicit warning")
	_check(pool.get_slot_telemetry().unresolved == 1, "unresolved telemetry counted")
	pool.set_runtime_resolver(func(id: String) -> bool: return id != intended)
	var direct := pool.resolve_missing_asset_fallback(intended, query, 9, key)
	_check(direct.realized_id == expected, "missing-asset API matches slot fallback")
	var derived := pool.resolve_missing_asset_fallback(intended)
	_check(not str(derived.realized_id).is_empty() and pool.get_traits(derived.realized_id).sizeClass == size_class
		and pool.get_entry(derived.realized_id).world.role == "storage", "derived fallback keeps role and size class")


# -----------------------------------------------------------------------------
# 7. Budgeted async hydration, deduplication and LRU eviction
# -----------------------------------------------------------------------------

func _test_async_hydration() -> void:
	var hydrator := Hydrator.new()
	var host := Node3D.new()
	root.add_child(host)
	hydrator.configure_hydration_budget({"max_loads_per_frame": 1, "frame_budget_ms": 2000.0, "max_instances_per_frame": 64})
	var tickets: Array[int] = []
	for i: int in 50:
		tickets.append(hydrator.enqueue_hydration(COUNTER, host, Transform3D(Basis(), Vector3(i, 0, 0)),
			{"glb_path": M1 % COUNTER, "collision": false}, {"distance_m": 10.0 + i}))
	var far_ids := [HAMMER, SWORD, TROUGH]
	for i: int in far_ids.size():
		tickets.append(hydrator.enqueue_hydration(far_ids[i], host, Transform3D.IDENTITY,
			{"glb_path": M1 % far_ids[i], "collision": false}, {"distance_m": 500.0 + i}))
	var critical := hydrator.enqueue_hydration(SWORD, host, Transform3D.IDENTITY,
		{"glb_path": M1 % SWORD, "collision": false}, {"distance_m": 9000.0, "critical": true})
	_check(hydrator.pending_hydration_count() == 54, "54 requests queued")
	var telemetry := hydrator.get_hydration_telemetry()
	_check(telemetry.enqueued == 54 and telemetry.deduplicated_requests == 50, "dedup detected at enqueue (%d)" % telemetry.deduplicated_requests)
	var first := hydrator.pump_hydration_budget()
	_check(first.loads == 1 and first.completed[0] == critical, "critical request preempts distance and owns the only load")
	# The far sword shares the GLB the critical request just cached, so it
	# mounts in pump 1; every other unloaded GLB waits for the load cap.
	_check(first.completed.size() == 2 and first.completed[1] == tickets[51],
		"load cap defers every other unloaded GLB in pump 1, the cached sword rides along (%d)" % first.completed.size())
	var second := hydrator.pump_hydration_budget()
	_check(second.loads == 1 and second.completed.size() == 50, "pump 2 decodes the counter once and instances all 50 (%d)" % second.completed.size())
	var pumps := 2
	while hydrator.has_pending_hydration() and pumps < 10:
		hydrator.pump_hydration_budget()
		pumps += 1
	_check(pumps == 4, "remaining distinct GLBs stream one per frame (%d pumps)" % pumps)
	telemetry = hydrator.get_hydration_telemetry()
	_check(telemetry.unique_loads == 4 and telemetry.cache_misses == 4, "four unique decodes (%d/%d)" % [telemetry.unique_loads, telemetry.cache_misses])
	_check(telemetry.cache_hits == 50, "every duplicate instantiates from the cached PackedScene (%d)" % telemetry.cache_hits)
	_check(telemetry.completed == 54 and telemetry.failed == 0, "all requests mounted")
	var materials := {}
	var counters := 0
	for ticket: int in tickets:
		var result := hydrator.get_hydration_result(ticket)
		var node: Node3D = result.get("node")
		_check(node != null and node.get_parent() == host and result.hydrated_from == "m1_samples", "ticket %d mounted under host" % ticket)
		if node != null and result.entry_id == COUNTER:
			counters += 1
			for mi: Node in node.find_children("*", "MeshInstance3D", true, false):
				for s: int in (mi as MeshInstance3D).mesh.get_surface_count():
					var mat := (mi as MeshInstance3D).get_active_material(s)
					if mat != null:
						materials[mat.get_rid()] = true
	_check(counters == 50 and materials.size() > 0 and materials.size() <= 8,
		"50 counters share one cached material set (%d distinct materials)" % materials.size())
	# Zero budget still makes progress, one request per pump.
	hydrator.configure_hydration_budget({"frame_budget_ms": 0.0, "max_loads_per_frame": 4})
	for i: int in 3:
		hydrator.enqueue_hydration(COUNTER, host, Transform3D.IDENTITY, {"glb_path": M1 % COUNTER, "collision": false}, 1.0)
	_check(hydrator.pump_hydration_budget().processed == 1, "zero budget processes exactly one request")
	var cancel_ticket := hydrator.enqueue_hydration(COUNTER, host, Transform3D.IDENTITY, {"glb_path": M1 % COUNTER}, 99.0)
	_check(hydrator.cancel_hydration(cancel_ticket) and not hydrator.cancel_hydration(cancel_ticket), "cancel removes a queued request once")
	while hydrator.has_pending_hydration():
		hydrator.pump_hydration_budget(50.0)
	# LRU: queued requests protect their GLB, the rest evict least-recent first.
	_check(hydrator.get_hydration_telemetry().cache_size == 4, "four GLBs resident")
	var protected_ticket := hydrator.enqueue_hydration(HAMMER, host, Transform3D.IDENTITY, {"glb_path": M1 % HAMMER})
	var evicted := hydrator.evict_unused_cache(0)
	_check(evicted == 3 and hydrator.get_hydration_telemetry().cache_size == 1, "unused scenes evicted, queued GLB protected (%d)" % evicted)
	hydrator.pump_hydration_budget(50.0)
	_check(hydrator.get_hydration_result(protected_ticket).get("node") != null
		and hydrator.get_hydration_telemetry().cache_misses == 4, "protected GLB served without a re-decode")
	_check(hydrator.evict_unused_cache(0) == 1, "idle cache drains to zero")
	hydrator.set_lru_capacity(2)
	for id: String in [COUNTER, HAMMER, SWORD]:
		hydrator.enqueue_hydration(id, host, Transform3D.IDENTITY, {"glb_path": M1 % id})
	while hydrator.has_pending_hydration():
		hydrator.pump_hydration_budget(100.0)
	telemetry = hydrator.get_hydration_telemetry()
	_check(telemetry.cache_size == 2 and telemetry.evictions >= 5, "LRU capacity enforced (%d resident)" % telemetry.cache_size)
	# Freed parent: no orphan node is created.
	var doomed := Node3D.new()
	root.add_child(doomed)
	var orphan_ticket := hydrator.enqueue_hydration(COUNTER, doomed, Transform3D.IDENTITY, {"glb_path": M1 % COUNTER})
	doomed.free()
	hydrator.pump_hydration_budget(50.0)
	_check(hydrator.get_hydration_result(orphan_ticket).error == "parent_freed", "freed parent is reported, nothing mounted")
	_check(hydrator.take_completed_hydrations().size() > 50 and hydrator.get_hydration_telemetry().results_pending_pickup == 0,
		"completed results drain")
	var orphans_before := Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)
	host.free()
	hydrator.clear_cache()
	_check(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT) <= orphans_before, "async hierarchy frees without orphans")


func _test_hydrator_missing_glb(shared: WorldPool) -> void:
	var hammer := shared.get_entry(HAMMER)
	var sword := shared.get_entry(SWORD)
	var missing := hammer.duplicate(true)
	missing.assetId = "m210_missing_hammer"
	var lute := hammer.duplicate(true)
	lute.assetId = "m210_missing_lute"
	lute.world.role = "instrument"
	var pool := WorldPool.new()
	_check(pool.load_document(JSON.stringify({"schemaVersion": 1, "entries": [hammer, sword, missing, lute]})).get("ok", false),
		"synthetic missing-GLB pool validates")
	pool.attach_registry_entries([
		{"id": HAMMER, "category": "weapon_tool", "sizeClass": "small", "worldBakeRoute": "world_glb", "glbRelPath": M1 % HAMMER},
		{"id": SWORD, "category": "weapon_tool", "sizeClass": "small", "worldBakeRoute": "world_glb", "glbRelPath": M1 % SWORD},
		{"id": "m210_missing_hammer", "category": "weapon_tool", "sizeClass": "small", "worldBakeRoute": "world_glb",
			"glbRelPath": "res://assets/catalog/m210_missing_hammer.glb"},
		{"id": "m210_missing_lute", "category": "weapon_tool", "sizeClass": "small", "worldBakeRoute": "world_glb",
			"glbRelPath": "res://assets/catalog/m210_missing_lute.glb"},
	])
	_check(not pool.is_runtime_resolvable("m210_missing_hammer") and pool.is_runtime_resolvable(HAMMER), "disk check sees missing and present GLBs")
	var expected := str(pool.resolve_missing_asset_fallback("m210_missing_hammer").realized_id)
	_check(expected in [HAMMER, SWORD], "a same-role small weapon substitutes (%s)" % expected)
	var hydrator := Hydrator.new()
	hydrator._world_pool = pool
	var host := Node3D.new()
	root.add_child(host)
	var t_sub := hydrator.enqueue_hydration("m210_missing_hammer", host, Transform3D.IDENTITY, {"collision": false})
	var t_proxy := hydrator.enqueue_hydration("m210_missing_lute", host, Transform3D.IDENTITY, {"collision": false})
	while hydrator.has_pending_hydration():
		hydrator.pump_hydration_budget(200.0)
	var sub := hydrator.get_hydration_result(t_sub)
	var sub_node: Node3D = sub.get("node")
	_check(sub.substituted and sub.resolved_entry_id == expected and sub_node != null and sub_node.get_child_count() > 0,
		"missing GLB mounts the deterministic substitute (%s)" % sub.get("resolved_entry_id"))
	_check(sub_node != null and sub_node.get_meta("requested_entry_id", "") == "m210_missing_hammer", "substitute records the requested ID")
	var proxy := hydrator.get_hydration_result(t_proxy)
	var proxy_node: Node3D = proxy.get("node")
	_check(proxy.hydrated_from == "fallback" and proxy_node != null and proxy_node.get_child_count() > 0,
		"no substitute mounts a visible proxy, never an empty node")
	var telemetry := hydrator.get_hydration_telemetry()
	_check(telemetry.missing_glb_substituted == 1 and telemetry.missing_glb_proxy == 1, "missing-GLB telemetry %s/%s" % [telemetry.missing_glb_substituted, telemetry.missing_glb_proxy])
	var codes := []
	for warning: Dictionary in telemetry.warnings:
		codes.append(warning.code)
	_check(WorldPool.WARN_SUBSTITUTED in codes and WorldPool.WARN_UNRESOLVED in codes, "explicit warnings recorded %s" % [codes])
	host.free()
	hydrator.clear_cache()


# -----------------------------------------------------------------------------
# 8. Spawner registry: canonical resolution, pinned spawning, zero leaks
# -----------------------------------------------------------------------------

func _test_spawner_lifecycle() -> void:
	var registry := Catalog.new()
	registry.load_registry()
	var alias := registry.resolve_catalog_entry("c5_fau_woodland_red_fox")
	_check(alias.canonical_id == "c4_wildlife_red_fox" and alias.alias and alias.route == "world_glb", "alias resolves to its canonical entry")
	_check(registry.resolve_catalog_entry("c8_lnd_twin_falls_echo_pool").route == "landform_recipe", "recipe resolves with its route")
	_check(registry.resolve_catalog_entry("m210_nonexistent").is_empty(), "unknown ID resolves to nothing")
	var world_glb := 0
	for id: String in registry.get_world_pool().index_lookup("worldBakeRoute", "world_glb"):
		if registry.get_entry(id).get("worldBakeRoute") == "world_glb":
			world_glb += 1
	_check(world_glb == 2849, "every world_glb entry resolves through the registry by canonical ID (%d)" % world_glb)
	var pool := registry.get_world_pool()
	pool.set_runtime_resolver(func(id: String) -> bool: return id in FURNISHING_IDS)
	pool.reset_consumption()
	var query := {"category": "furnishing", "mode": "socket", "candidate_ids": PackedStringArray(FURNISHING_IDS)}
	var hydrator := Hydrator.new()
	var host := Node3D.new()
	root.add_child(host)
	var keys: Array[String] = []
	for i: int in 6:
		keys.append("m210/inn/socket/%d" % i)
	# Warm-up cycle fills caches; later cycles must not grow nodes or objects.
	var first_pick := {}
	var baseline := {}
	for cycle: int in 4:
		for key: String in keys:
			var spawned := registry.spawn_slot_asset(host, hydrator, query, 1234, key)
			_check(spawned.ok and spawned.node != null and spawned.entry_id in FURNISHING_IDS, "slot %s spawned (cycle %d)" % [key, cycle])
			if cycle == 0:
				first_pick[key] = spawned.entry_id
				_check(spawned.source == "rendezvous", "first spawn draws by rendezvous")
			else:
				_check(spawned.entry_id == first_pick[key] and spawned.source == "pinned", "respawn reuses the pinned asset")
		_check(host.get_child_count() == keys.size() and registry.spawned_slot_count() == keys.size(), "one node per slot")
		_check(registry.despawn_all_slot_assets(hydrator) == keys.size() and host.get_child_count() == 0, "despawn clears every slot")
		await process_frame
		if cycle == 1:
			baseline = _object_counts()
		elif cycle > 1:
			var now := _object_counts()
			_check(now.orphans <= baseline.orphans and now.nodes <= baseline.nodes, "no orphan or node growth after cycle %d %s vs %s" % [cycle, now, baseline])
			_check(now.objects <= baseline.objects + 8 and now.resources <= baseline.resources + 8, "no object/resource (RID) growth after cycle %d %s vs %s" % [cycle, now, baseline])
	_check(pool.consumption_count(first_pick[keys[0]]) >= 4, "spawns recorded in the coverage ledger")
	# Pins round-trip through a fresh registry (a reloaded save).
	var restored := Catalog.new()
	restored.load_registry()
	restored.get_world_pool().set_runtime_resolver(func(id: String) -> bool: return id in FURNISHING_IDS)
	_check(restored.import_slot_pins(registry.export_slot_pins()).imported == keys.size(), "slot pins export and import")
	for key: String in keys:
		var again := restored.select_slot_asset(query, 999, key)
		_check(again.intended_id == first_pick[key] and again.source == "pinned", "restored save keeps slot %s" % key)
	host.free()
	hydrator.clear_cache()


func _object_counts() -> Dictionary:
	return {
		"orphans": int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)),
		"nodes": int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)),
		"objects": int(Performance.get_monitor(Performance.OBJECT_COUNT)),
		"resources": int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT)),
	}


# -----------------------------------------------------------------------------
# 9. Five-stage coverage ledger
# -----------------------------------------------------------------------------

func _test_coverage(shared: WorldPool) -> void:
	var pool := WorldPool.new()
	pool._index = shared._index
	pool._entries = shared._entries
	pool._status = shared._status
	var live := {}
	for id: String in pool.index_lookup("pack", "pack_urban_section_kit"):
		live[id] = true
	pool.set_runtime_resolver(func(id: String) -> bool: return live.has(id))
	var report := pool.coverage_report()
	_check(report.totals.registered == 3092 and report.totals.reviewed == 3092, "registered and reviewed cover the catalog")
	_check(report.totals.compiled == 3088, "compiled = 2,849 meshes + 239 data routes (%d)" % report.totals.compiled)
	_check(report.totals.runtime_resolvable == 32, "runtime_resolvable follows the resolver (%d)" % report.totals.runtime_resolvable)
	_check((report.categories as Dictionary).size() == 16, "per-category ledger")
	var urban: Array = live.keys()
	urban.sort()
	for id: String in urban.slice(0, 10):
		pool.record_consumption(id, "city_dresser")
	pool.record_consumption("c5_fau_woodland_red_fox", "ecotone")
	_check(not pool.record_consumption("m210_unknown", "x"), "unknown consumption rejected")
	report = pool.coverage_report()
	_check(report.totals.composed_or_consumed == 10, "ten composed entries (%d)" % report.totals.composed_or_consumed)
	_check(report.anomalies == ["c4_wildlife_red_fox"], "consuming an unresolvable asset is an audit anomaly %s" % [report.anomalies])
	_check(report.unknown_consumptions == 1, "unknown consumption counted")
	_check(pool.coverage_stage(urban[0]) == "composed_or_consumed" and pool.coverage_stage(urban[20]) == "runtime_resolvable",
		"per-entry stage")
	for category: String in report.categories:
		var counts: Dictionary = report.categories[category]
		var previous := 1 << 30
		for stage: String in WorldPool.COVERAGE_STAGES:
			_check(int(counts[stage]) <= previous, "%s funnel is monotonic at %s" % [category, stage])
			previous = int(counts[stage])
	var registry := Catalog.new()
	registry.load_registry()
	var world_report := registry.build_world_coverage_report()
	_check(world_report.has("five_stage") and world_report.five_stage.totals.registered == 3092
		and world_report.has("all_16_categories_covered"), "registry coverage report carries the five-stage ledger additively")

extends SceneTree

## Headless verification suite for Wave B Seat 1:
## - Full 16-category metadata registry loading (`res://data/full_catalog_registry.json`)
## - Bounded LRU PackedScene cache with quality-tier memory budgets (`Low/Medium/High/Ultra`),
##   explicit `set_lru_capacity(cap)`, eviction ordering, and clean re-hydration
## - Deterministic nearest same-category + matching-culture/size baked GLB fallback for unbaked
##   registry assets (ZERO raw placeholder cubes / BoxMesh / FallbackVoxelRig)
## - Live hydrator telemetry (`get_hydrator_telemetry()`) and `orphan_delta == 0` on teardown

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []

const REQUIRED_CATEGORIES: Array[String] = [
	"biome_wonder",
	"building",
	"complex",
	"creature",
	"dish_tableware",
	"fauna",
	"flora",
	"furnishing",
	"garment",
	"narrative",
	"pet",
	"prop",
	"relic",
	"vessel",
	"weapon_tool",
	"weather_curtain",
]


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_suite()
	if _failures.is_empty():
		print("PASS headless_catalog_lru_hydrator checks=%d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_catalog_lru_hydrator: " + f)
		quit(1)
	return false


func _find_unbaked_entry_id(
	hydrator: SeedAssetHydrator,
	reg_entries: Array,
	target_cat: String,
	preferred_culture: String = ""
) -> String:
	var fallback_match: String = ""
	for raw_item: Variant in reg_entries:
		if not (raw_item is Dictionary):
			continue
		var d: Dictionary = raw_item as Dictionary
		var eid: String = str(d.get("id", ""))
		var cat: String = str(d.get("category", "")).to_lower()
		if cat != target_cat:
			continue
		if hydrator.has_formal_asset(eid):
			continue
		var cult: String = str(d.get("culture", "")).to_lower()
		if not preferred_culture.is_empty() and cult == preferred_culture:
			return eid
		if fallback_match.is_empty():
			fallback_match = eid
	return fallback_match


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# ------------------------------------------------------------------
	# 1. Load the current registry, including the Round 5 catalog expansion.
	# ------------------------------------------------------------------
	var reg: Dictionary = SeedAssetHydrator.load_full_catalog_registry("res://data/full_catalog_registry.json")
	_check(bool(reg.get("ok", false)), "load_full_catalog_registry returns ok=true")
	var source: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/full_catalog_registry.json"))
	var expected_count := int(source.totalEntries)
	_check(expected_count >= 2902 and source.entries.size() == expected_count and int(reg.count) == expected_count,
		"Registry indexes every unique catalog ID (got %d)" % int(reg.count))
	var reg_cats: Array = reg.get("categories", []) as Array
	_check(reg_cats.size() == 16, "registry covers all 16 categories (got %d)" % reg_cats.size())
	for req_cat: String in REQUIRED_CATEGORIES:
		_check(reg_cats.has(req_cat), "registry includes category %s" % req_cat)

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	var init_tel: Dictionary = hydrator.get_hydrator_telemetry()
	_check(int(init_tel.get("registry_total", 0)) == expected_count, "Telemetry matches the complete source registry")
	_check(int(init_tel.get("baked_available", 0)) >= 12, "telemetry baked_available >= 12 on minimal checkout (got %d)" % int(init_tel.get("baked_available", 0)))
	_check(int(init_tel.get("cache_size", -1)) == 0, "initial cache_size == 0")
	_check(int(init_tel.get("cache_hits", -1)) == 0, "initial cache_hits == 0")
	_check(int(init_tel.get("cache_misses", -1)) == 0, "initial cache_misses == 0")
	_check(int(init_tel.get("evictions", -1)) == 0, "initial evictions == 0")
	_check(int(init_tel.get("fallback_resolves", -1)) == 0, "initial fallback_resolves == 0")

	var wolf_meta: Dictionary = hydrator.get_registry_entry("cfam_wolf_grey_pack")
	_check(str(wolf_meta.get("category", "")) == "fauna", "get_registry_entry returns fauna for cfam_wolf_grey_pack")
	_check(str(wolf_meta.get("glbRelPath", "")) == "res://assets/catalog/glb/cfam_wolf_grey_pack.glb", "glbRelPath matches contract")
	_check(str(wolf_meta.get("metaRelPath", "")) == "res://assets/catalog/meta/cfam_wolf_grey_pack.meta.json", "metaRelPath matches contract")

	# ------------------------------------------------------------------
	# 2. Quality-tier LRU budgets & explicit set_lru_capacity
	# ------------------------------------------------------------------
	_check(hydrator.set_quality_tier("Low") == 128, "Low quality tier LRU budget == 128")
	_check(hydrator.set_quality_tier("Medium") == 256, "Medium quality tier LRU budget == 256")
	_check(hydrator.set_quality_tier("High") == 512, "High quality tier LRU budget == 512")
	_check(hydrator.set_quality_tier("Ultra") == 1024, "Ultra quality tier LRU budget == 1024")
	_check(hydrator.set_lru_capacity(3) == 3, "set_lru_capacity(3) updates budget to 3")
	_check(hydrator.get_lru_capacity() == 3, "get_lru_capacity() == 3")

	var stage: Node3D = Node3D.new()
	stage.name = "LruHydratorTestStage"
	root.add_child(stage)

	# ------------------------------------------------------------------
	# 3. LRU Caching, Touch-Promotion, Eviction & Clean Re-Hydration
	# ------------------------------------------------------------------
	var asset_a: String = "c9_wpn_dawn_giltridge_longsword"
	var asset_b: String = "c2_wep_copperanvil_runic_warhammer"
	var asset_c: String = "c1_furn_oak_abacus_shop_counter"
	var asset_d: String = "c4_ca_furn_basalt_quenching_oil_trough"

	var r_a1: Dictionary = hydrator.hydrate_asset(asset_a, stage, Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 0.0)))
	var r_b1: Dictionary = hydrator.hydrate_asset(asset_b, stage, Transform3D(Basis.IDENTITY, Vector3(3.0, 0.0, 0.0)))
	var r_c1: Dictionary = hydrator.hydrate_asset(asset_c, stage, Transform3D(Basis.IDENTITY, Vector3(6.0, 0.0, 0.0)))
	_check(bool(r_a1.get("ok", false)) and not bool(r_a1.get("fallback_resolved", true)), "baked asset A hydrated directly")
	_check(bool(r_b1.get("ok", false)) and not bool(r_b1.get("fallback_resolved", true)), "baked asset B hydrated directly")
	_check(bool(r_c1.get("ok", false)) and not bool(r_c1.get("fallback_resolved", true)), "baked asset C hydrated directly")

	var tel1: Dictionary = hydrator.get_hydrator_telemetry()
	_check(int(tel1.get("cache_size", -1)) == 3, "cache_size == 3 after 3 unique baked assets (got %d)" % int(tel1.get("cache_size", -1)))
	_check(int(tel1.get("cache_misses", -1)) == 3, "cache_misses == 3 (got %d)" % int(tel1.get("cache_misses", -1)))
	_check(int(tel1.get("cache_hits", -1)) == 0, "cache_hits == 0 (got %d)" % int(tel1.get("cache_hits", -1)))
	_check(int(tel1.get("evictions", -1)) == 0, "evictions == 0 before exceeding capacity")

	# Touch asset A -> cache HIT & promotes A to MRU (so B becomes LRU)
	var r_a2: Dictionary = hydrator.hydrate_asset(asset_a, stage, Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 3.0)))
	_check(bool(r_a2.get("ok", false)), "cached asset A re-hydrated on hit")
	var tel2: Dictionary = hydrator.get_hydrator_telemetry()
	_check(int(tel2.get("cache_hits", -1)) == 1, "cache_hits == 1 after hitting A (got %d)" % int(tel2.get("cache_hits", -1)))
	_check(int(tel2.get("cache_misses", -1)) == 3, "cache_misses stays 3 after cache hit")
	_check(int(tel2.get("evictions", -1)) == 0, "evictions stays 0 on cache hit")

	# Hydrate D -> exceeds cap=3, must evict B (LRU), keeping A (MRU), C, D
	var r_d1: Dictionary = hydrator.hydrate_asset(asset_d, stage, Transform3D(Basis.IDENTITY, Vector3(9.0, 0.0, 0.0)))
	_check(bool(r_d1.get("ok", false)), "baked asset D hydrated cleanly")
	var tel3: Dictionary = hydrator.get_hydrator_telemetry()
	_check(int(tel3.get("cache_size", -1)) == 3, "cache_size stays bounded at 3 after eviction (got %d)" % int(tel3.get("cache_size", -1)))
	_check(int(tel3.get("evictions", -1)) == 1, "evictions == 1 after inserting 4th asset (got %d)" % int(tel3.get("evictions", -1)))
	_check(int(tel3.get("cache_misses", -1)) == 4, "cache_misses == 4 after loading D")

	# Verify A is STILL cached (hit), while B was evicted (miss + clean re-hydration)
	var r_a3: Dictionary = hydrator.hydrate_asset(asset_a, stage, Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 6.0)))
	_check(bool(r_a3.get("ok", false)), "promoted asset A still hydrates cleanly")
	var tel4: Dictionary = hydrator.get_hydrator_telemetry()
	_check(int(tel4.get("cache_hits", -1)) == 2, "promoted asset A stayed in LRU cache (hits=%d)" % int(tel4.get("cache_hits", -1)))

	var r_b2: Dictionary = hydrator.hydrate_asset(asset_b, stage, Transform3D(Basis.IDENTITY, Vector3(3.0, 0.0, 6.0)))
	_check(bool(r_b2.get("ok", false)), "evicted asset B re-hydrates cleanly from disk")
	var audit_b2: Dictionary = hydrator.audit_subtree_for_temp_placeholders(r_b2.get("node", null) as Node)
	_check(bool(audit_b2.get("clean", false)) and int(audit_b2.get("mesh_total", 0)) >= 1, "re-hydrated asset B has real meshes and 0 placeholders")
	var tel5: Dictionary = hydrator.get_hydrator_telemetry()
	_check(int(tel5.get("cache_misses", -1)) == 5, "evicted asset B counted as cache miss on re-hydration (got %d)" % int(tel5.get("cache_misses", -1)))
	_check(int(tel5.get("evictions", -1)) == 2, "re-inserting B evicted C (evictions=%d)" % int(tel5.get("evictions", -1)))

	# Dynamically shrink LRU capacity -> immediate eviction
	hydrator.set_lru_capacity(1)
	var tel6: Dictionary = hydrator.get_hydrator_telemetry()
	_check(int(tel6.get("cache_size", -1)) == 1, "shrinking capacity to 1 trims cache_size to 1 (got %d)" % int(tel6.get("cache_size", -1)))
	_check(int(tel6.get("evictions", -1)) == 4, "shrinking capacity from 3 to 1 records 2 more evictions (got %d)" % int(tel6.get("evictions", -1)))

	# Restore reasonable capacity for fallback testing
	hydrator.set_lru_capacity(16)

	# ------------------------------------------------------------------
	# 4. Unbaked Registry Entry Deterministic Fallback (ZERO Placeholder Cubes!)
	# ------------------------------------------------------------------
	var reg_entries: Array = reg.get("entries", []) as Array
	var unbaked_building: String = _find_unbaked_entry_id(hydrator, reg_entries, "building", "kingdom_morningstar")
	var unbaked_furn_ca: String = _find_unbaked_entry_id(hydrator, reg_entries, "furnishing", "commonwealth_copperanvil")
	var unbaked_weapon_ms: String = _find_unbaked_entry_id(hydrator, reg_entries, "weapon_tool", "kingdom_morningstar")
	var unbaked_fauna: String = _find_unbaked_entry_id(hydrator, reg_entries, "fauna")
	var unbaked_creature: String = _find_unbaked_entry_id(hydrator, reg_entries, "creature")
	var unbaked_vessel: String = _find_unbaked_entry_id(hydrator, reg_entries, "vessel")
	var unbaked_flora: String = _find_unbaked_entry_id(hydrator, reg_entries, "flora")

	var unbaked_cases: Array[Dictionary] = [
		{"id": unbaked_building, "cat": "building", "expect_same_cat": true, "as_creature": false},
		{"id": unbaked_furn_ca, "cat": "furnishing", "expect_same_cat": true, "as_creature": false},
		{"id": unbaked_weapon_ms, "cat": "weapon_tool", "expect_same_cat": true, "as_creature": false},
		{"id": unbaked_fauna, "cat": "fauna", "expect_same_cat": true, "as_creature": true},
		{"id": unbaked_creature, "cat": "creature", "expect_same_cat": true, "as_creature": true},
		{"id": unbaked_vessel, "cat": "vessel", "expect_same_cat": false, "as_creature": false},
		{"id": unbaked_flora, "cat": "flora", "expect_same_cat": false, "as_creature": false},
	]

	var tested_fallbacks: int = 0
	# Fully baked categories (notably all 190 weapons) still need a missing-model
	# test. Append an unbaked future ID to an isolated registry for those cases.
	var fixture_entries: Array = reg_entries.duplicate()
	for spec: Dictionary in unbaked_cases:
		if str(spec.id).is_empty():
			var category: String = spec.cat
			var ids: Array = reg.by_category[category]
			_check(not ids.is_empty() and ids.all(func(id): return hydrator.has_formal_asset(id)),
				"Entire %s category is available before simulating an absent model" % category)
			spec.id = "lru_future_" + category
			fixture_entries.append({"id": spec.id, "category": category, "culture": "kingdom_morningstar"})
	if fixture_entries.size() > reg_entries.size():
		var fixture_path := "user://lru_future_catalog_%d.json" % OS.get_process_id()
		var fixture := FileAccess.open(fixture_path, FileAccess.WRITE)
		fixture.store_string(JSON.stringify({"entries": fixture_entries}))
		fixture.close()
		var isolated := hydrator.set_full_catalog_registry_path(fixture_path)
		_check(int(isolated.count) == fixture_entries.size(), "Fallback fixture contains the exact additional IDs")
		DirAccess.remove_absolute(ProjectSettings.globalize_path(fixture_path))
	var x_cursor: float = 20.0
	for spec: Dictionary in unbaked_cases:
		var uid: String = str(spec["id"])
		var ucat: String = str(spec["cat"])
		_check(not uid.is_empty(), "found unbaked %s entry in full_catalog_registry" % ucat)
		if uid.is_empty():
			continue

		var call_opts: Dictionary = {"as_creature": bool(spec["as_creature"])}
		var h1: Dictionary = hydrator.hydrate_asset(uid, stage, Transform3D(Basis.IDENTITY, Vector3(x_cursor, 0.0, 0.0)), call_opts)
		var h2: Dictionary = hydrator.hydrate_asset(uid, stage, Transform3D(Basis.IDENTITY, Vector3(x_cursor, 0.0, 8.0)), call_opts)
		x_cursor += 12.0
		tested_fallbacks += 2

		_check(bool(h1.get("ok", false)), "unbaked %s (%s) hydrated ok" % [ucat, uid])
		_check(bool(h1.get("fallback_resolved", false)), "unbaked %s (%s) flagged fallback_resolved=true" % [ucat, uid])
		_check(str(h1.get("hydrated_from", "")) == "catalog_fallback", "unbaked %s (%s) reports hydrated_from=catalog_fallback (got %s)" % [ucat, uid, str(h1.get("hydrated_from", ""))])
		_check(not bool(h1.get("used_temp_fallback", true)), "unbaked %s (%s) has used_temp_fallback=false" % [ucat, uid])

		var resolved_id_1: String = str(h1.get("resolved_entry_id", ""))
		var resolved_id_2: String = str(h2.get("resolved_entry_id", ""))
		_check(not resolved_id_1.is_empty() and resolved_id_1 == resolved_id_2, "fallback resolution is deterministic for %s (%s vs %s)" % [uid, resolved_id_1, resolved_id_2])

		if bool(spec["expect_same_cat"]):
			var resolved_reg: Dictionary = hydrator.get_registry_entry(resolved_id_1)
			_check(str(resolved_reg.get("category", "")) == ucat, "unbaked %s (%s) resolved to same-category baked GLB %s (cat=%s)" % [ucat, uid, resolved_id_1, str(resolved_reg.get("category", ""))])

		# Verify ZERO placeholder cubes / BoxMesh / CapsuleMesh / SphereMesh / FallbackVoxelRig
		var audit: Dictionary = hydrator.audit_subtree_for_temp_placeholders(h1.get("node", null) as Node)
		_check(bool(audit.get("clean", false)), "unbaked %s (%s) has 0 placeholder cubes (%s)" % [ucat, uid, str(audit.get("findings", []))])
		_check(int(audit.get("mesh_total", 0)) >= 1, "unbaked %s (%s) has real sculpted GLB meshes (got %d)" % [ucat, uid, int(audit.get("mesh_total", 0))])
		_check(int(audit.get("box_mesh_count", -1)) == 0, "unbaked %s (%s) box_mesh_count == 0" % [ucat, uid])

	# Verify copperanvil furnishing matches baked copperanvil trough (culture match!)
	if not unbaked_furn_ca.is_empty():
		var ca_probe: Dictionary = hydrator.hydrate_asset(unbaked_furn_ca, stage, Transform3D(Basis.IDENTITY, Vector3(110.0, 0.0, 0.0)))
		tested_fallbacks += 1
		var ca_resolved: String = str(ca_probe.get("resolved_entry_id", ""))
		var ca_reg: Dictionary = hydrator.get_registry_entry(ca_resolved)
		_check(str(ca_reg.get("category", "")) == "furnishing", "copperanvil furnishing resolved to furnishing (%s)" % ca_resolved)
		_check(str(ca_reg.get("culture", "")) == "commonwealth_copperanvil", "copperanvil furnishing matched commonwealth_copperanvil culture (%s)" % ca_resolved)

	var tel_final: Dictionary = hydrator.get_hydrator_telemetry()
	_check(int(tel_final.get("fallback_resolves", 0)) == tested_fallbacks, "telemetry fallback_resolves == %d (got %d)" % [tested_fallbacks, int(tel_final.get("fallback_resolves", 0))])
	_check(int(tel_final.get("cache_size", 0)) <= hydrator.get_lru_capacity(), "final cache_size within LRU budget")

	# ------------------------------------------------------------------
	# 5. Strict Mode & Non-Registry Unknown ID Backward Compatibility
	# ------------------------------------------------------------------
	var strict_res: Dictionary = hydrator.hydrate_character_v2_part("nonexistent_ac30_formal_part")
	_check(not bool(strict_res.get("ok", true)) and bool(strict_res.get("strict_rejected", false)), "strict character v2 rejects missing formal asset")

	var unknown_res: Dictionary = hydrator.hydrate_asset("unbaked_sample_architectural_id", stage, Transform3D(Basis.IDENTITY, Vector3(130.0, 0.0, 0.0)), {"fallback_size": Vector3(5.0, 4.0, 5.0)})
	_check(bool(unknown_res.get("ok", false)) and str(unknown_res.get("hydrated_from", "")) == "fallback", "non-registry synthetic ID preserves legacy fallback source")

	# ------------------------------------------------------------------
	# 6. Full Teardown & Strict orphan_delta == 0 Verification
	# ------------------------------------------------------------------
	root.remove_child(stage)
	var rel_stage: Dictionary = hydrator.release_hydrated_hierarchy(stage)
	_check(bool(rel_stage.get("ok", false)) and int(rel_stage.get("freed_nodes", 0)) > 0, "release_hydrated_hierarchy freed test stage cleanly")
	hydrator.clear_cache()

	var post_tel: Dictionary = hydrator.get_hydrator_telemetry()
	_check(int(post_tel.get("cache_size", -1)) == 0, "clear_cache empties LRU cache")
	_check(int(post_tel.get("evictions", -1)) == 0, "clear_cache resets eviction counter")
	_check(int(post_tel.get("fallback_resolves", -1)) == 0, "clear_cache resets fallback_resolves counter")

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - baseline_orphans
	_check(orphan_delta == 0, "strict orphan_delta == 0 after full teardown (got delta=%d, baseline=%d, final=%d)" % [orphan_delta, baseline_orphans, final_orphans])

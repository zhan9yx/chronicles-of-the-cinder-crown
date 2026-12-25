extends SceneTree

## Headless verifier for Wave 5 Package V5-08: Greyharbor Plaza & Functional Life Clusters.
## Run: godot --headless --path godot --script res://tests/v5_08/headless_v5_08_plaza_clusters.gd
##
## Proves all V5-08 hard acceptance criteria in live Godot 4.7 headless runtime:
##   1. All 3 planned frontage arcs materialized in Greyharbor Plaza (`frontage_arcs_realized == 3`)
##      using real reviewed baked catalog buildings (zero stretched placeholder boxes).
##   2. All 4 concentric paving rings (`focal_medallion`, `inner_promenade`, `seating_ring`,
##      `market_apron`) emit real 3D Layout v2 ArrayMesh surface regions aligned to `surface_binding.v2.json`.
##   3. At least 6 multi-role functional life clusters (`clusters >= 6`), each with >= 3 complementary
##      asset roles (`min_roles_per_cluster >= 3`), including merchant stall clusters, `eco_canopy_clusters`
##      tree-pit groves, shopfront entrance thresholds, and central landmark + social seating.
##   4. Original 2.0-4.4m `reserved_event_ring` stays 100% clear of obstructions across ALL dressed props
##      and buildings (including legacy terrace scatter).
##   5. Building/prop overlaps == 0, grounding gap <= 0.01m (10mm), zero orphan node leaks on teardown.

const Expansion = preload("res://scripts/seed_city_expansion.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")
const Plan = preload("res://data/capital_site_plan.json")
const Relief = preload("res://data/capital_relief_v05.json")
const Comp = preload("res://data/capital_composition_v06.json")

var _checks: int = 0
var _errors: int = 0


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		push_error("V5_08 FAIL: " + msg)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must run headless")
	var orphan_base: int = Node.get_orphan_node_ids().size()

	var pool: SeedWorldAssetPool = Expansion.WorldPool.shared()
	_check(bool(pool.status().get("ok", false)), "native world asset pool ready: %s" % str(pool.status()))
	if _errors > 0:
		print("V5_08_PLAZA checks=%d failures=%d" % [_checks, _errors])
		quit(1)
		return

	_verify_plaza_spec_and_event_ring_guard()
	_verify_full_greyharbor_plaza_materialization(pool)
	_verify_full_dress_capital_integration()

	var orphan_delta: int = Node.get_orphan_node_ids().size() - orphan_base
	_check(orphan_delta == 0, "zero orphan nodes leaked on teardown (delta=%d)" % orphan_delta)
	print("V5_08_PLAZA checks=%d failures=%d" % [_checks, _errors])
	quit(1 if _errors > 0 else 0)


func _verify_plaza_spec_and_event_ring_guard() -> void:
	var plaza_plan: Dictionary = Expansion.compose_plaza_plan("market_plaza")
	var rings: Array = plaza_plan.get("paving_rings", []) as Array
	var arcs: Array = plaza_plan.get("frontage_arcs", []) as Array
	var clusters: Array = plaza_plan.get("life_clusters", []) as Array
	var ev: Dictionary = plaza_plan.get("reserved_event_ring", {}) as Dictionary

	_check(rings.size() == 4, "market_plaza defines all 4 concentric paving rings (got %d)" % rings.size())
	_check(arcs.size() == 3, "market_plaza defines all 3 enclosing frontage arcs (got %d)" % arcs.size())
	_check(clusters.size() >= 6, "market_plaza defines >= 6 multi-role life clusters (got %d)" % clusters.size())
	_check(is_equal_approx(float(ev.get("inner_r", 0.0)), 2.0) and is_equal_approx(float(ev.get("outer_r", 0.0)), 4.4),
		"reserved_event_ring preserves original 2.0-4.4m contract")

	# Verify reserved_event_ring intrusion detector
	var world_ring := {"world_center": Vector2(48.5, -452.2), "inner_r": 2.0, "outer_r": 4.4}
	_check(not PlazaRuntime.intrudes_reserved_event_ring(Vector2(48.5, -452.2), 1.5, world_ring),
		"central landmark inside r=2.0m clears event ring")
	_check(PlazaRuntime.intrudes_reserved_event_ring(Vector2(48.5 + 3.1, -452.2), 0.5, world_ring),
		"obstruction at r=3.1m inside 2.0-4.4m ring is detected")
	_check(not PlazaRuntime.intrudes_reserved_event_ring(Vector2(48.5 + 5.6, -452.2), 0.9, world_ring),
		"outer seating at r=5.6m with 0.9m radius clears event ring")


func _verify_full_greyharbor_plaza_materialization(pool: SeedWorldAssetPool) -> void:
	var hydrator := SeedAssetHydrator.new()
	var stream := SeedWorldStream.new()
	root.add_child(stream)
	var plan: Dictionary = Plan.data
	var relief: Dictionary = Relief.data
	var cuts: Array = Comp.data.legacyTerraceCuts
	stream.configure_relief_v5(relief, {})
	stream.configure_composition_v6(cuts.map(func(c: Dictionary): return c.terraceId), cuts)
	var terraces: Array = stream._apply_legacy_terrace_cuts(plan.terraces, stream._legacy_terrace_cuts_cache).terraces
	stream._terraces_cache = terraces

	var city := SeedCityDresser.new()
	stream.add_child(city)
	city.configure_relief_v5(relief, {})
	city._build_exclusion_volumes(plan, {}, plan.connectors)
	city._plan_round5_city(plan, terraces, hydrator)
	var exp_report: Dictionary = city._plan_expansion(plan, terraces, hydrator)

	var mat_all: Dictionary = exp_report.get("plaza_materialization", {}) as Dictionary
	var mat: Dictionary = mat_all.get("market_plaza", {}) as Dictionary
	_check(not mat.is_empty(), "market_plaza materialization report emitted by _plan_expansion")
	_check(bool(mat.get("ok", false)), "market_plaza materialization report ok=true (rejected=%s)" % str(mat.get("rejected", [])))

	# 1. Hard check: All 3 planned frontage arcs materialized
	var arcs_realized: int = int(mat.get("frontage_arcs_realized", 0))
	var bays_realized: int = int(mat.get("frontage_bays_realized", 0))
	_check(arcs_realized == 3, "frontage_arcs_realized == 3 (got %d: %s)" % [arcs_realized, str(mat.get("frontage_arc_ids_realized", []))])
	_check(bays_realized >= 6, "frontage_bays_realized >= 6 (got %d)" % bays_realized)

	var plaza_root: Node3D = city.get_plaza_root()
	_check(plaza_root != null, "PlazaMaterialization node mounted under SeedCityDresser")
	var arcs_root: Node = plaza_root.get_node_or_null("Plaza_market_plaza/FrontageArcs") if plaza_root != null else null
	_check(arcs_root != null and arcs_root.get_child_count() == 3, "FrontageArcs scene subtree has all 3 arc nodes")
	var mounted_arc_meshes: int = 0
	for bay: Dictionary in (mat.get("frontage_bays", []) as Array):
		var eid: String = str(bay.get("entry_id", ""))
		_check(pool.is_reviewed(eid), "frontage bay %s uses reviewed catalog asset %s" % [bay.bay_id, eid])
		_check(float(bay.get("support_gap_m", 99.0)) <= 0.01, "frontage bay %s grounding gap <= 10mm" % bay.bay_id)
		var bay_node: Node = arcs_root.get_node_or_null("Arc_%s/%s" % [bay.arc_id, bay.bay_id]) if arcs_root != null else null
		_check(bay_node != null and bay_node.get_child_count() >= 1, "frontage bay %s mounted real baked .glb parts" % bay.bay_id)
		if bay_node != null:
			mounted_arc_meshes += bay_node.get_child_count()
	_check(mounted_arc_meshes >= 6, "frontage arcs materialized >= 6 real mesh parts (got %d)" % mounted_arc_meshes)

	# 2. Hard check: All 4 concentric paving rings emit real Layout v2 surface regions aligned to surface_binding.v2.json
	var rings_realized: int = int(mat.get("paving_rings_realized", 0))
	_check(rings_realized == 4, "paving_rings_realized == 4 (got %d)" % rings_realized)
	_check(bool(mat.get("surface_binding_strict_ok", false)), "surface_binding.v2.json strict loader verification passed")
	var rings_root: Node = plaza_root.get_node_or_null("Plaza_market_plaza/PavingRings") if plaza_root != null else null
	_check(rings_root != null, "PavingRings scene subtree exists")
	var expected_ring_ids := ["focal_medallion", "inner_promenade", "seating_ring", "market_apron"]
	for rid: String in expected_ring_ids:
		var rnode: MeshInstance3D = rings_root.get_node_or_null("Ring_%s" % rid) as MeshInstance3D if rings_root != null else null
		_check(rnode != null and rnode.mesh != null, "paving ring Ring_%s has live ArrayMesh" % rid)
		if rnode != null and rnode.mesh != null:
			var arrs: Array = rnode.mesh.surface_get_arrays(0)
			_check((arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() >= 12, "Ring_%s has vertices" % rid)
			_check(arrs[Mesh.ARRAY_TEX_UV2] != null and (arrs[Mesh.ARRAY_TEX_UV2] as PackedVector2Array).size() > 0, "Ring_%s carries Layout v2 UV2 kit channels" % rid)
			_check(arrs[Mesh.ARRAY_CUSTOM2] != null and (arrs[Mesh.ARRAY_CUSTOM2] as PackedFloat32Array).size() > 0, "Ring_%s carries Layout v2 CUSTOM2 zone channels" % rid)
			var k_idx: int = int(rnode.get_meta("kit_primary", -1))
			var k_spec: Dictionary = PlazaRuntime.get_surface_layer_spec(k_idx)
			_check(not k_spec.is_empty() and str(k_spec.get("kitId", "")) == str(rnode.get_meta("kit_primary_id", "")),
				"Ring_%s primary kit %d matches surface_binding.v2.json (%s)" % [rid, k_idx, str(k_spec.get("kitId", ""))])
			_check(rnode.material_override is ShaderMaterial, "Ring_%s bound to production ShaderMaterial" % rid)

	# 3. Hard check: >= 6 multi-role functional life clusters, each >= 3 complementary roles
	var clusters_realized: int = int(mat.get("clusters_realized", 0))
	var min_roles: int = int(mat.get("min_roles_per_cluster", 0))
	var eco_canopies: int = int(mat.get("eco_canopy_count", 0))
	_check(clusters_realized >= 6, "clusters_realized >= 6 (got %d)" % clusters_realized)
	_check(min_roles >= 3, "min_roles_per_cluster >= 3 (got %d)" % min_roles)
	_check(eco_canopies >= 2, "tree-pit shade groves mount >= 2 eco_canopy_clusters multi-voxel canopies (got %d)" % eco_canopies)

	var kinds_seen := {}
	for clu: Dictionary in (mat.get("life_clusters", []) as Array):
		kinds_seen[str(clu.get("kind", ""))] = true
		_check(int(clu.get("role_count", 0)) >= 3, "cluster %s has >= 3 complementary roles (got %d)" % [clu.id, int(clu.get("role_count", 0))])
	for req_kind: String in ["merchant_stall", "tree_shade_grove", "shopfront_threshold", "central_civic"]:
		_check(kinds_seen.has(req_kind), "required functional cluster kind realized: %s" % req_kind)

	# 4. Hard check: 2.0-4.4m reserved event ring 100% clear, 0 overlaps, <= 10mm grounding gap
	_check(int(mat.get("event_ring_intrusions", -1)) == 0,
		"2.0-4.4m reserved_event_ring intrusions == 0 (got %d)" % int(mat.get("event_ring_intrusions", -1)))
	_check(int(mat.get("building_overlaps", -1)) == 0,
		"building_overlaps == 0 (got %d)" % int(mat.get("building_overlaps", -1)))
	_check(int(mat.get("prop_overlaps", -1)) == 0,
		"prop_overlaps == 0 (got %d)" % int(mat.get("prop_overlaps", -1)))
	_check(float(mat.get("max_grounding_gap_m", 99.0)) <= 0.01,
		"max_grounding_gap_m <= 0.01m (got %.4f)" % float(mat.get("max_grounding_gap_m", 99.0)))

	print("V5_08_SUMMARY ", JSON.stringify({
		"frontage_arcs_realized": arcs_realized,
		"frontage_bays_realized": bays_realized,
		"paving_rings_realized": rings_realized,
		"clusters_realized": clusters_realized,
		"min_roles_per_cluster": min_roles,
		"eco_canopy_count": eco_canopies,
		"event_ring_intrusions": int(mat.get("event_ring_intrusions", -1)),
		"building_overlaps": int(mat.get("building_overlaps", -1)),
		"prop_overlaps": int(mat.get("prop_overlaps", -1)),
		"max_grounding_gap_m": float(mat.get("max_grounding_gap_m", 0.0)),
		"surface_binding_strict_ok": bool(mat.get("surface_binding_strict_ok", false)),
	}))

	stream.free()


func _verify_full_dress_capital_integration() -> void:
	# Verify full dress_capital() preserves 0 event-ring intrusions, 0 building overlaps, and 0 fallbacks
	var hydrator := SeedAssetHydrator.new()
	var stream := SeedWorldStream.new()
	root.add_child(stream)
	var layout: Dictionary = stream.build_true_scale_world(hydrator, null, "High")
	_check(bool(layout.get("ok", false)), "full Capital build_true_scale_world succeeded")
	var dressing: Dictionary = layout.get("city_dressing", {}) as Dictionary
	var mat_all: Dictionary = dressing.get("plaza_materialization", {}) as Dictionary
	var mat: Dictionary = mat_all.get("market_plaza", {}) as Dictionary
	_check(bool(mat.get("ok", false)), "full dress_capital market_plaza materialization ok=true (rejected=%s)" % str(mat.get("rejected", [])))
	_check(int(mat.get("frontage_arcs_realized", 0)) == 3, "full Capital frontage_arcs_realized == 3")
	_check(int(mat.get("paving_rings_realized", 0)) == 4, "full Capital paving_rings_realized == 4")
	_check(int(mat.get("clusters_realized", 0)) >= 6, "full Capital clusters_realized >= 6 (got %d)" % int(mat.get("clusters_realized", 0)))
	_check(int(mat.get("min_roles_per_cluster", 0)) >= 3, "full Capital min_roles_per_cluster >= 3 (got %d)" % int(mat.get("min_roles_per_cluster", 0)))
	_check(int(mat.get("event_ring_intrusions", -1)) == 0, "full Capital 2.0-4.4m event ring 100%% clear (got %d)" % int(mat.get("event_ring_intrusions", -1)))
	_check(int(dressing.get("building_overlap_count", -1)) == 0, "full Capital building_overlap_count == 0")
	_check(int(dressing.get("fallback_count", -1)) == 0, "full Capital fallback_count == 0")

	stream.clear_world()
	root.remove_child(stream)
	stream.free()
	hydrator.clear_cache()

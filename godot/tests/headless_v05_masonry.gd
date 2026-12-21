extends SceneTree

## WP-050-N Headless Masonry, Plinth, Vaulted Undercroft & Climbing Street Verifier.
##
## Strictly headless test exercising `SeedMountainCity.build_city_patch(...)`,
## `SeedPlinthBuilder`, and `SeedStreetBuilder` against realistic multi-tier data
## derived from `res://data/capital_relief_v05.json`.
##
## Verifies:
## - All 4 active PlinthKinds (`LowPlinth`, `MasonrySkirt`, `SemiBasement`, `VaultedPiers`) + `Rejected` skip
## - RetainingWallRuns (split around vaulted passageways + splayed bridge wing-walls)
## - All 5 StreetKinds (`MainAxis`, `NormalStreet`, `SteepStreet`, `StairStreet`, `SwitchbackBridge`)
## - Zero single-box placeholder plinths/walls/bridges (verified via sub-node & triangle/normal counts)
## - Exact stair contract: 0.1875 m riser, 0.375 m tread, <= 16 steps/flight, >= 2.0 m landing, <= 0.30 m step
## - Real hollow collision clearances (BOTH analytic 3D OBB checks AND live Jolt raycasts!):
##     >= 2.2 m clear through SemiBasement doorways & VaultedPiers arch bays
##     >= 4.0 m clear under vaulted stone bridges (>= 8.5 m harbor navigable bridge, >= 3.0 m canal timber bridge)
## - Zero grounding gap > 25 mm against local terrain samples
## - Clean MC catalog hydration hook (rejects fallback boxes, mounts real catalog nodes with 0 leaks)
## - Zero orphan node leaks after `queue_free()`.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v05_masonry.gd

const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"

var _phase: int = 0
var _phys_frames: int = 0
var _teardown_frames: int = 0
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()
var _orphan_baseline: int = 0
var _root_children_baseline: int = 0
var _world_anchor: Node3D = null
var _patch: Node3D = null
var _solution: Dictionary = {}


class _StubHydrator extends RefCounted:
	var mode: String = "fallback"
	var calls: int = 0

	func hydrate_asset(entry_id: String, _parent: Node3D, xform: Transform3D, opts: Dictionary = {}) -> Dictionary:
		calls += 1
		var n := Node3D.new()
		n.name = str(opts.get("node_name", entry_id))
		n.transform = xform
		n.set_meta("stub_entry_id", entry_id)
		return {
			"ok": true,
			"entry_id": entry_id,
			"hydrated_from": mode,
			"node": n,
		}


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] headless_v05_masonry: " + msg)


func _physics_process(_delta: float) -> bool:
	match _phase:
		0:
			_phase_build_patch()
			_phase = 1
		1:
			_phys_frames += 1
			if _phys_frames >= 3:
				_phase_verify_all()
				_phase_teardown()
				_phase = 2
				_teardown_frames = 0
		2:
			_teardown_frames += 1
			if _teardown_frames >= 4:
				_phase_verify_zero_leaks_and_quit()
				_phase = 3
	return false


func _phase_build_patch() -> void:
	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_root_children_baseline = root.get_child_count()

	var plan: Dictionary = SeedMountainCity.load_plan_dict(RELIEF_PLAN_PATH)
	_expect(not plan.is_empty(), "Loaded res://data/capital_relief_v05.json successfully")
	if plan.is_empty():
		return

	_solution = SeedMountainCity.build_solution_from_plan_dict(plan, {
		"include_rejected_probe": true,
		"include_harbor_nav_bridge": true,
	})
	_expect(not _solution.is_empty(), "build_solution_from_plan_dict produced non-empty solution")

	# Verify PascalCase + snake_case enum normalization for both PlinthKind and StreetKind
	_expect(SeedPlinthBuilder.normalize_plinth_kind("LowPlinth") == "low_plinth", "PascalCase LowPlinth normalized")
	_expect(SeedPlinthBuilder.normalize_plinth_kind("MasonrySkirt") == "masonry_skirt", "PascalCase MasonrySkirt normalized")
	_expect(SeedPlinthBuilder.normalize_plinth_kind("SemiBasement") == "semi_basement", "PascalCase SemiBasement normalized")
	_expect(SeedPlinthBuilder.normalize_plinth_kind("VaultedPiers") == "vaulted_piers", "PascalCase VaultedPiers normalized")
	_expect(SeedPlinthBuilder.normalize_plinth_kind("Rejected") == "rejected", "PascalCase Rejected normalized")
	_expect(SeedStreetBuilder.normalize_street_kind("MainAxis", 0.02, "e", 0) == "main_axis", "PascalCase MainAxis normalized")
	_expect(SeedStreetBuilder.normalize_street_kind("NormalStreet", 0.04, "e", 0) == "normal_street", "PascalCase NormalStreet normalized")
	_expect(SeedStreetBuilder.normalize_street_kind("SteepStreet", 0.12, "e", 0) == "steep_street", "PascalCase SteepStreet normalized")
	_expect(SeedStreetBuilder.normalize_street_kind("StairStreet", 0.30, "e", 0) == "stair_street", "PascalCase StairStreet normalized")
	_expect(SeedStreetBuilder.normalize_street_kind("SwitchbackBridge", 0.05, "e", 1) == "switchback_bridge", "PascalCase SwitchbackBridge normalized")

	# Verify hydrator fallback rejection & real catalog acceptance without leaking any nodes
	var fallback_hyd := _StubHydrator.new()
	fallback_hyd.mode = "fallback"
	var catalog_hyd := _StubHydrator.new()
	catalog_hyd.mode = "catalog"

	var test_parent := Node3D.new()
	var rejected_fb: Node3D = SeedPlinthBuilder.try_hydrate_real_mc_module(
		fallback_hyd, "mc13_colossal_blind_arcade_retaining_wall", test_parent, Transform3D.IDENTITY, {}
	)
	_expect(rejected_fb == null and test_parent.get_child_count() == 0, "try_hydrate_real_mc_module rejects and frees fallback placeholder nodes")

	var accepted_cat: Node3D = SeedPlinthBuilder.try_hydrate_real_mc_module(
		catalog_hyd, "mc13_colossal_blind_arcade_retaining_wall", test_parent, Transform3D.IDENTITY, {}
	)
	_expect(accepted_cat != null and test_parent.get_child_count() == 1, "try_hydrate_real_mc_module mounts real catalog MC modules")
	test_parent.free()

	# Also verify minimal PlinthSolution-only (empty geom_dict) & minimal RetainingWallRun-only (empty detail_dict) paths
	var plinth_pairs: Array = _solution.get("plinths", []) as Array
	var min_tested: bool = false
	for pp_raw: Variant in plinth_pairs:
		if pp_raw is Dictionary:
			var sol_only: Dictionary = (pp_raw as Dictionary).get("solution", {}) as Dictionary
			if str(sol_only.get("kind", "")) == "semi_basement":
				var min_node: Node3D = SeedPlinthBuilder.build_plinth_node(sol_only, {})
				_expect(min_node != null, "build_plinth_node succeeds with minimal PlinthSolution and empty geom_dict")
				if min_node != null:
					var mst: Dictionary = min_node.get_meta("stats", {}) as Dictionary
					_expect(int(mst.get("triangle_count", 0)) >= 80, "Minimal SemiBasement plinth has multi-part mesh (tris=%d)" % int(mst.get("triangle_count", 0)))
					min_node.free()
				min_tested = true
				break
	_expect(min_tested, "Tested minimal PlinthSolution-only builder fallback")

	var rw_pairs: Array = _solution.get("retaining_walls", []) as Array
	if not rw_pairs.is_empty():
		var run_only: Dictionary = (rw_pairs[0] as Dictionary).get("run", {}) as Dictionary
		var min_rw: Node3D = SeedPlinthBuilder.build_retaining_wall_run(run_only, {})
		_expect(min_rw != null, "build_retaining_wall_run succeeds with empty detail_dict")
		if min_rw != null:
			var rwst: Dictionary = min_rw.get_meta("stats", {}) as Dictionary
			_expect(int(rwst.get("triangle_count", 0)) >= 60, "Minimal RetainingWallRun builds coursed masonry (tris=%d)" % int(rwst.get("triangle_count", 0)))
			min_rw.free()

	# Build full MountainCityPatch into live SceneTree with Jolt Physics enabled!
	_world_anchor = Node3D.new()
	_world_anchor.name = "V05MasonryTestWorld"
	root.add_child(_world_anchor)

	_patch = SeedMountainCity.build_city_patch(_solution, fallback_hyd, {
		"node_name": "MountainCityPatch",
	})
	_expect(_patch != null, "SeedMountainCity.build_city_patch returned valid Node3D")
	if _patch != null:
		_world_anchor.add_child(_patch)


func _phase_verify_all() -> void:
	if _patch == null or not is_instance_valid(_patch):
		_expect(false, "MountainCityPatch not mounted")
		return

	var stats: Dictionary = SeedMountainCity.query_patch_stats(_patch)
	_expect(not stats.is_empty(), "query_patch_stats returned populated stats dictionary")

	# 1. Hierarchy & clean metadata contract for SeedReliefProbe and WP-050-R
	var g_plinths: Node3D = _patch.get_node_or_null("Plinths") as Node3D
	var g_retain: Node3D = _patch.get_node_or_null("RetainingWalls") as Node3D
	var g_streets: Node3D = _patch.get_node_or_null("ClimbingStreets") as Node3D
	var g_bridges: Node3D = _patch.get_node_or_null("VaultedBridges") as Node3D

	_expect(g_plinths != null and str(g_plinths.get_meta("relief_category", "")) == "plinth", "Plinths group present with relief_category=plinth")
	_expect(g_retain != null and str(g_retain.get_meta("relief_category", "")) == "retaining", "RetainingWalls group present with relief_category=retaining")
	_expect(g_streets != null and str(g_streets.get_meta("relief_category", "")) == "street", "ClimbingStreets group present with relief_category=street")
	_expect(g_bridges != null and str(g_bridges.get_meta("relief_category", "")) == "bridge", "VaultedBridges group present with relief_category=bridge")

	# 2. All 4 active PlinthKinds present & Rejected skipped
	var pbk: Dictionary = stats.get("plinths_by_kind", {}) as Dictionary
	_expect(int(pbk.get("low_plinth", 0)) >= 1, "LowPlinth count >= 1 (got %d)" % int(pbk.get("low_plinth", 0)))
	_expect(int(pbk.get("masonry_skirt", 0)) >= 1, "MasonrySkirt count >= 1 (got %d)" % int(pbk.get("masonry_skirt", 0)))
	_expect(int(pbk.get("semi_basement", 0)) >= 1, "SemiBasement count >= 1 (got %d)" % int(pbk.get("semi_basement", 0)))
	_expect(int(pbk.get("vaulted_piers", 0)) >= 1, "VaultedPiers count >= 1 (got %d)" % int(pbk.get("vaulted_piers", 0)))
	_expect(int(stats.get("skipped_rejected_plinths", 0)) == 1, "Rejected plinth cleanly skipped (got %d)" % int(stats.get("skipped_rejected_plinths", 0)))
	_expect(g_plinths.get_node_or_null("Plinth_bld_rejected_cliff_probe") == null, "Rejected plinth produced zero scene node")

	# 3. RetainingWalls & all 5 StreetKinds present
	_expect(int(stats.get("retaining_wall_count", 0)) >= 5, "RetainingWall runs built >= 5 (got %d)" % int(stats.get("retaining_wall_count", 0)))
	var sbk: Dictionary = stats.get("streets_by_kind", {}) as Dictionary
	_expect(int(sbk.get("main_axis", 0)) >= 1, "MainAxis street built (got %d)" % int(sbk.get("main_axis", 0)))
	_expect(int(sbk.get("normal_street", 0)) >= 1, "NormalStreet built (got %d)" % int(sbk.get("normal_street", 0)))
	_expect(int(sbk.get("steep_street", 0)) >= 1, "SteepStreet built (got %d)" % int(sbk.get("steep_street", 0)))
	_expect(int(sbk.get("stair_street", 0)) >= 1, "StairStreet built (got %d)" % int(sbk.get("stair_street", 0)))
	_expect(int(stats.get("bridge_edge_count", 0)) >= 4, "Vaulted bridges built >= 4 (got %d)" % int(stats.get("bridge_edge_count", 0)))

	# 4. ZERO single-box placeholder plinths / walls / bridges + outward normals + shader material
	_verify_zero_placeholder_geometry(g_plinths, g_retain, g_streets, g_bridges)

	# 5. Exact StairStreet geometry & collision verification (0.1875 m riser, 0.375 m tread, <= 16 steps/flight, >= 2.0 m landing)
	_verify_stair_contracts(g_streets)

	# 6. Grounding gap <= 25 mm across all plinths vs local terrain samples
	_verify_plinth_grounding(g_plinths)

	# 7. True multi-layer hollow collision clearances (Analytic 3D OBB + Live Jolt Physics Raycasts!)
	_verify_hollow_apertures_and_bridges()

	print("MASONRY_STATS ", JSON.stringify(stats))


func _verify_zero_placeholder_geometry(
	g_plinths: Node3D,
	g_retain: Node3D,
	g_streets: Node3D,
	g_bridges: Node3D
) -> void:
	var shader_mats_found: int = 0
	var outward_top_norms_ok: int = 0
	var outward_bot_norms_ok: int = 0

	for pnode: Node in g_plinths.get_children():
		var st: Dictionary = pnode.get_meta("stats", {}) as Dictionary
		var kind: String = str(pnode.get_meta("plinth_kind", ""))
		var mparts: int = int(st.get("mesh_part_count", 0))
		var tris: int = int(st.get("triangle_count", 0))
		var min_tris: int = 120 if (kind == "semi_basement" or kind == "vaulted_piers") else 60
		_expect(mparts >= 2, "Plinth %s (%s) must have >= 2 distinct mesh parts (got %d)" % [pnode.name, kind, mparts])
		_expect(tris >= min_tris, "Plinth %s (%s) must not be a placeholder box (tris=%d < %d)" % [pnode.name, kind, tris, min_tris])
		if kind == "masonry_skirt":
			_expect(int(st.get("porch_step_count", 0)) >= 1, "MasonrySkirt %s has stepped entrance porch stairs (steps=%d)" % [pnode.name, int(st.get("porch_step_count", 0))])
		elif kind == "semi_basement":
			_expect(pnode.get_node_or_null("PlinthTimberLintelsMesh") != null, "SemiBasement %s has recessed timber lintels mesh" % pnode.name)
			_expect(pnode.get_node_or_null("PlinthIronGrillesMesh") != null, "SemiBasement %s has iron lightwell grille mesh" % pnode.name)
		elif kind == "vaulted_piers":
			_expect(int(st.get("pier_count", 0)) >= 2, "VaultedPiers %s has segmented piers (got %d)" % [pnode.name, int(st.get("pier_count", 0))])
			_expect(int(st.get("arch_bay_count", 0)) >= 1, "VaultedPiers %s has multi-voussoir arch bays" % pnode.name)
			_expect(int(st.get("buttress_count", 0)) >= 2, "VaultedPiers %s has stepped buttresses" % pnode.name)
			_expect(int(st.get("culvert_count", 0)) >= 1, "VaultedPiers %s has dry drainage culvert" % pnode.name)

	for rnode: Node in g_retain.get_children():
		var st: Dictionary = rnode.get_meta("stats", {}) as Dictionary
		_expect(int(st.get("mesh_part_count", 0)) >= 2, "RetainingWall %s has multi-part ashlar+coping meshes" % rnode.name)
		_expect(int(st.get("triangle_count", 0)) >= 48, "RetainingWall %s is not a grey slab (tris=%d)" % [rnode.name, int(st.get("triangle_count", 0))])
		_expect(int(st.get("weep_hole_count", 0)) >= 1, "RetainingWall %s has dry weep-holes" % rnode.name)

	for bnode: Node in g_bridges.get_children():
		var st: Dictionary = bnode.get_meta("stats", {}) as Dictionary
		_expect(int(st.get("mesh_part_count", 0)) >= 2, "Bridge %s has multi-part deck/arch/parapet meshes" % bnode.name)
		_expect(int(st.get("triangle_count", 0)) >= 120, "Bridge %s has detailed vaulted/timber geometry (tris=%d)" % [bnode.name, int(st.get("triangle_count", 0))])
		_expect(int(st.get("pier_count", 0)) >= 2, "Bridge %s has stone abutment piers" % bnode.name)

	# Inspect real vertex normals & shader material on sample meshes
	var sample_meshes: Array[MeshInstance3D] = []
	_collect_mesh_instances(_patch, sample_meshes)
	_expect(sample_meshes.size() >= 40, "City patch generated rich multi-part MeshInstance3D hierarchy (got %d)" % sample_meshes.size())
	for mi: MeshInstance3D in sample_meshes:
		if mi.material_override is ShaderMaterial:
			shader_mats_found += 1
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var arrs: Array = mi.mesh.surface_get_arrays(0)
			if arrs.size() > Mesh.ARRAY_NORMAL and arrs[Mesh.ARRAY_NORMAL] is PackedVector3Array:
				var norms: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
				var has_up: bool = false
				var has_down: bool = false
				for k: int in range(mini(norms.size(), 256)):
					if norms[k].y > 0.7:
						has_up = true
					elif norms[k].y < -0.7:
						has_down = true
				if has_up:
					outward_top_norms_ok += 1
				if has_down:
					outward_bot_norms_ok += 1

	_expect(shader_mats_found >= 20, "Masonry meshes use capital_cobble_relief.gdshader ShaderMaterial (got %d)" % shader_mats_found)
	_expect(outward_top_norms_ok >= 20, "Procedural masonry meshes have outward +Y top normals (got %d)" % outward_top_norms_ok)
	_expect(outward_bot_norms_ok >= 20, "Procedural masonry meshes have outward -Y soffit/bottom normals (got %d)" % outward_bot_norms_ok)

	# Ensure zero MeshInstance3D uses a raw PrimitiveMesh BoxMesh anywhere in our patch!
	var box_mesh_count: int = 0
	for mi2: MeshInstance3D in sample_meshes:
		if mi2.mesh is BoxMesh:
			box_mesh_count += 1
	_expect(box_mesh_count == 0, "Zero BoxMesh placeholders anywhere in MountainCityPatch (got %d)" % box_mesh_count)


func _verify_stair_contracts(g_streets: Node3D) -> void:
	var stair_nodes_verified: int = 0
	var total_step_colliders_verified: int = 0

	for snode: Node in g_streets.get_children():
		if str(snode.get_meta("street_kind", "")) != "stair_street":
			continue
		stair_nodes_verified += 1
		var sm: Dictionary = snode.get_meta("stair_metrics", {}) as Dictionary
		var riser_m: float = float(sm.get("riser_m", 0.0))
		var tread_m: float = float(sm.get("tread_m", 0.0))
		var max_r: int = int(sm.get("max_risers_per_flight", 99))
		var min_l: float = float(sm.get("min_landing_depth_m", 0.0))
		var step_cnt: int = int(sm.get("step_count", 0))

		_expect(absf(riser_m - 0.1875) <= 0.0005, "Stair %s exact riser 0.1875m (got %.5f)" % [snode.name, riser_m])
		_expect(absf(tread_m - 0.375) <= 0.0005, "Stair %s exact tread 0.375m (got %.5f)" % [snode.name, tread_m])
		_expect(max_r >= 1 and max_r <= 16, "Stair %s max risers/flight <= 16 (got %d)" % [snode.name, max_r])
		_expect(min_l >= 2.0 - 1e-4, "Stair %s min landing >= 2.0m (got %.3f)" % [snode.name, min_l])
		_expect(step_cnt >= 1, "Stair %s built >= 1 real step (got %d)" % [snode.name, step_cnt])

		# Directly inspect real stepped CollisionShape3D boxes inside StreetCollisionBody!
		var body: StaticBody3D = snode.get_node_or_null("StreetCollisionBody") as StaticBody3D
		_expect(body != null, "Stair %s has StreetCollisionBody" % snode.name)
		if body == null:
			continue

		var by_flight: Dictionary = {}
		for ch: Node in body.get_children():
			if not (ch is CollisionShape3D):
				continue
			var cs: CollisionShape3D = ch as CollisionShape3D
			var cname: String = str(cs.name)
			if not cname.begins_with("StairStepCol_F"):
				continue
			var bs: BoxShape3D = cs.shape as BoxShape3D
			_expect(bs != null, "Stair step collider %s uses BoxShape3D" % cname)
			if bs == null:
				continue
			_expect(absf(bs.size.z - 0.375) <= 0.001, "Stair step collider %s tread depth == 0.375m (got %.4f)" % [cname, bs.size.z])
			var parts: PackedStringArray = cname.split("_")
			var fkey: String = parts[1] if parts.size() >= 3 else "F00"
			var top_y: float = cs.global_position.y + bs.size.y * 0.5
			if not by_flight.has(fkey):
				by_flight[fkey] = []
			(by_flight[fkey] as Array).append(top_y)
			total_step_colliders_verified += 1

		for fkey_v: Variant in by_flight.keys():
			var ys: Array = by_flight[fkey_v] as Array
			ys.sort()
			_expect(ys.size() <= 16, "Stair %s flight %s has <= 16 step colliders (got %d)" % [snode.name, str(fkey_v), ys.size()])
			for k: int in range(ys.size() - 1):
				var dy_step: float = float(ys[k + 1]) - float(ys[k])
				_expect(absf(dy_step - 0.1875) <= 0.0015, "Stair %s flight %s step riser delta == 0.1875m (got %.5f)" % [snode.name, str(fkey_v), dy_step])
				_expect(dy_step <= 0.30, "Stair %s flight %s step delta <= 0.30m avatar step height" % [snode.name, str(fkey_v)])

	_expect(stair_nodes_verified >= 5, "Verified >= 5 StairStreet nodes from capital_relief_v05.json (got %d)" % stair_nodes_verified)
	_expect(total_step_colliders_verified >= 100, "Verified >= 100 individual stepped stair colliders (got %d)" % total_step_colliders_verified)


func _verify_plinth_grounding(g_plinths: Node3D) -> void:
	var probes: Array = _solution.get("terrain_ground_probes", []) as Array if (_solution.get("terrain_ground_probes", null) is Array) else []
	_expect(probes.size() >= 30, "Solution contains local terrain support probes (got %d)" % probes.size())

	# Build lookup of actual rendered mesh min-Y per placement_id
	var plinth_min_y: Dictionary = {}
	var plinth_gap_meta: Dictionary = {}
	for pnode: Node in g_plinths.get_children():
		var pid: String = str(pnode.get_meta("placement_id", ""))
		var st: Dictionary = pnode.get_meta("stats", {}) as Dictionary
		plinth_gap_meta[pid] = maxf(float(pnode.get_meta("max_gap_m", 0.0)), float(st.get("max_exposed_gap_m", 0.0)))
		var min_y: float = INF
		var meshes: Array[MeshInstance3D] = []
		_collect_mesh_instances(pnode, meshes)
		for mi: MeshInstance3D in meshes:
			if mi.mesh != null:
				var aabb: AABB = mi.mesh.get_aabb()
				min_y = minf(min_y, aabb.position.y)
		plinth_min_y[pid] = min_y

	var max_measured_gap_mm: float = 0.0
	var probes_checked: int = 0
	for pr_raw: Variant in probes:
		if not (pr_raw is Dictionary):
			continue
		var pr: Dictionary = pr_raw as Dictionary
		var pid: String = str(pr.get("placement_id", ""))
		if not plinth_min_y.has(pid):
			continue
		var sup_y: float = float(pr["support_y"])
		var mesh_bot_y: float = float(plinth_min_y[pid])
		var gap_mm: float = maxf(0.0, (mesh_bot_y - sup_y) * 1000.0)
		max_measured_gap_mm = maxf(max_measured_gap_mm, gap_mm)
		probes_checked += 1

	for pid_v: Variant in plinth_gap_meta.keys():
		var meta_gap_mm: float = float(plinth_gap_meta[pid_v]) * 1000.0
		_expect(meta_gap_mm <= 25.0, "Plinth %s recorded grounding gap <= 25mm (got %.2fmm)" % [str(pid_v), meta_gap_mm])

	_expect(probes_checked >= 30, "Checked >= 30 plinth grounding probes against local terrain samples (got %d)" % probes_checked)
	_expect(max_measured_gap_mm <= 25.0, "Max measured plinth grounding gap <= 25mm across all probes (got %.2fmm)" % max_measured_gap_mm)


func _verify_hollow_apertures_and_bridges() -> void:
	# Collect ALL active CollisionShape3D across the ENTIRE MountainCityPatch!
	var all_colliders: Array[CollisionShape3D] = []
	_collect_colliders(_patch, all_colliders)
	_expect(all_colliders.size() >= 100, "MountainCityPatch contains active Jolt CollisionShape3D bodies (got %d)" % all_colliders.size())

	var space_state: PhysicsDirectSpaceState3D = _world_anchor.get_world_3d().direct_space_state
	_expect(space_state != null, "Live headless PhysicsDirectSpaceState3D available for Jolt raycast verification")

	var clearances: Array = SeedMountainCity.get_underpass_clearances(_patch)
	_expect(clearances.size() >= 10, "Aggregated underpass_clearances includes doors, vault bays & bridges (got %d)" % clearances.size())

	var doors_checked: int = 0
	var vaults_checked: int = 0
	var bridges_checked: int = 0
	var required_bridges_seen: Dictionary = {
		"pass_east_arcade_undercroft": false,
		"pass_guild_bridge_vault": false,
		"re_canal_timber_bridge": false,
		"re_harbor_nav_stone_bridge": false,
	}

	for clr_raw: Variant in clearances:
		if not (clr_raw is Dictionary):
			continue
		var clr: Dictionary = clr_raw as Dictionary
		var kind: String = str(clr.get("kind", ""))
		var cid: String = str(clr.get("id", ""))
		var b_eid: String = str(clr.get("bridge_edge_id", ""))
		var p_ref: String = str(clr.get("passage_ref", ""))
		var clear_w: float = float(clr.get("clear_width_m", 0.0))
		var clear_h: float = float(clr.get("clear_height_m", 0.0))
		var floor_y: float = float(clr.get("floor_y_m", 0.0))
		var soffit_y: float = float(clr.get("soffit_y_m", 0.0))
		var center_arr: Array = clr.get("center_xyz", [0, 0, 0]) as Array
		var ctr := Vector3(float(center_arr[0]), float(center_arr[1]), float(center_arr[2]))

		if kind == "semi_basement_doorway":
			doors_checked += 1
			_expect(clear_h >= 2.20 - 1e-3, "SemiBasement doorway %s clear_height >= 2.20m (got %.3fm)" % [cid, clear_h])
			_expect(clear_w >= 1.50, "SemiBasement doorway %s clear_width >= 1.50m (got %.3fm)" % [cid, clear_w])
			var out_arr: Array = clr.get("outward_normal_xz", [0.0, 1.0]) as Array
			var out3 := Vector3(float(out_arr[0]), 0.0, float(out_arr[1])).normalized()
			var tang_arr: Array = clr.get("tangent_xz", [1.0, 0.0]) as Array
			var tang3 := Vector3(float(tang_arr[0]), 0.0, float(tang_arr[1])).normalized()
			var depth_m: float = float(clr.get("depth_m", 0.60))

			# Analytic 3D OBB clearance probe inside doorway opening (inset 0.08m from jambs/sill/lintel)
			var probe_xf := Transform3D(Basis(out3, Vector3.UP, tang3).orthonormalized(), Vector3(ctr.x, floor_y + clear_h * 0.5, ctr.z))
			var probe_sz := Vector3(depth_m + 0.50, clear_h - 0.16, clear_w - 0.16)
			var blocker: String = _find_blocking_box_collider(all_colliders, probe_xf, probe_sz)
			_expect(blocker.is_empty(), "SemiBasement doorway %s must have ZERO blocking collider (blocked by %s)" % [cid, blocker])

			# Live Jolt Physics raycast straight through doorway at chest & head heights
			if space_state != null:
				for ry: float in [floor_y + 1.05, floor_y + 2.05]:
					var r_from := Vector3(ctr.x, ry, ctr.z) + out3 * 1.15
					var r_to := Vector3(ctr.x, ry, ctr.z) - out3 * 1.15
					var hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(r_from, r_to))
					_expect(hit.is_empty(), "Jolt ray through SemiBasement doorway %s at y=%.2f unobstructed (hit=%s)" % [cid, ry, str(hit.get("collider", ""))])
				# Verify interior walkable basement floor exists right inside doorway!
				var in_pt := Vector3(ctr.x, floor_y + 1.2, ctr.z) - out3 * 1.35
				var floor_hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(in_pt, in_pt - Vector3(0.0, 2.5, 0.0)))
				_expect(not floor_hit.is_empty(), "SemiBasement %s has walkable interior basement floor collider" % cid)
				if not floor_hit.is_empty():
					var hy: float = (floor_hit["position"] as Vector3).y
					_expect(absf(hy - floor_y) <= 0.04, "SemiBasement %s interior floor hit matches floor_y (%.3f vs %.3f)" % [cid, hy, floor_y])

		elif kind == "vaulted_pier_arch_bay":
			vaults_checked += 1
			_expect(clear_h >= 2.20 - 1e-3, "VaultedPiers arch bay %s clear_height >= 2.20m (got %.3fm)" % [cid, clear_h])
			_expect(clear_w >= 2.20 - 1e-3, "VaultedPiers arch bay %s clear_width >= 2.20m (got %.3fm)" % [cid, clear_w])
			var out_arr: Array = clr.get("outward_normal_xz", [0.0, 1.0]) as Array
			var out3 := Vector3(float(out_arr[0]), 0.0, float(out_arr[1])).normalized()
			var tang_arr: Array = clr.get("tangent_xz", [1.0, 0.0]) as Array
			var tang3 := Vector3(float(tang_arr[0]), 0.0, float(tang_arr[1])).normalized()
			var depth_m: float = float(clr.get("depth_m", 2.4))

			var probe_xf := Transform3D(Basis(out3, Vector3.UP, tang3).orthonormalized(), Vector3(ctr.x, floor_y + 1.15, ctr.z))
			var probe_sz := Vector3(depth_m + 0.40, 2.10, minf(clear_w - 0.30, 1.90))
			var blocker: String = _find_blocking_box_collider(all_colliders, probe_xf, probe_sz)
			_expect(blocker.is_empty(), "VaultedPiers arch bay %s must have ZERO blocking collider (blocked by %s)" % [cid, blocker])

			if space_state != null:
				for ry: float in [floor_y + 1.05, floor_y + 2.05]:
					var r_from := Vector3(ctr.x, ry, ctr.z) + out3 * 1.45
					var r_to := Vector3(ctr.x, ry, ctr.z) - out3 * 1.45
					var hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(r_from, r_to))
					_expect(hit.is_empty(), "Jolt ray through VaultedPiers arch bay %s at y=%.2f unobstructed" % [cid, ry])

		elif kind == "under_bridge_passage":
			bridges_checked += 1
			if required_bridges_seen.has(p_ref):
				required_bridges_seen[p_ref] = true
			if required_bridges_seen.has(b_eid):
				required_bridges_seen[b_eid] = true
			if required_bridges_seen.has(cid):
				required_bridges_seen[cid] = true

			var is_nav: bool = bool(clr.get("navigable", false))
			var is_timber: bool = b_eid.to_lower().contains("timber")
			var req_h: float = 8.5 if is_nav else (3.0 if is_timber else 4.0)
			_expect(clear_h >= req_h - 0.02, "Bridge underpass %s (%s) clear_height >= %.1fm (got %.3fm)" % [cid, b_eid, req_h, clear_h])
			_expect(clear_w >= 4.0, "Bridge underpass %s (%s) clear_width >= 4.0m (got %.3fm)" % [cid, b_eid, clear_w])

			var ax_arr: Array = clr.get("bridge_axis_xz", [0.0, 1.0]) as Array
			var br_ax3 := Vector3(float(ax_arr[0]), 0.0, float(ax_arr[1])).normalized()
			var pd_arr: Array = clr.get("passage_dir_xz", [1.0, 0.0]) as Array
			var pass_dir3 := Vector3(float(pd_arr[0]), 0.0, float(pd_arr[1])).normalized()
			var b_w: float = float(clr.get("bridge_width_m", 6.0))
			var deck_y: float = float(clr.get("deck_y_m", soffit_y + 1.0))

			# Analytic 3D OBB probe through ENTIRE under-bridge open tunnel!
			var probe_h: float = maxf(clear_h - 0.30, req_h - 0.30)
			var probe_y: float = floor_y + 0.16 + probe_h * 0.5
			var probe_xf := Transform3D(Basis(pass_dir3, Vector3.UP, br_ax3).orthonormalized(), Vector3(ctr.x, probe_y, ctr.z))
			var probe_sz := Vector3(b_w + 0.60, probe_h, maxf(clear_w - 0.60, 3.0))
			var blocker: String = _find_blocking_box_collider(all_colliders, probe_xf, probe_sz)
			_expect(blocker.is_empty(), "Bridge underpass %s (%s) must have ZERO blocking collider (blocked by %s)" % [cid, b_eid, blocker])

			# Live Jolt Physics raycasts:
			#   (a) horizontal rays UNDER the bridge pass straight through unobstructed
			#   (b) vertical downward ray from ABOVE hits the solid bridge deck (walkable OVER bridge!)
			if space_state != null:
				var half_pass_ray: float = b_w * 0.5 + 1.2
				for ry: float in [floor_y + 1.4, soffit_y - 0.25]:
					var r_from := Vector3(ctr.x, ry, ctr.z) - pass_dir3 * half_pass_ray
					var r_to := Vector3(ctr.x, ry, ctr.z) + pass_dir3 * half_pass_ray
					var hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(r_from, r_to))
					_expect(hit.is_empty(), "Jolt ray UNDER bridge %s (%s) at y=%.2f unobstructed (hit=%s)" % [cid, b_eid, ry, str(hit.get("collider", ""))])

				var deck_ray_from := Vector3(ctr.x, deck_y + 3.0, ctr.z)
				var deck_ray_to := Vector3(ctr.x, soffit_y - 0.5, ctr.z)
				var deck_hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(deck_ray_from, deck_ray_to))
				_expect(not deck_hit.is_empty(), "Jolt ray ABOVE bridge %s (%s) hits walkable bridge deck" % [cid, b_eid])
				if not deck_hit.is_empty():
					var hit_deck_y: float = (deck_hit["position"] as Vector3).y
					_expect(hit_deck_y >= deck_y - 0.35 and hit_deck_y <= deck_y + 1.5, "Bridge %s deck collision top aligns with deck_y (hit=%.2f, deck=%.2f)" % [b_eid, hit_deck_y, deck_y])

	_expect(doors_checked >= 1, "Verified >= 1 SemiBasement hollow doorway (checked=%d)" % doors_checked)
	_expect(vaults_checked >= 1, "Verified >= 1 VaultedPiers hollow arch bay (checked=%d)" % vaults_checked)
	_expect(bridges_checked >= 4, "Verified >= 4 hollow bridge underpasses (checked=%d)" % bridges_checked)
	for req_k: Variant in required_bridges_seen.keys():
		_expect(bool(required_bridges_seen[req_k]), "Required bridge/underpass verified: %s" % str(req_k))


func _phase_teardown() -> void:
	if _patch != null and is_instance_valid(_patch):
		_patch.queue_free()
	_patch = null
	if _world_anchor != null and is_instance_valid(_world_anchor):
		_world_anchor.queue_free()
	_world_anchor = null
	_solution.clear()


func _phase_verify_zero_leaks_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	_expect(root_children_after == _root_children_baseline, "Zero root child leaks (before=%d after=%d)" % [_root_children_baseline, root_children_after])

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - _orphan_baseline
	_expect(orphan_delta == 0, "Zero orphan node leaks after queue_free() (delta=%d, before=%d, after=%d)" % [orphan_delta, _orphan_baseline, orphan_after])

	if _failures.is_empty():
		print("PASS headless_v05_masonry checks=%d orphan_delta=%d" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v05_masonry passed=%d failed=%d" % [_checks_passed, _failures.size()])
		quit(1)


# ============================================================================
# Scene Traversal & Exact 3D OBB Separating Axis Intersection Helpers
# ============================================================================

static func _collect_mesh_instances(node: Node, out: Array[MeshInstance3D]) -> void:
	if node is MeshInstance3D:
		out.append(node as MeshInstance3D)
	for ch: Node in node.get_children():
		_collect_mesh_instances(ch, out)


static func _collect_colliders(node: Node, out: Array[CollisionShape3D]) -> void:
	if node is CollisionShape3D:
		var cs: CollisionShape3D = node as CollisionShape3D
		if not cs.disabled and cs.shape != null:
			out.append(cs)
	for ch: Node in node.get_children():
		_collect_colliders(ch, out)


static func _find_blocking_box_collider(
	colliders: Array[CollisionShape3D],
	probe_xf: Transform3D,
	probe_size: Vector3
) -> String:
	var probe_half: Vector3 = probe_size * 0.5
	var probe_r: float = probe_half.length()
	for cs: CollisionShape3D in colliders:
		if cs.shape is BoxShape3D:
			var bs: BoxShape3D = cs.shape as BoxShape3D
			var c_xf: Transform3D = cs.global_transform
			var c_half: Vector3 = bs.size * 0.5
			if c_xf.origin.distance_to(probe_xf.origin) > (probe_r + c_half.length() + 0.05):
				continue
			if _obbs_intersect(probe_xf, probe_half, c_xf, c_half):
				var par_name: String = str(cs.get_parent().get_parent().name) if (cs.get_parent() != null and cs.get_parent().get_parent() != null) else ""
				return "%s/%s" % [par_name, str(cs.name)]
	return ""


static func _obbs_intersect(
	xf_a: Transform3D,
	ha: Vector3,
	xf_b: Transform3D,
	hb: Vector3
) -> bool:
	var axes_a: Array[Vector3] = [xf_a.basis.x.normalized(), xf_a.basis.y.normalized(), xf_a.basis.z.normalized()]
	var axes_b: Array[Vector3] = [xf_b.basis.x.normalized(), xf_b.basis.y.normalized(), xf_b.basis.z.normalized()]
	var t_vec: Vector3 = xf_b.origin - xf_a.origin
	var eps: float = 1e-4

	var test_axes: Array[Vector3] = []
	for ax: Vector3 in axes_a:
		test_axes.append(ax)
	for bx: Vector3 in axes_b:
		test_axes.append(bx)
	for ax: Vector3 in axes_a:
		for bx: Vector3 in axes_b:
			var cr: Vector3 = ax.cross(bx)
			if cr.length_squared() > 1e-6:
				test_axes.append(cr.normalized())

	for axis: Vector3 in test_axes:
		var ra: float = ha.x * absf(axis.dot(axes_a[0])) + ha.y * absf(axis.dot(axes_a[1])) + ha.z * absf(axis.dot(axes_a[2]))
		var rb: float = hb.x * absf(axis.dot(axes_b[0])) + hb.y * absf(axis.dot(axes_b[1])) + hb.z * absf(axis.dot(axes_b[2]))
		var dist: float = absf(t_vec.dot(axis))
		if dist >= (ra + rb) - eps:
			return false
	return true

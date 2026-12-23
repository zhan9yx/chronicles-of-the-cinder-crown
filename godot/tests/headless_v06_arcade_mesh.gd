extends SceneTree

## WP-060-P Headless True Vaulted Arcade and Ashlar Stonework Mesh Verifier.
##
## Strictly headless acceptance suite (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v06_arcade_mesh.gd
##
## Verifies:
## 1. Multi-bay multi-tier retaining wall (plus all 4 real `arcadeWalls` in
##    `res://data/capital_composition_v06.json`): arch spans strictly 6-12 m,
##    max blank wall run <= 18 m, real carved recessed vault depth >= 0.80 m
##    measured directly from ray-triangle intersections on emitted ArrayMeshes.
## 2. Passable street arch (RoadGate, semicircular + Gothic pointed arch profiles),
##    bridge arch (BridgeArch 11 m span), and climbing stair portal (StairPortal):
##    - Geometry triangle-AABB & Moller-Trumbore ray-triangle tests prove 0 triangles
##      and 0 solid backing walls inside every passable opening clearance volume!
##    - Live Jolt Physics raycasts pass unobstructed through every passable arch,
##      while hitting flanking solid piers, threshold floor, and overhead spandrel!
##    - Defensive clipping of adversarial solid backing overlapping a passable arch.
## 3. Natural rock seam preservation (`retaining_contact_y` sloped profile +
##    `rock_outcrop_exclusions`): 0 masonry vertices below natural cliff contact,
##    0 triangles overlapping natural rock outcrop exclusions.
## 4. Mesh hygiene: 0 degenerate triangles, 100% unit outward normals agreeing with
##    Godot 4 front-face winding, angled raking buttress normals, WP-060-G regional
##    material presets (0/1/2), baked soffit vertex alpha AO (zero double-AO),
##    and `SeedVisualCompositionProbe` BASE_ARCADE_WALL metadata compliance.
## 5. `SeedPlinthBuilder` delegation for > 18 m terrace/retaining walls, explicit
##    `arcade_facade`, and `deep_arcade_understructure` while keeping <= 18 m v0.5
##    retaining walls backwards-compatible.
## 6. Strictly 0 orphan nodes and 0 physics/RID leaks after teardown.

const COMPOSITION_V06_PATH: String = "res://data/capital_composition_v06.json"
const Q_PER_METER: float = 2000.0

var _phase: int = 0
var _phys_frames: int = 0
var _teardown_frames: int = 0
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()
var _orphan_baseline: int = 0
var _root_children_baseline: int = 0
var _phys_objects_baseline: int = 0
var _stage: Node3D = null
var _built_fixtures: Dictionary = {}
var _summary: Dictionary = {}


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] headless_v06_arcade_mesh: " + msg)


func _physics_process(_delta: float) -> bool:
	match _phase:
		0:
			_phase_build_fixtures()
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


func _phase_build_fixtures() -> void:
	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_root_children_baseline = root.get_child_count()
	_phys_objects_baseline = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))

	_stage = Node3D.new()
	_stage.name = "V06ArcadeMeshStage"
	root.add_child(_stage)

	# Fixture 1: Multi-bay 3-tier retaining wall with deep recessed blind vaults & upper loggia
	var spec_retaining: Dictionary = {
		"id": "fix_multibay_retaining",
		"district_id": "dist_guild_lower_quarter",
		"material_palette": "aldermere_warm_limestone",
		"polyline_xz": [[0.0, 0.0], [64.0, 0.0]],
		"base_elevation_m": 16.0,
		"top_elevation_m": 44.0,
		"max_blank_run_m": 16.0,
		"arch_span_m": 8.0,
		"recess_depth_m": 1.05,
		"tier_count": 3,
		"buttress_spacing_m": 9.0,
		"wall_thickness_m": 3.4,
		"outward_normal_sign": 1.0,
	}
	var res_retaining: Dictionary = SeedArcadeBuilder.build_arcade_run(spec_retaining, {"regional_style_preset": 1})
	_mount_fixture("retaining", res_retaining)

	# Fixture 2: Passable street arch (RoadGate, 10 m span) in exact Rust SolvedArcadeRun schema
	#            with an adversarial overlapping solid backing segment to prove defensive clipping!
	var spec_street: Dictionary = _make_rust_solved_street_gate_fixture("fix_passable_street_arch", Vector2(0.0, 80.0), "semicircular")
	var res_street: Dictionary = SeedArcadeBuilder.build_arcade_run(spec_street, {"regional_style_preset": 0})
	_mount_fixture("street_arch", res_street)

	# Fixture 2b: Gothic pointed arch profile with passable RoadGate
	var spec_pointed: Dictionary = _make_rust_solved_street_gate_fixture("fix_pointed_gothic_arch", Vector2(0.0, 140.0), "pointed")
	var res_pointed: Dictionary = SeedArcadeBuilder.build_arcade_run(spec_pointed, {"regional_style_preset": 2})
	_mount_fixture("pointed_arch", res_pointed)

	# Fixture 3: Bridge arch (11.0 m navigable span)
	var spec_bridge: Dictionary = {
		"id": "fix_bridge_arch",
		"district_id": "dist_harbor_viaduct",
		"material_palette": "aldermere_warm_limestone",
		"polyline_xz": [[0.0, 200.0], [48.0, 200.0]],
		"base_elevation_m": 4.0,
		"top_elevation_m": 20.0,
		"max_blank_run_m": 16.0,
		"arch_span_m": 11.0,
		"recess_depth_m": 0.95,
		"tier_count": 1,
		"buttress_spacing_m": 11.0,
		"wall_thickness_m": 4.2,
		"outward_normal_sign": 1.0,
		"openings": [
			{
				"id": "bridge_span_west",
				"kind": "bridge_arch",
				"station_m": 14.0,
				"clear_width_m": 11.0,
				"clear_height_m": 9.5,
				"floor_y_m": 4.0,
			},
			{
				"id": "bridge_span_east",
				"kind": "bridge_arch",
				"station_m": 34.0,
				"clear_width_m": 11.0,
				"clear_height_m": 9.5,
				"floor_y_m": 4.0,
			},
		],
	}
	var res_bridge: Dictionary = SeedArcadeBuilder.build_arcade_run(spec_bridge)
	_mount_fixture("bridge_arch", res_bridge)

	# Fixture 4: Climbing stair portal (8.0 m span penetrating a 2-tier terrace wall)
	var spec_stair: Dictionary = {
		"id": "fix_stair_portal",
		"district_id": "dist_merchant_crescent_rampart",
		"material_palette": "nest_ivory_limestone",
		"polyline_xz": [[0.0, 260.0], [52.0, 260.0]],
		"base_elevation_m": 46.0,
		"top_elevation_m": 72.0,
		"max_blank_run_m": 16.0,
		"arch_span_m": 8.0,
		"recess_depth_m": 1.15,
		"tier_count": 2,
		"buttress_spacing_m": 8.5,
		"wall_thickness_m": 3.4,
		"outward_normal_sign": 1.0,
		"openings": [
			{
				"id": "grand_stair_portal_center",
				"kind": "stair_portal",
				"station_frac": 0.50,
				"clear_width_m": 8.0,
				"clear_height_m": 7.0,
				"floor_y_m": 46.0,
			},
		],
	}
	var res_stair: Dictionary = SeedArcadeBuilder.build_arcade_run(spec_stair)
	_mount_fixture("stair_portal", res_stair)

	# Fixture 5: Natural cliff seam preservation (`retaining_contact_y` sloped 20m -> 28m + outcrop exclusion)
	var spec_rock: Dictionary = {
		"id": "fix_rock_seam_arcade",
		"district_id": "dist_south_cliff_escarpment",
		"material_palette": "aldermere_warm_limestone",
		"polyline_xz": [[0.0, 320.0], [56.0, 320.0]],
		"base_elevation_m": 16.0,
		"top_elevation_m": 44.0,
		"max_blank_run_m": 16.0,
		"arch_span_m": 8.0,
		"recess_depth_m": 1.0,
		"tier_count": 2,
		"buttress_spacing_m": 8.0,
		"wall_thickness_m": 3.2,
		"outward_normal_sign": 1.0,
		"retaining_contact_y": [
			{"station_m": 0.0, "y_m": 20.0},
			{"station_m": 28.0, "y_m": 24.0},
			{"station_m": 56.0, "y_m": 28.0},
		],
		"rock_outcrop_exclusions": [
			{"station_start_m": 22.0, "station_end_m": 30.0},
		],
	}
	var res_rock: Dictionary = SeedArcadeBuilder.build_arcade_run(spec_rock)
	_mount_fixture("rock_seam", res_rock)

	# Fixture 6: Real `capital_composition_v06.json` arcadeWalls (all 4 monumental Capital walls)
	if FileAccess.file_exists(COMPOSITION_V06_PATH):
		var raw_comp: Variant = JSON.parse_string(FileAccess.get_file_as_string(COMPOSITION_V06_PATH))
		_expect(raw_comp is Dictionary, "Parsed capital_composition_v06.json successfully")
		if raw_comp is Dictionary:
			var walls: Array = (raw_comp as Dictionary).get("arcadeWalls", []) as Array
			_expect(walls.size() == 4, "capital_composition_v06.json has 4 monumental arcadeWalls (got %d)" % walls.size())
			for wi: int in range(walls.size()):
				var w_dict: Dictionary = walls[wi] as Dictionary
				var res_cap: Dictionary = SeedArcadeBuilder.build_arcade_run(w_dict)
				_mount_fixture("capital_wall_%d" % wi, res_cap)

	# Fixture 7: SeedPlinthBuilder delegation tests (long > 18m wall vs short <= 18m wall + deep arcade plinth)
	var long_rw_run: Dictionary = {
		"id": "rw_h3_long_terrace_42m",
		"points_xz_q": [[0, 760000], [84000, 760000]],
		"top_y_q": [84000, 84000],
		"base_y_q": [56000, 56000],
		"thickness_q": 2800,
		"has_buttresses": true,
		"openings": [
			{
				"id": "h3_market_passage",
				"kind": "vaulted_passage",
				"station_frac": 0.50,
				"clear_width_m": 8.0,
				"clear_height_m": 6.0,
				"floor_y_m": 28.0,
			},
		],
	}
	var long_rw_node: Node3D = SeedPlinthBuilder.build_retaining_wall_run(long_rw_run, {"category": "explicit_cliff_wall"})
	_expect(long_rw_node != null, "SeedPlinthBuilder.build_retaining_wall_run succeeds on 42m terrace wall")
	if long_rw_node != null:
		_stage.add_child(long_rw_node)
		_built_fixtures["plinth_long_rw"] = {"node": long_rw_node}

	var short_rw_run: Dictionary = {
		"id": "rw_short_curb_12m",
		"points_xz_q": [[0, 820000], [24000, 820000]],
		"top_y_q": [44000, 44000],
		"base_y_q": [36000, 36000],
		"thickness_q": 2200,
		"has_buttresses": true,
	}
	var short_rw_node: Node3D = SeedPlinthBuilder.build_retaining_wall_run(short_rw_run, {"category": "parcel_step_wall"})
	_expect(short_rw_node != null, "SeedPlinthBuilder.build_retaining_wall_run preserves short <= 18m walls")
	if short_rw_node != null:
		_stage.add_child(short_rw_node)
		_built_fixtures["plinth_short_rw"] = {"node": short_rw_node}

	var deep_plinth_sol: Dictionary = {
		"placement_id": "bld_h3_arcade_undercroft",
		"parcel_id": "parcel_h3_01",
		"kind": "masonry_skirt",
		"floor_y_q": 84000,
		"base_y_q": 60000,
		"wall_footings": [
			{"x_q": 0, "z_q": 880000, "support_y_q": 60500, "footing_base_q": 60000},
			{"x_q": 40000, "z_q": 880000, "support_y_q": 60500, "footing_base_q": 60000},
			{"x_q": 40000, "z_q": 904000, "support_y_q": 60500, "footing_base_q": 60000},
			{"x_q": 0, "z_q": 904000, "support_y_q": 60500, "footing_base_q": 60000},
		],
		"deep_arcade_understructure": {
			"id": "plinth_deep_arcade_01",
			"polyline_xz": [[0.0, 452.0], [20.0, 452.0]],
			"base_elevation_m": 30.0,
			"top_elevation_m": 42.0,
			"arch_span_m": 8.0,
			"recess_depth_m": 1.0,
			"tier_count": 1,
		},
	}
	var deep_plinth_node: Node3D = SeedPlinthBuilder.build_plinth_node(deep_plinth_sol, {})
	_expect(deep_plinth_node != null, "SeedPlinthBuilder.build_plinth_node succeeds with deep_arcade_understructure")
	if deep_plinth_node != null:
		_stage.add_child(deep_plinth_node)
		_built_fixtures["plinth_deep_arcade"] = {"node": deep_plinth_node}


func _mount_fixture(key: String, built: Dictionary) -> void:
	_expect(not built.is_empty(), "Fixture '%s' returned non-empty result dictionary" % key)
	var node: Node3D = built.get("node", null) as Node3D
	_expect(node != null, "Fixture '%s' built valid Node3D" % key)
	if node != null:
		_stage.add_child(node)
	_built_fixtures[key] = built


func _phase_verify_all() -> void:
	var space_state: PhysicsDirectSpaceState3D = _stage.get_world_3d().direct_space_state
	_expect(space_state != null, "Live headless Jolt PhysicsDirectSpaceState3D available")

	# 1. Verify multi-bay retaining wall recessed vault depth, architectural features & regional palette
	_verify_retaining_fixture(_built_fixtures["retaining"] as Dictionary)

	# 2. Verify passable street arch (semicircular + Gothic pointed), bridge arch & stair portal
	_verify_passable_fixture("street_arch", _built_fixtures["street_arch"] as Dictionary, space_state, true)
	_verify_passable_fixture("pointed_arch", _built_fixtures["pointed_arch"] as Dictionary, space_state, true)
	_verify_passable_fixture("bridge_arch", _built_fixtures["bridge_arch"] as Dictionary, space_state, false)
	_verify_passable_fixture("stair_portal", _built_fixtures["stair_portal"] as Dictionary, space_state, false)

	# 3. Verify real capital_composition_v06.json arcade walls (all 4 runs)
	for wi: int in range(4):
		var k: String = "capital_wall_%d" % wi
		if _built_fixtures.has(k):
			_verify_capital_arcade_fixture(k, _built_fixtures[k] as Dictionary, space_state)

	# 4. Verify natural rock seam preservation (`retaining_contact_y` + rock outcrop exclusion)
	_verify_rock_seam_fixture(_built_fixtures["rock_seam"] as Dictionary)

	# 5. Verify SeedPlinthBuilder delegation & backwards-compatibility
	_verify_plinth_delegation_fixtures(space_state)

	# 6. Verify mesh quality, winding, unit normals, regional materials & vertex alpha AO across all fixtures
	_verify_global_mesh_and_material_hygiene()

	# 7. Verify source file character hygiene (no emoji, no ' \u00b7 ')
	_verify_source_file_hygiene()

	print("ARCADE_MESH_SUMMARY ", JSON.stringify(_summary))


func _verify_retaining_fixture(built: Dictionary) -> void:
	var node: Node3D = built["node"] as Node3D
	var diag: Dictionary = built["diagnostics"] as Dictionary
	var mi: MeshInstance3D = built["mesh_instance"] as MeshInstance3D
	var cols: Array = built["collision_shapes"] as Array
	var bay_count: int = int(built["bay_count"])
	var blank_max: float = float(built["blank_run_max_m"])

	_expect(mi != null and mi.mesh != null, "Retaining arcade exposes primary mesh_instance")
	_expect(cols.size() >= 10, "Retaining arcade emits solid pier/footing/buttress collision_shapes (got %d)" % cols.size())
	_expect(bay_count >= 12, "3-tier 64m retaining arcade has >= 12 articulated bays (got %d)" % bay_count)
	_expect(blank_max <= 18.0 + 1e-4, "Retaining arcade max continuous blank wall run <= 18m (got %.2fm)" % blank_max)
	_expect(float(diag["min_arch_span_m"]) >= 6.0 - 1e-3 and float(diag["max_arch_span_m"]) <= 12.0 + 1e-3,
		"Retaining arch spans strictly in [6, 12]m (got [%.2f, %.2f]m)" % [float(diag["min_arch_span_m"]), float(diag["max_arch_span_m"])])
	_expect(int(diag["voussoir_total_count"]) >= 120, "Retaining arcade built real wedge voussoirs (got %d)" % int(diag["voussoir_total_count"]))
	_expect(int(diag["keystone_count"]) >= 12, "Retaining arcade built projecting keystones (got %d)" % int(diag["keystone_count"]))
	_expect(int(diag["pilaster_count"]) >= 6, "Retaining arcade built engaged pilasters (got %d)" % int(diag["pilaster_count"]))
	_expect(int(diag["buttress_count"]) >= 4, "Retaining arcade built raking buttresses (got %d)" % int(diag["buttress_count"]))
	_expect(int(diag["balustrade_count"]) >= 4, "Retaining arcade built upper gallery & crest balustrades (got %d)" % int(diag["balustrade_count"]))
	_expect(int(diag["balcony_count"]) >= 1, "Retaining arcade built corbelled terrace balconies (got %d)" % int(diag["balcony_count"]))
	_expect(int(diag["scupper_count"]) >= 4 and bool(diag["dry_scuppers_only"]), "Retaining arcade built dry drainage scuppers (got %d)" % int(diag["scupper_count"]))
	_expect(int(diag["stringcourse_count"]) >= 3, "Retaining arcade built stringcourses and top cornice (got %d)" % int(diag["stringcourse_count"]))
	_expect(int(diag["footing_step_count"]) >= 8, "Retaining arcade built stepped ashlar base plinths (got %d)" % int(diag["footing_step_count"]))
	_expect(bool(node.get_meta("arcade_articulated", false)) and bool(node.get_meta("is_vaulted_arcade", false)),
		"Retaining arcade node carries SeedVisualCompositionProbe BASE_ARCADE_WALL metadata")

	# Measure REAL physical carved recess depth directly from raw ArrayMesh triangles!
	# Wall runs along X from 0..64 at Z=0, outward normal = +Z, recess carves into -Z!
	var tris: PackedVector3Array = _extract_all_world_triangles(node)
	_expect(tris.size() >= 6000, "Retaining arcade has rich 3D stonework triangle geometry (verts=%d)" % tris.size())

	# Check outer relief projection (+Z >= +0.10m from voussoirs/pilasters/buttresses)
	var max_z_facade: float = -INF
	for v: Vector3 in tris:
		max_z_facade = maxf(max_z_facade, v.z)
	_expect(max_z_facade >= 0.14, "Outer arcade relief (keystones/pilasters/buttresses) projects proud in +Z (max_z=%.3fm)" % max_z_facade)

	# Probe center of Tier-0 recessed bays via exact Moller-Trumbore raycast along -Z (from Z=+0.5 inward)!
	# For 64m wall with 8m spans, bays sit cleanly along X in [8..56]; sample X across bay centers!
	var deep_recess_hits: int = 0
	var min_measured_depth: float = INF
	var max_measured_depth: float = 0.0
	var probe_y: float = 20.5 # Mid-height of Tier-0 recessed vault cavity (base 16m + plinth ~1.5m + ~3m)
	for px: float in [5.5, 14.5, 23.5, 32.0, 40.5, 49.5, 58.5]:
		var hit_d: float = _raycast_triangles_closest_t(tris, Vector3(px, probe_y, 0.40), Vector3(0.0, 0.0, -1.0), 5.0)
		if is_finite(hit_d):
			var hit_z: float = 0.40 - hit_d
			# If probe landed inside a recessed bay (not a pier at Z~0), recessed back wall sits at Z <= -0.80m!
			if hit_z <= -0.75:
				var measured_depth: float = -hit_z
				deep_recess_hits += 1
				min_measured_depth = minf(min_measured_depth, measured_depth)
				max_measured_depth = maxf(max_measured_depth, measured_depth)

	_expect(deep_recess_hits >= 4, "Ray-triangle probe verified >= 4 deep recessed vault cavities (got %d)" % deep_recess_hits)
	if deep_recess_hits > 0:
		_expect(min_measured_depth >= 0.80 - 0.02, "Real carved vault recess depth >= 0.80m from mesh triangles (min=%.3fm, max=%.3fm)" % [min_measured_depth, max_measured_depth])
	_summary["retaining_tris"] = int(diag["triangle_count"])
	_summary["retaining_measured_recess_min_m"] = min_measured_depth if is_finite(min_measured_depth) else 0.0
	_summary["retaining_measured_recess_max_m"] = max_measured_depth


func _verify_passable_fixture(
	label: String,
	built: Dictionary,
	space_state: PhysicsDirectSpaceState3D,
	expect_adversarial_clip: bool
) -> void:
	var node: Node3D = built["node"] as Node3D
	var diag: Dictionary = built["diagnostics"] as Dictionary
	var openings: Array = built["passable_openings"] as Array

	_expect(openings.size() >= 1, "%s built >= 1 passable opening (got %d)" % [label, openings.size()])
	_expect(float(built["blank_run_max_m"]) <= 18.0 + 1e-4, "%s blank_run_max_m <= 18.0m (got %.2fm)" % [label, float(built["blank_run_max_m"])])
	_expect(float(diag["min_arch_span_m"]) >= 6.0 - 1e-3 and float(diag["max_arch_span_m"]) <= 12.0 + 1e-3,
		"%s arch spans in [6, 12]m (got [%.2f, %.2f]m)" % [label, float(diag["min_arch_span_m"]), float(diag["max_arch_span_m"])])

	if expect_adversarial_clip:
		_expect(int(diag["passable_backing_clipped_count"]) >= 1,
			"%s clipped adversarial solid backing segment overlapping passable opening (clipped=%d)" % [label, int(diag["passable_backing_clipped_count"])])

	var tris: PackedVector3Array = _extract_all_world_triangles(node)
	var all_cols: Array[CollisionShape3D] = []
	_collect_colliders(node, all_cols)
	_expect(all_cols.size() >= 4, "%s has solid pier/spandrel colliders (got %d)" % [label, all_cols.size()])

	for op_raw: Variant in openings:
		var op: Dictionary = op_raw as Dictionary
		var oid: String = str(op["id"])
		var span_w: float = float(op["clear_width_m"])
		var clear_h: float = float(op["clear_height_m"])
		var floor_y: float = float(op["floor_y_m"])
		var spring_y: float = float(op["springing_y_m"])
		var crown_y: float = float(op["crown_y_m"])
		var depth_m: float = float(op["depth_m"])
		var prof: String = str(op.get("arch_profile", "semicircular"))

		var ctr_arr: Array = op["center_xyz"] as Array
		var ctr := Vector3(float(ctr_arr[0]), float(ctr_arr[1]), float(ctr_arr[2]))
		var tang_arr: Array = op["tangent_xz"] as Array
		var tang3 := Vector3(float(tang_arr[0]), 0.0, float(tang_arr[1])).normalized()
		var out_arr: Array = op["outward_normal_xz"] as Array
		var out3 := Vector3(float(out_arr[0]), 0.0, float(out_arr[1])).normalized()

		_expect(span_w >= 6.0 - 1e-3 and span_w <= 12.0 + 1e-3, "%s/%s span in [6, 12]m (got %.2fm)" % [label, oid, span_w])
		_expect(clear_h >= 4.0, "%s/%s clear headroom >= 4.0m (got %.2fm)" % [label, oid, clear_h])

		# A. Exact Geometry Triangle-AABB penetration test inside rectangular lower clearance volume
		#    (`|u| <= half_span - 0.08`, `y in [floor_y + 0.08, spring_y - 0.08]`, full wall depth + 1m!)
		var half_w: float = span_w * 0.5
		var rect_lo: float = floor_y + 0.08
		var rect_hi: float = maxf(spring_y - 0.08, floor_y + 1.8)
		var tri_intrusions: int = _count_triangles_intruding_obb(
			tris,
			Vector3(ctr.x, 0.5 * (rect_lo + rect_hi), ctr.z),
			tang3, out3,
			half_w - 0.08,
			0.5 * (rect_hi - rect_lo),
			depth_m * 0.5 + 1.0
		)
		_expect(tri_intrusions == 0,
			"%s/%s ZERO mesh triangles inside passable rectangular opening volume (got %d)" % [label, oid, tri_intrusions])

		# B. Exact Geometry Triangle-AABB check inside upper vaulted crown corridor (`|u| <= 0.30*span`, up to crown_y - 0.25)
		var upper_u_half: float = span_w * 0.22
		var upper_curve_y: float = SeedArcadeBuilder.eval_arch_intrados_2d(0.28, half_w, spring_y, crown_y, prof).y
		var upper_hi: float = maxf(minf(upper_curve_y, crown_y) - 0.14, rect_hi + 0.10)
		var upper_intrusions: int = _count_triangles_intruding_obb(
			tris,
			Vector3(ctr.x, 0.5 * (rect_lo + upper_hi), ctr.z),
			tang3, out3,
			upper_u_half,
			0.5 * (upper_hi - rect_lo),
			depth_m * 0.5 + 1.0
		)
		_expect(upper_intrusions == 0,
			"%s/%s ZERO mesh triangles inside upper vaulted crown passage (got %d)" % [label, oid, upper_intrusions])

		# C. Exact Moller-Trumbore Geometry Raycast Grid straight through the opening (d = +2.5 -> -depth - 2.5)!
		var ray_len: float = depth_m + 5.0
		var geom_hits: int = 0
		var jolt_hits: int = 0
		for u_frac: float in [-0.35, 0.0, 0.35]:
			var u_m: float = u_frac * span_w
			var t_curve: float = clampf(0.5 + u_frac, 0.05, 0.95)
			var local_arch_y: float = SeedArcadeBuilder.eval_arch_intrados_2d(t_curve, half_w, spring_y, crown_y, prof).y
			var test_ys: Array[float] = [
				floor_y + 0.85,
				floor_y + 1.95,
				minf(spring_y - 0.15, local_arch_y - 0.20),
				local_arch_y - 0.22,
			]
			for ry: float in test_ys:
				if ry <= floor_y + 0.10:
					continue
				var ray_from: Vector3 = Vector3(ctr.x, ry, ctr.z) + tang3 * u_m + out3 * (depth_m * 0.5 + 2.5)
				var ray_to: Vector3 = ray_from - out3 * ray_len
				var gt: float = _raycast_triangles_closest_t(tris, ray_from, -out3, ray_len)
				if is_finite(gt):
					geom_hits += 1
				if space_state != null:
					var jhit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(ray_from, ray_to))
					if not jhit.is_empty():
						jolt_hits += 1

		_expect(geom_hits == 0, "%s/%s Moller-Trumbore geometry rays pass 100%% unobstructed (hits=%d)" % [label, oid, geom_hits])
		_expect(jolt_hits == 0, "%s/%s Live Jolt Physics rays pass 100%% unobstructed (hits=%d)" % [label, oid, jolt_hits])

		# D. Verify solid collision DOES exist on flanking piers AND overhead spandrel (not an empty scene!)
		if space_state != null:
			var pier_hit_count: int = 0
			for sgn: float in [-1.0, 1.0]:
				var pier_u: float = sgn * (half_w + 0.55)
				var p_from: Vector3 = Vector3(ctr.x, floor_y + 2.0, ctr.z) + tang3 * pier_u + out3 * (depth_m * 0.5 + 2.5)
				var p_to: Vector3 = p_from - out3 * ray_len
				var phit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(p_from, p_to))
				if not phit.is_empty():
					pier_hit_count += 1
			_expect(pier_hit_count == 2, "%s/%s flanking solid piers both register Jolt collision (hits=%d/2)" % [label, oid, pier_hit_count])

			# Overhead spandrel above crown_y
			var sp_y: float = crown_y + 0.45
			var sp_from: Vector3 = Vector3(ctr.x, sp_y, ctr.z) + out3 * (depth_m * 0.5 + 2.5)
			var sp_to: Vector3 = sp_from - out3 * ray_len
			var sp_hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(sp_from, sp_to))
			_expect(not sp_hit.is_empty(), "%s/%s overhead spandrel strictly above crown_y registers solid Jolt collision" % [label, oid])

			# Walkable flush threshold floor right at floor_y
			var fl_from := Vector3(ctr.x, floor_y + 1.2, ctr.z)
			var fl_to := Vector3(ctr.x, floor_y - 1.5, ctr.z)
			var fl_hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(fl_from, fl_to))
			_expect(not fl_hit.is_empty(), "%s/%s has walkable flush threshold floor collider" % [label, oid])
			if not fl_hit.is_empty():
				var hy: float = (fl_hit["position"] as Vector3).y
				_expect(hy <= floor_y + 0.03 and hy >= floor_y - 0.15,
					"%s/%s threshold floor flush at floor_y (hit=%.3f, floor=%.3f)" % [label, oid, hy, floor_y])


func _verify_capital_arcade_fixture(label: String, built: Dictionary, space_state: PhysicsDirectSpaceState3D) -> void:
	var diag: Dictionary = built["diagnostics"] as Dictionary
	var openings: Array = built["passable_openings"] as Array
	_expect(float(built["blank_run_max_m"]) <= 18.0 + 1e-4, "%s max blank run <= 18.0m (got %.2fm)" % [label, float(built["blank_run_max_m"])])
	_expect(float(diag["min_arch_span_m"]) >= 6.0 - 1e-3 and float(diag["max_arch_span_m"]) <= 12.0 + 1e-3,
		"%s arch spans in [6, 12]m (got [%.2f, %.2f]m)" % [label, float(diag["min_arch_span_m"]), float(diag["max_arch_span_m"])])
	_expect(float(diag["min_recess_depth_m"]) >= 0.80 - 1e-3, "%s min recess depth >= 0.80m (got %.2fm)" % [label, float(diag["min_recess_depth_m"])])
	_expect(openings.size() >= 2, "%s carved >= 2 passable portals from capital_composition_v06.json (got %d)" % [label, openings.size()])
	_expect(int(diag["degenerate_triangle_count"]) == 0, "%s zero degenerate triangles" % label)

	# Quick Jolt centerline raycast through every passable portal of all 4 real Capital arcade walls!
	if space_state != null:
		for op_v: Variant in openings:
			var op: Dictionary = op_v as Dictionary
			var ctr_a: Array = op["center_xyz"] as Array
			var ctr := Vector3(float(ctr_a[0]), float(ctr_a[1]), float(ctr_a[2]))
			var out_a: Array = op["outward_normal_xz"] as Array
			var out3 := Vector3(float(out_a[0]), 0.0, float(out_a[1])).normalized()
			var floor_y: float = float(op["floor_y_m"])
			var depth_m: float = float(op["depth_m"])
			var r_from := Vector3(ctr.x, floor_y + 1.8, ctr.z) + out3 * (depth_m * 0.5 + 1.5)
			var r_to := Vector3(ctr.x, floor_y + 1.8, ctr.z) - out3 * (depth_m * 0.5 + 1.5)
			var hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(r_from, r_to))
			_expect(hit.is_empty(), "%s portal '%s' Jolt centerline ray passes cleanly unobstructed" % [label, str(op["id"])])


func _verify_rock_seam_fixture(built: Dictionary) -> void:
	var node: Node3D = built["node"] as Node3D
	var diag: Dictionary = built["diagnostics"] as Dictionary
	_expect(bool(diag["has_rock_contact_boundary"]), "Rock seam fixture enabled retaining_contact_y boundary")
	_expect(int(diag["clipped_to_rock_count"]) > 0, "Rock seam fixture clipped masonry elements to cliff contact (clipped=%d)" % int(diag["clipped_to_rock_count"]))
	_expect(int(diag["rock_seam_violations"]) == 0, "Rock seam diagnostics report 0 violations (got %d)" % int(diag["rock_seam_violations"]))

	# Independent raw ArrayMesh vertex audit across EVERY vertex of EVERY mesh in the rock-seam fixture!
	# Sloped contact line: y_contact(x) = 20.0 + (clamp(x, 0, 56) / 56.0) * 8.0
	# Natural rock outcrop exclusion: x in [22.0, 30.0]
	var tris: PackedVector3Array = _extract_all_world_triangles(node)
	_expect(tris.size() >= 600, "Rock seam fixture still built substantial masonry above cliff line (verts=%d)" % tris.size())

	var below_rock_verts: int = 0
	var min_margin_m: float = INF
	var outcrop_tri_hits: int = 0

	var tri_n: int = tris.size() / 3
	for ti: int in range(tri_n):
		var v0: Vector3 = tris[ti * 3]
		var v1: Vector3 = tris[ti * 3 + 1]
		var v2: Vector3 = tris[ti * 3 + 2]
		for v: Vector3 in [v0, v1, v2]:
			var sx: float = clampf(v.x, 0.0, 56.0)
			var expected_rock_y: float = 20.0 + (sx / 56.0) * 8.0
			var margin: float = v.y - expected_rock_y
			min_margin_m = minf(min_margin_m, margin)
			if margin < -0.015:
				below_rock_verts += 1

		# Check triangle centroid & bounds do not enter interior of rock outcrop [22.25, 29.75]
		var cx: float = (v0.x + v1.x + v2.x) / 3.0
		if cx > 22.30 and cx < 29.70:
			outcrop_tri_hits += 1

	_expect(below_rock_verts == 0,
		"Independent vertex audit: ZERO masonry vertices cover natural rock below retaining_contact_y (violations=%d, min_margin=%.4fm)" % [below_rock_verts, min_margin_m])
	_expect(outcrop_tri_hits == 0,
		"Independent triangle audit: ZERO masonry triangles overlap natural rock outcrop [22..30]m (hits=%d)" % outcrop_tri_hits)

	# Verify CollisionShape3D boxes also respect retaining_contact_y
	var cols: Array[CollisionShape3D] = []
	_collect_colliders(node, cols)
	var col_rock_violations: int = 0
	for cs: CollisionShape3D in cols:
		if cs.shape is BoxShape3D:
			var bs: BoxShape3D = cs.shape as BoxShape3D
			var cpos: Vector3 = cs.global_position
			var bot_y: float = cpos.y - bs.size.y * 0.5
			var sx: float = clampf(cpos.x, 0.0, 56.0)
			var expected_rock_y: float = 20.0 + (sx / 56.0) * 8.0
			if bot_y < expected_rock_y - 0.02:
				col_rock_violations += 1
	_expect(col_rock_violations == 0, "All CollisionShape3D bases respect sloped retaining_contact_y (violations=%d)" % col_rock_violations)
	_summary["rock_seam_min_margin_m"] = min_margin_m


func _verify_plinth_delegation_fixtures(space_state: PhysicsDirectSpaceState3D) -> void:
	var long_node: Node3D = (_built_fixtures["plinth_long_rw"] as Dictionary)["node"] as Node3D
	var long_st: Dictionary = long_node.get_meta("stats", {}) as Dictionary
	_expect(bool(long_st.get("delegated_to_arcade_builder", false)),
		"SeedPlinthBuilder delegated > 18m retaining wall (42m) to SeedArcadeBuilder")
	_expect(bool(long_node.get_meta("arcade_articulated", false)),
		"Delegated > 18m retaining wall carries arcade_articulated=true")
	_expect(float(long_st.get("blank_run_max_m", 99.0)) <= 18.0 + 1e-4,
		"Delegated 42m terrace wall blank_run_max_m <= 18m (got %.2fm)" % float(long_st.get("blank_run_max_m", 99.0)))
	_expect(int(long_st.get("monumental_arch_count", 0)) >= 3,
		"Delegated 42m terrace wall built >= 3 monumental vaulted arches (got %d)" % int(long_st.get("monumental_arch_count", 0)))
	_expect(int(long_st.get("weep_hole_count", 0)) >= 1,
		"Delegated 42m terrace wall preserves weep_hole_count >= 1 for v0.5 compatibility")
	_expect(int(long_st.get("passable_arch_count", 0)) >= 1,
		"Delegated 42m terrace wall carved passable H3 market passage arch")

	# Verify Jolt raycast passes through delegated 42m terrace wall's passable opening!
	var del_openings: Array = long_node.get_meta("passable_openings", []) as Array
	_expect(del_openings.size() >= 1, "Delegated 42m terrace wall exports passable_openings metadata")
	if not del_openings.is_empty() and space_state != null:
		var dop: Dictionary = del_openings[0] as Dictionary
		var ca: Array = dop["center_xyz"] as Array
		var oa: Array = dop["outward_normal_xz"] as Array
		var out3 := Vector3(float(oa[0]), 0.0, float(oa[1])).normalized()
		var d_m: float = float(dop["depth_m"])
		var fy: float = float(dop["floor_y_m"])
		var r_from := Vector3(float(ca[0]), fy + 1.8, float(ca[2])) + out3 * (d_m * 0.5 + 1.5)
		var r_to := Vector3(float(ca[0]), fy + 1.8, float(ca[2])) - out3 * (d_m * 0.5 + 1.5)
		var hit: Dictionary = space_state.intersect_ray(PhysicsRayQueryParameters3D.create(r_from, r_to))
		_expect(hit.is_empty(), "Jolt ray passes cleanly through SeedPlinthBuilder-delegated 42m terrace wall opening")

	var short_node: Node3D = (_built_fixtures["plinth_short_rw"] as Dictionary)["node"] as Node3D
	var short_st: Dictionary = short_node.get_meta("stats", {}) as Dictionary
	_expect(not bool(short_st.get("delegated_to_arcade_builder", false)),
		"SeedPlinthBuilder kept <= 18m retaining wall (12m) on compact v0.5 path")
	_expect(int(short_st.get("triangle_count", 0)) >= 48, "Short 12m retaining wall retains coursed masonry tris")

	var deep_plinth: Node3D = (_built_fixtures["plinth_deep_arcade"] as Dictionary)["node"] as Node3D
	var dp_st: Dictionary = deep_plinth.get_meta("stats", {}) as Dictionary
	_expect(bool(dp_st.get("delegated_arcade_understructure", false)),
		"SeedPlinthBuilder.build_plinth_node mounted deep_arcade_understructure via SeedArcadeBuilder")
	_expect(deep_plinth.get_node_or_null("PlinthDeepArcadeUnderstructure") != null,
		"PlinthDeepArcadeUnderstructure child node attached cleanly")


func _verify_global_mesh_and_material_hygiene() -> void:
	var all_meshes: Array[MeshInstance3D] = []
	_collect_mesh_instances(_stage, all_meshes)
	_expect(all_meshes.size() >= 25, "Test stage constructed >= 25 multi-part MeshInstance3D sub-meshes (got %d)" % all_meshes.size())

	var degenerate_tris: int = 0
	var bad_normals: int = 0
	var winding_mismatches: int = 0
	var total_tris_checked: int = 0
	var shader_mat_count: int = 0
	var presets_seen: Dictionary = {}
	var has_raking_slope_normal: bool = false
	var has_soffit_down_normal: bool = false
	var has_soffit_ao_alpha: bool = false
	var has_sunlit_alpha: bool = false
	var out_of_range_luma: int = 0

	for mi: MeshInstance3D in all_meshes:
		if mi.material_override is ShaderMaterial:
			shader_mat_count += 1
			var sm: ShaderMaterial = mi.material_override as ShaderMaterial
			var pval: Variant = sm.get_shader_parameter("regional_style_preset")
			if pval is int:
				presets_seen[int(pval)] = true

		if mi.mesh == null or mi.mesh.get_surface_count() == 0:
			continue
		var arrs: Array = mi.mesh.surface_get_arrays(0)
		var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var norms: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
		var cols: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray

		var is_arcade_mesh: bool = str(mi.name).begins_with("ArcadeRun")
		# SurfaceTool.index() shares corners between triangles. Consecutive
		# vertices only describe faces for the unindexed fallback meshes.
		var indices := PackedInt32Array()
		if arrs[Mesh.ARRAY_INDEX] is PackedInt32Array:
			indices = arrs[Mesh.ARRAY_INDEX]
		var indexed := not indices.is_empty()
		var count := indices.size() if indexed else verts.size()
		_expect(count % 3 == 0 and norms.size() == verts.size(), "Complete triangle and normal buffers for %s" % mi.name)
		var tri_count: int = count / 3
		for ti: int in range(tri_count):
			var k := ti * 3
			var i0 := indices[k] if indexed else k
			var i1 := indices[k + 1] if indexed else k + 1
			var i2 := indices[k + 2] if indexed else k + 2
			if mini(i0, mini(i1, i2)) < 0 or maxi(i0, maxi(i1, i2)) >= verts.size() or i0 >= norms.size():
				_expect(false, "Invalid triangle index in %s" % mi.name)
				break
			var v0: Vector3 = verts[i0]
			var v1: Vector3 = verts[i1]
			var v2: Vector3 = verts[i2]
			# Godot 4 front-face normal is (v2 - v0).cross(v1 - v0)
			var geo_n: Vector3 = (v2 - v0).cross(v1 - v0)
			var area2: float = geo_n.length()
			total_tris_checked += 1
			if not is_finite(area2) or area2 <= 1e-6:
				degenerate_tris += 1
				continue
			var geo_u: Vector3 = geo_n / area2
			var n0: Vector3 = norms[i0]
			if not n0.is_finite() or absf(n0.length() - 1.0) > 0.01:
				bad_normals += 1
				continue
			if is_arcade_mesh and geo_u.dot(n0) < 0.98:
				winding_mismatches += 1
			if is_arcade_mesh:
				if n0.y > 0.20 and n0.y < 0.90 and absf(n0.z) > 0.20:
					has_raking_slope_normal = true
				if n0.y < -0.50:
					has_soffit_down_normal = true

			if is_arcade_mesh and i0 < cols.size():
				var c: Color = cols[i0]
				if c.a < 0.80:
					has_soffit_ao_alpha = true
				elif c.a >= 0.95:
					has_sunlit_alpha = true
				# Exclude dark iron drain hardware mesh from mineral stone luma check
				if str(mi.name) != "ArcadeRunDrainHardwareMesh":
					var luma: float = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b
					if luma < 0.20 or luma > 0.85:
						out_of_range_luma += 1

	_expect(total_tris_checked >= 20000, "Audited >= 20,000 real procedural stonework triangles (got %d)" % total_tris_checked)
	_expect(degenerate_tris == 0, "ZERO degenerate triangles across all arcade meshes (got %d)" % degenerate_tris)
	_expect(bad_normals == 0, "ZERO non-unit or invalid normals across all arcade meshes (got %d)" % bad_normals)
	_expect(winding_mismatches == 0, "100%% consistent outward winding agreeing with stored vertex normals (mismatches=%d)" % winding_mismatches)
	_expect(has_raking_slope_normal, "Verified angled raking buttress stone weathering slope normals")
	_expect(has_soffit_down_normal, "Verified downward/inward vaulted arch soffit normals")
	_expect(has_soffit_ao_alpha and has_sunlit_alpha, "Verified recessed soffit AO baked into vertex alpha (alpha < 0.80 vs sunlit >= 0.95)")
	_expect(out_of_range_luma == 0, "All stone vertex colors stay inside WP-060-G calibrated mineral luma [0.20, 0.85] (zero double-AO crush / chalky clip; bad=%d)" % out_of_range_luma)
	_expect(shader_mat_count >= 20, "Arcade stonework uses capital_cobble_relief.gdshader ShaderMaterial (got %d)" % shader_mat_count)
	_expect(presets_seen.has(0) and presets_seen.has(1) and presets_seen.has(2),
		"All 3 WP-060-G regional style presets (0/1/2) bound cleanly onto arcade ShaderMaterials")

	_summary["total_tris_audited"] = total_tris_checked
	_summary["degenerate_tris"] = degenerate_tris
	_summary["winding_mismatches"] = winding_mismatches


func _verify_source_file_hygiene() -> void:
	for path: String in [
		"res://scripts/seed_arcade_builder.gd",
		"res://scripts/seed_plinth_builder.gd",
		"res://tests/headless_v06_arcade_mesh.gd",
	]:
		_expect(FileAccess.file_exists(path), "Deliverable file exists: %s" % path)
		if FileAccess.file_exists(path):
			var txt: String = FileAccess.get_file_as_string(path)
			var bad_dot: bool = txt.contains(" \u00b7 ")
			var bad_emoji: bool = _contains_emoji(txt)
			_expect(not bad_dot and not bad_emoji, "Hygiene clean (zero emoji, zero spaced middot): %s" % path)


func _phase_teardown() -> void:
	_built_fixtures.clear()
	if _stage != null and is_instance_valid(_stage):
		_stage.queue_free()
	_stage = null


func _phase_verify_zero_leaks_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	_expect(root_children_after == _root_children_baseline,
		"Zero root child leaks after teardown (before=%d after=%d)" % [_root_children_baseline, root_children_after])

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - _orphan_baseline
	_expect(orphan_delta == 0,
		"Zero orphan node leaks after queue_free() (delta=%d, before=%d, after=%d)" % [orphan_delta, _orphan_baseline, orphan_after])

	var phys_after: int = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))
	var phys_delta: int = phys_after - _phys_objects_baseline
	_expect(phys_delta == 0,
		"Zero Physics3D active object/RID leaks after teardown (delta=%d, before=%d, after=%d)" % [phys_delta, _phys_objects_baseline, phys_after])

	if _failures.is_empty():
		print("PASS headless_v06_arcade_mesh checks=%d orphan_delta=%d phys_delta=%d" % [_checks_passed, orphan_delta, phys_delta])
		quit(0)
	else:
		printerr("FAIL headless_v06_arcade_mesh passed=%d failed=%d" % [_checks_passed, _failures.size()])
		quit(1)


# ============================================================================
# Exact Rust SolvedArcadeRun Fixture Generator (with Adversarial Backing Probe)
# ============================================================================

static func _make_rust_solved_street_gate_fixture(run_id: String, origin_xz: Vector2, arch_profile: String) -> Dictionary:
	var spec: Dictionary = {
		"id": run_id,
		"district_id": "dist_inner_rampart",
		"material_palette": "nest_ivory_limestone" if arch_profile == "semicircular" else "emberfall_golden_stone",
		"polyline_xz": [[origin_xz.x, origin_xz.y], [origin_xz.x + 54.0, origin_xz.y]],
		"base_elevation_m": 46.0,
		"top_elevation_m": 66.0,
		"max_blank_run_m": 16.0,
		"arch_span_m": 9.0,
		"recess_depth_m": 1.0,
		"tier_count": 2,
		"buttress_spacing_m": 9.0,
		"wall_thickness_m": 3.6,
		"outward_normal_sign": 1.0,
		"arch_profile": arch_profile,
		"openings": [
			{
				"id": "%s_road_gate" % run_id,
				"kind": "road_gate",
				"station_m": 27.0,
				"clear_width_m": 10.0,
				"clear_height_m": 7.5,
				"floor_y_m": 46.0,
			},
		],
	}
	var solved: Dictionary = SeedArcadeBuilder.solve_arcade_run_from_spec(spec)
	# Inject an adversarial solid backing slab directly across the passable RoadGate opening
	# to prove SeedArcadeBuilder strictly refuses/clips ANY solid wall behind a passable arch!
	var solids: Array = solved["solid_backing_segments"] as Array
	solids.append({
		"id": "%s_adversarial_blocker" % run_id,
		"tier_index": 0,
		"station_range_m": [22.0, 32.0],
		"start_xz_q": [int(round((origin_xz.x + 22.0) * Q_PER_METER)), int(round(origin_xz.y * Q_PER_METER))],
		"end_xz_q": [int(round((origin_xz.x + 32.0) * Q_PER_METER)), int(round(origin_xz.y * Q_PER_METER))],
		"outward_normal_xz": [0.0, 1.0],
		"lo_y_q": int(round(46.0 * Q_PER_METER)),
		"hi_y_q": int(round(52.0 * Q_PER_METER)),
		"front_inset_m": 0.0,
		"thickness_m": 3.6,
	})
	return solved


# ============================================================================
# Exact 3D Geometry Inspection Helpers (Moller-Trumbore + SAT Triangle-OBB)
# ============================================================================

static func _extract_all_world_triangles(root_node: Node) -> PackedVector3Array:
	var out := PackedVector3Array()
	var meshes: Array[MeshInstance3D] = []
	_collect_mesh_instances(root_node, meshes)
	for mi: MeshInstance3D in meshes:
		if mi.mesh == null or mi.mesh.get_surface_count() == 0:
			continue
		var xf: Transform3D = mi.global_transform
		for s: int in range(mi.mesh.get_surface_count()):
			if mi.mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
				continue
			var arrs: Array = mi.mesh.surface_get_arrays(s)
			var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
			var idxs: Variant = arrs[Mesh.ARRAY_INDEX]
			if idxs is PackedInt32Array and not (idxs as PackedInt32Array).is_empty():
				var ia: PackedInt32Array = idxs as PackedInt32Array
				for k: int in range(ia.size()):
					out.append(xf * verts[ia[k]])
			else:
				for v: Vector3 in verts:
					out.append(xf * v)
	return out


static func _raycast_triangles_closest_t(
	tris: PackedVector3Array,
	origin: Vector3,
	dir: Vector3,
	max_t: float
) -> float:
	var best_t: float = INF
	var n_tris: int = tris.size() / 3
	var eps: float = 1e-6
	for i: int in range(n_tris):
		var v0: Vector3 = tris[i * 3]
		var v1: Vector3 = tris[i * 3 + 1]
		var v2: Vector3 = tris[i * 3 + 2]
		var e1: Vector3 = v1 - v0
		var e2: Vector3 = v2 - v0
		var h: Vector3 = dir.cross(e2)
		var a: float = e1.dot(h)
		if absf(a) < eps:
			continue
		var f: float = 1.0 / a
		var s: Vector3 = origin - v0
		var u: float = f * s.dot(h)
		if u < -1e-5 or u > 1.0 + 1e-5:
			continue
		var q: Vector3 = s.cross(e1)
		var v: float = f * dir.dot(q)
		if v < -1e-5 or u + v > 1.0 + 1e-5:
			continue
		var t: float = f * e2.dot(q)
		if t > 1e-5 and t < max_t and t < best_t:
			best_t = t
	return best_t


static func _count_triangles_intruding_obb(
	tris: PackedVector3Array,
	center: Vector3,
	axis_u: Vector3,
	axis_d: Vector3,
	half_u: float,
	half_y: float,
	half_d: float
) -> int:
	var hits: int = 0
	var n_tris: int = tris.size() / 3
	for i: int in range(n_tris):
		var p0: Vector3 = _to_local_box(tris[i * 3], center, axis_u, axis_d)
		var p1: Vector3 = _to_local_box(tris[i * 3 + 1], center, axis_u, axis_d)
		var p2: Vector3 = _to_local_box(tris[i * 3 + 2], center, axis_u, axis_d)
		# Fast AABB reject in box local frame
		if maxf(p0.x, maxf(p1.x, p2.x)) <= -half_u or minf(p0.x, minf(p1.x, p2.x)) >= half_u:
			continue
		if maxf(p0.y, maxf(p1.y, p2.y)) <= -half_y or minf(p0.y, minf(p1.y, p2.y)) >= half_y:
			continue
		if maxf(p0.z, maxf(p1.z, p2.z)) <= -half_d or minf(p0.z, minf(p1.z, p2.z)) >= half_d:
			continue
		if _triangle_intersects_aabb(p0, p1, p2, Vector3(half_u, half_y, half_d)):
			hits += 1
	return hits


static func _to_local_box(p: Vector3, ctr: Vector3, ax_u: Vector3, ax_d: Vector3) -> Vector3:
	var d: Vector3 = p - ctr
	return Vector3(d.dot(ax_u), d.y, d.dot(ax_d))


static func _triangle_intersects_aabb(v0: Vector3, v1: Vector3, v2: Vector3, e: Vector3) -> bool:
	# Exact Akenine-Moller 13-axis SAT triangle-vs-centered-AABB test
	var f0: Vector3 = v1 - v0
	var f1: Vector3 = v2 - v1
	var f2: Vector3 = v0 - v2
	var edges: Array[Vector3] = [f0, f1, f2]
	var box_axes: Array[Vector3] = [Vector3.RIGHT, Vector3.UP, Vector3.BACK]

	for ed: Vector3 in edges:
		for ba: Vector3 in box_axes:
			var ax: Vector3 = ba.cross(ed)
			if ax.length_squared() < 1e-10:
				continue
			var p0: float = v0.dot(ax)
			var p1: float = v1.dot(ax)
			var p2: float = v2.dot(ax)
			var r: float = e.x * absf(ax.x) + e.y * absf(ax.y) + e.z * absf(ax.z)
			if maxf(-maxf(p0, maxf(p1, p2)), minf(p0, minf(p1, p2))) >= r - 1e-5:
				return false

	# Triangle plane normal axis
	var n: Vector3 = f0.cross(f1)
	if n.length_squared() > 1e-10:
		var r_n: float = e.x * absf(n.x) + e.y * absf(n.y) + e.z * absf(n.z)
		if absf(v0.dot(n)) >= r_n - 1e-5:
			return false
	return true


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


static func _contains_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if cp >= 0x1F300 and cp <= 0x1FAFF:
			return true
		if cp >= 0x2600 and cp <= 0x27BF:
			return true
	return false

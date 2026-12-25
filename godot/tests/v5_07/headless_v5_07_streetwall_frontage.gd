extends SceneTree

## Wave 5 Package V5-07: Headless Urban Streetwall & Continuous Frontage Verification.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/v5_07/headless_v5_07_streetwall_frontage.gd
##
## Proves:
## 1. Buildable street-edge extraction excludes 4-way & T-junction intersections,
##    doorways/gates, civic axes, and waterfront openings cleanly.
## 2. Deterministic parcel packing with mature catalog buildings + modular
##    `pack_streetwall_connectors` kits (zero flat stretched slabs, isotropic scale 1.0).
## 3. Pure-data building sidecar consumption (`frontageWidthM`, `depthM`, `storeyHeightsM`,
##    `streetNormal`, `joinEdges`, `entranceSockets`, `foundationFootprint`,
##    `wallSurfaceBindings`, `fixtureSockets`, `awningClearanceM`) + graceful catalog fallback.
## 4. Hard quantitative gates:
##    - Commercial main street buildable frontage coverage >= 85%
##    - General urban district buildable frontage coverage >= 70%
##    - Max unplanned frontage gap <= 5.0m
##    - Max consecutive identical facade archetypes <= 2
##    - Doorway obstruction == 0, carriageway & sidewalk encroachment == 0
##    - Corner-building dual frontage, roofline/eave variation, secondary alley depth.
## 5. SeedCityCompositionRuntime integration across 3 mount/audit/unmount cycles with
##    deterministic SHA-256 digest parity, zero orphan nodes, and zero physics/RID leaks.

const V5FrontageScript = preload("res://scripts/v5_frontage_runtime.gd")
const CompositionRuntimeScript = preload("res://scripts/seed_city_composition_runtime.gd")

var _passed: int = 0
var _failed: int = 0
var _baseline_orphans: int = 0
var _baseline_phys: int = 0


func _initialize() -> void:
	call_deferred("_run_all")


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
		print("PASS: %s" % msg)
	else:
		_failed += 1
		printerr("FAIL: %s" % msg)


func _build_test_request() -> Dictionary:
	var streets: Array = [
		{
			"street_id": "st_greyharbor_market_high",
			"district_id": "dist_greyharbor_market",
			"archetype": "market",
			"is_commercial_main_street": true,
			"polyline_xz": [[-70.0, 0.0], [70.0, 0.0]],
			"elevation_band_m": [12.0, 14.0],
			"carriageway_half_width_m": 3.6,
			"sidewalk_outer_offset_m": 6.4,
			"frontage_setback_m": 0.4,
			"buildable_depth_m": [22.0, 22.0],
			"active_sides": [true, true],
		},
		{
			"street_id": "st_greyharbor_guild_cross",
			"district_id": "dist_greyharbor_guild",
			"archetype": "guild",
			"is_commercial_main_street": true,
			"polyline_xz": [[0.0, -64.0], [0.0, 64.0]],
			"elevation_band_m": [12.0, 18.0],
			"carriageway_half_width_m": 3.4,
			"sidewalk_outer_offset_m": 6.0,
			"frontage_setback_m": 0.4,
			"buildable_depth_m": [22.0, 22.0],
			"active_sides": [true, true],
		},
		{
			"street_id": "st_greyharbor_harbor_quay",
			"district_id": "dist_greyharbor_harbor",
			"archetype": "harbor",
			"is_commercial_main_street": true,
			"polyline_xz": [[-68.0, 64.0], [68.0, 64.0]],
			"elevation_band_m": [4.0, 6.0],
			"carriageway_half_width_m": 3.6,
			"sidewalk_outer_offset_m": 5.8,
			"frontage_setback_m": 0.45,
			"buildable_depth_m": [22.0, 22.0],
			"active_sides": [true, false],
		},
		{
			"street_id": "st_greyharbor_inner_promenade",
			"district_id": "dist_greyharbor_inner_city",
			"archetype": "inner_city",
			"is_commercial_main_street": false,
			"polyline_xz": [[-64.0, -64.0], [64.0, -64.0]],
			"elevation_band_m": [18.0, 22.0],
			"carriageway_half_width_m": 4.2,
			"sidewalk_outer_offset_m": 7.4,
			"frontage_setback_m": 0.4,
			"buildable_depth_m": [22.0, 22.0],
			"active_sides": [true, true],
		},
		{
			"street_id": "st_greyharbor_citadel_lane",
			"district_id": "dist_greyharbor_citadel",
			"archetype": "citadel",
			"is_commercial_main_street": false,
			"polyline_xz": [[-56.0, -120.0], [56.0, -120.0]],
			"elevation_band_m": [28.0, 32.0],
			"carriageway_half_width_m": 4.2,
			"sidewalk_outer_offset_m": 7.6,
			"frontage_setback_m": 0.45,
			"buildable_depth_m": [22.0, 22.0],
			"active_sides": [true, true],
		},
	]
	var exclusions: Array = [
		{
			"id": "excl_market_guild_portal",
			"kind": "doorway_or_gate",
			"positionXZ": [-36.0, 6.8],
			"halfExtentM": 2.2,
			"lateralReachM": 3.0,
			"sideFilter": 1,
		},
		{
			"id": "excl_market_civic_axis",
			"kind": "civic_axis",
			"positionXZ": [32.0, -6.8],
			"endXZ": [42.0, -6.8],
			"halfExtentM": 1.5,
			"lateralReachM": 4.0,
			"sideFilter": -1,
		},
		{
			"id": "excl_harbor_slipway",
			"kind": "waterfront_opening",
			"positionXZ": [28.0, 57.75],
			"endXZ": [40.0, 57.75],
			"halfExtentM": 1.5,
			"lateralReachM": 4.5,
			"sideFilter": -1,
		},
	]
	var sidecars: Array = [
		{
			"assetId": "mc11_lower_town_arcaded_shophouse",
			"facadeArchetype": "arch_arcaded_shophouse",
			"isCornerBuilding": true,
			"frontageWidthM": 12.0,
			"depthM": 10.0,
			"storeyHeightsM": [3.6, 3.0, 2.8],
			"streetNormal": [0.0, 0.0, 1.0],
			"joinEdges": [
				{"side": "left", "offsetM": -6.0, "heightM": 9.4, "profile": "arcade_pier"},
				{"side": "right", "offsetM": 6.0, "heightM": 9.4, "profile": "arcade_pier"},
			],
			"entranceSockets": [
				{"id": "arcade_entry", "localPositionM": [0.0, 0.0, 5.0], "localNormalXZ": [0.0, 1.0], "widthM": 2.0, "clearanceDepthM": 1.8},
			],
			"foundationFootprint": [[-6.0, 5.0], [6.0, 5.0], [6.0, -5.0], [-6.0, -5.0]],
			"wallSurfaceBindings": [
				{"zone": "ground_shopfront", "surfaceKitId": "wall_ashlar_limestone_coursed", "uvMode": "wall_uv"},
				{"zone": "upper_wall", "surfaceKitId": "wall_stucco_timber_frame", "uvMode": "wall_uv"},
			],
			"fixtureSockets": [
				{"id": "lantern_l", "role": "wall_lantern", "localPositionM": [-4.5, 3.2, 5.05], "localNormalXZ": [0.0, 1.0]},
				{"id": "sign_c", "role": "shop_sign", "localPositionM": [0.0, 3.5, 5.1], "localNormalXZ": [0.0, 1.0]},
			],
			"awningClearanceM": 2.85,
		},
		{
			"assetId": "mc12_corner_inn_and_guildhouse",
			"facadeArchetype": "arch_corner_guildhouse",
			"isCornerBuilding": true,
			"frontageWidthM": 16.0,
			"depthM": 16.0,
			"storeyHeightsM": [4.0, 3.4, 3.2, 3.0],
			"streetNormal": [0.0, 0.0, 1.0],
			"joinEdges": [
				{"side": "left", "offsetM": -8.0, "heightM": 13.6, "profile": "chamfer_corner"},
			],
			"entranceSockets": [
				{"id": "inn_portal", "localPositionM": [0.0, 0.0, 8.0], "localNormalXZ": [0.0, 1.0], "widthM": 2.2, "clearanceDepthM": 2.0},
			],
			"foundationFootprint": [[-8.0, 8.0], [8.0, 8.0], [8.0, -8.0], [-8.0, -8.0]],
			"wallSurfaceBindings": [
				{"zone": "plinth", "surfaceKitId": "wall_dressed_basalt_plinth", "uvMode": "wall_triplanar"},
			],
			"fixtureSockets": [
				{"id": "corner_lamp", "role": "wall_lantern", "localPositionM": [-7.2, 3.8, 8.05], "localNormalXZ": [0.0, 1.0]},
			],
			"awningClearanceM": 3.1,
		},
	]
	return {
		"world_seed": 20261225,
		"region_id": "greyharbor_v5_07_godot_suite",
		"streets": streets,
		"exclusions": exclusions,
		"sidecars": sidecars,
		"enable_alley_depth": true,
	}


func _run_all() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_phys = int(PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS))

	_check(DisplayServer.get_name().to_lower() == "headless", "Must execute strictly headless")

	var req: Dictionary = _build_test_request()
	var runtime: RefCounted = V5FrontageScript.new()

	# 1. Buildable edge extraction verification
	var ext: Dictionary = V5FrontageScript.extract_buildable_spans(req["streets"] as Array, req["exclusions"] as Array)
	var spans: Array = ext.get("spans", []) as Array
	var excl_ivs: Array = ext.get("excluded_intervals", []) as Array
	_check(int(ext.get("detected_intersections", 0)) >= 3, "Detected >= 3 intersections (%d)" % int(ext.get("detected_intersections", 0)))
	_check(spans.size() >= 10, "Extracted >= 10 buildable spans (%d)" % spans.size())
	var seen_kinds: Dictionary = {}
	for iv_v: Variant in excl_ivs:
		seen_kinds[str((iv_v as Dictionary).get("kind", ""))] = true
	for k: String in ["intersection", "doorway_or_gate", "civic_axis", "waterfront_opening"]:
		_check(seen_kinds.has(k), "Exclusion kind '%s' carved from street edges" % k)
	var harbor_sea_spans: int = 0
	for sp_v: Variant in spans:
		var sp: Dictionary = sp_v as Dictionary
		if str(sp["street_id"]) == "st_greyharbor_harbor_quay" and int(sp["side"]) == 1:
			harbor_sea_spans += 1
	_check(harbor_sea_spans == 0, "Harbor Quay seaward side emits 0 buildable spans")

	# 2. Streetwall parcel packing, sidecars, and hard quantitative gates
	var sol_a: Dictionary = runtime.solve_streetwall_frontages(req)
	var m: Dictionary = sol_a.get("metrics", {}) as Dictionary
	print(
		"V5-07 GODOT METRICS: spans=%d placements=%d primary=%d corner=%d conn=%d bridge=%d alley_depth=%d alleys=%d comm_cov=%.2f%% urban_cov=%.2f%% max_gap=%.2fm max_consec=%d door_obs=%d cw_enc=%d sw_enc=%d overlap=%d eaves=%d sidecar=%d fallback=%d digest=%s" % [
			int(m.get("span_count", 0)),
			int(m.get("placement_count", 0)),
			int(m.get("primary_building_count", 0)),
			int(m.get("corner_building_count", 0)),
			int(m.get("connector_kit_count", 0)),
			int(m.get("alley_bridge_count", 0)),
			int(m.get("alley_depth_building_count", 0)),
			int(m.get("planned_alley_count", 0)),
			float(m.get("commercial_buildable_coverage_01", 0.0)) * 100.0,
			float(m.get("general_urban_buildable_coverage_01", 0.0)) * 100.0,
			float(m.get("max_unplanned_gap_m", 99.0)),
			int(m.get("max_consecutive_identical_archetypes", 99)),
			int(m.get("doorway_obstruction_count", 99)),
			int(m.get("carriageway_encroachment_count", 99)),
			int(m.get("sidewalk_encroachment_count", 99)),
			int(m.get("building_overlap_count", 99)),
			int(m.get("distinct_eave_heights_count", 0)),
			int(m.get("sidecar_consumed_count", 0)),
			int(m.get("catalog_fallback_count", 0)),
			str(sol_a.get("digest_hex", "")).substr(0, 16),
		]
	)
	_check(bool(sol_a.get("ok", false)) and bool(m.get("all_hard_gates_passed", false)), "All V5-07 hard acceptance gates pass")
	_check(float(m.get("commercial_buildable_coverage_01", 0.0)) >= 0.85, "Commercial main street buildable coverage >= 85%% (%.2f%%)" % (float(m.get("commercial_buildable_coverage_01", 0.0)) * 100.0))
	_check(float(m.get("general_urban_buildable_coverage_01", 0.0)) >= 0.70, "General urban buildable coverage >= 70%% (%.2f%%)" % (float(m.get("general_urban_buildable_coverage_01", 0.0)) * 100.0))
	_check(float(m.get("max_unplanned_gap_m", 99.0)) <= 5.0, "Max unplanned frontage gap <= 5.0m (%.2fm)" % float(m.get("max_unplanned_gap_m", 99.0)))
	_check(int(m.get("max_consecutive_identical_archetypes", 99)) <= 2, "Max consecutive identical facade archetypes <= 2 (%d)" % int(m.get("max_consecutive_identical_archetypes", 99)))
	_check(int(m.get("doorway_obstruction_count", 99)) == 0, "Doorway obstruction == 0")
	_check(int(m.get("carriageway_encroachment_count", 99)) == 0, "Road carriageway encroachment == 0")
	_check(int(m.get("sidewalk_encroachment_count", 99)) == 0, "Road sidewalk encroachment == 0")
	_check(int(m.get("building_overlap_count", 99)) == 0, "Building overlap == 0")
	_check(int(m.get("non_uniform_scale_violations", 99)) == 0, "Uniform isotropic scale violations == 0")
	_check(int(m.get("flat_slab_gap_plug_count", 99)) == 0, "Flat stretched box slab gap plugs == 0")
	_check(int(m.get("corner_building_count", 0)) >= 4, "Corner turn buildings articulated (>= 4, got %d)" % int(m.get("corner_building_count", 0)))
	_check(int(m.get("distinct_eave_heights_count", 0)) >= 4 and float(m.get("eave_height_range_m", 0.0)) >= 2.0, "Varied eave heights (distinct=%d, range=%.2fm)" % [int(m.get("distinct_eave_heights_count", 0)), float(m.get("eave_height_range_m", 0.0))])
	_check(int(m.get("alley_depth_building_count", 0)) >= 4, "Secondary alley depth buildings placed (>= 4, got %d)" % int(m.get("alley_depth_building_count", 0)))
	_check(int(m.get("sidecar_consumed_count", 0)) > 0 and int(m.get("catalog_fallback_count", 0)) > 0, "Both pure-data sidecars (%d) and graceful catalog fallbacks (%d) verified" % [int(m.get("sidecar_consumed_count", 0)), int(m.get("catalog_fallback_count", 0))])

	# Verify all 10 pure-data sidecar fields consumed on mc11 placement
	var found_mc11: bool = false
	for p_v: Variant in (sol_a.get("placements", []) as Array):
		var p: Dictionary = p_v as Dictionary
		if str(p.get("asset_id", "")) == "mc11_lower_town_arcaded_shophouse":
			found_mc11 = true
			var consumed: Array = p.get("sidecar_fields_consumed", []) as Array
			for field_name: String in [
				"frontageWidthM", "depthM", "storeyHeightsM", "streetNormal",
				"joinEdges", "entranceSockets", "foundationFootprint",
				"wallSurfaceBindings", "fixtureSockets", "awningClearanceM",
			]:
				_check(consumed.has(field_name), "Sidecar field '%s' consumed on mc11" % field_name)
			break
	_check(found_mc11, "Sidecar-annotated mc11_lower_town_arcaded_shophouse placed in streetwall")

	# 3. Determinism across repeated & permuted runs
	var sol_b: Dictionary = runtime.solve_streetwall_frontages(req)
	_check(str(sol_a.get("digest_hex", "")) == str(sol_b.get("digest_hex", "")) and str(sol_a.get("digest_hex", "")).length() == 64, "Deterministic 64-hex SHA-256 digest across repeated runs")
	var req_perm: Dictionary = req.duplicate(true)
	(req_perm["streets"] as Array).reverse()
	(req_perm["exclusions"] as Array).reverse()
	(req_perm["sidecars"] as Array).reverse()
	var sol_perm: Dictionary = runtime.solve_streetwall_frontages(req_perm)
	_check(str(sol_a.get("digest_hex", "")) == str(sol_perm.get("digest_hex", "")), "Order-invariant digest under permuted street/exclusion/sidecar arrays")

	# 4. SeedCityCompositionRuntime 3-cycle mount / audit / unmount lifecycle with 0 orphans & 0 RID leaks
	var comp_rt: Node3D = CompositionRuntimeScript.new()
	comp_rt.name = "V5_07_CompositionRuntime"
	root.add_child(comp_rt)

	var first_digest: String = ""
	for cycle: int in range(3):
		var mount_rep: Dictionary = comp_rt.mount_v5_streetwalls(req, null, {"site_revision": cycle + 1})
		var audit: Dictionary = mount_rep.get("audit", {}) as Dictionary
		_check(bool(mount_rep.get("ok", false)) and bool(audit.get("ok", false)), "Cycle %d mount & integrity audit ok (batches=%d tris=%d)" % [cycle + 1, int(mount_rep.get("multimesh_batch_count", 0)), int(mount_rep.get("total_triangles", 0))])
		_check(int(mount_rep.get("total_triangles", 0)) > 1000, "Cycle %d mounted articulated 3D architectural geometry (%d tris)" % [cycle + 1, int(mount_rep.get("total_triangles", 0))])
		_check(float(audit.get("max_axis_ratio", 99.0)) <= 1.001, "Cycle %d uniform isotropic scale verified (ratio=%.4f)" % [cycle + 1, float(audit.get("max_axis_ratio", 99.0))])
		var d_hex: String = str(mount_rep.get("digest_hex", ""))
		if cycle == 0:
			first_digest = d_hex
		else:
			_check(d_hex == first_digest, "Cycle %d digest matches cycle 1 identically" % [cycle + 1])

		var status_v5: Dictionary = comp_rt.get_v5_frontage_report()
		_check(bool(status_v5.get("mounted", false)) and int(status_v5.get("placement_count", 0)) == int(m.get("placement_count", -1)), "Cycle %d get_v5_frontage_report matches mounted placements" % [cycle + 1])

		comp_rt.unmount_v5_streetwalls()
		var post_unmount_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - _baseline_orphans
		_check(post_unmount_orphans == 0, "Cycle %d unmount leaves 0 orphan nodes (delta=%d)" % [cycle + 1, post_unmount_orphans])

	comp_rt.cleanup()
	root.remove_child(comp_rt)
	comp_rt.free()
	runtime.clear_caches()
	runtime = null

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - _baseline_orphans
	var final_phys: int = int(PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)) - _baseline_phys
	_check(final_orphans == 0, "Final teardown orphan node delta == 0 (got %d)" % final_orphans)
	_check(final_phys == 0, "Final teardown PhysicsServer3D active object delta == 0 (got %d)" % final_phys)

	print("V5_07_HEADLESS SUMMARY: passed=%d failed=%d orphan_delta=%d phys_delta=%d" % [_passed, _failed, final_orphans, final_phys])
	quit(1 if _failed > 0 else 0)

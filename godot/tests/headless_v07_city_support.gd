extends SceneTree

## WP-070-T Headless Acceptance & Fault-Injection Suite:
## Verifies canonical `build_engineered_city()` & `audit_city_bearings()` across:
##   1. Deterministic Market close-up + sloped hillside + Citadel Crown fixture
##   2. Real live capital data (`capital_blocks_v06.json` + `capital_citadel_v06.json` + optional GDExtension)
##   3. Unified `SeedWorldStream` V5 Pilot + V6 composition bearing verification (with `MountainCityPatch == null`)
##   4. Negative fault-injection suite (floating +0.15m V5/V6 buildings, missing arcade_plinth,
##      unverified macro_fallback-only bearing, unsegmented 4.5m tall plinth, forbidden 12-tri box
##      plinth, and excessive 13.5m drop rejection without silent clamping)
##   5. Deterministic zero-leak teardown (`orphan_delta == 0`)

var _pass_count: int = 0
var _fail_count: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	if cond:
		_pass_count += 1
		print("[PASS] %s" % msg)
	else:
		_fail_count += 1
		_failures.append(msg)
		push_error("[FAIL] %s" % msg)
		print("[FAIL] %s" % msg)


func _initialize() -> void:
	call_deferred("_run_all")


func _run_all() -> void:
	print("=== WP-070-T Headless v0.7 Building Foundation & City Support Acceptance ===")
	await process_frame
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_root_children: int = root.get_child_count()

	await _suite_1_deterministic_market_hillside_citadel()
	await _suite_2_live_capital_data()
	await _suite_3_world_stream_unified_v5_v6()
	await _suite_4_negative_fault_injections()

	# Clean static caches and verify zero node leaks
	SeedMountainCity.clear_v6_asset_cache()
	await process_frame
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var end_root_children: int = root.get_child_count()
	var orphan_delta: int = end_orphans - base_orphans
	var root_delta: int = end_root_children - base_root_children
	_check(orphan_delta == 0, "Zero leaked orphan nodes (orphan_delta=%d, base=%d, end=%d)" % [orphan_delta, base_orphans, end_orphans])
	_check(root_delta == 0, "Zero leaked root children (root_delta=%d)" % root_delta)

	print("=== WP-070-T SUMMARY: pass=%d fail=%d orphan_delta=%d ===" % [_pass_count, _fail_count, orphan_delta])
	if _fail_count > 0:
		for f: String in _failures:
			print("  FAILURE: %s" % f)
		quit(1)
		return
	quit(0)


func _make_deterministic_site_and_surface(include_citadel_arcade: bool = true) -> Dictionary:
	# Multi-zone deterministic surface fixture implementing query_bearing_v7():
	# - Market Courtyard flat terrace around (-210, -476) at y = 37.8m (houses sit at 38.5m -> 0.7m low plinth)
	# - Sloped hillside around (-140.. -80, -430.. -370): sloped along Z so buildings span low plinth,
	#   3.8m semi_basement, 6.4m vaulted_piers, and uphill back-wall cut!
	# - Citadel peak bedrock around (0, -760) at y = 132.0m
	var surface: RefCounted = SeedMountainCity.create_surface_fixture({
		"base_y": 36.0,
		"hit_source": "engineered_column",
		"layer": "bearing",
		"material": "bedrock",
		"regions": [
			{
				"min_x": -240.0,
				"max_x": -185.0,
				"min_z": -500.0,
				"max_z": -455.0,
				"y_m": 37.8,
				"slope_x": 0.0,
				"slope_z": 0.0,
				"hit_source": "terrace_deck",
			},
			{
				"min_x": -160.0,
				"max_x": -118.0,
				"min_z": -440.0,
				"max_z": -395.0,
				"origin_x": -140.0,
				"origin_z": -420.0,
				"y_m": 44.0,
				"slope_x": 0.0,
				"slope_z": -0.25,
				"hit_source": "engineered_column",
			},
			{
				"min_x": -115.0,
				"max_x": -75.0,
				"min_z": -440.0,
				"max_z": -395.0,
				"origin_x": -95.0,
				"origin_z": -420.0,
				"y_m": 40.0,
				"slope_x": 0.0,
				"slope_z": -0.15,
				"hit_source": "engineered_column",
			},
			{
				"min_x": -40.0,
				"max_x": 40.0,
				"min_z": -800.0,
				"max_z": -720.0,
				"y_m": 132.0,
				"slope_x": 0.0,
				"slope_z": 0.0,
				"hit_source": "natural_bedrock",
			},
		],
	})

	var arcades: Array = []
	if include_citadel_arcade:
		arcades.append({
			"id": "arc_citadel_east_wall",
			"start_xz": [12.0, -776.0],
			"end_xz": [12.0, -744.0],
			"base_y_m": 132.0,
			"top_y_m": 139.0,
			"wall_thickness_m": 4.2,
			"arch_span_m": 6.0,
			"bay_count": 3,
			"arch_kind": "semi_circular",
			"palette_id": "aldermere_warm_limestone",
		})

	var packet: Dictionary = {
		"schema_version": 7,
		"site_revision": 701,
		"surface": surface,
		"pilot_buildings": [
			{
				"placement_id": "mkt_pilot_courtyard_cottage",
				"entry_id": "c1_prem_sunmeadow_walled_courtyard_cottage",
				"center_xz": [-203.5, -476.0],
				"floor_y_m": 38.5,
				"yaw_deg": 12.0,
				"uniform_scale": 1.0,
				"catalog_bounds_m": [10.0, 7.5, 9.0],
			},
			{
				"placement_id": "mkt_pilot_alchemy_apothecarion",
				"entry_id": "c5_prem_emerald_retort_alchemy_apothecarion",
				"center_xz": [-217.5, -476.25],
				"floor_y_m": 38.5,
				"yaw_deg": -8.0,
				"uniform_scale": 1.0,
				"catalog_bounds_m": [9.5, 8.2, 8.8],
			},
		],
		"blocks": [
			{
				"block_id": "blk_market_hillside_v07",
				"district_id": "market_hillside",
				"roof_palette": "terracotta_warm_sea",
				"stone_palette": "aldermere_warm_limestone",
				"wall_plaster_palette": "aldermere_cream_stucco",
				"polygon_xz": [[-160.0, -440.0], [-75.0, -440.0], [-75.0, -395.0], [-160.0, -395.0]],
				"average_y_m": 44.0,
			},
		],
		"buildings": [
			# 1. Rotated & uniformly-scaled building (27.5 deg, 1.15x) on gentle slope -> stepped low/skirt plinth
			{
				"placement_id": "v6_rot_low_01",
				"block_id": "blk_market_hillside_v07",
				"asset_id": "v07_townhouse_a",
				"center_xz": [-145.0, -418.0],
				"floor_y_m": 44.5,
				"yaw_deg": 27.5,
				"uniform_scale": 1.15,
				"catalog_bounds_m": [8.4, 8.0, 6.8],
			},
			# 2. Rotated tall downhill drop (~3.8 m) -> semi_basement with pilasters + stringcourses + cellar openings
			{
				"placement_id": "v6_rot_tall_semi_02",
				"block_id": "blk_market_hillside_v07",
				"asset_id": "v07_townhouse_b",
				"center_xz": [-135.0, -406.0],
				"floor_y_m": 43.3,
				"yaw_deg": 38.0,
				"uniform_scale": 1.0,
				"catalog_bounds_m": [9.0, 8.5, 7.2],
			},
			# 3. Rotated steep hillside drop (~6.4 m) -> vaulted_piers with arches + pilasters + stringcourses
			{
				"placement_id": "v6_rot_vaulted_03",
				"block_id": "blk_market_hillside_v07",
				"asset_id": "v07_townhouse_c",
				"center_xz": [-124.0, -400.0],
				"floor_y_m": 44.6,
				"yaw_deg": -18.0,
				"uniform_scale": 1.08,
				"catalog_bounds_m": [8.6, 8.4, 7.0],
			},
			# 4. Uphill embedded building (signed_delta < 0) -> uphill back_wall_cuts pocket (NOT a downward box!)
			{
				"placement_id": "v6_uphill_cut_04",
				"block_id": "blk_market_hillside_v07",
				"asset_id": "v07_townhouse_a",
				"center_xz": [-146.0, -432.0],
				"floor_y_m": 45.8,
				"yaw_deg": 0.0,
				"uniform_scale": 1.0,
				"catalog_bounds_m": [8.0, 7.6, 6.4],
			},
			# 5 & 6. Adjacent shared-wall terrace rowhouses (edge gap = 0.40 m, floor delta = 0.20 m)
			{
				"placement_id": "v6_rowhouse_a",
				"block_id": "blk_market_hillside_v07",
				"asset_id": "v07_rowhouse",
				"center_xz": [-100.0, -420.0],
				"floor_y_m": 41.2,
				"yaw_deg": 0.0,
				"uniform_scale": 1.0,
				"catalog_bounds_m": [8.0, 8.0, 7.0],
			},
			{
				"placement_id": "v6_rowhouse_b",
				"block_id": "blk_market_hillside_v07",
				"asset_id": "v07_rowhouse",
				"center_xz": [-91.6, -420.0],
				"floor_y_m": 41.4,
				"yaw_deg": 0.0,
				"uniform_scale": 1.0,
				"catalog_bounds_m": [8.0, 8.0, 7.0],
			},
		],
		"arcades": arcades,
		"citadel": {
			"stonePalette": "aldermere_warm_limestone",
			"spirePalette": "aldermere_slate_blue_spires",
			"structures": [
				{
					"id": "cit_main_plinth",
					"role": "plinth",
					"assetId": "citadel_plinth_base",
					"positionXYZ": [0.0, 132.0, -760.0],
					"sizeM": [32.0, 7.0, 28.0],
					"baseYM": 132.0,
					"topYM": 139.0,
					"rotationDeg": 0.0,
					"modularAssembly": {"uniformScale": 1.0},
				},
				{
					"id": "cit_east_arcade_plinth",
					"role": "arcade_plinth",
					"assetId": "citadel_arcade_wall",
					"positionXYZ": [12.0, 132.0, -760.0],
					"sizeM": [4.2, 7.0, 16.0],
					"baseYM": 132.0,
					"topYM": 139.0,
					"rotationDeg": 0.0,
					"modularAssembly": {"uniformScale": 1.0},
				},
				{
					"id": "cit_upper_deck",
					"role": "deck",
					"assetId": "citadel_upper_deck",
					"positionXYZ": [6.0, 139.0, -760.0],
					"sizeM": [22.0, 2.0, 18.0],
					"baseYM": 139.0,
					"topYM": 141.0,
					"rotationDeg": 0.0,
					"modularAssembly": {"uniformScale": 1.0},
				},
				{
					"id": "cit_great_hall",
					"role": "great_hall",
					"assetId": "citadel_great_hall",
					"positionXYZ": [6.0, 141.0, -760.0],
					"sizeM": [16.0, 12.0, 14.0],
					"baseYM": 141.0,
					"topYM": 153.0,
					"rotationDeg": 0.0,
					"modularAssembly": {"uniformScale": 1.0},
				},
				{
					"id": "cit_tower_plinth",
					"role": "tower_plinth",
					"assetId": "citadel_tower_plinth",
					"positionXYZ": [6.0, 153.0, -760.0],
					"sizeM": [9.0, 5.0, 9.0],
					"baseYM": 153.0,
					"topYM": 158.0,
					"rotationDeg": 0.0,
					"modularAssembly": {"uniformScale": 1.0},
				},
				{
					"id": "cit_tower_shaft",
					"role": "tower_shaft",
					"assetId": "citadel_tower_shaft",
					"positionXYZ": [6.0, 158.0, -760.0],
					"sizeM": [7.0, 16.0, 7.0],
					"baseYM": 158.0,
					"topYM": 174.0,
					"rotationDeg": 0.0,
					"modularAssembly": {"uniformScale": 1.0},
				},
				{
					"id": "cit_spire",
					"role": "spire",
					"assetId": "citadel_spire_crown",
					"positionXYZ": [6.0, 174.0, -760.0],
					"sizeM": [5.5, 14.0, 5.5],
					"baseYM": 174.0,
					"topYM": 188.0,
					"rotationDeg": 0.0,
					"modularAssembly": {"uniformScale": 1.0},
				},
			],
			"structuralSupport": {
				"bedrockRootId": "natural_bedrock",
				"structures": [
					{"id": "cit_main_plinth", "role": "plinth", "baseYM": 132.0, "topYM": 139.0, "positionXYZ": [0.0, 132.0, -760.0], "sizeM": [32.0, 7.0, 28.0]},
					{"id": "cit_east_arcade_plinth", "role": "arcade_plinth", "baseYM": 132.0, "topYM": 139.0, "positionXYZ": [12.0, 132.0, -760.0], "sizeM": [4.2, 7.0, 16.0]},
					{"id": "cit_upper_deck", "role": "deck", "baseYM": 139.0, "topYM": 141.0, "positionXYZ": [6.0, 139.0, -760.0], "sizeM": [22.0, 2.0, 18.0]},
					{"id": "cit_great_hall", "role": "great_hall", "baseYM": 141.0, "topYM": 153.0, "positionXYZ": [6.0, 141.0, -760.0], "sizeM": [16.0, 12.0, 14.0]},
					{"id": "cit_tower_plinth", "role": "tower_plinth", "baseYM": 153.0, "topYM": 158.0, "positionXYZ": [6.0, 153.0, -760.0], "sizeM": [9.0, 5.0, 9.0]},
					{"id": "cit_tower_shaft", "role": "tower_shaft", "baseYM": 158.0, "topYM": 174.0, "positionXYZ": [6.0, 158.0, -760.0], "sizeM": [7.0, 16.0, 7.0]},
					{"id": "cit_spire", "role": "spire", "baseYM": 174.0, "topYM": 188.0, "positionXYZ": [6.0, 174.0, -760.0], "sizeM": [5.5, 14.0, 5.5]},
				],
				"supportLinks": [
					{"childId": "cit_main_plinth", "parentId": "natural_bedrock", "socketYM": 132.0, "socketKind": "bedrock_anchor"},
					{"childId": "cit_east_arcade_plinth", "parentId": "natural_bedrock", "socketYM": 132.0, "socketKind": "bedrock_anchor"},
					{"childId": "cit_upper_deck", "parentId": "cit_east_arcade_plinth", "socketYM": 139.0, "socketKind": "arcade_deck"},
					{"childId": "cit_great_hall", "parentId": "cit_upper_deck", "socketYM": 141.0, "socketKind": "deck_seat"},
					{"childId": "cit_tower_plinth", "parentId": "cit_great_hall", "socketYM": 153.0, "socketKind": "hall_crown"},
					{"childId": "cit_tower_shaft", "parentId": "cit_tower_plinth", "socketYM": 158.0, "socketKind": "tower_seat"},
					{"childId": "cit_spire", "parentId": "cit_tower_shaft", "socketYM": 174.0, "socketKind": "spire_seat"},
				],
				"arcadePlinthBindings": [
					{
						"plinthId": "cit_east_arcade_plinth",
						"arcadeRunId": "arc_citadel_east_wall",
						"minBayCount": 3,
						"deckYM": 139.0,
					},
				],
			},
		},
	}
	return {"packet": packet, "surface": surface}


func _collect_leaf_plinths(plinths_root: Node) -> Array[Node3D]:
	var out: Array[Node3D] = []
	if plinths_root == null:
		return out
	var stack: Array[Node] = [plinths_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is Node3D:
			var n3: Node3D = cur as Node3D
			var is_grp: bool = (
				str(n3.name) == "Plinths"
				or bool(n3.get_meta("is_plinth_group", false))
				or bool(n3.get_meta("is_shared_wall_terrace", false))
			)
			if not is_grp and str(n3.name).begins_with("Plinth_"):
				out.append(n3)
				continue
		for ch: Node in cur.get_children():
			stack.append(ch)
	return out


func _find_plinth_by_name(plinths_root: Node, target_name: String) -> Node3D:
	for pn: Node3D in _collect_leaf_plinths(plinths_root):
		if str(pn.name) == target_name:
			return pn
	return null


func _suite_1_deterministic_market_hillside_citadel() -> void:
	print("-- Suite 1: Deterministic Market + Sloped Hillside + Citadel Crown --")
	var fx: Dictionary = _make_deterministic_site_and_surface(true)
	var packet: Dictionary = fx["packet"] as Dictionary
	var surface: RefCounted = fx["surface"] as RefCounted

	var built: Dictionary = SeedMountainCity.build_engineered_city(packet, null)
	var city_root: Node3D = built.get("root", null) as Node3D
	_check(city_root != null, "Suite 1: build_engineered_city() returned valid root Node3D")
	if city_root == null:
		return
	root.add_child(city_root)
	await process_frame

	var audit: Dictionary = SeedMountainCity.audit_city_bearings(city_root, surface)
	_check(bool(built.get("ok", false)), "Suite 1: build_engineered_city() ok == true (failing=%s)" % str(built.get("failing_placement_ids", [])))
	_check(bool(audit.get("ok", false)), "Suite 1: audit_city_bearings() ok == true (failures=%s)" % str(audit.get("failures", [])))
	_check(int(audit.get("box_plinth_count", -1)) == 0, "Suite 1: zero 12-tri unrotated box plinths generated (box_plinth_count=%d)" % int(audit.get("box_plinth_count", -1)))
	_check(int(audit.get("unclosed_bearing_chains", -1)) == 0, "Suite 1: unclosed_bearing_chains == 0 (got %d)" % int(audit.get("unclosed_bearing_chains", -1)))
	_check(float(audit.get("max_plinth_gap_m", 99.0)) <= 0.025, "Suite 1: max_plinth_gap_m <= 0.025 (got %.4fm)" % float(audit.get("max_plinth_gap_m", 99.0)))
	_check(bool(audit.get("all_sources_authoritative", false)), "Suite 1: all bearing sources authoritative (sources=%s)" % str(audit.get("observed_bearing_sources", [])))
	_check(int(audit.get("v5_pilot_verified", 0)) == 2, "Suite 1: both Market V5 Pilot houses verified (got %d)" % int(audit.get("v5_pilot_verified", 0)))
	_check(int(audit.get("v6_block_verified", 0)) == 6, "Suite 1: all 6 V6 hillside/rotated/rowhouse buildings verified (got %d)" % int(audit.get("v6_block_verified", 0)))
	_check(int(audit.get("citadel_verified", 0)) >= 7, "Suite 1: all Citadel Crown support structures verified (got %d)" % int(audit.get("citadel_verified", 0)))
	_check(int(audit.get("bound_arcade_plinth_count", 0)) == 1 and int(audit.get("missing_arcade_plinth_count", -1)) == 0, "Suite 1: Citadel arcade_plinth explicitly bound to generated SeedArcadeBuilder bays")
	_check(int(audit.get("shared_wall_merge_count", 0)) >= 1, "Suite 1: adjacent rowhouses generated shared-wall terrace masonry merge (count=%d)" % int(audit.get("shared_wall_merge_count", 0)))

	# Inspect individual plinth geometry & rotation contracts
	var plinths_group: Node = city_root.get_node_or_null("Plinths")
	var leaf_plinths: Array[Node3D] = _collect_leaf_plinths(plinths_group)
	_check(plinths_group != null and leaf_plinths.size() >= 8, "Suite 1: Plinths group contains engineered plinths for V5 + V6 buildings (count=%d)" % leaf_plinths.size())

	var rot_plinth: Node3D = _find_plinth_by_name(plinths_group, "Plinth_v6_rot_low_01")
	_check(rot_plinth != null, "Suite 1: rotated building plinth Plinth_v6_rot_low_01 exists")
	if rot_plinth != null:
		var yaw_m: float = float(rot_plinth.get_meta("yaw_deg", 0.0))
		var scale_m: float = float(rot_plinth.get_meta("uniform_scale", 1.0))
		_check(absf(yaw_m - 27.5) <= 0.01 and absf(scale_m - 1.15) <= 0.01, "Suite 1: rotated plinth preserves yaw_deg=27.5 & uniform_scale=1.15 (got yaw=%.2f, scale=%.2f)" % [yaw_m, scale_m])
		# Verify rotated collision shapes exist and are rotated (non-identity basis)
		var col_body: Node = rot_plinth.get_node_or_null("PlinthCollisionBody")
		var rotated_col_found: bool = false
		var total_cols: int = 0
		if col_body != null:
			for c: Node in col_body.get_children():
				if c is CollisionShape3D:
					total_cols += 1
					var cs: CollisionShape3D = c as CollisionShape3D
					if absf(cs.basis.get_euler().y) > 0.15:
						rotated_col_found = true
		_check(total_cols > 0 and rotated_col_found, "Suite 1: rotated plinth has rotated unified CollisionShape3D matching building orientation (cols=%d)" % total_cols)

	var tall_semi: Node3D = _find_plinth_by_name(plinths_group, "Plinth_v6_rot_tall_semi_02")
	_check(tall_semi != null, "Suite 1: tall semi-basement plinth Plinth_v6_rot_tall_semi_02 exists")
	if tall_semi != null:
		var st_tall: Dictionary = tall_semi.get_meta("stats", {}) as Dictionary
		var pil_c: int = int(tall_semi.get_meta("pilaster_count", st_tall.get("pilaster_count", 0)))
		var sc_c: int = int(tall_semi.get_meta("stringcourse_count", st_tall.get("stringcourse_count", 0)))
		var op_c: int = int(st_tall.get("opening_count", 0))
		var step_c: int = int(st_tall.get("porch_step_count", 0))
		_check(pil_c > 0 and sc_c > 0 and op_c > 0, "Suite 1: >3m tall semi_basement has pilasters (%d), stringcourses (%d), and cellar openings (%d)" % [pil_c, sc_c, op_c])
		_check(step_c > 0, "Suite 1: semi_basement has entrance stone steps (porch_step_count=%d)" % step_c)

	var vaulted_pl: Node3D = _find_plinth_by_name(plinths_group, "Plinth_v6_rot_vaulted_03")
	_check(vaulted_pl != null, "Suite 1: steep vaulted_piers plinth Plinth_v6_rot_vaulted_03 exists")
	if vaulted_pl != null:
		var st_v: Dictionary = vaulted_pl.get_meta("stats", {}) as Dictionary
		_check(str(vaulted_pl.get_meta("plinth_kind", "")) == "vaulted_piers", "Suite 1: 6.4m hillside drop selected vaulted_piers (got %s)" % str(vaulted_pl.get_meta("plinth_kind", "")))
		_check(int(st_v.get("arch_bay_count", 0)) > 0 and int(st_v.get("pier_count", 0)) > 0, "Suite 1: vaulted_piers generated real arched bays (%d) & piers (%d)" % [int(st_v.get("arch_bay_count", 0)), int(st_v.get("pier_count", 0))])

	var cut_pl: Node3D = _find_plinth_by_name(plinths_group, "Plinth_v6_uphill_cut_04")
	_check(cut_pl != null, "Suite 1: uphill embedded plinth Plinth_v6_uphill_cut_04 exists")
	if cut_pl != null:
		var st_cut: Dictionary = cut_pl.get_meta("stats", {}) as Dictionary
		_check(int(st_cut.get("back_cut_count", 0)) > 0, "Suite 1: uphill signed cut generated back_wall_cuts pocket (back_cut_count=%d)" % int(st_cut.get("back_cut_count", 0)))

	root.remove_child(city_root)
	city_root.free()
	await process_frame


func _load_json_dict(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var txt: String = FileAccess.get_file_as_string(path)
	var parsed: Variant = JSON.parse_string(txt)
	return parsed as Dictionary if (parsed is Dictionary) else {}


func _suite_2_live_capital_data() -> void:
	print("-- Suite 2: Real Live Capital Data (capital_blocks_v06.json + capital_citadel_v06.json) --")
	var blocks_json: Dictionary = _load_json_dict("res://data/capital_blocks_v06.json")
	var citadel_json: Dictionary = _load_json_dict("res://data/capital_citadel_v06.json")
	_check(not blocks_json.is_empty(), "Suite 2: loaded res://data/capital_blocks_v06.json")
	_check(not citadel_json.is_empty(), "Suite 2: loaded res://data/capital_citadel_v06.json")
	if blocks_json.is_empty() or citadel_json.is_empty():
		return

	# Normalize real live capital JSON plans into canonical v0.7 site packet
	var packet: Dictionary = SeedMountainCity.normalize_raw_capital_data_to_site_packet(blocks_json, citadel_json, {
		"node_name": "LiveCapitalV07",
	})
	var built: Dictionary = SeedMountainCity.build_engineered_city(packet, null)
	var city_root: Node3D = built.get("root", null) as Node3D
	_check(city_root != null, "Suite 2: build_engineered_city() succeeded on real capital_blocks_v06 + capital_citadel_v06")
	if city_root == null:
		return
	root.add_child(city_root)
	await process_frame

	var st: Dictionary = built.get("stats", {}) as Dictionary
	var audit: Dictionary = SeedMountainCity.audit_city_bearings(city_root, null)

	_check(int(st.get("block_count", 0)) >= 24, "Suite 2: live capital blocks >= 24 (got %d)" % int(st.get("block_count", 0)))
	_check(int(st.get("building_count", 0)) >= 250, "Suite 2: live capital buildings >= 250 (got %d)" % int(st.get("building_count", 0)))
	_check(bool(audit.get("ok", false)), "Suite 2: live capital audit_city_bearings() ok == true (failing=%s)" % str(audit.get("failing_placement_ids", [])))
	_check(int(audit.get("box_plinth_count", -1)) == 0, "Suite 2: zero 12-tri box plinths across all %d live capital buildings (box_plinth_count=%d)" % [int(st.get("building_count", 0)), int(audit.get("box_plinth_count", -1))])
	_check(int(audit.get("unclosed_bearing_chains", -1)) == 0, "Suite 2: live capital unclosed_bearing_chains == 0 (got %d)" % int(audit.get("unclosed_bearing_chains", -1)))
	_check(float(audit.get("max_plinth_gap_m", 99.0)) <= 0.025, "Suite 2: live capital max_plinth_gap_m <= 0.025 (got %.4fm)" % float(audit.get("max_plinth_gap_m", 99.0)))
	_check(int(audit.get("bound_arcade_plinth_count", 0)) == 7 and int(audit.get("missing_arcade_plinth_count", -1)) == 0, "Suite 2: all 7 live Citadel arcade_plinths bound to concrete SeedArcadeBuilder runs (bound=%d, missing=%d)" % [int(audit.get("bound_arcade_plinth_count", 0)), int(audit.get("missing_arcade_plinth_count", -1))])
	_check(int(audit.get("citadel_link_count", 0)) >= 40, "Suite 2: live Citadel support graph verified >= 40 support links (got %d)" % int(audit.get("citadel_link_count", 0)))
	_check(int(audit.get("shared_wall_merge_count", 0)) >= 1, "Suite 2: live capital urban blocks detected shared-wall terrace merges (count=%d)" % int(audit.get("shared_wall_merge_count", 0)))

	# Verify zero leaf plinth anywhere in the live capital has <= 12 triangles or 0 colliders
	var plinths_group: Node = city_root.get_node_or_null("Plinths")
	var live_leaf_plinths: Array[Node3D] = _collect_leaf_plinths(plinths_group)
	var bad_low_tri_plinths: int = 0
	var zero_col_plinths: int = 0
	for ch: Node3D in live_leaf_plinths:
		var pst: Dictionary = ch.get_meta("stats", {}) as Dictionary
		if int(pst.get("triangle_count", 0)) <= 12:
			bad_low_tri_plinths += 1
		if int(pst.get("collider_count", 0)) <= 0:
			zero_col_plinths += 1
	_check(live_leaf_plinths.size() >= 250 and bad_low_tri_plinths == 0, "Suite 2: zero live capital plinths have <= 12 triangles (checked=%d, bad=%d)" % [live_leaf_plinths.size(), bad_low_tri_plinths])
	_check(live_leaf_plinths.size() >= 250 and zero_col_plinths == 0, "Suite 2: every live capital plinth has unified CollisionShape3D (checked=%d, zero_col=%d)" % [live_leaf_plinths.size(), zero_col_plinths])

	root.remove_child(city_root)
	city_root.free()
	await process_frame

	# If Rust GDExtension SeedWorldGenNode is loaded in this environment, also verify live Rust packet!
	if ClassDB.class_exists("SeedWorldGenNode"):
		var wg: Node = ClassDB.instantiate("SeedWorldGenNode") as Node
		var comp_json_str: String = FileAccess.get_file_as_string("res://data/capital_composition_v06.json") if FileAccess.file_exists("res://data/capital_composition_v06.json") else ""
		if wg != null and not comp_json_str.is_empty() and wg.has_method("build_composition_packet"):
			var live_pkt: Variant = wg.call("build_composition_packet", comp_json_str, 777001)
			if live_pkt is Dictionary and not (live_pkt as Dictionary).is_empty():
				var rust_built: Dictionary = SeedMountainCity.build_engineered_city(live_pkt as Dictionary, null)
				var rust_root: Node3D = rust_built.get("root", null) as Node3D
				_check(rust_root != null, "Suite 2 (GDExt): build_engineered_city() succeeded on live Rust build_composition_packet")
				if rust_root != null:
					root.add_child(rust_root)
					await process_frame
					var rust_audit: Dictionary = SeedMountainCity.audit_city_bearings(rust_root, null)
					var rust_fails: Array = rust_audit.get("failures", []) as Array
					var rust_cit_fails: Array = []
					var rust_non_rej_fails: Array = []
					for rf_v: Variant in rust_fails:
						if rf_v is Dictionary:
							var rfd: Dictionary = rf_v as Dictionary
							var rcat: String = str(rfd.get("category", ""))
							if rcat.begins_with("citadel"):
								rust_cit_fails.append(rfd)
							if rcat != "plinth_rejected":
								rust_non_rej_fails.append(rfd)
					_check(rust_cit_fails.is_empty(), "Suite 2 (GDExt): zero Citadel Crown support failures on live Rust packet (cit_fails=%s)" % str(rust_cit_fails.slice(0, 4)))
					_check(rust_non_rej_fails.is_empty(), "Suite 2 (GDExt): zero non-rejection bearing/gap/box failures on live Rust packet (fails=%s)" % str(rust_non_rej_fails.slice(0, 4)))
					_check(int(rust_audit.get("v6_block_verified", 0)) >= 250, "Suite 2 (GDExt): >= 250 live Rust capital buildings built & verified through stepped plinths (got %d)" % int(rust_audit.get("v6_block_verified", 0)))
					_check(int(rust_audit.get("box_plinth_count", -1)) == 0, "Suite 2 (GDExt): zero 12-tri box plinths on live Rust packet")
					_check(int(rust_audit.get("missing_arcade_plinth_count", -1)) == 0, "Suite 2 (GDExt): zero missing arcade_plinths on live Rust packet")
					_check(int(rust_audit.get("skipped_rejected_plinths", -1)) == (rust_audit.get("rejected_placement_ids", []) as Array).size(), "Suite 2 (GDExt): skipped_rejected_plinths honestly matches rejected_placement_ids (count=%d)" % int(rust_audit.get("skipped_rejected_plinths", -1)))
					root.remove_child(rust_root)
					rust_root.free()
		if wg != null and is_instance_valid(wg):
			wg.free()
		await process_frame


func _suite_3_world_stream_unified_v5_v6() -> void:
	print("-- Suite 3: Unified SeedWorldStream V5 Pilot + V6 Bearing Verification --")
	var ws := SeedWorldStream.new()
	ws.name = "TestWorldStreamV07"
	root.add_child(ws)

	var market_surface: RefCounted = SeedMountainCity.create_surface_fixture({
		"base_y": 37.8,
		"hit_source": "terrace_deck",
		"layer": "bearing",
	})

	# Configure relief v5 with Market courtyard cottage & alchemy apothecarion + skip_legacy_mountain_city_patch = true
	var v5_plan: Dictionary = {
		"boundsXZ": [-260.0, -520.0, -180.0, -440.0],
		"parcels": [
			{"id": "p_mkt_cottage", "centerXZ": [-203.5, -476.0], "elevation_m": 38.5},
			{"id": "p_mkt_alchemy", "centerXZ": [-217.5, -476.25], "elevation_m": 38.5},
		],
		"buildingBindings": [
			{
				"placementId": "mkt_courtyard_cottage",
				"entryId": "c1_prem_sunmeadow_walled_courtyard_cottage",
				"parcelId": "p_mkt_cottage",
				"centerXZ": [-203.5, -476.0],
				"floorElevationYM": 38.5,
				"rotationDeg": 0.0,
				"footprintSizeM": [10.0, 7.5, 9.0],
				"locked": false,
			},
			{
				"placementId": "mkt_alchemy_apothecarion",
				"entryId": "c5_prem_emerald_retort_alchemy_apothecarion",
				"parcelId": "p_mkt_alchemy",
				"centerXZ": [-217.5, -476.25],
				"floorElevationYM": 38.5,
				"rotationDeg": 15.0,
				"footprintSizeM": [9.5, 8.0, 8.8],
				"locked": false,
			},
		],
	}
	var v5_solution: Dictionary = {
		"plinths": [
			{
				"placement_id": "mkt_courtyard_cottage",
				"parcel_id": "p_mkt_cottage",
				"kind": "low_plinth",
				"floor_y_m": 38.5,
				"base_y_m": 37.3,
				"max_depth_m": 0.7,
				"max_gap_m": 0.0,
				"center_xz": [-203.5, -476.0],
				"rotation_deg": 0.0,
				"footprint_size_m": [10.0, 9.0],
			},
			{
				"placement_id": "mkt_alchemy_apothecarion",
				"parcel_id": "p_mkt_alchemy",
				"kind": "low_plinth",
				"floor_y_m": 38.5,
				"base_y_m": 37.3,
				"max_depth_m": 0.7,
				"max_gap_m": 0.0,
				"center_xz": [-217.5, -476.25],
				"rotation_deg": 15.0,
				"footprint_size_m": [9.5, 8.8],
			},
		],
	}
	ws.configure_relief_v5(v5_plan, v5_solution, null, {
		"world_gen_node": market_surface,
		"skip_legacy_mountain_city_patch": true,
		"superseded_legacy_terraces": [],
		"extra_legacy_terrace_cuts": [],
	})

	# Mount PilotV5Plinths + place V5 pilot buildings using SeedWorldStream internal path
	ws._buildings_root = Node3D.new()
	ws._buildings_root.name = "Buildings"
	ws.add_child(ws._buildings_root)
	ws._pilot_v5_plinths_root = ws._build_pilot_v5_plinths_group(v5_solution)
	ws.add_child(ws._pilot_v5_plinths_root)

	var hydrator := SeedAssetHydrator.new()
	var source_counts: Dictionary = {}
	var pstats: Dictionary = ws._place_relief_v5_pilot_buildings(v5_solution, hydrator, source_counts)
	await process_frame

	_check(ws.get_node_or_null("MountainCityPatch") == null, "Suite 3: legacy MountainCityPatch remains null under v6 skip flag")
	_check(ws.get_node_or_null("PilotV5Plinths") != null, "Suite 3: PilotV5Plinths mounted for Market V5 Pilot buildings")
	_check(int(pstats.get("placed_count", 0)) == 2 and int(pstats.get("verified_count", 0)) == 2, "Suite 3: both Market V5 Pilot buildings placed & verified (stats=%s)" % str(pstats))

	var ws_audit: Dictionary = ws.audit_city_bearings(ws, market_surface)
	_check(bool(ws_audit.get("ok", false)), "Suite 3: SeedWorldStream.audit_city_bearings() ok == true (failures=%s)" % str(ws_audit.get("failures", [])))
	_check(int(ws_audit.get("unclosed_bearing_chains", -1)) == 0, "Suite 3: SeedWorldStream unclosed_bearing_chains == 0")
	_check(float(ws_audit.get("max_plinth_gap_m", 99.0)) <= 0.025, "Suite 3: SeedWorldStream max_plinth_gap_m <= 0.025 (got %.4fm)" % float(ws_audit.get("max_plinth_gap_m", 99.0)))

	# Lift Market courtyard cottage +0.15m inside SeedWorldStream -> MUST detect real 0.15m gap!
	var cottage: Node3D = ws._buildings_root.get_node_or_null("PilotV5_mkt_courtyard_cottage") as Node3D
	_check(cottage != null, "Suite 3: found live PilotV5_mkt_courtyard_cottage node")
	if cottage != null:
		cottage.position.y += 0.15
		await process_frame
		var lift_audit: Dictionary = ws.audit_city_bearings(ws, market_surface)
		var lift_gap: float = float(lift_audit.get("max_plinth_gap_m", 0.0))
		var fail_ids: Array = lift_audit.get("failing_placement_ids", []) as Array
		_check(not bool(lift_audit.get("ok", true)), "Suite 3 (Fault): lifting Market cottage +0.15m fails audit honestly")
		_check(lift_gap >= 0.14 and lift_gap <= 0.16, "Suite 3 (Fault): measured max_plinth_gap_m reports real ~0.15m (got %.4fm, NEVER 0.0)" % lift_gap)
		_check(fail_ids.has("mkt_courtyard_cottage"), "Suite 3 (Fault): exact failing ID 'mkt_courtyard_cottage' reported (got %s)" % str(fail_ids))

	ws.clear_world(true)
	root.remove_child(ws)
	ws.free()
	await process_frame


func _suite_4_negative_fault_injections() -> void:
	print("-- Suite 4: Negative Fault-Injection Suite (Truthful Failure Reporting) --")
	var fx: Dictionary = _make_deterministic_site_and_surface(true)
	var packet: Dictionary = fx["packet"] as Dictionary
	var surface: RefCounted = fx["surface"] as RefCounted

	# (a) Floating V5 Pilot building lifted +0.15 m
	var res_a: Dictionary = SeedMountainCity.build_engineered_city(packet, null)
	var root_a: Node3D = res_a.get("root", null) as Node3D
	root.add_child(root_a)
	await process_frame
	var pilot_grp: Node = root_a.get_node_or_null("PilotV5Buildings")
	var lift_v5: Node3D = pilot_grp.get_node_or_null("PilotV5_mkt_pilot_alchemy_apothecarion") as Node3D if pilot_grp != null else null
	_check(lift_v5 != null, "Fault (a): located PilotV5_mkt_pilot_alchemy_apothecarion")
	if lift_v5 != null:
		lift_v5.position.y += 0.15
		await process_frame
		var aud_a: Dictionary = SeedMountainCity.audit_city_bearings(root_a, surface)
		var gap_a: float = float(aud_a.get("max_plinth_gap_m", 0.0))
		var fids_a: Array = aud_a.get("failing_placement_ids", []) as Array
		var flt_a: Array = aud_a.get("floating_placement_ids", []) as Array
		_check(not bool(aud_a.get("ok", true)), "Fault (a): +0.15m lifted V5 Pilot building fails audit")
		_check(gap_a >= 0.145 and gap_a <= 0.155, "Fault (a): real measured gap is ~0.15m (got %.4fm, NEVER fake 0.0)" % gap_a)
		_check(fids_a.has("mkt_pilot_alchemy_apothecarion") and flt_a.has("mkt_pilot_alchemy_apothecarion"), "Fault (a): exact ID reported in failing & floating lists (failing=%s)" % str(fids_a))
		_check(int(aud_a.get("unclosed_bearing_chains", 0)) >= 1, "Fault (a): unclosed_bearing_chains >= 1 (got %d)" % int(aud_a.get("unclosed_bearing_chains", 0)))

	# (b) Floating V6 MultiMesh building lifted +0.15 m (restore V5 first so we isolate V6!)
	if lift_v5 != null:
		lift_v5.position.y -= 0.15
	var blk_node: Node = root_a.get_node_or_null("UrbanBlocks/Block_blk_market_hillside_v07")
	var lifted_v6_ok: bool = false
	if blk_node != null:
		for ch: Node in blk_node.get_children():
			if ch is MultiMeshInstance3D:
				var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
				var pids: Array = mmi.get_meta("instance_placement_ids", []) as Array if (mmi.get_meta("instance_placement_ids", null) is Array) else []
				var idx_t: int = pids.find("v6_rot_low_01")
				if idx_t >= 0 and mmi.multimesh != null:
					var xf: Transform3D = SeedMountainCity.get_v6_multimesh_instance_transform(mmi, idx_t)
					xf.origin.y += 0.15
					SeedMountainCity.set_v6_multimesh_instance_transform(mmi, idx_t, xf)
					lifted_v6_ok = true
	_check(lifted_v6_ok, "Fault (b): lifted live MultiMesh instance 'v6_rot_low_01' by +0.15m")
	if lifted_v6_ok:
		await process_frame
		var aud_b: Dictionary = SeedMountainCity.audit_city_bearings(root_a, surface)
		var gap_b: float = float(aud_b.get("max_plinth_gap_m", 0.0))
		var fids_b: Array = aud_b.get("failing_placement_ids", []) as Array
		_check(not bool(aud_b.get("ok", true)), "Fault (b): +0.15m lifted V6 MultiMesh building fails audit")
		_check(gap_b >= 0.145 and gap_b <= 0.155, "Fault (b): real measured V6 gap is ~0.15m (got %.4fm)" % gap_b)
		_check(fids_b.has("v6_rot_low_01"), "Fault (b): exact V6 placement_id 'v6_rot_low_01' reported (got %s)" % str(fids_b))

	root.remove_child(root_a)
	root_a.free()
	await process_frame

	# (c) Missing arcade_plinth (never blindly skipped!)
	var fx_c: Dictionary = _make_deterministic_site_and_surface(false)
	var res_c: Dictionary = SeedMountainCity.build_engineered_city(fx_c["packet"] as Dictionary, null)
	var root_c: Node3D = res_c.get("root", null) as Node3D
	root.add_child(root_c)
	await process_frame
	var aud_c: Dictionary = SeedMountainCity.audit_city_bearings(root_c, fx_c["surface"] as RefCounted)
	var miss_arc: Array = aud_c.get("missing_arcade_plinth_ids", []) as Array
	var fids_c: Array = aud_c.get("failing_placement_ids", []) as Array
	_check(not bool(aud_c.get("ok", true)), "Fault (c): missing arcade_plinth fails closed (NEVER blindly skipped!)")
	_check(int(aud_c.get("missing_arcade_plinth_count", 0)) >= 1, "Fault (c): missing_arcade_plinth_count >= 1 (got %d)" % int(aud_c.get("missing_arcade_plinth_count", 0)))
	_check(miss_arc.has("cit_east_arcade_plinth") and fids_c.has("cit_east_arcade_plinth"), "Fault (c): exact unbound ID 'cit_east_arcade_plinth' reported (missing=%s)" % str(miss_arc))
	_check(int(aud_c.get("unclosed_bearing_chains", 0)) >= 1, "Fault (c): unclosed_bearing_chains >= 1 when arcade_plinth missing")
	root.remove_child(root_c)
	root_c.free()
	await process_frame

	# (d) Unverified macro_fallback-only bearing
	var macro_surface: RefCounted = SeedMountainCity.create_surface_fixture({
		"base_y": 37.8,
		"hit_source": "macro_fallback",
		"layer": "bearing",
	})
	var macro_pkt: Dictionary = {
		"schema_version": 7,
		"surface": macro_surface,
		"blocks": [
			{"block_id": "blk_macro_test", "polygon_xz": [[-220.0, -490.0], [-190.0, -490.0], [-190.0, -460.0], [-220.0, -460.0]], "average_y_m": 38.5},
		],
		"buildings": [
			{
				"placement_id": "v6_macro_only_house",
				"block_id": "blk_macro_test",
				"asset_id": "v07_townhouse_a",
				"center_xz": [-205.0, -475.0],
				"floor_y_m": 38.5,
				"yaw_deg": 0.0,
				"uniform_scale": 1.0,
				"catalog_bounds_m": [8.0, 8.0, 7.0],
			},
		],
	}
	var res_d: Dictionary = SeedMountainCity.build_engineered_city(macro_pkt, null)
	var root_d: Node3D = res_d.get("root", null) as Node3D
	root.add_child(root_d)
	await process_frame
	var aud_d: Dictionary = SeedMountainCity.audit_city_bearings(root_d, macro_surface)
	var fids_d: Array = aud_d.get("failing_placement_ids", []) as Array
	_check(not bool(aud_d.get("ok", true)), "Fault (d): macro_fallback-only bearing fails audit honestly")
	_check(not bool(aud_d.get("all_sources_authoritative", true)), "Fault (d): all_sources_authoritative == false")
	_check(int(aud_d.get("unverified_macro_only_count", 0)) >= 1, "Fault (d): unverified_macro_only_count >= 1 (got %d)" % int(aud_d.get("unverified_macro_only_count", 0)))
	_check(str(aud_d.get("gap_status", "")) == "unverified_macro_only", "Fault (d): gap_status == 'unverified_macro_only' (got '%s')" % str(aud_d.get("gap_status", "")))
	_check(fids_d.has("v6_macro_only_house"), "Fault (d): exact failing ID 'v6_macro_only_house' reported (got %s)" % str(fids_d))
	root.remove_child(root_d)
	root_d.free()
	await process_frame

	# (e) Unsegmented 4.5 m tall monolithic plinth + (f) Forbidden 12-tri box plinth shortcut
	var fault_root := Node3D.new()
	fault_root.name = "EngineeredCityFaultProbe"
	var plinth_grp := Node3D.new()
	plinth_grp.name = "Plinths"
	plinth_grp.set_meta("is_plinth_group", true)
	fault_root.add_child(plinth_grp)

	# Build a raw 4.5m tall unsegmented plinth (2 mesh parts so it's not a 12-tri box, but 0 pilasters/stringcourses/openings!)
	var tall_bad := Node3D.new()
	tall_bad.name = "Plinth_unseg_tall_4m5"
	tall_bad.set_meta("relief_category", "plinth")
	tall_bad.set_meta("placement_id", "unseg_tall_4m5")
	tall_bad.set_meta("plinth_kind", "masonry_skirt")
	tall_bad.set_meta("floor_y_m", 44.5)
	tall_bad.set_meta("base_y_m", 39.5)
	tall_bad.set_meta("max_exposed_height_m", 4.5)
	tall_bad.set_meta("pilaster_count", 0)
	tall_bad.set_meta("stringcourse_count", 0)
	tall_bad.set_meta("is_properly_segmented", false)
	tall_bad.set_meta("bearing_source", "engineered_column")
	tall_bad.set_meta("bearing_verified", true)
	tall_bad.set_meta("footprint_xz", [[-4.0, -4.0], [4.0, -4.0], [4.0, 4.0], [-4.0, 4.0]])
	for part_i: int in range(2):
		var mi_t := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = Vector3(8.0, 2.5, 8.0)
		mi_t.mesh = bm
		mi_t.position = Vector3(0.0, 40.75 + float(part_i) * 2.5, 0.0)
		tall_bad.add_child(mi_t)
	var sb_t := StaticBody3D.new()
	var cs_t := CollisionShape3D.new()
	var bs_t := BoxShape3D.new()
	bs_t.size = Vector3(8.0, 5.0, 8.0)
	cs_t.shape = bs_t
	cs_t.position = Vector3(0.0, 42.0, 0.0)
	sb_t.add_child(cs_t)
	tall_bad.add_child(sb_t)
	plinth_grp.add_child(tall_bad)

	# Build a forbidden 12-tri V6 box plinth shortcut
	var box_bad := Node3D.new()
	box_bad.name = "Plinth_forbidden_box_12tri"
	box_bad.set_meta("relief_category", "plinth")
	box_bad.set_meta("placement_id", "forbidden_box_12tri")
	box_bad.set_meta("plinth_kind", "low_plinth")
	box_bad.set_meta("floor_y_m", 41.0)
	box_bad.set_meta("base_y_m", 39.5)
	box_bad.set_meta("bearing_source", "engineered_column")
	box_bad.set_meta("bearing_verified", true)
	var mi_b := MeshInstance3D.new()
	var bm_b := BoxMesh.new()
	bm_b.size = Vector3(8.0, 1.5, 8.0)
	mi_b.mesh = bm_b
	mi_b.position = Vector3(14.0, 40.25, 0.0)
	box_bad.add_child(mi_b)
	var sb_b := StaticBody3D.new()
	var cs_b := CollisionShape3D.new()
	cs_b.shape = BoxShape3D.new()
	sb_b.add_child(cs_b)
	box_bad.add_child(sb_b)
	plinth_grp.add_child(box_bad)

	root.add_child(fault_root)
	await process_frame
	var flat_surf: RefCounted = SeedMountainCity.create_surface_fixture({"base_y": 40.0, "hit_source": "engineered_column"})
	var aud_ef: Dictionary = SeedMountainCity.audit_city_bearings(fault_root, flat_surf)
	var unseg_ids: Array = aud_ef.get("unsegmented_tall_plinth_ids", []) as Array
	var box_ids: Array = aud_ef.get("box_plinth_ids", []) as Array
	var fids_ef: Array = aud_ef.get("failing_placement_ids", []) as Array
	_check(not bool(aud_ef.get("ok", true)), "Fault (e+f): unsegmented 4.5m plinth & 12-tri box plinth both fail audit")
	_check(int(aud_ef.get("unsegmented_tall_plinth_count", 0)) == 1 and unseg_ids.has("unseg_tall_4m5"), "Fault (e): unsegmented 4.5m tall plinth detected with exact ID 'unseg_tall_4m5' (got %s)" % str(unseg_ids))
	_check(int(aud_ef.get("box_plinth_count", 0)) == 1 and box_ids.has("forbidden_box_12tri"), "Fault (f): forbidden 12-tri box plinth detected with exact ID 'forbidden_box_12tri' (got %s)" % str(box_ids))
	_check(fids_ef.has("unseg_tall_4m5") and fids_ef.has("forbidden_box_12tri"), "Fault (e+f): both exact failing IDs present in failing_placement_ids")
	root.remove_child(fault_root)
	fault_root.free()
	await process_frame

	# (g) Excessive 13.5 m depth rejection (no silent clamping!)
	var cliff_surface: RefCounted = SeedMountainCity.create_surface_fixture({"base_y": 26.5, "hit_source": "engineered_column"})
	var deep_pkt: Dictionary = {
		"schema_version": 7,
		"surface": cliff_surface,
		"blocks": [
			{"block_id": "blk_cliff_reject", "polygon_xz": [[-10.0, -10.0], [10.0, -10.0], [10.0, 10.0], [-10.0, 10.0]], "average_y_m": 40.0},
		],
		"buildings": [
			{
				"placement_id": "v6_excessive_drop_13m5",
				"block_id": "blk_cliff_reject",
				"asset_id": "v07_townhouse_a",
				"center_xz": [0.0, 0.0],
				"floor_y_m": 40.0,
				"yaw_deg": 0.0,
				"uniform_scale": 1.0,
				"catalog_bounds_m": [8.0, 8.0, 7.0],
			},
		],
	}
	var res_g: Dictionary = SeedMountainCity.build_engineered_city(deep_pkt, null)
	var root_g: Node3D = res_g.get("root", null) as Node3D
	root.add_child(root_g)
	await process_frame
	var aud_g: Dictionary = SeedMountainCity.audit_city_bearings(root_g, cliff_surface)
	var rej_ids: Array = aud_g.get("rejected_placement_ids", []) as Array
	var fids_g: Array = aud_g.get("failing_placement_ids", []) as Array
	_check(not bool(res_g.get("ok", true)) and not bool(aud_g.get("ok", true)), "Fault (g): excessive 13.5m drop is rejected cleanly without silent clamping")
	_check(int(aud_g.get("skipped_rejected_plinths", 0)) >= 1, "Fault (g): skipped_rejected_plinths >= 1 (NEVER hardcoded 0, got %d)" % int(aud_g.get("skipped_rejected_plinths", 0)))
	_check(rej_ids.has("v6_excessive_drop_13m5") and fids_g.has("v6_excessive_drop_13m5"), "Fault (g): exact rejected ID 'v6_excessive_drop_13m5' reported (rejected=%s)" % str(rej_ids))
	root.remove_child(root_g)
	root_g.free()
	await process_frame

extends SceneTree

## WP-060-C Headless Verification Suite: Honest Semantic Depth Buffer & Visual Composition Probe.
##
## Verifies:
##   1. Synthetic Negative Test: 4 stacked blank CapitalTerraceMesh walls with 0 roofs MUST yield
##      true_building_roof_depth_layers == 0, roof_area_pct == 0.0, high max_contiguous_blank_wall_pct,
##      and SeedReliefProbe true_building_layers == 0 (wall_layers > 0).
##   2. Synthetic Positive Test: 5-tier pitched-roof hillside cluster + Citadel crown (L17/L18/L20)
##      + vaulted arcade + horizon yields true_building_roof_depth_layers >= 4, roof_area_pct >= 15%,
##      building_and_citadel_pct >= 30%, columns_with_3plus_building_layers_pct >= 25%,
##      citadel_screen_height_pct >= 18%, l18_l20_crown_visibility_pct >= 75%, plus 240x135 resolution test.
##   3. Multi-Category Solid Occlusion Test: verifies occlusion_breakdown detects BLANK_WALL,
##      TERRAIN_ROCK, and FOLIAGE occluders across all solid entity categories.
##   4. Live v0.5 H3 Baseline Measurement: boots real SeedWorldMain (generatorVersion = 5), settles
##      subsystems, honestly measures and prints live v0.5 H3 composition metrics with 0 crashes
##      and 0 orphan leaks on teardown.
##
## Strictly --headless (macOS desktop privacy redline):
##   godot --headless --path godot --script res://tests/headless_v06_composition.gd

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const PROBES_JSON_PATH: String = "res://data/relief_camera_probes.json"
const REPORT_OUT_PATH: String = "user://v06_composition_baseline.json"
const TEST_WORLD_SEED: int = 20261221
const POS_HYDRO_MILL: Vector3 = Vector3(-324.0, 34.0, -468.0)

var _phase: int = 0
var _wait_frames: int = 0
var _settle_ticks: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _world: SeedWorldMain = null
var _completed_suite: bool = false


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v06_composition: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_synthetic_tests()
			_phase = 1
			_wait_frames = 1
		1:
			_phase_1_boot_live_world()
			if _world == null:
				_phase = 4
			else:
				_phase = 2
				_settle_ticks = 0
				_wait_frames = 1
		2:
			_phase_2_settle_live_world()
		3:
			_phase_3_measure_live_v05_h3()
			_phase = 4
		4:
			_phase_4_teardown()
			_phase = 5
			_wait_frames = 3
		5:
			_phase_5_verify_leaks_and_quit()
			_phase = 6
	return false


# ------------------------------------------------------------------------------
# Phase 0: Synthetic Negative, Positive & Multi-Category Occlusion Tests
# ------------------------------------------------------------------------------

func _phase_0_synthetic_tests() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must run strictly --headless (got '%s')" % disp)

	_run_synthetic_negative_blank_walls_test()
	_run_synthetic_positive_hillside_citadel_test()
	_run_synthetic_multi_category_occlusion_test()


func _run_synthetic_negative_blank_walls_test() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var scene_root := Node3D.new()
	scene_root.name = "SyntheticBlankWallsRoot"
	root.add_child(scene_root)

	var terraced := Node3D.new()
	terraced.name = "TerracedTerrain"
	scene_root.add_child(terraced)

	# Build 4 stacked blank CapitalTerraceMesh retaining slabs with 0 roofs
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var slabs: Array[Array] = [
		[Vector3(0.0, 7.0, -45.0), Vector3(140.0, 14.0, 22.0)],
		[Vector3(0.0, 18.0, -105.0), Vector3(220.0, 36.0, 26.0)],
		[Vector3(0.0, 34.0, -195.0), Vector3(320.0, 68.0, 30.0)],
		[Vector3(0.0, 56.0, -340.0), Vector3(460.0, 112.0, 34.0)],
	]
	for s_spec: Array in slabs:
		_append_box_to_surface_tool(st, s_spec[0] as Vector3, s_spec[1] as Vector3)
	st.generate_normals()

	var terrace_mi := MeshInstance3D.new()
	terrace_mi.name = "CapitalTerraceMesh"
	terrace_mi.mesh = st.commit()
	terrace_mi.set_meta("district_id", "Zone D")
	terraced.add_child(terrace_mi)

	var cam: Dictionary = {
		"id": "SYNTH_NEG_BLANK_WALLS",
		"pos": [0.0, 10.0, 0.0],
		"look_at": [0.0, 42.0, -180.0],
		"fov_deg": 65.0,
		"far_m": 2000.0,
		"target_landmarks": [],
	}

	var res: Dictionary = SeedVisualCompositionProbe.measure_composition(scene_root, cam, {
		"width": 160,
		"height": 90,
	})
	_check(bool(res.get("ok", false)), "Negative test: measure_composition returned ok=true")

	var true_layers: int = int(res.get("true_building_roof_depth_layers", -1))
	var blank_layers: int = int(res.get("blank_wall_depth_layers", 0))
	var roof_pct: float = float(res.get("roof_area_pct", -1.0))
	var bldg_cit_pct: float = float(res.get("building_and_citadel_pct", -1.0))
	var cols_3plus: float = float(res.get("columns_with_3plus_building_layers_pct", -1.0))
	var max_blank_pct: float = float(res.get("max_contiguous_blank_wall_pct", 0.0))
	var total_blank_pct: float = float(res.get("total_blank_wall_pct", 0.0))
	var citadel_h: float = float(res.get("citadel_screen_height_pct", -1.0))

	print("SYNTH_NEG_BLANK_WALLS: true_layers=%d blank_wall_layers=%d roof_area_pct=%.2f%% bldg_citadel_pct=%.2f%% max_contiguous_blank_wall_pct=%.2f%% total_blank_wall_pct=%.2f%%" % [
		true_layers, blank_layers, roof_pct, bldg_cit_pct, max_blank_pct, total_blank_pct,
	])

	_check(true_layers == 0, "Negative test: 4 stacked blank walls MUST yield true_building_roof_depth_layers == 0 (got %d)" % true_layers)
	_check(roof_pct == 0.0, "Negative test: 4 stacked blank walls MUST yield roof_area_pct == 0.0 (got %.2f)" % roof_pct)
	_check(bldg_cit_pct == 0.0, "Negative test: 4 stacked blank walls MUST yield building_and_citadel_pct == 0.0 (got %.2f)" % bldg_cit_pct)
	_check(cols_3plus == 0.0, "Negative test: 4 stacked blank walls MUST yield columns_with_3plus_building_layers_pct == 0.0 (got %.2f)" % cols_3plus)
	_check(citadel_h == 0.0, "Negative test: 0 citadel MUST yield citadel_screen_height_pct == 0.0 (got %.2f)" % citadel_h)
	_check(max_blank_pct >= 15.0, "Negative test: 4 stacked blank walls MUST yield high max_contiguous_blank_wall_pct >= 15%% (got %.2f%%)" % max_blank_pct)
	_check(blank_layers >= 3, "Negative test: blank walls honestly tracked in blank_wall_depth_layers >= 3 (got %d)" % blank_layers)

	# Verify 7-channel Semantic Depth Buffer integrity on center pixel
	var center_px: Dictionary = SeedVisualCompositionProbe.read_pixel(res, 80, 50)
	_check(
		center_px.has("instance_id") and center_px.has("asset_id") and center_px.has("semantic_class")
		and center_px.has("district_id") and center_px.has("depth_m") and center_px.has("normal") and center_px.has("lod"),
		"Negative test: Semantic Depth Buffer pixel contains all 7 required channels"
	)
	_check(str(center_px["semantic_class"]) == "BLANK_WALL", "Negative test: center pixel hitting wall classified as BLANK_WALL (got '%s')" % str(center_px["semantic_class"]))
	_check(int(center_px["instance_id"]) == terrace_mi.get_instance_id(), "Negative test: pixel instance_id matches real MeshInstance3D")
	_check(str(center_px["district_id"]) == "Zone D", "Negative test: pixel district_id propagated cleanly (got '%s')" % str(center_px["district_id"]))

	# Verify SeedReliefProbe also refuses to inflate blank walls into true_building_layers!
	var rp_res: Dictionary = SeedReliefProbe.capture_geometry_metrics(scene_root, [cam], {
		"skyline_azimuth_bins": 16,
		"depth_raster_cols": 24,
		"depth_raster_rows": 12,
	})
	var rp_cams: Array = rp_res.get("cameras", []) as Array
	_check(rp_cams.size() == 1, "Negative test: SeedReliefProbe returned 1 camera report")
	if not rp_cams.is_empty():
		var rp_c: Dictionary = rp_cams[0] as Dictionary
		var rp_true_bldg: int = int(rp_c.get("true_building_layers", -1))
		var rp_walls: int = int(rp_c.get("wall_layers", 0))
		print("SYNTH_NEG_RELIEF_PROBE: true_building_layers=%d wall_layers=%d legacy_city=%d" % [
			rp_true_bldg, rp_walls, int(rp_c.get("city_silhouette_layers_count", 0)),
		])
		_check(rp_true_bldg == 0, "Negative test: SeedReliefProbe true_building_layers MUST be 0 on blank walls (got %d)" % rp_true_bldg)
		_check(rp_walls >= 2, "Negative test: SeedReliefProbe wall_layers reports blank walls separately >= 2 (got %d)" % rp_walls)

	root.remove_child(scene_root)
	scene_root.free()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "Negative test: 0 orphan leaks (delta=%d)" % (orphans_after - orphans_before))


func _run_synthetic_positive_hillside_citadel_test() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var scene_root := Node3D.new()
	scene_root.name = "SyntheticPositiveHillsideCity"
	root.add_child(scene_root)

	var bldgs_root := Node3D.new()
	bldgs_root.name = "DistrictBuildingsV1"
	scene_root.add_child(bldgs_root)

	# 5 receding stepped depth tiers of pitched-roof hillside houses
	# Camera at (0, 26, 0) looking at (0, 62, -260) sees roofs climbing up the hillside in 5 distinct depth bands
	var tiers: Array[Dictionary] = [
		{"z": -42.0, "base_y": 8.0, "wall_h": 6.0, "roof_h": 6.5, "w": 11.0, "d": 10.0, "count": 5, "step_x": 12.2, "zone": "Zone C"},
		{"z": -80.0, "base_y": 19.0, "wall_h": 7.0, "roof_h": 8.0, "w": 13.5, "d": 12.0, "count": 7, "step_x": 14.8, "zone": "Zone C"},
		{"z": -135.0, "base_y": 34.0, "wall_h": 8.0, "roof_h": 10.5, "w": 17.0, "d": 14.0, "count": 9, "step_x": 18.2, "zone": "Zone D"},
		{"z": -215.0, "base_y": 54.0, "wall_h": 9.5, "roof_h": 13.0, "w": 22.0, "d": 16.0, "count": 11, "step_x": 23.0, "zone": "Zone E"},
		{"z": -330.0, "base_y": 78.0, "wall_h": 11.0, "roof_h": 15.5, "w": 28.0, "d": 18.0, "count": 11, "step_x": 29.0, "zone": "Zone E"},
	]

	for ti: int in range(tiers.size()):
		var t: Dictionary = tiers[ti]
		var cnt: int = int(t["count"])
		var half_span: float = float(cnt - 1) * 0.5
		for bi: int in range(cnt):
			var bx: float = (float(bi) - half_span) * float(t["step_x"])
			var bnode: Node3D = _make_pitched_roof_building(
				"PilotV5_t%d_house_%d" % [ti + 1, bi],
				"c7_town_housing_rowhouse_t%d" % (ti + 1),
				str(t["zone"]),
				Vector3(bx, float(t["base_y"]), float(t["z"])),
				float(t["w"]),
				float(t["wall_h"]),
				float(t["roof_h"]),
				float(t["d"])
			)
			bldgs_root.add_child(bnode)

	# Sculpted vaulted arcade retaining wall between Tier 2 and Tier 3 (ARCADE_WALL, not BLANK_WALL!)
	var arcade := MeshInstance3D.new()
	arcade.name = "ArcadeRun_GuildRampart"
	arcade.set_meta("arcade_articulated", true)
	arcade.set_meta("entry_id", "mc13_colossal_blind_arcade_retaining_wall")
	arcade.set_meta("district_id", "Zone D")
	var arc_box := BoxMesh.new()
	arc_box.size = Vector3(140.0, 9.0, 4.0)
	arcade.mesh = arc_box
	arcade.position = Vector3(0.0, 29.0, -112.0)
	scene_root.add_child(arcade)

	# Citadel Crown Complex (L17 civic hall + L18 twin bell spires + L20 eastern keep)
	# Placed atop upper ridge at z = -455m, rising cleanly above Tier 5 roofs to frame ~22-26% screen height!
	var landmarks_root := Node3D.new()
	landmarks_root.name = "HeroLandmarks"
	scene_root.add_child(landmarks_root)

	landmarks_root.add_child(_make_citadel_monument(
		"L17_acropolis_colonnaded_civic_plaza",
		"l17_acropolis_colonnaded_civic_plaza",
		Vector3(0.0, 128.0, -455.0),
		Vector3(86.0, 74.0, 44.0),
		46.0
	))
	landmarks_root.add_child(_make_citadel_monument(
		"L18_twin_bell_observatory_spires",
		"l18_twin_bell_observatory_spires",
		Vector3(-68.0, 130.0, -452.0),
		Vector3(38.0, 86.0, 32.0),
		62.0
	))
	landmarks_root.add_child(_make_citadel_monument(
		"L20_eastern_cliffside_keep_outer",
		"l20_eastern_cliffside_keep_outer",
		Vector3(74.0, 132.0, -456.0),
		Vector3(50.0, 84.0, 38.0),
		58.0
	))

	# Background alpine horizon ridge behind Citadel (lower saddle so L18/L20 crowns stay 100% visible)
	var hz := MeshInstance3D.new()
	hz.name = "HorizonRing1"
	var hz_box := BoxMesh.new()
	hz_box.size = Vector3(1400.0, 260.0, 60.0)
	hz.mesh = hz_box
	hz.position = Vector3(0.0, 120.0, -1100.0)
	scene_root.add_child(hz)

	# Flanking foliage grove on left foreground slope
	var grove := Node3D.new()
	grove.name = "CoastalBluffGrove"
	scene_root.add_child(grove)
	var tree_mi := MeshInstance3D.new()
	tree_mi.name = "PineTree_West"
	tree_mi.set_meta("entry_id", "c10_alp_cliff_welcome_pine")
	var tree_cone := CylinderMesh.new()
	tree_cone.top_radius = 0.2
	tree_cone.bottom_radius = 4.5
	tree_cone.height = 14.0
	tree_mi.mesh = tree_cone
	tree_mi.position = Vector3(-30.0, 14.0, -34.0)
	grove.add_child(tree_mi)

	var cam: Dictionary = {
		"id": "SYNTH_POS_HILLSIDE_CITADEL",
		"pos": [0.0, 26.0, 0.0],
		"look_at": [0.0, 74.0, -260.0],
		"fov_deg": 62.0,
		"far_m": 3000.0,
		"target_landmarks": ["L18", "L20", "L17"],
	}

	var res: Dictionary = SeedVisualCompositionProbe.measure_composition(scene_root, cam, {
		"width": 160,
		"height": 90,
	})
	_check(bool(res.get("ok", false)), "Positive test: measure_composition returned ok=true")

	var true_layers: int = int(res.get("true_building_roof_depth_layers", 0))
	var roof_pct: float = float(res.get("roof_area_pct", 0.0))
	var bldg_cit_pct: float = float(res.get("building_and_citadel_pct", 0.0))
	var max_blank_pct: float = float(res.get("max_contiguous_blank_wall_pct", 100.0))
	var bare_paving_pct: float = float(res.get("bare_paving_pct", 100.0))
	var cols_3plus: float = float(res.get("columns_with_3plus_building_layers_pct", 0.0))
	var citadel_h: float = float(res.get("citadel_screen_height_pct", 0.0))
	var crown_vis: float = float(res.get("l18_l20_crown_visibility_pct", 0.0))

	print("SYNTH_POS_HILLSIDE_CITADEL (160x90): true_layers=%d bands=%s roof_area_pct=%.2f%% bldg_citadel_pct=%.2f%% cols_3plus=%.2f%% citadel_h=%.2f%% l18_l20_crown=%.2f%% max_blank=%.2f%%" % [
		true_layers, str(res.get("true_building_depth_bands_m", [])), roof_pct, bldg_cit_pct, cols_3plus, citadel_h, crown_vis, max_blank_pct,
	])

	_check(true_layers >= 4, "Positive test: true_building_roof_depth_layers >= 4 (got %d)" % true_layers)
	_check(roof_pct >= 15.0, "Positive test: roof_area_pct >= 15%% in center ROI (got %.2f%%)" % roof_pct)
	_check(bldg_cit_pct >= 30.0, "Positive test: building_and_citadel_pct >= 30%% (got %.2f%%)" % bldg_cit_pct)
	_check(max_blank_pct <= 8.0, "Positive test: max_contiguous_blank_wall_pct <= 8%% (got %.2f%%)" % max_blank_pct)
	_check(bare_paving_pct <= 18.0, "Positive test: bare_paving_pct <= 18%% (got %.2f%%)" % bare_paving_pct)
	_check(cols_3plus >= 25.0, "Positive test: columns_with_3plus_building_layers_pct >= 25%% (got %.2f%%)" % cols_3plus)
	_check(citadel_h >= 18.0 and citadel_h <= 30.0, "Positive test: citadel_screen_height_pct within 18%%-30%% (got %.2f%%)" % citadel_h)
	_check(crown_vis >= 75.0, "Positive test: l18_l20_crown_visibility_pct >= 75%% (got %.2f%%)" % crown_vis)

	# Verify semantic class percentages sum to 100.0%
	var cls_pcts: Dictionary = res.get("visible_pct_by_semantic_class", {}) as Dictionary
	var sum_pct: float = 0.0
	for k: String in SeedVisualCompositionProbe.SEMANTIC_CLASS_NAMES:
		sum_pct += float(cls_pcts.get(k, 0.0))
	_check(sum_pct >= 99.5 and sum_pct <= 100.5, "Positive test: semantic class percentages sum to ~100%% (got %.2f%%)" % sum_pct)

	# Verify configurable 240x135 resolution produces consistent results
	var res_hi: Dictionary = SeedVisualCompositionProbe.measure_composition(scene_root, cam, {
		"width": 240,
		"height": 135,
	})
	var res_hi_sz: Dictionary = res_hi.get("resolution", {}) as Dictionary
	_check(int(res_hi_sz.get("width", 0)) == 240 and int(res_hi_sz.get("height", 0)) == 135, "Positive test: 240x135 configurable resolution honored")
	_check(int(res_hi.get("true_building_roof_depth_layers", 0)) >= 4, "Positive test (240x135): true_building_roof_depth_layers >= 4 (got %d)" % int(res_hi.get("true_building_roof_depth_layers", 0)))
	_check(float(res_hi.get("roof_area_pct", 0.0)) >= 15.0, "Positive test (240x135): roof_area_pct >= 15%% (got %.2f%%)" % float(res_hi.get("roof_area_pct", 0.0)))

	root.remove_child(scene_root)
	scene_root.free()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "Positive test: 0 orphan leaks (delta=%d)" % (orphans_after - orphans_before))


func _run_synthetic_multi_category_occlusion_test() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var scene_root := Node3D.new()
	scene_root.name = "SyntheticMultiOcclusionRoot"
	root.add_child(scene_root)

	var lms := Node3D.new()
	lms.name = "HeroLandmarks"
	scene_root.add_child(lms)
	lms.add_child(_make_citadel_monument(
		"L18_twin_bell_observatory_spires",
		"l18_twin_bell_observatory_spires",
		Vector3(0.0, 20.0, -200.0),
		Vector3(40.0, 60.0, 20.0),
		20.0
	))

	# Occluder 1: Blank terrace wall covering lower-left half of L18
	var blank_mi := MeshInstance3D.new()
	blank_mi.name = "CapitalTerraceMesh"
	var bm := BoxMesh.new()
	bm.size = Vector3(26.0, 42.0, 4.0)
	blank_mi.mesh = bm
	blank_mi.position = Vector3(-12.0, 32.0, -120.0)
	scene_root.add_child(blank_mi)

	# Occluder 2: Terrain rock cliff covering lower-right part of L18
	var rock_mi := MeshInstance3D.new()
	rock_mi.name = "CliffMesh_South"
	var rm := BoxMesh.new()
	rm.size = Vector3(24.0, 42.0, 4.0)
	rock_mi.mesh = rm
	rock_mi.position = Vector3(13.0, 32.0, -120.0)
	scene_root.add_child(rock_mi)

	# Occluder 3: Foliage pine blocking a band of L18 crown
	var grove := Node3D.new()
	grove.name = "CoastalBluffGrove"
	scene_root.add_child(grove)
	var pine_mi := MeshInstance3D.new()
	pine_mi.name = "PineTree_Blocker"
	var pm := BoxMesh.new()
	pm.size = Vector3(14.0, 30.0, 4.0)
	pine_mi.mesh = pm
	pine_mi.position = Vector3(0.0, 58.0, -100.0)
	grove.add_child(pine_mi)

	var cam: Dictionary = {
		"id": "SYNTH_MULTI_OCCLUDER",
		"pos": [0.0, 45.0, 0.0],
		"look_at": [0.0, 50.0, -200.0],
		"fov_deg": 55.0,
		"far_m": 1000.0,
		"target_landmarks": ["L18"],
	}

	var res: Dictionary = SeedVisualCompositionProbe.measure_composition(scene_root, cam, {
		"width": 96,
		"height": 54,
	})
	var occ_bk: Dictionary = res.get("occlusion_breakdown", {}) as Dictionary
	var l18_occ: Dictionary = (occ_bk.get("landmarks", {}) as Dictionary).get("L18", {}) as Dictionary
	var by_cls: Dictionary = l18_occ.get("full_body_occluders_by_semantic_class", {}) as Dictionary

	print("SYNTH_MULTI_OCCLUSION L18: body_occ=%.2f%% crown_vis=%.2f%% by_class=%s" % [
		float(l18_occ.get("full_body_occlusion_pct", 0.0)),
		float(l18_occ.get("crown_visibility_pct", 0.0)),
		JSON.stringify(by_cls),
	])

	_check(float(by_cls.get("BLANK_WALL", 0.0)) > 0.0, "Multi-occlusion: BLANK_WALL occlusion detected > 0%% (got %.2f%%)" % float(by_cls.get("BLANK_WALL", 0.0)))
	_check(float(by_cls.get("TERRAIN_ROCK", 0.0)) > 0.0, "Multi-occlusion: TERRAIN_ROCK occlusion detected > 0%% (got %.2f%%)" % float(by_cls.get("TERRAIN_ROCK", 0.0)))
	_check(float(by_cls.get("FOLIAGE", 0.0)) > 0.0, "Multi-occlusion: FOLIAGE occlusion detected > 0%% (got %.2f%%)" % float(by_cls.get("FOLIAGE", 0.0)))
	_check(float(l18_occ.get("crown_visibility_pct", 100.0)) < 95.0, "Multi-occlusion: crown occlusion by foliage honestly reduces crown_visibility_pct (got %.2f%%)" % float(l18_occ.get("crown_visibility_pct", 100.0)))

	root.remove_child(scene_root)
	scene_root.free()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "Multi-occlusion test: 0 orphan leaks (delta=%d)" % (orphans_after - orphans_before))


# ------------------------------------------------------------------------------
# Phases 1-5: Live v0.5 H3 Honest Composition Baseline Measurement
# ------------------------------------------------------------------------------

func _phase_1_boot_live_world() -> void:
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Compiled Rust SeedWorldGenNode GDExtension present")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "Compiled Rust SeedMicroLandscapeNode GDExtension present")
	_check(ClassDB.class_exists(&"SeedRuntimeNode"), "Compiled Rust SeedRuntimeNode GDExtension present")
	if not (ClassDB.class_exists(&"SeedWorldGenNode") and ClassDB.class_exists(&"SeedMicroLandscapeNode") and ClassDB.class_exists(&"SeedRuntimeNode")):
		return

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded live scene " + WORLD_SCENE_PATH)
	if packed == null:
		return

	_world = packed.instantiate() as SeedWorldMain
	_check(_world != null, "Instantiated SeedWorldMain")
	if _world == null:
		return

	_world.configure_launch({
		"generator_version": 5,
		"quality_tier": "High",
		"world_seed": TEST_WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
	})
	root.add_child(_world)


func _phase_2_settle_live_world() -> void:
	if _world == null or _world._terrain_streamer == null:
		_phase = 3
		return
	var res: Dictionary = _world._terrain_streamer.call("stream_relief_around", POS_HYDRO_MILL, 1 if _settle_ticks == 0 else 0, 2.0) as Dictionary
	_settle_ticks += 1
	var pending: int = int(res.get("pending_tiles", 0))
	var staging: int = int(res.get("staging_tiles", 0))
	var ready: int = int(res.get("ready_to_commit", 0))
	if (pending > 0 or staging > 0 or ready > 0) and _settle_ticks < 900:
		if ready == 0 and staging == 0:
			OS.delay_msec(30)
		return
	_phase = 3
	_wait_frames = 2


func _phase_3_measure_live_v05_h3() -> void:
	var registry: Dictionary = SeedReliefProbe.load_camera_probes(PROBES_JSON_PATH)
	_check(bool(registry.get("ok", false)), "Loaded camera probes from " + PROBES_JSON_PATH)
	var cameras: Array = registry.get("cameras", []) as Array
	var h3_cam: Dictionary = {}
	for c_raw: Variant in cameras:
		if c_raw is Dictionary and str((c_raw as Dictionary).get("id", "")) == "H3":
			h3_cam = c_raw as Dictionary
			break
	_check(not h3_cam.is_empty(), "Located authoritative H3 camera in relief_camera_probes.json")
	if h3_cam.is_empty():
		return

	# Measure live v0.5 H3 with SeedVisualCompositionProbe at 160x90
	var comp: Dictionary = SeedVisualCompositionProbe.measure_composition(_world, h3_cam, {
		"width": 160,
		"height": 90,
	})
	_check(bool(comp.get("ok", false)), "Live v0.5 H3 SeedVisualCompositionProbe.measure_composition succeeded")

	# Verify semantic class breakdown sums cleanly to ~100%
	var cls_pcts: Dictionary = comp.get("visible_pct_by_semantic_class", {}) as Dictionary
	var sum_pct: float = 0.0
	for k: String in SeedVisualCompositionProbe.SEMANTIC_CLASS_NAMES:
		sum_pct += float(cls_pcts.get(k, 0.0))
	_check(sum_pct >= 99.5 and sum_pct <= 100.5, "Live v0.5 H3 semantic class percentages sum to ~100%% (got %.2f%%)" % sum_pct)

	# Verify Semantic Depth Buffer channels on live scene
	var sdb: Dictionary = comp.get("semantic_depth_buffer", {}) as Dictionary
	_check(int(sdb.get("pixel_count", 0)) == 160 * 90, "Live v0.5 H3 semantic depth buffer has 14,400 pixels")
	var sample_px: Dictionary = SeedVisualCompositionProbe.read_pixel(comp, 80, 45)
	_check(sample_px.has("instance_id") and sample_px.has("semantic_class") and sample_px.has("depth_m") and sample_px.has("normal"), "Live v0.5 H3 pixel readback exposes full 7-channel record")

	# Also run SeedReliefProbe on H3 to verify separated true_building_layers vs wall_layers
	var rp: Dictionary = SeedReliefProbe.capture_geometry_metrics(_world, [h3_cam], {
		"pilot_region_xz": registry.get("pilot_region_xz", SeedReliefProbe.DEFAULT_PILOT_BOUNDS_XZ),
		"south_bluff_region_xz": registry.get("south_bluff_region_xz", SeedReliefProbe.DEFAULT_SOUTH_BLUFF_BOUNDS_XZ),
		"protected_flat_exclusions": registry.get("protected_flat_exclusions", []),
		"skyline_azimuth_bins": 32,
		"depth_raster_cols": 32,
		"depth_raster_rows": 16,
	})
	var rp_cams: Array = rp.get("cameras", []) as Array
	var rp_h3: Dictionary = rp_cams[0] as Dictionary if not rp_cams.is_empty() else {}
	_check(rp_h3.has("true_building_layers") and rp_h3.has("wall_layers") and rp_h3.has("city_silhouette_layers_count"), "Live v0.5 H3 SeedReliefProbe exposes true_building_layers, wall_layers, and backward-compatible city_silhouette_layers_count")

	# Honestly print the full live v0.5 H3 baseline report!
	print("")
	print("========================================================================================")
	print("HONEST LIVE v0.5 H3 VISUAL COMPOSITION BASELINE (WP-060-C)")
	print("========================================================================================")
	print(SeedVisualCompositionProbe.format_markdown_summary(comp))
	print("LIVE_V05_H3_SUMMARY ", JSON.stringify({
		"roof_area_pct": comp.get("roof_area_pct", 0.0),
		"full_frame_roof_area_pct": comp.get("full_frame_roof_area_pct", 0.0),
		"building_and_citadel_pct": comp.get("building_and_citadel_pct", 0.0),
		"max_contiguous_blank_wall_pct": comp.get("max_contiguous_blank_wall_pct", 0.0),
		"total_blank_wall_pct": comp.get("total_blank_wall_pct", 0.0),
		"bare_paving_pct": comp.get("bare_paving_pct", 0.0),
		"true_building_roof_depth_layers": comp.get("true_building_roof_depth_layers", 0),
		"true_building_depth_bands_m": comp.get("true_building_depth_bands_m", []),
		"blank_wall_depth_layers": comp.get("blank_wall_depth_layers", 0),
		"columns_with_3plus_building_layers_pct": comp.get("columns_with_3plus_building_layers_pct", 0.0),
		"citadel_screen_height_pct": comp.get("citadel_screen_height_pct", 0.0),
		"l18_l20_crown_visibility_pct": comp.get("l18_l20_crown_visibility_pct", 0.0),
		"l18_crown_visibility_pct": comp.get("l18_crown_visibility_pct", 0.0),
		"l20_crown_visibility_pct": comp.get("l20_crown_visibility_pct", 0.0),
		"relief_probe_true_building_layers": rp_h3.get("true_building_layers", 0),
		"relief_probe_wall_layers": rp_h3.get("wall_layers", 0),
		"relief_probe_legacy_city_layers": rp_h3.get("city_silhouette_layers_count", 0),
		"timing_ms": comp.get("timing_ms", {}),
	}))
	print("LIVE_V05_H3_TOP_ASSETS ", JSON.stringify(comp.get("top_visible_assets", [])))
	print("LIVE_V05_H3_OCCLUSION ", JSON.stringify(comp.get("occlusion_breakdown", {})))
	print("LIVE_V05_H3_BLANK_WALL_LARGEST ", JSON.stringify(comp.get("blank_wall_largest_component", {})))

	# Save compact JSON summary (excluding raw packed arrays for clean JSON)
	var save_dict: Dictionary = comp.duplicate(false)
	save_dict.erase("semantic_depth_buffer")
	save_dict["semantic_depth_buffer_meta"] = {
		"width": sdb.get("width", 0),
		"height": sdb.get("height", 0),
		"channels": sdb.get("channels", []),
		"sample_pixels": sdb.get("sample_pixels", []),
	}
	save_dict["relief_probe_h3_layers"] = rp_h3.get("city_silhouette_layers", {})
	var f: FileAccess = FileAccess.open(REPORT_OUT_PATH, FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(save_dict, "  "))
		f.close()
		print("V06_COMPOSITION_BASELINE_PATH ", ProjectSettings.globalize_path(REPORT_OUT_PATH))

	_completed_suite = true


func _phase_4_teardown() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null


func _phase_5_verify_leaks_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	var active_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)

	_check(_completed_suite, "Full WP-060-C composition probe suite completed without abort")
	_check(root_children_after == _baseline_root_children, "0 root child leaks (before=%d after=%d)" % [_baseline_root_children, root_children_after])
	_check(orphan_delta == 0, "0 orphan node leaks on teardown (delta=%d before=%d after=%d)" % [orphan_delta, _baseline_orphans, orphans_after])
	_check(active_phys == 0, "0 active Jolt physics objects leaked on teardown (got %d)" % active_phys)

	if _failures.is_empty():
		print("PASS headless_v06_composition checks=%d orphan_delta=%d active_phys=%d" % [_checks, orphan_delta, active_phys])
		quit(0)
	else:
		printerr("FAIL headless_v06_composition failures=%d checks=%d orphan_delta=%d active_phys=%d" % [_failures.size(), _checks, orphan_delta, active_phys])
		quit(1)


# ------------------------------------------------------------------------------
# Synthetic Mesh Builders (Zero External Asset Dependency)
# ------------------------------------------------------------------------------

func _make_pitched_roof_building(
	node_name: String,
	entry_id: String,
	zone_id: String,
	base_pos: Vector3,
	width_m: float,
	wall_h: float,
	roof_h: float,
	depth_m: float
) -> Node3D:
	var b := Node3D.new()
	b.name = node_name
	b.position = base_pos
	b.set_meta("entry_id", entry_id)
	b.set_meta("district_zone", zone_id)
	b.set_meta("relief_category", "building")

	var lod0 := Node3D.new()
	lod0.name = "LOD0"
	b.add_child(lod0)

	# Vertical masonry walls
	var wall_mi := MeshInstance3D.new()
	wall_mi.name = "FacadeBody"
	var wbox := BoxMesh.new()
	wbox.size = Vector3(width_m, wall_h, depth_m)
	wall_mi.mesh = wbox
	wall_mi.position = Vector3(0.0, wall_h * 0.5, 0.0)
	lod0.add_child(wall_mi)

	# Sloped gable / hip roof facing camera (+Z and -Z slopes)
	var roof_mi := MeshInstance3D.new()
	roof_mi.name = "PitchedTileRoof"
	var rprism := PrismMesh.new()
	rprism.size = Vector3(depth_m * 1.10, roof_h, width_m * 1.06)
	roof_mi.mesh = rprism
	# Rotate 90 deg around Y so ridge runs along X and sloped faces tilt cleanly toward +Z camera
	roof_mi.rotation_degrees = Vector3(0.0, 90.0, 0.0)
	roof_mi.position = Vector3(0.0, wall_h + roof_h * 0.5, 0.0)
	lod0.add_child(roof_mi)
	return b


func _make_citadel_monument(
	node_name: String,
	entry_id: String,
	base_pos: Vector3,
	body_size: Vector3,
	spire_h: float
) -> Node3D:
	var m := Node3D.new()
	m.name = node_name
	m.position = base_pos
	m.set_meta("entry_id", entry_id)
	m.set_meta("district_zone", "Zone F")
	m.set_meta("is_citadel", true)

	var body_mi := MeshInstance3D.new()
	body_mi.name = "CitadelKeepBody"
	var bm := BoxMesh.new()
	bm.size = body_size
	body_mi.mesh = bm
	body_mi.position = Vector3(0.0, body_size.y * 0.5, 0.0)
	m.add_child(body_mi)

	var crown_mi := MeshInstance3D.new()
	crown_mi.name = "CitadelSpireCrown"
	var cm := PrismMesh.new()
	cm.size = Vector3(body_size.x * 0.72, spire_h, body_size.z * 0.72)
	crown_mi.mesh = cm
	crown_mi.position = Vector3(0.0, body_size.y + spire_h * 0.5, 0.0)
	m.add_child(crown_mi)
	return m


func _append_box_to_surface_tool(st: SurfaceTool, center: Vector3, size: Vector3) -> void:
	var hx: float = size.x * 0.5
	var hy: float = size.y * 0.5
	var hz: float = size.z * 0.5
	var c000 := center + Vector3(-hx, -hy, -hz)
	var c100 := center + Vector3(hx, -hy, -hz)
	var c110 := center + Vector3(hx, hy, -hz)
	var c010 := center + Vector3(-hx, hy, -hz)
	var c001 := center + Vector3(-hx, -hy, hz)
	var c101 := center + Vector3(hx, -hy, hz)
	var c111 := center + Vector3(hx, hy, hz)
	var c011 := center + Vector3(-hx, hy, hz)

	# 6 faces (Godot CW front-face winding)
	var quads: Array[Array] = [
		[c001, c011, c111, c101],  # +Z front
		[c100, c110, c010, c000],  # -Z back
		[c101, c111, c110, c100],  # +X right
		[c000, c010, c011, c001],  # -X left
		[c011, c010, c110, c111],  # +Y top
		[c000, c001, c101, c100],  # -Y bottom
	]
	for q: Array in quads:
		st.add_vertex(q[0] as Vector3)
		st.add_vertex(q[1] as Vector3)
		st.add_vertex(q[2] as Vector3)
		st.add_vertex(q[0] as Vector3)
		st.add_vertex(q[2] as Vector3)
		st.add_vertex(q[3] as Vector3)

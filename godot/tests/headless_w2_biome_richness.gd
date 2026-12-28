extends SceneTree

## Headless Acceptance Test for W2-05:
## Bald-Donut Closure (128-320 m), Multi-Lobe Horizon Canopies Across All 12 Sub-Biomes,
## Dense 0-65 m Grass Carpet (MIT SimpleGrassTextured internal shader techniques),
## and Strict Zero-Intrusion Guardrails (capitals, towns, roads, buildings, plazas, rivers).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_w2_biome_richness.gd

const DEMAND_PLANNER = preload("res://scripts/terrain_services/tile_demand_planner.gd")
const SCATTER_LIB_SCRIPT = preload("res://scripts/terrain_services/terrain_scatter_library.gd")
const TERRAIN_FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const HABITAT_RENDERER_SCRIPT = preload("res://scripts/seed_habitat_renderer.gd")
const HORIZON_SCRIPT = preload("res://scripts/horizon.gd")
const FLORA_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"

const TEST_SEED: int = 20261228
const MAX_VISIBLE_FOLIAGE_TRIANGLES: int = 250000
const MAX_PROCESS_BUDGET_MS: float = 12.0

var _checks: int = 0
var _failures: Array[String] = []
var _summary: Dictionary = {}


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_w2_biome_richness: " + msg)


func _read_atlas() -> Dictionary:
	if not FileAccess.file_exists(WORLD_ATLAS_PATH):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_PATH))
	return parsed as Dictionary if parsed is Dictionary else {}


func _make_wilderness_sampler(biome_id: String, sub_biome_id: String, base_y: float = 42.0, slope_amp: float = 4.5) -> Callable:
	return func(wx: float, wz: float) -> Dictionary:
		var h: float = base_y + sin(wx * 0.021) * slope_amp + cos(wz * 0.019) * slope_amp
		var gx: float = cos(wx * 0.021) * slope_amp * 0.021
		var gz: float = -sin(wz * 0.019) * slope_amp * 0.019
		var n: Vector3 = Vector3(-gx, 1.0, -gz).normalized()
		return {
			"ok": true,
			"height_m": h,
			"normal": n,
			"slope_deg": rad_to_deg(acos(clampf(n.y, -1.0, 1.0))),
			"water_surface_y_m": 0.0,
			"biome_id": biome_id,
			"sub_biome_id": sub_biome_id,
			"in_capital_bounds": false,
			"is_water": false,
		}


func _collect_multimesh_points(root_node: Node) -> Array[Vector3]:
	var pts: Array[Vector3] = []
	if root_node == null or not is_instance_valid(root_node):
		return pts
	for node: Node in root_node.find_children("*", "MultiMeshInstance3D", true, false):
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		if mmi == null:
			continue
		var xforms: Array = mmi.get_meta("instance_transforms", []) as Array
		for xf_v: Variant in xforms:
			if xf_v is Transform3D:
				pts.append((xf_v as Transform3D).origin)
	return pts


func _count_particle_process_materials(node: Node) -> int:
	var count: int = 0
	if node == null or not is_instance_valid(node):
		return 0
	for ch: Node in node.find_children("*", "GPUParticles3D", true, false):
		var gp: GPUParticles3D = ch as GPUParticles3D
		if gp != null and gp.process_material is ParticleProcessMaterial:
			count += 1
	return count


func _run() -> void:
	await process_frame
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"
	_check(is_headless, "Must run strictly under --headless (display=%s)" % DisplayServer.get_name())

	var atlas: Dictionary = _read_atlas()
	_check(not atlas.is_empty(), "Loaded world_atlas_v1.json")

	var stage := Node3D.new()
	stage.name = "W2BiomeRichnessStage"
	root.add_child(stage)

	# 1. Verify TileDemandPlanner decoupled mid-field canopy band (128..352 m)
	_test_tile_demand_planner()

	# 2. Verify upgraded seed_flora_sprig_wind.gdshader (trample, normal align, dither fade, biome tint)
	_test_flora_shader()

	# 3. Verify Bald-Donut Closure (128-320 m) across Forest, Alpine, Canyon, Marsh, and Steppe
	_test_bald_donut_closure(stage, atlas)

	# 4. Verify Multi-Lobe Horizon Canopies across all 12 sub-biomes beyond Greyharbor
	_test_horizon_multi_lobe_canopies(stage, atlas)

	# 5. Verify Dense 0-65 m Grass Carpet + Strict Zero-Intrusion across Capitals, Towns, Roads, Buildings, Plazas, Rivers
	_test_grass_carpet_and_zero_intrusion(stage, atlas)

	# 6. Verify TerrainScatterLibrary lifted densities, shadow-OFF grass, and mask exclusion
	_test_terrain_scatter_library(stage)

	var ppm_count: int = _count_particle_process_materials(stage)
	_check(ppm_count == 0, "Strictly 0 ParticleProcessMaterial nodes created (got %d)" % ppm_count)

	# 7. Full teardown & leak audit (orphan_delta == 0, rid_delta == 0)
	if stage.get_parent() != null:
		stage.get_parent().remove_child(stage)
	stage.free()
	SCATTER_LIB_SCRIPT.clear_static_cache()

	await process_frame
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var end_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var orphan_delta: int = end_orphans - baseline_orphans
	var rid_delta: int = end_rids - baseline_rids
	_check(orphan_delta == 0, "Zero orphan node leaks after teardown (delta=%d)" % orphan_delta)
	_check(rid_delta == 0, "Zero RID leaks after teardown (delta=%d)" % rid_delta)

	_summary["checks"] = _checks
	_summary["failures"] = _failures.size()
	_summary["orphan_delta"] = orphan_delta
	_summary["rid_delta"] = rid_delta
	print("W2_05_BIOME_RICHNESS_SUMMARY " + JSON.stringify(_summary))

	if _failures.is_empty():
		print("PASS headless_w2_biome_richness (%d checks, 0 failures, orphan_delta=0, rid_delta=0)" % _checks)
		quit(0)
	else:
		printerr("FAIL headless_w2_biome_richness (%d failures out of %d checks)" % [_failures.size(), _checks])
		quit(1)


func _test_tile_demand_planner() -> void:
	var high_cfg: Dictionary = DEMAND_PLANNER.resolve_relief_quality_config("High", {})
	var inner_m: float = float(high_cfg.get("midfield_canopy_inner_m", 0.0))
	var outer_m: float = float(high_cfg.get("midfield_canopy_outer_m", 0.0))
	_check(is_equal_approx(inner_m, 128.0), "High midfield_canopy_inner_m == 128.0 (got %.1f)" % inner_m)
	_check(outer_m >= 320.0, "High midfield_canopy_outer_m >= 320.0 (got %.1f)" % outer_m)

	var tiles: Array[Vector3i] = DEMAND_PLANNER.plan_midfield_canopy_tiles(Vector2i(10, -10), "High")
	_check(tiles.size() >= 250, "High mid-field annulus plans >= 250 tiles (got %d)" % tiles.size())
	var inner_r_sq: int = int(high_cfg["midfield_canopy_inner_radius"]) * int(high_cfg["midfield_canopy_inner_radius"])
	var outer_r_sq: int = int(high_cfg["midfield_canopy_outer_radius"]) * int(high_cfg["midfield_canopy_outer_radius"])
	var all_in_annulus: bool = true
	for mc: Vector3i in tiles:
		if mc.z <= inner_r_sq or mc.z > outer_r_sq:
			all_in_annulus = false
			break
	_check(all_in_annulus, "All mid-field planned tiles lie strictly in the 128-352 m annulus")
	_summary["planner_high_midfield_tiles"] = tiles.size()
	_summary["planner_high_band_m"] = [inner_m, outer_m]


func _test_flora_shader() -> void:
	_check(ResourceLoader.exists(FLORA_SHADER_PATH), "seed_flora_sprig_wind.gdshader exists")
	var sh: Shader = ResourceLoader.load(FLORA_SHADER_PATH) as Shader
	_check(sh != null and not sh.code.is_empty(), "seed_flora_sprig_wind.gdshader loads cleanly")
	if sh == null:
		return

	var uniforms: Dictionary = {}
	for u_v: Variant in sh.get_shader_uniform_list():
		if u_v is Dictionary:
			uniforms[str((u_v as Dictionary).get("name", ""))] = true

	var required: Array[String] = [
		"player_world_pos",
		"player_trample_radius_m",
		"player_trample_strength",
		"terrain_normal_align",
		"dither_fade_start_m",
		"dither_fade_end_m",
		"distance_dither_strength",
		"biome_tint_color",
		"biome_tint_variation",
		"world_wind_vector",
		"sim_time",
		"alpha_scissor",
		"root_pin_uv_threshold",
	]
	for uname: String in required:
		_check(uniforms.has(uname), "seed_flora_sprig_wind.gdshader compiles and exposes uniform '%s'" % uname)

	_check(sh.code.contains("eval_bayer_4x4"), "Shader implements Bayer 4x4 ordered distance dithering")
	_check(sh.code.contains("discard;"), "Shader discards dithered fragments beyond dither_fade_start_m")
	_check(sh.code.contains("trample_disp"), "Shader implements player-trample bend displacement")
	_check(sh.code.contains("v_terrain_up_world"), "Shader implements terrain-normal alignment")


func _test_bald_donut_closure(stage: Node3D, atlas: Dictionary) -> void:
	var renderer: SeedHabitatRenderer = HABITAT_RENDERER_SCRIPT.new() as SeedHabitatRenderer
	renderer.name = "W2MidfieldHabitatRenderer"
	stage.add_child(renderer)
	renderer.set_quality_tier("High")

	var probes: Array[Dictionary] = [
		{"name": "Forest", "pos": Vector3(3260.0, 48.0, -1740.0), "biome": "whispering_forest", "sub_biome": "birch_sunlit_grove", "base_y": 48.0},
		{"name": "Alpine", "pos": Vector3(-1900.0, 172.0, -4820.0), "biome": "alpine_snowpeak", "sub_biome": "alpine_frost_ridge", "base_y": 172.0},
		{"name": "Canyon", "pos": Vector3(-3780.0, 96.0, -1420.0), "biome": "terracotta_canyon", "sub_biome": "amber_canyon_badlands", "base_y": 96.0},
		{"name": "Marsh", "pos": Vector3(1860.0, 14.0, -60.0), "biome": "marsh_fen", "sub_biome": "mistfen_willow_mire", "base_y": 14.0},
		{"name": "Steppe", "pos": Vector3(-3840.0, 114.0, -2920.0), "biome": "highland_steppe", "sub_biome": "steppe_windgrass_plateau", "base_y": 114.0},
	]

	var probe_results: Dictionary = {}
	var distinct_colors: Dictionary = {}
	var steady_ms_sum: float = 0.0
	var steady_iters: int = 0

	for pr: Dictionary in probes:
		var pname: String = str(pr["name"])
		var fpos: Vector3 = pr["pos"] as Vector3
		var sampler: Callable = _make_wilderness_sampler(str(pr["biome"]), str(pr["sub_biome"]), float(pr["base_y"]), 5.0)
		renderer.clear_midfield_canopy_band()
		renderer.configure_midfield_canopy_band(sampler, atlas, TEST_SEED, true)
		var stats: Dictionary = renderer.sync_midfield_canopy_band(fpos, "High")

		# Measure steady-state re-sync cost (must stay strictly < 12.0 ms!)
		var t0: int = Time.get_ticks_usec()
		renderer.sync_midfield_canopy_band(fpos + Vector3(1.5, 0.0, -1.0), "High")
		var elapsed_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
		steady_ms_sum += elapsed_ms
		steady_iters += 1

		var inst_cnt: int = int(stats.get("instance_count", 0))
		var tris: int = int(stats.get("triangles", 0))
		var in_128_320: int = 0
		var shadows_all_off: bool = true
		var mf_root: Node = renderer.get_node_or_null("MidfieldCanopyProxyBand")
		if mf_root != null:
			for ch: Node in mf_root.get_children():
				if ch is MultiMeshInstance3D:
					var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
					if mmi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
						shadows_all_off = false
					var xfs: Array = mmi.get_meta("instance_transforms", []) as Array
					var cols: PackedColorArray = mmi.get_meta("instance_colors", PackedColorArray()) as PackedColorArray
					for xf_v: Variant in xfs:
						if xf_v is Transform3D:
							var p3: Vector3 = (xf_v as Transform3D).origin
							var d_m: float = Vector2(p3.x - fpos.x, p3.z - fpos.z).length()
							if d_m >= 128.0 and d_m <= 320.0:
								in_128_320 += 1
					if not cols.is_empty():
						var c0: Color = cols[0]
						distinct_colors["%s_%d_%d_%d" % [pname, int(round(c0.r * 20.0)), int(round(c0.g * 20.0)), int(round(c0.b * 20.0))]] = true

		_check(inst_cnt > 0, "Mid-field canopy band spawns > 0 proxies in %s (got %d)" % [pname, inst_cnt])
		_check(in_128_320 > 0, "Bald donut (128-320 m) CLOSED in %s (instances_128_320=%d)" % [pname, in_128_320])
		_check(shadows_all_off, "All mid-field canopy proxies disable shadow casting in %s" % pname)
		_check(tris <= MAX_VISIBLE_FOLIAGE_TRIANGLES, "Mid-field triangles (%d) <= 250k in %s" % [tris, pname])
		probe_results[pname] = {"total": inst_cnt, "in_128_320m": in_128_320, "triangles": tris, "steady_ms": snappedf(elapsed_ms, 0.001)}

	var avg_steady_ms: float = steady_ms_sum / float(maxi(steady_iters, 1))
	_check(avg_steady_ms < MAX_PROCESS_BUDGET_MS, "Steady-state mid-field update avg %.3f ms < 12.0 ms" % avg_steady_ms)
	_check(distinct_colors.size() >= 5, "Distinct biome-tinted mid-field canopy colors across probes (got %d)" % distinct_colors.size())

	var active_stats: Dictionary = renderer.get_active_stats()
	_check(int(active_stats.get("estimated_visible_triangles", 0)) <= MAX_VISIBLE_FOLIAGE_TRIANGLES,
		"Total visible foliage triangles <= 250k (got %d)" % int(active_stats.get("estimated_visible_triangles", 0)))

	renderer.clear_all()
	stage.remove_child(renderer)
	renderer.free()

	_summary["midfield_probes"] = probe_results
	_summary["midfield_avg_steady_ms"] = snappedf(avg_steady_ms, 0.001)


func _test_horizon_multi_lobe_canopies(stage: Node3D, atlas: Dictionary) -> void:
	var h: Horizon = HORIZON_SCRIPT.new() as Horizon
	h.name = "W2HorizonProbe"
	stage.add_child(h)

	var cfg: Dictionary = h.configure_relief_v5({}, null, {
		"world_root": stage,
		"seed": TEST_SEED,
		"atlas": atlas,
		"atmosphere_mode": "native",
	})
	_check(bool(cfg.get("ok", false)), "Horizon.configure_relief_v5 succeeded")

	var crown_mesh: ArrayMesh = h.get_forest_crown_mesh()
	_check(crown_mesh != null and crown_mesh.get_surface_count() > 0, "Horizon built multi-lobe _forest_crown_mesh")
	var crown_tris: int = 0
	var crown_aabb := AABB()
	if crown_mesh != null and crown_mesh.get_surface_count() > 0:
		crown_tris = crown_mesh.surface_get_array_index_len(0) / 3
		crown_aabb = crown_mesh.get_aabb()
	_check(crown_tris >= 40, "Multi-lobe _forest_crown_mesh upgraded beyond 15-tri narrow cones (got %d tris)" % crown_tris)
	_check(crown_aabb.position.y <= -0.30 and crown_aabb.end.y >= 0.95,
		"Multi-lobe crown spans grounded skirt to top dome (y=%.2f..%.2f)" % [crown_aabb.position.y, crown_aabb.end.y])

	var sb_profiles: Dictionary = h.get_subbiome_horizon_profiles()
	_check(sb_profiles.size() == 12, "Horizon defines profiles for all 12 sub-biomes (got %d)" % sb_profiles.size())

	# Verify continent-wide biome-tinted canopy resolution beyond Greyharbor
	var horizon_probes: Array[Dictionary] = [
		{"name": "silverwoods", "wx": 3260.0, "wz": -1740.0, "wy": 54.0, "expected": "birch_sunlit_grove"},
		{"name": "eastmere_woods", "wx": 7230.0, "wz": -2720.0, "wy": 78.0, "expected": "ancient_dense_pinewood"},
		{"name": "mist_marsh", "wx": 1800.0, "wz": -80.0, "wy": 14.0, "expected": "mistfen_willow_mire"},
		{"name": "white_horn_foothills", "wx": -3550.0, "wz": -8160.0, "wy": 115.0, "expected": "highland_windswept_larch"},
		{"name": "snow_divide", "wx": -1900.0, "wz": -4800.0, "wy": 175.0, "expected": "alpine_frost_ridge"},
		{"name": "copper_uplands_cinder", "wx": -7000.0, "wz": -3260.0, "wy": 142.0, "expected": "cinder_charred_thicket"},
		{"name": "wind_grassland", "wx": -3760.0, "wz": -2850.0, "wy": 96.0, "expected": "steppe_windgrass_plateau"},
		{"name": "red_mesa", "wx": -3550.0, "wz": -1190.0, "wy": 88.0, "expected": "amber_canyon_badlands"},
		{"name": "alluvial", "wx": 3440.0, "wz": 590.0, "wy": 24.0, "expected": "dawncrest_alluvial_farmland"},
	]
	var tint_keys: Dictionary = {}
	for hp: Dictionary in horizon_probes:
		var res: Dictionary = h._resolve_horizon_subbiome_canopy(
			float(hp["wx"]), float(hp["wz"]), float(hp["wy"]), 0.12, Color(0.35, 0.34, 0.30, 0.05)
		)
		_check(bool(res.get("active", false)), "Horizon canopy active at continent probe %s" % str(hp["name"]))
		_check(str(res.get("sub_biome_id", "")) == str(hp["expected"]),
			"Horizon probe %s resolved sub-biome '%s' (expected '%s')" % [str(hp["name"]), str(res.get("sub_biome_id", "")), str(hp["expected"])])
		var fc: Color = res.get("foliage_color", Color.BLACK) as Color
		tint_keys["%d_%d_%d" % [int(round(fc.r * 25.0)), int(round(fc.g * 25.0)), int(round(fc.b * 25.0))]] = true

	_check(tint_keys.size() >= 6, "Horizon canopies exhibit rich biome tint diversity across continent (got %d unique tints)" % tint_keys.size())
	_check(h._canopy_excluded(Vector2(4020.0, 880.0)), "Horizon excludes Dawncrest capital pad")
	_check(h._canopy_excluded(Vector2(-4370.0, -1790.0)), "Horizon excludes Ironvein capital pad")
	_check(h._canopy_excluded(Vector2(-1660.0, -590.0)), "Horizon excludes Caravan Crossing town pad")
	_check(h._canopy_excluded(Vector2(4515.0, -125.0)), "Horizon excludes Dawnwater river channel")

	h.detach_from_world()
	stage.remove_child(h)
	h.free()

	_summary["horizon_crown_mesh_tris"] = crown_tris
	_summary["horizon_subbiome_profiles"] = sb_profiles.size()
	_summary["horizon_unique_tints"] = tint_keys.size()


func _test_grass_carpet_and_zero_intrusion(stage: Node3D, atlas: Dictionary) -> void:
	var renderer: SeedHabitatRenderer = HABITAT_RENDERER_SCRIPT.new() as SeedHabitatRenderer
	renderer.name = "W2GrassCarpetRenderer"
	stage.add_child(renderer)
	renderer.set_quality_tier("High")

	# A. Dense wilderness meadow grass carpet (0..65 m)
	var meadow_focus := Vector3(3150.0, 26.0, 280.0)  # Open alluvial meadow away from roads/towns/rivers
	var meadow_sampler: Callable = _make_wilderness_sampler("wildflower_meadow", "dawncrest_alluvial_farmland", 26.0, 3.8)
	renderer.configure_grass_carpet(meadow_sampler, atlas, TEST_SEED, true)
	var meadow_stats: Dictionary = renderer.sync_grass_carpet(meadow_focus, "High")

	var meadow_count: int = int(meadow_stats.get("instance_count", 0))
	var meadow_tris: int = int(meadow_stats.get("triangles", 0))
	_check(meadow_count >= 1200, "Dense 0-65 m grass carpet spawns >= 1200 tufts in wilderness meadow (got %d)" % meadow_count)
	_check(meadow_tris <= 24000, "Grass carpet stays within 24k triangle reserve (got %d)" % meadow_tris)
	_check(bool(meadow_stats.get("all_shadows_off", false)), "ALL grass carpet MultiMeshes strictly set cast_shadow == OFF")

	# Verify player-trample position forwarding onto shader material
	var test_player_pos := meadow_focus + Vector3(2.5, 0.0, -1.5)
	renderer.set_player_trample_position(test_player_pos)
	var carpet_mat: ShaderMaterial = renderer._grass_carpet_mat as ShaderMaterial
	_check(carpet_mat != null and (carpet_mat.get_shader_parameter("player_world_pos") as Vector3).is_equal_approx(test_player_pos),
		"Player trample world position propagated to grass carpet ShaderMaterial")

	# Verify terrain-normal alignment (tilted tufts on sloped hillside)
	var grass_root: Node = renderer.get_node_or_null("DenseGrassCarpetLayer")
	var tilted_tufts: int = 0
	if grass_root != null:
		for ch: Node in grass_root.get_children():
			if ch is MultiMeshInstance3D:
				for xf_v: Variant in ((ch as MultiMeshInstance3D).get_meta("instance_transforms", []) as Array):
					if xf_v is Transform3D:
						var up_dir: Vector3 = (xf_v as Transform3D).basis.y.normalized()
						if up_dir.y < 0.9995:
							tilted_tufts += 1
	_check(tilted_tufts > 100, "Grass carpet tufts conform to sloped terrain normals (tilted=%d)" % tilted_tufts)

	# B. Dense wilderness forest grass carpet (0..65 m)
	var forest_focus := Vector3(3260.0, 48.0, -1740.0)
	var forest_sampler: Callable = _make_wilderness_sampler("whispering_forest", "birch_sunlit_grove", 48.0, 4.2)
	renderer.clear_grass_carpet()
	renderer.configure_grass_carpet(forest_sampler, atlas, TEST_SEED, true)
	var forest_stats: Dictionary = renderer.sync_grass_carpet(forest_focus, "High")
	var forest_count: int = int(forest_stats.get("instance_count", 0))
	_check(forest_count >= 1000, "Dense 0-65 m grass carpet spawns >= 1000 tufts in wilderness forest (got %d)" % forest_count)

	# C. HARD ANTI-REGRESSION ZERO-INTRUSION TESTS:
	#    1. Capital pad (Dawncrest & Ironvein) -> STRICTLY 0 grass instances inside pad
	#    2. Town pad (Caravan Crossing) -> STRICTLY 0 grass instances inside town pad
	#    3. Road carriageway (west_trade) -> STRICTLY 0 grass instances on road
	#    4. River channel (dawnwater) -> STRICTLY 0 grass instances in river
	#    5. Explicit plaza + building footprint + paved road + water polygon exclusion masks -> STRICTLY 0 inside masks
	var zero_intrusion_cases: Array[Dictionary] = [
		{"label": "capital_dawncrest", "pos": Vector3(4020.0, 18.0, 880.0), "check_radius_m": 65.0},
		{"label": "capital_ironvein", "pos": Vector3(-4370.0, 128.0, -1790.0), "check_radius_m": 65.0},
		{"label": "town_caravan_crossing", "pos": Vector3(-1660.0, 32.0, -590.0), "check_radius_m": 65.0},
	]
	var intrusion_report: Dictionary = {}
	for zc: Dictionary in zero_intrusion_cases:
		var lbl: String = str(zc["label"])
		var zpos: Vector3 = zc["pos"] as Vector3
		renderer.clear_grass_carpet()
		renderer.configure_grass_carpet(_make_wilderness_sampler("wildflower_meadow", "dawncrest_alluvial_farmland", zpos.y, 0.0), atlas, TEST_SEED, true)
		var zs: Dictionary = renderer.sync_grass_carpet(zpos, "High")
		var zcnt: int = int(zs.get("instance_count", 0))
		_check(zcnt == 0, "ZERO grass instances inside %s pad (got %d)" % [lbl, zcnt])
		intrusion_report[lbl] = zcnt

	# Road carriageway check along west_trade segment (-1660, -590) -> (-2150, -632), midpoint (-1905, -611), width=9 m
	var road_a := Vector2(-1660.0, -590.0)
	var road_b := Vector2(-2150.0, -632.0)
	var road_mid := Vector3(-1905.0, 38.0, -611.0)
	renderer.clear_grass_carpet()
	renderer.configure_grass_carpet(_make_wilderness_sampler("wildflower_meadow", "dawncrest_alluvial_farmland", 38.0, 1.0), atlas, TEST_SEED, true)
	renderer.sync_grass_carpet(road_mid, "High")
	var road_intrusions: int = 0
	for p3: Vector3 in _collect_multimesh_points(renderer.get_node_or_null("DenseGrassCarpetLayer")):
		var p2 := Vector2(p3.x, p3.z)
		var d_seg: float = p2.distance_to(Geometry2D.get_closest_point_to_segment(p2, road_a, road_b))
		if d_seg <= 4.5 + 2.5:  # half_width + shoulder buffer
			road_intrusions += 1
	_check(road_intrusions == 0, "ZERO grass instances on road carriageway (got %d)" % road_intrusions)
	intrusion_report["road_carriageway"] = road_intrusions

	# River channel check along dawnwater segment (4460, -345) -> (4570, 95), midpoint (4515, -125), width=52 m
	var riv_a := Vector2(4460.0, -345.0)
	var riv_b := Vector2(4570.0, 95.0)
	var riv_mid := Vector3(4515.0, 21.0, -125.0)
	renderer.clear_grass_carpet()
	renderer.configure_grass_carpet(_make_wilderness_sampler("wildflower_meadow", "dawncrest_alluvial_farmland", 21.0, 1.0), atlas, TEST_SEED, true)
	renderer.sync_grass_carpet(riv_mid, "High")
	var river_intrusions: int = 0
	for p3: Vector3 in _collect_multimesh_points(renderer.get_node_or_null("DenseGrassCarpetLayer")):
		var p2 := Vector2(p3.x, p3.z)
		var d_seg: float = p2.distance_to(Geometry2D.get_closest_point_to_segment(p2, riv_a, riv_b))
		if d_seg <= 26.0 + 4.0:
			river_intrusions += 1
	_check(river_intrusions == 0, "ZERO grass instances inside river channel (got %d)" % river_intrusions)
	intrusion_report["river_channel"] = river_intrusions

	# Explicit plaza + building footprint + paved road exclusion mask test in open wilderness
	renderer.clear_grass_carpet()
	renderer.set_exclusion_masks({
		"paved_polygons": [
			[[3130.0, 260.0], [3170.0, 260.0], [3170.0, 300.0], [3130.0, 300.0]],
		],
		"building_footprints": [
			{"min_x": 3100.0, "min_z": 270.0, "max_x": 3120.0, "max_z": 290.0},
		],
		"paved_roads": [
			{"polyline_xz": [[3080.0, 280.0], [3220.0, 280.0]], "half_width_m": 4.0, "curb_margin_m": 0.5},
		],
	})
	renderer.configure_grass_carpet(meadow_sampler, atlas, TEST_SEED, true)
	var masked_stats: Dictionary = renderer.sync_grass_carpet(meadow_focus, "High")
	var plaza_or_bldg_intrusions: int = 0
	for p3: Vector3 in _collect_multimesh_points(renderer.get_node_or_null("DenseGrassCarpetLayer")):
		var in_plaza: bool = p3.x >= 3130.0 and p3.x <= 3170.0 and p3.z >= 260.0 and p3.z <= 300.0
		var in_bldg: bool = p3.x >= 3100.0 and p3.x <= 3120.0 and p3.z >= 270.0 and p3.z <= 290.0
		var on_street: bool = absf(p3.z - 280.0) <= 4.5 and p3.x >= 3080.0 and p3.x <= 3220.0
		if in_plaza or in_bldg or on_street:
			plaza_or_bldg_intrusions += 1
	_check(plaza_or_bldg_intrusions == 0, "ZERO grass instances inside explicit plaza/building/street masks (got %d)" % plaza_or_bldg_intrusions)
	_check(int(masked_stats.get("instance_count", 0)) >= 600,
		"Unmasked meadow surrounding plaza still spawns dense grass (got %d)" % int(masked_stats.get("instance_count", 0)))
	intrusion_report["plaza_building_street_masks"] = plaza_or_bldg_intrusions

	# Also verify Mid-Field Canopy Proxies have ZERO intrusions inside Capital pads!
	renderer.clear_exclusion_masks()
	renderer.clear_grass_carpet()
	renderer.configure_midfield_canopy_band(_make_wilderness_sampler("wildflower_meadow", "dawncrest_alluvial_farmland", 24.0, 2.0), atlas, TEST_SEED, true)
	# Focus 240 m west of Dawncrest so Dawncrest capital pad (4020, 880, r=238+32=270 m) intersects the 128-352 m annulus!
	renderer.sync_midfield_canopy_band(Vector3(3780.0, 24.0, 880.0), "High")
	var midfield_cap_intrusions: int = 0
	for p3: Vector3 in _collect_multimesh_points(renderer.get_node_or_null("MidfieldCanopyProxyBand")):
		if Vector2(p3.x - 4020.0, p3.z - 880.0).length() <= 238.0 + 32.0:
			midfield_cap_intrusions += 1
	_check(midfield_cap_intrusions == 0, "ZERO mid-field canopy proxies inside Dawncrest capital pad (got %d)" % midfield_cap_intrusions)
	intrusion_report["midfield_capital_pad"] = midfield_cap_intrusions

	renderer.clear_all()
	stage.remove_child(renderer)
	renderer.free()

	_summary["grass_carpet_meadow_instances"] = meadow_count
	_summary["grass_carpet_meadow_tris"] = meadow_tris
	_summary["grass_carpet_forest_instances"] = forest_count
	_summary["grass_carpet_tilted_tufts"] = tilted_tufts
	_summary["zero_intrusion"] = intrusion_report


func _test_terrain_scatter_library(stage: Node3D) -> void:
	var lib: RefCounted = SCATTER_LIB_SCRIPT.new()
	lib.ensure_scatter_resources(0.0)
	var chunk := Node3D.new()
	chunk.name = "W2ScatterChunkProbe"
	stage.add_child(chunk)

	var cells: int = 32
	var cs: float = 1.0
	var stride: int = cells + 2
	var heights := PackedFloat32Array()
	var biomes := PackedByteArray()
	heights.resize(stride * stride)
	biomes.resize(stride * stride)
	for pz: int in range(stride):
		for px: int in range(stride):
			var idx: int = pz * stride + px
			heights[idx] = 36.0 + sin(float(px) * 0.15) * 1.4 + cos(float(pz) * 0.15) * 1.2
			biomes[idx] = TERRAIN_FALLBACK.BIOME_WHISPERING_FOREST

	var local_masks: Array[Dictionary] = [
		{"min_x": 1008.0, "max_x": 1020.0, "min_z": 2008.0, "max_z": 2020.0},
	]
	var res: Dictionary = lib.build_chunk_scatter(chunk, heights, biomes, cells, cs, 1000.0, 2000.0, local_masks, TEST_SEED, TEST_SEED ^ 0x5A5A, null)
	var total_scatter: int = int(res.get("total", 0))
	_check(total_scatter >= 60, "Lifted TerrainScatterLibrary forest chunk spawns >= 60 instances (got %d)" % total_scatter)

	var grass_shadows_ok: bool = true
	var grass_count: int = 0
	var tree_count: int = 0
	for ch: Node in chunk.get_children():
		if ch is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
			var cnt: int = mmi.multimesh.instance_count if mmi.multimesh != null else 0
			if mmi.name.contains("Grass"):
				grass_count += cnt
				if mmi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
					grass_shadows_ok = false
			elif mmi.name.contains("tree_"):
				tree_count += cnt
	_check(grass_shadows_ok, "TerrainScatterLibrary grass MultiMeshes strictly disable shadows")
	_check(grass_count >= 35, "TerrainScatterLibrary lifted grass tuft density >= 35/chunk (got %d)" % grass_count)
	_check(tree_count >= 8, "TerrainScatterLibrary lifted forest tree density >= 8/chunk (got %d)" % tree_count)

	lib.clear()
	stage.remove_child(chunk)
	chunk.free()

	_summary["scatter_lib_forest_chunk"] = {"total": total_scatter, "trees": tree_count, "grass": grass_count}

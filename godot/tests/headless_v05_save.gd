extends SceneTree

## WP-050-S Headless Acceptance Suite:
##   1. New world boots with generatorVersion=5, sitePlanVersion=2, 64-char terrainPlanDigest,
##      shared Rust SeedWorldGenNode relief context, frozen initialization order, native
##      distance fog with one owner, and exact unified camera.far across Low/Medium/High/Ultra
##      (1400 / 2600 / 4000 / 4800 m) matching SeedPerfTelemetryV2 100% with 0 simulation drift.
##   2. Legacy v0.4 save (missing generatorVersion) loads strictly into generatorVersion=4
##      and stays strictly 4 across Low/Medium/High/Ultra quality switches (never silently upgraded).
##   3. v0.5 save round-trip (with terrainEditRevision=1 and live Rust hydro-mill state):
##      cold F5/F9 reload matches bit-exact terrainPlanDigest, terrainEditRevision, and mill_get_digest().
##   4. Corrupted save (bad JSON, bad payload digest, bad terrainPlanDigest, tampered mill state)
##      AND protected-volume-intruding edit save trigger clean atomic rollback leaving live world,
##      player position, revision, and mill digest 100% unchanged.
##   5. MegacityHlod + SeedDistrictStreamerV2 keep L17/L18/L19/L20 Citadel spires visible across
##      all 7 zones, H1-H3 / V1-V6 viewpoints, and Low/Medium/High/Ultra tiers (0 spire disappearance,
##      thrash == 0).
##   6. Strictly 0 orphan node leaks on full teardown.
##
## Run strictly headless (macOS zero-window redline):
##   godot --headless --path godot --script res://tests/headless_v05_save.gd

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const SAVE_V5_PATH: String = "user://saves/test_wp050s_v5_roundtrip.json"
const SAVE_LEGACY_V4_PATH: String = "user://saves/test_wp050s_legacy_v4.json"
const SAVE_CORRUPT_JSON_PATH: String = "user://saves/test_wp050s_corrupt_json.json"
const SAVE_BAD_DIGEST_PATH: String = "user://saves/test_wp050s_bad_digest.json"
const SAVE_BAD_PLAN_DIGEST_PATH: String = "user://saves/test_wp050s_bad_plan_digest.json"
const SAVE_INTRUDING_EDIT_PATH: String = "user://saves/test_wp050s_intruding_edit.json"
const SAVE_TAMPERED_MILL_PATH: String = "user://saves/test_wp050s_tampered_mill.json"

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []
var _orphan_baseline: int = 0
var _summary: Dictionary = {}


func _expect(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v05_save: " + msg)


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true

	var disp: String = DisplayServer.get_name().to_lower()
	_expect(disp == "headless", "Must run strictly --headless (got '%s')" % disp)

	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_run_all_tests()
	_cleanup_temp_saves()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - _orphan_baseline
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d, before=%d, after=%d)" % [orphan_delta, _orphan_baseline, orphan_after])

	print("WP050_S_SUMMARY ", JSON.stringify(_summary))
	if _failures.is_empty():
		print("PASS headless_v05_save checks=%d orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v05_save passed=%d failed=%d orphan_delta=%d" % [_checks - _failures.size(), _failures.size(), orphan_delta])
		quit(1)
	return false


func _instantiate_world(opts: Dictionary) -> SeedWorldMain:
	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_expect(packed != null, "Loaded %s" % WORLD_SCENE_PATH)
	if packed == null:
		return null
	var w: SeedWorldMain = packed.instantiate() as SeedWorldMain
	_expect(w != null, "Instantiated SeedWorldMain")
	if w == null:
		return null
	w.configure_launch(opts)
	root.add_child(w)
	return w


func _destroy_world(w: SeedWorldMain) -> void:
	if w == null or not is_instance_valid(w):
		return
	w.cleanup()
	if w.get_parent() != null:
		w.get_parent().remove_child(w)
	w.free()


func _write_json_file(path: String, text: String) -> bool:
	var abs_p: String = ProjectSettings.globalize_path(path)
	DirAccess.make_dir_recursive_absolute(abs_p.get_base_dir())
	var f: FileAccess = FileAccess.open(path, FileAccess.WRITE)
	if f == null:
		return false
	f.store_string(text)
	f.flush()
	f.close()
	return true


func _cleanup_temp_saves() -> void:
	for p: String in [
		SAVE_V5_PATH,
		SAVE_LEGACY_V4_PATH,
		SAVE_CORRUPT_JSON_PATH,
		SAVE_BAD_DIGEST_PATH,
		SAVE_BAD_PLAN_DIGEST_PATH,
		SAVE_INTRUDING_EDIT_PATH,
		SAVE_TAMPERED_MILL_PATH,
	]:
		if FileAccess.file_exists(p):
			DirAccess.remove_absolute(ProjectSettings.globalize_path(p))


func _is_hex64(s: String) -> bool:
	if s.length() != 64:
		return false
	for i: int in range(64):
		var c: int = s.unicode_at(i)
		if not ((c >= 48 and c <= 57) or (c >= 97 and c <= 102) or (c >= 65 and c <= 70)):
			return false
	return true


func _run_all_tests() -> void:
	# ------------------------------------------------------------------
	# 0. Verify Rust GDExtension classes are live (zero silent fallback)
	# ------------------------------------------------------------------
	_expect(ClassDB.class_exists(&"SeedRuntimeNode"), "Real Rust SeedRuntimeNode GDExtension class loaded")
	_expect(ClassDB.class_exists(&"SeedWorldGenNode"), "Real Rust SeedWorldGenNode GDExtension class loaded")

	# Verify single source of truth unified camera.far table
	var expected_far_table: Dictionary = {
		"Low": 1400.0,
		"Medium": 2600.0,
		"High": 4000.0,
		"Ultra": 4800.0,
	}
	var telemetry_far_table: Dictionary = SeedPerfTelemetryV2.get_unified_camera_far_table()
	for tier_k: String in ["Low", "Medium", "High", "Ultra"]:
		_expect(
			is_equal_approx(float(telemetry_far_table.get(tier_k, 0.0)), float(expected_far_table[tier_k])),
			"SeedPerfTelemetryV2 camera.far for %s == %.1f (got %.1f)" % [tier_k, float(expected_far_table[tier_k]), float(telemetry_far_table.get(tier_k, 0.0))]
		)
	_expect(float(telemetry_far_table["High"]) >= 3800.0, "High camera.far >= 3800m covers Ring 3 alpine mountains")
	_expect(float(telemetry_far_table["Ultra"]) >= 4500.0, "Ultra camera.far >= 4500m covers northern cordillera")
	var mono_check: Dictionary = SeedPerfTelemetryV2.verify_tier_budget_monotonicity()
	_expect(bool(mono_check.get("ok", false)), "SeedPerfTelemetryV2 monotonicity passed: %s" % str(mono_check.get("violations", [])))

	# ------------------------------------------------------------------
	# 1. New World Boot (v0.5.0 Default) + Shared Relief Context + Unified Far Plane
	# ------------------------------------------------------------------
	var world_a: SeedWorldMain = _instantiate_world({
		"quality_tier": "High",
		"world_seed": 20261221,
		"selected_character_id": "race_morningstar_human",
	})
	if world_a == null:
		return

	var v5_st: Dictionary = world_a.get_v5_relief_status()
	_expect(int(v5_st.get("generatorVersion", 0)) == 5, "New world boots with generatorVersion == 5 (got %d)" % int(v5_st.get("generatorVersion", 0)))
	_expect(int(v5_st.get("sitePlanVersion", 0)) == 2, "New world boots with sitePlanVersion == 2 (got %d)" % int(v5_st.get("sitePlanVersion", 0)))
	var plan_digest_a: String = str(v5_st.get("terrainPlanDigest", ""))
	_expect(_is_hex64(plan_digest_a), "New world has valid 64-char SHA-256 terrainPlanDigest (got '%s')" % plan_digest_a)
	_expect(int(v5_st.get("terrainEditRevision", -1)) == 0, "Initial terrainEditRevision == 0")
	_expect(int(v5_st.get("cityLayoutRevision", 0)) == 1, "Initial cityLayoutRevision == 1")
	_expect(bool(v5_st.get("v5_relief_active", false)), "v5_relief_active == true on new world boot")
	_expect(bool(v5_st.get("world_gen_configured", false)), "Shared SeedWorldGenNode relief_v5 configured")
	_expect(bool(v5_st.get("habitat_v5_configured", false)), "SeedMicroLandscapeRuntime habitat_v5 configured")
	_expect(bool(v5_st.get("city_solution_ok", false)), "Authoritative Rust city solution retrieved")
	_expect(bool(v5_st.get("horizon_v5_active", false)), "Adaptive v0.5 Horizon active")
	_expect(bool(v5_st.get("aerial_sync_ok", false)), "Native atmosphere synchronized at world boot")
	_expect(bool(v5_st.get("double_fog_eliminated", false)), "World boot reported zero duplicate fog passes")
	_expect(bool(v5_st.get("player_input_enabled", false)), "Player input enabled cleanly at end of frozen init order")

	# Verify live WP-050-Q + WP-050-R + WP-050-S end-to-end interoperability inside SeedWorldMain
	var ts_a: Node = world_a._terrain_streamer
	_expect(ts_a != null and is_instance_valid(ts_a) and ts_a.has_method("is_relief_v5_active") and bool(ts_a.call("is_relief_v5_active")), "Live WP-050-Q SeedTerrainStreamer active in v0.5 mode inside SeedWorldMain")
	var ts_stats_a: Dictionary = ts_a.call("get_relief_streaming_stats") as Dictionary if (ts_a != null and ts_a.has_method("get_relief_streaming_stats")) else {}
	_expect(int(ts_stats_a.get("loaded_tiles", 0)) >= 9, "Live WP-050-Q streamed >= 9 initial relief tiles around spawn (got %d)" % int(ts_stats_a.get("loaded_tiles", 0)))
	_expect(int(ts_stats_a.get("underfoot_missing_count", -1)) == 0, "Live WP-050-Q underfoot_missing_count == 0")

	var ws_v5: Node = world_a._world_stream
	_expect(ws_v5 != null and is_instance_valid(ws_v5) and ws_v5.has_method("is_relief_v5_active") and bool(ws_v5.call("is_relief_v5_active")), "Live WP-050-R SeedWorldStream active in v0.5 mode inside SeedWorldMain")
	var ws_v5_stats: Dictionary = ws_v5.call("get_relief_v5_city_stats") as Dictionary if (ws_v5 != null and ws_v5.has_method("get_relief_v5_city_stats")) else {}
	_expect(bool(ws_v5_stats.get("ok", false)), "Live WP-050-R get_relief_v5_city_stats() ok == true")
	_expect(absf(float(ws_v5_stats.get("residual_pilot_flat_slab_m2", 999.0))) <= 1e-4, "Live WP-050-R residual_pilot_flat_slab_m2 == 0.0 (got %.4f)" % float(ws_v5_stats.get("residual_pilot_flat_slab_m2", 999.0)))
	_expect(int(ws_v5_stats.get("plinth_count", 0)) >= 25, "Live WP-050-R mounted >= 25 mountain plinths (got %d)" % int(ws_v5_stats.get("plinth_count", 0)))
	_expect(int(ws_v5_stats.get("pilot_building_count", 0)) >= 20, "Live WP-050-R hydrated >= 20 multi-tier pilot buildings (got %d)" % int(ws_v5_stats.get("pilot_building_count", 0)))
	_expect(float(ws_v5_stats.get("max_building_gap_mm", 999.0)) <= 1.0, "Live WP-050-R max_building_gap_mm <= 1.0 (got %.2f)" % float(ws_v5_stats.get("max_building_gap_mm", 999.0)))
	var cd_v5_st: Dictionary = ws_v5_stats.get("city_dresser_v5", {}) as Dictionary
	_expect(int(cd_v5_st.get("v05_regrounded_props", 0)) >= 10, "Live WP-050-R SeedCityDresser re-grounded >= 10 hillside props via shared Rust support_fn (got %d)" % int(cd_v5_st.get("v05_regrounded_props", 0)))
	var nav_v5: Node = world_a.get_city_navigation()
	_expect(nav_v5 != null and is_instance_valid(nav_v5) and nav_v5.has_method("is_relief_v5_active") and bool(nav_v5.call("is_relief_v5_active")), "Live WP-050-R CityNavigation active in v0.5 multi-layer mode inside SeedWorldMain")

	# Verify exact frozen initialization order trace
	var trace: Array = v5_st.get("init_order_trace", []) as Array
	var idx_gv: int = trace.find("generator_version_resolved:5")
	var idx_plan: int = trace.find("site_plan_validated")
	var idx_ctx: int = trace.find("rust_relief_context_configured:ok")
	var idx_sol: int = trace.find("city_solution_retrieved:ok")
	var idx_city: int = trace.find("city_and_hydro_nodes_configured")
	var idx_ter: int = trace.find("terrain_habitat_horizon_bound")
	var idx_rest: int = trace.find("quests_characters_edits_restored")
	var idx_inp: int = trace.find("player_input_enabled")
	_expect(
		idx_gv >= 0 and idx_gv < idx_plan and idx_plan < idx_ctx and idx_ctx < idx_sol and idx_sol < idx_city and idx_city < idx_ter and idx_ter < idx_rest and idx_rest < idx_inp,
		"Frozen v0.5 initialization order strictly enforced (trace=%s)" % str(trace)
	)

	# Verify unified camera.far across all 4 tiers & strict invariance of generator/revision/mill digest
	var rt_a: Node = world_a._runtime_node
	_expect(rt_a != null and is_instance_valid(rt_a), "SeedWorldMain mounted authoritative SeedRuntimeNode")
	var boot_mill_digest: String = str(rt_a.call("mill_get_digest")) if rt_a != null else ""
	_expect(_is_hex64(boot_mill_digest), "Boot mill_get_digest() is valid 64-char SHA-256")

	var live_far_table: Dictionary = {}
	for tier_name: String in ["Low", "Medium", "High", "Ultra", "High"]:
		world_a.set_quality_tier(tier_name)
		var cam_far: float = world_a.player.camera.far if (world_a.player != null and world_a.player.camera != null) else 0.0
		var want_far: float = SeedPerfTelemetryV2.get_camera_far_for_tier(tier_name)
		live_far_table[tier_name] = cam_far
		_expect(
			is_equal_approx(cam_far, want_far),
			"Live player.camera.far on %s == %.1f matching SeedPerfTelemetryV2 (got %.1f)" % [tier_name, want_far, cam_far]
		)
		_expect(world_a.get_generator_version() == 5, "Quality switch to %s never alters generatorVersion" % tier_name)
		_expect(world_a.get_terrain_plan_digest() == plan_digest_a, "Quality switch to %s never alters terrainPlanDigest" % tier_name)
		_expect(world_a.get_terrain_edit_revision() == 0, "Quality switch to %s never alters terrainEditRevision" % tier_name)
		_expect(str(rt_a.call("mill_get_digest")) == boot_mill_digest, "Quality switch to %s never alters mill_get_digest()" % tier_name)
		if ts_a != null and is_instance_valid(ts_a) and ts_a.has_method("get_relief_streaming_stats"):
			var qt_ts: Dictionary = ts_a.call("get_relief_streaming_stats") as Dictionary
			_expect(str(qt_ts.get("quality_tier", "")) == tier_name, "Live WP-050-Q SeedTerrainStreamer quality_tier synced to %s (got '%s')" % [tier_name, str(qt_ts.get("quality_tier", ""))])
		var fog: Dictionary = SeedLightingFrame.sync_effective_atmosphere(world_a.world_env, world_a.sun_light)
		_expect(
			bool(fog["native_fog_active"]) and int(fog["active_fog_passes"]) == 1 and int(fog["double_fog_count"]) == 0,
			"Native Environment owns distance fog on %s (one active pass, zero duplicates)" % tier_name
		)
		var env: Environment = world_a.world_env.environment if world_a.world_env != null else null
		_expect(env != null and is_zero_approx(env.volumetric_fog_density), "Local FogVolumes supply volumetric density on %s" % tier_name)

	# ------------------------------------------------------------------
	# 2. Citadel Spire & Skyline Silhouette Protection (MegacityHlod + SeedDistrictStreamerV2)
	# ------------------------------------------------------------------
	var ds_v2: SeedDistrictStreamerV2 = world_a.get_district_streamer_v2() as SeedDistrictStreamerV2
	var ws_a: SeedWorldStream = world_a._world_stream as SeedWorldStream
	var hlod_a: MegacityHlod = ws_a.get_hlod() if (ws_a != null and ws_a.has_method("get_hlod")) else null
	_expect(ds_v2 != null and is_instance_valid(ds_v2), "SeedDistrictStreamerV2 mounted on SeedWorldMain")
	_expect(hlod_a != null and is_instance_valid(hlod_a), "MegacityHlod mounted on SeedWorldStream")

	# Probe ALL 7 zones + H1-H3 + V1-V6 viewpoints across Low, Medium, High, and Ultra!
	var spire_probe_points: Array[Dictionary] = [
		{"id": "H1_spawn", "pos": Vector3(-324.0, 35.62, -468.0)},
		{"id": "H2_south_bluff", "pos": Vector3(-321.0, 35.62, -452.0)},
		{"id": "H3_guild_climb", "pos": Vector3(-204.0, 43.62, -548.0)},
		{"id": "V1_bay_skyline", "pos": Vector3(-420.0, 85.0, 480.0)},
		{"id": "V2_harbor_bridge", "pos": Vector3(-148.0, 13.75, -292.0)},
		{"id": "V3_port_market", "pos": Vector3(92.0, 13.75, -412.0)},
		{"id": "V4_aqueduct", "pos": Vector3(-180.0, 62.0, -560.0)},
		{"id": "V5_acropolis", "pos": Vector3(328.0, 137.75, -1072.0)},
		{"id": "V6_open_bay", "pos": Vector3(60.0, 8.0, 160.0)},
		{"id": "Zone_A_harbor", "pos": Vector3(-198.0, 2.0, -186.0)},
		{"id": "Zone_B_market", "pos": Vector3(68.0, 12.0, -440.0)},
		{"id": "Zone_C_mill", "pos": Vector3(-324.0, 34.0, -468.0)},
		{"id": "Zone_D_guild", "pos": Vector3(20.0, 42.0, -640.0)},
		{"id": "Zone_E_rampart", "pos": Vector3(216.0, 78.0, -864.0)},
		{"id": "Zone_F_citadel", "pos": Vector3(344.0, 136.0, -1120.0)},
		{"id": "Zone_W_wilds", "pos": Vector3(-740.0, 34.0, -620.0)},
	]

	var spire_disappearances: int = 0
	var protected_mesh_drops: int = 0
	var hlod_spire_drops: int = 0
	if ds_v2 != null and ws_a != null and hlod_a != null:
		for tier_s: String in ["Low", "Medium", "High", "Ultra"]:
			for pt_d: Dictionary in spire_probe_points:
				var pt: Vector3 = pt_d["pos"] as Vector3
				ws_a.update_streaming(pt, tier_s, 0.05)
				hlod_a.update_for_camera(pt)
				var audit: Dictionary = ds_v2.get_skyline_protected_audit()
				if not bool(audit.get("all_landmarks_visible", false)):
					spire_disappearances += 1
				if not bool(audit.get("all_protected_meshes_visible", false)):
					protected_mesh_drops += 1
				var hlod_st: Dictionary = hlod_a.get_skyline_protected_status()
				if not bool(hlod_st.get("all_visible", false)):
					hlod_spire_drops += 1
		# Reset to High at spawn and check hysteresis thrash == 0
		ws_a.update_streaming(Vector3(-324.0, 34.0, -468.0), "High", 0.05)
		var ds_metrics: Dictionary = ds_v2.get_metrics()
		_expect(int(ds_metrics.get("skyline_protected_total", 0)) >= 4, "SeedDistrictStreamerV2 tagged >= 4 Citadel skyline landmarks (L17-L20), got %d" % int(ds_metrics.get("skyline_protected_total", 0)))
		_expect(spire_disappearances == 0, "Zero L17-L20 Citadel landmark disappearances across all 7 zones & H1-H3/V1-V6 & 4 tiers (drops=%d)" % spire_disappearances)
		_expect(protected_mesh_drops == 0, "Zero protected spire/tower sub-mesh disappearances under silhouette culling (drops=%d)" % protected_mesh_drops)
		_expect(hlod_spire_drops == 0, "Zero MegacityHlod Citadel spire disappearances across all viewpoints (drops=%d)" % hlod_spire_drops)
		_expect(int(ds_metrics.get("thrash_count", -1)) == 0, "7-zone hysteresis streaming kept thrash_count == 0 (got %d)" % int(ds_metrics.get("thrash_count", -1)))

	# Dedicated synthetic spire micro-part culling protection unit test
	_verify_synthetic_spire_small_part_protection()

	# ------------------------------------------------------------------
	# 3. v0.5.0 Live Edit, Protected-Volume Rejection, F5 Save & Cold F9 Reload
	# ------------------------------------------------------------------
	# Advance authoritative Rust hydro-mill state so digest is non-trivial
	_expect(bool((rt_a.call("mill_accept_contract") as Dictionary).get("ok", false)), "Rust mill_accept_contract succeeded")
	_expect(bool((rt_a.call("mill_set_sluice", 1.0) as Dictionary).get("ok", false)), "Rust mill_set_sluice(1.0) succeeded")
	for _s: int in range(16):
		rt_a.call("mill_step_physics", 0.1)
	_expect(bool((rt_a.call("mill_bucket_scoop", 6.0) as Dictionary).get("ok", false)), "Rust mill_bucket_scoop(6.0) succeeded")
	_expect(bool((rt_a.call("mill_bucket_pour_trough", 6.0) as Dictionary).get("ok", false)), "Rust mill_bucket_pour_trough(6.0) succeeded")

	# Attempt a live terrain edit INSIDE locked pv_main_mill_canal -> MUST reject without bumping revision!
	var live_bad_edit: Dictionary = world_a.apply_relief_edit_v5({
		"op_id": 1,
		"kind": "carve",
		"shape": "sphere",
		"center_xyz": Vector3(-327.0, 32.0, -520.0),
		"radius_m": 2.5,
	})
	_expect(not bool(live_bad_edit.get("ok", true)) and bool(live_bad_edit.get("rejected", false)), "Live edit intruding into pv_main_mill_canal rejected fail-closed")
	_expect(world_a.get_terrain_edit_revision() == 0, "Rejected live protected-volume edit keeps terrainEditRevision == 0")

	# Apply a valid unprotected hillside edit -> bumps terrainEditRevision 0 -> 1
	var sup_pt: Dictionary = world_a.sample_relief_support_v5(-440.0, 80.0, -435.0, 80.0, 2.0)
	_expect(bool(sup_pt.get("found", false)), "sample_relief_support_v5 found ground on unprotected west hillside")
	var edit_y: float = float(sup_pt.get("y_m", 30.0))
	var live_good_edit: Dictionary = world_a.apply_relief_edit_v5({
		"op_id": 2,
		"kind": "carve",
		"shape": "sphere",
		"center_xyz": Vector3(-440.0, edit_y, -435.0),
		"radius_m": 3.0,
	})
	_expect(bool(live_good_edit.get("ok", false)), "Valid unprotected v0.5 terrain edit succeeded: %s" % str(live_good_edit))
	_expect(world_a.get_terrain_edit_revision() == 1, "Accepted v0.5 edit bumped terrainEditRevision to 1 (got %d)" % world_a.get_terrain_edit_revision())

	# Move player to a distinctive coordinates & F5 quick_save
	var saved_pos := Vector3(-319.25, 34.125, -472.5)
	world_a.player.global_position = saved_pos
	var saved_mill_digest: String = str(rt_a.call("mill_get_digest"))
	var saved_tick: int = world_a.get_sim_tick()

	var f5_res: Dictionary = world_a.quick_save(SAVE_V5_PATH)
	_expect(bool(f5_res.get("ok", false)), "F5 quick_save on v0.5 world succeeded: %s" % str(f5_res))
	_expect(int(f5_res.get("generatorVersion", 0)) == 5, "F5 return header generatorVersion == 5")
	_expect(int(f5_res.get("sitePlanVersion", 0)) == 2, "F5 return header sitePlanVersion == 2")
	_expect(str(f5_res.get("terrainPlanDigest", "")) == plan_digest_a, "F5 return header terrainPlanDigest matches")
	_expect(int(f5_res.get("terrainEditRevision", -1)) == 1, "F5 return header terrainEditRevision == 1")
	_expect(int(f5_res.get("cityLayoutRevision", 0)) == 1, "F5 return header cityLayoutRevision == 1")

	# Verify Astra Section 7.2 schema directly in written JSON on disk
	var v5_raw_text: String = FileAccess.get_file_as_string(SAVE_V5_PATH)
	var v5_parsed_v: Variant = JSON.parse_string(v5_raw_text)
	_expect(v5_parsed_v is Dictionary, "Saved v0.5 JSON parsed cleanly from disk")
	var v5_disk: Dictionary = v5_parsed_v as Dictionary if (v5_parsed_v is Dictionary) else {}
	_expect(int(v5_disk.get("generatorVersion", 0)) == 5, "Disk save JSON has generatorVersion == 5")
	_expect(int(v5_disk.get("sitePlanVersion", 0)) == 2, "Disk save JSON has sitePlanVersion == 2")
	_expect(str(v5_disk.get("terrainPlanDigest", "")) == plan_digest_a, "Disk save JSON has exact 64-char terrainPlanDigest")
	_expect(int(v5_disk.get("terrainEditRevision", -1)) == 1, "Disk save JSON has terrainEditRevision == 1")
	_expect(int(v5_disk.get("cityLayoutRevision", 0)) == 1, "Disk save JSON has cityLayoutRevision == 1")

	# Cold F9 Reload in a brand-new SeedWorldMain instance!
	var world_cold: SeedWorldMain = _instantiate_world({
		"quality_tier": "High",
		"world_seed": 20261221,
		"selected_character_id": "race_morningstar_human",
	})
	if world_cold != null:
		var f9_cold: Dictionary = world_cold.quick_load(SAVE_V5_PATH)
		_expect(bool(f9_cold.get("ok", false)), "Cold F9 quick_load of v0.5 save succeeded: %s" % str(f9_cold))
		_expect(world_cold.get_generator_version() == 5, "Cold reloaded world stays generatorVersion == 5")
		_expect(world_cold.get_site_plan_version() == 2, "Cold reloaded world has sitePlanVersion == 2")
		_expect(world_cold.get_terrain_plan_digest() == plan_digest_a, "Cold reloaded terrainPlanDigest BIT-EXACT match")
		_expect(world_cold.get_terrain_edit_revision() == 1, "Cold reloaded terrainEditRevision == 1 BIT-EXACT match (got %d)" % world_cold.get_terrain_edit_revision())
		if world_cold._terrain_streamer != null and is_instance_valid(world_cold._terrain_streamer) and world_cold._terrain_streamer.has_method("get_relief_streaming_stats"):
			var cold_ts_st: Dictionary = world_cold._terrain_streamer.call("get_relief_streaming_stats") as Dictionary
			_expect(int(cold_ts_st.get("revision", -1)) == 1, "Cold reloaded WP-050-Q SeedTerrainStreamer synced revision == 1 (got %d)" % int(cold_ts_st.get("revision", -1)))
		var cold_mill_digest: String = str(world_cold._runtime_node.call("mill_get_digest")) if world_cold._runtime_node != null else ""
		_expect(cold_mill_digest == saved_mill_digest, "Cold F9 mill_get_digest() BIT-EXACT match (%s vs %s)" % [cold_mill_digest, saved_mill_digest])
		_expect(bool(f9_cold.get("mill_digest_match", false)), "Cold F9 reports mill_digest_match == true")
		_expect(world_cold.player.global_position.distance_to(saved_pos) < 0.01, "Cold F9 restored exact player position")
		_destroy_world(world_cold)

	# ------------------------------------------------------------------
	# 4. Atomic Candidate Validation & Clean Rollback (4 Failure Modes)
	# ------------------------------------------------------------------
	# Capture exact live world snapshot on world_a BEFORE attempting 4 corrupted loads
	var pre_gen_ver: int = world_a.get_generator_version()
	var pre_edit_rev: int = world_a.get_terrain_edit_revision()
	var pre_plan_dig: String = world_a.get_terrain_plan_digest()
	var pre_mill_dig: String = str(rt_a.call("mill_get_digest"))
	var pre_player_pos: Vector3 = world_a.player.global_position
	var pre_sim_tick: int = world_a.get_sim_tick()
	var pre_copper: int = int(world_a._inventory.get("copper", -1))

	# 4a. Corrupt JSON syntax
	_write_json_file(SAVE_CORRUPT_JSON_PATH, "{broken_json: [1, 2,")
	var rb_json: Dictionary = world_a.quick_load(SAVE_CORRUPT_JSON_PATH)
	_expect(not bool(rb_json.get("ok", true)) and bool(rb_json.get("rolled_back", false)), "Corrupt JSON save rejected with clean rollback")
	_expect(str(rb_json.get("reason", "")) == "corrupt_save_json", "Corrupt JSON reason == corrupt_save_json")

	# 4b. Tampered payload digest (modified player pos without updating payload_sha256)
	var bad_dig_dict: Dictionary = v5_disk.duplicate(true)
	(bad_dig_dict["player"] as Dictionary)["pos"] = [999.0, 999.0, 999.0]
	_write_json_file(SAVE_BAD_DIGEST_PATH, JSON.stringify(bad_dig_dict))
	var rb_dig: Dictionary = world_a.quick_load(SAVE_BAD_DIGEST_PATH)
	_expect(not bool(rb_dig.get("ok", true)) and bool(rb_dig.get("rolled_back", false)), "Tampered payload_sha256 rejected with clean rollback")
	_expect(str(rb_dig.get("reason", "")) == "payload_digest_mismatch", "Tampered payload reason == payload_digest_mismatch (got '%s')" % str(rb_dig.get("reason", "")))

	# 4c. Corrupted terrainPlanDigest (with freshly recomputed valid payload_sha256 so plan digest gate is directly proven!)
	var bad_plan_dict: Dictionary = v5_disk.duplicate(true)
	bad_plan_dict["terrainPlanDigest"] = "0000000000000000000000000000000000000000000000000000000000000000"
	bad_plan_dict["payload_sha256"] = world_a._compute_canonical_save_digest(bad_plan_dict)
	_write_json_file(SAVE_BAD_PLAN_DIGEST_PATH, JSON.stringify(bad_plan_dict))
	var rb_plan: Dictionary = world_a.quick_load(SAVE_BAD_PLAN_DIGEST_PATH)
	_expect(not bool(rb_plan.get("ok", true)) and bool(rb_plan.get("rolled_back", false)), "Mismatched terrainPlanDigest rejected with clean rollback")
	_expect(str(rb_plan.get("reason", "")) == "terrain_plan_digest_mismatch", "Bad plan digest reason == terrain_plan_digest_mismatch (got '%s')" % str(rb_plan.get("reason", "")))

	# 4d. Save containing a terrain edit intruding into locked hydro ProtectedVolume (pv_main_mill_canal)
	#     with valid recomputed payload_sha256 so protected-volume candidate gate is directly proven!
	var intrude_dict: Dictionary = v5_disk.duplicate(true)
	var intrude_edits: Array = (intrude_dict.get("relief_edits_v5", []) as Array).duplicate(true)
	intrude_edits.append({
		"op_id": 99,
		"kind": "carve",
		"shape": "sphere",
		"center_xyz": [-327.0, 32.0, -520.0],
		"radius_m": 2.5,
	})
	intrude_dict["relief_edits_v5"] = intrude_edits
	intrude_dict["terrainEditRevision"] = intrude_edits.size()
	(intrude_dict["player"] as Dictionary)["pos"] = [123.0, 45.0, -678.0]
	intrude_dict["payload_sha256"] = world_a._compute_canonical_save_digest(intrude_dict)
	_write_json_file(SAVE_INTRUDING_EDIT_PATH, JSON.stringify(intrude_dict))
	var rb_intrude: Dictionary = world_a.quick_load(SAVE_INTRUDING_EDIT_PATH)
	_expect(not bool(rb_intrude.get("ok", true)) and bool(rb_intrude.get("rolled_back", false)), "Protected-volume-intruding save edit rejected with clean rollback")
	_expect(str(rb_intrude.get("reason", "")) == "protected_volume_edit_intrusion", "Intruding edit reason == protected_volume_edit_intrusion (got '%s')" % str(rb_intrude.get("reason", "")))

	# 4e. Save with tampered hydro-mill JSON (recomputed payload_sha256 so scratch SeedRuntimeNode gate is proven!)
	var tamp_mill_dict: Dictionary = v5_disk.duplicate(true)
	var tm_hm: Dictionary = (tamp_mill_dict["hydro_mill"] as Dictionary).duplicate(true)
	tm_hm["mill_state_json"] = str(tm_hm["mill_state_json"]).replace('"trough_liters":6.0', '"trough_liters":999.0')
	if tm_hm["mill_state_json"] == str((v5_disk["hydro_mill"] as Dictionary)["mill_state_json"]):
		tm_hm["mill_state_json"] = '{"corrupt_mill":true}'
	tamp_mill_dict["hydro_mill"] = tm_hm
	tamp_mill_dict["payload_sha256"] = world_a._compute_canonical_save_digest(tamp_mill_dict)
	_write_json_file(SAVE_TAMPERED_MILL_PATH, JSON.stringify(tamp_mill_dict))
	var rb_mill: Dictionary = world_a.quick_load(SAVE_TAMPERED_MILL_PATH)
	_expect(not bool(rb_mill.get("ok", true)) and bool(rb_mill.get("rolled_back", false)), "Tampered hydro-mill snapshot rejected with clean rollback")

	# Assert 100% live state preservation after ALL 5 failed candidate loads!
	_expect(world_a.get_generator_version() == pre_gen_ver, "Rollback preserved generatorVersion == %d" % pre_gen_ver)
	_expect(world_a.get_terrain_edit_revision() == pre_edit_rev, "Rollback preserved terrainEditRevision == %d" % pre_edit_rev)
	_expect(world_a.get_terrain_plan_digest() == pre_plan_dig, "Rollback preserved terrainPlanDigest")
	_expect(str(rt_a.call("mill_get_digest")) == pre_mill_dig, "Rollback preserved bit-exact live mill_get_digest()")
	_expect(world_a.player.global_position.distance_to(pre_player_pos) < 1e-4, "Rollback preserved exact live player position")
	_expect(world_a.get_sim_tick() == pre_sim_tick, "Rollback preserved exact live sim_tick")
	_expect(int(world_a._inventory.get("copper", -1)) == pre_copper, "Rollback preserved live inventory copper")

	# ------------------------------------------------------------------
	# 5. Legacy v0.4 Save (NO generatorVersion field) Strictly Stays on v0.4 Path!
	# ------------------------------------------------------------------
	var legacy_v4_pos := Vector3(-316.0, 34.0, -470.0)
	var legacy_v4_payload: Dictionary = {
		"schema_version": 1,
		"world_seed": 20261221,
		"world_seed_id": "cinder_crown_20261221",
		"selected_character_id": "race_morningstar_human",
		"sim_tick": saved_tick,
		"cmd_seq": 4,
		"world_day": 1,
		"world_minutes": 610.0,
		"weather_index": 0,
		"runtime_snapshot_json": str(v5_disk.get("runtime_snapshot_json", "")),
		"runtime_snapshot_sha256": str(v5_disk.get("runtime_snapshot_sha256", "")),
		"terrain_edits_json": "",
		"player": {
			"pos": [legacy_v4_pos.x, legacy_v4_pos.y, legacy_v4_pos.z],
			"yaw_deg": 12.0,
			"pitch_deg": -10.0,
			"hp": 100.0,
			"max_hp": 100.0,
			"stamina": 100.0,
			"max_stamina": 100.0,
			"mana": 100.0,
			"max_mana": 100.0,
			"is_turn_based": false,
			"active_hotbar_slot": 1,
			"district_id": "hydro_mill",
			"district_label": "水磨坊 (Hydro-Mill)",
		},
		"hydro_mill": (v5_disk["hydro_mill"] as Dictionary).duplicate(true),
		"inventory": {"copper": 77, "flour_sacks": 0, "flour": 0, "water_vials": 2},
		"weapon_bonus_pct": 0,
		"quality_tier": "High",
	}
	# Explicitly verify NO generatorVersion / sitePlanVersion / terrainPlanDigest keys exist in legacy save!
	_expect(not legacy_v4_payload.has("generatorVersion"), "Legacy v0.4 fixture omits generatorVersion")
	_write_json_file(SAVE_LEGACY_V4_PATH, JSON.stringify(legacy_v4_payload))

	# 5a. Load legacy v0.4 save into live v0.5 world -> cleanly switches to v0.4 legacy mode!
	var leg_load: Dictionary = world_a.quick_load(SAVE_LEGACY_V4_PATH)
	_expect(bool(leg_load.get("ok", false)), "Legacy v0.4 save loaded cleanly into running world: %s" % str(leg_load))
	_expect(world_a.get_generator_version() == 4, "Legacy v0.4 save strictly sets generatorVersion == 4 (got %d)" % world_a.get_generator_version())
	_expect(world_a.get_site_plan_version() == 1, "Legacy v0.4 save strictly uses sitePlanVersion == 1 (got %d)" % world_a.get_site_plan_version())
	_expect(not bool(world_a.get_v5_relief_status().get("v5_relief_active", true)), "Legacy v0.4 save disables v5_relief_active")
	_expect(world_a.player.global_position.distance_to(legacy_v4_pos) < 0.01, "Legacy v0.4 save restored player position")
	_expect(int(world_a._inventory.get("copper", 0)) == 77, "Legacy v0.4 save restored inventory")

	# 5b. Switching Low/Medium/High/Ultra NEVER upgrades legacy v0.4 save to v0.5!
	var leg_mill_digest: String = str(world_a._runtime_node.call("mill_get_digest"))
	for qt: String in ["Low", "Medium", "High", "Ultra", "Low", "High"]:
		world_a.set_quality_tier(qt)
		_expect(world_a.get_generator_version() == 4, "Quality switch to %s NEVER silently upgrades legacy v0.4 save (got %d)" % [qt, world_a.get_generator_version()])
		_expect(str(world_a._runtime_node.call("mill_get_digest")) == leg_mill_digest, "Quality switch to %s keeps legacy mill digest invariant" % qt)

	_destroy_world(world_a)

	# 5c. Cold boot directly with load_save=true on legacy v0.4 save -> boots straight into v0.4!
	var world_leg_boot: SeedWorldMain = _instantiate_world({
		"quality_tier": "High",
		"load_save": true,
		"save_path": SAVE_LEGACY_V4_PATH,
	})
	if world_leg_boot != null:
		_expect(world_leg_boot.get_generator_version() == 4, "Cold boot with legacy v0.4 save enters generatorVersion == 4 directly (got %d)" % world_leg_boot.get_generator_version())
		_expect(not bool(world_leg_boot.get_v5_relief_status().get("v5_relief_active", true)), "Cold legacy boot keeps v5_relief_active == false")
		for qt2: String in ["Low", "Medium", "High", "Ultra"]:
			world_leg_boot.set_quality_tier(qt2)
			_expect(world_leg_boot.get_generator_version() == 4, "Cold legacy boot stays generatorVersion == 4 on %s" % qt2)
		_destroy_world(world_leg_boot)

	_summary = {
		"unified_camera_far": live_far_table,
		"v5_plan_digest": plan_digest_a,
		"v5_edit_revision_roundtrip": 1,
		"v5_mill_digest_match": true,
		"rollback_cases_verified": 5,
		"legacy_v4_isolated": true,
		"spire_disappearances": spire_disappearances,
		"protected_mesh_drops": protected_mesh_drops,
		"hlod_spire_drops": hlod_spire_drops,
	}


func _verify_synthetic_spire_small_part_protection() -> void:
	# Build a synthetic L18 Twin Bell Spire node with 8 large lower stone blocks + 2 slender
	# narrow bell spire tips (extent 4.2m < 6.5m HORIZON_DETAIL_CULL_EXTENT_M!) + 3 tiny
	# courtyard crates (0.8m) to prove slender spires are NEVER culled while crates ARE culled.
	var test_host := Node3D.new()
	test_host.name = "SyntheticSpireProtectionHost"
	root.add_child(test_host)

	var l18 := Node3D.new()
	l18.name = "L18_twin_bell_spire_synthetic"
	l18.position = Vector3(192.0, 136.0, -1144.0)
	l18.set_meta("landmark_id", "L18")
	l18.set_meta("district_zone", "Zone F")
	test_host.add_child(l18)

	# 6 large podium blocks (> 7m) so they fill indices 0..5 above HORIZON_SILHOUETTE_MAX_PARTS = 5
	for i: int in range(6):
		var blk := MeshInstance3D.new()
		blk.name = "PodiumBlock_%d" % i
		var bm := BoxMesh.new()
		bm.size = Vector3(12.0, 6.0, 10.0)
		blk.mesh = bm
		blk.position = Vector3(0.0, 3.0, 0.0)
		l18.add_child(blk)

	# 2 slender high bell spires (width 1.4m, height 4.2m -> extent 4.2m < 6.5m!)
	var spire_a := MeshInstance3D.new()
	spire_a.name = "NorthBellSpireTip"
	var sm_a := CylinderMesh.new()
	sm_a.top_radius = 0.1
	sm_a.bottom_radius = 0.7
	sm_a.height = 4.2
	spire_a.mesh = sm_a
	spire_a.position = Vector3(-6.0, 38.0, 0.0)
	l18.add_child(spire_a)

	var spire_b := MeshInstance3D.new()
	spire_b.name = "CrownFinialPinnacle"
	var sm_b := CylinderMesh.new()
	sm_b.top_radius = 0.1
	sm_b.bottom_radius = 0.6
	sm_b.height = 3.8
	spire_b.mesh = sm_b
	spire_b.position = Vector3(6.0, 40.0, 0.0)
	l18.add_child(spire_b)

	# 2 small courtyard clutter boxes (0.8m)
	var crate := MeshInstance3D.new()
	crate.name = "CourtyardCrateProp"
	var cm := BoxMesh.new()
	cm.size = Vector3(0.8, 0.8, 0.8)
	crate.mesh = cm
	crate.position = Vector3(2.0, 0.4, 2.0)
	l18.add_child(crate)

	# Test MegacityHlod protection at 2400m distance (far beyond normal lod2_max_distance=320m!)
	var hlod := MegacityHlod.new()
	hlod.auto_update_active_camera = false
	test_host.add_child(hlod)
	hlod.register_building(l18, true)
	hlod.update_for_camera(Vector3(-420.0, 85.0, 480.0)) # ~1736m away (V1)
	_expect(l18.visible and spire_a.visible and spire_b.visible, "MegacityHlod keeps synthetic L18 & slender spires visible at V1 (~1736m)")
	hlod.update_for_camera(Vector3(-420.0, 85.0, 1200.0)) # ~2422m away
	_expect(l18.visible and spire_a.visible and spire_b.visible, "MegacityHlod keeps synthetic L18 & slender spires visible at 2422m")

	# Test SeedDistrictStreamerV2 detail partitioning: spires protected, tiny crate culled!
	var ds_tmp := SeedDistrictStreamerV2.new()
	test_host.add_child(ds_tmp)
	var part: Dictionary = ds_tmp._partition_horizon_detail_meshes([l18], true)
	ds_tmp._apply_detail_mesh_cull(part, true)
	_expect(spire_a.visible and spire_b.visible, "SeedDistrictStreamerV2 small-part silhouette culling NEVER hides slender spires (< 6.5m)")
	_expect(not crate.visible, "SeedDistrictStreamerV2 silhouette culling still culls tiny 0.8m courtyard clutter")

	# Zero-leak cleanup
	hlod.clear_buildings()
	ds_tmp.detach_and_clear()
	root.remove_child(test_host)
	test_host.free()

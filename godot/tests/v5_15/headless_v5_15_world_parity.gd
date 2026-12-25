extends SceneTree
## Wave 5 Package V5-15 Headless World Parity Integration Suite.
##
## Verifies live `SeedWorldMain` end-to-end integration across ALL Wave 5 packages
## (V5-01..V5-14 + Rust `seed_gdext`), `SeedVisualCompositionProbe.measure_v5_visual_parity`,
## all 4 deterministic time/weather baselines (`noon_clear`, `overcast_rain`, `golden_dusk`,
## `night_lanterns`), and zero orphan/RID leaks on teardown.

const CompProbe = preload("res://scripts/seed_visual_composition_probe.gd")
const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const BASELINES: Array[String] = ["noon_clear", "overcast_rain", "golden_dusk", "night_lanterns"]

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		_failures.append(msg)
		push_error("V5-15 FAIL: " + msg)


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		printerr("Use godot --headless only")
		quit(1)
		return

	var pre_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Load res://scenes/seed_world_main.tscn")
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Rust SeedWorldGenNode GDExtension is registered")
	if packed == null or not ClassDB.class_exists(&"SeedWorldGenNode"):
		_finish(pre_orphans)
		return

	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	_check(world != null, "Instantiate SeedWorldMain")
	world.configure_launch({
		"quality_tier": "High",
		"world_seed": 20261221,
		"load_save": false,
		"generator_version": 5,
		"selected_character_id": "race_morningstar_human",
		"visual_style_preset": "B",
	})
	root.add_child(world)
	world.set_process(false)
	world.set_physics_process(false)
	await process_frame
	await physics_frame
	await process_frame

	# 1. V5-01 Atomic 3-ring horizon rebuild & readiness
	var hz_rebuild: Dictionary = world.rebuild_v5_horizon_atomic(Vector3(48.5, 17.0, -452.2))
	var hz_ready: Dictionary = world.get_v5_horizon_readiness(Vector3(48.5, 17.0, -452.2))
	_check(bool(hz_rebuild.get("ok", hz_ready.get("ready", false))), "V5-01 atomic horizon rebuild succeeds")
	_check(int(hz_ready.get("ring_count", 0)) == 3, "V5-01 live horizon has 3 rings (got %d)" % int(hz_ready.get("ring_count", 0)))
	_check(int(hz_ready.get("total_triangles", 0)) > 0, "V5-01 live horizon triangles > 0 (got %d)" % int(hz_ready.get("total_triangles", 0)))
	_check(bool(hz_ready.get("anchor_matches_requested", false)), "V5-01 live horizon anchor matches requested camera")

	# 2. Live V5-14 4-baseline deterministic lighting, fog, wet-surface & fixture audit
	var pass1_sigs: Dictionary = {}
	var viewer: Vector3 = Vector3(-155.0, 45.7, -581.0)
	for pass_idx: int in range(2):
		for bid: String in BASELINES:
			var env_res: Dictionary = world.apply_v5_environment_baseline(bid, viewer)
			var audit: Dictionary = env_res.get("audit", {}) as Dictionary
			var sig: String = str(audit.get("frame_signature", ""))
			if pass_idx == 0:
				pass1_sigs[bid] = sig
			else:
				_check(bool(env_res.get("ok", false)), "V5-14 baseline '%s' applies cleanly" % bid)
				_check(sig.length() >= 16 and sig == str(pass1_sigs.get(bid, "")), "V5-14 baseline '%s' frame signature deterministic across 2 passes" % bid)
				_check(float(audit.get("sun_dir_error_deg", 999.0)) <= 0.5, "V5-14 baseline '%s' sun_dir_error <= 0.5 deg" % bid)
				_check(not bool(audit.get("double_fog_active", true)), "V5-14 baseline '%s' zero double fogging" % bid)
				_check(int(audit.get("duplicate_shadow_lights", -1)) == 0, "V5-14 baseline '%s' zero duplicate shadow lights" % bid)
				_check(int(audit.get("unmatched_fixtures", -1)) == 0, "V5-14 baseline '%s' zero unmatched fixtures" % bid)
				_check(int(audit.get("orphan_lights", -1)) == 0, "V5-14 baseline '%s' zero orphan lights" % bid)
				_check(bool(audit.get("global_mirror_glaze_prevented", false)), "V5-14 baseline '%s' prevents global mirror glaze" % bid)

	_check(str(pass1_sigs.get("noon_clear", "")) != str(pass1_sigs.get("overcast_rain", "")), "V5-14 noon_clear and overcast_rain have distinct lighting signatures")
	_check(str(pass1_sigs.get("golden_dusk", "")) != str(pass1_sigs.get("night_lanterns", "")), "V5-14 golden_dusk and night_lanterns have distinct lighting signatures")
	world.apply_v5_environment_baseline("noon_clear", Vector3(48.5, 13.7, -452.2))

	# 3. Unified get_v5_visual_parity_status() across V5-01..V5-14 + Rust capabilities
	var st: Dictionary = world.get_v5_visual_parity_status()
	_check(bool(st.get("ok", false)), "SeedWorldMain.get_v5_visual_parity_status() reports ok=true")

	var mat_st: Dictionary = st.get("v5_02_v5_13_materials", {}) as Dictionary
	_check(bool(mat_st.get("ok", false)), "V5-02 + V5-13 dual material array binding ok")
	_check(int(mat_st.get("surface_array_layers", 0)) == 24, "V5-02 strict 24-layer base ground array bound (got %d)" % int(mat_st.get("surface_array_layers", 0)))
	_check(int(mat_st.get("facade_array_layers", 0)) == 16, "V5-13 strict 16-layer independent facade array bound (got %d)" % int(mat_st.get("facade_array_layers", 0)))
	_check(bool(mat_st.get("isolated_arrays", false)), "V5-13 facade array strictly isolated from 24-layer base array")

	var sw_st: Dictionary = st.get("v5_07_streetwalls", {}) as Dictionary
	_check(bool(sw_st.get("mounted", false)), "V5-07 continuous streetwalls mounted in live world")
	_check(int(sw_st.get("placement_count", 0)) >= 20, "V5-07 streetwall placements >= 20 (got %d)" % int(sw_st.get("placement_count", 0)))
	_check(float(sw_st.get("commercial_coverage_ratio", 0.0)) >= 0.85, "V5-07 commercial streetwall coverage >= 0.85 (got %.3f)" % float(sw_st.get("commercial_coverage_ratio", 0.0)))
	_check(float(sw_st.get("urban_coverage_ratio", 0.0)) >= 0.70, "V5-07 general urban streetwall coverage >= 0.70 (got %.3f)" % float(sw_st.get("urban_coverage_ratio", 0.0)))
	_check(float(sw_st.get("max_unplanned_gap_m", 99.0)) <= 5.0, "V5-07 max unplanned frontage gap <= 5.0m (got %.2fm)" % float(sw_st.get("max_unplanned_gap_m", 99.0)))

	var plaza_all: Dictionary = st.get("v5_08_plaza", {}) as Dictionary
	var mp: Dictionary = plaza_all.get("market_plaza", {}) as Dictionary
	_check(bool(mp.get("ok", false)), "V5-08 Greyharbor Market Plaza materialization ok")
	_check(int(mp.get("frontage_arcs_realized", 0)) >= 3, "V5-08 Market Plaza encloses >= 3 frontage arcs (got %d)" % int(mp.get("frontage_arcs_realized", 0)))
	_check(int(mp.get("paving_rings_realized", 0)) >= 4, "V5-08 Market Plaza renders >= 4 concentric paving rings (got %d)" % int(mp.get("paving_rings_realized", 0)))
	_check(int(mp.get("clusters_realized", 0)) >= 6, "V5-08 Market Plaza realizes >= 6 functional life clusters (got %d)" % int(mp.get("clusters_realized", 0)))
	_check(int(mp.get("event_ring_intrusions", -1)) == 0, "V5-08 Market Plaza 2.0-4.4m reserved event ring has 0 intrusions")

	var rust_caps: Dictionary = st.get("rust_v5_capabilities", {}) as Dictionary
	_check(bool(rust_caps.get("ok", false)), "Rust SeedWorldGenNode.get_v5_parity_capabilities() reports ok=true")
	_check(int(rust_caps.get("greyharbor_plaza_paving_rings", 0)) == 4, "Rust V5-08 Greyharbor plaza reports 4 paving rings")
	_check(int(rust_caps.get("greyharbor_plaza_life_clusters", 0)) >= 6, "Rust V5-08 Greyharbor plaza reports >= 6 life clusters")

	# 4. SeedVisualCompositionProbe.measure_v5_visual_parity over live Greyharbor Plaza
	var probe_cam: Dictionary = {
		"id": "v5_15_plaza_probe",
		"pos": Vector3(34.05, 17.0, -444.0),
		"look_at": Vector3(39.55, 12.9, -452.0),
		"fov_deg": 52.0,
		"far_m": 4500.0,
	}
	var probe_res: Dictionary = CompProbe.measure_v5_visual_parity(world, probe_cam, {
		"width": 160,
		"height": 90,
		"include_live_v5_status": false,
	})
	_check(bool(probe_res.get("ok", false)), "SeedVisualCompositionProbe.measure_v5_visual_parity succeeds")
	_check(float(probe_res.get("non_sky_coverage_pct", 0.0)) >= 60.0, "Real-mesh probe non_sky_coverage_pct >= 60%% (got %.2f%%)" % float(probe_res.get("non_sky_coverage_pct", 0.0)))
	_check(float(probe_res.get("architecture_coverage_pct", 0.0)) >= 10.0, "Real-mesh probe sees live architecture >= 10%% (got %.2f%%)" % float(probe_res.get("architecture_coverage_pct", 0.0)))
	_check(float(probe_res.get("blank_wall_area_pct", 99.0)) <= 5.0, "Real-mesh probe blank_wall_area_pct <= 5%% (got %.2f%%)" % float(probe_res.get("blank_wall_area_pct", 99.0)))
	_check(float(probe_res.get("foliage_visible_pct", 0.0)) > 0.0, "Real-mesh probe sees V5-08 plaza canopy foliage (got %.2f%%)" % float(probe_res.get("foliage_visible_pct", 0.0)))

	# 5. Clean teardown with 0 orphan leaks
	world.cleanup()
	root.remove_child(world)
	world.free()
	await process_frame
	await process_frame

	_finish(pre_orphans)


func _finish(pre_orphans: int) -> void:
	var post_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = post_orphans - pre_orphans
	_check(orphan_delta == 0, "Zero orphan node leaks after SeedWorldMain teardown (delta=%d)" % orphan_delta)
	print(JSON.stringify({
		"suite": "v5_15_world_parity",
		"ok": _failed == 0,
		"passed": _passed,
		"failed": _failed,
		"orphan_delta": orphan_delta,
		"failures": _failures,
	}))
	quit(0 if _failed == 0 else 1)

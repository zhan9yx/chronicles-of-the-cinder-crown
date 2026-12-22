extends SceneTree

## WP-070-U Headless Acceptance Suite: City Composition Performance, Visual Budget,
## Uniform Citadel Scaling, Canonical Config Normalization & Legacy Cleanup.
##
## Strictly executes under macOS privacy redline (--headless):
##   godot --headless --path godot --script res://tests/headless_v07_composition_runtime.gd
##
## Verifies:
## 1. Canonical single-entry-point `capital_composition_v06.json` normalization order,
##    order-invariant SHA-256 digest parity, A/B/C style preset bindings, locked H1/H2/H3/Market
##    hero cameras & visual thresholds, and fail-closed rejection of injected sub-config drift.
## 2. Revision-locked terrain/city/canopy/coastline alignment (fail-closed rejection of any
##    mismatched subsystem revision or invalid revision).
## 3. 3+ full `prepare_visual_site -> mount_visual_site -> retire_visual_site -> remount` cycles
##    on real Rust `SeedWorldGenNode.build_composition_packet` data proving:
##      - zero duplicate anchors, zero duplicate entities, zero floating proxies,
##      - zero orphans (`orphan_delta == 0`) after EVERY retire and final teardown,
##      - explicit `retired_legacy_records[]` mapping every replaced legacy terrace, plinth,
##        support, and legacy rectangular water plane to its v0.7 replacement ID and cleanly
##        freeing all legacy nodes from the SceneTree,
##      - strictly uniform isotropic Citadel crown scaling (`max_axis_ratio <= 1.001`,
##        `undeclared_non_uniform_stretch_count == 0`, bit-exact transform & socket parity,
##        `missing_arcade_plinth_count == 0`, locked `L17/L18/L20` deduplicated).
## 4. Cross-tier `Low / Medium / High / Ultra` visual-only tier policy + district culling/HLOD
##    proving bit-identical `composition_digest` across all 4 tiers.
## 5. `SeedVisualBudget` RTX 3060 / M5 Pro 1080p High `16.67 ms` stage budget ledger, CPU/commit
##    targets (`main_p95 <= 8 ms`, `terrain_commit_p95 <= 2 ms`), visual-only degradation
##    governor, and honest `gpu_frame_time_unverified` reporting under headless (NEVER claiming
##    60 FPS without real GPU frame-time evidence).

const TEST_WORLD_SEED: int = 20261221
const COMPOSITION_PATH: String = SeedCityCompositionRuntime.COMPOSITION_V6_PATH

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _baseline_phys: int = 0


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v07_composition_runtime: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_run_all_tests()
			_phase = 1
			_wait_frames = 2
		1:
			_finalize_and_quit()
			_phase = 2
	return false


func _run_all_tests() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()
	_baseline_phys = int(PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS))

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must run strictly --headless (got '%s')" % disp)

	_test_1_canonical_config_normalization_and_drift_rejection()
	_test_2_visual_budget_ledger_and_honest_headless_telemetry()
	_test_3_revision_mismatch_rejection()
	_test_4_three_lifecycle_cycles_legacy_retirement_uniform_crown_and_tiers()


# ============================================================================
# Test 1: Canonical Config Normalization, A/B/C Presets & Drift Rejection
# ============================================================================

func _test_1_canonical_config_normalization_and_drift_rejection() -> void:
	var norm_a: Dictionary = SeedCityCompositionRuntime.normalize_and_verify_composition_bundle(COMPOSITION_PATH)
	var norm_b: Dictionary = SeedCityCompositionRuntime.normalize_and_verify_composition_bundle(COMPOSITION_PATH)

	_check(bool(norm_a.get("ok", false)), "Canonical bundle normalization succeeded with 0 drift (errors=%s)" % str(norm_a.get("drift_errors", [])))
	_check(int(norm_a.get("drift_count", -1)) == 0, "Zero config drift errors on repo configs")
	_check(
		(norm_a.get("normalization_order", []) as Array) == Array(SeedCityCompositionRuntime.SUBCONFIG_NORMALIZATION_ORDER),
		"Canonical sub-config normalization order matches authoritative declaration"
	)

	var root_dig_a: String = str(norm_a.get("root_spec_digest", ""))
	var bundle_dig_a: String = str(norm_a.get("normalized_bundle_digest", ""))
	var bundle_dig_b: String = str(norm_b.get("normalized_bundle_digest", ""))
	_check(root_dig_a.length() == 64, "root_spec_digest is 64-hex SHA-256")
	_check(bundle_dig_a.length() == 64, "normalized_bundle_digest is 64-hex SHA-256")
	_check(bundle_dig_a == bundle_dig_b, "normalized_bundle_digest is deterministic across repeated calls")

	# Verify order-invariance when array elements in root_spec are permuted
	var permuted_root: Dictionary = (norm_a.get("root_spec", {}) as Dictionary).duplicate(true)
	for ak: String in ["urbanBlocks", "arcadeWalls", "assetEnvelopes", "districts", "legacyTerraceCuts"]:
		if permuted_root.has(ak) and permuted_root[ak] is Array:
			var arr: Array = (permuted_root[ak] as Array).duplicate(true)
			arr.reverse()
			permuted_root[ak] = arr
	var clusters: Array = (permuted_root.get("citadelClusters", []) as Array).duplicate(true)
	if not clusters.is_empty() and clusters[0] is Dictionary:
		var c0: Dictionary = (clusters[0] as Dictionary).duplicate(true)
		var wings: Array = (c0.get("wings", []) as Array).duplicate(true)
		wings.reverse()
		c0["wings"] = wings
		clusters[0] = c0
		permuted_root["citadelClusters"] = clusters

	var norm_perm: Dictionary = SeedCityCompositionRuntime.normalize_and_verify_composition_bundle(
		COMPOSITION_PATH,
		{"root_spec": permuted_root}
	)
	_check(bool(norm_perm.get("ok", false)), "Permuted root_spec normalizes cleanly with 0 drift")
	_check(
		str(norm_perm.get("root_spec_digest", "")) == root_dig_a,
		"root_spec_digest is order-invariant under collection permutation"
	)
	_check(
		str(norm_perm.get("normalized_bundle_digest", "")) == bundle_dig_a,
		"normalized_bundle_digest is order-invariant under collection permutation"
	)

	# Verify A/B/C style preset bindings resolve cleanly
	for code: String in ["A", "B", "C"]:
		var bind: Dictionary = SeedCityCompositionRuntime.get_style_preset_binding(code)
		_check(str(bind.get("code", "")) == code, "Style preset %s resolves cleanly" % code)
		_check(
			SeedGroundMaterialBinding.has_preset(str(bind.get("ground_preset", ""))),
			"Style preset %s ground_preset registered in SeedGroundMaterialBinding" % code
		)
	_check(SeedCityCompositionRuntime.normalize_style_preset_code("A_crisp_daylight") == "A", "Style alias A_crisp_daylight -> A")
	_check(SeedCityCompositionRuntime.normalize_style_preset_code("B_warm_sun_cool_sky") == "B", "Style alias B_warm_sun_cool_sky -> B")
	_check(SeedCityCompositionRuntime.normalize_style_preset_code("C_rough_stone_earth") == "C", "Style alias C_rough_stone_earth -> C")

	# Verify locked H1/H2/H3/Market cameras & visual thresholds preserved verbatim
	var cams: Dictionary = norm_a.get("locked_hero_cameras", {}) as Dictionary
	_check(cams.has("H1") and cams.has("H2") and cams.has("H3") and cams.has("Market"), "All 4 locked hero cameras H1/H2/H3/Market present")
	var h3_cam: Dictionary = cams.get("H3", {}) as Dictionary
	_check((h3_cam.get("pos", []) as Array) == [-184.0, 60.12, -584.0], "Locked H3 pos preserved verbatim")
	_check((h3_cam.get("look_at", []) as Array) == [250.0, 155.0, -1150.0], "Locked H3 look_at preserved verbatim")
	var mkt_cam: Dictionary = cams.get("Market", {}) as Dictionary
	_check((mkt_cam.get("pos", []) as Array) == [-204.0, 43.0, -456.0], "Locked Market pos preserved verbatim")
	var thresh: Dictionary = norm_a.get("locked_visual_thresholds", {}) as Dictionary
	_check(int(thresh.get("true_building_roof_depth_layers_min", 0)) == 4, "Locked H3 min depth layers == 4 preserved")
	_check(absf(float(thresh.get("roof_area_pct_min", 0.0)) - 15.0) < 0.001, "Locked roof_area_pct_min == 15.0 preserved")
	_check(absf(float(thresh.get("l18_l20_crown_visibility_pct_min", 0.0)) - 75.0) < 0.001, "Locked crown visibility >= 75% preserved")

	# Negative Drift Test A: Conflicting citadel crownHeightTargetM in nested capital_citadel_v06.json MUST fail closed!
	var cit_raw: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(SeedCityCompositionRuntime.CITADEL_V6_PATH)) as Dictionary
	var cit_drifted: Dictionary = cit_raw.duplicate(true)
	(cit_drifted["cluster"] as Dictionary)["crownHeightTargetM"] = 242.0
	var drift_cit: Dictionary = SeedCityCompositionRuntime.normalize_and_verify_composition_bundle(
		COMPOSITION_PATH,
		{"subconfigs": {"capital_citadel_v06": cit_drifted}}
	)
	_check(not bool(drift_cit.get("ok", true)), "Drifted capital_citadel_v06.json crownHeightTargetM MUST fail closed")
	_check(
		(drift_cit.get("drift_errors", []) as Array).has("citadel_cluster_drift:capital_composition_v06_vs_capital_citadel_v06"),
		"Citadel drift error explicitly identified (got %s)" % str(drift_cit.get("drift_errors", []))
	)

	# Negative Drift Test B: Altered H3 camera in visual_tour_v07.json MUST fail closed!
	var tour_raw: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(SeedCityCompositionRuntime.VISUAL_TOUR_V7_PATH)) as Dictionary
	var tour_drifted: Dictionary = tour_raw.duplicate(true)
	for c_v: Variant in (tour_drifted.get("cameras", []) as Array):
		if c_v is Dictionary and str((c_v as Dictionary).get("id", "")) == "H3":
			(c_v as Dictionary)["pos"] = [-150.0, 62.0, -595.0]
	var drift_cam: Dictionary = SeedCityCompositionRuntime.normalize_and_verify_composition_bundle(
		COMPOSITION_PATH,
		{"subconfigs": {"visual_tour_v07": tour_drifted}}
	)
	_check(not bool(drift_cam.get("ok", true)), "Drifted H3 camera in visual_tour_v07.json MUST fail closed")
	_check(
		(drift_cam.get("drift_errors", []) as Array).has("locked_camera_drift_tour:H3"),
		"Drifted H3 camera explicitly reported (got %s)" % str(drift_cam.get("drift_errors", []))
	)

	# Negative Drift Test C: Altered shoreline in capital_waterfront_v06.json MUST fail closed!
	var wf_raw: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(SeedCityCompositionRuntime.WATERFRONT_V6_PATH)) as Dictionary
	var wf_drifted: Dictionary = wf_raw.duplicate(true)
	(wf_drifted["shoreline"] as Dictionary)["polylineXZ"] = [[-460.0, -250.0], [460.0, -250.0]]
	var drift_wf: Dictionary = SeedCityCompositionRuntime.normalize_and_verify_composition_bundle(
		COMPOSITION_PATH,
		{"subconfigs": {"capital_waterfront_v06": wf_drifted}}
	)
	_check(not bool(drift_wf.get("ok", true)), "Drifted shoreline polyline in capital_waterfront_v06.json MUST fail closed")
	_check(
		(drift_wf.get("drift_errors", []) as Array).has("waterfront_shoreline_drift:capital_composition_v06_vs_capital_waterfront_v06"),
		"Waterfront shoreline drift explicitly reported"
	)


# ============================================================================
# Test 2: SeedVisualBudget Stage Ledger, Tiers & Honest Headless Telemetry
# ============================================================================

func _test_2_visual_budget_ledger_and_honest_headless_telemetry() -> void:
	var ledger: Dictionary = SeedVisualBudget.get_high_stage_budget_ledger()
	_check(absf(float(ledger.get("base_geometry", 0.0)) - 4.5) < 0.0001, "High stage budget base_geometry == 4.5 ms")
	_check(absf(float(ledger.get("shadows", 0.0)) - 2.0) < 0.0001, "High stage budget shadows == 2.0 ms")
	_check(absf(float(ledger.get("lighting_ao_gi", 0.0)) - 2.5) < 0.0001, "High stage budget lighting_ao_gi == 2.5 ms")
	_check(absf(float(ledger.get("water_reflections", 0.0)) - 1.8) < 0.0001, "High stage budget water_reflections == 1.8 ms")
	_check(absf(float(ledger.get("sky_clouds_aerial", 0.0)) - 1.5) < 0.0001, "High stage budget sky_clouds_aerial == 1.5 ms")
	_check(absf(float(ledger.get("post_aa_ui", 0.0)) - 1.2) < 0.0001, "High stage budget post_aa_ui == 1.2 ms")
	_check(absf(float(ledger.get("headroom", 0.0)) - 3.17) < 0.0001, "High stage budget headroom == 3.17 ms")
	_check(absf(SeedVisualBudget.get_stage_budget_sum_ms(ledger) - 16.67) < 0.001, "High stage budget total == 16.67 ms")

	var cpu_targets: Dictionary = SeedVisualBudget.get_cpu_budget_targets()
	_check(absf(float(cpu_targets.get("main_p95_ms", 0.0)) - 8.0) < 0.0001, "CPU target main_p95 <= 8.0 ms")
	_check(absf(float(cpu_targets.get("terrain_commit_p95_ms", 0.0)) - 2.0) < 0.0001, "CPU target terrain_commit_p95 <= 2.0 ms")
	_check(int(cpu_targets.get("collision_gap_frames_max", -1)) == 0, "Collision gap frames max == 0")

	# Verify Low/Medium/High/Ultra policies preserve all structural invariants & monotonic visual budgets
	var prev_cull: float = 0.0
	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		var pol: Dictionary = SeedVisualBudget.get_tier_visual_policy(tier_name)
		var inv: Dictionary = pol.get("invariants", {}) as Dictionary
		_check(bool(inv.get("foundation_invariant", false)), "%s tier keeps foundation invariant" % tier_name)
		_check(bool(inv.get("bearing_invariant", false)), "%s tier keeps bearing invariant" % tier_name)
		_check(bool(inv.get("building_placement_invariant", false)), "%s tier keeps building placement invariant" % tier_name)
		_check(bool(inv.get("walkability_invariant", false)), "%s tier keeps walkability invariant" % tier_name)
		_check(bool(inv.get("city_composition_invariant", false)), "%s tier keeps city composition invariant" % tier_name)
		var cull_m: float = float(pol.get("district_cull_distance_m", 0.0))
		_check(cull_m > prev_cull, "%s tier district_cull_distance_m strictly increases (%.1f > %.1f)" % [tier_name, cull_m, prev_cull])
		prev_cull = cull_m

	# Verify honest headless GPU reporting: NEVER claim 60 FPS under headless/Dummy!
	var budget := SeedVisualBudget.new()
	budget.set_quality_tier("High")
	for _i: int in range(40):
		budget.record_cpu_frame_ms(3.2)
		budget.record_terrain_commit_ms(0.9)
	var gpu_attempt: Dictionary = budget.record_gpu_stage_timings({
		"base_geometry": 3.0,
		"shadows": 1.2,
		"lighting_ao_gi": 1.8,
		"water_reflections": 1.0,
		"sky_clouds_aerial": 0.9,
		"post_aa_ui": 0.8,
	})
	_check(not bool(gpu_attempt.get("accepted", true)), "Headless Dummy backend MUST reject fabricated GPU stage timings")
	_check(bool(gpu_attempt.get("gpu_frame_time_unverified", false)), "GPU timing rejection explicitly flags gpu_frame_time_unverified")

	var tel: Dictionary = budget.build_telemetry_report({"site_revision": 1, "packet_hash": "test"})
	var deg: Dictionary = tel.get("degradation", {}) as Dictionary
	_check(bool(tel.get("gpu_frame_time_unverified", false)), "Telemetry explicitly flags gpu_frame_time_unverified under headless")
	_check(str(tel.get("gpu_verification_status", "")) == "gpu_frame_time_unverified", "gpu_verification_status == 'gpu_frame_time_unverified'")
	_check(not bool(tel.get("can_claim_60fps", true)), "Headless telemetry NEVER claims 60 FPS (can_claim_60fps == false)")
	_check(not bool(deg.get("gpu_frame_time_verified", true)), "Degradation report gpu_frame_time_verified == false under headless")
	_check(bool((deg.get("cpu_measured", {}) as Dictionary).get("main_within_budget", false)), "CPU main_p95 3.2 ms within <= 8 ms budget")
	_check(bool((deg.get("cpu_measured", {}) as Dictionary).get("terrain_commit_within_budget", false)), "Terrain commit p95 0.9 ms within <= 2 ms budget")

	# Verify visual-only degradation governor responds cleanly to synthetic budget overrun
	# while STILL keeping gpu_frame_time_unverified == true and invariants_preserved == true!
	var stress_deg: Dictionary = budget.evaluate_degradation({
		"cpu_frame_ms": 11.4,
		"terrain_commit_ms": 3.5,
		"active_triangles": 2400000,
		"synthetic_gpu_stages_ms": {
			"base_geometry": 6.4,
			"shadows": 3.1,
			"lighting_ao_gi": 3.2,
			"water_reflections": 2.4,
			"sky_clouds_aerial": 2.1,
			"post_aa_ui": 1.6,
		},
	})
	_check(int(stress_deg.get("degradation_level", 0)) >= 3, "Stress overrun triggers degradation_level >= 3 (got %d)" % int(stress_deg.get("degradation_level", 0)))
	_check((stress_deg.get("recommended_actions", []) as Array).size() >= 4, "Degradation governor emits concrete visual-only actions")
	_check(bool(stress_deg.get("gpu_frame_time_unverified", false)), "Synthetic stress input NEVER clears gpu_frame_time_unverified under headless")
	_check(not bool(stress_deg.get("can_claim_60fps", true)), "Synthetic stress input NEVER claims 60 FPS")
	_check(bool(stress_deg.get("invariants_preserved", false)), "Degradation governor preserves all composition invariants")


# ============================================================================
# Test 3: Revision-Locked Terrain / City / Canopy / Coastline Rejection
# ============================================================================

func _test_3_revision_mismatch_rejection() -> void:
	var rt := SeedCityCompositionRuntime.new()
	rt.name = "RevisionTestRuntime"
	root.add_child(rt)

	var stub_comp: Dictionary = {"ok": true, "blocks": [], "buildings": [], "arcades": [], "citadel": {"structures": []}}

	var bad_city: Dictionary = rt.prepare_visual_site({
		"site_revision": 7,
		"terrain_revision": 7,
		"composition_revision": 6,
		"canopy_revision": 7,
		"coastline_revision": 7,
		"composition_packet": stub_comp,
	})
	_check(not bool(bad_city.get("ok", true)) and str(bad_city.get("error", "")) == "revision_mismatch", "Mismatched city vs terrain revision rejected fail-closed")

	var bad_canopy: Dictionary = rt.prepare_visual_site({
		"site_revision": 7,
		"terrain_revision": 7,
		"composition_revision": 7,
		"canopy_revision": 5,
		"coastline_revision": 7,
		"composition_packet": stub_comp,
	})
	_check(not bool(bad_canopy.get("ok", true)) and str(bad_canopy.get("error", "")) == "revision_mismatch", "Mismatched canopy vs terrain revision rejected fail-closed")

	var bad_coast: Dictionary = rt.prepare_visual_site({
		"site_revision": 7,
		"terrain_revision": 7,
		"composition_revision": 7,
		"canopy_revision": 7,
		"coastline_revision": 8,
		"composition_packet": stub_comp,
	})
	_check(not bool(bad_coast.get("ok", true)) and str(bad_coast.get("error", "")) == "revision_mismatch", "Mismatched coastline vs terrain revision rejected fail-closed")

	var bad_zero: Dictionary = rt.prepare_visual_site({
		"site_revision": 0,
		"composition_packet": stub_comp,
	})
	_check(not bool(bad_zero.get("ok", true)) and str(bad_zero.get("error", "")) == "invalid_site_revision", "Zero site_revision rejected fail-closed")

	rt.cleanup()
	root.remove_child(rt)
	rt.free()


# ============================================================================
# Test 4: 3 Full Lifecycle Cycles + Legacy Retirement + Uniform Crown + Tiers
# ============================================================================

func _test_4_three_lifecycle_cycles_legacy_retirement_uniform_crown_and_tiers() -> void:
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Compiled Rust SeedWorldGenNode GDExtension present")
	if not ClassDB.class_exists(&"SeedWorldGenNode"):
		return

	var orphans_before_stage: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var stage := Node3D.new()
	stage.name = "WP070ULifecycleStage"
	root.add_child(stage)

	var wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	wg.name = "SeedWorldGenV7Test"
	stage.add_child(wg)

	var comp_json: String = FileAccess.get_file_as_string(COMPOSITION_PATH)
	var rust_pkt: Dictionary = wg.call("build_composition_packet", comp_json, TEST_WORLD_SEED) as Dictionary
	_check(bool(rust_pkt.get("ok", false)), "Rust build_composition_packet succeeded on updated capital_composition_v06.json: %s" % str(rust_pkt.get("error", "")))
	if not bool(rust_pkt.get("ok", false)):
		root.remove_child(stage)
		stage.free()
		return

	var legacy_stage := Node3D.new()
	legacy_stage.name = "LegacyTerraceAndSupportHost"
	stage.add_child(legacy_stage)

	var sun_light := DirectionalLight3D.new()
	sun_light.name = "TestSunLight"
	stage.add_child(sun_light)

	var world_env := WorldEnvironment.new()
	world_env.name = "TestWorldEnv"
	world_env.environment = Environment.new()
	stage.add_child(world_env)

	var runtime := SeedCityCompositionRuntime.new()
	runtime.name = "SeedCityCompositionRuntimeV7"
	stage.add_child(runtime)

	var water_domain: Dictionary = _build_deterministic_water_domain()

	var cycles: Array[Dictionary] = [
		{"revision": 10, "style": "B", "tier": "High"},
		{"revision": 11, "style": "A", "tier": "Medium"},
		{"revision": 12, "style": "C", "tier": "Ultra"},
	]

	var baseline_anchor_count: int = -1
	var baseline_citadel_segments: int = -1
	var baseline_building_count: int = -1

	for ci: int in range(cycles.size()):
		var cyc: Dictionary = cycles[ci]
		var rev: int = int(cyc["revision"])
		var style_code: String = str(cyc["style"])
		var tier_name: String = str(cyc["tier"])

		# Populate legacy terrace, plinth, support, and rectangular water-plane nodes to verify
		# explicit freeing + retired_legacy_records[] ledger on EVERY mount cycle!
		var injected_legacy_ids: Array[String] = _spawn_legacy_nodes(legacy_stage, ci)
		_check(legacy_stage.get_child_count() == injected_legacy_ids.size(), "Cycle %d: seeded %d legacy nodes for retirement" % [ci + 1, injected_legacy_ids.size()])

		var site_packet: Dictionary = {
			"site_revision": rev,
			"terrain_revision": rev,
			"composition_revision": rev,
			"canopy_revision": rev,
			"coastline_revision": rev,
			"composition_packet": rust_pkt,
			"water_domain": water_domain,
			"legacy_supports_to_retire": [
				{
					"legacy_id": "legacy_plinth_market_box",
					"legacy_kind": "plinth",
					"replacement_v07_id": "v07_engineered_market_stepped_foundation",
				},
				{
					"legacy_id": "legacy_support_crown_slab",
					"legacy_kind": "support",
					"replacement_v07_id": "v07_citadel_7tier_structural_support_graph",
				},
			],
		}
		var settings: Dictionary = {
			"quality_tier": tier_name,
			"style_preset": style_code,
			"composition_path": COMPOSITION_PATH,
			"legacy_scene_roots": [legacy_stage],
			"sun_light": sun_light,
			"world_env": world_env,
			"world_root": stage,
			"camera_pos": Vector3(-184.0, 60.12, -584.0),
			"locked_landmark_ids_already_mounted": ["L17", "L18", "L20"],
		}

		var orphans_pre_cycle: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		var prepared: Dictionary = runtime.prepare_visual_site(site_packet, settings)
		_check(bool(prepared.get("ok", false)), "Cycle %d (rev=%d): prepare_visual_site succeeded (%s)" % [ci + 1, rev, str(prepared.get("error", ""))])
		_check(int(prepared.get("site_revision", -1)) == rev, "Cycle %d: prepared site_revision == %d" % [ci + 1, rev])

		var mounted: Dictionary = runtime.mount_visual_site(prepared)
		_check(bool(mounted.get("ok", false)), "Cycle %d (rev=%d): mount_visual_site succeeded" % [ci + 1, rev])
		_check(runtime.is_mounted() and runtime.get_active_site_revision() == rev, "Cycle %d: runtime mounted at exact rev=%d" % [ci + 1, rev])

		# 1. Zero duplicate anchors, zero duplicate entities, zero floating proxies
		_check(int(mounted.get("duplicate_anchor_count", -1)) == 0, "Cycle %d: duplicate_anchor_count == 0" % (ci + 1))
		_check(int(mounted.get("duplicate_entity_count", -1)) == 0, "Cycle %d: duplicate_entity_count == 0" % (ci + 1))
		_check(int(mounted.get("floating_proxy_count", -1)) == 0, "Cycle %d: floating_proxy_count == 0" % (ci + 1))

		var integ: Dictionary = mounted.get("integrity", {}) as Dictionary
		var anchor_cnt: int = int(integ.get("anchor_count", 0))
		var cit_segs: int = int(mounted.get("citadel_segment_count", 0))
		var bldg_cnt: int = int(mounted.get("building_count", 0))
		if baseline_anchor_count < 0:
			baseline_anchor_count = anchor_cnt
			baseline_citadel_segments = cit_segs
			baseline_building_count = bldg_cnt
		else:
			_check(anchor_cnt == baseline_anchor_count, "Cycle %d: anchor count constant across remounts (%d == %d)" % [ci + 1, anchor_cnt, baseline_anchor_count])
			_check(cit_segs == baseline_citadel_segments, "Cycle %d: Citadel modular segment count constant (%d == %d)" % [ci + 1, cit_segs, baseline_citadel_segments])
			_check(bldg_cnt == baseline_building_count, "Cycle %d: building count constant (%d == %d)" % [ci + 1, bldg_cnt, baseline_building_count])

		# 2. Strictly uniform isotropic Citadel scaling + modular segments + arcade_plinth verification
		var cit_audit: Dictionary = mounted.get("citadel_scale_audit", {}) as Dictionary
		_check(bool(cit_audit.get("ok", false)), "Cycle %d: Citadel scale & transform parity audit ok" % (ci + 1))
		_check(
			int(cit_audit.get("undeclared_non_uniform_stretch_count", -1)) == 0,
			"Cycle %d: 0 undeclared non-uniform Citadel crown stretches (got %d)" % [ci + 1, int(cit_audit.get("undeclared_non_uniform_stretch_count", -1))]
		)
		_check(
			float(cit_audit.get("max_axis_ratio", 99.0)) <= SeedCityCompositionRuntime.MAX_UNIFORM_SCALE_ANISOTROPY,
			"Cycle %d: Citadel max_axis_ratio <= 1.001 (got %.5f)" % [ci + 1, float(cit_audit.get("max_axis_ratio", 99.0))]
		)
		_check(bool(cit_audit.get("transform_parity_ok", false)), "Cycle %d: Citadel MultiMesh/anchor transform parity bit-exact" % (ci + 1))
		_check(bool(cit_audit.get("socket_alignment_ok", false)), "Cycle %d: Citadel bearing socket alignment ok" % (ci + 1))
		_check(cit_segs > int(cit_audit.get("structure_count", 0)), "Cycle %d: Citadel uses modular segments (%d segs > %d structures)" % [ci + 1, cit_segs, int(cit_audit.get("structure_count", 0))])

		var plinth_audit: Dictionary = mounted.get("arcade_plinth_audit", {}) as Dictionary
		_check(bool(plinth_audit.get("ok", false)), "Cycle %d: Every skipped arcade_plinth resolved to generated vaulted arcade" % (ci + 1))
		_check(int(plinth_audit.get("missing_arcade_plinth_count", -1)) == 0, "Cycle %d: missing_arcade_plinth_count == 0" % (ci + 1))
		_check(int(plinth_audit.get("resolved_arcade_plinth_count", 0)) >= 7, "Cycle %d: >= 7 Citadel arcade plinths resolved (got %d)" % [ci + 1, int(plinth_audit.get("resolved_arcade_plinth_count", 0))])

		var snap_anchors: Dictionary = mounted.get("snapshot_anchors", {}) as Dictionary
		_check(int(snap_anchors.get("locked_landmarks_deduped", 0)) == 3, "Cycle %d: Locked L17/L18/L20 deduplicated == 3" % (ci + 1))

		# 3. Legacy terrace/plinth/support retirement cleanly freed all nodes + logged in retired_legacy_records[]
		_check(legacy_stage.get_child_count() == 0, "Cycle %d: ALL injected legacy terrace/plinth/support/water nodes freed (remaining=%d)" % [ci + 1, legacy_stage.get_child_count()])
		var retired_recs: Array = mounted.get("retired_legacy_records", []) as Array
		var retired_by_id: Dictionary = {}
		for r_v: Variant in retired_recs:
			if r_v is Dictionary:
				var rd: Dictionary = r_v as Dictionary
				retired_by_id[str(rd.get("legacy_id", ""))] = rd
		for expected_lid: String in injected_legacy_ids:
			_check(retired_by_id.has(expected_lid), "Cycle %d: retired_legacy_records[] logs '%s'" % [ci + 1, expected_lid])
			if retired_by_id.has(expected_lid):
				var rec: Dictionary = retired_by_id[expected_lid] as Dictionary
				_check(not str(rec.get("replacement_v07_id", "")).is_empty(), "Cycle %d: '%s' linked to non-empty replacement_v07_id" % [ci + 1, expected_lid])
				_check(str(rec.get("disposition", "")) == "freed_from_scene_tree", "Cycle %d: '%s' freed from SceneTree" % [ci + 1, expected_lid])
				_check(int(rec.get("retired_at_revision", -1)) == rev, "Cycle %d: '%s' retired_at_revision == %d" % [ci + 1, expected_lid, rev])

		# 4. Revision-locked continuous shoreline water section alignment
		var shore_rep: Dictionary = mounted.get("shoreline_report", {}) as Dictionary
		_check(bool(shore_rep.get("ok", false)), "Cycle %d: Continuous shoreline water sections mounted ok" % (ci + 1))
		_check(int(shore_rep.get("total_dry_vertices", -1)) == 0, "Cycle %d: 0 dry-land water vertices" % (ci + 1))
		_check(int(shore_rep.get("site_revision", -1)) == rev, "Cycle %d: shoreline water locked to site_revision == %d" % [ci + 1, rev])

		# 5. Honest visual budget report on mount
		var vb_rep: Dictionary = mounted.get("visual_budget", {}) as Dictionary
		_check(bool(vb_rep.get("gpu_frame_time_unverified", false)), "Cycle %d: mount visual_budget honestly flags gpu_frame_time_unverified" % (ci + 1))
		_check(not bool(vb_rep.get("can_claim_60fps", true)), "Cycle %d: mount visual_budget NEVER claims 60 FPS under headless" % (ci + 1))

		# 6. Revision-locked retire protection: wrong revision MUST NOT retire active site
		runtime.retire_visual_site(rev + 999)
		_check(runtime.is_mounted() and runtime.get_active_site_revision() == rev, "Cycle %d: retire_visual_site(wrong_rev) leaves active site untouched" % (ci + 1))

		# 7. On Cycle 3, verify cross-tier Low/Medium/High/Ultra invariant composition digest & district culling
		if ci == 2:
			_verify_cross_tier_invariance_and_district_hlod(runtime, stage, sun_light, world_env)

		# 8. Exact revision retire MUST cleanly free every mounted node with 0 orphans!
		runtime.retire_visual_site(rev)
		_check(not runtime.is_mounted(), "Cycle %d: runtime.is_mounted() == false after retire_visual_site(%d)" % [ci + 1, rev])
		_check(runtime.get_active_site_revision() == -1, "Cycle %d: active_site_revision == -1 after retire" % (ci + 1))
		_check(runtime.get_child_count() == 0, "Cycle %d: runtime has 0 lingering children after retire (got %d)" % [ci + 1, runtime.get_child_count()])
		var orphans_post_retire: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		_check(
			orphans_post_retire == orphans_pre_cycle,
			"Cycle %d: 0 orphan leaks across prepare -> mount -> retire (delta=%d)" % [ci + 1, orphans_post_retire - orphans_pre_cycle]
		)

	# 9. Final re-enter at the SAME revision 12 after retirement (verifies re-entry works cleanly!)
	var re_prep: Dictionary = runtime.prepare_visual_site({
		"site_revision": 12,
		"terrain_revision": 12,
		"composition_revision": 12,
		"canopy_revision": 12,
		"coastline_revision": 12,
		"composition_packet": rust_pkt,
	}, {
		"quality_tier": "High",
		"style_preset": "B",
		"composition_path": COMPOSITION_PATH,
		"sun_light": sun_light,
		"world_env": world_env,
		"world_root": stage,
	})
	var re_mount: Dictionary = runtime.mount_visual_site(re_prep)
	_check(bool(re_mount.get("ok", false)), "Post-retire remount at rev=12 succeeded cleanly")
	_check(int(re_mount.get("duplicate_anchor_count", -1)) == 0, "Post-retire remount: duplicate_anchor_count == 0")
	_check(int(re_mount.get("duplicate_entity_count", -1)) == 0, "Post-retire remount: duplicate_entity_count == 0")
	_check(int((re_mount.get("integrity", {}) as Dictionary).get("anchor_count", -1)) == baseline_anchor_count, "Post-retire remount anchor count matches baseline exactly")

	# Verify SeedGeometryWitness can inspect the live mounted composition cleanly
	var h3_cam_def: Dictionary = {
		"id": "H3",
		"pos": [-184.0, 60.12, -584.0],
		"look_at": [250.0, 155.0, -1150.0],
		"fov_deg": 72.0,
		"far_m": 4500.0,
		"target_landmarks": ["L17", "L18", "L20"],
	}
	var gw_res: Dictionary = SeedGeometryWitness.measure_visible_geometry(runtime, h3_cam_def, {
		"width": 96,
		"height": 54,
		"probe_geometric_support": false,
	})
	_check(bool(gw_res.get("ok", false)), "SeedGeometryWitness measured live v0.7 mounted runtime cleanly")

	runtime.retire_visual_site(12)
	runtime.cleanup()
	root.remove_child(stage)
	stage.free()

	var orphans_after_stage: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(
		orphans_after_stage == orphans_before_stage,
		"Full 3-cycle + remount lifecycle stage teardown has 0 orphan leaks (delta=%d)" % (orphans_after_stage - orphans_before_stage)
	)


func _verify_cross_tier_invariance_and_district_hlod(
	runtime: SeedCityCompositionRuntime,
	stage: Node3D,
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment
) -> void:
	var tier_digests: Dictionary = {}
	var far_cull_counts: Dictionary = {}

	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		var sw: Dictionary = runtime.set_quality_tier(tier_name, stage, sun_light, world_env)
		_check(bool(sw.get("ok", false)), "Tier switch to %s succeeded" % tier_name)
		var dig: String = str(sw.get("composition_digest", ""))
		_check(dig.length() == 64, "Tier %s returned valid 64-hex composition_digest" % tier_name)
		tier_digests[tier_name] = dig

		var vb: Dictionary = sw.get("visual_budget", {}) as Dictionary
		_check(bool(vb.get("gpu_frame_time_unverified", false)), "Tier %s visual_budget flags gpu_frame_time_unverified" % tier_name)
		_check(not bool(vb.get("can_claim_60fps", true)), "Tier %s visual_budget never claims 60 FPS under headless" % tier_name)

		# Near camera H3: all districts within range should be visible
		var near_cull: Dictionary = runtime.update_district_culling_and_hlod(Vector3(-184.0, 60.12, -584.0), tier_name)
		_check(int(near_cull.get("visible_district_count", 0)) >= 4, "Tier %s near H3 keeps >= 4 districts visible" % tier_name)

		# Distant camera 1400m south: Low (cull 900m) culls non-skyline districts while skyline-protected Zone F stays visible
		var far_cull: Dictionary = runtime.update_district_culling_and_hlod(Vector3(0.0, 60.0, 950.0), tier_name)
		far_cull_counts[tier_name] = int(far_cull.get("culled_district_count", 0))
		var dists: Dictionary = far_cull.get("districts", {}) as Dictionary
		if dists.has("Zone F"):
			_check(bool((dists["Zone F"] as Dictionary).get("visible", false)), "Tier %s keeps skyline-protected Zone F visible at far range" % tier_name)

	var ref_dig: String = str(tier_digests.get("High", ""))
	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		_check(
			str(tier_digests.get(tier_name, "")) == ref_dig,
			"Cross-tier invariant composition_digest bit-identical for %s == High" % tier_name
		)
	_check(
		int(far_cull_counts.get("Low", 0)) > int(far_cull_counts.get("Ultra", 0)),
		"District culling culls more far districts on Low (%d) than Ultra (%d)" % [int(far_cull_counts.get("Low", 0)), int(far_cull_counts.get("Ultra", 0))]
	)


func _spawn_legacy_nodes(host: Node3D, cycle_idx: int) -> Array[String]:
	var ids: Array[String] = [
		"t2_guild_terrace_west",
		"t3_inner_rampart_terrace",
		"t4_acropolis_civic_plaza",
		"legacy_plinth_market_box",
		"legacy_support_crown_slab",
		"HarborChannelWater",
		"OuterSeaHorizonWater",
	]
	for lid: String in ids:
		var n := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = Vector3(12.0, 4.0, 12.0)
		n.mesh = bm
		if lid == "HarborChannelWater" or lid == "OuterSeaHorizonWater":
			n.name = lid
		elif lid == "legacy_plinth_market_box":
			n.name = "LegacyPlinth_%s_%d" % [lid, cycle_idx]
			n.set_meta("is_legacy_plinth", true)
			n.set_meta("legacy_plinth_id", lid)
		elif lid == "legacy_support_crown_slab":
			n.name = "LegacySupport_%s_%d" % [lid, cycle_idx]
			n.set_meta("is_legacy_support", true)
			n.set_meta("legacy_support_id", lid)
		else:
			n.name = "LegacyTerrace_%s_%d" % [lid, cycle_idx]
			n.set_meta("is_legacy_terrace", true)
			n.set_meta("terrace_id", lid)
		host.add_child(n)
	return ids


func _build_deterministic_water_domain() -> Dictionary:
	var w: int = 16
	var h: int = 16
	var cs: float = 16.0
	var bounds: Array[float] = [-128.0, -256.0, 128.0, 0.0]
	var seabed := PackedFloat32Array()
	seabed.resize(w * h)
	for iz: int in range(h):
		for ix: int in range(w):
			var idx: int = iz * w + ix
			# Northern rows dry land (+2m), sloping organically into deep harbor (-5m) in south
			var shore_row: float = 4.5 + sin(float(ix) * 0.45) * 1.2
			var bed_y: float = 2.0 - maxf(float(iz) - shore_row, 0.0) * 0.65
			seabed[idx] = clampf(bed_y, -5.5, 3.0)
	return {
		"domain_id": "wf_v07_test_harbor",
		"bounds_xz": bounds,
		"width": w,
		"height": h,
		"cell_size_m": cs,
		"water_datum_y_m": 0.0,
		"seabed_y_m": seabed,
		"seed_portals": [
			{"id": "south_sea_portal", "position_xz": [0.0, -16.0], "seed_radius_m": 48.0},
		],
	}


func _finalize_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	var active_phys: int = int(PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS))

	_check(root_children_after == _baseline_root_children, "0 root child leaks (before=%d after=%d)" % [_baseline_root_children, root_children_after])
	_check(orphan_delta == 0, "0 orphan node leaks on teardown (delta=%d before=%d after=%d)" % [orphan_delta, _baseline_orphans, orphans_after])
	_check(active_phys == _baseline_phys, "0 active physics objects leaked (before=%d after=%d)" % [_baseline_phys, active_phys])

	if _failures.is_empty():
		print("PASS headless_v07_composition_runtime checks=%d orphan_delta=%d active_phys=%d" % [_checks, orphan_delta, active_phys])
		quit(0)
	else:
		printerr("FAIL headless_v07_composition_runtime failures=%d checks=%d orphan_delta=%d active_phys=%d" % [_failures.size(), _checks, orphan_delta, active_phys])
		quit(1)

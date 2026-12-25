extends SceneTree

## M4-02 Headless Verification Suite:
## RTX 4060 Performance Governance, Spike Instrumentation & Deterministic Streaming Governor.
##
## Strictly executes under:
##   godot --headless --path godot --script res://tests/headless_m4_02_performance.gd
##
## Verifies:
## 1. File hygiene (zero spaced middots, zero emoji) & AGENTS.md Section 5 UI discipline
##    (opt-in dev overlay hidden by default, zero mono font).
## 2. Single authoritative SeedQualityProfile resolution across all 4 quality tiers
##    (low / medium / high / ultra) and exact RTX 4060 1080p High 60 FPS pass budgets
##    (4.5 / 2.0 / 2.3 / 1.6 / 1.5 / 1.6 + 3.17 headroom = 16.67 ms, SurfacePatch 56,000 cap,
##    Horizon 120,000 baseline).
## 3. Strictly separate CPU/GPU P50/P95/P99 math & pass budget enforcement, explicitly
##    rejecting CPU+GPU summation bugs.
## 4. Continuous >33ms and >50ms frame-spike attribution across all 7 canonical subsystems
##    and deterministic rolling ring buffer behavior.
## 5. SeedRefinementScheduler per-frame CPU budget enforcement, priority queueing
##    (near-player interaction > visible foreground > background prewarm), adaptive load
##    throttling with hysteresis, threaded hydration, and 100% world/placement/simulation
##    determinism invariance across preset switches and throttling (including live Rust).
## 6. PerfCapture structured JSON receipts for Windows RTX 4060, macOS Metal (FSR2 scaled),
##    and headless capture, with clean teardown leaving 0 orphan nodes and 0 RID leaks.

const QualityProfileScript = preload("res://scripts/seed_quality_profile.gd")
const PassBudgetModelScript = preload("res://scripts/performance/pass_budget_model.gd")
const SpikeAttributorScript = preload("res://scripts/performance/spike_attributor.gd")
const StreamingGovernorScript = preload("res://scripts/performance/streaming_governor.gd")
const TelemetryCollectorScript = preload("res://scripts/performance/perf_telemetry_collector.gd")
const DebugOverlayScript = preload("res://scripts/performance/perf_debug_overlay.gd")
const PerfCaptureScript = preload("res://scripts/perf_capture.gd")
const RefinementSchedulerScript = preload("res://scripts/seed_refinement_scheduler.gd")

const TEST_WORLD_SEED: int = 20261221
const RELIEF_V5_PATH: String = "res://data/capital_relief_v05.json"
const COMPOSITION_V6_PATH: String = "res://data/capital_composition_v06.json"

var _checks: int = 0
var _failures: Array[String] = []
var _phase: int = 0
var _wait_frames: int = 0
var _baseline_orphans: int = 0
var _baseline_objects: int = 0
var _baseline_render_objects: int = 0


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_m4_02_performance: " + msg)


func _contains_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
			return true
	return false


func _process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
			_baseline_objects = int(Performance.get_monitor(Performance.OBJECT_COUNT))
			_baseline_render_objects = int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
			_test_1_hygiene_and_ui_discipline()
			_test_2_quality_profile_and_pass_budgets()
			_test_3_cpu_gpu_separation_and_budget_enforcement()
			_test_4_spike_attribution_and_ring_buffer()
			_test_5_scheduler_budget_priority_throttle_and_determinism()
			_test_6_perf_capture_receipts_and_scene_stats()
			_phase = 1
			_wait_frames = 3
		1:
			_test_7_verify_zero_leaks_and_finish()
			_phase = 2
	return false


# ============================================================================
# 1. Hygiene & AGENTS.md Section 5 UI Discipline
# ============================================================================

func _test_1_hygiene_and_ui_discipline() -> void:
	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must execute strictly --headless (got '%s')" % disp)

	var forbidden_middot: String = " " + String.chr(0x00B7) + " "
	var owned_files: Array[String] = [
		"res://scripts/perf_capture.gd",
		"res://scripts/seed_refinement_scheduler.gd",
		"res://scripts/performance/pass_budget_model.gd",
		"res://scripts/performance/spike_attributor.gd",
		"res://scripts/performance/streaming_governor.gd",
		"res://scripts/performance/perf_telemetry_collector.gd",
		"res://scripts/performance/perf_debug_overlay.gd",
		"res://tests/headless_m4_02_performance.gd",
	]
	for fpath: String in owned_files:
		_check(FileAccess.file_exists(fpath), "M4-02 owned file exists: %s" % fpath)
		var content: String = FileAccess.get_file_as_string(fpath)
		_check(not content.contains(forbidden_middot), "Zero spaced middot in %s" % fpath)
		_check(not _contains_emoji(content), "Zero Unicode emoji in %s" % fpath)

	# Opt-in developer overlay: hidden by default, zero mono font, clean teardown
	var overlay: CanvasLayer = DebugOverlayScript.new() as CanvasLayer
	root.add_child(overlay)
	_check(not overlay.visible, "Dev perf overlay hidden by default")
	_check(not bool(overlay.call("is_dev_overlay_enabled")), "Dev perf overlay opt-in disabled by default")
	_check(not overlay.is_processing(), "Dev perf overlay does not run _process when hidden")
	_check(not bool(overlay.call("uses_mono_font")), "Dev perf overlay uses zero mono font")
	overlay.call("set_dev_overlay_enabled", true)
	_check(bool(overlay.call("is_dev_overlay_enabled")), "Dev perf overlay toggles on only via explicit opt-in")
	overlay.call("update_from_receipt", {
		"quality_tier": "High",
		"cpu": {"frame_ms": {"p95": 8.4}},
		"gpu": {"frame_ms": {"p95": 13.2}},
		"spikes": {"count_over_33ms": 0, "count_over_50ms": 0},
		"pass_verdict": "pass",
	})
	overlay.call("cleanup")
	root.remove_child(overlay)
	overlay.free()


# ============================================================================
# 2. Single Authoritative Quality Profile & RTX 4060 1080p High Pass Budgets
# ============================================================================

func _test_2_quality_profile_and_pass_budgets() -> void:
	var tier_inputs: Array[Array] = [
		["low", "Low"],
		["medium", "Medium"],
		["high", "High"],
		["ultra", "Ultra"],
	]
	var prev_active_sum: float = 0.0
	var prev_sp_cap: int = 0
	var prev_hz_cap: int = 0

	for pair: Array in tier_inputs:
		var raw_t: String = str(pair[0])
		var expected_t: String = str(pair[1])
		var qp: Dictionary = QualityProfileScript.get_profile(raw_t)
		var tb: Dictionary = PassBudgetModelScript.get_tier_budget(raw_t)

		_check(str(tb["quality_tier"]) == expected_t, "Tier '%s' normalizes to '%s'" % [raw_t, expected_t])
		_check(str(tb["quality_profile_schema"]) == QualityProfileScript.SCHEMA_VERSION, "Tier %s references SeedQualityProfile schema" % expected_t)
		_check(int(tb["directional_shadow_size"]) == int(qp["directional_shadow_size"]), "Tier %s shadow size matches SeedQualityProfile" % expected_t)
		_check(int(tb["directional_shadow_splits"]) == int(qp["directional_shadow_splits"]), "Tier %s shadow splits match SeedQualityProfile" % expected_t)
		_check(bool(tb["ssao_enabled"]) == bool(qp["ssao_enabled"]), "Tier %s SSAO matches SeedQualityProfile" % expected_t)
		_check(bool(tb["ssil_enabled"]) == bool(qp["ssil_enabled"]), "Tier %s SSIL matches SeedQualityProfile" % expected_t)
		_check(bool(tb["sdfgi_enabled"]) == bool(qp["sdfgi_enabled"]), "Tier %s SDFGI matches SeedQualityProfile" % expected_t)
		_check(bool(tb["ssr_enabled"]) == bool(qp["ssr_enabled"]), "Tier %s SSR matches SeedQualityProfile" % expected_t)
		_check(int(tb["horizon_triangle_baseline"]) == int(qp["max_horizon_triangles_budget"]), "Tier %s horizon baseline matches SeedQualityProfile" % expected_t)
		_check(int(tb["max_draw_calls_budget"]) == int(qp["max_draw_calls_budget"]), "Tier %s draw call budget matches SeedQualityProfile" % expected_t)
		_check(not bool(tb["double_temporal_aa"]), "Tier %s enforces zero double temporal AA" % expected_t)

		var active_sum: float = float(tb["active_passes_budget_ms"])
		var sp_cap: int = int(tb["surface_patch_triangle_cap"])
		var hz_cap: int = int(tb["horizon_triangle_baseline"])
		_check(active_sum > prev_active_sum, "Active GPU pass budget monotonically increases at %s (%.2f > %.2f)" % [expected_t, active_sum, prev_active_sum])
		_check(sp_cap >= prev_sp_cap, "SurfacePatch cap non-decreasing at %s" % expected_t)
		_check(hz_cap >= prev_hz_cap, "Horizon baseline non-decreasing at %s" % expected_t)
		prev_active_sum = active_sum
		prev_sp_cap = sp_cap
		prev_hz_cap = hz_cap

	# Verify exact RTX 4060 1080p High blueprint pass budgets
	var high_b: Dictionary = PassBudgetModelScript.get_tier_budget("high")
	var hp: Dictionary = high_b["passes_ms"] as Dictionary
	_check(is_equal_approx(float(hp["main_scene_depth"]), 4.5), "High main_scene_depth == 4.5 ms")
	_check(is_equal_approx(float(hp["shadows_local_lights"]), 2.0), "High shadows_local_lights == 2.0 ms")
	_check(is_equal_approx(float(hp["gi_ssao_ssil"]), 2.3), "High gi_ssao_ssil == 2.3 ms")
	_check(is_equal_approx(float(hp["water_transparency_particles"]), 1.6), "High water_transparency_particles == 1.6 ms")
	_check(is_equal_approx(float(hp["reflections_atmosphere"]), 1.5), "High reflections_atmosphere == 1.5 ms")
	_check(is_equal_approx(float(hp["aa_tonemapping_ui"]), 1.6), "High aa_tonemapping_ui == 1.6 ms")
	_check(is_equal_approx(float(hp["headroom_margin"]), 3.17), "High headroom_margin == 3.17 ms")
	_check(is_equal_approx(float(high_b["active_passes_budget_ms"]), 13.5), "High active passes sum == 13.50 ms")
	_check(is_equal_approx(float(high_b["total_pass_budget_ms"]), 16.67), "High total budget == 16.67 ms")
	_check(is_equal_approx(float(high_b["frame_p95_target_ms"]), 16.67), "High P95 target == 16.67 ms")
	_check(is_equal_approx(float(high_b["steady_p99_target_ms"]), 22.0), "High steady P99 target == 22.0 ms")
	_check(is_equal_approx(float(high_b["cpu_process_p95_target_ms"]), 10.0), "High CPU _process P95 target == 10.0 ms")
	_check(int(high_b["surface_patch_triangle_cap"]) == 56000, "High SurfacePatch triangle cap preserved at 56,000")
	_check(int(high_b["horizon_triangle_baseline"]) == 120000, "High Horizon triangle baseline preserved at 120,000")


# ============================================================================
# 3. Strict CPU / GPU Separation & Pass Budget Enforcement
# ============================================================================

func _test_3_cpu_gpu_separation_and_budget_enforcement() -> void:
	# Pipelined max(CPU, GPU), NEVER CPU + GPU
	var pipe: Dictionary = PassBudgetModelScript.compute_pipelined_frame_ms(9.2, 13.4)
	_check(is_equal_approx(float(pipe["effective_frame_ms"]), 13.4), "Pipelined frame ms == max(9.2, 13.4) == 13.4 (never 22.6)")
	_check(not bool(pipe["cpu_gpu_summed"]), "cpu_gpu_summed == false")
	_check(str(pipe["bottleneck_domain"]) == "gpu", "GPU bottleneck identified when GPU 13.4 > CPU 9.2")

	var guard_bad: Dictionary = PassBudgetModelScript.validate_no_cpu_gpu_summation(9.2, 13.4, 22.6)
	_check(not bool(guard_bad["ok"]) and str(guard_bad["reason"]) == "cpu_gpu_summation_detected", "Guard rejects illegal CPU+GPU summation (9.2 + 13.4 = 22.6)")
	var guard_ok: Dictionary = PassBudgetModelScript.validate_no_cpu_gpu_summation(9.2, 13.4, 13.4)
	_check(bool(guard_ok["ok"]), "Guard accepts pipelined max(9.2, 13.4) == 13.4")

	# Healthy RTX 4060 High pass evaluation (CPU 8.5ms, GPU 13.5ms -> pass, NOT 22.0ms fail!)
	var healthy_cpu: Dictionary = {"status": "ok", "count": 120, "p50": 6.8, "p95": 8.5, "p99": 9.8, "max": 11.2}
	var healthy_gpu: Dictionary = {"status": "ok", "count": 120, "p50": 11.4, "p95": 13.5, "p99": 17.5, "max": 19.2}
	var healthy_passes: Dictionary = {
		"main_scene_depth": 4.2,
		"shadows_local_lights": 1.9,
		"gi_ssao_ssil": 2.2,
		"water_transparency_particles": 1.5,
		"reflections_atmosphere": 1.4,
		"aa_tonemapping_ui": 1.5,
	}
	var healthy_geom: Dictionary = {
		"surface_patch_triangles": 52000,
		"horizon_triangles": 118000,
		"draw_calls": 1120,
		"active_triangles": 1250000,
	}
	var ev_pass: Dictionary = PassBudgetModelScript.evaluate_frame_budgets(
		"High", healthy_cpu, healthy_gpu, healthy_passes, healthy_geom, {"count_over_33ms": 0, "count_over_50ms": 0},
		{"hardware_gpu_verified": true}
	)
	_check(str(ev_pass["pass_verdict"]) == "pass", "Healthy RTX 4060 High evaluates to pass (got %s)" % str(ev_pass["pass_verdict"]))
	_check(is_equal_approx(float((ev_pass["effective_frame"] as Dictionary)["p95_ms"]), 13.5), "Effective P95 == max(8.5, 13.5) == 13.5")
	_check(is_equal_approx(float(ev_pass["measured_active_passes_sum_ms"]), 12.7), "Active pass sum == 12.7 ms")
	_check(is_equal_approx(float(ev_pass["remaining_headroom_ms"]), 3.97), "Remaining headroom == 3.97 ms")

	# Inject CPU+GPU summation bug -> MUST fail!
	var ev_sum_bug: Dictionary = PassBudgetModelScript.evaluate_frame_budgets(
		"High", healthy_cpu, healthy_gpu, healthy_passes, healthy_geom, {"count_over_33ms": 0, "count_over_50ms": 0},
		{"hardware_gpu_verified": true, "reported_total_p95_ms": 22.0}
	)
	_check(str(ev_sum_bug["pass_verdict"]) == "fail", "Reported CPU+GPU summed total MUST fail verdict")
	_check((ev_sum_bug["failures"] as Array).has("cpu_gpu_summation_bug_detected"), "Failure explicitly flags cpu_gpu_summation_bug_detected")

	# Headless unknown GPU -> honest cpu_only verdict (never false GPU pass)
	var unknown_gpu: Dictionary = {"status": "unknown", "count": 0, "unknown_count": 120, "p50": null, "p95": null, "p99": null, "max": null}
	var ev_headless: Dictionary = PassBudgetModelScript.evaluate_frame_budgets(
		"High", healthy_cpu, unknown_gpu, {}, healthy_geom, {"count_over_33ms": 0, "count_over_50ms": 0},
		{"hardware_gpu_verified": false}
	)
	_check(str(ev_headless["pass_verdict"]) == "pass_cpu_only_gpu_unverified", "Headless unknown GPU honestly reports pass_cpu_only_gpu_unverified")

	# Main thread _process P95 > 10.0 ms -> fail
	var slow_cpu: Dictionary = {"status": "ok", "count": 120, "p50": 8.0, "p95": 11.4, "p99": 14.0, "max": 15.0}
	var ev_slow_cpu: Dictionary = PassBudgetModelScript.evaluate_frame_budgets(
		"High", slow_cpu, healthy_gpu, healthy_passes, healthy_geom, {}, {"hardware_gpu_verified": true}
	)
	_check(str(ev_slow_cpu["pass_verdict"]) == "fail" and not bool((ev_slow_cpu["checks"] as Dictionary)["cpu_process_p95_ok"]), "CPU _process P95 11.4ms > 10.0ms fails High budget")

	# Single pass overrun within total budget -> warn
	var hot_gi_passes: Dictionary = healthy_passes.duplicate()
	hot_gi_passes["gi_ssao_ssil"] = 3.1
	var ev_warn: Dictionary = PassBudgetModelScript.evaluate_frame_budgets(
		"High", healthy_cpu, healthy_gpu, hot_gi_passes, healthy_geom, {}, {"hardware_gpu_verified": true}
	)
	_check(str(ev_warn["pass_verdict"]) == "warn" and (ev_warn["pass_overruns"] as Array).has("gi_ssao_ssil"), "GI pass 3.1ms > 2.3ms triggers warn and lists gi_ssao_ssil overrun")

	# SurfacePatch > 56,000 & Horizon > 120,000 -> fail
	var over_geom: Dictionary = healthy_geom.duplicate()
	over_geom["surface_patch_triangles"] = 58500
	over_geom["horizon_triangles"] = 135000
	var ev_geom_fail: Dictionary = PassBudgetModelScript.evaluate_frame_budgets(
		"High", healthy_cpu, healthy_gpu, healthy_passes, over_geom, {}, {"hardware_gpu_verified": true}
	)
	_check(str(ev_geom_fail["pass_verdict"]) == "fail", "Exceeding 56,000 SurfacePatch or 120,000 Horizon baseline fails High verdict")
	_check(not bool((ev_geom_fail["checks"] as Dictionary)["surface_patch_ok"]), "surface_patch_ok == false at 58,500 tris")
	_check(not bool((ev_geom_fail["checks"] as Dictionary)["horizon_ok"]), "horizon_ok == false at 135,000 tris")


# ============================================================================
# 4. Continuous Frame-Spike Attribution (>33ms & >50ms)
# ============================================================================

func _test_4_spike_attribution_and_ring_buffer() -> void:
	var attr: SpikeAttributorScript = SpikeAttributorScript.new(120, 32)
	for f: int in range(113):
		var c_ms: float = 6.0 + float(f % 4) * 0.6
		var g_ms: float = 11.5 + float(f % 5) * 0.5
		var sp: Dictionary = attr.record_frame(f, c_ms, g_ms, {}, {"quality_tier": "High"}, c_ms)
		if not sp.is_empty():
			_check(false, "Nominal frame %d unexpectedly logged spike" % f)

	# 7 targeted spikes covering every canonical subsystem across >33ms and >50ms
	var s1: Dictionary = attr.record_frame(113, 36.5, 13.0, {"terrain_chunk_upload": 24.0, "asset_hydration": 2.0})
	var s2: Dictionary = attr.record_frame(114, 41.2, 13.5, {"surface_patch_ms": 28.5, "terrain_commit_ms": 3.0})
	var s3: Dictionary = attr.record_frame(115, 54.8, 14.0, {"io_load_ms": 42.0})
	var s4: Dictionary = attr.record_frame(116, 35.4, 13.2, {"society_schedules_ms": 21.0})
	var s5: Dictionary = attr.record_frame(117, 58.1, 14.5, {"hydro_mill_ms": 44.5})
	var s6: Dictionary = attr.record_frame(118, 7.5, 47.0, {"shader_gi_update": 35.0})
	var s7: Dictionary = attr.record_frame(119, 62.0, 12.5, {"terrain_chunk_upload": 3.0})

	_check(str(s1.get("primary_subsystem", "")) == "terrain_chunk_upload" and str(s1.get("severity", "")) == "over_33ms", "Spike 1 attributed to terrain_chunk_upload (>33ms)")
	_check(str(s2.get("primary_subsystem", "")) == "surface_patch_build" and str(s2.get("severity", "")) == "over_33ms", "Spike 2 attributed to surface_patch_build via alias (>33ms)")
	_check(str(s3.get("primary_subsystem", "")) == "asset_hydration" and str(s3.get("severity", "")) == "over_50ms", "Spike 3 attributed to asset_hydration (>50ms)")
	_check(str(s4.get("primary_subsystem", "")) == "npc_crowd_lod" and str(s4.get("severity", "")) == "over_33ms", "Spike 4 attributed to npc_crowd_lod (>33ms)")
	_check(str(s5.get("primary_subsystem", "")) == "fluid_fracture_sync" and str(s5.get("severity", "")) == "over_50ms", "Spike 5 attributed to fluid_fracture_sync (>50ms)")
	_check(str(s6.get("primary_subsystem", "")) == "shader_gi_update" and str(s6.get("bottleneck_domain", "")) == "gpu", "Spike 6 GPU spike attributed to shader_gi_update (gpu domain)")
	_check(str(s7.get("primary_subsystem", "")) == "unhandled_external_stall" and str(s7.get("severity", "")) == "over_50ms", "Spike 7 unaccounted stall attributed to unhandled_external_stall (>50ms)")

	var summary: Dictionary = attr.get_spike_summary()
	_check(int(summary["frames_observed"]) == 120, "Observed 120 frames")
	_check(int(summary["count_over_33ms"]) == 7, "Total >33ms spikes == 7 (got %d)" % int(summary["count_over_33ms"]))
	_check(int(summary["count_over_50ms"]) == 3, "Total >50ms spikes == 3 (got %d)" % int(summary["count_over_50ms"]))
	_check(int(summary["gpu_spikes_over_33ms"]) == 1 and int(summary["cpu_spikes_over_33ms"]) == 6, "Separate CPU (6) vs GPU (1) spike counts preserved")

	var by_sub: Dictionary = summary["subsystem_attribution"] as Dictionary
	for sub: String in SpikeAttributorScript.CANONICAL_SUBSYSTEMS:
		_check(int((by_sub[sub] as Dictionary)["over_33ms"]) == 1, "Canonical subsystem '%s' counted exactly 1 spike" % sub)

	var worst: Dictionary = summary["worst_spike"] as Dictionary
	_check(str(worst["primary_subsystem"]) == "unhandled_external_stall" and is_equal_approx(float(worst["effective_frame_ms"]), 62.0), "Worst spike == unhandled_external_stall at 62.0ms")

	# Separate CPU & GPU P50/P95/P99 math check:
	# 6/120 = 5.0% CPU spikes -> CPU P95 stays at nominal 114th sample while CPU P99 jumps > 50ms;
	# 1/120 = 0.83% GPU spike -> GPU P95 & P99 stay < 15ms while GPU max == 47.0ms.
	var cpu_st: Dictionary = attr.get_cpu_stats()
	var gpu_st: Dictionary = attr.get_gpu_stats()
	_check(float(cpu_st["p50"]) < float(gpu_st["p50"]), "Separate CPU P50 (%.2f) < GPU P50 (%.2f)" % [float(cpu_st["p50"]), float(gpu_st["p50"])])
	_check(float(cpu_st["p99"]) > 50.0 and float(gpu_st["p95"]) < 20.0 and float(gpu_st["p99"]) < 20.0, "CPU P99 reflects CPU spikes while GPU P95/P99 stay isolated (cpu_p99=%.2f, gpu_p95=%.2f, gpu_p99=%.2f)" % [float(cpu_st["p99"]), float(gpu_st["p95"]), float(gpu_st["p99"])])
	_check(is_equal_approx(float(gpu_st["max"]), 47.0), "GPU max isolated at 47.0ms (not polluted by 62.0ms CPU spike)")
	# Verify >5% CPU spike rate pushes CPU P95 > 33ms while GPU P95 stays < 15ms
	var p95_attr: SpikeAttributorScript = SpikeAttributorScript.new(100, 32)
	for pf: int in range(100):
		var is_cpu_hit: bool = pf >= 92
		p95_attr.record_frame(pf, 38.0 if is_cpu_hit else 7.2, 13.0, {"terrain_chunk_upload": 30.0} if is_cpu_hit else {})
	_check(float(p95_attr.get_cpu_stats()["p95"]) >= 38.0 and float(p95_attr.get_gpu_stats()["p95"]) <= 13.5, "8pct CPU spikes push CPU P95 >= 38ms while GPU P95 stays <= 13.5ms")

	# Rolling ring buffer determinism past capacity
	var ring_small: SpikeAttributorScript = SpikeAttributorScript.new(16, 8)
	for i: int in range(25):
		ring_small.record_frame(i, 40.0 + float(i), "unknown", {"terrain_chunk_upload": 35.0})
	var rlog: Array[Dictionary] = ring_small.get_spike_log()
	_check(rlog.size() == 8, "Spike log caps deterministically at capacity 8")
	_check(int(rlog[0]["frame_index"]) == 17 and int(rlog[7]["frame_index"]) == 24, "Rolling spike ring preserves chronological oldest->newest order (17..24)")


# ============================================================================
# 5. SeedRefinementScheduler Budget, Priority, Throttling & Determinism
# ============================================================================

func _test_5_scheduler_budget_priority_throttle_and_determinism() -> void:
	var sched: RefinementSchedulerScript = RefinementSchedulerScript.new()
	sched.configure({
		"enabled": true,
		"quality_tier": "high",
		"revision": 0,
		"tile_tri_budget": 48000,
		"total_tri_budget": 250000,
		"frame_cpu_budget_ms": 1.0,
		"candidate_cost_ms": 0.45,
	})

	# Priority ordering on candidate window:
	# Focus at (16, 10, 16) looking +X -> tile (0,0) underfoot (near-player), (1,0) visible foreground, (-1,0) behind (background prewarm)
	var cam_xf := Transform3D(Basis.IDENTITY, Vector3(16.0, 11.6, 16.0)).looking_at(Vector3(64.0, 10.0, 16.0), Vector3.UP)
	sched.request_visual_focus(cam_xf, 72.0, Vector2i(1920, 1080))
	var resident: Dictionary = {
		"0,0": {"triangle_count": 300, "refined": false, "revision": 0, "quality_tier": "High", "lod": 1},
		"1,0": {"triangle_count": 300, "refined": false, "revision": 0, "quality_tier": "High", "lod": 1},
		"-1,0": {"triangle_count": 300, "refined": false, "revision": 0, "quality_tier": "High", "lod": 1},
		"2,0": {"triangle_count": 300, "refined": false, "revision": 0, "quality_tier": "High", "lod": 1},
	}
	sched.sync_candidate_window(resident, {}, true, 1200, 0)

	# Begin strict 1.0 ms frame CPU budget
	sched.begin_frame_budget(1.0)
	var pick1: Dictionary = sched.pick_next_candidate(resident, {})
	_check(bool(pick1.get("ok", false)) and str(pick1["key"]) == "0,0", "Priority 0 picks near-player underfoot tile (0,0) first (got %s)" % str(pick1.get("key", "")))
	_check(int(pick1["priority_class"]) == RefinementSchedulerScript.PRIORITY_NEAR_PLAYER_INTERACTION, "Underfoot tile classified as PRIORITY_NEAR_PLAYER_INTERACTION")
	sched.consume_frame_budget(0.45, int(pick1["priority_class"]))
	sched.record_attempt_result("0,0", {"status": "refined", "old_tile_tris": 300, "output_tris": 1200, "budget_tris": 4000})

	var pick2: Dictionary = sched.pick_next_candidate(resident, {})
	_check(bool(pick2.get("ok", false)) and str(pick2["key"]) == "1,0", "Priority 1 picks visible forward tile (1,0) ahead of behind-camera (-1,0) (got %s)" % str(pick2.get("key", "")))
	sched.consume_frame_budget(0.45, int(pick2["priority_class"]))
	sched.record_attempt_result("1,0", {"status": "refined", "old_tile_tris": 300, "output_tris": 1200, "budget_tris": 4000})

	# Remaining frame budget is 0.10 ms < 0.45 ms cost -> MUST defer next pick!
	var pick3: Dictionary = sched.pick_next_candidate(resident, {})
	_check(not bool(pick3.get("ok", true)) and str(pick3.get("deferred_reason", "")) == "frame_cpu_budget_exhausted", "Scheduler enforces per-frame CPU budget and defers when exhausted")

	# Generalized priority task queue ordering & budget cap
	sched.begin_frame_budget(0.80)
	sched.enqueue_streaming_task({"id": "bg_prewarm", "priority_class": RefinementSchedulerScript.PRIORITY_BACKGROUND_PREWARM, "score": 999.0, "estimated_ms": 0.30})
	sched.enqueue_streaming_task({"id": "fg_prop", "priority_class": RefinementSchedulerScript.PRIORITY_VISIBLE_FOREGROUND, "score": 50.0, "estimated_ms": 0.40})
	sched.enqueue_streaming_task({"id": "near_interact", "priority_class": RefinementSchedulerScript.PRIORITY_NEAR_PLAYER_INTERACTION, "score": 10.0, "estimated_ms": 0.35})
	var dispatched: Array[Dictionary] = sched.dequeue_streaming_tasks_within_budget(10)
	_check(dispatched.size() == 2, "0.80 ms budget dispatches 2 tasks (0.35 + 0.40 = 0.75 ms) and defers 3rd (got %d)" % dispatched.size())
	_check(str(dispatched[0]["id"]) == "near_interact", "Near-player interaction runs BEFORE higher-score foreground/prewarm tasks")
	_check(str(dispatched[1]["id"]) == "fg_prop", "Visible foreground runs BEFORE higher-score background prewarm")
	_check(sched.get_governor().get_queued_task_count() == 1, "Background prewarm task remains cleanly queued for next frame")

	# Adaptive load throttling & hysteresis recovery
	var th_soft: Dictionary = sched.report_frame_load(8.5, 14.0)
	_check(str(th_soft["throttle_name"]) == "soft", "Elevated CPU 8.5ms (>78%% of 10ms) engages soft throttle (got %s)" % str(th_soft["throttle_name"]))
	_check(not bool(th_soft["allow_background_prewarm"]) and bool(th_soft["allow_visible_foreground"]), "Soft throttle pauses background prewarm while keeping foreground active")

	var th_hard: Dictionary = sched.report_frame_load(38.0, 14.0)
	_check(str(th_hard["throttle_name"]) == "hard", "Spike >33ms engages hard throttle (got %s)" % str(th_hard["throttle_name"]))
	_check(bool(th_hard["allow_near_player"]) and not bool(th_hard["allow_visible_foreground"]) and not bool(th_hard["allow_background_prewarm"]), "Hard throttle preserves near-player interaction only")

	# Verify hysteresis prevents 1-frame oscillation
	var th_rec1: Dictionary = sched.report_frame_load(5.5, 11.0)
	_check(str(th_rec1["throttle_name"]) == "hard", "Single healthy frame holds hard throttle via hysteresis")
	for _h: int in range(StreamingGovernorScript.RECOVERY_HYSTERESIS_FRAMES):
		sched.report_frame_load(5.5, 11.0)
	_check(str(sched.get_adaptive_throttle_state()["throttle_name"]) == "soft", "Hysteresis steps hard -> soft cleanly")
	for _h2: int in range(StreamingGovernorScript.RECOVERY_HYSTERESIS_FRAMES):
		sched.report_frame_load(5.5, 11.0)
	_check(str(sched.get_adaptive_throttle_state()["throttle_name"]) == "none", "Hysteresis recovers soft -> none cleanly")

	# Native ResourceLoader.load_threaded_request bounded hydration test
	var hyd_req: Dictionary = sched.request_threaded_asset_hydration(
		"res://scripts/seed_quality_profile.gd",
		"Script",
		RefinementSchedulerScript.PRIORITY_NEAR_PLAYER_INTERACTION
	)
	_check(bool(hyd_req.get("ok", false)), "Threaded asset hydration request accepted via ResourceLoader")
	var loaded_ok: bool = false
	for _p: int in range(20):
		var poll_res: Dictionary = sched.poll_threaded_asset_hydration(2)
		if not (poll_res["completed"] as Array).is_empty():
			loaded_ok = true
			break
		OS.delay_msec(2)
	_check(loaded_ok, "Threaded asset hydration completed cleanly")

	# Strict Determinism Invariance across all 4 quality tiers AND hard throttling!
	_verify_world_determinism_across_tiers_and_throttle(sched)
	sched.clear()


func _verify_world_determinism_across_tiers_and_throttle(sched: RefinementSchedulerScript) -> void:
	var has_rust_wg: bool = ClassDB.class_exists(&"SeedWorldGenNode")
	var has_rust_rt: bool = ClassDB.class_exists(&"SeedRuntimeNode")
	_check(has_rust_wg and has_rust_rt, "Compiled Rust SeedWorldGenNode & SeedRuntimeNode available for live determinism proof")

	var v5_json: String = FileAccess.get_file_as_string(RELIEF_V5_PATH)
	var comp_json: String = FileAccess.get_file_as_string(COMPOSITION_V6_PATH)
	var probes: Dictionary = {}
	var scenarios: Array[Array] = [
		["low", false],
		["medium", false],
		["high", false],
		["ultra", false],
		["high_throttled", true],
	]

	for sc: Array in scenarios:
		var label: String = str(sc[0])
		var force_hard_throttle: bool = bool(sc[1])
		var tier_arg: String = "high" if force_hard_throttle else label
		sched.set_quality_tier(tier_arg)
		if force_hard_throttle:
			sched.report_frame_load(45.0, 16.0)
			_check(str(sched.get_adaptive_throttle_state()["throttle_name"]) == "hard", "Determinism probe '%s' ran under hard throttle" % label)

		var heights: Array[float] = []
		var col_digests: Array[String] = []
		var placement_seeds: Array[String] = []
		var sim_tick: int = 0
		var save_checksum: String = ""

		if has_rust_wg and not v5_json.is_empty() and not comp_json.is_empty():
			var wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
			root.add_child(wg)
			wg.call("configure_relief_v5", TEST_WORLD_SEED, v5_json, {"worker_threads": 2})
			var comp_pkt: Dictionary = wg.call("build_composition_packet", comp_json, TEST_WORLD_SEED) as Dictionary
			placement_seeds.append(str(comp_pkt.get("packet_hash", "")))
			var tile_pkt: Dictionary = wg.call("build_relief_tile_sync", -10, -15, 1) as Dictionary
			col_digests.append(str(tile_pkt.get("digest", "")))
			var col_tris: PackedVector3Array = tile_pkt.get("collider_tris", PackedVector3Array()) as PackedVector3Array
			if col_tris.size() >= 3:
				heights.append(snappedf(col_tris[0].y, 0.0001))
				heights.append(snappedf(col_tris[col_tris.size() / 2].y, 0.0001))
				heights.append(snappedf(col_tris[col_tris.size() - 1].y, 0.0001))
			root.remove_child(wg)
			wg.free()

		if has_rust_rt:
			var rt: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
			root.add_child(rt)
			if rt.has_method("boot_world"):
				rt.call("boot_world", TEST_WORLD_SEED)
			elif rt.has_method("reset_world"):
				rt.call("reset_world", TEST_WORLD_SEED)
			if rt.has_method("step_ticks"):
				rt.call("step_ticks", 5)
			elif rt.has_method("step_ms"):
				for _t: int in range(5):
					rt.call("step_ms", 50)
			if rt.has_method("get_tick"):
				sim_tick = int(rt.call("get_tick"))
			if rt.has_method("get_world_state_json"):
				save_checksum = StreamingGovernorScript._sha256_canonical(str(rt.call("get_world_state_json")))
			elif rt.has_method("snapshot_json"):
				save_checksum = StreamingGovernorScript._sha256_canonical(str(rt.call("snapshot_json")))
			root.remove_child(rt)
			rt.free()

		probes[label] = {
			"terrain_heights": heights,
			"collision_mesh_digests": col_digests,
			"placement_seeds": placement_seeds,
			"simulation_tick": sim_tick,
			"save_checksum": save_checksum,
		}

	var inv_check: Dictionary = RefinementSchedulerScript.verify_determinism_invariance(probes)
	_check(bool(inv_check["ok"]), "100%% world/collision/placement/sim/save determinism preserved across Low/Medium/High/Ultra & hard throttling (mismatches=%s)" % str(inv_check["mismatches"]))
	_check((inv_check["digests"] as Dictionary).size() == 5, "Verified determinism digests across all 5 tier/throttle scenarios")


# ============================================================================
# 6. PerfCapture Structured JSON Receipts (RTX 4060, macOS Metal, Headless)
# ============================================================================

func _test_6_perf_capture_receipts_and_scene_stats() -> void:
	# Build a temporary scene subtree with MultiMesh + visibility_range nodes
	var stage := Node3D.new()
	stage.name = "M4_02_TempStage"
	root.add_child(stage)

	var mmi := MultiMeshInstance3D.new()
	mmi.name = "TempTreesMultiMesh"
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = BoxMesh.new()
	mm.instance_count = 16
	mm.visible_instance_count = 12
	mmi.multimesh = mm
	mmi.visibility_range_end = 220.0
	mmi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
	stage.add_child(mmi)

	var prop_mi := MeshInstance3D.new()
	prop_mi.name = "TempPropMesh"
	prop_mi.mesh = BoxMesh.new()
	prop_mi.visibility_range_end = 150.0
	stage.add_child(prop_mi)

	var perf: Node = PerfCaptureScript.new() as Node
	root.add_child(perf)

	# 6a. Windows RTX 4060 Vulkan 1080p High receipt (continuous session + JSON file export)
	var rtx_trace: Array[Dictionary] = []
	for i: int in range(34):
		var is_spike: bool = (i == 20)
		rtx_trace.append({
			"cpu_frame_ms": 36.2 if is_spike else 7.4,
			"process_ms": 34.8 if is_spike else 7.1,
			"gpu_frame_ms": 13.4,
			"sim_ms": 1.8,
			"net_ms": 0.0,
			"subsystems_ms": {"surface_patch_build": 26.5} if is_spike else {},
			"pass_timings_ms": {
				"main_scene_depth": 4.3,
				"shadows_local_lights": 1.9,
				"gi_ssao_ssil": 2.2,
				"water_transparency_particles": 1.5,
				"reflections_atmosphere": 1.4,
				"aa_tonemapping_ui": 1.5,
			},
		})
	var rtx_receipt: Dictionary = perf.call(
		"capture",
		"res://scenes/seed_world_main.tscn",
		{
			"quality_tier": "High",
			"gpu_timestamps_available": true,
			"host_measured": true,
			"hardware_gpu_verified": true,
			"viewport_width": 1920,
			"viewport_height": 1080,
			"scaling_3d_scale": 1.0,
			"scene_root": stage,
			"device_overrides": {
				"os_name": "Windows",
				"gpu_device": "NVIDIA GeForce RTX 4060",
				"gpu_vendor": "NVIDIA",
				"graphics_api": "vulkan",
				"rendering_method": "forward_plus",
				"is_headless": false,
				"has_rendering_device": true,
			},
			"render_stats_overrides": {
				"draw_calls": 980,
				"primitives": 1180000,
				"vram_used_mb": 2640.5,
			},
			"geometry_stats": {
				"surface_patch_triangles": 54000,
				"horizon_triangles": 119000,
			},
			"frame_trace": rtx_trace,
		},
		"freeport_rtx4060_tour",
		4,
		30
	)
	var rtx_val: Dictionary = PerfCaptureScript.validate_receipt(rtx_receipt)
	_check(bool(rtx_val["ok"]), "RTX 4060 receipt passes schema & non-summation validation (errors=%s)" % str(rtx_val["errors"]))
	_check(str((rtx_receipt["device"] as Dictionary)["platform_class"]) == "windows_desktop", "RTX 4060 receipt identifies windows_desktop")
	_check(bool((rtx_receipt["device"] as Dictionary)["rtx_4060_class_match"]), "RTX 4060 receipt identifies RTX 4060 adapter")
	_check(int(((rtx_receipt["render_stats"] as Dictionary)["multimesh"] as Dictionary)["visible_instances"]) == 12, "Receipt captures live MultiMesh visible instance stats")
	_check(int(((rtx_receipt["render_stats"] as Dictionary)["visibility_range"] as Dictionary)["configured_nodes"]) == 2, "Receipt captures live visibility_range node stats")
	_check(int((rtx_receipt["spikes"] as Dictionary)["count_over_33ms"]) == 1, "RTX 4060 receipt captured 1 >33ms spike")
	_check(str((((rtx_receipt["spikes"] as Dictionary)["spike_log"] as Array)[0] as Dictionary)["primary_subsystem"]) == "surface_patch_build", "RTX 4060 receipt spike attributed to surface_patch_build")
	_check(is_equal_approx(float((rtx_receipt["effective_frame"] as Dictionary)["p95_ms"]), 13.4), "RTX 4060 receipt effective P95 == 13.4 (strictly separate CPU/GPU)")

	# Export to JSON file, parse back, and remove temp artifact cleanly
	var tmp_path: String = "user://m4_02_test_receipt.json"
	var exp_res: Dictionary = perf.call("export_receipt_json", tmp_path, rtx_receipt, true)
	_check(bool(exp_res["ok"]) and bool(exp_res["wrote_file"]), "PerfCapture.export_receipt_json wrote JSON receipt cleanly")
	var parsed_back: Variant = JSON.parse_string(FileAccess.get_file_as_string(tmp_path))
	_check(parsed_back is Dictionary and str((parsed_back as Dictionary).get("receipt_schema", "")) == PerfCaptureScript.RECEIPT_SCHEMA_VERSION, "Exported JSON receipt parses back cleanly")
	var abs_tmp: String = ProjectSettings.globalize_path(tmp_path)
	if FileAccess.file_exists(abs_tmp):
		DirAccess.remove_absolute(abs_tmp)

	# 6b. macOS Metal 1080p High FSR2-scaled receipt
	var metal_receipt: Dictionary = perf.call(
		"capture",
		"res://scenes/seed_world_main.tscn",
		{
			"quality_tier": "High",
			"gpu_timestamps_available": true,
			"gpu_frame_ms": 12.1,
			"host_measured": true,
			"hardware_gpu_verified": true,
			"viewport_width": 1920,
			"viewport_height": 1080,
			"scaling_3d_scale": 0.75,
			"device_overrides": {
				"os_name": "macOS",
				"gpu_device": "Apple M5 Pro",
				"gpu_vendor": "Apple",
				"graphics_api": "metal",
				"rendering_method": "forward_plus",
				"is_headless": false,
				"has_rendering_device": true,
			},
		},
		"freeport_macos_metal_tour",
		2,
		12
	)
	var metal_val: Dictionary = PerfCaptureScript.validate_receipt(metal_receipt)
	_check(bool(metal_val["ok"]), "macOS Metal receipt passes validation (errors=%s)" % str(metal_val["errors"]))
	_check(str((metal_receipt["device"] as Dictionary)["platform_class"]) == "macos_metal", "macOS Metal receipt identifies macos_metal")
	var m_res: Dictionary = metal_receipt["resolution"] as Dictionary
	_check(m_res["viewport_resolution"] == [1920, 1080] and m_res["internal_resolution"] == [1440, 810], "macOS Metal receipt records viewport [1920,1080] vs internal [1440,810]")
	_check(str(m_res["scaling_mode"]) == "FSR2" and not bool(m_res["double_temporal_aa"]), "Scaled High resolves FSR2 with zero double temporal AA")

	# 6c. Live headless capture (GPU unavailable -> unknown, honest verdict)
	var headless_receipt: Dictionary = perf.call(
		"capture",
		"res://scenes/seed_world_main.tscn",
		{
			"quality_tier": "high",
			"gpu_timestamps_available": false,
			"host_measured": false,
		},
		"headless_smoke",
		2,
		10
	)
	var hl_val: Dictionary = PerfCaptureScript.validate_receipt(headless_receipt)
	_check(bool(hl_val["ok"]), "Headless receipt passes validation (errors=%s)" % str(hl_val["errors"]))
	_check(str(((headless_receipt["gpu"] as Dictionary)["frame_ms"] as Dictionary)["status"]) == "unknown", "Headless receipt keeps GPU status == unknown")
	_check(not bool((headless_receipt["gpu"] as Dictionary)["verified"]), "Headless receipt marks gpu.verified == false")
	_check(str(headless_receipt["pass_verdict"]) == "pass_cpu_only_gpu_unverified", "Headless receipt emits honest pass_cpu_only_gpu_unverified verdict (got %s)" % str(headless_receipt["pass_verdict"]))

	# Teardown all capture & stage nodes cleanly
	perf.call("cleanup")
	root.remove_child(perf)
	perf.free()

	mmi.multimesh = null
	prop_mi.mesh = null
	root.remove_child(stage)
	stage.free()


# ============================================================================
# 7. Zero Orphan Node & Zero Attributable RID Leak Verification
# ============================================================================

func _test_7_verify_zero_leaks_and_finish() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_render_objects: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
	var orphan_delta: int = final_orphans - _baseline_orphans
	var render_obj_delta: int = final_render_objects - _baseline_render_objects

	_check(orphan_delta == 0, "Zero orphan node leaks after teardown (delta=%d)" % orphan_delta)
	_check(render_obj_delta == 0, "Zero attributable render object/RID leaks after teardown (delta=%d)" % render_obj_delta)

	if _failures.is_empty():
		print("PASS headless_m4_02_performance %d checks (orphan_delta=%d, render_obj_delta=%d)" % [_checks, orphan_delta, render_obj_delta])
		quit(0)
	else:
		printerr("FAIL headless_m4_02_performance %d/%d checks failed" % [_failures.size(), _checks])
		quit(1)

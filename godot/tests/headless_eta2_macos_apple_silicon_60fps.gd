extends SceneTree

## ORCH-ETA-2 Headless Regression Gate (`headless_eta2_macos_apple_silicon_60fps.gd`).
##
## Strictly executes under:
##   godot --headless --path godot --script res://tests/headless_eta2_macos_apple_silicon_60fps.gd
##
## Verifies:
## 1. Native macOS Metal driver & warm shader/pipeline cache settings in `project.godot`
##    while preserving Windows Vulkan settings 100% intact.
## 2. SunshineClouds2 GLSL compute shader compilation + zero Metal `image2DMS` MSAA hazard
##    across all macOS Apple Silicon tiers (`msaa_3d == 0`).
## 3. Retina `3024x1964` (Apple M5 Pro MacBook Pro) -> ~1080p-equivalent internal 3D viewport
##    scaling (`scale` in `[0.58, 0.68]`, `1600..1920 x 1040..1248`, >= 2.5x fill reduction,
##    `METALFX_SPATIAL` preferred, 2D UI 100% native Retina, zero double temporal AA) verified
##    both statically via `SeedQualityProfile` and live on a `SubViewport` via `DesktopMain`.
## 4. Apple Silicon TBDR 60 FPS quality profile & pass-budget model (`< 14.5 ms` P95 target,
##    active GPU passes `11.40 ms < 14.5 ms`, >= 5.0 ms headroom inside 16.67 ms) + `PerfCapture`
##    macOS Metal Retina receipt validation.
## 5. Zero Windows RTX 4060 `Low/Medium/High/Ultra` profile, pass-budget, AA, or HiDPI FSR2 regression.
## 6. `DesktopMain` `--perf-overlay` / `--benchmark` / `--platform-profile` CLI wiring, live
##    benchmark session teardown, `scripts/run-mac-playable.sh` contract, copy hygiene, and
##    strict `orphan_delta == 0` and `root_delta == 0`.

const QualityProfileScript = preload("res://scripts/seed_quality_profile.gd")
const PassBudgetModelScript = preload("res://scripts/performance/pass_budget_model.gd")
const PerfCaptureScript = preload("res://scripts/perf_capture.gd")
const DesktopMainScene = preload("res://scenes/desktop_main.tscn")

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_eta2_macos_apple_silicon_60fps: " + msg)


func _approx(a: float, b: float, eps: float = 0.01) -> bool:
	return absf(a - b) <= eps


func _contains_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
			return true
	return false


func _run() -> void:
	await process_frame
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_before: int = root.get_child_count()

	_check(DisplayServer.get_name().to_lower() == "headless", "Strictly headless execution (got '%s')" % DisplayServer.get_name())

	_test_1_project_metal_and_hygiene()
	_test_2_retina_3d_scaling_plan_and_live_viewport()
	_test_3_macos_tbdr_profile_and_pass_budget()
	_test_4_zero_windows_rtx4060_regression()
	_test_5_perf_capture_macos_retina_receipt()
	_test_6_desktop_main_cli_benchmark_and_launcher()

	await process_frame
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - orphans_before
	var root_delta: int = root.get_child_count() - root_before
	_check(orphan_delta == 0, "Zero orphan node leaks after teardown (delta=%d)" % orphan_delta)
	_check(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_eta2_macos_apple_silicon_60fps checks=%d orphan_delta=%d root_delta=%d" % [_checks, orphan_delta, root_delta])
		quit(0)
	else:
		printerr("FAIL headless_eta2_macos_apple_silicon_60fps passed=%d failed=%d orphan_delta=%d" % [_checks - _failures.size(), _failures.size(), orphan_delta])
		quit(1)


func _test_1_project_metal_and_hygiene() -> void:
	# 1a. Native Metal backend on macOS, Vulkan preserved on Windows, HiDPI enabled for crisp 2D UI
	_check(str(ProjectSettings.get_setting("rendering/rendering_device/driver.macos", "")) == "metal", "project.godot rendering_device/driver.macos == metal")
	_check(str(ProjectSettings.get_setting("rendering/rendering_device/driver.windows", "")) == "vulkan", "project.godot rendering_device/driver.windows == vulkan preserved")
	_check(bool(ProjectSettings.get_setting("display/window/dpi/allow_hidpi", false)), "project.godot display/window/dpi/allow_hidpi == true for native Retina 2D UI")
	_check(int(ProjectSettings.get_setting("rendering/anti_aliasing/quality/msaa_3d", -1)) == 0, "project.godot msaa_3d == 0 (TBDR + Metal SunshineClouds2 safe)")
	_check(bool(ProjectSettings.get_setting("rendering/rendering_device/pipeline_cache/enable", false)), "project.godot pipeline_cache enabled for warm Metal PSOs")
	_check(bool(ProjectSettings.get_setting("rendering/shader_compiler/shader_cache/enabled", false)), "project.godot shader_cache enabled for fast cold boot")
	_check(bool(ProjectSettings.get_setting("rendering/environment/ssao/half_size", false)), "project.godot SSAO half_size enabled for TBDR")
	_check(bool(ProjectSettings.get_setting("rendering/environment/ssil/half_size", false)), "project.godot SSIL half_size enabled for TBDR")

	# 1b. SunshineClouds2 GLSL compute shaders compile cleanly (CPU SPIR-V validation)
	var sc_val: Dictionary = SeedSunshineCloudsBridge.validate_addon_shaders()
	_check(bool(sc_val.get("ok", false)) and int(sc_val.get("compiled", 0)) == 6, "All 6 SunshineClouds2 GLSL shaders compile cleanly (%s)" % str(sc_val))

	# 1c. Copy hygiene across all ETA-2 owned files (zero spaced middot, zero emoji)
	var forbidden_middot: String = " " + String.chr(0x00B7) + " "
	var owned_files: Array[String] = [
		"res://project.godot",
		"res://scripts/seed_quality_profile.gd",
		"res://scripts/performance/pass_budget_model.gd",
		"res://scripts/perf_capture.gd",
		"res://scripts/desktop_main.gd",
		"res://tests/headless_eta2_macos_apple_silicon_60fps.gd",
	]
	for p: String in owned_files:
		_check(FileAccess.file_exists(p), "ETA-2 file exists: %s" % p)
		var txt: String = FileAccess.get_file_as_string(p)
		_check(not txt.contains(forbidden_middot), "Zero spaced middot in %s" % p)
		_check(not _contains_emoji(txt), "Zero Unicode emoji in %s" % p)


func _test_2_retina_3d_scaling_plan_and_live_viewport() -> void:
	# 2a. Apple M5 Pro 14-inch Retina (3024x1964) High plan
	var mfx_spatial: int = QualityProfileScript.get_metalfx_spatial_scaling_mode()
	var pref_mac_mode: int = QualityProfileScript.get_preferred_macos_scaling_mode()
	_check(mfx_spatial != int(Viewport.SCALING_3D_MODE_BILINEAR), "Godot 4.7 exposes Viewport.SCALING_3D_MODE_METALFX_SPATIAL (got %d)" % mfx_spatial)
	_check(pref_mac_mode == mfx_spatial, "Preferred macOS scaling mode selects METALFX_SPATIAL when available")

	var plan_m5: Dictionary = QualityProfileScript.compute_retina_3d_scaling_plan(
		Vector2i(3024, 1964),
		"High",
		{"platform_profile": "macos_apple_silicon"}
	)
	var sc_m5: float = float(plan_m5["scaling_3d_scale"])
	var eff_m5: Array = plan_m5["effective_3d_size"] as Array
	var eff_w: int = int(eff_m5[0])
	var eff_h: int = int(eff_m5[1])
	var fill_red: float = float(plan_m5["pixel_fill_reduction_ratio"])

	_check(bool(plan_m5["cap_active"]), "3024x1964 Retina High activates 3D scaling cap")
	_check(bool(plan_m5["ui_2d_native_retina"]), "3024x1964 Retina High keeps 2D UI 100%% native Retina")
	_check(sc_m5 >= 0.58 and sc_m5 <= 0.68, "3024x1964 Retina High scale in [0.58, 0.68] (got %.4f)" % sc_m5)
	_check(eff_w >= 1600 and eff_w <= 1920 and eff_h >= 1040 and eff_h <= 1248, "3024x1964 internal 3D size in [1600..1920]x[1040..1248] (got %dx%d)" % [eff_w, eff_h])
	_check(fill_red >= 2.50, "3024x1964 achieves >= 2.5x fill-rate reduction (got %.2fx)" % fill_red)
	_check(int(plan_m5["scaling_3d_mode"]) == pref_mac_mode, "3024x1964 uses preferred MetalFX Spatial scaling mode (got %s)" % str(plan_m5["scaling_3d_mode_name"]))

	# 2b. Additional Mac Retina & non-Retina resolutions
	var plan_16in: Dictionary = QualityProfileScript.compute_retina_3d_scaling_plan(Vector2i(3456, 2234), "High", {"platform_profile": "macos_apple_silicon"})
	var eff_16: Array = plan_16in["effective_3d_size"] as Array
	_check(bool(plan_16in["cap_active"]) and int(eff_16[0]) <= 1920 and int(eff_16[1]) <= 1248, "16-inch MBP 3456x2234 scales to ~1080p-equiv (got %s)" % str(eff_16))

	var plan_2560: Dictionary = QualityProfileScript.compute_retina_3d_scaling_plan(Vector2i(2560, 1440), "High", {"platform_profile": "macos_apple_silicon"})
	_check(bool(plan_2560["cap_active"]) and _approx(float(plan_2560["scaling_3d_scale"]), 0.75, 0.005), "2560x1440 scales cleanly to 1920x1080 (scale=%.4f)" % float(plan_2560["scaling_3d_scale"]))

	var plan_1080: Dictionary = QualityProfileScript.compute_retina_3d_scaling_plan(Vector2i(1920, 1080), "High", {"platform_profile": "macos_apple_silicon"})
	_check(not bool(plan_1080["cap_active"]) and _approx(float(plan_1080["scaling_3d_scale"]), 1.0, 0.001), "1920x1080 non-Retina stays 1.0x native")

	var plan_720: Dictionary = QualityProfileScript.compute_retina_3d_scaling_plan(Vector2i(1280, 720), "High", {"platform_profile": "macos_apple_silicon"})
	_check(not bool(plan_720["cap_active"]) and _approx(float(plan_720["scaling_3d_scale"]), 1.0, 0.001), "1280x720 non-Retina stays 1.0x native")

	var plan_tour: Dictionary = QualityProfileScript.compute_retina_3d_scaling_plan(Vector2i(3024, 1964), "High", {"platform_profile": "macos_apple_silicon", "visual_tour_active": true})
	_check(not bool(plan_tour["cap_active"]) and _approx(float(plan_tour["scaling_3d_scale"]), 1.0, 0.001), "Visual tour bypasses HiDPI scaling cleanly")

	var plan_ultra: Dictionary = QualityProfileScript.compute_retina_3d_scaling_plan(Vector2i(3024, 1964), "Ultra", {"platform_profile": "macos_apple_silicon"})
	_check(not bool(plan_ultra["cap_active"]) and _approx(float(plan_ultra["scaling_3d_scale"]), 1.0, 0.001), "Ultra showcase keeps native 1.0x unless explicitly scaled")

	# 2c. Live SubViewport verification through DesktopMain.apply_macos_apple_silicon_profile
	var dm: Node = DesktopMainScene.instantiate()
	root.add_child(dm)
	var vp := SubViewport.new()
	vp.name = "RetinaM5ProTestViewport"
	vp.size = Vector2i(3024, 1964)
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vp.msaa_3d = Viewport.MSAA_4X # Deliberately misconfigured; DesktopMain must clamp to DISABLED
	root.add_child(vp)

	dm.set("active_quality_tier", "High")
	dm.set("active_platform_profile", "macos_apple_silicon")
	var tbdr_res: Dictionary = dm.call("apply_macos_apple_silicon_profile", vp, Vector2i(3024, 1964)) as Dictionary
	var vp_sum: Dictionary = tbdr_res.get("viewport_scaling", {}) as Dictionary

	_check(int(vp.scaling_3d_mode) == pref_mac_mode, "Live Retina SubViewport receives METALFX_SPATIAL mode (got %d)" % int(vp.scaling_3d_mode))
	_check(vp.scaling_3d_scale >= 0.58 and vp.scaling_3d_scale <= 0.68, "Live Retina SubViewport receives scale in [0.58, 0.68] (got %.4f)" % vp.scaling_3d_scale)
	_check(vp.msaa_3d == Viewport.MSAA_DISABLED, "Live Retina SubViewport clamps msaa_3d == MSAA_DISABLED (zero TBDR / image2DMS hazard)")
	_check(vp.use_taa == true and not QualityProfileScript.is_temporal_scaling_mode(int(vp.scaling_3d_mode)), "MetalFX Spatial pairs cleanly with TAA on High with zero double temporal AA")
	_check(bool(vp_sum.get("ui_2d_native_retina", false)) and float(vp_sum.get("pixel_fill_reduction_ratio", 0.0)) >= 2.5, "Viewport summary reports native Retina 2D UI and >= 2.5x fill reduction")
	_check(int(tbdr_res.get("directional_shadow_size", 0)) == 2048 and (tbdr_res.get("volumetric_fog_froxels", []) as Array) == [64, 64, 64], "TBDR state reports 2048 shadow atlas and 64^3 volumetric fog froxels")

	var sd: Dictionary = dm.call("shutdown_clean") as Dictionary
	_check(bool(sd.get("ok", false)), "DesktopMain shutdown_clean succeeds cleanly")
	root.remove_child(vp)
	vp.free()
	root.remove_child(dm)
	dm.free()


func _test_3_macos_tbdr_profile_and_pass_budget() -> void:
	# 3a. High tier Apple Silicon TBDR profile tuning
	var mac_high: Dictionary = QualityProfileScript.get_macos_apple_silicon_profile("High", {"viewport_size": Vector2i(3024, 1964)})
	_check(str(mac_high.get("platform_profile", "")) == "macos_apple_silicon", "High macOS profile tags platform_profile == macos_apple_silicon")
	_check(str(mac_high.get("graphics_api_preferred", "")) == "metal", "High macOS profile prefers native Metal")
	_check(int(mac_high["directional_shadow_size"]) == 2048 and int(mac_high["directional_shadow_splits"]) == 2, "High macOS profile uses 2048 2-split directional shadows")
	_check(not bool(mac_high["ssil_enabled"]), "High macOS profile disables SSIL to prevent TBDR bandwidth stall")
	_check(bool(mac_high["ssao_enabled"]) and bool(mac_high.get("ssao_half_size", false)), "High macOS profile keeps crisp half-size contact SSAO")
	_check((mac_high["volumetric_fog_froxels"] as Array) == [64, 64, 64] and bool(mac_high.get("volumetric_fog_half_res", false)), "High macOS profile uses 64^3 half-res volumetric fog")
	_check(bool(mac_high["ssr_enabled"]) and int(mac_high["ssr_max_steps"]) == 20, "High macOS profile caps SSR at 20 steps (got %d)" % int(mac_high["ssr_max_steps"]))
	_check(int(mac_high["aniso_level"]) == 8, "High macOS profile uses 8x anisotropic filtering")
	_check(int(mac_high["fixture_shadow_lights_max"]) == 2 and int(mac_high.get("max_active_shadow_lights", 0)) == 2, "High macOS profile caps active shadow lights at 2")
	_check(int(mac_high["msaa_3d"]) == 0 and not bool(mac_high["double_temporal_aa"]), "High macOS profile keeps msaa_3d == 0 and zero double temporal AA")
	_check(bool(mac_high.get("shader_pipeline_cache_prewarm", false)), "High macOS profile enables shader pipeline cache prewarm")
	_check(int(mac_high["max_draw_calls_budget"]) <= 1250 and int(mac_high["max_active_triangles_budget"]) <= 1350000, "High macOS profile tightens TBDR draw-call/triangle budgets")

	# 3b. Medium disables SSR & all 4 macOS tiers enforce msaa_3d == 0
	var mac_med: Dictionary = QualityProfileScript.get_macos_apple_silicon_profile("Medium")
	_check(not bool(mac_med["ssr_enabled"]), "Medium macOS profile disables SSR for extra TBDR headroom")
	for tier: String in QualityProfileScript.QUALITY_TIERS:
		var mp: Dictionary = QualityProfileScript.get_macos_apple_silicon_profile(tier, {"viewport_size": Vector2i(3024, 1964)})
		_check(int(mp["msaa_3d"]) == 0, "macOS tier %s enforces msaa_3d == 0" % tier)
		_check(not bool(mp["double_temporal_aa"]), "macOS tier %s enforces zero double temporal AA" % tier)

	# 3c. Apple Silicon TBDR pass-budget model (< 14.5 ms P95 @ 60 FPS headroom) & monotonicity
	var prev_active: float = 0.0
	for tier: String in QualityProfileScript.QUALITY_TIERS:
		var mb: Dictionary = PassBudgetModelScript.get_macos_apple_silicon_tier_budget(tier)
		var act: float = float(mb["active_passes_budget_ms"])
		_check(str(mb.get("platform_profile", "")) == "macos_apple_silicon", "Pass budget %s tags macos_apple_silicon" % tier)
		_check(act > prev_active, "macOS TBDR active GPU pass budget monotonically increases at %s (%.2f > %.2f)" % [tier, act, prev_active])
		prev_active = act

	var mac_high_b: Dictionary = PassBudgetModelScript.get_macos_apple_silicon_tier_budget("High")
	_check(float(mac_high_b["active_passes_budget_ms"]) < 14.5, "macOS High active GPU passes (%.2f ms) strictly < 14.5 ms" % float(mac_high_b["active_passes_budget_ms"]))
	_check(float(mac_high_b["frame_p95_target_ms"]) <= 14.5, "macOS High P95 target (%.2f ms) <= 14.5 ms" % float(mac_high_b["frame_p95_target_ms"]))
	_check(float(mac_high_b["headroom_margin_ms"]) >= 5.0, "macOS High maintains >= 5.0 ms 60 FPS headroom (got %.2f ms)" % float(mac_high_b["headroom_margin_ms"]))
	_check(_approx(float(mac_high_b["total_pass_budget_ms"]), 16.67, 0.01), "macOS High active + headroom == 16.67 ms (got %.2f ms)" % float(mac_high_b["total_pass_budget_ms"]))


func _test_4_zero_windows_rtx4060_regression() -> void:
	# Default (unqualified) profiles and pass budgets MUST stay 100% identical to RTX 4060 1080p60 contracts
	var win_high: Dictionary = QualityProfileScript.get_profile("High")
	_check(str(win_high["hardware_target"]) == QualityProfileScript.HARDWARE_BASELINE, "Default High preserves RTX 4060 hardware_target")
	_check(int(win_high["ssr_max_steps"]) == 28, "Default High preserves RTX 4060 ssr_max_steps == 28 (got %d)" % int(win_high["ssr_max_steps"]))
	_check(int(win_high["volumetric_fog_samples"]) == 28, "Default High preserves RTX 4060 volumetric_fog_samples == 28")
	_check(int(win_high["max_draw_calls_budget"]) == 1500, "Default High preserves RTX 4060 max_draw_calls_budget == 1500")
	_check(int(win_high["max_active_triangles_budget"]) == 1500000, "Default High preserves RTX 4060 max_active_triangles_budget == 1500000")

	var win_aa_scaled: Dictionary = QualityProfileScript.resolve_aa_contract("High", 0.75)
	_check(str(win_aa_scaled["scaling_3d_mode_name"]) == "FSR2" and bool(win_aa_scaled["fsr2_enabled"]) and not bool(win_aa_scaled["use_taa"]), "Default scaled High preserves FSR2 AA contract unchanged")

	var win_hidpi: Dictionary = QualityProfileScript.compute_retina_3d_scaling_plan(Vector2i(2560, 1440), "High", {"platform_profile": "windows_rtx4060"})
	_check(bool(win_hidpi["cap_active"]) and _approx(float(win_hidpi["scaling_3d_scale"]), 0.75, 0.001) and str(win_hidpi["scaling_3d_mode_name"]) == "fsr2", "Windows RTX 4060 1440p HiDPI cap preserves exact FSR2 0.75x contract")

	var win_budget: Dictionary = PassBudgetModelScript.get_tier_budget("High")
	_check(_approx(float(win_budget["active_passes_budget_ms"]), 13.5, 0.01), "Default High active pass budget stays 13.50 ms")
	_check(_approx(float(win_budget["headroom_margin_ms"]), 3.17, 0.01), "Default High headroom stays 3.17 ms")
	_check(_approx(float(win_budget["frame_p95_target_ms"]), 16.67, 0.01), "Default High P95 target stays 16.67 ms")


func _test_5_perf_capture_macos_retina_receipt() -> void:
	var perf: Node = PerfCaptureScript.new() as Node
	root.add_child(perf)

	var receipt: Dictionary = perf.call(
		"capture",
		"res://scenes/seed_world_main.tscn",
		{
			"quality_tier": "High",
			"platform_profile": "macos_apple_silicon",
			"gpu_timestamps_available": true,
			"gpu_frame_ms": 11.2,
			"host_measured": true,
			"hardware_gpu_verified": true,
			"viewport_width": 3024,
			"viewport_height": 1964,
			"device_overrides": {
				"os_name": "macOS",
				"gpu_device": "Apple M5 Pro",
				"gpu_vendor": "Apple",
				"graphics_api": "metal",
				"rendering_method": "forward_plus",
				"is_headless": false,
				"has_rendering_device": true,
			},
			"pass_timings_ms": {
				"main_scene_depth": 3.6,
				"shadows_local_lights": 1.7,
				"gi_ssao_ssil": 1.7,
				"water_transparency_particles": 1.3,
				"reflections_atmosphere": 1.3,
				"aa_tonemapping_ui": 1.1,
			},
			"render_stats_overrides": {
				"draw_calls": 920,
				"primitives": 1080000,
				"vram_used_mb": 2120.0,
			},
			"geometry_stats": {
				"surface_patch_triangles": 48000,
				"horizon_triangles": 115000,
			},
		},
		"macos_m5_pro_retina_60fps",
		2,
		12
	) as Dictionary

	var val: Dictionary = PerfCaptureScript.validate_receipt(receipt)
	_check(bool(val["ok"]), "macOS Apple Silicon Retina PerfCapture receipt validates cleanly (errors=%s)" % str(val["errors"]))
	_check(str(receipt.get("platform_profile", "")) == "macos_apple_silicon", "Receipt records platform_profile == macos_apple_silicon")
	_check(str(receipt.get("pass_verdict", "")) == "pass", "Receipt evaluates to pass under < 14.5 ms Apple Silicon budget (got %s)" % str(receipt.get("pass_verdict", "")))
	var res_d: Dictionary = receipt.get("resolution", {}) as Dictionary
	var int_res: Array = res_d.get("internal_resolution", [0, 0]) as Array
	_check(res_d.get("viewport_resolution", []) == [3024, 1964], "Receipt preserves 3024x1964 Retina viewport resolution")
	_check(int(int_res[0]) >= 1600 and int(int_res[0]) <= 1920 and int(int_res[1]) >= 1040 and int(int_res[1]) <= 1248, "Receipt records ~1080p-equiv internal 3D resolution (got %s)" % str(int_res))
	_check(str(res_d.get("scaling_mode", "")) == "METALFX_SPATIAL", "Receipt records METALFX_SPATIAL upscaler (got %s)" % str(res_d.get("scaling_mode", "")))
	_check(bool(res_d.get("ui_2d_native_retina", false)) and not bool(res_d.get("double_temporal_aa", true)), "Receipt confirms native Retina 2D UI and zero double temporal AA")

	perf.call("cleanup")
	root.remove_child(perf)
	perf.free()


func _test_6_desktop_main_cli_benchmark_and_launcher() -> void:
	var dm: Node = DesktopMainScene.instantiate()
	root.add_child(dm)

	var cli: Dictionary = dm.call("parse_launch_args_from", [
		PackedStringArray(["--path", "godot"]),
		PackedStringArray([
			"--quick-play",
			"--quality", "High",
			"--platform-profile", "macos_apple_silicon",
			"--perf-overlay",
			"--benchmark=150",
			"--benchmark-out=user://eta2_bench.json",
			"--benchmark-quit",
		]),
	]) as Dictionary
	_check(bool(cli.get("quick_play", false)), "DesktopMain parses --quick-play")
	_check(str(cli.get("platform_profile", "")) == "macos_apple_silicon", "DesktopMain parses --platform-profile")
	_check(bool(cli.get("perf_overlay", false)), "DesktopMain parses --perf-overlay")
	_check(bool(cli.get("benchmark", false)) and int(cli.get("benchmark_frames", 0)) == 150, "DesktopMain parses --benchmark=150")
	_check(str(cli.get("benchmark_out", "")) == "user://eta2_bench.json", "DesktopMain parses --benchmark-out")
	_check(bool(cli.get("benchmark_quit", false)), "DesktopMain parses --benchmark-quit")

	# Exercise live benchmark start -> step -> finish -> cleanup cleanly with 0 leaks
	dm.set("active_platform_profile", "macos_apple_silicon")
	dm.set("active_quality_tier", "High")
	var bstart: Dictionary = dm.call("start_live_benchmark", {"frames": 10, "warmup": 2, "quit_on_complete": false}) as Dictionary
	_check(bool(bstart.get("ok", false)) and dm.is_processing(), "DesktopMain live benchmark starts and enables _process")
	for _f: int in range(12):
		dm.call("_process", 0.011)
	_check(not dm.is_processing(), "DesktopMain disables _process once live benchmark completes")
	var brec: Dictionary = dm.call("get_last_benchmark_receipt") as Dictionary
	_check(bool(PerfCaptureScript.validate_receipt(brec).get("ok", false)), "DesktopMain live benchmark produces valid PerfCapture receipt")

	dm.call("shutdown_clean")
	root.remove_child(dm)
	dm.free()

	# Verify scripts/run-mac-playable.sh exists and satisfies launcher contract
	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	var launcher_abs: String = godot_abs.get_base_dir().path_join("scripts/run-mac-playable.sh")
	_check(FileAccess.file_exists(launcher_abs), "scripts/run-mac-playable.sh exists at repo root")
	var sh_txt: String = FileAccess.get_file_as_string(launcher_abs)
	_check(sh_txt.contains("target/release/libseed_gdext.dylib") and sh_txt.contains("target/debug/libseed_gdext.dylib") and sh_txt.contains("cmp -s"), "run-mac-playable.sh verifies and mirrors optimized release libseed_gdext.dylib")
	_check(sh_txt.contains("--rendering-driver metal"), "run-mac-playable.sh enforces native Metal driver")
	_check(sh_txt.contains("--platform-profile") and sh_txt.contains("macos_apple_silicon"), "run-mac-playable.sh activates macos_apple_silicon profile")
	_check(sh_txt.contains("--perf-overlay") and sh_txt.contains("--benchmark"), "run-mac-playable.sh exposes --perf-overlay and --benchmark flags")
	_check(not sh_txt.contains(" " + String.chr(0x00B7) + " ") and not _contains_emoji(sh_txt), "run-mac-playable.sh has zero spaced middots and zero emoji")

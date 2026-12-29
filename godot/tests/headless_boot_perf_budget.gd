extends SceneTree

## WP-BOOT-PERF + WP-BOOT-PERF-2 Headless Boot Performance, Progressive Streaming,
## Non-Blocking Loading Overlay, Memory Ceiling, Build Opt-Level &
## Lazy Distant Capital Streaming Acceptance Suite.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_boot_perf_budget.gd

const WORLD_MAIN_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const WORLD_SEED: int = 20261221

# Phase-2 regression ceilings (macOS headless Release):
# - Interactive first frame (progressive_boot=true): ~2.35s BOOT_TOTAL / ~3.5s end-to-end w/ 3,889-GLB catalog (ceiling 6.5s)
# - Full city convergence (progressive_boot=true):   ~21.9s BOOT_CONVERGED / ~23.9s cold end-to-end w/ catalog (ceiling 28.0s)
# - Full synchronous boot (sync_boot_for_tests=true): ~18.3-20.3s BOOT_TOTAL / ~19.1-21.2s end-to-end w/ catalog (ceiling 25.0s)
const MAX_INTERACTIVE_MS_NO_CATALOG: float = 5000.0
const MAX_INTERACTIVE_MS_WITH_CATALOG: float = 8000.0
const MAX_CONVERGENCE_MS_NO_CATALOG: float = 16000.0
const MAX_CONVERGENCE_MS_WITH_CATALOG: float = 30000.0
const MAX_SYNC_BOOT_MS_NO_CATALOG: float = 16000.0
const MAX_SYNC_BOOT_MS_WITH_CATALOG: float = 28000.0
const MAX_PEAK_STATIC_MB_NO_CATALOG: float = 1850.0
const MAX_PEAK_STATIC_MB_WITH_CATALOG: float = 3400.0

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL headless_boot_perf_budget: " + msg)


func _static_mb() -> float:
	return float(OS.get_static_memory_usage()) / 1048576.0


func _peak_static_mb() -> float:
	return float(OS.get_static_memory_peak_usage()) / 1048576.0


func _run() -> void:
	if not ClassDB.class_exists(&"SeedRuntimeNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	_check(DisplayServer.get_name().to_lower() == "headless", "Strictly headless execution")
	_check(ClassDB.class_exists(&"SeedRuntimeNode"), "Rust SeedRuntimeNode GDExtension class registered")

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_nodes: int = get_node_count()
	var baseline_nav_maps: int = NavigationServer3D.get_maps().size()

	# 1. Verify Rust compile-time optimization profile API directly on SeedRuntimeNode
	var rt: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
	_check(rt != null, "Instantiated SeedRuntimeNode")
	if rt != null:
		_check(rt.has_method("get_build_opt_level"), "SeedRuntimeNode exposes get_build_opt_level()")
		_check(rt.has_method("get_build_profile"), "SeedRuntimeNode exposes get_build_profile()")
		_check(rt.has_method("is_optimized_build"), "SeedRuntimeNode exposes is_optimized_build()")
		_check(rt.has_method("get_build_info"), "SeedRuntimeNode exposes get_build_info()")

		var opt_level: String = str(rt.call("get_build_opt_level")) if rt.has_method("get_build_opt_level") else ""
		var profile: String = str(rt.call("get_build_profile")) if rt.has_method("get_build_profile") else ""
		var is_opt: bool = bool(rt.call("is_optimized_build")) if rt.has_method("is_optimized_build") else false
		var binfo: Dictionary = rt.call("get_build_info") as Dictionary if rt.has_method("get_build_info") else {}

		_check(opt_level != "" and opt_level != "0", "Rust DLL compiled with opt-level != 0 (got '%s')" % opt_level)
		_check(is_opt, "SeedRuntimeNode.is_optimized_build() == true (profile='%s', opt='%s')" % [profile, opt_level])
		_check(
			not binfo.is_empty()
			and str(binfo.get("opt_level", "")) == opt_level
			and str(binfo.get("profile", "")) == profile
			and bool(binfo.get("is_optimized", false)) == is_opt
			and not str(binfo.get("target_os", "")).is_empty(),
			"SeedRuntimeNode.get_build_info() matches individual getters: %s" % str(binfo)
		)
		rt.free()

	var has_catalog: bool = FileAccess.file_exists("res://assets/catalog/catalog_manifest.json")
	var packed: PackedScene = ResourceLoader.load(WORLD_MAIN_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded res://scenes/seed_world_main.tscn")
	if packed == null:
		quit(1)
		return

	# 2. Phase-2 Progressive Boot (desktop interactive first-frame + time-sliced convergence)
	var t0_prog_us: int = Time.get_ticks_usec()
	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	var converged_sig_state: Dictionary = {"fired": false, "report": {}}
	world.boot_converged.connect(func(rep: Dictionary) -> void:
		converged_sig_state["fired"] = true
		converged_sig_state["report"] = rep
	)
	world.configure_launch({
		"quality_tier": "High",
		"world_seed": WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"generator_version": 5,
		"visual_style_preset": "B",
		"progressive_boot": true,
	})
	root.add_child(world)
	var interactive_ms: float = float(Time.get_ticks_usec() - t0_prog_us) / 1000.0

	var max_interactive_ms: float = MAX_INTERACTIVE_MS_WITH_CATALOG if has_catalog else MAX_INTERACTIVE_MS_NO_CATALOG
	_check(
		interactive_ms <= max_interactive_ms,
		"Progressive interactive first-frame within budget (%.1f ms <= %.1f ms, has_catalog=%s)" % [interactive_ms, max_interactive_ms, str(has_catalog)]
	)
	_check(world._player_input_enabled, "Player input enabled immediately after spawn-critical boot")
	_check(world.player != null and is_instance_valid(world.player), "Player node ready on interactive first frame")
	_check(not world.is_boot_converged(), "Outer non-spawn work deferred off Frame 1 in progressive boot")

	# 2b. Verify BootLoadingOverlay UI contract (no monospace, 1 label, non-blocking, dismissed)
	var overlay: CanvasLayer = world.get_boot_loading_overlay()
	_check(overlay != null and is_instance_valid(overlay), "BootLoadingOverlay mounted during boot")
	if overlay != null and is_instance_valid(overlay):
		var ometa: Dictionary = overlay.call("get_overlay_metadata") as Dictionary
		_check(not bool(ometa.get("uses_monospace_font", true)), "BootLoadingOverlay uses zero monospace fonts (%s)" % str(ometa.get("font_names", [])))
		_check(int(ometa.get("label_count", 0)) == 1, "BootLoadingOverlay has exactly 1 clean location title label (got %d)" % int(ometa.get("label_count", 0)))
		_check(not bool(ometa.get("blocking_input", true)), "BootLoadingOverlay is strictly non-blocking (MOUSE_FILTER_IGNORE)")
		_check(int(ometa.get("blur_shader_count", -1)) == 0, "BootLoadingOverlay uses zero blur shaders")
		_check(bool(ometa.get("dismissed", false)) and not bool(ometa.get("visible", true)), "BootLoadingOverlay cleanly dismissed once spawn-ready")
		_check(float(ometa.get("progress", 0.0)) >= 0.99, "BootLoadingOverlay reached 100%% progress at spawn-ready (got %.2f)" % float(ometa.get("progress", 0.0)))

	# 2c. Pump _process frames until full city convergence
	var pump_frames: int = 0
	while not world.is_boot_converged() and pump_frames < 600:
		await process_frame
		pump_frames += 1
	var convergence_ms: float = float(Time.get_ticks_usec() - t0_prog_us) / 1000.0
	await physics_frame
	await process_frame

	var max_conv_ms: float = MAX_CONVERGENCE_MS_WITH_CATALOG if has_catalog else MAX_CONVERGENCE_MS_NO_CATALOG
	_check(world.is_boot_converged(), "Progressive boot reached full convergence via _process frames (frames=%d)" % pump_frames)
	_check(bool(converged_sig_state["fired"]), "SeedWorldMain.boot_converged signal fired on convergence")
	_check(
		convergence_ms <= max_conv_ms,
		"Progressive full-city convergence within budget (%.1f ms <= %.1f ms, frames=%d, has_catalog=%s)" % [convergence_ms, max_conv_ms, pump_frames, str(has_catalog)]
	)
	var idemp_rep: Dictionary = world.flush_pending_boot_work()
	_check(bool(idemp_rep.get("boot_converged", false)), "flush_pending_boot_work() is idempotent after convergence")

	var post_boot_static_mb: float = _static_mb()
	var peak_static_mb: float = _peak_static_mb()
	var max_mb: float = MAX_PEAK_STATIC_MB_WITH_CATALOG if has_catalog else MAX_PEAK_STATIC_MB_NO_CATALOG
	_check(
		peak_static_mb <= max_mb,
		"Peak static heap within ceiling (%.1f MB <= %.1f MB, end=%.1f MB, has_catalog=%s)" % [peak_static_mb, max_mb, post_boot_static_mb, str(has_catalog)]
	)

	# 3. Verify world-level Rust build & boot profile diagnostics
	var w_build: Dictionary = world.get_rust_build_info()
	_check(bool(w_build.get("is_optimized", false)) and str(w_build.get("opt_level", "0")) != "0",
		"SeedWorldMain.get_rust_build_info() reports optimized build (%s)" % str(w_build))
	var boot_rep: Dictionary = world.get_boot_profile_report()
	var phases: Array = boot_rep.get("phases", []) as Array
	_check(phases.size() >= 10 and float(boot_rep.get("interactive_ready_ms", 0.0)) > 0.0 and float(boot_rep.get("full_convergence_ms", 0.0)) >= float(boot_rep.get("interactive_ready_ms", 0.0)),
		"SeedWorldMain.get_boot_profile_report() records per-phase + progressive timings (phases=%d, interactive=%.1f, full=%.1f)" % [
			phases.size(), float(boot_rep.get("interactive_ready_ms", 0.0)), float(boot_rep.get("full_convergence_ms", 0.0))
		])
	var w2: Dictionary = world.get_wave2_integration_status()
	_check(w2.has("rust_build") and w2.has("lazy_capitals"), "get_wave2_integration_status() includes rust_build & lazy_capitals")

	# 4. Verify post-convergence completeness, staging compaction & bounded hydrator LRU cache
	var fnds: Array = world._v7_site_solution.get("foundations", []) as Array
	_check(fnds.size() == 308, "Compacted _v7_site_solution.foundations preserves 308 entries (got %d)" % fnds.size())
	if not fnds.is_empty() and fnds[0] is Dictionary:
		_check(not (fnds[0] as Dictionary).has("collision_segments"),
			"Compacted _v7_site_solution.foundations released heavy collision_segments staging payload")
	_check(
		not world._v5_city_solution.has("retaining_details")
		and not world._v5_city_solution.has("plinth_geometries")
		and not world._v5_city_solution.has("solution_json"),
		"Heavy transient v5_city_solution buffers released after boot"
	)
	_check(world._v7_visual_site_active and world._v6_composition_active, "v0.7 visual city site mounted after progressive convergence")
	_check(world._using_track_a3_ecology and world._npc_ecology != null and is_instance_valid(world._npc_ecology), "NPC ecology populated after progressive convergence")
	_check(world._prop_dresser_v7_active and world._prop_dresser != null and is_instance_valid(world._prop_dresser), "Prop dresser active after progressive convergence")
	if world._hydrator != null and world._hydrator.has_method("get_hydrator_telemetry"):
		var htelem: Dictionary = world._hydrator.call("get_hydrator_telemetry") as Dictionary
		_check(int(htelem.get("cache_size", 9999)) <= 64, "Post-boot hydrator LRU trimmed <= 64 (got %d)" % int(htelem.get("cache_size", -1)))
		_check(int(htelem.get("shared_cache_size", 9999)) <= 64, "Shared static scene cache bounded <= 64 (got %d)" % int(htelem.get("shared_cache_size", -1)))

	# 5. Verify Active-Capital-First & Lazy Distant Capital Hydration (deferred state before Run 2 RAM audit)
	_check(world.get_active_capital_id() == "pilot_port_hydro_megacity",
		"Default spawn active capital is Greyharbor pilot_port_hydro_megacity (got '%s')" % world.get_active_capital_id())
	var lazy_before: Dictionary = world.get_lazy_distant_capitals_status()
	_check(int(lazy_before.get("deferred_count", -1)) == 4,
		"All 4 distant capitals deferred at boot (got %d: %s)" % [int(lazy_before.get("deferred_count", -1)), str(lazy_before.get("deferred_capitals", []))])
	_check(not bool(lazy_before.get("regional_stream_configured", true)),
		"WildernessRegionalStream is deferred until player leaves Greyharbor or requests a distant capital")
	var wstat_before: Dictionary = world.wilderness_stream_status()
	_check(bool(wstat_before.get("deferred", false)) and int(wstat_before.get("pending", -1)) == 0,
		"wilderness_stream_status() reports deferred=true, pending=0 at Greyharbor boot")

	# 6. Teardown progressive world & zero-leak audit
	world.cleanup()
	var rd_counts: Dictionary = world.get_rd_lifetime_counts()
	_check(int(rd_counts.get("mpm_total", -1)) == 0 and int(rd_counts.get("compositor_total", -1)) == 0,
		"Zero RD lifetime leaks after progressive cleanup (%s)" % str(rd_counts))
	root.remove_child(world)
	world.free()
	await process_frame
	await process_frame

	var prog_orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var prog_node_delta: int = get_node_count() - baseline_nodes
	var prog_nav_delta: int = NavigationServer3D.get_maps().size() - baseline_nav_maps
	_check(prog_orphan_delta == 0, "Zero orphan node leaks after progressive boot (delta=%d)" % prog_orphan_delta)
	_check(prog_node_delta == 0, "Zero leftover SceneTree nodes after progressive boot (delta=%d)" % prog_node_delta)
	_check(prog_nav_delta == 0, "Zero NavigationServer3D map leaks after progressive boot (delta=%d)" % prog_nav_delta)

	# 7. Synchronous Boot Parity (`sync_boot_for_tests: true` — deterministic 1-frame headless contract)
	var t0_sync_us: int = Time.get_ticks_usec()
	var world_sync: SeedWorldMain = packed.instantiate() as SeedWorldMain
	world_sync.configure_launch({
		"quality_tier": "High",
		"world_seed": WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"generator_version": 5,
		"visual_style_preset": "B",
		"sync_boot_for_tests": true,
	})
	root.add_child(world_sync)
	var sync_boot_ms: float = float(Time.get_ticks_usec() - t0_sync_us) / 1000.0
	await process_frame
	await physics_frame
	await process_frame

	var max_sync_ms: float = MAX_SYNC_BOOT_MS_WITH_CATALOG if has_catalog else MAX_SYNC_BOOT_MS_NO_CATALOG
	_check(world_sync.is_boot_converged(), "sync_boot_for_tests=true converges immediately on Frame 1")
	_check(
		sync_boot_ms <= max_sync_ms,
		"Full synchronous cold-boot within budget (%.1f ms <= %.1f ms, has_catalog=%s)" % [sync_boot_ms, max_sync_ms, str(has_catalog)]
	)
	var sync_peak_mb: float = _peak_static_mb()
	var sync_static_mb: float = _static_mb()
	_check(
		sync_peak_mb <= max_mb,
		"Synchronous boot peak static heap within ceiling (%.1f MB <= %.1f MB, end=%.1f MB)" % [sync_peak_mb, max_mb, sync_static_mb]
	)

	# 8. On-demand hydration of Ironvein Hold (Copperanvil capital) AFTER single-capital RAM check
	var hyd_iron: Dictionary = world_sync.ensure_capital_region_hydrated("capital_copperanvil_ironvein", true)
	_check(bool(hyd_iron.get("ok", false)) and str(hyd_iron.get("site_id", "")) == "capital_copperanvil_ironvein",
		"ensure_capital_region_hydrated('capital_copperanvil_ironvein', true) succeeds: %s" % str(hyd_iron))
	_check(bool(hyd_iron.get("regional_stream_configured", false)),
		"On-demand distant capital hydration configures WildernessRegionalStream lazily")
	var lazy_after: Dictionary = world_sync.get_lazy_distant_capitals_status()
	_check(world_sync.get_active_capital_id() == "capital_copperanvil_ironvein",
		"Active capital updated to capital_copperanvil_ironvein")
	_check(int(lazy_after.get("deferred_count", -1)) == 3,
		"Deferred capital count decremented 4 -> 3 after Ironvein hydration (got %d)" % int(lazy_after.get("deferred_count", -1)))
	_check((lazy_after.get("hydrated_capitals", []) as Array).has("capital_copperanvil_ironvein"),
		"capital_copperanvil_ironvein recorded in hydrated_capitals")

	world_sync.cleanup()
	var rd_sync: Dictionary = world_sync.get_rd_lifetime_counts()
	_check(int(rd_sync.get("mpm_total", -1)) == 0 and int(rd_sync.get("compositor_total", -1)) == 0,
		"Zero RD lifetime leaks after sync cleanup (%s)" % str(rd_sync))
	root.remove_child(world_sync)
	world_sync.free()
	await process_frame
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var node_delta: int = get_node_count() - baseline_nodes
	var nav_delta: int = NavigationServer3D.get_maps().size() - baseline_nav_maps
	_check(orphan_delta == 0, "Zero orphan node leaks after sync boot (delta=%d)" % orphan_delta)
	_check(node_delta == 0, "Zero leftover SceneTree nodes after sync boot (delta=%d)" % node_delta)
	_check(nav_delta == 0, "Zero NavigationServer3D map leaks after sync boot (delta=%d)" % nav_delta)

	if _failures.is_empty():
		print("PASS headless_boot_perf_budget | checks=%d | failures=0 | has_catalog=%s | interactive_ms=%.1f | convergence_ms=%.1f | sync_boot_ms=%.1f | frames=%d | static_mb=%.1f | peak_static_mb=%.1f | orphan_delta=%d | node_delta=%d | nav_delta=%d" % [
			_checks, str(has_catalog), interactive_ms, convergence_ms, sync_boot_ms, pump_frames, post_boot_static_mb, maxf(peak_static_mb, sync_peak_mb), orphan_delta, node_delta, nav_delta
		])
		quit(0)
	else:
		print("FAIL headless_boot_perf_budget | checks=%d | failures=%d | has_catalog=%s | interactive_ms=%.1f | convergence_ms=%.1f | sync_boot_ms=%.1f | peak_static_mb=%.1f" % [
			_checks, _failures.size(), str(has_catalog), interactive_ms, convergence_ms, sync_boot_ms, maxf(peak_static_mb, sync_peak_mb)
		])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)

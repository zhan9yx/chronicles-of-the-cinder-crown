extends SceneTree

## WP-BOOT-PERF Headless Boot Performance, Memory Ceiling, Build Opt-Level &
## Lazy Distant Capital Streaming Acceptance Suite.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_boot_perf_budget.gd

const WORLD_MAIN_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const WORLD_SEED: int = 20261221

# Regression ceilings (macOS headless Release):
# - Without full 3,889-GLB local catalog mounted: <= 28s boot (measured ~23.2s), <= 1,850 MB peak static (measured ~1,641 MB)
# - With full 3,889-GLB catalog mounted:          <= 45s boot (measured ~34.8s vs 77.2s before), <= 3,400 MB peak static (measured ~3,156 MB vs 5,259 MB before)
const MAX_BOOT_MS_NO_CATALOG: float = 28000.0
const MAX_BOOT_MS_WITH_CATALOG: float = 45000.0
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

	# 2. Boot SeedWorldMain and measure exact wall-clock ms & peak RAM
	var has_catalog: bool = FileAccess.file_exists("res://assets/catalog/catalog_manifest.json")
	var packed: PackedScene = ResourceLoader.load(WORLD_MAIN_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded res://scenes/seed_world_main.tscn")
	if packed == null:
		quit(1)
		return

	var t0_us: int = Time.get_ticks_usec()
	var world: SeedWorldMain = packed.instantiate() as SeedWorldMain
	world.configure_launch({
		"quality_tier": "High",
		"world_seed": WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"generator_version": 5,
		"visual_style_preset": "B",
	})
	root.add_child(world)
	var boot_ms: float = float(Time.get_ticks_usec() - t0_us) / 1000.0
	var post_boot_static_mb: float = _static_mb()
	var peak_static_mb: float = _peak_static_mb()

	await process_frame
	await physics_frame
	await process_frame

	var max_ms: float = MAX_BOOT_MS_WITH_CATALOG if has_catalog else MAX_BOOT_MS_NO_CATALOG
	var max_mb: float = MAX_PEAK_STATIC_MB_WITH_CATALOG if has_catalog else MAX_PEAK_STATIC_MB_NO_CATALOG
	_check(
		boot_ms <= max_ms,
		"Boot-to-ready time within budget (%.1f ms <= %.1f ms, has_catalog=%s)" % [boot_ms, max_ms, str(has_catalog)]
	)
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
	_check(phases.size() >= 10 and float(boot_rep.get("total_ms", 0.0)) > 0.0,
		"SeedWorldMain.get_boot_profile_report() records per-phase timings (phases=%d, total_ms=%.1f)" % [phases.size(), float(boot_rep.get("total_ms", 0.0))])
	var w2: Dictionary = world.get_wave2_integration_status()
	_check(w2.has("rust_build") and w2.has("lazy_capitals"), "get_wave2_integration_status() includes rust_build & lazy_capitals")

	# 4. Verify transient staging compaction & bounded hydrator LRU cache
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
	if world._hydrator != null and world._hydrator.has_method("get_hydrator_telemetry"):
		var htelem: Dictionary = world._hydrator.call("get_hydrator_telemetry") as Dictionary
		_check(int(htelem.get("cache_size", 9999)) <= 64, "Post-boot hydrator LRU trimmed <= 64 (got %d)" % int(htelem.get("cache_size", -1)))
		_check(int(htelem.get("shared_cache_size", 9999)) <= 64, "Shared static scene cache bounded <= 64 (got %d)" % int(htelem.get("shared_cache_size", -1)))

	# 5. Verify Active-Capital-First & Lazy Distant Capital Hydration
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

	# On-demand hydration of Ironvein Hold (Copperanvil capital)
	var hyd_iron: Dictionary = world.ensure_capital_region_hydrated("capital_copperanvil_ironvein", true)
	_check(bool(hyd_iron.get("ok", false)) and str(hyd_iron.get("site_id", "")) == "capital_copperanvil_ironvein",
		"ensure_capital_region_hydrated('capital_copperanvil_ironvein', true) succeeds: %s" % str(hyd_iron))
	_check(bool(hyd_iron.get("regional_stream_configured", false)),
		"On-demand distant capital hydration configures WildernessRegionalStream lazily")
	var lazy_after: Dictionary = world.get_lazy_distant_capitals_status()
	_check(world.get_active_capital_id() == "capital_copperanvil_ironvein",
		"Active capital updated to capital_copperanvil_ironvein")
	_check(int(lazy_after.get("deferred_count", -1)) == 3,
		"Deferred capital count decremented 4 -> 3 after Ironvein hydration (got %d)" % int(lazy_after.get("deferred_count", -1)))
	_check((lazy_after.get("hydrated_capitals", []) as Array).has("capital_copperanvil_ironvein"),
		"capital_copperanvil_ironvein recorded in hydrated_capitals")

	# 6. Teardown & zero-leak audit
	world.cleanup()
	var rd_counts: Dictionary = world.get_rd_lifetime_counts()
	_check(int(rd_counts.get("mpm_total", -1)) == 0 and int(rd_counts.get("compositor_total", -1)) == 0,
		"Zero RD lifetime leaks after cleanup (%s)" % str(rd_counts))
	root.remove_child(world)
	world.free()
	await process_frame
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var node_delta: int = get_node_count() - baseline_nodes
	var nav_delta: int = NavigationServer3D.get_maps().size() - baseline_nav_maps
	_check(orphan_delta == 0, "Zero orphan node leaks (delta=%d)" % orphan_delta)
	_check(node_delta == 0, "Zero leftover SceneTree nodes (delta=%d)" % node_delta)
	_check(nav_delta == 0, "Zero NavigationServer3D map leaks (delta=%d)" % nav_delta)

	if _failures.is_empty():
		print("PASS headless_boot_perf_budget | checks=%d | failures=0 | has_catalog=%s | boot_ms=%.1f | static_mb=%.1f | peak_static_mb=%.1f | orphan_delta=%d | node_delta=%d | nav_delta=%d" % [
			_checks, str(has_catalog), boot_ms, post_boot_static_mb, peak_static_mb, orphan_delta, node_delta, nav_delta
		])
		quit(0)
	else:
		print("FAIL headless_boot_perf_budget | checks=%d | failures=%d | has_catalog=%s | boot_ms=%.1f | peak_static_mb=%.1f" % [
			_checks, _failures.size(), str(has_catalog), boot_ms, peak_static_mb
		])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)

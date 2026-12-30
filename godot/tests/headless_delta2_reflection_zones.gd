extends SceneTree

## ORCH-DELTA-2 Headless Verification Suite (`headless_delta2_reflection_zones.gd`).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_delta2_reflection_zones.gd
##
## Verifies:
## 1. Live `CityLighting` -> `SeedReflectionZones` mounting (Harbor, Port Market Plaza,
##    Merchant Canal, Acropolis Civic Plaza, Cathedral/Market Interior).
## 2. Strict quality-tier gating:
##    - Low: OFF (0 active probes, 0 spawned on cold Low boot, 0 active on High->Low downgrade)
##    - Medium: bounded UPDATE_ONCE probes (<= 4 active, shadows disabled)
##    - High (RTX 4060 target): bounded UPDATE_ONCE probes (<= 6 active, shadows enabled)
##    - Ultra: bounded UPDATE_ONCE probes (<= 8 active, shadows enabled)
## 3. Zero per-frame GPU update cost (0 rebakes across 60 steady frames, strict UPDATE_ONCE,
##    throttled staggered rebakes on major weather shifts, 0 rebakes on Low).
## 4. Clean teardown across in-tree, external-parent, and out-of-tree lifecycles
##    (`orphan_delta == 0`, `rid_delta == 0`).

const CityLightingScript := preload("res://scripts/city_lighting.gd")

var _has_run: bool = false
var _checks: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_delta2_reflection_zones: " + msg)


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var render_objs_before: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var root_children_before: int = root.get_child_count()

	_test_1_cold_low_tier_zero_probes()
	_test_2_tier_gating_medium_high_ultra_and_downgrade()
	_test_3_zero_per_frame_cost_and_throttled_weather_shift()
	_test_4_external_parent_and_out_of_tree_teardown()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var render_objs_after: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var orphan_delta: int = orphan_after - orphan_before
	var rid_delta: int = render_objs_after - render_objs_before
	var root_delta: int = root.get_child_count() - root_children_before

	_check(orphan_delta == 0, "Zero orphan node leaks after full teardown (orphan_delta=%d)" % orphan_delta)
	_check(rid_delta == 0, "Zero render object / RID leaks after full teardown (rid_delta=%d)" % rid_delta)
	_check(root_delta == 0, "Zero SceneTree root child leaks after teardown (root_delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_delta2_reflection_zones checks=%d orphan_delta=%d rid_delta=%d" % [_checks, orphan_delta, rid_delta])
		quit(0)
	else:
		printerr("FAIL headless_delta2_reflection_zones failed=%d checks=%d orphan_delta=%d rid_delta=%d" % [_failures.size(), _checks, orphan_delta, rid_delta])
		quit(1)
	return false


func _test_1_cold_low_tier_zero_probes() -> void:
	var world := Node3D.new()
	world.name = "Delta2LowWorld"
	root.add_child(world)

	var lighting: CityLighting = CityLightingScript.new() as CityLighting
	lighting.name = "CityLightingLow"
	world.add_child(lighting)

	var sun := DirectionalLight3D.new()
	world.add_child(sun)

	var gi_low: Dictionary = lighting.compare_gi_backends("vulkan", "Low")
	var probe_policy_low: Dictionary = gi_low.get("probe_policy", {}) as Dictionary
	_check(not bool(probe_policy_low.get("reflection_probe_enabled", true)), "GI probe_policy disables reflection probes on Low tier")
	_check(int(probe_policy_low.get("max_active_probes", -1)) == 0, "GI probe_policy sets max_active_probes=0 on Low tier")

	var low_prof: Dictionary = lighting.apply_light_profile("A", "clear", {
		"quality_tier": "Low",
		"platform": "vulkan",
	})
	var rpolicy: Dictionary = low_prof.get("reflection_zone_policy", {}) as Dictionary
	_check(not bool(rpolicy.get("enabled", true)), "Low profile reflection_zone_policy reports enabled=false")
	_check(int(rpolicy.get("max_active_probes", -1)) == 0, "Low profile reflection_zone_policy reports max_active_probes=0")

	var apply_res: Dictionary = lighting.apply_to_scene(sun, null, low_prof, null, world, 0.0)
	var rz_res: Dictionary = apply_res.get("reflection_zones", {}) as Dictionary
	_check(bool(rz_res.get("mounted", false)), "CityLighting mounts SeedReflectionZones manager node")
	_check(not bool(rz_res.get("probes_enabled", true)), "Low tier keeps reflection probes OFF")
	_check(int(rz_res.get("active_probes", -1)) == 0, "Low tier has 0 active ReflectionProbes")
	_check(int(rz_res.get("registered_zones", -1)) == 0, "Cold Low boot creates 0 ReflectionProbe nodes")
	_check(int(rz_res.get("rebaked_this_tick", -1)) == 0, "Low tier triggers 0 rebakes")

	var rz_node: SeedReflectionZones = lighting.get_reflection_zones()
	_check(rz_node != null and rz_node.get_child_count() == 0, "Cold Low boot mounts 0 ReflectionProbe children")

	root.remove_child(world)
	world.free()


func _test_2_tier_gating_medium_high_ultra_and_downgrade() -> void:
	var world := Node3D.new()
	world.name = "Delta2TierWorld"
	root.add_child(world)

	var lighting: CityLighting = CityLightingScript.new() as CityLighting
	lighting.name = "CityLightingTiers"
	world.add_child(lighting)

	var sun := DirectionalLight3D.new()
	world.add_child(sun)

	# Upgrade to High (RTX 4060 target)
	var high_prof: Dictionary = lighting.apply_light_profile("B", "clear", {
		"quality_tier": "High",
		"platform": "vulkan",
	})
	var high_apply: Dictionary = lighting.apply_to_scene(sun, null, high_prof, null, world, 0.0)
	var high_rz: Dictionary = high_apply.get("reflection_zones", {}) as Dictionary
	_check(bool(high_rz.get("probes_enabled", false)), "High tier enables reflection probes")
	_check(int(high_rz.get("registered_zones", 0)) == 5, "High tier registers 5 bounded capital reflection zones")
	_check(int(high_rz.get("active_probes", 0)) == 5 and int(high_rz.get("active_probes", 0)) <= 6,
		"High tier active probes bounded within <= 6 (got %d)" % int(high_rz.get("active_probes", -1)))
	_check(bool(high_rz.get("all_update_once", false)), "All High tier probes strictly use UPDATE_ONCE")

	var rz: SeedReflectionZones = lighting.get_reflection_zones()
	_check(rz != null, "get_reflection_zones() returns mounted SeedReflectionZones")

	var harbor_p: ReflectionProbe = rz.get_probe("harbor_basin")
	var market_p: ReflectionProbe = rz.get_probe("port_market_plaza")
	var canal_p: ReflectionProbe = rz.get_probe("merchant_canal")
	var plaza_p: ReflectionProbe = rz.get_probe("civic_plaza")
	var interior_p: ReflectionProbe = rz.get_probe("cathedral_market_interior")

	_check(harbor_p != null and not harbor_p.interior and harbor_p.update_mode == ReflectionProbe.UPDATE_ONCE,
		"Harbor probe is exterior UPDATE_ONCE")
	_check(market_p != null and market_p.box_projection and market_p.update_mode == ReflectionProbe.UPDATE_ONCE,
		"Port Market Plaza probe uses box_projection + UPDATE_ONCE")
	_check(canal_p != null and canal_p.box_projection and canal_p.update_mode == ReflectionProbe.UPDATE_ONCE,
		"Merchant Canal probe uses box_projection + UPDATE_ONCE")
	_check(plaza_p != null and plaza_p.box_projection and plaza_p.update_mode == ReflectionProbe.UPDATE_ONCE,
		"Acropolis Civic Plaza probe uses box_projection + UPDATE_ONCE")
	_check(interior_p != null and interior_p.interior and interior_p.box_projection and interior_p.update_mode == ReflectionProbe.UPDATE_ONCE,
		"Cathedral/Market Interior probe uses interior + box_projection + UPDATE_ONCE")
	_check(harbor_p.enable_shadows and interior_p.enable_shadows, "High tier enables probe shadows")

	# Medium tier caps active probes to <= 4 and disables probe shadows
	var med_prof: Dictionary = lighting.apply_light_profile("A", "clear", {
		"quality_tier": "Med",
		"platform": "vulkan",
	})
	var med_rz: Dictionary = lighting.sync_reflection_zones(med_prof, 0.1)
	_check(bool(med_rz.get("probes_enabled", false)), "Medium tier keeps reflection probes enabled")
	_check(int(med_rz.get("active_probes", 0)) == 4, "Medium tier enforces max_active_probes=4 cap across 5 zones")
	_check(not harbor_p.enable_shadows and not interior_p.enable_shadows, "Medium tier disables reflection probe shadows")
	_check(bool(med_rz.get("all_update_once", false)), "Medium tier preserves strict UPDATE_ONCE")

	# Ultra tier enables all 5 bounded probes (cap <= 8) with shadows
	var ultra_prof: Dictionary = lighting.apply_light_profile("F", "clear", {
		"quality_tier": "Ultra",
		"platform": "vulkan",
	})
	var ultra_rz: Dictionary = lighting.sync_reflection_zones(ultra_prof, 0.2)
	_check(bool(ultra_rz.get("probes_enabled", false)), "Ultra tier enables reflection probes")
	_check(int(ultra_rz.get("active_probes", 0)) == 5 and int(ultra_rz.get("effective_max_active_probes", 0)) == 8,
		"Ultra tier allows up to 8 active probes (5 active)")
	_check(harbor_p.enable_shadows and plaza_p.enable_shadows, "Ultra tier enables probe shadows")
	_check(bool(ultra_rz.get("all_update_once", false)), "Ultra tier preserves strict UPDATE_ONCE")

	# Live downgrade Ultra -> Low immediately disables all probes (0 active!)
	var down_prof: Dictionary = lighting.apply_light_profile("A", "clear", {
		"quality_tier": "Low",
		"platform": "vulkan",
	})
	var down_rz: Dictionary = lighting.sync_reflection_zones(down_prof, 0.3)
	_check(not bool(down_rz.get("probes_enabled", true)), "Downgrade to Low disables probes_enabled")
	_check(int(down_rz.get("active_probes", -1)) == 0, "Downgrade to Low reduces active_probes to 0")
	_check(not harbor_p.visible and not market_p.visible and not canal_p.visible and not plaza_p.visible and not interior_p.visible,
		"Downgrade to Low hides every ReflectionProbe (0 GPU render cost)")

	root.remove_child(world)
	world.free()


func _test_3_zero_per_frame_cost_and_throttled_weather_shift() -> void:
	var world := Node3D.new()
	world.name = "Delta2PerfWorld"
	root.add_child(world)

	var lighting: CityLighting = CityLightingScript.new() as CityLighting
	lighting.name = "CityLightingPerf"
	world.add_child(lighting)

	var sun := DirectionalLight3D.new()
	world.add_child(sun)

	var clear_prof: Dictionary = lighting.apply_light_profile("B", "clear", {
		"quality_tier": "High",
		"platform": "vulkan",
	})
	lighting.apply_to_scene(sun, null, clear_prof, null, world, 0.0)

	# 60 steady frames at 60 FPS -> strictly 0 probe updates
	var steady_rebakes: int = 0
	for frame_i: int in range(60):
		var t_s: float = float(frame_i) / 60.0
		var res: Dictionary = lighting.sync_reflection_zones(clear_prof, t_s)
		steady_rebakes += int(res.get("rebaked_this_tick", 0))
		_check(bool(res.get("all_update_once", false)), "Frame %d preserves UPDATE_ONCE" % frame_i)
	_check(steady_rebakes == 0, "Zero per-frame GPU reflection probe updates across 60 steady frames (got %d)" % steady_rebakes)

	# Major weather shift (clear -> rain) within High cooldown (5.0s) must NOT stall frame
	var rain_prof: Dictionary = lighting.apply_light_profile("B", "rain", {
		"quality_tier": "High",
		"platform": "vulkan",
	})
	var shift_early: Dictionary = lighting.sync_reflection_zones(rain_prof, 1.5)
	_check(int(shift_early.get("rebaked_this_tick", -1)) == 0 and int(shift_early.get("pending_rebakes", 0)) > 0,
		"Major weather shift inside cooldown queues dirty probes with 0 immediate rebakes")

	# After High cooldown (5.0s), rebakes stagger strictly 1 probe per tick
	var shift_after: Dictionary = lighting.sync_reflection_zones(rain_prof, 6.0)
	_check(int(shift_after.get("rebaked_this_tick", -1)) == 1,
		"High tier staggers weather rebake strictly to 1 probe per tick after cooldown")
	_check(bool(shift_after.get("all_update_once", false)), "Rebaked probes remain strictly UPDATE_ONCE")

	# Low tier never rebakes even on major weather shift after long elapsed time
	var low_storm: Dictionary = lighting.apply_light_profile("A", "storm", {
		"quality_tier": "Low",
		"platform": "vulkan",
	})
	var low_res: Dictionary = lighting.sync_reflection_zones(low_storm, 60.0)
	_check(int(low_res.get("rebaked_this_tick", -1)) == 0 and int(low_res.get("active_probes", -1)) == 0,
		"Low tier performs 0 rebakes and keeps 0 active probes on storm shift")

	var sd: Dictionary = lighting.shutdown_reflection_zones()
	_check(bool(sd.get("shutdown_complete", false)) and int(sd.get("remaining_probes", -1)) == 0,
		"Explicit shutdown_reflection_zones frees all probes cleanly")
	_check(lighting.get_reflection_zones() == null, "get_reflection_zones() returns null after shutdown")

	root.remove_child(world)
	world.free()


func _test_4_external_parent_and_out_of_tree_teardown() -> void:
	# Out-of-tree CityLighting (matches live_409b.gd pattern) freed via lighting.free()
	var detached: CityLighting = CityLightingScript.new() as CityLighting
	var sun := DirectionalLight3D.new()
	var prof: Dictionary = detached.apply_light_profile("F", "dusk", {
		"quality_tier": "Ultra",
		"platform": "vulkan",
	})
	var res: Dictionary = detached.apply_to_scene(sun, null, prof)
	var rz_res: Dictionary = res.get("reflection_zones", {}) as Dictionary
	_check(bool(rz_res.get("mounted", false)) and int(rz_res.get("active_probes", 0)) == 5,
		"Out-of-tree CityLighting mounts reflection zones cleanly")
	sun.free()
	detached.free()

	# In-tree CityLighting with reflection zones mounted on a sibling Node3D parent
	var world := Node3D.new()
	world.name = "Delta2SiblingWorld"
	root.add_child(world)
	var probe_mount := Node3D.new()
	probe_mount.name = "ExternalProbeMount"
	world.add_child(probe_mount)
	var lighting: CityLighting = CityLightingScript.new() as CityLighting
	world.add_child(lighting)

	var p_high: Dictionary = lighting.apply_light_profile("A", "clear", {"quality_tier": "High"})
	lighting.sync_reflection_zones(p_high, 0.0, Vector3.ZERO, probe_mount)
	_check(probe_mount.get_child_count() == 1, "External Node3D mount holds CityReflectionZones node")

	# Removing CityLighting triggers _exit_tree() -> cleanly frees external CityReflectionZones too
	world.remove_child(lighting)
	lighting.free()
	_check(probe_mount.get_child_count() == 0, "CityLighting._exit_tree() cleans up externally mounted CityReflectionZones")

	root.remove_child(world)
	world.free()

extends SceneTree

## WP-PERF-2 Headless Verification Suite (`headless_perf_quality_tiers.gd`).
##
## Run:
##   godot --headless --path godot --script res://tests/headless_perf_quality_tiers.gd
##
## Verifies RTX 4060 8 GB quality tiers, shadow cascade alignment, SunshineClouds2
## step budgets, and flagship hall focal light shadow pooling:
##   1. All 4 tiers (Low / Medium / High / Ultra) enforce msaa_3d == 0 whenever
##      use_taa == true (zero MSAA+TAA stacking, zero double temporal AA).
##   2. High tier reconciles planar_reflection_enabled == false with
##      SeedWaterDomainRenderer SSOT, targets RTX 4060 1080p60 (2048 2-split
##      135m shadows, 1024 positional atlas, fixture_shadow_lights_max=2,
##      half-res contact SSAO, SSIL OFF, SSR 28 steps, VolFog 128m/28/[64,64,64],
##      8x aniso, TAA, indoor VoxelGI, tightened shadow/vis distances).
##   3. Ultra tier keeps full showcase fidelity (4096 4-split, SSIL ON, SSR <= 48,
##      VolFog <= 64, 8 GB-safe SDFGI cell size >= 0.35m, msaa_3d == 0 with TAA);
##      SeedPerfTelemetryV2 monotonicity stays 100% green.
##   4. shadow_zones.gd aligns all 4 tiers with SeedQualityProfile (High <= 200.0m
##      [15, 50, 115, 200], Ultra <= 320.0m [22, 80, 180, 320]).
##   5. SeedSunshineCloudsBridge caps High <= 96 steps (lighting <= 12, scale >= 2)
##      and Ultra <= 140 steps (lighting <= 16, scale >= 2).
##   6. Flagship hall FocalDaisLight routes through SeedFixtureLighting global
##      shadow-caster budget (Low=0, Med<=1, High<=2, Ultra<=4) with strict parity
##      against SeedQualityProfile.fixture_shadow_lights_max across all 4 tiers,
##      disables shadows out of range or when outranked, and auto-registers on tree entry.
##   7. Strict orphan_delta == 0 and root_delta == 0 after full teardown.

const FixtureLightingScript: Script = preload("res://scripts/seed_fixture_lighting.gd")
const ShadowZonesScript: Script = preload("res://scripts/shadow_zones.gd")
const FlagshipHallsScript: Script = preload("res://scripts/seed_grand_flagship_halls.gd")
const WaterDomainScript: Script = preload("res://scripts/seed_water_domain_renderer.gd")

var _checks: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _initialize() -> void:
	call_deferred("_run")


func _expect(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] ", msg)


func _approx(a: float, b: float, eps: float = 0.01) -> bool:
	return absf(a - b) <= eps


func _run() -> void:
	await process_frame
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_before: int = root.get_child_count()

	_test_1_quality_tiers_and_rtx4060_guardrails()
	_test_2_shadow_zones_alignment()
	_test_3_sunshine_clouds_budgets()
	_test_4_flagship_and_pooled_focal_shadow_cap()

	SeedLightingFrame.reset_diagnostics()
	await process_frame

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_after: int = root.get_child_count()
	var orphan_delta: int = orphans_after - orphans_before
	var root_delta: int = root_after - root_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_perf_quality_tiers checks=%d orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_perf_quality_tiers checks=%d failures=%d orphan_delta=%d" % [
			_checks, _failures.size(), orphan_delta
		])
		quit(1)


func _test_1_quality_tiers_and_rtx4060_guardrails() -> void:
	# 1. All 4 tiers enforce msaa_3d == 0 when use_taa == true, zero double temporal AA,
	#    and strict SeedFixtureLighting.TIER_POLICY shadow_cap parity with SeedQualityProfile
	for tier: String in SeedQualityProfile.QUALITY_TIERS:
		var prof: Dictionary = SeedQualityProfile.get_profile(tier)
		var fl_tier: Dictionary = FixtureLightingScript.TIER_POLICY[tier] as Dictionary
		_expect(
			int(fl_tier["shadow_cap"]) == int(prof["fixture_shadow_lights_max"]),
			"Tier %s SeedFixtureLighting.TIER_POLICY shadow_cap (%d) == SeedQualityProfile fixture_shadow_lights_max (%d)" % [
				tier, int(fl_tier["shadow_cap"]), int(prof["fixture_shadow_lights_max"])
			]
		)
		if bool(prof["use_taa"]):
			_expect(int(prof["msaa_3d"]) == 0, "Tier %s enforces msaa_3d == 0 when use_taa == true (got %d)" % [tier, int(prof["msaa_3d"])])
			_expect(int(prof["screen_space_aa"]) == 0, "Tier %s disables FXAA when use_taa == true" % tier)
		_expect(not bool(prof["double_temporal_aa"]), "Tier %s never enables double temporal AA" % tier)
		for sc: float in [1.0, 0.85, 0.75]:
			var aa: Dictionary = SeedQualityProfile.resolve_aa_contract(tier, sc)
			if bool(aa["use_taa"]):
				_expect(int(aa["msaa_3d"]) == 0, "Tier %s scale=%.2f AA contract enforces msaa_3d == 0 with TAA" % [tier, sc])
			_expect(not bool(aa["double_temporal_aa"]), "Tier %s scale=%.2f AA contract has zero double temporal AA" % [tier, sc])

	# 2. High tier RTX 4060 1080p60 GPU stack & tightened shadow/vis contracts
	var high_p: Dictionary = SeedQualityProfile.get_profile("High")
	var high_water_cfg: Dictionary = WaterDomainScript.REFLECTION_TIER_CONFIGS["High"] as Dictionary
	_expect(not bool(high_p["planar_reflection_enabled"]), "High planar_reflection_enabled == false")
	_expect(bool(high_p["planar_reflection_enabled"]) == bool(high_water_cfg["planar_reflection_enabled"]), "High planar_reflection_enabled matches SeedWaterDomainRenderer SSOT")
	_expect(not bool(high_p["water_ssr_enabled"]), "High water_ssr_enabled == false (matches SeedWaterDomainRenderer High)")
	_expect(int(high_p["directional_shadow_size"]) == 2048, "High directional_shadow_size == 2048 (got %d)" % int(high_p["directional_shadow_size"]))
	_expect(int(high_p["directional_shadow_splits"]) == 2 and int(high_p["shadow_mode"]) == int(DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS), "High uses 2-split directional shadows")
	_expect(_approx(float(high_p["directional_shadow_max_distance_m"]), 135.0), "High directional_shadow_max_distance_m == 135.0 (got %.1f)" % float(high_p["directional_shadow_max_distance_m"]))
	_expect(not bool(high_p["shadow_blend_splits"]), "High shadow_blend_splits == false")
	_expect(int(high_p["shadow_soft_quality"]) == 1, "High shadow_soft_quality == 1 (got %d)" % int(high_p["shadow_soft_quality"]))
	_expect(int(high_p["positional_shadow_atlas_size"]) == 1024 and int(high_p["shadow_atlas_size"]) == 1024, "High positional shadow atlas == 1024")
	_expect(int(high_p["fixture_shadow_lights_max"]) == 2, "High fixture_shadow_lights_max == 2 (got %d)" % int(high_p["fixture_shadow_lights_max"]))
	_expect(bool(high_p["ssao_enabled"]) and _approx(float(high_p["ssao_radius"]), 0.55) and _approx(float(high_p["ssao_detail"]), 0.50), "High keeps crisp contact SSAO (radius=0.55, detail=0.50)")
	_expect(not bool(high_p["ssil_enabled"]), "High disables SSIL for RTX 4060 1080p60 budget")
	_expect(bool(high_p["ssr_enabled"]) and int(high_p["ssr_max_steps"]) == 28, "High SSR uses 28 steps (got %d)" % int(high_p["ssr_max_steps"]))
	_expect(int(high_p.get("ssr_rtx4060_target_steps", 99)) == 28, "High exposes RTX 4060 SSR target == 28 steps")
	_expect(bool(high_p["volumetric_fog_enabled"]) and _approx(float(high_p["volumetric_fog_length_m"]), 128.0), "High volumetric_fog_length_m == 128.0")
	_expect(int(high_p["volumetric_fog_samples"]) == 28 and int(high_p["fog_steps"]) == 28, "High volumetric_fog_samples & fog_steps == 28 (got %d/%d)" % [int(high_p["volumetric_fog_samples"]), int(high_p["fog_steps"])])
	_expect((high_p["volumetric_fog_froxels"] as Array) == [64, 64, 64], "High volumetric_fog_froxels == [64, 64, 64] (got %s)" % str(high_p["volumetric_fog_froxels"]))
	_expect(_approx(float(high_p["temporal_reprojection_amount"]), 0.88), "High keeps volumetric temporal_reprojection == 0.88")
	_expect(int(high_p["aniso_level"]) == 8, "High aniso_level == 8 (got %d)" % int(high_p["aniso_level"]))
	_expect(bool(high_p["use_taa"]) and bool(high_p["voxelgi_enabled"]) and bool(high_p["glow_enabled"]), "High preserves TAA, indoor VoxelGI, and glow")
	_expect(_approx(float(high_p["district_shadow_distance_m"]), 95.0), "High district_shadow_distance_m == 95.0")
	_expect(_approx(float(high_p["citadel_shadow_distance_m"]), 160.0), "High citadel_shadow_distance_m == 160.0")
	_expect(_approx(float(high_p["plinth_shadow_distance_m"]), 80.0), "High plinth_shadow_distance_m == 80.0")
	_expect(_approx(float(high_p["prop_shadow_distance_m"]), 45.0), "High prop_shadow_distance_m == 45.0")
	_expect(_approx(float(high_p["prop_medium_vis_end_m"]), 140.0), "High prop_medium_vis_end_m == 140.0")
	_expect(_approx(float(high_p["prop_small_vis_end_m"]), 72.0), "High prop_small_vis_end_m == 72.0")

	var high_strict: Dictionary = SeedQualityProfile.get_profile("High", {"rtx4060_strict_budget": true})
	_expect(int(high_strict["ssr_max_steps"]) <= 28, "High rtx4060_strict_budget clamps ssr_max_steps <= 28 (got %d)" % int(high_strict["ssr_max_steps"]))

	# 3. Ultra tier uncompromised showcase & 8 GB VRAM safety
	var ultra_p: Dictionary = SeedQualityProfile.get_profile("Ultra")
	_expect(int(ultra_p["directional_shadow_size"]) == 4096 and int(ultra_p["directional_shadow_splits"]) == 4, "Ultra keeps 4096 4-split directional shadows")
	_expect(bool(ultra_p["ssil_enabled"]), "Ultra keeps SSIL enabled")
	_expect(int(ultra_p["aniso_level"]) == 16, "Ultra keeps 16x anisotropic filtering")
	_expect(int(ultra_p["ssr_max_steps"]) <= 48, "Ultra ssr_max_steps <= 48 (got %d)" % int(ultra_p["ssr_max_steps"]))
	_expect(int(ultra_p["volumetric_fog_samples"]) <= 64, "Ultra volumetric_fog_samples <= 64 (got %d)" % int(ultra_p["volumetric_fog_samples"]))
	_expect(float(ultra_p["sdfgi_min_cell_size"]) >= 0.35, "Ultra SDFGI min_cell_size >= 0.35m for 8 GB headroom (got %.3f)" % float(ultra_p["sdfgi_min_cell_size"]))
	_expect(bool(ultra_p["use_taa"]) and int(ultra_p["msaa_3d"]) == 0, "Ultra enforces TAA without MSAA stacking")
	_expect(bool(ultra_p["planar_reflection_enabled"]), "Ultra keeps planar_reflection_enabled == true")

	# 4. Monotonicity across all 4 tiers stays green
	var mono: Dictionary = SeedPerfTelemetryV2.verify_tier_budget_monotonicity()
	_expect(bool(mono.get("ok", false)), "SeedPerfTelemetryV2 tier monotonicity passed: %s" % str(mono.get("violations", [])))


func _test_2_shadow_zones_alignment() -> void:
	var sz: Node = ShadowZonesScript.new()
	var sun := DirectionalLight3D.new()

	var expected_max_by_tier: Dictionary = {
		"Low": 110.0,
		"Medium": 150.0,
		"High": 200.0,
		"Ultra": 320.0,
	}
	for tier: String in ["Low", "Medium", "High", "Ultra"]:
		var qp: Dictionary = SeedQualityProfile.get_profile(tier)
		for elev: float in [10.0, 28.0, 62.0]:
			var cfg: Dictionary = sz.call("build_shadow_config", tier, elev) as Dictionary
			var chk: Dictionary = sz.call("validate_split_monotonicity", cfg) as Dictionary
			_expect(bool(chk["ok"]), "ShadowZones split monotonicity & bias valid for %s @ %.0f deg" % [tier, elev])
			_expect(_approx(float(cfg["max_distance_m"]), float(expected_max_by_tier[tier]), 0.05), "ShadowZones %s max_distance == %.1fm (got %.1f)" % [tier, float(expected_max_by_tier[tier]), float(cfg["max_distance_m"])])
			_expect(float(qp["directional_shadow_max_distance_m"]) <= float(cfg["max_distance_m"]) + 0.05, "SeedQualityProfile %s shadow max distance (%.1fm) stays within ShadowZones ceiling (%.1fm)" % [tier, float(qp["directional_shadow_max_distance_m"]), float(cfg["max_distance_m"])])
			if tier == "Ultra":
				_expect(_approx(float(cfg["max_distance_m"]), float(qp["directional_shadow_max_distance_m"]), 0.05), "ShadowZones Ultra matches SeedQualityProfile 320m shadow max distance")

	var high_cfg: Dictionary = sz.call("build_shadow_config", "High", 35.0) as Dictionary
	_expect(float(high_cfg["max_distance_m"]) <= 200.0, "ShadowZones High max_distance <= 200.0m")
	_expect(
		_approx(float(high_cfg["split1_m"]), 15.0)
		and _approx(float(high_cfg["split2_m"]), 50.0)
		and _approx(float(high_cfg["split3_m"]), 115.0)
		and _approx(float(high_cfg["split4_m"]), 200.0),
		"ShadowZones High splits == [15, 50, 115, 200] (got [%.1f, %.1f, %.1f, %.1f])" % [
			float(high_cfg["split1_m"]), float(high_cfg["split2_m"]), float(high_cfg["split3_m"]), float(high_cfg["split4_m"])
		]
	)
	sz.call("apply_to_light", sun, high_cfg)
	_expect(sun.directional_shadow_max_distance <= 200.0 + 0.01, "Applied High DirectionalLight3D shadow max_distance <= 200.0m")

	var ultra_cfg: Dictionary = sz.call("build_shadow_config", "Ultra", 35.0) as Dictionary
	_expect(float(ultra_cfg["max_distance_m"]) <= 320.0, "ShadowZones Ultra max_distance <= 320.0m")
	sz.call("apply_to_light", sun, ultra_cfg)
	_expect(sun.directional_shadow_max_distance <= 320.0 + 0.01, "Applied Ultra DirectionalLight3D shadow max_distance <= 320.0m")

	sun.free()
	sz.free()


func _test_3_sunshine_clouds_budgets() -> void:
	var high_cfg: Dictionary = SeedSunshineCloudsBridge.get_tier_preset("High")
	var ultra_cfg: Dictionary = SeedSunshineCloudsBridge.get_tier_preset("Ultra")

	_expect(float(high_cfg["max_step_count"]) <= 96.0, "SunshineClouds2 High max_step_count <= 96 (got %.1f)" % float(high_cfg["max_step_count"]))
	_expect(float(high_cfg["max_lighting_steps"]) <= 12.0, "SunshineClouds2 High max_lighting_steps <= 12 (got %.1f)" % float(high_cfg["max_lighting_steps"]))
	_expect(int(high_cfg["resolution_scale"]) >= 2, "SunshineClouds2 High resolution_scale >= 2 (got %d)" % int(high_cfg["resolution_scale"]))

	_expect(float(ultra_cfg["max_step_count"]) <= 140.0, "SunshineClouds2 Ultra max_step_count <= 140 (got %.1f)" % float(ultra_cfg["max_step_count"]))
	_expect(float(ultra_cfg["max_lighting_steps"]) <= 16.0, "SunshineClouds2 Ultra max_lighting_steps <= 16 (got %.1f)" % float(ultra_cfg["max_lighting_steps"]))
	_expect(int(ultra_cfg["resolution_scale"]) >= 2, "SunshineClouds2 Ultra resolution_scale >= 2 quarter-res temporal (got %d)" % int(ultra_cfg["resolution_scale"]))

	var bridge := SeedSunshineCloudsBridge.new()
	_expect(SeedSunshineCloudsBridge.is_headless_runtime(), "SunshineClouds2 detects headless runtime cleanly")
	var cleanup_rep: Dictionary = bridge.cleanup()
	_expect(int(cleanup_rep.get("tracked_rids", -1)) == 0, "SunshineClouds2 cleanup leaves 0 tracked RIDs")


func _make_street_socket(id: String, pos: Vector3) -> Dictionary:
	return {
		"id": id,
		"position": pos,
		"halo_position": pos,
		"color": Color(1.0, 0.78, 0.48, 1.0),
		"radius": 10.0,
		"energy": 2.0,
		"lens_size": Vector3(0.12, 0.18, 0.12),
		"halo_radius": 0.40,
		"kind": "street_lamp",
		"source": "perf_test",
	}


func _count_active_shadows(pool: Node3D, focal_lights: Array[Light3D]) -> int:
	var count: int = 0
	for child: Node in pool.get_children():
		if child is OmniLight3D:
			var ol := child as OmniLight3D
			if ol.visible and ol.shadow_enabled:
				count += 1
	for fl: Light3D in focal_lights:
		if fl != null and is_instance_valid(fl) and fl.is_inside_tree() and fl.is_visible_in_tree() and fl.shadow_enabled:
			count += 1
	return count


func _test_4_flagship_and_pooled_focal_shadow_cap() -> void:
	var world := Node3D.new()
	world.name = "Perf2FocalPoolWorld"
	root.add_child(world)

	var pool: Node3D = FixtureLightingScript.new() as Node3D
	pool.name = "SeedFixtureLighting"
	world.add_child(pool)

	# 1. Hydrate real Greyharbor flagship hall shells (without GLB furnishings for fast deterministic run)
	var halls_holder := Node3D.new()
	halls_holder.name = "FlagshipHolder"
	var fh_res: Dictionary = FlagshipHallsScript.hydrate_capital_flagship_halls(
		{"cityId": "pilot_port_hydro_megacity"},
		halls_holder,
		null,
		null,
		{"with_collision": false, "with_lighting": true, "with_sunbeams": false}
	)
	_expect(int(fh_res.get("hall_count", 0)) == 2, "Hydrated 2 real Greyharbor flagship halls for focal light pooling check")

	var halls_root: Node = halls_holder.get_node_or_null("GrandFlagshipHalls")
	var flagship_focal_lights: Array[Light3D] = []
	if halls_root != null:
		for hnode: Node in halls_root.get_children():
			var fl: Light3D = hnode.get_node_or_null("HallLighting/FocalDaisLight") as Light3D
			if fl != null:
				flagship_focal_lights.append(fl)
				_expect(not fl.shadow_enabled, "Flagship %s FocalDaisLight starts un-shadowed before pooling" % hnode.name)
				_expect(bool(fl.get_meta("pooled_focal_shadow", false)), "Flagship %s FocalDaisLight tagged pooled_focal_shadow" % hnode.name)
				if fl is OmniLight3D:
					_expect((fl as OmniLight3D).omni_shadow_mode == OmniLight3D.SHADOW_DUAL_PARABOLOID, "Flagship %s FocalDaisLight uses dual-paraboloid shadows" % hnode.name)
	_expect(flagship_focal_lights.size() == 2, "Located both flagship FocalDaisLight nodes")

	# Adding flagship halls into the tree must auto-register their focal lights with SeedFixtureLighting
	world.add_child(halls_holder)
	_expect(int(pool.call("get_pooled_focal_light_count")) == 2, "Flagship FocalDaisLights auto-registered on tree_entered (got %d)" % int(pool.call("get_pooled_focal_light_count")))

	# Move viewer right inside first flagship hall during DAYTIME (noon sun = +55 deg)
	var hall0_pos: Vector3 = flagship_focal_lights[0].global_position
	pool.call("update_viewer", hall0_pos + Vector3(0.0, -2.0, 2.0), "High", 55.0)
	_expect(flagship_focal_lights[0].shadow_enabled, "Nearby flagship FocalDaisLight receives pooled shadow slot on High")

	# Move viewer far away from all halls (200m offset) -> shadow_enabled must turn OFF
	pool.call("update_viewer", hall0_pos + Vector3(200.0, 0.0, 200.0), "High", 55.0)
	for fl: Light3D in flagship_focal_lights:
		_expect(not fl.shadow_enabled, "Out-of-range flagship FocalDaisLight disables shadow_enabled")

	# 2. Stress test: 6 pooled focal lights + 6 exterior streetlamps all within 16m at NIGHT
	FlagshipHallsScript.teardown_flagship_halls(halls_holder)
	world.remove_child(halls_holder)
	halls_holder.free()
	flagship_focal_lights.clear()

	var stress_root := Node3D.new()
	stress_root.name = "FocalStressRoot"
	world.add_child(stress_root)

	var stress_focals: Array[Light3D] = []
	for i: int in range(6):
		var ol := OmniLight3D.new()
		ol.name = "StressFocal_%02d" % i
		ol.position = Vector3(float(i + 1) * 2.2, 3.0, 0.0)
		ol.light_energy = 3.8
		ol.omni_range = 18.0
		ol.shadow_enabled = true # Intentionally true before registration; pool MUST clamp it!
		stress_root.add_child(ol)
		var reg_ok: bool = bool(pool.call("register_pooled_focal_light", ol, 0, 28.0))
		_expect(reg_ok, "Registered StressFocal_%02d in shadow pool" % i)
		stress_focals.append(ol)

	for j: int in range(6):
		var sock: Array[Dictionary] = [_make_street_socket("wick", Vector3(0.0, 2.4, 0.0))]
		pool.call("register_fixture", stress_root, "lamp_%02d" % j, "post_%02d" % j, Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, float(j + 1) * 2.4)), sock, "city")

	for tier: String in ["Low", "Medium", "High", "Ultra"]:
		pool.call("update_viewer", Vector3.ZERO, tier, -14.0)
		var policy_tier: Dictionary = FixtureLightingScript.TIER_POLICY[tier] as Dictionary
		var cap: int = int(policy_tier["shadow_cap"])
		var actual_total: int = _count_active_shadows(pool, stress_focals)
		var st: Dictionary = pool.call("get_stats") as Dictionary
		var audit: Dictionary = pool.call("audit_fixture_bindings") as Dictionary
		_expect(actual_total <= cap and actual_total == cap, "Tier %s combined fixture+focal shadow lights == %d (got %d)" % [tier, cap, actual_total])
		_expect(int(st["active_shadow_lights"]) == actual_total, "Tier %s get_stats active_shadow_lights matches live scene count" % tier)
		_expect(bool(audit["ok"]) and bool(audit["shadow_budget_respected"]), "Tier %s audit_fixture_bindings respects global shadow cap" % tier)

	# 3. Priority tie-breaking on Medium (shadow_cap = 1) at identical distance (10m)
	pool.call("shutdown")
	world.remove_child(stress_root)
	stress_root.free()

	var prio_root := Node3D.new()
	prio_root.name = "PriorityTieBreakRoot"
	world.add_child(prio_root)
	var low_prio := OmniLight3D.new()
	low_prio.name = "LowPriorityFocal"
	low_prio.position = Vector3(10.0, 2.0, 0.0)
	low_prio.light_energy = 3.5
	prio_root.add_child(low_prio)
	var high_prio := OmniLight3D.new()
	high_prio.name = "HighPriorityFocal"
	high_prio.position = Vector3(-10.0, 2.0, 0.0)
	high_prio.light_energy = 3.5
	prio_root.add_child(high_prio)
	pool.call("register_pooled_focal_light", low_prio, 2, 28.0)
	pool.call("register_pooled_focal_light", high_prio, 0, 28.0)
	pool.call("update_viewer", Vector3.ZERO, "Medium", 55.0)
	_expect(high_prio.shadow_enabled and not low_prio.shadow_enabled, "Higher-priority (0) focal light beats lower-priority (2) at equal distance")

	# Teardown cleanly
	pool.call("shutdown")
	_expect(not high_prio.shadow_enabled and not low_prio.shadow_enabled, "shutdown() disables shadow_enabled on registered external focal lights")
	world.remove_child(prio_root)
	prio_root.free()
	world.remove_child(pool)
	pool.free()
	root.remove_child(world)
	world.free()

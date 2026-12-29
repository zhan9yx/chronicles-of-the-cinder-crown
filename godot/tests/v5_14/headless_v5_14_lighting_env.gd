extends SceneTree

## V5-14 Headless Verification Suite:
##   godot --headless --path godot --script res://tests/v5_14/headless_v5_14_lighting_env.gd
##
## Verifies:
##   1. Deterministic replay of all 4 all-weather baselines (noon_clear, overcast_rain,
##      dusk, night) across native atmosphere and legacy/calibration modes, with bright
##      noon and overcast standing cleanly on their own without warm/dusk masking.
##   2. Cross-system sun direction agreement (<= 0.5 deg) across DirectionalLight3D,
##      RenderingServer seed_sun_dir shader global, SeedLightingFrame, and CityLighting
##      (plus adversarial drift detection & single-writer restoration).
##   3. District fixture lighting hierarchy (primary_street, corner_fill, shopfront_window,
##      interior_spill) bound strictly to real fixtures & building entrances, strict
##      quality-tier shadow caps, 0 duplicate shadow lights (twin-arm + cross-owner overlap),
##      0 unmatched fixtures, and 0 orphan lights (plus adversarial orphan detection).
##   4. Wet-surface mirror-glaze prevention (roughness floor + puddle-mask modulation,
##      no uniform 0.0 roughness glaze, plus adversarial uniform-glaze rejection).
##   5. Zero double fogging (native distance fog + local FogVolume grid vs global
##      VolumetricFog vs SeedAerialCompositor vs CityLighting distance_haze shader,
##      plus adversarial double-fog detection).
##   6. Quality-tier budget invariance across Low / Medium / High / Ultra, honest
##      gpu_verified == false under --headless, and 0 orphan/RID leaks on teardown.

const FixtureLightingScript = preload("res://scripts/seed_fixture_lighting.gd")
const CityLightingScript = preload("res://scripts/city_lighting.gd")
const DiagnosticsScript = preload("res://scripts/v5_environment_diagnostics.gd")

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] ", msg)


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_before: int = root.get_child_count()

	_test_1_four_baseline_deterministic_replay()
	_test_2_cross_system_sun_direction_agreement()
	_test_3_district_fixture_hierarchy_and_dedup()
	_test_4_wet_surface_mirror_glaze_prevention()
	_test_5_zero_double_fogging_and_adversarial_guards()
	_test_6_quality_tier_budget_invariance()

	SeedLightingFrame.reset_diagnostics()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - orphans_before
	var root_delta: int = root.get_child_count() - root_children_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_v5_14_lighting_env checks=%d orphan_delta=%d gpu_verified=false" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v5_14_lighting_env passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


func _make_rig(rig_name: String, native_atmosphere: bool = true) -> Dictionary:
	var world := Node3D.new()
	world.name = rig_name
	root.add_child(world)

	var vp := SubViewport.new()
	vp.name = "TestViewport"
	vp.size = Vector2i(1920, 1080)
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	world.add_child(vp)

	var mount := Node3D.new()
	mount.name = "SunMount"
	vp.add_child(mount)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	mount.add_child(sun)

	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	world_env.environment = Environment.new()
	vp.add_child(world_env)
	if native_atmosphere:
		SeedLightingFrame.enable_native_atmosphere(world_env)

	var pool: Node3D = FixtureLightingScript.new()
	pool.name = "SeedFixtureLighting"
	vp.add_child(pool)

	var cam := Camera3D.new()
	cam.name = "MainCamera"
	cam.current = true
	vp.add_child(cam)

	return {
		"world": world,
		"viewport": vp,
		"mount": mount,
		"sun": sun,
		"world_env": world_env,
		"pool": pool,
		"camera": cam,
	}


func _teardown_rig(rig: Dictionary) -> void:
	var world: Node3D = rig["world"] as Node3D
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment
	var pool: Node3D = rig["pool"] as Node3D
	if is_instance_valid(pool) and pool.has_method("shutdown"):
		pool.call("shutdown")
	SeedLightingFrame.clear_target_state(world_env, sun)
	if is_instance_valid(world_env):
		world_env.environment = null
		world_env.compositor = null
	root.remove_child(world)
	world.free()


func _make_socket(
	id: String,
	pos: Vector3,
	kind: String = "street_lamp",
	energy: float = 2.0,
	radius: float = 11.0,
	role: String = ""
) -> Dictionary:
	var rec: Dictionary = {
		"id": id,
		"position": pos,
		"halo_position": pos,
		"color": Color(1.0, 0.78, 0.48, 1.0),
		"radius": radius,
		"energy": energy,
		"lens_size": Vector3(0.12, 0.18, 0.12),
		"halo_radius": 0.40,
		"kind": kind,
		"source": "v5_14_test",
		"vfx_anchor_id": "",
	}
	if not role.is_empty():
		rec["hierarchy_role"] = role
	return rec


func _populate_district_fixtures(parent_node: Node, pool: Node3D) -> Dictionary:
	var street := Node3D.new()
	street.name = "DistrictStreetLamps"
	parent_node.add_child(street)

	# 1. Primary street lamps (including a twin-arm post on the same placement)
	var twin_sockets: Array[Dictionary] = [
		_make_socket("left_wick", Vector3(-0.55, 3.1, 0.0), "street_lamp", 2.2, 12.0, "primary_street"),
		_make_socket("right_wick", Vector3(0.55, 3.1, 0.0), "street_lamp", 2.2, 12.0, "primary_street"),
	]
	var twin_count: int = int(pool.call("register_fixture", street, "twinarm_lamppost", "post_twin_01", Transform3D(Basis.IDENTITY, Vector3(2.0, 0.0, 2.0)), twin_sockets, "city"))

	# Intentionally place an overlapping duplicate lamp from a second owner within 0.35m of post_twin_01
	var overlap_owner := Node3D.new()
	overlap_owner.name = "OverlapLampOwner"
	parent_node.add_child(overlap_owner)
	var overlap_sockets: Array[Dictionary] = [
		_make_socket("dup_wick", Vector3(-0.35, 3.05, 0.10), "street_lamp", 2.0, 12.0, "primary_street"),
	]
	var overlap_count: int = int(pool.call("register_fixture", overlap_owner, "street_lamp_dup", "post_overlap_01", Transform3D(Basis.IDENTITY, Vector3(2.0, 0.0, 2.0)), overlap_sockets, "city"))

	var primary_count := twin_count + overlap_count
	for i in range(4):
		var p_sock: Array[Dictionary] = [
			_make_socket("wick", Vector3(0.0, 3.0, 0.0), "street_lamp" if (i % 2 == 0) else "brazier", 2.1, 12.0, "primary_street"),
		]
		primary_count += int(pool.call("register_fixture", street, "main_lamp_%02d" % i, "main_%02d" % i, Transform3D(Basis.IDENTITY, Vector3(float(i + 1) * 5.0, 0.0, 0.0)), p_sock, "city"))

	# 2. Corner fill lights (wall sconces / alley corner lanterns)
	var corners := Node3D.new()
	corners.name = "DistrictCorners"
	parent_node.add_child(corners)
	var corner_count := 0
	for c in range(2):
		var c_sock: Array[Dictionary] = [
			_make_socket("sconce_%d" % c, Vector3(0.0, 2.5, 0.0), "wall_sconce", 1.5, 10.0, "corner_fill"),
		]
		corner_count += int(pool.call("register_fixture", corners, "corner_sconce", "corner_%02d" % c, Transform3D(Basis.IDENTITY, Vector3(-4.0 - float(c) * 4.0, 0.0, 3.0)), c_sock, "city"))

	# 3. Building shopfront windows & entrance interior warm spill
	var shop_building := Node3D.new()
	shop_building.name = "HarborBakeryBuilding"
	parent_node.add_child(shop_building)
	var entrance_specs: Array[Dictionary] = [
		{
			"id": "shop_window_left",
			"position": Vector3(-1.8, 1.8, 1.2),
			"kind": "shopfront_window",
			"hierarchy_role": "shopfront_window",
			"energy": 1.4,
			"radius": 8.0,
		},
		{
			"id": "shop_window_right",
			"position": Vector3(1.8, 1.8, 1.2),
			"kind": "shopfront_window",
			"hierarchy_role": "shopfront_window",
			"energy": 1.4,
			"radius": 8.0,
		},
		{
			"id": "front_door_spill",
			"position": Vector3(0.0, 1.6, 0.8),
			"kind": "interior_spill",
			"hierarchy_role": "interior_spill",
			"energy": 1.2,
			"radius": 7.0,
		},
	]
	var entrance_count: int = int(pool.call(
		"register_building_entrance_lights",
		shop_building,
		"harbor_bakery_t2",
		"bldg_bakery_01",
		Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, -4.0)),
		entrance_specs,
		"city"
	))

	return {
		"street": street,
		"overlap_owner": overlap_owner,
		"corners": corners,
		"shop_building": shop_building,
		"primary_count": primary_count,
		"corner_count": corner_count,
		"entrance_count": entrance_count,
	}


# ============================================================================
# 1. Deterministic 4-Baseline Replay (Native & Legacy Paths)
# ============================================================================

func _test_1_four_baseline_deterministic_replay() -> void:
	SeedLightingFrame.reset_diagnostics()
	var names: Array[String] = SeedLightingFrame.get_v5_baseline_names()
	_expect(names == ["noon_clear", "overcast_rain", "dusk", "night"], "V5-14 exposes exact 4 baselines: noon_clear, overcast_rain, dusk, night")

	for native_mode: bool in [true, false]:
		var rig: Dictionary = _make_rig("V5Replay_%s" % ("Native" if native_mode else "Legacy"), native_mode)
		var vp: SubViewport = rig["viewport"] as SubViewport
		var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
		var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment
		var pool: Node3D = rig["pool"] as Node3D
		_populate_district_fixtures(vp, pool)

		var report: Dictionary = DiagnosticsScript.run_all_weather_replay_audit(
			sun, world_env, pool, "High", Vector3.ZERO,
			{"scene_root": vp, "viewport": vp, "tick_base": 1100 if native_mode else 1200}
		)
		_expect(bool(report["ok"]), "4-baseline replay audit passed (%s): %s" % ["native" if native_mode else "legacy", str(report.get("baselines", {}).keys())])
		_expect(bool(report["replay_deterministic"]), "4-baseline replay is 100%% deterministic across 2 passes (%s)" % ("native" if native_mode else "legacy"))
		_expect(int(report["duplicate_shadow_lights"]) == 0, "Zero duplicate shadow lights across 4 baselines (%s)" % ("native" if native_mode else "legacy"))
		_expect(int(report["unmatched_fixtures"]) == 0, "Zero unmatched fixtures across 4 baselines (%s)" % ("native" if native_mode else "legacy"))
		_expect(not bool(report["double_fog_active"]), "Zero double fog across 4 baselines (%s)" % ("native" if native_mode else "legacy"))
		_expect(float(report["sun_dir_error_deg"]) <= 0.5, "Sun direction error <= 0.5 deg across 4 baselines (got %.4f)" % float(report["sun_dir_error_deg"]))
		_expect(not bool(report["gpu_verified"]) and bool(report["is_headless"]), "Honest gpu_verified == false under --headless (%s)" % ("native" if native_mode else "legacy"))

		# Verify all 4 baseline signatures are distinct
		var sigs: Dictionary = report["pass_1_signatures"] as Dictionary
		var unique_sigs: Dictionary = {}
		for bid: String in names:
			var s: String = str(sigs.get(bid, ""))
			_expect(not s.is_empty(), "Baseline %s produced non-empty signature" % bid)
			unique_sigs[s] = true
		_expect(unique_sigs.size() == 4, "All 4 baselines produce 4 distinct environment signatures (%s)" % ("native" if native_mode else "legacy"))

		# Verify standalone noon_clear and overcast_rain have ZERO warm/dusk masking
		var f_noon: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame("noon_clear", "High")
		var noon_sun: Dictionary = f_noon["sun"] as Dictionary
		var noon_amb: Dictionary = f_noon["ambient"] as Dictionary
		var noon_sky: Dictionary = f_noon["sky"] as Dictionary
		var noon_hor: Color = noon_sky["horizon_color"] as Color
		_expect(float(noon_sun["elevation_deg"]) >= 45.0, "noon_clear stands on high midday sun (%.1f deg)" % float(noon_sun["elevation_deg"]))
		_expect(noon_hor.b > noon_hor.r + 0.20, "noon_clear horizon is crisp daylight blue, not dusk orange (b=%.3f vs r=%.3f)" % [noon_hor.b, noon_hor.r])
		_expect(float((f_noon["metrics"] as Dictionary)["sun_to_ambient_ratio"]) >= 4.5, "noon_clear maintains crisp sun/ambient contrast >= 4.5")
		_expect(is_zero_approx(float((f_noon["intent"] as Dictionary)["wetness"])), "noon_clear stays strictly dry")

		var f_over_rain: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame("overcast_rain", "High")
		var or_sun_col: Color = (f_over_rain["sun"] as Dictionary)["color"] as Color
		var or_hor: Color = (f_over_rain["sky"] as Dictionary)["horizon_color"] as Color
		var or_fx: Dictionary = f_over_rain["post_fx"] as Dictionary
		_expect(or_sun_col.b >= or_sun_col.r, "overcast_rain sun stays cool/neutral without warm dusk masking (b=%.3f >= r=%.3f)" % [or_sun_col.b, or_sun_col.r])
		_expect(or_hor.b >= or_hor.r, "overcast_rain sky horizon stays cool slate without warm dusk masking (b=%.3f >= r=%.3f)" % [or_hor.b, or_hor.r])
		_expect(float(or_fx["ssao_intensity"]) > float(or_fx["ssao_base_intensity"]), "overcast_rain boosts micro-contact SSAO for form definition")

		var f_over_dry: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame("overcast_rain", "High", {"rain_intensity": 0.0})
		var od_sun_col: Color = (f_over_dry["sun"] as Dictionary)["color"] as Color
		_expect(str(f_over_dry["condition_id"]) == "overcast" and od_sun_col.b >= od_sun_col.r, "Dry overcast stands on its own without warm dusk masking")

		var f_dusk: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame("dusk", "High")
		var dusk_sun_col: Color = (f_dusk["sun"] as Dictionary)["color"] as Color
		_expect(dusk_sun_col.r > dusk_sun_col.b + 0.35, "dusk provides distinct warm low-angle sun contrast")

		var f_night: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame("night", "High")
		_expect(bool((f_night["metrics"] as Dictionary)["is_night"]), "night marks is_night == true")
		_expect(float((f_night["tonemap"] as Dictionary)["exposure"]) <= 1.02, "night preserves authentic dark exposure without fake daylight boost")
		_expect(float((f_night["sun"] as Dictionary)["energy"]) <= 0.35, "night moonlight stays genuinely dark")

		_teardown_rig(rig)


# ============================================================================
# 2. Cross-System Sun Direction Agreement (<= 0.5 deg)
# ============================================================================

func _test_2_cross_system_sun_direction_agreement() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_rig("V5SunSyncWorld", true)
	var vp: SubViewport = rig["viewport"] as SubViewport
	var mount: Node3D = rig["mount"] as Node3D
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, vp, vp)

	for i: int in range(SeedLightingFrame.V5_BASELINE_IDS.size()):
		var bid: String = SeedLightingFrame.V5_BASELINE_IDS[i]
		SeedLightingFrame.begin_tick(2100 + i)
		var frame: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame(bid, "High")
		var applied: Dictionary = lf.apply_frame(frame, true)
		var eff_frame: Dictionary = applied["frame"] as Dictionary
		var sun_audit: Dictionary = DiagnosticsScript.audit_sun_direction_sync(sun, eff_frame)
		_expect(bool(sun_audit["ok"]), "Baseline %s cross-system sun sync ok (err=%.4f deg)" % [bid, float(sun_audit["sun_dir_error_deg"])])
		_expect(float(sun_audit["sun_dir_error_deg"]) <= 0.5, "Baseline %s sun_dir_error_deg <= 0.5 (got %.4f)" % [bid, float(sun_audit["sun_dir_error_deg"])])

	# Verify CityLighting matches DirectionalLight3D & RenderingServer seed_sun_dir <= 0.5 deg
	var city_light: Node = CityLightingScript.new()
	vp.add_child(city_light)
	for weather_id: String in ["clear", "overcast", "rain", "dusk", "night"]:
		var prof: Dictionary = city_light.call("apply_light_profile", "B", weather_id, {"quality_tier": "High"}) as Dictionary
		city_light.call("apply_to_scene", sun, null, prof, world_env)
		var cl_audit: Dictionary = DiagnosticsScript.audit_sun_direction_sync(sun, {}, prof)
		_expect(bool(cl_audit["ok"]) and float(cl_audit["sun_dir_error_deg"]) <= 0.5, "CityLighting '%s' aligns sun direction <= 0.5 deg (got %.4f)" % [weather_id, float(cl_audit["sun_dir_error_deg"])])

	# Verify parent transform rotation still syncs cleanly via sync_effective_atmosphere
	SeedLightingFrame.begin_tick(2150)
	var noon_f: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame("noon_clear", "High")
	lf.apply_frame(noon_f, true)
	mount.rotation_degrees.y = 33.0
	SeedLightingFrame.sync_effective_atmosphere(world_env, sun)
	var synced_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(world_env, sun)
	var rot_audit: Dictionary = DiagnosticsScript.audit_sun_direction_sync(sun, synced_frame)
	_expect(bool(rot_audit["ok"]) and float(rot_audit["sun_dir_error_deg"]) <= 0.5, "Parent-rotated DirectionalLight3D stays synced <= 0.5 deg (got %.4f)" % float(rot_audit["sun_dir_error_deg"]))
	mount.rotation_degrees.y = 0.0

	# Adversarial check: tamper DirectionalLight3D by 3.0 deg -> diagnostics MUST catch drift > 0.5 deg
	SeedLightingFrame.begin_tick(2160)
	var auth_res: Dictionary = lf.apply_frame(SeedLightingFrame.resolve_v5_baseline_frame("dusk", "High"), true)
	var auth_frame: Dictionary = auth_res["frame"] as Dictionary
	sun.rotation_degrees.x += 3.0
	var tamper_audit: Dictionary = DiagnosticsScript.audit_sun_direction_sync(sun, auth_frame)
	_expect(not bool(tamper_audit["ok"]) and float(tamper_audit["sun_dir_error_deg"]) > 2.0, "Adversarial 3-deg sun tamper is detected (err=%.2f deg)" % float(tamper_audit["sun_dir_error_deg"]))
	var restored: Dictionary = lf.enforce_single_writer_targets()
	_expect(bool(restored["ok"]) and bool(restored["restored"]), "SeedLightingFrame.enforce_single_writer restores tampered sun")
	var after_restore: Dictionary = DiagnosticsScript.audit_sun_direction_sync(sun, SeedLightingFrame.get_last_applied_frame(world_env, sun))
	_expect(bool(after_restore["ok"]) and float(after_restore["sun_dir_error_deg"]) <= 0.5, "Restored sun returns within <= 0.5 deg (got %.4f)" % float(after_restore["sun_dir_error_deg"]))

	lf.unbind_targets()
	_teardown_rig(rig)


# ============================================================================
# 3. District Fixture Hierarchy, Zero Duplicate Shadows, Zero Orphan Lights
# ============================================================================

func _test_3_district_fixture_hierarchy_and_dedup() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_rig("V5FixtureHierarchyWorld", true)
	var vp: SubViewport = rig["viewport"] as SubViewport
	var pool: Node3D = rig["pool"] as Node3D

	var populated: Dictionary = _populate_district_fixtures(vp, pool)
	_expect(int(populated["primary_count"]) == 7, "Registered 7 primary streetlamp sockets (twin-arm + overlap + 4 lamps)")
	_expect(int(populated["corner_count"]) == 2, "Registered 2 corner fill sconces")
	_expect(int(populated["entrance_count"]) == 3, "Registered 3 building shopfront/entrance warm spill sockets")

	# Reject malformed / unowned registrations cleanly
	var dummy_socks: Array[Dictionary] = [_make_socket("w", Vector3.ZERO)]
	var unattached := Node3D.new()
	var rej_unattached: int = int(pool.call("register_fixture", unattached, "orphan_lamp", "o1", Transform3D.IDENTITY, dummy_socks, "city"))
	unattached.free()
	_expect(rej_unattached == 0, "Rejects registration for off-tree owner Node3D")
	var rej_empty_id: int = int(pool.call("register_fixture", populated["street"] as Node3D, "", "p1", Transform3D.IDENTITY, dummy_socks, "city"))
	_expect(rej_empty_id == 0, "Rejects registration with empty entry_id")

	# Sweep all 4 quality tiers at night
	var expected_shadow_caps := {"Low": 0, "Medium": 1, "High": 3, "Ultra": 4}
	for tier_name: String in SeedQualityProfile.QUALITY_TIERS:
		pool.call("apply_condition", "night", Vector3.ZERO, tier_name)
		var audit: Dictionary = DiagnosticsScript.audit_fixture_hierarchy(pool, vp, tier_name)
		var qp_cap: int = int(SeedQualityProfile.get_profile(tier_name)["fixture_shadow_lights_max"])
		_expect(bool(audit["ok"]), "Fixture hierarchy audit passes on tier %s: %s" % [tier_name, str(audit["violations"])])
		_expect(int(audit["duplicate_shadow_lights"]) == 0, "Zero duplicate shadow lights on tier %s (twin-arm + cross-owner overlap)" % tier_name)
		_expect(int(audit["unmatched_fixtures"]) == 0, "Zero unmatched fixtures on tier %s" % tier_name)
		_expect(int(audit["orphan_lights"]) == 0, "Zero orphan lights on tier %s" % tier_name)
		_expect(int(audit["shadow_cap"]) == qp_cap and qp_cap == int(expected_shadow_caps[tier_name]), "Tier %s shadow cap matches SeedQualityProfile (%d)" % [tier_name, qp_cap])
		_expect(int(audit["active_shadow_lights"]) <= qp_cap, "Tier %s active shadows bounded by cap (%d <= %d)" % [tier_name, int(audit["active_shadow_lights"]), qp_cap])

		# Confirm shopfront_window and interior_spill NEVER steal dynamic shadow slots
		for ch: Node in pool.get_children():
			if ch is OmniLight3D and (ch as OmniLight3D).visible:
				var role: String = str(ch.get_meta("fixture_hierarchy_role", ""))
				if role in ["shopfront_window", "interior_spill"]:
					_expect(not (ch as OmniLight3D).shadow_enabled, "Role '%s' stays non-shadowing warm spill on tier %s" % [role, tier_name])

	# Verify all 4 hierarchy roles are represented in active night lights on High
	pool.call("apply_condition", "night", Vector3.ZERO, "High")
	var high_audit: Dictionary = DiagnosticsScript.audit_fixture_hierarchy(pool, vp, "High")
	var active_roles: Dictionary = high_audit["hierarchy_active"] as Dictionary
	for role_name: String in ["primary_street", "corner_fill", "shopfront_window", "interior_spill"]:
		_expect(int(active_roles.get(role_name, 0)) > 0, "Hierarchy role '%s' active in night district lighting" % role_name)

	# Verify noon_clear disables exterior omni lights cleanly with 0 unmatched/orphan lights
	pool.call("apply_condition", "noon_clear", Vector3.ZERO, "High")
	var noon_audit: Dictionary = DiagnosticsScript.audit_fixture_hierarchy(pool, vp, "High")
	_expect(bool(noon_audit["ok"]) and int(noon_audit["active_omni_lights"]) == 0 and int(noon_audit["active_shadow_lights"]) == 0, "noon_clear leaves 0 active exterior omni/shadow lights and 0 unmatched fixtures")

	# Verify hiding/freeing a building immediately removes its lights with 0 unmatched fixtures
	pool.call("apply_condition", "night", Vector3.ZERO, "High")
	var bakery: Node3D = populated["shop_building"] as Node3D
	bakery.free()
	var after_free_audit: Dictionary = DiagnosticsScript.audit_fixture_hierarchy(pool, vp, "High")
	_expect(bool(after_free_audit["ok"]) and int(after_free_audit["unmatched_fixtures"]) == 0, "Freeing building owner removes its entrance lights with 0 unmatched fixtures")
	_expect(int((after_free_audit["hierarchy_registered"] as Dictionary).get("shopfront_window", -1)) == 0, "Freed building shopfront sockets unregistered immediately")

	# Adversarial check: spawn a rogue unowned OmniLight3D in scene -> MUST be caught as orphan!
	var rogue := OmniLight3D.new()
	rogue.name = "RogueUnboundLight"
	rogue.light_energy = 2.5
	vp.add_child(rogue)
	var rogue_audit: Dictionary = DiagnosticsScript.audit_fixture_hierarchy(pool, vp, "High")
	_expect(not bool(rogue_audit["ok"]) and int(rogue_audit["orphan_lights"]) == 1 and int(rogue_audit["unmatched_fixtures"]) == 1, "Adversarial unbound OmniLight3D is caught as orphan/unmatched")
	rogue.free()
	var clean_again: Dictionary = DiagnosticsScript.audit_fixture_hierarchy(pool, vp, "High")
	_expect(bool(clean_again["ok"]) and int(clean_again["orphan_lights"]) == 0, "Removing rogue light restores 0 orphans")

	_teardown_rig(rig)


# ============================================================================
# 4. Wet-Surface Mirror-Glaze Prevention
# ============================================================================

func _test_4_wet_surface_mirror_glaze_prevention() -> void:
	SeedLightingFrame.reset_diagnostics()

	var f_noon: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame("noon_clear", "High")
	var wet_noon: Dictionary = DiagnosticsScript.audit_wet_surface_policy(f_noon)
	_expect(bool(wet_noon["ok"]) and bool(wet_noon["global_mirror_glaze_prevented"]), "noon_clear passes wet-surface roughness floor audit")
	_expect(is_zero_approx(float(wet_noon["wetness_01"])), "noon_clear wetness == 0.0")

	var f_rain: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame("overcast_rain", "High")
	var wet_rain: Dictionary = DiagnosticsScript.audit_wet_surface_policy(f_rain)
	_expect(bool(wet_rain["ok"]) and bool(wet_rain["global_mirror_glaze_prevented"]), "overcast_rain passes mirror-glaze prevention audit: %s" % str(wet_rain["violations"]))
	_expect(float(wet_rain["non_puddle_min_roughness"]) >= SeedLightingFrame.WET_SURFACE_ROUGHNESS_FLOOR - 0.001, "Non-puddle wet stone keeps roughness >= 0.18 (got %.3f)" % float(wet_rain["non_puddle_min_roughness"]))
	_expect(float(wet_rain["puddle_min_roughness"]) >= SeedLightingFrame.PUDDLE_WATER_ROUGHNESS_FLOOR - 0.001, "Puddle water respects >= 0.06 roughness floor (got %.3f)" % float(wet_rain["puddle_min_roughness"]))
	_expect(float(wet_rain["puddle_contrast_delta"]) >= 0.06, "Puddle-mask modulation creates clear damp-vs-puddle roughness contrast (delta=%.3f)" % float(wet_rain["puddle_contrast_delta"]))
	var cobble_damp: Dictionary = SeedLightingFrame.evaluate_wet_surface_roughness(0.68, 0.84, 0.0, (f_rain["calibration"] as Dictionary)["surface_calibration"] as Dictionary)
	var cobble_puddle: Dictionary = SeedLightingFrame.evaluate_wet_surface_roughness(0.68, 0.84, 1.0, (f_rain["calibration"] as Dictionary)["surface_calibration"] as Dictionary)
	_expect(float(cobble_damp["effective_roughness"]) - float(cobble_puddle["effective_roughness"]) >= 0.15, "Cobble damp vs puddle roughness contrast >= 0.15")

	# Adversarial check: uniform 0.0 roughness non-water material MUST be rejected
	var glaze_sh := Shader.new()
	glaze_sh.code = """shader_type spatial;
uniform float roughness_floor = 0.0;
void fragment() {
	ROUGHNESS = roughness_floor;
}
"""
	var glaze_mat := ShaderMaterial.new()
	glaze_mat.shader = glaze_sh
	glaze_mat.set_shader_parameter("roughness_floor", 0.0)
	var adv_wet: Dictionary = DiagnosticsScript.audit_wet_surface_policy(f_rain, [glaze_mat])
	_expect(not bool(adv_wet["ok"]) and not bool(adv_wet["global_mirror_glaze_prevented"]), "Adversarial uniform 0.0 roughness material is caught as mirror glaze")


# ============================================================================
# 5. Zero Double Fogging & Adversarial Guards
# ============================================================================

func _test_5_zero_double_fogging_and_adversarial_guards() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_rig("V5FogAuditWorld", true)
	var vp: SubViewport = rig["viewport"] as SubViewport
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, vp, vp)

	# 1. Native atmosphere across all 4 baselines -> distance fog ON, global volumetric density == 0.0 -> 0 double fog
	for i: int in range(SeedLightingFrame.V5_BASELINE_IDS.size()):
		var bid: String = SeedLightingFrame.V5_BASELINE_IDS[i]
		SeedLightingFrame.begin_tick(5100 + i)
		var f: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame(bid, "High")
		var res: Dictionary = lf.apply_frame(f, true)
		var fog_audit: Dictionary = DiagnosticsScript.audit_fog_hierarchy(world_env, res["frame"] as Dictionary)
		_expect(bool(fog_audit["ok"]) and not bool(fog_audit["double_fog_active"]), "Native baseline '%s' has zero double fog (passes=%d)" % [bid, int(fog_audit["active_global_fog_passes"])])

	# 2. CityLighting distance_haze shader suppressed automatically when native Environment fog is active
	var city_light: Node = CityLightingScript.new()
	vp.add_child(city_light)
	var haze_shader := Shader.new()
	haze_shader.code = """
shader_type spatial;
uniform float density_base = 0.0005;
void fragment() { ALBEDO = vec3(0.5); }
"""
	var haze_mat := ShaderMaterial.new()
	haze_mat.shader = haze_shader
	var prof: Dictionary = city_light.call("apply_light_profile", "B", "rain", {"quality_tier": "High"}) as Dictionary
	var apply_cl: Dictionary = city_light.call("apply_to_scene", sun, haze_mat, prof, world_env) as Dictionary
	_expect(bool(apply_cl["haze_suppressed_for_native_fog"]) and bool(apply_cl["double_fog_prevented"]), "CityLighting suppresses distance_haze when native fog already owns extinction")
	var haze_fog_audit: Dictionary = DiagnosticsScript.audit_fog_hierarchy(world_env, {}, haze_mat)
	_expect(bool(haze_fog_audit["ok"]) and not bool(haze_fog_audit["double_fog_active"]), "Suppressed distance_haze keeps double_fog_active == false")

	# 3. Adversarial check A: stack global volumetric_fog_density > 0 onto active distance fog
	world_env.environment.fog_enabled = true
	world_env.environment.fog_density = 0.002
	world_env.environment.volumetric_fog_enabled = true
	world_env.environment.volumetric_fog_density = 0.004
	var stacked_audit: Dictionary = DiagnosticsScript.audit_fog_hierarchy(world_env)
	_expect(not bool(stacked_audit["ok"]) and bool(stacked_audit["double_fog_active"]), "Adversarial distance + global volumetric fog stack caught as double_fog_active == true")

	# 4. Adversarial check B: attach active SeedAerialCompositor alongside native distance fog
	world_env.environment.volumetric_fog_density = 0.0
	var comp := Compositor.new()
	var aerial_eff := SeedAerialCompositor.new()
	aerial_eff.enabled = true
	comp.compositor_effects = [aerial_eff]
	world_env.compositor = comp
	var comp_audit: Dictionary = DiagnosticsScript.audit_fog_hierarchy(world_env)
	_expect(not bool(comp_audit["ok"]) and bool(comp_audit["double_fog_active"]), "Adversarial SeedAerialCompositor + native distance fog stack caught as double_fog_active == true")
	world_env.compositor = null

	lf.unbind_targets()
	_teardown_rig(rig)


# ============================================================================
# 6. Quality-Tier Budget Invariance (All 4 Tiers x All 4 Baselines)
# ============================================================================

func _test_6_quality_tier_budget_invariance() -> void:
	SeedLightingFrame.reset_diagnostics()
	var rig: Dictionary = _make_rig("V5TierSweepWorld", true)
	var vp: SubViewport = rig["viewport"] as SubViewport
	var sun: DirectionalLight3D = rig["sun"] as DirectionalLight3D
	var world_env: WorldEnvironment = rig["world_env"] as WorldEnvironment
	var pool: Node3D = rig["pool"] as Node3D
	_populate_district_fixtures(vp, pool)

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, world_env, vp, vp)

	var tick_counter := 6100
	for tier: String in SeedQualityProfile.QUALITY_TIERS:
		for bid: String in SeedLightingFrame.V5_BASELINE_IDS:
			tick_counter += 1
			SeedLightingFrame.begin_tick(tick_counter)
			var frame: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame(bid, tier)
			var apply_res: Dictionary = lf.apply_frame(frame, true)
			_expect(bool(apply_res["ok"]), "Tier %s baseline %s applied cleanly" % [tier, bid])
			pool.call("apply_condition", bid, Vector3.ZERO, tier)
			var audit: Dictionary = DiagnosticsScript.audit_environment_state(sun, world_env, pool, {
				"frame": apply_res["frame"] as Dictionary,
				"quality_tier": tier,
				"scene_root": vp,
			})
			_expect(bool(audit["ok"]), "Tier %s x %s full environment audit ok: %s" % [tier, bid, str(audit["violations"])])
			_expect(bool(audit["tier_budget_respected"]), "Tier %s x %s respects SeedQualityProfile budgets" % [tier, bid])
			_expect(bool(audit["single_writer_ok"]), "Tier %s x %s preserves SeedLightingFrame single-writer integrity" % [tier, bid])
			_expect(not bool(audit["gpu_verified"]), "Tier %s x %s reports honest gpu_verified == false" % [tier, bid])

	var diag: Dictionary = SeedLightingFrame.get_diagnostics(world_env, sun)
	_expect(int(diag.get("conflicting_overwrite_count", -1)) == 0, "Zero conflicting overwrites across 4x4 tier/baseline matrix")
	_expect(int(diag.get("tier_clobber_count", -1)) == 0, "Zero tier clobbers across 4x4 tier/baseline matrix")

	lf.unbind_targets()
	_teardown_rig(rig)

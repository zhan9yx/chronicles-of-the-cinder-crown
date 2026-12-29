extends SceneTree

## M1-03 Headless Verification Suite:
##   godot --headless --path godot --script res://tests/headless_m1_fixture_weather.gd
##
## Verifies:
##   1. Selective local shadow budget (Low=0, Medium=1, High=2, Ultra=4) + hysteresis
##      + twin-arm same-prop deduplication + dual-paraboloid budget discipline.
##   2. Weather/time-scaled volumetric fog energy (0.65..1.10 when active, 0.0 in clear day)
##      and window/shopfront/lantern emissive curves across all 6 canonical conditions.
##   3. Physically coupled weather wetness, puddle fill, gutter runoff, specular response,
##      and spatial shelter query helper (exposed carriageway vs eave vs arcade vs interior).
##   4. Zoned native ReflectionProbe manager (Harbor, Plaza, Canal, Interior), strict
##      UPDATE_ONCE throttled rebakes, tier caps, and zero orphan leaks on cleanup.

const FixtureLightingScript = preload("res://scripts/seed_fixture_lighting.gd")
const AtmosphereV2Script = preload("res://scripts/seed_atmosphere_weather_v2.gd")
const ReflectionZonesScript = preload("res://scripts/seed_reflection_zones.gd")

const SIX_CONDITIONS := [
	"dawn_clear",
	"noon_clear",
	"overcast",
	"rain",
	"dusk",
	"night",
]

var _checks := 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL: ", msg)


func _make_socket(
	id: String,
	pos: Vector3,
	kind: String = "street_lamp",
	energy: float = 2.0,
	radius: float = 10.0
) -> Dictionary:
	return {
		"id": id,
		"position": pos,
		"color": Color(1.0, 0.78, 0.48, 1.0),
		"radius": radius,
		"energy": energy,
		"lens_size": Vector3(0.12, 0.18, 0.12),
		"halo_position": pos,
		"halo_radius": 0.42,
		"kind": kind,
		"source": "test",
		"vfx_anchor_id": "",
	}


func _make_emissive_shader_material(base_strength: float) -> ShaderMaterial:
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
uniform float emissive_strength = 2.0;
void fragment() {
	ALBEDO = vec3(0.8, 0.7, 0.5);
	EMISSION = vec3(1.0, 0.8, 0.5) * emissive_strength;
}
"""
	var mat := ShaderMaterial.new()
	mat.shader = sh
	mat.set_meta("render_bucket", "emissive")
	mat.set_shader_parameter("emissive_strength", base_strength)
	return mat


func _make_surface_wetness_material() -> ShaderMaterial:
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
uniform float wetness_global = 0.0;
uniform float puddle_fill_01 = 0.0;
uniform float rain_intensity_01 = 0.0;
void fragment() {
	ALBEDO = vec3(0.4) * (1.0 - wetness_global * 0.3);
	ROUGHNESS = mix(0.75, 0.18, max(wetness_global, puddle_fill_01));
}
"""
	var mat := ShaderMaterial.new()
	mat.shader = sh
	return mat


func _run() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_shadow_budget_and_hysteresis()
	_test_six_conditions_fog_emissive_and_weather()
	_test_dynamic_wetting_drying_and_spatial_shelter()
	_test_reflection_zones_and_throttling()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - orphans_before
	_check(orphan_delta == 0, "Zero orphan nodes after cleanup (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_m1_fixture_weather checks=%d orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_m1_fixture_weather checks=%d failures=%d orphan_delta=%d" % [
			_checks, _failures.size(), orphan_delta
		])
		quit(1)


func _test_shadow_budget_and_hysteresis() -> void:
	var world := Node3D.new()
	world.name = "M1ShadowWorld"
	root.add_child(world)

	var pool := FixtureLightingScript.new()
	pool.name = "SeedFixtureLighting"
	world.add_child(pool)

	var street := Node3D.new()
	street.name = "StreetFixtures"
	world.add_child(street)

	# 1. Register a twin-arm lamppost (2 wicks 1.1m apart on same placement_id) + 10 more lamps/braziers
	var twin_sockets: Array[Dictionary] = [
		_make_socket("left_wick", Vector3(-0.55, 2.5, 0.0), "street_lamp", 1.8, 10.0),
		_make_socket("right_wick", Vector3(0.55, 2.5, 0.0), "street_lamp", 1.8, 10.0),
	]
	pool.register_fixture(street, "twinarm_post", "twin_00", Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 2.0)), twin_sockets, "city")

	for i in range(10):
		var kind := "brazier" if (i % 2 == 0) else "street_lamp"
		var pos := Vector3(float(i + 1) * 2.4, 0.0, 0.0)
		var sock: Array[Dictionary] = [_make_socket("wick", Vector3(0.0, 2.2, 0.0), kind, 2.1, 10.0)]
		pool.register_fixture(street, "lamp_%02d" % i, "place_%02d" % i, Transform3D(Basis.IDENTITY, pos), sock, "city")

	# Non-shadow paper lantern very close to viewer (should not consume shadow slot)
	var paper_sock: Array[Dictionary] = [_make_socket("paper", Vector3(0.0, 2.0, 0.0), "paper_lantern", 1.0, 6.0)]
	pool.register_fixture(street, "paper_row", "paper_00", Transform3D(Basis.IDENTITY, Vector3(0.2, 0.0, 0.2)), paper_sock, "city")

	# Verify strict tier shadow caps: Low=0, Medium=1, High=2, Ultra=4 (matching SeedQualityProfile)
	var expected_caps := {"Low": 0, "Medium": 1, "High": 2, "Ultra": 4}
	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		pool.update_viewer(Vector3.ZERO, tier_name, -14.0)
		var st: Dictionary = pool.get_stats()
		var expected_cap: int = expected_caps[tier_name]
		_check(int(st["shadow_cap"]) == expected_cap, "Tier %s shadow_cap=%d" % [tier_name, expected_cap])
		_check(int(st["active_shadow_lights"]) == expected_cap, "Tier %s active shadow lights=%d (got %d)" % [
			tier_name, expected_cap, int(st["active_shadow_lights"])
		])
		_check(int(st["active_omni_lights"]) <= int(st["omni_cap"]), "Tier %s omni lights bounded by omni_cap" % tier_name)

		var actual_shadows := 0
		var twin_shadow_hits := 0
		for child in pool.get_children():
			if child is OmniLight3D and child.visible:
				var omni := child as OmniLight3D
				_check(omni.omni_shadow_mode == OmniLight3D.SHADOW_DUAL_PARABOLOID, "OmniLight3D uses dual-paraboloid shadows for budget")
				if omni.shadow_enabled:
					actual_shadows += 1
					var key := str(omni.get_meta("fixture_socket_key", ""))
					if key.contains("/twin_00/"):
						twin_shadow_hits += 1
		_check(actual_shadows == expected_cap, "Scene OmniLight3D shadow_enabled count matches tier %s cap (%d)" % [tier_name, expected_cap])
		_check(twin_shadow_hits <= 1, "Twin-arm lamppost deduplicates shadow slots on same post (tier %s)" % tier_name)

	# 2. Verify shadow hysteresis with 2 widely spaced lamps (A at x=0, B at x=20) on Medium (shadow_cap=1)
	street.free()
	var hyst_owner := Node3D.new()
	hyst_owner.name = "HysteresisStreet"
	world.add_child(hyst_owner)

	var sock_a: Array[Dictionary] = [_make_socket("wick_a", Vector3(0.0, 2.2, 0.0), "street_lamp", 2.0, 12.0)]
	var sock_b: Array[Dictionary] = [_make_socket("wick_b", Vector3(0.0, 2.2, 0.0), "brazier", 2.0, 12.0)]
	pool.register_fixture(hyst_owner, "lamp_a", "post_a", Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 0.0)), sock_a, "city")
	pool.register_fixture(hyst_owner, "lamp_b", "post_b", Transform3D(Basis.IDENTITY, Vector3(20.0, 0.0, 0.0)), sock_b, "city")

	pool.update_viewer(Vector3(7.0, 0.0, 0.0), "Medium", -14.0)
	var keys_start: Array[String] = pool.get_shadow_caster_keys()
	_check(keys_start.size() == 1 and keys_start[0].ends_with("/wick_a"), "Viewer at x=7 selects lamp A as shadow caster")

	var swaps_before_crossing: int = int(pool.get_stats()["shadow_swaps"])
	# Cross midpoint slightly: x=10.8 -> dist(A)=10.8, dist(B)=9.2 (margin=1.6m < 2.5m hysteresis)
	pool.update_viewer(Vector3(10.8, 0.0, 0.0), "Medium", -14.0)
	var keys_mid: Array[String] = pool.get_shadow_caster_keys()
	_check(keys_mid.size() == 1 and keys_mid[0].ends_with("/wick_a"), "Hysteresis holds lamp A past midpoint at x=10.8 (no pop)")

	# Step back across midpoint to x=8.8 -> still lamp A, zero swaps during boundary pacing
	pool.update_viewer(Vector3(8.8, 0.0, 0.0), "Medium", -14.0)
	var keys_back: Array[String] = pool.get_shadow_caster_keys()
	_check(keys_back.size() == 1 and keys_back[0].ends_with("/wick_a"), "Stepping back to x=8.8 keeps lamp A")
	_check(int(pool.get_stats()["shadow_swaps"]) == swaps_before_crossing, "Zero shadow swaps while oscillating near midpoint")

	# Move decisively past hysteresis margin: x=12.2 -> dist(A)=12.2, dist(B)=7.8 (margin=4.4m > 2.5m)
	pool.update_viewer(Vector3(12.2, 0.0, 0.0), "Medium", -14.0)
	var keys_b: Array[String] = pool.get_shadow_caster_keys()
	_check(keys_b.size() == 1 and keys_b[0].ends_with("/wick_b"), "Decisive move to x=12.2 switches shadow cleanly to lamp B")

	# Step slightly back toward midpoint: x=10.2 -> dist(B)=9.8, dist(A)=10.2 -> lamp B retains shadow
	pool.update_viewer(Vector3(10.2, 0.0, 0.0), "Medium", -14.0)
	var keys_b_hold: Array[String] = pool.get_shadow_caster_keys()
	_check(keys_b_hold.size() == 1 and keys_b_hold[0].ends_with("/wick_b"), "Hysteresis holds lamp B when stepping back to x=10.2")

	pool.shutdown()
	world.free()


func _test_six_conditions_fog_emissive_and_weather() -> void:
	var world := Node3D.new()
	world.name = "M1ConditionsWorld"
	root.add_child(world)

	var atmo := AtmosphereV2Script.new()
	atmo.name = "SeedAtmosphereWeatherV2"
	var attach_res: Dictionary = atmo.attach_to_world(world)
	_check(bool(attach_res.get("ok", false)), "SeedAtmosphereWeatherV2 attached cleanly")

	var pool := FixtureLightingScript.new()
	pool.name = "SeedFixtureLighting"
	world.add_child(pool)

	var props := Node3D.new()
	props.name = "PlazaLamps"
	world.add_child(props)
	for i in range(4):
		var sock: Array[Dictionary] = [_make_socket("wick", Vector3(0.0, 2.4, 0.0), "street_lamp", 2.0, 10.0)]
		pool.register_fixture(props, "plaza_lamp", "plaza_%d" % i, Transform3D(Basis.IDENTITY, Vector3(float(i) * 4.0, 0.0, 2.0)), sock, "city")

	# Register lantern, window, and shopfront materials (ShaderMaterial + StandardMaterial3D)
	var lantern_src := _make_emissive_shader_material(2.0)
	var window_src := StandardMaterial3D.new()
	window_src.emission_enabled = true
	window_src.emission = Color(1.0, 0.82, 0.52, 1.0)
	window_src.emission_energy_multiplier = 2.0
	var shopfront_src := _make_emissive_shader_material(2.5)

	var lantern_mat := pool.register_emissive_material(lantern_src, "lantern") as ShaderMaterial
	var window_mat := pool.register_emissive_material(window_src, "window") as StandardMaterial3D
	var shopfront_mat := pool.register_emissive_material(shopfront_src, "shopfront") as ShaderMaterial

	var required_telemetry_keys := [
		"wetness_01",
		"puddle_fill_01",
		"rain_intensity_01",
		"snow_cover_01",
		"fog_density",
		"sky_overcast_01",
		"daylight_factor",
	]

	var results: Dictionary = {}
	for cond_id: String in SIX_CONDITIONS:
		var telem: Dictionary = atmo.apply_condition(cond_id, true)
		_check(str(telem.get("condition_id", "")) == cond_id, "Weather applied condition '%s'" % cond_id)
		for k: String in required_telemetry_keys:
			_check(telem.has(k), "Telemetry exposes '%s' in condition '%s'" % [k, cond_id])

		pool.update_viewer(Vector3.ZERO, "High", float(telem["sun_elevation_deg"]), telem)
		var fstats: Dictionary = pool.get_stats()
		var lantern_val: float = float(lantern_mat.get_shader_parameter("emissive_strength"))
		var window_val: float = window_mat.emission_energy_multiplier
		var shop_val: float = float(shopfront_mat.get_shader_parameter("emissive_strength"))

		results[cond_id] = {
			"telem": telem,
			"fstats": fstats,
			"lantern_val": lantern_val,
			"window_val": window_val,
			"shop_val": shop_val,
		}

		# Verify active OmniLight3D volumetric fog energy is strictly within [0.65, 1.10] when active
		for child in pool.get_children():
			if child is OmniLight3D:
				var omni := child as OmniLight3D
				if omni.visible:
					_check(
						omni.light_volumetric_fog_energy >= 0.65 and omni.light_volumetric_fog_energy <= 1.10,
						"Active lamp volumetric fog energy in [0.65, 1.10] during %s (got %.3f)" % [cond_id, omni.light_volumetric_fog_energy]
					)
				else:
					_check(
						is_zero_approx(omni.light_volumetric_fog_energy),
						"Inactive lamp volumetric fog energy is 0.0 during %s" % cond_id
					)

	# Condition-specific physical & artistic assertions
	var dawn: Dictionary = results["dawn_clear"]
	var noon: Dictionary = results["noon_clear"]
	var overcast: Dictionary = results["overcast"]
	var rain: Dictionary = results["rain"]
	var dusk: Dictionary = results["dusk"]
	var night: Dictionary = results["night"]

	# Bright noon & morning stay crisp and dry with zero daytime fog bloom
	_check(is_zero_approx(float(noon["telem"]["wetness_01"])) and is_zero_approx(float(noon["telem"]["puddle_fill_01"])),
		"noon_clear stays strictly dry")
	_check(is_zero_approx(float(dawn["telem"]["wetness_01"])) and is_zero_approx(float(dawn["telem"]["puddle_fill_01"])),
		"dawn_clear stays strictly dry")
	_check(int(noon["fstats"]["active_omni_lights"]) == 0 and is_zero_approx(float(noon["fstats"]["volumetric_fog_energy"])),
		"noon_clear turns off exterior lamps and avoids daytime fog bloom")
	_check(is_zero_approx(float(noon["lantern_val"])), "noon_clear exterior lantern emissive is off")
	_check(float(noon["window_val"]) > 0.0 and float(noon["window_val"]) < 0.35, "noon_clear window keeps subtle interior depth")
	_check(float(noon["shop_val"]) > 0.0 and float(noon["shop_val"]) < 0.45, "noon_clear shopfront keeps subtle interior depth")

	# Overcast daytime has warm shopfront/window glow visible (Shadows of Doubt) while staying puddle-free
	_check(float(overcast["telem"]["sky_overcast_01"]) >= 0.70, "overcast reports high sky_overcast_01")
	_check(is_zero_approx(float(overcast["telem"]["puddle_fill_01"])), "overcast has no standing rain puddles")
	_check(float(overcast["shop_val"]) > float(noon["shop_val"]) * 3.0, "overcast daytime shopfront glow clearly exceeds noon_clear")
	_check(float(overcast["window_val"]) > float(noon["window_val"]) * 3.0, "overcast daytime window glow clearly exceeds noon_clear")

	# Rain dynamically drives wetness, puddles, runoff, specular, and strong fog scatter halos
	_check(float(rain["telem"]["wetness_01"]) >= 0.80, "rain drives high surface wetness")
	_check(float(rain["telem"]["puddle_fill_01"]) >= 0.65, "rain drives standing puddles")
	_check(float(rain["telem"]["rain_intensity_01"]) >= 0.75, "rain reports strong rain_intensity_01")
	_check(float(rain["telem"]["gutter_runoff_01"]) >= 0.65, "rain drives gutter runoff")
	_check(float(rain["telem"]["specular_response_01"]) >= 0.70, "rain elevates specular response")
	_check(int(rain["fstats"]["active_omni_lights"]) > 0, "rain activates streetlamps for wet reflections")
	_check(float(rain["fstats"]["volumetric_fog_energy"]) >= 0.80 and float(rain["fstats"]["volumetric_fog_energy"]) <= 1.10,
		"rain produces rich lamp volumetric fog scatter in [0.80, 1.10]")
	_check(float(rain["shop_val"]) > float(overcast["shop_val"]), "rain boosts warm shopfront glow further above overcast")

	# Dusk & Night ramp to full warm emissive contrast + clear volumetric halos
	_check(float(dusk["fstats"]["power_01"]) > 0.40 and float(dusk["fstats"]["power_01"]) < 1.0,
		"dusk ramps exterior lamp power cleanly between day and night")
	_check(float(dusk["fstats"]["volumetric_fog_energy"]) >= 0.65 and float(dusk["fstats"]["volumetric_fog_energy"]) <= 1.10,
		"dusk volumetric fog scatter in [0.65, 1.10]")
	_check(is_equal_approx(float(night["fstats"]["power_01"]), 1.0), "night runs exterior lamps at full power")
	_check(float(night["telem"]["daylight_factor"]) < 0.08, "night daylight_factor stays dark")
	_check(float(night["fstats"]["volumetric_fog_energy"]) >= 0.80 and float(night["fstats"]["volumetric_fog_energy"]) <= 1.10,
		"night volumetric fog scatter in [0.80, 1.10]")
	_check(float(night["lantern_val"]) >= float(dusk["lantern_val"]) and float(night["window_val"]) > float(overcast["window_val"]),
		"night reaches peak warm emissive contrast across lanterns and windows")

	pool.shutdown()
	atmo.shutdown()
	world.free()


func _test_dynamic_wetting_drying_and_spatial_shelter() -> void:
	var world := Node3D.new()
	world.name = "M1ShelterWorld"
	root.add_child(world)

	var atmo := AtmosphereV2Script.new()
	atmo.name = "SeedAtmosphereWeatherV2"
	atmo.attach_to_world(world)

	var cobble_mat := _make_surface_wetness_material()
	atmo.register_surface_material(cobble_mat)

	# Start dry at noon_clear
	atmo.apply_condition("noon_clear", true)
	_check(is_zero_approx(float(cobble_mat.get_shader_parameter("wetness_global"))), "Surface shader starts dry in noon_clear")

	# Switch to rain and simulate dynamic accumulation via step_atmosphere
	atmo.set_everyday_weather("Rain")
	for _i in range(16):
		atmo.step_atmosphere(0.5, Vector3.ZERO)
	var wet_telem: Dictionary = atmo.get_weather_telemetry()
	_check(float(wet_telem["wetness_01"]) > 0.75, "Dynamic rain stepping saturates surface wetness (got %.3f)" % float(wet_telem["wetness_01"]))
	_check(float(wet_telem["puddle_fill_01"]) > 0.55, "Dynamic rain stepping fills puddles (got %.3f)" % float(wet_telem["puddle_fill_01"]))
	_check(float(cobble_mat.get_shader_parameter("wetness_global")) > 0.75, "Registered surface shader receives live wetness_global")
	_check(float(cobble_mat.get_shader_parameter("puddle_fill_01")) > 0.55, "Registered surface shader receives live puddle_fill_01")

	# Register spatial shelter zones: eave, arcade, and interior
	var eave_reg: Dictionary = atmo.register_shelter_zone("bakery_eave", AABB(Vector3(10.0, 0.0, -2.0), Vector3(4.0, 4.0, 4.0)), "eave")
	var arcade_reg: Dictionary = atmo.register_shelter_zone("market_arcade", AABB(Vector3(20.0, 0.0, -3.0), Vector3(6.0, 5.0, 6.0)), "arcade")
	var interior_reg: Dictionary = atmo.register_shelter_zone("tavern_hall", AABB(Vector3(35.0, 0.0, -4.0), Vector3(10.0, 6.0, 8.0)), "interior")
	_check(bool(eave_reg["ok"]) and bool(arcade_reg["ok"]) and bool(interior_reg["ok"]), "Spatial shelter zones registered")
	_check(atmo.get_shelter_zone_count() == 3, "Shelter zone count is 3")

	var q_road: Dictionary = atmo.query_spatial_shelter(Vector3(0.0, 0.5, 0.0))
	var q_drip: Dictionary = atmo.query_spatial_shelter(Vector3(9.7, 0.5, 0.0))
	var q_eave: Dictionary = atmo.query_spatial_shelter(Vector3(12.0, 0.5, 0.0))
	var q_arcade: Dictionary = atmo.query_spatial_shelter(Vector3(23.0, 0.5, 0.0))
	var q_interior: Dictionary = atmo.query_spatial_shelter(Vector3(40.0, 0.5, 0.0))

	_check(not bool(q_road["is_sheltered"]) and str(q_road["shelter_kind"]) == "exposed", "Exposed carriageway is unsheltered")
	_check(bool(q_drip["in_drip_line"]) and float(q_drip["local_wetness_01"]) >= float(q_road["local_wetness_01"]),
		"Eave drip line registers gutter runoff wetness band")
	_check(bool(q_eave["is_sheltered"]) and float(q_eave["local_wetness_01"]) < float(q_road["local_wetness_01"]) * 0.5,
		"Under eave stays significantly drier than exposed carriageway")
	_check(bool(q_arcade["is_sheltered"]) and float(q_arcade["local_wetness_01"]) < float(q_eave["local_wetness_01"]),
		"Under arcade stays drier than shallow eave")
	_check(bool(q_interior["is_sheltered"]) and is_zero_approx(float(q_interior["local_wetness_01"])),
		"Interior remains completely dry during rain")
	_check(float(q_road["local_puddle_fill_01"]) > 0.50 and is_zero_approx(float(q_eave["local_puddle_fill_01"]))
		and is_zero_approx(float(q_arcade["local_puddle_fill_01"])) and is_zero_approx(float(q_interior["local_puddle_fill_01"])),
		"Puddles pool on exposed carriageway while sheltered zones stay puddle-free")

	# Switch back to bright noon clear and verify drying + draining
	atmo.set_day_phase(12.25 / 24.0)
	atmo.set_everyday_weather("Clear")
	for _j in range(40):
		atmo.step_atmosphere(0.5, Vector3.ZERO)
	var dry_telem: Dictionary = atmo.get_weather_telemetry()
	_check(float(dry_telem["wetness_01"]) < 0.05, "Bright clear sun dries surface wetness (got %.3f)" % float(dry_telem["wetness_01"]))
	_check(float(dry_telem["puddle_fill_01"]) < 0.05, "Bright clear sun drains puddles (got %.3f)" % float(dry_telem["puddle_fill_01"]))

	atmo.shutdown()
	_check(atmo.get_shelter_zone_count() == 0, "shutdown() clears registered shelter zones")
	world.free()


func _test_reflection_zones_and_throttling() -> void:
	var world := Node3D.new()
	world.name = "M1ReflectionWorld"
	root.add_child(world)

	var rzones := ReflectionZonesScript.new()
	rzones.name = "SeedReflectionZones"
	world.add_child(rzones)

	var reg: Dictionary = rzones.register_default_city_zones(Vector3.ZERO)
	_check(bool(reg.get("ok", false)) and int(reg.get("registered_count", 0)) == 4,
		"Default Harbor, Plaza, Canal, and Interior ReflectionProbes registered")

	var stats: Dictionary = rzones.get_stats()
	_check(bool(stats["all_update_once"]), "All ReflectionProbes use strict UPDATE_ONCE (zero per-frame stalls)")
	var by_kind: Dictionary = stats["zones_by_kind"] as Dictionary
	_check(int(by_kind.get("harbor", 0)) == 1 and int(by_kind.get("plaza", 0)) == 1
		and int(by_kind.get("canal", 0)) == 1 and int(by_kind.get("interior", 0)) == 1,
		"All four zone archetypes (harbor, plaza, canal, interior) present")

	var harbor_probe: ReflectionProbe = rzones.get_probe("harbor_basin")
	var interior_probe: ReflectionProbe = rzones.get_probe("tavern_interior")
	_check(harbor_probe != null and not harbor_probe.interior and harbor_probe.update_mode == ReflectionProbe.UPDATE_ONCE,
		"Harbor probe configured as exterior UPDATE_ONCE")
	_check(interior_probe != null and interior_probe.interior and interior_probe.box_projection and interior_probe.update_mode == ReflectionProbe.UPDATE_ONCE,
		"Interior probe configured as interior box-projected UPDATE_ONCE")

	# Verify spatial lookup priority (Interior > Plaza when overlapping)
	var overlap_interior := rzones.register_zone("plaza_tavern", "interior", Vector3(6.0, 4.0, 6.0), Vector3(14.0, 8.0, 14.0))
	_check(overlap_interior != null, "Custom overlapping interior reflection zone registered")
	var q_inside: Dictionary = rzones.query_zone_at(Vector3(6.0, 4.0, 6.0))
	_check(str(q_inside["zone_id"]) == "plaza_tavern" and str(q_inside["kind"]) == "interior",
		"Spatial zone lookup prioritizes interior over surrounding plaza")

	# Verify steady state causes ZERO rebakes across 10 consecutive ticks
	var steady_telem := {
		"day_phase01": 0.5,
		"everyday_weather": "Clear",
		"condition_id": "noon_clear",
		"wetness_01": 0.0,
		"sky_overcast_01": 0.1,
		"daylight_factor": 1.0,
	}
	var steady_rebakes := 0
	for tick in range(10):
		var res: Dictionary = rzones.notify_environment_state(float(tick) * 0.05, steady_telem, Vector3.ZERO)
		steady_rebakes += int(res["rebaked_this_tick"])
		_check(bool(res["all_update_once"]), "Steady tick %d preserves UPDATE_ONCE" % tick)
	_check(steady_rebakes == 0, "Zero reflection probe rebakes during steady weather/time")

	# Major shift (noon_clear -> rain) within High cooldown (5.0s) is throttled
	var rain_telem := {
		"day_phase01": 0.625,
		"everyday_weather": "Rain",
		"condition_id": "rain",
		"wetness_01": 0.88,
		"sky_overcast_01": 0.88,
		"daylight_factor": 0.44,
	}
	var throttled_res: Dictionary = rzones.notify_environment_state(1.0, rain_telem, Vector3.ZERO)
	_check(int(throttled_res["rebaked_this_tick"]) == 0 and int(throttled_res["pending_rebakes"]) > 0,
		"Major shift within cooldown queues dirty probes without stalling frame")

	# After cooldown elapses (t=6.0s), High tier rebakes strictly max_rebakes_per_tick (1) per tick
	var rebake_1: Dictionary = rzones.notify_environment_state(6.0, rain_telem, Vector3.ZERO)
	_check(int(rebake_1["rebaked_this_tick"]) == 1, "High tier staggers rebake to 1 probe per tick after cooldown")
	_check(bool(rebake_1["all_update_once"]), "Rebaked probe remains UPDATE_ONCE (never UPDATE_ALWAYS)")

	# Subsequent ticks drain remaining dirty probes cleanly (1 per tick)
	var drained := 1
	for step_i in range(1, 8):
		var r_step: Dictionary = rzones.notify_environment_state(6.0 + float(step_i) * 0.1, rain_telem, Vector3.ZERO)
		_check(int(r_step["rebaked_this_tick"]) <= 1, "Never exceeds High max_rebakes_per_tick=1")
		drained += int(r_step["rebaked_this_tick"])
	_check(drained == 5 and int(rzones.get_stats()["pending_rebakes"]) == 0,
		"All 5 probes staggered and rebaked cleanly across ticks (drained=%d)" % drained)

	# Verify tier cap on Low (max_active_probes = 2, enable_shadows = false)
	rzones.set_quality_tier("Low")
	var low_stats: Dictionary = rzones.get_stats()
	_check(int(low_stats["active_probes"]) == 2 and int(low_stats["max_active_probes"]) == 2,
		"Low tier enforces max_active_probes=2")
	_check(not harbor_probe.enable_shadows and not interior_probe.enable_shadows,
		"Low tier disables reflection probe shadows")

	var sd: Dictionary = rzones.shutdown()
	_check(bool(sd["shutdown_complete"]) and int(sd["remaining_children"]) == 0,
		"ReflectionZones shutdown frees all probe children cleanly")
	world.free()

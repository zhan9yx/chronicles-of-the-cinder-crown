extends SceneTree

## W2-01 Living Sky, Upgraded seed_clouds.gdshader, Ground Cloud Shadows,
## Celestial/Biome Sky & Hybrid MIT SunshineClouds2 Verification Suite.
##
## Run:
##   godot --headless --path godot --script res://tests/headless_w2_living_sky.gd

const REQUIRED_EXPORT_KEYS: Array[String] = [
	"cloud_cover",
	"cirrus_cover",
	"cloud_density",
	"cloud_tint",
	"wind_offset",
	"sun_dir",
	"sun_color",
	"moon_dir",
	"moon_phase",
	"star_strength",
	"aurora_strength",
	"ash_plume_strength",
	"rain_darkening",
]

const REQUIRED_CLOUD_SHADER_UNIFORMS: Array[String] = [
	# Preserved legacy uniforms
	"cloud_cover",
	"wind_offset",
	"wind_direction",
	"sun_direction",
	"sun_color",
	"cloud_lit_color",
	"cloud_shadow_color",
	"far_plane_layer",
	"cloud_density_map",
	"solar_height",
	"sky_energy",
	"rainbow_cosines",
	"primary_rainbow_strength",
	"secondary_rainbow_strength",
	"aurora_strength",
	"rain_darkening",
	"time_sec",
	"cloud_steps",
	"shadow_quality",
	"scattering_anisotropy",
	"single_pass_compositor_active",
	# New W2-01 uniforms
	"cirrus_cover",
	"cloud_density_scale",
	"cloud_tint",
	"volumetric_clouds_active",
	"moon_direction",
	"secondary_moon_direction",
	"moon_phase",
	"moon_strength",
	"star_strength",
	"ash_plume_strength",
	"ash_plume_direction",
]

var _checks: int = 0
var _failures: PackedStringArray = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		push_error("[W2-01 FAIL] " + msg)


func _count_particle_process_materials(node: Node) -> int:
	var found: int = 0
	if node is GPUParticles3D:
		var gp: GPUParticles3D = node as GPUParticles3D
		if gp.process_material is ParticleProcessMaterial:
			found += 1
	for child: Node in node.get_children():
		found += _count_particle_process_materials(child)
	return found


func _validate_export_state(state: Dictionary, label: String) -> void:
	for key: String in REQUIRED_EXPORT_KEYS:
		_check(state.has(key), "%s missing frozen key '%s'" % [label, key])
	_check(typeof(state.get("cloud_cover")) in [TYPE_FLOAT, TYPE_INT], "%s cloud_cover numeric" % label)
	_check(float(state.get("cloud_cover", -1.0)) >= 0.0 and float(state.get("cloud_cover", 2.0)) <= 1.0, "%s cloud_cover in [0,1]" % label)
	_check(float(state.get("cirrus_cover", -1.0)) >= 0.0 and float(state.get("cirrus_cover", 2.0)) <= 1.0, "%s cirrus_cover in [0,1]" % label)
	_check(float(state.get("cloud_density", 0.0)) >= 0.25 and float(state.get("cloud_density", 9.0)) <= 2.5, "%s cloud_density in [0.25,2.5]" % label)
	_check(state.get("cloud_tint") is Color, "%s cloud_tint is Color" % label)
	_check(state.get("wind_offset") is Vector2 and (state.get("wind_offset") as Vector2).is_finite(), "%s wind_offset finite Vector2" % label)
	_check(state.get("sun_dir") is Vector3 and (state.get("sun_dir") as Vector3).is_finite() and (state.get("sun_dir") as Vector3).length() > 0.9, "%s sun_dir unit Vector3" % label)
	_check(state.get("sun_color") is Color, "%s sun_color is Color" % label)
	_check(state.get("moon_dir") is Vector3 and (state.get("moon_dir") as Vector3).is_finite() and (state.get("moon_dir") as Vector3).length() > 0.9, "%s moon_dir unit Vector3" % label)
	_check(float(state.get("moon_phase", -1.0)) >= 0.0 and float(state.get("moon_phase", 2.0)) <= 1.0, "%s moon_phase in [0,1]" % label)
	_check(float(state.get("star_strength", -1.0)) >= 0.0 and float(state.get("star_strength", 2.0)) <= 1.0, "%s star_strength in [0,1]" % label)
	_check(float(state.get("aurora_strength", -1.0)) >= 0.0 and float(state.get("aurora_strength", 2.0)) <= 1.0, "%s aurora_strength in [0,1]" % label)
	_check(float(state.get("ash_plume_strength", -1.0)) >= 0.0 and float(state.get("ash_plume_strength", 2.0)) <= 1.0, "%s ash_plume_strength in [0,1]" % label)
	_check(float(state.get("rain_darkening", -1.0)) >= 0.0 and float(state.get("rain_darkening", 2.0)) <= 1.0, "%s rain_darkening in [0,1]" % label)


func _run() -> void:
	SeedLightingFrame.reset_diagnostics()
	var tick_counter: int = 1
	SeedLightingFrame.begin_tick(tick_counter)
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# ------------------------------------------------------------------
	# 1. Shader compilation & uniform surface (seed_clouds + SunshineClouds2 GLSL SPIR-V)
	# ------------------------------------------------------------------
	var cloud_shader: Shader = load("res://shaders/seed_clouds.gdshader") as Shader
	_check(cloud_shader != null, "seed_clouds.gdshader loads cleanly")
	if cloud_shader != null:
		var uniform_names: Dictionary = {}
		for entry: Variant in cloud_shader.get_shader_uniform_list():
			if entry is Dictionary and entry.has("name"):
				uniform_names[str(entry["name"])] = true
		for req_u: String in REQUIRED_CLOUD_SHADER_UNIFORMS:
			_check(uniform_names.has(req_u), "seed_clouds.gdshader exposes uniform '%s'" % req_u)

	var glsl_check: Dictionary = SeedSunshineCloudsBridge.validate_addon_shaders()
	_check(bool(glsl_check.get("ok", false)), "All 6 vendored SunshineClouds2 GLSL shaders compile to SPIR-V: %s" % str(glsl_check.get("errors", [])))
	_check(int(glsl_check.get("compiled", 0)) == 6, "Expected 6 compiled SunshineClouds2 GLSL shaders, got %d" % int(glsl_check.get("compiled", 0)))

	# ------------------------------------------------------------------
	# 2. Fair-weather cloud cover lift (>= 0.32, target 0.36-0.42)
	# ------------------------------------------------------------------
	_check(float(SeedLightingFrame.DUAL_BENCHMARK_WEATHER_SPECS["noon_clear"]["cloud_cover"]) >= 0.32, "DUAL_BENCHMARK noon_clear cloud_cover >= 0.32")
	_check(float(SeedLightingFrame.V5_BASELINE_SPECS["noon_clear"]["cloud_cover"]) >= 0.32, "V5_BASELINE noon_clear cloud_cover >= 0.32")
	var noon_frame: Dictionary = SeedLightingFrame.resolve_lighting_frame("High", {}, {"preset": "noon_clear"})
	_check(float(noon_frame["intent"]["cloud_cover"]) >= 0.32 and float(noon_frame["intent"]["cloud_cover"]) <= 0.45, "Resolved noon_clear cloud_cover in [0.32, 0.45]")
	_check(float(noon_frame["sun"]["energy"]) >= 2.84, "noon_clear preserves crisp full sunlight energy (got %.3f)" % float(noon_frame["sun"]["energy"]))
	_check(noon_frame.has("sky_clouds") and noon_frame["sky_clouds"] is Dictionary, "resolve_lighting_frame emits sky_clouds block")
	_validate_export_state(noon_frame["sky_clouds"] as Dictionary, "SeedLightingFrame.noon_clear")
	_check(float((noon_frame["sky_clouds"] as Dictionary)["cirrus_cover"]) >= 0.25, "noon_clear has live cirrus_cover >= 0.25")

	# Ensure sundown_golden sun energy stays calibrated (2.60)
	var golden_frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(16.5, {"preset": "sundown_golden"}, "High")
	_check(absf(float(golden_frame["sun"]["energy"]) - 2.6) < 0.001, "sundown_golden retains exact 2.60 sun energy")

	# ------------------------------------------------------------------
	# 3. Live World Setup: Camera-follow XZ Dome + Planar Reflection Layer + Coexistence
	# ------------------------------------------------------------------
	var world: Node3D = Node3D.new()
	root.add_child(world)
	var sun: DirectionalLight3D = DirectionalLight3D.new()
	var env: WorldEnvironment = WorldEnvironment.new()
	var cam: Camera3D = Camera3D.new()
	world.add_child(sun)
	world.add_child(env)
	world.add_child(cam)
	cam.current = true

	# Pre-attach FluidCompositorEffect to prove SunshineCloudsBridge coexists without clobbering it
	var fluid_effect: FluidCompositorEffect = FluidCompositorEffect.new()
	env.compositor = Compositor.new()
	env.compositor.compositor_effects = [fluid_effect]

	var weather: SeedAtmosphereWeatherV2 = SeedAtmosphereWeatherV2.new()
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	weather.attach_to_world(world, sun, env)
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	weather.apply_condition("noon_clear", true)

	var sky_dome: MeshInstance3D = weather.get_sky_dome_node()
	_check(sky_dome != null and is_instance_valid(sky_dome), "SeedWeatherSky node created")
	if sky_dome != null:
		_check((sky_dome.layers & (1 << 19)) != 0, "SeedWeatherSky keeps world sky layer bit 20")
		_check((sky_dome.layers & 0x00003) != 0, "SeedWeatherSky includes planar water reflection layer bit (0x00003)")
		_check((sky_dome.layers & cam.cull_mask) != 0, "SeedWeatherSky visible to main camera")
		var sky_mat: ShaderMaterial = sky_dome.material_override as ShaderMaterial
		_check(sky_mat != null and float(sky_mat.get_shader_parameter("cloud_cover")) >= 0.32, "Live noon_clear shader cloud_cover >= 0.32")
		_check(sky_mat != null and float(sky_mat.get_shader_parameter("cirrus_cover")) >= 0.25, "Live noon_clear shader cirrus_cover >= 0.25")
		_check(sky_mat != null and not bool(sky_mat.get_shader_parameter("volumetric_clouds_active")), "volumetric_clouds_active is false under headless")

	# Camera-follow XZ sync across 21 km x 15 km continent bounds
	cam.global_position = Vector3(10500.0, 145.0, -7500.0)
	var synced_ne: Vector3 = weather.sync_sky_dome_to_camera()
	_check(synced_ne.is_equal_approx(Vector3(10500.0, 0.0, -7500.0)), "Sky dome tracks NE continent corner camera XZ")
	_check(weather.get_sky_dome_world_position().is_equal_approx(Vector3(10500.0, 0.0, -7500.0)), "Sky dome global_position matches NE camera XZ")

	cam.global_position = Vector3(-9800.0, 82.0, 6900.0)
	weather.step_atmosphere(0.0)
	_check(weather.get_sky_dome_world_position().is_equal_approx(Vector3(-9800.0, 0.0, 6900.0)), "Sky dome tracks SW continent corner via step_atmosphere")

	cam.global_position = Vector3(2400.0, 45.0, 1800.0)
	weather._process(0.016)
	_check(weather.get_sky_dome_world_position().is_equal_approx(Vector3(2400.0, 0.0, 1800.0)), "Sky dome tracks camera XZ in _process without clock drift")

	# ------------------------------------------------------------------
	# 4. Frozen get_sky_cloud_export_state() on SeedAtmosphereWeatherV2 + AtmosphereController
	# ------------------------------------------------------------------
	var weather_noon_export: Dictionary = weather.get_sky_cloud_export_state()
	_validate_export_state(weather_noon_export, "SeedAtmosphereWeatherV2.noon_clear")
	_check(float(weather_noon_export["cloud_cover"]) >= 0.32, "SeedAtmosphereWeatherV2 noon_clear export cloud_cover >= 0.32")
	_check(float(weather_noon_export["ground_cloud_shadow_01"]) >= 0.0 and float(weather_noon_export["ground_cloud_shadow_01"]) <= 1.0, "Ground cloud shadow 01 in [0,1]")
	_check(float(weather_noon_export["ground_cloud_shadow_mult"]) >= 0.76 and float(weather_noon_export["ground_cloud_shadow_mult"]) <= 1.0, "Ground cloud shadow mult in [0.76,1.0]")

	# Verify spatial cloud-shadow variation in daylight + zero shadow indoors
	var min_mult: float = 1.0
	var max_mult: float = 0.0
	for sx: int in range(6):
		for sz: int in range(6):
			var fm: float = weather.get_ground_cloud_shadow_factor(Vector2(float(sx) * 180.0, float(sz) * 180.0))
			min_mult = minf(min_mult, fm)
			max_mult = maxf(max_mult, fm)
	_check(max_mult - min_mult > 0.02 and min_mult >= 0.76, "Daytime ground cloud shadow produces subtle dappled spatial contrast (min=%.3f max=%.3f)" % [min_mult, max_mult])
	var indoor_shadow: Dictionary = SeedLightingFrame.evaluate_ground_cloud_shadow(Vector2(120.0, 240.0), Vector2.ZERO, 0.5, 0.9, true)
	_check(float(indoor_shadow["shadow_01"]) == 0.0 and float(indoor_shadow["light_multiplier"]) == 1.0, "Ground cloud shadow disabled indoors")

	# ------------------------------------------------------------------
	# 5. Celestial Night, Frostgate Aurora, Cinder Crown Volcanic Ash Plume, Storm Deck
	# ------------------------------------------------------------------
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	weather.apply_condition("night", true)
	weather.set_moon_phase(0.75)
	weather.step_atmosphere(0.05)
	var night_export: Dictionary = weather.get_sky_cloud_export_state()
	_validate_export_state(night_export, "SeedAtmosphereWeatherV2.night")
	_check(float(night_export["star_strength"]) > 0.35, "Clear night has visible starfield (got %.3f)" % float(night_export["star_strength"]))
	_check(float(night_export["moon_strength"]) > 0.50, "Clear night has visible moon (got %.3f)" % float(night_export["moon_strength"]))
	_check((night_export["moon_dir"] as Vector3).y > 0.15, "Primary moon elevated above horizon at night")
	_check((night_export["secondary_moon_dir"] as Vector3).y > 0.08, "Secondary companion moon elevated above horizon at night")
	_check(absf(float(night_export["moon_phase"]) - 0.75) < 0.001, "moon_phase updates cleanly")
	_check(float(night_export["aurora_strength"]) == 0.0, "Lowland clear night has 0 aurora")
	_check(float(night_export["ash_plume_strength"]) == 0.0, "Lowland clear night has 0 volcanic ash plume")

	# Frostgate alpine night -> aurora > 0
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	weather.set_biome_context({
		"biome_id": "alpine_snowpeak",
		"sub_biome_id": "alpine_frost_ridge",
		"belt_id": "frostgate",
		"elevation_m": 220.0,
	})
	weather.step_atmosphere(0.05)
	var frost_export: Dictionary = weather.get_sky_cloud_export_state()
	_validate_export_state(frost_export, "SeedAtmosphereWeatherV2.frostgate_night")
	_check(float(frost_export["aurora_strength"]) > 0.25, "Frostgate alpine night aurora > 0 (got %.3f)" % float(frost_export["aurora_strength"]))
	if sky_dome != null and sky_dome.material_override is ShaderMaterial:
		var sm: ShaderMaterial = sky_dome.material_override as ShaderMaterial
		_check(float(sm.get_shader_parameter("aurora_strength")) > 0.25, "Frostgate aurora reaches sky shader")

	# Indoors suppresses aurora
	weather.step_atmosphere(0.0, Vector3.ZERO, true, false)
	_check(float(weather.get_sky_cloud_export_state()["aurora_strength"]) == 0.0, "Indoors suppresses Frostgate aurora")

	# Leaving Frostgate for lowlands clears aurora
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	weather.set_biome_context({"biome_id": "temperate_coastal", "sub_biome_id": "dawncrest_alluvial_farmland", "elevation_m": 18.0})
	weather.step_atmosphere(0.0, Vector3.ZERO, false, false)
	_check(float(weather.get_sky_cloud_export_state()["aurora_strength"]) == 0.0, "Returning to lowlands clears Frostgate aurora")

	# Cinder Crown volcanic biome -> ash plume > 0
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	weather.set_biome_context({
		"biome_id": "volcanic_ash",
		"sub_biome_id": "cinder_charred_thicket",
		"belt_id": "cinder_crown",
		"elevation_m": 95.0,
	})
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	weather.apply_condition("dusk", true)
	weather.step_atmosphere(0.05)
	var cinder_export: Dictionary = weather.get_sky_cloud_export_state()
	_validate_export_state(cinder_export, "SeedAtmosphereWeatherV2.cinder_crown_dusk")
	_check(float(cinder_export["ash_plume_strength"]) > 0.50, "Cinder Crown volcanic ash plume > 0 (got %.3f)" % float(cinder_export["ash_plume_strength"]))
	if sky_dome != null and sky_dome.material_override is ShaderMaterial:
		var sm2: ShaderMaterial = sky_dome.material_override as ShaderMaterial
		_check(float(sm2.get_shader_parameter("ash_plume_strength")) > 0.50, "Cinder Crown ash plume reaches sky shader")

	# Indoors suppresses ash plume; returning to temperate biome clears ash plume
	weather.step_atmosphere(0.0, Vector3.ZERO, true, false)
	_check(float(weather.get_sky_cloud_export_state()["ash_plume_strength"]) == 0.0, "Indoors suppresses volcanic ash plume")
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	weather.set_biome_context({})
	weather.step_atmosphere(0.0, Vector3.ZERO, false, false)
	_check(float(weather.get_sky_cloud_export_state()["ash_plume_strength"]) == 0.0, "Clearing biome context clears volcanic ash plume")

	# Storm thick dark cloud deck
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	weather.set_everyday_weather("storm")
	weather.step_atmosphere(0.1)
	var storm_export: Dictionary = weather.get_sky_cloud_export_state()
	_validate_export_state(storm_export, "SeedAtmosphereWeatherV2.storm")
	_check(float(storm_export["cloud_cover"]) >= 0.85, "Storm has thick cloud deck >= 0.85")
	_check(float(storm_export["rain_darkening"]) >= 0.85, "Storm has heavy rain_darkening >= 0.85")
	_check(float(storm_export["cloud_density"]) >= 1.35, "Storm increases cloud_density >= 1.35")

	# AtmosphereController parity check
	var controller: AtmosphereController = AtmosphereController.new()
	world.add_child(controller)
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	controller.bind_targets(sun, env)
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	controller.set_weather("clear")
	tick_counter += 1
	SeedLightingFrame.begin_tick(tick_counter)
	controller.set_time_of_day(12.5 / 24.0)
	var ctrl_export: Dictionary = controller.get_sky_cloud_export_state()
	_validate_export_state(ctrl_export, "AtmosphereController.noon_clear")
	_check(float(ctrl_export["cloud_cover"]) >= 0.32, "AtmosphereController clear cloud_cover >= 0.32")
	controller.set_biome_context({"biome_id": "volcanic_ash", "sub_biome_id": "cinder_charred_thicket"})
	_check(float(controller.get_sky_cloud_export_state()["ash_plume_strength"]) > 0.50, "AtmosphereController reports Cinder Crown ash plume > 0")
	var ctrl_shutdown: Dictionary = controller.shutdown()
	_check(bool(ctrl_shutdown.get("shutdown_complete", false)) and int(ctrl_shutdown.get("tracked_rids", -1)) == 0, "AtmosphereController clean shutdown 0 RIDs")
	world.remove_child(controller)
	controller.free()

	# ------------------------------------------------------------------
	# 6. SunshineClouds2 Bridge Headless Gate, Tier Eligibility, Coexistence & Idempotent Cleanup
	# ------------------------------------------------------------------
	_check(SeedSunshineCloudsBridge.is_headless_runtime(), "Bridge detects headless runtime")
	_check(SeedSunshineCloudsBridge.is_tier_eligible("High"), "High tier eligible for SunshineClouds2")
	_check(SeedSunshineCloudsBridge.is_tier_eligible("Ultra"), "Ultra tier eligible for SunshineClouds2")
	_check(not SeedSunshineCloudsBridge.is_tier_eligible("Low"), "Low tier NOT eligible for SunshineClouds2")
	_check(not SeedSunshineCloudsBridge.is_tier_eligible("Medium"), "Medium tier NOT eligible for SunshineClouds2")

	var bridge_status: Dictionary = weather.get_sunshine_clouds_status()
	_check(not bool(bridge_status.get("active", true)), "Weather-owned SunshineClouds2 bridge inactive in headless")
	_check(bool(bridge_status.get("headless_disabled", false)), "Weather-owned SunshineClouds2 bridge headless_disabled == true")
	_check(int(bridge_status.get("tracked_rids", -1)) == 0, "Weather-owned SunshineClouds2 bridge has 0 tracked RIDs")
	_check(env.compositor != null and env.compositor.compositor_effects.has(fluid_effect), "FluidCompositorEffect preserved on WorldEnvironment.compositor")

	# Direct standalone bridge & SunshineCloudsGD resource lifecycle test
	var direct_effect: SunshineCloudsGD = SunshineCloudsGD.new()
	_check(direct_effect.is_headless_disabled() and not direct_effect.enabled, "Direct SunshineCloudsGD disables cleanly in headless")
	_check(direct_effect.get_tracked_rid_count() == 0, "Direct SunshineCloudsGD allocates 0 RIDs in headless")
	_check(direct_effect.atmospheric_density == 0.0 and direct_effect.fog_effect_ground == 0.0 and direct_effect.use_environment_fog == 0.0, "Direct SunshineCloudsGD enforces zero double fog defaults")
	for _c: int in range(3):
		var ec: Dictionary = direct_effect.cleanup()
		_check(bool(ec.get("cleaned_up", false)) and int(ec.get("tracked_rids", -1)) == 0, "Direct SunshineCloudsGD cleanup idempotent")

	var test_bridge: SeedSunshineCloudsBridge = SeedSunshineCloudsBridge.new()
	for t_name: String in ["Low", "Medium", "High", "Ultra"]:
		var st: Dictionary = test_bridge.attach_to_environment(env, t_name)
		_check(not bool(st.get("active", true)) and int(st.get("tracked_rids", -1)) == 0, "Standalone bridge headless attach %s clean" % t_name)
		var synced: Dictionary = test_bridge.sync_from_lighting_frame(noon_frame, weather_noon_export, 0.016)
		_check(float(synced.get("atmospheric_density", 1.0)) == 0.0 and float(synced.get("fog_effect_ground", 1.0)) == 0.0, "Bridge sync keeps zero double fog (%s)" % t_name)
		_check(float(synced.get("clouds_coverage", 0.0)) >= 0.45, "Bridge maps fair-weather cloud_cover cleanly (%s)" % t_name)
	_check(env.compositor.compositor_effects.has(fluid_effect), "FluidCompositorEffect preserved across all bridge tier switches")
	for _bc: int in range(3):
		var bc_rep: Dictionary = test_bridge.cleanup()
		_check(bool(bc_rep.get("cleaned_up", false)) and int(bc_rep.get("tracked_rids", -1)) == 0, "Standalone bridge cleanup idempotent")
	_check(env.compositor.compositor_effects.has(fluid_effect), "FluidCompositorEffect still intact after bridge cleanup")

	# ------------------------------------------------------------------
	# 7. 48-Combo Matrix: Single-Writer SSOT, 0 Double Fog, 0 ParticleProcessMaterial
	# ------------------------------------------------------------------
	var conditions: Array[String] = ["dawn_clear", "noon_clear", "overcast", "rain", "dusk", "night"]
	var tiers: Array[String] = ["Low", "Medium", "High", "Ultra"]
	var biomes: Array[Dictionary] = [
		{"biome_id": "alpine_snowpeak", "sub_biome_id": "alpine_frost_ridge", "elevation_m": 210.0},
		{"biome_id": "volcanic_ash", "sub_biome_id": "cinder_charred_thicket", "elevation_m": 90.0},
	]
	var combo_count: int = 0
	var double_fog_hits: int = 0
	for cond_id: String in conditions:
		for tier_id: String in tiers:
			for b_ctx: Dictionary in biomes:
				combo_count += 1
				tick_counter += 1
				SeedLightingFrame.begin_tick(tick_counter)
				weather.set_biome_context(b_ctx)
				tick_counter += 1
				SeedLightingFrame.begin_tick(tick_counter)
				weather.set_quality_tier(tier_id)
				tick_counter += 1
				SeedLightingFrame.begin_tick(tick_counter)
				weather.apply_condition(cond_id, true)
				weather.step_atmosphere(0.02)
				if env.environment != null and env.environment.fog_enabled and env.environment.volumetric_fog_enabled:
					double_fog_hits += 1
				var eff_info: Dictionary = SeedLightingFrame.sync_effective_atmosphere(env, sun)
				if int(eff_info.get("double_fog_count", 0)) > 0:
					double_fog_hits += 1
	_check(combo_count == 48, "Exercised full 48-combo weather/time/tier/biome matrix (ran %d)" % combo_count)
	_check(double_fog_hits == 0, "Zero double-fog across all 48 combos (hits=%d)" % double_fog_hits)

	var diag: Dictionary = SeedLightingFrame.get_diagnostics(env, sun)
	_check(str(diag.get("last_writer", "")) == SeedLightingFrame.WRITER_ID, "Single-writer SSOT preserved: last_writer == SeedLightingFrame")
	_check(int(diag.get("conflicting_overwrite_count", -1)) == 0, "Zero conflicting lighting overwrites")
	_check(int(diag.get("tier_clobber_count", -1)) == 0, "Zero quality-tier clobbers")
	_check(_count_particle_process_materials(world) == 0, "Zero ParticleProcessMaterial instances in world")

	# ------------------------------------------------------------------
	# 8. Shutdown & Leak Checks (0 RID leaks, 0 orphan nodes)
	# ------------------------------------------------------------------
	var shut: Dictionary = weather.shutdown()
	_check(bool(shut.get("shutdown_complete", false)), "SeedAtmosphereWeatherV2 shutdown complete")
	_check(int(weather.get_sunshine_clouds_status().get("tracked_rids", -1)) == 0, "0 SunshineClouds2 RIDs after shutdown")
	fluid_effect.cleanup()
	env.compositor = null
	world.free()
	SeedLightingFrame.reset_diagnostics()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - orphans_before
	_check(orphan_delta == 0, "Zero orphan-node leaks (delta=%d)" % orphan_delta)

	print("W2_LIVING_SKY checks=%d failures=%d combos=%d double_fog=%d orphan_delta=%d glsl_compiled=%d" % [
		_checks,
		_failures.size(),
		combo_count,
		double_fog_hits,
		orphan_delta,
		int(glsl_check.get("compiled", 0)),
	])
	quit(0 if _failures.is_empty() else 1)

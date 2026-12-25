class_name V5EnvironmentDiagnostics
extends RefCounted

## V5-14: Structured Deterministic Environment & District Lighting Replay Validator.
##
## Audits single-writer Forward+ AgX / CSM / VolumetricFog / SSAO / SSIL / SSR
## environment state, cross-system sun direction agreement (<= 0.5 deg),
## zero double fogging, wet-surface mirror-glaze prevention (roughness floor +
## puddle-mask modulation), and district fixture lighting hierarchy (0 duplicate
## shadow casters, 0 unmatched/orphan lights, strict quality-tier budget).
##
## Pure RefCounted: allocates 0 scene Nodes and 0 RIDs (0 orphan leaks).
## Reports honest `gpu_verified = false` under `--headless` / dummy backends.

const SCHEMA_VERSION: String = "v5_environment_diagnostics_v1"
const MAX_SUN_DIR_ERROR_DEG: float = 0.5
const V5_BASELINES: Array[String] = [
	"noon_clear",
	"overcast_rain",
	"dusk",
	"night",
]


static func audit_sun_direction_sync(
	sun_light: DirectionalLight3D,
	frame: Dictionary = {},
	city_profile: Dictionary = {}
) -> Dictionary:
	var light_dir: Vector3 = SeedLightingFrame.get_effective_sun_direction(sun_light) if is_instance_valid(sun_light) else Vector3.ZERO
	var shader_dir: Vector3 = SeedLightingFrame.get_published_sun_direction()
	var frame_dir: Vector3 = Vector3.ZERO
	if not frame.is_empty() and frame.has("sun") and frame["sun"] is Dictionary:
		frame_dir = _as_unit_vec3((frame["sun"] as Dictionary).get("direction", Vector3.ZERO))
	var city_dir: Vector3 = Vector3.ZERO
	if not city_profile.is_empty() and city_profile.has("sun") and city_profile["sun"] is Dictionary:
		city_dir = _as_unit_vec3((city_profile["sun"] as Dictionary).get("direction", Vector3.ZERO))

	var has_light: bool = light_dir.length_squared() > 1e-8
	var has_shader: bool = shader_dir.length_squared() > 1e-8
	var has_frame: bool = frame_dir.length_squared() > 1e-8
	var has_city: bool = city_dir.length_squared() > 1e-8

	var light_vs_shader: float = _angle_deg(light_dir, shader_dir) if (has_light and has_shader) else (180.0 if has_light != has_shader else 0.0)
	var light_vs_frame: float = _angle_deg(light_dir, frame_dir) if (has_light and has_frame) else 0.0
	var shader_vs_frame: float = _angle_deg(shader_dir, frame_dir) if (has_shader and has_frame) else 0.0
	var light_vs_city: float = _angle_deg(light_dir, city_dir) if (has_light and has_city) else 0.0

	var max_err: float = maxf(maxf(light_vs_shader, light_vs_frame), maxf(shader_vs_frame, light_vs_city))
	var violations: Array[String] = []
	if not has_light:
		violations.append("missing_directional_sun_light")
	if not has_shader:
		violations.append("missing_seed_sun_dir_shader_global")
	if max_err > MAX_SUN_DIR_ERROR_DEG:
		violations.append("sun_dir_error_exceeds_limit:%.4f>%.2f" % [max_err, MAX_SUN_DIR_ERROR_DEG])

	return {
		"ok": has_light and has_shader and max_err <= MAX_SUN_DIR_ERROR_DEG,
		"sun_dir_error_deg": snappedf(max_err, 0.0001),
		"max_allowed_deg": MAX_SUN_DIR_ERROR_DEG,
		"light_dir": _vec3_arr(light_dir),
		"shader_global_dir": _vec3_arr(shader_dir),
		"frame_dir": _vec3_arr(frame_dir),
		"city_dir": _vec3_arr(city_dir),
		"pairwise_deg": {
			"light_vs_shader": snappedf(light_vs_shader, 0.0001),
			"light_vs_frame": snappedf(light_vs_frame, 0.0001),
			"shader_vs_frame": snappedf(shader_vs_frame, 0.0001),
			"light_vs_city": snappedf(light_vs_city, 0.0001),
		},
		"violations": violations,
	}


static func audit_fog_hierarchy(
	world_env: WorldEnvironment,
	frame: Dictionary = {},
	haze_material: ShaderMaterial = null
) -> Dictionary:
	var has_env: bool = is_instance_valid(world_env) and world_env.environment != null
	var env: Environment = world_env.environment if has_env else null
	var native: bool = SeedLightingFrame.uses_native_atmosphere(world_env)

	var distance_active: bool = env != null and env.fog_enabled and env.fog_density > 0.0
	var vol_enabled: bool = env != null and env.volumetric_fog_enabled
	var vol_global_active: bool = vol_enabled and env.volumetric_fog_density > 0.0
	var local_vol_grid_active: bool = vol_enabled and not vol_global_active

	var legacy_aerial_passes: int = 0
	if is_instance_valid(world_env) and world_env.compositor != null:
		for eff: CompositorEffect in world_env.compositor.compositor_effects:
			if eff is SeedAerialCompositor and eff.enabled:
				legacy_aerial_passes += 1

	var external_haze_active: bool = false
	if haze_material != null:
		var dens_v: Variant = haze_material.get_shader_parameter("density_base")
		if (dens_v is float or dens_v is int) and float(dens_v) > 0.000001:
			external_haze_active = true

	var unified_aerial_active: bool = bool(frame.get("unified_aerial_active", false)) if not frame.is_empty() else false
	var reasons: Array[String] = []
	if distance_active and vol_global_active:
		reasons.append("distance_fog_stacked_with_global_volumetric_fog")
	if legacy_aerial_passes > 0 and (distance_active or vol_global_active):
		reasons.append("legacy_aerial_compositor_stacked_with_environment_fog")
	if legacy_aerial_passes > 1:
		reasons.append("multiple_aerial_compositor_effects:%d" % legacy_aerial_passes)
	if (not native) and unified_aerial_active and distance_active:
		reasons.append("unified_aerial_shader_stacked_with_distance_fog")
	if external_haze_active and (distance_active or vol_global_active or legacy_aerial_passes > 0):
		reasons.append("external_distance_haze_stacked_with_active_fog")

	var active_global_fog_passes: int = (
		int(distance_active)
		+ int(vol_global_active)
		+ legacy_aerial_passes
		+ int(external_haze_active)
	)
	var double_fog_active: bool = (active_global_fog_passes > 1) or (not reasons.is_empty())

	return {
		"ok": has_env and not double_fog_active,
		"double_fog_active": double_fog_active,
		"active_global_fog_passes": active_global_fog_passes,
		"fog_backend": "native" if native else "legacy",
		"distance_fog_active": distance_active,
		"volumetric_global_active": vol_global_active,
		"local_volumetric_grid_active": local_vol_grid_active,
		"legacy_aerial_passes": legacy_aerial_passes,
		"external_haze_active": external_haze_active,
		"reasons": reasons,
	}


static func audit_wet_surface_policy(
	frame: Dictionary,
	sample_materials: Array = []
) -> Dictionary:
	var cal: Dictionary = frame.get("calibration", {}) as Dictionary
	var surf: Dictionary = cal.get("surface_calibration", {}) as Dictionary
	var intent: Dictionary = frame.get("intent", {}) as Dictionary
	var wetness_01: float = clampf(float(intent.get("wetness", surf.get("wetness_bias", 0.0))), 0.0, 1.0)
	var roughness_floor: float = float(surf.get("roughness_floor", 0.0))
	var puddle_floor: float = float(surf.get("puddle_roughness_floor", 0.0))
	var puddle_modulated: bool = bool(surf.get("puddle_mask_modulation", false))
	var violations: Array[String] = []

	if roughness_floor < 0.14:
		violations.append("wet_roughness_floor_too_low:%.3f" % roughness_floor)
	if puddle_floor < 0.05:
		violations.append("puddle_roughness_floor_too_low:%.3f" % puddle_floor)
	if not puddle_modulated:
		violations.append("puddle_mask_modulation_disabled")

	var non_puddle_min: float = 1.0
	var puddle_min: float = 1.0
	var sample_base_roughnesses: Array[float] = [0.42, 0.65, 0.85]
	for base_r: float in sample_base_roughnesses:
		var damp_eval: Dictionary = SeedLightingFrame.evaluate_wet_surface_roughness(base_r, wetness_01, 0.0, surf)
		var puddle_eval: Dictionary = SeedLightingFrame.evaluate_wet_surface_roughness(base_r, wetness_01, 1.0, surf)
		var dr: float = float(damp_eval["effective_roughness"])
		var pr: float = float(puddle_eval["effective_roughness"])
		non_puddle_min = minf(non_puddle_min, dr)
		puddle_min = minf(puddle_min, pr)
		if bool(damp_eval["mirror_glaze_detected"]):
			violations.append("non_puddle_mirror_glaze_at_base_%.2f" % base_r)
		if bool(puddle_eval["mirror_glaze_detected"]):
			violations.append("puddle_mirror_glaze_at_base_%.2f" % base_r)

	var puddle_contrast_delta: float = maxf(0.0, non_puddle_min - puddle_min)
	if wetness_01 >= 0.50 and puddle_contrast_delta < 0.05:
		violations.append("missing_puddle_mask_contrast_in_wet_condition:%.4f" % puddle_contrast_delta)

	for mat_v: Variant in sample_materials:
		if mat_v is StandardMaterial3D:
			var sm: StandardMaterial3D = mat_v as StandardMaterial3D
			if not bool(sm.get_meta("is_water_surface", false)) and sm.roughness < 0.10:
				violations.append("uniform_mirror_glaze_material:roughness=%.3f" % sm.roughness)
		elif mat_v is ShaderMaterial:
			var shm: ShaderMaterial = mat_v as ShaderMaterial
			var r_param: Variant = shm.get_shader_parameter("roughness_floor")
			if (r_param is float or r_param is int) and float(r_param) < 0.10:
				violations.append("shader_material_roughness_floor_too_low:%.3f" % float(r_param))

	var prevented: bool = violations.is_empty() and bool(surf.get("global_mirror_glaze_prevented", false))
	return {
		"ok": prevented,
		"wetness_01": snappedf(wetness_01, 0.001),
		"roughness_floor": snappedf(roughness_floor, 0.001),
		"puddle_roughness_floor": snappedf(puddle_floor, 0.001),
		"non_puddle_min_roughness": snappedf(non_puddle_min, 0.001),
		"puddle_min_roughness": snappedf(puddle_min, 0.001),
		"puddle_contrast_delta": snappedf(puddle_contrast_delta, 0.001),
		"puddle_mask_modulation": puddle_modulated,
		"global_mirror_glaze_prevented": prevented,
		"violations": violations,
	}


static func audit_fixture_hierarchy(
	fixture_pool: Node,
	scene_root: Node = null,
	quality_tier: String = ""
) -> Dictionary:
	var pool_audit: Dictionary = {}
	if fixture_pool != null and is_instance_valid(fixture_pool) and fixture_pool.has_method("audit_fixture_bindings"):
		pool_audit = fixture_pool.call("audit_fixture_bindings") as Dictionary

	var norm_tier: String = SeedQualityProfile.normalize_quality_tier(
		quality_tier if not quality_tier.strip_edges().is_empty() else str(pool_audit.get("quality_tier", "High"))
	)
	var qp: Dictionary = SeedQualityProfile.get_profile(norm_tier)
	var tier_shadow_cap: int = int(qp.get("fixture_shadow_lights_max", 0))

	var duplicate_shadow_lights: int = int(pool_audit.get("duplicate_shadow_lights", 0))
	var unmatched_fixtures: int = int(pool_audit.get("unmatched_fixtures", 0))
	var orphan_lights: int = int(pool_audit.get("orphan_lights", 0))
	var active_omni: int = int(pool_audit.get("active_omni_lights", 0))
	var active_shadow: int = int(pool_audit.get("active_shadow_lights", 0))
	var violations: Array[String] = []
	for v: Variant in (pool_audit.get("violations", []) as Array):
		violations.append(str(v))

	# Independently scan scene_root for any unmanaged/orphan local district lights outside fixture_pool.
	var scan_root: Node = scene_root if is_instance_valid(scene_root) else fixture_pool
	if scan_root != null and is_instance_valid(scan_root):
		var stack: Array[Node] = [scan_root]
		while not stack.is_empty():
			var node: Node = stack.pop_back()
			if node != fixture_pool and (node is OmniLight3D or node is SpotLight3D):
				var l3d: Light3D = node as Light3D
				if l3d.visible and l3d.light_energy > 0.0:
					var skey: String = str(l3d.get_meta("fixture_socket_key", "")).strip_edges()
					if skey.is_empty():
						orphan_lights += 1
						unmatched_fixtures += 1
						violations.append("unmanaged_orphan_local_light:%s" % String(l3d.get_path()))
			for ch: Node in node.get_children():
				if ch != fixture_pool:
					stack.append(ch)

	var shadow_budget_ok: bool = active_shadow <= tier_shadow_cap
	if not shadow_budget_ok:
		violations.append("tier_fixture_shadow_budget_exceeded:%d>%d" % [active_shadow, tier_shadow_cap])
	if not pool_audit.is_empty() and int(pool_audit.get("shadow_cap", tier_shadow_cap)) != tier_shadow_cap:
		shadow_budget_ok = false
		violations.append("pool_shadow_cap_mismatch:%d!=%d" % [int(pool_audit.get("shadow_cap", -1)), tier_shadow_cap])

	return {
		"ok": duplicate_shadow_lights == 0 and unmatched_fixtures == 0 and orphan_lights == 0 and shadow_budget_ok and violations.is_empty(),
		"quality_tier": norm_tier,
		"registered_sockets": int(pool_audit.get("registered_sockets", 0)),
		"active_omni_lights": active_omni,
		"active_shadow_lights": active_shadow,
		"shadow_cap": tier_shadow_cap,
		"shadow_budget_respected": shadow_budget_ok,
		"duplicate_shadow_lights": duplicate_shadow_lights,
		"unmatched_fixtures": unmatched_fixtures,
		"orphan_lights": orphan_lights,
		"hierarchy_registered": (pool_audit.get("hierarchy_registered", {}) as Dictionary).duplicate(true),
		"hierarchy_active": (pool_audit.get("hierarchy_active", {}) as Dictionary).duplicate(true),
		"violations": violations,
	}


static func audit_environment_state(
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	fixture_pool: Node = null,
	options: Dictionary = {}
) -> Dictionary:
	var frame: Dictionary = (options.get("frame", {}) as Dictionary)
	if frame.is_empty():
		frame = SeedLightingFrame.get_last_applied_frame(world_env, sun_light)
	var city_profile: Dictionary = options.get("city_profile", {}) as Dictionary
	var haze_mat: ShaderMaterial = options.get("haze_material", null) as ShaderMaterial
	var scene_root: Node = options.get("scene_root", null) as Node
	var sample_mats: Array = options.get("sample_materials", []) as Array

	var quality_tier: String = SeedQualityProfile.normalize_quality_tier(
		str(options.get("quality_tier", frame.get("quality_tier", SeedLightingFrame.get_authoritative_quality_tier(world_env, sun_light))))
	)
	var baseline_id: String = str(frame.get("v5_baseline_id", SeedLightingFrame.normalize_v5_baseline_id(str(frame.get("condition_id", "noon_clear")))))

	var sun_audit: Dictionary = audit_sun_direction_sync(sun_light, frame, city_profile)
	var fog_audit: Dictionary = audit_fog_hierarchy(world_env, frame, haze_mat)
	var wet_audit: Dictionary = audit_wet_surface_policy(frame, sample_mats)
	var fix_audit: Dictionary = audit_fixture_hierarchy(fixture_pool, scene_root, quality_tier)
	var writer_audit: Dictionary = SeedLightingFrame.audit_single_writer_integrity(sun_light, world_env)
	var backend: Dictionary = SeedLightingFrame.probe_rendering_backend()

	# Check quality-tier budget invariants against SeedQualityProfile
	var qp: Dictionary = SeedQualityProfile.get_profile(quality_tier)
	var tier_violations: Array[String] = []
	if is_instance_valid(sun_light):
		if absf(sun_light.directional_shadow_max_distance - float(qp["directional_shadow_max_distance_m"])) > 0.1:
			tier_violations.append("shadow_distance_drift:%.1f!=%.1f" % [sun_light.directional_shadow_max_distance, float(qp["directional_shadow_max_distance_m"])])
		if sun_light.directional_shadow_mode != int(qp["shadow_mode"]):
			tier_violations.append("shadow_mode_drift:%d!=%d" % [sun_light.directional_shadow_mode, int(qp["shadow_mode"])])
	if is_instance_valid(world_env) and world_env.environment != null:
		var env: Environment = world_env.environment
		if env.ssao_enabled != bool(qp["ssao_enabled"]):
			tier_violations.append("ssao_enabled_drift")
		if env.ssil_enabled != bool(qp["ssil_enabled"]):
			tier_violations.append("ssil_enabled_drift")
		if env.ssr_enabled != bool(qp["ssr_enabled"]):
			tier_violations.append("ssr_enabled_drift")
		if env.volumetric_fog_enabled != bool(qp["volumetric_fog_enabled"]):
			tier_violations.append("volumetric_fog_enabled_drift")
		if env.tonemap_mode != SeedQualityProfile.get_preferred_tonemap_mode():
			tier_violations.append("tonemap_mode_not_preferred_agx")

	var tier_budget_respected: bool = tier_violations.is_empty() and bool(fix_audit["shadow_budget_respected"])
	var is_headless: bool = bool(backend.get("is_headless", true))
	var gpu_verified: bool = false
	var verification_scope: String = "headless_deterministic_state_only" if is_headless else "native_runtime_pending_visual_capture"

	var all_violations: Array[String] = []
	for bucket: Array in [
		sun_audit.get("violations", []),
		fog_audit.get("reasons", []),
		wet_audit.get("violations", []),
		fix_audit.get("violations", []),
		writer_audit.get("external_mutation_fields", []),
		tier_violations,
	]:
		for item: Variant in bucket:
			all_violations.append(str(item))

	var ok: bool = (
		bool(sun_audit["ok"])
		and bool(fog_audit["ok"])
		and bool(wet_audit["ok"])
		and bool(fix_audit["ok"])
		and bool(writer_audit["ok"])
		and tier_budget_respected
		and all_violations.is_empty()
	)

	return {
		"schema_version": SCHEMA_VERSION,
		"ok": ok,
		"baseline_id": baseline_id,
		"quality_tier": quality_tier,
		"frame_signature": str(frame.get("frame_signature", "")),
		"single_writer_ok": bool(writer_audit["ok"]),
		"duplicate_shadow_lights": int(fix_audit["duplicate_shadow_lights"]),
		"unmatched_fixtures": int(fix_audit["unmatched_fixtures"]),
		"orphan_lights": int(fix_audit["orphan_lights"]),
		"double_fog_active": bool(fog_audit["double_fog_active"]),
		"sun_dir_error_deg": float(sun_audit["sun_dir_error_deg"]),
		"global_mirror_glaze_prevented": bool(wet_audit["global_mirror_glaze_prevented"]),
		"tier_budget_respected": tier_budget_respected,
		"gpu_verified": gpu_verified,
		"is_headless": is_headless,
		"verification_scope": verification_scope,
		"details": {
			"sun": sun_audit,
			"fog": fog_audit,
			"wet_surface": wet_audit,
			"fixtures": fix_audit,
			"single_writer": writer_audit,
			"rendering": backend,
		},
		"violations": all_violations,
	}


static func run_all_weather_replay_audit(
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	fixture_pool: Node = null,
	quality_tier: String = "High",
	viewer_pos: Vector3 = Vector3.ZERO,
	options: Dictionary = {}
) -> Dictionary:
	var norm_tier: String = SeedQualityProfile.normalize_quality_tier(quality_tier)
	var scene_root: Node = options.get("scene_root", null) as Node
	var viewport: Viewport = options.get("viewport", null) as Viewport
	var pass_1_sigs: Dictionary = {}
	var pass_2_sigs: Dictionary = {}
	var baseline_audits: Dictionary = {}
	var replay_deterministic: bool = true
	var max_sun_err: float = 0.0
	var total_dup_shadows: int = 0
	var total_unmatched: int = 0
	var any_double_fog: bool = false
	var all_ok: bool = true

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun_light, world_env, scene_root, viewport)

	var tick_base: int = int(options.get("tick_base", 900))
	for pass_idx: int in range(2):
		for b_idx: int in range(V5_BASELINES.size()):
			var bid: String = V5_BASELINES[b_idx]
			SeedLightingFrame.begin_tick(tick_base + pass_idx * 10 + b_idx)
			var frame: Dictionary = SeedLightingFrame.resolve_v5_baseline_frame(bid, norm_tier)
			var apply_res: Dictionary = lf.apply_frame(frame, true)
			var eff_frame: Dictionary = apply_res.get("frame", frame) as Dictionary
			if fixture_pool != null and is_instance_valid(fixture_pool) and fixture_pool.has_method("update_viewer"):
				var intent_d: Dictionary = eff_frame.get("intent", {}) as Dictionary
				var sun_d: Dictionary = eff_frame.get("sun", {}) as Dictionary
				var fog_d: Dictionary = eff_frame.get("fog", {}) as Dictionary
				var w_ctx: Dictionary = {
					"condition_id": bid,
					"weather_id": str(intent_d.get("weather_id", "clear")),
					"rain_intensity_01": float(intent_d.get("rain_intensity", 0.0)),
					"wetness_01": float(intent_d.get("wetness", 0.0)),
					"sky_overcast_01": float(intent_d.get("cloud_cover", 0.14)),
					"fog_density": float(fog_d.get("volumetric_fog_density", fog_d.get("fog_density", 0.002))),
				}
				var solar_deg: float = rad_to_deg(float(sun_d.get("solar_elevation_rad", deg_to_rad(float(sun_d.get("elevation_deg", 45.0))))))
				fixture_pool.call("update_viewer", viewer_pos, norm_tier, solar_deg, w_ctx)

			var audit: Dictionary = audit_environment_state(sun_light, world_env, fixture_pool, {
				"frame": eff_frame,
				"quality_tier": norm_tier,
				"scene_root": scene_root,
			})
			var sig: String = str(audit["frame_signature"])
			if pass_idx == 0:
				pass_1_sigs[bid] = sig
			else:
				pass_2_sigs[bid] = sig
				if str(pass_1_sigs.get(bid, "")) != sig:
					replay_deterministic = false
				baseline_audits[bid] = audit
				max_sun_err = maxf(max_sun_err, float(audit["sun_dir_error_deg"]))
				total_dup_shadows += int(audit["duplicate_shadow_lights"])
				total_unmatched += int(audit["unmatched_fixtures"])
				any_double_fog = any_double_fog or bool(audit["double_fog_active"])
				all_ok = all_ok and bool(audit["ok"])

	lf.unbind_targets()
	var backend: Dictionary = SeedLightingFrame.probe_rendering_backend()
	var is_headless: bool = bool(backend.get("is_headless", true))

	return {
		"schema_version": SCHEMA_VERSION,
		"ok": all_ok and replay_deterministic and total_dup_shadows == 0 and total_unmatched == 0 and not any_double_fog and max_sun_err <= MAX_SUN_DIR_ERROR_DEG,
		"quality_tier": norm_tier,
		"baselines_audited": V5_BASELINES.duplicate(),
		"replay_deterministic": replay_deterministic,
		"duplicate_shadow_lights": total_dup_shadows,
		"unmatched_fixtures": total_unmatched,
		"double_fog_active": any_double_fog,
		"sun_dir_error_deg": snappedf(max_sun_err, 0.0001),
		"gpu_verified": false,
		"is_headless": is_headless,
		"verification_scope": "headless_deterministic_state_only" if is_headless else "native_runtime_pending_visual_capture",
		"pass_1_signatures": pass_1_sigs,
		"pass_2_signatures": pass_2_sigs,
		"baselines": baseline_audits,
	}


static func _as_unit_vec3(raw: Variant) -> Vector3:
	var v: Vector3 = Vector3.ZERO
	if raw is Vector3:
		v = raw as Vector3
	elif raw is Array and (raw as Array).size() >= 3:
		var arr: Array = raw as Array
		v = Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	if v.is_finite() and v.length_squared() > 1e-8:
		return v.normalized()
	return Vector3.ZERO


static func _angle_deg(a: Vector3, b: Vector3) -> float:
	if a.length_squared() <= 1e-8 or b.length_squared() <= 1e-8:
		return 0.0
	var an: Vector3 = a.normalized()
	var bn: Vector3 = b.normalized()
	return rad_to_deg(atan2(an.cross(bn).length(), clampf(an.dot(bn), -1.0, 1.0)))


static func _vec3_arr(v: Vector3) -> Array[float]:
	return [snappedf(v.x, 0.0001), snappedf(v.y, 0.0001), snappedf(v.z, 0.0001)]

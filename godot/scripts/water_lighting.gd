class_name WaterLighting
extends RefCounted

## Seat 210B: Water Caustics, Underwater Snell's Window TIR & Volumetric Scattering Controller.
## - Implements CPU analytical `project_caustics` for headless verification and GPU UBO/dispatch
##   packing for `godot/shaders/water_caustics.glsl`.
## - Enforces hard zero-fake-caustics invariants: dry/non-water receivers, nighttime/sun below
##   horizon, and roof/bridge/shadow occlusion always produce strictly 0.0 caustic intensity.
## - Strictly read-only with respect to water mass/ledger/physics state: toggling optics tiers
##   (including "off") never alters water simulation state.

const WATER_IOR: float = 1.333
const AIR_IOR: float = 1.0
const SNELL_CRITICAL_ANGLE_DEG: float = 48.6061
const SNELL_CRITICAL_ANGLE_RAD: float = 0.848336
const CAUSTICS_UBO_BYTES: int = 96
const CAUSTICS_WORKGROUP_SIZE: int = 8

const DEPTH_EPSILON: float = 1e-4
const INTENSITY_EPSILON: float = 1e-4
const OCCLUSION_EPSILON: float = 1e-4

## RTX 4060 unified close-field caustic detail bounds (< 65m) harmonized across
## harbor (`seed_water_surface.gdshader`) and stepped-river (`river_surface.gdshader`).
const CAUSTIC_DETAIL_NEAR_M: float = 34.0
const CAUSTIC_DETAIL_MAX_M: float = 64.0
const SHALLOW_CLARITY_DEPTH_M: float = 1.65
const HARBOR_CAUSTIC_FADE_END_M: float = 3.8
const RIVER_CAUSTIC_FADE_END_M: float = 2.6

const TIER_IDS: Dictionary = {
	"off": 0,
	"low": 1,
	"medium": 2,
	"high": 3,
	"ultra": 4,
}

const TIER_CONFIGS: Dictionary = {
	"off": {
		"tier_id": 0,
		"resolution_scale": 0.0,
		"dispersion_taps": 0,
		"dispatch_enabled": false,
		"min_jacobian_det": 0.25,
		"max_caustic_gain": 0.0,
		"chromatic_dispersion": 0.0,
	},
	"low": {
		"tier_id": 1,
		"resolution_scale": 0.25,
		"dispersion_taps": 1,
		"dispatch_enabled": true,
		"min_jacobian_det": 0.30,
		"max_caustic_gain": 2.0,
		"chromatic_dispersion": 0.0,
	},
	"medium": {
		"tier_id": 2,
		"resolution_scale": 0.50,
		"dispersion_taps": 1,
		"dispatch_enabled": true,
		"min_jacobian_det": 0.25,
		"max_caustic_gain": 2.5,
		"chromatic_dispersion": 0.004,
	},
	"high": {
		"tier_id": 3,
		"resolution_scale": 0.75,
		"dispersion_taps": 2,
		"dispatch_enabled": true,
		"min_jacobian_det": 0.20,
		"max_caustic_gain": 3.0,
		"chromatic_dispersion": 0.008,
	},
	"ultra": {
		"tier_id": 4,
		"resolution_scale": 1.00,
		"dispersion_taps": 3,
		"dispatch_enabled": true,
		"min_jacobian_det": 0.18,
		"max_caustic_gain": 3.5,
		"chromatic_dispersion": 0.012,
	},
}

var _optics_tier: String = "high"
var _water_ior: float = WATER_IOR
var _default_absorption_rgb: Vector3 = Vector3(0.42, 0.14, 0.06)
var _default_depth_max_m: float = 12.0
var _global_gain: float = 1.0


func set_optics_tier(tier_name: String) -> bool:
	var normalized: String = tier_name.strip_edges().to_lower()
	if not TIER_IDS.has(normalized):
		return false
	_optics_tier = normalized
	return true


func get_optics_tier() -> String:
	return _optics_tier


func get_optics_tier_id() -> int:
	return int(TIER_IDS.get(_optics_tier, 0))


func get_tier_config(tier_name: String = "") -> Dictionary:
	var key: String = _optics_tier if tier_name.is_empty() else tier_name.strip_edges().to_lower()
	if not TIER_CONFIGS.has(key):
		return {}
	return (TIER_CONFIGS[key] as Dictionary).duplicate(true)


func should_dispatch_caustics() -> bool:
	var cfg: Dictionary = TIER_CONFIGS.get(_optics_tier, TIER_CONFIGS["off"]) as Dictionary
	return bool(cfg.get("dispatch_enabled", false))


func compute_dispatch_groups(width: int, height: int) -> Vector3i:
	if not should_dispatch_caustics() or width <= 0 or height <= 0:
		return Vector3i.ZERO
	var gx: int = int(ceili(float(width) / float(CAUSTICS_WORKGROUP_SIZE)))
	var gy: int = int(ceili(float(height) / float(CAUSTICS_WORKGROUP_SIZE)))
	return Vector3i(gx, gy, 1)


func project_caustics(surface: Dictionary, light: Dictionary, receivers: Array) -> Dictionary:
	var cfg: Dictionary = TIER_CONFIGS.get(_optics_tier, TIER_CONFIGS["off"]) as Dictionary
	var dispatch_enabled: bool = bool(cfg.get("dispatch_enabled", false))
	var results: Array[Dictionary] = []

	var light_dir_raw: Vector3 = light.get("direction", Vector3(0.0, 1.0, 0.0)) as Vector3
	var light_intensity: float = float(light.get("intensity", 0.0))
	var light_color: Color = light.get("color", Color(1.0, 0.98, 0.94)) as Color
	var overcast_01: float = clampf(float(light.get("overcast_01", 0.0)), 0.0, 1.0)
	var overcast_att: float = 1.0 - overcast_01 * 0.72
	var light_valid: bool = dispatch_enabled and (light_dir_raw.length_squared() > 1e-8) and (light_dir_raw.y > 0.0) and (light_intensity > INTENSITY_EPSILON)

	var ior: float = maxf(float(surface.get("ior", _water_ior)), 1.001)
	var eta: float = AIR_IOR / ior
	var surf_normal: Vector3 = _safe_unit_normal(surface.get("normal", Vector3.UP) as Vector3)
	var dn_dx: Vector3 = surface.get("d_normal_dx", Vector3.ZERO) as Vector3
	var dn_dz: Vector3 = surface.get("d_normal_dz", Vector3.ZERO) as Vector3
	var sigma_a: Vector3 = surface.get("absorption_rgb", _default_absorption_rgb) as Vector3
	var depth_max: float = maxf(float(surface.get("depth_max_m", _default_depth_max_m)), 0.1)
	var gain: float = maxf(float(surface.get("global_gain", _global_gain)), 0.0)
	var min_det: float = float(cfg.get("min_jacobian_det", 0.2))
	var max_gain: float = float(cfg.get("max_caustic_gain", 3.0))

	var light_dir: Vector3 = light_dir_raw.normalized() if light_valid else Vector3.DOWN
	var incident_down: Vector3 = -light_dir
	var ndotl: float = maxf(surf_normal.dot(light_dir), 0.0) if light_valid else 0.0
	var transmission: float = _schlick_fresnel_transmission(ndotl) if light_valid else 0.0

	var total_energy: float = 0.0

	for i: int in range(receivers.size()):
		var recv: Dictionary = receivers[i] as Dictionary
		var recv_id: String = str(recv.get("id", "recv_%d" % i))
		var water_depth: float = float(recv.get("water_depth", 0.0))
		var wet_mask: float = float(recv.get("wet_mask", 0.0))
		var occlusion: float = float(recv.get("occlusion", 0.0))
		var view_distance_m: float = maxf(float(recv.get("view_distance_m", 0.0)), 0.0)
		var dist_fade: float = evaluate_caustic_distance_fade(view_distance_m)

		# Hard zero-fake-caustics invariants:
		# 1. Optics off or nighttime / sun below horizon / zero light intensity -> strictly 0.0
		# 2. Dry / non-water receiver -> strictly 0.0
		# 3. Roof / bridge / solid shadow occlusion -> strictly 0.0
		# 4. Beyond RTX 4060 < 65m caustic detail cutoff -> strictly 0.0
		if (not light_valid) or (ndotl <= 1e-5) or (water_depth <= DEPTH_EPSILON) or (wet_mask <= DEPTH_EPSILON) or (occlusion <= OCCLUSION_EPSILON) or (dist_fade <= 0.0):
			results.append({
				"id": recv_id,
				"intensity": 0.0,
				"rgb": Vector3.ZERO,
				"jacobian_det": 1.0,
				"convergence": 0.0,
				"optical_path_m": 0.0,
				"distance_fade": dist_fade,
			})
			continue

		var clamped_depth: float = minf(water_depth, depth_max)
		var jac: Dictionary = _evaluate_jacobian_convergence(
			incident_down,
			surf_normal,
			dn_dx,
			dn_dz,
			clamped_depth,
			eta,
			min_det,
			max_gain
		)
		var convergence: float = float(jac["convergence"])
		var det_j: float = float(jac["jacobian_det"])
		var cos_t: float = float(jac["cos_t"])
		var optical_path: float = clamped_depth / maxf(cos_t, 0.15)

		var beer_r: float = exp(-maxf(sigma_a.x, 0.0) * optical_path)
		var beer_g: float = exp(-maxf(sigma_a.y, 0.0) * optical_path)
		var beer_b: float = exp(-maxf(sigma_a.z, 0.0) * optical_path)

		var weight: float = light_intensity * clampf(occlusion, 0.0, 1.0) * clampf(wet_mask, 0.0, 1.0) * ndotl * transmission * convergence * gain * dist_fade * overcast_att
		var rgb := Vector3(
			maxf(light_color.r, 0.0) * beer_r * weight,
			maxf(light_color.g, 0.0) * beer_g * weight,
			maxf(light_color.b, 0.0) * beer_b * weight
		)
		var luminance: float = rgb.x * 0.2126 + rgb.y * 0.7152 + rgb.z * 0.0722
		total_energy += luminance

		results.append({
			"id": recv_id,
			"intensity": luminance,
			"rgb": rgb,
			"jacobian_det": det_j,
			"convergence": convergence,
			"optical_path_m": optical_path,
			"distance_fade": dist_fade,
		})

	return {
		"tier": _optics_tier,
		"dispatched": dispatch_enabled,
		"results": results,
		"total_energy": total_energy,
		"zero_invariants_enforced": true,
	}


func pack_caustics_ubo(width: int, height: int, light: Dictionary, params: Dictionary = {}) -> PackedByteArray:
	var cfg: Dictionary = TIER_CONFIGS.get(_optics_tier, TIER_CONFIGS["off"]) as Dictionary
	var tier_id: int = int(cfg.get("tier_id", 0))
	var taps: int = int(cfg.get("dispersion_taps", 1))

	var light_dir: Vector3 = light.get("direction", Vector3(0.0, 1.0, 0.0)) as Vector3
	var light_intensity: float = float(light.get("intensity", 1.0))
	var light_color: Color = light.get("color", Color(1.0, 0.98, 0.94)) as Color

	var ior: float = maxf(float(params.get("ior", _water_ior)), 1.001)
	var eta: float = AIR_IOR / ior
	var sigma_a: Vector3 = params.get("absorption_rgb", _default_absorption_rgb) as Vector3
	var cell_size: float = maxf(float(params.get("cell_size_m", 0.25)), 0.01)
	var min_det: float = float(params.get("min_jacobian_det", cfg.get("min_jacobian_det", 0.2)))
	var max_gain: float = float(params.get("max_caustic_gain", cfg.get("max_caustic_gain", 3.0)))
	var disp: float = float(params.get("chromatic_dispersion", cfg.get("chromatic_dispersion", 0.008)))
	var depth_max: float = maxf(float(params.get("depth_max_m", _default_depth_max_m)), 0.1)
	var time_sec: float = float(params.get("time_sec", 0.0))
	var seam_blend: float = maxf(float(params.get("seam_blend_width", 1.5)), 0.05)
	var global_gain: float = maxf(float(params.get("global_gain", _global_gain)), 0.0)

	var buf := PackedByteArray()
	buf.resize(CAUSTICS_UBO_BYTES)
	buf.fill(0)

	# uvec4 grid_tier_flags (bytes 0..15)
	buf.encode_u32(0, maxi(width, 0))
	buf.encode_u32(4, maxi(height, 0))
	buf.encode_u32(8, tier_id)
	buf.encode_u32(12, maxi(taps, 1))

	# vec4 light_dir_intensity (bytes 16..31)
	buf.encode_float(16, light_dir.x)
	buf.encode_float(20, light_dir.y)
	buf.encode_float(24, light_dir.z)
	buf.encode_float(28, light_intensity)

	# vec4 light_color_ior (bytes 32..47)
	buf.encode_float(32, light_color.r)
	buf.encode_float(36, light_color.g)
	buf.encode_float(40, light_color.b)
	buf.encode_float(44, eta)

	# vec4 absorption_rgb_scale (bytes 48..63)
	buf.encode_float(48, sigma_a.x)
	buf.encode_float(52, sigma_a.y)
	buf.encode_float(56, sigma_a.z)
	buf.encode_float(60, cell_size)

	# vec4 energy_clamp_disp (bytes 64..79)
	buf.encode_float(64, min_det)
	buf.encode_float(68, max_gain)
	buf.encode_float(72, disp)
	buf.encode_float(76, depth_max)

	# vec4 surface_params (bytes 80..95)
	buf.encode_float(80, time_sec)
	buf.encode_float(84, seam_blend)
	buf.encode_float(88, global_gain)
	buf.encode_float(92, 0.0)

	return buf


static func evaluate_snell_window(view_dir_underwater: Vector3, surface_normal: Vector3 = Vector3.DOWN, ior: float = WATER_IOR) -> Dictionary:
	var safe_ior: float = maxf(ior, 1.001)
	var inv_ior: float = AIR_IOR / safe_ior
	var crit_rad: float = asin(clampf(inv_ior, 0.0, 1.0))
	var crit_deg: float = rad_to_deg(crit_rad)
	var cos_crit: float = sqrt(maxf(1.0 - inv_ior * inv_ior, 0.0))

	var n: Vector3 = surface_normal.normalized() if surface_normal.length_squared() > 1e-8 else Vector3.DOWN
	var v: Vector3 = view_dir_underwater.normalized() if view_dir_underwater.length_squared() > 1e-8 else Vector3.UP
	var cos_theta: float = clampf(absf(n.dot(v)), 0.0, 1.0)
	var incidence_deg: float = rad_to_deg(acos(cos_theta))

	var tir_factor: float = 1.0 - _smoothstep(cos_crit - 0.04, cos_crit + 0.04, cos_theta)
	return {
		"critical_angle_deg": crit_deg,
		"incidence_angle_deg": incidence_deg,
		"inside_window": cos_theta > cos_crit,
		"tir_factor": clampf(tir_factor, 0.0, 1.0),
		"transmission_factor": clampf(1.0 - tir_factor, 0.0, 1.0),
	}


static func evaluate_volumetric_scattering(
	distance_m: float,
	base_color: Color,
	scatter_color: Color = Color(0.06, 0.24, 0.30),
	density: float = 0.28
) -> Dictionary:
	var d: float = maxf(distance_m, 0.0)
	var sigma: float = maxf(density, 0.0)
	var transmittance: float = exp(-sigma * d)
	var inscatter: float = 1.0 - transmittance
	var out_color := Color(
		base_color.r * transmittance + scatter_color.r * inscatter,
		base_color.g * transmittance + scatter_color.g * inscatter,
		base_color.b * transmittance + scatter_color.b * inscatter,
		base_color.a
	)
	return {
		"transmittance": transmittance,
		"inscatter_factor": inscatter,
		"color": out_color,
	}


static func evaluate_seam_wave_continuity(
	x_pos: float,
	mpm_seam_x: float,
	seam_blend_width: float,
	mpm_height: float,
	mpm_phase: float,
	swe_height: float,
	swe_phase: float,
	ripple_amp: float = 0.045
) -> Dictionary:
	var dist: float = absf(x_pos - mpm_seam_x)
	var seam_t: float = _smoothstep(0.0, maxf(seam_blend_width, 0.05), dist)
	var blended_phase: float = lerpf(mpm_phase, swe_phase, seam_t)
	var mpm_crest: float = mpm_height + sin(mpm_phase) * ripple_amp
	var swe_crest: float = swe_height + sin(blended_phase) * ripple_amp
	var height: float = lerpf(mpm_crest, swe_crest, seam_t)
	return {
		"seam_t": seam_t,
		"phase": blended_phase,
		"height": height,
	}


static func snapshot_water_ledger_readonly(ledger: Dictionary) -> Dictionary:
	# Strictly read-only deep copy for verifying optics toggles never mutate water mass/physics.
	return ledger.duplicate(true)


## Lightweight helper for consistent shallow-riverbed caustic attenuation.
## Preserves hard zero-fake-caustics invariants: returns strictly 0.0 when dry,
## sun is at/below horizon, or receiver is fully occluded.
static func evaluate_shallow_bed_caustic_gain(
	depth_m: float,
	sun_elev_01: float,
	occlusion_01: float
) -> float:
	if depth_m <= DEPTH_EPSILON or sun_elev_01 <= 0.0 or occlusion_01 <= OCCLUSION_EPSILON:
		return 0.0
	var d: float = maxf(depth_m, 0.0)
	var elev_gate: float = _smoothstep(0.02, 0.25, clampf(sun_elev_01, 0.0, 1.0))
	var occ_vis: float = clampf(occlusion_01, 0.0, 1.0)
	var onset: float = _smoothstep(0.015, 0.16, d)
	var deep_fade: float = 1.0 - _smoothstep(0.85, 4.5, d)
	var beer_att: float = exp(-0.22 * d)
	return clampf(onset * deep_fade * beer_att * elev_gate * occ_vis, 0.0, 1.0)


static func _safe_unit_normal(n: Vector3) -> Vector3:
	if n.length_squared() <= 1e-8:
		return Vector3.UP
	var u: Vector3 = n.normalized()
	return -u if u.y < 0.0 else u


static func _refract_ray(incident_down: Vector3, normal_up: Vector3, eta: float) -> Vector3:
	var cosi: float = clampf((-incident_down).dot(normal_up), 0.0, 1.0)
	var sin2_t: float = eta * eta * maxf(1.0 - cosi * cosi, 0.0)
	var k: float = 1.0 - sin2_t
	if k <= 0.0:
		return Vector3.DOWN
	return (eta * incident_down + (eta * cosi - sqrt(k)) * normal_up).normalized()


static func _ray_bed_offset_xz(refracted_dir: Vector3, depth: float) -> Vector2:
	var denom: float = maxf(-refracted_dir.y, 0.15)
	return Vector2(refracted_dir.x, refracted_dir.z) * (depth / denom)


static func _schlick_fresnel_transmission(cosi: float) -> float:
	const F0: float = 0.0204
	var m: float = clampf(1.0 - cosi, 0.0, 1.0)
	var m2: float = m * m
	var fresnel: float = F0 + (1.0 - F0) * (m2 * m2 * m)
	return clampf(1.0 - fresnel, 0.0, 1.0)


static func _evaluate_jacobian_convergence(
	incident_down: Vector3,
	normal_up: Vector3,
	dn_dx: Vector3,
	dn_dz: Vector3,
	depth: float,
	eta: float,
	min_det: float,
	max_gain: float
) -> Dictionary:
	const EPS: float = 0.01
	var r_c: Vector3 = _refract_ray(incident_down, normal_up, eta)
	var cos_t: float = maxf(-r_c.y, 0.15)

	var n_xm: Vector3 = _safe_unit_normal(normal_up - dn_dx * EPS)
	var n_xp: Vector3 = _safe_unit_normal(normal_up + dn_dx * EPS)
	var n_zm: Vector3 = _safe_unit_normal(normal_up - dn_dz * EPS)
	var n_zp: Vector3 = _safe_unit_normal(normal_up + dn_dz * EPS)

	var p_xm: Vector2 = _ray_bed_offset_xz(_refract_ray(incident_down, n_xm, eta), depth)
	var p_xp: Vector2 = _ray_bed_offset_xz(_refract_ray(incident_down, n_xp, eta), depth)
	var p_zm: Vector2 = _ray_bed_offset_xz(_refract_ray(incident_down, n_zm, eta), depth)
	var p_zp: Vector2 = _ray_bed_offset_xz(_refract_ray(incident_down, n_zp, eta), depth)

	var dp_dx: Vector2 = (p_xp - p_xm) / (2.0 * EPS)
	var dp_dz: Vector2 = (p_zp - p_zm) / (2.0 * EPS)

	var j00: float = 1.0 + dp_dx.x
	var j01: float = dp_dz.x
	var j10: float = dp_dx.y
	var j11: float = 1.0 + dp_dz.y
	var det_j: float = j00 * j11 - j01 * j10

	var safe_det: float = maxf(absf(det_j), maxf(min_det, 0.15))
	var convergence: float = clampf(1.0 / safe_det, 0.0, maxf(max_gain, 0.0))
	return {
		"jacobian_det": det_j,
		"convergence": convergence,
		"cos_t": cos_t,
	}


static func _smoothstep(edge0: float, edge1: float, x: float) -> float:
	if edge1 <= edge0:
		return 1.0 if x >= edge1 else 0.0
	var t: float = clampf((x - edge0) / (edge1 - edge0), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


## Resolves canonical water IOR for a named water profile from `SeedWorldgenConfig`.
static func resolve_profile_water_ior(profile_id: StringName = &"harbor_sea") -> float:
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var profiles: Dictionary = wcfg.get("profiles", {}) as Dictionary
	var key: String = String(profile_id).strip_edges().to_lower()
	if profiles.has(key) and profiles[key] is Dictionary:
		return maxf(float((profiles[key] as Dictionary).get("water_ior", WATER_IOR)), 1.001)
	return WATER_IOR


## Resolves canonical Beer-Lambert RGB absorption coefficients for a named water profile.
static func resolve_profile_absorption(profile_id: StringName = &"harbor_sea") -> Vector3:
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var profiles: Dictionary = wcfg.get("profiles", {}) as Dictionary
	var key: String = String(profile_id).strip_edges().to_lower()
	if profiles.has(key) and profiles[key] is Dictionary:
		var raw: Variant = (profiles[key] as Dictionary).get("absorption_coeff", null)
		if raw is Array and (raw as Array).size() >= 3:
			var a: Array = raw as Array
			return Vector3(maxf(float(a[0]), 0.0), maxf(float(a[1]), 0.0), maxf(float(a[2]), 0.0))
	return Vector3(0.42, 0.14, 0.06)


## Smooth < 65m RTX 4060 caustic detail distance fadeout shared across harbor & river shaders.
## Returns 1.0 within 34m, smoothly decaying to exact 0.0 at >= 64m (capped <= 64m).
static func evaluate_caustic_distance_fade(
	view_distance_m: float,
	max_distance_m: float = CAUSTIC_DETAIL_MAX_M
) -> float:
	var clamped_max: float = clampf(max_distance_m, CAUSTIC_DETAIL_NEAR_M + 2.0, CAUSTIC_DETAIL_MAX_M)
	var d: float = maxf(view_distance_m, 0.0)
	if d >= clamped_max:
		return 0.0
	return clampf(1.0 - _smoothstep(CAUSTIC_DETAIL_NEAR_M, clamped_max, d), 0.0, 1.0)


## Harmonized shallow-to-mid caustic attenuation shared by harbor, lake, ocean, and river domains.
## Enforces zero-fake-caustics invariants: strictly 0.0 when dry, occluded, sun <= 0, or >= 64m.
static func evaluate_unified_caustic_attenuation(
	depth_m: float,
	view_distance_m: float,
	sun_elev_01: float,
	occlusion_01: float,
	overcast_01: float = 0.0,
	profile_id: StringName = &"harbor_sea"
) -> float:
	if depth_m <= DEPTH_EPSILON or sun_elev_01 <= 0.0 or occlusion_01 <= OCCLUSION_EPSILON:
		return 0.0
	var dist_fade: float = evaluate_caustic_distance_fade(view_distance_m)
	if dist_fade <= 0.0:
		return 0.0
	var d: float = maxf(depth_m, 0.0)
	var key: String = String(profile_id).strip_edges().to_lower()
	var is_river: bool = key.contains("river") or key.contains("canal") or key.contains("brook") or key.contains("stream")
	var fade_end: float = RIVER_CAUSTIC_FADE_END_M if is_river else HARBOR_CAUSTIC_FADE_END_M
	var elev_gate: float = _smoothstep(0.02, 0.25, clampf(sun_elev_01, 0.0, 1.0))
	var occ_vis: float = clampf(occlusion_01, 0.0, 1.0)
	var overcast_gate: float = 1.0 - clampf(overcast_01, 0.0, 1.0) * 0.72
	var onset: float = _smoothstep(0.02, 0.16, d)
	var deep_fade: float = 1.0 - _smoothstep(0.85, fade_end, d)
	var sigma: Vector3 = resolve_profile_absorption(profile_id)
	var beer_gb: float = 0.55 * exp(-sigma.y * d) + 0.45 * exp(-sigma.z * d)
	return clampf(onset * deep_fade * beer_gb * elev_gate * occ_vis * overcast_gate * dist_fade, 0.0, 1.0)


## Authoritative CPU optical model matching `seed_water_surface.gdshader` and `river_surface.gdshader`
## across depth absorption, shallow clarity, < 65m caustics, night-capped Fresnel, subsurface scatter,
## and shoreline contact foam across all 6 time/weather states.
static func evaluate_unified_water_column_optics(
	depth_m: float,
	shore_dist_m: float,
	view_distance_m: float,
	ndotv: float,
	sun_elev_01: float,
	daylight_01: float,
	overcast_01: float = 0.0,
	profile_id: StringName = &"harbor_sea"
) -> Dictionary:
	var ior: float = resolve_profile_water_ior(profile_id)
	var sigma: Vector3 = resolve_profile_absorption(profile_id)
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var profiles: Dictionary = wcfg.get("profiles", {}) as Dictionary
	var key: String = String(profile_id).strip_edges().to_lower()
	var prof: Dictionary = profiles.get(key, {}) as Dictionary if profiles.has(key) else {}
	var max_abs_depth: float = maxf(float(prof.get("max_absorption_depth_m", 6.5)), 0.5)
	var night_cap: float = float(prof.get("night_fresnel_cap", wcfg.get("night_fresnel_cap", 0.22)))
	var shore_foam_w: float = maxf(float(prof.get("shore_foam_distance_m", 2.0)), 0.25)

	var safe_ndotv: float = clampf(ndotv, 0.0, 1.0)
	var ray_cos: float = sqrt(maxf(1.0 - (1.0 - safe_ndotv * safe_ndotv) / (ior * ior), 0.01))
	var safe_depth: float = maxf(depth_m, 0.02)
	var optical_depth: float = safe_depth / ray_cos

	var beer_tr := Vector3(
		exp(-sigma.x * optical_depth),
		exp(-sigma.y * optical_depth),
		exp(-sigma.z * optical_depth)
	)
	var beer_blend: float = clampf(1.0 - (beer_tr.y * 0.55 + beer_tr.z * 0.45), 0.0, 1.0)
	var norm_depth: float = clampf(optical_depth / max_abs_depth, 0.0, 1.0)
	var depth_blend_01: float = clampf(lerpf(beer_blend, norm_depth, 0.35), 0.0, 1.0)
	var shallow_clarity_01: float = clampf(1.0 - _smoothstep(0.15, SHALLOW_CLARITY_DEPTH_M, optical_depth), 0.0, 1.0)

	var day: float = clampf(daylight_01, 0.0, 1.0)
	var ov: float = clampf(overcast_01, 0.0, 1.0)
	var inv_ior: float = (1.0 - ior) / (1.0 + ior)
	var f0: float = clampf(inv_ior * inv_ior, 0.02, 0.08)
	var om: float = 1.0 - safe_ndotv
	var om2: float = om * om
	var fresnel_raw: float = f0 + (1.0 - f0) * (om2 * om2 * om)
	var max_fresnel: float = lerpf(night_cap, lerpf(0.80, 0.66, ov), day)
	var fresnel_01: float = clampf(fresnel_raw * 0.94, 0.0, max_fresnel)

	var caustic_gain_01: float = evaluate_unified_caustic_attenuation(
		optical_depth,
		view_distance_m,
		sun_elev_01,
		1.0,
		ov,
		profile_id
	)
	var sss_depth: float = (1.0 - _smoothstep(0.5, 4.8, optical_depth)) * 0.65 + 0.35
	var subsurface_scatter_01: float = clampf(
		0.56 * day * _smoothstep(0.04, 0.32, clampf(sun_elev_01, 0.0, 1.0)) * (1.0 - ov * 0.68) * sss_depth,
		0.0,
		1.0
	)
	var safe_shore: float = maxf(shore_dist_m, 0.0)
	var dist_prox: float = 1.0 - _smoothstep(0.0, shore_foam_w, safe_shore)
	var meniscus_prox: float = maxf(1.0 - _smoothstep(0.0, 0.58, safe_shore), 1.0 - _smoothstep(0.0, 0.28, safe_depth))
	var shore_contact_foam_01: float = clampf(maxf(dist_prox * 0.88, meniscus_prox * 0.72), 0.0, 1.0)

	return {
		"profile_id": key,
		"optical_depth_m": optical_depth,
		"beer_transmittance": beer_tr,
		"depth_blend_01": depth_blend_01,
		"shallow_clarity_01": shallow_clarity_01,
		"caustic_gain_01": caustic_gain_01,
		"caustic_distance_fade_01": evaluate_caustic_distance_fade(view_distance_m),
		"fresnel_01": fresnel_01,
		"max_fresnel_01": max_fresnel,
		"subsurface_scatter_01": subsurface_scatter_01,
		"shore_contact_foam_01": shore_contact_foam_01,
	}

class_name WaterOptics
extends RefCounted

## SSFR Fluid Optics controller for Chronicles of the Cinder Crown (M2 Wave 210A).
## Manages quality-tier presets (off/low/medium/high/ultra targeting RTX 30-series Forward+),
## strict 16B-aligned reverse-Z CameraUBO and push-constant packing, camera cross-surface
## medium hysteresis with ghost-free camera-cut history reset, and analytical Beer-Lambert /
## Schlick Fresnel validation helpers.
##
## Simulation Independence Guarantee:
## Toggling optics_enabled = false or switching quality tiers modifies ONLY rendering pass
## parameters and NEVER mutates MPM simulation particle buffers, water mass, or physics state.

const TIER_OFF: String = "off"
const TIER_LOW: String = "low"
const TIER_MEDIUM: String = "medium"
const TIER_HIGH: String = "high"
const TIER_ULTRA: String = "ultra"

const CAMERA_UBO_BYTES: int = 304       # 4 x mat4 (256B) + 3 x vec4 (48B), 16B-aligned
const SPLAT_PC_BYTES: int = 32          # 2 x 16B
const BLUR_PC_BYTES: int = 32           # 2 x 16B
const COMPOSITE_PC_BYTES: int = 16      # 1 x 16B

const F0_AIR_WATER: float = 0.02        # Air-water IOR 1.333 Schlick F0
const DEFAULT_ABSORPTION: Vector3 = Vector3(0.42, 0.14, 0.06)
const DEFAULT_REFRACT_STRENGTH: float = 0.032
const DEFAULT_CAPILLARY_WET_HEIGHT_M: float = 0.38

const QUALITY_PRESETS: Dictionary = {
	"off": {
		"tier": "off",
		"optics_enabled": false,
		"filter_radius": 0,
		"spatial_sigma": 0.0,
		"range_threshold": 0.0,
		"blur_passes": 0,
		"refraction_enabled": false,
		"foam_enabled": false,
		"resolution_scale": 0.0,
	},
	"low": {
		"tier": "low",
		"optics_enabled": true,
		"filter_radius": 2,
		"spatial_sigma": 1.2,
		"range_threshold": 0.10,
		"blur_passes": 1,
		"refraction_enabled": true,
		"foam_enabled": true,
		"resolution_scale": 0.5,
	},
	"medium": {
		"tier": "medium",
		"optics_enabled": true,
		"filter_radius": 4,
		"spatial_sigma": 2.0,
		"range_threshold": 0.12,
		"blur_passes": 1,
		"refraction_enabled": true,
		"foam_enabled": true,
		"resolution_scale": 0.75,
	},
	"high": {
		"tier": "high",
		"optics_enabled": true,
		"filter_radius": 6,
		"spatial_sigma": 2.8,
		"range_threshold": 0.12,
		"blur_passes": 1,
		"refraction_enabled": true,
		"foam_enabled": true,
		"resolution_scale": 1.0,
	},
	"ultra": {
		"tier": "ultra",
		"optics_enabled": true,
		"filter_radius": 8,
		"spatial_sigma": 3.6,
		"range_threshold": 0.14,
		"blur_passes": 2,
		"refraction_enabled": true,
		"foam_enabled": true,
		"resolution_scale": 1.0,
	},
}

var _quality_tier: String = TIER_HIGH
var _optics_enabled: bool = true
var _absorption: Vector3 = DEFAULT_ABSORPTION
var _refraction_strength: float = DEFAULT_REFRACT_STRENGTH

# Camera cross-surface medium hysteresis state
var _enter_submerged_deadband_m: float = 0.04
var _exit_submerged_deadband_m: float = 0.04
var _transition_rate_hz: float = 12.0
var _camera_submerged: bool = false
var _camera_submerged_blend: float = 0.0
var _prev_submerged_blend: float = 0.0
var _has_history: bool = false
var _history_reset_count: int = 0
var _physics_mutation_count: int = 0


func set_quality_tier(tier_name: String) -> Dictionary:
	var key: String = tier_name.strip_edges().to_lower()
	if not QUALITY_PRESETS.has(key):
		push_warning("WaterOptics: Unknown quality tier '%s', falling back to 'high'." % tier_name)
		key = TIER_HIGH
	_quality_tier = key
	var preset: Dictionary = QUALITY_PRESETS[key] as Dictionary
	_optics_enabled = bool(preset.get("optics_enabled", true))
	return preset.duplicate(true)


func get_quality_tier() -> String:
	return _quality_tier


func get_tier_preset(tier_name: String) -> Dictionary:
	var key: String = tier_name.strip_edges().to_lower()
	if not QUALITY_PRESETS.has(key):
		return {}
	return (QUALITY_PRESETS[key] as Dictionary).duplicate(true)


func get_active_preset() -> Dictionary:
	var preset: Dictionary = (QUALITY_PRESETS[_quality_tier] as Dictionary).duplicate(true)
	preset["optics_enabled"] = _optics_enabled
	return preset


func set_optics_enabled(enabled: bool) -> void:
	_optics_enabled = enabled


func is_optics_enabled() -> bool:
	return _optics_enabled and _quality_tier != TIER_OFF


func set_absorption_coefficients(sigma_a: Vector3) -> void:
	_absorption = Vector3(maxf(sigma_a.x, 0.0), maxf(sigma_a.y, 0.0), maxf(sigma_a.z, 0.0))


func get_absorption_coefficients() -> Vector3:
	return _absorption


func set_refraction_strength(strength: float) -> void:
	_refraction_strength = clampf(strength, 0.0, 0.25)


func get_refraction_strength() -> float:
	return _refraction_strength


func set_hysteresis_deadband(enter_m: float, exit_m: float, transition_rate_hz: float = 12.0) -> void:
	_enter_submerged_deadband_m = maxf(enter_m, 0.001)
	_exit_submerged_deadband_m = maxf(exit_m, 0.001)
	_transition_rate_hz = maxf(transition_rate_hz, 0.1)


func reset_camera_history() -> void:
	_has_history = false
	_camera_submerged = false
	_camera_submerged_blend = 0.0
	_prev_submerged_blend = 0.0
	_history_reset_count += 1


func update_camera_medium(
	cam_pos: Vector3,
	surface_y: float,
	valid_fluid_at_cam: bool,
	camera_switched: bool,
	delta_s: float = 0.0166667
) -> Dictionary:
	var signed_height: float = cam_pos.y - surface_y

	# Immediate ghost-free history reset on camera cut or first frame
	if camera_switched or not _has_history:
		_camera_submerged = valid_fluid_at_cam and (signed_height < 0.0)
		_camera_submerged_blend = 1.0 if _camera_submerged else 0.0
		_prev_submerged_blend = _camera_submerged_blend
		_has_history = true
		if camera_switched:
			_history_reset_count += 1
		return {
			"submerged": _camera_submerged,
			"camera_submerged_blend": _camera_submerged_blend,
			"history_reset": camera_switched,
			"history_reset_count": _history_reset_count,
			"signed_height_m": signed_height,
			"valid_fluid_at_cam": valid_fluid_at_cam,
		}

	_prev_submerged_blend = _camera_submerged_blend

	if not valid_fluid_at_cam:
		_camera_submerged = false
	elif not _camera_submerged:
		if signed_height <= -_enter_submerged_deadband_m:
			_camera_submerged = true
	else:
		if signed_height >= _exit_submerged_deadband_m:
			_camera_submerged = false

	var target_blend: float = 1.0 if _camera_submerged else 0.0
	var dt: float = maxf(delta_s, 0.0)
	var alpha: float = 1.0 - exp(-_transition_rate_hz * dt)
	_camera_submerged_blend = clampf(lerpf(_camera_submerged_blend, target_blend, alpha), 0.0, 1.0)
	if absf(_camera_submerged_blend - target_blend) < 1e-4:
		_camera_submerged_blend = target_blend

	return {
		"submerged": _camera_submerged,
		"camera_submerged_blend": _camera_submerged_blend,
		"history_reset": false,
		"history_reset_count": _history_reset_count,
		"signed_height_m": signed_height,
		"valid_fluid_at_cam": valid_fluid_at_cam,
	}


func get_camera_submerged_blend() -> float:
	return _camera_submerged_blend


func is_camera_submerged() -> bool:
	return _camera_submerged


func get_history_reset_count() -> int:
	return _history_reset_count


func get_physics_mutation_count() -> int:
	return _physics_mutation_count


func apply_to_compositor(effect: FluidCompositorEffect) -> void:
	if effect == null:
		return
	var preset: Dictionary = get_active_preset()
	var active: bool = is_optics_enabled()
	effect.bilateral_radius = float(preset.get("filter_radius", 0))
	effect.bilateral_spatial_sigma = float(preset.get("spatial_sigma", 0.0))
	effect.bilateral_range_threshold = float(preset.get("range_threshold", 0.12))
	effect.refraction_strength = _refraction_strength if bool(preset.get("refraction_enabled", false)) else 0.0
	effect.absorption_coefficients = _absorption
	effect.set_stage_config({
		"enable_color_copy": active,
		"enable_splat": active,
		"enable_blur": active and int(preset.get("blur_passes", 0)) > 0,
		"enable_composite": active,
		"optical_hook_enabled": active,
		"optical_params": {
			"tier": _quality_tier,
			"filter_radius": int(preset.get("filter_radius", 0)),
			"camera_submerged_blend": _camera_submerged_blend,
		},
	})


static func pack_projection(p: Projection) -> PackedFloat32Array:
	var out: PackedFloat32Array = PackedFloat32Array()
	out.resize(16)
	var cols: Array[Vector4] = [p.x, p.y, p.z, p.w]
	for c: int in range(4):
		out[c * 4 + 0] = cols[c].x
		out[c * 4 + 1] = cols[c].y
		out[c * 4 + 2] = cols[c].z
		out[c * 4 + 3] = cols[c].w
	return out


static func pack_transform3d(t: Transform3D) -> PackedFloat32Array:
	return pack_projection(Projection(t))


static func make_reverse_z_perspective(
	fov_y_deg: float,
	aspect: float,
	near_plane: float,
	far_plane: float
) -> Projection:
	var n: float = maxf(near_plane, 0.001)
	var f: float = maxf(far_plane, n + 0.1)
	var f_cot: float = 1.0 / tan(deg_to_rad(clampf(fov_y_deg, 1.0, 175.0)) * 0.5)
	var asp: float = maxf(aspect, 0.01)
	# Godot 4.7 Forward+ reverse-Z perspective: z_view = -n -> ndc_z = 1.0, z_view = -f -> ndc_z = 0.0
	var p := Projection()
	p.x = Vector4(f_cot / asp, 0.0, 0.0, 0.0)
	p.y = Vector4(0.0, f_cot, 0.0, 0.0)
	p.z = Vector4(0.0, 0.0, n / (f - n), -1.0)
	p.w = Vector4(0.0, 0.0, (f * n) / (f - n), 0.0)
	return p


func pack_camera_ubo(
	cam_transform: Transform3D,
	proj_mat: Projection,
	sun_dir: Vector3 = Vector3(0.45, 0.82, 0.35),
	sun_intensity: float = 1.15,
	fog_color: Color = Color(0.74, 0.82, 0.88, 1.0),
	fog_density: float = 0.014,
	absorption_override: Vector3 = Vector3(-1.0, -1.0, -1.0),
	refract_override: float = -1.0
) -> PackedByteArray:
	var view_mat: Transform3D = cam_transform.affine_inverse()
	var inv_proj_mat: Projection = proj_mat.inverse()
	var sun_n: Vector3 = sun_dir.normalized() if sun_dir.length_squared() > 1e-8 else Vector3(0.0, 1.0, 0.0)
	var abs_vec: Vector3 = _absorption if absorption_override.x < 0.0 else absorption_override
	var refr_val: float = _refraction_strength if refract_override < 0.0 else maxf(refract_override, 0.0)

	var floats: PackedFloat32Array = PackedFloat32Array()
	floats.append_array(pack_transform3d(view_mat))
	floats.append_array(pack_projection(proj_mat))
	floats.append_array(pack_projection(inv_proj_mat))
	floats.append_array(pack_transform3d(cam_transform))
	floats.append_array(PackedFloat32Array([
		sun_n.x, sun_n.y, sun_n.z, sun_intensity,
		fog_color.r, fog_color.g, fog_color.b, fog_density,
		abs_vec.x, abs_vec.y, abs_vec.z, refr_val,
	]))
	return floats.to_byte_array()


func pack_splat_push_constants(
	mode: int,
	width: int,
	height: int,
	particle_count: int,
	particle_radius: float,
	domain_margin: float = 0.15,
	min_aa_radius: float = 0.55,
	flags: int = 0
) -> PackedByteArray:
	var pc := PackedByteArray()
	pc.resize(SPLAT_PC_BYTES)
	pc.encode_u32(0, mode)
	pc.encode_u32(4, width)
	pc.encode_u32(8, height)
	pc.encode_u32(12, particle_count)
	pc.encode_float(16, particle_radius)
	pc.encode_float(20, domain_margin)
	pc.encode_float(24, min_aa_radius)
	pc.encode_u32(28, flags)
	return pc


func pack_blur_push_constants(
	dir_x: int,
	dir_y: int,
	width: int,
	height: int,
	mode_flags: float = 0.0
) -> PackedByteArray:
	var preset: Dictionary = get_active_preset()
	var pc := PackedByteArray()
	pc.resize(BLUR_PC_BYTES)
	pc.encode_s32(0, dir_x)
	pc.encode_s32(4, dir_y)
	pc.encode_s32(8, width)
	pc.encode_s32(12, height)
	pc.encode_float(16, float(preset.get("filter_radius", 0)))
	pc.encode_float(20, float(preset.get("spatial_sigma", 0.0)))
	pc.encode_float(24, float(preset.get("range_threshold", 0.12)))
	pc.encode_float(28, mode_flags)
	return pc


func pack_composite_push_constants(
	width: int,
	height: int,
	foam_strength: float,
	fog_enabled: bool
) -> PackedByteArray:
	var blend: float = clampf(_camera_submerged_blend, 0.0, 1.0)
	var packed_fog_submerge: float = (1.0 + blend) if fog_enabled else -blend
	var pc := PackedByteArray()
	pc.resize(COMPOSITE_PC_BYTES)
	pc.encode_s32(0, width)
	pc.encode_s32(4, height)
	pc.encode_float(8, maxf(foam_strength, 0.0))
	pc.encode_float(12, packed_fog_submerge)
	return pc


static func compute_schlick_fresnel(cos_theta: float, f0: float = F0_AIR_WATER) -> float:
	var c: float = clampf(cos_theta, 0.0, 1.0)
	return f0 + (1.0 - f0) * pow(1.0 - c, 5.0)


static func compute_beer_lambert_transmittance(thickness: float, absorption: Vector3) -> Vector3:
	var t: float = maxf(thickness, 0.0)
	return Vector3(
		exp(-maxf(absorption.x, 0.0) * t),
		exp(-maxf(absorption.y, 0.0) * t),
		exp(-maxf(absorption.z, 0.0) * t)
	)


static func validate_beer_lambert_monotonic(
	thickness_samples: PackedFloat32Array,
	absorption: Vector3
) -> bool:
	if thickness_samples.size() < 2:
		return true
	var prev_t: float = thickness_samples[0]
	var prev_tr: Vector3 = compute_beer_lambert_transmittance(prev_t, absorption)
	for i: int in range(1, thickness_samples.size()):
		var cur_t: float = thickness_samples[i]
		if cur_t <= prev_t:
			return false
		var cur_tr: Vector3 = compute_beer_lambert_transmittance(cur_t, absorption)
		if absorption.x > 0.0 and not (cur_tr.x < prev_tr.x):
			return false
		if absorption.y > 0.0 and not (cur_tr.y < prev_tr.y):
			return false
		if absorption.z > 0.0 and not (cur_tr.z < prev_tr.z):
			return false
		prev_t = cur_t
		prev_tr = cur_tr
	return true


## Read-only analytical helper evaluating river/shoreline Beer-Lambert absorption,
## shallow riverbed visibility, shoreline foam potential, and capillary wet-band height.
## Never mutates simulation state.
static func evaluate_river_depth_optics(
	depth_m: float,
	shore_dist_m: float,
	flow_speed_mps: float,
	absorption: Vector3 = DEFAULT_ABSORPTION
) -> Dictionary:
	var d: float = maxf(depth_m, 0.0)
	var sdist: float = maxf(shore_dist_m, 0.0)
	var spd: float = maxf(flow_speed_mps, 0.0)
	var beer_tr: Vector3 = compute_beer_lambert_transmittance(d, absorption)
	var beer_blend: float = clampf(1.0 - (beer_tr.y * 0.55 + beer_tr.z * 0.45), 0.0, 1.0)
	var linear_depth_t: float = clampf(d / 6.0, 0.0, 1.0)
	var depth_norm_01: float = clampf(lerpf(beer_blend, linear_depth_t, 0.35), 0.0, 1.0)

	# Shallow pebbled riverbed visibility stays strong in 0..1.6m and fades cleanly into deep channel
	var shallow_vis_curve: float = 1.0 - _smoothstep(0.15, 1.65, d)
	var shallow_bed_visibility_01: float = clampf(
		shallow_vis_curve * (beer_tr.x * 0.25 + beer_tr.y * 0.50 + beer_tr.z * 0.25),
		0.0,
		1.0
	)

	# Shore foam potential active near banks / shallow toes even in gentle river currents
	var bank_prox: float = 1.0 - _smoothstep(0.0, 1.65, sdist)
	var shallow_toe: float = 1.0 - _smoothstep(0.0, 0.38, d)
	var current_01: float = _smoothstep(0.05, 0.85, spd)
	var eff_current: float = maxf(current_01, 0.35)
	var turbulence_foam: float = clampf((spd - 1.15) * 0.28, 0.0, 0.45)
	var shore_foam_potential_01: float = clampf(
		maxf(bank_prox, shallow_toe * 0.85) * eff_current + turbulence_foam,
		0.0,
		1.0
	)

	# Capillary wet-bank rise scales subtly with current energy around the 0.38m baseline
	var capillary_wet_height_m: float = clampf(
		DEFAULT_CAPILLARY_WET_HEIGHT_M + minf(spd * 0.045, 0.14),
		DEFAULT_CAPILLARY_WET_HEIGHT_M,
		0.55
	)

	return {
		"beer_transmittance": beer_tr,
		"depth_norm_01": depth_norm_01,
		"shallow_bed_visibility_01": shallow_bed_visibility_01,
		"shore_foam_potential_01": shore_foam_potential_01,
		"capillary_wet_height_m": capillary_wet_height_m,
	}


static func _smoothstep(edge0: float, edge1: float, x: float) -> float:
	if edge1 <= edge0:
		return 1.0 if x >= edge1 else 0.0
	var t: float = clampf((x - edge0) / (edge1 - edge0), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


## Returns configured Schlick Fresnel F0 from `SeedWorldgenConfig.get_section("water")`.
static func get_configured_fresnel_f0() -> float:
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	return clampf(float(wcfg.get("fresnel_f0", F0_AIR_WATER)), 0.005, 0.25)


## Returns configured baseline specular roughness alpha0 from `SeedWorldgenConfig.get_section("water")`.
static func get_configured_base_roughness() -> float:
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	return clampf(float(wcfg.get("base_roughness_alpha0", 0.045)), 0.01, 0.35)


## Analytical CPU parity evaluator for the 8-octave Nyquist pixel-footprint wave attenuation
## and lost-slope-variance-to-roughness model in `seed_water_waves.gdshaderinc`.
static func evaluate_nyquist_wave_attenuation(
	fp_perp: float,
	fp_long: float,
	view_horiz: Vector2 = Vector2(0.0, 1.0),
	world_xz: Vector2 = Vector2.ZERO,
	time_sec: float = 0.0
) -> Dictionary:
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var nyq_start: float = float(wcfg.get("nyquist_fade_start_ratio", 0.25))
	var nyq_end: float = float(wcfg.get("nyquist_fade_end_ratio", 0.5))
	var alpha0: float = float(wcfg.get("base_roughness_alpha0", 0.045))
	var octaves: Array = wcfg.get("wave_octaves", []) as Array
	var vh: Vector2 = view_horiz.normalized() if view_horiz.length_squared() > 1e-8 else Vector2(0.0, 1.0)
	var perp_safe: float = maxf(fp_perp, 0.002)
	var long_safe: float = maxf(fp_long, perp_safe)

	var slope := Vector2.ZERO
	var lost: float = 0.0
	var active_octaves: int = 0
	var weights: Array[float] = []

	for oct_v: Variant in octaves:
		if not (oct_v is Dictionary):
			continue
		var oct: Dictionary = oct_v as Dictionary
		var dir_arr: Array = oct.get("dir", [1.0, 0.0]) as Array
		var d_raw := Vector2(float(dir_arr[0]), float(dir_arr[1])) if dir_arr.size() >= 2 else Vector2(1.0, 0.0)
		var d: Vector2 = d_raw.normalized() if d_raw.length_squared() > 1e-8 else Vector2(1.0, 0.0)
		var lam: float = maxf(float(oct.get("lambda", 4.0)), 0.05)
		var k: float = TAU / lam
		var amp: float = float(oct.get("amp", 0.02))
		var spd: float = float(oct.get("speed", 1.0))
		var ph0: float = float(oct.get("phase", 0.0))

		var fp: float = lerpf(perp_safe, long_safe, absf(d.dot(vh)))
		var w: float = 1.0 - _smoothstep(nyq_start, nyq_end, fp / lam)
		weights.append(w)
		if w > 0.01:
			active_octaves += 1
		var theta: float = k * d.dot(world_xz) - spd * time_sec + ph0
		var dhdtheta: float = k * amp * cos(theta)
		slope += d * (w * dhdtheta)
		var ka: float = k * amp
		lost += (1.0 - w * w) * 0.5 * ka * ka

	var out_alpha: float = sqrt(alpha0 * alpha0 + 2.0 * lost)
	return {
		"slope": slope,
		"alpha": out_alpha,
		"alpha0": alpha0,
		"lost_variance": lost,
		"active_octaves": active_octaves,
		"octave_count": weights.size(),
		"weights": weights,
	}

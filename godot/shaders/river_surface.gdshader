shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, blend_mix;

// Seat 210B + WP-060-Q: SWE River / Canal Surface Shader (Godot 4.7 Forward+)
// Driven by SWE heightfield & velocity textures, splash impulses, boat wake
// Kelvin V-pattern, bank/wall reflection, MPM-to-SWE seam continuity,
// underwater Snell's window TIR, volumetric scattering, and waterline meniscus.
// WP-060-Q upgrades:
//   - Velocity-advected dual-phase flow normals aligned to true river slope & channel velocity.
//   - Non-constant channel depth Beer-Lambert absorption (shallow -> mid teal -> deep slate).
//   - Bank proximity contact foam + stepped weir/cascade aeration whitewater.
//   - Synchronized SeedLightingFrame linear HDR sun/sky/reflection uniforms with night-safe cap.
//   - Preserves 100% of legacy Seat 210B uniforms & tokens (`live_210b.gd` compatible).

#include "res://shaders/seed_horizon_aerial.gdshaderinc"

uniform sampler2D swe_height_tex : filter_linear, repeat_disable;
uniform sampler2D swe_vel_tex : filter_linear, repeat_disable;

// WP-060-Q optional non-constant channel bathymetry & bank/weir foam domain textures
uniform bool use_bathymetry_domain = false;
uniform sampler2D bathymetry_depth_tex : filter_linear, repeat_disable;
uniform sampler2D shoreline_foam_tex : filter_linear, repeat_disable;

// WP-070-R contour-clipped canal/river vertex attributes (`SeedShorelineMesh`):
// UV2.x = bed_depth_m, UV2.y = signed_shore_distance_m,
// COLOR.r = shore_foam_01, COLOR.g = pier_foam_01, COLOR.b = wetness_01, COLOR.a = shore_edge_fade_01
uniform bool use_vertex_shoreline_data = false;
uniform float shore_edge_alpha_min : hint_range(0.0, 1.0) = 0.26;
uniform float shallow_refraction_boost : hint_range(0.0, 1.0) = 0.32;

uniform vec2 domain_origin_xz = vec2(0.0, 0.0);
uniform vec2 domain_size_xz = vec2(64.0, 64.0);

// MPM-to-SWE seam continuity controls
uniform float seam_blend_width : hint_range(0.05, 8.0) = 1.5;
uniform float mpm_seam_edge_x = 0.0;
uniform float mpm_boundary_height = 0.0;
uniform float mpm_boundary_phase = 0.0;

// Dynamic wave sources:
// splash_source: xy = world XZ, z = amplitude (m), w = age (s)
uniform vec4 splash_source = vec4(0.0, 0.0, 0.0, 0.0);
// boat_pos_speed: xy = world XZ, z = heading (rad), w = speed (m/s)
uniform vec4 boat_pos_speed = vec4(0.0, 0.0, 0.0, 0.0);
// bank_bounds_xz: xy = min XZ, zw = max XZ
uniform vec4 bank_bounds_xz = vec4(-32.0, -32.0, 32.0, 32.0);
uniform float bank_reflection_strength : hint_range(0.0, 1.0) = 0.35;

uniform float wave_time = 0.0;
uniform float ripple_amplitude : hint_range(0.0, 0.5) = 0.045;

// WP-060-Q dual-phase flow normal advection & stepped weir/cascade aeration
uniform float flow_normal_strength : hint_range(0.0, 1.0) = 0.28;
uniform float flow_phase_speed : hint_range(0.05, 3.0) = 0.65;
uniform vec2 channel_slope_gradient = vec2(0.0, 0.0);
uniform float bank_foam_width_m : hint_range(0.1, 6.0) = 1.6;
uniform float weir_cascade_threshold_mps : hint_range(0.5, 8.0) = 1.6;
uniform float weir_aeration_strength : hint_range(0.0, 2.0) = 1.0;

// Optical & underwater parameters
uniform float water_ior : hint_range(1.01, 1.6) = 1.333;
uniform vec3 absorption_coeff = vec3(0.46, 0.15, 0.07);
uniform float max_absorption_depth_m : hint_range(1.0, 24.0) = 6.0;
uniform vec3 shallow_tint : source_color = vec3(0.16, 0.56, 0.58);
uniform vec3 mid_teal_tint : source_color = vec3(0.06, 0.30, 0.38);
uniform vec3 deep_tint : source_color = vec3(0.03, 0.14, 0.22);
uniform vec3 sky_reflect_tint : source_color = vec3(0.58, 0.76, 0.92);
uniform vec3 volumetric_scatter_color : source_color = vec3(0.06, 0.24, 0.30);
uniform float scatter_density : hint_range(0.0, 2.0) = 0.28;
uniform vec3 foam_color : source_color = vec3(0.90, 0.96, 0.99);

// Waterline meniscus edge highlight
uniform float meniscus_height_m : hint_range(0.005, 0.25) = 0.06;
uniform float meniscus_strength : hint_range(0.0, 2.0) = 0.65;
uniform vec3 meniscus_color : source_color = vec3(0.86, 0.95, 1.0);

// Camera signed height relative to local water surface (>0 above, <0 submerged)
uniform float camera_water_signed_dist = 1.0;
// Quality tier: 0=off, 1=low, 2=medium, 3=high, 4=ultra
uniform int optics_tier : hint_range(0, 4) = 3;

// Synchronized SeedLightingFrame & tiered reflection uniforms (shared with seed_water_surface.gdshader)
uniform sampler2D reflection_tex : hint_default_black, filter_linear_mipmap, repeat_disable;
uniform bool has_planar_reflection_tex = false;
uniform int reflection_tier : hint_range(0, 3) = 2;
uniform float reflection_distortion : hint_range(0.0, 0.15) = 0.032;
uniform float reflection_strength : hint_range(0.0, 1.5) = 1.0;
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
// Retain this parameter for legacy calibration readback.
uniform vec3 sun_direction = vec3(0.0, 1.0, 0.0);
uniform vec3 sun_color : source_color = vec3(1.0, 0.96, 0.88);
uniform float sun_energy : hint_range(0.0, 6.0) = 2.6;
uniform float lighting_exposure : hint_range(0.2, 3.0) = 1.05;
uniform float sun_glint_cap : hint_range(0.0, 3.0) = 1.05;
uniform vec3 sky_zenith_reflect : source_color = vec3(0.13, 0.30, 0.62);
uniform vec3 sky_horizon_reflect : source_color = vec3(0.95, 0.69, 0.45);
uniform vec3 sky_night_reflect : source_color = vec3(0.035, 0.055, 0.105);
uniform vec3 city_silhouette_color : source_color = vec3(0.20, 0.17, 0.16);
uniform float night_fresnel_cap : hint_range(0.05, 0.45) = 0.22;

varying vec3 v_world_pos;
varying vec3 v_world_normal;
varying float v_water_depth;
varying vec2 v_vel_xz;
varying float v_seam_t;
varying float v_wake_foam;
varying float v_bank_dist;
varying float v_vert_depth;
varying float v_vert_shore_dist;
varying vec4 v_vert_shore_attr;

vec2 world_to_swe_uv(vec2 world_xz) {
	vec2 safe_size = max(domain_size_xz, vec2(0.001));
	return clamp((world_xz - domain_origin_xz) / safe_size, vec2(0.0), vec2(1.0));
}

float r_hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float r_vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = r_hash21(i);
	float b = r_hash21(i + vec2(1.0, 0.0));
	float c = r_hash21(i + vec2(0.0, 1.0));
	float d = r_hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Dual-phase flow-advected wave normal perturbation aligned strictly to river velocity + slope
vec3 eval_dual_phase_flow_normal(vec2 world_xz, vec2 vel_xz, vec2 slope_grad, float t) {
	vec2 flow_vec = vel_xz + slope_grad * 2.4;
	float speed = length(flow_vec);
	vec2 flow_dir = speed > 1e-4 ? (flow_vec / speed) : vec2(0.0, 1.0);
	vec2 flow_perp = vec2(-flow_dir.y, flow_dir.x);

	// Local flow-aligned UV (elongated slightly along stream axis for natural river riffles)
	vec2 aligned_uv = vec2(dot(world_xz, flow_dir) * 0.85, dot(world_xz, flow_perp) * 1.45);
	float cycle = t * flow_phase_speed;
	float phase0 = fract(cycle);
	float phase1 = fract(cycle + 0.5);
	float blend_w = abs(2.0 * phase0 - 1.0);

	float adv_scale = clamp(0.45 + speed * 0.55, 0.35, 3.2);
	vec2 uv0 = aligned_uv - vec2(phase0 * adv_scale, 0.0);
	vec2 uv1 = aligned_uv - vec2(phase1 * adv_scale, 0.0) + vec2(3.7, 5.1);

	float h0_c = r_vnoise(uv0);
	float h0_x = r_vnoise(uv0 + vec2(0.18, 0.0));
	float h0_y = r_vnoise(uv0 + vec2(0.0, 0.18));

	float h1_c = r_vnoise(uv1);
	float h1_x = r_vnoise(uv1 + vec2(0.18, 0.0));
	float h1_y = r_vnoise(uv1 + vec2(0.0, 0.18));

	float g_along = mix(h0_x - h0_c, h1_x - h1_c, blend_w);
	float g_across = mix(h0_y - h0_c, h1_y - h1_c, blend_w);
	vec2 world_grad = flow_dir * g_along + flow_perp * g_across;
	float amp = flow_normal_strength * clamp(0.65 + speed * 0.25, 0.55, 1.65);
	return normalize(vec3(-world_grad.x * amp * 4.0, 1.0, -world_grad.y * amp * 4.0));
}

float eval_splash_wave(vec2 world_xz) {
	float amp = splash_source.z;
	float age = max(splash_source.w, 0.0);
	if (abs(amp) <= 1e-5) {
		return 0.0;
	}
	float dist = length(world_xz - splash_source.xy);
	float k = 5.2;
	float omega = 7.4;
	float envelope = exp(-dist * 0.42 - age * 1.35);
	return amp * envelope * cos(k * dist - omega * age);
}

float eval_kelvin_wake(vec2 world_xz, out float foam_hint) {
	foam_hint = 0.0;
	float speed = boat_pos_speed.w;
	if (speed <= 0.05) {
		return 0.0;
	}
	vec2 rel = world_xz - boat_pos_speed.xy;
	float heading = boat_pos_speed.z;
	// Same bow heading as SeedVesselWindRig and the coastal surface.
	vec2 fwd = vec2(-sin(heading), -cos(heading));
	vec2 right = vec2(-fwd.y, fwd.x);

	float along_back = -dot(rel, fwd);
	float lateral = abs(dot(rel, right));
	if (along_back <= 0.05) {
		return 0.0;
	}

	// Kelvin wake half-angle: arcsin(1/3) ~ 19.471 deg, tan(19.471 deg) ~ 0.35355
	const float KELVIN_TAN = 0.35355339;
	float wake_half_width = along_back * KELVIN_TAN;
	float edge_dist = abs(lateral - wake_half_width);
	float inside_wedge = 1.0 - smoothstep(wake_half_width, wake_half_width + 1.2, lateral);
	float decay = exp(-along_back * 0.065) * clamp(speed * 0.22, 0.0, 1.0);

	float diverging = exp(-edge_dist * edge_dist * 1.8) * sin(along_back * 2.6 - lateral * 5.4 - wave_time * 4.5);
	float transverse = inside_wedge * 0.45 * cos(along_back * 1.9 - wave_time * 3.8);
	foam_hint = clamp((exp(-edge_dist * edge_dist * 3.2) + inside_wedge * 0.25) * decay, 0.0, 1.0);
	return (diverging + transverse) * 0.14 * decay;
}

float compute_bank_distance(vec2 world_xz) {
	float d_min_x = max(world_xz.x - bank_bounds_xz.x, 0.0);
	float d_max_x = max(bank_bounds_xz.z - world_xz.x, 0.0);
	float d_min_z = max(world_xz.y - bank_bounds_xz.y, 0.0);
	float d_max_z = max(bank_bounds_xz.w - world_xz.y, 0.0);
	return min(min(d_min_x, d_max_x), min(d_min_z, d_max_z));
}

float eval_bank_reflection(float bank_distance, vec2 vel_xz) {
	if (bank_reflection_strength <= 1e-4) {
		return 0.0;
	}
	float reflect_env = exp(-bank_distance * 0.55) * bank_reflection_strength;
	float flow_speed = length(vel_xz);
	float reflected_wave = sin(bank_distance * 4.2 + wave_time * (3.2 + flow_speed * 0.8));
	return reflected_wave * 0.05 * reflect_env;
}

float eval_surface_height(
	vec2 world_xz,
	out float out_depth,
	out vec2 out_vel,
	out float out_seam_t,
	out float out_foam,
	out float out_bank_dist
) {
	vec2 uv = world_to_swe_uv(world_xz);
	vec4 h_sample = textureLod(swe_height_tex, uv, 0.0);
	vec4 v_sample = textureLod(swe_vel_tex, uv, 0.0);

	float swe_h = h_sample.r;
	out_depth = max(h_sample.g, 0.0);
	out_vel = v_sample.rg;
	out_bank_dist = compute_bank_distance(world_xz);

	if (use_bathymetry_domain) {
		vec4 b_sample = textureLod(bathymetry_depth_tex, uv, 0.0);
		out_depth = max(out_depth, b_sample.r);
		out_bank_dist = max(b_sample.b, 0.0);
	}

	// Advected river ripple aligned with SWE velocity
	vec2 flow_phase = world_xz * 1.35 - out_vel * wave_time * 1.25;
	float swe_phase = flow_phase.x + flow_phase.y * 0.8 + wave_time * 2.1;

	// Smooth MPM-to-SWE seam continuity in both wave phase and crest height
	float seam_dist = abs(world_xz.x - mpm_seam_edge_x);
	out_seam_t = smoothstep(0.0, max(seam_blend_width, 0.05), seam_dist);
	float blended_phase = mix(mpm_boundary_phase, swe_phase, out_seam_t);

	float advected_ripple = sin(blended_phase) * ripple_amplitude;
	float splash_h = eval_splash_wave(world_xz);
	float wake_h = eval_kelvin_wake(world_xz, out_foam);
	float bank_h = eval_bank_reflection(out_bank_dist, out_vel);

	float swe_total_h = swe_h + advected_ripple + splash_h + wake_h + bank_h;
	return mix(mpm_boundary_height + sin(mpm_boundary_phase) * ripple_amplitude, swe_total_h, out_seam_t);
}

void vertex() {
	vec3 world_base = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec2 xz = world_base.xz;

	float depth_c = 0.0;
	vec2 vel_c = vec2(0.0);
	float seam_c = 1.0;
	float foam_c = 0.0;
	float bank_d_c = 10.0;
	float h_c = eval_surface_height(xz, depth_c, vel_c, seam_c, foam_c, bank_d_c);

	// Finite-difference surface normal for wave crests, slope & reflections
	float eps = 0.25;
	float d_tmp = 0.0;
	vec2 v_tmp = vec2(0.0);
	float s_tmp = 0.0;
	float f_tmp = 0.0;
	float b_tmp = 0.0;
	float h_px = eval_surface_height(xz + vec2(eps, 0.0), d_tmp, v_tmp, s_tmp, f_tmp, b_tmp);
	float h_pz = eval_surface_height(xz + vec2(0.0, eps), d_tmp, v_tmp, s_tmp, f_tmp, b_tmp);

	vec3 tangent_x = normalize(vec3(eps, h_px - h_c, 0.0));
	vec3 tangent_z = normalize(vec3(0.0, h_pz - h_c, eps));
	vec3 world_normal = normalize(cross(tangent_z, tangent_x));

	float vert_depth_m = max(UV2.x, 0.0);
	float vert_shore_m = UV2.y;
	if (use_vertex_shoreline_data) {
		float bank_calm = smoothstep(0.0, 1.25, max(vert_shore_m, 0.0));
		h_c *= bank_calm;
		depth_c = max(vert_depth_m, 0.02);
		bank_d_c = min(bank_d_c, max(vert_shore_m, 0.0));
	}

	VERTEX.y += h_c;
	NORMAL = normalize((inverse(MODEL_MATRIX) * vec4(world_normal, 0.0)).xyz);

	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = world_normal;
	v_water_depth = depth_c;
	v_vel_xz = vel_c;
	v_seam_t = seam_c;
	v_wake_foam = foam_c;
	v_bank_dist = bank_d_c;
	v_vert_depth = vert_depth_m;
	v_vert_shore_dist = vert_shore_m;
	v_vert_shore_attr = COLOR;
}

void fragment() {
	vec3 world_n = normalize(v_world_normal);
	bool is_underwater = (!FRONT_FACING) || (camera_water_signed_dist < -0.001);
	if (!FRONT_FACING) {
		world_n = -world_n;
	}

	// Velocity-advected dual-phase flow normal perturbation aligned to river slope
	if (optics_tier >= 3 && !is_underwater) {
		vec3 flow_n = eval_dual_phase_flow_normal(v_world_pos.xz, v_vel_xz, channel_slope_gradient, wave_time);
		world_n = normalize(mix(world_n, normalize(world_n + (flow_n - vec3(0.0, 1.0, 0.0))), 0.85));
	}
	NORMAL = normalize((VIEW_MATRIX * vec4(world_n, 0.0)).xyz);

	vec3 world_v = normalize(CAMERA_POSITION_WORLD - v_world_pos);
	float ndotv = clamp(dot(world_n, world_v), 0.0, 1.0);

	// Non-constant channel depth & shoreline/bank/weir domain sampling
	vec2 domain_uv = world_to_swe_uv(v_world_pos.xz);
	float channel_depth = max(v_water_depth, 0.02);
	float bank_dist = v_bank_dist;
	float tex_bank_foam = 0.0;
	float tex_weir_foam = 0.0;
	float tex_shadow_ao = 0.0;
	if (use_bathymetry_domain) {
		vec4 b_samp = texture(bathymetry_depth_tex, domain_uv);
		vec4 s_samp = texture(shoreline_foam_tex, domain_uv);
		channel_depth = max(b_samp.r, v_water_depth);
		bank_dist = min(bank_dist, max(b_samp.b, 0.0));
		tex_bank_foam = clamp(max(s_samp.r, s_samp.g), 0.0, 1.0);
		tex_weir_foam = clamp(s_samp.b, 0.0, 1.0);
		tex_shadow_ao = clamp(s_samp.a, 0.0, 1.0);
	}
	if (use_vertex_shoreline_data) {
		float edge_w = 1.0 - smoothstep(0.0, max(bank_foam_width_m * 3.0, 4.0), max(v_vert_shore_dist, 0.0));
		channel_depth = use_bathymetry_domain ? mix(channel_depth, max(v_vert_depth, 0.02), clamp(edge_w + 0.4, 0.0, 1.0)) : max(v_vert_depth, 0.02);
		bank_dist = min(bank_dist, max(v_vert_shore_dist, 0.0));
		tex_bank_foam = max(tex_bank_foam, clamp(max(v_vert_shore_attr.r, v_vert_shore_attr.g), 0.0, 1.0));
	}

	// Beer-Lambert channel depth absorption (shallow turquoise -> mid teal -> deep slate)
	float flow_speed = length(v_vel_xz);
	float current = smoothstep(0.05, 0.85, flow_speed);
	vec3 beer_tr = exp(-absorption_coeff * channel_depth * mix(vec3(1.0), vec3(1.18, 1.08, 1.85), current));
	float beer_blend = clamp(1.0 - (beer_tr.g * 0.55 + beer_tr.b * 0.45), 0.0, 1.0);
	float depth_norm = clamp(mix(beer_blend, clamp(channel_depth / max(max_absorption_depth_m, 0.5), 0.0, 1.0), 0.35), 0.0, 1.0);
	vec3 shallow_mid = mix(shallow_tint, mid_teal_tint, smoothstep(0.0, 0.45, depth_norm));
	vec3 water_base = mix(shallow_mid, deep_tint, smoothstep(0.35, 1.0, depth_norm));

	float day = clamp(daylight_factor, 0.0, 1.0);
	vec3 sun_n = length(seed_sun_dir) > 1e-4 ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);
	float sun_elev = clamp(sun_n.y, 0.0, 1.0);

	if (optics_tier == 0) {
		// Optics off: clean minimal shading with zero dispersion/TIR/meniscus overhead.
		ALBEDO = water_base * mix(0.24, 1.0, day);
		ROUGHNESS = 0.22;
		METALLIC = 0.0;
		SPECULAR = 0.4;
		ALPHA = clamp(mix(0.68, 0.94, depth_norm), 0.55, 0.96);
	} else if (is_underwater) {
		// Underwater Snell's window Total Internal Reflection (critical angle arcsin(1/1.333) ~ 48.6 deg)
		float inv_ior = 1.0 / max(water_ior, 1.001);
		float cos_crit = sqrt(max(1.0 - inv_ior * inv_ior, 0.0));
		float tir_factor = 1.0 - smoothstep(cos_crit - 0.04, cos_crit + 0.04, ndotv);

		float view_dist = length(CAMERA_POSITION_WORLD - v_world_pos);
		float scatter_t = 1.0 - exp(-scatter_density * max(view_dist, 0.0));

		vec3 window_sky = mix(sky_night_reflect, sky_reflect_tint * 1.1, day);
		vec3 tir_bed = mix(deep_tint, volumetric_scatter_color, 0.55) * mix(0.26, 1.0, day);
		vec3 surface_col = mix(window_sky, tir_bed, tir_factor);
		surface_col = mix(surface_col, volumetric_scatter_color * mix(0.25, 1.0, day), clamp(scatter_t, 0.0, 0.85));

		// Waterline meniscus highlight when camera approaches the surface
		float meniscus_band = 1.0 - smoothstep(0.0, max(meniscus_height_m, 0.005), abs(camera_water_signed_dist));
		vec3 meniscus_glow = meniscus_color * meniscus_band * meniscus_strength * mix(0.25, 1.0, day);

		ALBEDO = surface_col;
		EMISSION = meniscus_glow * 0.45;
		ROUGHNESS = mix(0.08, 0.24, tir_factor);
		METALLIC = 0.0;
		SPECULAR = mix(0.65, 0.95, tir_factor);
		ALPHA = clamp(mix(0.42, 0.92, tir_factor) + meniscus_band * 0.25, 0.35, 0.98);
	} else {
		// Above-water Schlick Fresnel reflection + Beer-Lambert absorption + bank/weir foam
		float inv_ior_r = (1.0 - water_ior) / (1.0 + water_ior);
		float f0 = clamp(inv_ior_r * inv_ior_r, 0.02, 0.08);
		float m = 1.0 - ndotv;
		float m2 = m * m;
		float fresnel_raw = f0 + (1.0 - f0) * (m2 * m2 * m);
		float max_fresnel = mix(night_fresnel_cap, 0.92, day);
		float fresnel = clamp(fresnel_raw * 1.12 * reflection_strength, 0.0, max_fresnel);

		// Scattering occurs inside the channel. Distance in air is already
		// handled once by the aerial compositor.
		float scatter_t = 1.0 - exp(-scatter_density * channel_depth);
		vec3 body_col = water_base * mix(1.0, 0.65, tex_shadow_ao) * mix(0.22, 1.0, day);
		vec3 scattered_water = mix(body_col, volumetric_scatter_color * mix(0.22, 1.0, day), clamp(scatter_t * 0.5, 0.0, 0.6));

		// Graded sky reflection synced with SeedLightingFrame + optional planar texture on High/Ultra
		vec3 refl_dir = reflect(-world_v, world_n);
		float up_t = clamp(refl_dir.y, 0.0, 1.0);
		vec3 day_refl = mix(mix(sky_reflect_tint, sky_horizon_reflect, 0.48), mix(sky_reflect_tint * 0.72, sky_zenith_reflect, 0.58), pow(up_t, 0.55));
		vec3 bank_shade = mix(day_refl, city_silhouette_color * mix(0.7, 1.15, day), (1.0 - smoothstep(0.0, 0.22, refl_dir.y)) * 0.38);
		vec3 sky_col = mix(sky_night_reflect, bank_shade, day);
		if (has_planar_reflection_tex && reflection_tier >= 2) {
			vec2 p_uv = vec2(SCREEN_UV.x, 1.0 - SCREEN_UV.y) + vec2(world_n.x, world_n.z) * reflection_distortion;
			vec2 edge = min(p_uv, vec2(1.0) - p_uv);
			float edge_w = smoothstep(0.0, 0.06, min(edge.x, edge.y));
			vec3 p_col = min(texture(reflection_tex, clamp(p_uv, vec2(0.002), vec2(0.998))).rgb, vec3(mix(0.35, 4.5, day)));
			sky_col = mix(sky_col, p_col, edge_w * 0.82);
		}

		vec3 lit_water = mix(scattered_water, sky_col, fresnel);

		// Bank contact foam, stepped weir/cascade aeration, flow turbulence, and Kelvin wakes
		float foam_noise = r_vnoise(v_world_pos.xz * 2.2 - v_vel_xz * wave_time * 0.95);
		float bank_prox = 1.0 - smoothstep(0.0, max(bank_foam_width_m, 0.1), bank_dist);
		float bank_foam = max(bank_prox, tex_bank_foam) * current * smoothstep(0.32, 0.80, foam_noise);

		// Stepped weir / cascade aeration triggered by steep surface slope or supercritical flow speed
		float slope_mag = clamp(1.0 - v_world_normal.y + length(channel_slope_gradient) * 0.45, 0.0, 1.0);
		float weir_speed_gate = smoothstep(weir_cascade_threshold_mps * 0.75, weir_cascade_threshold_mps * 1.65, flow_speed);
		float weir_aeration = clamp(((slope_mag * 3.2 + tex_weir_foam) * current + weir_speed_gate * 0.78) * weir_aeration_strength * smoothstep(0.23, 0.84, foam_noise), 0.0, 1.0);

		float speed_foam = clamp((flow_speed - 1.2) * 0.25, 0.0, 0.45);
		float shore_meniscus = (1.0 - smoothstep(0.0, max(meniscus_height_m * 2.5, 0.02), channel_depth)) * meniscus_strength * 0.45 * current;
		float cam_meniscus = (1.0 - smoothstep(0.0, max(meniscus_height_m, 0.005), abs(camera_water_signed_dist))) * meniscus_strength * 0.5;
		float foam = clamp(v_wake_foam * 0.75 + speed_foam + shore_meniscus + bank_foam * 0.78 + weir_aeration * 0.85, 0.0, 1.0);

		// Bounded daytime sun glint (strictly 0 at night)
		vec3 half_vec = normalize(sun_n + world_v);
		float glint_gate = day * smoothstep(0.04, 0.24, sun_elev) * clamp(sun_energy / 2.6, 0.0, 1.4) * clamp(lighting_exposure, 0.5, 2.0);
		vec3 sun_glint = sun_color * min(pow(clamp(dot(world_n, half_vec), 0.0, 1.0), 180.0) * glint_gate, sun_glint_cap);

		vec3 shaded_foam = mix(meniscus_color, foam_color, 0.65) * mix(0.20, 1.0, day) * mix(1.0, 0.62, tex_shadow_ao);
		ALBEDO = mix(lit_water, shaded_foam, foam);
		EMISSION = (meniscus_color * cam_meniscus * 0.25 + sun_glint * 0.24 * (1.0 - foam)) * day;
		ROUGHNESS = clamp(mix(0.05, 0.40, foam), 0.04, 0.6);
		METALLIC = 0.0;
		SPECULAR = clamp(mix(mix(0.25, 0.85, day), 0.32, foam), 0.15, 0.95);
		float base_alpha_r = clamp(mix(0.58, 0.96, max(depth_norm, fresnel)) + foam * 0.2, 0.5, 0.98);
		if (use_vertex_shoreline_data) {
			float shallow_tint_w = (1.0 - smoothstep(0.0, 1.2, channel_depth)) * shallow_refraction_boost;
			ALBEDO = mix(ALBEDO, shallow_tint * mix(0.24, 1.0, day), clamp(shallow_tint_w * (1.0 - foam), 0.0, 0.45));
			float edge_fade_r = smoothstep(0.0, 0.30, channel_depth) * mix(0.65, 1.0, clamp(v_vert_shore_attr.a, 0.0, 1.0));
			ALPHA = clamp(mix(shore_edge_alpha_min, base_alpha_r, edge_fade_r) + foam * 0.28, shore_edge_alpha_min, 0.98);
		} else {
			ALPHA = base_alpha_r;
		}

		if (aerial_fog_enabled) {
			float aerial_t = 1.0;
			FOG = seed_eval_aerial_fog_output(CAMERA_POSITION_WORLD, v_world_pos, day, sky_night_reflect, aerial_t);
		}
	}
}

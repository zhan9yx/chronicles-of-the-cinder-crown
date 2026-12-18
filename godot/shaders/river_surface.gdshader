shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, blend_mix;

// Seat 210B: Far-Field SWE River/Lake Surface Shader (Godot 4.7 Forward+)
// Driven by SWE heightfield & velocity textures, splash impulses, boat wake
// Kelvin V-pattern, bank/wall reflection, MPM-to-SWE seam continuity,
// underwater Snell's window TIR, volumetric scattering, and waterline meniscus.

uniform sampler2D swe_height_tex : filter_linear, repeat_clamp;
uniform sampler2D swe_vel_tex : filter_linear, repeat_clamp;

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

// Optical & underwater parameters
uniform float water_ior : hint_range(1.01, 1.6) = 1.333;
uniform vec3 shallow_tint : source_color = vec3(0.16, 0.56, 0.58);
uniform vec3 deep_tint : source_color = vec3(0.03, 0.14, 0.22);
uniform vec3 sky_reflect_tint : source_color = vec3(0.58, 0.76, 0.92);
uniform vec3 volumetric_scatter_color : source_color = vec3(0.06, 0.24, 0.30);
uniform float scatter_density : hint_range(0.0, 2.0) = 0.28;

// Waterline meniscus edge highlight
uniform float meniscus_height_m : hint_range(0.005, 0.25) = 0.06;
uniform float meniscus_strength : hint_range(0.0, 2.0) = 0.65;
uniform vec3 meniscus_color : source_color = vec3(0.86, 0.95, 1.0);

// Camera signed height relative to local water surface (>0 above, <0 submerged)
uniform float camera_water_signed_dist = 1.0;
// Quality tier: 0=off, 1=low, 2=medium, 3=high, 4=ultra
uniform int optics_tier : hint_range(0, 4) = 3;

varying vec3 v_world_pos;
varying float v_water_depth;
varying vec2 v_vel_xz;
varying float v_seam_t;
varying float v_wake_foam;

vec2 world_to_swe_uv(vec2 world_xz) {
	vec2 safe_size = max(domain_size_xz, vec2(0.001));
	return clamp((world_xz - domain_origin_xz) / safe_size, vec2(0.0), vec2(1.0));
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
	vec2 fwd = vec2(cos(heading), sin(heading));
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

float eval_bank_reflection(vec2 world_xz, vec2 vel_xz) {
	if (bank_reflection_strength <= 1e-4) {
		return 0.0;
	}
	float d_min_x = max(world_xz.x - bank_bounds_xz.x, 0.0);
	float d_max_x = max(bank_bounds_xz.z - world_xz.x, 0.0);
	float d_min_z = max(world_xz.y - bank_bounds_xz.y, 0.0);
	float d_max_z = max(bank_bounds_xz.w - world_xz.y, 0.0);
	float d_bank = min(min(d_min_x, d_max_x), min(d_min_z, d_max_z));
	float reflect_env = exp(-d_bank * 0.55) * bank_reflection_strength;
	float flow_speed = length(vel_xz);
	float reflected_wave = sin(d_bank * 4.2 + wave_time * (3.2 + flow_speed * 0.8));
	return reflected_wave * 0.05 * reflect_env;
}

float eval_surface_height(vec2 world_xz, out float out_depth, out vec2 out_vel, out float out_seam_t, out float out_foam) {
	vec2 uv = world_to_swe_uv(world_xz);
	vec4 h_sample = texture(swe_height_tex, uv);
	vec4 v_sample = texture(swe_vel_tex, uv);

	float swe_h = h_sample.r;
	out_depth = max(h_sample.g, 0.0);
	out_vel = v_sample.rg;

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
	float bank_h = eval_bank_reflection(world_xz, out_vel);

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
	float h_c = eval_surface_height(xz, depth_c, vel_c, seam_c, foam_c);

	// Finite-difference surface normal for wave crests and reflections
	float eps = 0.25;
	float d_tmp = 0.0;
	vec2 v_tmp = vec2(0.0);
	float s_tmp = 0.0;
	float f_tmp = 0.0;
	float h_px = eval_surface_height(xz + vec2(eps, 0.0), d_tmp, v_tmp, s_tmp, f_tmp);
	float h_pz = eval_surface_height(xz + vec2(0.0, eps), d_tmp, v_tmp, s_tmp, f_tmp);

	vec3 tangent_x = normalize(vec3(eps, h_px - h_c, 0.0));
	vec3 tangent_z = normalize(vec3(0.0, h_pz - h_c, eps));
	vec3 world_normal = normalize(cross(tangent_z, tangent_x));

	VERTEX.y += h_c;
	NORMAL = normalize((inverse(MODEL_MATRIX) * vec4(world_normal, 0.0)).xyz);

	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_water_depth = depth_c;
	v_vel_xz = vel_c;
	v_seam_t = seam_c;
	v_wake_foam = foam_c;
}

void fragment() {
	vec3 n = normalize(NORMAL);
	vec3 v = normalize(VIEW);
	bool is_underwater = (!FRONT_FACING) || (camera_water_signed_dist < -0.001);
	if (!FRONT_FACING) {
		n = -n;
	}

	float ndotv = clamp(dot(n, v), 0.0, 1.0);
	float depth_norm = clamp(v_water_depth / 4.0, 0.0, 1.0);
	vec3 water_base = mix(shallow_tint, deep_tint, depth_norm);

	if (optics_tier == 0) {
		// Optics off: clean minimal shading with zero dispersion/TIR/meniscus overhead.
		ALBEDO = water_base;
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

		vec3 window_sky = sky_reflect_tint * 1.1;
		vec3 tir_bed = mix(deep_tint, volumetric_scatter_color, 0.55);
		vec3 surface_col = mix(window_sky, tir_bed, tir_factor);
		surface_col = mix(surface_col, volumetric_scatter_color, clamp(scatter_t, 0.0, 0.85));

		// Waterline meniscus highlight when camera approaches the surface
		float meniscus_band = 1.0 - smoothstep(0.0, max(meniscus_height_m, 0.005), abs(camera_water_signed_dist));
		vec3 meniscus_glow = meniscus_color * meniscus_band * meniscus_strength;

		ALBEDO = surface_col;
		EMISSION = meniscus_glow * 0.45;
		ROUGHNESS = mix(0.08, 0.24, tir_factor);
		METALLIC = 0.0;
		SPECULAR = mix(0.65, 0.95, tir_factor);
		ALPHA = clamp(mix(0.42, 0.92, tir_factor) + meniscus_band * 0.25, 0.35, 0.98);
	} else {
		// Above-water Fresnel reflection + volumetric absorption + wake foam + meniscus shoreline edge
		const float F0 = 0.0204;
		float m = 1.0 - ndotv;
		float m2 = m * m;
		float fresnel = F0 + (1.0 - F0) * (m2 * m2 * m);

		float view_dist = length(CAMERA_POSITION_WORLD - v_world_pos);
		float scatter_t = 1.0 - exp(-scatter_density * 0.35 * max(view_dist, 0.0));
		vec3 scattered_water = mix(water_base, volumetric_scatter_color, clamp(scatter_t * 0.5, 0.0, 0.6));
		vec3 lit_water = mix(scattered_water, sky_reflect_tint, clamp(fresnel * 1.15, 0.0, 0.92));

		float speed_foam = clamp((length(v_vel_xz) - 1.2) * 0.25, 0.0, 0.45);
		float shore_meniscus = (1.0 - smoothstep(0.0, max(meniscus_height_m * 2.5, 0.02), v_water_depth)) * meniscus_strength * 0.45;
		float cam_meniscus = (1.0 - smoothstep(0.0, max(meniscus_height_m, 0.005), abs(camera_water_signed_dist))) * meniscus_strength * 0.5;
		float foam = clamp(v_wake_foam * 0.75 + speed_foam + shore_meniscus, 0.0, 1.0);

		ALBEDO = mix(lit_water, meniscus_color, foam);
		EMISSION = meniscus_color * cam_meniscus * 0.25;
		ROUGHNESS = clamp(mix(0.05, 0.38, foam), 0.04, 0.6);
		METALLIC = 0.0;
		SPECULAR = clamp(mix(0.85, 0.35, foam), 0.2, 0.95);
		ALPHA = clamp(mix(0.58, 0.96, max(depth_norm, fresnel)) + foam * 0.2, 0.5, 0.98);
	}
}

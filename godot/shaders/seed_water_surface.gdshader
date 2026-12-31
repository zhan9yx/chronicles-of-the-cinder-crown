shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, blend_mix;

// WP-V02-E + WP-060-Q: Physically-Grounded Harbor & Volumetric Water Surface Shader (Godot 4.7 Forward+)
// Decouples visual rendering style from Rust SWE / MLS-MPM physics:
//   render_style = 0 -> Optical Caustic Depth (Opt 2)
//   render_style = 1 -> Stylized Stepped-Voxel Water (Opt 1)
// WP-060-Q upgrades:
//   - Real non-constant bathymetry domain texture (`bathymetry_depth_tex`) driving 3-stop
//     Beer-Lambert absorption (shallow turquoise -> mid teal -> deep slate marine).
//   - Shoreline distance wave-lap foam + pier/quay contact foam (`shoreline_foam_tex`) +
//     dynamic vessel/secondary/waterwheel/pier/spell wake ripples.
//   - Tiered Schlick Fresnel grazing reflections: planar `reflection_tex` on High/Ultra with
//     edge-feathered fallback to a graded sky + coastal city silhouette reflection band on Low/Medium.
//   - Unified linear HDR `SeedLightingFrame` sun/sky/exposure uniforms with strict night Fresnel
//     and sun-glint suppression (zero nighttime neon over-glitter).
//   - Preserves 100% of legacy uniforms and defaults for zero regression.

#include "res://shaders/seed_horizon_aerial.gdshaderinc"
#include "res://shaders/seed_water_waves.gdshaderinc"

uniform int render_style : hint_range(0, 1) = 0;

// Authoritative physical textures updated by Rust SWE / MLS-MPM simulation or SeedWaterDomainRenderer
// physical_height_tex: R = surface height offset (m), G = depth (m), B = disturbance/foam, A = obstacle mask
uniform sampler2D physical_height_tex : hint_default_black, filter_linear, repeat_disable;
// physical_velocity_tex: R = vx (m/s), G = vz (m/s), B = vy splash impulse, A = vorticity
uniform sampler2D physical_velocity_tex : hint_default_black, filter_linear, repeat_disable;
uniform sampler2D depth_texture : hint_depth_texture, repeat_disable, filter_nearest;
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;

// WP-060-Q non-constant harbor bathymetry & shoreline SDF/foam domain textures
// bathymetry_depth_tex: R = true water depth (m), G = seabed elevation (m), B = signed shore distance (m), A = wet mask
uniform bool use_bathymetry_domain = false;
uniform sampler2D bathymetry_depth_tex : filter_linear, repeat_disable;
// shoreline_foam_tex: R = shore lap foam [0,1], G = pier/quay contact foam [0,1], B = inflow aeration [0,1], A = shore shadow AO [0,1]
uniform sampler2D shoreline_foam_tex : filter_linear, repeat_disable;
uniform float water_datum_y_m = 0.0;
uniform float max_absorption_depth_m : hint_range(1.0, 24.0) = 6.5;

// WP-070-R contour-clipped shoreline vertex attributes (`SeedShorelineMesh`):
// UV2.x = bed_depth_m, UV2.y = signed_shore_distance_m,
// COLOR.r = shore_foam_01, COLOR.g = pier_foam_01, COLOR.b = wetness_01, COLOR.a = shore_edge_fade_01
uniform bool use_vertex_shoreline_data = false;
uniform float shore_edge_alpha_min : hint_range(0.0, 1.0) = 0.24;
uniform float shallow_refraction_boost : hint_range(0.0, 1.0) = 0.35;
uniform float wetness_band_darken : hint_range(0.0, 0.8) = 0.28;

// WP-060-Q tiered scene / planar reflections (0=Low, 1=Medium, 2=High, 3=Ultra)
uniform sampler2D reflection_tex : hint_default_black, filter_linear_mipmap, repeat_disable;
uniform bool has_planar_reflection_tex = false;
uniform int reflection_tier : hint_range(0, 3) = 2;
uniform float reflection_distortion : hint_range(0.0, 0.15) = 0.038;
uniform float reflection_strength : hint_range(0.0, 1.5) = 1.0;

uniform vec2 domain_origin_xz = vec2(-64.0, -64.0);
uniform vec2 domain_size_xz = vec2(128.0, 128.0);
uniform float sim_time = 0.0;

// Stylized Opt 1 voxel quantization controls (visual-only; zero physics mutation)
uniform float voxel_step_size_m : hint_range(0.0625, 0.5) = 0.125;
uniform float voxel_normal_snap : hint_range(0.0, 1.0) = 0.72;
uniform int voxel_depth_bands : hint_range(3, 8) = 5;

// Real physical interaction impulses (identical in Opt 1 & Opt 2)
// splash_impulse: xy = world XZ, z = amplitude (m), w = age (s)
uniform vec4 splash_impulse = vec4(0.0, 0.0, 0.0, 0.0);
// bucket_scoop_impulse: xy = world XZ, z = signed scoop(-)/pour(+) amplitude (m), w = age (s)
uniform vec4 bucket_scoop_impulse = vec4(0.0, 0.0, 0.0, 0.0);
// waterwheel_wake: xy = wheel XZ, z = angular speed (rad/s), w = wheel radius (m)
uniform vec4 waterwheel_wake = vec4(0.0, 0.0, 0.0, 0.0);
// vessel_wake: xy = vessel XZ, z = heading (rad), w = speed (m/s)
uniform vec4 vessel_wake = vec4(0.0, 0.0, 0.0, 0.0);
// spell_ripple: xy = spell XZ, z = intensity, w = age (s)
uniform vec4 spell_ripple = vec4(0.0, 0.0, 0.0, 0.0);
// WP-060-Q secondary vessel / ferry wake & pier piling eddy ripple
uniform vec4 secondary_wake = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 pier_ripple_source = vec4(0.0, 0.0, 0.0, 0.0);

// Wind & wave coupling
uniform vec2 wind_dir_xz = vec2(0.85, 0.52);
uniform float wind_speed_mps : hint_range(0.0, 30.0) = 4.0;
uniform float wave_amplitude_m : hint_range(0.0, 0.6) = 0.055;

// Optical Beer-Lambert depth absorption (shallow turquoise -> mid teal -> deep slate marine)
uniform float water_ior : hint_range(1.01, 1.55) = 1.333;
uniform vec3 absorption_coeff = vec3(0.46, 0.15, 0.07);
uniform vec3 shallow_tint : source_color = vec3(0.14, 0.58, 0.62);
uniform vec3 mid_teal_tint : source_color = vec3(0.055, 0.28, 0.36);
uniform vec3 deep_tint : source_color = vec3(0.02, 0.11, 0.19);
uniform vec3 caustic_tint : source_color = vec3(0.68, 0.94, 0.98);
uniform vec3 foam_color : source_color = vec3(0.90, 0.96, 0.99);
uniform vec3 refraction_tint : source_color = vec3(0.82, 0.94, 0.96);
uniform float refraction_strength : hint_range(0.0, 0.12) = 0.032;
uniform float caustic_strength : hint_range(0.0, 2.0) = 0.85;
uniform float shore_foam_depth_m : hint_range(0.05, 1.5) = 0.42;
uniform float shore_foam_distance_m : hint_range(0.2, 8.0) = 2.4;
uniform float pier_foam_strength : hint_range(0.0, 2.0) = 1.0;
uniform float wake_foam_gain : hint_range(0.0, 2.0) = 1.0;
uniform float shore_meniscus_strength : hint_range(0.0, 2.0) = 0.78;
uniform vec3 meniscus_color : source_color = vec3(0.86, 0.96, 1.0);
uniform float subsurface_scatter_strength : hint_range(0.0, 1.5) = 0.58;
uniform float weather_overcast_01 : hint_range(0.0, 1.0) = 0.0;
uniform float rain_ripple_intensity : hint_range(0.0, 1.0) = 0.0;
uniform float caustic_max_distance_m : hint_range(36.0, 64.0) = 64.0;

// Unified SeedLightingFrame sun, sky gradient, city silhouette reflection & night safety
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
// Retain this parameter for legacy calibration readback.
uniform vec3 sun_direction = vec3(0.0, 1.0, 0.0);
uniform vec3 sun_color : source_color = vec3(1.0, 0.96, 0.88);
uniform float sun_energy : hint_range(0.0, 6.0) = 2.6;
uniform float ambient_energy : hint_range(0.0, 2.0) = 0.42;
uniform float lighting_exposure : hint_range(0.2, 3.0) = 1.05;
uniform float sun_glint_cap : hint_range(0.0, 3.0) = 1.15;
uniform vec3 sky_day_reflect : source_color = vec3(0.54, 0.76, 0.94);
uniform vec3 sky_zenith_reflect : source_color = vec3(0.13, 0.30, 0.62);
uniform vec3 sky_horizon_reflect : source_color = vec3(0.95, 0.69, 0.45);
uniform vec3 sky_night_reflect : source_color = vec3(0.035, 0.055, 0.105);
uniform vec3 city_silhouette_color : source_color = vec3(0.20, 0.17, 0.16);
uniform float city_silhouette_height : hint_range(0.0, 0.6) = 0.24;
uniform float city_silhouette_strength : hint_range(0.0, 1.0) = 0.72;
uniform float night_fresnel_cap : hint_range(0.05, 0.45) = 0.22;
uniform float base_roughness_alpha0 : hint_range(0.01, 0.35) = 0.045;
uniform float nyquist_wave_strength : hint_range(0.0, 2.0) = 1.0;

varying vec3 v_world_pos;
varying vec3 v_world_normal;
varying vec2 v_vel_xz;
varying float v_phys_depth;
varying float v_contact_foam;
varying float v_interaction_foam;
varying float v_vert_depth;
varying float v_vert_shore_dist;
varying vec4 v_vert_shore_attr;

vec2 world_to_domain_uv(vec2 xz) {
	vec2 safe_size = max(domain_size_xz, vec2(0.001));
	return clamp((xz - domain_origin_xz) / safe_size, vec2(0.0), vec2(1.0));
}

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.xx + p3.yz) * p3.zy);
}

float value_noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Analytical 2D value-noise gradient for crisp multi-octave water wavelets
vec2 value_noise_grad(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	vec2 du = 6.0 * f * (1.0 - f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	float dx = du.x * ((b - a) + (a - b - c + d) * u.y);
	float dy = du.y * ((c - a) + (a - b - c + d) * u.x);
	return vec2(dx, dy);
}

// 3-octave cross-faded dual-phase chop + capillary normal combined with
// canonical 8-octave Nyquist pixel-footprint swell slope (0.56m..38m wavelengths).
vec3 eval_multi_octave_water_normal(
	vec3 base_n,
	vec2 eval_xz,
	vec2 vel_xz,
	float channel,
	float open_sea,
	float fp_perp,
	float fp_long,
	vec2 nyquist_slope,
	out float out_ripple_scalar
) {
	float dir_len = length(wind_dir_xz);
	vec2 w_dir = dir_len > 1e-4 ? (wind_dir_xz / dir_len) : vec2(0.85, 0.52);
	vec2 w_perp = vec2(-w_dir.y, w_dir.x);

	vec2 drift = vel_xz + w_dir * clamp(0.28 + wind_speed_mps * 0.075, 0.25, 1.35) * (1.0 - channel * 0.5);
	float d_len = length(drift);
	vec2 axis = d_len > 0.05 ? (drift / d_len) : w_dir;
	vec2 axis_perp = vec2(-axis.y, axis.x);

	// Pixel-footprint Nyquist octave weights (replaces fixed distance cutoffs so 8-40m swells survive past 115m)
	float fp_eff = max(fp_perp, fp_long * 0.65);
	float aa_macro = 1.0 - smoothstep(SEED_WATER_NYQUIST_START, SEED_WATER_NYQUIST_END, fp_eff / 3.2);
	float aa_mid = 1.0 - smoothstep(SEED_WATER_NYQUIST_START, SEED_WATER_NYQUIST_END, fp_eff / 1.1);
	float aa_fine = (1.0 - smoothstep(SEED_WATER_NYQUIST_START, SEED_WATER_NYQUIST_END, fp_eff / 0.38)) * (reflection_tier >= 1 ? 1.0 : 0.45);

	// Dual-phase bounded cycles prevent flow filament stretching during long sessions
	float p_m0 = fract(sim_time * 0.28);
	float p_m1 = fract(p_m0 + 0.5);
	float bw_m = abs(p_m0 * 2.0 - 1.0);

	float p_c0 = fract(sim_time * 0.48);
	float p_c1 = fract(p_c0 + 0.5);
	float bw_c = abs(p_c0 * 2.0 - 1.0);

	// Octave 1: Broad swell (~3.2m wavelength, matched to stepped-river scale)
	vec2 uv_s0 = (eval_xz - drift * (p_m0 / 0.28) * 0.52) * 0.31;
	vec2 uv_s1 = (eval_xz - drift * (p_m1 / 0.28) * 0.52) * 0.31 + vec2(4.7, 6.3);
	vec2 g_swell = mix(value_noise_grad(uv_s0), value_noise_grad(uv_s1), bw_m) * (0.52 * aa_macro);

	// Octave 2: Wind-chop / riffles (~1.1m wavelength, aligned with drift)
	vec2 aligned_mid = vec2(dot(eval_xz, axis) * 0.90, dot(eval_xz, axis_perp) * 1.40);
	vec2 uv_c0 = aligned_mid - vec2(p_c0 * 1.55, 0.0);
	vec2 uv_c1 = aligned_mid - vec2(p_c1 * 1.55, 0.0) + vec2(3.4, 5.1);
	vec2 g_chop_local = mix(value_noise_grad(uv_c0), value_noise_grad(uv_c1), bw_c) * (0.54 * aa_mid);
	vec2 g_chop = axis * g_chop_local.x + axis_perp * g_chop_local.y;

	// Scalar ripple carrier for lacy shore foam modulation
	out_ripple_scalar = mix(value_noise(uv_c0), value_noise(uv_c1), bw_c);

	vec2 total_grad = g_swell + g_chop;

	// Octave 3: Fine capillary facets (~0.38m wavelength, oblique cross-wind axis)
	if (aa_fine > 0.01) {
		float p_f0 = fract(sim_time * 0.72);
		float p_f1 = fract(p_f0 + 0.5);
		float bw_f = abs(p_f0 * 2.0 - 1.0);
		vec2 cross_axis = normalize(w_dir * 0.58 + w_perp * 0.81);
		vec2 cross_perp = vec2(-cross_axis.y, cross_axis.x);
		vec2 aligned_fine = vec2(dot(eval_xz, cross_axis) * 2.55, dot(eval_xz, cross_perp) * 2.90);
		vec2 g_f0 = value_noise_grad(aligned_fine - vec2(p_f0 * 1.8, p_f0 * 0.4) + vec2(17.2, 11.9));
		vec2 g_f1 = value_noise_grad(aligned_fine - vec2(p_f1 * 1.8, p_f1 * 0.4) + vec2(23.5, 19.1));
		vec2 g_fine_local = mix(g_f0, g_f1, bw_f) * (0.34 * aa_fine);
		total_grad += cross_axis * g_fine_local.x + cross_perp * g_fine_local.y;
		// Subtle raindrop micro-chop rings strictly within Nyquist-resolved near field
		if (rain_ripple_intensity > 0.02) {
			vec2 r_cell = eval_xz * 3.4;
			vec2 r_id = floor(r_cell);
			vec2 r_f = fract(r_cell) - vec2(0.5);
			float r_phase = fract(sim_time * 1.85 + hash21(r_id));
			float r_dist = length(r_f);
			float r_ring = sin((r_dist - r_phase * 0.48) * 34.0) * exp(-r_dist * 6.5) * (1.0 - r_phase);
			vec2 r_dir = r_dist > 1e-4 ? (r_f / r_dist) : vec2(0.0);
			total_grad += r_dir * (r_ring * 0.55 * rain_ripple_intensity * aa_fine);
		}
	}

	float wind_energy = clamp(0.78 + wind_speed_mps * 0.068 + rain_ripple_intensity * 0.24, 0.74, 1.72);
	float style_amp = (render_style == 1 ? 0.15 : 0.31) * mix(0.84, 1.06, open_sea) * wind_energy;
	float nyquist_gain = (render_style == 1 ? 0.58 : 1.0) * mix(0.76, 1.18, open_sea) * clamp(0.68 + wind_speed_mps * 0.08, 0.58, 1.55) * nyquist_wave_strength;
	vec2 combined_slope = total_grad * style_amp + nyquist_slope * nyquist_gain;
	vec3 perturbed = normalize(base_n + vec3(-combined_slope.x, 0.0, -combined_slope.y));
	if (render_style == 1) {
		vec3 snapped = normalize(floor(perturbed * 5.0 + 0.5) / 5.0 + vec3(0.0, 0.001, 0.0));
		perturbed = normalize(mix(perturbed, snapped, voxel_normal_snap * 0.65));
	}
	return perturbed;
}

// Multi-scale lacy/cellular shoreline & pier foam noise
float eval_lacy_shore_foam(vec2 xz, vec2 vel, float t) {
	float p0 = fract(t * 0.36);
	float p1 = fract(p0 + 0.5);
	float bw = abs(p0 * 2.0 - 1.0);
	vec2 drift = vel * 0.55 + wind_dir_xz * min(wind_speed_mps * 0.04, 0.35);
	vec2 u0 = xz * 1.75 - drift * (p0 / 0.36);
	vec2 u1 = xz * 1.75 - drift * (p1 / 0.36) + vec2(6.1, 4.3);
	float w0 = value_noise(u0 * 0.72 + vec2(2.3, -1.7));
	float w1 = value_noise(u1 * 0.72 + vec2(2.3, -1.7));
	float m0 = value_noise(u0 + vec2(w0, -w0) * 0.85);
	float m1 = value_noise(u1 + vec2(w1, -w1) * 0.85);
	float f0 = value_noise(u0 * 3.0 + vec2(w0 * 1.6, 5.1));
	float f1 = value_noise(u1 * 3.0 + vec2(w1 * 1.6, 5.1));
	float fine_base = max(1.0 - abs(mix(f0, f1, bw) * 2.0 - 1.0), 1e-5);
	float fine_lace = pow(fine_base, 2.1);
	return clamp(mix(m0, m1, bw) * 0.56 + fine_lace * 0.54, 0.0, 1.0);
}

// Subtle warm submerged sand/pebble bed synthesis for shallow water (0.0..1.5m).
// Wave C26: 3x3 Voronoi cell loop strictly gated inside cam_dist < 35m (High/Medium) / < 48m (Ultra)
// with smooth fadeout into lightweight 2-tap analytic bed tint beyond the threshold.
vec3 eval_shallow_bed_pebbles(vec2 xz, float day, float shore_ao, float detail_w, float cam_dist) {
	float sand_v = value_noise(xz * 0.45 + vec2(2.7, -3.4));
	float grain_v = value_noise(xz * 1.85 + vec2(-4.1, 6.3));
	vec3 sand = mix(vec3(0.38, 0.34, 0.24), vec3(0.50, 0.44, 0.31), sand_v);
	vec3 analytic_stone = mix(vec3(0.27, 0.29, 0.26), vec3(0.45, 0.39, 0.29), smoothstep(0.22, 0.78, grain_v));
	vec3 bed = mix(sand * 0.78, analytic_stone, mix(0.22, 0.50, detail_w));

	float max_voronoi_dist = reflection_tier >= 3 ? 48.0 : 35.0;
	float fade_start_dist = reflection_tier >= 3 ? 34.0 : 22.0;
	if (cam_dist < max_voronoi_dist) {
		float voronoi_w = 1.0 - smoothstep(fade_start_dist, max_voronoi_dist, cam_dist);
		if (voronoi_w > 0.005) {
			vec2 p_uv = xz * 3.0;
			vec2 ci = floor(p_uv);
			vec2 cf = fract(p_uv);
			float md = 2.0;
			float sd = 2.0;
			vec2 bid = ci;
			for (int dz = -1; dz <= 1; dz++) {
				for (int dx = -1; dx <= 1; dx++) {
					vec2 off = vec2(float(dx), float(dz));
					vec2 cid = ci + off;
					vec2 jit = hash22(cid) * 0.70 + 0.15;
					float d = length(off + jit - cf);
					if (d < md) {
						sd = md;
						md = d;
						bid = cid;
					} else if (d < sd) {
						sd = d;
					}
				}
			}
			float peb_edge = smoothstep(0.05, 0.24, sd - md);
			float st = hash21(bid + vec2(13.1, 7.7));
			vec3 stone = mix(vec3(0.25, 0.27, 0.25), vec3(0.46, 0.39, 0.29), smoothstep(0.2, 0.8, st));
			vec3 voronoi_bed = mix(sand * 0.78, stone, peb_edge * mix(0.25, 0.80, detail_w));
			bed = mix(bed, voronoi_bed, voronoi_w);
		}
	}
	return bed * mix(0.20, 1.0, day) * mix(1.0, 0.58, shore_ao);
}

float eval_radial_ring(vec2 xz, vec4 src, float wave_k, float wave_omega, float spatial_decay, float time_decay, out float foam_out) {
	foam_out = 0.0;
	if (abs(src.z) <= 1e-4) {
		return 0.0;
	}
	float age = max(src.w, 0.0);
	float dist = length(xz - src.xy);
	float ring_front = age * (wave_omega / max(wave_k, 0.1));
	float front_mask = exp(-abs(dist - ring_front) * 0.55);
	float env = exp(-dist * spatial_decay - age * time_decay);
	float wave = cos(dist * wave_k - age * wave_omega);
	foam_out = clamp(abs(src.z) * env * (0.45 + 0.55 * front_mask) * 2.2, 0.0, 1.0);
	return src.z * env * wave;
}

float eval_waterwheel_churn(vec2 xz, out float foam_out) {
	foam_out = 0.0;
	float omega = abs(waterwheel_wake.z);
	float radius = max(waterwheel_wake.w, 0.2);
	if (omega <= 0.05) {
		return 0.0;
	}
	float dist = length(xz - waterwheel_wake.xy);
	float env = exp(-dist / (radius * 1.65));
	float churn = sin(dist * 4.8 - sim_time * (3.2 + omega * 2.2)) * 0.065 * clamp(omega * 0.35, 0.0, 1.4);
	foam_out = clamp(env * clamp(omega * 0.38, 0.0, 1.0), 0.0, 1.0);
	return churn * env;
}

float eval_pier_eddy_ripple(vec2 xz, out float foam_out) {
	foam_out = 0.0;
	float amp = abs(pier_ripple_source.z);
	float radius = max(pier_ripple_source.w, 0.5);
	if (amp <= 1e-4) {
		return 0.0;
	}
	float dist = length(xz - pier_ripple_source.xy);
	float env = exp(-dist / radius);
	float ripple = sin(dist * 3.6 - sim_time * 3.1) * amp * 0.08 * env;
	foam_out = clamp(env * amp * 0.65, 0.0, 1.0);
	return ripple;
}

float eval_kelvin_wake_src(vec2 xz, vec4 wake_src, out float foam_out) {
	foam_out = 0.0;
	float speed = wake_src.w;
	if (speed <= 0.1) {
		return 0.0;
	}
	vec2 rel = xz - wake_src.xy;
	float hdg = wake_src.z;
	// Matches Godot / Rust vessel convention: bow forward = (-sin(hdg), -cos(hdg))
	vec2 fwd = vec2(-sin(hdg), -cos(hdg));
	vec2 stbd = vec2(cos(hdg), -sin(hdg));
	float aft_dist = -dot(rel, fwd);
	float lat_dist = abs(dot(rel, stbd));
	if (aft_dist <= 0.2) {
		return 0.0;
	}
	const float KELVIN_TAN = 0.35355339;
	float half_w = aft_dist * KELVIN_TAN;
	float edge_d = abs(lat_dist - half_w);
	float inside = 1.0 - smoothstep(half_w, half_w + 1.8, lat_dist);
	float decay = exp(-aft_dist * 0.032) * clamp(speed * 0.18, 0.0, 1.25);

	float crest = exp(-edge_d * edge_d * 0.85) * sin(aft_dist * 1.8 - lat_dist * 3.8 - sim_time * 4.2);
	float stern_wash = inside * 0.40 * cos(aft_dist * 1.4 - sim_time * 3.5);
	foam_out = clamp((exp(-edge_d * edge_d * 1.6) + inside * 0.38) * decay, 0.0, 1.0);
	return (crest + stern_wash) * 0.18 * decay;
}

float eval_physical_surface(
	vec2 world_xz,
	out float out_depth,
	out vec2 out_vel,
	out float out_contact,
	out float out_interact_foam
) {
	vec2 uv = world_to_domain_uv(world_xz);
	vec4 h_samp = textureLod(physical_height_tex, uv, 0.0);
	vec4 v_samp = textureLod(physical_velocity_tex, uv, 0.0);

	float base_h = h_samp.r;
	out_depth = max(h_samp.g, 0.05);
	out_vel = v_samp.rg;
	out_contact = clamp(h_samp.b, 0.0, 1.0);
	float depth_wave_atten = 1.0;

	if (use_bathymetry_domain) {
		vec4 b_samp = textureLod(bathymetry_depth_tex, uv, 0.0);
		float bathy_depth = max(b_samp.r, 0.0);
		float wet_mask = clamp(b_samp.a, 0.0, 1.0);
		out_depth = mix(0.02, max(bathy_depth, 0.05), wet_mask);
		// Shoaling attenuation: waves calm subtly right against quay walls & ultra-shallow beach toes
		depth_wave_atten = mix(0.28, 1.0, smoothstep(0.15, 2.2, bathy_depth)) * mix(0.15, 1.0, wet_mask);
	}

	float dir_len = length(wind_dir_xz);
	vec2 w_dir = dir_len > 1e-4 ? (wind_dir_xz / dir_len) : vec2(1.0, 0.0);
	vec2 w_perp = vec2(-w_dir.y, w_dir.x);
	float wind_gain = clamp(0.35 + wind_speed_mps * 0.11, 0.25, 2.2);

	vec2 advected_xz = world_xz - out_vel * sim_time * 0.45;
	float p1 = dot(advected_xz, w_dir) * 0.92 + sim_time * (1.85 + wind_speed_mps * 0.14);
	float p2 = dot(advected_xz, w_perp * 0.78 + w_dir * 0.62) * 1.68 - sim_time * 2.35;
	float ambient_wave = (sin(p1) * 0.62 + sin(p2) * 0.38) * wave_amplitude_m * wind_gain * depth_wave_atten;

	float f_splash = 0.0;
	float f_bucket = 0.0;
	float f_spell = 0.0;
	float f_wheel = 0.0;
	float f_vessel = 0.0;
	float f_vessel2 = 0.0;
	float f_pier = 0.0;

	float h_splash = eval_radial_ring(world_xz, splash_impulse, 5.4, 7.6, 0.38, 1.25, f_splash);
	float h_bucket = eval_radial_ring(world_xz, bucket_scoop_impulse, 6.2, 6.4, 0.65, 1.60, f_bucket);
	float h_spell = eval_radial_ring(world_xz, spell_ripple, 4.2, 8.8, 0.22, 0.95, f_spell);
	float h_wheel = eval_waterwheel_churn(world_xz, f_wheel);
	float h_vessel = eval_kelvin_wake_src(world_xz, vessel_wake, f_vessel);
	float h_vessel2 = eval_kelvin_wake_src(world_xz, secondary_wake, f_vessel2);
	float h_pier = eval_pier_eddy_ripple(world_xz, f_pier);

	float wake_sum = (f_vessel + f_vessel2 + f_pier) * wake_foam_gain;
	out_interact_foam = clamp(f_splash + f_bucket + f_spell + f_wheel + wake_sum + abs(v_samp.b) * 0.6, 0.0, 1.0);
	float phys_total = base_h + ambient_wave + h_splash + h_bucket + h_spell + h_wheel + h_vessel + h_vessel2 + h_pier;

	// Opt 1 (Stylized Stepped-Voxel): visually step height displacement while keeping full physical responsiveness
	if (render_style == 1) {
		float step_m = max(voxel_step_size_m, 0.0625);
		return floor(phys_total / step_m + 0.5) * step_m;
	}
	return phys_total;
}

float eval_dual_caustics(vec2 xz, vec2 vel, float t) {
	vec2 flow = vel * 0.35;
	vec2 uv_a = xz * 0.68 - flow * t + vec2(t * 0.24, -t * 0.19);
	vec2 uv_b = xz * 1.14 - flow * t * 1.3 + vec2(-t * 0.31, t * 0.27);
	float n_a = value_noise(uv_a + vec2(value_noise(uv_a * 1.7), value_noise(uv_a * 1.3 + 4.1)) * 0.85);
	float n_b = value_noise(uv_b + vec2(value_noise(uv_b * 1.5 + 2.3), value_noise(uv_b * 1.9)) * 0.85);
	float r_a_base = max(1.0 - abs(n_a * 2.0 - 1.0), 1e-5);
	float r_b_base = max(1.0 - abs(n_b * 2.0 - 1.0), 1e-5);
	float ridge_a = pow(r_a_base, 3.2);
	float ridge_b = pow(r_b_base, 3.2);
	return clamp((ridge_a * 0.58 + ridge_b * 0.52), 0.0, 1.2);
}

// Graded sky + coastal Capital hillside/roofline silhouette reflection band (Low/Medium + planar edge fallback)
vec3 eval_sky_and_city_reflection(vec3 refl_dir, vec3 sun_n, float day) {
	float up_t = clamp(refl_dir.y, 0.0, 1.0);
	float overcast_w = clamp(weather_overcast_01, 0.0, 1.0);
	vec3 day_horizon = mix(sky_day_reflect, sky_horizon_reflect, mix(0.56, 0.34, overcast_w));
	vec3 day_zenith = mix(sky_day_reflect * 0.78, sky_zenith_reflect, 0.68);
	vec3 sky_grad_day = mix(day_horizon, day_zenith, pow(max(up_t, 1e-5), 0.52));

	// Soft golden solar aureole in sky reflection near sun azimuth (strictly gated by daylight & clear sky)
	float sun_align = max(dot(refl_dir, sun_n), 0.0);
	float sun_elev = clamp(sun_n.y, 0.0, 1.0);
	float sun_halo = pow(max(sun_align, 1e-5), 18.0) * 0.42 * day * smoothstep(0.02, 0.22, sun_elev) * (1.0 - overcast_w * 0.80);
	sky_grad_day += sun_color * sun_halo;

	vec3 sky_grad = mix(sky_night_reflect * (0.72 + 0.38 * up_t), sky_grad_day, day);

	// Coastal city & acropolis silhouette reflection band facing north/landward (-Z in Godot world space)
	// Capped cleanly so reflected silhouettes ground the shoreline without crushing the bay into flat brown-grey.
	if (city_silhouette_strength > 0.001 && city_silhouette_height > 0.001) {
		float landward = 1.0 - smoothstep(-0.35, 0.28, refl_dir.z);
		float az = atan(refl_dir.x, -refl_dir.z);
		// Multi-tier hillside + stepped roofline + central citadel spire silhouette
		float ridge_macro = 0.48 + 0.30 * cos(az * 1.7 + 0.25) + 0.16 * sin(az * 4.3 - 0.8);
		float rooftop_steps = floor(value_noise(vec2(az * 11.5, 2.3)) * 5.0) * 0.055;
		float spire_offset = (az - 0.28) * 7.5;
		float spire_accent = exp(-spire_offset * spire_offset) * 0.34;
		float sil_h = city_silhouette_height * clamp(ridge_macro + rooftop_steps + spire_accent, 0.08, 1.15) * landward;
		float sil_mask = (1.0 - smoothstep(sil_h - 0.035, sil_h + 0.025, refl_dir.y)) * landward * city_silhouette_strength;
		// Shade reflected city silhouette with warm sunlit facade vs cool ambient shadow
		float sun_rim = clamp(dot(vec3(refl_dir.x, 0.25, -abs(refl_dir.z)), sun_n) * 0.5 + 0.5, 0.0, 1.0);
		vec3 sil_day = city_silhouette_color * mix(0.74, 1.24, sun_rim) * mix(vec3(0.84, 0.90, 1.0), sun_color, 0.35 * sun_rim);
		vec3 sil_col = mix(sky_night_reflect * 0.55, sil_day, day);
		sky_grad = mix(sky_grad, sil_col, clamp(sil_mask, 0.0, 0.48));
	}
	return sky_grad;
}

void vertex() {
	vec3 world_base = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec2 sample_xz = world_base.xz;
	if (render_style == 1) {
		float cell = max(voxel_step_size_m, 0.0625);
		sample_xz = floor(world_base.xz / cell + 0.5) * cell;
	}

	float depth_c = 1.0;
	vec2 vel_c = vec2(0.0);
	float contact_c = 0.0;
	float interact_c = 0.0;
	float h_c = eval_physical_surface(sample_xz, depth_c, vel_c, contact_c, interact_c);

	float eps = render_style == 1 ? max(voxel_step_size_m * 2.0, 0.25) : 0.25;
	float d_t = 0.0;
	vec2 v_t = vec2(0.0);
	float c_t = 0.0;
	float i_t = 0.0;
	float h_px = eval_physical_surface(sample_xz + vec2(eps, 0.0), d_t, v_t, c_t, i_t);
	float h_pz = eval_physical_surface(sample_xz + vec2(0.0, eps), d_t, v_t, c_t, i_t);

	vec3 tx = normalize(vec3(eps, h_px - h_c, 0.0));
	vec3 tz = normalize(vec3(0.0, h_pz - h_c, eps));
	vec3 world_n = normalize(cross(tz, tx));

	if (render_style == 1) {
		vec3 stepped_n = normalize(floor(world_n * 4.0 + 0.5) / 4.0 + vec3(0.0, 0.001, 0.0));
		world_n = normalize(mix(world_n, stepped_n, voxel_normal_snap));
	}

	// WP-070-R: Calm wave vertical displacement smoothly right at the extracted shoreline contour
	// (`v_vert_shore_dist -> 0`) so water kisses rocks/quays with zero floating wave lip or Z-fighting.
	float vert_depth_m = max(UV2.x, 0.0);
	float vert_shore_m = UV2.y;
	if (use_vertex_shoreline_data) {
		float shore_calm = smoothstep(0.0, 1.5, max(vert_shore_m, 0.0)) * clamp(COLOR.a * 0.65 + 0.35, 0.0, 1.0);
		h_c *= shore_calm;
		depth_c = max(vert_depth_m, 0.02);
	}

	VERTEX.y += h_c;
	// RTX 4060 Perf Win: orthonormal model basis transpose replaces per-vertex 4x4 matrix inversion
	NORMAL = normalize(transpose(mat3(MODEL_MATRIX)) * world_n);

	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = world_n;
	v_vel_xz = vel_c;
	v_phys_depth = depth_c;
	v_contact_foam = contact_c;
	v_interaction_foam = interact_c;
	v_vert_depth = vert_depth_m;
	v_vert_shore_dist = vert_shore_m;
	v_vert_shore_attr = COLOR;
}

void fragment() {
	vec2 eval_xz = v_world_pos.xz;
	if (render_style == 1) {
		float cell = max(voxel_step_size_m, 0.0625);
		eval_xz = floor(v_world_pos.xz / cell) * cell;
	}

	// Sample exact per-fragment bathymetry & shoreline SDF/foam when bound
	vec2 domain_uv = world_to_domain_uv(v_world_pos.xz);
	float frag_bathy_depth = v_phys_depth;
	float frag_shore_dist = 999.0;
	float frag_wet_mask = 1.0;
	float frag_shore_tex_foam = 0.0;
	float frag_pier_tex_foam = 0.0;
	float frag_inflow_foam = 0.0;
	float frag_shore_ao = 0.0;

	if (use_bathymetry_domain) {
		vec4 b_frag = texture(bathymetry_depth_tex, domain_uv);
		vec4 s_frag = texture(shoreline_foam_tex, domain_uv);
		frag_bathy_depth = max(b_frag.r, 0.0);
		frag_shore_dist = b_frag.b;
		frag_wet_mask = clamp(b_frag.a, 0.0, 1.0);
		frag_shore_tex_foam = clamp(s_frag.r, 0.0, 1.0);
		frag_pier_tex_foam = clamp(s_frag.g, 0.0, 1.0);
		frag_inflow_foam = clamp(s_frag.b, 0.0, 1.0);
		frag_shore_ao = clamp(s_frag.a, 0.0, 1.0);
	}
	if (use_vertex_shoreline_data) {
		// Combine exact sub-cell contour vertex depth/SDF with domain texture (eliminating coarse texel staircase)
		float contour_w = 1.0 - smoothstep(0.0, max(shore_foam_distance_m * 3.5, 6.0), max(v_vert_shore_dist, 0.0));
		frag_bathy_depth = use_bathymetry_domain ? mix(frag_bathy_depth, v_vert_depth, clamp(contour_w + 0.45, 0.0, 1.0)) : v_vert_depth;
		frag_shore_dist = use_bathymetry_domain ? min(frag_shore_dist, v_vert_shore_dist) : v_vert_shore_dist;
		frag_wet_mask = max(frag_wet_mask, clamp(v_vert_shore_attr.b, 0.0, 1.0));
		frag_shore_tex_foam = max(frag_shore_tex_foam, clamp(v_vert_shore_attr.r, 0.0, 1.0));
		frag_pier_tex_foam = max(frag_pier_tex_foam, clamp(v_vert_shore_attr.g, 0.0, 1.0));
	}

	// Shared v07 sections cross the canal mouth. Blend with the authored inflow
	// and local current, never switch by mesh, camera ID or a world-space box.
	float speed = length(v_vel_xz);
	float channel = smoothstep(0.04, 0.54, frag_inflow_foam) * smoothstep(0.015, 0.35, speed);
	float open_sea = smoothstep(1.2, 5.5, frag_bathy_depth) * (1.0 - channel);
	vec3 cam_delta = CAMERA_POSITION_WORLD - v_world_pos;
	float view_distance = length(cam_delta);
	vec3 world_v = view_distance > 1e-5 ? (cam_delta / view_distance) : vec3(0.0, 1.0, 0.0);
	// Evaluate screen-space pixel footprint & 8-octave Nyquist waves in uniform control flow
	vec2 dpdx_xz = dFdx(v_world_pos.xz);
	vec2 dpdy_xz = dFdy(v_world_pos.xz);
	float fp_len_x = length(dpdx_xz);
	float fp_len_y = length(dpdy_xz);
	float fp_perp = max(min(fp_len_x, fp_len_y), 0.002);
	float fp_long = max(max(fp_len_x, fp_len_y), fp_perp);
	vec2 nyquist_slope = vec2(0.0);
	float nyquist_alpha = base_roughness_alpha0;
	seed_eval_water_waves_gpu(v_world_pos, sim_time, world_v, base_roughness_alpha0, nyquist_slope, nyquist_alpha);
	float detail = 1.0 - smoothstep(45.0, 155.0, view_distance);
	// RTX 4060 < 65m close caustic & Voronoi seabed detail discipline (smooth fadeout)
	float caustic_detail = 1.0 - smoothstep(34.0, max(min(caustic_max_distance_m, 64.0), 36.0), view_distance);
	float overcast_w = clamp(weather_overcast_01, 0.0, 1.0);
	vec3 world_n = normalize(v_world_normal);
	if (!FRONT_FACING) {
		world_n = -world_n;
	}
	// Combined 8-octave Nyquist swell + pixel-footprint-filtered chop & capillary normal
	float ripple = 0.5;
	world_n = eval_multi_octave_water_normal(
		world_n,
		eval_xz,
		v_vel_xz,
		channel,
		open_sea,
		fp_perp,
		fp_long,
		nyquist_slope,
		ripple
	);

	vec3 view_n = normalize((VIEW_MATRIX * vec4(world_n, 0.0)).xyz);
	NORMAL = view_n;
	float ndotv = clamp(dot(world_n, world_v), 0.0, 1.0);
	float alpha_norm = clamp((nyquist_alpha - base_roughness_alpha0) / max(0.18 - base_roughness_alpha0, 0.04), 0.0, 1.0);

	// Reconstruct scene depth behind water surface (reverse-Z Forward+ safe)
	float raw_depth = texture(depth_texture, SCREEN_UV).r;
	vec4 view_pos = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, raw_depth, 1.0);
	float safe_w = abs(view_pos.w) < 1e-6 ? 1e-6 : view_pos.w;
	view_pos.xyz /= safe_w;
	float scene_depth = -view_pos.z;
	float water_frag_depth = -VERTEX.z;
	float screen_thickness = max(scene_depth - water_frag_depth, 0.0);

	// First hit wins. Opaque sky or a far wall must not turn a shoal into deep sea.
	// Snell's law bounds the ray path at grazing angles. A submerged hull can
	// shorten that path, but cannot extend it behind the physical bed.
	float ray_cos = sqrt(max(1.0 - (1.0 - ndotv * ndotv) / (water_ior * water_ior), 0.01));
	float bed_path = max(frag_bathy_depth, 0.02) / ray_cos;
	float scene_path = screen_thickness / max(VIEW.z, 0.1);
	float optical_depth = raw_depth > 0.0 ? min(bed_path, scene_path) : bed_path;

	float day = clamp(daylight_factor, 0.0, 1.0);
	vec3 sun_n = length(seed_sun_dir) > 1e-4 ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);
	float sun_elev = clamp(sun_n.y, 0.0, 1.0);
	float exposure_norm = clamp(lighting_exposure, 0.5, 2.0);

	// 3-stop Beer-Lambert exponential absorption: shallow turquoise -> mid teal -> deep slate marine
	vec3 extinction = absorption_coeff * mix(vec3(1.0), vec3(1.18, 1.08, 1.85), channel);
	vec3 beer_transmittance = exp(-extinction * optical_depth);
	float depth_blend = clamp(1.0 - (beer_transmittance.g * 0.55 + beer_transmittance.b * 0.45), 0.0, 1.0);
	float norm_depth_01 = clamp(optical_depth / max(max_absorption_depth_m, 0.5), 0.0, 1.0);
	float combined_depth_t = clamp(mix(depth_blend, norm_depth_01, 0.35), 0.0, 1.0);

	float effective_depth_blend = combined_depth_t;
	if (render_style == 1) {
		float bands = float(max(voxel_depth_bands, 3));
		effective_depth_blend = floor(combined_depth_t * bands + 0.5) / bands;
	}

	vec3 shallow_to_mid = mix(shallow_tint, mid_teal_tint, smoothstep(0.0, 0.48, effective_depth_blend));
	vec3 volume_tint = mix(shallow_to_mid, deep_tint, smoothstep(0.38, 1.0, effective_depth_blend));
	volume_tint *= mix(vec3(1.0), vec3(0.90, 1.12, 0.74), channel);
	// Apply subtle pier/quay overhang darkening and night luminance scaling
	volume_tint *= mix(1.0, 0.64, frag_shore_ao) * mix(0.22, 1.0, day);

	// Subsurface wave-crest & shallow-shelf jade/turquoise scattering (strictly 0 at night, softened in overcast)
	float wave_slope_tilt = clamp(1.0 - world_n.y, 0.0, 0.55) * 2.2;
	float back_scatter = pow(max(clamp(dot(-world_v, sun_n), 0.0, 1.0), 1e-5), 2.2);
	float sss_depth = (1.0 - smoothstep(0.5, 4.8, optical_depth)) * 0.65 + 0.35;
	float sss_gate = subsurface_scatter_strength * day * smoothstep(0.04, 0.32, sun_elev) * (1.0 - overcast_w * 0.68) * (1.0 - frag_shore_ao * 0.65);
	vec3 sss_color = mix(mid_teal_tint, shallow_tint, 0.65) * mix(vec3(1.0), sun_color, 0.35);
	vec3 sss_contrib = sss_color * (wave_slope_tilt * 0.46 + back_scatter * 0.54) * sss_depth * sss_gate;
	volume_tint += sss_contrib * 0.55;

	// Screen-space refracted bed color + shallow riverbed pebble/sand clarity (0.0..1.65m, gated < 65m)
	vec2 screen_slope = (VIEW_MATRIX * vec4(world_n.x, 0.0, world_n.z, 0.0)).xy;
	vec2 refract_uv = clamp(SCREEN_UV + screen_slope * refraction_strength * smoothstep(0.0, 0.6, optical_depth) * (render_style == 1 ? 0.35 : 1.0), vec2(0.001), vec2(0.999));
	vec3 refracted_scene = textureLod(screen_texture, refract_uv, 0.0).rgb * refraction_tint;
	float shallow_clear = use_vertex_shoreline_data ? (1.0 - smoothstep(0.0, 1.85, optical_depth)) * shallow_refraction_boost : 0.0;
	float refract_weight = clamp((1.0 - effective_depth_blend) * (render_style == 1 ? 0.30 : 0.66) + shallow_clear, 0.0, 0.84);
	float bed_visible = raw_depth > 0.0 ? 1.0 - smoothstep(bed_path + 0.25, bed_path + 1.5, scene_path * max(abs(world_v.y), 0.1)) : 0.0;
	float shallow_pebble_w = (1.0 - smoothstep(0.15, 1.65, optical_depth)) * (render_style == 1 ? 0.40 : 0.68);
	vec3 absorbed_water = volume_tint;
	if (shallow_pebble_w > 0.005 && caustic_detail > 0.005) {
		vec3 shallow_bed_synth = eval_shallow_bed_pebbles(eval_xz, day, frag_shore_ao, caustic_detail, view_distance) * beer_transmittance;
		absorbed_water = mix(absorbed_water, shallow_bed_synth, shallow_pebble_w * caustic_detail * (1.0 - bed_visible * 0.55));
	}
	absorbed_water = mix(absorbed_water, refracted_scene * beer_transmittance, refract_weight * bed_visible);
	if (use_vertex_shoreline_data) {
		float wet_band_t = (1.0 - smoothstep(0.0, max(shore_foam_distance_m * 1.4, 1.0), max(frag_shore_dist, 0.0))) * clamp(v_vert_shore_attr.b, 0.0, 1.0);
		absorbed_water *= mix(1.0, 1.0 - wetness_band_darken * 0.52, wet_band_t);
	}

	// Dual-layer caustics (strictly gated < 65m, daylight, shallow-to-mid depth, overcast & overhang shadow)
	float caustic_raw = 0.0;
	if (reflection_tier >= 1 && caustic_detail > 0.005 && day > 0.005 && optical_depth < 4.2 && caustic_strength > 0.001) {
		caustic_raw = eval_dual_caustics(eval_xz, v_vel_xz, sim_time) * (reflection_tier >= 2 ? 1.0 : 0.72);
	}
	if (render_style == 1) {
		caustic_raw = step(0.46, caustic_raw) * 0.85;
	}
	float caustic_depth_fade = caustic_detail * (1.0 - smoothstep(0.85, 3.8, optical_depth)) * smoothstep(0.02, 0.16, optical_depth);
	float caustic_day_gate = day * smoothstep(0.02, 0.25, sun_elev) * (1.0 - frag_shore_ao * 0.75) * (1.0 - overcast_w * 0.72);
	vec3 caustic_contrib = caustic_tint * sun_color * caustic_raw * caustic_strength * caustic_depth_fade * caustic_day_gate;

	// Schlick Fresnel grazing reflection with strict night & overcast balance so optical depth always reads
	float inv_ior = (1.0 - water_ior) / (1.0 + water_ior);
	float f0 = clamp(inv_ior * inv_ior, 0.02, 0.08);
	float om = 1.0 - ndotv;
	float om2 = om * om;
	float fresnel_raw = f0 + (1.0 - f0) * (om2 * om2 * om);
	float max_fresnel = mix(night_fresnel_cap, mix(0.80, 0.66, overcast_w), day);
	float fresnel = clamp(fresnel_raw * 0.94 * reflection_strength, 0.0, max_fresnel);
	if (render_style == 1) {
		fresnel = floor(fresnel * 4.0 + 0.5) / 4.0;
	}

	vec3 refl_dir = reflect(-world_v, world_n);
	vec3 fallback_reflect = eval_sky_and_city_reflection(refl_dir, sun_n, day);
	// Convert lost sub-pixel slope variance (nyquist_alpha) into softened sky reflection (never flat mirror)
	vec3 soft_sky_hemi = mix(
		sky_night_reflect * 0.90,
		mix(mix(sky_day_reflect, sky_horizon_reflect, 0.34), sky_zenith_reflect, 0.38),
		day
	);
	fallback_reflect = mix(fallback_reflect, soft_sky_hemi, alpha_norm * 0.44);
	vec3 final_reflect = fallback_reflect;

	// High / Ultra planar reflection viewport blend with smooth border feathering & roughness mip blur
	if (has_planar_reflection_tex && reflection_tier >= 2) {
		vec2 planar_uv = vec2(SCREEN_UV.x, 1.0 - SCREEN_UV.y) + vec2(world_n.x, world_n.z) * reflection_distortion;
		vec2 border = min(planar_uv, vec2(1.0) - planar_uv);
		float edge_fade = smoothstep(0.0, 0.06, min(border.x, border.y));
		vec3 planar_col = textureLod(reflection_tex, clamp(planar_uv, vec2(0.002), vec2(0.998)), alpha_norm * 3.0).rgb;
		// Clamp planar reflection radiance at night so bright emissives never blow out dark harbor water
		planar_col = min(planar_col, vec3(mix(0.35, 4.5, day)));
		float planar_mix = clamp(edge_fade * (reflection_tier >= 3 ? 0.94 : 0.85) * mix(1.0, 0.72, alpha_norm), 0.0, 0.95);
		final_reflect = mix(fallback_reflect, planar_col, planar_mix);
	}

	// Physically bounded sun specular glint (broadens cleanly with nyquist_alpha; strictly zero at night; damped in overcast)
	vec3 half_vec = normalize(sun_n + world_v);
	float ndoth = clamp(dot(world_n, half_vec), 0.0, 1.0);
	float base_glint_exp = render_style == 1 ? 64.0 : (reflection_tier >= 2 ? 210.0 : 140.0);
	float glint_exp = mix(base_glint_exp, 32.0, alpha_norm);
	float glint_gate = day * smoothstep(0.04, 0.24, sun_elev) * (1.0 - overcast_w * 0.82) * clamp(sun_energy / 2.6, 0.0, 1.45) * exposure_norm;
	float sun_glint_scalar = min(pow(max(ndoth, 1e-5), glint_exp) * glint_gate * mix(1.15, 0.72, alpha_norm), sun_glint_cap);
	vec3 sun_glint = sun_color * sun_glint_scalar;

	// Shore distance wave-lap foam, quay/pier contact rim, inflow aeration, and dynamic wakes
	// Matched to stepped-river shoreline clarity: crisp broken cellular foam right along quays & banks,
	// without double-smoothstep crush that previously muted harbor shorelines.
	float shore_dist = max(frag_shore_dist, 0.0);
	float dist_prox = 1.0 - smoothstep(0.0, max(shore_foam_distance_m, 0.25), shore_dist);
	float toe = 1.0 - smoothstep(0.0, max(shore_foam_depth_m, 0.05), frag_bathy_depth);
	float pier_contact = clamp(frag_pier_tex_foam * pier_foam_strength, 0.0, 1.0);
	float contact = max(max(dist_prox, toe * max(frag_shore_tex_foam, 0.62)), pier_contact);
	float light_breeze = smoothstep(0.08, 0.45, wind_speed_mps) * 0.48 + smoothstep(0.45, 5.5, wind_speed_mps) * 0.52;
	float breaker = max(light_breeze * (1.0 - 0.45 * channel), 0.34);
	float shear = smoothstep(0.06, 1.05, speed);
	float lacy_foam = eval_lacy_shore_foam(eval_xz, v_vel_xz, sim_time);
	float lap = 0.5 + 0.5 * sin(shore_dist * 4.8 + sim_time * 2.5 + lacy_foam * 3.8);
	float foam_noise = mix(0.5, mix(ripple, lacy_foam, 0.76), detail);
	float shore_foam = contact * max(breaker, shear) * smoothstep(0.28, 0.76, foam_noise * 0.66 + lap * 0.44);
	float quay_meniscus_band = max(1.0 - smoothstep(0.0, 0.58, shore_dist), 1.0 - smoothstep(0.0, 0.28, frag_bathy_depth));
	float quay_meniscus = quay_meniscus_band * shore_meniscus_strength * 0.48 * max(breaker, shear) * smoothstep(0.22, 0.72, lacy_foam * 0.72 + lap * 0.34);
	float flow_foam = (frag_inflow_foam * shear + smoothstep(1.35, 3.2, speed)) * smoothstep(0.36, 0.78, foam_noise);
	float wake = v_interaction_foam * (0.68 + 0.72 * foam_noise) + v_contact_foam;
	float raw_foam = clamp((shore_foam * 0.88 + quay_meniscus + pier_contact * 0.38 * smoothstep(0.26, 0.76, lacy_foam) + flow_foam * 0.84 + wake) * frag_wet_mask, 0.0, 1.0);
	float final_foam = render_style == 1 ? step(0.40, raw_foam) * 0.92 : raw_foam;

	// Night-safe foam luminance (lit by ambient/moon, never self-lit neon white!)
	vec3 foam_light = mix(sky_day_reflect, sun_color, sun_elev * (1.0 - frag_shore_ao) * (1.0 - overcast_w * 0.65));
	vec3 shaded_foam = mix(meniscus_color, foam_color, 0.72) * mix(vec3(0.16), mix(vec3(1.0), foam_light, 0.42), day) * mix(1.0, 0.64, frag_shore_ao);

	vec3 water_surface_col = mix(absorbed_water + caustic_contrib * 0.58, final_reflect, fresnel);
	ALBEDO = mix(water_surface_col, shaded_foam, final_foam);

	// Subtle daytime caustic + wave-crest scatter + bounded sun-glint only; strictly near-zero emission at night
	EMISSION = (caustic_contrib * 0.14 + sss_contrib * 0.10 + sun_glint * 0.28) * (1.0 - final_foam) * day;
	// Nyquist variance-to-roughness: lost sub-pixel ripple energy elevates effective GGX roughness
	float rough_water = clamp(nyquist_alpha + 0.045 * open_sea * smoothstep(0.0, 12.0, wind_speed_mps), base_roughness_alpha0, 0.45);
	ROUGHNESS = mix(render_style == 1 ? max(0.14, rough_water) : rough_water, 0.44, final_foam);
	METALLIC = 0.0;
	SPECULAR = clamp(mix(mix(0.24, 0.88, day), 0.25, final_foam), 0.12, 0.92);
	float base_alpha = clamp(mix(0.64, 0.96, max(effective_depth_blend, fresnel)) + final_foam * 0.22, 0.52, 0.98);
	if (use_vertex_shoreline_data) {
		float contour_fade = smoothstep(0.0, 0.35, optical_depth) * mix(0.65, 1.0, clamp(v_vert_shore_attr.a, 0.0, 1.0));
		ALPHA = clamp(mix(shore_edge_alpha_min, base_alpha, contour_fade) + final_foam * 0.32, shore_edge_alpha_min, 0.98);
	} else {
		ALPHA = base_alpha;
	}
	// Native WorldEnvironment fog owns extinction (no custom material fog write; avoids Vulkan FOG_USED black-out).
}

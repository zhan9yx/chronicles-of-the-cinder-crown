shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, blend_mix;

// Seat 210B + WP-060-Q + Track #10: SWE River / Canal Surface Shader (Godot 4.7 Forward+)
// Driven by SWE heightfield & velocity textures, splash impulses, boat wake
// Kelvin V-pattern, pier/obstacle eddy wakes, bank/wall reflection, MPM-to-SWE
// seam continuity, underwater Snell's window TIR, volumetric scattering, and
// waterline meniscus.
// Track #10 visual craft upgrades:
//   - 3-octave dual-phase flow-advected + wind-crossed capillary ripple normals
//     (macro swell ~3.2m, mid riffles ~1.1m, fine capillary chop ~0.38m), active
//     across optics_tier >= 1 with smooth distance antialiasing.
//   - True translucent shallow-to-deep Beer-Lambert absorption + optional
//     depth/screen-space refraction + sunlit submerged pebble riverbed & dual
//     shallow caustics (< 1.6m -> emerald-teal mid -> deep slate-teal).
//   - Grounded Schlick Fresnel reflections modulated by rippled normals + strict
//     night Fresnel/glint suppression.
//   - Multi-scale lacy/cellular shoreline lap foam & bridge pier / boulder wakes
//     active even in gentle river currents.
//   - Preserves 100% of legacy Seat 210B / WP-060-Q / WP-070-R uniforms & tokens.

#include "res://shaders/seed_horizon_aerial.gdshaderinc"
#include "res://shaders/seed_water_waves.gdshaderinc"

uniform sampler2D swe_height_tex : filter_linear, repeat_disable;
uniform sampler2D swe_vel_tex : filter_linear, repeat_disable;
uniform sampler2D depth_texture : hint_depth_texture, repeat_disable, filter_nearest;
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;

// WP-060-Q optional non-constant channel bathymetry & bank/weir foam domain textures
uniform bool use_bathymetry_domain = false;
uniform sampler2D bathymetry_depth_tex : filter_linear, repeat_disable;
uniform sampler2D shoreline_foam_tex : filter_linear, repeat_disable;

// WP-070-R contour-clipped canal/river vertex attributes (`SeedShorelineMesh`):
// UV2.x = bed_depth_m, UV2.y = signed_shore_distance_m,
// COLOR.r = shore_foam_01, COLOR.g = pier_foam_01, COLOR.b = wetness_01, COLOR.a = shore_edge_fade_01
uniform bool use_vertex_shoreline_data = false;
uniform float shore_edge_alpha_min : hint_range(0.0, 1.0) = 0.24;
uniform float shallow_refraction_boost : hint_range(0.0, 1.0) = 0.36;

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
// pier_ripple_source: xy = world XZ, z = amplitude, w = radius (m)
uniform vec4 pier_ripple_source = vec4(0.0, 0.0, 0.0, 0.0);
// bank_bounds_xz: xy = min XZ, zw = max XZ
uniform vec4 bank_bounds_xz = vec4(-32.0, -32.0, 32.0, 32.0);
uniform float bank_reflection_strength : hint_range(0.0, 1.0) = 0.35;

uniform float wave_time = 0.0;
uniform float ripple_amplitude : hint_range(0.0, 0.5) = 0.045;
uniform vec2 wind_dir_xz = vec2(0.85, 0.52);
uniform float wind_speed_mps : hint_range(0.0, 30.0) = 3.2;

// WP-060-Q + Track #10 multi-octave flow normal advection & stepped weir/cascade aeration
uniform float flow_normal_strength : hint_range(0.0, 1.0) = 0.36;
uniform float flow_phase_speed : hint_range(0.05, 3.0) = 0.68;
uniform vec2 channel_slope_gradient = vec2(0.0, 0.0);
uniform float bank_foam_width_m : hint_range(0.1, 6.0) = 1.65;
uniform float pier_foam_strength : hint_range(0.0, 2.0) = 1.05;
uniform float weir_cascade_threshold_mps : hint_range(0.5, 8.0) = 1.6;
uniform float weir_aeration_strength : hint_range(0.0, 2.0) = 1.0;

// Optical & underwater parameters (calibrated Beer-Lambert river extinction)
uniform float water_ior : hint_range(1.01, 1.6) = 1.333;
uniform vec3 absorption_coeff = vec3(0.46, 0.16, 0.08);
uniform float max_absorption_depth_m : hint_range(1.0, 24.0) = 6.0;
uniform vec3 shallow_tint : source_color = vec3(0.18, 0.54, 0.49);
uniform vec3 mid_teal_tint : source_color = vec3(0.06, 0.30, 0.35);
uniform vec3 deep_tint : source_color = vec3(0.025, 0.13, 0.21);
uniform vec3 sky_reflect_tint : source_color = vec3(0.56, 0.74, 0.90);
uniform vec3 volumetric_scatter_color : source_color = vec3(0.06, 0.24, 0.29);
uniform float scatter_density : hint_range(0.0, 2.0) = 0.28;
uniform vec3 foam_color : source_color = vec3(0.91, 0.96, 0.99);
uniform vec3 refraction_tint : source_color = vec3(0.86, 0.95, 0.94);
uniform float refraction_strength : hint_range(0.0, 0.12) = 0.030;
uniform vec3 caustic_tint : source_color = vec3(0.76, 0.95, 0.90);
uniform float caustic_strength : hint_range(0.0, 2.0) = 0.82;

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
uniform float base_roughness_alpha0 : hint_range(0.01, 0.35) = 0.05;
uniform float nyquist_wave_strength : hint_range(0.0, 2.0) = 0.85;
uniform float subsurface_scatter_strength : hint_range(0.0, 1.5) = 0.52;
uniform float weather_overcast_01 : hint_range(0.0, 1.0) = 0.0;
uniform float rain_ripple_intensity : hint_range(0.0, 1.0) = 0.0;
uniform float caustic_max_distance_m : hint_range(36.0, 64.0) = 64.0;

varying vec3 v_world_pos;
varying vec3 v_world_normal;
varying float v_water_depth;
varying vec2 v_vel_xz;
varying float v_seam_t;
varying float v_wake_foam;
varying float v_pier_foam;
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

vec2 r_hash22(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.xx + p3.yz) * p3.zy);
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

// Analytical 2D gradient of smooth value noise (returns vec2(dh/dx, dh/dy))
vec2 r_vnoise_grad(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	vec2 du = 6.0 * f * (1.0 - f);
	float a = r_hash21(i);
	float b = r_hash21(i + vec2(1.0, 0.0));
	float c = r_hash21(i + vec2(0.0, 1.0));
	float d = r_hash21(i + vec2(1.0, 1.0));
	float dx = du.x * ((b - a) + (a - b - c + d) * u.y);
	float dy = du.y * ((c - a) + (a - b - c + d) * u.x);
	return vec2(dx, dy);
}

// 3-octave dual-phase flow-advected + wind-crossed capillary ripple normal
// filtered strictly by pixel footprint (Nyquist) + canonical 8-octave swells,
// so distant/grazing rivers keep broad swells alive and convert sub-pixel variance to roughness.
vec3 eval_dual_phase_flow_normal(
	vec2 world_xz,
	vec2 vel_xz,
	vec2 slope_grad,
	float t,
	float fp_perp,
	float fp_long,
	vec2 nyquist_slope,
	int tier
) {
	vec2 flow_vec = vel_xz + slope_grad * 2.4;
	float speed = length(flow_vec);
	vec2 flow_dir = speed > 1e-4 ? (flow_vec / speed) : vec2(0.0, 1.0);
	vec2 flow_perp = vec2(-flow_dir.y, flow_dir.x);

	float w_len = length(wind_dir_xz);
	vec2 w_dir = w_len > 1e-4 ? (wind_dir_xz / w_len) : vec2(0.85, 0.52);
	vec2 w_perp = vec2(-w_dir.y, w_dir.x);

	// Dual-phase bounded advection so velocity never stretches filaments over long sessions
	float cycle_m = t * flow_phase_speed * 0.58;
	float p0_m = fract(cycle_m);
	float p1_m = fract(cycle_m + 0.5);
	float bw_m = abs(2.0 * p0_m - 1.0);

	float cycle_r = t * flow_phase_speed * 1.05;
	float p0_r = fract(cycle_r);
	float p1_r = fract(cycle_r + 0.5);
	float bw_r = abs(2.0 * p0_r - 1.0);

	float adv_scale = clamp(0.45 + speed * 0.55, 0.40, 3.2);

	// Pixel-footprint Nyquist weights per octave (zero fixed distance cutoffs)
	float fp_eff = max(fp_perp, fp_long * 0.65);
	float aa_macro = 1.0 - smoothstep(SEED_WATER_NYQUIST_START, SEED_WATER_NYQUIST_END, fp_eff / 3.2);
	float aa_mid = 1.0 - smoothstep(SEED_WATER_NYQUIST_START, SEED_WATER_NYQUIST_END, fp_eff / 1.1);
	float aa_fine = (1.0 - smoothstep(SEED_WATER_NYQUIST_START, SEED_WATER_NYQUIST_END, fp_eff / 0.38)) * (tier >= 2 ? 1.0 : 0.35);

	// Octave 1: Macro stream swell (~3.2m wavelength, elongated along stream)
	vec2 uv_macro = vec2(dot(world_xz, flow_dir) * 0.31, dot(world_xz, flow_perp) * 0.48);
	vec2 g_m0 = r_vnoise_grad(uv_macro - vec2(p0_m * adv_scale * 0.72, 0.0));
	vec2 g_m1 = r_vnoise_grad(uv_macro - vec2(p1_m * adv_scale * 0.72, 0.0) + vec2(4.3, 7.1));
	vec2 g_macro = mix(g_m0, g_m1, bw_m) * vec2(0.31, 0.48);

	// Octave 2: Mid riffles (~1.1m wavelength, elongated along flow axis)
	vec2 uv_mid = vec2(dot(world_xz, flow_dir) * 0.88, dot(world_xz, flow_perp) * 1.42);
	vec2 g_r0 = r_vnoise_grad(uv_mid - vec2(p0_r * adv_scale * 1.15, 0.0) + vec2(11.2, 2.9));
	vec2 g_r1 = r_vnoise_grad(uv_mid - vec2(p1_r * adv_scale * 1.15, 0.0) + vec2(14.9, 8.0));
	vec2 g_mid = mix(g_r0, g_r1, bw_r) * vec2(0.88, 1.42);

	vec2 flow_grad = (g_macro * (0.58 * aa_macro) + g_mid * (0.44 * aa_mid));
	vec2 world_grad = flow_dir * flow_grad.x + flow_perp * flow_grad.y;

	// Octave 3: Fine capillary chop (~0.38m wavelength, wind-crossed oblique axis)
	if (aa_fine > 0.01) {
		float wind_rate = 0.65 + clamp(wind_speed_mps * 0.10, 0.0, 1.4);
		float cycle_f = t * (flow_phase_speed * 0.75 + wind_rate * 0.45);
		float p0_f = fract(cycle_f);
		float p1_f = fract(cycle_f + 0.5);
		float bw_f = abs(2.0 * p0_f - 1.0);
		vec2 cross_dir = normalize(w_dir * 0.72 + flow_perp * 0.42 + flow_dir * 0.35);
		vec2 cross_perp = vec2(-cross_dir.y, cross_dir.x);
		vec2 uv_fine = vec2(dot(world_xz, cross_dir) * 2.55, dot(world_xz, cross_perp) * 2.95);
		vec2 g_f0 = r_vnoise_grad(uv_fine - vec2(p0_f * 1.6, p0_f * 0.45) + vec2(23.1, 17.4));
		vec2 g_f1 = r_vnoise_grad(uv_fine - vec2(p1_f * 1.6, p1_f * 0.45) + vec2(29.8, 21.7));
		vec2 g_fine = mix(g_f0, g_f1, bw_f) * (0.28 * aa_fine);
		world_grad += cross_dir * g_fine.x + cross_perp * g_fine.y;
		if (rain_ripple_intensity > 0.02) {
			vec2 r_cell = world_xz * 3.4;
			vec2 r_id = floor(r_cell);
			vec2 r_f = fract(r_cell) - vec2(0.5);
			float r_phase = fract(t * 1.85 + r_hash21(r_id));
			float r_dist = length(r_f);
			float r_ring = sin((r_dist - r_phase * 0.48) * 34.0) * exp(-r_dist * 6.5) * (1.0 - r_phase);
			vec2 r_dir = r_dist > 1e-4 ? (r_f / r_dist) : vec2(0.0);
			world_grad += r_dir * (r_ring * 0.52 * rain_ripple_intensity * aa_fine);
		}
	}

	float tier_scale = tier <= 1 ? 0.62 : (tier == 2 ? 0.82 : (tier == 3 ? 0.96 : 1.08));
	float energy = clamp(0.72 + speed * 0.24 + wind_speed_mps * 0.035 + rain_ripple_intensity * 0.20, 0.68, 1.72);
	float amp = flow_normal_strength * tier_scale * energy * 0.92;
	vec2 combined_slope = world_grad * amp + nyquist_slope * (nyquist_wave_strength * tier_scale * 0.85);
	return normalize(vec3(-combined_slope.x, 1.0, -combined_slope.y));
}

// Multi-scale lacy/cellular foam web for broken natural shoreline lap & pier wakes
float eval_lacy_foam_noise(vec2 world_xz, vec2 vel_xz, float t) {
	vec2 drift = vel_xz * 0.72;
	float cyc = t * 0.42;
	float p0 = fract(cyc);
	float p1 = fract(cyc + 0.5);
	float bw = abs(2.0 * p0 - 1.0);

	vec2 uv_a = world_xz * 1.85 - drift * (p0 / 0.42);
	vec2 uv_b = world_xz * 1.85 - drift * (p1 / 0.42) + vec2(5.7, 3.3);
	float warp_a = r_vnoise(uv_a * 0.75 + vec2(1.4, -2.1));
	float warp_b = r_vnoise(uv_b * 0.75 + vec2(1.4, -2.1));
	float base_a = r_vnoise(uv_a + vec2(warp_a, -warp_a) * 0.9);
	float base_b = r_vnoise(uv_b + vec2(warp_b, -warp_b) * 0.9);
	float macro_web = mix(base_a, base_b, bw);

	// Fine lacy bubble filaments (ridged high-frequency web)
	float fine_a = r_vnoise(uv_a * 3.1 + vec2(warp_a * 1.8, 4.2));
	float fine_b = r_vnoise(uv_b * 3.1 + vec2(warp_b * 1.8, 4.2));
	float fine_ridge = max(1.0 - abs(mix(fine_a, fine_b, bw) * 2.0 - 1.0), 1e-5);
	return clamp(macro_web * 0.58 + pow(fine_ridge, 2.2) * 0.54, 0.0, 1.0);
}

// Procedural sunlit shallow river-pebble & sand bed + dual caustic web for depth < 1.6m (< 65m RTX 4060 budget)
vec3 eval_shallow_riverbed_and_caustics(
	vec2 world_xz,
	float depth_m,
	vec2 vel_xz,
	float t,
	float day,
	float sun_elev,
	float shadow_ao,
	float view_dist,
	out float out_caustic_intensity
) {
	out_caustic_intensity = 0.0;
	float detail_w = 1.0 - smoothstep(34.0, max(min(caustic_max_distance_m, 64.0), 36.0), view_dist);
	if (detail_w <= 0.005) {
		return vec3(0.36, 0.31, 0.22) * mix(0.22, 1.0, day) * mix(1.0, 0.58, shadow_ao);
	}

	// Lightweight 2-tap analytic river sand/pebble tint for mid-distance shallow water.
	float sand_var = r_vnoise(world_xz * 0.55 + vec2(3.1, -1.7));
	float grain_var = r_vnoise(world_xz * 1.95 + vec2(-5.2, 4.7));
	vec3 sand_col = mix(vec3(0.36, 0.31, 0.22), vec3(0.47, 0.40, 0.28), sand_var);
	vec3 pebble_warm = vec3(0.45, 0.38, 0.27);
	vec3 pebble_slate = vec3(0.26, 0.27, 0.24);
	vec3 pebble_moss = vec3(0.24, 0.30, 0.20);
	vec3 analytic_stone = mix(pebble_slate, pebble_warm, smoothstep(0.24, 0.78, grain_var));
	vec3 bed_col = mix(sand_col * 0.74, analytic_stone, mix(0.26, 0.56, detail_w));

	// Wave C26: Gate 3x3 Voronoi cell mosaic strictly inside cam_dist < 35m (High/Medium) / < 48m (Ultra)
	// with smooth fadeout into lightweight 2-tap analytic bed tint beyond threshold.
	float max_voronoi_dist = reflection_tier >= 3 ? 48.0 : 35.0;
	float fade_start_dist = reflection_tier >= 3 ? 34.0 : 22.0;
	if (view_dist < max_voronoi_dist) {
		float voronoi_w = 1.0 - smoothstep(fade_start_dist, max_voronoi_dist, view_dist);
		if (voronoi_w > 0.005) {
			vec2 p_uv = world_xz * 3.4;
			vec2 cell_i = floor(p_uv);
			vec2 cell_f = fract(p_uv);
			float min_d = 2.0;
			float sec_d = 2.0;
			vec2 best_id = cell_i;
			for (int dz = -1; dz <= 1; dz++) {
				for (int dx = -1; dx <= 1; dx++) {
					vec2 off = vec2(float(dx), float(dz));
					vec2 cid = cell_i + off;
					vec2 jit = r_hash22(cid) * 0.72 + 0.14;
					float d = length(off + jit - cell_f);
					if (d < min_d) {
						sec_d = min_d;
						min_d = d;
						best_id = cid;
					} else if (d < sec_d) {
						sec_d = d;
					}
				}
			}
			float pebble_edge = smoothstep(0.04, 0.22, sec_d - min_d);
			float stone_tone = r_hash21(best_id + vec2(17.3, 9.1));
			vec3 stone_col = mix(pebble_slate, pebble_warm, smoothstep(0.22, 0.78, stone_tone));
			stone_col = mix(stone_col, pebble_moss, smoothstep(0.75, 0.96, r_hash21(best_id + vec2(5.2, 13.7))) * 0.45);
			vec3 voronoi_bed = mix(sand_col * 0.74, stone_col, pebble_edge * mix(0.35, 0.85, detail_w));
			bed_col = mix(bed_col, voronoi_bed, voronoi_w);
		}
	}

	// Dual-layer sunlit shallow riverbed caustics (strictly 0 at night, in heavy shadow, or beyond 64m)
	float overcast_w = clamp(weather_overcast_01, 0.0, 1.0);
	float c_gate = day * smoothstep(0.04, 0.24, sun_elev) * (1.0 - shadow_ao * 0.78) * (1.0 - overcast_w * 0.72) * detail_w;
	float c_depth_fade = smoothstep(0.02, 0.16, depth_m) * (1.0 - smoothstep(0.85, 2.6, depth_m));
	if (c_gate > 0.005 && c_depth_fade > 0.005 && caustic_strength > 0.001) {
		vec2 flow = vel_xz * 0.32;
		vec2 uv_a = world_xz * 0.82 - flow * t + vec2(t * 0.26, -t * 0.21);
		vec2 uv_b = world_xz * 1.34 - flow * t * 1.25 + vec2(-t * 0.33, t * 0.29);
		float n_a = r_vnoise(uv_a + vec2(r_vnoise(uv_a * 1.6), r_vnoise(uv_a * 1.3 + 4.1)) * 0.82);
		float n_b = r_vnoise(uv_b + vec2(r_vnoise(uv_b * 1.5 + 2.3), r_vnoise(uv_b * 1.9)) * 0.82);
		float r_a_base = max(1.0 - abs(n_a * 2.0 - 1.0), 1e-5);
		float r_b_base = max(1.0 - abs(n_b * 2.0 - 1.0), 1e-5);
		float r_a = r_a_base * r_a_base * r_a_base;
		float r_b = r_b_base * r_b_base * r_b_base;
		out_caustic_intensity = clamp((r_a * 0.56 + r_b * 0.52) * caustic_strength * c_gate * c_depth_fade, 0.0, 1.15);
	}

	vec3 lit_bed = bed_col * mix(0.22, 1.0, day) * mix(1.0, 0.58, shadow_ao);
	return lit_bed + caustic_tint * sun_color * out_caustic_intensity * 0.58;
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

float eval_pier_eddy_ripple(vec2 world_xz, vec2 vel_xz, out float foam_out) {
	foam_out = 0.0;
	float amp = abs(pier_ripple_source.z);
	float radius = max(pier_ripple_source.w, 0.5);
	if (amp <= 1e-4) {
		return 0.0;
	}
	vec2 rel = world_xz - pier_ripple_source.xy;
	float spd = length(vel_xz);
	vec2 fdir = spd > 1e-4 ? (vel_xz / spd) : vec2(0.0, 1.0);
	float along = dot(rel, fdir);
	float across = length(rel - fdir * along);
	// Stretch eddy wake gently downstream behind the bridge pier
	float wake_dist = along > 0.0 ? length(vec2(along * 0.48, across)) : length(rel);
	float env = exp(-wake_dist / radius);
	float ripple = sin(wake_dist * 3.8 - wave_time * (3.2 + spd * 0.9)) * amp * 0.075 * env;
	foam_out = clamp(env * amp * 0.85, 0.0, 1.0);
	return ripple;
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
	out float out_pier_foam,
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
	float pier_h = eval_pier_eddy_ripple(world_xz, out_vel, out_pier_foam);
	float bank_h = eval_bank_reflection(out_bank_dist, out_vel);

	float swe_total_h = swe_h + advected_ripple + splash_h + wake_h + pier_h + bank_h;
	return mix(mpm_boundary_height + sin(mpm_boundary_phase) * ripple_amplitude, swe_total_h, out_seam_t);
}

void vertex() {
	vec3 world_base = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec2 xz = world_base.xz;

	float depth_c = 0.0;
	vec2 vel_c = vec2(0.0);
	float seam_c = 1.0;
	float foam_c = 0.0;
	float pier_f_c = 0.0;
	float bank_d_c = 10.0;
	float h_c = eval_surface_height(xz, depth_c, vel_c, seam_c, foam_c, pier_f_c, bank_d_c);

	// Finite-difference surface normal for wave crests, slope & reflections
	float eps = 0.25;
	float d_tmp = 0.0;
	vec2 v_tmp = vec2(0.0);
	float s_tmp = 0.0;
	float f_tmp = 0.0;
	float pf_tmp = 0.0;
	float b_tmp = 0.0;
	float h_px = eval_surface_height(xz + vec2(eps, 0.0), d_tmp, v_tmp, s_tmp, f_tmp, pf_tmp, b_tmp);
	float h_pz = eval_surface_height(xz + vec2(0.0, eps), d_tmp, v_tmp, s_tmp, f_tmp, pf_tmp, b_tmp);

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
	// RTX 4060 Perf Win: orthonormal model basis transpose replaces per-vertex 4x4 matrix inversion
	NORMAL = normalize(transpose(mat3(MODEL_MATRIX)) * world_normal);

	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = world_normal;
	v_water_depth = depth_c;
	v_vel_xz = vel_c;
	v_seam_t = seam_c;
	v_wake_foam = foam_c;
	v_pier_foam = pier_f_c;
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

	vec3 cam_delta = CAMERA_POSITION_WORLD - v_world_pos;
	float view_dist = length(cam_delta);
	vec3 world_v = view_dist > 1e-5 ? (cam_delta / view_dist) : vec3(0.0, 1.0, 0.0);

	// Evaluate pixel footprint & 8-octave Nyquist waves strictly in uniform control flow
	vec2 dpdx_xz = dFdx(v_world_pos.xz);
	vec2 dpdy_xz = dFdy(v_world_pos.xz);
	float fp_len_x = length(dpdx_xz);
	float fp_len_y = length(dpdy_xz);
	float fp_perp = max(min(fp_len_x, fp_len_y), 0.002);
	float fp_long = max(max(fp_len_x, fp_len_y), fp_perp);
	vec2 nyquist_slope = vec2(0.0);
	float nyquist_alpha = base_roughness_alpha0;
	seed_eval_water_waves_gpu(v_world_pos, wave_time, world_v, base_roughness_alpha0, nyquist_slope, nyquist_alpha);
	float alpha_norm = clamp((nyquist_alpha - base_roughness_alpha0) / max(0.18 - base_roughness_alpha0, 0.04), 0.0, 1.0);

	// Combined 8-octave Nyquist swells + pixel-footprint-filtered dual-phase flow ripple normal
	if (optics_tier >= 1 && !is_underwater) {
		vec3 flow_n = eval_dual_phase_flow_normal(
			v_world_pos.xz,
			v_vel_xz,
			channel_slope_gradient,
			wave_time,
			fp_perp,
			fp_long,
			nyquist_slope,
			optics_tier
		);
		float n_blend = optics_tier <= 1 ? 0.70 : 0.92;
		world_n = normalize(mix(world_n, normalize(world_n + (flow_n - vec3(0.0, 1.0, 0.0))), n_blend));
	}
	NORMAL = normalize((VIEW_MATRIX * vec4(world_n, 0.0)).xyz);

	float ndotv = clamp(dot(world_n, world_v), 0.0, 1.0);

	// Non-constant channel depth & shoreline/bank/pier/weir domain sampling
	vec2 domain_uv = world_to_swe_uv(v_world_pos.xz);
	float channel_depth = max(v_water_depth, 0.02);
	float bank_dist = v_bank_dist;
	float tex_bank_foam = 0.0;
	float tex_pier_foam = 0.0;
	float tex_weir_foam = 0.0;
	float tex_shadow_ao = 0.0;
	if (use_bathymetry_domain) {
		vec4 b_samp = texture(bathymetry_depth_tex, domain_uv);
		vec4 s_samp = texture(shoreline_foam_tex, domain_uv);
		channel_depth = max(b_samp.r, v_water_depth);
		bank_dist = min(bank_dist, max(b_samp.b, 0.0));
		tex_bank_foam = clamp(s_samp.r, 0.0, 1.0);
		tex_pier_foam = clamp(s_samp.g, 0.0, 1.0);
		tex_weir_foam = clamp(s_samp.b, 0.0, 1.0);
		tex_shadow_ao = clamp(s_samp.a, 0.0, 1.0);
	}
	if (use_vertex_shoreline_data) {
		float edge_w = 1.0 - smoothstep(0.0, max(bank_foam_width_m * 3.0, 4.0), max(v_vert_shore_dist, 0.0));
		channel_depth = use_bathymetry_domain ? mix(channel_depth, max(v_vert_depth, 0.02), clamp(edge_w + 0.4, 0.0, 1.0)) : max(v_vert_depth, 0.02);
		bank_dist = min(bank_dist, max(v_vert_shore_dist, 0.0));
		tex_bank_foam = max(tex_bank_foam, clamp(v_vert_shore_attr.r, 0.0, 1.0));
		tex_pier_foam = max(tex_pier_foam, clamp(v_vert_shore_attr.g, 0.0, 1.0));
	}

	// Reconstruct scene depth behind water surface (reverse-Z Forward+ safe)
	float raw_depth = texture(depth_texture, SCREEN_UV).r;
	float scene_thickness = 0.0;
	float scene_path = 1e6;
	if (raw_depth > 0.0) {
		vec4 view_pos = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, raw_depth, 1.0);
		float safe_w = abs(view_pos.w) < 1e-6 ? 1e-6 : view_pos.w;
		view_pos.xyz /= safe_w;
		float scene_depth = -view_pos.z;
		float water_frag_depth = -VERTEX.z;
		scene_thickness = max(scene_depth - water_frag_depth, 0.0);
		scene_path = scene_thickness / max(VIEW.z, 0.1);
	}

	// Snell optical path length (first hit wins when real submerged geometry is present)
	float ray_cos = sqrt(max(1.0 - (1.0 - ndotv * ndotv) / (water_ior * water_ior), 0.01));
	float bed_path = max(channel_depth, 0.02) / ray_cos;
	float optical_depth = raw_depth > 0.0 ? min(bed_path, scene_path) : bed_path;

	// Beer-Lambert channel depth absorption (shallow turquoise -> emerald-teal mid -> deep slate-teal)
	float flow_speed = length(v_vel_xz);
	float current = smoothstep(0.05, 0.85, flow_speed);
	vec3 beer_tr = exp(-absorption_coeff * optical_depth * mix(vec3(1.0), vec3(1.12, 1.06, 1.48), current));
	float beer_blend = clamp(1.0 - (beer_tr.g * 0.55 + beer_tr.b * 0.45), 0.0, 1.0);
	float depth_norm = clamp(mix(beer_blend, clamp(optical_depth / max(max_absorption_depth_m, 0.5), 0.0, 1.0), 0.35), 0.0, 1.0);
	vec3 shallow_mid = mix(shallow_tint, mid_teal_tint, smoothstep(0.0, 0.46, depth_norm));
	vec3 water_base = mix(shallow_mid, deep_tint, smoothstep(0.36, 1.0, depth_norm));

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
		// Above-water Schlick Fresnel reflection + Beer-Lambert absorption + refracted riverbed & caustics
		float overcast_w = clamp(weather_overcast_01, 0.0, 1.0);
		float inv_ior_r = (1.0 - water_ior) / (1.0 + water_ior);
		float f0 = clamp(inv_ior_r * inv_ior_r, 0.02, 0.08);
		float m = 1.0 - ndotv;
		float m2 = m * m;
		float fresnel_raw = f0 + (1.0 - f0) * (m2 * m2 * m);
		float max_fresnel = mix(night_fresnel_cap, mix(0.80, 0.66, overcast_w), day);
		float fresnel = clamp(fresnel_raw * 0.94 * reflection_strength, 0.0, max_fresnel);

		// Scattering occurs inside the channel. Distance in air is already handled once by aerial compositor.
		float scatter_t = 1.0 - exp(-scatter_density * channel_depth);
		vec3 body_col = water_base * mix(1.0, 0.65, tex_shadow_ao) * mix(0.22, 1.0, day);
		vec3 scattered_water = mix(body_col, volumetric_scatter_color * mix(0.22, 1.0, day), clamp(scatter_t * 0.46, 0.0, 0.55));
		// Subsurface wave-crest & shallow-shelf jade/turquoise scatter (harmonized with harbor water)
		float wave_slope_tilt = clamp(1.0 - world_n.y, 0.0, 0.55) * 2.2;
		float back_scatter = pow(max(clamp(dot(-world_v, sun_n), 0.0, 1.0), 1e-5), 2.2);
		float sss_depth = (1.0 - smoothstep(0.5, 4.2, optical_depth)) * 0.65 + 0.35;
		float sss_gate = subsurface_scatter_strength * day * smoothstep(0.04, 0.32, sun_elev) * (1.0 - overcast_w * 0.68) * (1.0 - tex_shadow_ao * 0.65);
		vec3 sss_color = mix(mid_teal_tint, shallow_tint, 0.65) * mix(vec3(1.0), sun_color, 0.35);
		vec3 sss_contrib = sss_color * (wave_slope_tilt * 0.46 + back_scatter * 0.54) * sss_depth * sss_gate;
		scattered_water += sss_contrib * 0.48;

		// Translucent shallow riverbed: procedural sunlit river pebbles + caustics (< 1.6m)
		// combined with screen-space refracted scene bed when real depth behind water is valid
		float shallow_caustic_val = 0.0;
		float shallow_bed_mask = 1.0 - smoothstep(0.18, 1.65, channel_depth);
		vec3 bed_col = scattered_water;
		if (shallow_bed_mask > 0.005) {
			vec3 proc_bed = eval_shallow_riverbed_and_caustics(
				v_world_pos.xz,
				channel_depth,
				v_vel_xz,
				wave_time,
				day,
				sun_elev,
				tex_shadow_ao,
				view_dist,
				shallow_caustic_val
			);
			bed_col = proc_bed * beer_tr;
		}
		if (raw_depth > 0.0) {
			vec2 screen_slope = (VIEW_MATRIX * vec4(world_n.x, 0.0, world_n.z, 0.0)).xy;
			vec2 refract_uv = clamp(
				SCREEN_UV + screen_slope * refraction_strength * smoothstep(0.0, 0.55, optical_depth),
				vec2(0.001),
				vec2(0.999)
			);
			vec3 refracted_scene = textureLod(screen_texture, refract_uv, 0.0).rgb * refraction_tint * beer_tr;
			float scene_bed_vis = 1.0 - smoothstep(bed_path + 0.25, bed_path + 1.5, scene_path * max(abs(world_v.y), 0.1));
			float refract_w = clamp((1.0 - depth_norm) * 0.62 + shallow_bed_mask * shallow_refraction_boost, 0.0, 0.82);
			vec3 combined_bed = mix(bed_col, mix(bed_col, refracted_scene, 0.65), scene_bed_vis);
			scattered_water = mix(scattered_water, combined_bed, max(refract_w * scene_bed_vis, shallow_bed_mask * 0.68));
		} else if (shallow_bed_mask > 0.005) {
			scattered_water = mix(scattered_water, bed_col, shallow_bed_mask * 0.72);
		}

		// Graded sky + bank silhouette reflection broken naturally across rippled wavelets
		vec3 refl_dir = reflect(-world_v, world_n);
		float up_t = clamp(refl_dir.y, 0.0, 1.0);
		vec3 day_refl = mix(
			mix(sky_reflect_tint, sky_horizon_reflect, mix(0.45, 0.28, overcast_w)),
			mix(sky_reflect_tint * 0.72, sky_zenith_reflect, 0.58),
			pow(max(up_t, 1e-5), 0.55)
		);
		vec3 bank_shade = mix(
			day_refl,
			city_silhouette_color * mix(0.68, 1.12, day),
			(1.0 - smoothstep(0.0, 0.24, refl_dir.y)) * 0.42
		);
		vec3 sky_col = mix(sky_night_reflect, bank_shade, day);
		vec3 soft_river_sky = mix(
			sky_night_reflect * 0.90,
			mix(mix(sky_reflect_tint, sky_horizon_reflect, 0.35), sky_zenith_reflect, 0.32),
			day
		);
		sky_col = mix(sky_col, soft_river_sky, alpha_norm * 0.48);
		if (has_planar_reflection_tex && reflection_tier >= 2) {
			vec2 p_uv = vec2(SCREEN_UV.x, 1.0 - SCREEN_UV.y) + vec2(world_n.x, world_n.z) * reflection_distortion;
			vec2 edge = min(p_uv, vec2(1.0) - p_uv);
			float edge_w = smoothstep(0.0, 0.06, min(edge.x, edge.y));
			vec3 p_col = min(textureLod(reflection_tex, clamp(p_uv, vec2(0.002), vec2(0.998)), alpha_norm * 2.5).rgb, vec3(mix(0.35, 4.5, day)));
			sky_col = mix(sky_col, p_col, edge_w * 0.80 * mix(1.0, 0.74, alpha_norm));
		}

		vec3 lit_water = mix(scattered_water, sky_col, fresnel);

		// Multi-scale lacy shoreline lap foam, bridge pier wakes, weir aeration & Kelvin wakes
		float lacy_foam = eval_lacy_foam_noise(v_world_pos.xz, v_vel_xz, wave_time);
		float bank_prox = 1.0 - smoothstep(0.0, max(bank_foam_width_m, 0.1), bank_dist);
		float shallow_edge = 1.0 - smoothstep(0.0, 0.38, channel_depth);
		float gentle_cur = max(current, 0.35);
		float lap_pulse = 0.5 + 0.5 * sin(bank_dist * 4.8 + wave_time * 2.4 + lacy_foam * 3.6);
		float shore_contact = max(max(bank_prox, shallow_edge * 0.88), tex_bank_foam);
		float bank_foam = shore_contact * gentle_cur * smoothstep(0.30, 0.78, lacy_foam * 0.66 + lap_pulse * 0.42);

		// Bridge pier & submerged boulder obstacle wakes (vertex COLOR.g + domain texture + pier_ripple_source)
		float pier_contact = clamp(max(tex_pier_foam * pier_foam_strength, v_pier_foam), 0.0, 1.0);
		float pier_wake_foam = pier_contact * max(current, 0.42) * smoothstep(0.24, 0.76, lacy_foam * 0.78 + 0.24);

		// Stepped weir / cascade aeration triggered by steep surface slope or supercritical flow speed
		float slope_mag = clamp(1.0 - v_world_normal.y + length(channel_slope_gradient) * 0.45, 0.0, 1.0);
		float weir_speed_gate = smoothstep(weir_cascade_threshold_mps * 0.75, weir_cascade_threshold_mps * 1.65, flow_speed);
		float weir_aeration = clamp(
			((slope_mag * 3.2 + tex_weir_foam) * current + weir_speed_gate * 0.78) * weir_aeration_strength * smoothstep(0.23, 0.84, lacy_foam),
			0.0,
			1.0
		);

		float speed_foam = clamp((flow_speed - 1.2) * 0.25, 0.0, 0.45) * smoothstep(0.35, 0.80, lacy_foam);
		float shore_meniscus = (1.0 - smoothstep(0.0, max(meniscus_height_m * 2.8, 0.03), channel_depth)) * meniscus_strength * 0.42 * gentle_cur;
		float cam_meniscus = (1.0 - smoothstep(0.0, max(meniscus_height_m, 0.005), abs(camera_water_signed_dist))) * meniscus_strength * 0.5;
		float foam = clamp(
			v_wake_foam * 0.78 + pier_wake_foam * 0.90 + speed_foam + shore_meniscus + bank_foam * 0.84 + weir_aeration * 0.85,
			0.0,
			1.0
		);

		// Bounded daytime sun glint broken into crisp wavelet sparkles (broadens with nyquist_alpha; strictly 0 at night)
		vec3 half_vec = normalize(sun_n + world_v);
		float glint_gate = day * smoothstep(0.04, 0.24, sun_elev) * (1.0 - overcast_w * 0.82) * clamp(sun_energy / 2.6, 0.0, 1.4) * clamp(lighting_exposure, 0.5, 2.0);
		float glint_spec = pow(max(clamp(dot(world_n, half_vec), 0.0, 1.0), 1e-5), mix(196.0, 34.0, alpha_norm));
		vec3 sun_glint = sun_color * min(glint_spec * glint_gate * mix(1.0, 0.72, alpha_norm), sun_glint_cap);

		vec3 shaded_foam = mix(meniscus_color, foam_color, 0.68) * mix(0.18, 1.0, day) * mix(1.0, 0.62, tex_shadow_ao);
		ALBEDO = mix(lit_water, shaded_foam, foam);
		EMISSION = (meniscus_color * cam_meniscus * 0.22 + caustic_tint * sun_color * shallow_caustic_val * 0.12 + sss_contrib * 0.08 + sun_glint * 0.24) * (1.0 - foam) * day;
		// Nyquist variance-to-roughness: lost sub-pixel slope energy elevates GGX roughness smoothly
		ROUGHNESS = clamp(mix(nyquist_alpha, 0.42, foam), base_roughness_alpha0, 0.6);
		METALLIC = 0.0;
		SPECULAR = clamp(mix(mix(0.24, 0.82, day), 0.30, foam), 0.15, 0.92);
		float base_alpha_r = clamp(mix(0.50, 0.96, max(depth_norm, fresnel)) + foam * 0.24, 0.42, 0.98);
		if (use_vertex_shoreline_data) {
			float shallow_tint_w = (1.0 - smoothstep(0.0, 1.1, channel_depth)) * shallow_refraction_boost * 0.45;
			ALBEDO = mix(ALBEDO, shallow_tint * mix(0.24, 1.0, day), clamp(shallow_tint_w * (1.0 - foam), 0.0, 0.35));
			float edge_fade_r = smoothstep(0.0, 0.32, channel_depth) * mix(0.60, 1.0, clamp(v_vert_shore_attr.a, 0.0, 1.0));
			ALPHA = clamp(mix(shore_edge_alpha_min, base_alpha_r, edge_fade_r) + foam * 0.30, shore_edge_alpha_min, 0.98);
		} else {
			ALPHA = base_alpha_r;
		}
		// Native WorldEnvironment fog owns extinction (no custom material fog write; avoids Vulkan FOG_USED black-out).
	}
}

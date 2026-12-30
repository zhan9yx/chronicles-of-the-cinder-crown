shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, blend_mix;

// WP-PERF-1: Lean No-Screen-Copy Water Surface Shader (Godot 4.7 Forward+)
// Designed for Low/Medium quality tiers and distant open-sea/horizon sheets.
// Intentionally omits screen-color and depth-buffer samplers so Forward+ completely
// skips full-resolution screen-color + depth buffer copies while preserving:
//   - Full 8-octave Nyquist pixel-footprint wave slopes & variance-to-roughness
//     via `seed_water_waves.gdshaderinc` (zero distant shimmer, swells alive > 115m).
//   - 3-stop Beer-Lambert depth absorption driven by vertex UV2 bed depth (+ optional
//     bathymetry texture when bound).
//   - Schlick Fresnel graded sky + coastal city silhouette reflections with strict
//     night Fresnel and sun-glint caps (zero nighttime neon over-glitter).
//   - Lightweight shoreline lap, pier contact, and wake foam.
//   - Zero per-vertex `inverse(MODEL_MATRIX)` (uses orthonormal mat3 transpose).
//   - Full uniform contract compatibility with `SeedWaterDomainRenderer`.

#include "res://shaders/seed_horizon_aerial.gdshaderinc"
#include "res://shaders/seed_water_waves.gdshaderinc"

uniform int render_style : hint_range(0, 1) = 0;

// Optional physical & bathymetry domain samplers (no screen-copy or depth-copy textures)
uniform sampler2D physical_height_tex : hint_default_black, filter_linear, repeat_disable;
uniform sampler2D physical_velocity_tex : hint_default_black, filter_linear, repeat_disable;
uniform sampler2D swe_height_tex : hint_default_black, filter_linear, repeat_disable;
uniform sampler2D swe_vel_tex : hint_default_black, filter_linear, repeat_disable;

uniform bool use_bathymetry_domain = false;
uniform sampler2D bathymetry_depth_tex : filter_linear, repeat_disable;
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

// Tiered reflection & optics contract parameters (no planar reflection pass needed on fast variant)
uniform sampler2D reflection_tex : hint_default_black, filter_linear_mipmap, repeat_disable;
uniform bool has_planar_reflection_tex = false;
uniform int reflection_tier : hint_range(0, 3) = 0;
uniform float reflection_distortion : hint_range(0.0, 0.15) = 0.028;
uniform float reflection_strength : hint_range(0.0, 1.5) = 0.82;
uniform int optics_tier : hint_range(0, 4) = 1;

uniform vec2 domain_origin_xz = vec2(-64.0, -64.0);
uniform vec2 domain_size_xz = vec2(128.0, 128.0);
uniform float sim_time = 0.0;
uniform float wave_time = 0.0;

// Stylized Opt 1 voxel quantization controls
uniform float voxel_step_size_m : hint_range(0.0625, 0.5) = 0.125;
uniform float voxel_normal_snap : hint_range(0.0, 1.0) = 0.72;
uniform int voxel_depth_bands : hint_range(3, 8) = 5;

// Interaction wake & river channel uniform compatibility
uniform vec4 splash_impulse = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 bucket_scoop_impulse = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 waterwheel_wake = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 vessel_wake = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 spell_ripple = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 secondary_wake = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 pier_ripple_source = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 splash_source = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 boat_pos_speed = vec4(0.0, 0.0, 0.0, 0.0);
uniform vec4 bank_bounds_xz = vec4(-32.0, -32.0, 32.0, 32.0);
uniform float bank_reflection_strength : hint_range(0.0, 1.0) = 0.35;
uniform float mpm_seam_edge_x = -1.0e8;
uniform float ripple_amplitude : hint_range(0.0, 0.5) = 0.04;
uniform float flow_normal_strength : hint_range(0.0, 1.0) = 0.34;
uniform float flow_phase_speed : hint_range(0.05, 3.0) = 0.68;
uniform vec2 channel_slope_gradient = vec2(0.0, 0.0);
uniform float bank_foam_width_m : hint_range(0.1, 6.0) = 1.65;
uniform float weir_cascade_threshold_mps : hint_range(0.5, 8.0) = 1.6;
uniform float weir_aeration_strength : hint_range(0.0, 2.0) = 1.0;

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
uniform float caustic_strength : hint_range(0.0, 2.0) = 0.55;
uniform float shore_foam_depth_m : hint_range(0.05, 1.5) = 0.42;
uniform float shore_foam_distance_m : hint_range(0.2, 8.0) = 2.4;
uniform float pier_foam_strength : hint_range(0.0, 2.0) = 1.0;
uniform float wake_foam_gain : hint_range(0.0, 2.0) = 1.0;
uniform float shore_meniscus_strength : hint_range(0.0, 2.0) = 0.78;
uniform vec3 meniscus_color : source_color = vec3(0.86, 0.96, 1.0);
uniform float subsurface_scatter_strength : hint_range(0.0, 1.5) = 0.56;
uniform float weather_overcast_01 : hint_range(0.0, 1.0) = 0.0;
uniform float rain_ripple_intensity : hint_range(0.0, 1.0) = 0.0;
uniform float caustic_max_distance_m : hint_range(36.0, 64.0) = 64.0;

// Unified SeedLightingFrame sun, sky gradient, city silhouette reflection & night safety
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform vec3 sun_direction = vec3(0.0, 1.0, 0.0);
uniform vec3 sun_color : source_color = vec3(1.0, 0.96, 0.88);
uniform float sun_energy : hint_range(0.0, 6.0) = 2.6;
uniform float ambient_energy : hint_range(0.0, 2.0) = 0.42;
uniform float lighting_exposure : hint_range(0.2, 3.0) = 1.05;
uniform float sun_glint_cap : hint_range(0.0, 3.0) = 1.15;
uniform vec3 sky_day_reflect : source_color = vec3(0.54, 0.76, 0.94);
uniform vec3 sky_reflect_tint : source_color = vec3(0.56, 0.74, 0.90);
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
varying float v_vert_depth;
varying float v_vert_shore_dist;
varying vec4 v_vert_shore_attr;
varying float v_wake_foam;

vec2 fast_world_to_domain_uv(vec2 xz) {
	vec2 safe_size = max(domain_size_xz, vec2(0.001));
	return clamp((xz - domain_origin_xz) / safe_size, vec2(0.0), vec2(1.0));
}

float fast_hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float fast_vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = fast_hash21(i);
	float b = fast_hash21(i + vec2(1.0, 0.0));
	float c = fast_hash21(i + vec2(0.0, 1.0));
	float d = fast_hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 fast_vnoise_grad(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	vec2 du = 6.0 * f * (1.0 - f);
	float a = fast_hash21(i);
	float b = fast_hash21(i + vec2(1.0, 0.0));
	float c = fast_hash21(i + vec2(0.0, 1.0));
	float d = fast_hash21(i + vec2(1.0, 1.0));
	float dx = du.x * ((b - a) + (a - b - c + d) * u.y);
	float dy = du.y * ((c - a) + (a - b - c + d) * u.x);
	return vec2(dx, dy);
}

float fast_kelvin_wake_foam(vec2 xz, vec4 wake_src) {
	float speed = wake_src.w;
	if (speed <= 0.15) {
		return 0.0;
	}
	vec2 rel = xz - wake_src.xy;
	float hdg = wake_src.z;
	vec2 fwd = vec2(-sin(hdg), -cos(hdg));
	vec2 stbd = vec2(cos(hdg), -sin(hdg));
	float aft = -dot(rel, fwd);
	if (aft <= 0.2) {
		return 0.0;
	}
	float lat = abs(dot(rel, stbd));
	float half_w = aft * 0.35355339;
	float edge_d = abs(lat - half_w);
	float inside = 1.0 - smoothstep(half_w, half_w + 1.8, lat);
	float decay = exp(-aft * 0.036) * clamp(speed * 0.18, 0.0, 1.2);
	return clamp((exp(-edge_d * edge_d * 1.5) + inside * 0.32) * decay, 0.0, 1.0);
}

vec3 fast_eval_sky_and_city_reflection(vec3 refl_dir, vec3 sun_n, float day) {
	float up_t = clamp(refl_dir.y, 0.0, 1.0);
	float overcast_w = clamp(weather_overcast_01, 0.0, 1.0);
	vec3 day_horizon = mix(sky_day_reflect, sky_horizon_reflect, mix(0.56, 0.34, overcast_w));
	vec3 day_zenith = mix(sky_day_reflect * 0.78, sky_zenith_reflect, 0.68);
	vec3 sky_grad_day = mix(day_horizon, day_zenith, pow(max(up_t, 1e-5), 0.52));

	float sun_align = max(dot(refl_dir, sun_n), 0.0);
	float sun_elev = clamp(sun_n.y, 0.0, 1.0);
	float sun_halo = pow(max(sun_align, 1e-5), 16.0) * 0.40 * day * smoothstep(0.02, 0.22, sun_elev) * (1.0 - overcast_w * 0.80);
	sky_grad_day += sun_color * sun_halo;

	vec3 sky_grad = mix(sky_night_reflect * (0.72 + 0.38 * up_t), sky_grad_day, day);

	if (city_silhouette_strength > 0.001 && city_silhouette_height > 0.001) {
		float landward = 1.0 - smoothstep(-0.35, 0.28, refl_dir.z);
		float az = atan(refl_dir.x, -refl_dir.z);
		float ridge_macro = 0.48 + 0.30 * cos(az * 1.7 + 0.25) + 0.16 * sin(az * 4.3 - 0.8);
		float spire_offset = (az - 0.28) * 7.5;
		float spire_accent = exp(-spire_offset * spire_offset) * 0.34;
		float sil_h = city_silhouette_height * clamp(ridge_macro + spire_accent, 0.08, 1.12) * landward;
		float sil_mask = (1.0 - smoothstep(sil_h - 0.035, sil_h + 0.025, refl_dir.y)) * landward * city_silhouette_strength;
		float sun_rim = clamp(dot(vec3(refl_dir.x, 0.25, -abs(refl_dir.z)), sun_n) * 0.5 + 0.5, 0.0, 1.0);
		vec3 sil_day = city_silhouette_color * mix(0.74, 1.22, sun_rim) * mix(vec3(0.84, 0.90, 1.0), sun_color, 0.35 * sun_rim);
		vec3 sil_col = mix(sky_night_reflect * 0.55, sil_day, day);
		sky_grad = mix(sky_grad, sil_col, clamp(sil_mask, 0.0, 0.46));
	}
	return sky_grad;
}

void vertex() {
	vec3 world_base = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec2 xz = world_base.xz;
	float eff_time = (abs(sim_time) > 1e-5) ? sim_time : wave_time;

	float vert_depth_m = max(UV2.x, 0.0);
	float vert_shore_m = UV2.y;
	vec2 vel = channel_slope_gradient * 2.4;
	float depth_wave_atten = 1.0;

	if (use_bathymetry_domain) {
		vec2 duv = fast_world_to_domain_uv(xz);
		vec4 b_samp = textureLod(bathymetry_depth_tex, duv, 0.0);
		vec4 v_samp = textureLod(physical_velocity_tex, duv, 0.0);
		vel += v_samp.rg;
		float bd = max(b_samp.r, 0.0);
		float wm = clamp(b_samp.a, 0.0, 1.0);
		if (!use_vertex_shoreline_data || vert_depth_m <= 0.001) {
			vert_depth_m = max(bd, 0.05);
		}
		depth_wave_atten = mix(0.28, 1.0, smoothstep(0.15, 2.2, bd)) * mix(0.15, 1.0, wm);
	}

	float dir_len = length(wind_dir_xz);
	vec2 w_dir = dir_len > 1e-4 ? (wind_dir_xz / dir_len) : vec2(0.85, 0.52);
	vec2 w_perp = vec2(-w_dir.y, w_dir.x);
	vec2 k1 = w_dir * 0.92;
	vec2 k2 = (w_perp * 0.78 + w_dir * 0.62) * 1.68;
	float amp = max(wave_amplitude_m, ripple_amplitude) * clamp(0.35 + wind_speed_mps * 0.11, 0.25, 2.0) * depth_wave_atten;

	float p1 = dot(xz, k1) + eff_time * (1.85 + wind_speed_mps * 0.14);
	float p2 = dot(xz, k2) - eff_time * 2.35;
	float h_c = (sin(p1) * 0.62 + sin(p2) * 0.38) * amp;
	// Exact analytical wave gradient (zero extra finite-difference texture taps!)
	vec2 grad_h = (cos(p1) * 0.62 * k1 + cos(p2) * 0.38 * k2) * amp;

	if (use_vertex_shoreline_data) {
		float shore_calm = smoothstep(0.0, 1.5, max(vert_shore_m, 0.0)) * clamp(COLOR.a * 0.65 + 0.35, 0.0, 1.0);
		h_c *= shore_calm;
		grad_h *= shore_calm;
	}
	if (render_style == 1) {
		float step_m = max(voxel_step_size_m, 0.0625);
		h_c = floor(h_c / step_m + 0.5) * step_m;
	}

	vec3 world_n = normalize(vec3(-grad_h.x, 1.0, -grad_h.y));
	VERTEX.y += h_c;
	// Orthonormal model basis transpose (zero per-vertex 4x4 matrix inversion)
	NORMAL = normalize(transpose(mat3(MODEL_MATRIX)) * world_n);

	float wf = (fast_kelvin_wake_foam(xz, vessel_wake) + fast_kelvin_wake_foam(xz, secondary_wake) + fast_kelvin_wake_foam(xz, boat_pos_speed)) * wake_foam_gain;
	if (abs(pier_ripple_source.z) > 1e-4) {
		float pdist = length(xz - pier_ripple_source.xy);
		wf += exp(-pdist / max(pier_ripple_source.w, 0.5)) * abs(pier_ripple_source.z) * 0.55;
	}

	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = world_n;
	v_vel_xz = vel;
	v_vert_depth = max(vert_depth_m, 0.02);
	v_vert_shore_dist = vert_shore_m;
	v_vert_shore_attr = COLOR;
	v_wake_foam = clamp(wf, 0.0, 1.0);
}

void fragment() {
	float eff_time = (abs(sim_time) > 1e-5) ? sim_time : wave_time;
	vec3 cam_delta = CAMERA_POSITION_WORLD - v_world_pos;
	float view_distance = length(cam_delta);
	vec3 world_v = view_distance > 1e-5 ? (cam_delta / view_distance) : vec3(0.0, 1.0, 0.0);

	// Full 8-octave Nyquist pixel-footprint wave slope + variance-to-roughness (uniform control flow)
	vec2 nyquist_slope = vec2(0.0);
	float nyquist_alpha = base_roughness_alpha0;
	seed_eval_water_waves_gpu(v_world_pos, eff_time, world_v, base_roughness_alpha0, nyquist_slope, nyquist_alpha);

	vec2 dpdx_xz = dFdx(v_world_pos.xz);
	vec2 dpdy_xz = dFdy(v_world_pos.xz);
	float fp_eff = max(min(length(dpdx_xz), length(dpdy_xz)), 0.002);
	float aa_chop = 1.0 - smoothstep(SEED_WATER_NYQUIST_START, SEED_WATER_NYQUIST_END, fp_eff / 1.35);

	// Resolve bed depth & shoreline attributes purely from vertex UV2 (+ optional bathymetry domain)
	float bed_depth = use_vertex_shoreline_data ? max(v_vert_depth, 0.02) : max(max_absorption_depth_m * 0.72, 1.5);
	float shore_dist = use_vertex_shoreline_data ? max(v_vert_shore_dist, 0.0) : 999.0;
	float wet_mask = 1.0;
	float shore_tex_foam = use_vertex_shoreline_data ? clamp(v_vert_shore_attr.r, 0.0, 1.0) : 0.0;
	float pier_tex_foam = use_vertex_shoreline_data ? clamp(v_vert_shore_attr.g, 0.0, 1.0) : 0.0;
	float inflow_foam = 0.0;
	float shore_ao = 0.0;

	if (use_bathymetry_domain) {
		vec2 duv = fast_world_to_domain_uv(v_world_pos.xz);
		vec4 b_frag = texture(bathymetry_depth_tex, duv);
		vec4 s_frag = texture(shoreline_foam_tex, duv);
		float b_depth = max(b_frag.r, 0.0);
		if (use_vertex_shoreline_data) {
			float contour_w = 1.0 - smoothstep(0.0, max(shore_foam_distance_m * 3.5, 6.0), shore_dist);
			bed_depth = mix(b_depth, v_vert_depth, clamp(contour_w + 0.45, 0.0, 1.0));
			shore_dist = min(max(b_frag.b, 0.0), shore_dist);
			wet_mask = max(clamp(b_frag.a, 0.0, 1.0), clamp(v_vert_shore_attr.b, 0.0, 1.0));
		} else {
			bed_depth = max(b_depth, 0.02);
			shore_dist = max(b_frag.b, 0.0);
			wet_mask = clamp(b_frag.a, 0.0, 1.0);
		}
		shore_tex_foam = max(shore_tex_foam, clamp(s_frag.r, 0.0, 1.0));
		pier_tex_foam = max(pier_tex_foam, clamp(s_frag.g, 0.0, 1.0));
		inflow_foam = clamp(s_frag.b, 0.0, 1.0);
		shore_ao = clamp(s_frag.a, 0.0, 1.0);
	}

	float speed = length(v_vel_xz);
	float open_sea = smoothstep(1.2, 5.5, bed_depth);

	// Lightweight dual-harmonic Nyquist-filtered chop + canonical 8-octave Nyquist swells (2 cheap taps max)
	vec2 dir_len_v = wind_dir_xz;
	float dl = length(dir_len_v);
	vec2 w_dir = dl > 1e-4 ? (dir_len_v / dl) : vec2(0.85, 0.52);
	vec2 w_perp = vec2(-w_dir.y, w_dir.x);
	vec2 chop_slope = vec2(0.0);
	float ripple_n = 0.5;
	if (aa_chop > 0.01) {
		vec2 drift_f = v_vel_xz + w_dir * 0.55;
		vec2 chop_uv = v_world_pos.xz * 0.84 - drift_f * (eff_time * 0.48);
		vec2 cross_uv = vec2(dot(v_world_pos.xz, w_perp) * 1.45, dot(v_world_pos.xz, w_dir) * 1.15) - vec2(eff_time * 0.52, -eff_time * 0.34);
		float rain_boost = 1.0 + rain_ripple_intensity * 0.38;
		chop_slope = (fast_vnoise_grad(chop_uv) * 0.16 + fast_vnoise_grad(cross_uv) * 0.09) * (aa_chop * rain_boost);
		ripple_n = fast_vnoise(chop_uv * 1.45);
	}

	vec3 base_n = normalize(v_world_normal);
	if (!FRONT_FACING) {
		base_n = -base_n;
	}
	float nyquist_gain = (render_style == 1 ? 0.58 : 1.0) * mix(0.76, 1.15, open_sea) * clamp(0.68 + wind_speed_mps * 0.08, 0.58, 1.50) * nyquist_wave_strength;
	vec2 combined_slope = chop_slope + nyquist_slope * nyquist_gain;
	vec3 world_n = normalize(base_n + vec3(-combined_slope.x, 0.0, -combined_slope.y));
	if (render_style == 1) {
		vec3 snapped = normalize(floor(world_n * 5.0 + 0.5) / 5.0 + vec3(0.0, 0.001, 0.0));
		world_n = normalize(mix(world_n, snapped, voxel_normal_snap * 0.65));
	}

	NORMAL = normalize((VIEW_MATRIX * vec4(world_n, 0.0)).xyz);
	float ndotv = clamp(dot(world_n, world_v), 0.0, 1.0);
	float alpha_norm = clamp((nyquist_alpha - base_roughness_alpha0) / max(0.18 - base_roughness_alpha0, 0.04), 0.0, 1.0);

	// Snell optical path length computed purely from vertex UV2 / bathymetry bed depth (zero depth-buffer copy)
	float ray_cos = sqrt(max(1.0 - (1.0 - ndotv * ndotv) / (water_ior * water_ior), 0.01));
	float optical_depth = max(bed_depth, 0.02) / ray_cos;

	float day = clamp(daylight_factor, 0.0, 1.0);
	float overcast_w = clamp(weather_overcast_01, 0.0, 1.0);
	vec3 sun_n = length(seed_sun_dir) > 1e-4 ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);
	float sun_elev = clamp(sun_n.y, 0.0, 1.0);
	float exposure_norm = clamp(lighting_exposure, 0.5, 2.0);

	// 3-stop Beer-Lambert exponential absorption (shallow turquoise -> mid teal -> deep slate marine)
	vec3 beer_tr = exp(-absorption_coeff * optical_depth);
	float depth_blend = clamp(1.0 - (beer_tr.g * 0.55 + beer_tr.b * 0.45), 0.0, 1.0);
	float norm_depth_01 = clamp(optical_depth / max(max_absorption_depth_m, 0.5), 0.0, 1.0);
	float effective_depth_blend = clamp(mix(depth_blend, norm_depth_01, 0.35), 0.0, 1.0);
	if (render_style == 1) {
		float bands = float(max(voxel_depth_bands, 3));
		effective_depth_blend = floor(effective_depth_blend * bands + 0.5) / bands;
	}

	vec3 shallow_to_mid = mix(shallow_tint, mid_teal_tint, smoothstep(0.0, 0.48, effective_depth_blend));
	vec3 volume_tint = mix(shallow_to_mid, deep_tint, smoothstep(0.38, 1.0, effective_depth_blend));
	volume_tint *= mix(1.0, 0.64, shore_ao) * mix(0.22, 1.0, day);

	// Lightweight wave-crest subsurface jade/turquoise scatter (parity with full harbor shader)
	float wave_slope_tilt = clamp(1.0 - world_n.y, 0.0, 0.55) * 2.1;
	float sss_depth = (1.0 - smoothstep(0.5, 4.8, optical_depth)) * 0.65 + 0.35;
	float sss_gate = subsurface_scatter_strength * day * smoothstep(0.04, 0.32, sun_elev) * (1.0 - overcast_w * 0.68) * (1.0 - shore_ao * 0.65);
	vec3 sss_contrib = mix(mid_teal_tint, shallow_tint, 0.65) * mix(vec3(1.0), sun_color, 0.35) * (wave_slope_tilt * 0.52 + 0.16) * sss_depth * sss_gate;
	volume_tint += sss_contrib * 0.50;

	// Analytical warm submerged sand bed hint + ultra-cheap shallow caustic shimmer (< 48m, zero Voronoi/screen-copy)
	float shallow_bed_w = (1.0 - smoothstep(0.12, 1.40, optical_depth)) * 0.52;
	vec3 bed_sand = vec3(0.42, 0.37, 0.27) * mix(0.20, 1.0, day) * mix(1.0, 0.60, shore_ao) * beer_tr;
	vec3 absorbed_water = mix(volume_tint, bed_sand, shallow_bed_w);
	float fast_caustic_dist = 1.0 - smoothstep(24.0, max(min(caustic_max_distance_m * 0.75, 48.0), 26.0), view_distance);
	if (fast_caustic_dist > 0.01 && optical_depth < 2.4 && day > 0.01 && caustic_strength > 0.01) {
		float c_wave = abs(sin(v_world_pos.x * 1.4 + eff_time * 0.7) * cos(v_world_pos.z * 1.3 - eff_time * 0.6));
		float c_fade = smoothstep(0.02, 0.16, optical_depth) * (1.0 - smoothstep(0.75, 2.4, optical_depth)) * fast_caustic_dist * day * smoothstep(0.04, 0.25, sun_elev) * (1.0 - overcast_w * 0.72) * (1.0 - shore_ao * 0.72);
		absorbed_water += caustic_tint * sun_color * (c_wave * c_wave) * caustic_strength * c_fade * 0.38;
	}
	if (use_vertex_shoreline_data) {
		float wet_band_t = (1.0 - smoothstep(0.0, max(shore_foam_distance_m * 1.4, 1.0), shore_dist)) * clamp(v_vert_shore_attr.b, 0.0, 1.0);
		absorbed_water *= mix(1.0, 1.0 - wetness_band_darken * 0.52, wet_band_t);
	}

	// Schlick Fresnel grazing reflection (sky gradient + city silhouette, strictly night & overcast balanced)
	float inv_ior = (1.0 - water_ior) / (1.0 + water_ior);
	float f0 = clamp(inv_ior * inv_ior, 0.02, 0.08);
	float om = 1.0 - ndotv;
	float om2 = om * om;
	float fresnel_raw = f0 + (1.0 - f0) * (om2 * om2 * om);
	float max_fresnel = mix(night_fresnel_cap, mix(0.78, 0.64, overcast_w), day);
	float fresnel = clamp(fresnel_raw * 0.94 * reflection_strength, 0.0, max_fresnel);

	vec3 refl_dir = reflect(-world_v, world_n);
	vec3 sky_reflect = fast_eval_sky_and_city_reflection(refl_dir, sun_n, day);
	vec3 soft_sky_hemi = mix(
		sky_night_reflect * 0.90,
		mix(mix(sky_day_reflect, sky_horizon_reflect, 0.34), sky_zenith_reflect, 0.38),
		day
	);
	sky_reflect = mix(sky_reflect, soft_sky_hemi, alpha_norm * 0.44);

	// Physically bounded daytime sun specular glint (strictly zero at night; damped in overcast)
	vec3 half_vec = normalize(sun_n + world_v);
	float ndoth = clamp(dot(world_n, half_vec), 0.0, 1.0);
	float glint_exp = mix(140.0, 32.0, alpha_norm);
	float glint_gate = day * smoothstep(0.04, 0.24, sun_elev) * (1.0 - overcast_w * 0.82) * clamp(sun_energy / 2.6, 0.0, 1.45) * exposure_norm;
	float sun_glint_scalar = min(pow(max(ndoth, 1e-5), glint_exp) * glint_gate * mix(1.05, 0.70, alpha_norm), sun_glint_cap);
	vec3 sun_glint = sun_color * sun_glint_scalar;

	// Lightweight shoreline lap, quay meniscus contact rim, pier contact, and wake foam
	float foam_width = max(min(shore_foam_distance_m, max(bank_foam_width_m, 0.4)), 0.25);
	float dist_prox = 1.0 - smoothstep(0.0, foam_width, shore_dist);
	float toe = 1.0 - smoothstep(0.0, max(shore_foam_depth_m, 0.05), bed_depth);
	float pier_contact = clamp(pier_tex_foam * pier_foam_strength, 0.0, 1.0);
	float contact = max(max(dist_prox, toe * max(shore_tex_foam, 0.62)), pier_contact);
	float breeze = max(smoothstep(0.08, 0.45, wind_speed_mps) * 0.48 + smoothstep(0.45, 5.5, wind_speed_mps) * 0.52, 0.34);
	float shear = smoothstep(0.06, 1.05, speed);
	float lap = 0.5 + 0.5 * sin(shore_dist * 4.6 + eff_time * 2.4 + ripple_n * 3.4);
	float shore_foam = contact * max(breeze, shear) * smoothstep(0.28, 0.76, ripple_n * 0.60 + lap * 0.46);
	float quay_meniscus = max(1.0 - smoothstep(0.0, 0.55, shore_dist), 1.0 - smoothstep(0.0, 0.26, bed_depth)) * shore_meniscus_strength * 0.46 * max(breeze, shear) * smoothstep(0.24, 0.74, ripple_n * 0.68 + lap * 0.36);
	float flow_foam = (inflow_foam * shear + smoothstep(1.35, 3.2, speed)) * smoothstep(0.36, 0.78, ripple_n);
	float raw_foam = clamp((shore_foam * 0.86 + quay_meniscus + pier_contact * 0.34 * smoothstep(0.28, 0.78, ripple_n) + flow_foam * 0.75 + v_wake_foam * (0.65 + 0.55 * ripple_n)) * wet_mask, 0.0, 1.0);
	float final_foam = render_style == 1 ? step(0.40, raw_foam) * 0.92 : raw_foam;

	vec3 foam_light = mix(sky_day_reflect, sun_color, sun_elev * (1.0 - shore_ao) * (1.0 - overcast_w * 0.65));
	vec3 shaded_foam = mix(meniscus_color, foam_color, 0.72) * mix(vec3(0.16), mix(vec3(1.0), foam_light, 0.42), day) * mix(1.0, 0.64, shore_ao);

	vec3 water_surface_col = mix(absorbed_water, sky_reflect, fresnel);
	ALBEDO = mix(water_surface_col, shaded_foam, final_foam);
	EMISSION = (sss_contrib * 0.08 + sun_glint * 0.26) * (1.0 - final_foam) * day;

	float rough_water = clamp(nyquist_alpha + 0.045 * open_sea * smoothstep(0.0, 12.0, wind_speed_mps), base_roughness_alpha0, 0.45);
	ROUGHNESS = mix(render_style == 1 ? max(0.14, rough_water) : rough_water, 0.44, final_foam);
	METALLIC = 0.0;
	SPECULAR = clamp(mix(mix(0.24, 0.84, day), 0.25, final_foam), 0.12, 0.90);

	float base_alpha = clamp(mix(0.76, 0.97, max(effective_depth_blend, fresnel)) + final_foam * 0.18, 0.64, 0.98);
	if (use_vertex_shoreline_data) {
		float contour_fade = smoothstep(0.0, 0.35, optical_depth) * mix(0.65, 1.0, clamp(v_vert_shore_attr.a, 0.0, 1.0));
		ALPHA = clamp(mix(shore_edge_alpha_min, base_alpha, contour_fade) + final_foam * 0.28, shore_edge_alpha_min, 0.98);
	} else {
		ALPHA = base_alpha;
	}
	// Native WorldEnvironment fog owns extinction (no custom material fog write; avoids Vulkan FOG_USED black-out).
}

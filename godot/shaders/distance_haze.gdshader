shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix;

// Ticket 409B + WP-060-R: Height-stratified Rayleigh/Mie aerial perspective with landmark
// silhouette preservation and strict single_pass_compositor_active guard (0 double fog).
// When SeedAerialCompositor is active, this shader cleanly yields (ALPHA = 0.0).
// When standalone, provides unified linear HDR Beer-Lambert + Henyey-Greenstein fallback.

uniform sampler2D depth_texture : hint_depth_texture, filter_linear_mipmap;
uniform sampler2D screen_texture : hint_screen_texture, filter_linear_mipmap;

uniform vec3 sun_direction = vec3(-0.774, 0.326, -0.542);
uniform vec4 rayleigh_color : source_color = vec4(0.54, 0.71, 0.90, 1.0);
uniform vec4 mie_color : source_color = vec4(0.95, 0.84, 0.68, 1.0);
uniform vec4 horizon_tint : source_color = vec4(0.68, 0.77, 0.86, 1.0);

uniform float density_base : hint_range(0.0, 0.01) = 0.00055;
uniform float height_falloff : hint_range(0.001, 0.1) = 0.014;
uniform float base_elevation_m : hint_range(-20.0, 200.0) = 0.0;
uniform float humidity_01 : hint_range(0.0, 1.0) = 0.35;
uniform float start_distance_m : hint_range(0.0, 400.0) = 45.0;
uniform float max_distance_m : hint_range(200.0, 6000.0) = 4500.0;
uniform float mie_g : hint_range(0.0, 0.95) = 0.74;

// Hard upper bound strictly < 0.72 so distant landmarks never wash out to flat grey.
uniform float max_haze_opacity : hint_range(0.05, 0.715) = 0.66;
uniform float silhouette_preservation : hint_range(0.0, 1.0) = 0.62;
uniform float silhouette_rim_boost : hint_range(0.0, 0.6) = 0.24;
uniform float landmark_altitude_m : hint_range(60.0, 260.0) = 136.0;

// RTX 30-series quality tier: 0=Low, 1=Medium, 2=High, 3=Ultra.
uniform int quality_tier : hint_range(0, 3) = 2;

// WP-060-R single-pass compositor guard & unified linear HDR fallback uniforms
uniform bool single_pass_compositor_active = false;
uniform bool use_unified_transmittance = false;
uniform vec4 sky_zenith_color : source_color = vec4(0.13, 0.30, 0.62, 1.0);
uniform vec4 sun_color_linear : source_color = vec4(1.0, 0.851, 0.651, 1.0);
uniform float scale_height_m : hint_range(10.0, 4000.0) = 320.0;
uniform float valley_density_base : hint_range(0.0, 0.01) = 0.00018;
uniform float valley_scale_height_m : hint_range(10.0, 1000.0) = 90.0;
uniform float exposure_scale : hint_range(0.1, 4.0) = 1.0;

float henyey_greenstein(float cos_theta, float g) {
	float g2 = g * g;
	float denom = max(1.0 + g2 - 2.0 * g * cos_theta, 0.0001);
	return (1.0 - g2) / (4.0 * 3.14159265 * pow(denom, 1.5));
}

float height_optical_depth(float cam_y, float target_y, float dist_m, float falloff) {
	float h0 = max(cam_y - base_elevation_m, 0.0);
	float h1 = max(target_y - base_elevation_m, 0.0);
	float dh = h1 - h0;
	if (abs(dh) < 0.05) {
		return exp(-h0 * falloff) * dist_m;
	}
	float k = max(falloff, 0.0001);
	float integral = (exp(-h0 * k) - exp(-h1 * k)) / (dh * k);
	return max(integral, 0.0) * dist_m;
}

vec3 reconstruct_view_pos(vec2 uv, float raw_depth, mat4 inv_proj) {
	vec3 ndc = vec3(uv * 2.0 - 1.0, raw_depth);
	vec4 view_pos = inv_proj * vec4(ndc, 1.0);
	return view_pos.xyz / max(view_pos.w, 0.00001);
}

float avg_exp_factor(float u) {
	if (abs(u) > 0.001) {
		return (1.0 - exp(-u)) / u;
	}
	float u2 = u * u;
	return 1.0 - 0.5 * u + u2 * 0.16666667 - (u2 * u) * 0.04166667;
}

float eval_unified_transmittance(float cam_y, float target_y, float dist_m) {
	float d = clamp(dist_m, 0.0, max(max_distance_m, 4500.0));
	if (d <= 0.0001) {
		return 1.0;
	}
	float h_scale = max(scale_height_m, 10.0);
	float h0 = max(cam_y, -24.0);
	float h1 = max(target_y, -24.0);
	float tau_main = max(density_base * d * exp(-h0 / h_scale) * avg_exp_factor((h1 - h0) / h_scale), 0.0);

	float h_val = max(valley_scale_height_m, 10.0);
	float hv0 = max(cam_y, 0.0);
	float hv1 = max(target_y, 0.0);
	float tau_val = max(valley_density_base * d * exp(-hv0 / h_val) * avg_exp_factor((hv1 - hv0) / h_val), 0.0);
	return clamp(exp(-(tau_main + tau_val)), 0.0, 1.0);
}

void vertex() {
	if (single_pass_compositor_active) {
		// Collapse fullscreen quad outside clip space as secondary hardware-cull guard
		// alongside CityLighting hiding the quad node (visible = false).
		POSITION = vec4(2.0, 2.0, 2.0, 1.0);
	} else {
		POSITION = vec4(VERTEX.xy, 1.0, 1.0);
	}
}

void fragment() {
	// Hard single-pass guard: never double-apply fog or touch screen_texture when SeedAerialCompositor is active.
	if (single_pass_compositor_active) {
		ALBEDO = vec3(0.0);
		ALPHA = 0.0;
	} else {
		float raw_depth = texture(depth_texture, SCREEN_UV).r;

		// Skip pure sky pixels (reverse-Z near 0.0 or standard-Z near 1.0) before reading screen_texture.
		if (raw_depth <= 0.00001 || raw_depth >= 0.99999) {
			ALBEDO = vec3(0.0);
			ALPHA = 0.0;
		} else {
			vec3 scene_col = texture(screen_texture, SCREEN_UV).rgb;
			vec3 view_pos = reconstruct_view_pos(SCREEN_UV, raw_depth, INV_PROJECTION_MATRIX);
			float dist_m = length(view_pos);
			float eff_dist = clamp(dist_m - start_distance_m, 0.0, max_distance_m);

			vec4 world_pos_h = INV_VIEW_MATRIX * vec4(view_pos, 1.0);
			vec3 world_pos = world_pos_h.xyz;
			vec3 cam_world = (INV_VIEW_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
			vec3 view_dir = normalize(world_pos - cam_world);

			float raw_ext = 0.0;
			if (use_unified_transmittance) {
				raw_ext = 1.0 - eval_unified_transmittance(cam_world.y, world_pos.y, dist_m);
			} else {
				// Height-stratified optical depth modulated by atmospheric humidity.
				float opt_depth = height_optical_depth(cam_world.y, world_pos.y, eff_dist, height_falloff);
				float humid_scale = mix(0.75, 1.65, clamp(humidity_01, 0.0, 1.0));
				raw_ext = 1.0 - exp(-opt_depth * density_base * humid_scale);
			}

			// Detect landmark silhouettes via depth discontinuity on Medium+ tiers.
			float edge_signal = 0.0;
			if (quality_tier >= 1) {
				vec2 texel = 1.0 / max(VIEWPORT_SIZE, vec2(1.0));
				float d_l = texture(depth_texture, SCREEN_UV + vec2(-texel.x, 0.0)).r;
				float d_r = texture(depth_texture, SCREEN_UV + vec2(texel.x, 0.0)).r;
				float d_u = texture(depth_texture, SCREEN_UV + vec2(0.0, -texel.y)).r;
				float d_d = texture(depth_texture, SCREEN_UV + vec2(0.0, texel.y)).r;
				float max_diff = max(max(abs(raw_depth - d_l), abs(raw_depth - d_r)), max(abs(raw_depth - d_u), abs(raw_depth - d_d)));
				edge_signal = smoothstep(0.0008, 0.0065, max_diff);
			}

			// Height-layered valley mist vs upper-ridge clarity:
			// Low basins retain gentle atmospheric mist while upper mountain ridges break cleanly out.
			float valley_layer = (1.0 - smoothstep(base_elevation_m + 18.0, base_elevation_m + 145.0, world_pos.y))
				* smoothstep(160.0, 960.0, dist_m);
			float ridge_clarity = smoothstep(landmark_altitude_m * 0.55, landmark_altitude_m * 1.35, world_pos.y);

			// Elevated landmarks & stacked mountain ridge crests retain crisp silhouette contrast.
			float elev_relief = smoothstep(landmark_altitude_m * 0.5, landmark_altitude_m, world_pos.y);
			float ridge_crest_sil = clamp(max(edge_signal * 1.15, elev_relief * 0.85), 0.0, 1.0);
			float sil_factor = clamp(silhouette_preservation * (0.42 + 0.58 * ridge_crest_sil), 0.0, 0.88);

			float hard_cap = min(max_haze_opacity, 0.715);
			float layered_ext = clamp(raw_ext * (1.0 + valley_layer * 0.22 - ridge_clarity * 0.14), 0.0, 1.0);
			float haze_alpha = use_unified_transmittance
				? clamp(raw_ext, 0.0, 0.96)
				: clamp(layered_ext * (1.0 - sil_factor * 0.38), 0.0, hard_cap);

			// Rayleigh + Mie directional scattering in linear HDR space.
			vec3 sun_n = (length(sun_direction) > 1e-4) ? normalize(sun_direction) : vec3(0.0, 1.0, 0.0);
			float cos_sun = dot(view_dir, sun_n);
			float mie_phase = clamp(henyey_greenstein(cos_sun, clamp(mie_g, 0.0, 0.90)) * 1.4, 0.0, 1.0);
			vec3 base_rayleigh = use_unified_transmittance
				? mix(horizon_tint.rgb, sky_zenith_color.rgb, clamp(max(view_dir.y, 0.0) * 1.35, 0.0, 0.72))
				: mix(rayleigh_color.rgb, horizon_tint.rgb, clamp(humidity_01 * 0.55 + valley_layer * 0.25, 0.0, 0.78));
			vec3 scatter_sun = use_unified_transmittance ? sun_color_linear.rgb : mie_color.rgb;
			vec3 scatter_col = mix(base_rayleigh, scatter_sun, mie_phase * mix(0.24, 0.62, humidity_01)) * clamp(exposure_scale, 0.5, 2.0);

			// Subtle rim contrast lift along distant silhouettes to keep spire/tower & stacked ridge edges crisp.
			float rim_weight = edge_signal * silhouette_rim_boost * smoothstep(120.0, 900.0, dist_m);
			vec3 preserved_scene = scene_col * (1.0 - rim_weight * 0.40) + scatter_col * (rim_weight * 0.14);

			ALBEDO = max(mix(preserved_scene, scatter_col, haze_alpha), vec3(0.0));
			ALPHA = haze_alpha;
		}
	}
}

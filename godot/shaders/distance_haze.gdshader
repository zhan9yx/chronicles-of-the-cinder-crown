shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, blend_mix;

// Ticket 409B: Height-stratified Rayleigh/Mie aerial perspective with landmark
// silhouette preservation for the 1,800m x 1,400m tiered port megacity (Zones A..F,
// landmarks L01..L20 up to 184m crown elevation, view distances 200m..2500m).

uniform sampler2D depth_texture : hint_depth_texture, filter_linear_mipmap;
uniform sampler2D screen_texture : hint_screen_texture, filter_linear_mipmap;

uniform vec3 sun_direction = vec3(0.45, 0.65, -0.61);
uniform vec4 rayleigh_color : source_color = vec4(0.54, 0.71, 0.90, 1.0);
uniform vec4 mie_color : source_color = vec4(0.95, 0.84, 0.68, 1.0);
uniform vec4 horizon_tint : source_color = vec4(0.68, 0.77, 0.86, 1.0);

uniform float density_base : hint_range(0.0, 0.01) = 0.00055;
uniform float height_falloff : hint_range(0.001, 0.1) = 0.014;
uniform float base_elevation_m : hint_range(-20.0, 200.0) = 0.0;
uniform float humidity_01 : hint_range(0.0, 1.0) = 0.35;
uniform float start_distance_m : hint_range(0.0, 400.0) = 45.0;
uniform float max_distance_m : hint_range(200.0, 6000.0) = 2500.0;
uniform float mie_g : hint_range(0.0, 0.95) = 0.76;

// Hard upper bound strictly < 0.72 so distant landmarks never wash out to flat grey.
uniform float max_haze_opacity : hint_range(0.05, 0.715) = 0.66;
uniform float silhouette_preservation : hint_range(0.0, 1.0) = 0.62;
uniform float silhouette_rim_boost : hint_range(0.0, 0.6) = 0.24;
uniform float landmark_altitude_m : hint_range(60.0, 260.0) = 136.0;

// RTX 30-series quality tier: 0=Low, 1=Medium, 2=High, 3=Ultra.
uniform int quality_tier : hint_range(0, 3) = 2;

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

void vertex() {
	POSITION = vec4(VERTEX.xy, 1.0, 1.0);
}

void fragment() {
	float raw_depth = texture(depth_texture, SCREEN_UV).r;
	vec3 scene_col = texture(screen_texture, SCREEN_UV).rgb;

	// Skip pure sky pixels (reverse-Z near 0.0 or standard-Z near 1.0).
	if (raw_depth <= 0.00001 || raw_depth >= 0.99999) {
		ALBEDO = scene_col;
		ALPHA = 0.0;
	} else {
		vec3 view_pos = reconstruct_view_pos(SCREEN_UV, raw_depth, INV_PROJECTION_MATRIX);
		float dist_m = length(view_pos);
		float eff_dist = clamp(dist_m - start_distance_m, 0.0, max_distance_m);

		vec4 world_pos_h = INV_VIEW_MATRIX * vec4(view_pos, 1.0);
		vec3 world_pos = world_pos_h.xyz;
		vec3 cam_world = (INV_VIEW_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
		vec3 view_dir = normalize(world_pos - cam_world);

		// Height-stratified optical depth modulated by atmospheric humidity.
		float opt_depth = height_optical_depth(cam_world.y, world_pos.y, eff_dist, height_falloff);
		float humid_scale = mix(0.75, 1.65, clamp(humidity_01, 0.0, 1.0));
		float raw_ext = 1.0 - exp(-opt_depth * density_base * humid_scale);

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

		// Elevated landmarks (L17..L20 on Acropolis Tier 4/5) retain extra silhouette clarity.
		float elev_relief = smoothstep(landmark_altitude_m * 0.5, landmark_altitude_m, world_pos.y);
		float sil_factor = clamp(silhouette_preservation * (0.45 + 0.55 * max(edge_signal, elev_relief)), 0.0, 0.85);

		float hard_cap = min(max_haze_opacity, 0.715);
		float haze_alpha = clamp(raw_ext * (1.0 - sil_factor * 0.35), 0.0, hard_cap);

		// Rayleigh + Mie directional scattering.
		float cos_sun = dot(view_dir, normalize(sun_direction));
		float mie_phase = clamp(henyey_greenstein(cos_sun, clamp(mie_g, 0.0, 0.92)) * 1.4, 0.0, 1.0);
		vec3 scatter_col = mix(rayleigh_color.rgb, horizon_tint.rgb, clamp(humidity_01 * 0.65, 0.0, 0.75));
		scatter_col = mix(scatter_col, mie_color.rgb, mie_phase * mix(0.25, 0.65, humidity_01));

		// Subtle rim contrast lift along distant silhouettes to keep spire/tower edges crisp.
		float rim_weight = edge_signal * silhouette_rim_boost * smoothstep(120.0, 900.0, dist_m);
		vec3 preserved_scene = scene_col * (1.0 - rim_weight * 0.35) + scatter_col * (rim_weight * 0.15);

		ALBEDO = mix(preserved_scene, scatter_col, haze_alpha);
		ALPHA = haze_alpha;
	}
}

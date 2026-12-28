shader_type spatial;
render_mode blend_premul_alpha, depth_draw_never, cull_disabled, unshaded;

// Track 2A: World-space weapon blade ribbon trail (Godot 4.7 Forward+).
// Driven strictly by u_local_time (hitstop-scaled) instead of global TIME.
// u_pass_mode == 0: blend_mix-equivalent dark/saturated cel wake backing via premultiplied alpha.
// u_pass_mode == 1: additive-equivalent razor HDR outer edge (outer 12% blade width) with ALPHA = 0.0.

uniform float u_local_time = 0.0;
uniform int u_pass_mode = 0;

uniform vec4 u_wake_color : source_color = vec4(0.10, 0.16, 0.24, 0.92);
uniform vec4 u_body_color : source_color = vec4(0.45, 0.72, 0.96, 0.96);
uniform vec4 u_edge_color : source_color = vec4(1.0, 0.98, 0.92, 1.0);
uniform float u_emission_energy : hint_range(0.0, 12.0) = 3.4;
uniform float u_progress : hint_range(0.0, 1.0) = 0.0;
uniform float u_fade_alpha : hint_range(0.0, 1.0) = 1.0;

uniform float u_noise_scale : hint_range(1.0, 28.0) = 9.0;
uniform float u_scroll_speed : hint_range(-16.0, 16.0) = 6.5;
uniform float u_edge_width : hint_range(0.04, 0.30) = 0.12;
uniform float u_erode_width : hint_range(0.025, 0.06) = 0.034;

vec2 hash22(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.xx + p3.yz) * p3.zy);
}

float voronoi_cell(vec2 x) {
	vec2 n = floor(x);
	vec2 f = fract(x);
	float min_d = 1.0;
	for (int j = -1; j <= 1; j++) {
		for (int i = -1; i <= 1; i++) {
			vec2 g = vec2(float(i), float(j));
			vec2 o = hash22(n + g);
			vec2 r = g + o - f;
			float d = dot(r, r);
			min_d = min(min_d, d);
		}
	}
	return sqrt(min_d);
}

void fragment() {
	// UV.x: 0 = oldest trail tail, 1 = live weapon blade head
	// UV.y: 0 = hilt/inner edge, 1 = blade tip/outer edge
	float u = clamp(UV.x, 0.0, 1.0);
	float v = clamp(UV.y, 0.0, 1.0);
	float life = clamp(u_fade_alpha, 0.0, 1.0);
	float t = u_local_time;
	float ew = clamp(u_erode_width, 0.025, 0.045);

	// Crisp cellular Voronoi erosion cutouts along swept trail
	vec2 cell_uv = vec2(u * u_noise_scale * 1.4 - t * u_scroll_speed * 0.45, v * u_noise_scale * 0.65);
	float cell_a = voronoi_cell(cell_uv);
	float cell_b = voronoi_cell(cell_uv * 2.1 + vec2(3.7, -1.9));
	float erode_field = cell_a * 0.68 + cell_b * 0.32;

	// Sharp cel-quantized tail dissolution (no soft Gaussian fog)
	float tail_thr = clamp((1.0 - u) * 0.88 + u_progress * 0.55 - 0.10, 0.0, 1.05);
	float tail_cut = smoothstep(tail_thr - ew, tail_thr + ew, erode_field * 0.72 + u * 0.52);

	// Crisp streak gaps parallel to blade arc
	float streak_band = voronoi_cell(vec2(u * 4.5 - t * u_scroll_speed * 0.32, v * 11.0));
	float streak_cut = smoothstep(0.18 - ew * 0.5, 0.18 + ew * 0.5, streak_band + u * 0.25);

	float head_cap = 1.0 - smoothstep(0.96, 1.0, u);
	float tail_cap = smoothstep(0.0, 0.08, u);
	float inner_cut = smoothstep(0.04 - ew * 0.4, 0.04 + ew * 0.4, v + (cell_a - 0.5) * 0.12);
	float outer_cap = 1.0 - smoothstep(0.975, 1.0, v);

	if (u_pass_mode == 1) {
		// Pass 1 (additive-equivalent): razor-sharp white-hot leading outer edge (outer 12% of width)
		float edge_start = 1.0 - clamp(u_edge_width, 0.05, 0.25);
		float edge_mask = smoothstep(edge_start - 0.03, edge_start + 0.025, v);
		float tip_lead = smoothstep(0.28, 0.65, u) * head_cap * tail_cap;
		float razor_alpha = edge_mask * outer_cap * tail_cut * tip_lead * life;
		if (razor_alpha <= 0.008) {
			discard;
		}
		float core_hot = smoothstep(edge_start + 0.03, 0.96, v);
		vec3 hdr_rgb = mix(u_body_color.rgb, u_edge_color.rgb, 0.65 + 0.35 * core_hot) * u_emission_energy * (1.1 + 0.55 * u);
		ALBEDO = vec3(0.0);
		EMISSION = hdr_rgb * razor_alpha;
		ALPHA = 0.0;
	} else {
		// Pass 0 (blend_mix-equivalent): crisp cel-quantized dark/saturated wake backing
		float body_mask = tail_cut * streak_cut * inner_cut * outer_cap * head_cap * tail_cap;
		float final_alpha = clamp(body_mask * life * mix(u_wake_color.a, u_body_color.a, v), 0.0, 1.0);
		if (final_alpha <= 0.008) {
			discard;
		}
		float cel_band = step(0.42, v + (cell_a - 0.5) * 0.18);
		float rim_band = step(0.84, v);
		vec3 cel_rgb = mix(u_wake_color.rgb, u_body_color.rgb, cel_band * 0.85 + u * 0.15);
		cel_rgb = mix(cel_rgb, u_edge_color.rgb, rim_band * 0.48);
		ALBEDO = vec3(0.0);
		EMISSION = cel_rgb * max(0.85, u_emission_energy * 0.45) * final_alpha;
		ALPHA = final_alpha;
	}
}

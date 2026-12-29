shader_type spatial;
render_mode blend_premul_alpha, depth_draw_never, cull_disabled, unshaded;

// Track 14: High-contrast anime-fantasy weapon blade ribbon trail (Godot 4.7 Forward+).
// Driven strictly by hitstop-scaled u_local_time; zero depth-texture sampling overhead.
// u_pass_mode == 0: dark ink backing + 3-band saturated cel wake + Voronoi/speed-line erosion + tail micro-sparks.
// u_pass_mode == 1: additive-equivalent incandescent white-hot razor outer blade edge + leading tip crest flare.
// u_weapon_style:
//   0 = SAO agile sword/dagger crisp cyan/silver speed-lines
//   1 = Heavy greatsword/axe molten amber-crimson jagged tear + ember flecks
//   2 = Helical thrust tight wind-shear streaks
//   3 = Arrow fletch aerodynamic razor wake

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

uniform vec4 u_ink_color : source_color = vec4(0.05, 0.08, 0.14, 0.94);
uniform int u_weapon_style = 0;
uniform float u_spark_density : hint_range(0.0, 2.0) = 1.0;
uniform int u_vfx_tier = 2;

vec2 hash22(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.xx + p3.yz) * p3.zy);
}

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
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

// Detached micro-spark diamond flecks trailing in the eroded wake tail.
float tail_sparks(vec2 uv, float t, float scroll, float density) {
	if (density <= 0.01) {
		return 0.0;
	}
	vec2 grid = uv * vec2(18.0, 9.0) - vec2(t * scroll * 0.52, 0.0);
	vec2 cell_id = floor(grid);
	vec2 f = fract(grid);
	vec2 rnd = hash22(cell_id + vec2(7.3, 2.1));
	float keep = step(clamp(0.84 - density * 0.14, 0.48, 0.92), hash21(cell_id + vec2(13.1, 5.7)));
	vec2 d = (f - mix(vec2(0.22), vec2(0.78), rnd)) * vec2(0.75, 1.45);
	float diamond = 1.0 - smoothstep(0.09, 0.16, abs(d.x) + abs(d.y));
	float zone = smoothstep(0.05, 0.28, uv.x) * (1.0 - smoothstep(0.68, 0.92, uv.x)) * smoothstep(0.14, 0.35, uv.y);
	return diamond * keep * zone;
}

void fragment() {
	// UV.x: 0 = oldest trail tail, 1 = live weapon blade head
	// UV.y: 0 = hilt/inner edge, 1 = blade tip/outer edge
	float u = clamp(UV.x, 0.0, 1.0);
	float v = clamp(UV.y, 0.0, 1.0);
	float life = clamp(u_fade_alpha, 0.0, 1.0);
	float t = u_local_time;
	float ew = clamp(u_erode_width, 0.025, 0.048);

	// Style-tuned UV distortion and streak frequency
	vec2 cell_uv = vec2(u * u_noise_scale * 1.4 - t * u_scroll_speed * 0.45, v * u_noise_scale * 0.65);
	float streak_freq_v = 13.0;
	float tail_bias = 0.88;
	float shear_diag = 0.0;
	float spark_boost = 1.0;

	if (u_weapon_style == 1) {
		// Heavy greatsword/axe: coarse jagged molten tear + denser embers
		cell_uv = vec2(u * u_noise_scale * 1.05 - t * u_scroll_speed * 0.36, v * u_noise_scale * 0.88);
		streak_freq_v = 8.5;
		tail_bias = 0.78;
		spark_boost = 1.45;
	} else if (u_weapon_style == 2) {
		// Helical thrust: tight diagonal wind-shear threads
		shear_diag = 2.6;
		cell_uv = vec2(u * u_noise_scale * 1.6 - t * u_scroll_speed * 0.60, (v + u * 0.65) * u_noise_scale * 0.75);
		streak_freq_v = 18.0;
		tail_bias = 0.92;
	} else if (u_weapon_style == 3) {
		// Arrow fletch: aerodynamic razor wake with twin sleek fin lines
		cell_uv = vec2(u * u_noise_scale * 1.8 - t * u_scroll_speed * 0.70, v * u_noise_scale * 0.55);
		streak_freq_v = 16.0;
		tail_bias = 0.96;
		spark_boost = 0.65;
	}

	float cell_a = voronoi_cell(cell_uv);
	float cell_b = voronoi_cell(cell_uv * 2.15 + vec2(3.7, -1.9));
	float erode_field = cell_a * 0.66 + cell_b * 0.34;

	// Sharp cel-quantized tail dissolution with clean notch cutouts
	float tail_thr = clamp((1.0 - u) * tail_bias + u_progress * 0.55 - 0.10, 0.0, 1.06);
	float tail_cut = smoothstep(tail_thr - ew, tail_thr + ew, erode_field * 0.74 + u * 0.52);

	// Directional anime speed-line striations
	float speed_line_wave = sin((v * streak_freq_v + u * shear_diag) * 3.14159 - t * u_scroll_speed * 0.55);
	float streak_band = voronoi_cell(vec2(u * 4.8 - t * u_scroll_speed * 0.35, v * streak_freq_v * 0.75));
	float streak_cut = smoothstep(0.17 - ew * 0.5, 0.17 + ew * 0.5, streak_band + u * 0.26 + speed_line_wave * 0.08);
	if (u_weapon_style == 3) {
		float fletch_twin = 1.0 - smoothstep(0.06, 0.14, abs(abs(v - 0.55) - 0.28));
		streak_cut = clamp(streak_cut * 0.65 + fletch_twin * 0.85, 0.0, 1.0);
	}

	float head_cap = 1.0 - smoothstep(0.965, 1.0, u);
	float tail_cap = smoothstep(0.0, 0.07, u);
	float inner_field = v + (cell_a - 0.5) * (u_weapon_style == 1 ? 0.20 : 0.13);
	float inner_cut = smoothstep(0.05 - ew * 0.4, 0.05 + ew * 0.4, inner_field);
	float ink_border_mask = smoothstep(0.015, 0.045, inner_field) * (1.0 - smoothstep(0.16, 0.24, inner_field));
	float outer_cap = 1.0 - smoothstep(0.978, 1.0, v);

	float spark_tier_mul = (u_vfx_tier <= 1) ? 0.22 : ((u_vfx_tier >= 3) ? 1.65 : 1.0);
	float sparks = tail_sparks(vec2(u, v), t, u_scroll_speed, u_spark_density * spark_boost * spark_tier_mul);

	if (u_pass_mode == 1) {
		// Pass 1 (additive-equivalent): razor outer blade edge + leading tip crest flare
		float edge_w = clamp(u_edge_width, 0.05, 0.25);
		if (u_vfx_tier <= 1) {
			// Grounded basic tier: subtle physical steel edge glint, zero neon HDR blowout
			float edge_start_g = 1.0 - min(edge_w, 0.10);
			float edge_mask_g = smoothstep(edge_start_g - 0.02, edge_start_g + 0.02, v);
			float tip_lead_g = smoothstep(0.40, 0.78, u) * head_cap * tail_cap;
			float steel_alpha = clamp((edge_mask_g * tail_cut * tip_lead_g + sparks * 0.45) * outer_cap * life * 0.34, 0.0, 0.36);
			if (steel_alpha <= 0.008) {
				discard;
			}
			vec3 steel_glint = mix(vec3(0.76, 0.80, 0.86), u_edge_color.rgb, 0.35) * 0.58;
			ALBEDO = vec3(0.0);
			EMISSION = steel_glint * steel_alpha;
			ALPHA = 0.0;
		} else {
			float edge_start = 1.0 - edge_w;
			float edge_mask = smoothstep(edge_start - 0.025, edge_start + 0.022, v);
			float tip_lead = smoothstep(0.24, 0.64, u) * head_cap * tail_cap;
			float tip_crest = smoothstep(0.76, 0.94, u) * head_cap * smoothstep(0.50, 0.82, v);
			float tier_boost = (u_vfx_tier >= 3) ? 1.38 : 1.0;
			float razor_alpha = clamp((edge_mask * tail_cut * tip_lead + tip_crest * (u_vfx_tier >= 3 ? 1.05 : 0.85) + sparks * 0.92) * outer_cap * life, 0.0, 1.0);
			if (razor_alpha <= 0.008) {
				discard;
			}
			float core_hot = smoothstep(edge_start + 0.025, 0.965, v);
			vec3 hdr_rgb = mix(u_body_color.rgb, u_edge_color.rgb, clamp(0.68 + 0.32 * core_hot + tip_crest * 0.25, 0.0, 1.0));
			hdr_rgb *= u_emission_energy * tier_boost * (1.15 + 0.60 * u + 0.45 * tip_crest);
			ALBEDO = vec3(0.0);
			EMISSION = hdr_rgb * razor_alpha;
			ALPHA = 0.0;
		}
	} else {
		// Pass 0 (blend_mix-equivalent): tier-scaled cel wake backing
		float body_mask = tail_cut * streak_cut * inner_cut * outer_cap * head_cap * tail_cap;
		if (u_vfx_tier <= 1) {
			// Grounded basic (Grimgar x BotW): understated translucent silver-grey steel wind-streak
			float subtle_alpha = clamp((body_mask * mix(0.22, 0.36, v * 0.75 + u * 0.25) + sparks * 0.28) * life, 0.0, 0.36);
			if (subtle_alpha <= 0.008) {
				discard;
			}
			vec3 silver_base = mix(vec3(0.48, 0.53, 0.60), u_body_color.rgb, 0.22);
			vec3 silver_tip = mix(vec3(0.84, 0.88, 0.93), u_edge_color.rgb, 0.28);
			float rim_hi = smoothstep(0.84, 0.94, v);
			vec3 steel_rgb = mix(silver_base, silver_tip, clamp(v * 0.65 + rim_hi * 0.45 + sparks * 0.5, 0.0, 1.0));
			ALBEDO = vec3(0.0);
			EMISSION = steel_rgb * 0.55 * subtle_alpha;
			ALPHA = subtle_alpha;
		} else {
			float ink_backing = smoothstep(tail_thr - ew * 1.8, tail_thr + ew * 0.5, erode_field * 0.74 + u * 0.52)
				* smoothstep(0.012, 0.04, inner_field) * outer_cap * head_cap * tail_cap;
			float combined_mask = max(body_mask, max(ink_backing * 0.85, sparks));
			float final_alpha = clamp(combined_mask * life * mix(u_ink_color.a, u_body_color.a, v), 0.0, 1.0);
			if (final_alpha <= 0.008) {
				discard;
			}

			// 3-band saturated cel wake
			float band_wake = smoothstep(0.16, 0.21, v + (cell_a - 0.5) * 0.14);
			float band_body = smoothstep(0.46, 0.52, v + (cell_a - 0.5) * 0.16 + u * 0.10);
			float band_rim = smoothstep(0.84, 0.88, v);
			float speed_hi = step(0.68, speed_line_wave) * smoothstep(0.35, 0.85, u) * smoothstep(0.32, 0.82, v);

			vec3 cel_rgb = mix(u_ink_color.rgb, u_wake_color.rgb, band_wake * body_mask);
			cel_rgb = mix(cel_rgb, u_body_color.rgb, band_body * body_mask);
			cel_rgb = mix(cel_rgb, u_edge_color.rgb, clamp(band_rim * 0.62 + speed_hi * 0.35 + sparks, 0.0, 1.0));
			cel_rgb = mix(cel_rgb, u_ink_color.rgb, ink_border_mask * (1.0 - band_rim) * 0.75);

			float tier_mul = (u_vfx_tier >= 3) ? 1.24 : 1.0;
			float glow_mul = mix(0.28, max(0.90, u_emission_energy * 0.52 * tier_mul), clamp(band_wake * 0.5 + band_body * 0.5 + sparks, 0.0, 1.0));
			ALBEDO = vec3(0.0);
			EMISSION = cel_rgb * glow_mul * final_alpha;
			ALPHA = final_alpha;
		}
	}
}

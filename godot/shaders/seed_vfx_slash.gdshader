shader_type spatial;
render_mode blend_premul_alpha, depth_draw_never, cull_disabled, unshaded;

// Track 14: Hard-edged SAO / anime-fantasy sweeping weapon slash crescent shader (Godot 4.7 Forward+).
// Preserves [tailT, headT] sweeping crescent arc vertex shader + u_helix_rise + u_blade_crown.
// Zero depth-texture sampling overhead; driven strictly by hitstop-scaled u_local_time.
// u_slash_style:
//   0 = agile SAO arc (razor cyan/silver speed-lines, crisp tip)
//   1 = heavy molten cleave (jagged Voronoi tears, broad saturated core, heavy ember sparks)
//   2 = overhead crush (shock-rib cross striations, thick dark ink under-edge, impact sparks)
//   3 = dual X-cross (high-speed criss-cross glint streaks, twin razor shimmer)

uniform float u_local_time = 0.0;
uniform int u_pass_mode = 0;
uniform int u_use_mesh_verts = 0;

uniform float u_progress : hint_range(0.0, 1.0) = 0.0;
uniform float u_arc_span : hint_range(0.3, 6.2832) = 2.48;
uniform float u_inner_radius : hint_range(0.05, 4.0) = 0.48;
uniform float u_outer_radius : hint_range(0.2, 6.0) = 1.32;
uniform float u_helix_rise : hint_range(-2.0, 2.0) = -0.18;
uniform float u_blade_crown : hint_range(-1.0, 1.0) = 0.06;

uniform vec4 u_wake_color : source_color = vec4(0.18, 0.28, 0.40, 0.92);
uniform vec4 u_body_color : source_color = vec4(0.76, 0.89, 0.98, 0.96);
uniform vec4 u_edge_color : source_color = vec4(1.0, 0.98, 0.92, 1.0);
uniform float u_emission_energy : hint_range(0.0, 14.0) = 3.6;
uniform float u_fade_alpha : hint_range(0.0, 1.0) = 1.0;
uniform float u_noise_scale : hint_range(1.0, 24.0) = 8.0;
uniform float u_scroll_speed : hint_range(-16.0, 16.0) = 7.5;
uniform float u_erode_width : hint_range(0.025, 0.05) = 0.032;

uniform vec4 u_ink_color : source_color = vec4(0.06, 0.09, 0.16, 0.95);
uniform int u_slash_style = 0;
uniform float u_spark_density : hint_range(0.0, 2.0) = 1.0;
uniform int u_vfx_tier = 2;

varying vec2 v_uv;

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

float voronoi_streak(vec2 x) {
	vec2 n = floor(x);
	vec2 f = fract(x);
	float min_d = 1.0;
	for (int j = -1; j <= 1; j++) {
		for (int i = -1; i <= 1; i++) {
			vec2 g = vec2(float(i), float(j));
			vec2 o = hash22(n + g);
			vec2 r = g + o - f;
			min_d = min(min_d, dot(r, r));
		}
	}
	return sqrt(min_d);
}

float slash_tail_sparks(vec2 uv, float t, float scroll, float density) {
	if (density <= 0.01) {
		return 0.0;
	}
	vec2 g = uv * vec2(16.0, 8.0) - vec2(t * scroll * 0.42, 0.0);
	vec2 id = floor(g);
	vec2 f = fract(g);
	vec2 rnd = hash22(id + vec2(4.7, 9.2));
	float keep = step(clamp(0.84 - density * 0.15, 0.45, 0.92), hash21(id + vec2(11.3, 3.9)));
	vec2 d = (f - mix(vec2(0.20), vec2(0.80), rnd)) * vec2(0.72, 1.55);
	float fleck = 1.0 - smoothstep(0.08, 0.15, abs(d.x) + abs(d.y));
	float zone = smoothstep(0.06, 0.24, uv.x) * (1.0 - smoothstep(0.65, 0.88, uv.x)) * smoothstep(0.18, 0.42, uv.y);
	return fleck * keep * zone;
}

void vertex() {
	v_uv = UV;
	if (u_use_mesh_verts == 0) {
		float headT = clamp(u_progress * 1.26, 0.0, 1.0);
		float tailT = clamp((u_progress - 0.30) * 1.38, 0.0, 1.0);
		float sweepT = mix(tailT, headT, UV.x);
		float angle = mix(-0.5 * u_arc_span, 0.5 * u_arc_span, sweepT);

		float crescent_profile = sin(pow(clamp(UV.x, 0.0, 1.0), 0.72) * 3.14159265);
		float dynamic_inner = mix(u_outer_radius * 0.92, u_inner_radius, crescent_profile);
		float r = mix(dynamic_inner, u_outer_radius, UV.y);

		float y_lift = (sweepT - 0.5) * u_helix_rise + sin(UV.y * 3.14159265) * u_blade_crown * crescent_profile;
		VERTEX = vec3(sin(angle) * r, y_lift, -cos(angle) * r);
	}
}

void fragment() {
	float u = clamp(v_uv.x, 0.0, 1.0);
	float v = clamp(v_uv.y, 0.0, 1.0);
	float t = u_local_time;
	float ew = clamp(u_erode_width, 0.025, 0.048);
	float life_fade = clamp(u_fade_alpha * (1.0 - pow(clamp(u_progress, 0.0, 1.0), 2.35)), 0.0, 1.0);

	// Style parameters
	float noise_mul = 1.0;
	float stripe_freq = 22.0;
	float ink_thickness = 0.14;
	float spark_mul = 1.0;
	float razor_lo = 0.82;

	if (u_slash_style == 1) {
		// Heavy molten cleave
		noise_mul = 0.82;
		stripe_freq = 14.0;
		ink_thickness = 0.20;
		spark_mul = 1.55;
		razor_lo = 0.78;
	} else if (u_slash_style == 2) {
		// Overhead crush
		noise_mul = 0.95;
		stripe_freq = 16.0;
		ink_thickness = 0.22;
		spark_mul = 1.35;
		razor_lo = 0.80;
	} else if (u_slash_style == 3) {
		// Dual X-cross
		noise_mul = 1.25;
		stripe_freq = 28.0;
		ink_thickness = 0.12;
		spark_mul = 1.20;
		razor_lo = 0.84;
	}

	float streak_cell = voronoi_streak(vec2(u * u_noise_scale * noise_mul - t * u_scroll_speed * 0.28, v * 5.2));
	float fine_notch = voronoi_streak(vec2(u * 15.0 * noise_mul - t * u_scroll_speed * 0.40, v * 12.0));

	float wake_cut = smoothstep(0.16 - ew, 0.16 + ew, u + (streak_cell - 0.48) * 0.25);
	float tip_cap = 1.0 - smoothstep(0.925, 0.988, u);
	float inner_field = v + (fine_notch - 0.5) * (u_slash_style == 1 ? 0.24 : 0.17);
	float inner_cut = smoothstep(0.15 - ew, 0.15 + ew, inner_field);
	float outer_cap = 1.0 - smoothstep(0.975, 1.0, v);

	// Hard-edged dynamic cel erosion trailing behind the blade sweep
	float tail_thr = clamp(u_progress * 0.92 - 0.16, 0.0, 0.98);
	float tail_field = u + (streak_cell - 0.5) * 0.24;
	float tail_erode = smoothstep(tail_thr - ew, tail_thr + ew, tail_field);
	float ink_under = smoothstep(0.06, 0.12, inner_field) * (1.0 - smoothstep(0.15 + ink_thickness, 0.22 + ink_thickness, inner_field));
	float ink_tail = smoothstep(tail_thr - ew * 2.2, tail_thr + ew * 0.3, tail_field) * (1.0 - tail_erode);

	// Directional speed-line striations
	float speed_wave = sin(v * stripe_freq - u * 8.5 - t * u_scroll_speed * 0.45);
	if (u_slash_style == 2) {
		// Overhead crush shock-rib cross striations
		speed_wave = max(speed_wave, sin(u * 26.0 - v * 6.0 - t * u_scroll_speed * 0.6));
	} else if (u_slash_style == 3) {
		// Dual X-cross twin glint streaks
		speed_wave = max(speed_wave, sin(v * stripe_freq + u * 11.0 - t * u_scroll_speed * 0.7));
	}
	float streak_stripes = step(0.14, speed_wave * 0.5 + 0.5 + u * 0.26);
	float tier_spark_mul = (u_vfx_tier <= 1) ? 0.18 : ((u_vfx_tier >= 3) ? 1.60 : 1.0);
	float sparks = slash_tail_sparks(vec2(u, v), t, u_scroll_speed, u_spark_density * spark_mul * tier_spark_mul);

	if (u_pass_mode == 1) {
		// Razor outer blade edge + leading crest + tail spark glints
		if (u_vfx_tier <= 1) {
			// Grounded basic tier: crisp physical steel glint without neon bloom
			float steel_edge = smoothstep(0.86, 0.94, v);
			float steel_crest = smoothstep(0.76, 0.94, u) * tip_cap * smoothstep(0.62, 0.88, v);
			float mask_g = clamp((steel_edge + steel_crest * 0.65) * wake_cut * tail_erode * outer_cap * life_fade * 0.34, 0.0, 0.35);
			if (mask_g <= 0.008) {
				discard;
			}
			vec3 steel_rgb = mix(vec3(0.78, 0.82, 0.88), u_edge_color.rgb, 0.35);
			ALBEDO = vec3(0.0);
			EMISSION = steel_rgb * 0.58 * mask_g;
			ALPHA = 0.0;
		} else {
			float razor_edge = smoothstep(razor_lo - 0.022, razor_lo + 0.048, v);
			float lead_crest = smoothstep(0.70, 0.93, u) * tip_cap * smoothstep(0.42, 0.68, v);
			float glint_line = step(0.84, speed_wave) * smoothstep(0.45, 0.92, u) * smoothstep(0.58, 0.88, v) * 0.55;
			float crest_mul = (u_vfx_tier >= 3) ? 1.18 : 0.95;
			float tier_boost = (u_vfx_tier >= 3) ? 1.35 : 1.0;
			float mask = clamp(((razor_edge + lead_crest * crest_mul + glint_line) * wake_cut * tail_erode + sparks * 0.95) * outer_cap * life_fade, 0.0, 1.0);
			if (mask <= 0.008) {
				discard;
			}
			vec3 edge_rgb = mix(u_body_color.rgb, u_edge_color.rgb, clamp(0.72 + 0.28 * razor_edge + lead_crest * 0.25, 0.0, 1.0));
			ALBEDO = vec3(0.0);
			EMISSION = edge_rgb * u_emission_energy * tier_boost * (1.20 + 0.60 * lead_crest) * mask;
			ALPHA = 0.0;
		}
	} else {
		// Cel-quantized body pass
		float body_mask = wake_cut * tip_cap * inner_cut * outer_cap * tail_erode * mix(0.52, 1.0, streak_stripes);
		if (u_vfx_tier <= 1) {
			// Grounded basic tier: understated translucent silver-grey air-cleave crescent, no black ink frame
			float air_alpha = clamp((body_mask * mix(0.22, 0.35, v * 0.72 + u * 0.28) + sparks * 0.22) * life_fade, 0.0, 0.35);
			if (air_alpha <= 0.008) {
				discard;
			}
			vec3 air_mid = mix(vec3(0.52, 0.57, 0.64), u_body_color.rgb, 0.20);
			vec3 air_edge = mix(vec3(0.86, 0.90, 0.95), u_edge_color.rgb, 0.28);
			float steel_lip = smoothstep(0.84, 0.93, v);
			vec3 col_g = mix(air_mid, air_edge, clamp(v * 0.60 + steel_lip * 0.55 + sparks * 0.4, 0.0, 1.0));
			ALBEDO = vec3(0.0);
			EMISSION = col_g * 0.55 * air_alpha;
			ALPHA = air_alpha;
		} else {
			float ink_backing = wake_cut * tip_cap * outer_cap * max(ink_under * tail_erode, ink_tail * inner_cut);
			float combined = max(body_mask, max(ink_backing * 0.92, sparks));
			float alpha = clamp(combined * life_fade * mix(u_ink_color.a, u_body_color.a, v), 0.0, 1.0);
			if (alpha <= 0.008) {
				discard;
			}

			float band_mid = smoothstep(0.34, 0.39, v + (streak_cell - 0.5) * 0.14);
			float band_edge = smoothstep(0.83, 0.88, v);
			float hi_streak = step(0.78, speed_wave) * smoothstep(0.35, 0.88, u) * body_mask;

			vec3 col = mix(u_ink_color.rgb, u_wake_color.rgb, body_mask);
			col = mix(col, u_body_color.rgb, band_mid * body_mask);
			col = mix(col, u_edge_color.rgb, clamp(band_edge * 0.72 + hi_streak * 0.35 + sparks, 0.0, 1.0));
			col = mix(col, u_ink_color.rgb, ink_under * (1.0 - band_edge) * 0.82);

			float tier_mul = (u_vfx_tier >= 3) ? 1.24 : 1.0;
			float glow_scale = mix(0.24, max(0.88, u_emission_energy * 0.52 * tier_mul), clamp(body_mask * (0.45 + 0.55 * band_mid) + sparks, 0.0, 1.0));
			ALBEDO = vec3(0.0);
			EMISSION = col * glow_scale * alpha;
			ALPHA = alpha;
		}
	}
}

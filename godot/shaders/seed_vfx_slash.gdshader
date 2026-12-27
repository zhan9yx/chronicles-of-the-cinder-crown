shader_type spatial;
render_mode blend_premul_alpha, depth_draw_never, cull_disabled, unshaded;

// Track 2A: Hard-edged sweeping weapon slash crescent shader (Godot 4.7 Forward+).
// Ports [tailT, headT] sweeping arc window + u_helix_rise + u_blade_crown from
// src/engine/KinematicCombatAndSpellVfx3D.js (SLASH_RIBBON_VERT) aligned to Godot -Z forward.
// Zero hint_depth_texture overhead; driven strictly by u_local_time (hitstop-scaled).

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

varying vec2 v_uv;

vec2 hash22(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.xx + p3.yz) * p3.zy);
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
	float ew = clamp(u_erode_width, 0.025, 0.045);
	float life_fade = clamp(u_fade_alpha * (1.0 - pow(clamp(u_progress, 0.0, 1.0), 2.35)), 0.0, 1.0);

	float streak_cell = voronoi_streak(vec2(u * u_noise_scale - u_local_time * u_scroll_speed * 0.28, v * 5.2));
	float fine_notch = voronoi_streak(vec2(u * 15.0 - u_local_time * u_scroll_speed * 0.40, v * 12.0));

	float wake_cut = smoothstep(0.18 - ew, 0.18 + ew, u + (streak_cell - 0.48) * 0.24);
	float tip_cap = 1.0 - smoothstep(0.92, 0.985, u);
	float inner_cut = smoothstep(0.16 - ew, 0.16 + ew, v + (fine_notch - 0.5) * 0.18);
	float outer_cap = 1.0 - smoothstep(0.97, 1.0, v);

	// Hard-edged dynamic cel erosion trailing behind the blade sweep
	float tail_thr = clamp(u_progress * 0.92 - 0.16, 0.0, 0.98);
	float tail_erode = smoothstep(tail_thr - ew, tail_thr + ew, u + (streak_cell - 0.5) * 0.22);

	if (u_pass_mode == 1) {
		// Razor-sharp white-hot additive outer blade edge + leading crest
		float razor_edge = smoothstep(0.82 - 0.025, 0.89 + 0.025, v);
		float lead_crest = smoothstep(0.72, 0.92, u) * tip_cap * smoothstep(0.42, 0.65, v);
		float mask = clamp((razor_edge + lead_crest * 0.92) * wake_cut * tail_erode * outer_cap * life_fade, 0.0, 1.0);
		if (mask <= 0.008) {
			discard;
		}
		vec3 edge_rgb = mix(u_body_color.rgb, u_edge_color.rgb, 0.72 + 0.28 * razor_edge);
		ALBEDO = vec3(0.0);
		EMISSION = edge_rgb * u_emission_energy * (1.15 + 0.55 * lead_crest) * mask;
		ALPHA = 0.0;
	} else {
		// Cel-quantized dark wake + crisp mid body + notch cutouts
		float streak_stripes = step(0.16, sin(v * 20.0 - u * 7.5) * 0.5 + 0.5 + u * 0.28);
		float body_mask = wake_cut * tip_cap * inner_cut * outer_cap * tail_erode * mix(0.48, 1.0, streak_stripes);
		float alpha = clamp(body_mask * life_fade * mix(u_wake_color.a, u_body_color.a, v), 0.0, 1.0);
		if (alpha <= 0.008) {
			discard;
		}
		float band_mid = smoothstep(0.36, 0.41, v + (streak_cell - 0.5) * 0.14);
		float band_edge = smoothstep(0.84, 0.88, v);
		vec3 col = mix(u_wake_color.rgb, u_body_color.rgb, band_mid);
		col = mix(col, u_edge_color.rgb, band_edge * 0.65);
		ALBEDO = vec3(0.0);
		EMISSION = col * max(0.85, u_emission_energy * 0.50) * alpha;
		ALPHA = alpha;
	}
}

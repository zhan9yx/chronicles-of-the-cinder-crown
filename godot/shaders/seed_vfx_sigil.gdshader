shader_type spatial;
render_mode blend_premul_alpha, depth_draw_never, cull_disabled, unshaded;

// Track 2A: Crisp geometric SDF stencil sigil shader (Godot 4.7 Forward+).
// Used selectively only for arcane astrolabe, holy cross seal, parry hex buckler,
// frost snowflake windup, and crisp polygonal shock/crack rings.
// u_sigil_kind:
//   0 = arcane astrolabe (dual counter-rotating rings + hexagram + radial ticks)
//   1 = holy cross seal (gilded cross + segmented ring + diamond studs)
//   2 = parry hex buckler (crisp hex SDF lattice + armored outer rim + cross flash)
//   3 = frost geometric snowflake (6-arm SDF branches + crystal ring)
//   4 = radial crack / shockwave ring (polygonal expanding chevron ring)

uniform float u_local_time = 0.0;
uniform int u_pass_mode = 0;
uniform int u_sigil_kind = 0;

uniform vec4 u_wake_color : source_color = vec4(0.18, 0.12, 0.34, 0.90);
uniform vec4 u_core_color : source_color = vec4(0.96, 0.92, 1.0, 1.0);
uniform float u_emission_energy : hint_range(0.0, 12.0) = 4.0;
uniform float u_progress : hint_range(0.0, 1.0) = 0.0;
uniform float u_fade_alpha : hint_range(0.0, 1.0) = 1.0;
uniform float u_spin_speed : hint_range(-10.0, 10.0) = 2.0;

float sd_line_band(float d, float target, float half_w) {
	return 1.0 - smoothstep(half_w - 0.012, half_w + 0.012, abs(d - target));
}

float sd_box(vec2 p, vec2 b) {
	vec2 d = abs(p) - b;
	return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

float sd_hex(vec2 p, float r) {
	const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
	p = abs(p);
	p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
	p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
	return length(p) * sign(p.y);
}

vec2 rot2(vec2 p, float a) {
	float c = cos(a);
	float s = sin(a);
	return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

float hex_cell_edge(vec2 p) {
	vec2 r = vec2(1.0, 1.7320508);
	vec2 h = r * 0.5;
	vec2 a = mod(p, r) - h;
	vec2 b = mod(p - h, r) - h;
	vec2 gv = dot(a, a) < dot(b, b) ? a : b;
	float edge_d = max(abs(gv.x), dot(abs(gv), normalize(r)));
	return smoothstep(0.41, 0.455, edge_d);
}

void fragment() {
	vec2 p = UV * 2.0 - 1.0;
	float r = length(p);
	if (r > 1.02) {
		discard;
	}
	float t = u_local_time;
	float life = clamp(u_fade_alpha, 0.0, 1.0);
	float stencil = 0.0;
	float hot_core = 0.0;

	if (u_sigil_kind == 0) {
		// Arcane astrolabe: dual rings + dashed mid ring + inscribed hexagram + 12 crisp ticks
		vec2 p_out = rot2(p, t * u_spin_speed * 0.65);
		vec2 p_in = rot2(p, -t * u_spin_speed * 1.1);
		float ang_o = atan(p_out.y, p_out.x);
		float outer_r = sd_line_band(r, 0.90, 0.032);
		float dash_mask = step(0.28, fract((ang_o + 3.14159) / 6.28318 * 12.0));
		float mid_r = sd_line_band(r, 0.72, 0.022) * dash_mask;
		float ticks = step(0.86, cos(ang_o * 12.0)) * step(0.74, r) * step(r, 0.89);

		// Two inscribed equilateral triangles (hexagram bars)
		float hex_a = 1.0 - smoothstep(0.014, 0.028, abs(sd_hex(p_in, 0.56)));
		float hex_b = 1.0 - smoothstep(0.014, 0.028, abs(sd_hex(rot2(p_in, 0.523599), 0.56)));
		float inner_c = sd_line_band(r, 0.24, 0.024);

		stencil = clamp(outer_r + mid_r + ticks + hex_a * 0.88 + hex_b * 0.88 + inner_c, 0.0, 1.0);
		hot_core = clamp(outer_r * 0.7 + hex_a * 0.8 + inner_c, 0.0, 1.0);
	} else if (u_sigil_kind == 1) {
		// Holy cross seal: gilded crisp cross + outer ring + 4 corner diamond studs
		vec2 pr = rot2(p, t * u_spin_speed * 0.35);
		float outer_r = sd_line_band(r, 0.88, 0.034);
		float inner_r = sd_line_band(r, 0.62, 0.020);
		float cross_v = 1.0 - smoothstep(0.0, 0.024, sd_box(pr, vec2(0.075, 0.82)));
		float cross_h = 1.0 - smoothstep(0.0, 0.024, sd_box(pr, vec2(0.68, 0.075)));
		vec2 q = abs(rot2(pr, 0.785398)) - vec2(0.56, 0.0);
		float diamond = 1.0 - smoothstep(0.055, 0.078, abs(q.x) + abs(q.y));
		stencil = clamp(outer_r + inner_r + cross_v + cross_h + diamond, 0.0, 1.0);
		hot_core = clamp(cross_v + cross_h + diamond * 0.9, 0.0, 1.0);
	} else if (u_sigil_kind == 2) {
		// Parry hex buckler: crisp SDF hex cells + heavy outer shield rim + flash pulse
		float rim_d = abs(sd_hex(p, 0.80));
		float rim = 1.0 - smoothstep(0.025, 0.055, rim_d);
		float inside = 1.0 - smoothstep(-0.02, 0.01, sd_hex(p, 0.78));
		float cells = hex_cell_edge(p * 4.2 + vec2(t * 0.4, 0.0)) * inside;
		float sweep = smoothstep(0.86, 0.94, cos((p.x + p.y) * 3.5 - t * 9.0)) * inside;
		float burst = 1.0 - smoothstep(0.18, 0.72, u_progress);
		stencil = clamp(rim + cells * 0.85 + sweep * 0.65 * burst + inside * 0.16, 0.0, 1.0);
		hot_core = clamp(rim + sweep * burst, 0.0, 1.0);
	} else if (u_sigil_kind == 3) {
		// Frost geometric snowflake: 6-fold angular symmetry crisp arms + side barbs
		vec2 pf = rot2(p, t * u_spin_speed * 0.75);
		float ang = atan(pf.y, pf.x);
		float sector = mod(ang + 3.14159265, 1.04719755) - 0.52359878;
		vec2 sp = vec2(cos(sector), abs(sin(sector))) * r;
		float main_arm = (1.0 - smoothstep(0.020, 0.036, sp.y)) * step(sp.x, 0.94);
		vec2 bp1 = rot2(sp - vec2(0.46, 0.0), -0.95);
		vec2 bp2 = rot2(sp - vec2(0.70, 0.0), -0.95);
		float barb1 = (1.0 - smoothstep(0.016, 0.030, abs(bp1.y))) * step(0.0, bp1.x) * step(bp1.x, 0.24);
		float barb2 = (1.0 - smoothstep(0.014, 0.028, abs(bp2.y))) * step(0.0, bp2.x) * step(bp2.x, 0.18);
		float core_hex = 1.0 - smoothstep(0.015, 0.032, abs(sd_hex(pf, 0.22)));
		stencil = clamp(main_arm + barb1 + barb2 + core_hex, 0.0, 1.0);
		hot_core = clamp(main_arm * 0.85 + core_hex, 0.0, 1.0);
	} else {
		// Polygonal shockwave / ground crack ring (zero soft Gaussian falloff)
		float wave_r = clamp(0.28 + u_progress * 0.64, 0.1, 0.94);
		float ang = atan(p.y, p.x);
		float poly_wobble = 0.04 * cos(ang * 7.0 + t * 0.5);
		float ring_main = sd_line_band(r + poly_wobble, wave_r, 0.042 * (1.0 - u_progress * 0.45));
		float chev_ticks = step(0.72, cos(ang * 8.0)) * step(wave_r - 0.10, r) * step(r, wave_r + 0.08);
		stencil = clamp(ring_main + chev_ticks * 0.72, 0.0, 1.0);
		hot_core = ring_main;
	}

	float dissolve = 1.0 - smoothstep(0.68, 1.0, u_progress);
	float alpha = clamp(stencil * dissolve * life, 0.0, 1.0);
	if (alpha <= 0.008) {
		discard;
	}

	if (u_pass_mode == 1) {
		ALBEDO = vec3(0.0);
		EMISSION = u_core_color.rgb * u_emission_energy * hot_core * alpha;
		ALPHA = 0.0;
	} else {
		vec3 col = mix(u_wake_color.rgb, u_core_color.rgb, hot_core * 0.88);
		ALBEDO = vec3(0.0);
		EMISSION = col * max(0.85, u_emission_energy * (0.48 + 0.62 * hot_core)) * alpha;
		ALPHA = alpha;
	}
}

shader_type spatial;
render_mode blend_premul_alpha, depth_draw_never, cull_disabled, unshaded;

// Track 14: High-contrast anime-fantasy & BG3 geometric SDF stencil sigil shader (Godot 4.7 Forward+).
// Driven strictly by hitstop-scaled u_local_time; zero depth-texture sampling overhead.
// u_sigil_kind:
//   0 = Arcane Overlord Astrolabe (triple rings, 24-tick dial, micro-glyph band, dual hexagram triangles)
//   1 = Holy Cathedral Mandala (double gilded halo, 8-point starburst, Maltese cross, 8 diamond studs)
//   2 = Hexagonal / Runic Energy Barrier Dome (SDF hex lattice, beveled rim, deflection pulse, Fresnel)
//   3 = Frost Crystalline 6-Fold Star (6-arm dendritic snowflake, double chevron barbs, hex crystal ring)
//   4 = Polygonal Shockwave / Ground Fracture Ring (expanding polygonal shock ring, fracture cracks, chevrons)
//   5 = Fire Solar Hexagram (ember-tooth corona, blazing 6-point solar star, flame-tongue ticks)
//   6 = Shadow Fractured Eclipse (obsidian void core, jagged broken corona, fractured crescent rune arcs)
//   7 = Lightning Storm Octagram (8-point tempest star, zigzag voltage perimeter, spark-tick bands)
//   8 = Hydro Swirling Tidal Seal (counter-spiraling logarithmic wave curls, ripple rings, droplet studs)
//   9 = Healing / Nature Sacred Mandala (8-petal blooming lotus SDF, interwoven double ring, radiant dots)
//  10 = Spiderweb Snare Radial Web SDF (8 radial silk spokes + 4 catenary rings + dewy silk beads)
//  11 = Toxic Acid / Venom Ground Puddle SDF (organic undulating acid rim + fizz rings + lime bubble pops)
// u_tier_index >= 2.5: Vertical rising rune-light cylinder curtain (fluted rune pillars + rotating bands).
// u_vfx_tier: 1 = understated apprentice cantrip single ring, 2 = crisp adventurer sigil, 3 = full epic cathedral.

uniform float u_local_time = 0.0;
uniform int u_pass_mode = 0;
uniform int u_sigil_kind = 0;

uniform vec4 u_wake_color : source_color = vec4(0.18, 0.12, 0.34, 0.90);
uniform vec4 u_core_color : source_color = vec4(0.96, 0.92, 1.0, 1.0);
uniform float u_emission_energy : hint_range(0.0, 12.0) = 4.0;
uniform float u_progress : hint_range(0.0, 1.0) = 0.0;
uniform float u_fade_alpha : hint_range(0.0, 1.0) = 1.0;
uniform float u_spin_speed : hint_range(-10.0, 10.0) = 2.0;

uniform vec4 u_accent_color : source_color = vec4(0.55, 0.78, 1.0, 1.0);
uniform float u_tier_index : hint_range(0.0, 3.0) = 0.0;
uniform float u_ring_density : hint_range(0.5, 2.5) = 1.0;
uniform int u_vfx_tier = 2;

const float PI_VAL = 3.14159265;
const float TAU_VAL = 6.28318530;

float hash11(float p) {
	p = fract(p * 0.1031);
	p *= p + 33.33;
	p *= p + p;
	return fract(p);
}

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

vec2 rot2(vec2 p, float a) {
	float c = cos(a);
	float s = sin(a);
	return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

float sd_line_band(float d, float target, float half_w) {
	float aa = 0.008;
	return 1.0 - smoothstep(max(half_w - aa, 0.0), half_w + aa, abs(d - target));
}

float sd_box(vec2 p, vec2 b) {
	vec2 d = abs(p) - b;
	return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

float sd_segment(vec2 p, vec2 a, vec2 b) {
	vec2 pa = p - a;
	vec2 ba = b - a;
	float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
	return length(pa - ba * h);
}

float sd_hex(vec2 p, float r) {
	const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
	p = abs(p);
	p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
	p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
	return length(p) * sign(p.y);
}

float sd_equilateral_triangle(vec2 p, float r) {
	const float k = 1.732050808;
	p.x = abs(p.x) - r;
	p.y = p.y + r / k;
	if (p.x + k * p.y > 0.0) {
		p = vec2(p.x - k * p.y, -k * p.x - p.y) * 0.5;
	}
	p.x -= clamp(p.x, -2.0 * r, 0.0);
	return -length(p) * sign(p.y);
}

float hex_cell_edge(vec2 p, float edge_lo, float edge_hi) {
	vec2 r = vec2(1.0, 1.7320508);
	vec2 h = r * 0.5;
	vec2 a = mod(p, r) - h;
	vec2 b = mod(p - h, r) - h;
	vec2 gv = dot(a, a) < dot(b, b) ? a : b;
	float edge_d = max(abs(gv.x), dot(abs(gv), normalize(r)));
	return smoothstep(edge_lo, edge_hi, edge_d);
}

// Procedural ancient micro-glyph band using polar cells with deterministic crisp rune strokes.
float micro_glyph_band(float ang, float r, float r_lo, float r_hi, float cell_count, float seed) {
	if (r < r_lo || r > r_hi) {
		return 0.0;
	}
	float u_norm = fract((ang + PI_VAL) / TAU_VAL) * cell_count;
	float cell_id = floor(u_norm);
	vec2 cell_uv = vec2(fract(u_norm) * 2.0 - 1.0, ((r - r_lo) / max(r_hi - r_lo, 0.001)) * 2.0 - 1.0);
	if (abs(cell_uv.x) > 0.78 || abs(cell_uv.y) > 0.82) {
		return 0.0;
	}
	float h0 = hash11(cell_id * 13.7 + seed);
	float h1 = hash11(cell_id * 29.3 + seed + 4.1);
	float h2 = hash11(cell_id * 47.1 + seed + 9.7);
	float stroke = 0.0;
	// Vertical rune stem
	if (h0 > 0.22) {
		float sx = (h0 > 0.62) ? 0.0 : ((h0 > 0.42) ? -0.34 : 0.34);
		stroke = max(stroke, 1.0 - smoothstep(0.11, 0.19, abs(cell_uv.x - sx)));
	}
	// Horizontal or diagonal rune cross-bar
	if (h1 > 0.28) {
		float d_bar = sd_segment(cell_uv, vec2(-0.55, (h1 - 0.5) * 1.1), vec2(0.55, (0.5 - h2) * 1.1));
		stroke = max(stroke, 1.0 - smoothstep(0.11, 0.19, d_bar));
	}
	// Secondary chevron / serif notch
	if (h2 > 0.45) {
		float d_ser = sd_segment(cell_uv, vec2(0.0, 0.62), vec2((h0 > 0.5 ? 0.52 : -0.52), -0.10));
		stroke = max(stroke, 1.0 - smoothstep(0.10, 0.18, d_ser));
	}
	float radial_trim = smoothstep(r_lo, r_lo + 0.012, r) * (1.0 - smoothstep(r_hi - 0.012, r_hi, r));
	return stroke * radial_trim;
}

void fragment() {
	float t = u_local_time;
	float life = clamp(u_fade_alpha, 0.0, 1.0);
	float density = clamp(u_ring_density, 0.5, 2.5);

	// Tier 3 (u_tier_index >= 2.5): Vertical rising rune-light cylinder curtain.
	// Evaluated before disc discard so cylinder UVs [0..1]x[0..1] render cleanly.
	if (u_tier_index >= 2.5) {
		float u = UV.x;
		float v = clamp(UV.y, 0.0, 1.0);
		float ndv = abs(dot(normalize(NORMAL), normalize(VIEW)));
		float fresnel = pow(clamp(1.0 - ndv, 0.0, 1.0), 2.1);

		// Rise-in wipe on early u_progress while keeping base band alive at progress = 0.0
		float rise_cap = mix(0.45, 1.08, smoothstep(0.0, 0.22, u_progress));
		float rise_mask = 1.0 - smoothstep(rise_cap - 0.08, rise_cap + 0.02, v);

		// Crisp vertical fluted rune-light pillars
		float pillar_count = floor(10.0 * density + 0.5);
		float u_spin = fract(u + t * u_spin_speed * 0.045);
		float pillar_phase = fract(u_spin * pillar_count);
		float pillar_col = 1.0 - smoothstep(0.10, 0.18, abs(pillar_phase - 0.5));
		float pillar_core = 1.0 - smoothstep(0.03, 0.07, abs(pillar_phase - 0.5));

		// Ascending vertical rune glyphs locked inside the pillars
		float rune_row = floor(v * 14.0 - t * 2.8);
		float rune_col_id = floor(u_spin * pillar_count);
		vec2 r_uv = vec2((pillar_phase - 0.5) * 4.2, fract(v * 14.0 - t * 2.8) * 2.0 - 1.0);
		float rh = hash21(vec2(rune_col_id, rune_row));
		float glyph_v = (1.0 - smoothstep(0.14, 0.22, abs(r_uv.x))) * step(abs(r_uv.y), 0.72);
		float glyph_h = (1.0 - smoothstep(0.14, 0.22, abs(r_uv.y - (rh - 0.5) * 0.9))) * step(abs(r_uv.x), 0.65);
		float ascending_runes = max(glyph_v, glyph_h) * step(0.28, rh) * step(abs(pillar_phase - 0.5), 0.22);

		// Counter-rotating horizontal glyph bands
		float band1 = sd_line_band(v, 0.18, 0.022);
		float band2 = sd_line_band(v, 0.52, 0.018);
		float band3 = sd_line_band(v, 0.80, 0.015);
		float dash1 = step(0.26, fract(u * floor(18.0 * density) - t * u_spin_speed * 0.35));
		float dash2 = step(0.32, fract(u * floor(24.0 * density) + t * u_spin_speed * 0.48));
		float horiz_bands = band1 * (0.45 + 0.55 * dash1) + band2 * dash2 * 0.92 + band3 * dash1 * 0.75;

		// Top and bottom soft-to-crisp curtain fade + rune block dissolve near end of life
		float v_fade = smoothstep(0.0, 0.10, v) * (1.0 - smoothstep(0.76, 1.0, v));
		float diss_cell = hash21(vec2(floor(u * 24.0), floor(v * 16.0)));
		float diss_thr = smoothstep(0.68, 1.0, u_progress);
		float dissolve = smoothstep(diss_thr - 0.04, diss_thr + 0.04, diss_cell + 0.08);

		float stencil_c = clamp(
			pillar_col * 0.42 + ascending_runes * 0.92 + horiz_bands * 0.95 + fresnel * 0.55,
			0.0,
			1.0
		);
		float hot_c = clamp(
			pillar_core * 0.65 + ascending_runes * 0.85 + band1 * dash1 * 0.9 + fresnel * 0.45,
			0.0,
			1.0
		);

		float alpha_c = clamp(stencil_c * v_fade * rise_mask * dissolve * life, 0.0, 1.0);
		if (alpha_c <= 0.008) {
			discard;
		}
		if (u_pass_mode == 1) {
			ALBEDO = vec3(0.0);
			EMISSION = u_core_color.rgb * u_emission_energy * (0.35 + 0.95 * hot_c) * alpha_c;
			ALPHA = 0.0;
		} else {
			vec3 mid_col = mix(u_wake_color.rgb, u_accent_color.rgb, clamp(stencil_c * 0.85 + fresnel * 0.35, 0.0, 1.0));
			vec3 final_c = mix(mid_col, u_core_color.rgb, hot_c * 0.82);
			ALBEDO = vec3(0.0);
			EMISSION = final_c * max(0.85, u_emission_energy * (0.45 + 0.75 * hot_c)) * alpha_c;
			ALPHA = alpha_c;
		}
	} else {
	// Disc-space SDF sigils (u_sigil_kind 0..9)
	vec2 p = UV * 2.0 - 1.0;
	float r = length(p);
	if (r > 1.02) {
		discard;
	}

	float stencil = 0.0;
	float accent_mask = 0.0;
	float hot_core = 0.0;
	float dark_void = 0.0;
	bool use_custom_bio_col = false;
	vec3 bio_rgb = vec3(0.0);
	float bio_emit = 1.0;

	if (u_sigil_kind == 10) {
		// 10 = Spiderweb Snare Radial Web SDF (8 radial spokes + 4 catenary sagging rings + dewy silk beads)
		vec2 pw = rot2(p, sin(t * 0.8) * 0.015);
		float ang_w = atan(pw.y, pw.x);
		float spoke_step = TAU_VAL / 8.0;
		float half_step = spoke_step * 0.5;
		float sector = mod(ang_w + PI_VAL + half_step, spoke_step) - half_step;
		float u_arc = abs(sector) / half_step; // 0 at spoke, 1 midway between spokes
		float sag_curve = 1.0 - (1.0 - u_arc) * (1.0 - u_arc);

		// 8 crisp thin radial anchor spokes
		float spoke_dist = abs(sector) * max(r, 0.06);
		float spokes = (1.0 - smoothstep(0.008, 0.017, spoke_dist)) * step(0.06, r) * (1.0 - smoothstep(0.95, 0.99, r));

		// 4 concentric catenary sagging silk rings
		float ring_a = sd_line_band(r, 0.24 - 0.022 * sag_curve, 0.011);
		float ring_b = sd_line_band(r, 0.46 - 0.040 * sag_curve, 0.012);
		float ring_c = sd_line_band(r, 0.68 - 0.056 * sag_curve, 0.012);
		float ring_d = sd_line_band(r, 0.90 - 0.070 * sag_curve, 0.014);
		float web_rings = clamp(ring_a + ring_b + ring_c + ring_d, 0.0, 1.0);

		// Dewy intersection silk beads at spoke x ring junctions
		vec2 sp_local = vec2(cos(sector), sin(sector)) * r;
		float b1 = 1.0 - smoothstep(0.020, 0.032, length(sp_local - vec2(0.24, 0.0)));
		float b2 = 1.0 - smoothstep(0.022, 0.034, length(sp_local - vec2(0.46, 0.0)));
		float b3 = 1.0 - smoothstep(0.022, 0.034, length(sp_local - vec2(0.68, 0.0)));
		float b4 = 1.0 - smoothstep(0.024, 0.036, length(sp_local - vec2(0.90, 0.0)));
		float beads = clamp(b1 + b2 + b3 + b4, 0.0, 1.0);

		// Subtle center hub knot
		float hub = sd_line_band(r, 0.075, 0.012);

		stencil = clamp(spokes * 0.88 + web_rings * 0.82 + beads + hub * 0.85, 0.0, 1.0);
		hot_core = clamp(beads + hub * 0.55 + spokes * 0.35, 0.0, 1.0);
		use_custom_bio_col = true;
		vec3 cool_silk = vec3(0.74, 0.82, 0.92);
		vec3 pearl_silk = vec3(0.945, 0.961, 0.976);
		bio_rgb = mix(cool_silk, pearl_silk, clamp(spokes * 0.55 + web_rings * 0.45 + beads, 0.0, 1.0));
		bio_emit = mix(0.72, 1.18, beads);
	} else if (u_sigil_kind == 11) {
		// 11 = Toxic Acid / Venom Ground Puddle SDF
		float ang_a = atan(p.y, p.x);
		float edge_r = 0.80
			+ 0.095 * sin(ang_a * 3.0 + t * 0.75)
			+ 0.055 * cos(ang_a * 5.0 - t * 1.05)
			+ 0.035 * sin(ang_a * 8.0 + t * 1.45);
		float puddle_body = 1.0 - smoothstep(edge_r - 0.035, edge_r + 0.020, r);
		float puddle_rim = sd_line_band(r, edge_r, 0.026);

		// Expanding concentric acid fizz rings
		float fizz1 = sd_line_band(r, fract(t * 0.42) * edge_r, 0.018) * puddle_body;
		float fizz2 = sd_line_band(r, fract(t * 0.42 + 0.5) * edge_r, 0.015) * puddle_body;
		float fizz_rings = clamp(fizz1 + fizz2 * 0.85, 0.0, 1.0);

		// Animated bright chartreuse-lime bubble pops across the puddle
		vec2 bg = p * 5.2 + vec2(t * 0.14, -t * 0.11);
		vec2 bid = floor(bg);
		vec2 bf = fract(bg) - 0.5;
		float bh = hash21(bid + vec2(3.7, 9.1));
		float b_phase = fract(t * 1.35 + bh * 5.3);
		float b_rad = mix(0.08, 0.34, b_phase);
		float b_ring = (1.0 - smoothstep(0.03, 0.07, abs(length(bf) - b_rad))) * (1.0 - smoothstep(0.78, 1.0, b_phase)) * step(0.32, bh);
		float b_dot = (1.0 - smoothstep(b_rad * 0.65, b_rad * 0.95, length(bf))) * (1.0 - smoothstep(0.55, 0.85, b_phase)) * step(0.48, bh);
		float bubbles = clamp((b_ring + b_dot * 0.65) * puddle_body, 0.0, 1.0);

		stencil = clamp(max(puddle_body * 0.82, max(puddle_rim, max(fizz_rings * 0.92, bubbles))), 0.0, 1.0);
		hot_core = clamp(puddle_rim * 0.85 + fizz_rings * 0.75 + bubbles, 0.0, 1.0);
		use_custom_bio_col = true;
		vec3 plum_base = vec3(0.094, 0.039, 0.141);
		vec3 emerald_acid = vec3(0.133, 0.773, 0.369);
		vec3 lime_pop = vec3(0.745, 0.949, 0.392);
		float acid_swirl = smoothstep(0.30, 0.72, 0.5 + 0.5 * sin(r * 10.0 - t * 2.2 + sin(ang_a * 4.0) * 1.4));
		bio_rgb = mix(plum_base, emerald_acid, clamp(acid_swirl * 0.72 + puddle_rim * 0.65, 0.0, 1.0));
		bio_rgb = mix(bio_rgb, lime_pop, clamp(bubbles + fizz_rings * 0.75 + puddle_rim * 0.55, 0.0, 1.0));
		bio_emit = mix(0.32, max(1.15, u_emission_energy * 0.58), clamp(hot_core + acid_swirl * 0.25, 0.0, 1.0));
	} else if (u_vfx_tier <= 1) {
		// Tier 1 (Apprentice cantrip / grounded): compact single thin ring with restrained subtle compass accent
		vec2 p_rot = rot2(p, t * u_spin_speed * 0.45);
		float ang_c = atan(p_rot.y, p_rot.x);
		float single_ring = sd_line_band(r, 0.78, 0.016);
		float thin_ticks = smoothstep(0.92, 0.96, cos(ang_c * 8.0)) * step(0.68, r) * step(r, 0.77);
		float center_pin = sd_line_band(r, 0.20, 0.012) * 0.65;
		stencil = clamp(single_ring + thin_ticks * 0.55 + center_pin, 0.0, 1.0);
		accent_mask = clamp(thin_ticks + center_pin, 0.0, 1.0);
		hot_core = single_ring * 0.65;
	} else if (u_sigil_kind == 0) {
		// 0 = Arcane Overlord Astrolabe
		vec2 p_out = rot2(p, t * u_spin_speed * 0.55);
		vec2 p_mid = rot2(p, -t * u_spin_speed * 0.85);
		vec2 p_in = rot2(p, t * u_spin_speed * 1.25);
		float ang_o = atan(p_out.y, p_out.x);
		float ang_i = atan(p_in.y, p_in.x);

		float ring1 = sd_line_band(r, 0.94, 0.022);
		float ring2 = sd_line_band(r, 0.79, 0.018);
		float ring3 = sd_line_band(r, 0.58, 0.016);
		float ring_in = sd_line_band(r, 0.23, 0.018);

		float dial_n = floor(24.0 * density + 0.5);
		float dial_ticks = smoothstep(0.86, 0.93, cos(ang_o * dial_n)) * step(0.80, r) * step(r, 0.93);
		float glyphs = micro_glyph_band(ang_o, r, 0.61, 0.77, floor(18.0 * density + 0.5), 1.3);

		// Dual counter-rotating inscribed equilateral triangles forming razor hexagram
		float tri_a = 1.0 - smoothstep(0.012, 0.024, abs(sd_equilateral_triangle(p_mid, 0.50)));
		float tri_b = 1.0 - smoothstep(0.012, 0.024, abs(sd_equilateral_triangle(rot2(p_mid, PI_VAL), 0.50)));
		float hexagram = max(tri_a, tri_b);

		// Inner 8-point compass star
		float star_ang = mod(ang_i + PI_VAL, PI_VAL * 0.25) - PI_VAL * 0.125;
		vec2 sp = vec2(cos(star_ang), abs(sin(star_ang))) * r;
		float compass = (1.0 - smoothstep(0.008, 0.018, sp.y - max(0.0, 0.24 - sp.x) * 0.14)) * step(sp.x, 0.24);

		stencil = clamp(ring1 + ring2 + ring3 + ring_in + dial_ticks * 0.85 + glyphs * 0.90 + hexagram * 0.95 + compass * 0.90, 0.0, 1.0);
		accent_mask = clamp(glyphs + dial_ticks * 0.85 + ring2 + ring3, 0.0, 1.0);
		hot_core = clamp(ring1 * 0.85 + hexagram * 0.92 + ring_in * 0.85 + compass * 0.95, 0.0, 1.0);
	} else if (u_sigil_kind == 1) {
		// 1 = Holy Cathedral Mandala
		vec2 pr = rot2(p, t * u_spin_speed * 0.30);
		vec2 pr2 = rot2(p, -t * u_spin_speed * 0.55);
		float ang = atan(pr.y, pr.x);

		float halo_out = sd_line_band(r, 0.93, 0.024);
		float halo_in = sd_line_band(r, 0.83, 0.016);
		float sacred_ring = sd_line_band(r, 0.32, 0.018);

		// 8-pointed cathedral starburst
		float s8 = mod(ang + PI_VAL, PI_VAL * 0.25) - PI_VAL * 0.125;
		vec2 sp = vec2(cos(s8), abs(sin(s8))) * r;
		float rays = (1.0 - smoothstep(0.008, 0.018, sp.y - max(0.0, 0.78 - sp.x) * 0.06)) * step(0.28, sp.x) * step(sp.x, 0.80);

		// Crisp flared Maltese cross arms
		float arm_v_w = mix(0.045, 0.115, smoothstep(0.18, 0.74, abs(pr.y)));
		float arm_h_w = mix(0.045, 0.115, smoothstep(0.18, 0.74, abs(pr.x)));
		float cross_v = 1.0 - smoothstep(0.0, 0.018, sd_box(pr, vec2(arm_v_w, 0.76)));
		float cross_h = 1.0 - smoothstep(0.0, 0.018, sd_box(pr, vec2(0.76, arm_h_w)));
		float cross_edge_v = 1.0 - smoothstep(0.008, 0.020, abs(sd_box(pr, vec2(arm_v_w, 0.76))));
		float cross_edge_h = 1.0 - smoothstep(0.008, 0.020, abs(sd_box(pr, vec2(0.76, arm_h_w))));
		float maltese = clamp(max(cross_v, cross_h) * 0.78 + max(cross_edge_v, cross_edge_h) * 0.65, 0.0, 1.0);

		// 8 diamond studs along the perimeter
		float d8 = mod(atan(pr2.y, pr2.x) + PI_VAL, PI_VAL * 0.25) - PI_VAL * 0.125;
		vec2 dp = vec2(cos(d8), sin(d8)) * r - vec2(0.88, 0.0);
		float diamonds = 1.0 - smoothstep(0.040, 0.056, abs(dp.x) + abs(dp.y));
		float glyphs = micro_glyph_band(ang, r, 0.68, 0.80, floor(16.0 * density + 0.5), 3.7);

		stencil = clamp(halo_out + halo_in + sacred_ring + rays * 0.85 + maltese + diamonds + glyphs * 0.75, 0.0, 1.0);
		accent_mask = clamp(halo_in + rays + glyphs + max(cross_v, cross_h) * 0.7, 0.0, 1.0);
		hot_core = clamp(halo_out * 0.9 + max(cross_edge_v, cross_edge_h) + diamonds * 0.95 + sacred_ring, 0.0, 1.0);
	} else if (u_sigil_kind == 2) {
		// 2 = Hexagonal / Runic Energy Barrier Dome & Buckler
		float ndv = abs(dot(normalize(NORMAL), normalize(VIEW)));
		float fresnel = pow(clamp(1.0 - ndv, 0.0, 1.0), 2.1);

		float hex_d = sd_hex(p, 0.82);
		float rim_outer = 1.0 - smoothstep(0.018, 0.036, abs(hex_d));
		float rim_bevel = 1.0 - smoothstep(0.010, 0.022, abs(sd_hex(p, 0.74)));
		float inside = 1.0 - smoothstep(-0.018, 0.012, hex_d);

		float hex_scale = 4.6 * density;
		float cells = hex_cell_edge(p * hex_scale + vec2(t * 0.35, -t * 0.18), 0.415, 0.455) * inside;
		float sweep_wave = smoothstep(0.84, 0.95, cos((p.x * 1.1 + p.y * 0.9) * 3.8 - t * 8.5)) * inside;
		float ripple_ring = sd_line_band(r, fract(u_progress * 1.6 + t * 0.45) * 0.84, 0.035) * inside;
		float burst = 1.0 - smoothstep(0.22, 0.80, u_progress);

		stencil = clamp(rim_outer + rim_bevel * 0.85 + cells * 0.88 + sweep_wave * 0.70 * burst + ripple_ring * 0.65 + (inside * 0.16 + fresnel * 0.48 * inside), 0.0, 1.0);
		accent_mask = clamp(cells + rim_bevel + fresnel * 0.7 * inside, 0.0, 1.0);
		hot_core = clamp(rim_outer + sweep_wave * burst + ripple_ring * 0.85 + fresnel * 0.55 * inside, 0.0, 1.0);
	} else if (u_sigil_kind == 3) {
		// 3 = Frost Crystalline 6-Fold Star
		vec2 pf = rot2(p, t * u_spin_speed * 0.65);
		float ang = atan(pf.y, pf.x);
		float sector = mod(ang + PI_VAL, PI_VAL / 3.0) - PI_VAL / 6.0;
		vec2 sp = vec2(cos(sector), abs(sin(sector))) * r;

		float main_arm = (1.0 - smoothstep(0.014, 0.026, sp.y)) * step(sp.x, 0.95);
		vec2 bp1 = rot2(sp - vec2(0.36, 0.0), -0.96);
		vec2 bp2 = rot2(sp - vec2(0.58, 0.0), -0.96);
		vec2 bp3 = rot2(sp - vec2(0.76, 0.0), -0.96);
		float barb1 = (1.0 - smoothstep(0.011, 0.022, abs(bp1.y))) * step(0.0, bp1.x) * step(bp1.x, 0.24);
		float barb2 = (1.0 - smoothstep(0.011, 0.022, abs(bp2.y))) * step(0.0, bp2.x) * step(bp2.x, 0.22);
		float barb3 = (1.0 - smoothstep(0.009, 0.019, abs(bp3.y))) * step(0.0, bp3.x) * step(bp3.x, 0.15);

		float hex_mid = 1.0 - smoothstep(0.012, 0.024, abs(sd_hex(pf, 0.52)));
		float hex_core = 1.0 - smoothstep(0.012, 0.024, abs(sd_hex(rot2(pf, PI_VAL / 6.0), 0.22)));
		float frost_ticks = smoothstep(0.88, 0.94, cos(ang * floor(12.0 * density + 0.5))) * step(0.82, r) * step(r, 0.94);

		stencil = clamp(main_arm + barb1 + barb2 + barb3 + hex_mid * 0.88 + hex_core + frost_ticks * 0.85, 0.0, 1.0);
		accent_mask = clamp(barb1 + barb2 + barb3 + hex_mid + frost_ticks, 0.0, 1.0);
		hot_core = clamp(main_arm * 0.92 + hex_core + barb2 * 0.65, 0.0, 1.0);
	} else if (u_sigil_kind == 4) {
		// 4 = Polygonal Shockwave / Ground Fracture Ring
		float wave_r = clamp(0.26 + u_progress * 0.66, 0.12, 0.93);
		float ang = atan(p.y, p.x);
		float poly_wobble = 0.038 * cos(ang * 7.0 + t * 0.4) + 0.018 * sin(ang * 14.0 - t * 0.7);
		float thick = 0.040 * (1.0 - u_progress * 0.42);
		float ring_main = sd_line_band(r + poly_wobble, wave_r, thick);
		float ring_echo = sd_line_band(r - poly_wobble * 0.6, max(0.10, wave_r - 0.14), thick * 0.48) * 0.72;

		// Radial jagged fracture cracks radiating from center
		float crack_n = floor(10.0 * density + 0.5);
		float c_sec = mod(ang + PI_VAL, TAU_VAL / crack_n) - PI_VAL / crack_n;
		float jag = (hash11(floor(r * 14.0) + floor((ang + PI_VAL) / (TAU_VAL / crack_n)) * 5.7) - 0.5) * 0.042;
		float crack = (1.0 - smoothstep(0.010, 0.022, abs(c_sec * max(r, 0.15) + jag))) * step(0.14, r) * step(r, wave_r + 0.08);

		// Directional outward chevrons
		float ch_ang = mod(ang + PI_VAL, PI_VAL * 0.25) - PI_VAL * 0.125;
		float chev_r = wave_r + 0.03 - abs(ch_ang) * 0.35;
		float chev = sd_line_band(r, chev_r, 0.018) * step(abs(ch_ang), 0.22);

		stencil = clamp(ring_main + ring_echo + crack * 0.85 + chev * 0.85, 0.0, 1.0);
		accent_mask = clamp(ring_echo + crack + chev, 0.0, 1.0);
		hot_core = clamp(ring_main + chev * 0.75, 0.0, 1.0);
	} else if (u_sigil_kind == 5) {
		// 5 = Fire Solar Hexagram
		vec2 p_out = rot2(p, t * u_spin_speed * 0.60);
		vec2 p_in = rot2(p, -t * u_spin_speed * 0.95);
		float ang_o = atan(p_out.y, p_out.x);

		// Outer ember-tooth solar corona ring
		float tooth_wave = 0.055 * pow(0.5 + 0.5 * cos(ang_o * floor(18.0 * density + 0.5)), 2.0);
		float ember_ring = sd_line_band(r, 0.84 + tooth_wave, 0.024);
		float inner_scorch = sd_line_band(r, 0.30, 0.022);

		// Blazing 6-pointed solar star
		float tri_a = 1.0 - smoothstep(0.014, 0.028, abs(sd_equilateral_triangle(p_in, 0.58)));
		float tri_b = 1.0 - smoothstep(0.014, 0.028, abs(sd_equilateral_triangle(rot2(p_in, PI_VAL), 0.58)));
		float solar_star = max(tri_a, tri_b);

		// Flame-tongue radial tick dial
		float flame_ticks = smoothstep(0.76, 0.90, cos(ang_o * 12.0 + sin(r * 16.0 - t * 6.0) * 0.35)) * step(0.60, r) * step(r, 0.82);

		stencil = clamp(ember_ring + inner_scorch + solar_star + flame_ticks * 0.82, 0.0, 1.0);
		accent_mask = clamp(ember_ring + flame_ticks + solar_star * 0.6, 0.0, 1.0);
		hot_core = clamp(solar_star * 0.95 + inner_scorch + ember_ring * 0.65, 0.0, 1.0);
	} else if (u_sigil_kind == 6) {
		// 6 = Shadow Fractured Eclipse
		vec2 p_out = rot2(p, t * u_spin_speed * 0.45);
		vec2 p_in = rot2(p, -t * u_spin_speed * 0.85);
		float ang_o = atan(p_out.y, p_out.x);
		float ang_i = atan(p_in.y, p_in.x);

		// Obsidian dark core void disc that stays pitch black
		dark_void = 1.0 - smoothstep(0.38, 0.44, r);

		// Jagged broken eclipse corona ring
		float jag = 0.036 * sin(ang_o * 11.0 + t * 2.2) * cos(ang_o * 5.0 - t * 1.4);
		float break_gap = smoothstep(0.18, 0.28, fract((ang_o + PI_VAL) / TAU_VAL * 5.0 + 0.12));
		float corona = sd_line_band(r + jag, 0.46, 0.026) * (0.45 + 0.55 * break_gap);

		// Counter-rotating fractured crescent rune arcs
		float arc1_mask = step(0.22, fract((ang_o + PI_VAL) / TAU_VAL * 3.0));
		float arc2_mask = step(0.32, fract((ang_i + PI_VAL) / TAU_VAL * 4.0));
		float crescent1 = sd_line_band(r, 0.72, 0.022) * arc1_mask;
		float crescent2 = sd_line_band(r, 0.89, 0.018) * arc2_mask;
		float shadow_glyphs = micro_glyph_band(ang_i, r, 0.54, 0.68, floor(14.0 * density + 0.5), 6.4);

		stencil = clamp(max(dark_void * 0.96, corona + crescent1 + crescent2 + shadow_glyphs * 0.85), 0.0, 1.0);
		accent_mask = clamp(crescent1 + crescent2 + shadow_glyphs, 0.0, 1.0);
		hot_core = clamp(corona + crescent1 * 0.55, 0.0, 1.0) * (1.0 - dark_void * 0.92);
	} else if (u_sigil_kind == 7) {
		// 7 = Lightning Storm Octagram
		vec2 p_a = rot2(p, t * u_spin_speed * 0.75);
		vec2 p_b = rot2(p, -t * u_spin_speed * 1.05);
		float ang_a = atan(p_a.y, p_a.x);
		float ang_b = atan(p_b.y, p_b.x);

		// 8-pointed tempest star (dual inscribed squares)
		float sq1 = 1.0 - smoothstep(0.012, 0.024, abs(sd_box(p_a, vec2(0.46, 0.46))));
		float sq2 = 1.0 - smoothstep(0.012, 0.024, abs(sd_box(rot2(p_a, PI_VAL * 0.25), vec2(0.46, 0.46))));
		float octagram = max(sq1, sq2);

		// Stepped zigzag voltage perimeter
		float step_t = floor(t * 20.0);
		float seg_id = floor((ang_a + PI_VAL) / TAU_VAL * 24.0);
		float zig = (hash11(seg_id * 3.1 + step_t * 7.3) - 0.5) * 0.095;
		float voltage_ring = sd_line_band(r + zig, 0.88, 0.022);

		// Dual counter-rotating spark-tick bands
		float ticks1 = smoothstep(0.84, 0.92, cos(ang_a * floor(16.0 * density + 0.5))) * step(0.68, r) * step(r, 0.82);
		float ticks2 = smoothstep(0.84, 0.92, cos(ang_b * floor(12.0 * density + 0.5))) * step(0.22, r) * step(r, 0.36);
		float inner_node = sd_line_band(r, 0.20, 0.020);

		stencil = clamp(octagram + voltage_ring + ticks1 * 0.9 + ticks2 * 0.85 + inner_node, 0.0, 1.0);
		accent_mask = clamp(ticks1 + ticks2 + voltage_ring * 0.7, 0.0, 1.0);
		hot_core = clamp(octagram * 0.92 + voltage_ring + inner_node, 0.0, 1.0);
	} else if (u_sigil_kind == 8) {
		// 8 = Hydro Swirling Tidal Seal
		float ang = atan(p.y, p.x);
		float log_r = log(max(r, 0.05));

		// Counter-spiraling logarithmic wave curls sharpened to crisp cel bands
		float spiral_a = sin(ang * 4.0 + log_r * 7.2 - t * u_spin_speed * 2.1);
		float spiral_b = sin(ang * 3.0 - log_r * 5.8 + t * u_spin_speed * 1.5);
		float curl_a = smoothstep(0.76, 0.88, spiral_a) * smoothstep(0.16, 0.26, r) * (1.0 - smoothstep(0.84, 0.92, r));
		float curl_b = smoothstep(0.82, 0.92, spiral_b) * smoothstep(0.24, 0.34, r) * (1.0 - smoothstep(0.74, 0.82, r));

		// Concentric ripple rings
		float rip1 = sd_line_band(r, 0.91, 0.020);
		float rip2 = sd_line_band(r, 0.62, 0.015);
		float rip3 = sd_line_band(r, 0.26, 0.018);

		// Droplet studs orbiting outer ring
		vec2 pd = rot2(p, t * u_spin_speed * 0.5);
		float d_ang = mod(atan(pd.y, pd.x) + PI_VAL, TAU_VAL / 8.0) - PI_VAL / 8.0;
		vec2 dp = vec2(cos(d_ang), sin(d_ang)) * r - vec2(0.82, 0.0);
		float droplets = 1.0 - smoothstep(0.036, 0.050, length(dp * vec2(0.75, 1.35)));

		stencil = clamp(rip1 + rip2 + rip3 + curl_a * 0.92 + curl_b * 0.72 + droplets, 0.0, 1.0);
		accent_mask = clamp(curl_a + curl_b + rip2, 0.0, 1.0);
		hot_core = clamp(rip1 * 0.85 + rip3 + droplets * 0.95 + curl_a * 0.55, 0.0, 1.0);
	} else {
		// 9 = Healing / Nature Sacred Mandala (8-petal blooming lotus SDF)
		vec2 pl = rot2(p, t * u_spin_speed * 0.35);
		vec2 po = rot2(p, -t * u_spin_speed * 0.52);
		float ang_l = atan(pl.y, pl.x);
		float ang_o = atan(po.y, po.x);

		// 8-petal lotus SDF outline
		float p8 = mod(ang_l + PI_VAL, PI_VAL * 0.25) - PI_VAL * 0.125;
		float lotus_curve = 0.24 + 0.44 * pow(cos(p8 * 4.0), 1.6);
		float lotus_rim = sd_line_band(r, lotus_curve, 0.020);
		float lotus_vein = (1.0 - smoothstep(0.008, 0.018, abs(p8) * r)) * step(0.20, r) * step(r, 0.64);

		// Interwoven double outer ring (sinusoidal braid)
		float braid_a = sd_line_band(r, 0.84 + 0.042 * sin(ang_o * 8.0), 0.016);
		float braid_b = sd_line_band(r, 0.84 - 0.042 * sin(ang_o * 8.0), 0.016);
		float core_ring = sd_line_band(r, 0.22, 0.018);

		// Radiant ascending/orbiting pollen dots
		float dot_ang = mod(ang_o + PI_VAL, PI_VAL * 0.125) - PI_VAL * 0.0625;
		float dot_r = 0.72 + 0.05 * sin(t * 3.5 + floor((ang_o + PI_VAL) / (PI_VAL * 0.125)) * 1.7);
		vec2 dp = vec2(cos(dot_ang), sin(dot_ang)) * r - vec2(dot_r, 0.0);
		float dots = 1.0 - smoothstep(0.024, 0.036, length(dp));

		stencil = clamp(lotus_rim + lotus_vein * 0.65 + braid_a + braid_b + core_ring + dots, 0.0, 1.0);
		accent_mask = clamp(braid_a + braid_b + lotus_vein + lotus_rim * 0.7, 0.0, 1.0);
		hot_core = clamp(lotus_rim * 0.85 + core_ring + dots, 0.0, 1.0);
	}

	// Clean draw-in lock at early u_progress (keeps inner core visible even at u_progress = 0.0)
	float ang_base = atan(p.y, p.x);
	float lock_r = mix(0.46, 1.08, smoothstep(0.0, 0.14, u_progress));
	float draw_in = 1.0 - smoothstep(lock_r - 0.06, lock_r + 0.02, r);
	if (u_progress <= 0.001) {
		draw_in = 1.0;
	}

	// Crisp rune-block dissolve at end of life (0.72 -> 1.0)
	float diss_cell = hash21(vec2(floor((ang_base + PI_VAL) / TAU_VAL * 20.0), floor(r * 10.0)));
	float diss_thr = smoothstep(0.70, 1.0, u_progress);
	float dissolve = smoothstep(diss_thr - 0.04, diss_thr + 0.04, diss_cell + 0.06);

	float tier_alpha_mul = (u_vfx_tier <= 1 && !use_custom_bio_col) ? 0.68 : 1.0;
	float tier_energy_mul = (u_vfx_tier <= 1 && !use_custom_bio_col) ? 0.48 : ((u_vfx_tier >= 3) ? 1.28 : 1.0);

	float alpha = clamp(stencil * draw_in * dissolve * life * tier_alpha_mul, 0.0, 1.0);
	if (alpha <= 0.008) {
		discard;
	}

	if (u_pass_mode == 1) {
		ALBEDO = vec3(0.0);
		vec3 pass1_col = use_custom_bio_col ? bio_rgb : u_core_color.rgb;
		float pass1_energy = use_custom_bio_col ? (bio_emit * 0.95) : (u_emission_energy * tier_energy_mul);
		EMISSION = pass1_col * pass1_energy * hot_core * alpha;
		ALPHA = 0.0;
	} else if (use_custom_bio_col) {
		ALBEDO = vec3(0.0);
		EMISSION = bio_rgb * bio_emit * alpha;
		ALPHA = alpha;
	} else {
		vec3 col = mix(u_wake_color.rgb, u_accent_color.rgb, accent_mask * 0.85);
		col = mix(col, u_core_color.rgb, hot_core * 0.86);
		if (dark_void > 0.5) {
			vec3 obsidian = vec3(0.024, 0.004, 0.047);
			col = mix(col, obsidian, dark_void * (1.0 - hot_core));
		}
		float energy_scale = (dark_void > 0.5)
			? mix(max(0.85, u_emission_energy * tier_energy_mul * (0.48 + 0.68 * hot_core)), 0.08, dark_void * (1.0 - hot_core))
			: max(0.50, u_emission_energy * tier_energy_mul * (0.48 + 0.68 * hot_core));
		ALBEDO = vec3(0.0);
		EMISSION = col * energy_scale * alpha;
		ALPHA = alpha;
	}
	}
}

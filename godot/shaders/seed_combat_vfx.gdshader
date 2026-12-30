shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded;

// Track 14: Upgraded Procedural 3D Combat & Elemental Spell VFX Spatial Shader (Godot 4.7 Forward+).
// Preserves depth_texture and all existing uniform names/types; zero bare global clock identifier.
// Modes:
//   0 = Razor anime-fantasy weapon slash ribbon (ink under-edge + speed-lines + Voronoi erosion + tail sparks)
//   1 = Faceted Fresnel energy orb / beveled hex barrier dome / shockwave nova dome
//   2 = Helical arcane beam / stepped-voltage jagged lightning bolt / thrust streak
//   3 = Crisp SDF rotating magic circle (concentric rings + micro-glyphs + dual hexagram triangles + spokes)
//   4 = Fluted rising rune-light pillar / vertical elemental shaft (never a solid white tube)

uniform sampler2D depth_texture : hint_depth_texture, repeat_disable, filter_nearest;

uniform int vfx_mode = 0;
uniform vec4 core_color : source_color = vec4(1.0, 0.96, 0.86, 1.0);
uniform vec4 outer_color : source_color = vec4(0.95, 0.48, 0.12, 0.92);
uniform float emission_energy : hint_range(0.0, 12.0) = 3.2;
uniform float progress : hint_range(0.0, 1.0) = 0.0;
uniform float fade_alpha : hint_range(0.0, 1.0) = 1.0;

uniform float fresnel_power : hint_range(0.5, 8.0) = 2.6;
uniform float noise_scale : hint_range(0.5, 24.0) = 6.0;
uniform float scroll_speed : hint_range(-12.0, 12.0) = 4.5;
uniform float spin_speed : hint_range(-12.0, 12.0) = 2.6;
uniform float rune_spokes : hint_range(3.0, 16.0) = 8.0;
uniform float erode_softness : hint_range(0.02, 0.6) = 0.18;
uniform float hex_grid_strength : hint_range(0.0, 1.0) = 0.0;
uniform float depth_softness : hint_range(0.0, 2.0) = 0.18;
uniform float u_local_time = 0.0;
uniform float time_offset = 0.0;
uniform int vfx_tier = 2;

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

vec2 hash22(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.xx + p3.yz) * p3.zy);
}

vec2 rot2(vec2 p, float a) {
	float c = cos(a);
	float s = sin(a);
	return vec2(c * p.x - s * p.y, s * p.x + c * p.y);
}

float value_noise(vec2 uv) {
	vec2 i = floor(uv);
	vec2 f = fract(uv);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm3(vec2 p) {
	float v = 0.0;
	float amp = 0.55;
	for (int i = 0; i < 3; i++) {
		v += amp * value_noise(p);
		p = p * 2.07 + vec2(17.3, 9.1);
		amp *= 0.5;
	}
	return v;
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
			min_d = min(min_d, dot(r, r));
		}
	}
	return sqrt(min_d);
}

float hex_edge_mask(vec2 p) {
	vec2 r = vec2(1.0, 1.7320508);
	vec2 h = r * 0.5;
	vec2 a = mod(p, r) - h;
	vec2 b = mod(p - h, r) - h;
	vec2 gv = dot(a, a) < dot(b, b) ? a : b;
	float edge_dist = max(abs(gv.x), dot(abs(gv), normalize(r)));
	return smoothstep(0.415, 0.465, edge_dist);
}

float sd_line_band(float d, float target, float half_w) {
	return 1.0 - smoothstep(max(half_w - 0.008, 0.0), half_w + 0.008, abs(d - target));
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

void fragment() {
	float t = u_local_time + time_offset;
	float life_fade = clamp(fade_alpha, 0.0, 1.0);
	float alpha_out = 0.0;
	float core_mix = 0.0;
	float ink_mix = 0.0;

	if (vfx_mode == 0) {
		// Mode 0: Razor weapon slash ribbon with ink under-edge, Voronoi notches, speed-lines & tail sparks
		float sweep_u = clamp(UV.x, 0.0, 1.0);
		float radial_v = clamp(UV.y, 0.0, 1.0);
		float ew = clamp(erode_softness * 0.25, 0.025, 0.055);

		float cell_n = voronoi_cell(vec2(sweep_u * noise_scale * 1.2 - t * scroll_speed * 0.48, radial_v * 5.2));
		float head_gate = 1.0 - smoothstep(clamp(progress * 1.45 + 0.25, 0.25, 1.05), 1.08, sweep_u);
		float tail_cut = clamp(progress * 1.12 - 0.12, 0.0, 1.02);
		float tail_field = sweep_u + (cell_n - 0.48) * 0.26;
		float tail_erode = smoothstep(tail_cut - ew, tail_cut + ew, tail_field);

		float inner_field = radial_v + (cell_n - 0.5) * 0.16;
		float inner_cut = smoothstep(0.14 - ew, 0.14 + ew, inner_field);
		float outer_cap = 1.0 - smoothstep(0.965, 1.0, radial_v);
		float tip_taper = smoothstep(0.0, 0.10, sweep_u) * (1.0 - smoothstep(0.91, 0.99, sweep_u));

		float speed_wave = sin(radial_v * 24.0 - sweep_u * 8.5 - t * scroll_speed * 0.55);
		float streaks = mix(0.55, 1.0, step(0.16, speed_wave * 0.5 + 0.5 + sweep_u * 0.25));
		float razor_edge = smoothstep(0.82, 0.91, radial_v);
		float lead_hot = smoothstep(0.62, 0.94, sweep_u) * smoothstep(0.45, 0.85, radial_v);

		// Crisp trailing spark flecks
		vec2 sg = vec2(sweep_u * 15.0 - t * scroll_speed * 0.45, radial_v * 7.5);
		vec2 sid = floor(sg);
		vec2 sf = fract(sg);
		vec2 sr = hash22(sid + vec2(3.1, 7.9));
		float spark_keep = step(0.76, hash21(sid + vec2(9.2, 1.7)));
		vec2 sd_v = (sf - mix(vec2(0.22), vec2(0.78), sr)) * vec2(0.75, 1.5);
		float sparks = (1.0 - smoothstep(0.08, 0.15, abs(sd_v.x) + abs(sd_v.y))) * spark_keep * smoothstep(0.08, 0.30, sweep_u) * (1.0 - smoothstep(0.66, 0.88, sweep_u));

		float body_m = head_gate * tail_erode * inner_cut * outer_cap * tip_taper * streaks;
		float ink_band = head_gate * tail_erode * outer_cap * tip_taper * smoothstep(0.05, 0.11, inner_field) * (1.0 - smoothstep(0.20, 0.28, inner_field));
		alpha_out = clamp(max(body_m, max(ink_band * 0.92, sparks)), 0.0, 1.0);
		core_mix = clamp(razor_edge * 0.92 + lead_hot * 0.65 + sparks, 0.0, 1.0);
		ink_mix = ink_band * (1.0 - razor_edge);
	} else if (vfx_mode == 1) {
		// Mode 1: Faceted Fresnel energy orb / beveled hex barrier dome / expanding multi-ring nova dome
		float ndv = abs(dot(normalize(NORMAL), normalize(VIEW)));
		float fresnel = pow(max(1.0 - ndv, 1e-4), fresnel_power);

		vec2 flow_uv = UV * noise_scale + vec2(t * scroll_speed * 0.22, -t * scroll_speed * 0.16);
		float plasma = fbm3(flow_uv);
		float hex_val = 0.0;
		float sweep_pulse = 0.0;
		if (hex_grid_strength > 0.01) {
			float hex_lines = hex_edge_mask(UV * vec2(12.0, 8.0) + vec2(t * 0.32, -t * 0.14));
			sweep_pulse = smoothstep(0.84, 0.96, cos(UV.y * 14.0 - t * 8.5 + plasma * 2.0));
			hex_val = hex_lines * hex_grid_strength * (0.72 + 0.28 * sweep_pulse);
		}
		float shock_band = (vfx_tier >= 3) ? smoothstep(0.76, 0.88, cos((UV.y * 4.5 - progress * 5.0) * PI_VAL)) * (1.0 - progress * 0.4) : 0.0;
		float cel_rim = smoothstep(0.56, 0.64, fresnel) * (1.0 - smoothstep(0.86, 0.94, fresnel));

		float ew = clamp(erode_softness * 0.35, 0.025, 0.08);
		float dissolve_thr = smoothstep(0.62, 1.0, progress);
		float dissolve_mask = smoothstep(dissolve_thr - ew, dissolve_thr + ew, plasma + fresnel * 0.42);

		float base_shell = mix(0.14, 0.96, fresnel) + hex_val * 0.92 + sweep_pulse * hex_grid_strength * 0.38 + shock_band * 0.36;
		alpha_out = clamp(base_shell * dissolve_mask, 0.0, 1.0);
		core_mix = clamp(smoothstep(0.48, 0.85, fresnel) * 0.85 + cel_rim * 0.35 + hex_val * 0.88 + sweep_pulse * 0.45 + shock_band * 0.55, 0.0, 1.0);
		ink_mix = (1.0 - fresnel) * (1.0 - hex_val) * 0.45;
	} else if (vfx_mode == 2) {
		// Mode 2: Helical arcane beam + stepped-voltage jagged lightning core
		float along = clamp(UV.x, 0.0, 1.0);
		float signed_across = UV.y * 2.0 - 1.0;
		float across = abs(signed_across);

		// Piecewise-linear stepped voltage displacement
		float frame_step = floor(t * 20.0);
		float seg_x = along * max(8.0, noise_scale * 2.0);
		float seg_i = floor(seg_x);
		float j0 = (hash11(seg_i * 1.73 + frame_step * 7.31) - 0.5) * 0.42;
		float j1 = (hash11((seg_i + 1.0) * 1.73 + frame_step * 7.31) - 0.5) * 0.42;
		float jag_env = smoothstep(0.0, 0.10, along) * (1.0 - smoothstep(0.90, 1.0, along));
		float bolt_y = mix(j0, j1, fract(seg_x)) * jag_env;

		float d_bolt = abs(signed_across - bolt_y);
		float core_spine = 1.0 - smoothstep(0.09, 0.15, d_bolt);
		float outer_halo = 1.0 - smoothstep(0.36, 0.58, d_bolt);

		// Counter-rotating helical ribbons wrapping the core
		float h1 = 1.0 - smoothstep(0.06, 0.11, abs(signed_across - sin(along * 12.0 - t * scroll_speed * 0.95) * 0.55));
		float h2 = 1.0 - smoothstep(0.05, 0.10, abs(signed_across - sin(along * 10.0 + t * scroll_speed * 0.72 + 1.57) * 0.48));
		float helices = max(h1, h2 * 0.85);

		float end_taper = smoothstep(0.0, 0.05, along) * (1.0 - smoothstep(0.91, 1.0, along));
		float flicker = 0.82 + 0.18 * step(0.30, hash11(frame_step * 3.1 + 0.5));
		float erode = 1.0 - smoothstep(0.62, 1.0, progress);

		alpha_out = clamp((outer_halo * 0.72 + core_spine + helices * 0.90) * end_taper * flicker * (0.30 + 0.70 * erode), 0.0, 1.0);
		core_mix = clamp(core_spine + helices * 0.62, 0.0, 1.0);
		ink_mix = (1.0 - core_spine) * (1.0 - helices) * smoothstep(0.42, 0.60, across) * 0.40;
	} else if (vfx_mode == 3) {
		// Mode 3: Crisp SDF rotating magic circle (triple rings, micro-glyph ticks, dual inscribed hexagram)
		vec2 p = UV * 2.0 - 1.0;
		float r = length(p);
		if (r > 1.02) {
			discard;
		}
		vec2 p_out = rot2(p, t * spin_speed * 0.65);
		vec2 p_in = rot2(p, -t * spin_speed * 1.05);
		float ang_o = atan(p_out.y, p_out.x);

		float outer_ring = sd_line_band(r, 0.92, 0.024);
		float mid_ring = sd_line_band(r, 0.76, 0.018);
		float inner_ring = sd_line_band(r, 0.26, 0.018);

		float spokes = smoothstep(0.86, 0.93, cos(ang_o * floor(rune_spokes * 2.0 + 0.5))) * step(0.77, r) * step(r, 0.91);
		float dash_glyph = step(0.28, fract((ang_o + PI_VAL) / TAU_VAL * floor(rune_spokes * 2.0 + 0.5))) * sd_line_band(r, 0.66, 0.022);

		float tri_a = 1.0 - smoothstep(0.012, 0.025, abs(sd_equilateral_triangle(p_in, 0.52)));
		float tri_b = 1.0 - smoothstep(0.012, 0.025, abs(sd_equilateral_triangle(rot2(p_in, PI_VAL), 0.52)));
		float hexagram = max(tri_a, tri_b);

		float sigil_sdf = clamp(outer_ring + mid_ring + inner_ring + spokes * 0.88 + dash_glyph * 0.85 + hexagram * 0.95, 0.0, 1.0);
		float edge_fade = 1.0 - smoothstep(0.96, 1.02, r);
		float dissolve = 1.0 - smoothstep(0.72, 1.0, progress);

		alpha_out = clamp(sigil_sdf * edge_fade * dissolve, 0.0, 1.0);
		core_mix = clamp(outer_ring * 0.90 + hexagram * 0.92 + inner_ring * 0.85 + spokes * 0.65, 0.0, 1.0);
	} else {
		// Mode 4: Fluted rising rune-light shaft (never a solid white tube)
		float wrap_u = UV.x;
		float height_v = clamp(UV.y, 0.0, 1.0);

		float ndv = abs(dot(normalize(NORMAL), normalize(VIEW)));
		float rim = pow(max(1.0 - ndv, 1e-4), max(1.2, fresnel_power * 0.78));

		float flutes = pow(max(0.5 + 0.5 * cos((wrap_u * rune_spokes + t * spin_speed * 0.18) * TAU_VAL), 1e-4), 3.0);
		float helix_a = smoothstep(0.84, 0.95, sin((wrap_u * 3.0 + height_v * 2.2 - t * scroll_speed * 0.36) * TAU_VAL));
		float helix_b = smoothstep(0.86, 0.96, sin((wrap_u * 2.0 - height_v * 1.8 + t * spin_speed * 0.30) * TAU_VAL));
		float ribs = max(helix_a, helix_b * 0.8);

		float rune_tick = step(0.78, sin(height_v * 34.0 - t * scroll_speed * 1.4)) * flutes;
		float cap_fade = smoothstep(0.0, 0.14, height_v) * (1.0 - smoothstep(0.76, 1.0, height_v));
		float radial_fade = smoothstep(0.06, 0.48, ndv);

		float pillar_alpha = (flutes * 0.55 + ribs * 0.92 + rune_tick * 0.45 + rim * 0.42) * radial_fade * cap_fade;
		alpha_out = clamp(pillar_alpha, 0.0, 1.0);
		core_mix = clamp(ribs * 0.88 + rune_tick * 0.72 + flutes * 0.40, 0.0, 1.0);
	}

	// Optional gentle depth-soft intersection against opaque scene geometry
	float depth_fade = 1.0;
	if (depth_softness > 0.005) {
		float raw_depth = texture(depth_texture, SCREEN_UV).r;
		vec4 view_pos = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, raw_depth, 1.0);
		float safe_w = abs(view_pos.w) < 1e-6 ? 1e-6 : view_pos.w;
		view_pos.xyz /= safe_w;
		float scene_depth = -view_pos.z;
		float frag_depth = -VERTEX.z;
		depth_fade = smoothstep(0.0, depth_softness, scene_depth - frag_depth);
	}

	vec3 ink_col = outer_color.rgb * 0.16;
	vec3 final_rgb = mix(outer_color.rgb, core_color.rgb, clamp(core_mix, 0.0, 1.0));
	final_rgb = mix(final_rgb, ink_col, clamp(ink_mix, 0.0, 0.9));
	float tier_alpha_cap = (vfx_tier <= 1) ? 0.38 : 1.0;
	float tier_energy_scale = (vfx_tier <= 1) ? 0.42 : ((vfx_tier >= 3) ? 1.18 : 1.0);
	float final_alpha = clamp(alpha_out * mix(outer_color.a, core_color.a, core_mix) * life_fade * depth_fade, 0.0, tier_alpha_cap);
	if (final_alpha <= 0.003) {
		discard;
	}

	float glow_factor = mix(0.62 + 0.58 * core_mix, 0.15, clamp(ink_mix, 0.0, 1.0));
	ALBEDO = final_rgb;
	EMISSION = final_rgb * min(emission_energy * tier_energy_scale, (vfx_tier <= 1) ? 0.85 : 14.0) * glow_factor;
	ALPHA = final_alpha;
}

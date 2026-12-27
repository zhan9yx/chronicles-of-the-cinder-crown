shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded;

// Wave C3: Pure Procedural 3D Combat & Elemental Spell VFX Spatial Shader (Godot 4.7 Forward+)
// Zero external textures required. Supports 5 procedural rendering modes:
//   0 = UV-eroding weapon slash ribbons / heavy cleave / vertical slam / dual-flurry X
//   1 = Fresnel energy orbs / hexagonal parry dome / expanding shockwave nova dome
//   2 = Scrolling jagged lightning / arcane beam / piercing thrust lance / arrow & bolt streaks
//   3 = Rotating ground rune sigils / shockwave crater rings / surface hazard & consecration zones
//   4 = Vertical sky-to-ground elemental pillars / expanding elemental breath cones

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

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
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

float hex_edge_mask(vec2 p) {
	vec2 r = vec2(1.0, 1.7320508);
	vec2 h = r * 0.5;
	vec2 a = mod(p, r) - h;
	vec2 b = mod(p - h, r) - h;
	vec2 gv = dot(a, a) < dot(b, b) ? a : b;
	float edge_dist = max(abs(gv.x), dot(abs(gv), normalize(r)));
	return smoothstep(0.41, 0.49, edge_dist);
}

void fragment() {
	float t = u_local_time + time_offset;
	float life_fade = clamp(fade_alpha, 0.0, 1.0);
	float alpha_out = 0.0;
	float core_mix = 0.0;

	if (vfx_mode == 0) {
		// Mode 0: UV-eroding weapon slash ribbon (UV.x = sweep tail->tip, UV.y = inner->outer blade edge)
		float sweep_u = clamp(UV.x, 0.0, 1.0);
		float radial_v = clamp(UV.y, 0.0, 1.0);

		float trail_noise = fbm3(vec2(sweep_u * noise_scale - t * scroll_speed * 0.65, radial_v * noise_scale * 0.7));
		// Leading head wipes in cleanly, trailing tail erodes dynamically with progress
		float head_gate = 1.0 - smoothstep(clamp(progress * 1.45 + 0.25, 0.25, 1.05), 1.08, sweep_u);
		float tail_cut = clamp(progress * 1.15 - 0.12, 0.0, 1.05);
		float tail_erode = smoothstep(tail_cut - erode_softness, tail_cut + erode_softness, sweep_u + (trail_noise - 0.5) * 0.26);

		// Sharp outer blade edge with softer inner wake fade
		float inner_fade = smoothstep(0.0, 0.34, radial_v);
		float outer_fade = 1.0 - smoothstep(0.92, 1.0, radial_v);
		float tip_taper = smoothstep(0.0, 0.12, sweep_u) * (1.0 - smoothstep(0.88, 1.0, sweep_u));

		float blade_streak = pow(smoothstep(0.52, 0.94, radial_v), 1.6);
		float lead_hot = smoothstep(0.45, 0.96, sweep_u) * blade_streak;
		float streaks = 0.72 + 0.28 * value_noise(vec2(sweep_u * 14.0 - t * scroll_speed, radial_v * 6.0));

		alpha_out = head_gate * tail_erode * inner_fade * outer_fade * tip_taper * streaks;
		core_mix = clamp(blade_streak * 0.68 + lead_hot * 0.55 + (trail_noise - 0.5) * 0.25, 0.0, 1.0);
	} else if (vfx_mode == 1) {
		// Mode 1: Fresnel energy orb, hexagonal parry dome, or expanding shockwave nova dome
		float ndv = abs(dot(normalize(NORMAL), normalize(VIEW)));
		float fresnel = pow(clamp(1.0 - ndv, 0.0, 1.0), fresnel_power);

		vec2 flow_uv = UV * noise_scale + vec2(t * scroll_speed * 0.22, -t * scroll_speed * 0.16);
		float plasma = fbm3(flow_uv);
		float hex_val = 0.0;
		if (hex_grid_strength > 0.01) {
			float hex_lines = hex_edge_mask(UV * vec2(12.0, 8.0) + vec2(t * 0.35, 0.0));
			float pulse = 0.65 + 0.35 * sin(t * 9.0 + UV.y * 12.0);
			hex_val = hex_lines * hex_grid_strength * pulse;
		}

		// Dissolve smoothly at end of lifetime using procedural plasma threshold
		float dissolve_thr = smoothstep(0.62, 1.0, progress);
		float dissolve_mask = smoothstep(dissolve_thr - erode_softness, dissolve_thr + erode_softness, plasma + fresnel * 0.35);

		float base_shell = mix(0.24, 0.95, fresnel) + plasma * 0.28 + hex_val * 0.85;
		alpha_out = clamp(base_shell * dissolve_mask, 0.0, 1.0);
		core_mix = clamp(fresnel * 0.75 + hex_val * 0.8 + (1.0 - ndv) * 0.25 + (plasma - 0.45) * 0.35, 0.0, 1.0);
	} else if (vfx_mode == 2) {
		// Mode 2: Scrolling jagged lightning chain, elemental beam, thrust lance, or projectile streak
		float along = clamp(UV.x, 0.0, 1.0);
		float across = abs(UV.y * 2.0 - 1.0);

		float jag = (value_noise(vec2(along * noise_scale * 2.4 - t * scroll_speed * 2.1, t * 7.5)) - 0.5) * 0.36;
		float jag_envelope = smoothstep(0.0, 0.12, along) * (1.0 - smoothstep(0.88, 1.0, along));
		float shifted_across = clamp(across + jag * jag_envelope, 0.0, 1.0);
		float core_spine = exp(-shifted_across * shifted_across * 10.5);
		float outer_halo = pow(clamp(1.0 - across, 0.0, 1.0), 1.45);

		float flow_bands = 0.65 + 0.35 * fbm3(vec2(along * noise_scale - t * scroll_speed * 1.4, UV.y * 4.0));
		float end_taper = smoothstep(0.0, 0.06, along) * (1.0 - smoothstep(0.90, 1.0, along));
		float flicker = 0.82 + 0.18 * sin(t * 38.0 + along * 19.0);

		float erode = 1.0 - smoothstep(0.55, 1.0, progress);
		alpha_out = clamp((outer_halo * 0.72 + core_spine * 0.95) * flow_bands * end_taper * flicker * (0.35 + 0.65 * erode), 0.0, 1.0);
		core_mix = clamp(core_spine * 1.15 + (flow_bands - 0.65) * 0.45, 0.0, 1.0);
	} else if (vfx_mode == 3) {
		// Mode 3: Rotating ground rune sigil, crater shockwave ring, or surface hazard zone
		vec2 p = UV * 2.0 - 1.0;
		float r = length(p);
		if (r > 1.02) {
			discard;
		}
		float angle = atan(p.y, p.x);
		float rot_outer = angle + t * spin_speed;
		float rot_inner = angle - t * spin_speed * 1.45;

		float outer_ring = exp(-pow((r - 0.86) / 0.065, 2.0));
		float mid_ring = exp(-pow((r - 0.60) / 0.045, 2.0));
		float inner_ring = exp(-pow((r - 0.30) / 0.04, 2.0));

		// Geometric star/glyph ticks purely from polar harmonics
		float spoke_wave = pow(0.5 + 0.5 * cos(rot_outer * rune_spokes), 6.0);
		float glyph_band = smoothstep(0.62, 0.68, r) * (1.0 - smoothstep(0.80, 0.85, r));
		float glyph_ticks = spoke_wave * glyph_band * 1.15;

		float inner_star = pow(0.5 + 0.5 * cos(rot_inner * max(3.0, rune_spokes * 0.5)), 8.0);
		float star_band = smoothstep(0.28, 0.34, r) * (1.0 - smoothstep(0.56, 0.60, r));
		float star_lines = inner_star * star_band * 0.85;

		// Expanding radial shock pulse & misty surface turbulence
		float swirl_noise = fbm3(vec2(cos(rot_inner) * 2.5 + r * 3.0, sin(rot_inner) * 2.5 - t * 0.9));
		float fill_aura = (1.0 - smoothstep(0.15, 0.96, r)) * swirl_noise * 0.42;

		float sigil_energy = outer_ring * 1.1 + mid_ring * 0.78 + inner_ring * 0.65 + glyph_ticks + star_lines + fill_aura;
		float edge_fade = 1.0 - smoothstep(0.92, 1.0, r);
		alpha_out = clamp(sigil_energy * edge_fade, 0.0, 1.0);
		core_mix = clamp(outer_ring * 0.85 + glyph_ticks * 0.9 + inner_ring * 0.7 + star_lines * 0.6, 0.0, 1.0);
	} else {
		// Mode 4: Vertical sky-to-ground elemental pillar or expanding elemental cone
		float wrap_u = UV.x;
		float height_v = clamp(UV.y, 0.0, 1.0);

		float ndv = abs(dot(normalize(NORMAL), normalize(VIEW)));
		float rim = pow(clamp(1.0 - ndv, 0.0, 1.0), max(1.0, fresnel_power * 0.75));

		// Helical twisting striations ascending/descending along the shaft
		vec2 helix_uv = vec2(wrap_u * noise_scale + height_v * 1.8 - t * spin_speed * 0.28, height_v * noise_scale * 0.9 - t * scroll_speed * 0.65);
		float wisps = fbm3(helix_uv);
		float ribs = pow(0.5 + 0.5 * sin((wrap_u * rune_spokes + height_v * 2.5 - t * spin_speed * 0.5) * 6.2831853), 3.0);

		float cap_fade = smoothstep(0.0, 0.12, height_v) * (1.0 - smoothstep(0.84, 1.0, height_v));
		float body_core = smoothstep(0.15, 0.85, ndv) * 0.65;
		float pillar_alpha = (body_core + rim * 0.75 + ribs * 0.48) * (0.45 + 0.65 * wisps) * cap_fade;

		alpha_out = clamp(pillar_alpha, 0.0, 1.0);
		core_mix = clamp(body_core * 0.9 + ribs * 0.65 + rim * 0.45, 0.0, 1.0);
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

	vec3 final_rgb = mix(outer_color.rgb, core_color.rgb, clamp(core_mix, 0.0, 1.0));
	float final_alpha = clamp(alpha_out * mix(outer_color.a, core_color.a, core_mix) * life_fade * depth_fade, 0.0, 1.0);
	if (final_alpha <= 0.003) {
		discard;
	}

	ALBEDO = final_rgb;
	EMISSION = final_rgb * emission_energy * (0.65 + 0.55 * core_mix);
	ALPHA = final_alpha;
}

shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded;

// Track 14: High-contrast anime-fantasy & Teardown cel-shaded volumetric VFX shader (Godot 4.7 Forward+).
// Zero depth-texture sampling overhead; driven strictly by hitstop-scaled u_local_time.
// u_volume_kind:
//   0 = Layered Turbulent Voxel Flame (incandescent white-gold base -> vermilion mid -> dark singed charcoal tips)
//   1 = Teardown Billowing Charcoal-Amber Smoke (dense charcoal cel-billows + cooling internal amber subsurface scatter)
//   2 = Sculpted Translucent Hydro Wave (deep cerulean shadow -> turquoise caustic veins -> crisp white foam lip)
//   3 = Stylized Ground Dust / Earth Plume (warm umber shadow -> dusty ochre mid -> sunlit sand rim)
//   4 = Obsidian Shadow Rift Void (pitch-black #06010c obsidian core + electric-violet fracture veins + abyss rim)
//   5 = Faceted Crystalline Ice / Basalt / Arcane Crystal (quantized facet specular + deep interior + glowing seam cracks)
//   6 = Faceted Translucent Hexagonal / Runic Barrier Dome (Fresnel cathedral sheen + SDF hex lattice + impact wave)
//   7 = Cathedral Light Pillar / Vertical Rune Shaft (fluted vertical shafts + ascending helical light ribbons)
//   8 = Bubbling Acidic Poison Cloud / Venom Glob (toxic plum-obsidian #180a24 -> emerald #22c55e -> lime #bef264 bubbles)
//   9 = Pearlescent Spider-Silk Cocoon / Strand Cluster (translucent pearl-ivory #eef2f6 + silk striations + lavender Fresnel)

uniform float u_local_time = 0.0;
uniform int u_volume_kind = 0;

uniform vec4 u_shadow_color : source_color = vec4(0.10, 0.04, 0.06, 0.96);
uniform vec4 u_mid_color : source_color = vec4(0.96, 0.36, 0.06, 0.96);
uniform vec4 u_rim_color : source_color = vec4(1.0, 0.92, 0.42, 1.0);
uniform float u_emission_energy : hint_range(0.0, 10.0) = 2.4;
uniform float u_progress : hint_range(0.0, 1.0) = 0.0;
uniform float u_fade_alpha : hint_range(0.0, 1.0) = 1.0;

uniform float u_noise_scale : hint_range(1.0, 18.0) = 5.5;
uniform float u_scroll_speed : hint_range(-12.0, 12.0) = 3.8;
uniform vec3 u_light_dir = vec3(0.45, 0.80, 0.38);

uniform vec4 u_internal_glow_color : source_color = vec4(1.0, 0.45, 0.08, 1.0);
uniform float u_internal_glow_strength : hint_range(0.0, 3.0) = 0.0;
uniform float u_hex_scale : hint_range(0.0, 24.0) = 0.0;

const float TAU_VAL = 6.28318530;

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

float value_noise(vec2 uv) {
	vec2 i = floor(uv);
	vec2 f = fract(uv);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(
		mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
		mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
		u.y
	);
}

float fbm3(vec2 p) {
	float v = 0.56 * value_noise(p);
	v += 0.29 * value_noise(p * 2.13 + vec2(11.7, 5.3));
	v += 0.15 * value_noise(p * 4.21 - vec2(4.1, 9.8));
	return v;
}

// Voronoi edge distance (returns 0 at cell seam ridges, > 0 inside cells) for cracks, caustics & facets.
float voronoi_seam(vec2 x) {
	vec2 n = floor(x);
	vec2 f = fract(x);
	float d1 = 8.0;
	float d2 = 8.0;
	for (int j = -1; j <= 1; j++) {
		for (int i = -1; i <= 1; i++) {
			vec2 g = vec2(float(i), float(j));
			vec2 o = hash22(n + g);
			vec2 r = g + o - f;
			float d = dot(r, r);
			if (d < d1) {
				d2 = d1;
				d1 = d;
			} else if (d < d2) {
				d2 = d;
			}
		}
	}
	return sqrt(d2) - sqrt(d1);
}

float hex_edge_mask(vec2 p) {
	vec2 r = vec2(1.0, 1.7320508);
	vec2 h = r * 0.5;
	vec2 a = mod(p, r) - h;
	vec2 b = mod(p - h, r) - h;
	vec2 gv = dot(a, a) < dot(b, b) ? a : b;
	float edge_d = max(abs(gv.x), dot(abs(gv), normalize(r)));
	return smoothstep(0.415, 0.465, edge_d);
}

void fragment() {
	vec3 n = normalize(NORMAL);
	vec3 v_dir = normalize(VIEW);
	vec3 l_dir = normalize(u_light_dir);
	float ndl = dot(n, l_dir) * 0.5 + 0.5;
	float ndv = abs(dot(n, v_dir));
	float fresnel = pow(clamp(1.0 - ndv, 0.0, 1.0), 2.2);
	float t = u_local_time;

	vec2 flow_uv = UV * u_noise_scale + vec2(t * 0.24, -t * u_scroll_speed * 0.42);
	float n_val = fbm3(flow_uv);
	float n_warp = fbm3(flow_uv * 1.45 + vec2(n_val * 1.15, -n_val * 0.85));

	// 3-band crisp cel shading baseline
	float shade_metric = clamp(ndl * 0.68 + n_warp * 0.36, 0.0, 1.0);
	float band_mid = smoothstep(0.36, 0.41, shade_metric);
	float band_hi = smoothstep(0.72, 0.77, shade_metric);
	float rim_snap = smoothstep(0.52, 0.59, fresnel);

	float erode_thr = clamp(smoothstep(0.46, 1.0, u_progress) * 1.05, 0.0, 1.05);
	float cutout = smoothstep(erode_thr - 0.035, erode_thr + 0.035, n_warp + 0.22);

	vec3 col = mix(u_shadow_color.rgb, u_mid_color.rgb, band_mid);
	vec3 emission_rgb = vec3(0.0);
	float alpha_shape = cutout;
	float alpha_mul = mix(u_shadow_color.a, u_mid_color.a, band_mid);

	if (u_volume_kind == 0) {
		// 0 = Layered Turbulent Voxel Flame: white-gold hot base/core -> vermilion mid -> singed charcoal tips
		float flame_h = clamp(UV.y, 0.0, 1.0);
		float tongue_field = (1.0 - flame_h * 0.72) + (n_warp - 0.46) * 0.68;
		alpha_shape = smoothstep(erode_thr - 0.035, erode_thr + 0.035, tongue_field);

		// Temperature decreases toward upper tips and outer flickering edges
		float heat = clamp((1.0 - flame_h * 0.82) * 0.65 + ndv * 0.30 + (n_warp - 0.35) * 0.45, 0.0, 1.0);
		float tip_char = 1.0 - smoothstep(0.24, 0.36, heat);
		float mid_fire = smoothstep(0.26, 0.38, heat);
		float hot_core = smoothstep(0.68, 0.78, heat);

		vec3 charcoal = min(u_shadow_color.rgb, vec3(0.14, 0.06, 0.05));
		col = mix(charcoal, u_mid_color.rgb, mid_fire);
		col = mix(col, u_rim_color.rgb, max(hot_core, rim_snap * 0.42 * mid_fire));
		// Keep singed charcoal tips dark so flame never blows out to flat white
		float fire_glow = clamp((mid_fire * 0.52 + hot_core * 0.85) * (1.0 - tip_char * 0.88), 0.0, 1.25);
		emission_rgb = col * u_emission_energy * fire_glow;
	} else if (u_volume_kind == 1) {
		// 1 = Teardown Billowing Charcoal-Amber Smoke with cooling internal subsurface glow
		float puff_seam = voronoi_seam(flow_uv * 0.85);
		float billow = clamp(ndl * 0.64 + smoothstep(0.08, 0.42, puff_seam) * 0.28 + n_val * 0.18, 0.0, 1.0);
		float b_mid = smoothstep(0.38, 0.44, billow);
		float b_hi = smoothstep(0.74, 0.80, billow);

		col = mix(u_shadow_color.rgb, u_mid_color.rgb, b_mid);
		col = mix(col, u_rim_color.rgb, rim_snap * 0.35 + b_hi * 0.24);

		// Internal glowing amber subsurface scatter peeking through billowing crevices, cooling over u_progress
		float cool_factor = 1.0 - smoothstep(0.10, 0.86, u_progress);
		float crevice_mask = (1.0 - smoothstep(0.04, 0.24, puff_seam)) * (0.45 + 0.55 * (1.0 - UV.y)) * (0.45 + 0.55 * ndv);
		float scatter = clamp(crevice_mask * u_internal_glow_strength * cool_factor, 0.0, 1.6);
		col = mix(col, u_internal_glow_color.rgb, clamp(scatter * 0.55, 0.0, 0.85));
		emission_rgb = u_internal_glow_color.rgb * scatter * max(1.0, u_emission_energy * 0.72) + col * rim_snap * 0.08 * u_emission_energy;
	} else if (u_volume_kind == 2) {
		// 2 = Sculpted Translucent Hydro Wave: deep cerulean -> turquoise caustics -> crisp white foam lip
		float caustic_seam = voronoi_seam(flow_uv * 1.45 + vec2(0.0, -t * 0.65));
		float caustics = 1.0 - smoothstep(0.03, 0.11, caustic_seam);
		float crest = smoothstep(0.75, 0.82, UV.y + (n_warp - 0.5) * 0.20);
		float foam_web = caustics * smoothstep(0.28, 0.85, UV.y);

		col = mix(u_shadow_color.rgb, u_mid_color.rgb, clamp(band_mid + caustics * 0.45, 0.0, 1.0));
		col = mix(col, u_rim_color.rgb, clamp(max(crest, max(foam_web * 0.82, rim_snap * 0.72)), 0.0, 1.0));

		// Translucent body in troughs, crisp opaque foam crest and Fresnel rim
		alpha_mul = clamp(mix(0.62, 0.96, max(crest, max(rim_snap * 0.75, caustics * 0.45))), 0.0, 1.0);
		emission_rgb = col * u_emission_energy * clamp(crest * 0.80 + caustics * 0.45 + rim_snap * 0.52, 0.0, 1.05);
	} else if (u_volume_kind == 3) {
		// 3 = Stylized Ground Dust / Earth Plume: warm umber -> dusty ochre -> sunlit sand rim
		float puff = smoothstep(0.06, 0.38, voronoi_seam(flow_uv * 0.95));
		float dust_shade = clamp(ndl * 0.66 + puff * 0.24 + n_val * 0.16, 0.0, 1.0);
		float d_mid = smoothstep(0.36, 0.42, dust_shade);
		float d_hi = smoothstep(0.72, 0.78, dust_shade);
		col = mix(u_shadow_color.rgb, u_mid_color.rgb, d_mid);
		col = mix(col, u_rim_color.rgb, rim_snap * 0.52 + d_hi * 0.34);
		emission_rgb = col * (rim_snap * 0.10 * u_emission_energy);
	} else if (u_volume_kind == 4) {
		// 4 = Obsidian Shadow Rift Void: true pitch-black #06010c core + electric-violet fracture veins + razor abyss rim
		float rift_seam = voronoi_seam(flow_uv * 1.35 + vec2(n_val * 0.9, -n_val * 0.7));
		float veins = (1.0 - smoothstep(0.025, 0.085, rift_seam)) * smoothstep(0.15, 0.85, n_warp);
		vec3 obsidian = vec3(0.024, 0.004, 0.047);

		col = mix(obsidian, u_mid_color.rgb, veins * 0.75);
		col = mix(col, u_rim_color.rgb, max(rim_snap, veins * 0.65));
		// Core remains truly dark obsidian; only fracture veins and razor Fresnel rim emit
		emission_rgb = mix(u_mid_color.rgb, u_rim_color.rgb, rim_snap) * u_emission_energy * clamp(rim_snap * 1.45 + veins * 1.15, 0.0, 1.7);
		alpha_mul = clamp(max(0.95, rim_snap), 0.0, 1.0);
	} else if (u_volume_kind == 5) {
		// 5 = Faceted Crystalline Ice / Basalt / Arcane Crystal: deep interior + quantized facet glints + glowing seam cracks
		float crystal_seam = voronoi_seam(UV * max(u_noise_scale * 0.95, 3.5));
		float cracks = 1.0 - smoothstep(0.02, 0.07, crystal_seam);
		// Quantized facet specular highlights
		vec3 half_v = normalize(l_dir + v_dir);
		float spec = pow(max(dot(n, half_v), 0.0), 14.0);
		float facet_glint = step(0.46, spec + (n_val - 0.5) * 0.25);

		col = mix(u_shadow_color.rgb, u_mid_color.rgb, band_mid * 0.85);
		col = mix(col, u_rim_color.rgb, clamp(max(cracks * 0.85, max(facet_glint * 0.78, rim_snap * 0.85)), 0.0, 1.0));
		// Keep interior rich and never blown out to flat white
		vec3 crack_glow = (u_internal_glow_strength > 0.05) ? u_internal_glow_color.rgb * u_internal_glow_strength : u_rim_color.rgb;
		emission_rgb = crack_glow * cracks * u_emission_energy * 0.72 + u_rim_color.rgb * (rim_snap * 0.68 + facet_glint * 0.42) * u_emission_energy * 0.55;
		alpha_shape = smoothstep(erode_thr - 0.04, erode_thr + 0.04, n_val + 0.35);
	} else if (u_volume_kind == 6) {
		// 6 = Faceted Translucent Hexagonal / Runic Barrier Dome
		float h_scale = (u_hex_scale > 0.01) ? u_hex_scale : 10.0;
		float hex_lines = hex_edge_mask(UV * vec2(h_scale, h_scale * 0.62) + vec2(t * 0.22, -t * 0.10));
		float impact_wave = smoothstep(0.82, 0.96, cos(UV.y * 14.0 - t * 8.0 + n_val * 2.2));
		float dissolve_dome = smoothstep(erode_thr - 0.04, erode_thr + 0.04, n_val + fresnel * 0.45 + 0.22);

		col = mix(u_shadow_color.rgb, u_mid_color.rgb, clamp(fresnel * 0.75 + hex_lines * 0.65, 0.0, 1.0));
		col = mix(col, u_rim_color.rgb, clamp(rim_snap * 0.90 + hex_lines * 0.55 + impact_wave * 0.75, 0.0, 1.0));

		float dome_shell = clamp(0.14 + fresnel * 0.72 + hex_lines * 0.68 + impact_wave * 0.45, 0.0, 1.0);
		alpha_shape = dome_shell * dissolve_dome;
		alpha_mul = clamp(mix(0.45, 0.96, max(fresnel, hex_lines)), 0.0, 1.0);
		emission_rgb = col * u_emission_energy * clamp(fresnel * 0.85 + hex_lines * 0.75 + impact_wave * 0.65, 0.0, 1.35);
	} else if (u_volume_kind == 7) {
		// 7 = Cathedral Light Pillar / Vertical Rune Shaft (fluted shafts + ascending helical ribbons, never solid white)
		float u = UV.x;
		float v = clamp(UV.y, 0.0, 1.0);
		float flutes = pow(0.5 + 0.5 * cos(u * TAU_VAL * 8.0 + t * u_scroll_speed * 0.25), 3.0);
		float helix_a = smoothstep(0.84, 0.95, sin((u * 3.0 + v * 2.2 - t * u_scroll_speed * 0.45) * TAU_VAL));
		float helix_b = smoothstep(0.86, 0.96, sin((u * 2.0 - v * 1.8 + t * u_scroll_speed * 0.35) * TAU_VAL));
		float helicals = max(helix_a, helix_b * 0.8);

		float v_fade = smoothstep(0.0, 0.14, v) * (1.0 - smoothstep(0.74, 1.0, v));
		float radial_falloff = smoothstep(0.06, 0.52, ndv);
		float pillar_life = 1.0 - smoothstep(0.68, 1.0, u_progress);

		float shaft_density = clamp((flutes * 0.58 + helicals * 0.92 + fresnel * 0.35) * radial_falloff * v_fade * pillar_life, 0.0, 1.0);
		col = mix(u_shadow_color.rgb, u_mid_color.rgb, clamp(flutes * 0.80 + n_val * 0.25, 0.0, 1.0));
		col = mix(col, u_rim_color.rgb, clamp(helicals * 0.88 + flutes * 0.45, 0.0, 1.0));

		alpha_shape = shaft_density;
		alpha_mul = clamp(mix(0.42, 0.92, helicals), 0.0, 1.0);
		emission_rgb = col * u_emission_energy * clamp(0.45 + helicals * 0.75 + flutes * 0.35, 0.0, 1.35);
	} else if (u_volume_kind == 8) {
		// 8 = Bubbling Acidic Poison Cloud / Venom Glob
		vec2 bubble_uv = UV * max(u_noise_scale * 1.1, 4.5) + vec2(sin(t * 0.7) * 0.22, -t * max(abs(u_scroll_speed), 1.8) * 0.48);
		float bubble_seam = voronoi_seam(bubble_uv);
		float bubble_pockets = 1.0 - smoothstep(0.04, 0.16, bubble_seam);
		float bubble_domes = smoothstep(0.18, 0.48, bubble_seam);

		// Rising animated caustic bubble pops
		vec2 pop_grid = bubble_uv * 1.35;
		vec2 pid = floor(pop_grid);
		vec2 pf = fract(pop_grid) - 0.5;
		float ph = hash21(pid + vec2(5.1, 13.7));
		float p_phase = fract(t * 1.45 + ph * 4.7);
		float p_rad = mix(0.08, 0.36, p_phase);
		float pop_ring = (1.0 - smoothstep(0.03, 0.08, abs(length(pf) - p_rad))) * (1.0 - smoothstep(0.75, 1.0, p_phase)) * step(0.38, ph);

		vec3 plum_shadow = vec3(0.094, 0.039, 0.141);
		vec3 emerald_mid = vec3(0.133, 0.773, 0.369);
		vec3 lime_rim = vec3(0.745, 0.949, 0.392);

		float acid_cel = smoothstep(0.32, 0.42, ndl * 0.55 + bubble_domes * 0.35 + n_warp * 0.22);
		float pocket_glow = clamp(bubble_pockets * 0.78 + pop_ring + rim_snap * 0.90, 0.0, 1.0);

		col = mix(plum_shadow, emerald_mid, acid_cel);
		col = mix(col, lime_rim, pocket_glow);
		alpha_shape = smoothstep(erode_thr - 0.04, erode_thr + 0.04, n_warp + bubble_domes * 0.28 + 0.18);
		alpha_mul = clamp(mix(0.84, 0.98, max(acid_cel, rim_snap)), 0.0, 1.0);
		emission_rgb = mix(emerald_mid, lime_rim, pocket_glow) * max(0.85, u_emission_energy * 0.62) * clamp(acid_cel * 0.28 + pocket_glow * 0.95, 0.0, 1.35);
	} else {
		// 9 = Pearlescent Spider-Silk Cocoon / Strand Cluster
		vec2 silk_uv = UV * max(u_noise_scale * 1.4, 5.5);
		float warp_a = sin(silk_uv.x * 5.2 + silk_uv.y * 2.8 + n_val * 3.0);
		float warp_b = sin(silk_uv.x * 3.4 - silk_uv.y * 6.4 - n_val * 2.4);
		float fibers_a = smoothstep(0.52, 0.84, warp_a * 0.5 + 0.5);
		float fibers_b = smoothstep(0.56, 0.86, warp_b * 0.5 + 0.5);
		float woven_silk = clamp(max(fibers_a, fibers_b * 0.88), 0.0, 1.0);
		float fine_ridge = smoothstep(0.80, 0.94, max(warp_a, warp_b));

		vec3 slate_trough = vec3(0.68, 0.73, 0.82);
		vec3 pearl_ivory = vec3(0.933, 0.949, 0.965);
		vec3 lavender_sheen = vec3(0.82, 0.86, 0.98);

		col = mix(slate_trough, pearl_ivory, clamp(band_mid * 0.55 + woven_silk * 0.65, 0.0, 1.0));
		col = mix(col, lavender_sheen, clamp(fresnel * 0.72 + fine_ridge * 0.35, 0.0, 1.0));

		float cocoon_diss = smoothstep(erode_thr - 0.04, erode_thr + 0.04, woven_silk * 0.55 + n_val * 0.45 + 0.25);
		alpha_shape = cocoon_diss * clamp(0.42 + woven_silk * 0.52 + fresnel * 0.38, 0.0, 1.0);
		alpha_mul = clamp(mix(0.64, 0.94, max(woven_silk, fresnel)), 0.0, 1.0);
		// Restrained organic pearl luster (never blown-out white)
		emission_rgb = col * clamp(0.18 + fresnel * 0.42 + fine_ridge * 0.22, 0.0, 0.85) * min(max(u_emission_energy * 0.35, 0.55), 1.25);
	}

	float final_alpha = clamp(alpha_shape * alpha_mul * u_fade_alpha, 0.0, 1.0);
	if (final_alpha <= 0.01) {
		discard;
	}

	ALBEDO = col;
	EMISSION = emission_rgb;
	ALPHA = final_alpha;
}

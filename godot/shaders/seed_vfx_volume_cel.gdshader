shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded;

// Track 2A: 3-band quantized cel-shaded volumetric shader (Godot 4.7 Forward+).
// Dark ink/soot base + bright saturated mid + HDR rim highlights.
// u_volume_kind:
//   0 = stylized flame tongue (soot tip/base, orange mid, yellow-white core rim)
//   1 = dark smoke curl (charcoal base, slate mid, cool ash rim)
//   2 = cresting water wave (deep cerulean body, cyan mid, crisp white foam lip)
//   3 = stylized dust cloud (umber base, warm ochre mid, bright sand rim)
//   4 = ink-black Shadow void tendril (#0b0314 base, deep plum mid, electric-violet rim)
//   5 = sculpted cel crystal / stone / holy / nature facet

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

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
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

float fbm2(vec2 p) {
	float v = 0.58 * value_noise(p);
	v += 0.30 * value_noise(p * 2.13 + vec2(11.7, 5.3));
	v += 0.12 * value_noise(p * 4.21 - vec2(4.1, 9.8));
	return v;
}

void fragment() {
	vec3 n = normalize(NORMAL);
	vec3 v_dir = normalize(VIEW);
	vec3 l_dir = normalize(u_light_dir);
	float ndl = dot(n, l_dir) * 0.5 + 0.5;
	float ndv = abs(dot(n, v_dir));
	float fresnel = pow(clamp(1.0 - ndv, 0.0, 1.0), 2.1);

	vec2 flow_uv = UV * u_noise_scale + vec2(u_local_time * 0.25, -u_local_time * u_scroll_speed * 0.42);
	float n_val = fbm2(flow_uv);

	// 3-band quantized cel shading
	float shade_metric = clamp(ndl * 0.72 + n_val * 0.34, 0.0, 1.0);
	float band_mid = smoothstep(0.36, 0.40, shade_metric);
	float band_hi = smoothstep(0.72, 0.76, shade_metric);
	float rim_snap = smoothstep(0.54, 0.60, fresnel);

	float erode_thr = clamp(smoothstep(0.45, 1.0, u_progress) * 1.05, 0.0, 1.05);
	float cutout = smoothstep(erode_thr - 0.035, erode_thr + 0.035, n_val + 0.22);

	vec3 col = mix(u_shadow_color.rgb, u_mid_color.rgb, band_mid);
	float emissive_mask = 0.0;
	float alpha_shape = cutout;

	if (u_volume_kind == 0) {
		// Flame tongue: dark ember base, saturated vermilion mid, hot yellow rim/core
		float flame_h = clamp(UV.y, 0.0, 1.0);
		float tongue_cut = smoothstep(erode_thr - 0.035, erode_thr + 0.035, (1.0 - flame_h * 0.72) + (n_val - 0.45) * 0.65);
		alpha_shape = tongue_cut;
		float heat_band = smoothstep(0.32, 0.38, (1.0 - flame_h) * 0.75 + n_val * 0.35);
		col = mix(u_shadow_color.rgb, u_mid_color.rgb, heat_band);
		col = mix(col, u_rim_color.rgb, max(rim_snap * 0.85, band_hi * (1.0 - flame_h * 0.5)));
		emissive_mask = clamp(heat_band * 0.8 + rim_snap, 0.0, 1.4);
	} else if (u_volume_kind == 1 || u_volume_kind == 3) {
		// Smoke curl / dust cloud: strong dark matte cel base with subtle crisp rim
		col = mix(u_shadow_color.rgb, u_mid_color.rgb, band_mid);
		col = mix(col, u_rim_color.rgb, rim_snap * 0.55 + band_hi * 0.35);
		emissive_mask = rim_snap * 0.12;
	} else if (u_volume_kind == 2) {
		// Cresting water wave: deep cerulean body, bright cyan mid, crisp white foam lip at crest
		float crest = smoothstep(0.76 - 0.03, 0.80 + 0.03, UV.y + (n_val - 0.5) * 0.18);
		float foam_streak = smoothstep(0.62, 0.67, n_val) * smoothstep(0.35, 0.85, UV.y);
		col = mix(u_shadow_color.rgb, u_mid_color.rgb, band_mid);
		col = mix(col, u_rim_color.rgb, max(crest, max(foam_streak * 0.75, rim_snap * 0.65)));
		emissive_mask = clamp(crest * 0.85 + rim_snap * 0.45, 0.0, 1.0);
	} else if (u_volume_kind == 4) {
		// Ink-black Shadow void tendril: opaque obsidian-black interior, electric-violet razor rim
		col = mix(vec3(0.043, 0.012, 0.078), u_mid_color.rgb, band_mid * 0.42);
		col = mix(col, u_rim_color.rgb, rim_snap);
		emissive_mask = rim_snap * 1.45;
	} else {
		// Faceted ice / stone / holy / nature cel geometry
		col = mix(u_shadow_color.rgb, u_mid_color.rgb, band_mid);
		col = mix(col, u_rim_color.rgb, max(rim_snap * 0.90, band_hi * 0.70));
		emissive_mask = clamp(rim_snap * 0.95 + band_hi * 0.45, 0.0, 1.2);
	}

	float final_alpha = clamp(alpha_shape * mix(u_shadow_color.a, u_mid_color.a, band_mid) * u_fade_alpha, 0.0, 1.0);
	if (final_alpha <= 0.01) {
		discard;
	}

	ALBEDO = col;
	EMISSION = col * u_emission_energy * emissive_mask;
	ALPHA = final_alpha;
}

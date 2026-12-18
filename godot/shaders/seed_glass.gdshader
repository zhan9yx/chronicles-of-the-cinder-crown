shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back;

// Stained glass & crystal shader (M2 Wave 215B).
// Schlick Fresnel, Beer-Lambert tinted transmission, optional hint_screen_texture refraction
// on High/Ultra (quality_tier >= 2), and clean alpha-tinted fallback on Low/Medium.

uniform sampler2D screen_tex : hint_screen_texture, filter_linear_mipmap, repeat_disable;

uniform vec4 glass_tint : source_color = vec4(0.76, 0.88, 0.94, 1.0);
uniform vec4 absorption_color : source_color = vec4(0.18, 0.52, 0.68, 1.0);
uniform float thickness_m : hint_range(0.005, 2.0) = 0.08;
uniform float absorption_density : hint_range(0.0, 12.0) = 2.4;
uniform float ior : hint_range(1.0, 2.4) = 1.52;
uniform float roughness_val : hint_range(0.02, 0.85) = 0.06;
uniform float refraction_strength : hint_range(0.0, 0.12) = 0.028;
uniform float opacity_base : hint_range(0.05, 0.98) = 0.32;

uniform float wetness_01 : hint_range(0.0, 1.0) = 0.0;
uniform float frost_01 : hint_range(0.0, 1.0) = 0.0;
uniform float emissive_01 : hint_range(0.0, 4.0) = 0.0;
uniform vec4 emissive_color : source_color = vec4(0.95, 0.78, 0.40, 1.0);

// RTX 30-series runtime quality tier: 0=Low, 1=Medium, 2=High, 3=Ultra.
uniform int quality_tier : hint_range(0, 3) = 2;

void fragment() {
	vec3 n_view = normalize(NORMAL);
	vec3 v_view = normalize(VIEW);
	float ndotv = clamp(dot(n_view, v_view), 0.0, 1.0);

	// Schlick Fresnel derived from physical index of refraction.
	float safe_ior = max(ior, 1.0);
	float f0 = pow((safe_ior - 1.0) / (safe_ior + 1.0), 2.0);
	float fresnel = clamp(f0 + (1.0 - f0) * pow(1.0 - ndotv, 5.0), 0.0, 1.0);

	// Beer-Lambert exponential absorption along optical path through the pane/crystal.
	float path_len = clamp(thickness_m, 0.005, 2.0) / max(ndotv, 0.25);
	vec3 sigma = max(vec3(1.0) - absorption_color.rgb, vec3(0.02)) * max(absorption_density, 0.0);
	vec3 transmittance = exp(-sigma * path_len);

	float wet = clamp(wetness_01, 0.0, 1.0);
	float frost = clamp(frost_01, 0.0, 1.0);
	float effective_rough = clamp(mix(roughness_val, 0.03, wet) + frost * 0.42, 0.02, 0.92);

	vec3 tinted_surface = glass_tint.rgb * transmittance;
	vec3 emission_out = emissive_color.rgb * max(emissive_01, 0.0);

	if (quality_tier >= 2) {
		// High (2) and Ultra (3): screen-space refraction with Beer-Lambert tinting.
		vec2 refr_offset = n_view.xy * refraction_strength * (1.0 - frost * 0.55);
		vec2 uv_mid = clamp(SCREEN_UV - refr_offset, vec2(0.001), vec2(0.999));
		vec3 refr_bg = vec3(0.0);
		if (quality_tier >= 3) {
			// Ultra tier adds subtle chromatic dispersion across R/G/B taps.
			vec2 disp = refr_offset * 0.14;
			float r_ch = textureLod(screen_tex, clamp(uv_mid + disp, vec2(0.001), vec2(0.999)), effective_rough * 3.0).r;
			float g_ch = textureLod(screen_tex, uv_mid, effective_rough * 3.0).g;
			float b_ch = textureLod(screen_tex, clamp(uv_mid - disp, vec2(0.001), vec2(0.999)), effective_rough * 3.0).b;
			refr_bg = vec3(r_ch, g_ch, b_ch);
		} else {
			refr_bg = textureLod(screen_tex, uv_mid, effective_rough * 2.5).rgb;
		}
		vec3 transmitted = refr_bg * tinted_surface * (1.0 - fresnel);
		ALBEDO = mix(tinted_surface, vec3(0.94, 0.97, 1.0), fresnel * 0.65 + frost * 0.35);
		EMISSION = transmitted + emission_out;
		ALPHA = clamp(mix(0.84, 0.98, fresnel + frost * 0.25), 0.12, 1.0);
	} else {
		// Low (0) and Medium (1): clean alpha-tinted Beer-Lambert fallback without screen texture fetch.
		ALBEDO = mix(tinted_surface, vec3(0.92, 0.96, 1.0), fresnel * 0.55 + frost * 0.38);
		EMISSION = emission_out;
		ALPHA = clamp(opacity_base + fresnel * (1.0 - opacity_base) + frost * 0.25, 0.08, 0.96);
	}

	ROUGHNESS = effective_rough;
	METALLIC = 0.0;
	SPECULAR = clamp(mix(0.65, 0.98, max(fresnel, wet)), 0.0, 1.0);
	if (quality_tier >= 1) {
		CLEARCOAT = clamp(mix(0.75, 0.18, frost), 0.0, 1.0);
		CLEARCOAT_ROUGHNESS = clamp(mix(0.04, 0.35, frost), 0.02, 1.0);
	}
}

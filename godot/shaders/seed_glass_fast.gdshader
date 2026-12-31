shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back;

// Fast Fresnel physical glass & crystal shader (Wave C26).
// ZERO screen-copy or depth-copy sampler bindings so Forward+ (Apple M5 Pro TBDR & RTX 4060)
// NEVER triggers a full-screen color copy + mipmap pyramid generation on Low/Medium/High tiers!
// Preserves the exact uniform surface of seed_glass.gdshader for seamless tier swapping.

uniform vec4 glass_tint : source_color = vec4(0.76, 0.88, 0.94, 1.0);
uniform vec4 absorption_color : source_color = vec4(0.18, 0.52, 0.68, 1.0);
uniform float thickness_m : hint_range(0.005, 2.0) = 0.08;
uniform float absorption_density : hint_range(0.0, 12.0) = 2.4;
uniform float ior : hint_range(1.0, 2.4) = 1.52;
uniform float roughness_val : hint_range(0.02, 0.85) = 0.06;
// Preserved for uniform parity with seed_glass.gdshader (no screen-space fetch on fast path).
uniform float refraction_strength : hint_range(0.0, 0.12) = 0.028;
uniform float opacity_base : hint_range(0.05, 0.98) = 0.32;

uniform float wetness_01 : hint_range(0.0, 1.0) = 0.0;
uniform float frost_01 : hint_range(0.0, 1.0) = 0.0;
uniform float emissive_01 : hint_range(0.0, 4.0) = 0.0;
uniform vec4 emissive_color : source_color = vec4(0.95, 0.78, 0.40, 1.0);

// Analytic sky/ambient reflection tint for crisp glazing without screen-space copy bandwidth.
uniform vec4 sky_reflect_zenith : source_color = vec4(0.36, 0.58, 0.88, 1.0);
uniform vec4 sky_reflect_horizon : source_color = vec4(0.84, 0.90, 0.96, 1.0);
uniform float sky_reflect_strength : hint_range(0.0, 1.0) = 0.38;

// Runtime quality tier: 0=Low, 1=Medium, 2=High, 3=Ultra.
uniform int quality_tier : hint_range(0, 3) = 2;

void fragment() {
	vec3 n_view = normalize(NORMAL);
	vec3 v_view = normalize(VIEW);
	float ndotv = clamp(dot(n_view, v_view), 0.0, 1.0);

	// Schlick Fresnel derived from physical index of refraction (Vulkan-safe positive pow base).
	float safe_ior = max(ior, 1.0);
	float f0_root = (safe_ior - 1.0) / (safe_ior + 1.0);
	float f0 = f0_root * f0_root;
	float om = 1.0 - ndotv;
	float om2 = om * om;
	float fresnel = clamp(f0 + (1.0 - f0) * (om2 * om2 * om), 0.0, 1.0);

	// Beer-Lambert exponential absorption along optical path through the pane/crystal.
	float path_len = clamp(thickness_m, 0.005, 2.0) / max(ndotv, 0.25);
	vec3 sigma = max(vec3(1.0) - absorption_color.rgb, vec3(0.02)) * max(absorption_density, 0.0);
	vec3 transmittance = exp(-sigma * path_len);

	float wet = clamp(wetness_01, 0.0, 1.0);
	float frost = clamp(frost_01, 0.0, 1.0);
	float effective_rough = clamp(mix(roughness_val, 0.03, wet) + frost * 0.42, 0.02, 0.92);

	vec3 tinted_surface = glass_tint.rgb * transmittance;
	vec3 emission_out = emissive_color.rgb * max(emissive_01, 0.0);

	// Analytic sky/ambient tint blended into lit ALBEDO only (never unmodulated daytime EMISSION,
	// so glazing stays naturally dark in interiors and at night while physical SPECULAR/CLEARCOAT IBL reflects).
	vec3 refl_view = reflect(-v_view, n_view);
	vec3 refl_world = normalize((INV_VIEW_MATRIX * vec4(refl_view, 0.0)).xyz);
	float sky_up = smoothstep(-0.15, 0.75, refl_world.y);
	vec3 sky_env = mix(sky_reflect_horizon.rgb, sky_reflect_zenith.rgb, sky_up);

	ALBEDO = mix(tinted_surface, mix(vec3(0.92, 0.96, 1.0), sky_env, clamp(sky_reflect_strength, 0.0, 1.0)), clamp(fresnel * 0.58 + frost * 0.36, 0.0, 1.0));
	EMISSION = emission_out;
	ALPHA = clamp(opacity_base + fresnel * (1.0 - opacity_base) + frost * 0.25, 0.08, 0.96);

	ROUGHNESS = effective_rough;
	METALLIC = 0.0;
	SPECULAR = clamp(mix(0.68, 0.98, max(fresnel, wet)), 0.0, 1.0);
	if (quality_tier >= 1) {
		CLEARCOAT = clamp(mix(0.75, 0.18, frost), 0.0, 1.0);
		CLEARCOAT_ROUGHNESS = clamp(mix(0.04, 0.35, frost), 0.02, 1.0);
	}
}

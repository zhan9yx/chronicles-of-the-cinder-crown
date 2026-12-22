shader_type fog;

// Godot 4.7 FogVolume volumetric shader for valley mist, buoyant thermal smoke
// plumes, doorway exchange portals, and indoor shelter masking (Wave 213A + WP-060-R).
// Supports single_pass_compositor_active guard to prevent double distance fog when
// SeedAerialCompositor owns the unified 0..4500m linear HDR scattering pass.

uniform float mist_density : hint_range(0.0, 1.0) = 0.08;
uniform float height_falloff : hint_range(0.05, 4.0) = 0.35;
uniform vec4 mist_albedo : source_color = vec4(0.76, 0.82, 0.88, 1.0);
uniform vec4 smoke_albedo : source_color = vec4(0.28, 0.27, 0.26, 1.0);
uniform vec4 smoke_emission : source_color = vec4(0.85, 0.36, 0.10, 1.0);
uniform vec3 wind_vector = vec3(1.0, 0.0, 0.0);
uniform float advection_time = 0.0;

uniform vec3 plume_origin = vec3(0.0, 0.0, 0.0);
uniform float plume_radius = 1.5;
uniform float plume_height = 6.0;
uniform float plume_density : hint_range(0.0, 1.0) = 0.0;
uniform float plume_buoyancy_01 : hint_range(0.0, 1.0) = 0.0;

uniform vec3 doorway_origin = vec3(0.0, 0.0, 0.0);
uniform float doorway_exchange_01 : hint_range(0.0, 1.0) = 0.0;
uniform float shelter_mask_01 : hint_range(0.0, 1.0) = 0.0;
uniform float window_draft_01 : hint_range(0.0, 1.0) = 0.0;

uniform int mist_steps : hint_range(16, 96) = 64;
uniform float detail_scale : hint_range(0.25, 2.0) = 1.0;

// WP-060-R single-source sun, linear HDR, and single-pass compositor guard uniforms
uniform bool single_pass_compositor_active = false;
uniform vec3 sun_direction = vec3(-0.774, 0.326, -0.542);
uniform vec4 sun_color : source_color = vec4(1.0, 0.851, 0.651, 1.0);
uniform vec4 sky_horizon_color : source_color = vec4(0.95, 0.69, 0.45, 1.0);
uniform float mie_g : hint_range(0.0, 0.95) = 0.70;
uniform float compositor_mist_scale : hint_range(0.0, 1.0) = 0.0;

float hash31(vec3 p) {
	p = fract(p * vec3(0.1031, 0.1030, 0.0973));
	p += dot(p, p.yxz + 33.33);
	return fract((p.x + p.y) * p.z);
}

float noise3d(vec3 p) {
	vec3 i = floor(p);
	vec3 f = fract(p);
	vec3 u = f * f * (3.0 - 2.0 * f);

	float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
	float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
	float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
	float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
	float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
	float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
	float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
	float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

	float nx00 = mix(n000, n100, u.x);
	float nx10 = mix(n010, n110, u.x);
	float nx01 = mix(n001, n101, u.x);
	float nx11 = mix(n011, n111, u.x);

	float nxy0 = mix(nx00, nx10, u.y);
	float nxy1 = mix(nx01, nx11, u.y);
	return mix(nxy0, nxy1, u.z);
}

void fog() {
	vec3 advected_pos = WORLD_POSITION - wind_vector * (advection_time * 0.25);
	float base_noise = noise3d(advected_pos * 0.14 * detail_scale);
	float detail_noise = mist_steps >= 48 ? noise3d(advected_pos * 0.34 * detail_scale) : base_noise;
	float mist_wisp = mix(base_noise, detail_noise, 0.35);

	// 1. Valley mist with vertical falloff and edge fade inside FogVolume bounds.
	// When SeedAerialCompositor owns the single linear HDR pass, suppress broad ambient
	// valley mist (compositor_mist_scale=0.0) so distance fog is never doubled while
	// preserving localized doorway exchange wisps and buoyant thermal smoke plumes.
	vec3 edge_dist = min(UVW, vec3(1.0) - UVW);
	float box_fade = smoothstep(0.0, 0.12, min(edge_dist.x, min(edge_dist.y, edge_dist.z)));
	float vertical_factor = exp(-UVW.y * (1.5 + height_falloff * 3.0));
	float outdoor_factor = clamp(1.0 - shelter_mask_01 + window_draft_01, 0.0, 1.0);
	float ambient_mist_gate = single_pass_compositor_active ? clamp(compositor_mist_scale, 0.0, 1.0) : 1.0;
	float local_mist = mist_density * vertical_factor * (0.55 + 0.65 * mist_wisp) * box_fade * outdoor_factor * ambient_mist_gate;

	// 2. Doorway exchange wisp when an interior/exterior portal is open
	float door_dist = length(WORLD_POSITION - doorway_origin);
	float door_mask = (1.0 - smoothstep(0.4, 3.2, door_dist)) * doorway_exchange_01;
	local_mist += door_mask * mist_density * 0.65 * (0.6 + 0.4 * mist_wisp);

	// 3. Buoyant thermal smoke plume advected by wind
	float local_smoke = 0.0;
	float ember_glow = 0.0;
	if (plume_density > 0.001 && plume_height > 0.05) {
		vec3 rel = WORLD_POSITION - plume_origin;
		float h_norm = clamp(rel.y / max(plume_height, 0.1), 0.0, 1.0);
		if (rel.y >= -0.35 && rel.y <= plume_height) {
			vec2 wind_tilt = wind_vector.xz * (h_norm * 0.38);
			float radial_dist = length(rel.xz - wind_tilt);
			float expanded_radius = max(plume_radius, 0.25) * (1.0 + h_norm * 1.45);
			float radial_mask = 1.0 - smoothstep(expanded_radius * 0.35, expanded_radius, radial_dist);
			float top_fade = 1.0 - smoothstep(0.72, 1.0, h_norm);
			float plume_turbulence = noise3d((WORLD_POSITION - vec3(0.0, advection_time * 1.2, 0.0)) * 0.55 * detail_scale);
			local_smoke = plume_density * radial_mask * top_fade * (0.55 + 0.65 * plume_turbulence);
			ember_glow = local_smoke * (1.0 - smoothstep(0.0, 0.22, h_norm)) * plume_buoyancy_01 * 0.6;
		}
	}

	float total_density = clamp(local_mist + local_smoke, 0.0, 1.0);
	float smoke_ratio = total_density > 0.0001 ? clamp(local_smoke / total_density, 0.0, 1.0) : 0.0;

	vec3 sun_n = (length(sun_direction) > 1e-4) ? normalize(sun_direction) : vec3(0.0, 1.0, 0.0);
	float sun_warm_w = clamp(1.0 - smoothstep(0.08, 0.55, abs(sun_n.y)), 0.0, 1.0) * smoothstep(-0.08, 0.12, sun_n.y);
	vec3 linear_mist_col = mix(mist_albedo.rgb, mix(sky_horizon_color.rgb, sun_color.rgb, clamp(mie_g * 0.45, 0.0, 0.45)), sun_warm_w * 0.32);

	DENSITY = total_density;
	ALBEDO = mix(linear_mist_col, smoke_albedo.rgb, smoke_ratio);
	EMISSION = smoke_emission.rgb * ember_glow;
}

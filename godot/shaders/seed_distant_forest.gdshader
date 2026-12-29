shader_type spatial;
render_mode cull_back, depth_draw_opaque, specular_disabled;

#define SEED_DISTANT_NATIVE
#include "res://shaders/seed_horizon_aerial.gdshaderinc"

varying float crown;
varying float sunward;
varying vec3 world_p;
varying vec3 world_n;

void vertex() {
	world_p = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	world_n = normalize(MODEL_NORMAL_MATRIX * NORMAL);
	crown = clamp((VERTEX.y + 0.12) / 1.12, 0.0, 1.0);
	sunward = max(dot(world_n, seed_sun_dir), 0.0);
}

void fragment() {
	// Multi-tiered voxel-canopy shading: shaded trunk/under-canopy core -> rich saturated
	// mid-crown needles/leaves -> warm sunlit voxel cluster tips + organic stand hue variation.
	vec3 needles = seed_srgb_to_linear(max(COLOR.rgb, vec3(0.04)));

	float stand_hue = seed_strata_hash21(floor(world_p.xz * (1.0 / 22.0)));
	float crown_cluster = seed_strata_hash21(floor(world_p.xz * (1.0 / 4.2)) + vec2(floor(world_p.y * 0.5), 3.1));
	vec3 stand_shift = mix(vec3(0.86, 0.96, 1.06), vec3(1.14, 1.04, 0.86), stand_hue);

	float trunk_mask = 1.0 - smoothstep(0.04, 0.16, crown);
	float mid_t = smoothstep(0.14, 0.66, crown);
	float tip_t = smoothstep(0.62, 0.98, crown) * (0.68 + 0.32 * sunward);

	vec3 core_col = needles * vec3(0.46, 0.62, 0.60);
	vec3 mid_col = needles * stand_shift * mix(0.86, 1.10, crown_cluster);
	vec3 tip_col = needles * stand_shift * vec3(1.30, 1.18, 0.92);
	vec3 bark_col = vec3(0.072, 0.052, 0.036);

	vec3 foliage = mix(core_col, mid_col, mid_t);
	foliage = mix(foliage, tip_col, tip_t * 0.82);
	foliage = mix(foliage, bark_col, trunk_mask * 0.78);

	// Subtle directional sky/side-light contrast between shaded crown facets & sunlit tops.
	float facet_lift = mix(0.82, 1.12, clamp(world_n.y * 0.55 + sunward * 0.45, 0.0, 1.0));
	ALBEDO = clamp(foliage * facet_lift, vec3(0.008), vec3(0.92));
	AO = mix(0.44, 1.0, smoothstep(0.06, 0.92, crown));
	ROUGHNESS = 0.94;
}

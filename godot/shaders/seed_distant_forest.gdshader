shader_type spatial;
render_mode cull_back, depth_draw_opaque, specular_disabled;

#define SEED_DISTANT_NATIVE
#include "res://shaders/seed_horizon_aerial.gdshaderinc"

varying float crown;
varying float sunward;

void vertex() {
	crown = clamp(VERTEX.y, 0.0, 1.0);
	sunward = max(dot(normalize(MODEL_NORMAL_MATRIX * NORMAL), seed_sun_dir), 0.0);
}

void fragment() {
	// Crown tips are warmer, but all directional lighting and fog stay native.
	vec3 needles = seed_srgb_to_linear(COLOR.rgb);
	ALBEDO = needles * mix(vec3(0.64, 0.76, 0.71), vec3(1.24, 1.12, 0.93),
		crown * (0.79 + 0.21 * sunward));
	AO = mix(0.56, 1.0, crown);
	ROUGHNESS = 0.97;
}

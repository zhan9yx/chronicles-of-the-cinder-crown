shader_type spatial;
render_mode cull_back, depth_draw_opaque, specular_disabled;

#define SEED_DISTANT_NATIVE
#include "res://shaders/seed_horizon_aerial.gdshaderinc"

// An absent Ring 0 tile must reveal the mountain mesh, including after a warp.
uniform sampler2D near_residency : filter_nearest, repeat_disable;
uniform vec2 near_tile_origin;
uniform float near_tile_size_m = 32.0;
uniform float alpine_snowline_m = 260.0;
uniform float crag_normal_strength = 0.65;
varying vec3 world_p;
varying vec3 world_n;

float field(vec2 p) {
	vec2 i = floor(p);
	vec2 t = fract(p);
	t = t*t*(3.0 - 2.0*t);
	return mix(mix(seed_strata_hash21(i), seed_strata_hash21(i+vec2(1,0)), t.x),
		mix(seed_strata_hash21(i+vec2(0,1)), seed_strata_hash21(i+vec2(1)), t.x), t.y);
}

void vertex() {
	world_p = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	world_n = normalize(MODEL_NORMAL_MATRIX * NORMAL);
}

void fragment() {
	ivec2 tile = ivec2(floor(world_p.xz / near_tile_size_m) - near_tile_origin);
	ivec2 bounds = textureSize(near_residency, 0);
	if (all(greaterThanEqual(tile, ivec2(0))) && all(lessThan(tile, bounds))) {
		if (texelFetch(near_residency, tile, 0).r > 0.5) { discard; }
	}

	// Drainage basins and nested spurs follow the world, independent of ring
	// anchor or camera angle. Height skew keeps steep faces from smearing.
	vec3 n = normalize(world_n);
	vec2 p = mat2(vec2(0.80, 0.60), vec2(-0.60, 0.80)) * world_p.xz;
	vec2 q = p + world_p.y * vec2(0.32, -0.22);
	float basin = field(q / 178.0);
	vec2 fold = q + vec2(42.0, -28.0) * (basin - 0.5);
	float spur = 1.0 - abs(2.0 * field(fold / vec2(37.0, 68.0)) - 1.0);
	float gully = field(fold / vec2(13.0, 24.0) + 4.2 * spur);
	float fine = field((q + vec2(gully, spur) * 4.0) / 5.0);
	float cliff = (1.0 - smoothstep(0.49, 0.90, n.y)) * smoothstep(4.0, 26.0, world_p.y);
	float detail = 1.0 - smoothstep(1.7, 7.0, length(fwidth(world_p)));
	float relief = 6.3 * spur * spur + 1.5 * gully + 0.38 * detail * fine;

	// Screen derivatives give the projected gradient of one continuous field.
	// Bound the perturbation at grazing angles and on one-pixel silhouettes.
	vec3 dx = dFdx(world_p);
	vec3 dy = dFdy(world_p);
	vec3 r1 = cross(dy, n);
	vec3 r2 = cross(n, dx);
	float det = dot(dx, r1);
	vec3 grad = (r1 * dFdx(relief) + r2 * dFdy(relief)) * sign(det) / max(abs(det), 0.00001);
	grad /= max(1.0, length(grad) * 1.65);
	n = normalize(n - grad * crag_normal_strength * (0.14 + 0.86 * cliff));

	// Sunward slopes retain less snow. Direct illumination and haze are
	// applied by DirectionalLight3D and WorldEnvironment exactly once.
	float exposure = max(0.0, dot(n, seed_sun_dir)) * smoothstep(0.0, 0.42, seed_sun_dir.y);
	float line = alpine_snowline_m + 65.0 * cliff + 22.0 * exposure
		+ 53.0 * (basin - 0.5) + 34.0 * (gully - 0.5) - 21.0 * spur;
	float snow = max(COLOR.a * 0.68, smoothstep(line - 16.0, line + 42.0, world_p.y))
		* smoothstep(0.28, 0.78, n.y + (gully - 0.5) * 0.23);
	float wood = smoothstep(0.002, 0.11, COLOR.g - max(COLOR.b, COLOR.r))
		* smoothstep(5.0, 18.0, world_p.y) * (1.0 - smoothstep(150.0, 225.0, world_p.y + 45.0 * basin))
		* smoothstep(0.50, 0.82, n.y);
	float foliage = smoothstep(0.32, 0.73, mix(basin, gully, 0.62) + (fine - 0.5) * detail * 0.36);
	vec3 soil = seed_srgb_to_linear(COLOR.rgb);
	vec3 rock = mix(vec3(0.073, 0.081, 0.091), vec3(0.29, 0.264, 0.223), basin * 0.58 + spur * 0.42);
	vec3 trees = mix(vec3(0.024, 0.068, 0.045), vec3(0.095, 0.167, 0.067), gully);
	vec3 surface = mix(soil, rock, cliff * 0.68);
	surface = mix(surface, trees, wood * foliage * 0.82);
	surface *= 0.76 + 0.24 * gully + 0.22 * spur + 0.12 * (fine - 0.5) * detail;
	ALBEDO = mix(surface, vec3(0.71, 0.77, 0.83), snow);
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	ROUGHNESS = mix(0.96, 0.84, snow);
	AO = 1.0 - (1.0 - spur) * (1.0 - gully) * (0.16 + 0.3 * cliff);
}

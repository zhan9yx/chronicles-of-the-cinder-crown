shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, unshaded;

// Seat 213B: Forward+ Depth-Soft VFX Particle Spatial Shader (Godot 4.7)
// Features:
// - Linear depth-soft intersection via hint_depth_texture so particles never
//   hard-clip as flat circles against walls, floors, or water surfaces.
// - Velocity-aligned billboard stretching driven by seed_particles.gdshader.
// - Lifetime alpha/color ramp and foam flow-decay attenuation.

uniform sampler2D depth_texture : hint_depth_texture, repeat_disable, filter_nearest;

uniform float soft_fade_distance : hint_range(0.01, 4.0) = 0.45;
uniform float velocity_stretch : hint_range(0.0, 2.0) = 0.25;
uniform float max_stretch : hint_range(1.0, 8.0) = 3.5;

uniform vec4 color_start : source_color = vec4(1.0, 0.92, 0.72, 1.0);
uniform vec4 color_end : source_color = vec4(0.65, 0.25, 0.08, 0.0);
uniform float emission_energy : hint_range(0.0, 8.0) = 1.5;

uniform float fade_in_fraction : hint_range(0.01, 0.5) = 0.12;
uniform float fade_out_start : hint_range(0.1, 0.99) = 0.55;
uniform float radial_softness : hint_range(0.1, 3.0) = 1.35;

uniform float foam_flow_decay : hint_range(0.0, 4.0) = 0.0;
uniform vec3 foam_tint : source_color = vec3(0.92, 0.97, 1.0);

varying float v_life_t;
varying float v_speed;
varying float v_foam_decay;
varying float v_seed;
varying vec4 v_particle_color;

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float soft_noise(vec2 uv) {
	vec2 i = floor(uv);
	vec2 f = fract(uv);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void vertex() {
	v_life_t = clamp(INSTANCE_CUSTOM.x, 0.0, 1.0);
	v_speed = max(INSTANCE_CUSTOM.y, 0.0);
	v_foam_decay = clamp(INSTANCE_CUSTOM.z, 0.0, 1.0);
	v_seed = INSTANCE_CUSTOM.w;
	v_particle_color = COLOR;

	// Extract particle uniform scale from MODEL_MATRIX
	float sx = length(MODEL_MATRIX[0].xyz);
	float sy = length(MODEL_MATRIX[1].xyz);
	float base_scale = max(0.001, (sx + sy) * 0.5);

	// Camera basis in world space
	vec3 cam_right = normalize(INV_VIEW_MATRIX[0].xyz);
	vec3 cam_up = normalize(INV_VIEW_MATRIX[1].xyz);
	vec3 cam_fwd = normalize(INV_VIEW_MATRIX[2].xyz);

	vec3 right_axis = cam_right;
	vec3 up_axis = cam_up;
	float stretch_mult = 1.0;

	if (velocity_stretch > 0.001 && v_speed > 0.05) {
		vec3 vel_world = MODEL_MATRIX[1].xyz;
		float vel_len = length(vel_world);
		if (vel_len > 1e-4) {
			vec3 vel_dir = vel_world / vel_len;
			vec3 proj_up = vel_dir - cam_fwd * dot(vel_dir, cam_fwd);
			float proj_len = length(proj_up);
			if (proj_len > 0.01) {
				up_axis = proj_up / proj_len;
				right_axis = normalize(cross(up_axis, cam_fwd));
				stretch_mult = 1.0 + clamp(v_speed * velocity_stretch * proj_len, 0.0, max_stretch - 1.0);
			}
		}
	}

	mat4 billboard_world = mat4(
		vec4(right_axis * base_scale, 0.0),
		vec4(up_axis * base_scale * stretch_mult, 0.0),
		vec4(cam_fwd * base_scale, 0.0),
		MODEL_MATRIX[3]
	);
	MODELVIEW_MATRIX = VIEW_MATRIX * billboard_world;
}

void fragment() {
	// Soft organic radial falloff (prevents hard flat circle cutouts)
	vec2 centered = UV * 2.0 - 1.0;
	float dist_sq = dot(centered, centered);
	float n = soft_noise(UV * 4.5 + vec2(v_seed * 11.7, v_life_t * 1.8));
	float radial = clamp(1.0 - dist_sq - (n - 0.5) * 0.22, 0.0, 1.0);
	float radial_alpha = pow(radial, radial_softness);
	if (radial_alpha <= 0.002) {
		discard;
	}

	// Linear depth-soft intersection against opaque scene geometry
	float raw_depth = texture(depth_texture, SCREEN_UV).r;
	vec4 view_pos = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, raw_depth, 1.0);
	float safe_w = abs(view_pos.w) < 1e-6 ? 1e-6 : view_pos.w;
	view_pos.xyz /= safe_w;
	float scene_depth = -view_pos.z;
	float frag_depth = -VERTEX.z;
	float depth_fade = smoothstep(0.0, max(soft_fade_distance, 0.001), scene_depth - frag_depth);

	// Lifetime alpha and color curve
	float fade_in = smoothstep(0.0, max(fade_in_fraction, 0.001), v_life_t);
	float fade_out = 1.0 - smoothstep(fade_out_start, 1.0, v_life_t);
	float life_alpha = clamp(fade_in * fade_out, 0.0, 1.0);

	// Foam flow-decay attenuation (active for splash, wave_break, foam, mist_spray, steam)
	float foam_factor = 1.0;
	if (foam_flow_decay > 0.001) {
		foam_factor = clamp(v_foam_decay * exp(-v_life_t * foam_flow_decay), 0.0, 1.0);
	}

	vec4 ramped = mix(color_start, color_end, v_life_t);
	vec3 final_rgb = ramped.rgb * v_particle_color.rgb;
	if (foam_flow_decay > 0.001) {
		final_rgb = mix(final_rgb, foam_tint, clamp(foam_factor * 0.45, 0.0, 0.65));
	}

	float final_alpha = clamp(
		ramped.a * v_particle_color.a * radial_alpha * life_alpha * depth_fade * foam_factor,
		0.0,
		1.0
	);

	ALBEDO = final_rgb;
	EMISSION = final_rgb * emission_energy;
	ALPHA = final_alpha;
}

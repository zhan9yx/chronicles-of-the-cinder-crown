shader_type spatial;
render_mode blend_premul_alpha, depth_draw_never, cull_disabled, unshaded;

// Track 2A: High-contrast beam, jagged lightning bolt, thrust lance & arrow/bolt wind ribbon shader.
// Completely decoupled from shock rings; zero hint_depth_texture overhead; hitstop-synced u_local_time.
// u_style_variant: 0 = arcane/energy beam, 1 = jagged lightning bolt, 2 = thrust lance, 3 = arrow/bolt wind ribbon.

uniform float u_local_time = 0.0;
uniform int u_pass_mode = 0;
uniform int u_style_variant = 0;

uniform vec4 u_wake_color : source_color = vec4(0.10, 0.30, 0.72, 0.94);
uniform vec4 u_body_color : source_color = vec4(0.32, 0.78, 1.0, 0.98);
uniform vec4 u_core_color : source_color = vec4(0.96, 0.99, 1.0, 1.0);
uniform float u_emission_energy : hint_range(0.0, 14.0) = 4.5;
uniform float u_progress : hint_range(0.0, 1.0) = 0.0;
uniform float u_fade_alpha : hint_range(0.0, 1.0) = 1.0;

uniform float u_noise_scale : hint_range(1.0, 28.0) = 10.0;
uniform float u_scroll_speed : hint_range(-20.0, 20.0) = 11.0;
uniform float u_erode_width : hint_range(0.025, 0.05) = 0.032;

float hash11(float p) {
	p = fract(p * 0.1031);
	p *= p + 33.33;
	p *= p + p;
	return fract(p);
}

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

void fragment() {
	float along = clamp(UV.x, 0.0, 1.0);
	float across = abs(UV.y * 2.0 - 1.0);
	float t = u_local_time;
	float ew = clamp(u_erode_width, 0.025, 0.045);
	float life = clamp(u_fade_alpha, 0.0, 1.0);

	float core_w = 0.24;
	float outer_w = 0.72;
	float disp = 0.0;
	float mask_extra = 1.0;

	if (u_style_variant == 1) {
		// Jagged lightning bolt: quantized stepped offset flickering via u_local_time
		float seg_idx = floor(along * 16.0);
		float frame_step = floor(t * 22.0);
		float jitter = (hash11(seg_idx * 1.7 + frame_step * 7.3) - 0.5) * 0.52;
		float env = smoothstep(0.0, 0.10, along) * (1.0 - smoothstep(0.90, 1.0, along));
		disp = jitter * env;
		core_w = 0.16;
		outer_w = 0.50;
		float bolt_flicker = 0.75 + 0.25 * step(0.32, hash11(frame_step * 3.1 + 0.4));
		mask_extra = bolt_flicker * (1.0 - smoothstep(0.68, 1.0, u_progress));
	} else if (u_style_variant == 2) {
		// Piercing thrust lance: crisp forward speed chevrons tapering sharply at tip
		float taper = mix(0.88, 0.18, along);
		core_w = 0.22 * taper;
		outer_w = 0.85 * taper;
		float chev = fract(along * 8.0 - t * u_scroll_speed * 0.35 + across * 0.55);
		mask_extra = smoothstep(0.18 - ew, 0.18 + ew, chev) * (1.0 - smoothstep(0.82, 1.0, u_progress));
	} else if (u_style_variant == 3) {
		// Arrow / crossbow bolt wind ribbon: crisp sleek needle tail
		float taper = clamp(1.0 - along * 0.88, 0.08, 1.0);
		core_w = 0.22 * taper;
		outer_w = 0.78 * taper;
		float air_cut = value_noise(vec2(along * 12.0 - t * u_scroll_speed * 0.5, UV.y * 5.0));
		mask_extra = smoothstep(0.22 - ew, 0.22 + ew, air_cut + (1.0 - along) * 0.48);
	} else {
		// Crisp energy/arcane beam with flowing spiral hard-edged bands
		float flow = value_noise(vec2(along * u_noise_scale - t * u_scroll_speed * 0.45, UV.y * 6.0));
		float ribs = step(0.34, fract(along * 5.0 - t * u_scroll_speed * 0.28 + UV.y * 0.75));
		core_w = 0.26;
		outer_w = 0.78;
		mask_extra = mix(0.58, 1.0, ribs) * (0.72 + 0.28 * step(0.35, flow)) * (1.0 - smoothstep(0.65, 1.0, u_progress));
	}

	float dist_c = abs(across + disp);
	float end_taper = (u_style_variant == 3)
		? (1.0 - smoothstep(0.88, 1.0, along))
		: (smoothstep(0.0, 0.05, along) * (1.0 - smoothstep(0.92, 1.0, along)));

	float core_mask = 1.0 - smoothstep(core_w - ew, core_w + ew, dist_c);
	float outer_mask = 1.0 - smoothstep(outer_w - ew, outer_w + ew, dist_c);

	if (u_pass_mode == 1) {
		float razor_alpha = clamp(core_mask * end_taper * mask_extra * life, 0.0, 1.0);
		if (razor_alpha <= 0.008) {
			discard;
		}
		ALBEDO = vec3(0.0);
		EMISSION = u_core_color.rgb * u_emission_energy * 1.35 * razor_alpha;
		ALPHA = 0.0;
	} else {
		float body_alpha = clamp(outer_mask * end_taper * mask_extra * life * mix(u_wake_color.a, u_body_color.a, core_mask), 0.0, 1.0);
		if (body_alpha <= 0.008) {
			discard;
		}
		vec3 col = mix(u_wake_color.rgb, u_body_color.rgb, smoothstep(0.28, 0.65, 1.0 - dist_c));
		col = mix(col, u_core_color.rgb, core_mask);
		ALBEDO = vec3(0.0);
		EMISSION = col * max(0.9, u_emission_energy * (0.55 + 0.65 * core_mask)) * body_alpha;
		ALPHA = body_alpha;
	}
}

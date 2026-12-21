shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, blend_mix;

// WP-V02-E: True Thick Volumetric Waterfall Shader (Godot 4.7 Forward+)
// Eliminates paper-thin sticky noise strips by driving a 3D volumetric curtain mesh
// with 0.5-1.2m physical thickness inflation, turbulent aerated whitewater core,
// velocity-driven cascading UV displacement, and a depth-faded plunge-pool mist collar.

uniform int render_style : hint_range(0, 1) = 0;

uniform sampler2D depth_texture : hint_depth_texture, repeat_disable, filter_nearest;

// True physical waterfall thickness (0.5m - 1.2m thick volumetric water column)
uniform float curtain_thickness_m : hint_range(0.5, 1.2) = 0.88;
uniform float fall_speed_mps : hint_range(1.0, 24.0) = 9.2;
uniform float drop_height_m : hint_range(1.0, 60.0) = 14.0;
uniform float sim_time = 0.0;

// Turbulent aerated whitewater core & plunge-pool mist collar
uniform float aeration_core_strength : hint_range(0.0, 1.5) = 0.95;
uniform float core_turbulence_amp_m : hint_range(0.05, 0.65) = 0.24;
uniform float plunge_mist_height_01 : hint_range(0.05, 0.55) = 0.28;
uniform float plunge_mist_flare_m : hint_range(0.25, 2.5) = 1.15;
uniform float depth_soft_fade_m : hint_range(0.1, 3.0) = 0.85;

// Palette & night-safe lighting
uniform vec3 core_water_color : source_color = vec3(0.11, 0.44, 0.58);
uniform vec3 deep_vein_color : source_color = vec3(0.04, 0.20, 0.34);
uniform vec3 aerated_foam_color : source_color = vec3(0.91, 0.96, 1.0);
uniform vec3 mist_collar_color : source_color = vec3(0.84, 0.92, 0.97);
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform float voxel_step_size_m : hint_range(0.0625, 0.5) = 0.125;

varying vec3 v_world_pos;
varying float v_drop_01;
varying float v_surge_intensity;
varying float v_plunge_collar;

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm_cascade(vec2 p) {
	float v = 0.0;
	float amp = 0.55;
	for (int i = 0; i < 3; i++) {
		v += vnoise(p) * amp;
		p = p * vec2(1.95, 2.15) + vec2(3.7, 1.9);
		amp *= 0.48;
	}
	return v;
}

void vertex() {
	// UV.y = 0 at cliff lip crest, UV.y = 1 at plunge pool base
	float drop_t = clamp(UV.y, 0.0, 1.0);
	v_drop_01 = drop_t;

	// Gravity-accelerated cascade velocity profile along the drop
	float vel_ratio = sqrt(0.28 + drop_t * 1.45);
	float scroll_y = drop_t * (drop_height_m * 0.35) - sim_time * (fall_speed_mps * 0.24 * vel_ratio);
	vec2 surge_uv = vec2(UV.x * 5.2, scroll_y);
	float surge_a = fbm_cascade(surge_uv);
	float surge_b = fbm_cascade(surge_uv * vec2(2.1, 1.45) + vec2(4.2, -sim_time * 1.35));
	float surge = mix(surge_a, surge_b, 0.42);
	v_surge_intensity = surge;

	// Plunge-pool volumetric mist collar flaring smoothly near bottom impact zone
	float collar_start = clamp(1.0 - plunge_mist_height_01, 0.2, 0.95);
	float collar = smoothstep(collar_start, 1.0, drop_t);
	v_plunge_collar = collar;

	// Physical half-thickness volumetric inflation along local normal (0.5m..1.2m total column depth)
	float half_thick = curtain_thickness_m * 0.5;
	float thickness_envelope = 0.72 + 0.38 * smoothstep(0.0, 0.65, drop_t);
	float billow_offset = (surge - 0.42) * core_turbulence_amp_m * (0.55 + 0.75 * drop_t);
	float collar_flare = collar * collar * plunge_mist_flare_m * (0.65 + 0.55 * surge_b);

	float total_inflate = half_thick * thickness_envelope + billow_offset + collar_flare;
	if (render_style == 1) {
		float step_m = max(voxel_step_size_m, 0.0625);
		total_inflate = floor(total_inflate / step_m + 0.5) * step_m;
	}

	vec3 safe_n = length(NORMAL) > 1e-4 ? normalize(NORMAL) : vec3(0.0, 0.0, 1.0);
	VERTEX += safe_n * total_inflate;

	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec3 n = normalize(NORMAL);
	if (!FRONT_FACING) {
		n = -n;
	}
	vec3 v = normalize(VIEW);
	float ndotv = clamp(abs(dot(n, v)), 0.08, 1.0);

	// Velocity-driven dual-layer UV displacement for thick churning water ropes
	vec2 base_uv = UV;
	if (render_style == 1) {
		float px = 24.0;
		base_uv = floor(UV * px) / px;
	}
	float accel_rate = fall_speed_mps * (0.20 + 0.16 * v_drop_01);
	vec2 warp_uv = vec2(base_uv.x * 4.5, base_uv.y * 3.2 - sim_time * accel_rate * 0.55);
	float warp_x = (vnoise(warp_uv) - 0.5) * 0.16;
	float warp_y = (vnoise(warp_uv * 1.8 + vec2(5.1, 2.7)) - 0.5) * 0.12;

	vec2 fast_vein_uv = vec2(base_uv.x * 9.5 + warp_x, base_uv.y * 5.0 - sim_time * accel_rate + warp_y);
	vec2 deep_core_uv = vec2(base_uv.x * 4.2 - warp_x * 0.7, base_uv.y * 2.6 - sim_time * accel_rate * 0.62);

	float fast_streaks = fbm_cascade(fast_vein_uv);
	float core_churn = fbm_cascade(deep_core_uv);

	// Effective optical column thickness through the 0.5-1.2m water curtain
	float optical_thickness = curtain_thickness_m * (0.75 + 0.45 * v_surge_intensity) / mix(1.0, ndotv, 0.55);
	float core_absorption = 1.0 - exp(-optical_thickness * 1.15);

	// Turbulent aerated whitewater core: intensifies with drop speed, crest lip, and plunge impact
	float lip_foam = (1.0 - smoothstep(0.0, 0.18, v_drop_01)) * 0.75;
	float drop_aeration = smoothstep(0.12, 0.92, v_drop_01) * 0.62;
	float streak_foam = smoothstep(0.38, 0.78, fast_streaks * 0.65 + core_churn * 0.45);
	float aeration = clamp((lip_foam + drop_aeration * streak_foam + v_plunge_collar * 0.85) * aeration_core_strength, 0.0, 1.0);

	if (render_style == 1) {
		aeration = floor(aeration * 4.0 + 0.5) / 4.0;
	}

	// Soft depth intersection against cliff rocks and plunge pool surface (zero hard strip seam)
	float raw_depth = texture(depth_texture, SCREEN_UV).r;
	vec4 view_pos = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, raw_depth, 1.0);
	float safe_w = abs(view_pos.w) < 1e-6 ? 1e-6 : view_pos.w;
	view_pos.xyz /= safe_w;
	float scene_depth = -view_pos.z;
	float frag_depth = -VERTEX.z;
	float depth_soft = smoothstep(0.0, max(depth_soft_fade_m, 0.05), scene_depth - frag_depth);

	// Side-edge cylindrical softness so the thick column blends cleanly from every angle
	float edge_profile = smoothstep(0.0, 0.10, base_uv.x) * (1.0 - smoothstep(0.90, 1.0, base_uv.x));
	float collar_fade = 1.0 - smoothstep(0.84, 1.0, v_drop_01) * (1.0 - 0.55 * core_churn);

	// Compose volumetric core color -> aerated whitewater -> plunge mist collar (night-safe!)
	float day = clamp(daylight_factor, 0.0, 1.0);
	vec3 water_body = mix(core_water_color, deep_vein_color, clamp(core_absorption * 0.68, 0.0, 0.85));
	vec3 aerated_body = mix(water_body, aerated_foam_color, aeration);
	vec3 final_rgb = mix(aerated_body, mist_collar_color, v_plunge_collar * 0.72);
	final_rgb *= mix(0.24, 1.0, day);

	// High opacity in thick whitewater core, softly feathering at plunge mist skirt & rock seams
	float base_alpha = mix(0.76, 0.97, clamp(core_absorption * 0.5 + aeration * 0.55, 0.0, 1.0));
	float final_alpha = clamp(base_alpha * edge_profile * collar_fade * mix(0.35, 1.0, depth_soft), 0.0, 0.98);

	ALBEDO = final_rgb;
	EMISSION = aerated_foam_color * aeration * 0.05 * day;
	ROUGHNESS = clamp(mix(0.14, 0.52, max(aeration, v_plunge_collar)), 0.10, 0.75);
	METALLIC = 0.0;
	SPECULAR = mix(0.68, 0.28, v_plunge_collar) * mix(0.35, 1.0, day);
	ALPHA = final_alpha;
}

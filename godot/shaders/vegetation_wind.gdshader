shader_type spatial;
render_mode cull_disabled, depth_draw_opaque;

uniform vec4 albedo_color : source_color = vec4(0.24, 0.48, 0.18, 1.0);
uniform vec4 tip_color : source_color = vec4(0.56, 0.74, 0.28, 1.0);
uniform vec4 subsurface_tint : source_color = vec4(0.45, 0.68, 0.22, 1.0);
uniform float subsurface_strength : hint_range(0.0, 1.0) = 0.35;
uniform float roughness : hint_range(0.0, 1.0) = 0.78;

uniform vec2 wind_direction = vec2(1.0, 0.35);
uniform float wind_strength : hint_range(0.0, 2.0) = 0.16;
uniform float gust_frequency : hint_range(0.1, 10.0) = 1.85;
uniform float spatial_phase_scale : hint_range(0.05, 4.0) = 0.42;
uniform float blade_height : hint_range(0.05, 4.0) = 0.65;
uniform float height_weight_blend : hint_range(0.0, 1.0) = 0.25;

// Wave 212B: World-space 64x64 RGBAF spatial trample-bend field (>16 simultaneous actors, zero slot popping).
// R = push_dir_x (signed), G = push_dir_z (signed), B = bend_intensity [0, 1], A = flatten_weight [0, 1].
uniform sampler2D trample_field_tex : filter_linear, repeat_disable;
uniform vec2 trample_field_origin = vec2(-16.0, -16.0);
uniform float trample_field_world_size = 32.0;
uniform float trample_bend_strength : hint_range(0.0, 2.0) = 0.72;

// Optional weather coupling: snow dusting on foliage tips (0.0 indoors).
uniform float snow_cover_01 : hint_range(0.0, 1.0) = 0.0;
uniform vec4 snow_tint : source_color = vec4(0.92, 0.95, 0.99, 1.0);

varying float v_tip_factor;
varying float v_trample_amount;

void vertex() {
	float uv_weight = clamp(1.0 - UV.y, 0.0, 1.0);
	float local_height_weight = clamp(VERTEX.y / max(blade_height, 0.001), 0.0, 1.0);
	float bend_linear = mix(uv_weight, local_height_weight, height_weight_blend);
	float bend_weight = bend_linear * bend_linear;
	v_tip_factor = bend_linear;

	vec3 instance_origin = MODEL_MATRIX[3].xyz;
	vec2 dir_len_safe = wind_direction;
	float dir_mag = length(dir_len_safe);
	vec2 wind_dir = dir_mag > 0.0001 ? (dir_len_safe / dir_mag) : vec2(1.0, 0.0);
	vec2 wind_perp = vec2(-wind_dir.y, wind_dir.x);

	float spatial_phase = dot(instance_origin.xz, wind_dir) * spatial_phase_scale
		+ dot(instance_origin.xz, wind_perp) * (spatial_phase_scale * 0.37);

	float primary_wave = sin(TIME * gust_frequency + spatial_phase);
	float secondary_wave = sin(TIME * (gust_frequency * 2.17) + spatial_phase * 1.63 + 1.31);
	float lateral_wave = cos(TIME * (gust_frequency * 1.43) + spatial_phase * 0.91 + 0.73);

	// Sample world-space trample/bend data texture (supports unlimited simultaneous actor sources).
	vec2 field_uv = (instance_origin.xz - trample_field_origin) / max(trample_field_world_size, 0.001);
	float in_bounds = step(0.0, field_uv.x) * step(field_uv.x, 1.0)
		* step(0.0, field_uv.y) * step(field_uv.y, 1.0);
	vec4 trample_sample = textureLod(trample_field_tex, clamp(field_uv, vec2(0.0), vec2(1.0)), 0.0) * in_bounds;
	float trample_intensity = clamp(trample_sample.b, 0.0, 1.0);
	float trample_flatten = clamp(trample_sample.a, 0.0, 0.85);
	v_trample_amount = trample_intensity;

	// Damp wind oscillation under heavy trample so bent foliage stays grounded smoothly.
	float wind_damp = 1.0 - 0.65 * trample_intensity;
	float main_disp = (primary_wave * 0.72 + secondary_wave * 0.28) * wind_strength * wind_damp * bend_weight;
	float cross_disp = lateral_wave * (wind_strength * 0.22) * wind_damp * bend_weight;

	vec2 trample_push = trample_sample.rg * trample_intensity * trample_bend_strength * bend_weight;
	vec2 world_offset_xz = wind_dir * main_disp + wind_perp * cross_disp + trample_push;

	VERTEX.x += world_offset_xz.x;
	VERTEX.z += world_offset_xz.y;

	float arc_drop = min(length(world_offset_xz) * 0.22, blade_height * 0.28) * bend_weight;
	float flatten_drop = trample_flatten * blade_height * 0.42 * bend_linear;
	VERTEX.y -= (arc_drop + flatten_drop);
}

void fragment() {
	float tip = clamp(v_tip_factor, 0.0, 1.0);
	vec3 base_grad = mix(albedo_color.rgb, tip_color.rgb, tip);
	vec3 trampled_col = base_grad * mix(1.0, 0.86, clamp(v_trample_amount, 0.0, 1.0));
	float snow_blend = clamp(snow_cover_01 * (0.35 + 0.65 * tip) * (1.0 - 0.5 * v_trample_amount), 0.0, 0.92);
	ALBEDO = mix(trampled_col * COLOR.rgb, snow_tint.rgb, snow_blend);
	ROUGHNESS = mix(roughness, 0.92, snow_blend);
	METALLIC = 0.0;
	SPECULAR = 0.25;
	BACKLIGHT = subsurface_tint.rgb * subsurface_strength * (0.35 + 0.65 * tip) * (1.0 - 0.6 * snow_blend);
}

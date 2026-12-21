shader_type spatial;
render_mode cull_disabled, depth_draw_opaque;

// WP-V02-E: Dense 3D-Tilted Voxel-Art Leaf-Sprig Wind Sway Shader (Godot 4.7 Forward+)
// Designed for MultiMeshInstance3D dense canopy foliage:
// - Outward dome-normal 3D tilt (encoded in INSTANCE_CUSTOM.xyz, fallback to canopy center)
//   so leaf cards form lush 3D rounded crowns instead of sparse vertical billboards.
// - Crisp alpha-cutout voxel-art multi-leaflet sprig silhouette (optional albedo_tex or
//   built-in 16x16 pixel-art sprig) with ALPHA_SCISSOR_THRESHOLD for dense crisp shadows.
// - Backlit subsurface scattering (SSS) modulated by sun alignment and tip translucency.
// - Dual-frequency vertex-phase wind sway + leaf-edge flutter coupled to live world wind.

uniform bool use_albedo_texture = false;
uniform sampler2D albedo_tex : source_color, filter_nearest, repeat_disable;
uniform float alpha_scissor : hint_range(0.1, 0.9) = 0.48;
uniform float voxel_sprig_resolution : hint_range(8.0, 32.0) = 16.0;

// Botanical palette & backlit SSS
uniform vec4 leaf_base_color : source_color = vec4(0.16, 0.40, 0.15, 1.0);
uniform vec4 leaf_tip_color : source_color = vec4(0.42, 0.68, 0.24, 1.0);
uniform vec4 vein_accent_color : source_color = vec4(0.28, 0.52, 0.18, 1.0);
uniform vec4 subsurface_color : source_color = vec4(0.56, 0.80, 0.24, 1.0);
uniform float subsurface_strength : hint_range(0.0, 1.5) = 0.58;
uniform float roughness_base : hint_range(0.2, 1.0) = 0.74;

// Outward 3D dome-normal tilt controls (fixes sparse vertically stiff cards!)
uniform vec3 canopy_dome_center_local = vec3(0.0, 0.0, 0.0);
uniform float dome_tilt_strength : hint_range(0.0, 1.0) = 0.82;
uniform float sprig_arch_droop : hint_range(-0.4, 0.6) = 0.22;
uniform float card_density_fill : hint_range(0.5, 1.35) = 1.08;

// Live world wind coupling (updated by SeedAtmosphereWeatherV2)
uniform vec3 world_wind_vector = vec3(3.2, 0.0, 1.1);
uniform float wind_gust_strength : hint_range(0.0, 2.5) = 0.45;
uniform float wind_turbulence_hz : hint_range(0.5, 12.0) = 2.6;
uniform float flutter_amplitude_m : hint_range(0.0, 0.25) = 0.055;
uniform float sim_time = 0.0;

// Weather & rare anomalous atmosphere coupling
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform float snow_dusting_01 : hint_range(0.0, 1.0) = 0.0;
uniform float wet_gloss_01 : hint_range(0.0, 1.0) = 0.0;
uniform vec4 anomalous_tint : source_color = vec4(1.0, 1.0, 1.0, 0.0);
uniform vec3 sun_direction = vec3(0.35, 0.80, 0.48);

varying float v_tip_mask;
varying float v_instance_seed;
varying vec3 v_dome_normal_world;
varying float v_canopy_height;

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

mat3 build_dome_tilt_basis(vec3 dome_n) {
	vec3 up_n = normalize(dome_n);
	vec3 ref_axis = abs(up_n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
	vec3 right_n = normalize(cross(ref_axis, up_n));
	vec3 fwd_n = normalize(cross(up_n, right_n));
	return mat3(right_n, up_n, fwd_n);
}

// Dense 5-lobe voxel-art botanical leaf sprig procedural mask (16x16 pixel-art grid)
float eval_voxel_leaf_sprig(vec2 uv, float fill, out float vein_mask, out float edge_mask) {
	float res = max(voxel_sprig_resolution, 8.0);
	vec2 q_uv = (floor(uv * res) + 0.5) / res;
	vec2 p = q_uv * 2.0 - 1.0; // [-1, 1]
	p /= max(fill, 0.5);

	// Central stem from bottom (y=-1) to top tip (y=+0.78)
	float stem = step(abs(p.x), 0.11) * step(-0.98, p.y) * step(p.y, 0.72);

	// 5 lush overlapping leaflets arranged in a fan sprig (eliminates sparse gaps)
	vec2 c_top = (p - vec2(0.0, 0.42)) / vec2(0.42, 0.56);
	vec2 c_ul = (p - vec2(-0.46, 0.16)) / vec2(0.46, 0.36);
	vec2 c_ur = (p - vec2(0.46, 0.16)) / vec2(0.46, 0.36);
	vec2 c_ll = (p - vec2(-0.42, -0.34)) / vec2(0.44, 0.34);
	vec2 c_lr = (p - vec2(0.42, -0.34)) / vec2(0.44, 0.34);

	float d_min = min(
		length(c_top),
		min(
			min(length(c_ul), length(c_ur)),
			min(length(c_ll), length(c_lr))
		)
	);
	float lobes = 1.0 - smoothstep(0.82, 1.02, d_min);
	float alpha = max(stem, lobes);

	vein_mask = clamp(stem + (1.0 - smoothstep(0.18, 0.46, d_min)) * 0.45, 0.0, 1.0);
	edge_mask = clamp(smoothstep(0.58, 0.92, d_min) * lobes, 0.0, 1.0);
	return alpha;
}

void vertex() {
	vec3 inst_origin = MODEL_MATRIX[3].xyz;
	// INSTANCE_CUSTOM.xyz optionally stores outward canopy dome normal; .w stores random seed [0,1]
	vec3 custom_dome = INSTANCE_CUSTOM.xyz;
	float seed = INSTANCE_CUSTOM.w;
	if (seed <= 1e-5) {
		seed = hash21(inst_origin.xz * 1.37 + vec2(inst_origin.y * 0.73, 2.1));
	}
	v_instance_seed = seed;

	// Determine outward 3D dome normal (radially outward from crown dome center, never stiff vertical!)
	vec3 fallback_dome = normalize(vec3(
		sin(seed * 6.2831853) * 0.62,
		0.68 + 0.25 * fract(seed * 7.13),
		cos(seed * 6.2831853) * 0.62
	));
	vec3 dome_n = length(custom_dome) > 0.05
		? normalize(custom_dome)
		: (length(inst_origin - canopy_dome_center_local) > 0.2
			? normalize((inst_origin - canopy_dome_center_local) + vec3(0.0, 0.45, 0.0))
			: fallback_dome);

	// Tilt sprig card cleanly outward into the 3D dome normal + gentle organic arch droop
	float tip_weight = clamp(1.0 - UV.y, 0.0, 1.0);
	v_tip_mask = tip_weight;

	mat3 tilt_basis = build_dome_tilt_basis(dome_n);
	vec3 tilted_local = tilt_basis * VERTEX;
	vec3 arched_pos = mix(VERTEX, tilted_local, dome_tilt_strength);
	// Slight outward botanical arch so silhouette breaks boxy card planes from side & top angles
	arched_pos -= dome_n * (tip_weight * tip_weight * sprig_arch_droop * 0.25);

	// Blend geometric shading normal heavily toward canopy dome normal for cohesive lush volume shading
	vec3 world_dome = normalize((MODEL_MATRIX * vec4(dome_n, 0.0)).xyz);
	v_dome_normal_world = world_dome;
	v_canopy_height = clamp(dome_n.y * 0.5 + 0.5, 0.0, 1.0);
	NORMAL = normalize(mix(NORMAL, dome_n, clamp(dome_tilt_strength * 0.85, 0.0, 0.92)));

	// Live world wind sway + high-frequency vertex-phase leaf-edge flutter
	float wind_speed = length(world_wind_vector.xz);
	vec2 wind_dir = wind_speed > 1e-4 ? (world_wind_vector.xz / wind_speed) : vec2(1.0, 0.0);
	vec2 wind_perp = vec2(-wind_dir.y, wind_dir.x);

	float t = sim_time > 0.0001 ? sim_time : TIME;
	float spatial_phase = dot(inst_origin.xz, wind_dir) * 0.36 + seed * 6.2831853;
	float gust_wave = sin(t * wind_turbulence_hz + spatial_phase) * 0.65
		+ sin(t * (wind_turbulence_hz * 1.93) + spatial_phase * 1.47 + 1.1) * 0.35;
	float edge_flutter = cos(t * (wind_turbulence_hz * 3.85) + spatial_phase * 2.3 + UV.x * 5.2)
		* flutter_amplitude_m * (0.35 + 0.65 * clamp(wind_speed / 10.0, 0.0, 1.5));

	float bend_w = tip_weight * tip_weight;
	float steady_lean = clamp(wind_speed * 0.032, 0.0, 0.42);
	float sway_mag = (steady_lean + gust_wave * wind_gust_strength * clamp(0.25 + wind_speed * 0.08, 0.2, 1.8)) * bend_w;

	vec3 world_disp = vec3(
		wind_dir.x * sway_mag + wind_perp.x * edge_flutter * tip_weight,
		-abs(sway_mag) * 0.24 + edge_flutter * 0.32 * tip_weight,
		wind_dir.y * sway_mag + wind_perp.y * edge_flutter * tip_weight
	);
	vec3 local_disp = (inverse(MODEL_MATRIX) * vec4(world_disp, 0.0)).xyz;
	VERTEX = arched_pos + local_disp;
}

void fragment() {
	float alpha_val = 1.0;
	vec3 tex_rgb = vec3(1.0);
	float vein_m = 0.0;
	float edge_m = 0.0;

	if (use_albedo_texture) {
		vec4 samp = texture(albedo_tex, UV);
		tex_rgb = samp.rgb;
		alpha_val = samp.a;
	} else {
		alpha_val = eval_voxel_leaf_sprig(UV, card_density_fill, vein_m, edge_m);
	}

	// Hard alpha scissor for dense, crisp shadow casting (zero blurry translucent ghosting)
	ALPHA = alpha_val;
	ALPHA_SCISSOR_THRESHOLD = alpha_scissor;

	// Botanical gradient from deep interior canopy to sunlit outer tips + per-sprig variation
	float hue_var = (v_instance_seed - 0.5) * 0.14;
	float sunlit_grad = clamp(v_tip_mask * 0.55 + v_canopy_height * 0.45 + hue_var, 0.0, 1.0);
	vec3 foliage_rgb = mix(leaf_base_color.rgb, leaf_tip_color.rgb, sunlit_grad);
	foliage_rgb = mix(foliage_rgb, vein_accent_color.rgb, vein_m * 0.38);
	foliage_rgb *= tex_rgb * COLOR.rgb;

	// Weather coupling: snow dusting on top dome faces & rare anomalous event tint
	float snow_mask = clamp(snow_dusting_01 * smoothstep(0.35, 0.88, v_canopy_height) * (0.55 + 0.45 * v_tip_mask), 0.0, 0.88);
	foliage_rgb = mix(foliage_rgb, vec3(0.90, 0.94, 0.98), snow_mask);
	foliage_rgb = mix(foliage_rgb, foliage_rgb * anomalous_tint.rgb, clamp(anomalous_tint.a, 0.0, 0.85));

	// Backlit subsurface scattering (SSS) strongest on thin leaf edges facing the sun during daylight
	vec3 sun_n = length(sun_direction) > 1e-4 ? normalize(sun_direction) : vec3(0.0, 1.0, 0.0);
	float sun_wrap = clamp(dot(v_dome_normal_world, sun_n) * 0.5 + 0.5, 0.0, 1.0);
	float sss_factor = subsurface_strength * clamp(daylight_factor, 0.0, 1.0) * (0.35 + 0.65 * max(v_tip_mask, edge_m)) * (0.45 + 0.55 * sun_wrap) * (1.0 - 0.75 * snow_mask);

	ALBEDO = foliage_rgb;
	ROUGHNESS = clamp(mix(roughness_base, 0.32, wet_gloss_01) + snow_mask * 0.18, 0.22, 0.96);
	METALLIC = 0.0;
	SPECULAR = mix(0.24, 0.55, wet_gloss_01);
	BACKLIGHT = subsurface_color.rgb * sss_factor;
}

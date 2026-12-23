shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, blend_mix;

// WP-V02-E + WP-060-Q: True Thick Volumetric Waterfall Shader (Godot 4.7 Forward+)
// Eliminates paper-thin sticky noise strips by driving a 3D volumetric curtain mesh
// with 0.5-1.2m physical thickness inflation, turbulent aerated whitewater core,
// velocity-driven cascading UV displacement, and a depth-faded plunge-pool mist collar.
// WP-060-Q upgrades:
//   - Strict sluice-gate physical conservation gate (`discharge_rate`): when closed
//     (`discharge_rate <= 0.0001`), inflation collapses cleanly and fragments discard with
//     ALPHA = 0.0 & EMISSION = 0.0 -> ZERO fake always-on waterfall curtains when dry!
//   - Independently gated plunge-pool contact mist (`contact_mist_intensity`) and spray.
//   - Unified SeedLightingFrame linear sun/sky illumination with forward-scattering mist glow
//     strictly gated by daylight and discharge (zero nighttime glow).

#include "res://shaders/seed_horizon_aerial.gdshaderinc"

uniform int render_style : hint_range(0, 1) = 0;
uniform int optics_tier : hint_range(0, 4) = 3;

uniform sampler2D depth_texture : hint_depth_texture, repeat_disable, filter_nearest;

// True physical waterfall thickness (0.5m - 1.2m thick volumetric water column)
uniform float curtain_thickness_m : hint_range(0.5, 1.2) = 0.88;
uniform float fall_speed_mps : hint_range(1.0, 24.0) = 9.2;
uniform float drop_height_m : hint_range(1.0, 60.0) = 14.0;
uniform float sim_time = 0.0;

// WP-060-Q Sluice-gate physical conservation & plunge-pool contact mist controls
// discharge_rate <= 0.0001 -> completely transparent/inactive (0 fake water when dry!)
uniform float discharge_rate : hint_range(0.0, 2.0) = 1.0;
uniform float contact_mist_intensity : hint_range(0.0, 2.0) = 1.0;
uniform float splash_spray_intensity : hint_range(0.0, 2.0) = 0.85;

// Turbulent aerated whitewater core & plunge-pool mist collar
uniform float aeration_core_strength : hint_range(0.0, 1.5) = 0.95;
uniform float core_turbulence_amp_m : hint_range(0.05, 0.65) = 0.24;
uniform float plunge_mist_height_01 : hint_range(0.05, 0.55) = 0.28;
uniform float plunge_mist_flare_m : hint_range(0.25, 2.5) = 1.15;
uniform float depth_soft_fade_m : hint_range(0.1, 3.0) = 0.85;

// Palette & unified SeedLightingFrame linear lighting
uniform vec3 core_water_color : source_color = vec3(0.11, 0.44, 0.58);
uniform vec3 deep_vein_color : source_color = vec3(0.04, 0.20, 0.34);
uniform vec3 aerated_foam_color : source_color = vec3(0.91, 0.96, 1.0);
uniform vec3 mist_collar_color : source_color = vec3(0.84, 0.92, 0.97);
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
// Retain this parameter for legacy calibration readback.
uniform vec3 sun_direction = vec3(0.0, 1.0, 0.0);
uniform vec3 sun_color : source_color = vec3(1.0, 0.96, 0.88);
uniform float sun_energy : hint_range(0.0, 6.0) = 2.6;
uniform vec3 sky_ambient_color : source_color = vec3(0.36, 0.56, 0.84);
uniform float ambient_energy : hint_range(0.0, 2.0) = 0.42;
uniform float lighting_exposure : hint_range(0.2, 3.0) = 1.05;
uniform vec3 sky_night_reflect : source_color = vec3(0.035, 0.055, 0.105);
uniform float voxel_step_size_m : hint_range(0.0625, 0.5) = 0.125;

varying vec3 v_world_pos;
varying vec3 v_world_normal;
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
	if (optics_tier < 3) {
		return vnoise(p);
	}
	float v = 0.0;
	float amp = 0.55;
	for (int i = 0; i < 3; i++) {
		v += vnoise(p) * amp;
		p = p * vec2(1.95, 2.15) + vec2(3.7, 1.9);
		amp *= 0.48;
	}
	return v;
}

// Advection by travel time from the lip. Multiplying elapsed time by
// local velocity used to stretch the streaks more each second.
float fall_phase(float drop, float flow) {
	float entry_speed = max(0.1, fall_speed_mps * mix(0.22, 0.52, clamp(flow, 0.0, 1.0)));
	float distance_m = max(drop_height_m, 0.01) * drop;
	float speed = sqrt(entry_speed * entry_speed + 19.62 * distance_m);
	float travel_s = (2.0 * distance_m) / (entry_speed + speed);
	return (travel_s - sim_time) * 3.6;
}

void vertex() {
	// UV.y = 0 at cliff lip crest, UV.y = 1 at plunge pool base
	float drop_t = clamp(UV.y, 0.0, 1.0);
	v_drop_01 = drop_t;

	// Sluice-gate flow conservation gate: strictly 0 when discharge_rate <= 0.0001
	float flow_gate = smoothstep(0.0001, 0.04, discharge_rate);
	float flow_scale = clamp(discharge_rate, 0.0, 1.5);
	float scroll_y = fall_phase(drop_t, flow_scale);
	vec2 surge_uv = vec2(UV.x * 5.2, scroll_y);
	float surge_a = fbm_cascade(surge_uv);
	float surge_b = fbm_cascade(surge_uv * vec2(2.1, 1.45) + vec2(4.2, 1.35));
	float surge = mix(surge_a, surge_b, 0.42);
	v_surge_intensity = surge;

	// Plunge-pool volumetric mist collar flaring smoothly near bottom impact zone
	float collar_start = clamp(1.0 - plunge_mist_height_01, 0.2, 0.95);
	float collar = smoothstep(collar_start, 1.0, drop_t);
	v_plunge_collar = collar;

	// Physical half-thickness volumetric inflation along local normal (0.5m..1.2m total column depth)
	float half_thick = curtain_thickness_m * 0.5 * mix(0.35, 1.0, clamp(flow_scale, 0.0, 1.0));
	float thickness_envelope = 0.72 + 0.38 * smoothstep(0.0, 0.65, drop_t);
	float billow_offset = (surge - 0.42) * core_turbulence_amp_m * (0.55 + 0.75 * drop_t);
	float mist_gain = clamp(contact_mist_intensity, 0.0, 2.0);
	float collar_flare = collar * collar * plunge_mist_flare_m * (0.65 + 0.55 * surge_b) * mist_gain;

	float total_inflate = (half_thick * thickness_envelope + billow_offset + collar_flare) * flow_gate;
	if (render_style == 1) {
		float step_m = max(voxel_step_size_m, 0.0625);
		total_inflate = floor(total_inflate / step_m + 0.5) * step_m;
	}

	vec3 safe_n = length(NORMAL) > 1e-4 ? normalize(NORMAL) : vec3(0.0, 0.0, 1.0);
	VERTEX += safe_n * total_inflate;

	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = normalize((MODEL_MATRIX * vec4(safe_n, 0.0)).xyz);
}

void fragment() {
	// Strict sluice-gate physical conservation: dry sluice renders 100% transparent/inactive
	float flow_gate = smoothstep(0.0001, 0.04, discharge_rate);
	if (discharge_rate <= 0.0001 || flow_gate <= 1e-4) {
		ALPHA = 0.0;
		EMISSION = vec3(0.0);
		discard;
	}

	vec3 world_n = normalize(v_world_normal);
	if (!FRONT_FACING) {
		world_n = -world_n;
	}
	vec3 world_v = normalize(CAMERA_POSITION_WORLD - v_world_pos);
	float ndotv = clamp(abs(dot(world_n, world_v)), 0.08, 1.0);

	float flow_strength = clamp(discharge_rate, 0.0, 1.25);
	float mist_gate = clamp(contact_mist_intensity, 0.0, 2.0) * flow_gate;
	float spray_gate = clamp(splash_spray_intensity, 0.0, 2.0) * flow_gate;

	// Velocity-driven dual-layer UV displacement for thick churning water ropes
	vec2 base_uv = UV;
	if (render_style == 1) {
		float px = 24.0;
		base_uv = floor(UV * px) / px;
	}
	float phase = fall_phase(base_uv.y, flow_strength);
	float warp_x = (v_surge_intensity - 0.5) * 0.32;
	if (optics_tier >= 3) {
		warp_x += (vnoise(vec2(base_uv.x * 4.5, phase * 0.55)) - 0.5) * 0.16;
	}
	vec2 fast_vein_uv = vec2(base_uv.x * 12.0 + warp_x, phase * 1.45);
	vec2 deep_core_uv = vec2(base_uv.x * 4.2 - warp_x * 0.7, phase * 0.62);

	float fast_streaks = fbm_cascade(fast_vein_uv);
	float core_churn = fbm_cascade(deep_core_uv);

	// Effective optical column thickness through the 0.5-1.2m water curtain
	float optical_thickness = curtain_thickness_m * clamp(flow_strength, 0.2, 1.25) * (0.75 + 0.45 * v_surge_intensity) / mix(1.0, ndotv, 0.55);
	float core_absorption = 1.0 - exp(-optical_thickness * 1.15);

	// Turbulent aerated whitewater core: intensifies with drop speed, crest lip, and plunge impact
	float lip_foam = (1.0 - smoothstep(0.0, 0.16, v_drop_01)) * (0.18 + 0.45 * core_churn);
	float drop_aeration = smoothstep(0.04, 0.90, v_drop_01);
	float streak_foam = smoothstep(0.38, 0.76, fast_streaks * 0.73 + core_churn * 0.32);
	float eff_plunge_collar = clamp(v_plunge_collar * mist_gate * (0.48 + core_churn), 0.0, 1.0);
	float spray = drop_aeration * streak_foam * (0.42 + 0.52 * spray_gate);
	float aeration = clamp(((lip_foam + spray) * sqrt(flow_strength) + eff_plunge_collar * 0.85) * aeration_core_strength, 0.0, 1.0);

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

	// Unified linear sun/sky lighting + forward-scattering translucency through sunlit mist
	float day = clamp(daylight_factor, 0.0, 1.0);
	vec3 sun_n = length(seed_sun_dir) > 1e-4 ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);
	float sun_elev = clamp(sun_n.y, 0.0, 1.0);
	float sun_wrap = clamp(dot(world_n, sun_n) * 0.5 + 0.5, 0.0, 1.0);
	float back_scatter = pow(clamp(dot(-world_v, sun_n), 0.0, 1.0), 3.0) * smoothstep(0.04, 0.25, sun_elev);
	vec3 light_tint = mix(sky_ambient_color * clamp(ambient_energy * 1.4, 0.2, 1.2), sun_color * clamp(sun_energy / 2.6, 0.4, 1.35), sun_wrap * 0.65);

	vec3 water_body = mix(core_water_color, deep_vein_color, clamp(core_absorption * (1.1 - core_churn), 0.0, 0.85));
	vec3 aerated_body = mix(water_body, aerated_foam_color, aeration);
	vec3 final_rgb = mix(aerated_body, mist_collar_color, eff_plunge_collar * 0.72);
	final_rgb *= mix(vec3(0.22), mix(vec3(1.0), light_tint, 0.42), day);

	// High opacity in thick whitewater core, softly feathering at plunge mist skirt & rock seams
	float base_alpha = mix(0.76, 0.97, clamp(core_absorption * 0.5 + aeration * 0.55, 0.0, 1.0));
	float discharge_alpha = clamp(flow_gate * mix(0.45, 1.0, clamp(discharge_rate, 0.0, 1.0)), 0.0, 1.0);
	float final_alpha = clamp(base_alpha * edge_profile * collar_fade * mix(0.35, 1.0, depth_soft) * discharge_alpha, 0.0, 0.98);

	ALBEDO = final_rgb;
	// Forward-scattered sunlit spray sheen only during day & active discharge (0 at night / when dry)
	float sss_energy = (0.045 * aeration + 0.075 * eff_plunge_collar * back_scatter) * day * flow_gate * clamp(lighting_exposure, 0.5, 1.8) * clamp(sun_energy / 2.6, 0.0, 1.0);
	EMISSION = mix(aerated_foam_color, sun_color, 0.45) * sss_energy;
	ROUGHNESS = clamp(mix(0.14, 0.52, max(aeration, eff_plunge_collar)), 0.10, 0.75);
	METALLIC = 0.0;
	SPECULAR = mix(0.68, 0.28, eff_plunge_collar) * mix(0.32, 1.0, day);
	ALPHA = final_alpha;

	if (aerial_fog_enabled) {
		float aerial_t = 1.0;
		FOG = seed_eval_aerial_fog_output(CAMERA_POSITION_WORLD, v_world_pos, day, sky_night_reflect, aerial_t);
	}
}

shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, blend_mix;

// WP-V02-E: Thick Volumetric Interactive Water Surface Shader (Godot 4.7 Forward+)
// Decouples visual rendering style from Rust SWE / MLS-MPM physics:
//   render_style = 0 -> Optical Caustic Depth (Opt 2)
//   render_style = 1 -> Stylized Stepped-Voxel Water (Opt 1)
// Both styles respond identically to physical heightfield/velocity/depth textures,
// bucket scooping/pouring, splashes, waterwheel impulse, vessel wakes, and water spells.
// Includes night-safe Fresnel clamping so water never glows artificially at night.

uniform int render_style : hint_range(0, 1) = 0;

// Authoritative physical textures updated by Rust SWE / MLS-MPM simulation
// physical_height_tex: R = surface height offset (m), G = depth (m), B = disturbance/foam, A = obstacle mask
uniform sampler2D physical_height_tex : filter_linear, repeat_disable;
// physical_velocity_tex: R = vx (m/s), G = vz (m/s), B = vy splash impulse, A = vorticity
uniform sampler2D physical_velocity_tex : filter_linear, repeat_disable;
uniform sampler2D depth_texture : hint_depth_texture, repeat_disable, filter_nearest;
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear_mipmap;

uniform vec2 domain_origin_xz = vec2(-64.0, -64.0);
uniform vec2 domain_size_xz = vec2(128.0, 128.0);
uniform float sim_time = 0.0;

// Stylized Opt 1 voxel quantization controls (visual-only; zero physics mutation)
uniform float voxel_step_size_m : hint_range(0.0625, 0.5) = 0.125;
uniform float voxel_normal_snap : hint_range(0.0, 1.0) = 0.72;
uniform int voxel_depth_bands : hint_range(3, 8) = 5;

// Real physical interaction impulses (identical in Opt 1 & Opt 2)
// splash_impulse: xy = world XZ, z = amplitude (m), w = age (s)
uniform vec4 splash_impulse = vec4(0.0, 0.0, 0.0, 0.0);
// bucket_scoop_impulse: xy = world XZ, z = signed scoop(-)/pour(+) amplitude (m), w = age (s)
uniform vec4 bucket_scoop_impulse = vec4(0.0, 0.0, 0.0, 0.0);
// waterwheel_wake: xy = wheel XZ, z = angular speed (rad/s), w = wheel radius (m)
uniform vec4 waterwheel_wake = vec4(0.0, 0.0, 0.0, 0.0);
// vessel_wake: xy = vessel XZ, z = heading (rad), w = speed (m/s)
uniform vec4 vessel_wake = vec4(0.0, 0.0, 0.0, 0.0);
// spell_ripple: xy = spell XZ, z = intensity, w = age (s)
uniform vec4 spell_ripple = vec4(0.0, 0.0, 0.0, 0.0);

// Wind & wave coupling
uniform vec2 wind_dir_xz = vec2(0.85, 0.52);
uniform float wind_speed_mps : hint_range(0.0, 30.0) = 4.0;
uniform float wave_amplitude_m : hint_range(0.0, 0.6) = 0.055;

// Optical Beer-Lambert depth absorption & night-safe Fresnel lighting
uniform float water_ior : hint_range(1.01, 1.55) = 1.333;
uniform vec3 absorption_coeff = vec3(0.46, 0.15, 0.07);
uniform vec3 shallow_tint : source_color = vec3(0.14, 0.58, 0.62);
uniform vec3 deep_tint : source_color = vec3(0.02, 0.11, 0.19);
uniform vec3 caustic_tint : source_color = vec3(0.68, 0.94, 0.98);
uniform vec3 foam_color : source_color = vec3(0.90, 0.96, 0.99);
uniform vec3 refraction_tint : source_color = vec3(0.82, 0.94, 0.96);
uniform float refraction_strength : hint_range(0.0, 0.12) = 0.032;
uniform float caustic_strength : hint_range(0.0, 2.0) = 0.85;
uniform float shore_foam_depth_m : hint_range(0.05, 1.5) = 0.42;

// Time-of-day / night Fresnel suppression (prevents glowing water at night)
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform vec3 sun_direction = vec3(0.35, 0.80, 0.48);
uniform vec3 sun_color : source_color = vec3(1.0, 0.96, 0.88);
uniform vec3 sky_day_reflect : source_color = vec3(0.54, 0.76, 0.94);
uniform vec3 sky_night_reflect : source_color = vec3(0.035, 0.055, 0.105);
uniform float night_fresnel_cap : hint_range(0.05, 0.45) = 0.22;

varying vec3 v_world_pos;
varying vec2 v_vel_xz;
varying float v_phys_depth;
varying float v_contact_foam;
varying float v_interaction_foam;

vec2 world_to_domain_uv(vec2 xz) {
	vec2 safe_size = max(domain_size_xz, vec2(0.001));
	return clamp((xz - domain_origin_xz) / safe_size, vec2(0.0), vec2(1.0));
}

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float value_noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float eval_radial_ring(vec2 xz, vec4 src, float wave_k, float wave_omega, float spatial_decay, float time_decay, out float foam_out) {
	foam_out = 0.0;
	if (abs(src.z) <= 1e-4) {
		return 0.0;
	}
	float age = max(src.w, 0.0);
	float dist = length(xz - src.xy);
	float ring_front = age * (wave_omega / max(wave_k, 0.1));
	float front_mask = exp(-abs(dist - ring_front) * 0.55);
	float env = exp(-dist * spatial_decay - age * time_decay);
	float wave = cos(dist * wave_k - age * wave_omega);
	foam_out = clamp(abs(src.z) * env * (0.45 + 0.55 * front_mask) * 2.2, 0.0, 1.0);
	return src.z * env * wave;
}

float eval_waterwheel_churn(vec2 xz, out float foam_out) {
	foam_out = 0.0;
	float omega = abs(waterwheel_wake.z);
	float radius = max(waterwheel_wake.w, 0.2);
	if (omega <= 0.05) {
		return 0.0;
	}
	float dist = length(xz - waterwheel_wake.xy);
	float env = exp(-dist / (radius * 1.65));
	float churn = sin(dist * 4.8 - sim_time * (3.2 + omega * 2.2)) * 0.065 * clamp(omega * 0.35, 0.0, 1.4);
	foam_out = clamp(env * clamp(omega * 0.38, 0.0, 1.0), 0.0, 1.0);
	return churn * env;
}

float eval_vessel_kelvin_wake(vec2 xz, out float foam_out) {
	foam_out = 0.0;
	float speed = vessel_wake.w;
	if (speed <= 0.1) {
		return 0.0;
	}
	vec2 rel = xz - vessel_wake.xy;
	float hdg = vessel_wake.z;
	// Matches Godot / Rust vessel convention: bow forward = (-sin(hdg), -cos(hdg))
	vec2 fwd = vec2(-sin(hdg), -cos(hdg));
	vec2 stbd = vec2(cos(hdg), -sin(hdg));
	float aft_dist = -dot(rel, fwd);
	float lat_dist = abs(dot(rel, stbd));
	if (aft_dist <= 0.2) {
		return 0.0;
	}
	const float KELVIN_TAN = 0.35355339;
	float half_w = aft_dist * KELVIN_TAN;
	float edge_d = abs(lat_dist - half_w);
	float inside = 1.0 - smoothstep(half_w, half_w + 1.8, lat_dist);
	float decay = exp(-aft_dist * 0.032) * clamp(speed * 0.18, 0.0, 1.25);

	float crest = exp(-edge_d * edge_d * 0.85) * sin(aft_dist * 1.8 - lat_dist * 3.8 - sim_time * 4.2);
	float stern_wash = inside * 0.40 * cos(aft_dist * 1.4 - sim_time * 3.5);
	foam_out = clamp((exp(-edge_d * edge_d * 1.6) + inside * 0.38) * decay, 0.0, 1.0);
	return (crest + stern_wash) * 0.18 * decay;
}

float eval_physical_surface(
	vec2 world_xz,
	out float out_depth,
	out vec2 out_vel,
	out float out_contact,
	out float out_interact_foam
) {
	vec2 uv = world_to_domain_uv(world_xz);
	vec4 h_samp = textureLod(physical_height_tex, uv, 0.0);
	vec4 v_samp = textureLod(physical_velocity_tex, uv, 0.0);

	float base_h = h_samp.r;
	out_depth = max(h_samp.g, 0.05);
	out_vel = v_samp.rg;
	out_contact = clamp(h_samp.b + h_samp.a, 0.0, 1.0);

	float dir_len = length(wind_dir_xz);
	vec2 w_dir = dir_len > 1e-4 ? (wind_dir_xz / dir_len) : vec2(1.0, 0.0);
	vec2 w_perp = vec2(-w_dir.y, w_dir.x);
	float wind_gain = clamp(0.35 + wind_speed_mps * 0.11, 0.25, 2.2);

	vec2 advected_xz = world_xz - out_vel * sim_time * 0.45;
	float p1 = dot(advected_xz, w_dir) * 0.92 + sim_time * (1.85 + wind_speed_mps * 0.14);
	float p2 = dot(advected_xz, w_perp * 0.78 + w_dir * 0.62) * 1.68 - sim_time * 2.35;
	float ambient_wave = (sin(p1) * 0.62 + sin(p2) * 0.38) * wave_amplitude_m * wind_gain;

	float f_splash = 0.0;
	float f_bucket = 0.0;
	float f_spell = 0.0;
	float f_wheel = 0.0;
	float f_vessel = 0.0;

	float h_splash = eval_radial_ring(world_xz, splash_impulse, 5.4, 7.6, 0.38, 1.25, f_splash);
	float h_bucket = eval_radial_ring(world_xz, bucket_scoop_impulse, 6.2, 6.4, 0.65, 1.60, f_bucket);
	float h_spell = eval_radial_ring(world_xz, spell_ripple, 4.2, 8.8, 0.22, 0.95, f_spell);
	float h_wheel = eval_waterwheel_churn(world_xz, f_wheel);
	float h_vessel = eval_vessel_kelvin_wake(world_xz, f_vessel);

	out_interact_foam = clamp(f_splash + f_bucket + f_spell + f_wheel + f_vessel + abs(v_samp.b) * 0.6, 0.0, 1.0);
	float phys_total = base_h + ambient_wave + h_splash + h_bucket + h_spell + h_wheel + h_vessel;

	// Opt 1 (Stylized Stepped-Voxel): visually step height displacement while keeping full physical responsiveness
	if (render_style == 1) {
		float step_m = max(voxel_step_size_m, 0.0625);
		return floor(phys_total / step_m + 0.5) * step_m;
	}
	return phys_total;
}

float eval_dual_caustics(vec2 xz, vec2 vel, float t) {
	vec2 flow = vel * 0.35;
	vec2 uv_a = xz * 0.68 - flow * t + vec2(t * 0.24, -t * 0.19);
	vec2 uv_b = xz * 1.14 - flow * t * 1.3 + vec2(-t * 0.31, t * 0.27);
	float n_a = value_noise(uv_a + vec2(value_noise(uv_a * 1.7), value_noise(uv_a * 1.3 + 4.1)) * 0.85);
	float n_b = value_noise(uv_b + vec2(value_noise(uv_b * 1.5 + 2.3), value_noise(uv_b * 1.9)) * 0.85);
	float ridge_a = pow(1.0 - abs(n_a * 2.0 - 1.0), 3.2);
	float ridge_b = pow(1.0 - abs(n_b * 2.0 - 1.0), 3.2);
	return clamp((ridge_a * 0.58 + ridge_b * 0.52), 0.0, 1.2);
}

void vertex() {
	vec3 world_base = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec2 sample_xz = world_base.xz;
	if (render_style == 1) {
		float cell = max(voxel_step_size_m, 0.0625);
		sample_xz = floor(world_base.xz / cell + 0.5) * cell;
	}

	float depth_c = 1.0;
	vec2 vel_c = vec2(0.0);
	float contact_c = 0.0;
	float interact_c = 0.0;
	float h_c = eval_physical_surface(sample_xz, depth_c, vel_c, contact_c, interact_c);

	float eps = render_style == 1 ? max(voxel_step_size_m * 2.0, 0.25) : 0.25;
	float d_t = 0.0;
	vec2 v_t = vec2(0.0);
	float c_t = 0.0;
	float i_t = 0.0;
	float h_px = eval_physical_surface(sample_xz + vec2(eps, 0.0), d_t, v_t, c_t, i_t);
	float h_pz = eval_physical_surface(sample_xz + vec2(0.0, eps), d_t, v_t, c_t, i_t);

	vec3 tx = normalize(vec3(eps, h_px - h_c, 0.0));
	vec3 tz = normalize(vec3(0.0, h_pz - h_c, eps));
	vec3 world_n = normalize(cross(tz, tx));

	if (render_style == 1) {
		vec3 stepped_n = normalize(floor(world_n * 4.0 + 0.5) / 4.0 + vec3(0.0, 0.001, 0.0));
		world_n = normalize(mix(world_n, stepped_n, voxel_normal_snap));
	}

	VERTEX.y += h_c;
	NORMAL = normalize((inverse(MODEL_MATRIX) * vec4(world_n, 0.0)).xyz);

	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_vel_xz = vel_c;
	v_phys_depth = depth_c;
	v_contact_foam = contact_c;
	v_interaction_foam = interact_c;
}

void fragment() {
	vec2 eval_xz = v_world_pos.xz;
	if (render_style == 1) {
		float cell = max(voxel_step_size_m, 0.0625);
		eval_xz = floor(v_world_pos.xz / cell) * cell;
	}

	vec3 n = normalize(NORMAL);
	if (!FRONT_FACING) {
		n = -n;
	}

	// Micro-ripple normal perturbation (smooth in Opt 2, quantized facets in Opt 1)
	vec2 ripple_uv = eval_xz * 1.45 - v_vel_xz * sim_time * 0.5 + vec2(sim_time * 0.35, -sim_time * 0.28);
	float rn_x = value_noise(ripple_uv) - 0.5;
	float rn_z = value_noise(ripple_uv * 1.37 + vec2(7.3, 3.1)) - 0.5;
	float micro_amp = render_style == 1 ? 0.06 : 0.11;
	n = normalize(n + vec3(rn_x * micro_amp, 0.0, rn_z * micro_amp));

	vec3 v = normalize(VIEW);
	float ndotv = clamp(dot(n, v), 0.0, 1.0);

	// Reconstruct scene depth behind water surface (reverse-Z Forward+ safe)
	float raw_depth = texture(depth_texture, SCREEN_UV).r;
	vec4 view_pos = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, raw_depth, 1.0);
	float safe_w = abs(view_pos.w) < 1e-6 ? 1e-6 : view_pos.w;
	view_pos.xyz /= safe_w;
	float scene_depth = -view_pos.z;
	float water_frag_depth = -VERTEX.z;
	float screen_thickness = max(scene_depth - water_frag_depth, 0.0);

	// Combine authoritative Rust physical water depth with scene depth for exact optical column
	float optical_depth = max(v_phys_depth, min(screen_thickness, 18.0));
	float day = clamp(daylight_factor, 0.0, 1.0);
	float sun_elev = clamp(normalize(sun_direction).y, 0.0, 1.0);

	// Beer-Lambert exponential absorption: T = exp(-sigma_a * depth)
	vec3 beer_transmittance = exp(-absorption_coeff * optical_depth);
	float depth_blend = 1.0 - clamp((beer_transmittance.g + beer_transmittance.b) * 0.5, 0.0, 1.0);

	// Opt 1 stepped voxel depth banding vs Opt 2 continuous optical absorption
	float effective_depth_blend = depth_blend;
	if (render_style == 1) {
		float bands = float(max(voxel_depth_bands, 3));
		effective_depth_blend = floor(depth_blend * bands + 0.5) / bands;
	}

	// Screen-space refracted bed color (active in Opt 2; softly stylized in Opt 1)
	vec2 refract_uv = clamp(SCREEN_UV + n.xz * refraction_strength * (render_style == 1 ? 0.35 : 1.0), vec2(0.001), vec2(0.999));
	vec3 refracted_scene = texture(screen_texture, refract_uv).rgb * refraction_tint;
	vec3 volume_tint = mix(shallow_tint, deep_tint, effective_depth_blend);
	// Darken volume body appropriately at night so deep water stays rich, never glowing
	volume_tint *= mix(0.24, 1.0, day);
	vec3 absorbed_water = mix(volume_tint, refracted_scene * beer_transmittance, clamp((1.0 - effective_depth_blend) * (render_style == 1 ? 0.30 : 0.62), 0.0, 0.72));

	// Dual-layer caustics (strictly gated by daylight & shallow-to-mid depth)
	float caustic_raw = eval_dual_caustics(eval_xz, v_vel_xz, sim_time);
	if (render_style == 1) {
		caustic_raw = step(0.46, caustic_raw) * 0.85;
	}
	float caustic_depth_fade = exp(-optical_depth * 0.24) * smoothstep(0.02, 0.18, optical_depth);
	float caustic_day_gate = day * smoothstep(0.02, 0.25, sun_elev);
	vec3 caustic_contrib = caustic_tint * sun_color * caustic_raw * caustic_strength * caustic_depth_fade * caustic_day_gate;

	// Schlick Fresnel reflection with strict night-luminance cap (never glowing bright at night!)
	float inv_ior = (1.0 - water_ior) / (1.0 + water_ior);
	float f0 = clamp(inv_ior * inv_ior, 0.02, 0.08);
	float om = 1.0 - ndotv;
	float om2 = om * om;
	float fresnel_raw = f0 + (1.0 - f0) * (om2 * om2 * om);
	float max_fresnel = mix(night_fresnel_cap, 0.90, day);
	float fresnel = clamp(fresnel_raw, 0.0, max_fresnel);

	vec3 sky_reflect = mix(sky_night_reflect, sky_day_reflect, day);
	if (render_style == 1) {
		fresnel = floor(fresnel * 4.0 + 0.5) / 4.0;
	}

	// Shore, obstacle, velocity, bucket, waterwheel, spell, and vessel-wake contact foam
	float foam_noise = value_noise(eval_xz * 2.35 - v_vel_xz * sim_time * 0.8 + vec2(sim_time * 0.4, -sim_time * 0.35));
	float shore_proximity = 1.0 - smoothstep(0.0, max(shore_foam_depth_m, 0.05), min(v_phys_depth, max(screen_thickness, 0.05)));
	float shore_foam = shore_proximity * smoothstep(0.28, 0.72, foam_noise + shore_proximity * 0.42);
	float flow_foam = clamp((length(v_vel_xz) - 1.35) * 0.26, 0.0, 0.55);
	float raw_foam = clamp(shore_foam * 0.85 + v_contact_foam * 0.65 + v_interaction_foam * 0.90 + flow_foam, 0.0, 1.0);
	float final_foam = render_style == 1 ? step(0.42, raw_foam) * 0.92 : smoothstep(0.18, 0.82, raw_foam);

	// Night-safe foam luminance (foam is lit by ambient/moon, never self-lit neon white!)
	vec3 shaded_foam = foam_color * mix(0.22, 1.0, day);

	vec3 water_surface_col = mix(absorbed_water + caustic_contrib * 0.55, sky_reflect, fresnel);
	ALBEDO = mix(water_surface_col, shaded_foam, final_foam);

	// Subtle daytime caustic sparkle only; strictly near-zero emission at night
	EMISSION = caustic_contrib * 0.14 * (1.0 - final_foam) * day;
	ROUGHNESS = clamp(mix(render_style == 1 ? 0.14 : 0.05, 0.44, final_foam), 0.04, 0.65);
	METALLIC = 0.0;
	SPECULAR = clamp(mix(mix(0.28, 0.88, day), 0.25, final_foam), 0.12, 0.92);
	ALPHA = clamp(mix(0.64, 0.96, max(effective_depth_blend, fresnel)) + final_foam * 0.22, 0.52, 0.98);
}

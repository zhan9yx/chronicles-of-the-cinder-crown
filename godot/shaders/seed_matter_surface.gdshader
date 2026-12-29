shader_type spatial;
render_mode cull_disabled, depth_draw_opaque, blend_mix;

// WP-MATTER Unified Cavity-Clipped Matter Surface & Garnish Shader (Godot 4.7 Forward+).
// Single shared shader covering all 7 container-matter domains without StandardMaterial3D
// and with ZERO hint_screen_texture overhead (RTX 4060 budget safe):
//   matter_class_id: 0=liquid, 1=viscous, 2=molten, 3=granular, 4=soil, 5=ember
//   surface_layer_mode: 0=none, 1=milk_foam, 2=ale_froth, 3=oil_sheen,
//                       4=cream_swirl, 5=slag_crust, 6=frost_rim
//   cavity_shape_id: 0=cylinder/frustum (radial clip), 1=rect (box SDF clip)
//   is_garnish_mode: true -> shades MultiMeshInstance3D / MeshInstance3D garnishes with
//                    optional gentle analytic bobbing in TIER_FAR_BATCHED.

uniform int matter_class_id : hint_range(0, 5) = 0;
uniform int surface_layer_mode : hint_range(0, 6) = 0;
uniform int cavity_shape_id : hint_range(0, 1) = 0;
uniform bool is_garnish_mode = false;

uniform vec4 albedo_color : source_color = vec4(0.30, 0.64, 0.74, 1.0);
uniform vec4 deep_color : source_color = vec4(0.08, 0.24, 0.34, 1.0);
uniform float roughness_val : hint_range(0.04, 1.0) = 0.12;
uniform float metallic_val : hint_range(0.0, 1.0) = 0.0;
uniform float opacity_val : hint_range(0.05, 1.0) = 0.85;
uniform vec4 emission_color : source_color = vec4(0.0, 0.0, 0.0, 1.0);
uniform float emission_energy : hint_range(0.0, 12.0) = 0.0;

uniform float viscosity_val : hint_range(0.05, 1.0) = 0.15;
uniform float fill_ratio : hint_range(0.0, 1.0) = 0.8;
uniform float surface_layer_strength : hint_range(0.0, 1.0) = 0.0;
uniform float meniscus_height_m : hint_range(0.0, 0.06) = 0.008;
uniform float heap_bump_m : hint_range(0.0, 0.35) = 0.0;
uniform vec2 cavity_half_extents = vec2(0.25, 0.25);

// Dynamic tilt-slosh normal & vertex perturbation (updated in TIER_NEAR_INTERACTIVE)
uniform vec2 tilt_vec2 = vec2(0.0, 0.0);
uniform float slosh_amp : hint_range(0.0, 1.0) = 0.0;
uniform float sim_time = 0.0;

// Far-LOD batched MultiMesh garnish shader bobbing (active only when is_garnish_mode == true)
uniform float bob_amplitude_m : hint_range(0.0, 0.05) = 0.0;
uniform float bob_frequency_hz : hint_range(0.1, 4.0) = 1.15;

varying vec2 v_cavity_uv;
varying vec3 v_world_pos;
varying float v_edge_01;
varying float v_heap_h;
varying vec4 v_vert_color;

float m_hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float m_noise2(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = m_hash21(i);
	float b = m_hash21(i + vec2(1.0, 0.0));
	float c = m_hash21(i + vec2(0.0, 1.0));
	float d = m_hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float m_fbm(vec2 p) {
	float v = 0.0;
	float amp = 0.5;
	for (int i = 0; i < 3; i++) {
		v += amp * m_noise2(p);
		p = p * 2.07 + vec2(13.7, -9.4);
		amp *= 0.5;
	}
	return v;
}

float cavity_edge_distance(vec2 centered_uv, int shape_id) {
	if (shape_id == 1) {
		return max(abs(centered_uv.x), abs(centered_uv.y));
	}
	return length(centered_uv);
}

vec3 srgb_to_lin_fast(vec3 c) {
	return pow(max(c, vec3(0.0)), vec3(2.2));
}

void vertex() {
	v_vert_color = COLOR;
	if (is_garnish_mode) {
		// INSTANCE_CUSTOM.x = phase radians, INSTANCE_CUSTOM.y = buoyant bob enable (1.0=yes, 0.0=fixed)
		float phase = INSTANCE_CUSTOM.x;
		float bob_mask = INSTANCE_CUSTOM.y;
		if (bob_amplitude_m > 0.0001 && bob_mask > 0.5) {
			float omega = sim_time * bob_frequency_hz * 6.2831853 + phase;
			float dy = sin(omega) * bob_amplitude_m;
			float pitch = cos(omega * 0.85) * bob_amplitude_m * 2.2;
			float roll = sin(omega * 0.65 + 1.1) * bob_amplitude_m * 1.8;
			VERTEX.y += dy + VERTEX.x * roll + VERTEX.z * pitch;
		}
		v_cavity_uv = UV;
		v_edge_01 = 0.0;
		v_heap_h = 0.0;
		v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	} else {
		vec2 centered = (UV - vec2(0.5)) * 2.0;
		float edge_01 = clamp(cavity_edge_distance(centered, cavity_shape_id), 0.0, 1.25);
		v_cavity_uv = centered;
		v_edge_01 = edge_01;

		float disp_y = 0.0;
		// Granular, soil, ember, or crusted molten heap displacement
		float dome = max(0.0, 1.0 - edge_01 * edge_01);
		if (heap_bump_m > 0.0001) {
			float grain_n = m_noise2(centered * 7.5 + vec2(3.1, 7.4));
			disp_y += heap_bump_m * dome * (0.78 + 0.22 * grain_n);
		}
		v_heap_h = disp_y;

		// Capillary meniscus lift along vessel cavity wall for liquids and viscous media
		if (matter_class_id <= 1 && meniscus_height_m > 0.0001) {
			float rim_curve = smoothstep(0.68, 1.0, clamp(edge_01, 0.0, 1.0));
			disp_y += rim_curve * meniscus_height_m * (1.0 - 0.35 * viscosity_val);
		}

		// Tilt-slosh plane + subtle dynamic oscillation for fluid / viscous / molten media
		if (matter_class_id <= 2) {
			vec2 safe_tilt = clamp(tilt_vec2, vec2(-0.65), vec2(0.65));
			float local_slope = dot(centered * cavity_half_extents, safe_tilt);
			float slosh_wave = sin(sim_time * (4.6 - 2.4 * viscosity_val) + dot(centered, vec2(2.6, 1.9)))
				* slosh_amp * 0.012 * (1.0 - 0.6 * viscosity_val) * (0.25 + 0.75 * clamp(edge_01, 0.0, 1.0));
			disp_y += clamp(local_slope, -0.06, 0.06) + slosh_wave;
		}

		VERTEX.y += disp_y;
		v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	}
}

void fragment() {
	if (is_garnish_mode) {
		vec3 g_col = albedo_color.rgb;
		if (dot(v_vert_color.rgb, vec3(1.0)) > 0.01) {
			g_col *= srgb_to_lin_fast(v_vert_color.rgb);
		}
		float micro = m_noise2(v_world_pos.xz * 38.0 + vec2(v_world_pos.y * 21.0, 0.0));
		ALBEDO = g_col * mix(0.92, 1.08, micro);
		ROUGHNESS = clamp(roughness_val + (micro - 0.5) * 0.06, 0.04, 1.0);
		METALLIC = clamp(metallic_val, 0.0, 1.0);
		SPECULAR = mix(0.46, 0.78, 1.0 - clamp(roughness_val, 0.0, 1.0));
		EMISSION = emission_color.rgb * max(emission_energy, 0.0);
		ALPHA = clamp(opacity_val, 0.05, 1.0);
	} else {
		float edge_01 = cavity_edge_distance(v_cavity_uv, cavity_shape_id);
		if (edge_01 > 1.02) {
			discard;
		}

		float rim_01 = clamp(edge_01, 0.0, 1.0);
		float depth_w = clamp((1.0 - rim_01 * rim_01) * (0.35 + 0.65 * fill_ratio), 0.0, 1.0);
		vec3 base_col = mix(albedo_color.rgb, deep_color.rgb, depth_w * 0.55);
		float rough = clamp(roughness_val, 0.04, 1.0);
		float metal = clamp(metallic_val, 0.0, 1.0);
		float alpha = clamp(opacity_val, 0.05, 1.0);
		vec3 emit = emission_color.rgb * max(emission_energy, 0.0);
		float spec = mix(0.45, 0.88, 1.0 - rough);

		vec3 n_view = normalize(NORMAL);
		vec3 v_view = normalize(VIEW);
		float ndotv = clamp(dot(n_view, v_view), 0.0, 1.0);
		float fresnel = pow(1.0 - ndotv, 4.0);

		// Subtle capillary ripple / granular micro-relief normal perturbation
		float t_flow = sim_time * mix(1.45, 0.25, viscosity_val);
		vec2 p_uv = v_cavity_uv * (matter_class_id >= 3 ? 14.0 : 6.0);
		float n_a = m_fbm(p_uv + vec2(t_flow * 0.35, -t_flow * 0.24));
		float n_b = m_fbm(p_uv * 1.9 + vec2(-t_flow * 0.28, t_flow * 0.41));

		vec2 grad = vec2(n_a - 0.5, n_b - 0.5) * (matter_class_id >= 3 ? 0.36 : mix(0.14, 0.04, viscosity_val));
		if (matter_class_id <= 2) {
			grad += clamp(tilt_vec2, vec2(-0.65), vec2(0.65)) * 0.55;
			// Meniscus rim inward normal bend
			float meniscus_ring = smoothstep(0.76, 1.0, rim_01);
			grad -= normalize(v_cavity_uv + vec2(1e-5)) * meniscus_ring * 0.22;
		}
		NORMAL = normalize(NORMAL + vec3(grad.x, 0.0, grad.y));

		// Granular, soil, and ember tactile shading
		if (matter_class_id == 3 || matter_class_id == 4) {
			float grain = m_noise2(v_cavity_uv * 28.0 + vec2(4.2, -7.1));
			float clod = m_fbm(v_cavity_uv * 9.5);
			float shade = mix(0.78, 1.16, grain * 0.55 + clod * 0.45);
			base_col *= shade;
			rough = clamp(rough + (grain - 0.5) * 0.14, 0.12, 0.96);
			if (metal > 0.5) {
				// Faceted coin/ore metallic glints
				float glint = smoothstep(0.76, 0.96, grain) * 0.28;
				base_col += vec3(glint) * albedo_color.rgb;
				rough = clamp(rough - glint * 0.35, 0.14, 0.92);
			}
			alpha = 1.0;
		} else if (matter_class_id == 5) {
			// Hearth ember bed: dark ash coals with glowing convective fissures
			float coal_cell = m_fbm(v_cavity_uv * 11.0 + vec2(sim_time * 0.05, 0.0));
			float pulse = 0.82 + 0.18 * sin(sim_time * 2.4 + coal_cell * 8.0);
			float fissure = 1.0 - smoothstep(0.24, 0.58, coal_cell);
			base_col = mix(base_col, srgb_to_lin_fast(vec3(0.08, 0.07, 0.065)), smoothstep(0.42, 0.72, coal_cell));
			emit = emission_color.rgb * max(emission_energy, 1.0) * fissure * pulse * (0.45 + 0.55 * (1.0 - rim_01 * 0.6));
			rough = mix(0.72, 0.92, smoothstep(0.35, 0.75, coal_cell));
			alpha = 1.0;
		}

		// Procedural Surface Layer modes (0..6)
		float layer_w = clamp(surface_layer_strength, 0.0, 1.0);
		if (layer_w > 0.001) {
			float ang = atan(v_cavity_uv.y, v_cavity_uv.x);
			if (surface_layer_mode == 1) {
				// 1: milk_foam - velvety cream ring + swirled micro-foam heart
				float swirl = 0.5 + 0.5 * sin(ang * 2.0 + rim_01 * 7.5 - sim_time * 0.18 + n_a * 3.2);
				float ring = smoothstep(0.46, 0.94, rim_01);
				float center_swirl = smoothstep(0.38, 0.80, swirl * (0.65 + 0.35 * n_b)) * (1.0 - rim_01 * 0.35);
				float foam_mask = clamp(max(ring * 0.92, center_swirl * 0.82) * layer_w, 0.0, 1.0);
				vec3 foam_col = srgb_to_lin_fast(vec3(0.95, 0.91, 0.84));
				base_col = mix(base_col, foam_col, foam_mask);
				rough = mix(rough, 0.62, foam_mask);
				alpha = mix(alpha, 0.98, foam_mask);
			} else if (surface_layer_mode == 2) {
				// 2: ale_froth - aerated micro-bubbles clinging to rim & patchy lace
				float bubbles = m_noise2(v_cavity_uv * 22.0 + vec2(sim_time * 0.08, -sim_time * 0.06));
				float rim_foam = smoothstep(0.52, 0.96, rim_01);
				float lace = smoothstep(0.48, 0.78, n_a * 0.6 + bubbles * 0.4) * (0.45 + 0.55 * rim_01);
				float froth_mask = clamp(max(rim_foam, lace) * layer_w, 0.0, 1.0);
				vec3 froth_col = srgb_to_lin_fast(vec3(0.96, 0.92, 0.80));
				base_col = mix(base_col, froth_col, froth_mask);
				rough = mix(rough, 0.56, froth_mask);
				alpha = mix(alpha, 0.96, froth_mask);
			} else if (surface_layer_mode == 3) {
				// 3: oil_sheen - thin-film iridescent specular shift along grazing angle & swirls
				float phase = (n_a * 5.2 + fresnel * 3.8 + sim_time * 0.25);
				vec3 irid = 0.5 + 0.5 * cos(phase + vec3(0.0, 2.094, 4.188));
				float sheen_mask = clamp((0.28 + 0.72 * fresnel) * smoothstep(0.32, 0.82, n_b) * layer_w, 0.0, 1.0);
				base_col = mix(base_col, base_col * 0.65 + srgb_to_lin_fast(irid) * 0.42, sheen_mask * 0.55);
				rough = mix(rough, 0.07, sheen_mask);
				spec = mix(spec, 0.96, sheen_mask);
			} else if (surface_layer_mode == 4) {
				// 4: cream_swirl - rich culinary spiral ribbon across thick stew or wax
				float spiral = 0.5 + 0.5 * sin(ang * 3.0 + rim_01 * 9.0 + n_a * 2.5);
				float ribbon = smoothstep(0.62, 0.90, spiral) * (1.0 - smoothstep(0.75, 1.0, rim_01));
				float swirl_mask = clamp(ribbon * layer_w, 0.0, 1.0);
				vec3 cream_col = srgb_to_lin_fast(vec3(0.90, 0.84, 0.70));
				base_col = mix(base_col, cream_col, swirl_mask);
				rough = mix(rough, 0.42, swirl_mask);
			} else if (surface_layer_mode == 5) {
				// 5: slag_crust - dark cooled islands drifting over molten emission fissures
				float crust_n = m_fbm(v_cavity_uv * 5.2 + vec2(sim_time * 0.04, -sim_time * 0.03));
				float island = smoothstep(0.36, 0.66, crust_n + rim_01 * 0.24);
				float crust_mask = clamp(island * layer_w, 0.0, 1.0);
				vec3 slag_col = srgb_to_lin_fast(vec3(0.11, 0.10, 0.10));
				base_col = mix(base_col, slag_col, crust_mask);
				rough = mix(rough, 0.86, crust_mask);
				metal = mix(metal, 0.18, crust_mask);
				float melt_glow = (1.0 - crust_mask) * (0.85 + 0.15 * sin(sim_time * 3.2 + crust_n * 6.0));
				emit = emission_color.rgb * max(emission_energy, 0.0) * melt_glow;
				alpha = 1.0;
			} else if (surface_layer_mode == 6) {
				// 6: frost_rim - crystalline icy ring clinging to chilled vessel wall
				float crystal = m_noise2(v_cavity_uv * 24.0);
				float rim_ice = smoothstep(0.64, 0.98, rim_01 + (crystal - 0.5) * 0.16);
				float frost_mask = clamp(rim_ice * layer_w, 0.0, 1.0);
				vec3 frost_col = srgb_to_lin_fast(vec3(0.84, 0.93, 0.99));
				base_col = mix(base_col, frost_col, frost_mask * 0.85);
				rough = mix(rough, 0.48, frost_mask);
				alpha = mix(alpha, 0.94, frost_mask);
			}
		}

		// Subtle Fresnel glaze for translucent liquids
		if (matter_class_id <= 1) {
			alpha = clamp(mix(alpha, min(alpha + 0.28, 0.96), fresnel * 0.75), 0.15, 1.0);
			CLEARCOAT = clamp((1.0 - rough) * 0.65, 0.0, 0.75);
			CLEARCOAT_ROUGHNESS = clamp(rough * 0.6, 0.04, 0.45);
		}

		ALBEDO = base_col;
		ROUGHNESS = clamp(rough, 0.04, 1.0);
		METALLIC = clamp(metal, 0.0, 1.0);
		SPECULAR = clamp(spec, 0.0, 1.0);
		EMISSION = emit;
		ALPHA = alpha;
	}
}

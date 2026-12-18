shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

// Blueprint §1.3 Multi-Page Voxel Atlas Shader (Forward+ Metal 4.0 compatible)
// albedo_ao_tex: RGB = sRGB voxel albedo, A = baked 26-neighborhood AO (never opacity).
uniform sampler2D albedo_ao_tex : source_color, filter_nearest, repeat_disable;
// mat_rg8_ba_tex: R = semantic_material_id low byte, G = high byte (u16), B = roughness, A = metallic.
uniform sampler2D mat_rg8_ba_tex : filter_nearest, repeat_disable;
// coverage_emissive_tex: R = translucent coverage/opacity, G = emissive intensity.
uniform sampler2D coverage_emissive_tex : filter_nearest, repeat_disable;

// Legacy M1 single-page fallback texture (R = mat_id u8, G = roughness, B = metallic, A = emission).
uniform sampler2D mat_id_tex : filter_nearest, repeat_disable;

uniform bool use_mat_rg8_ba_tex = true;
uniform bool use_coverage_emissive_tex = true;
uniform bool use_mat_id_tex = false;
uniform bool use_vertex_ao4 = false;
uniform bool is_translucent = false;

uniform float ao_strength : hint_range(0.0, 1.0) = 0.78;
uniform float emissive_strength : hint_range(0.0, 8.0) = 2.0;
uniform float wetness_factor : hint_range(0.0, 1.0) = 0.0;

uniform float default_roughness : hint_range(0.0, 1.0) = 0.84;
uniform float default_metallic : hint_range(0.0, 1.0) = 0.0;
uniform vec4 albedo_tint : source_color = vec4(1.0, 1.0, 1.0, 1.0);

// Procedural living eye / eyelid / skin channels (semantic IDs 30=eye_cornea, 31=eyelid_skin, 32=skin_living).
uniform float eye_blink_closed : hint_range(0.0, 1.0) = 0.0;
uniform float eye_pupil_dilation : hint_range(0.0, 1.0) = 0.5;
uniform vec4 eye_tint_color : source_color = vec4(0.85, 0.88, 0.86, 1.0);
uniform vec4 eye_eyelid_color : source_color = vec4(0.45, 0.36, 0.30, 1.0);
uniform float eye_night_glow : hint_range(0.0, 2.0) = 0.0;
uniform float eye_catchlight_gain : hint_range(0.0, 1.5) = 0.92;

// Ticket 312B Option B recessed micro-voxel eye + hard-edged integer-stepped sliding eyelid shutter.
uniform int eye_shutter_steps : hint_range(1, 8) = 4;
uniform int eye_shutter_step : hint_range(0, 8) = 0;
uniform float eye_recess_depth_vox : hint_range(0.0, 4.0) = 1.0;
uniform vec4 eye_mood_tint : source_color = vec4(1.0, 1.0, 1.0, 1.0);

void fragment() {
	vec4 albedo_ao = texture(albedo_ao_tex, UV);
	float texel_ao = clamp(albedo_ao.a, 0.0, 1.0);
	float vertex_ao = 1.0;
	if (use_vertex_ao4) {
		vertex_ao = clamp((COLOR.r + COLOR.g + COLOR.b + COLOR.a) * 0.25, 0.0, 1.0);
	}
	float combined_ao = min(texel_ao, vertex_ao);
	float ao_weight = clamp(ao_strength, 0.0, 1.0);
	float baked_ao = mix(1.0, combined_ao, ao_weight);
	vec3 base_albedo = albedo_ao.rgb * albedo_tint.rgb;

	int semantic_mat_id = 0;
	float roughness_val = default_roughness;
	float metallic_val = default_metallic;
	float coverage_val = 1.0;
	float emission_mask = 0.0;

	if (use_mat_rg8_ba_tex) {
		vec4 mat_sample = texture(mat_rg8_ba_tex, UV);
		semantic_mat_id = int(round(mat_sample.r * 255.0)) + int(round(mat_sample.g * 255.0)) * 256;
		roughness_val = clamp(mat_sample.b, 0.04, 1.0);
		metallic_val = clamp(mat_sample.a, 0.0, 1.0);
	} else if (use_mat_id_tex) {
		vec4 legacy_mat = texture(mat_id_tex, UV);
		semantic_mat_id = int(round(legacy_mat.r * 255.0));
		roughness_val = clamp(legacy_mat.g, 0.04, 1.0);
		metallic_val = clamp(legacy_mat.b, 0.0, 1.0);
		emission_mask = clamp(legacy_mat.a, 0.0, 1.0);
	}

	if (use_coverage_emissive_tex) {
		vec4 cov_emi = texture(coverage_emissive_tex, UV);
		coverage_val = clamp(cov_emi.r, 0.0, 1.0);
		emission_mask = clamp(cov_emi.g, 0.0, 1.0);
	}

	float wet = clamp(wetness_factor, 0.0, 1.0);
	float porous_darken = mix(1.0, 0.70, wet * (1.0 - metallic_val));
	base_albedo *= porous_darken;
	roughness_val = mix(roughness_val, min(roughness_val, 0.14), wet);

	// Water/fluid semantic ID (4) receives a slight specular lift on Forward+ Metal 4.0.
	float id_specular_lift = (semantic_mat_id == 4) ? 0.10 : 0.0;
	vec3 extra_emission = vec3(0.0);

	// Living eye cornea (ID 30): Option B recessed orbital socket + layered micro-voxel +
	// hard-edged integer-stepped sliding voxel eyelid shutter + nocturnal glow + hostile mood tint.
	if (semantic_mat_id == 30) {
		float steps_f = float(max(eye_shutter_steps, 1));
		float quantized_blink = (eye_shutter_step > 0)
			? clamp(float(eye_shutter_step) / steps_f, 0.0, 1.0)
			: floor(clamp(eye_blink_closed, 0.0, 1.0) * steps_f + 0.5) / steps_f;
		float shutter_mask = step(1.0 - quantized_blink, fract(UV.y * steps_f) + quantized_blink * 0.001);
		float blink = max(quantized_blink, shutter_mask * step(0.001, quantized_blink));
		float dil = clamp(eye_pupil_dilation, 0.0, 1.0);
		// Deepen pupil luminance as pupil dilates and apply recessed orbital socket cavity shadow.
		float pupil_darken = mix(1.0, 0.42, dil);
		float socket_cavity_ao = clamp(1.0 - clamp(eye_recess_depth_vox, 0.0, 4.0) * 0.06, 0.76, 1.0);
		vec3 live_eye = base_albedo * eye_tint_color.rgb * eye_mood_tint.rgb * pupil_darken * socket_cavity_ao;
		// Sharp wet-cornea view-dependent catchlight glint.
		float ndotv = clamp(dot(normalize(NORMAL), normalize(VIEW)), 0.0, 1.0);
		float catchlight = pow(ndotv, 18.0) * 0.45 * clamp(eye_catchlight_gain, 0.0, 1.5);
		live_eye = min(live_eye + vec3(catchlight), vec3(1.0));
		base_albedo = mix(live_eye, eye_eyelid_color.rgb, blink);
		roughness_val = mix(0.05, 0.72, blink);
		metallic_val = 0.0;
		id_specular_lift = mix(0.46, 0.0, blink);
		extra_emission = eye_tint_color.rgb * eye_mood_tint.rgb * max(eye_night_glow, 0.0) * (1.0 - blink);
	} else if (semantic_mat_id == 31 || semantic_mat_id == 32) {
		// Eyelid skin (31) and living avatar skin (32): softer organic wrap roughness.
		roughness_val = clamp(mix(roughness_val, 0.66, 0.5), 0.35, 0.85);
	}

	ALBEDO = base_albedo * baked_ao;
	ROUGHNESS = roughness_val;
	METALLIC = metallic_val;
	SPECULAR = clamp(mix(0.5, 0.86, wet) + id_specular_lift, 0.0, 1.0);
	AO = baked_ao;
	AO_LIGHT_AFFECT = 0.45 * ao_weight;
	EMISSION = base_albedo * emission_mask * emissive_strength + extra_emission;

	if (is_translucent) {
		ALPHA = coverage_val;
	} else {
		ALPHA = 1.0;
	}
}

shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

// Multi-state physically grounded surface shader (M2 Wave 215B + Turn 24 semantic IDs 1..32).
// Supports wetness, world-up snow accumulation, blackbody heat glow, crystalline frost,
// carbon char, emissive runes, viscous slime, living eye cornea (ID 30), eyelid skin (ID 31),
// living skin (ID 32), and RTX 30-series runtime quality tiers (0=Low, 1=Medium, 2=High, 3=Ultra).

uniform vec4 base_albedo : source_color = vec4(0.55, 0.55, 0.55, 1.0);
uniform float base_roughness : hint_range(0.04, 1.0) = 0.78;
uniform float base_metallic : hint_range(0.0, 1.0) = 0.0;
uniform float base_specular : hint_range(0.0, 1.0) = 0.5;
uniform float porosity_01 : hint_range(0.0, 1.0) = 0.45;
uniform float ao_strength : hint_range(0.0, 1.0) = 0.75;

// Dynamic surface state channels (mutated in-place on pooled ShaderMaterials, zero allocations).
uniform float wetness_01 : hint_range(0.0, 1.0) = 0.0;
uniform float snow_cover_01 : hint_range(0.0, 1.0) = 0.0;
uniform float heat_glow_01 : hint_range(0.0, 1.0) = 0.0;
uniform float frost_01 : hint_range(0.0, 1.0) = 0.0;
uniform float char_01 : hint_range(0.0, 1.0) = 0.0;
uniform float emissive_01 : hint_range(0.0, 4.0) = 0.0;
uniform vec4 emissive_color : source_color = vec4(1.0, 0.62, 0.22, 1.0);
uniform float slime_01 : hint_range(0.0, 1.0) = 0.0;
uniform vec4 slime_color : source_color = vec4(0.24, 0.62, 0.28, 1.0);

// Semantic material compatibility (docs/architecture_research/semantic_material_table.json IDs 1..32).
uniform int semantic_material_id : hint_range(0, 64) = 2;

// Turn 24 living eye / eyelid / skin channels (aligned with voxel_atlas.gdshader).
uniform float eye_blink_closed : hint_range(0.0, 1.0) = 0.0;
uniform float eye_pupil_dilation : hint_range(0.0, 1.0) = 0.5;
uniform vec4 eye_tint_color : source_color = vec4(0.85, 0.88, 0.86, 1.0);
uniform vec4 eye_eyelid_color : source_color = vec4(0.45, 0.36, 0.30, 1.0);
uniform float eye_night_glow : hint_range(0.0, 2.0) = 0.0;
uniform float eye_catchlight_gain : hint_range(0.0, 1.5) = 0.92;
uniform vec4 skin_subsurface_color : source_color = vec4(0.86, 0.42, 0.30, 1.0);

// Ticket 312B Option B recessed micro-voxel eye + hard-edged integer-stepped sliding eyelid shutter.
uniform int eye_shutter_steps : hint_range(1, 8) = 4;
uniform int eye_shutter_step : hint_range(0, 8) = 0;
uniform float eye_recess_depth_vox : hint_range(0.0, 4.0) = 1.0;
uniform vec4 eye_mood_tint : source_color = vec4(1.0, 1.0, 1.0, 1.0);

// RTX 30-series runtime quality tier: 0=Low, 1=Medium, 2=High, 3=Ultra.
uniform int quality_tier : hint_range(0, 3) = 2;

varying vec3 v_world_pos;
varying vec3 v_world_normal;

float hash31(vec3 p) {
	p = fract(p * vec3(443.897, 441.423, 437.195));
	p += dot(p, p.yzx + 19.19);
	return fract((p.x + p.y) * p.z);
}

float value_noise_3d(vec3 p) {
	vec3 i = floor(p);
	vec3 f = fract(p);
	vec3 u = f * f * (3.0 - 2.0 * f);
	float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
	float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
	float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
	float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
	float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
	float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
	float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
	float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
	float nx00 = mix(n000, n100, u.x);
	float nx10 = mix(n010, n110, u.x);
	float nx01 = mix(n001, n101, u.x);
	float nx11 = mix(n011, n111, u.x);
	float nxy0 = mix(nx00, nx10, u.y);
	float nxy1 = mix(nx01, nx11, u.y);
	return mix(nxy0, nxy1, u.z);
}

vec3 blackbody_ember_ramp(float heat) {
	float h = clamp(heat, 0.0, 1.0);
	vec3 dark_cherry = vec3(0.42, 0.04, 0.01);
	vec3 ember_orange = vec3(1.0, 0.34, 0.05);
	vec3 bright_yellow = vec3(1.0, 0.86, 0.45);
	vec3 low_band = mix(vec3(0.0), dark_cherry, smoothstep(0.0, 0.35, h));
	vec3 mid_band = mix(low_band, ember_orange, smoothstep(0.25, 0.72, h));
	vec3 high_band = mix(mid_band, bright_yellow, smoothstep(0.68, 1.0, h));
	float intensity = mix(0.0, 4.2, h * h);
	return high_band * intensity;
}

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}

void fragment() {
	vec3 n_view = normalize(NORMAL);
	vec3 v_view = normalize(VIEW);
	vec3 w_norm = normalize(v_world_normal);
	float ndotv = clamp(dot(n_view, v_view), 0.0, 1.0);
	float fresnel_grazing = pow(1.0 - ndotv, 4.0);

	vec3 albedo = base_albedo.rgb;
	float rough = clamp(base_roughness, 0.04, 1.0);
	float metal = clamp(base_metallic, 0.0, 1.0);
	float spec = clamp(base_specular, 0.0, 1.0);
	float clearcoat_val = 0.0;
	float clearcoat_rough = 0.15;
	float rim_val = 0.0;
	float rim_tint = 0.5;
	vec3 emission = vec3(0.0);

	// Optional procedural micro-detail on High (2) and Ultra (3) tiers only.
	float micro_grain = 0.5;
	if (quality_tier >= 2) {
		micro_grain = value_noise_3d(v_world_pos * 9.5);
		if (quality_tier >= 3) {
			micro_grain = mix(micro_grain, value_noise_3d(v_world_pos * 23.0), 0.35);
		}
		rough = clamp(rough + (micro_grain - 0.5) * 0.06, 0.04, 1.0);
	}

	// 1. Charred carbon state: darkens albedo, lifts roughness, dulls oxidized metal.
	float char_w = clamp(char_01, 0.0, 1.0);
	if (char_w > 0.001) {
		vec3 char_col = vec3(0.055, 0.052, 0.050);
		albedo = mix(albedo, char_col, char_w * 0.90);
		rough = mix(rough, max(rough, 0.94), char_w);
		metal = mix(metal, metal * 0.25, char_w);
	}

	// 2. Wetness state: porous darkening, roughness drop, crisp water specular and clearcoat.
	float wet = clamp(wetness_01, 0.0, 1.0);
	if (wet > 0.001) {
		float porous_darken = mix(1.0, mix(0.84, 0.56, clamp(porosity_01, 0.0, 1.0)), wet * (1.0 - metal));
		albedo *= porous_darken;
		rough = mix(rough, min(rough, 0.12), wet);
		spec = mix(spec, 0.88, wet);
		if (quality_tier >= 1) {
			clearcoat_val = max(clearcoat_val, wet * 0.72);
			clearcoat_rough = min(clearcoat_rough, mix(0.24, 0.06, wet));
		}
	}

	// 3. Crystalline frost state: cold rim sheen, lifted crystalline roughness, high-tier sparkle.
	float frost = clamp(frost_01, 0.0, 1.0);
	if (frost > 0.001) {
		vec3 frost_col = vec3(0.82, 0.91, 0.98);
		float frost_blend = frost * mix(0.55, 0.85, fresnel_grazing);
		albedo = mix(albedo, frost_col, frost_blend);
		rough = mix(rough, clamp(0.68 + (micro_grain - 0.5) * 0.14, 0.48, 0.88), frost);
		metal = mix(metal, 0.0, frost * 0.75);
		spec = mix(spec, 0.72, frost);
		if (quality_tier >= 1) {
			rim_val = max(rim_val, frost * 0.42);
			rim_tint = 0.25;
		}
		if (quality_tier >= 2) {
			float sparkle = smoothstep(0.78, 0.98, micro_grain) * frost * 0.28;
			albedo = min(albedo + vec3(sparkle), vec3(1.0));
		}
	}

	// 4. World-up normal weighted snow accumulation.
	float snow = clamp(snow_cover_01, 0.0, 1.0);
	if (snow > 0.001) {
		float up_dot = clamp(dot(w_norm, vec3(0.0, 1.0, 0.0)), 0.0, 1.0);
		float snow_mask = smoothstep(0.32, 0.78, up_dot) * snow;
		vec3 snow_col = vec3(0.92, 0.95, 0.98);
		albedo = mix(albedo, snow_col, snow_mask);
		rough = mix(rough, 0.88, snow_mask);
		metal = mix(metal, 0.0, snow_mask);
		spec = mix(spec, 0.45, snow_mask);
		clearcoat_val = mix(clearcoat_val, 0.0, snow_mask);
	}

	// 5. Viscous translucent slime coating.
	float slime = clamp(slime_01, 0.0, 1.0);
	if (slime > 0.001) {
		float slime_sheen = mix(0.38, 0.74, fresnel_grazing) * slime;
		albedo = mix(albedo, slime_color.rgb, slime_sheen);
		rough = mix(rough, 0.11, slime);
		metal = mix(metal, 0.0, slime * 0.85);
		spec = mix(spec, 0.92, slime);
		if (quality_tier >= 1) {
			clearcoat_val = max(clearcoat_val, slime * 0.90);
			clearcoat_rough = min(clearcoat_rough, 0.05);
		}
		if (quality_tier >= 2) {
			rim_val = max(rim_val, slime * 0.55);
			rim_tint = 0.85;
		}
	}

	// 6. Semantic material specializations (aligned with semantic_material_table.json & voxel_atlas.gdshader).
	if (semantic_material_id == 30) {
		// ID 30: Option B recessed micro-voxel eye + hard-edged integer-stepped sliding shutter.
		float steps_f = float(max(eye_shutter_steps, 1));
		float quantized_blink = (eye_shutter_step > 0)
			? clamp(float(eye_shutter_step) / steps_f, 0.0, 1.0)
			: floor(clamp(eye_blink_closed, 0.0, 1.0) * steps_f + 0.5) / steps_f;
		float blink = quantized_blink;
		float dil = clamp(eye_pupil_dilation, 0.0, 1.0);
		float pupil_darken = mix(1.0, 0.42, dil);
		float socket_cavity_ao = clamp(1.0 - clamp(eye_recess_depth_vox, 0.0, 4.0) * 0.06, 0.76, 1.0);
		vec3 live_eye = albedo * eye_tint_color.rgb * eye_mood_tint.rgb * pupil_darken * socket_cavity_ao;

		float primary_glint = pow(ndotv, 18.0) * 0.45 * clamp(eye_catchlight_gain, 0.0, 1.5);
		float secondary_glint = 0.0;
		if (quality_tier >= 1) {
			vec3 offset_view = normalize(v_view + vec3(0.24, 0.30, 0.0));
			secondary_glint = pow(clamp(dot(n_view, offset_view), 0.0, 1.0), 28.0) * 0.24 * clamp(eye_catchlight_gain, 0.0, 1.5);
		}
		live_eye = min(live_eye + vec3(primary_glint + secondary_glint), vec3(1.0));
		albedo = mix(live_eye, eye_eyelid_color.rgb, blink);
		rough = mix(0.05, 0.72, blink);
		metal = 0.0;
		spec = mix(0.96, 0.50, blink);
		if (quality_tier >= 1) {
			clearcoat_val = mix(0.95, 0.0, blink);
			clearcoat_rough = 0.04;
		}
		emission += eye_tint_color.rgb * eye_mood_tint.rgb * max(eye_night_glow, 0.0) * (1.0 - blink);
	} else if (semantic_material_id == 31) {
		// ID 31: eyelid_skin - softer organic wrap roughness.
		rough = clamp(mix(rough, 0.68, 0.5), 0.38, 0.85);
		metal = 0.0;
		if (quality_tier >= 1) {
			rim_val = max(rim_val, 0.22);
			rim_tint = 0.72;
		}
	} else if (semantic_material_id == 32) {
		// ID 32: skin_living - warm living subsurface sheen and organic roughness.
		rough = clamp(mix(rough, 0.60, 0.5), 0.35, 0.82);
		metal = 0.0;
		if (quality_tier >= 1) {
			albedo = mix(albedo, albedo * 0.88 + skin_subsurface_color.rgb * 0.14, fresnel_grazing * 0.45);
			rim_val = max(rim_val, 0.30);
			rim_tint = 0.82;
		}
	} else if (semantic_material_id == 25 || semantic_material_id == 27) {
		// ID 25 (ice) / ID 27 (glaze): crisp clearcoat reflection on Medium+.
		if (quality_tier >= 1) {
			clearcoat_val = max(clearcoat_val, 0.55);
			clearcoat_rough = min(clearcoat_rough, 0.12);
		}
	}

	// 7. Heat glow (blackbody warm ember) and explicit emissive channel.
	float heat = clamp(heat_glow_01, 0.0, 1.0);
	if (heat > 0.001) {
		emission += blackbody_ember_ramp(heat);
	}
	float emi = max(emissive_01, 0.0);
	if (emi > 0.001) {
		emission += emissive_color.rgb * emi;
	}

	ALBEDO = albedo;
	ROUGHNESS = clamp(rough, 0.04, 1.0);
	METALLIC = clamp(metal, 0.0, 1.0);
	SPECULAR = clamp(spec, 0.0, 1.0);
	AO = 1.0;
	AO_LIGHT_AFFECT = 0.45 * clamp(ao_strength, 0.0, 1.0);
	EMISSION = emission;

	if (quality_tier >= 1) {
		CLEARCOAT = clamp(clearcoat_val, 0.0, 1.0);
		CLEARCOAT_ROUGHNESS = clamp(clearcoat_rough, 0.02, 1.0);
		RIM = clamp(rim_val, 0.0, 1.0);
		RIM_TINT = clamp(rim_tint, 0.0, 1.0);
	}
}

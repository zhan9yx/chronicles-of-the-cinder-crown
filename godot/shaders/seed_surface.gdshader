shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

#include "res://shaders/seed_regional_material.gdshaderinc"

// WP-060-G + Multi-state physically grounded surface shader (M2 Wave 215B + Turn 24 IDs 1..32).
// Supports wetness, world-up snow accumulation, blackbody heat glow, crystalline frost,
// carbon char, emissive runes, viscous slime, living eye cornea (ID 30), eyelid skin (ID 31),
// living skin (ID 32), and RTX 30-series runtime quality tiers (0=Low, 1=Medium, 2=High, 3=Ultra).
//
// v0.6.0 Material Unity Upgrades (WP-060-G):
//   - Exact srgb_to_linear() on all hardcoded sRGB state literals (char, frost, snow, ember ramp)
//     while keeping `: source_color` uniforms natively linear without double conversion.
//   - Unified semantic PBR roughness/specular calibration (`seed_calibrate_semantic_pbr`) +
//     distance-filtered micro-grain AA + regional value harmony (A/B/C presets).
//   - Single-pass contact AO (`AO`, `AO_LIGHT_AFFECT ~ 0.24`, zero duplicate AO).
//   - Post-lighting linear HDR `FOG` output (strict no-op when aerial_fog_enabled == false).

uniform vec4 base_albedo : source_color = vec4(0.55, 0.55, 0.55, 1.0);
uniform float base_roughness : hint_range(0.04, 1.0) = 0.70;
uniform float base_metallic : hint_range(0.0, 1.0) = 0.0;
uniform float base_specular : hint_range(0.0, 1.0) = 0.48;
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

// Semantic material compatibility (docs/architecture_research/semantic_material_table.json IDs 1..33).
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

// Unified v0.6 Post-Lighting Aerial Perspective Contract (opt-in: strict no-op when false)
uniform bool aerial_fog_enabled = false;
uniform float aerial_beta0 : hint_range(0.0, 0.01) = 0.00042;
uniform float aerial_scale_height_m : hint_range(10.0, 4000.0) = 320.0;
uniform float aerial_near_start_m : hint_range(0.0, 2000.0) = 180.0;
global uniform vec3 seed_sun_dir;
// Retain this parameter for legacy calibration readback.
uniform vec3 aerial_sun_dir = vec3(0.35, 0.80, 0.48);
uniform vec3 aerial_air_color : source_color = vec3(0.62, 0.74, 0.88);
uniform vec3 aerial_sun_inscatter_color : source_color = vec3(0.98, 0.86, 0.68);
uniform vec3 night_sky_color : source_color = vec3(0.045, 0.068, 0.125);
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;

varying vec3 v_world_pos;
varying vec3 v_world_normal;
varying float v_vert_ao;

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
	vec3 dark_cherry = srgb_to_linear(vec3(0.45, 0.05, 0.015));
	vec3 ember_orange = srgb_to_linear(vec3(1.0, 0.36, 0.06));
	vec3 bright_yellow = srgb_to_linear(vec3(1.0, 0.86, 0.45));
	vec3 low_band = mix(vec3(0.0), dark_cherry, smoothstep(0.0, 0.35, h));
	vec3 mid_band = mix(low_band, ember_orange, smoothstep(0.25, 0.72, h));
	vec3 high_band = mix(mid_band, bright_yellow, smoothstep(0.68, 1.0, h));
	float intensity = mix(0.0, 4.6, h * h);
	return high_band * intensity;
}

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_vert_ao = COLOR.a;
}

void fragment() {
	vec3 n_view = normalize(NORMAL);
	vec3 v_view = normalize(VIEW);
	vec3 w_norm = normalize(v_world_normal);
	float ndotv = clamp(dot(n_view, v_view), 0.0, 1.0);
	float fresnel_grazing = pow(1.0 - ndotv, 4.0);
	float cam_dist = length(CAMERA_POSITION_WORLD - v_world_pos);
	float detail_aa = seed_eval_procedural_aa_weight(v_world_pos.xz * 2.5, cam_dist);

	// base_albedo carries `: source_color` -> already linear in Forward+
	vec3 albedo = base_albedo.rgb;
	float rough = clamp(base_roughness, 0.04, 1.0);
	float metal = clamp(base_metallic, 0.0, 1.0);
	float spec = clamp(base_specular, 0.0, 1.0);
	float clearcoat_val = 0.0;
	float clearcoat_rough = 0.15;
	float rim_val = 0.0;
	float rim_tint = 0.5;
	vec3 emission = vec3(0.0);

	// Unified semantic PBR roughness/specular calibration aligned with voxel_atlas & terrain
	if (semantic_material_id > 0 && semantic_material_id < 30) {
		vec2 cal_pbr = seed_calibrate_semantic_pbr(semantic_material_id, rough, spec, metal);
		rough = cal_pbr.x;
		spec = cal_pbr.y;
	}

	// Regional value harmony on non-character architectural/natural surfaces
	bool is_living_channel = (semantic_material_id == 30 || semantic_material_id == 31 || semantic_material_id == 32 || semantic_material_id == 33);
	if (!is_living_channel && metal < 0.5) {
		albedo = seed_regional_apply_value_harmony(albedo, regional_style_preset, regional_harmony_strength * 0.60);
	}

	// Distance-filtered procedural micro-detail on High (2) and Ultra (3) tiers only.
	float micro_grain = 0.5;
	if (quality_tier >= 2) {
		micro_grain = value_noise_3d(v_world_pos * 9.5);
		if (quality_tier >= 3) {
			micro_grain = mix(micro_grain, value_noise_3d(v_world_pos * 23.0), 0.35 * detail_aa);
		}
		rough = clamp(rough + (micro_grain - 0.5) * 0.06 * detail_aa, 0.04, 1.0);
	}

	// 1. Charred carbon state: darkens linear albedo, lifts roughness, dulls oxidized metal.
	float char_w = clamp(char_01, 0.0, 1.0);
	if (char_w > 0.001) {
		vec3 char_col = srgb_to_linear(vec3(0.09, 0.085, 0.082));
		albedo = mix(albedo, char_col, char_w * 0.90);
		rough = mix(rough, max(rough, 0.84), char_w);
		metal = mix(metal, metal * 0.25, char_w);
	}

	// 2. Wetness state: linear porous darkening, capillary wet-shore sheen, wet stone roughness (0.18-0.32), crisp water clearcoat.
	float wet = clamp(wetness_01, 0.0, 1.0);
	if (wet > 0.001) {
		float non_metal = 1.0 - metal;
		float cap_sheen = smoothstep(0.18, 0.88, wet) * non_metal;
		float porous_darken = mix(1.0, mix(0.74, 0.44, clamp(porosity_01, 0.0, 1.0)), wet * non_metal);
		albedo *= porous_darken;
		vec2 wet_pbr = seed_calibrate_stone_pbr(rough, micro_grain, wet);
		float cap_rough = mix(wet_pbr.x, clamp(mix(0.28, 0.18, cap_sheen), 0.18, 0.28), cap_sheen * 0.65);
		rough = mix(rough, min(rough, cap_rough), wet);
		spec = mix(spec, clamp(wet_pbr.y + fresnel_grazing * 0.14 * cap_sheen, 0.0, 0.90), wet);
		if (quality_tier >= 1) {
			clearcoat_val = max(clearcoat_val, clamp(wet * 0.72 + cap_sheen * 0.08, 0.0, 0.82));
			clearcoat_rough = min(clearcoat_rough, mix(0.22, 0.06, max(wet, cap_sheen)));
		}
	}

	// 3. Crystalline frost state: linearized frost albedo, lifted crystalline sheen, high-tier sparkle.
	float frost = clamp(frost_01, 0.0, 1.0);
	if (frost > 0.001) {
		vec3 frost_col = srgb_to_linear(vec3(0.82, 0.90, 0.97));
		float frost_blend = frost * mix(0.55, 0.85, fresnel_grazing);
		albedo = mix(albedo, frost_col, frost_blend);
		rough = mix(rough, clamp(0.56 + (micro_grain - 0.5) * 0.14 * detail_aa, 0.42, 0.74), frost);
		metal = mix(metal, 0.0, frost * 0.75);
		spec = mix(spec, 0.72, frost);
		if (quality_tier >= 1) {
			rim_val = max(rim_val, frost * 0.42);
			rim_tint = 0.25;
		}
		if (quality_tier >= 2) {
			float sparkle = smoothstep(0.78, 0.98, micro_grain) * frost * 0.22 * detail_aa;
			albedo = min(albedo + vec3(sparkle), vec3(1.0));
		}
	}

	// 4. World-up normal weighted snow accumulation (linearized snowpack, 0.56 roughness).
	float snow = clamp(snow_cover_01, 0.0, 1.0);
	if (snow > 0.001) {
		float up_dot = clamp(dot(w_norm, vec3(0.0, 1.0, 0.0)), 0.0, 1.0);
		float snow_mask = smoothstep(0.32, 0.78, up_dot) * snow;
		vec3 snow_col = srgb_to_linear(vec3(0.90, 0.93, 0.96));
		albedo = mix(albedo, snow_col, snow_mask);
		rough = mix(rough, 0.56, snow_mask);
		metal = mix(metal, 0.0, snow_mask);
		spec = mix(spec, 0.58, snow_mask);
		clearcoat_val = mix(clearcoat_val, 0.0, snow_mask);
	}

	// 5. Viscous translucent slime coating (slime_color is `: source_color` -> linear).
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
	} else if (semantic_material_id == 33) {
		// ID 33: eye_luminous (Style-B glowing/arcane/construct/undead eyes) with quantized eyelid shutter.
		float steps_f = float(max(eye_shutter_steps, 1));
		float quantized_blink = (eye_shutter_step > 0)
			? clamp(float(eye_shutter_step) / steps_f, 0.0, 1.0)
			: floor(clamp(eye_blink_closed, 0.0, 1.0) * steps_f + 0.5) / steps_f;
		float blink = quantized_blink;
		vec3 live_luminous = albedo * eye_mood_tint.rgb;
		albedo = mix(live_luminous, eye_eyelid_color.rgb, blink);
		rough = mix(0.14, 0.72, blink);
		metal = 0.0;
		spec = mix(0.86, 0.44, blink);
		if (quality_tier >= 1) {
			clearcoat_val = mix(0.55, 0.0, blink);
			clearcoat_rough = 0.08;
		}
		float lum_emit = max(emissive_01, 1.35) + max(eye_night_glow, 0.0) * 0.55;
		emission += live_luminous * lum_emit * (1.0 - blink);
	} else if (semantic_material_id == 31) {
		// ID 31: eyelid_skin - softer organic wrap roughness.
		rough = clamp(mix(rough, 0.64, 0.5), 0.38, 0.78);
		metal = 0.0;
		if (quality_tier >= 1) {
			rim_val = max(rim_val, 0.22);
			rim_tint = 0.72;
		}
	} else if (semantic_material_id == 32) {
		// ID 32: skin_living - warm living subsurface sheen and organic roughness.
		rough = clamp(mix(rough, 0.58, 0.5), 0.35, 0.76);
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
	if (emi > 0.001 && semantic_material_id != 33) {
		emission += emissive_color.rgb * emi;
	}

	// Single-pass contact AO (never double-darkened in ALBEDO)
	float safe_vert_ao = (v_vert_ao > 0.005) ? clamp(v_vert_ao, 0.25, 1.0) : 1.0;
	vec2 ao_cal = seed_calibrate_single_pass_ao(safe_vert_ao, 1.0, ao_strength);

	ALBEDO = albedo;
	ROUGHNESS = clamp(rough, 0.04, 1.0);
	METALLIC = clamp(metal, 0.0, 1.0);
	SPECULAR = clamp(spec, 0.0, 1.0);
	AO = ao_cal.x;
	AO_LIGHT_AFFECT = ao_cal.y;
	EMISSION = emission;
	if (aerial_fog_enabled) {
		// Post-lighting HDR aerial perspective (strict no-op when aerial_fog_enabled == false)
		float transmittance = 1.0;
		vec4 aerial_fog_out = seed_eval_post_lighting_aerial_fog(
			CAMERA_POSITION_WORLD,
			v_world_pos,
			aerial_fog_enabled,
			aerial_beta0,
			aerial_scale_height_m,
			aerial_near_start_m,
			seed_sun_dir,
			aerial_air_color,
			aerial_sun_inscatter_color,
			360.0,
			4500.0,
			0.0,
			aerial_air_color,
			night_sky_color,
			aerial_sun_inscatter_color,
			seed_sun_dir,
			daylight_factor,
			0.0,
			transmittance
		);
		FOG = aerial_fog_out;
	}

	if (quality_tier >= 1) {
		CLEARCOAT = clamp(clearcoat_val, 0.0, 1.0);
		CLEARCOAT_ROUGHNESS = clamp(clearcoat_rough, 0.02, 1.0);
		RIM = clamp(rim_val, 0.0, 1.0);
		RIM_TINT = clamp(rim_tint, 0.0, 1.0);
	}
}

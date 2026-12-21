shader_type spatial;
render_mode cull_back, depth_draw_opaque;

// Blueprint 1.3 Multi-Page Voxel Atlas Shader - Pure Forward+ Opaque Pass
// (ZERO ALPHA assignment in this opaque shader so Forward+ Depth Pre-Pass, SSAO,
// SDFGI, and crisp opaque shadow maps stay active on all solid/emissive voxel geometry.
// Translucent & alpha-cutout buckets use dedicated shader passes derived from this contract.)
//
// albedo_ao_tex: RGB = sRGB voxel albedo (un-occluded), A = baked 26-neighborhood AO (never opacity).
uniform sampler2D albedo_ao_tex : source_color, filter_nearest, repeat_disable;
// mat_rg8_ba_tex: linear data -> R = semantic_material_id low byte, G = high byte (u16), B = roughness, A = metallic.
uniform sampler2D mat_rg8_ba_tex : filter_nearest, repeat_disable;
// ao4_tex: linear data -> R = ao00, G = ao10, B = ao11, A = ao01 (exact 4-corner per-voxel AO).
uniform sampler2D ao4_tex : filter_nearest, repeat_disable;
// coverage_emissive_tex: linear data -> R = translucent coverage/opacity, G = emissive intensity, B = flags.
uniform sampler2D coverage_emissive_tex : filter_nearest, repeat_disable;

// Legacy M1 single-page fallback texture (linear: R = mat_id u8, G = roughness, B = metallic, A = emission).
uniform sampler2D mat_id_tex : filter_nearest, repeat_disable;

uniform bool use_mat_rg8_ba_tex = true;
uniform bool use_ao4_tex = false;
uniform bool use_coverage_emissive_tex = true;
uniform bool use_mat_id_tex = false;
uniform bool use_vertex_ao4 = false;
// Preserved for uniform API compatibility with chunk_mesh_builder / tests; opaque pass never writes ALPHA.
uniform bool is_translucent = false;
uniform bool enable_eye_cornea = true;
uniform float alpha_scissor_threshold : hint_range(0.0, 1.0) = 0.5;

uniform float ao_strength : hint_range(0.0, 1.0) = 0.78;
uniform float emissive_strength : hint_range(0.0, 8.0) = 2.0;
uniform float wetness_factor : hint_range(0.0, 1.0) = 0.0;
instance uniform float instance_wetness : hint_range(0.0, 1.0) = 0.0;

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

// Ticket 312B / WP-V02-F: Approved Distance-Adaptive Option 2 (Near LOD0 Rev C3) +
// Option 1 (Far LOD1 Micro-Iris) recessed micro-voxel eye + flush upper-down eyelid shutter
// + bright nocturnal amber-gold/emerald iris rim + Compound arthropod facets (ZERO Option 3).
uniform int eye_shutter_steps : hint_range(1, 8) = 4;
uniform int eye_shutter_step : hint_range(0, 8) = 0;
uniform float eye_recess_depth_vox : hint_range(0.0, 4.0) = 1.0;
uniform vec4 eye_mood_tint : source_color = vec4(1.0, 1.0, 1.0, 1.0);
uniform int eye_lod_mode : hint_range(0, 1) = 0;
uniform float eye_lod_switch_dist_m : hint_range(1.0, 20.0) = 4.5;
uniform bool eye_auto_distance_lod = true;
uniform int eye_pupil_shape : hint_range(0, 4) = 0;
uniform vec4 eye_nocturnal_rim_color : source_color = vec4(0.98, 0.78, 0.28, 1.0);
uniform float eye_nocturnal_rim_gain : hint_range(0.0, 2.5) = 0.0;
uniform vec4 eye_lash_color : source_color = vec4(0.14, 0.11, 0.09, 1.0);

void fragment() {
	vec4 albedo_ao = texture(albedo_ao_tex, UV);
	float texel_ao = clamp(albedo_ao.a, 0.0, 1.0);
	float surface_ao = texel_ao;
	if (use_ao4_tex) {
		vec4 ao4 = texture(ao4_tex, UV);
		float ao4_sum = ao4.r + ao4.g + ao4.b + ao4.a;
		if (ao4_sum > 0.001) {
			vec2 ao_sub_uv = fract(UV * vec2(textureSize(ao4_tex, 0)));
			float ao_bot = mix(ao4.r, ao4.g, ao_sub_uv.x);
			float ao_top = mix(ao4.a, ao4.b, ao_sub_uv.x);
			surface_ao = clamp(mix(ao_bot, ao_top, ao_sub_uv.y), 0.0, 1.0);
		}
	}
	if (use_vertex_ao4) {
		float vertex_ao = clamp((COLOR.r + COLOR.g + COLOR.b + COLOR.a) * 0.25, 0.0, 1.0);
		surface_ao = min(surface_ao, vertex_ao);
	}
	float ao_weight = clamp(ao_strength, 0.0, 1.0);
	float baked_ao = mix(1.0, surface_ao, ao_weight);
	vec3 base_albedo = albedo_ao.rgb * albedo_tint.rgb;

	int semantic_mat_id = 0;
	float roughness_val = default_roughness;
	float metallic_val = default_metallic;
	float specular_val = 0.46;
	float clearcoat_val = 0.0;
	float clearcoat_rough = 0.14;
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
		emission_mask = max(emission_mask, clamp(cov_emi.g, 0.0, 1.0));
	}

	// Semantic material PBR refinement aligned with semantic_material_table.json (IDs 1..32).
	if (semantic_mat_id == 2 || semantic_mat_id == 3) {
		// stone (2) / ashlar (3): crisp matte mineral masonry (~0.88).
		roughness_val = clamp(mix(roughness_val, 0.88, 0.5), 0.78, 0.96);
		metallic_val = 0.0;
		specular_val = 0.42;
	} else if (semantic_mat_id == 4) {
		// plaster (4): painted architectural stucco/plaster (~0.85, matte).
		roughness_val = clamp(mix(roughness_val, 0.85, 0.5), 0.78, 0.94);
		metallic_val = 0.0;
		specular_val = 0.36;
	} else if (semantic_mat_id == 5 || semantic_mat_id == 28) {
		// timber (5) / endgrain (28): dressed warm wood (~0.76).
		roughness_val = clamp(mix(roughness_val, 0.76, 0.5), 0.68, 0.86);
		metallic_val = 0.0;
		specular_val = 0.44;
	} else if (semantic_mat_id == 6) {
		// tile (6): terracotta / slate roof tile.
		roughness_val = clamp(mix(roughness_val, 0.58, 0.5), 0.48, 0.70);
		specular_val = 0.56;
	} else if (semantic_mat_id == 7 || semantic_mat_id == 12 || semantic_mat_id == 14 || semantic_mat_id == 15 || semantic_mat_id == 22 || semantic_mat_id == 23 || semantic_mat_id == 24 || semantic_mat_id == 26) {
		// thatch / fabric / fur / feather / foliage / soil / sand / snow: soft diffuse.
		roughness_val = max(roughness_val, 0.86);
		metallic_val = 0.0;
		specular_val = 0.34;
	} else if (semantic_mat_id == 8 || semantic_mat_id == 9 || semantic_mat_id == 11) {
		// metal (8) / forged_metal (9) / iron (11): high-metallic forged iron/steel.
		metallic_val = clamp(max(metallic_val, 0.80), 0.75, 0.92);
		roughness_val = clamp(roughness_val, 0.25, 0.42);
		specular_val = 0.64;
	} else if (semantic_mat_id == 10) {
		// brass (10): polished brass / bronze / gold metalwork.
		metallic_val = clamp(max(metallic_val, 0.88), 0.82, 0.95);
		roughness_val = clamp(roughness_val, 0.22, 0.36);
		specular_val = 0.70;
	} else if (semantic_mat_id == 13) {
		// silk (13): soft sheen woven cloth.
		roughness_val = clamp(roughness_val, 0.38, 0.54);
		specular_val = 0.56;
	} else if (semantic_mat_id == 16) {
		// scale (16): keratin/chitin scales.
		roughness_val = clamp(roughness_val, 0.42, 0.60);
		specular_val = 0.58;
	} else if (semantic_mat_id == 17 || semantic_mat_id == 25) {
		// glass (17) / ice (25): smooth vitreous crystal.
		roughness_val = clamp(roughness_val, 0.08, 0.22);
		specular_val = 0.82;
		clearcoat_val = 0.55;
		clearcoat_rough = 0.10;
	} else if (semantic_mat_id == 18) {
		// emissive_rune (18): lanterns, glowing runes, warm lit windows.
		roughness_val = clamp(roughness_val, 0.32, 0.55);
		emission_mask = max(emission_mask, 0.80);
		specular_val = 0.58;
	} else if (semantic_mat_id == 19 || semantic_mat_id == 20) {
		// water (19) / oil (20): specular liquid surface.
		roughness_val = clamp(roughness_val, 0.06, 0.18);
		specular_val = 0.86;
		clearcoat_val = 0.65;
		clearcoat_rough = 0.06;
	} else if (semantic_mat_id == 21) {
		// magma (21): incandescent molten core.
		roughness_val = 0.45;
		emission_mask = max(emission_mask, 0.95);
	} else if (semantic_mat_id == 27) {
		// glaze (27): glazed terracotta / ceramic porcelain specular finish.
		roughness_val = clamp(min(roughness_val, 0.38), 0.24, 0.44);
		metallic_val = clamp(metallic_val, 0.0, 0.08);
		specular_val = 0.74;
		clearcoat_val = 0.52;
		clearcoat_rough = 0.12;
	} else if (semantic_mat_id == 29) {
		// matte_voxel (29): matte stone/plaster/wood fallback.
		roughness_val = clamp(roughness_val, 0.76, 0.94);
		specular_val = 0.42;
	} else if (metallic_val > 0.5) {
		// Preserve baked metallic channels (e.g. raw metallic_forged keys mapped to semantic_id 1).
		roughness_val = clamp(roughness_val, 0.24, 0.44);
		specular_val = 0.66;
	}

	float wet = clamp(max(wetness_factor, instance_wetness), 0.0, 1.0);
	if (wet > 0.001) {
		float porous_darken = mix(1.0, 0.72, wet * (1.0 - metallic_val));
		base_albedo *= porous_darken;
		roughness_val = mix(roughness_val, min(roughness_val, 0.14), wet);
		specular_val = mix(specular_val, 0.86, wet);
		clearcoat_val = max(clearcoat_val, wet * 0.65);
		clearcoat_rough = min(clearcoat_rough, mix(0.22, 0.06, wet));
	}

	vec3 extra_emission = vec3(0.0);

	// Living eye cornea (ID 30): Distance-Adaptive Option 2 (Near LOD0 Rev C3) +
	// Option 1 (Far LOD1 Luminous Micro-Iris) with strictly bounded pupil (<= 60% span),
	// bright nocturnal amber-gold/emerald iris rim, Compound arthropod facets, and flush shutter.
	if (enable_eye_cornea && semantic_mat_id == 30) {
		float cam_dist = length(VERTEX);
		int eff_lod = eye_auto_distance_lod
			? ((cam_dist >= eye_lod_switch_dist_m) ? 1 : 0)
			: clamp(eye_lod_mode, 0, 1);

		float steps_f = float(max(eye_shutter_steps, 1));
		float quantized_blink = (eye_shutter_step > 0)
			? clamp(float(eye_shutter_step) / steps_f, 0.0, 1.0)
			: floor(clamp(eye_blink_closed, 0.0, 1.0) * steps_f + 0.5) / steps_f;
		// Compound arthropod eyes (shape == 4) stay faceted without mammalian eyelids.
		if (eye_pupil_shape == 4) {
			quantized_blink = 0.0;
		}

		vec2 cell_uv = fract(UV * 4.0);
		vec2 p = cell_uv - vec2(0.5);
		float top_v = 1.0 - cell_uv.y;
		float shutter_cover = step(top_v, quantized_blink) * step(0.001, quantized_blink);
		float blink = max(step(0.99, quantized_blink), shutter_cover);
		float is_lash_crease = (eff_lod == 0 && quantized_blink > 0.001)
			? (1.0 - step(0.10, abs(top_v - min(quantized_blink, 0.56))))
			: 0.0;

		float dil = clamp(eye_pupil_dilation, 0.0, 1.0);
		float socket_cavity_ao = clamp(1.0 - clamp(eye_recess_depth_vox, 0.0, 4.0) * 0.055, 0.78, 1.0);

		// Strictly bounded pupil mask (<= 60% of eye cell span -> radius <= 0.30 in centered [-0.5, 0.5]).
		float pupil_mask = 0.0;
		float rim_mask = 0.0;
		float facet_mod = 1.0;

		if (eye_pupil_shape == 1) {
			// VerticalSlit (cat/predator): strictly bounded height <= 58% (ry <= 0.29), width widens cleanly at night.
			float rx = mix(0.08, 0.23, dil * dil);
			float ry = mix(0.22, 0.29, dil);
			float d_p = length(vec2(p.x / max(rx, 0.04), p.y / max(ry, 0.04)));
			pupil_mask = 1.0 - step(1.0, d_p);
			rim_mask = (1.0 - pupil_mask) * (1.0 - step(0.48, max(abs(p.x), abs(p.y))));
		} else if (eye_pupil_shape == 2) {
			// HorizontalRect (deer/herbivore): strictly bounded width <= 58% (rx <= 0.29).
			float rx = mix(0.22, 0.29, dil);
			float ry = mix(0.08, 0.20, dil * dil);
			float d_p = length(vec2(p.x / max(rx, 0.04), p.y / max(ry, 0.04)));
			pupil_mask = 1.0 - step(1.0, d_p);
			rim_mask = (1.0 - pupil_mask) * (1.0 - step(0.48, max(abs(p.x), abs(p.y))));
		} else if (eye_pupil_shape == 3) {
			// GlowingCore: compact radiant center <= 52% span.
			float r_core = mix(0.16, 0.26, dil);
			pupil_mask = 0.0;
			rim_mask = 1.0 - step(r_core + 0.14, length(p));
		} else if (eye_pupil_shape == 4) {
			// Compound arthropod ommatidia facets: crisp iridescent micro-grid, zero black bar.
			vec2 f_grid = floor(cell_uv * 4.0);
			float checker = mod(f_grid.x + f_grid.y, 2.0);
			facet_mod = mix(0.72, 1.18, checker);
			pupil_mask = 0.0;
			rim_mask = 0.55;
		} else {
			// Round pupil strictly bounded <= 56% span (radius <= 0.28).
			float r_p = mix(0.14, 0.27, dil);
			pupil_mask = 1.0 - step(r_p, length(p));
			rim_mask = (1.0 - pupil_mask) * (1.0 - step(0.48, max(abs(p.x), abs(p.y))));
		}

		vec3 iris_base = base_albedo * eye_tint_color.rgb * eye_mood_tint.rgb * socket_cavity_ao * facet_mod;
		// Option 2 Near adds subtle warm RPG lower iris bounce; Option 1 Far boosts limbal ring readability.
		if (eff_lod == 0) {
			float lower_bounce = smoothstep(0.05, 0.42, p.y);
			iris_base = mix(iris_base, min(iris_base * 1.24, vec3(1.0)), lower_bounce * 0.45);
		} else {
			float outer_limbal = step(0.42, max(abs(p.x), abs(p.y)));
			iris_base = mix(iris_base * 1.12, iris_base * 0.52, outer_limbal);
		}

		// Bright Cat Night-Eye Fix: keep vivid luminous nocturnal amber-gold/emerald iris rim around dilated pupil!
		float rim_glow_strength = max(eye_nocturnal_rim_gain, eye_night_glow * 1.15);
		vec3 nocturnal_rim = mix(iris_base, eye_nocturnal_rim_color.rgb, clamp(rim_glow_strength * 0.65, 0.0, 0.85));
		vec3 iris_lit = mix(iris_base, nocturnal_rim, rim_mask * clamp(rim_glow_strength, 0.0, 1.0));
		vec3 pupil_col = vec3(0.06, 0.05, 0.05) * eye_mood_tint.rgb;
		vec3 live_eye = mix(iris_lit, pupil_col, pupil_mask);

		// Crisp specular catchlight glint (stays bright in both day and nocturnal dilated modes!).
		float ndotv = clamp(dot(normalize(NORMAL), normalize(VIEW)), 0.0, 1.0);
		float corner_glint = (1.0 - step(0.14, length(p - vec2(0.18, -0.18)))) * 0.88;
		float catchlight = max(pow(ndotv, 18.0) * 0.45, corner_glint) * clamp(eye_catchlight_gain, 0.0, 1.5);
		live_eye = min(live_eye + vec3(1.0, 0.99, 0.94) * catchlight, vec3(1.0));

		vec3 lid_col = mix(eye_eyelid_color.rgb, eye_lash_color.rgb, is_lash_crease);
		base_albedo = mix(live_eye, lid_col, blink);
		roughness_val = mix(0.05, 0.76, blink);
		metallic_val = (eye_pupil_shape == 4) ? 0.22 : 0.0;
		specular_val = mix(0.96, 0.42, blink);
		clearcoat_val = mix(0.88, 0.0, blink);
		clearcoat_rough = 0.04;

		// Emissive nocturnal iris rim around the dark dilated pupil + glowing catchlight spark.
		vec3 rim_emit = eye_nocturnal_rim_color.rgb * eye_mood_tint.rgb * rim_mask * rim_glow_strength;
		vec3 base_emit = eye_tint_color.rgb * eye_mood_tint.rgb * max(eye_night_glow, 0.0) * (1.0 - pupil_mask * 0.72);
		extra_emission = (rim_emit + base_emit * 0.45) * (1.0 - blink);
	} else if (semantic_mat_id == 31 || semantic_mat_id == 32) {
		// Eyelid skin (31) and living avatar skin (32): softer organic wrap roughness.
		roughness_val = clamp(mix(roughness_val, 0.64, 0.5), 0.38, 0.82);
		metallic_val = 0.0;
		specular_val = 0.40;
	}

	// Single-pass physically grounded AO: ALBEDO stays un-occluded so AO never double-darkens crevices.
	ALBEDO = base_albedo;
	ROUGHNESS = clamp(roughness_val, 0.04, 1.0);
	METALLIC = clamp(metallic_val, 0.0, 1.0);
	SPECULAR = clamp(specular_val, 0.0, 1.0);
	CLEARCOAT = clamp(clearcoat_val, 0.0, 1.0);
	CLEARCOAT_ROUGHNESS = clamp(clearcoat_rough, 0.04, 1.0);
	AO = baked_ao;
	AO_LIGHT_AFFECT = 0.28 * ao_weight;
	EMISSION = base_albedo * emission_mask * emissive_strength + extra_emission;
	// VOXEL_PASS_MODE_HOOK
}

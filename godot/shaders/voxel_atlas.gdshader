shader_type spatial;
render_mode cull_back, depth_draw_opaque;

#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_voxel_response.gdshaderinc"

// WP-060-G + M1-08 + Blueprint 1.3 Multi-Page Voxel Atlas Shader - Pure Forward+ Opaque Pass
// (ZERO ALPHA assignment in this opaque shader so Forward+ Depth Pre-Pass, SSAO,
// SDFGI, and crisp opaque shadow maps stay active on all solid/emissive voxel geometry.
// Translucent & alpha-cutout buckets use dedicated shader passes derived from this contract.)
//
// v0.6.0 Material Unity Upgrades (WP-060-G):
//   - Unified linear PBR roughness/specular calibration via seed_regional_material.gdshaderinc
//     (stone 0.58-0.78, wet stone 0.18-0.32, roof tile 0.52-0.70, foliage 0.68-0.82, metal 0.25-0.42).
//   - Regional value harmony (A/B/C presets) + gentle >50 m macro tonal breakup on building masonry
//     so catalog GLB buildings harmonize seamlessly with plazas, retaining walls, and terrain.
//   - Exact srgb_to_linear() on hardcoded eye literals (source_color textures/uniforms stay linear).
//   - Single-pass contact AO (`AO = baked_ao; AO_LIGHT_AFFECT ~ 0.24`, zero duplicate AO).
//   - Post-lighting linear HDR `FOG` output (strict no-op when aerial_fog_enabled == false).
//
// albedo_ao_tex: RGB = sRGB voxel albedo (un-occluded, auto-linearized), A = baked 26-neighborhood AO.
// PEEPER P0.2: Nearest + clamped mipmaps + 16x anisotropic filtering on albedo ONLY; data maps stay strictly nearest.
uniform sampler2D albedo_ao_tex : source_color, filter_nearest_mipmap_anisotropic, repeat_disable;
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
// Dynamic weather/combat/exposure/RTX quality channels (default off = strict zero-cost no-op).
uniform float snow_cover_01 : hint_range(0.0, 1.0) = 0.0;
uniform float char_01 : hint_range(0.0, 1.0) = 0.0;
uniform float heat_glow_01 : hint_range(0.0, 1.0) = 0.0;
uniform float frost_01 : hint_range(0.0, 1.0) = 0.0;
uniform float slime_01 : hint_range(0.0, 1.0) = 0.0;
uniform float durability_wear_01 : hint_range(0.0, 1.0) = 0.0;
// Per-instance packed status overlays (x=frost_01, y=slime_01, z=durability_wear_01, w=heat_glow_01)
instance uniform vec4 instance_status_overlay = vec4(0.0);
uniform float exposure_factor : hint_range(0.05, 3.0) = 1.0;
uniform int quality_tier : hint_range(0, 3) = 2;
// Opt in only on the urban building batch. Other users of this atlas retain
// their own INSTANCE_CUSTOM layout (including creatures and vegetation).
instance uniform bool urban_finish_enabled = false;
instance uniform vec4 urban_height_plane = vec4(0.0);

// WP-BLD-1: Opt-in world-space building base ground-fusion (~12 ALU, 0 extra textures/draw calls).
// Strict zero-cost no-op when ground_fusion_enabled == false (default for all non-building assets).
instance uniform bool ground_fusion_enabled = false;
instance uniform float ground_fusion_base_y = 0.0;
instance uniform float ground_fusion_height_m : hint_range(0.05, 1.5) = 0.38;
instance uniform vec3 ground_fusion_albedo : source_color = vec3(0.32, 0.36, 0.24);
instance uniform float ground_fusion_roughness : hint_range(0.1, 1.0) = 0.84;
instance uniform float ground_fusion_strength : hint_range(0.0, 1.0) = 0.72;

uniform float default_roughness : hint_range(0.0, 1.0) = 0.70;
uniform float default_metallic : hint_range(0.0, 1.0) = 0.0;
uniform vec4 albedo_tint : source_color = vec4(1.0, 1.0, 1.0, 1.0);
// PEEPER P0.2 / P1.2: Gutter-safe mip cap on albedo_ao_tex & authored wood/lacquer gloss preservation threshold.
uniform float albedo_mip_max_lod : hint_range(0.0, 6.0) = 2.5;
uniform float wood_gloss_preserve_below : hint_range(0.15, 0.65) = 0.42;
// PEEPER P1.3: Opt-in figure-ground silhouette rim & proximity interactable accent (zero-cost no-op when 0.0).
instance uniform float actor_rim_strength : hint_range(0.0, 1.0) = 0.0;
instance uniform vec3 actor_rim_color : source_color = vec3(0.86, 0.92, 1.0);
instance uniform float actor_rim_tint : hint_range(0.0, 1.0) = 0.65;
instance uniform float interact_highlight_01 : hint_range(0.0, 1.0) = 0.0;

// Procedural living eye / eyelid / skin channels (semantic IDs 30=eye_cornea, 31=eyelid_skin, 32=skin_living, 33=eye_luminous).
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
varying vec3 v_local_pos;
varying vec3 v_world_normal;
varying flat vec4 v_urban_finish;
varying float v_building_height;

void vertex() {
	v_local_pos = VERTEX;
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_urban_finish = INSTANCE_CUSTOM;
	v_building_height = dot(urban_height_plane, vec4(VERTEX, 1.0));
}

void fragment() {
	vec2 albedo_sz = vec2(textureSize(albedo_ao_tex, 0));
	vec2 albedo_ddx = dFdx(UV);
	vec2 albedo_ddy = dFdy(UV);
	float max_grad = exp2(clamp(albedo_mip_max_lod, 0.0, 6.0)) / max(max(albedo_sz.x, albedo_sz.y), 1.0);
	float gx = length(albedo_ddx);
	float gy = length(albedo_ddy);
	if (gx > max_grad) {
		albedo_ddx *= max_grad / gx;
	}
	if (gy > max_grad) {
		albedo_ddy *= max_grad / gy;
	}
	vec4 albedo_ao = textureGrad(albedo_ao_tex, UV, albedo_ddx, albedo_ddy);
	float texel_ao = clamp(albedo_ao.a, 0.0, 1.0);
	float surface_ao = texel_ao;
	float ao4_span = 0.0;
	if (use_ao4_tex) {
		vec4 ao4 = texture(ao4_tex, UV);
		float ao4_sum = ao4.r + ao4.g + ao4.b + ao4.a;
		if (ao4_sum > 0.001) {
			vec2 ao_sub_uv = fract(UV * vec2(textureSize(ao4_tex, 0)));
			float ao_bot = mix(ao4.r, ao4.g, ao_sub_uv.x);
			float ao_top = mix(ao4.a, ao4.b, ao_sub_uv.x);
			surface_ao = clamp(mix(ao_bot, ao_top, ao_sub_uv.y), 0.0, 1.0);
			float ao4_min = min(min(ao4.r, ao4.g), min(ao4.b, ao4.a));
			float ao4_max = max(max(ao4.r, ao4.g), max(ao4.b, ao4.a));
			ao4_span = clamp(ao4_max - ao4_min, 0.0, 1.0);
		}
	}
	if (use_vertex_ao4) {
		float vertex_ao = clamp((COLOR.r + COLOR.g + COLOR.b + COLOR.a) * 0.25, 0.0, 1.0);
		surface_ao = min(surface_ao, vertex_ao);
	}
	float ao_weight = clamp(ao_strength, 0.0, 1.0);
	float baked_ao = mix(1.0, surface_ao, ao_weight);
	// albedo_ao_tex and albedo_tint both carry `: source_color` -> already linear in Forward+
	vec3 base_albedo = albedo_ao.rgb * albedo_tint.rgb;

	float cam_dist = length(CAMERA_POSITION_WORLD - v_world_pos);
	// Close/mid-range micro-voxel detail budget gate (<= 65m, fades cleanly for RTX 4060 1080p60).
	float micro_detail_fade = (quality_tier >= 1) ? (1.0 - smoothstep(42.0, 65.0, cam_dist)) : 0.0;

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

	float authored_roughness = roughness_val;

	// Unified v0.6 semantic PBR calibration aligned with regional_palette_v06.json (IDs 1..33).
	vec2 cal_pbr = seed_calibrate_semantic_pbr(semantic_mat_id, roughness_val, specular_val, metallic_val);
	roughness_val = cal_pbr.x;
	specular_val = cal_pbr.y;

	if (semantic_mat_id == 2 || semantic_mat_id == 3) {
		// stone (2) / ashlar (3): calibrated masonry (0.58-0.78), zero dead clay
		metallic_val = 0.0;
	} else if (semantic_mat_id == 4) {
		// plaster (4): sunlit architectural lime stucco (0.64-0.78)
		metallic_val = 0.0;
	} else if (semantic_mat_id == 5 || semantic_mat_id == 28) {
		// timber (5) / endgrain (28): dressed warm wood (0.60-0.76)
		metallic_val = 0.0;
	} else if (semantic_mat_id == 6) {
		// tile (6): terracotta / slate roof tile (0.52-0.70)
		metallic_val = 0.0;
	} else if (semantic_mat_id == 7 || semantic_mat_id == 12 || semantic_mat_id == 14 || semantic_mat_id == 15 || semantic_mat_id == 22 || semantic_mat_id == 23 || semantic_mat_id == 24 || semantic_mat_id == 26) {
		// thatch / fabric / fur / feather / foliage / soil / sand / snow: non-metallic organic diffuse
		metallic_val = 0.0;
	} else if (semantic_mat_id == 8 || semantic_mat_id == 9 || semantic_mat_id == 11) {
		// metal (8) / forged_metal (9) / iron (11): high-metallic forged iron/steel (0.25-0.42)
		metallic_val = clamp(max(metallic_val, 0.80), 0.75, 0.92);
	} else if (semantic_mat_id == 10) {
		// brass (10): polished brass / bronze / gold metalwork (0.25-0.38)
		metallic_val = clamp(max(metallic_val, 0.88), 0.82, 0.95);
	} else if (semantic_mat_id == 17 || semantic_mat_id == 25) {
		// glass (17) / ice (25): smooth vitreous crystal
		clearcoat_val = 0.55;
		clearcoat_rough = 0.10;
	} else if (semantic_mat_id == 18) {
		// emissive_rune (18): lanterns, glowing runes, warm lit windows (NEVER blinks)
		emission_mask = max(emission_mask, 0.80);
	} else if (semantic_mat_id == 33) {
		// eye_luminous (33): Style-B glowing arcane/construct/undead/elemental eyes (attenuated during blink below)
		emission_mask = max(emission_mask, 0.90);
	} else if (semantic_mat_id == 19 || semantic_mat_id == 20) {
		// water (19) / oil (20): specular liquid surface
		clearcoat_val = 0.65;
		clearcoat_rough = 0.06;
	} else if (semantic_mat_id == 21) {
		// magma (21): incandescent molten core
		emission_mask = max(emission_mask, 0.95);
	} else if (semantic_mat_id == 27) {
		// glaze (27): glazed terracotta / ceramic porcelain specular finish
		metallic_val = clamp(metallic_val, 0.0, 0.08);
		clearcoat_val = 0.55;
		clearcoat_rough = 0.11;
	}

	// M1-08: Unified micro-voxel material response (shared with ground/terrain shaders)
	vec3 world_n = normalize(v_world_normal) * (FRONT_FACING ? 1.0 : -1.0);
	float wet = clamp(max(wetness_factor, instance_wetness), 0.0, 1.0);
	float eff_exposure = clamp(exposure_factor * mix(0.26, 1.0, clamp(daylight_factor, 0.0, 1.0)), 0.12, 2.5);
	float vr_ao_mul = 1.0;
	bool is_living_eye_or_skin = (semantic_mat_id == 30 || semantic_mat_id == 31 || semantic_mat_id == 32 || semantic_mat_id == 33);
	bool is_liquid_or_magma = (semantic_mat_id == 19 || semantic_mat_id == 20 || semantic_mat_id == 21);
	bool is_arch_or_prop_voxel = (!is_living_eye_or_skin && !is_liquid_or_magma && emission_mask < 0.35);
	bool is_arch_or_nature = (
		semantic_mat_id == 2 || semantic_mat_id == 3 || semantic_mat_id == 4 ||
		semantic_mat_id == 5 || semantic_mat_id == 6 || semantic_mat_id == 22 ||
		semantic_mat_id == 23 || semantic_mat_id == 24 || semantic_mat_id == 29
	);

	if (is_arch_or_prop_voxel) {
		if (is_arch_or_nature && urban_finish_enabled) {
			// Preserve painted value, wear and seams across the building's atlas pages.
			// Older opaque house pages use matte_voxel (29) for both wall and
			// roof. Ease in a weaker tint on the upper courses of those pages.
			float tile_mix = (semantic_mat_id == 6) ? 0.42 : 0.0;
			if (semantic_mat_id == 29) {
				tile_mix = 0.30 * smoothstep(0.58, 0.80, v_building_height);
			}
			if ((semantic_mat_id >= 2 && semantic_mat_id <= 4) || semantic_mat_id == 29) {
				base_albedo *= mix(vec3(0.93, 0.94, 0.96), vec3(1.11, 1.04, 0.92), v_urban_finish.a);
			}
			if (tile_mix > 0.0) {
				float value = seed_linear_luma(base_albedo);
				vec3 tile = v_urban_finish.rgb * (value / max(seed_linear_luma(v_urban_finish.rgb), 0.025));
				base_albedo = mix(base_albedo, min(tile, vec3(1.0)), tile_mix);
			}
		}

		vec3 local_cell = v_local_pos / max(seed_vr_voxel_size_m, 0.015625);
		SeedSurfaceResponse vr = seed_surface_response(
			semantic_mat_id,
			local_cell,
			v_world_pos,
			world_n,
			wet,
			eff_exposure
		);

		float emit_atten = 1.0 - smoothstep(0.05, 0.35, emission_mask);
		base_albedo *= mix(vec3(1.0), vr.albedo_mul * vr.wet_darken, emit_atten);

		// Physically grounded dry PBR class separation (zero soapy/plastic uniformity):
		//   stone/mortar/thatch/brick >= 0.78, aged wood/plaster 0.48..0.68,
		//   glazed ceramic/slate roof tiles 0.26..0.44, brushed/forged metals 0.18..0.38.
		bool keep_authored_gloss = (
			authored_roughness < wood_gloss_preserve_below
			&& (
				semantic_mat_id == 5 || semantic_mat_id == 28 ||
				semantic_mat_id == 13 || semantic_mat_id == 16 ||
				semantic_mat_id == 27 || semantic_mat_id == 29 ||
				semantic_mat_id == 1
			)
		);
		float class_r_min = 0.68;
		float class_r_max = 0.84;
		float class_spec = vr.specular;
		if (semantic_mat_id == 2 || semantic_mat_id == 3) {
			// Matte rough stone / ashlar / brick / mortar (>= 0.78)
			class_r_min = 0.78;
			class_r_max = 0.90;
			class_spec = 0.40;
		} else if (semantic_mat_id == 7 || semantic_mat_id == 12 || semantic_mat_id == 14 || semantic_mat_id == 15 || semantic_mat_id == 23 || semantic_mat_id == 24) {
			// Matte thatch / fabric / soil / sand (>= 0.80)
			class_r_min = 0.80;
			class_r_max = 0.92;
			class_spec = 0.34;
		} else if (semantic_mat_id == 22) {
			// Matte foliage
			class_r_min = 0.74;
			class_r_max = 0.86;
			class_spec = 0.36;
		} else if (semantic_mat_id == 4) {
			// Satin lime plaster / stucco (0.56..0.68)
			class_r_min = 0.56;
			class_r_max = 0.68;
			class_spec = 0.44;
		} else if (semantic_mat_id == 5 || semantic_mat_id == 28) {
			// Satin aged timber / endgrain (0.48..0.66)
			class_r_min = 0.48;
			class_r_max = 0.66;
			class_spec = 0.48;
		} else if (semantic_mat_id == 6) {
			// Terracotta / slate roof tiles (0.28..0.44)
			class_r_min = 0.28;
			class_r_max = 0.44;
			class_spec = 0.62;
			clearcoat_val = max(clearcoat_val, 0.14 * emit_atten);
			clearcoat_rough = min(clearcoat_rough, 0.26);
		} else if (semantic_mat_id == 27) {
			// Glazed ceramic / porcelain (0.26..0.38)
			class_r_min = 0.26;
			class_r_max = 0.38;
			class_spec = 0.74;
		} else if (semantic_mat_id == 8 || semantic_mat_id == 9 || semantic_mat_id == 11) {
			// Brushed / forged iron & steel (0.22..0.38)
			class_r_min = 0.22;
			class_r_max = 0.38;
			class_spec = 0.72;
		} else if (semantic_mat_id == 10) {
			// Brushed / polished brass & bronze (0.18..0.34)
			class_r_min = 0.18;
			class_r_max = 0.34;
			class_spec = 0.78;
		} else if (semantic_mat_id == 13 || semantic_mat_id == 16) {
			// Silk / chitin satin
			class_r_min = 0.36;
			class_r_max = 0.56;
		} else if (semantic_mat_id == 17 || semantic_mat_id == 25) {
			// Glass / ice
			class_r_min = 0.08;
			class_r_max = 0.22;
		} else if (semantic_mat_id == 26) {
			// Crisp snowpack
			class_r_min = 0.52;
			class_r_max = 0.68;
		} else if (semantic_mat_id == 29 && urban_finish_enabled) {
			float roof_t = smoothstep(0.58, 0.80, v_building_height);
			class_r_min = mix(0.72, 0.32, roof_t);
			class_r_max = mix(0.86, 0.44, roof_t);
			class_spec = mix(0.42, 0.60, roof_t);
		}

		// Remap per-voxel roughness jitter cleanly into the physical class band before wet blend
		float vr_jitter_t = clamp((vr.roughness - 0.50) * 1.8 + 0.5, 0.0, 1.0);
		float dry_class_rough = mix(class_r_min, class_r_max, vr_jitter_t);
		if (semantic_mat_id == 2 || semantic_mat_id == 3) {
			// Recessed mortar joints stay extra-matte against dressed stone faces
			dry_class_rough = clamp(dry_class_rough + (1.0 - surface_ao) * 0.06, class_r_min, class_r_max);
		}
		float wet_blend = clamp(max(wet, 1.0 - vr.wet_darken) * 1.15, 0.0, 1.0);
		float target_rough = mix(dry_class_rough, vr.wet_roughness, wet_blend);
		vec3 gloss_res = seed_vr_preserve_authored_gloss(
			semantic_mat_id,
			min(authored_roughness, roughness_val),
			target_rough,
			0.82 * emit_atten,
			wood_gloss_preserve_below
		);
		roughness_val = mix(roughness_val, gloss_res.x, emit_atten);
		if (gloss_res.y > 0.001) {
			clearcoat_val = max(clearcoat_val, gloss_res.y * emit_atten);
			clearcoat_rough = min(clearcoat_rough, gloss_res.z);
		}
		specular_val = mix(specular_val, mix(class_spec, vr.specular, wet_blend), 0.78 * emit_atten);
		if (vr.metallic > 0.5) {
			metallic_val = max(metallic_val, vr.metallic);
		}

		// World-space micro-scale weathering & patina (+/-5% tint & roughness breakup; mid tap gated <=65m, 0 extra textures)
		float patina_broad = seed_reg_noise2(v_world_pos.xz * 0.13 + vec2(-v_world_pos.y * 0.11 + 17.3, v_world_pos.y * 0.16 - 9.4));
		float patina_val = patina_broad;
		if (micro_detail_fade > 0.001) {
			float patina_mid = seed_reg_noise2(v_world_pos.xz * 0.38 + vec2(v_world_pos.y * 0.27, -v_world_pos.y * 0.19));
			patina_val = mix(patina_broad, patina_mid * 0.62 + patina_broad * 0.38, micro_detail_fade);
		}
		float patina_signed = patina_val * 2.0 - 1.0;
		float patina_tint_w = patina_signed * 0.05 * emit_atten;
		vec3 patina_mul = vec3(
			1.0 + patina_tint_w * 1.04,
			1.0 + patina_tint_w * 0.94,
			1.0 + patina_tint_w * 0.76
		);
		base_albedo *= clamp(patina_mul, vec3(0.94), vec3(1.06));
		if (!keep_authored_gloss) {
			float r_lo = mix(class_r_min, 0.18, wet_blend);
			float r_hi = mix(class_r_max, 0.85, wet_blend);
			roughness_val = clamp(roughness_val - patina_signed * 0.05 * (1.0 - wet_blend * 0.55) * emit_atten, min(r_lo, r_hi), max(r_lo, r_hi));
		}

		// Sharpen subtle micro-voxel cavity AO darkening in recessed mortar joints/crevices (single-pass AO only!)
		float cavity_t = clamp(1.0 - surface_ao, 0.0, 1.0);
		float cavity_ao_cut = (smoothstep(0.08, 0.62, cavity_t) * 0.16 + ao4_span * 0.12) * micro_detail_fade * emit_atten;
		vr_ao_mul = mix(1.0, clamp(vr.ao_mul * (1.0 - cavity_ao_cut), 0.48, 1.0), emit_atten);

		// Distance-filtered micro-bevel normal perturbation + crisp grazing corner catchlight (<= 65m; disabled on Low)
		if (quality_tier >= 1 && micro_detail_fade > 0.001) {
			float cam_bevel_fade = seed_vr_distance_bevel_fade(cam_dist) * emit_atten;
			vec3 bevel_delta = vr.normal_bevel * cam_bevel_fade;
			if (dot(bevel_delta, bevel_delta) > 1e-6) {
				vec3 perturbed_world_n = normalize(world_n + bevel_delta);
				NORMAL = normalize((VIEW_MATRIX * vec4(perturbed_world_n, 0.0)).xyz);
				bool is_hard_edge_mat = (
					semantic_mat_id == 2 || semantic_mat_id == 3 ||
					semantic_mat_id == 5 || semantic_mat_id == 6 ||
					semantic_mat_id == 8 || semantic_mat_id == 9 ||
					semantic_mat_id == 10 || semantic_mat_id == 11 ||
					semantic_mat_id == 27 || semantic_mat_id == 28 ||
					semantic_mat_id == 29
				);
				if (is_hard_edge_mat) {
					float bevel_mag = clamp(length(vr.normal_bevel) * 2.2, 0.0, 1.0);
					float corner_ndotv = clamp(dot(NORMAL, normalize(VIEW)), 0.0, 1.0);
					float corner_grazing = pow(max(1.0 - corner_ndotv, 1e-4), 2.2) * bevel_mag * cam_bevel_fade * micro_detail_fade;
					specular_val = clamp(specular_val + corner_grazing * 0.11, 0.24, 0.92);
					if (!keep_authored_gloss && wet_blend < 0.25) {
						roughness_val = max(roughness_val - corner_grazing * 0.04, class_r_min);
					}
				}
			}
		}

		if (is_arch_or_nature) {
			vec3 macro_arch = seed_eval_macro_geological_breakup(
				v_world_pos.xz,
				v_world_pos.y,
				regional_macro_breakup_strength * 0.35
			);
			base_albedo *= macro_arch;
			base_albedo = seed_regional_exposure_albedo_guard(
				base_albedo,
				eff_exposure,
				regional_style_preset,
				regional_harmony_strength
			);
		}

		float eff_wet_sheen = clamp(max(wet, (1.0 - vr.wet_darken) * 1.65), 0.0, 1.0);
		if (eff_wet_sheen > 0.02) {
			clearcoat_val = max(clearcoat_val, eff_wet_sheen * 0.62);
			clearcoat_rough = min(clearcoat_rough, mix(0.24, 0.06, eff_wet_sheen));
		}
	} else if (wet > 0.001) {
		float porous_darken = mix(1.0, 0.54, wet * (1.0 - metallic_val));
		base_albedo *= porous_darken;
		vec2 wet_pbr = seed_calibrate_stone_pbr(roughness_val, 0.5, wet);
		roughness_val = mix(roughness_val, min(roughness_val, wet_pbr.x), wet);
		specular_val = mix(specular_val, wet_pbr.y, wet);
		clearcoat_val = max(clearcoat_val, wet * 0.65);
		clearcoat_rough = min(clearcoat_rough, mix(0.22, 0.06, wet));
	}

	vec3 extra_emission = vec3(0.0);

	// WP-BLD-1: Opt-in world-space ground-edge blend for placed buildings (0..ground_fusion_height_m).
	// Smoothly harmonizes baked organic aprons (grass/soil/sand/snow, thawing winter snow in summer)
	// and masonry/timber base plinths into local world terrain biome albedo/roughness.
	if (ground_fusion_enabled && !is_living_eye_or_skin && !is_liquid_or_magma && emission_mask < 0.35) {
		float gf_h = max(ground_fusion_height_m, 0.05);
		float gf_rel_y = v_world_pos.y - ground_fusion_base_y;
		if (gf_rel_y < gf_h * 1.35) {
			float gf_noise = seed_reg_noise2(v_world_pos.xz * 1.25) - 0.5;
			float gf_y_mod = max(gf_rel_y + gf_noise * gf_h * 0.32, 0.0);
			float gf_height_mask = 1.0 - smoothstep(0.0, gf_h, gf_y_mod);
			float gf_str = clamp(ground_fusion_strength, 0.0, 1.0) * gf_height_mask;
			if (gf_str > 0.001) {
				bool gf_is_organic = (
					semantic_mat_id == 22 || semantic_mat_id == 23 ||
					semantic_mat_id == 24 || semantic_mat_id == 26
				);
				bool gf_is_masonry_or_base = (
					semantic_mat_id == 2 || semantic_mat_id == 3 ||
					semantic_mat_id == 4 || semantic_mat_id == 5 ||
					semantic_mat_id == 28 || semantic_mat_id == 29
				);
				if (gf_is_organic) {
					float thaw_boost = (semantic_mat_id == 26) ? (1.0 - smoothstep(0.15, 0.45, snow_cover_01)) : 0.0;
					float org_mix = clamp(mix(gf_str * 0.85, max(gf_str, 0.88 * gf_height_mask), thaw_boost), 0.0, 0.94);
					base_albedo = mix(base_albedo, ground_fusion_albedo, org_mix);
					roughness_val = mix(roughness_val, clamp(ground_fusion_roughness, 0.1, 1.0), org_mix * 0.85);
				} else if (gf_is_masonry_or_base) {
					float base_mix = clamp(gf_str * 0.38, 0.0, 0.45);
					vec3 seam_tint = mix(base_albedo * 0.78, ground_fusion_albedo, 0.55);
					base_albedo = mix(base_albedo, seam_tint, base_mix);
					roughness_val = mix(roughness_val, clamp(ground_fusion_roughness, 0.1, 1.0), base_mix * 0.55);
				}
			}
		}
	}

	// Dynamic weather & thermal surface states (strict no-op when default 0.0)
	if (snow_cover_01 > 0.001 && !is_living_eye_or_skin) {
		float up_mask = smoothstep(0.45, 0.82, world_n.y);
		float snow_w = clamp(snow_cover_01 * up_mask, 0.0, 1.0);
		vec3 snow_col = srgb_to_linear(vec3(0.84, 0.87, 0.91));
		base_albedo = mix(base_albedo, snow_col, snow_w);
		roughness_val = mix(roughness_val, 0.56, snow_w);
		metallic_val = mix(metallic_val, 0.0, snow_w);
		specular_val = mix(specular_val, 0.58, snow_w);
	}
	if (char_01 > 0.001 && !is_living_eye_or_skin) {
		float c_w = clamp(char_01, 0.0, 1.0);
		base_albedo = mix(base_albedo, srgb_to_linear(vec3(0.06, 0.055, 0.05)), c_w * 0.88);
		roughness_val = mix(roughness_val, 0.86, c_w);
		metallic_val = mix(metallic_val, 0.0, c_w);
	}
	float eff_heat_glow = clamp(max(heat_glow_01, instance_status_overlay.w), 0.0, 1.0);
	if (eff_heat_glow > 0.001 && !is_living_eye_or_skin) {
		float h = eff_heat_glow;
		vec3 c_lo = srgb_to_linear(vec3(0.45, 0.05, 0.015));
		vec3 c_mid = srgb_to_linear(vec3(1.0, 0.36, 0.06));
		vec3 c_hi = srgb_to_linear(vec3(1.0, 0.86, 0.45));
		vec3 ember = mix(mix(vec3(0.0), c_lo, smoothstep(0.0, 0.35, h)), c_mid, smoothstep(0.25, 0.72, h));
		ember = mix(ember, c_hi, smoothstep(0.68, 1.0, h));
		extra_emission += ember * (h * h * 4.4);
	}
	float eff_frost = clamp(max(frost_01, instance_status_overlay.x), 0.0, 1.0);
	if (eff_frost > 0.001 && !is_living_eye_or_skin) {
		float rime_n = seed_reg_noise2(v_world_pos.xz * 4.5 + vec2(v_world_pos.y * 3.1, -v_world_pos.y * 2.3));
		float frost_w = clamp(eff_frost * mix(0.62, 1.0, smoothstep(0.22, 0.78, rime_n)), 0.0, 1.0);
		vec3 frost_col = srgb_to_linear(vec3(0.76, 0.90, 0.98));
		base_albedo = mix(base_albedo, frost_col, frost_w * 0.76);
		roughness_val = mix(roughness_val, 0.30, frost_w * 0.65);
		metallic_val = mix(metallic_val, 0.0, frost_w * 0.75);
		specular_val = mix(specular_val, 0.74, frost_w * 0.65);
		clearcoat_val = max(clearcoat_val, frost_w * 0.48);
		clearcoat_rough = min(clearcoat_rough, 0.14);
	}
	float eff_slime = clamp(max(slime_01, instance_status_overlay.y), 0.0, 1.0);
	if (eff_slime > 0.001 && !is_living_eye_or_skin) {
		float slick_n = seed_reg_noise2(v_world_pos.xz * 3.8 + vec2(v_world_pos.y * 2.6, -v_world_pos.x * 1.4));
		float slime_w = clamp(eff_slime * mix(0.55, 1.0, smoothstep(0.18, 0.82, slick_n)), 0.0, 1.0);
		vec3 slime_col = srgb_to_linear(vec3(0.16, 0.34, 0.14));
		base_albedo = mix(base_albedo * 0.78, slime_col, slime_w * 0.52);
		roughness_val = mix(roughness_val, 0.14, slime_w * 0.82);
		specular_val = mix(specular_val, 0.82, slime_w * 0.70);
		clearcoat_val = max(clearcoat_val, slime_w * 0.85);
		clearcoat_rough = min(clearcoat_rough, 0.06);
	}
	float eff_wear = clamp(max(durability_wear_01, instance_status_overlay.z), 0.0, 1.0);
	if (eff_wear > 0.001 && !is_living_eye_or_skin) {
		float scuff_n = seed_reg_noise2(v_local_pos.xz * 11.5 + vec2(v_local_pos.y * 8.7, v_local_pos.z * 5.3));
		float wear_mask = clamp(eff_wear * smoothstep(0.25, 0.85, scuff_n + eff_wear * 0.45), 0.0, 1.0);
		vec3 tarnish_col = srgb_to_linear(vec3(0.24, 0.21, 0.19));
		base_albedo = mix(base_albedo, tarnish_col, wear_mask * 0.62);
		roughness_val = mix(roughness_val, 0.86, wear_mask * 0.75);
		metallic_val *= (1.0 - wear_mask * 0.48);
	}

	// Living eye cornea (ID 30): Distance-Adaptive Option 2 (Near LOD0 Rev C3) +
	// Option 1 (Far LOD1 Luminous Micro-Iris) with strictly bounded pupil (<= 60% span),
	// bright nocturnal amber-gold/emerald iris rim, Compound arthropod facets, and flush shutter.
	if (enable_eye_cornea && semantic_mat_id == 30) {
		float eye_cam_dist = length(VERTEX);
		int eff_lod = eye_auto_distance_lod
			? ((eye_cam_dist >= eye_lod_switch_dist_m) ? 1 : 0)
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
			float rx = mix(0.08, 0.23, dil * dil);
			float ry = mix(0.22, 0.29, dil);
			float d_p = length(vec2(p.x / max(rx, 0.04), p.y / max(ry, 0.04)));
			pupil_mask = 1.0 - step(1.0, d_p);
			rim_mask = (1.0 - pupil_mask) * (1.0 - step(0.48, max(abs(p.x), abs(p.y))));
		} else if (eye_pupil_shape == 2) {
			float rx = mix(0.22, 0.29, dil);
			float ry = mix(0.08, 0.20, dil * dil);
			float d_p = length(vec2(p.x / max(rx, 0.04), p.y / max(ry, 0.04)));
			pupil_mask = 1.0 - step(1.0, d_p);
			rim_mask = (1.0 - pupil_mask) * (1.0 - step(0.48, max(abs(p.x), abs(p.y))));
		} else if (eye_pupil_shape == 3) {
			float r_core = mix(0.16, 0.26, dil);
			pupil_mask = 0.0;
			rim_mask = 1.0 - step(r_core + 0.14, length(p));
		} else if (eye_pupil_shape == 4) {
			vec2 f_grid = floor(cell_uv * 4.0);
			float checker = mod(f_grid.x + f_grid.y, 2.0);
			facet_mod = mix(0.72, 1.18, checker);
			pupil_mask = 0.0;
			rim_mask = 0.55;
		} else {
			float r_p = mix(0.14, 0.27, dil);
			pupil_mask = 1.0 - step(r_p, length(p));
			rim_mask = (1.0 - pupil_mask) * (1.0 - step(0.48, max(abs(p.x), abs(p.y))));
		}

		vec3 iris_base = base_albedo * eye_tint_color.rgb * eye_mood_tint.rgb * socket_cavity_ao * facet_mod;
		if (eff_lod == 0) {
			float lower_bounce = smoothstep(0.05, 0.42, p.y);
			iris_base = mix(iris_base, min(iris_base * 1.24, vec3(1.0)), lower_bounce * 0.45);
		} else {
			float outer_limbal = step(0.42, max(abs(p.x), abs(p.y)));
			iris_base = mix(iris_base * 1.12, iris_base * 0.52, outer_limbal);
		}

		float rim_glow_strength = max(eye_nocturnal_rim_gain, eye_night_glow * 1.15);
		vec3 nocturnal_rim = mix(iris_base, eye_nocturnal_rim_color.rgb, clamp(rim_glow_strength * 0.65, 0.0, 0.85));
		vec3 iris_lit = mix(iris_base, nocturnal_rim, rim_mask * clamp(rim_glow_strength, 0.0, 1.0));
		vec3 pupil_col = srgb_to_linear(vec3(0.06, 0.05, 0.05)) * eye_mood_tint.rgb;
		vec3 live_eye = mix(iris_lit, pupil_col, pupil_mask);

		float ndotv = clamp(dot(normalize(NORMAL), normalize(VIEW)), 0.0, 1.0);
		float corner_glint = (1.0 - step(0.14, length(p - vec2(0.18, -0.18)))) * 0.88;
		float catchlight = max(pow(ndotv, 18.0) * 0.45, corner_glint) * clamp(eye_catchlight_gain, 0.0, 1.5);
		live_eye = min(live_eye + srgb_to_linear(vec3(1.0, 0.99, 0.94)) * catchlight, vec3(1.0));

		vec3 lid_col = mix(eye_eyelid_color.rgb, eye_lash_color.rgb, is_lash_crease);
		base_albedo = mix(live_eye, lid_col, blink);
		roughness_val = mix(0.05, 0.72, blink);
		metallic_val = (eye_pupil_shape == 4) ? 0.22 : 0.0;
		specular_val = mix(0.96, 0.42, blink);
		clearcoat_val = mix(0.88, 0.0, blink);
		clearcoat_rough = 0.04;

		vec3 rim_emit = eye_nocturnal_rim_color.rgb * eye_mood_tint.rgb * rim_mask * rim_glow_strength;
		vec3 base_emit = eye_tint_color.rgb * eye_mood_tint.rgb * max(eye_night_glow, 0.0) * (1.0 - pupil_mask * 0.72);
		extra_emission = (rim_emit + base_emit * 0.45) * (1.0 - blink);
	} else if (enable_eye_cornea && semantic_mat_id == 33) {
		// Style-B luminous eye (ID 33): crisp arcane/construct/undead/elemental glow (no mammalian sclera/pupil override)
		// sharing the exact quantized upper-down eyelid shutter pipeline; closed shutter drops emission to 0.0 while
		// body/chest/weapon emissive_rune (ID 18) keeps glowing steadily.
		float eye_cam_dist = length(VERTEX);
		int eff_lod = eye_auto_distance_lod
			? ((eye_cam_dist >= eye_lod_switch_dist_m) ? 1 : 0)
			: clamp(eye_lod_mode, 0, 1);

		float steps_f = float(max(eye_shutter_steps, 1));
		float quantized_blink = (eye_shutter_step > 0)
			? clamp(float(eye_shutter_step) / steps_f, 0.0, 1.0)
			: floor(clamp(eye_blink_closed, 0.0, 1.0) * steps_f + 0.5) / steps_f;
		if (eye_pupil_shape == 4) {
			quantized_blink = 0.0;
		}

		vec2 cell_uv = fract(UV * 4.0);
		float top_v = 1.0 - cell_uv.y;
		float shutter_cover = step(top_v, quantized_blink) * step(0.001, quantized_blink);
		float blink = max(step(0.99, quantized_blink), shutter_cover);
		float is_lash_crease = (eff_lod == 0 && quantized_blink > 0.001)
			? (1.0 - step(0.10, abs(top_v - min(quantized_blink, 0.56))))
			: 0.0;

		vec3 live_luminous = base_albedo * eye_mood_tint.rgb;
		vec3 lid_col = mix(eye_eyelid_color.rgb, eye_lash_color.rgb, is_lash_crease);
		base_albedo = mix(live_luminous, lid_col, blink);
		roughness_val = mix(0.14, 0.72, blink);
		metallic_val = 0.0;
		specular_val = mix(0.86, 0.42, blink);
		clearcoat_val = mix(0.55, 0.0, blink);
		clearcoat_rough = 0.08;

		emission_mask = max(emission_mask, 0.90) * (1.0 - blink);
		extra_emission = live_luminous * max(eye_night_glow, 0.0) * 0.45 * (1.0 - blink);
	} else if (semantic_mat_id == 31 || semantic_mat_id == 32) {
		// Eyelid skin (31) and living avatar skin (32): softer organic wrap roughness.
		roughness_val = clamp(mix(roughness_val, 0.62, 0.5), 0.38, 0.78);
		metallic_val = 0.0;
		specular_val = 0.40;
	}

	// PEEPER P1.3: Opt-in figure-ground actor silhouette rim & proximity interactable Fresnel accent.
	float rim_out = 0.0;
	float rim_tint_out = 0.0;
	if (actor_rim_strength > 0.001 || interact_highlight_01 > 0.001) {
		float fg_ndotv = clamp(dot(normalize(NORMAL), normalize(VIEW)), 0.0, 1.0);
		if (actor_rim_strength > 0.001) {
			float ar_s = clamp(actor_rim_strength, 0.0, 1.0);
			float fresnel_rim = pow(max(1.0 - fg_ndotv, 1e-4), 3.2) * ar_s;
			extra_emission += actor_rim_color * fresnel_rim * 0.42;
			rim_out = clamp(0.28 * (ar_s / 0.24), 0.0, 0.45);
			rim_tint_out = clamp(actor_rim_tint, 0.0, 1.0);
		}
		if (interact_highlight_01 > 0.001) {
			float ih_s = clamp(interact_highlight_01, 0.0, 1.0);
			float ih_fresnel = pow(max(1.0 - fg_ndotv, 1e-4), 2.5) * ih_s;
			extra_emission += srgb_to_linear(vec3(1.0, 0.84, 0.42)) * ih_fresnel * 0.25;
		}
	}

	// Warm emissive window & lantern bounce readability lift at dusk/night (bounded against neon bloom blowout).
	if (!is_living_eye_or_skin && !is_liquid_or_magma && emission_mask > 0.05) {
		float dusk_night_t = 1.0 - smoothstep(0.18, 0.72, clamp(daylight_factor, 0.0, 1.0));
		if (dusk_night_t > 0.001) {
			vec3 warm_hearth_tint = srgb_to_linear(vec3(1.0, 0.79, 0.48));
			vec3 warm_src = mix(base_albedo, max(base_albedo, vec3(0.18)) * warm_hearth_tint, 0.55);
			vec3 dusk_night_lift = warm_src * emission_mask * min(emissive_strength, 2.2) * (0.28 * dusk_night_t);
			extra_emission += min(dusk_night_lift, vec3(1.35));
		}
	}

	// Single-pass physically grounded AO: ALBEDO stays un-occluded so AO never double-darkens crevices.
	vec2 ao_cal = seed_calibrate_single_pass_ao(baked_ao, vr_ao_mul, ao_weight);
	baked_ao = ao_cal.x;

	ALBEDO = base_albedo;
	ROUGHNESS = clamp(roughness_val, 0.04, 1.0);
	METALLIC = clamp(metallic_val, 0.0, 1.0);
	SPECULAR = clamp(specular_val, 0.0, 1.0);
	CLEARCOAT = clamp(clearcoat_val, 0.0, 1.0);
	CLEARCOAT_ROUGHNESS = clamp(clearcoat_rough, 0.04, 1.0);
	RIM = rim_out;
	RIM_TINT = rim_tint_out;
	AO = baked_ao;
	AO_LIGHT_AFFECT = ao_cal.y;
	EMISSION = base_albedo * emission_mask * emissive_strength + extra_emission;
	// Native WorldEnvironment fog owns extinction (no custom material fog write; avoids Vulkan FOG_USED black-out).
	// VOXEL_PASS_MODE_HOOK
}

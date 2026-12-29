// M1-08: Unified Building, Prop & Ground Micro-Voxel Material Response Include
//
// Shared across architectural/prop atlas shaders (`voxel_atlas.gdshader`) and
// world-space ground/terrain shaders (M1-07 `Texture2DArray` & triplanar PBR).
//
// Design Contracts:
//   1. Strictly self-contained with `seed_vr_*` uniform/helper prefixes so including
//      this file alongside `seed_regional_material.gdshaderinc`,
//      `seed_ground_material_v07.gdshaderinc`, and `seed_horizon_aerial.gdshaderinc`
//      produces ZERO uniform or symbol collisions in any include order.
//   2. Crisp Teardown / Shadows of Doubt micro-voxel materiality across bright noon sun,
//      overcast, rain, dusk, night, and wet night:
//        - Deterministic per-voxel albedo (+/-6-9% value + subtle warm/cool hue shift)
//          and micro-roughness (+/-0.07) jitter keyed strictly by quantized voxel cell
//          `floor(local_cell - n * 0.015)` (never blurry world noise, zero face flicker).
//        - Semantic PBR calibration across stone/ashlar, timber, earth/plaster, metal,
//          roof tile, foliage, and cloth coherent with `seed_regional_material.gdshaderinc`.
//        - Subtle distance-filtered voxel edge highlight and micro-bevel normal perturbation
//          fading cleanly beyond 18-28 m (plus Nyquist pixel-footprint guard) so distant
//          geometry never shimmers.
//        - Wall-base dampness, splash grime, and vertical rain streak modulation keyed by
//          ground/eave proximity and wetness.
//        - Single-pass AO output (`ao_mul`) strictly separated from `albedo_mul` so AO is
//          NEVER double-baked into ALBEDO (`AO_LIGHT_AFFECT <= 0.24`).

// -----------------------------------------------------------------------------
// 1. Public Uniforms (Strictly `seed_vr_*` Prefixed)
// -----------------------------------------------------------------------------
uniform bool seed_vr_enabled = true;
uniform float seed_vr_voxel_size_m : hint_range(0.015625, 0.5) = 0.0625;
uniform float seed_vr_albedo_jitter : hint_range(0.0, 0.16) = 0.078;
uniform float seed_vr_chroma_jitter : hint_range(0.0, 0.08) = 0.028;
uniform float seed_vr_roughness_jitter : hint_range(0.0, 0.14) = 0.07;
uniform float seed_vr_bevel_strength : hint_range(0.0, 0.65) = 0.24;
uniform float seed_vr_bevel_width : hint_range(0.03, 0.28) = 0.13;
uniform float seed_vr_bevel_fade_start_m : hint_range(4.0, 40.0) = 18.0;
uniform float seed_vr_bevel_fade_end_m : hint_range(10.0, 64.0) = 28.0;
uniform float seed_vr_edge_highlight : hint_range(0.0, 0.25) = 0.068;
uniform float seed_vr_wall_base_height_m : hint_range(0.2, 4.0) = 1.35;
uniform float seed_vr_wall_grime_strength : hint_range(0.0, 1.0) = 0.42;
uniform float seed_vr_rain_streak_strength : hint_range(0.0, 1.0) = 0.48;
uniform float seed_vr_waterline_y_m : hint_range(-16.0, 64.0) = 2.4;
uniform float seed_vr_ao_crevice_strength : hint_range(0.0, 0.55) = 0.18;
uniform float seed_vr_exposure_ref : hint_range(0.05, 3.0) = 1.0;
uniform float seed_vr_wet_roughness_floor : hint_range(0.14, 0.40) = 0.18;
uniform float seed_vr_puddle_roughness_floor : hint_range(0.05, 0.20) = 0.06;
uniform float seed_vr_ao_light_affect_max : hint_range(0.0, 0.24) = 0.24;
uniform float seed_vr_wet_night_spec_balance : hint_range(0.5, 1.45) = 1.18;

// -----------------------------------------------------------------------------
// 2. Public Surface Response Struct (Exact Blueprint Section 4.2 E Contract)
// -----------------------------------------------------------------------------
struct SeedSurfaceResponse {
	vec3 albedo_mul;
	float roughness;
	float specular;
	float metallic;
	vec3 normal_bevel;
	float ao_mul;
	float wet_darken;
	float wet_roughness;
};

// -----------------------------------------------------------------------------
// 3. Private-Prefixed Deterministic Hash & Weathering Helpers (`seed_vr_*`)
// -----------------------------------------------------------------------------
vec3 seed_vr_hash33(vec3 p3) {
	p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yxz + 33.33);
	return fract((p3.xxy + p3.yxx) * p3.zyx);
}

float seed_vr_hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float seed_vr_noise2(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = seed_vr_hash21(i);
	float b = seed_vr_hash21(i + vec2(1.0, 0.0));
	float c = seed_vr_hash21(i + vec2(0.0, 1.0));
	float d = seed_vr_hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Calibrated semantic PBR material table (aligned 1:1 with seed_regional_material.gdshaderinc).
// Outputs:
//   out_pbr_bounds = vec4(base_rough, rough_min, rough_max, base_spec)
//   out_phys       = vec4(base_metal, porosity, wet_rough_target, jitter_scale)
//   out_bevel_sc   = crispness multiplier for micro-voxel edge bevel & highlight
void seed_vr_semantic_profile(
	int semantic_id,
	out vec4 out_pbr_bounds,
	out vec4 out_phys,
	out float out_bevel_sc
) {
	if (semantic_id == 2 || semantic_id == 3) {
		// stone (2) / ashlar (3): crisp mineral masonry 0.58-0.78
		out_pbr_bounds = vec4(0.68, 0.58, 0.78, 0.48);
		out_phys = vec4(0.0, 0.56, 0.22, 1.08);
		out_bevel_sc = 1.0;
	} else if (semantic_id == 4) {
		// plaster / lime stucco (4): sunlit architectural plaster 0.64-0.78
		out_pbr_bounds = vec4(0.71, 0.64, 0.78, 0.42);
		out_phys = vec4(0.0, 0.70, 0.30, 0.84);
		out_bevel_sc = 0.62;
	} else if (semantic_id == 5 || semantic_id == 28) {
		// timber (5) / endgrain (28): dressed warm wood 0.60-0.76
		out_pbr_bounds = vec4(0.68, 0.60, 0.76, 0.45);
		out_phys = vec4(0.0, 0.62, 0.28, 0.98);
		out_bevel_sc = 0.85;
	} else if (semantic_id == 6) {
		// roof tile (6): terracotta / slate roof tile 0.52-0.70
		out_pbr_bounds = vec4(0.60, 0.52, 0.70, 0.56);
		out_phys = vec4(0.0, 0.42, 0.20, 1.04);
		out_bevel_sc = 0.92;
	} else if (semantic_id == 8 || semantic_id == 9 || semantic_id == 11) {
		// metal (8) / forged_metal (9) / iron (11): 0.25-0.42
		out_pbr_bounds = vec4(0.33, 0.25, 0.42, 0.68);
		out_phys = vec4(0.84, 0.08, 0.18, 0.55);
		out_bevel_sc = 0.95;
	} else if (semantic_id == 10) {
		// brass / bronze / gold (10): 0.25-0.38
		out_pbr_bounds = vec4(0.31, 0.25, 0.38, 0.72);
		out_phys = vec4(0.90, 0.06, 0.16, 0.52);
		out_bevel_sc = 0.95;
	} else if (semantic_id == 7 || semantic_id == 12 || semantic_id == 14 || semantic_id == 15) {
		// thatch (7) / fabric cloth & rug (12) / fur (14) / feather (15): 0.72-0.90 matte tactile contrast
		out_pbr_bounds = vec4(0.81, 0.72, 0.90, 0.34);
		out_phys = vec4(0.0, 0.74, 0.46, 0.82);
		out_bevel_sc = 0.35;
	} else if (semantic_id == 13) {
		// silk (13): satin cloth 0.38-0.54
		out_pbr_bounds = vec4(0.46, 0.38, 0.54, 0.56);
		out_phys = vec4(0.0, 0.52, 0.30, 0.65);
		out_bevel_sc = 0.30;
	} else if (semantic_id == 16) {
		// scale / chitin (16): 0.42-0.60
		out_pbr_bounds = vec4(0.50, 0.42, 0.60, 0.58);
		out_phys = vec4(0.0, 0.18, 0.24, 0.75);
		out_bevel_sc = 0.65;
	} else if (semantic_id == 17 || semantic_id == 25) {
		// glass (17) / ice (25): vitreous crystal 0.08-0.22
		out_pbr_bounds = vec4(0.14, 0.08, 0.22, 0.82);
		out_phys = vec4(0.0, 0.04, 0.08, 0.32);
		out_bevel_sc = 0.28;
	} else if (semantic_id == 18) {
		// emissive_rune (18): lanterns & glowing runes 0.32-0.54
		out_pbr_bounds = vec4(0.42, 0.32, 0.54, 0.58);
		out_phys = vec4(0.0, 0.10, 0.24, 0.40);
		out_bevel_sc = 0.40;
	} else if (semantic_id == 19 || semantic_id == 20) {
		// water (19) / oil (20): liquid 0.06-0.18
		out_pbr_bounds = vec4(0.10, 0.06, 0.18, 0.86);
		out_phys = vec4(0.0, 0.0, 0.06, 0.15);
		out_bevel_sc = 0.0;
	} else if (semantic_id == 21) {
		// magma (21): molten core
		out_pbr_bounds = vec4(0.45, 0.38, 0.52, 0.50);
		out_phys = vec4(0.0, 0.0, 0.42, 0.45);
		out_bevel_sc = 0.15;
	} else if (semantic_id == 22) {
		// foliage (22): botanical leaves & moss 0.68-0.82
		out_pbr_bounds = vec4(0.75, 0.68, 0.82, 0.36);
		out_phys = vec4(0.0, 0.48, 0.30, 1.10);
		out_bevel_sc = 0.38;
	} else if (semantic_id == 23 || semantic_id == 24) {
		// earth / soil (23) / sand (24): mineral earth 0.68-0.82
		out_pbr_bounds = vec4(0.75, 0.68, 0.82, 0.36);
		out_phys = vec4(0.0, 0.78, 0.32, 1.05);
		out_bevel_sc = 0.46;
	} else if (semantic_id == 26) {
		// snow (26): crisp snowpack 0.48-0.66
		out_pbr_bounds = vec4(0.57, 0.48, 0.66, 0.58);
		out_phys = vec4(0.0, 0.22, 0.34, 0.58);
		out_bevel_sc = 0.42;
	} else if (semantic_id == 27) {
		// glaze (27): ceramic / glazed terracotta 0.22-0.40
		out_pbr_bounds = vec4(0.30, 0.22, 0.40, 0.76);
		out_phys = vec4(0.04, 0.08, 0.14, 0.45);
		out_bevel_sc = 0.55;
	} else if (semantic_id == 30) {
		// eye_cornea (30): bypass micro-voxel jitter/bevel
		out_pbr_bounds = vec4(0.06, 0.04, 0.12, 0.96);
		out_phys = vec4(0.0, 0.0, 0.05, 0.0);
		out_bevel_sc = 0.0;
	} else if (semantic_id == 31 || semantic_id == 32) {
		// eyelid_skin (31) / skin_living (32): soft organic wrap
		out_pbr_bounds = vec4(0.62, 0.45, 0.76, 0.40);
		out_phys = vec4(0.0, 0.28, 0.34, 0.25);
		out_bevel_sc = 0.0;
	} else if (semantic_id == 33) {
		// eye_luminous (33): Style-B luminous arcane/construct/undead visor; bypass micro-voxel jitter/bevel
		out_pbr_bounds = vec4(0.14, 0.10, 0.24, 0.86);
		out_phys = vec4(0.0, 0.0, 0.10, 0.0);
		out_bevel_sc = 0.0;
	} else {
		// unknown_solid (1) / matte_voxel (29) / fallback: calibrated mineral 0.60-0.78
		out_pbr_bounds = vec4(0.69, 0.60, 0.78, 0.44);
		out_phys = vec4(0.0, 0.54, 0.24, 0.95);
		out_bevel_sc = 0.85;
	}
}

// Explicit distance-fade helper for callers that already know exact camera distance.
float seed_vr_distance_bevel_fade(float cam_dist_m) {
	float d_start = max(seed_vr_bevel_fade_start_m, 2.0);
	float d_end = max(seed_vr_bevel_fade_end_m, d_start + 2.0);
	return 1.0 - smoothstep(d_start, d_end, max(cam_dist_m, 0.0));
}

// Single-pass AO light affect helper strictly capped <= 0.24 (zero double-baked dark AO).
float seed_vr_ao_light_affect(float ao_weight) {
	float max_affect = clamp(seed_vr_ao_light_affect_max, 0.0, 0.24);
	return clamp(clamp(ao_weight, 0.0, 1.0) * max_affect, 0.0, 0.24);
}

// Shadows-of-Doubt wet/puddle roughness resolver (non-puddle >= 0.18, puddle >= 0.06, zero mirror-glaze).
float seed_vr_resolve_puddle_roughness(float damp_rough, float wet_01, float puddle_mask_01) {
	float solid_floor = max(seed_vr_wet_roughness_floor, 0.18);
	float puddle_floor = max(seed_vr_puddle_roughness_floor, 0.06);
	float safe_damp = clamp(damp_rough, solid_floor, 0.92);
	float puddle_w = clamp(puddle_mask_01, 0.0, 1.0) * clamp(wet_01, 0.0, 1.0);
	return clamp(mix(safe_damp, puddle_floor, puddle_w), puddle_floor, 0.92);
}

// PEEPER P1.2: Preserves authored gloss (< gloss_threshold, default 0.42) on lacquered wood,
// polished leather, ceramic/glaze, and varnished props instead of flattening toward matte 0.68.
// Returns vec3(resolved_roughness, clearcoat_amount, clearcoat_roughness).
vec3 seed_vr_preserve_authored_gloss(
	int semantic_id,
	float authored_rough,
	float vr_target_rough,
	float blend_weight,
	float gloss_threshold
) {
	bool gloss_eligible = (
		semantic_id == 5 || semantic_id == 28 ||
		semantic_id == 13 || semantic_id == 16 ||
		semantic_id == 27 || semantic_id == 29 ||
		semantic_id == 1
	);
	float thresh = clamp(gloss_threshold, 0.20, 0.60);
	float lo_band = max(thresh - 0.10, 0.08);
	float hi_band = thresh + 0.10;
	float gloss_preserve = gloss_eligible ? (1.0 - smoothstep(lo_band, hi_band, authored_rough)) : 0.0;
	float eff_blend = clamp(blend_weight, 0.0, 1.0) * (1.0 - gloss_preserve);
	float out_rough = clamp(mix(authored_rough, vr_target_rough, eff_blend), 0.06, 0.96);
	float coat_t = gloss_eligible ? (1.0 - smoothstep(0.14, max(thresh - 0.06, 0.18), authored_rough)) : 0.0;
	float coat_amt = coat_t * 0.65;
	float coat_rough = mix(0.22, 0.08, coat_t);
	return vec3(out_rough, coat_amt, coat_rough);
}

// -----------------------------------------------------------------------------
// 4. Unified Micro-Voxel Material Response Function
// -----------------------------------------------------------------------------
SeedSurfaceResponse seed_surface_response(
	int semantic_id,
	vec3 local_cell,
	vec3 world_pos,
	vec3 normal,
	float wetness,
	float exposure
) {
	vec3 n = (length(normal) > 1e-4) ? normalize(normal) : vec3(0.0, 1.0, 0.0);
	float w_in = clamp(wetness, 0.0, 1.0);
	float exp_norm = clamp(exposure / max(seed_vr_exposure_ref, 0.05), 0.15, 2.5);

	vec4 pbr_bounds = vec4(0.69, 0.60, 0.78, 0.44);
	vec4 phys = vec4(0.0, 0.54, 0.24, 0.95);
	float bevel_sc = 0.85;
	seed_vr_semantic_profile(semantic_id, pbr_bounds, phys, bevel_sc);

	float base_rough = pbr_bounds.x;
	float rough_min = pbr_bounds.y;
	float rough_max = pbr_bounds.z;
	float base_spec = pbr_bounds.w;
	float base_metal = phys.x;
	float porosity = phys.y;
	float wet_rough_target = phys.z;
	float jitter_sc = phys.w;

	bool is_non_liquid_solid = (
		semantic_id != 17
		&& semantic_id != 19
		&& semantic_id != 20
		&& semantic_id != 25
		&& semantic_id != 30
		&& semantic_id != 33
	);
	float solid_wet_floor = max(seed_vr_wet_roughness_floor, 0.18);
	float puddle_wet_floor = max(seed_vr_puddle_roughness_floor, 0.06);
	float eff_wet_floor = is_non_liquid_solid ? solid_wet_floor : puddle_wet_floor;

	SeedSurfaceResponse resp;
	resp.albedo_mul = vec3(1.0);
	resp.roughness = base_rough;
	resp.specular = base_spec;
	resp.metallic = base_metal;
	resp.normal_bevel = vec3(0.0);
	resp.ao_mul = 1.0;
	resp.wet_darken = mix(1.0, mix(0.92, 0.52, porosity), w_in);
	resp.wet_roughness = clamp(mix(base_rough, max(min(base_rough, wet_rough_target), eff_wet_floor), w_in), eff_wet_floor, 0.88);

	if (!seed_vr_enabled) {
		return resp;
	}

	// 1. Screen-space Nyquist + 18-28 m distance attenuation (derivative-derived so
	//    seed_surface_response works identically in both atlas and ground shaders).
	vec3 cell_fw = max(fwidth(local_cell), vec3(1e-5));
	float max_cell_fw = max(cell_fw.x, max(cell_fw.y, cell_fw.z));
	float px_per_voxel = 1.0 / max_cell_fw;
	float world_m_per_px = max(length(dFdx(world_pos)), length(dFdy(world_pos)));
	float est_cam_dist_m = world_m_per_px / 0.00130;

	float bevel_dist_w = seed_vr_distance_bevel_fade(est_cam_dist_m);
	float bevel_nyquist_w = smoothstep(2.2, 6.8, px_per_voxel);
	float bevel_weight = clamp(bevel_dist_w * bevel_nyquist_w, 0.0, 1.0);
	float jitter_weight = clamp(smoothstep(1.05, 3.8, px_per_voxel), 0.0, 1.0);

	// 2. Deterministic per-voxel cell identity (inset slightly along -n so integer
	//    voxel face planes NEVER flicker across floor() boundaries).
	vec3 inset_cell = local_cell - n * 0.015;
	vec3 q_cell = floor(inset_cell);
	vec3 h = seed_vr_hash33(q_cell);

	// Timber (5) / endgrain (28) blends 30% plank-aligned discrete cell correlation
	// with 70% exact per-voxel identity so boards keep crisp voxel grain + continuity.
	if (semantic_id == 5 || semantic_id == 28) {
		vec3 plank_cell = floor(vec3(inset_cell.x * 0.35, inset_cell.y, inset_cell.z * 0.35));
		vec3 h_plank = seed_vr_hash33(plank_cell + vec3(17.0, 5.0, 29.0));
		h = mix(h, h_plank, 0.30);
	}

	// Per-voxel albedo value (+/-6-9%) and subtle warm/cool hue shift
	float signed_val = h.x * 2.0 - 1.0;
	float signed_chroma = h.y * 2.0 - 1.0;
	float signed_rough = h.z * 2.0 - 1.0;

	// Under bright noon sun (exp_norm > 1.0), gently cap positive spikes so pale walls
	// never blow out; under overcast/dusk/night preserve crisp block readability.
	float hi_damp = (signed_val > 0.0) ? mix(1.0, 0.78, smoothstep(1.0, 1.45, exp_norm)) : 1.0;
	float val_delta = signed_val * seed_vr_albedo_jitter * jitter_sc * jitter_weight * hi_damp;
	float chroma_delta = signed_chroma * seed_vr_chroma_jitter * jitter_sc * jitter_weight;
	vec3 chroma_vec = vec3(
		1.0 + chroma_delta * 1.0,
		1.0 + chroma_delta * 0.22,
		1.0 - chroma_delta * 1.05
	);
	vec3 voxel_albedo_mul = clamp(chroma_vec * (1.0 + val_delta), vec3(0.82), vec3(1.18));

	// Per-voxel calibrated micro-roughness (+/-0.07)
	float dry_rough = clamp(
		base_rough + signed_rough * seed_vr_roughness_jitter * jitter_weight,
		rough_min,
		rough_max
	);

	// 3. Distance-filtered micro-bevel normal perturbation + subtle voxel edge highlight
	vec3 cell_in = fract(inset_cell);
	vec3 centered = cell_in - vec3(0.5);
	vec3 tan_p = centered - n * dot(centered, n);
	vec3 abs_tan = abs(tan_p);
	float bw = clamp(seed_vr_bevel_width, 0.03, 0.28);
	vec3 edge_ramp = smoothstep(vec3(0.5 - bw), vec3(0.5), abs_tan) * sign(tan_p);
	vec3 bevel_vec = edge_ramp - n * dot(edge_ramp, n);
	float edge_mask = clamp(max(abs(edge_ramp.x), max(abs(edge_ramp.y), abs(edge_ramp.z))), 0.0, 1.0);
	float edge_eff = edge_mask * bevel_sc * bevel_weight;

	resp.normal_bevel = bevel_vec * seed_vr_bevel_strength * bevel_sc * bevel_weight;

	// Subtle crisp edge highlight on hard voxel corners (restrained in harsh noon sun)
	float edge_hi_gain = seed_vr_edge_highlight * mix(1.12, 0.78, smoothstep(0.65, 1.35, exp_norm));
	voxel_albedo_mul *= (1.0 + edge_eff * edge_hi_gain * 0.65);

	// 4. Wall-base dampness, splash grime & vertical rain streak modulation
	float is_wall = 1.0 - smoothstep(0.38, 0.76, abs(n.y));
	float is_eave_under = smoothstep(-0.22, -0.72, n.y);
	float local_h_m = local_cell.y * max(seed_vr_voxel_size_m, 0.015625);
	float base_h_max = max(seed_vr_wall_base_height_m, 0.2);
	float local_base = (1.0 - smoothstep(0.0, base_h_max, max(local_h_m, 0.0))) * step(-0.08, local_h_m);

	float water_above = max(world_pos.y - seed_vr_waterline_y_m, 0.0);
	float waterline_band = (1.0 - smoothstep(0.0, 2.4, water_above)) * step(-0.5, world_pos.y - seed_vr_waterline_y_m);

	float damp_patch = seed_vr_noise2(world_pos.xz * 0.42 + vec2(3.7, -9.1));
	float splash_tex = seed_vr_noise2(vec2(dot(world_pos.xz, vec2(0.76, 0.65)) * 2.1, world_pos.y * 1.4));
	float base_damp = clamp(max(local_base, waterline_band) * is_wall * (0.58 + 0.52 * damp_patch), 0.0, 1.0);
	float splash_grime = clamp(
		local_base * is_wall * (0.45 + 0.55 * splash_tex) * seed_vr_wall_grime_strength * (1.0 - base_metal),
		0.0,
		1.0
	);

	// Vertical rain runoff streaks along masonry/plaster/timber facades
	float streak_col = seed_vr_noise2(vec2((world_pos.x + world_pos.z) * 1.15, world_pos.y * 0.07));
	float streak_fine = seed_vr_noise2(vec2((world_pos.x - world_pos.z) * 3.4 + 13.7, world_pos.y * 0.14));
	float streak_mask = smoothstep(0.50, 0.88, streak_col) * (0.45 + 0.55 * smoothstep(0.38, 0.82, streak_fine));
	float rain_streak = clamp(
		streak_mask * is_wall * seed_vr_rain_streak_strength * mix(0.16, 1.0, w_in),
		0.0,
		1.0
	);

	// Subtle earthy grime tint near ground contact & dried runoff paths (breaks sterile bases)
	float grime_mix = clamp(splash_grime * 0.58 + rain_streak * (1.0 - w_in) * 0.24, 0.0, 0.65);
	voxel_albedo_mul *= mix(vec3(1.0), vec3(0.84, 0.82, 0.77), grime_mix);

	// Effective surface wetness combines global/instance weather + capillary base + active rain streaks
	float eff_wet = clamp(
		max(w_in, max(base_damp * mix(0.42, 0.92, w_in), rain_streak * 0.72 * w_in)),
		0.0,
		1.0
	);

	// Crisp wet-night streetlamp specular reflection balance without uniform plastic mirror glare
	float low_exp_clarity = 1.0 - smoothstep(0.30, 0.90, exp_norm);
	float voxel_spec_var = mix(0.90, 1.12, h.z);
	float wet_night_spec_gain = mix(
		1.0,
		clamp(seed_vr_wet_night_spec_balance, 0.5, 1.45) * (0.86 + 0.14 * max(n.y, 0.0)),
		low_exp_clarity * eff_wet
	);
	float wet_spec_target = clamp(max(base_spec, 0.76) * voxel_spec_var * wet_night_spec_gain, base_spec, 0.88);
	float spec_cap = is_non_liquid_solid ? (base_metal > 0.5 ? 0.94 : 0.88) : 0.96;
	float spec_out = clamp(
		mix(base_spec, wet_spec_target, eff_wet * (1.0 - base_metal * 0.55))
		+ edge_eff * edge_hi_gain * 0.85
		+ low_exp_clarity * 0.03 * (1.0 - base_metal),
		0.24,
		spec_cap
	);

	// 5. Single-pass micro-crevice, wall-base contact & eave underside AO (NEVER in albedo_mul)
	float seam_ao = edge_eff * seed_vr_ao_crevice_strength * 0.55;
	float base_contact_ao = local_base * is_wall * 0.14;
	float eave_ao = is_eave_under * 0.16;
	float ao_mul = clamp(1.0 - clamp(seam_ao + base_contact_ao + eave_ao, 0.0, 0.42), 0.58, 1.0);

	// Enforce strict wet roughness floor (>= 0.18 non-puddle solid, >= 0.06 liquid/puddle)
	float target_wet_r = max(min(dry_rough, wet_rough_target), eff_wet_floor);
	float wet_rough_out = clamp(mix(dry_rough, target_wet_r, eff_wet), eff_wet_floor, 0.85);

	resp.albedo_mul = voxel_albedo_mul;
	resp.roughness = dry_rough;
	resp.specular = spec_out;
	resp.metallic = base_metal;
	resp.ao_mul = ao_mul;
	resp.wet_darken = mix(1.0, mix(0.92, 0.52, porosity), eff_wet);
	resp.wet_roughness = wet_rough_out;
	return resp;
}

shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_voxel_response.gdshaderinc"
#include "res://shaders/seed_ground_material_v07.gdshaderinc"
#include "res://shaders/seed_surface_array.gdshaderinc"
#include "res://shaders/v5_facade_surface.gdshaderinc"

// WP-060-G + WP-050-L + WP-V03-TERRAIN-PBR:
// Linear-space triplanar geological-strata PBR terrain.
// Shared seamlessly across:
//   - v0.5/v0.6 multi-span relief terrain chunks (CUSTOM0/CUSTOM1 semantic material channels)
//   - Legacy v0.4 SeedTerrainStreamer Ring 0 chunks (vertex-color fallback, 100% compatible)
//   - Horizon Rings 1-3 (4m / 16m / 48m continuous foothills, coastline, alpine mountains -> 4500m)
//   - SeedMicroLandscapeRuntime (stepped stratified voxel-rock ledges & carved rock ruins)
//
// v0.6.0 Material Unity Upgrades (WP-060-G):
//   - Exact IEC srgb_to_linear() on ALL vertex colors & authored geological/botanical sRGB palettes.
//   - Atmosphere is supplied by WorldEnvironment after terrain lighting.
//   - Multi-scale world-space macro geological breakup (> 50 m: 62 m / 145 m / 270 m wavelengths).
//   - Distance-filtered procedural cobble & strata anti-aliasing (fwidth + 60-180 m attenuation).
//   - Calibrated PBR roughness/specular (stone 0.58-0.78, wet stone 0.18-0.32, grass 0.68-0.82).
//   - Single-pass contact AO (`AO`, `AO_LIGHT_AFFECT ~ 0.24`) with ZERO duplicate AO in ALBEDO.

// Core procedural voxel-strata & micro-detail uniforms (v0.4 + v0.5 shared)
uniform float voxel_grid_size_m : hint_range(0.0625, 2.0) = 0.25;
uniform float voxel_step_edge_m : hint_range(0.25, 2.0) = 1.0;
uniform float relief_strength : hint_range(0.0, 2.0) = 1.08;
uniform float strata_contrast : hint_range(0.0, 1.5) = 0.88;
uniform float overhang_lip_shadow : hint_range(0.0, 1.0) = 0.74;
uniform float turf_speckle_strength : hint_range(0.0, 1.5) = 0.92;
uniform float wildflower_density : hint_range(0.0, 1.0) = 0.55;
uniform float snow_sparkle_strength : hint_range(0.0, 1.5) = 0.88;
uniform float wet_shore_height_m : hint_range(0.0, 6.0) = 2.2;
uniform float wetness_global : hint_range(0.0, 1.0) = 0.0;
uniform float detail_fade_start_m : hint_range(16.0, 400.0) = 72.0;
uniform float detail_fade_end_m : hint_range(96.0, 1800.0) = 480.0;

// v0.5.0 Semantic Material Channel controls (backward-compatible: auto-activates if dot(CUSTOM1, 1) > 0.01)
uniform bool use_relief_semantic_channels = false;
uniform float semantic_strata_scale_m : hint_range(0.5, 6.0) = 2.6;
uniform float semantic_fault_warp : hint_range(0.0, 2.0) = 0.85;
uniform float semantic_moss_strength : hint_range(0.0, 1.5) = 1.0;
uniform float semantic_contact_ao_strength : hint_range(0.0, 1.0) = 0.78;
uniform float alpine_snowline_m : hint_range(80.0, 320.0) = 178.0;

// Wave 1A Sub-Biome & Canopy Floor Coupling (zero-drift defaults: 0.0 / (1, 1, 1))
uniform float u_canopy_density : hint_range(0.0, 1.0) = 0.0;
uniform float u_ground_duff_strength : hint_range(0.0, 1.0) = 0.0;
uniform vec3 u_sub_biome_tint : source_color = vec3(1.0, 1.0, 1.0);

global uniform vec3 seed_sun_dir;

// Legacy snapshot and tooling parameters. Native fog owns terrain atmosphere.
uniform float aerial_haze_start_m : hint_range(120.0, 2400.0) = 360.0;
uniform float aerial_haze_end_m : hint_range(800.0, 6000.0) = 4500.0;
uniform float aerial_haze_strength : hint_range(0.0, 0.88) = 0.62;
uniform vec3 horizon_sky_color : source_color = vec3(0.66, 0.77, 0.89);
uniform vec3 night_sky_color : source_color = vec3(0.045, 0.068, 0.125);
uniform vec3 sun_haze_color : source_color = vec3(0.96, 0.87, 0.72);
uniform vec3 sun_direction = vec3(0.35, 0.80, 0.48);
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform float is_horizon_ring : hint_range(0.0, 1.0) = 0.0;

uniform bool aerial_fog_enabled = false;
uniform float aerial_beta0 : hint_range(0.0, 0.01) = 0.00042;
uniform float aerial_scale_height_m : hint_range(10.0, 4000.0) = 320.0;
uniform float aerial_near_start_m : hint_range(0.0, 2000.0) = 180.0;
uniform vec3 aerial_sun_dir = vec3(0.35, 0.80, 0.48);
uniform vec3 aerial_air_color : source_color = vec3(0.62, 0.74, 0.88);
uniform vec3 aerial_sun_inscatter_color : source_color = vec3(0.98, 0.86, 0.68);

varying vec3 v_world_pos;
varying vec3 v_world_normal;
varying vec3 v_local_pos;
varying vec3 v_local_normal;
varying vec3 v_axis_x;
varying vec3 v_axis_y;
varying vec3 v_axis_z;
varying vec4 v_vert_color;
varying vec2 v_tag_uv;
varying vec4 v_custom0;
varying vec4 v_custom1;
varying vec2 v_road_sd;
varying float v_custom2_z_raw;
varying float v_custom2_w_raw;
varying flat int v_surface_zone_id;
varying flat int v_road_grade_id;
varying flat vec2 v_kit_layers;

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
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

float fbm2_fast(vec2 p) {
	float v = 0.6666667 * value_noise(p);
	v += 0.3333333 * value_noise(p * 2.07 + vec2(17.3, 11.9));
	return v;
}

float fbm3(vec2 p) {
	float v = 0.0;
	float amp = 0.5;
	for (int i = 0; i < 3; i++) {
		v += amp * value_noise(p);
		p = p * 2.07 + vec2(17.3, 11.9);
		amp *= 0.5;
	}
	return v;
}

// Crisp voxel-snapped micro-texel grain blended with organic variation
float eval_micro_voxel_grain(vec2 p, float grid_m) {
	float inv_g = 1.0 / max(grid_m, 0.0625);
	vec2 cell_a = floor(p * inv_g);
	vec2 cell_b = floor(p * (inv_g * 2.0));
	float va = hash21(cell_a + vec2(3.7, 19.1));
	float vb = hash21(cell_b + vec2(41.2, 7.3));
	return va * 0.62 + vb * 0.38;
}

// Top-surface heightfield for world-space finite-difference normal perturbation:
// blends grass blade micro-tufts, sandy beach ripples, alpine sastrugi snow, or stone grain
// plus crisp voxel-block chamfer and step-edge bevel relief.
// WP-PERF-E: Strict per-biome weight guards (> 0.01) + distance-LOD micro/top fade (42..55 m).
float eval_top_relief_height(
	vec2 xz,
	float grass_w,
	float sand_w,
	float snow_w,
	float rock_w,
	float grid_m,
	float step_m,
	float cam_dist,
	float grain_visibility,
	out float out_chamfer_shade,
	out float out_cavity_ao,
	out float out_micro_grain
) {
	float micro_vox = 0.5;
	if (cam_dist < 45.0 && grain_visibility > 0.001) {
		float micro_lod = (1.0 - smoothstep(35.0, 45.0, cam_dist)) * grain_visibility;
		micro_vox = mix(0.5, eval_micro_voxel_grain(xz, grid_m), micro_lod);
	}
	out_micro_grain = micro_vox;

	if (cam_dist >= 55.0) {
		out_chamfer_shade = 1.0;
		out_cavity_ao = 1.0;
		return 0.5;
	}
	float top_detail_lod = 1.0 - smoothstep(42.0, 55.0, cam_dist);

	// Macro voxel-step block edge chamfer & corner cavity shading
	vec2 block_f = fract(xz / max(step_m, 0.25));
	vec2 edge_d = min(block_f, 1.0 - block_f);
	float min_edge = min(edge_d.x, edge_d.y);
	float max_edge = max(edge_d.x, edge_d.y);
	float chamfer = smoothstep(0.015, 0.095, min_edge);
	float corner_cav = (1.0 - smoothstep(0.0, 0.14, min_edge)) * (1.0 - smoothstep(0.0, 0.18, max_edge));
	float edge_groove = 1.0 - smoothstep(0.004, 0.042, min_edge);

	// Strict weight guards: only evaluate active biomes (> 0.01)
	float mat_acc = 0.0;
	float w_sum = 0.0;
	if (grass_w > 0.01) {
		// 1. Turf/grass blades: fine directional micro-tufts + organic moss hummocks
		float turf_blades = value_noise(vec2(xz.x * 7.5 + xz.y * 2.1, xz.y * 7.5 - xz.x * 2.1));
		float turf_h = turf_blades * 0.50 + micro_vox * 0.35 + value_noise(xz * 2.2) * 0.15;
		mat_acc += turf_h * grass_w;
		w_sum += grass_w;
	}
	if (sand_w > 0.01) {
		// 2. Sandy beach ripples: wind/wave aligned sine ripples warped by low-freq drift
		float ripple_warp = fbm2_fast(xz * 0.32) * 2.6;
		float sand_ripple = sin(xz.x * 3.8 + xz.y * 2.4 + ripple_warp) * 0.5 + 0.5;
		float sand_h = sand_ripple * 0.55 + micro_vox * 0.25 + value_noise(xz * 9.0) * 0.20;
		mat_acc += sand_h * sand_w;
		w_sum += sand_w;
	}
	if (snow_w > 0.01) {
		// 3. Alpine snow sastrugi: soft wind-carved snow dunes + crisp frozen crust grain
		float snow_wave = value_noise(vec2(xz.x * 0.55 + xz.y * 0.18, xz.y * 1.45));
		float snow_h = snow_wave * 0.65 + micro_vox * 0.20 + value_noise(xz * 4.5) * 0.15;
		mat_acc += snow_h * snow_w;
		w_sum += snow_w;
	}
	if (rock_w > 0.01) {
		// 4. Exposed stone / cobble / canyon shelf: stepped micro-fracture rock chips
		float rock_step = floor(value_noise(xz * 2.4) * 4.0 + 0.5) * 0.25;
		float rock_h = rock_step * 0.52 + micro_vox * 0.32 + value_noise(xz * 6.5) * 0.16;
		mat_acc += rock_h * rock_w;
		w_sum += rock_w;
	}

	float mat_h = (w_sum > 0.001) ? (mat_acc / w_sum) : 0.5;
	float chamfer_depth = mix(0.16, 0.34, rock_w);
	float final_h = mat_h * (1.0 - chamfer_depth * 0.35) + chamfer * chamfer_depth - edge_groove * 0.14;

	out_chamfer_shade = mix(1.0, mix(0.91, 1.04, chamfer), top_detail_lod);
	out_cavity_ao = mix(1.0, clamp(1.0 - edge_groove * 0.16 - corner_cav * 0.24, 0.58, 1.0), top_detail_lod);
	return mix(0.5, final_h, top_detail_lod);
}

// Vertical / steep cliff face procedural strata, masonry fractures & basalt fissures:
// uv.x = horizontal run along cliff wall, uv.y = world Y elevation (with optional geological warp).
// WP-PERF-E: 2-oct near / 1-oct far bedding warp + distance-gated fissures/micro-cracks/grain.
float eval_cliff_strata_height(
	vec2 wall_uv,
	float basalt_w,
	float canyon_w,
	float grid_m,
	float cam_dist,
	out float out_strata_band,
	out float out_crevice,
	out float out_fissure,
	out float out_block_id
) {
	// Organic horizontal bedding warp (sedimentary wave)
	vec2 bed_uv = wall_uv * vec2(0.085, 0.06);
	float bed_n = value_noise(bed_uv);
	if (cam_dist < 60.0) {
		float fine_bed = value_noise(bed_uv * 2.07 + vec2(17.3, 11.9));
		bed_n = mix(bed_n, fine_bed, (1.0 - smoothstep(44.0, 60.0, cam_dist)) / 3.0);
	}
	float bed_warp = (bed_n - 0.5) * 1.35;
	float sy = wall_uv.y + bed_warp;

	// Multi-frequency horizontal rock strata beds
	float bed_freq = mix(1.35, 2.25, canyon_w);
	float bed_row = floor(sy * bed_freq);
	float bed_f = fract(sy * bed_freq);
	float bed_rnd = hash21(vec2(bed_row, 13.7));
	float bed_seam = 1.0 - smoothstep(0.02, 0.11, min(bed_f, 1.0 - bed_f));
	float bed_shelf = smoothstep(0.06, 0.22, bed_f) * (1.0 - smoothstep(0.82, 0.96, bed_f));

	// WP-PERF-1: Distance-tiered micro-detail fade (full detail < 42 m, smooth fade out by 65 m)
	float near_micro_lod = 1.0 - smoothstep(42.0, 65.0, cam_dist);

	// Staggered stone-course / fracture block joints (sub-meter joints fade cleanly over 42..65 m)
	float vert_joint = 0.0;
	float block_id = 0.5;
	if (cam_dist < 65.0 && near_micro_lod > 0.001) {
		float course_w = mix(1.45, 0.85, basalt_w);
		float row_shift = mod(bed_row, 2.0) * 0.47 + (bed_rnd - 0.5) * 0.28;
		float block_u = wall_uv.x / course_w + row_shift;
		float block_col = floor(block_u);
		float block_f = fract(block_u);
		float joint_w = mix(0.045, 0.075, basalt_w);
		vert_joint = (1.0 - smoothstep(joint_w * 0.4, joint_w, min(block_f, 1.0 - block_f))) * near_micro_lod;
		float raw_block_id = hash21(vec2(block_col + bed_row * 0.37, bed_row * 3.1 + 5.9));
		block_id = mix(0.5, raw_block_id, near_micro_lod);
	}

	// Vertical basalt columnar fissures (full detail < 42 m, smooth fade out by 65 m)
	float basalt_fiss = 0.0;
	if (cam_dist < 65.0 && near_micro_lod > 0.001) {
		float fiss_coord = wall_uv.x * 1.65 + (value_noise(vec2(wall_uv.x * 0.5, wall_uv.y * 0.35)) - 0.5) * 0.35;
		float fiss_d = min(fract(fiss_coord), 1.0 - fract(fiss_coord));
		basalt_fiss = (1.0 - smoothstep(0.012, 0.068, fiss_d)) * (0.35 + 0.65 * basalt_w) * near_micro_lod;
	}

	// Diagonal / micro fracture crack network (gated < 50 m)
	float micro_crack = 0.0;
	if (cam_dist < 50.0) {
		float crack_lod = 1.0 - smoothstep(38.0, 50.0, cam_dist);
		float crack_n = abs(value_noise(vec2(wall_uv.x * 1.9 + sy * 0.45, sy * 2.4 - wall_uv.x * 0.35)) - 0.5);
		micro_crack = (1.0 - smoothstep(0.01, 0.055, crack_n)) * crack_lod;
	}

	float micro_vox = (cam_dist < 45.0)
		? mix(0.5, eval_micro_voxel_grain(wall_uv, grid_m), 1.0 - smoothstep(35.0, 45.0, cam_dist))
		: 0.5;
	float crevice = clamp(max(bed_seam * 0.92, max(vert_joint * 0.72, micro_crack * 0.42)), 0.0, 1.0);
	float fissure = clamp(basalt_fiss + vert_joint * basalt_w * 0.45, 0.0, 1.0);

	float block_relief = mix(0.55, 1.0, floor(block_id * 4.0 + 0.5) * 0.25);
	float h = block_relief * bed_shelf * 0.58 + micro_vox * 0.22 - crevice * 0.42 - fissure * 0.32;

	out_strata_band = bed_rnd * 0.65 + (sin(sy * 3.1 + bed_rnd * 6.283) * 0.5 + 0.5) * 0.35;
	out_crevice = crevice;
	out_fissure = fissure;
	out_block_id = block_id;
	return h;
}

// Decode 8-class v0.5/v0.6/v0.7 geological lithology palette via shared v0.7 include
// (converted strictly from sRGB to linear), bed thickness (1.5-5.0 m), and calibrated roughness.
void decode_lithology_palette(
	int lith_id,
	out vec3 out_col_light,
	out vec3 out_col_dark,
	out vec3 out_col_vein,
	out float out_bed_thick_m,
	out float out_basalt_fiss,
	out float out_sandstone_w,
	out float out_dry_rough
) {
	seed_gnd_decode_lithology(
		lith_id,
		out_col_light,
		out_col_dark,
		out_col_vein,
		out_bed_thick_m,
		out_basalt_fiss,
		out_sandstone_w,
		out_dry_rough
	);

	// Subtly harmonize cliff lithologies with the active regional style preset (A/B/C)
	vec3 reg_cliff = seed_regional_cliff_tint_linear(regional_style_preset);
	float reg_w = clamp(regional_harmony_strength * 0.45, 0.0, 0.45);
	if (lith_id == 0 || lith_id == 1 || lith_id == 2 || lith_id == 7) {
		out_col_light = mix(out_col_light, reg_cliff * 1.18, reg_w);
		out_col_dark = mix(out_col_dark, reg_cliff * 0.58, reg_w);
		out_col_vein = mix(out_col_vein, reg_cliff * 0.92, reg_w);
	}
}

// Distance-filtered architectural cobble / ashlar masonry relief for paved roads, plazas & walls.
// Unified with `capital_cobble_relief.gdshader` through `seed_gnd_eval_unified_stone()` so stone
// scale is strictly 1:1 across terrain paving, streets, foundations, and retaining walls.
float eval_masonry_cobble_pattern(
	vec2 uv,
	bool is_wall,
	float grid_m,
	float cell_fw_max,
	float aa_weight,
	float cam_dist,
	out float out_mortar,
	out float out_stone_var
) {
	float h = 0.8;
	float micro = 0.5;
	float eff_grain = clamp(min(v07_ground_voxel_grain_m, max(grid_m * 0.5, 0.03125)), 0.03125, 0.25);
	seed_gnd_eval_unified_stone(
		uv,
		is_wall,
		v07_ground_style_preset,
		v07_ground_stone_unit_m,
		v07_ground_stone_aspect,
		v07_ground_wall_course_m,
		v07_ground_mortar_width,
		eff_grain,
		v07_ground_antitiling_strength,
		v07_ground_antitiling_cell_m,
		cell_fw_max,
		aa_weight,
		cam_dist,
		h,
		out_mortar,
		out_stone_var,
		micro
	);
	return h;
}

// =============================================================================
// ORCH-ALPHA-1: Wilderness Micro-Voxel Ground Grit, Stochastic Anti-Tiling,
// Gentle-Slope Contour-Dash Suppression & Rural Track Craft
// (Strictly ZERO FOG writes; RTX 4060 ALU-lean with 42..65m micro_detail_lod gate)
// =============================================================================

float alpha1_rot_grad_noise(vec2 p, vec2 seed_ofs) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a0 = hash21(i + seed_ofs) * 6.2831853;
	float a1 = hash21(i + vec2(1.0, 0.0) + seed_ofs) * 6.2831853;
	float a2 = hash21(i + vec2(0.0, 1.0) + seed_ofs) * 6.2831853;
	float a3 = hash21(i + vec2(1.0, 1.0) + seed_ofs) * 6.2831853;
	float d0 = dot(vec2(cos(a0), sin(a0)), f);
	float d1 = dot(vec2(cos(a1), sin(a1)), f - vec2(1.0, 0.0));
	float d2 = dot(vec2(cos(a2), sin(a2)), f - vec2(0.0, 1.0));
	float d3 = dot(vec2(cos(a3), sin(a3)), f - vec2(1.0, 1.0));
	return clamp(mix(mix(d0, d1, u.x), mix(d2, d3, u.x), u.y) * 0.72 + 0.5, 0.0, 1.0);
}

bool epsilon1_is_marsh_ground(int lith_id, float wetness_in, float world_y) {
	// Unified Mistfen marsh predicate matching `round4-cpu.cpp` 1:1:
	// LithologyId::Alluvium (5), restricted strictly to genuine low marsh basins (y <= 18m, wet >= 0.72)
	// so upland birch forests (y >= 24m, wet <= 0.62) and damp riverbanks NEVER marshify into glossy grey mire.
	return (lith_id == 5) && (wetness_in >= 0.72) && (world_y <= 18.0);
}

bool epsilon1_is_marsh_surface(int pri_kit, int lith_id, float wetness_in, float world_y) {
	// Live V1 Mistfen Marsh (y <= 18m, wet >= 0.72, LithologyId::Alluvium) emits dominant w_moss (pri_kit == 4),
	// whereas wet coastal/river sandy beaches emit pri_kit == 5 (SEED_SA_KIT_NATURAL_SAND) — exclude natural sand
	// so wet beaches NEVER turn into dark peat mud!
	return (pri_kit != SEED_SA_KIT_NATURAL_SAND) && epsilon1_is_marsh_ground(lith_id, wetness_in, world_y);
}

void alpha1_eval_stochastic_biome_breakup(
	vec3 wpos,
	vec3 wn,
	int pri_kit,
	int sec_kit,
	float sec_blend,
	int lith_id,
	float wetness_in,
	float cam_dist,
	float micro_lod,
	inout vec3 io_albedo,
	inout vec3 io_wn,
	inout float io_rough,
	inout float io_spec,
	inout float io_clearcoat,
	inout float io_ao
) {
	// Ultra-cheap 1-tap macro breakup beyond 65m; multi-octave hash-rotated breakup strictly < 65m
	float macro_patch = value_noise(wpos.xz * 0.043 + vec2(11.3, -17.9));
	float meso_patch = macro_patch;
	float moisture_band = clamp(macro_patch * 0.65 + wetness_in * 0.42, 0.0, 1.0);
	if (cam_dist < 65.0 && micro_lod > 0.001) {
		float rot_macro = alpha1_rot_grad_noise(wpos.xz * 0.043, vec2(11.3, -17.9));
		float rot_meso = alpha1_rot_grad_noise(
			wpos.xz * 0.145 + vec2(rot_macro * 1.35, -rot_macro * 1.15),
			vec2(-29.1, 7.4)
		);
		float rot_moist = clamp(
			alpha1_rot_grad_noise(wpos.xz * 0.027 + vec2(3.7, 19.2), vec2(47.2, -13.1)) * 0.72
				+ wetness_in * 0.42,
			0.0,
			1.0
		);
		macro_patch = mix(macro_patch, rot_macro, micro_lod);
		meso_patch = mix(meso_patch, rot_meso, micro_lod);
		moisture_band = mix(moisture_band, rot_moist, micro_lod);
	}

	bool is_meadow = (pri_kit == SEED_SA_KIT_NATURAL_MEADOW);
	bool is_duff = (pri_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF);
	bool is_soil = (pri_kit == SEED_SA_KIT_NATURAL_SOIL);
	bool is_rock_scree = (pri_kit == SEED_SA_KIT_NATURAL_SCREE || pri_kit == SEED_SA_KIT_NATURAL_ROCK);
	// Canonical LithologyId codes (rust/seed_core/src/relief/types.rs): 1=Basalt, 4=Sandstone, 5=Alluvium
	bool is_volcanic = (lith_id == 1);
	bool is_terracotta = (lith_id == 4);
	bool is_marsh = epsilon1_is_marsh_surface(pri_kit, lith_id, wetness_in, wpos.y);
	bool is_alpine_snow_zone = (!is_volcanic) && (wpos.y >= alpine_snowline_m - 14.0);
	bool suppress_temperate_grass = (is_volcanic || is_terracotta || is_marsh || is_alpine_snow_zone);
	float up_w = smoothstep(0.50, 0.86, wn.y);
	float tundra_elev = smoothstep(alpine_snowline_m - 58.0, alpine_snowline_m - 12.0, wpos.y);
	float steppe_dry = smoothstep(0.52, 0.86, 1.0 - moisture_band) * (1.0 - tundra_elev * 0.70);
	float patch_mix = clamp(macro_patch * 0.58 + meso_patch * 0.42, 0.0, 1.0);

	if (!suppress_temperate_grass && (is_meadow || (sec_kit == SEED_SA_KIT_NATURAL_MEADOW && sec_blend > 0.35))) {
		float m_w = is_meadow ? 1.0 : sec_blend;
		vec3 clover_hollow = io_albedo * vec3(0.76, 1.06, 0.70);
		vec3 sunlit_swell = io_albedo * vec3(1.14, 1.07, 0.77);
		vec3 meadow_broken = mix(clover_hollow, sunlit_swell, smoothstep(0.22, 0.78, patch_mix));
		// Organic steppe golden grass pockets on dry sunlit ridges
		vec3 steppe_ochre = srgb_to_linear(vec3(0.49, 0.45, 0.23)) * mix(0.86, 1.14, meso_patch);
		float steppe_w = steppe_dry * smoothstep(0.44, 0.82, meso_patch) * 0.44;
		meadow_broken = mix(meadow_broken, steppe_ochre, steppe_w);
		// Organic damp moss hollows & clover depressions
		vec3 damp_moss = srgb_to_linear(vec3(0.16, 0.29, 0.13)) * mix(0.88, 1.12, macro_patch);
		float moss_w = smoothstep(0.58, 0.88, moisture_band) * smoothstep(0.32, 0.74, 1.0 - meso_patch) * 0.36;
		meadow_broken = mix(meadow_broken, damp_moss, moss_w);
		// Cool high-elevation tundra sedge & frost-lichen shift
		if (tundra_elev > 0.01) {
			vec3 tundra_sedge = srgb_to_linear(vec3(0.43, 0.46, 0.36)) * mix(0.88, 1.12, meso_patch);
			meadow_broken = mix(meadow_broken, tundra_sedge, tundra_elev * 0.56);
		}
		// Smoothly mute dry upland/rock-margin meadow cells flanking volcanic scoria so integer lith_id transitions
		// never create abrupt square olive-green patches (zero impact on moist lowland temperate meadows).
		float rock_edge_w = (sec_kit == SEED_SA_KIT_NATURAL_ROCK || sec_kit == SEED_SA_KIT_NATURAL_SCREE)
			? clamp(sec_blend * 1.4, 0.0, 1.0)
			: 0.0;
		float dry_upland_w = (1.0 - smoothstep(0.28, 0.62, wetness_in)) * tundra_elev;
		float badlands_mute_w = clamp(max(dry_upland_w * 0.78, rock_edge_w * 0.82 * (1.0 - smoothstep(0.35, 0.72, wetness_in))), 0.0, 0.85);
		if (badlands_mute_w > 0.01) {
			vec3 ash_sedge = srgb_to_linear(vec3(0.36, 0.34, 0.28)) * mix(0.86, 1.14, meso_patch);
			meadow_broken = mix(meadow_broken, ash_sedge, badlands_mute_w);
		}
		io_albedo = mix(io_albedo, meadow_broken, m_w * 0.82 * up_w);
	} else if (is_duff) {
		vec3 birch_litter = srgb_to_linear(vec3(0.52, 0.39, 0.23)) * mix(0.88, 1.12, meso_patch);
		vec3 warm_humus = srgb_to_linear(vec3(0.41, 0.31, 0.19)) * mix(0.88, 1.12, macro_patch);
		vec3 woodland_moss = srgb_to_linear(vec3(0.28, 0.42, 0.19)) * mix(0.88, 1.12, macro_patch);
		vec3 litter_base = mix(warm_humus, birch_litter, smoothstep(0.25, 0.76, patch_mix));
		vec3 duff_broken = mix(litter_base, woodland_moss, smoothstep(0.42, 0.82, moisture_band * 0.55 + (1.0 - meso_patch) * 0.45) * 0.62);
		io_albedo = mix(io_albedo, mix(io_albedo * 0.82, duff_broken, 0.74), 0.78 * up_w);
	} else if (is_soil) {
		vec3 clay_loam = io_albedo * vec3(1.10, 0.99, 0.86);
		vec3 peat_earth = io_albedo * vec3(0.76, 0.74, 0.70);
		io_albedo = mix(io_albedo, mix(peat_earth, clay_loam, smoothstep(0.24, 0.78, patch_mix)), 0.72);
	} else if (is_rock_scree) {
		vec3 cool_alpine = io_albedo * vec3(0.88, 0.91, 0.97);
		vec3 warm_mineral = io_albedo * vec3(1.12, 1.06, 0.96);
		vec3 rock_broken = mix(cool_alpine, warm_mineral, smoothstep(0.25, 0.78, patch_mix));
		if (is_volcanic) {
			vec3 ash_cinder = srgb_to_linear(vec3(0.22, 0.21, 0.22)) * mix(0.78, 1.24, meso_patch);
			rock_broken = mix(rock_broken, ash_cinder, smoothstep(0.38, 0.82, 1.0 - macro_patch) * 0.52);
		} else if (up_w > 0.15) {
			// Alpine lichen flecks on flatter exposed rock shelves
			vec3 alpine_lichen = srgb_to_linear(vec3(0.42, 0.47, 0.34)) * mix(0.88, 1.12, meso_patch);
			rock_broken = mix(rock_broken, alpine_lichen, smoothstep(0.56, 0.88, meso_patch) * up_w * 0.34);
		}
		io_albedo = mix(io_albedo, rock_broken, 0.78);
	}

	// Crisp 12.5cm & 25cm micro-voxel ground grit (tufted grass/clover/moss/soil/pebble normals + wide PBR 0.58..0.96)
	if (cam_dist < 65.0 && micro_lod > 0.001 && up_w > 0.05) {
		vec2 c25 = floor(wpos.xz * 4.0);
		vec2 c12 = floor(wpos.xz * 8.0);
		vec2 f12 = fract(wpos.xz * 8.0) - 0.5;
		float h25 = hash21(c25 + vec2(5.3, 17.7));
		float h12 = hash21(c12 + vec2(37.1, -11.9));
		float h12_x = hash21(c12 + vec2(38.1, -11.9));
		float h12_z = hash21(c12 + vec2(37.1, -10.9));
		float cell_r = length(f12);
		float vox_bevel = clamp(1.0 - smoothstep(0.30, 0.50, max(abs(f12.x), abs(f12.y))), 0.0, 1.0);
		float grit_w = micro_lod * up_w;

		if (is_meadow || is_duff || is_soil) {
			float pebble_hit = smoothstep(0.85, 0.96, h12) * (1.0 - smoothstep(0.10, 0.34, cell_r)) * (is_meadow ? 0.55 : 0.92);
			float clover_tuft = smoothstep(0.58, 0.88, h25 * 0.55 + h12 * 0.45) * vox_bevel;
			// Micro-voxel tonal snap (12.5cm-25cm tufts + scattered soil/pebble grit)
			float tuft_tone = mix(0.87, 1.13, h25 * 0.52 + h12 * 0.48);
			io_albedo *= mix(1.0, tuft_tone, 0.52 * grit_w);
			if (is_meadow && !suppress_temperate_grass) {
				vec3 clover_col = srgb_to_linear(vec3(0.18, 0.34, 0.14));
				io_albedo = mix(io_albedo, clover_col, clover_tuft * 0.22 * grit_w * (1.0 - steppe_dry * 0.70));
			}
			if (pebble_hit > 0.01) {
				vec3 pebble_col = mix(
					srgb_to_linear(vec3(0.56, 0.53, 0.47)),
					srgb_to_linear(vec3(0.42, 0.44, 0.46)),
					hash21(c12 + vec2(91.2, 14.3))
				);
				io_albedo = mix(io_albedo, pebble_col, pebble_hit * 0.72 * grit_w);
			}
			// Crisp 12.5cm tuft & pebble micro-relief normal perturbation
			vec2 grad_12 = vec2(h12_x - h12, h12_z - h12) * 0.65 + f12 * (h12 - 0.5) * 1.15;
			float bump_s = 0.22 * relief_strength * grit_w;
			io_wn = normalize(io_wn + vec3(-grad_12.x * bump_s, 0.0, -grad_12.y * bump_s));
			// Wide PBR roughness contrast (0.58..0.96, zero plastic sheen on dry organic turf/soil!)
			float dry_gate = 1.0 - smoothstep(0.28, 0.75, max(wetness_in, wetness_global));
			float turf_rough = mix(0.78, 0.96, clamp(h25 * 0.45 + h12 * 0.38 + (1.0 - moisture_band) * 0.24, 0.0, 1.0));
			float pebble_rough = mix(0.58, 0.72, h25);
			float target_rough = mix(turf_rough, pebble_rough, pebble_hit);
			io_rough = mix(io_rough, target_rough, 0.78 * dry_gate * grit_w);
			io_spec = mix(io_spec, min(io_spec, mix(0.26, 0.36, pebble_hit)), dry_gate * grit_w);
			io_clearcoat *= (1.0 - dry_gate * 0.95);
			if (is_duff) {
				// Keep birch/woodland leaf-litter strictly matte natural floor (zero wet slate glare).
				io_rough = max(io_rough, mix(0.76, 0.92, clamp(h25 * 0.55 + (1.0 - moisture_band) * 0.45, 0.0, 1.0)));
				io_spec = min(io_spec, 0.28);
				io_clearcoat = 0.0;
			}
			io_ao = clamp(io_ao * mix(0.92, 1.02, vox_bevel * 0.5 + h12 * 0.5), 0.24, 1.0);
		} else if (is_rock_scree) {
			float facet_tone = mix(0.84, 1.16, h25 * 0.55 + h12 * 0.45);
			io_albedo *= mix(1.0, facet_tone, 0.48 * grit_w);
			vec2 grad_r = vec2(h12_x - h12, h12_z - h12) * 0.78 + f12 * (h25 - 0.5) * 0.95;
			float bump_r = 0.26 * relief_strength * grit_w;
			io_wn = normalize(io_wn + vec3(-grad_r.x * bump_r, 0.0, -grad_r.y * bump_r));
			float dry_gate = 1.0 - smoothstep(0.28, 0.75, max(wetness_in, wetness_global));
			float rock_rough = mix(0.58, 0.94, clamp(h25 * 0.55 + (1.0 - h12) * 0.45, 0.0, 1.0));
			io_rough = mix(io_rough, rock_rough, 0.68 * dry_gate * grit_w);
		}
	} else if (is_meadow || is_duff || is_soil) {
		// Preserve matte non-plastic meadow/forest floor response cleanly beyond 65m LOD
		float dry_gate = 1.0 - smoothstep(0.28, 0.75, max(wetness_in, wetness_global));
		float far_rough = mix(0.80, 0.95, clamp(macro_patch * 0.62 + (1.0 - moisture_band) * 0.38, 0.0, 1.0));
		io_rough = mix(io_rough, far_rough, 0.58 * dry_gate * up_w);
		io_spec = mix(io_spec, min(io_spec, 0.28), dry_gate * up_w);
		io_clearcoat *= (1.0 - dry_gate * 0.95);
		if (is_duff) {
			io_rough = max(io_rough, 0.76);
			io_spec = min(io_spec, 0.28);
			io_clearcoat = 0.0;
		}
	}
}

void alpha1_suppress_gentle_slope_contour_dashes(
	vec3 wpos,
	vec3 wn,
	int pri_kit,
	int sec_kit,
	float sec_blend,
	int lith_id,
	float macro_slope,
	float wetness_in,
	bool has_v2_attribs,
	vec3 vert_tint,
	vec3 geo_macro,
	float cam_dist,
	float micro_lod,
	float shared_fold_3d,
	bool is_v1_alpine_snow_r,
	out float out_gentle_w,
	inout vec3 io_albedo,
	inout vec3 io_wn,
	inout float io_rough,
	inout float io_spec,
	inout float io_clearcoat,
	inout float io_ao
) {
	out_gentle_w = 0.0;
	float riser_thresh = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
	// Guard cave ceilings & downward overhangs (wn.y < -0.001) while still smoothing vertical step risers (wn.y >= 0.0)
	if (wn.y < -0.001 || wn.y >= riser_thresh) {
		return;
	}
	// Preserve crisp vertical cliffs on steep slopes and retaining masonry walls;
	// suppress parallel micro-step contour-dash slash-bars on ALL natural non-masonry terrain kits
	// (volcanic basalt/scoria/ash, terracotta sandstone, highland steppe loam, snow/frost, scree, rock,
	// meadow & moss) across gentle macro slopes!
	bool is_natural_terrain_kit = (pri_kit <= 5 || pri_kit == ground_riser_root_loam_kit);
	if (!is_natural_terrain_kit) {
		return;
	}
	bool is_soft_natural_kit = (
		pri_kit == SEED_SA_KIT_NATURAL_MEADOW
		|| pri_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF
		|| pri_kit == SEED_SA_KIT_NATURAL_SOIL
		|| pri_kit == SEED_SA_KIT_NATURAL_SAND
	);
	bool is_volc_r = (lith_id == 1);
	bool is_terra_r = (lith_id == 4);
	bool is_marsh_r = epsilon1_is_marsh_surface(pri_kit, lith_id, wetness_in, wpos.y);
	bool is_alpine_r = (!is_volc_r && (wpos.y >= alpine_snowline_m - 12.0 || is_v1_alpine_snow_r));
	// Continuous rock fraction unified 1:1 across gentle-drape, steep-strata, and multibiome/snow passes (< 0.50 cutoff)
	float rock_frac = 0.0;
	if (pri_kit == SEED_SA_KIT_NATURAL_SCREE || pri_kit == SEED_SA_KIT_NATURAL_ROCK) {
		rock_frac = (sec_kit == SEED_SA_KIT_NATURAL_SCREE || sec_kit == SEED_SA_KIT_NATURAL_ROCK) ? 1.0 : clamp(1.0 - sec_blend, 0.0, 1.0);
	} else if (sec_kit == SEED_SA_KIT_NATURAL_SCREE || sec_kit == SEED_SA_KIT_NATURAL_ROCK) {
		rock_frac = clamp(sec_blend, 0.0, 1.0);
	}
	// Strip the mesher's >= 0.88 (V1) / 1.0 (V2) vertical step-riser slope sentinel on genuine soft/snow
	// 1m step risers (including gentle alpine snow meadows & gentle volcanic plains with rock_frac < 0.50
	// or V1 alpine snowpack) while strictly preserving sheer rock/scree cliffs (rock_frac >= 0.50 / rock kits)!
	bool ignore_riser_slope_sentinel = (is_soft_natural_kit && rock_frac < 0.50) || is_v1_alpine_snow_r;
	float eff_slope = (ignore_riser_slope_sentinel && macro_slope >= 0.875) ? 0.0 : clamp(macro_slope, 0.0, 1.0);
	float wet_bank_cut = (wpos.y <= 5.5) ? smoothstep(0.55, 0.85, wetness_in) : 0.0;
	float dry_hill_gate = 1.0 - wet_bank_cut;
	float slope_lo = is_volc_r ? 0.24 : (is_alpine_r ? 0.22 : 0.24);
	float slope_hi = is_volc_r ? 0.36 : (is_alpine_r ? 0.34 : 0.38);
	float max_eff_slope = is_volc_r ? 0.42 : (is_alpine_r ? 0.40 : 0.56);

	float gentle_w = 0.0;
	if (eff_slope < max_eff_slope && dry_hill_gate > 0.01) {
		// Reuse shared macro fold beyond 65m (0 extra noise taps); refine strictly inside cam_dist < 65m
		float slope_n3 = shared_fold_3d;
		if (cam_dist < 65.0 && micro_lod > 0.001) {
			float fine_3d = value_noise(wpos.xz * 0.115 + vec2(-wpos.y * 0.042, wpos.y * 0.037) + vec2(-7.3, 18.9));
			slope_n3 = mix(shared_fold_3d, shared_fold_3d * 0.65 + fine_3d * 0.35, micro_lod);
		}
		// Smooth gentle-slope gate strictly preserving crisp stratified cliffs on steep slopes
		float gentle_all_nat_gate = 1.0 - smoothstep(slope_lo, slope_hi, eff_slope);
		float soft_gentle_gate = 0.0;
		if (is_soft_natural_kit && rock_frac < 0.50) {
			float riser_rock_clear = 1.0 - smoothstep(0.28, 0.68, rock_frac + (slope_n3 - 0.5) * 0.20);
			float slope_gate = 1.0 - smoothstep(0.38, 0.60, eff_slope + (slope_n3 - 0.5) * 0.22);
			soft_gentle_gate = slope_gate * riser_rock_clear;
		}
		gentle_w = clamp(max(soft_gentle_gate, gentle_all_nat_gate) * dry_hill_gate, 0.0, 1.0);
	}

	if (gentle_w > 0.01) {
		out_gentle_w = gentle_w;

		// Re-synthesize continuous hillside turf/soil/sand/basalt/biome-ground across micro-step risers so ZERO dark horizontal contour
		// stripes or dark parallel slash-bars appear. Beyond 65m reuses shared_fold_3d (0 extra noise taps).
		vec3 reg_fol = seed_regional_foliage_tint_linear(regional_style_preset);
		float macro_p = shared_fold_3d;
		float meso_p = shared_fold_3d;
		vec3 draped_col = mix(reg_fol * vec3(0.84, 0.98, 0.78), reg_fol * vec3(1.12, 1.06, 0.82), macro_p);
		if (is_alpine_r) {
			draped_col = mix(srgb_to_linear(vec3(0.75, 0.82, 0.92)), srgb_to_linear(vec3(0.92, 0.94, 0.97)), macro_p);
		} else if (is_terra_r) {
			draped_col = mix(srgb_to_linear(vec3(0.58, 0.34, 0.21)), srgb_to_linear(vec3(0.73, 0.52, 0.34)), macro_p);
		} else if (is_volc_r) {
			draped_col = mix(srgb_to_linear(vec3(0.20, 0.20, 0.22)), srgb_to_linear(vec3(0.31, 0.29, 0.28)), macro_p);
		} else if (is_marsh_r) {
			draped_col = mix(srgb_to_linear(vec3(0.16, 0.15, 0.11)), srgb_to_linear(vec3(0.27, 0.30, 0.16)), macro_p);
		} else if (pri_kit == SEED_SA_KIT_NATURAL_SOIL) {
			draped_col = mix(srgb_to_linear(vec3(0.46, 0.39, 0.30)), srgb_to_linear(vec3(0.58, 0.49, 0.37)), macro_p);
		} else if (pri_kit == SEED_SA_KIT_NATURAL_SAND) {
			draped_col = mix(srgb_to_linear(vec3(0.68, 0.61, 0.46)), srgb_to_linear(vec3(0.79, 0.71, 0.54)), macro_p);
		} else if (pri_kit == SEED_SA_KIT_NATURAL_SCREE || pri_kit == SEED_SA_KIT_NATURAL_ROCK) {
			draped_col = mix(srgb_to_linear(vec3(0.39, 0.40, 0.42)), srgb_to_linear(vec3(0.51, 0.51, 0.50)), macro_p);
		}
		if (cam_dist < 65.0 && micro_lod > 0.001) {
			float rot_macro = alpha1_rot_grad_noise(wpos.xz * 0.043, vec2(11.3, -17.9));
			float rot_meso = alpha1_rot_grad_noise(wpos.xz * 0.145 + vec2(rot_macro * 1.35, -rot_macro * 1.15), vec2(-29.1, 7.4));
			macro_p = mix(macro_p, rot_macro, micro_lod);
			meso_p = mix(meso_p, rot_meso, micro_lod);
			if (!is_alpine_r && !is_terra_r && !is_volc_r && !is_marsh_r
				&& (pri_kit == SEED_SA_KIT_NATURAL_MEADOW || pri_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF)) {
				vec3 up_n = normalize(vec3(wn.x * 0.06, 0.998, wn.z * 0.06));
				vec3 near_turf = seed_gnd_eval_natural_meadow_craft(
					wpos, up_n, wetness_in, cam_dist, reg_fol, regional_harmony_strength
				);
				near_turf *= mix(vec3(0.84, 1.02, 0.80), vec3(1.10, 1.05, 0.84), clamp(macro_p * 0.58 + meso_p * 0.42, 0.0, 1.0));
				draped_col = mix(draped_col, near_turf, micro_lod);
			} else {
				draped_col *= mix(0.92, 1.08, clamp(macro_p * 0.55 + meso_p * 0.45, 0.0, 1.0));
			}
		}
		if (!is_alpine_r && !is_terra_r && !is_volc_r && !is_marsh_r && pri_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF) {
			vec3 duff_col = mix(srgb_to_linear(vec3(0.41, 0.31, 0.19)), srgb_to_linear(vec3(0.52, 0.39, 0.23)), macro_p);
			draped_col = mix(draped_col, duff_col, 0.62);
		}
		// Do not stamp dark/beige riser vertex tint onto draped turf/basalt risers
		float tint_sum = vert_tint.r + vert_tint.g + vert_tint.b;
		if (tint_sum > 0.005 && !has_v2_attribs) {
			draped_col *= mix(vec3(1.0), clamp(vert_tint, vec3(0.35), vec3(1.55)), 1.0 - gentle_w);
		}
		draped_col *= geo_macro;

		io_albedo = mix(io_albedo, draped_col, gentle_w * 0.98);
		// Tilt gentle/moderate step normal skyward into a continuous draped hillside bevel so directional sun
		// never turns stepped turf, basalt, sandstone, or snow slopes into dark parallel shadow slash-bars.
		vec3 gentle_bevel_n = normalize(mix(wn, normalize(vec3(wn.x * 0.06, 0.998, wn.z * 0.06)), 0.98));
		if (cam_dist < 65.0 && micro_lod > 0.001) {
			vec2 c12 = floor(wpos.xz * 8.0);
			float jx = (hash21(c12 + vec2(13.7, 51.3)) - 0.5) * 0.14 * micro_lod;
			float jz = (hash21(c12 + vec2(71.9, 19.4)) - 0.5) * 0.14 * micro_lod;
			gentle_bevel_n = normalize(gentle_bevel_n + vec3(jx, 0.0, jz));
		}
		io_wn = normalize(mix(io_wn, gentle_bevel_n, gentle_w * 0.98));
		if (is_volc_r) {
			io_rough = mix(io_rough, mix(0.76, 0.94, meso_p), gentle_w * 0.86);
			io_spec = mix(io_spec, min(io_spec, 0.30), gentle_w);
			io_clearcoat *= (1.0 - gentle_w * 0.92);
		} else {
			io_rough = mix(io_rough, mix(0.84, 0.95, meso_p), gentle_w * 0.82);
			io_spec = mix(io_spec, min(io_spec, 0.24), gentle_w);
		}
		float target_ao = max(io_ao, mix(0.86, 0.98, gentle_w));
		io_ao = mix(io_ao, target_ao, smoothstep(0.0, 0.25, gentle_w));
	}

	// Wet intertidal coastal mudflats (wpos.y <= 5.5, wetness >= 0.55): override bright orange
	// root-loam riser seams from seed_surface_array.gdshaderinc with dark damp coastal silt /
	// wet slate-sand and a gentle skyward-beveled riser normal (zero extra noise taps).
	if (!is_volc_r && wet_bank_cut > 0.01) {
		vec3 wet_silt_dark = is_marsh_r
			? srgb_to_linear(vec3(0.11, 0.11, 0.095))
			: srgb_to_linear(vec3(0.14, 0.14, 0.13));
		vec3 wet_silt_mid = is_marsh_r
			? srgb_to_linear(vec3(0.18, 0.17, 0.12))
			: srgb_to_linear(vec3(0.22, 0.21, 0.19));
		vec3 wet_slate_sand = srgb_to_linear(vec3(0.20, 0.20, 0.19));
		vec3 wet_silt_col = mix(wet_silt_dark, wet_silt_mid, smoothstep(0.22, 0.78, shared_fold_3d));
		wet_silt_col = mix(wet_silt_col, wet_slate_sand, smoothstep(0.55, 0.88, 1.0 - shared_fold_3d) * 0.35);
		wet_silt_col *= geo_macro;

		float wet_silt_blend = wet_bank_cut * 0.92;
		io_albedo = mix(io_albedo, wet_silt_col, wet_silt_blend);
		vec3 wet_bevel_n = normalize(mix(wn, normalize(vec3(wn.x * 0.18, 0.984, wn.z * 0.18)), 0.88));
		io_wn = normalize(mix(io_wn, wet_bevel_n, wet_silt_blend));
		io_rough = mix(io_rough, mix(0.32, 0.54, shared_fold_3d), wet_silt_blend);
		io_spec = mix(io_spec, mix(0.46, 0.62, wet_bank_cut), wet_silt_blend);
		io_clearcoat = max(io_clearcoat, wet_bank_cut * 0.22);
		io_ao = mix(io_ao, max(io_ao, 0.90), smoothstep(0.0, 0.25, wet_bank_cut));
		out_gentle_w = max(out_gentle_w, wet_silt_blend);
	}
}

void alpha1_unify_steep_hillside_strata(
	vec3 wpos,
	vec3 wn,
	int pri_kit,
	int sec_kit,
	float sec_blend,
	int lith_id,
	float macro_slope,
	float wetness_in,
	bool has_v2_attribs,
	vec3 geo_macro,
	float cam_dist,
	float micro_lod,
	float shared_fold_3d,
	bool is_v1_alpine_snow_s,
	float gentle_riser_w,
	out float out_steep_w,
	inout vec3 io_albedo,
	inout vec3 io_wn,
	inout float io_rough,
	inout float io_spec,
	inout float io_clearcoat,
	inout float io_ao
) {
	out_steep_w = 0.0;
	// Guard cave ceilings & downward overhangs (wn.y < -0.001)
	if (wn.y < -0.001) {
		return;
	}
	bool is_nat_kit = (pri_kit <= 5 || pri_kit == ground_riser_root_loam_kit);
	if (!is_nat_kit) {
		return;
	}
	float riser_thresh_early = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
	bool is_riser_face_early = (wn.y < riser_thresh_early);
	bool is_soft_nat_kit = (
		pri_kit == SEED_SA_KIT_NATURAL_MEADOW
		|| pri_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF
		|| pri_kit == SEED_SA_KIT_NATURAL_SOIL
		|| pri_kit == SEED_SA_KIT_NATURAL_SAND
	);
	// Continuous rock fraction across V1/V2 pri/sec triangle boundaries (unified < 0.50 cutoff, zero 0.45..0.55 seam)
	float rock_frac = 0.0;
	if (pri_kit == SEED_SA_KIT_NATURAL_SCREE || pri_kit == SEED_SA_KIT_NATURAL_ROCK) {
		rock_frac = (sec_kit == SEED_SA_KIT_NATURAL_SCREE || sec_kit == SEED_SA_KIT_NATURAL_ROCK) ? 1.0 : clamp(1.0 - sec_blend, 0.0, 1.0);
	} else if (sec_kit == SEED_SA_KIT_NATURAL_SCREE || sec_kit == SEED_SA_KIT_NATURAL_ROCK) {
		rock_frac = clamp(sec_blend, 0.0, 1.0);
	}
	// Strip mesher's >= 0.88 (V1) / 1.0 (V2) vertical-step slope sentinel ONLY on gentle soft/snow risers
	// (rock_frac < 0.50 on soft-soil kits or V1 alpine snowpack); sheer rock/scree cliffs retain full strata!
	bool ignore_slope_sentinel = is_riser_face_early && ((is_soft_nat_kit && rock_frac < 0.50) || is_v1_alpine_snow_s);
	float eff_slope = (ignore_slope_sentinel && macro_slope >= 0.875) ? 0.0 : clamp(macro_slope, 0.0, 1.0);
	// Preserve gentle-slope contour-dash suppression & wet coastal mudflat silt on micro-step risers
	if (is_riser_face_early && (gentle_riser_w >= 0.99 || (lith_id != 1 && wpos.y <= 5.5 && wetness_in >= 0.55))) {
		return;
	}
	// Early-out BEFORE any fine/detail noise taps on flat vegetated plains
	if (rock_frac <= 0.06 && eff_slope <= 0.24) {
		return;
	}
	// Strict < 65m shader ALU LOD gate: beyond 65m reuse single shared_fold_3d (0 extra value_noise taps);
	// fine strata, ridge & bedding detail evaluate strictly inside cam_dist < 65m and blend smoothly via micro_lod.
	float fold_3d = shared_fold_3d;
	float fine_3d = fold_3d;
	float ridge_3d = fold_3d;
	if (cam_dist < 65.0 && micro_lod > 0.001) {
		fine_3d = mix(fold_3d, value_noise(wpos.xz * 0.115 + vec2(-wpos.y * 0.042, wpos.y * 0.037) + vec2(-7.3, 18.9)), micro_lod);
		ridge_3d = mix(fold_3d, value_noise(wpos.xz * 0.055 + vec2(-wpos.y * 0.032, wpos.y * 0.029) + vec2(31.2, -14.8)), micro_lod);
	}
	float n3 = fold_3d * 0.65 + fine_3d * 0.35;

	float rock_kit_w = smoothstep(0.18, 0.58, rock_frac + (n3 - 0.5) * 0.22);
	float slope_rock_w = smoothstep(0.36, 0.56, eff_slope + (n3 - 0.5) * 0.22);
	float riser_strata_damp = (wn.y < riser_thresh_early) ? (1.0 - gentle_riser_w) : 1.0;
	float steep_w = clamp(max(rock_kit_w, slope_rock_w) * riser_strata_damp, 0.0, 1.0);
	if (steep_w <= 0.01) {
		return;
	}
	out_steep_w = steep_w;

	// Continuous 3D weathered mountain rock/scree/earth strata evaluated identically on BOTH horizontal treads
	// and vertical risers so steep hillsides read as cohesive geological mountain faces (ZERO checkerboard!).
	float strata_dip = 0.024 * wpos.x + 0.016 * wpos.z + (fold_3d - 0.5) * 4.8 + (fine_3d - 0.5) * 1.35;
	float strata_coord = (wpos.y - strata_dip) * 0.36;
	float bed_idx = floor(strata_coord);
	float bed_phase = fract(strata_coord);
	float band_mix = clamp(0.28 + 0.44 * fold_3d + 0.24 * sin(strata_coord * 1.15 + fold_3d * 2.4), 0.0, 1.0);
	if (cam_dist < 65.0 && micro_lod > 0.001) {
		float bed_tone = hash21(vec2(bed_idx * 1.37, floor(fold_3d * 6.0) + float(lith_id) * 5.3));
		float macro_bed = value_noise(vec2(strata_coord * 0.35, fold_3d * 4.2) + vec2(3.1, -9.4));
		band_mix = mix(band_mix, clamp(bed_tone * 0.42 + macro_bed * 0.58, 0.0, 1.0), micro_lod);
	}

	// Lithology-matched mountain rock palettes harmonized with distant horizon mountains
	vec3 rock_dark = srgb_to_linear(vec3(0.34, 0.36, 0.39));
	vec3 rock_mid  = srgb_to_linear(vec3(0.47, 0.48, 0.48));
	vec3 rock_warm = srgb_to_linear(vec3(0.51, 0.48, 0.42));
	if (lith_id == 1) {
		// Volcanic basalt/ash (neutral dark charcoal, avoiding pitch-navy blue cast)
		rock_dark = srgb_to_linear(vec3(0.22, 0.22, 0.24));
		rock_mid  = srgb_to_linear(vec3(0.32, 0.31, 0.32));
		rock_warm = srgb_to_linear(vec3(0.41, 0.34, 0.27));
	} else if (lith_id == 4) {
		// Terracotta / sandstone strata
		rock_dark = srgb_to_linear(vec3(0.48, 0.32, 0.22));
		rock_mid  = srgb_to_linear(vec3(0.62, 0.46, 0.32));
		rock_warm = srgb_to_linear(vec3(0.68, 0.56, 0.40));
	} else if (lith_id == 2 || lith_id == 3) {
		// Alpine granite & dark slate
		rock_dark = srgb_to_linear(vec3(0.30, 0.33, 0.38));
		rock_mid  = srgb_to_linear(vec3(0.44, 0.47, 0.51));
		rock_warm = srgb_to_linear(vec3(0.49, 0.50, 0.48));
	} else if (lith_id == 6) {
		// Pale limestone karst & scree
		rock_dark = srgb_to_linear(vec3(0.42, 0.42, 0.39));
		rock_mid  = srgb_to_linear(vec3(0.56, 0.55, 0.50));
		rock_warm = srgb_to_linear(vec3(0.60, 0.56, 0.46));
	}

	vec3 strata_col = mix(rock_dark, rock_mid, smoothstep(0.18, 0.72, band_mix));
	strata_col = mix(strata_col, rock_warm, smoothstep(0.52, 0.88, fine_3d * 0.65 + (1.0 - band_mix) * 0.35) * 0.48);
	// Subtle geological bedding seam modulation (continuous in 3D, suppressed on gentle slopes to avoid slash-bars)
	float cliff_strata_gate = (lith_id == 1) ? smoothstep(0.52, 0.72, eff_slope) : smoothstep(0.28, 0.46, eff_slope);
	float bed_crease = smoothstep(0.84, 0.96, bed_phase) * (1.0 - smoothstep(0.96, 1.0, bed_phase)) * cliff_strata_gate;
	strata_col *= mix(1.0, 0.86, bed_crease * 0.65);

	// Organic high-elevation moss/lichen pockets & subtle bedding-shelf frost (zero spotted golf-ball blotches!)
	float snow_band = (lith_id == 1) ? 0.0 : smoothstep(alpine_snowline_m - 3.0, alpine_snowline_m + 24.0, wpos.y + (fold_3d - 0.5) * 8.0);
	float lichen_mask = smoothstep(0.62, 0.86, fold_3d * 0.58 + fine_3d * 0.42) * (1.0 - snow_band) * (1.0 - smoothstep(0.62, 0.86, eff_slope));
	if (lichen_mask > 0.01 && lith_id != 1 && lith_id != 4) {
		vec3 rock_moss = srgb_to_linear(vec3(0.32, 0.39, 0.25));
		strata_col = mix(strata_col, rock_moss, lichen_mask * 0.28);
	}
	if (snow_band > 0.01) {
		vec3 snow_dust = srgb_to_linear(vec3(0.84, 0.87, 0.92));
		float shelf_frost = (1.0 - smoothstep(0.18, 0.58, bed_phase)) * (0.45 + 0.55 * smoothstep(0.30, 0.80, fold_3d));
		float frost_cap = is_riser_face_early ? 0.14 : 0.28;
		strata_col = mix(strata_col, snow_dust, snow_band * shelf_frost * frost_cap);
	}

	// Smooth continuous horizontal strata + triplanar crag micro-relief (ZERO 0.25m discrete block-hash dimples!)
	float bed_slope_n = (bed_phase - 0.5) * 0.14 * cliff_strata_gate;
	vec3 crag_n = vec3(
		(fine_3d - 0.5) * 0.20 + (ridge_3d - 0.5) * 0.12 + bed_slope_n * 0.55,
		(bed_phase - 0.5) * 0.12 * cliff_strata_gate,
		(fold_3d - 0.5) * 0.20 - (ridge_3d - 0.5) * 0.10 + bed_slope_n * 0.45
	);
	if (cam_dist < 65.0 && micro_lod > 0.001) {
		float horiz_u = (abs(wn.x) >= abs(wn.z)) ? wpos.z : wpos.x;
		float crag_m = value_noise(vec2(horiz_u * 0.42 + wpos.y * 0.18, wpos.y * 0.85 - horiz_u * 0.12) + vec2(19.4, -11.7));
		float crag_f = value_noise(wpos.xz * 0.58 + vec2(wpos.y * 0.46, -wpos.y * 0.39) + vec2(-13.1, 27.3));
		strata_col *= mix(1.0, mix(0.92, 1.08, crag_m * 0.62 + crag_f * 0.38), 0.70 * micro_lod);
		crag_n += vec3(
			(crag_f - 0.5) * 0.14 * micro_lod,
			(crag_m - 0.5) * 0.16 * micro_lod,
			(crag_m - crag_f) * 0.12 * micro_lod
		);
	}
	strata_col *= geo_macro;

	// Preserve grounded vertical/steep rock face normals with subtle geological strata relief
	// (NEVER flatten sheer rock cliffs straight up to y=0.990!)
	float riser_thresh = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
	bool is_riser_face = (wn.y < riser_thresh);
	float blend_str = steep_w * 0.98;
	io_albedo = mix(io_albedo, strata_col, blend_str);

	if (is_riser_face) {
		vec3 slope_facet_n = normalize(vec3(wn.x * 0.88, max(wn.y, 0.0) * 0.50 + 0.32, wn.z * 0.88) + crag_n * 0.85);
		io_wn = normalize(mix(io_wn, slope_facet_n, steep_w * 0.88));
		io_ao = mix(io_ao, clamp(io_ao * mix(0.86, 1.0, band_mix), 0.58, 1.0), steep_w * 0.45);
	} else {
		vec3 ledge_n = normalize(wn + crag_n * 0.72);
		io_wn = normalize(mix(io_wn, ledge_n, steep_w * 0.82));
		io_ao = mix(io_ao, clamp(io_ao * mix(0.88, 1.0, band_mix), 0.62, 1.0), steep_w * 0.40);
	}
	float dry_gate = 1.0 - smoothstep(0.28, 0.75, max(wetness_in, wetness_global));
	io_rough = mix(io_rough, mix(0.74, 0.93, 1.0 - band_mix), steep_w * dry_gate * 0.82);
	io_spec = mix(io_spec, min(io_spec, 0.34), steep_w * dry_gate);
	io_clearcoat *= (1.0 - steep_w * dry_gate * 0.92);
}

void alpha1_apply_v1_lush_turf_parity(
	vec3 wpos,
	vec3 wn,
	int pri_kit,
	int sec_kit,
	float sec_blend,
	int lith_id,
	float wetness_in,
	float steep_rock_w,
	float gentle_riser_w,
	float shared_fold_3d,
	float cam_dist,
	float micro_lod,
	inout vec3 io_albedo
) {
	// Strictly restrict temperate lush emerald turf parity to temperate non-snow biomes!
	// Terracotta canyon (lith=4), volcanic basalt (lith=1), mistfen marsh (lith=5, wet),
	// and alpine snowfields (y >= alpine_snowline_m - 18m) MUST NEVER receive emerald summer tint!
	bool is_volc = (lith_id == 1);
	bool is_terra = (lith_id == 4);
	bool is_marsh = epsilon1_is_marsh_surface(pri_kit, lith_id, wetness_in, wpos.y);
	bool is_alpine = (!is_volc && wpos.y >= alpine_snowline_m - 18.0);
	if (is_volc || is_terra || is_marsh || is_alpine) {
		return;
	}
	float riser_thresh = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
	// Preserve dark wet intertidal coastal mudflat silt risers (1:1 parity with round4-cpu.cpp)
	if (wn.y < riser_thresh && wpos.y <= 5.5 && wetness_in >= 0.55) {
		return;
	}
	float soft_tint_gate = 1.0 - steep_rock_w;
	float is_veg_kit = (pri_kit == SEED_SA_KIT_NATURAL_MEADOW || pri_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF)
		? 1.0
		: ((sec_kit == SEED_SA_KIT_NATURAL_MEADOW || sec_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF) ? sec_blend * 0.65 : 0.0);
	bool gentle_turf_surface = (is_veg_kit > 0.05) && (soft_tint_gate > 0.02)
		&& (wn.y >= riser_thresh || gentle_riser_w > 0.05);
	if (!gentle_turf_surface) {
		return;
	}
	// Shared macro tap beyond 65m (0 extra taps); fine turf patch variation strictly inside < 65m
	float patch_b = shared_fold_3d;
	if (cam_dist < 65.0 && micro_lod > 0.001) {
		patch_b = mix(shared_fold_3d, value_noise(wpos.xz * 0.087 + vec2(-13.7, 4.9)), micro_lod);
	}
	float patch_m = 0.62 * shared_fold_3d + 0.38 * patch_b;
	vec3 lush_em = vec3(0.78, 1.18, 0.72);
	vec3 warm_sun = vec3(1.16, 1.14, 0.78);
	vec3 moss_pine_duff = vec3(0.115, 0.175, 0.054);
	vec3 humus_warm = vec3(0.215, 0.138, 0.056);
	vec3 veg_mul = mix(lush_em, warm_sun, smoothstep(0.28, 0.78, patch_m));
	float tundra_elev = smoothstep(alpine_snowline_m - 58.0, alpine_snowline_m - 12.0, wpos.y);
	float rock_edge_w = (sec_kit == SEED_SA_KIT_NATURAL_ROCK || sec_kit == SEED_SA_KIT_NATURAL_SCREE)
		? clamp(sec_blend * 1.3, 0.0, 1.0)
		: 0.0;
	float dry_hi_desat = clamp(max(tundra_elev * 0.75, rock_edge_w * 0.80) * (1.0 - smoothstep(0.32, 0.68, wetness_in)), 0.0, 0.85);
	veg_mul = mix(veg_mul, vec3(0.92, 0.90, 0.84), dry_hi_desat);
	vec3 base_veg = io_albedo * veg_mul;
	if (pri_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF) {
		vec3 duff_col = mix(humus_warm, moss_pine_duff, smoothstep(0.20, 0.72, patch_m));
		base_veg = mix(base_veg, duff_col * (0.86 + 0.28 * patch_b), 0.58);
	}
	float surf_w = (wn.y >= riser_thresh) ? 1.0 : gentle_riser_w;
	io_albedo = clamp(mix(io_albedo, base_veg, is_veg_kit * 0.80 * soft_tint_gate * surf_w), vec3(0.0), vec3(1.0));
}

// =============================================================================
// ORCH-EPSILON-1: Non-Temperate Multi-Biome Ground Palettes & Sculpted Alpine
// Snow Sastrugi Relief (1:1 parity with `scripts/engineering/lib/round4-cpu.cpp`).
// Strictly ZERO FOG writes, ZERO pow(<=0), ZERO inverted smoothstep, < 65m LOD gate!
// =============================================================================
void epsilon1_eval_multibiome_ground_and_snow(
	vec3 wpos,
	vec3 wn,
	int pri_kit,
	int sec_kit,
	float sec_blend,
	int lith_id,
	float macro_slope,
	float soil_depth,
	float w_special_sem,
	float wetness_in,
	bool is_natural_zone,
	vec3 geo_macro,
	float cam_dist,
	float micro_lod,
	float shared_fold_3d,
	inout vec3 io_albedo,
	inout vec3 io_wn,
	inout float io_rough,
	inout float io_spec,
	inout float io_clearcoat,
	inout float io_clearcoat_rough,
	inout float io_ao
) {
	bool is_volcanic = (lith_id == 1);
	bool is_terracotta = (lith_id == 4);
	bool is_marsh = epsilon1_is_marsh_surface(pri_kit, lith_id, wetness_in, wpos.y);
	float riser_thresh_snow = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
	bool is_riser_face_snow = (wn.y >= -0.001 && wn.y < riser_thresh_snow);
	bool is_soft_natural_snow = (
		pri_kit == SEED_SA_KIT_NATURAL_MEADOW
		|| pri_kit == SEED_SA_KIT_NATURAL_SOIL
		|| pri_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF
		|| pri_kit == SEED_SA_KIT_NATURAL_SAND
	);
	float rock_frac_snow = 0.0;
	if (pri_kit == SEED_SA_KIT_NATURAL_SCREE || pri_kit == SEED_SA_KIT_NATURAL_ROCK) {
		rock_frac_snow = (sec_kit == SEED_SA_KIT_NATURAL_SCREE || sec_kit == SEED_SA_KIT_NATURAL_ROCK) ? 1.0 : clamp(1.0 - sec_blend, 0.0, 1.0);
	} else if (sec_kit == SEED_SA_KIT_NATURAL_SCREE || sec_kit == SEED_SA_KIT_NATURAL_ROCK) {
		rock_frac_snow = clamp(sec_blend, 0.0, 1.0);
	}
	bool is_v1_alpine_snow_e = (!is_volcanic)
		&& (wpos.y >= alpine_snowline_m - 26.0)
		&& (w_special_sem > 0.18)
		&& (soil_depth > 0.08);
	// Separate gentle soft/snow 1m step risers from sheer rocky cliffs:
	// - Gentle alpine snow meadows & gentle volcanic ground (soft kit with rock_frac < 0.50 or V1 snowpack)
	//   retain smooth snow hold & skyward-draped normal continuity (ZERO alpine zebra striping / volcanic slash-bars).
	// - Sheer rocky cliffs (rock_frac >= 0.50 / rock-scree kit / non-snow rock face) shed heavy snow (<= 0.16 frost).
	bool is_soft_riser_drape = is_riser_face_snow && ((is_soft_natural_snow && rock_frac_snow < 0.50) || is_v1_alpine_snow_e);
	bool is_gentle_snow_riser = (!is_volcanic) && is_soft_riser_drape;
	bool is_sheer_cliff_riser = is_riser_face_snow && !is_gentle_snow_riser;
	float eff_slope = (is_soft_riser_drape && macro_slope >= 0.875) ? 0.0 : clamp(macro_slope, 0.0, 1.0);
	float north_aspect = clamp(-wn.z, 0.0, 1.0);
	float eff_snowline = alpine_snowline_m - north_aspect * 24.0 + eff_slope * 34.0 + (shared_fold_3d - 0.5) * 14.0;
	float alt_snow = smoothstep(eff_snowline - 18.0, eff_snowline + 24.0, wpos.y);
	float sem_snow = smoothstep(0.18, 0.62, w_special_sem)
		* smoothstep(0.08, 0.24, soil_depth)
		* smoothstep(alpine_snowline_m - 26.0, alpine_snowline_m + 6.0, wpos.y);
	float eff_up_y = is_soft_riser_drape ? max(wn.y, io_wn.y) : wn.y;
	float macro_snow_hold = 1.0 - smoothstep(0.42, 0.72, eff_slope);
	float tread_snow_hold = smoothstep(0.55, 0.76, eff_up_y);
	float cliff_frost_cap = (!is_volcanic && is_sheer_cliff_riser)
		? smoothstep(alpine_snowline_m - 3.0, alpine_snowline_m + 28.0, wpos.y)
			* (0.45 + 0.55 * smoothstep(0.30, 0.78, shared_fold_3d))
			* 0.16
		: 0.0;
	float slope_snow_hold = (wn.y < -0.001)
		? 0.0
		: (is_sheer_cliff_riser ? cliff_frost_cap : (macro_snow_hold * tread_snow_hold));
	float alpine_snow_w = clamp(max(alt_snow, sem_snow) * slope_snow_hold * (is_volcanic ? 0.0 : 1.0), 0.0, 1.0);
	bool in_alpine_zone = (!is_volcanic) && (wpos.y >= alpine_snowline_m - 12.0);
	bool is_natural_surface = is_natural_zone && (pri_kit <= 5 || sem_snow > 0.15);

	// 0. Alpine snow-town paved cobble/plaza verges: never let summer grass bleed across snowfields
	if (!is_natural_surface && in_alpine_zone && pri_kit >= 6 && pri_kit <= 19) {
		float snow_zone_w = smoothstep(alpine_snowline_m - 12.0, alpine_snowline_m + 18.0, wpos.y) * smoothstep(0.45, 0.80, wn.y);
		bool has_veg_verge = (sec_kit == SEED_SA_KIT_NATURAL_MEADOW || sec_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF);
		float verge_snow = has_veg_verge ? clamp(sec_blend, 0.0, 1.0) : 0.0;
		float frost_dust = clamp(max(verge_snow * 0.92, smoothstep(0.46, 0.84, shared_fold_3d) * 0.24) * snow_zone_w, 0.0, 0.92);
		if (frost_dust > 0.01) {
			vec3 snowbank_col = mix(srgb_to_linear(vec3(0.76, 0.83, 0.93)), srgb_to_linear(vec3(0.92, 0.94, 0.97)), shared_fold_3d) * geo_macro;
			io_albedo = mix(io_albedo, snowbank_col, frost_dust);
			io_rough = mix(io_rough, mix(0.64, 0.42, shared_fold_3d), frost_dust * 0.78);
			io_spec = mix(io_spec, 0.56, frost_dust * 0.65);
		}
		return;
	}

	if (!is_natural_surface) {
		return;
	}
	if (!is_terracotta && !is_volcanic && !is_marsh && !in_alpine_zone && alpine_snow_w <= 0.01) {
		return;
	}

	// Ultra-cheap macro variation beyond 65m; crisp 12.5cm/25cm micro-voxel relief strictly < 65m
	float meso_n = shared_fold_3d;
	float h25 = 0.5;
	float h12 = 0.5;
	vec2 micro_grad = vec2(0.0);
	if (cam_dist < 65.0 && micro_lod > 0.001) {
		meso_n = mix(shared_fold_3d, alpha1_rot_grad_noise(wpos.xz * 0.145 + vec2(shared_fold_3d * 1.4, -shared_fold_3d * 1.1), vec2(-23.7, 11.4)), micro_lod);
		vec2 c25 = floor(wpos.xz * 4.0);
		vec2 c12 = floor(wpos.xz * 8.0);
		vec2 f12 = fract(wpos.xz * 8.0) - 0.5;
		h25 = hash21(c25 + vec2(19.3, -31.7));
		h12 = hash21(c12 + vec2(-43.1, 17.9));
		float h12_x = hash21(c12 + vec2(-42.1, 17.9));
		float h12_z = hash21(c12 + vec2(-43.1, 18.9));
		micro_grad = vec2(h12_x - h12, h12_z - h12) * 0.72 + f12 * (h12 - 0.5) * 0.85;
	}
	float up_w = smoothstep(0.45, 0.85, eff_up_y);

	// 1. Terracotta Canyon / Red Mesa / Desert Oasis (lith_id == 4): ZERO emerald lawn grass!
	if (is_terracotta) {
		float dip_y = wpos.y - 0.022 * wpos.x - 0.015 * wpos.z + (shared_fold_3d - 0.5) * 3.2;
		float strata_w = sin(dip_y * 0.78 + meso_n * 2.4) * 0.5 + 0.5;
		vec3 sandstone_dust = srgb_to_linear(vec3(0.69, 0.44, 0.27));
		vec3 red_ochre_ledge = srgb_to_linear(vec3(0.56, 0.29, 0.18));
		vec3 sunbaked_clay = srgb_to_linear(vec3(0.76, 0.58, 0.39));
		vec3 desert_scrub = srgb_to_linear(vec3(0.45, 0.41, 0.26));

		vec3 terra_col = mix(red_ochre_ledge, sandstone_dust, smoothstep(0.18, 0.78, strata_w * 0.62 + shared_fold_3d * 0.38));
		float clay_flat = smoothstep(0.44, 0.82, meso_n) * up_w * (1.0 - smoothstep(0.24, 0.52, eff_slope));
		terra_col = mix(terra_col, sunbaked_clay, clay_flat * 0.62);
		// Sparse dry desert scrub tufts on flat sheltered pockets (olive-ochre, NEVER emerald!)
		float scrub_w = smoothstep(0.74, 0.92, shared_fold_3d * 0.55 + (1.0 - meso_n) * 0.45)
			* up_w * (1.0 - smoothstep(0.18, 0.42, eff_slope)) * 0.24;
		terra_col = mix(terra_col, desert_scrub, scrub_w);
		if (cam_dist < 65.0 && micro_lod > 0.001) {
			float vox_tone = mix(0.86, 1.14, h25 * 0.55 + h12 * 0.45);
			terra_col *= mix(1.0, vox_tone, 0.56 * micro_lod);
			float bump_t = 0.24 * relief_strength * micro_lod * up_w;
			io_wn = normalize(io_wn + vec3(-micro_grad.x * bump_t, 0.0, -micro_grad.y * bump_t));
		}
		io_albedo = clamp(terra_col * geo_macro, vec3(0.004), vec3(0.95));
		float dry_g = 1.0 - smoothstep(0.32, 0.78, max(wetness_in, wetness_global));
		float ledge_rough = mix(0.68, 0.80, strata_w);
		float dust_rough = mix(0.84, 0.95, h25 * 0.5 + meso_n * 0.5);
		io_rough = mix(io_rough, mix(ledge_rough, dust_rough, clay_flat * 0.7 + 0.3), 0.86 * dry_g);
		io_spec = mix(io_spec, min(io_spec, 0.30), dry_g);
		io_clearcoat *= (1.0 - dry_g * 0.92);
	} else if (is_volcanic) {
		// 2. Volcanic Basalt Gorge / Ash Badlands (lith_id == 1): ZERO emerald lawn grass!
		// Neutral dark charcoal-obsidian & cinder ash with dusty matte PBR (eliminates backlit glare
		// and blue clearcoat pitch-navy barcode banding while staying strictly dark charcoal).
		vec3 basalt_plate = srgb_to_linear(vec3(0.20, 0.20, 0.22));
		vec3 cinder_ash = srgb_to_linear(vec3(0.31, 0.29, 0.28));
		vec3 iron_scoria = srgb_to_linear(vec3(0.43, 0.24, 0.16));
		vec3 sulfur_vein = srgb_to_linear(vec3(0.56, 0.48, 0.24));

		float ash_cover = smoothstep(0.32, 0.76, meso_n * 0.62 + shared_fold_3d * 0.38) * (0.45 + 0.55 * up_w);
		float rust_vein = smoothstep(0.56, 0.86, abs(shared_fold_3d - 0.5) * 2.0 + meso_n * 0.35);
		float sulfur_accent = smoothstep(0.82, 0.95, shared_fold_3d * 0.52 + (1.0 - meso_n) * 0.48) * 0.36;
		vec3 volc_col = mix(basalt_plate, cinder_ash, ash_cover * 0.76);
		volc_col = mix(volc_col, iron_scoria, rust_vein * 0.42);
		volc_col = mix(volc_col, sulfur_vein, sulfur_accent);
		float plate_mask = clamp(1.0 - ash_cover, 0.0, 1.0);
		if (cam_dist < 65.0 && micro_lod > 0.001) {
			float plate_step = floor(h25 * 4.0 + 0.5) * 0.25;
			volc_col *= mix(1.0, mix(0.88, 1.12, plate_step * 0.62 + h12 * 0.38), 0.48 * micro_lod);
			float bump_v = mix(0.14, 0.20, plate_mask) * relief_strength * micro_lod * up_w;
			io_wn = normalize(io_wn + vec3(-micro_grad.x * bump_v, 0.0, -micro_grad.y * bump_v));
		}
		io_albedo = clamp(volc_col * geo_macro, vec3(0.004), vec3(0.95));
		float dry_g = 1.0 - smoothstep(0.32, 0.78, max(wetness_in, wetness_global));
		// Weathered volcanic basalt plates (0.68..0.78) vs matte cinder-ash gravel (0.88..0.96)
		float plate_rough = mix(0.68, 0.78, h12);
		float ash_rough = mix(0.88, 0.96, h25);
		io_rough = mix(io_rough, mix(plate_rough, ash_rough, ash_cover), 0.88 * dry_g);
		io_spec = mix(io_spec, mix(0.32, 0.22, ash_cover), dry_g);
		io_clearcoat = mix(io_clearcoat, plate_mask * 0.02, dry_g);
	} else if (is_marsh) {
		// 3. Mistfen Marsh / Wetland Fen: dark moist peat/bog soil + olive-brown sedge tussocks
		//    + wet glistening dark mud depressions (roughness contrast 0.88 dry peat vs 0.28 wet mire!)
		vec3 bog_peat = srgb_to_linear(vec3(0.16, 0.14, 0.10));
		vec3 sedge_olive = srgb_to_linear(vec3(0.26, 0.30, 0.16));
		vec3 sedge_brown = srgb_to_linear(vec3(0.34, 0.31, 0.17));
		vec3 wet_mire = srgb_to_linear(vec3(0.10, 0.11, 0.095));

		float hummock = clamp(shared_fold_3d * 0.56 + meso_n * 0.44, 0.0, 1.0);
		float mire_mask = (1.0 - smoothstep(0.28, 0.58, hummock)) * smoothstep(0.54, 0.82, wetness_in) * up_w;
		float tussock_mask = smoothstep(0.48, 0.82, hummock) * up_w;
		vec3 tussock_col = mix(sedge_olive, sedge_brown, smoothstep(0.30, 0.78, meso_n));
		vec3 marsh_col = mix(bog_peat, tussock_col, tussock_mask * 0.78);
		marsh_col = mix(marsh_col, wet_mire, mire_mask * 0.82);
		if (cam_dist < 65.0 && micro_lod > 0.001) {
			marsh_col *= mix(1.0, mix(0.84, 1.16, h25 * 0.50 + h12 * 0.50), 0.52 * micro_lod);
			float tussock_bump = 0.24 * relief_strength * micro_lod * up_w * (1.0 - mire_mask * 0.88);
			io_wn = normalize(io_wn + vec3(-micro_grad.x * tussock_bump, 0.0, -micro_grad.y * tussock_bump));
			io_wn = normalize(mix(io_wn, wn, mire_mask * 0.82));
		}
		io_albedo = clamp(marsh_col * geo_macro, vec3(0.004), vec3(0.95));
		// Strong PBR roughness contrast: 0.88 dry peat/sedge vs 0.28 glistening wet mire!
		float dry_peat_rough = mix(0.84, 0.92, h25 * 0.5 + tussock_mask * 0.5);
		float wet_mire_rough = mix(0.24, 0.30, h12);
		io_rough = mix(dry_peat_rough, wet_mire_rough, mire_mask);
		io_spec = mix(0.24, 0.74, mire_mask);
		io_clearcoat = max(io_clearcoat * (1.0 - tussock_mask), mire_mask * 0.42);
		io_clearcoat_rough = mix(io_clearcoat_rough, 0.11, mire_mask);
		io_ao = clamp(io_ao * mix(1.0, 0.86, mire_mask * 0.45), 0.26, 1.0);
	}

	// 4. Alpine Snow (`y > alpine_snowline_m`): high-albedo winter snow + wind-sculpted micro-voxel
	//    sastrugi drift ripples (< 65m) + cool-blue shadow trough bounce + dark alpine slate ridges!
	if (!is_volcanic && (in_alpine_zone || alpine_snow_w > 0.01)) {
		float alpine_zone_blend = smoothstep(alpine_snowline_m - 12.0, alpine_snowline_m + 14.0, wpos.y);
		// Replace any residual green turf on steep exposed alpine ridges with dark slate/granite rock
		if (alpine_zone_blend > 0.01 && alpine_snow_w < 0.98) {
			vec3 slate_dark = srgb_to_linear(vec3(0.22, 0.25, 0.30));
			vec3 slate_mid = srgb_to_linear(vec3(0.37, 0.40, 0.45));
			vec3 alpine_slate = mix(slate_dark, slate_mid, clamp(shared_fold_3d * 0.58 + meso_n * 0.42, 0.0, 1.0)) * geo_macro;
			io_albedo = mix(io_albedo, alpine_slate, alpine_zone_blend * (1.0 - alpine_snow_w) * 0.92);
			io_rough = mix(io_rough, mix(0.68, 0.88, 1.0 - shared_fold_3d), alpine_zone_blend * (1.0 - alpine_snow_w) * 0.72);
		}
		if (alpine_snow_w > 0.01) {
			// Prevailing alpine katabatic wind frame for elongated wind-carved sastrugi dunes
			float wind_u = wpos.x * 0.84 - wpos.z * 0.54;
			float wind_v = wpos.x * 0.54 + wpos.z * 0.84;
			float drift_phase = wind_v * 0.52 + shared_fold_3d * 3.8;
			float sast_macro = sin(drift_phase) * 0.5 + 0.5;
			float sast_ridge = sast_macro;
			float sast_slope_v = cos(drift_phase) * 0.22;
			float sast_slope_u = 0.0;
			float snow_glint = 0.0;

			// Crisp sculpted wind-carved sastrugi + 12.5cm/25cm frozen crust ripples strictly < 65m LOD
			if (cam_dist < 65.0 && micro_lod > 0.001) {
				float warp_n = alpha1_rot_grad_noise(vec2(wind_u * 0.095, wind_v * 0.16), vec2(17.3, -41.2));
				float dune_v = wind_v * 0.68 + (warp_n - 0.5) * 2.8 + (meso_n - 0.5) * 1.1;
				float dune_raw = sin(dune_v) * 0.5 + 0.5;
				// Asymmetric wind-scoured sastrugi profile: sharper windward crest, scooped concave trough
				float dune_sculpt = clamp(dune_raw * dune_raw * (1.45 - 0.45 * dune_raw), 0.0, 1.0);
				float ripple_v = wind_v * 2.45 + wind_u * 0.35 + warp_n * 3.4;
				float fine_ripple = sin(ripple_v) * 0.5 + 0.5;
				float vox_crust = h25 * 0.58 + h12 * 0.42;
				float near_sast = clamp(dune_sculpt * 0.58 + fine_ripple * 0.24 + vox_crust * 0.18, 0.0, 1.0);
				sast_ridge = mix(sast_macro, near_sast, micro_lod);
				// Analytic cross-wind sastrugi slope + micro-crust facets for dramatic sunlit/shadowed relief
				sast_slope_v = mix(
					sast_slope_v,
					(cos(dune_v) * 0.46 + cos(ripple_v) * 0.24 + micro_grad.y * 0.28),
					micro_lod
				);
				sast_slope_u = micro_grad.x * 0.22 * micro_lod;
				if (cam_dist < 45.0) {
					float gl_lod = 1.0 - smoothstep(30.0, 45.0, cam_dist);
					float gl_rnd = hash21(floor(wpos.xz * 8.0) + vec2(61.7, 29.3));
					snow_glint = smoothstep(0.90, 0.99, gl_rnd) * snow_sparkle_strength * gl_lod;
				}
			}

			// High-albedo crisp winter snow with cool cerulean shadow trough bounce (NEVER flat grey concrete!)
			vec3 snow_trough = srgb_to_linear(vec3(0.73, 0.81, 0.92));
			vec3 snow_mid = srgb_to_linear(vec3(0.87, 0.91, 0.96));
			vec3 snow_crest = srgb_to_linear(vec3(0.95, 0.96, 0.98));
			vec3 snow_col = mix(snow_trough, snow_mid, smoothstep(0.16, 0.56, sast_ridge));
			snow_col = mix(snow_col, snow_crest, smoothstep(0.54, 0.90, sast_ridge));
			snow_col *= mix(vec3(0.96, 0.98, 1.02), vec3(1.02, 1.01, 0.99), shared_fold_3d);

			io_albedo = mix(io_albedo, clamp(snow_col, vec3(0.01), vec3(0.96)), alpine_snow_w);
			// Keep vertical cliff normals grounded; apply wind-drift sastrugi normal relief on horizontal treads
			vec3 base_snow_n = io_wn;
			// Sculpted wind-drift sastrugi normal perturbation in world XZ along wind frame
			vec3 wind_v_dir = vec3(0.54, 0.0, 0.84);
			vec3 wind_u_dir = vec3(0.84, 0.0, -0.54);
			float sast_bump = 0.36 * relief_strength * alpine_snow_w * (is_sheer_cliff_riser ? 0.25 : 1.0);
			vec3 snow_n = normalize(base_snow_n - (wind_v_dir * sast_slope_v + wind_u_dir * sast_slope_u) * sast_bump);
			io_wn = normalize(mix(io_wn, snow_n, alpine_snow_w));
			// Wind-glazed icy crests (0.36..0.46) vs powdery sastrugi troughs (0.68..0.78)
			float snow_rough = mix(0.74, 0.38, smoothstep(0.32, 0.86, sast_ridge));
			io_rough = mix(io_rough, snow_rough, alpine_snow_w * 0.92);
			io_spec = mix(io_spec, clamp(mix(0.48, 0.66, sast_ridge) + snow_glint * 0.32, 0.44, 0.94), alpine_snow_w);
			io_clearcoat = mix(io_clearcoat, smoothstep(0.52, 0.92, sast_ridge) * 0.24, alpine_snow_w);
			io_clearcoat_rough = mix(io_clearcoat_rough, 0.18, alpine_snow_w);
			io_ao = mix(io_ao, mix(0.84, 1.0, sast_ridge), alpine_snow_w * 0.72);
		}
	}
}

// Re-applies Mistfen Marsh / wetland pad wet-bank mud & capillary darkening/gloss collar AFTER
// epsilon1_eval_multibiome_ground_and_snow so GPU matches round4-cpu.cpp ordering 1:1 (ZERO extra noise taps).
void epsilon1_apply_marsh_wet_bank_collar(
	vec3 wn,
	float marsh_mud_w,
	float marsh_cap_w,
	float marsh_n_coarse,
	float marsh_n_mid,
	vec3 geo_macro,
	inout vec3 io_albedo,
	inout float io_rough,
	inout float io_spec,
	inout float io_clearcoat,
	inout float io_clearcoat_rough
) {
	if (marsh_mud_w <= 0.008 && marsh_cap_w <= 0.005) {
		return;
	}
	float riser_thresh = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
	bool is_step_riser = (wn.y >= -0.001 && wn.y < riser_thresh);
	if (marsh_mud_w > 0.008) {
		vec3 marsh_mud_dark = srgb_to_linear(vec3(0.09, 0.095, 0.08));
		vec3 marsh_mud_peat = srgb_to_linear(vec3(0.15, 0.14, 0.10));
		vec3 marsh_mud_col = mix(marsh_mud_dark, marsh_mud_peat, smoothstep(0.20, 0.80, marsh_n_coarse))
			* mix(0.90, 1.10, marsh_n_mid) * geo_macro;
		io_albedo = mix(io_albedo, clamp(marsh_mud_col, vec3(0.004), vec3(0.95)), marsh_mud_w * 0.72);
		io_rough = mix(io_rough, mix(0.42, 0.28, marsh_n_mid), marsh_mud_w * 0.82);
		io_spec = mix(io_spec, max(io_spec, 0.56), marsh_mud_w * 0.70);
		io_clearcoat = max(io_clearcoat, marsh_mud_w * 0.30);
		io_clearcoat_rough = mix(io_clearcoat_rough, 0.12, marsh_mud_w);
	}
	if (marsh_cap_w > 0.005) {
		float wet_floor = is_step_riser ? 0.78 : 0.74;
		io_albedo *= mix(1.0, wet_floor, marsh_cap_w);
		float cap_rough = mix(0.38, 0.28, marsh_n_mid);
		io_rough = mix(io_rough, min(io_rough, cap_rough), marsh_cap_w * 0.85);
		io_spec = mix(io_spec, max(io_spec, 0.62), marsh_cap_w * 0.80);
		io_clearcoat = max(io_clearcoat, marsh_cap_w * 0.36);
		io_clearcoat_rough = mix(io_clearcoat_rough, 0.12, marsh_cap_w);
	}
}

void alpha1_eval_rural_track_microvoxel(
	vec3 wpos,
	vec3 wn,
	int lith_id,
	float lat_01,
	float town_cobble_mix,
	float wetness_in,
	vec3 geo_macro,
	float cam_dist,
	float micro_lod,
	inout vec3 io_albedo,
	inout vec3 io_wn,
	inout float io_rough,
	inout float io_spec,
	inout float io_clearcoat,
	inout float io_ao
) {
	// Ultra-cheap 1-tap macro rural road beyond 65m; multi-octave meanders, crown, pebbles & meadow craft strictly < 65m
	float far_var = value_noise(wpos.xz * 0.095 + vec2(4.2, -9.1));
	float meander = (far_var - 0.5) * 0.14;
	float macro_soil = far_var;
	float wear_along = far_var;
	float damp_pocket = smoothstep(0.46, 0.84, far_var);
	float crown_patch = far_var;
	float crown_vox = 0.5;
	float verge_macro = far_var;
	float verge_meso = far_var;
	float verge_vox = 0.5;
	if (cam_dist < 65.0 && micro_lod > 0.001) {
		float near_meander = (alpha1_rot_grad_noise(wpos.xz * 0.095, vec2(4.2, -9.1)) - 0.5) * 0.16
			+ (alpha1_rot_grad_noise(wpos.xz * 0.28, vec2(-11.3, 3.7)) - 0.5) * 0.07;
		meander = mix(meander, near_meander, micro_lod);
		macro_soil = mix(macro_soil, alpha1_rot_grad_noise(wpos.xz * 0.085, vec2(17.1, 29.4)), micro_lod);
		wear_along = mix(wear_along, alpha1_rot_grad_noise(wpos.xz * 0.18, vec2(-6.1, 13.4)), micro_lod);
		damp_pocket = mix(damp_pocket, smoothstep(0.44, 0.82, alpha1_rot_grad_noise(wpos.xz * 0.14, vec2(-14.2, 7.8))), micro_lod);
		float near_crown = alpha1_rot_grad_noise(wpos.xz * 0.26, vec2(19.7, -8.3)) * 0.65
			+ alpha1_rot_grad_noise(wpos.xz * 0.78, vec2(-3.4, 5.1)) * 0.35;
		crown_patch = mix(crown_patch, near_crown, micro_lod);
		crown_vox = mix(0.5, hash21(floor(wpos.xz * 8.0) + vec2(41.3, 9.7)), micro_lod);
		verge_macro = mix(verge_macro, alpha1_rot_grad_noise(wpos.xz * 0.17, vec2(7.3, 15.1)), micro_lod);
		verge_meso = mix(verge_meso, alpha1_rot_grad_noise(wpos.xz * 0.58, vec2(-9.4, -4.6)), micro_lod);
		verge_vox = mix(0.5, hash21(floor(wpos.xz * 8.0) + vec2(29.1, 13.7)), micro_lod);
	}
	float lat_w = clamp(lat_01 + meander * smoothstep(0.06, 0.32, lat_01), 0.0, 1.35);

	// 1. Twin compacted wheel ruts centered symmetrically at lat_w ~ 0.38
	float rut_profile = (1.0 - smoothstep(0.05, 0.20, abs(lat_w - 0.38)))
		* (1.0 - smoothstep(0.56, 0.80, lat_w));
	float rut_mask = clamp(rut_profile * mix(0.58, 1.0, wear_along), 0.0, 1.0);

	// 2. Central grassy/weedy crown strip in broken organic patches
	float crown_grass = (1.0 - smoothstep(0.06, 0.24, lat_w))
		* smoothstep(0.36, 0.74, crown_patch + (crown_vox - 0.5) * 0.20)
		* (1.0 - town_cobble_mix);

	// 3. Noisy feathered organic grass-soil verge creeping irregularly across shoulders
	float verge_coord = lat_01 + (verge_macro - 0.5) * 0.32 + (verge_meso - 0.5) * 0.18 + (verge_vox - 0.5) * 0.12;
	float verge_grass = smoothstep(0.54, 0.84, verge_coord) * (1.0 - town_cobble_mix);
	float grass_intrude = clamp(max(crown_grass * 0.82, verge_grass), 0.0, 1.0);

	// Biome-authentic compacted trackbed & verge palettes (`ORCH-EPSILON-1`):
	// NEVER paint bright summer emerald grass across alpine snowfields (y > 178m),
	// arid terracotta canyons, volcanic basalt gorges, or soggy mistfen marshes!
	bool is_volc_track = (lith_id == 1);
	bool is_terra_track = (lith_id == 4);
	bool is_marsh_track = epsilon1_is_marsh_ground(lith_id, wetness_in, wpos.y);
	float alpine_frost_w = smoothstep(alpine_snowline_m - 18.0, alpine_snowline_m + 10.0, wpos.y)
		* (is_volc_track ? 0.0 : 1.0);

	vec3 dusty_gravel = srgb_to_linear(vec3(0.52, 0.45, 0.35)) * mix(0.86, 1.14, macro_soil);
	vec3 packed_loam = srgb_to_linear(vec3(0.30, 0.23, 0.16)) * mix(0.88, 1.12, wear_along);
	vec3 damp_earth = srgb_to_linear(vec3(0.22, 0.17, 0.11));
	if (is_terra_track) {
		dusty_gravel = srgb_to_linear(vec3(0.64, 0.41, 0.25)) * mix(0.88, 1.12, macro_soil);
		packed_loam = srgb_to_linear(vec3(0.49, 0.28, 0.17)) * mix(0.88, 1.12, wear_along);
		damp_earth = srgb_to_linear(vec3(0.38, 0.21, 0.13));
	} else if (is_volc_track) {
		dusty_gravel = srgb_to_linear(vec3(0.24, 0.24, 0.25)) * mix(0.86, 1.14, macro_soil);
		packed_loam = srgb_to_linear(vec3(0.15, 0.15, 0.17)) * mix(0.88, 1.12, wear_along);
		damp_earth = srgb_to_linear(vec3(0.11, 0.11, 0.13));
	} else if (is_marsh_track) {
		dusty_gravel = srgb_to_linear(vec3(0.24, 0.22, 0.16)) * mix(0.86, 1.14, macro_soil);
		packed_loam = srgb_to_linear(vec3(0.15, 0.13, 0.095)) * mix(0.88, 1.12, wear_along);
		damp_earth = srgb_to_linear(vec3(0.10, 0.10, 0.085));
	}
	if (alpine_frost_w > 0.01) {
		vec3 frost_slate_gravel = srgb_to_linear(vec3(0.36, 0.39, 0.44)) * mix(0.88, 1.12, macro_soil);
		vec3 icy_rut_dirt = srgb_to_linear(vec3(0.24, 0.27, 0.32)) * mix(0.88, 1.12, wear_along);
		vec3 frozen_slush = srgb_to_linear(vec3(0.42, 0.47, 0.54));
		dusty_gravel = mix(dusty_gravel, frost_slate_gravel, alpine_frost_w);
		packed_loam = mix(packed_loam, icy_rut_dirt, alpine_frost_w);
		damp_earth = mix(damp_earth, frozen_slush, alpine_frost_w);
	}

	vec3 track_col = mix(io_albedo, dusty_gravel * geo_macro, 0.52 + 0.30 * alpine_frost_w);
	track_col = mix(track_col, packed_loam * geo_macro, rut_mask * 0.68);
	float damp_eff = damp_pocket * (0.32 + 0.52 * rut_mask);
	track_col = mix(track_col, damp_earth * geo_macro, damp_eff * 0.46);

	float track_rough = mix(0.92, 0.82, macro_soil);
	track_rough = mix(track_rough, mix(0.68, 0.36, max(alpine_frost_w, is_marsh_track ? 0.85 : 0.0)), rut_mask * 0.78);
	track_rough = mix(track_rough, mix(0.64, 0.32, max(alpine_frost_w, is_marsh_track ? 0.85 : 0.0)), damp_eff * 0.58);
	float track_spec = mix(0.24, mix(0.32, 0.58, max(alpine_frost_w, is_marsh_track ? 0.85 : 0.0)), clamp(rut_mask * 0.65 + damp_eff * 0.45, 0.0, 1.0));
	float track_ao = io_ao * mix(1.0, 0.84, rut_mask * 0.75);

	// 4. Scattered embedded 12.5cm-25cm cobbles & pebbles with crisp relief normals (< 65m LOD)
	if (cam_dist < 65.0 && micro_lod > 0.001) {
		vec2 c25 = floor(wpos.xz * 4.0);
		vec2 f25 = fract(wpos.xz * 4.0) - 0.5;
		vec2 j25 = vec2(hash21(c25 + vec2(3.1, 11.7)), hash21(c25 + vec2(27.3, 5.9))) - 0.5;
		float d25 = length(f25 - j25 * 0.42);
		float cobble_hit = step(0.68, hash21(c25 + vec2(61.4, -19.2)))
			* (1.0 - smoothstep(0.16, 0.36, d25))
			* (1.0 - grass_intrude * 0.85);

		vec2 c12 = floor(wpos.xz * 8.0);
		vec2 f12 = fract(wpos.xz * 8.0) - 0.5;
		vec2 j12 = vec2(hash21(c12 + vec2(17.9, 43.1)), hash21(c12 + vec2(-23.4, 15.8))) - 0.5;
		float d12 = length(f12 - j12 * 0.45);
		float pebble_hit = step(0.56, hash21(c12 + vec2(83.2, 31.7)))
			* (1.0 - smoothstep(0.14, 0.34, d12))
			* (1.0 - grass_intrude * 0.78);

		float stone_mask = clamp(max(cobble_hit, pebble_hit * 0.85), 0.0, 1.0) * micro_lod;
		if (stone_mask > 0.01) {
			float st_hue = hash21(c12 + vec2(12.7, 73.1));
			vec3 st_col = (st_hue < 0.38)
				? srgb_to_linear(vec3(0.58, 0.54, 0.47))
				: ((st_hue < 0.74) ? srgb_to_linear(vec3(0.45, 0.47, 0.49)) : srgb_to_linear(vec3(0.62, 0.56, 0.44)));
			track_col = mix(track_col, st_col * geo_macro, stone_mask * 0.78);
			track_rough = mix(track_rough, mix(0.60, 0.74, st_hue), stone_mask * 0.80);
			track_spec = mix(track_spec, 0.36, stone_mask * 0.65);
			vec2 stone_grad = (cobble_hit >= pebble_hit) ? (f25 - j25 * 0.42) : (f12 - j12 * 0.45);
			io_wn = normalize(io_wn + vec3(stone_grad.x * 0.42 * stone_mask, 0.0, stone_grad.y * 0.42 * stone_mask));
		}
		// Subtle 12.5cm earth-grit roughness & micro-bump across bare soil/ruts
		float grit_n = hash21(c12 + vec2(5.1, -37.2));
		track_col *= mix(0.92, 1.08, grit_n * micro_lod);
		vec2 rut_n = vec2(hash21(c12 + vec2(6.1, -37.2)) - grit_n, hash21(c12 + vec2(5.1, -36.2)) - grit_n);
		io_wn = normalize(io_wn + vec3(-rut_n.x * 0.16 * micro_lod, 0.0, -rut_n.y * 0.16 * micro_lod));
	}

	// Blend biome-authentic crown & feathered road verges (frost snowbank at y > alpine_snowline_m,
	// ochre dust in terracotta canyon, cinder ash in volcanic gorge, bog sedge in marsh, meadow grass in temperate)
	if (grass_intrude > 0.01) {
		vec3 verge_col = vec3(0.0);
		float verge_r = mix(0.84, 0.95, verge_vox);
		float verge_s = 0.24;
		if (alpine_frost_w >= 0.95) {
			vec3 snow_verge_trough = srgb_to_linear(vec3(0.75, 0.82, 0.92));
			vec3 snow_verge_crest = srgb_to_linear(vec3(0.92, 0.94, 0.97));
			verge_col = mix(snow_verge_trough, snow_verge_crest, clamp(verge_macro * 0.65 + verge_vox * 0.35, 0.0, 1.0));
			verge_r = mix(0.70, 0.44, verge_macro);
			verge_s = 0.56;
		} else if (is_terra_track) {
			verge_col = mix(srgb_to_linear(vec3(0.60, 0.37, 0.23)), srgb_to_linear(vec3(0.72, 0.53, 0.35)), verge_macro) * geo_macro;
			verge_r = mix(0.84, 0.94, verge_vox);
		} else if (is_volc_track) {
			verge_col = mix(srgb_to_linear(vec3(0.18, 0.18, 0.20)), srgb_to_linear(vec3(0.30, 0.24, 0.20)), verge_macro) * geo_macro;
			verge_r = mix(0.78, 0.94, verge_vox);
		} else if (is_marsh_track) {
			verge_col = mix(srgb_to_linear(vec3(0.16, 0.15, 0.11)), srgb_to_linear(vec3(0.26, 0.29, 0.16)), verge_macro) * geo_macro;
			verge_r = mix(0.34, 0.88, verge_macro);
			verge_s = mix(0.62, 0.26, verge_macro);
		} else {
			vec3 reg_fol = seed_regional_foliage_tint_linear(regional_style_preset);
			vec3 verge_turf = reg_fol * geo_macro;
			if (cam_dist < 65.0 && micro_lod > 0.001) {
				vec3 near_turf = seed_gnd_eval_natural_meadow_craft(
					wpos, wn, wetness_in, cam_dist, reg_fol, regional_harmony_strength
				) * geo_macro;
				verge_turf = mix(verge_turf, near_turf, micro_lod);
			}
			verge_turf *= mix(vec3(0.84, 1.02, 0.78), vec3(1.12, 1.06, 0.80), verge_macro);
			if (alpine_frost_w > 0.01) {
				vec3 snow_verge = mix(srgb_to_linear(vec3(0.76, 0.83, 0.92)), srgb_to_linear(vec3(0.92, 0.94, 0.97)), verge_macro);
				verge_col = mix(verge_turf, snow_verge, alpine_frost_w);
				verge_r = mix(verge_r, mix(0.70, 0.44, verge_macro), alpine_frost_w);
				verge_s = mix(verge_s, 0.56, alpine_frost_w);
			} else {
				verge_col = verge_turf;
			}
		}
		track_col = mix(track_col, verge_col, grass_intrude);
		track_rough = mix(track_rough, verge_r, grass_intrude);
		track_spec = mix(track_spec, verge_s, grass_intrude);
		track_ao = mix(track_ao, max(io_ao, 0.90), grass_intrude * 0.65);
	}

	io_albedo = track_col;
	float dry_gate = 1.0 - smoothstep(0.28, 0.75, max(wetness_in, wetness_global));
	io_rough = mix(io_rough, track_rough, dry_gate * 0.88 + 0.12);
	io_spec = mix(io_spec, min(track_spec, 0.36), dry_gate);
	io_clearcoat = mix(io_clearcoat, min(io_clearcoat, 0.06), dry_gate);
	io_ao = clamp(track_ao, 0.24, 1.0);
}

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_local_pos = VERTEX;
	v_local_normal = normalize(NORMAL);
	v_axis_x = normalize((MODEL_MATRIX * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
	v_axis_y = normalize((MODEL_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
	v_axis_z = normalize((MODEL_MATRIX * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
	v_vert_color = COLOR;
	v_tag_uv = UV;
	v_custom0 = CUSTOM0;
	v_custom1 = CUSTOM1;
	v_road_sd = CUSTOM2.xy;
	v_custom2_z_raw = CUSTOM2.z;
	v_custom2_w_raw = CUSTOM2.w;
	v_surface_zone_id = int(floor(CUSTOM2.z + 0.5));
	v_road_grade_id = int(floor(CUSTOM2.w + 0.5));
	v_kit_layers = UV2;
}

void fragment() {
	vec3 wn = normalize(v_world_normal);
	float cam_dist = length(CAMERA_POSITION_WORLD - v_world_pos);
	float detail_fade = 1.0 - smoothstep(detail_fade_start_m, max(detail_fade_end_m, detail_fade_start_m + 1.0), cam_dist);
	float micro_fade = 1.0 - smoothstep(22.0, 130.0, cam_dist);
	// WP-PERF-1: Distance-tiered near-field micro-detail ALU gate (full detail < 42 m, smooth fade out by 65 m)
	float micro_detail_lod = 1.0 - smoothstep(42.0, 65.0, cam_dist);

	// Unconditional screen-space derivatives (fwidth) for artifact-free procedural AA across 60-180 m
	vec2 xz_fw = max(fwidth(v_world_pos.xz), vec2(1e-5));
	vec2 road_sd_ddx = dFdx(v_road_sd);
	vec2 road_sd_ddy = dFdy(v_road_sd);
	float wall_h_fw = max(fwidth(v_world_pos.x) + fwidth(v_world_pos.z), 1e-5);
	float wall_y_fw = max(fwidth(v_world_pos.y), 1e-5);

	vec3 geo_macro_breakup = seed_eval_macro_geological_breakup(
		v_world_pos.xz,
		v_world_pos.y,
		regional_macro_breakup_strength
	);

	// Detect v0.5/v0.6 semantic channels (`use_relief_semantic_channels` OR non-zero `CUSTOM1` weights)
	vec4 c1_pos = max(v_custom1, vec4(0.0));
	float c1_sum = dot(c1_pos, vec4(1.0));
	bool semantic_active = use_relief_semantic_channels || (c1_sum > 0.01);

	vec3 final_albedo = srgb_to_linear(vec3(0.45));
	vec3 final_world_n = wn;
	float final_ao = 1.0;
	float final_ao_light_affect = 0.24;
	float final_rough = 0.68;
	float final_metal = 0.0;
	float final_spec = 0.46;
	float final_clearcoat = 0.0;
	float final_clearcoat_rough = 0.18;
	float top_micro_for_rough = 0.5;
	float surface_porosity = 0.0;
	float day = smoothstep(-0.08, 0.26, seed_sun_dir.y);

	// =========================================================================
	// M1-07 UNIFIED NATIVE Texture2DArray PATH (Layout v2 CUSTOM2/UV2 + v1 auto-map)
	// Completely bypasses the conflicting random-rotated 0.64m procedural
	// cobble overlay when `use_surface_array` is enabled.
	// Automatically detects V1 Rust Relief tiles (CUSTOM0/1 present, UV2/CUSTOM2
	// unset) so Rust Relief V5/V6 tiles and V2 ground patches share one material!
	// =========================================================================
	bool surface_array_done = false;
	float alpha1_gentle_veg_riser_w = 0.0;
	float alpha1_steep_rock_w = 0.0;
	int sa_resolved_zone_id = v_surface_zone_id;
	bool has_v2_attribs = (dot(v_kit_layers, v_kit_layers) > 0.001)
		|| (dot(v_road_sd, v_road_sd) > 1e-6)
		|| (abs(v_custom2_z_raw) > 0.001)
		|| (abs(v_custom2_w_raw) > 0.001);
	if (use_surface_array && !seed_gnd_allow_procedural_cobble_overlay(use_surface_array, material_layout_version) && (has_v2_attribs || semantic_active)) {
		int sa_lith_id = 0;
		float sa_wetness = 0.0;
		float sa_macro_slope = 0.0;
		float sa_soil_depth = 0.0;
		vec4 sa_sem_w = vec4(0.0, 1.0, 0.0, 0.0);
		seed_gnd_decode_wp070h_channels(
			v_custom0,
			v_custom1,
			sa_lith_id,
			sa_wetness,
			sa_macro_slope,
			sa_soil_depth,
			sa_sem_w
		);
		vec2 sa_kits_in = v_kit_layers;
		vec4 sa_vcol_in = v_vert_color;
		int sa_grade_in = v_road_grade_id;
		float sa_v1_baked_ao = 1.0;
		float sa_eff_wetness = sa_wetness;
		float sa_riser_thresh = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
		bool sa_allow_retaining = (sa_resolved_zone_id != SEED_SA_ZONE_NATURAL);
		if (!has_v2_attribs && semantic_active) {
			// Live Rust Relief V5/V6 V1 tile on shared V2 material: decode semantic channels cleanly
			vec3 v1_kits = seed_sa_map_terrain_v1_kits(sa_sem_w, sa_lith_id, v_world_pos.y, sa_soil_depth);
			bool sa_v1_alpine_snow_pre = (sa_lith_id != 1)
				&& (v_world_pos.y >= alpine_snowline_m - 26.0)
				&& (sa_sem_w.w > 0.18)
				&& (sa_soil_depth > 0.08);
			// Verified surface.rs retaining masonry predicate: preserves Greyharbor (incl. Acropolis y=136..152m
			// & WATER_CHANNEL_STONE Basalt canals), Frostgate (y=204..224m) & Copperanvil (y=124..144m Basalt)
			// while rejecting alpine snow, coastal sand (lith_id == 5), and natural wilderness cliffs.
			bool sa_v1_retaining = (sa_lith_id != 5)
				&& (sa_soil_depth <= 0.06)
				&& (sa_sem_w.w >= 0.52)
				&& (sa_sem_w.x <= 0.06)
				&& !sa_v1_alpine_snow_pre;
			sa_allow_retaining = sa_v1_retaining;
			if (wn.y < sa_riser_thresh && !sa_v1_retaining) {
				float fallback_rock_k = (sa_lith_id == 6) ? 2.0 : 3.0;
				if (int(floor(v1_kits.x + 0.5)) == ground_retaining_masonry_trigger_kit) {
					v1_kits.x = fallback_rock_k;
				}
				if (int(floor(v1_kits.y + 0.5)) == ground_retaining_masonry_trigger_kit) {
					v1_kits.y = fallback_rock_k;
				}
			}
			sa_kits_in = v1_kits.xy;
			sa_resolved_zone_id = SEED_SA_ZONE_NATURAL;
			sa_grade_in = 3;
			sa_v1_baked_ao = (v_vert_color.a > 0.005) ? clamp(v_vert_color.a, 0.25, 1.0) : 1.0;
			sa_vcol_in = vec4(1.0, 1.0, 1.0, v1_kits.z);
		} else {
			// Recover shore wetness when a natural terrain mesh packs wetness (0..1) into CUSTOM2.z
			// while leaving CUSTOM2.xy == (0, 0), preventing degenerate road-zone tile cutoffs.
			seed_sa_resolve_natural_zone_wetness(
				v_road_sd,
				road_sd_ddx,
				road_sd_ddy,
				v_surface_zone_id,
				v_custom2_z_raw,
				v_kit_layers.x,
				sa_wetness,
				sa_resolved_zone_id,
				sa_eff_wetness
			);
			sa_allow_retaining = (sa_resolved_zone_id != SEED_SA_ZONE_NATURAL);
		}
		float sa_ao_str = clamp(min(semantic_contact_ao_strength, v07_ground_ao_strength), 0.0, 1.0);
		SeedSurfaceArrayResult sa_res = seed_sa_evaluate_v2(
			v_world_pos,
			wn,
			cam_dist,
			has_v2_attribs ? v_road_sd : vec2(0.0),
			sa_resolved_zone_id,
			sa_grade_in,
			sa_kits_in,
			sa_vcol_in,
			sa_eff_wetness,
			wetness_global,
			geo_macro_breakup,
			regional_style_preset,
			regional_harmony_strength,
			sa_ao_str,
			v07_ground_ao_light_affect,
			sa_lith_id,
			sa_allow_retaining
		);

		final_world_n = sa_res.world_normal;
		final_albedo = sa_res.albedo;
		if (sa_resolved_zone_id == SEED_SA_ZONE_NATURAL && cam_dist < 242.0) {
			float sa_landform = seed_reg_terrain_landform(v_world_pos, wn, cam_dist);
			if (cam_dist < 66.0 && micro_detail_lod > 0.001) {
				float bank_boost = mix(1.0, 1.32, 1.0 - smoothstep(0.72, 0.94, wn.y));
				vec3 sa_lf_n = seed_reg_relief_normal(v_world_pos, wn, sa_landform * 0.115 * bank_boost * relief_strength);
				final_world_n = normalize(final_world_n + (sa_lf_n - wn) * (1.0 - sa_res.puddle_mask * 0.90) * micro_detail_lod);
			}
			final_albedo = clamp(final_albedo * (1.0 + sa_landform * 0.26), vec3(0.004), vec3(0.95));
		}
		final_rough = sa_res.roughness;
		final_metal = sa_res.metallic;
		final_spec = sa_res.specular;
		final_ao = (!has_v2_attribs && semantic_active) ? clamp(sa_res.ao * sa_v1_baked_ao, 0.22, 1.0) : sa_res.ao;
		final_ao_light_affect = sa_res.ao_light_affect;
		final_clearcoat = sa_res.clearcoat;
		final_clearcoat_rough = sa_res.clearcoat_roughness;

		int sa_pri_k = int(floor(sa_kits_in.x + 0.5));
		int sa_sec_k = int(floor(sa_kits_in.y + 0.5));
		bool sa_is_rural_track = (wn.y >= 0.45) && (
			sa_pri_k == SEED_SA_KIT_RUTTED_EARTH_TRACK
			|| sa_pri_k == SEED_SA_KIT_GRAVEL_SHOULDER
			|| sa_pri_k == SEED_SA_KIT_TRAIL_COMPACTED_DUFF
			|| sa_sec_k == SEED_SA_KIT_RUTTED_EARTH_TRACK
			|| sa_sec_k == SEED_SA_KIT_GRAVEL_SHOULDER
			|| sa_sec_k == SEED_SA_KIT_TRAIL_COMPACTED_DUFF
			|| sa_resolved_zone_id == SEED_SA_ZONE_TRAIL
			|| sa_resolved_zone_id == SEED_SA_ZONE_SHOULDER
		);
		if (sa_is_rural_track) {
			bool sa_has_road_sd = has_v2_attribs && ((dot(v_road_sd, v_road_sd) > 1e-6)
				|| (dot(road_sd_ddx, road_sd_ddx) + dot(road_sd_ddy, road_sd_ddy) > 1e-8));
			float track_half_w = (sa_resolved_zone_id == SEED_SA_ZONE_TRAIL) ? 1.45 : 2.35;
			float track_lat_01 = sa_has_road_sd
				? clamp(abs(v_road_sd.y) / track_half_w, 0.0, 1.25)
				: clamp(abs(v_tag_uv.x * 2.0 - 1.0), 0.0, 1.25);
			float town_cob_mix = (sa_sec_k >= 6 && sa_sec_k <= 15) ? clamp(sa_vcol_in.a, 0.0, 1.0) : 0.0;
			alpha1_eval_rural_track_microvoxel(
				v_world_pos, wn, sa_lith_id, track_lat_01, town_cob_mix, sa_eff_wetness, geo_macro_breakup,
				cam_dist, micro_detail_lod, final_albedo, final_world_n, final_rough, final_spec,
				final_clearcoat, final_ao
			);
		} else {
			bool sa_v1_alpine_snow = (!has_v2_attribs && semantic_active
				&& sa_lith_id != 1
				&& v_world_pos.y >= alpine_snowline_m - 26.0
				&& sa_soil_depth > 0.08 && sa_sem_w.w > 0.18);
			bool sa_is_natural_biome_surf = (sa_resolved_zone_id == SEED_SA_ZONE_NATURAL)
				&& (sa_pri_k <= 5 || sa_pri_k == ground_riser_root_loam_kit || sa_v1_alpine_snow);
			float sa_shared_fold = value_noise(v_world_pos.xz * 0.028 + vec2(v_world_pos.y * 0.019, -v_world_pos.y * 0.015) + vec2(13.7, -21.4));
			if (sa_is_natural_biome_surf) {
				int sa_eff_pri = (sa_v1_alpine_snow && wn.y >= sa_riser_thresh) ? SEED_SA_KIT_NATURAL_MEADOW : sa_pri_k;
				alpha1_eval_stochastic_biome_breakup(
					v_world_pos, wn, sa_eff_pri, sa_sec_k, sa_vcol_in.a, sa_lith_id, sa_eff_wetness,
					cam_dist, micro_detail_lod, final_albedo, final_world_n, final_rough, final_spec,
					final_clearcoat, final_ao
				);
				bool sa_alpine_snow_r = (sa_lith_id != 1)
					&& (v_world_pos.y >= alpine_snowline_m - 26.0)
					&& (sa_sem_w.w > 0.18) && (sa_soil_depth > 0.08);
				alpha1_suppress_gentle_slope_contour_dashes(
					v_world_pos, wn, sa_eff_pri, sa_sec_k, sa_vcol_in.a, sa_lith_id, sa_macro_slope, sa_eff_wetness,
					has_v2_attribs, sa_vcol_in.rgb, geo_macro_breakup, cam_dist, micro_detail_lod, sa_shared_fold,
					sa_alpine_snow_r, alpha1_gentle_veg_riser_w, final_albedo, final_world_n, final_rough, final_spec, final_clearcoat, final_ao
				);
				alpha1_unify_steep_hillside_strata(
					v_world_pos, wn, sa_eff_pri, sa_sec_k, sa_vcol_in.a, sa_lith_id, sa_macro_slope, sa_eff_wetness,
					has_v2_attribs, geo_macro_breakup, cam_dist, micro_detail_lod, sa_shared_fold, sa_alpine_snow_r, alpha1_gentle_veg_riser_w,
					alpha1_steep_rock_w, final_albedo, final_world_n, final_rough, final_spec, final_clearcoat, final_ao
				);
				if (!has_v2_attribs && semantic_active) {
					alpha1_apply_v1_lush_turf_parity(
						v_world_pos, wn, sa_eff_pri, sa_sec_k, sa_vcol_in.a, sa_lith_id, sa_eff_wetness,
						alpha1_steep_rock_w, alpha1_gentle_veg_riser_w, sa_shared_fold,
						cam_dist, micro_detail_lod, final_albedo
					);
				}
			}
			epsilon1_eval_multibiome_ground_and_snow(
				v_world_pos, wn, sa_pri_k, sa_sec_k, sa_vcol_in.a, sa_lith_id,
				sa_macro_slope, sa_soil_depth, sa_sem_w.w, sa_eff_wetness,
				(sa_resolved_zone_id == SEED_SA_ZONE_NATURAL), geo_macro_breakup,
				cam_dist, micro_detail_lod, sa_shared_fold,
				final_albedo, final_world_n, final_rough, final_spec,
				final_clearcoat, final_clearcoat_rough, final_ao
			);
			epsilon1_apply_marsh_wet_bank_collar(
				wn, sa_res.marsh_mud_w, sa_res.marsh_capillary_w,
				sa_res.marsh_noise_coarse, sa_res.marsh_noise_mid, geo_macro_breakup,
				final_albedo, final_rough, final_spec, final_clearcoat, final_clearcoat_rough
			);
		}
		surface_array_done = true;
	} else if (seed_sa_is_v1_array_active()) {
		sa_resolved_zone_id = SEED_SA_ZONE_NATURAL;
		int v1_lith_id = 0;
		float v1_wetness = 0.0;
		float v1_macro_slope = 0.0;
		float v1_soil_depth = 0.0;
		vec4 v1_sem_w = vec4(1.0, 0.0, 0.0, 0.0);
		if (semantic_active) {
			seed_gnd_decode_wp070h_channels(
				v_custom0,
				v_custom1,
				v1_lith_id,
				v1_wetness,
				v1_macro_slope,
				v1_soil_depth,
				v1_sem_w
			);
		}
		vec3 v1_kits = seed_sa_map_terrain_v1_kits(v1_sem_w, v1_lith_id, v_world_pos.y, v1_soil_depth);
		float v1_riser_thresh = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
		bool is_v1_alpine_snow = (v1_lith_id != 1) && (v_world_pos.y >= alpine_snowline_m - 26.0) && (v1_sem_w.w > 0.18) && (v1_soil_depth > 0.08);
		bool v1_retaining_masonry = (v1_lith_id != 5)
			&& (v1_soil_depth <= 0.06)
			&& (v1_sem_w.w >= 0.52)
			&& (v1_sem_w.x <= 0.06)
			&& !is_v1_alpine_snow;
		if (wn.y < v1_riser_thresh && !v1_retaining_masonry) {
			float fallback_rock_k = (v1_lith_id == 6) ? 2.0 : 3.0;
			if (int(floor(v1_kits.x + 0.5)) == ground_retaining_masonry_trigger_kit) {
				v1_kits.x = fallback_rock_k;
			}
			if (int(floor(v1_kits.y + 0.5)) == ground_retaining_masonry_trigger_kit) {
				v1_kits.y = fallback_rock_k;
			}
		}
		vec4 v1_tint = vec4(1.0, 1.0, 1.0, v1_kits.z);
		float v1_ao_str = clamp(min(semantic_contact_ao_strength, v07_ground_ao_strength), 0.0, 1.0);
		SeedSurfaceArrayResult v1_res = seed_sa_evaluate_v2(
			v_world_pos,
			wn,
			cam_dist,
			vec2(0.0),
			SEED_SA_ZONE_NATURAL,
			3,
			v1_kits.xy,
			v1_tint,
			v1_wetness,
			wetness_global,
			geo_macro_breakup,
			regional_style_preset,
			regional_harmony_strength,
			v1_ao_str,
			v07_ground_ao_light_affect,
			v1_lith_id,
			v1_retaining_masonry
		);
		final_world_n = v1_res.world_normal;
		final_albedo = v1_res.albedo;
		if (cam_dist < 242.0) {
			float v1_landform = seed_reg_terrain_landform(v_world_pos, wn, cam_dist);
			if (cam_dist < 66.0 && micro_detail_lod > 0.001) {
				vec3 v1_lf_n = seed_reg_relief_normal(v_world_pos, wn, v1_landform * 0.11 * relief_strength);
				final_world_n = normalize(final_world_n + (v1_lf_n - wn) * (1.0 - v1_res.puddle_mask * 0.90) * micro_detail_lod);
			}
			final_albedo = clamp(final_albedo * (1.0 + v1_landform * 0.25), vec3(0.004), vec3(0.95));
		}
		final_rough = v1_res.roughness;
		final_metal = v1_res.metallic;
		final_spec = v1_res.specular;
		final_ao = v1_res.ao;
		final_ao_light_affect = v1_res.ao_light_affect;
		final_clearcoat = v1_res.clearcoat;
		final_clearcoat_rough = v1_res.clearcoat_roughness;
		int v1_pri_k = int(floor(v1_kits.x + 0.5));
		int v1_sec_k = int(floor(v1_kits.y + 0.5));
		float v1_shared_fold = value_noise(v_world_pos.xz * 0.028 + vec2(v_world_pos.y * 0.019, -v_world_pos.y * 0.015) + vec2(13.7, -21.4));
		if (v1_pri_k <= 5 || v1_pri_k == ground_riser_root_loam_kit || is_v1_alpine_snow) {
			int v1_eff_pri = (is_v1_alpine_snow && wn.y >= v1_riser_thresh) ? SEED_SA_KIT_NATURAL_MEADOW : v1_pri_k;
			alpha1_eval_stochastic_biome_breakup(
				v_world_pos, wn, v1_eff_pri, v1_sec_k, v1_kits.z, v1_lith_id, v1_wetness,
				cam_dist, micro_detail_lod, final_albedo, final_world_n, final_rough, final_spec,
				final_clearcoat, final_ao
			);
			alpha1_suppress_gentle_slope_contour_dashes(
				v_world_pos, wn, v1_eff_pri, v1_sec_k, v1_kits.z, v1_lith_id, v1_macro_slope, v1_wetness,
				false, vec3(1.0), geo_macro_breakup, cam_dist, micro_detail_lod, v1_shared_fold,
				is_v1_alpine_snow, alpha1_gentle_veg_riser_w, final_albedo, final_world_n, final_rough, final_spec, final_clearcoat, final_ao
			);
			alpha1_unify_steep_hillside_strata(
				v_world_pos, wn, v1_eff_pri, v1_sec_k, v1_kits.z, v1_lith_id, v1_macro_slope, v1_wetness,
				false, geo_macro_breakup, cam_dist, micro_detail_lod, v1_shared_fold, is_v1_alpine_snow, alpha1_gentle_veg_riser_w,
				alpha1_steep_rock_w, final_albedo, final_world_n, final_rough, final_spec, final_clearcoat, final_ao
			);
			alpha1_apply_v1_lush_turf_parity(
				v_world_pos, wn, v1_eff_pri, v1_sec_k, v1_kits.z, v1_lith_id, v1_wetness,
				alpha1_steep_rock_w, alpha1_gentle_veg_riser_w, v1_shared_fold,
				cam_dist, micro_detail_lod, final_albedo
			);
		}
		epsilon1_eval_multibiome_ground_and_snow(
			v_world_pos, wn, v1_pri_k, v1_sec_k, v1_kits.z, v1_lith_id,
			v1_macro_slope, v1_soil_depth, v1_sem_w.w, v1_wetness,
			true, geo_macro_breakup, cam_dist, micro_detail_lod, v1_shared_fold,
			final_albedo, final_world_n, final_rough, final_spec,
			final_clearcoat, final_clearcoat_rough, final_ao
		);
		epsilon1_apply_marsh_wet_bank_collar(
			wn, v1_res.marsh_mud_w, v1_res.marsh_capillary_w,
			v1_res.marsh_noise_coarse, v1_res.marsh_noise_mid, geo_macro_breakup,
			final_albedo, final_rough, final_spec, final_clearcoat, final_clearcoat_rough
		);
		surface_array_done = true;
	} else {
		// WP-PERF-1: Evaluate procedural AA & 3-frequency world-space fields ONLY in procedural fallback paths
		// (skipped completely on the active V2 Texture2DArray terrain path).
		vec2 stone_inv_scale = vec2(
			1.0 / max(v07_ground_stone_unit_m, 0.25),
			1.0 / max(v07_ground_stone_unit_m * v07_ground_stone_aspect, 0.18)
		);
		float cobble_aa = seed_eval_procedural_aa_from_fw(xz_fw * stone_inv_scale, cam_dist);
		float strata_aa = seed_eval_procedural_aa_from_fw(vec2(wall_h_fw / max(v07_ground_wall_course_m, 0.25), wall_y_fw / max(v07_ground_wall_course_m * v07_ground_stone_aspect, 0.18)), cam_dist);
		float cobble_fw_max = max(xz_fw.x * stone_inv_scale.x, xz_fw.y * stone_inv_scale.y);

		// Effective micro-voxel grid scales gently on far horizon rings to avoid aliasing shimmer
		float eff_grid = voxel_grid_size_m * mix(1.0, 2.5, is_horizon_ring);
		float eff_step = voxel_step_edge_m * mix(1.0, 2.0, is_horizon_ring);
		float xz_pixel = max(xz_fw.x, xz_fw.y);
		float grain_visibility = seed_gnd_grain_visibility(xz_pixel, eff_grid);
		float turf_visibility = seed_gnd_grain_visibility(xz_pixel * 1.45, eff_grid)
			* (1.0 - smoothstep(35.0, 45.0, cam_dist));

		// v0.7 Unified 3-frequency world-space anti-tiling field (distance-LOD gated)
		float gnd_macro_geo = 0.5;
		float gnd_macro_wet = 0.5;
		float gnd_patch_wear = 0.5;
		float gnd_patch_moss = 0.5;
		float gnd_patch_intrusion = 0.5;
		float gnd_voxel_grain = 0.5;
		seed_gnd_eval_3freq_field(
			v_world_pos,
			cam_dist,
			gnd_macro_geo,
			gnd_macro_wet,
			gnd_patch_wear,
			gnd_patch_moss,
			gnd_patch_intrusion,
			gnd_voxel_grain
		);

		gnd_voxel_grain = mix(0.5, gnd_voxel_grain, seed_gnd_grain_visibility(max(xz_pixel, wall_y_fw), v07_ground_voxel_grain_m));
		float distant_macro = smoothstep(90.0, 110.0, cam_dist);
		float macro_str = mix(clamp(v07_ground_macro_strength, 0.0, 1.0), 1.0, distant_macro);
		float patch_str = mix(clamp(v07_ground_patch_strength, 0.0, 1.0), 1.0, distant_macro);
		float macro_a = (macro_str < 0.99 && cam_dist < 110.0)
			? mix(value_noise(v_world_pos.xz * 0.042), gnd_macro_geo, macro_str)
			: gnd_macro_geo;
		float macro_b = (patch_str < 0.99 && cam_dist < 110.0)
			? mix(value_noise(v_world_pos.xz * 0.135 + vec2(31.4, -19.2)), gnd_patch_intrusion, patch_str)
			: gnd_patch_intrusion;
		float macro_mod = mix(0.89, 1.11, macro_a * 0.62 + macro_b * 0.38);
		float normal_dist_lod = 1.0 - smoothstep(30.0, 40.0, cam_dist);
		vec3 reg_foliage_lin = seed_regional_foliage_tint_linear(regional_style_preset);
		vec3 reg_paving_lin = seed_regional_paving_tint_linear(regional_style_preset);

	if (semantic_active) {
		// =====================================================================
		// v0.7.0 LINEAR SEMANTIC GEOLOGICAL-STRATA TRIPLANAR PBR PATH
		// Driven strictly by WP-070-H CUSTOM0/CUSTOM1 canonical decoder.
		// =====================================================================
		int lith_id = 0;
		float sem_wetness = 0.0;
		float sem_macro_slope = 0.0;
		float sem_soil_depth = 0.0;
		vec4 sem_w = vec4(0.0, 1.0, 0.0, 0.0);
		seed_gnd_decode_wp070h_channels(
			v_custom0,
			v_custom1,
			lith_id,
			sem_wetness,
			sem_macro_slope,
			sem_soil_depth,
			sem_w
		);
		if (v07_ground_use_substrate_override) {
			lith_id = clamp(v07_ground_substrate_id, 0, 7);
		}

		// Recover baked per-vertex contact AO (`COLOR.a`) and un-darkened sRGB artistic tint
		float baked_ao = (v_vert_color.a > 0.005) ? clamp(v_vert_color.a, 0.25, 1.0) : 1.0;
		vec3 art_tint_srgb = (dot(v_vert_color.rgb, vec3(1.0)) > 0.005)
			? clamp(v_vert_color.rgb / max(baked_ao, 0.25), vec3(0.06), vec3(1.0))
			: vec3(0.54, 0.52, 0.48);
		float art_luma = dot(art_tint_srgb, vec3(0.299, 0.587, 0.114));
		float art_max = max(art_tint_srgb.r, max(art_tint_srgb.g, art_tint_srgb.b));
		float art_min = min(art_tint_srgb.r, min(art_tint_srgb.g, art_tint_srgb.b));
		float art_sat = (art_max > 0.001) ? ((art_max - art_min) / art_max) : 0.0;
		// Convert vertex sRGB tint into linear working color space
		vec3 art_tint = srgb_to_linear(art_tint_srgb);

		float w_grass = sem_w.x;
		float w_rock = sem_w.y;
		float w_moss_duff = sem_w.z;
		float w_special = sem_w.w;

		// Steep vertical rock cliffs (wn.y < 0.72) route into crisp geological rock strata,
		// while gentle vegetated hillside micro-steps (low macro_slope & low w_rock) stay tufted grass
		// so gentle hillsides show ZERO parallel horizontal contour dashes.
		float riser_thresh = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
		float wall_or_ceiling = 1.0 - smoothstep(riser_thresh - 0.10, min(riser_thresh + 0.17, 0.92), wn.y);
		float steep_cliff_gate = clamp(
			smoothstep(0.28, 0.46, sem_macro_slope)
				+ smoothstep(0.20, 0.45, w_rock)
				+ smoothstep(0.48, 0.80, sem_wetness),
			0.0,
			1.0
		);
		alpha1_gentle_veg_riser_w = clamp(wall_or_ceiling * (1.0 - steep_cliff_gate) * smoothstep(0.25, 0.65, w_grass + w_moss_duff), 0.0, 1.0);
		if (wall_or_ceiling > 0.001 && w_grass > 0.001 && steep_cliff_gate > 0.01) {
			float shifted = w_grass * wall_or_ceiling * steep_cliff_gate;
			w_grass -= shifted;
			w_rock += shifted * (0.68 - 0.16 * sem_wetness);
			w_moss_duff += shifted * (0.32 + 0.16 * sem_wetness);
		}

		// Disambiguate `w_special` (`cobble_sand_snow`) cleanly into alpine snow, coastal sand, or masonry
		float north_aspect = clamp(-wn.z, 0.0, 1.0);
		float eff_snowline = alpine_snowline_m - north_aspect * 24.0 + sem_macro_slope * 36.0;
		float alt_snow_sel = smoothstep(eff_snowline - 18.0, eff_snowline + 26.0, v_world_pos.y)
			* smoothstep(0.03, 0.14, sem_soil_depth + smoothstep(200.0, 240.0, v_world_pos.y));
		float explicit_snow_sel = smoothstep(0.78, 0.88, art_luma)
			* (1.0 - smoothstep(0.08, 0.18, art_sat))
			* smoothstep(75.0, 118.0, v_world_pos.y);
		float snow_sel = clamp(max(alt_snow_sel, explicit_snow_sel), 0.0, 1.0);
		float sand_sel = (1.0 - smoothstep(2.6, 7.2, v_world_pos.y))
			* smoothstep(0.10, 0.26, sem_soil_depth)
			* (1.0 - snow_sel);
		float cobble_sel = clamp(1.0 - snow_sel - sand_sel, 0.0, 1.0);

		float w_snow = w_special * snow_sel;
		float w_sand = w_special * sand_sel;
		float w_cobble = w_special * cobble_sel;

		// Redistribute only the mixed natural/paved shoulder. Fully paved,
		// meadow, snow, sand and cliff interiors retain their authored coverage.
		float natural_w = w_grass + w_moss_duff;
		float shoulder = w_cobble * natural_w * (1.0 - wall_or_ceiling);
		if (shoulder > 0.0001) {
			float erosion = (gnd_patch_intrusion - 0.5) * 1.45 + (gnd_voxel_grain - 0.5) * 0.55;
			erosion += (gnd_macro_wet - 0.5) * 0.55 + 0.5 - v07_ground_cover_paving;
			float loss = shoulder * clamp(erosion, -0.9, 0.9) * v07_ground_curb_intrusion;
			float gain = loss / natural_w;
			w_grass *= 1.0 + gain;
			w_moss_duff *= 1.0 + gain;
			w_cobble -= loss;
		}
		surface_porosity = clamp(w_grass + w_moss_duff + w_sand * 0.70, 0.0, 1.0);

		// Normalized |normal|^4 triplanar projection weights (SPIR-V safe: zero pow(<=0, y))
		vec3 abs_wn = abs(wn);
		vec3 abs_wn2 = abs_wn * abs_wn;
		vec3 tri_w4 = abs_wn2 * abs_wn2;
		tri_w4 /= max(tri_w4.x + tri_w4.y + tri_w4.z, 0.0001);
		float horiz_sum = max(tri_w4.x + tri_w4.z, 0.0001);
		float wx_proj = tri_w4.x / horiz_sum;
		float wz_proj = tri_w4.z / horiz_sum;
		float cliff_w = 1.0 - tri_w4.y;

		// Decode linear geological lithology palette & bedding scale (1.5 - 5.0 m)
		vec3 lith_light = srgb_to_linear(vec3(0.58));
		vec3 lith_dark = srgb_to_linear(vec3(0.34));
		vec3 lith_vein = srgb_to_linear(vec3(0.46));
		float lith_bed_m = 2.5;
		float lith_basalt = 0.2;
		float lith_sandstone = 0.1;
		float lith_dry_rough = 0.68;
		if (w_rock > 0.01 || w_cobble > 0.01 || cliff_w > 0.01) {
			decode_lithology_palette(
				lith_id, lith_light, lith_dark, lith_vein,
				lith_bed_m, lith_basalt, lith_sandstone, lith_dry_rough
			);
		}

		// Geological bedding-plane tilt + cliff triplanar strata (strictly weight-guarded!)
		float bed_coord = 0.0;
		float bed_idx = 0.0;
		float bed_tone = 0.5;
		float major_bed_seam = 0.0;
		vec2 uv_x = vec2(v_world_pos.z, v_world_pos.y);
		vec2 uv_z = vec2(v_world_pos.x, v_world_pos.y);
		float h_cx = 0.5;
		float h_cz = 0.5;
		float strata_band = 0.5;
		float crevice_mask = 0.0;
		float fissure_mask = 0.0;
		float block_id = 0.5;

		if (w_rock > 0.01 || cliff_w > 0.01) {
			float bed_scale = clamp(lith_bed_m * (semantic_strata_scale_m / 2.6), 1.5, 5.0);
			float regional_dip = dot(v_world_pos.xz, vec2(0.024, 0.016));
			vec2 fault_uv = v_world_pos.xz * 0.0048 + vec2(9.1, -13.7);
			float fault_base = value_noise(fault_uv);
			float fault_n = fault_base;
			if (cam_dist < 65.0 && micro_detail_lod > 0.001) {
				float fault_oct2 = value_noise(fault_uv * 2.07 + vec2(17.3, 11.9));
				fault_n = mix(fault_base, fault_base * 0.6666667 + fault_oct2 * 0.3333333, micro_detail_lod);
			}
			float fault_noise = fault_n - 0.5;
			float fault_shift = (smoothstep(-0.07, 0.07, fault_noise) - 0.5) * 4.2 * semantic_fault_warp;
			float sed_wave = (cam_dist < 65.0 && micro_detail_lod > 0.001)
				? (value_noise(v_world_pos.xz * 0.038 + vec2(-5.2, 14.3)) - 0.5) * 1.25 * micro_detail_lod
				: 0.0;
			float geo_y = v_world_pos.y - regional_dip - fault_shift + sed_wave;
			bed_coord = geo_y / bed_scale;
			bed_idx = floor(bed_coord);
			float bed_frac = fract(bed_coord);
			bed_tone = hash21(vec2(bed_idx, float(lith_id) * 17.3 + 4.1));
			major_bed_seam = 1.0 - smoothstep(0.018, 0.095, min(bed_frac, 1.0 - bed_frac));

			uv_x = vec2(v_world_pos.z, geo_y * (2.6 / bed_scale));
			uv_z = vec2(v_world_pos.x, geo_y * (2.6 / bed_scale));

			if (cliff_w > 0.01) {
				float st_x = bed_tone;
				float cr_x = 0.0;
				float fi_x = 0.0;
				float id_x = 0.5;
				if (wx_proj > 0.01) {
					h_cx = eval_cliff_strata_height(uv_x, lith_basalt, lith_sandstone, eff_grid, cam_dist, st_x, cr_x, fi_x, id_x);
				}

				float st_z = bed_tone;
				float cr_z = 0.0;
				float fi_z = 0.0;
				float id_z = 0.5;
				if (wz_proj > 0.01) {
					h_cz = eval_cliff_strata_height(uv_z, lith_basalt, lith_sandstone, eff_grid, cam_dist, st_z, cr_z, fi_z, id_z);
				}

				float cliff_blend = smoothstep(0.01, 0.08, cliff_w);
				strata_band = mix(bed_tone, mix(st_x * wx_proj + st_z * wz_proj, bed_tone, 0.45), cliff_blend);
				crevice_mask = max((cr_x * wx_proj + cr_z * wz_proj) * cliff_blend, major_bed_seam * 0.85);
				fissure_mask = (fi_x * wx_proj + fi_z * wz_proj) * cliff_blend;
				block_id = mix(0.5, id_x * wx_proj + id_z * wz_proj, cliff_blend);
			} else {
				strata_band = bed_tone;
				crevice_mask = major_bed_seam * 0.85;
				fissure_mask = 0.0;
				block_id = 0.5;
			}
		}

		// Top-surface micro-voxel relief height & normal perturbation (guarded on vertical cliffs)
		float chamfer_shade = 1.0;
		float top_cavity_ao = 1.0;
		float top_micro = 0.5;
		float top_h_c = 0.5;
		float rock_and_cobble = clamp(w_rock + w_cobble + w_moss_duff * 0.45, 0.0, 1.0);
		if (tri_w4.y > 0.01 || w_grass > 0.01 || w_sand > 0.01 || w_snow > 0.01) {
			top_h_c = eval_top_relief_height(
				v_world_pos.xz, w_grass, w_sand, w_snow, rock_and_cobble, eff_grid, eff_step, cam_dist, grain_visibility,
				chamfer_shade, top_cavity_ao, top_micro
			);
			top_micro_for_rough = top_micro;
		}

		// Horizontal exposed-rock strata projection (guarded to rock pixels)
		float ledge_grain = 0.5;
		float tri_crevice = crevice_mask;
		float tri_fissure = fissure_mask;
		if (w_rock > 0.01 && tri_w4.y > 0.01) {
			if (cam_dist < 45.0) {
				ledge_grain = top_micro;
			}
			float ledge_crack = 0.0;
			if (cam_dist < 55.0) {
				float lc_lod = 1.0 - smoothstep(40.0, 55.0, cam_dist);
				float ledge_crack_n = abs(value_noise(v_world_pos.xz * 1.45 + vec2(bed_idx * 3.1, -bed_idx * 1.9)) - 0.5);
				ledge_crack = (1.0 - smoothstep(0.015, 0.068, ledge_crack_n)) * (0.45 + 0.55 * lith_basalt) * lc_lod;
			}
			tri_crevice = mix(crevice_mask, max(major_bed_seam * 0.72, ledge_crack * 0.85), tri_w4.y);
			tri_fissure = mix(fissure_mask, ledge_crack * lith_basalt * 0.75, tri_w4.y);
		}

		// Compute triplanar world normal perturbation (distance-gated strictly to cam_dist < 40.0 m!)
		float normal_aa = mix(strata_aa, cobble_aa, tri_w4.y);
		vec3 top_world_n = wn;
		if (tri_w4.y > 0.02 && detail_fade > 0.01 && cam_dist < 40.0 && normal_dist_lod > 0.001) {
			float eps = mix(0.042, 0.14, is_horizon_ring);
			float d1 = 0.0;
			float d2 = 0.0;
			float d3 = 0.0;
			float top_h_x = eval_top_relief_height(
				v_world_pos.xz + vec2(eps, 0.0), w_grass, w_sand, w_snow, rock_and_cobble, eff_grid, eff_step, cam_dist, grain_visibility, d1, d2, d3
			);
			float top_h_z = eval_top_relief_height(
				v_world_pos.xz + vec2(0.0, eps), w_grass, w_sand, w_snow, rock_and_cobble, eff_grid, eff_step, cam_dist, grain_visibility, d1, d2, d3
			);
			float dh_dx = (top_h_x - top_h_c) / eps;
			float dh_dz = (top_h_z - top_h_c) / eps;
			float top_bump = 0.055 * relief_strength * detail_fade * normal_dist_lod * mix(0.35, 1.0, normal_aa) * mix(1.0, 0.55, is_horizon_ring);
			top_world_n = normalize(wn + vec3(-dh_dx * top_bump, 0.0, -dh_dz * top_bump));
		}

		vec3 cliff_world_n = wn;
		if (cliff_w > 0.02 && detail_fade > 0.01 && cam_dist < 40.0 && normal_dist_lod > 0.001) {
			float ceps = mix(0.045, 0.16, is_horizon_ring);
			float s0 = 0.0;
			float c0 = 0.0;
			float f0 = 0.0;
			float i0 = 0.0;
			float cbump = 0.072 * relief_strength * detail_fade * normal_dist_lod * mix(0.40, 1.0, strata_aa) * mix(1.0, 0.60, is_horizon_ring);
			if (wx_proj >= wz_proj) {
				float hx_u = eval_cliff_strata_height(uv_x + vec2(ceps, 0.0), lith_basalt, lith_sandstone, eff_grid, cam_dist, s0, c0, f0, i0);
				float hx_v = eval_cliff_strata_height(uv_x + vec2(0.0, ceps), lith_basalt, lith_sandstone, eff_grid, cam_dist, s0, c0, f0, i0);
				float du = (hx_u - h_cx) / ceps;
				float dv = (hx_v - h_cx) / ceps;
				cliff_world_n = normalize(wn - vec3(0.0, dv * cbump, du * cbump));
			} else {
				float hz_u = eval_cliff_strata_height(uv_z + vec2(ceps, 0.0), lith_basalt, lith_sandstone, eff_grid, cam_dist, s0, c0, f0, i0);
				float hz_v = eval_cliff_strata_height(uv_z + vec2(0.0, ceps), lith_basalt, lith_sandstone, eff_grid, cam_dist, s0, c0, f0, i0);
				float du = (hz_u - h_cz) / ceps;
				float dv = (hz_v - h_cz) / ceps;
				cliff_world_n = normalize(wn - vec3(du * cbump, dv * cbump, 0.0));
			}
		}
		final_world_n = normalize(mix(cliff_world_n, top_world_n, tri_w4.y));

		// --- Material Layer 1: Linear Stratified Geological Rock (`w_rock`, strictly guarded > 0.01) ---
		vec3 rock_col = vec3(0.0);
		float eff_crevice = 0.0;
		float eff_fissure = 0.0;
		if (w_rock > 0.01) {
			rock_col = mix(lith_dark, lith_light, clamp(strata_band * 0.72 + macro_a * 0.28, 0.0, 1.0));
			float eff_strata_contrast = clamp(strata_contrast * v07_ground_strata_emphasis, 0.0, 1.5);
			float vein_band = smoothstep(0.38, 0.64, sin(bed_coord * 6.28318 + bed_tone * 4.0) * 0.5 + 0.5);
			rock_col = mix(rock_col, lith_vein, vein_band * clamp(eff_strata_contrast * 0.45, 0.0, 0.65));
			if (lith_id == 2 && cam_dist < 45.0) {
				float speck = (step(0.76, ledge_grain) * 0.09 - step(ledge_grain, 0.20) * 0.06) * micro_fade;
				rock_col = max(rock_col + vec3(speck), vec3(0.008));
			}
			if (lith_id == 6 && cam_dist < 45.0) {
				float scree_g = mix(0.5, eval_micro_voxel_grain(v_world_pos.xz + vec2(v_world_pos.y * 0.7), eff_grid * 0.85), 1.0 - smoothstep(35.0, 45.0, cam_dist));
				rock_col *= mix(0.80, 1.16, scree_g);
			}
			float rock_grain_mix = mix(mix(block_id, ledge_grain, tri_w4.y), gnd_voxel_grain, clamp(v07_ground_grain_strength * 0.55, 0.0, 0.55));
			rock_col *= mix(0.88, 1.12, rock_grain_mix);
			vec3 art_norm = clamp(art_tint / max(seed_linear_luma(art_tint), 0.06), vec3(0.72), vec3(1.28));
			rock_col *= mix(vec3(1.0), art_norm, 0.16);

			eff_crevice = tri_crevice * clamp(eff_strata_contrast, 0.0, 1.35) * detail_fade * mix(0.35, 1.0, strata_aa);
			eff_fissure = tri_fissure * detail_fade * mix(0.35, 1.0, strata_aa);
			rock_col = mix(rock_col, rock_col * 0.34, clamp(eff_crevice * 0.82, 0.0, 0.85));
			rock_col = mix(rock_col, srgb_to_linear(vec3(0.11, 0.12, 0.14)), clamp(eff_fissure * 0.68, 0.0, 0.78));
		}

		// --- Material Layer 2: Linear Cohesive Coastal/Highland Meadow Turf (`w_grass`, guarded > 0.01) ---
		float blade_cell = 0.5;
		vec3 grass_col = reg_foliage_lin;
		if (w_grass > 0.01) {
			if (cam_dist < 45.0) {
				blade_cell = mix(0.5, eval_micro_voxel_grain(v_world_pos.xz * 1.45, eff_grid), turf_visibility);
			}
			float drainage = mix(gnd_macro_wet, gnd_patch_moss, 0.44);
			float lush_patch = smoothstep(0.24, 0.80, mix(macro_b, drainage, 0.48));
			float dry_upland = max(smoothstep(0.22, 0.55, sem_macro_slope), 1.0 - smoothstep(0.25, 0.58, drainage))
				* (1.0 - max(sem_wetness, wetness_global) * 0.65);
			vec3 deep_meadow = mix(srgb_to_linear(vec3(0.19, 0.30, 0.15)), srgb_to_linear(vec3(0.25, 0.36, 0.18)), lush_patch);
			vec3 sunlit_meadow = mix(srgb_to_linear(vec3(0.32, 0.42, 0.22)), srgb_to_linear(vec3(0.43, 0.42, 0.24)), dry_upland);
			grass_col = mix(deep_meadow, sunlit_meadow, clamp(blade_cell * 0.72 + lush_patch * 0.28, 0.0, 1.0));
			vec3 craft_meadow = seed_gnd_eval_natural_meadow_craft(
				v_world_pos, wn, max(sem_wetness, wetness_global), cam_dist, reg_foliage_lin, regional_harmony_strength
			);
			grass_col = mix(grass_col, craft_meadow, 0.52);
			grass_col = mix(grass_col, reg_foliage_lin * mix(0.84, 1.16, blade_cell), clamp(regional_harmony_strength * 0.45, 0.0, 0.45));
			grass_col *= macro_mod * mix(vec3(1.0), vec3(1.24, 1.09, 0.90), dry_upland * v07_ground_macro_strength);
			// Thin soil shows warm earth through turf crevices
			float soil_peep_mask = (1.0 - smoothstep(0.14, 0.34, top_h_c)) * (0.18 + 0.40 * (1.0 - sem_soil_depth)) * detail_fade;
			grass_col = mix(grass_col, srgb_to_linear(vec3(0.28, 0.22, 0.16)), clamp(soil_peep_mask, 0.0, 0.60));
			// Restrained wildflowers capped strictly as small meadow accents (< 45 m)
			if (w_grass > 0.25 && micro_fade > 0.01 && cam_dist < 45.0 && wildflower_density > 0.01) {
				vec2 wf_cell = floor(v_world_pos.xz / max(eff_grid * 0.85, 0.125));
				float wf_roll = hash21(wf_cell + vec2(91.3, 47.1));
				float wf_cluster = smoothstep(0.52, 0.86, value_noise(v_world_pos.xz * 0.24 + vec2(12.0, -7.0)));
				float wf_thresh = mix(0.997, 0.974, clamp(wildflower_density * wf_cluster, 0.0, 1.0));
				float wf_mask = step(wf_thresh, wf_roll) * w_grass * turf_visibility * smoothstep(0.84, 0.96, wn.y) * (1.0 - smoothstep(0.28, 0.42, sem_macro_slope));
				if (wf_mask > 0.01) {
					float wf_hue = hash21(wf_cell + vec2(13.1, 107.7));
					vec3 petal_srgb = (wf_hue < 0.42)
						? vec3(0.88, 0.77, 0.32)
						: ((wf_hue < 0.78) ? vec3(0.90, 0.88, 0.79) : vec3(0.68, 0.58, 0.82));
					grass_col = mix(grass_col, srgb_to_linear(petal_srgb), wf_mask * 0.80);
				}
			}
		}

		// --- Material Layer 3: Linear Damp Earth, Forest Duff & Velvet Moss (`w_moss_duff`, guarded > 0.01) ---
		float moss_blend = 0.0;
		vec3 velvet_moss = reg_foliage_lin * 0.82;
		vec3 moss_duff_col = vec3(0.0);
		if (w_moss_duff > 0.01 || (sem_wetness > 0.35 && w_rock > 0.20)) {
			if (w_grass <= 0.01 && cam_dist < 45.0) {
				blade_cell = mix(0.5, eval_micro_voxel_grain(v_world_pos.xz * 1.45, eff_grid), turf_visibility);
			}
			moss_blend = clamp(smoothstep(0.25, 0.78, sem_wetness) * semantic_moss_strength, 0.0, 1.0);
			vec3 forest_duff = mix(srgb_to_linear(vec3(0.24, 0.20, 0.14)), srgb_to_linear(vec3(0.35, 0.29, 0.20)), top_micro * 0.65 + macro_b * 0.35);
			velvet_moss = mix(srgb_to_linear(vec3(0.16, 0.27, 0.14)), srgb_to_linear(vec3(0.27, 0.38, 0.18)), blade_cell * 0.60 + macro_a * 0.40);
			velvet_moss = mix(velvet_moss, reg_foliage_lin * 0.82, clamp(regional_harmony_strength * 0.40, 0.0, 0.40));
			moss_duff_col = mix(forest_duff, velvet_moss, moss_blend);
			if (sem_wetness > 0.35 && w_rock > 0.20) {
				float crevice_moss = clamp(eff_crevice * smoothstep(0.35, 0.85, sem_wetness) * semantic_moss_strength * 0.55, 0.0, 0.60);
				rock_col = mix(rock_col, velvet_moss * 0.80, crevice_moss);
			}
		}

		// --- Material Layer 4: Linear Alpine Snow, Coastal Sand, or Dressed Cobble (`w_special`) ---
		// ZERO N dot L baked into snow ALBEDO! Direct sun & cool sky shadows come from Forward+ lighting.
		float snow_sparkle_spec = 0.0;
		vec3 snow_col = srgb_to_linear(vec3(0.86, 0.89, 0.93));
		if (w_snow > 0.01) {
			vec3 snow_trough = srgb_to_linear(vec3(0.79, 0.84, 0.91));
			vec3 snow_crest = srgb_to_linear(vec3(0.92, 0.93, 0.95));
			snow_col = mix(snow_trough, snow_crest, smoothstep(0.20, 0.80, top_h_c));
			if (cam_dist < 45.0 && micro_fade > 0.01) {
				vec2 sp_cell = floor(v_world_pos.xz * 7.5);
				float sp_rnd = hash21(sp_cell + vec2(17.9, 63.4));
				float glint = smoothstep(0.92, 0.995, sp_rnd) * snow_sparkle_strength * day * micro_fade;
				snow_sparkle_spec = glint * w_snow;
			}
		}

		vec3 sand_col = srgb_to_linear(vec3(0.67, 0.60, 0.47));
		if (w_sand > 0.01) {
			float ripple_crest = smoothstep(0.30, 0.78, top_h_c);
			sand_col = mix(srgb_to_linear(vec3(0.56, 0.50, 0.39)), srgb_to_linear(vec3(0.73, 0.66, 0.52)), ripple_crest) * macro_mod;
			if (cam_dist < 45.0) {
				float quartz = smoothstep(0.84, 0.98, top_micro) * 0.05 * micro_fade;
				sand_col += vec3(quartz, quartz * 0.96, quartz * 0.88);
			}
		}

		vec3 cobble_col = reg_paving_lin;
		float cobble_mortar = 0.0;
		float cobble_wear = 0.0;
		float cobble_moss = 0.0;
		float cobble_metal = 0.0;
		float cobble_pat_rough = v07_ground_stone_roughness;
		float cobble_pat_spec = 0.48;
		float cobble_wet_boost = 0.0;
		float cobble_ao_penalty = 0.0;
		bool cobble_pat_active = false;
		if (w_cobble > 0.01) {
			float stone_v = 0.5;
			float stone_h = 0.8;
			float pat_accent = 0.0;
			float pat_secondary = 0.0;
			float pat_blend = clamp(v07_ground_pavement_pattern_blend, 0.0, 1.0);
			int road_pattern_id = seed_gnd_resolve_terrain_pattern_id(v_world_pos, lith_id, sem_wetness, sem_soil_depth);
			cobble_pat_active = (pat_blend > 0.005);

			if (cam_dist < 60.0) {
				float cob_dist_lod = 1.0 - smoothstep(52.0, 60.0, cam_dist);
				vec2 cob_uv_y = v_world_pos.xz;
				vec2 cob_uv_x = vec2(v_world_pos.z, v_world_pos.y);
				vec2 cob_uv_z = vec2(v_world_pos.x, v_world_pos.y);
				float my = 0.0;
				float vy = 0.5;
				float hy = 0.8;
				if (tri_w4.y > 0.01) {
					if (pat_blend >= 0.995) {
						seed_gnd_eval_road_pavement_pattern(
							cob_uv_y,
							road_pattern_id,
							cam_dist,
							v07_ground_pavement_scale,
							v07_ground_mortar_width,
							cobble_fw_max,
							cobble_aa,
							hy,
							my,
							vy,
							pat_accent,
							pat_secondary
						);
					} else if (pat_blend <= 0.005) {
						hy = eval_masonry_cobble_pattern(cob_uv_y, false, eff_grid, cobble_fw_max, cobble_aa, cam_dist, my, vy);
					} else {
						float hy_u = eval_masonry_cobble_pattern(cob_uv_y, false, eff_grid, cobble_fw_max, cobble_aa, cam_dist, my, vy);
						float hy_p = 0.8;
						float my_p = 0.0;
						float vy_p = 0.5;
						seed_gnd_eval_road_pavement_pattern(
							cob_uv_y,
							road_pattern_id,
							cam_dist,
							v07_ground_pavement_scale,
							v07_ground_mortar_width,
							cobble_fw_max,
							cobble_aa,
							hy_p,
							my_p,
							vy_p,
							pat_accent,
							pat_secondary
						);
						hy = mix(hy_u, hy_p, pat_blend);
						my = mix(my, my_p, pat_blend);
						vy = mix(vy, vy_p, pat_blend);
						pat_accent *= pat_blend;
						pat_secondary *= pat_blend;
					}
				}
				float mx = 0.0;
				float vx = 0.5;
				float hx = 0.8;
				if (tri_w4.x > 0.01) {
					hx = eval_masonry_cobble_pattern(cob_uv_x, true, eff_grid, cobble_fw_max, strata_aa, cam_dist, mx, vx);
				}
				float mz = 0.0;
				float vz = 0.5;
				float hz = 0.8;
				if (tri_w4.z > 0.01) {
					hz = eval_masonry_cobble_pattern(cob_uv_z, true, eff_grid, cobble_fw_max, strata_aa, cam_dist, mz, vz);
				}
				cobble_mortar = (my * tri_w4.y + mx * tri_w4.x + mz * tri_w4.z) * detail_fade * cob_dist_lod;
				stone_v = mix(cobble_pat_active ? macro_a : 0.5, vy * tri_w4.y + vx * tri_w4.x + vz * tri_w4.z, cob_dist_lod);
				stone_h = mix(0.8, hy * tri_w4.y + hx * tri_w4.x + hz * tri_w4.z, cob_dist_lod);

				// Finite-difference stone relief normal perturbation gated strictly to cam_dist < 40.0 m
				float relief_aa = cobble_aa * (1.0 - smoothstep(0.10, 0.32, cobble_fw_max / max(v07_ground_pavement_scale, 0.4)));
				if (tri_w4.y > 0.25 && detail_fade > 0.01 && w_cobble > 0.15 && cam_dist < 40.0 && normal_dist_lod * relief_aa > 0.001) {
					float ceps_c = mix(0.08, 0.032, cobble_aa);
					float dm = 0.0;
					float dv = 0.0;
					float da = 0.0;
					float ds = 0.0;
					float hy_x = hy;
					float hy_z = hy;
					if (pat_blend >= 0.995) {
						seed_gnd_eval_road_pavement_pattern(
							cob_uv_y + vec2(ceps_c, 0.0), road_pattern_id, cam_dist,
							v07_ground_pavement_scale, v07_ground_mortar_width, cobble_fw_max, cobble_aa,
							hy_x, dm, dv, da, ds
						);
						seed_gnd_eval_road_pavement_pattern(
							cob_uv_y + vec2(0.0, ceps_c), road_pattern_id, cam_dist,
							v07_ground_pavement_scale, v07_ground_mortar_width, cobble_fw_max, cobble_aa,
							hy_z, dm, dv, da, ds
						);
					} else {
						hy_x = eval_masonry_cobble_pattern(cob_uv_y + vec2(ceps_c, 0.0), false, eff_grid, cobble_fw_max, cobble_aa, cam_dist, dm, dv);
						hy_z = eval_masonry_cobble_pattern(cob_uv_y + vec2(0.0, ceps_c), false, eff_grid, cobble_fw_max, cobble_aa, cam_dist, dm, dv);
					}
					float cdx = (hy_x - hy) / ceps_c;
					float cdz = (hy_z - hy) / ceps_c;
					float cbump_c = 0.052 * relief_strength * v07_ground_stone_relief_scale * detail_fade * normal_dist_lod * relief_aa * w_cobble;
					final_world_n = normalize(final_world_n + vec3(-cdx * cbump_c, 0.0, -cdz * cbump_c));
				}
			}
			if (cobble_pat_active && cam_dist > 52.0) {
				// Preserve the quay and verge across the terrain cutoff. No extra noise.
				if (cam_dist >= 60.0) {
					stone_v = macro_a;
				}
				vec2 landmarks = seed_gnd_paving_landmarks(road_pattern_id, v_world_pos.xz,
					clamp(v07_ground_pavement_scale, 0.4, 2.5), macro_a);
				vec2 accents = mix(vec2(pat_accent, pat_secondary), landmarks * pat_blend, smoothstep(52.0, 60.0, cam_dist));
				pat_accent = accents.x;
				pat_secondary = accents.y;
			}

			// Unified mineral lithology + v0.7 Market style palette (A/B/C) + reusable 6-pattern PBR shading
			float style_w = clamp(v07_ground_style_blend, 0.0, 1.0);
			vec3 lith_mid = mix(lith_dark, lith_light, 0.62);
			vec3 dressed_stone = mix(art_tint, lith_mid, 0.35);
			dressed_stone = mix(dressed_stone, reg_paving_lin, clamp(regional_harmony_strength * 0.40, 0.0, 0.40));
			vec3 pat_seam_col = mix(dressed_stone * 0.42, v07_ground_mortar_tint, style_w * 0.78);

			if (cobble_pat_active && tri_w4.y > 0.20) {
				vec3 pat_albedo = dressed_stone;
				float p_rough = v07_ground_stone_roughness;
				float p_metal = 0.0;
				float p_spec = 0.48;
				float p_wet = 0.0;
				float p_ao = 0.0;
				seed_gnd_shade_road_pavement_pattern(
					road_pattern_id,
					dressed_stone,
					lith_mid,
					reg_paving_lin,
					reg_foliage_lin,
					stone_h,
					cobble_mortar,
					stone_v,
					pat_accent,
					pat_secondary,
					macro_a,
					gnd_voxel_grain,
					style_w,
					semantic_moss_strength,
					cobble_aa * detail_fade,
					pat_albedo,
					pat_seam_col,
					p_rough,
					p_metal,
					p_spec,
					p_wet,
					p_ao
				);
				float top_pat_w = pat_blend * smoothstep(0.20, 0.65, tri_w4.y);
				dressed_stone = mix(dressed_stone, pat_albedo, top_pat_w);
				cobble_pat_rough = mix(v07_ground_stone_roughness, p_rough, top_pat_w);
				cobble_pat_spec = mix(0.48, p_spec, top_pat_w);
				cobble_metal = p_metal * top_pat_w;
				cobble_wet_boost = p_wet * top_pat_w;
				cobble_ao_penalty = p_ao * top_pat_w;
			} else if (style_w > 0.005) {
				dressed_stone = mix(dressed_stone, mix(v07_ground_stone_tint, lith_mid, 0.24), style_w * 0.72);
				dressed_stone *= mix(0.88, 1.12, stone_v);
			}
			dressed_stone *= mix(0.92, 1.08, macro_a);
			if (cam_dist <= 45.0) {
				dressed_stone += (gnd_voxel_grain - 0.5) * 0.022 * v07_ground_grain_strength * micro_fade * cobble_aa;
			}

			// Astra Section 5.4 environmental GroundCover distribution masks (wear, moss, gravel, soil)
			float c_gravel = 0.0;
			float c_soil = 0.0;
			seed_gnd_eval_cover_masks(
				wn,
				max(sem_wetness, cobble_wet_boost),
				cobble_mortar,
				stone_h,
				gnd_patch_wear,
				gnd_patch_moss,
				gnd_patch_intrusion,
				gnd_macro_geo,
				cobble_wear,
				cobble_moss,
				c_gravel,
				c_soil
			);

			bool protect_pat = cobble_pat_active && tri_w4.y > 0.45
				&& (road_pattern_id == PATTERN_1_TRAVERTINE_BRASS_PLAZA
					|| road_pattern_id == PATTERN_3_HARBOR_TIMBER_QUAY
					|| road_pattern_id == PATTERN_4_RURAL_GRAVEL_STEPPING_STONES);

			cobble_col = dressed_stone;
			if (cobble_mortar > 0.005) {
				vec3 mortar_col = pat_seam_col;
				if (!protect_pat) {
					if (c_soil > 0.005) {
						mortar_col = mix(mortar_col, v07_ground_soil_tint, clamp(c_soil * 0.62, 0.0, 0.68));
					}
					if (c_gravel > 0.005) {
						mortar_col = mix(mortar_col, v07_ground_gravel_tint, clamp(c_gravel * 0.52, 0.0, 0.58));
					}
					if (cobble_moss > 0.005) {
						mortar_col = mix(mortar_col, v07_ground_moss_tint, clamp(cobble_moss * 0.78, 0.0, 0.80));
					}
				}
				cobble_col = mix(dressed_stone, mortar_col, clamp(cobble_mortar * 0.84, 0.0, 0.88) * (1.0 - cobble_metal * 0.85));
			}
			// Curb soil/gravel & moss intrusion creeping onto stone rims (Style C / weathered edges)
			float edge_intrude = clamp((1.0 - stone_h) * 0.65 + cobble_mortar * 0.55, 0.0, 1.0) * (1.0 - cobble_metal);
			if (!protect_pat && style_w > 0.005 && edge_intrude > 0.005) {
				if (c_soil > 0.005) {
					cobble_col = mix(cobble_col, v07_ground_soil_tint * mix(0.86, 1.12, gnd_voxel_grain), clamp(c_soil * edge_intrude * 0.50 * style_w, 0.0, 0.55));
				}
				if (c_gravel > 0.005) {
					cobble_col = mix(cobble_col, v07_ground_gravel_tint * mix(0.88, 1.14, gnd_voxel_grain), clamp(c_gravel * edge_intrude * 0.46 * style_w, 0.0, 0.50));
				}
				if (cobble_moss > 0.005) {
					cobble_col = mix(cobble_col, v07_ground_moss_tint * mix(0.85, 1.12, gnd_patch_moss), clamp(cobble_moss * edge_intrude * 0.48 * style_w, 0.0, 0.52));
				}
			}
			if (!protect_pat && style_w > 0.005) {
				seed_gnd_dress_stone_edges(stone_h, cobble_mortar, cobble_wear,
					max(max(sem_wetness, wetness_global), cobble_wet_boost),
					gnd_patch_intrusion, gnd_voxel_grain, style_w * (1.0 - cobble_metal),
					cobble_col, cobble_pat_rough);
			}
		}

		if (w_cobble > 0.01) {
			seed_gnd_apply_paving_weathering(gnd_macro_geo, gnd_patch_intrusion,
				shoulder * 1.6, cobble_wear, cobble_metal, cobble_col, cobble_pat_rough);
		}

		// Combine all linear semantic material layers cleanly (weights sum to 1.0)
		final_albedo = grass_col * w_grass
			+ rock_col * w_rock
			+ moss_duff_col * w_moss_duff
			+ snow_col * w_snow
			+ sand_col * w_sand
			+ cobble_col * w_cobble;

		// Subtle voxel-step edge chamfer on near top steps (AA-attenuated)
		float edge_weight = detail_fade * mix(0.35, 1.0, cobble_aa) * mix(1.0, 0.35, is_horizon_ring);
		final_albedo *= mix(1.0, chamfer_shade, 0.45 * edge_weight * tri_w4.y);

		// Stepped risers (`wn.y < ground_riser_normal_y_threshold`): blend sunlit triplanar root-loam /
		// strata earth instead of dark bank-moss stripes across gentle stepped meadows!
		if (wn.y < clamp(ground_riser_normal_y_threshold, 0.35, 0.80) && detail_fade > 0.01 && cam_dist < 85.0 && w_cobble < 0.50 && sem_macro_slope < 0.48 && v_world_pos.y > 2.0) {
			float riser_dist_lod = 1.0 - smoothstep(65.0, 85.0, cam_dist);
			float drip_noise = (cam_dist < 65.0 && micro_detail_lod > 0.001)
				? mix(0.5, value_noise(vec2(v_world_pos.x * 2.2 + v_world_pos.z * 2.2, floor(v_world_pos.y))), micro_detail_lod)
				: 0.5;
			vec3 warm_root_loam = mix(srgb_to_linear(vec3(0.47, 0.38, 0.27)), srgb_to_linear(vec3(0.58, 0.48, 0.35)), drip_noise);
			float gentle_riser_w = (1.0 - smoothstep(0.32, 0.48, sem_macro_slope)) * smoothstep(2.0, 5.5, v_world_pos.y) * (1.0 - w_cobble);
			final_albedo = mix(final_albedo, warm_root_loam, clamp(gentle_riser_w * 0.58 * riser_dist_lod, 0.0, 0.58));
			if (cam_dist < 65.0 && micro_detail_lod > 0.001) {
				float step_phase = fract(v_world_pos.y / max(eff_step, 0.5));
				float dist_below_lip = 1.0 - step_phase;
				float lip_reach = 0.08 + drip_noise * 0.10;
				float lip_fringe = (1.0 - smoothstep(0.0, lip_reach, dist_below_lip)) * gentle_riser_w * overhang_lip_shadow * detail_fade * strata_aa * (1.0 - tri_w4.y) * micro_detail_lod;
				final_albedo = mix(final_albedo, mix(grass_col, warm_root_loam, 0.35), clamp(lip_fringe * 0.48, 0.0, 0.48));
			}
		}

		// Macro world-space geological breakup (> 50 m) + regional value harmony
		final_albedo *= geo_macro_breakup;
		final_albedo = seed_regional_apply_value_harmony(final_albedo, regional_style_preset, regional_harmony_strength * 0.60);

		// v0.6/v0.7 Calibrated dry PBR roughness & specular per semantic layer (ZERO dead matte 0.94 clay!)
		vec2 pbr_grass = seed_calibrate_foliage_pbr(0.75, top_micro, 0.0);
		vec2 pbr_rock = seed_calibrate_stone_pbr(lith_dry_rough + eff_crevice * 0.05, top_micro, 0.0);
		vec2 pbr_moss = seed_calibrate_foliage_pbr(mix(0.78, 0.72, moss_blend), top_micro, 0.0);
		float cobble_base_r = mix(cobble_pat_rough, cobble_pat_rough - 0.08, cobble_wear * 0.65 * (1.0 - cobble_metal))
			+ cobble_mortar * 0.07 * (1.0 - cobble_metal) + cobble_moss * 0.05 * (1.0 - cobble_metal);
		vec2 pbr_cobble = cobble_pat_active
			? vec2(clamp(cobble_base_r, 0.25, 0.82), cobble_pat_spec)
			: seed_calibrate_stone_pbr(cobble_base_r, gnd_voxel_grain, 0.0);

		final_rough = pbr_grass.x * w_grass
			+ pbr_rock.x * w_rock
			+ pbr_moss.x * w_moss_duff
			+ 0.56 * w_snow
			+ 0.76 * w_sand
			+ pbr_cobble.x * w_cobble;
		final_metal = cobble_metal * w_cobble;
		final_spec = pbr_grass.y * w_grass
			+ pbr_rock.y * w_rock
			+ pbr_moss.y * w_moss_duff
			+ (0.58 + snow_sparkle_spec * 0.35) * w_snow
			+ 0.40 * w_sand
			+ mix(pbr_cobble.y, 0.62, cobble_wear * 0.40 * (1.0 - cobble_metal)) * w_cobble;

		// Unified v0.7 canal/shore wetness gradient darkening & specular sheen response
		float eff_wet = 0.0;
		float wet_albedo_scale = 1.0;
		float wet_rough_out = final_rough;
		float wet_spec_out = final_spec;
		float wet_cc = 0.0;
		float wet_cc_r = 0.18;
		float eff_waterline = v07_ground_waterline_y_m;
		float eff_wet_band = max(v07_ground_wet_band_height_m, wet_shore_height_m);
		seed_gnd_eval_wetness_response(
			v_world_pos,
			wn,
			max(sem_wetness, cobble_wet_boost * w_cobble),
			wetness_global,
			eff_waterline,
			eff_wet_band,
			w_sand + w_rock * 0.66 + w_cobble * 0.65,
			gnd_macro_wet,
			gnd_patch_moss,
			final_rough,
			final_spec,
			gnd_voxel_grain,
			eff_wet,
			wet_albedo_scale,
			wet_rough_out,
			wet_spec_out,
			wet_cc,
			wet_cc_r
		);
		eff_wet *= (1.0 - w_snow * 0.85);
		if (eff_wet > 0.01) {
			float wet_w = (1.0 - w_snow * 0.85) * (1.0 - final_metal * 0.65);
			final_albedo *= mix(1.0, wet_albedo_scale, wet_w);
			final_rough = mix(final_rough, wet_rough_out, wet_w);
			final_spec = mix(final_spec, wet_spec_out, wet_w);
			final_clearcoat = wet_cc * wet_w;
			final_clearcoat_rough = wet_cc_r;
		}

		// Strictly separate single-pass contact + cavity AO (NEVER multiplied into ALBEDO!)
		float underside_ao = mix(1.0, 0.72, 1.0 - smoothstep(-0.75, -0.15, wn.y));
		float proc_cliff_ao = seed_gnd_eval_separate_proc_ao(max(eff_crevice, cobble_mortar * 0.75), eff_fissure, 1.0, underside_ao);
		float proc_top_ao = seed_gnd_eval_separate_proc_ao(cobble_mortar * 0.82, cobble_ao_penalty * w_cobble, mix(1.0, top_cavity_ao, edge_weight), underside_ao);
		float proc_ao = mix(proc_cliff_ao, proc_top_ao, tri_w4.y);
		float eff_ao_str = clamp(min(semantic_contact_ao_strength, v07_ground_ao_strength), 0.0, 1.0);
		vec2 ao_cal = seed_calibrate_single_pass_ao(baked_ao, proc_ao, eff_ao_str);
		final_ao = ao_cal.x;
		final_ao_light_affect = min(ao_cal.y, v07_ground_ao_light_affect);
	} else {
		// =====================================================================
		// LEGACY v0.4 BACKWARD-COMPATIBLE LINEAR PATH (Meshes without CUSTOM0/1)
		// Heuristics classify on raw sRGB vertex color, then linearize via srgb_to_linear!
		// =====================================================================
		vec3 base_col_srgb = v_vert_color.rgb;
		if (dot(base_col_srgb, vec3(1.0)) < 0.005) {
			base_col_srgb = vec3(0.42, 0.48, 0.38);
		}

		float luma = dot(base_col_srgb, vec3(0.299, 0.587, 0.114));
		float max_c = max(base_col_srgb.r, max(base_col_srgb.g, base_col_srgb.b));
		float min_c = min(base_col_srgb.r, min(base_col_srgb.g, base_col_srgb.b));
		float sat = (max_c > 0.001) ? ((max_c - min_c) / max_c) : 0.0;

		float snow_w = clamp(
			smoothstep(126.0, 156.0, v_world_pos.y) * 0.85
			+ smoothstep(0.64, 0.82, luma) * (1.0 - smoothstep(0.10, 0.28, sat)) * smoothstep(55.0, 125.0, v_world_pos.y),
			0.0, 1.0
		);
		float green_excess = base_col_srgb.g - max(base_col_srgb.r * 0.94, base_col_srgb.b * 1.04);
		float grass_w = clamp(smoothstep(-0.01, 0.10, green_excess) * (1.0 - snow_w) * smoothstep(0.4, 2.4, v_world_pos.y), 0.0, 1.0);
		float warm_sand = clamp(
			smoothstep(0.44, 0.68, base_col_srgb.r)
			* smoothstep(0.06, 0.22, base_col_srgb.r - base_col_srgb.b)
			* (1.0 - smoothstep(0.14, 0.32, base_col_srgb.r - base_col_srgb.g))
			* (1.0 - smoothstep(2.2, 6.2, v_world_pos.y))
			* smoothstep(-1.2, 0.4, v_world_pos.y),
			0.0, 1.0
		);
		float canyon_w = clamp(
			smoothstep(0.10, 0.28, base_col_srgb.r - base_col_srgb.g)
			* smoothstep(0.18, 0.42, base_col_srgb.r - base_col_srgb.b),
			0.0, 1.0
		);
		float basalt_w = clamp(
			(1.0 - smoothstep(0.22, 0.42, luma)) * (1.0 - smoothstep(0.14, 0.32, sat)),
			0.0, 1.0
		);
		float rock_w = clamp(1.0 - clamp(grass_w + warm_sand + snow_w, 0.0, 1.0), 0.0, 1.0);
		surface_porosity = clamp(grass_w + warm_sand * 0.70, 0.0, 1.0);

		// Convert legacy vertex color strictly to linear space
		vec3 base_col = srgb_to_linear(base_col_srgb);

		float top_mask = smoothstep(0.56, 0.74, wn.y);
		float cliff_mask = 1.0 - top_mask;

		// 1. Top faces (strictly guarded by top_mask > 0.01)
		float chamfer_shade = 1.0;
		float top_cavity_ao = 1.0;
		float top_micro = 0.5;
		float top_h_c = 0.5;
		vec3 top_world_n = wn;
		vec3 top_albedo = base_col * macro_mod;
		float snow_sparkle_spec = 0.0;
		float edge_weight = detail_fade * mix(0.35, 1.0, cobble_aa) * mix(1.0, 0.35, is_horizon_ring);

		if (top_mask > 0.01) {
			top_h_c = eval_top_relief_height(
				v_world_pos.xz, grass_w, warm_sand, snow_w, rock_w, eff_grid, eff_step, cam_dist, grain_visibility,
				chamfer_shade, top_cavity_ao, top_micro
			);
			top_micro_for_rough = top_micro;

			if (top_mask > 0.02 && detail_fade > 0.01 && cam_dist < 40.0 && normal_dist_lod > 0.001) {
				float eps = mix(0.042, 0.14, is_horizon_ring);
				float d1 = 0.0;
				float d2 = 0.0;
				float d3 = 0.0;
				float top_h_x = eval_top_relief_height(
					v_world_pos.xz + vec2(eps, 0.0), grass_w, warm_sand, snow_w, rock_w, eff_grid, eff_step, cam_dist, grain_visibility, d1, d2, d3
				);
				float top_h_z = eval_top_relief_height(
					v_world_pos.xz + vec2(0.0, eps), grass_w, warm_sand, snow_w, rock_w, eff_grid, eff_step, cam_dist, grain_visibility, d1, d2, d3
				);
				float dh_dx = (top_h_x - top_h_c) / eps;
				float dh_dz = (top_h_z - top_h_c) / eps;
				float top_bump = 0.052 * relief_strength * detail_fade * normal_dist_lod * mix(0.35, 1.0, cobble_aa) * mix(1.0, 0.55, is_horizon_ring);
				top_world_n = normalize(wn + vec3(-dh_dx * top_bump, 0.0, -dh_dz * top_bump));
			}

			if (grass_w > 0.01) {
				float blade_cell = (cam_dist < 45.0)
					? mix(0.5, eval_micro_voxel_grain(v_world_pos.xz * 1.45, eff_grid), turf_visibility)
					: 0.5;
				float lush_patch = smoothstep(0.28, 0.78, macro_b);
				vec3 deep_turf = top_albedo * vec3(0.76, 0.86, 0.74);
				vec3 sunlit_blade = top_albedo * vec3(1.14, 1.16, 0.90);
				vec3 soil_peep = srgb_to_linear(vec3(0.27, 0.22, 0.16));
				vec3 turf_col = mix(deep_turf, sunlit_blade, clamp(blade_cell * 0.78 + lush_patch * 0.26, 0.0, 1.0));
				vec3 leg_craft_meadow = seed_gnd_eval_natural_meadow_craft(
					v_world_pos, wn, wetness_global, cam_dist, reg_foliage_lin, regional_harmony_strength
				);
				turf_col = mix(turf_col, leg_craft_meadow, 0.45);
				turf_col = mix(turf_col, reg_foliage_lin * mix(0.85, 1.15, blade_cell), clamp(regional_harmony_strength * 0.45, 0.0, 0.45));
				float soil_mask = (1.0 - smoothstep(0.14, 0.34, top_h_c)) * 0.28 * detail_fade;
				turf_col = mix(turf_col, soil_peep, soil_mask);

				if (micro_fade > 0.01 && cam_dist < 45.0 && wildflower_density > 0.01) {
					vec2 wf_cell = floor(v_world_pos.xz / max(eff_grid * 0.85, 0.125));
					float wf_roll = hash21(wf_cell + vec2(91.3, 47.1));
					float wf_cluster = smoothstep(0.52, 0.86, value_noise(v_world_pos.xz * 0.24 + vec2(12.0, -7.0)));
					float wf_thresh = mix(0.997, 0.974, clamp(wildflower_density * wf_cluster, 0.0, 1.0));
					float wf_mask = step(wf_thresh, wf_roll) * grass_w * turf_visibility * smoothstep(0.84, 0.96, wn.y);
					if (wf_mask > 0.01) {
						float wf_hue = hash21(wf_cell + vec2(13.1, 107.7));
						vec3 petal_srgb = (wf_hue < 0.42)
							? vec3(0.88, 0.77, 0.32)
							: ((wf_hue < 0.78) ? vec3(0.90, 0.88, 0.79) : vec3(0.68, 0.58, 0.82));
						turf_col = mix(turf_col, srgb_to_linear(petal_srgb), wf_mask * 0.82);
					}
				}
				top_albedo = mix(top_albedo, turf_col, grass_w * clamp(turf_speckle_strength, 0.0, 1.0));
			}

			if (warm_sand > 0.01) {
				float ripple_crest = smoothstep(0.32, 0.78, top_h_c);
				vec3 sand_trough = top_albedo * vec3(0.84, 0.80, 0.75);
				vec3 sand_crest = top_albedo * vec3(1.10, 1.08, 1.02);
				vec3 sand_col = mix(sand_trough, sand_crest, ripple_crest);
				if (cam_dist < 45.0) {
					float quartz = smoothstep(0.84, 0.98, top_micro) * 0.05 * micro_fade;
					sand_col += vec3(quartz, quartz * 0.96, quartz * 0.88);
				}
				top_albedo = mix(top_albedo, sand_col, warm_sand);
			}

			if (snow_w > 0.01) {
				vec3 snow_trough = srgb_to_linear(vec3(0.79, 0.84, 0.91));
				vec3 snow_lit = srgb_to_linear(vec3(0.92, 0.94, 0.96));
				vec3 snow_col = mix(snow_trough, snow_lit, smoothstep(0.22, 0.78, top_h_c));
				if (cam_dist < 45.0 && micro_fade > 0.01) {
					vec2 sp_cell = floor(v_world_pos.xz * 7.5);
					float sp_rnd = hash21(sp_cell + vec2(17.9, 63.4));
					float glint = smoothstep(0.92, 0.995, sp_rnd) * snow_sparkle_strength * day * micro_fade;
					snow_sparkle_spec = glint * snow_w;
				}
				top_albedo = mix(top_albedo, snow_col, snow_w * 0.78);
			}

			if (rock_w > 0.01) {
				float rock_var = mix(0.86, 1.12, top_micro);
				top_albedo = mix(top_albedo, top_albedo * rock_var, rock_w * 0.72 * detail_fade);
			}

			top_albedo *= mix(1.0, chamfer_shade, 0.50 * edge_weight);
			if (cam_dist <= 45.0) {
				top_albedo += (top_micro - 0.5) * 0.025 * micro_fade;
			}
		}

		// 2. Steep / vertical cliff faces (strictly guarded by cliff_mask > 0.01!)
		vec3 cliff_world_n = wn;
		vec3 cliff_albedo = base_col;
		float eff_crevice = 0.0;
		float cliff_ao = 1.0;

		if (cliff_mask > 0.01) {
			vec3 abs_wn_leg = abs(wn);
			vec3 abs_wn_leg2 = abs_wn_leg * abs_wn_leg;
			vec3 tri_w = abs_wn_leg2 * abs_wn_leg2;
			float horiz_sum = max(tri_w.x + tri_w.z, 0.0001);
			float wx_proj = tri_w.x / horiz_sum;
			float wz_proj = tri_w.z / horiz_sum;

			vec2 uv_x = vec2(v_world_pos.z, v_world_pos.y);
			vec2 uv_z = vec2(v_world_pos.x, v_world_pos.y);

			float st_x = 0.5;
			float cr_x = 0.0;
			float fi_x = 0.0;
			float id_x = 0.5;
			float h_cx = 0.5;
			if (wx_proj > 0.01) {
				h_cx = eval_cliff_strata_height(uv_x, basalt_w, canyon_w, eff_grid, cam_dist, st_x, cr_x, fi_x, id_x);
			}

			float st_z = 0.5;
			float cr_z = 0.0;
			float fi_z = 0.0;
			float id_z = 0.5;
			float h_cz = 0.5;
			if (wz_proj > 0.01) {
				h_cz = eval_cliff_strata_height(uv_z, basalt_w, canyon_w, eff_grid, cam_dist, st_z, cr_z, fi_z, id_z);
			}

			float strata_band = st_x * wx_proj + st_z * wz_proj;
			float crevice_mask = cr_x * wx_proj + cr_z * wz_proj;
			float fissure_mask = fi_x * wx_proj + fi_z * wz_proj;
			float block_id = id_x * wx_proj + id_z * wz_proj;

			if (cliff_mask > 0.02 && detail_fade > 0.01 && cam_dist < 40.0 && normal_dist_lod > 0.001) {
				float ceps = mix(0.045, 0.16, is_horizon_ring);
				float s0 = 0.0;
				float c0 = 0.0;
				float f0 = 0.0;
				float i0 = 0.0;
				float cbump = 0.068 * relief_strength * detail_fade * normal_dist_lod * mix(0.40, 1.0, strata_aa) * mix(1.0, 0.60, is_horizon_ring);
				if (wx_proj >= wz_proj) {
					float hx_u = eval_cliff_strata_height(uv_x + vec2(ceps, 0.0), basalt_w, canyon_w, eff_grid, cam_dist, s0, c0, f0, i0);
					float hx_v = eval_cliff_strata_height(uv_x + vec2(0.0, ceps), basalt_w, canyon_w, eff_grid, cam_dist, s0, c0, f0, i0);
					float du = (hx_u - h_cx) / ceps;
					float dv = (hx_v - h_cx) / ceps;
					cliff_world_n = normalize(wn - vec3(0.0, dv * cbump, du * cbump));
				} else {
					float hz_u = eval_cliff_strata_height(uv_z + vec2(ceps, 0.0), basalt_w, canyon_w, eff_grid, cam_dist, s0, c0, f0, i0);
					float hz_v = eval_cliff_strata_height(uv_z + vec2(0.0, ceps), basalt_w, canyon_w, eff_grid, cam_dist, s0, c0, f0, i0);
					float du = (hz_u - h_cz) / ceps;
					float dv = (hz_v - h_cz) / ceps;
					cliff_world_n = normalize(wn - vec3(du * cbump, dv * cbump, 0.0));
				}
			}

			vec3 strata_warm = mix(srgb_to_linear(vec3(0.56, 0.49, 0.41)), srgb_to_linear(vec3(0.73, 0.44, 0.25)), canyon_w);
			vec3 strata_cool = mix(srgb_to_linear(vec3(0.38, 0.40, 0.42)), srgb_to_linear(vec3(0.24, 0.26, 0.30)), basalt_w);
			vec3 strata_tint = mix(strata_cool, strata_warm, strata_band);
			cliff_albedo = mix(base_col, base_col * 0.52 + strata_tint * 0.56, clamp(0.45 + strata_contrast * 0.38, 0.0, 0.88));
			cliff_albedo = mix(cliff_albedo, seed_regional_cliff_tint_linear(regional_style_preset), clamp(regional_harmony_strength * 0.35, 0.0, 0.35));
			cliff_albedo *= mix(0.86, 1.12, block_id) * mix(0.92, 1.08, macro_a);

			eff_crevice = crevice_mask * clamp(strata_contrast, 0.0, 1.2) * detail_fade * mix(0.35, 1.0, strata_aa);
			float eff_fissure = fissure_mask * detail_fade * mix(0.35, 1.0, strata_aa);
			vec3 crevice_col = cliff_albedo * 0.36;
			vec3 fissure_col = srgb_to_linear(vec3(0.11, 0.12, 0.14));
			cliff_albedo = mix(cliff_albedo, crevice_col, clamp(eff_crevice * 0.80, 0.0, 0.84));
			cliff_albedo = mix(cliff_albedo, fissure_col, clamp(eff_fissure * 0.68, 0.0, 0.78));

			float lip_shadow_band = 0.0;
			if (detail_fade > 0.01 && cam_dist < 65.0 && micro_detail_lod > 0.001 && overhang_lip_shadow > 0.005) {
				float lip_dist_lod = micro_detail_lod;
				float step_phase = fract(v_world_pos.y / max(eff_step, 0.5));
				float drip_noise = value_noise(vec2(v_world_pos.x * 2.2 + v_world_pos.z * 2.2, floor(v_world_pos.y)));
				float dist_below_lip = 1.0 - step_phase;
				float lip_turf_reach = 0.11 + drip_noise * 0.16;
				float is_vegetated_elev = smoothstep(1.8, 5.0, v_world_pos.y) * (1.0 - smoothstep(118.0, 148.0, v_world_pos.y)) * (1.0 - canyon_w * 0.75);
				float lip_fringe = (1.0 - smoothstep(0.0, lip_turf_reach, dist_below_lip)) * is_vegetated_elev * overhang_lip_shadow * detail_fade * strata_aa * lip_dist_lod;
				lip_shadow_band = smoothstep(lip_turf_reach * 0.45, lip_turf_reach + 0.06, dist_below_lip)
					* (1.0 - smoothstep(lip_turf_reach + 0.06, lip_turf_reach + 0.30, dist_below_lip))
					* overhang_lip_shadow * detail_fade * strata_aa * lip_dist_lod;

				vec3 overhang_moss_col = mix(srgb_to_linear(vec3(0.21, 0.34, 0.17)), srgb_to_linear(vec3(0.30, 0.44, 0.21)), drip_noise);
				if (snow_w > 0.35) {
					overhang_moss_col = srgb_to_linear(vec3(0.86, 0.90, 0.94));
					lip_fringe = (1.0 - smoothstep(0.0, 0.16 + drip_noise * 0.14, dist_below_lip)) * snow_w * overhang_lip_shadow * detail_fade * strata_aa * lip_dist_lod;
				}
				cliff_albedo = mix(cliff_albedo, overhang_moss_col, clamp(lip_fringe * 0.80, 0.0, 0.84));
			}

			cliff_ao = clamp(1.0 - eff_crevice * 0.40 - eff_fissure * 0.34 - lip_shadow_band * 0.28, 0.34, 1.0);
		}

		final_albedo = mix(cliff_albedo, top_albedo, top_mask) * geo_macro_breakup;
		final_albedo = seed_regional_apply_value_harmony(final_albedo, regional_style_preset, regional_harmony_strength * 0.60);
		final_world_n = normalize(mix(cliff_world_n, top_world_n, top_mask));

		// Single-pass AO (ZERO duplicate AO in ALBEDO)
		float legacy_proc_ao = mix(cliff_ao, mix(1.0, top_cavity_ao, edge_weight), top_mask);
		vec2 legacy_ao_cal = seed_calibrate_single_pass_ao(1.0, legacy_proc_ao, min(0.85, v07_ground_ao_strength));
		final_ao = legacy_ao_cal.x;
		final_ao_light_affect = min(legacy_ao_cal.y, v07_ground_ao_light_affect);

		vec2 pbr_top_rock = seed_calibrate_stone_pbr(0.68, top_micro, 0.0);
		vec2 pbr_top_grass = seed_calibrate_foliage_pbr(0.75, top_micro, 0.0);
		float top_rough = mix(pbr_top_rock.x, pbr_top_grass.x, grass_w);
		top_rough = mix(top_rough, 0.76, warm_sand);
		top_rough = mix(top_rough, 0.56, snow_w);
		vec2 pbr_cliff = seed_calibrate_stone_pbr(mix(0.70, 0.62, basalt_w) + eff_crevice * 0.05, top_micro, 0.0);
		final_rough = mix(pbr_cliff.x, top_rough, top_mask);
		final_spec = mix(pbr_cliff.y, mix(pbr_top_rock.y, pbr_top_grass.y, grass_w), top_mask);
		final_spec = mix(final_spec, 0.58, snow_w * top_mask) + snow_sparkle_spec * 0.35;

		float leg_wet = 0.0;
		float leg_wet_alb = 1.0;
		float leg_wet_r = final_rough;
		float leg_wet_s = final_spec;
		float leg_cc = 0.0;
		float leg_cc_r = 0.18;
		seed_gnd_eval_wetness_response(
			v_world_pos,
			wn,
			0.0,
			wetness_global,
			v07_ground_waterline_y_m,
			max(v07_ground_wet_band_height_m, wet_shore_height_m),
			warm_sand + rock_w * 0.66,
			gnd_macro_wet,
			gnd_patch_moss,
			final_rough,
			final_spec,
			gnd_voxel_grain,
			leg_wet,
			leg_wet_alb,
			leg_wet_r,
			leg_wet_s,
			leg_cc,
			leg_cc_r
		);
		if (leg_wet > 0.01) {
			final_albedo *= leg_wet_alb;
			final_rough = leg_wet_r;
			final_spec = leg_wet_s;
			final_clearcoat = leg_cc;
			final_clearcoat_rough = leg_cc_r;
		}
	}
	}

	if (!surface_array_done) {
		if (cam_dist < 242.0) {
			float landform = seed_reg_terrain_landform(v_world_pos, wn, cam_dist);
			if (cam_dist < 66.0 && micro_detail_lod > 0.001) {
				float relief_depth = mix(0.18, 0.055, surface_porosity) * relief_strength;
				vec3 landform_normal = seed_reg_relief_normal(v_world_pos, wn, landform * relief_depth);
				final_world_n = normalize(final_world_n + (landform_normal - wn) * micro_detail_lod);
			}
			final_albedo *= 1.0 + landform * mix(0.52, 0.38, surface_porosity);
		}
		seed_gnd_limit_porous_sheen(surface_porosity, final_rough, final_spec, final_clearcoat);
		if (alpha1_gentle_veg_riser_w > 0.01) {
			vec3 gentle_bevel_n = normalize(mix(wn, normalize(wn * 0.34 + vec3(0.0, 0.94, 0.0)), 0.82));
			final_world_n = normalize(mix(final_world_n, gentle_bevel_n, alpha1_gentle_veg_riser_w * 0.85));
			final_ao = max(final_ao, mix(0.86, 0.94, alpha1_gentle_veg_riser_w));
		}
		int proc_kit = (surface_porosity > 0.55) ? SEED_SA_KIT_NATURAL_MEADOW : SEED_SA_KIT_NATURAL_ROCK;
		int proc_lith = semantic_active ? clamp(int(floor(clamp(v_custom0.x, 0.0, 1.0) * 7.0 + 0.5)), 0, 7) : 0;
		float proc_wet = semantic_active ? clamp(v_custom0.y, 0.0, 1.0) : wetness_global;
		float proc_slope = semantic_active ? clamp(v_custom0.z, 0.0, 1.0) : 0.0;
		float proc_soil = semantic_active ? clamp(v_custom0.w, 0.0, 1.0) : 0.5;
		float proc_spec_w = semantic_active ? clamp(v_custom1.w, 0.0, 1.0) : 0.0;
		alpha1_eval_stochastic_biome_breakup(
			v_world_pos, wn, proc_kit, proc_kit, 0.0, proc_lith, proc_wet,
			cam_dist, micro_detail_lod, final_albedo, final_world_n, final_rough, final_spec,
			final_clearcoat, final_ao
		);
		float proc_fold = value_noise(v_world_pos.xz * 0.028 + vec2(v_world_pos.y * 0.019, -v_world_pos.y * 0.015) + vec2(13.7, -21.4));
		epsilon1_eval_multibiome_ground_and_snow(
			v_world_pos, wn, proc_kit, proc_kit, 0.0, proc_lith,
			proc_slope, proc_soil, proc_spec_w, proc_wet,
			true, geo_macro_breakup, cam_dist, micro_detail_lod, proc_fold,
			final_albedo, final_world_n, final_rough, final_spec,
			final_clearcoat, final_clearcoat_rough, final_ao
		);
	}

	// V5-13 Dedicated 16-layer geological strata / retaining wall facade array on steep terrain cliffs
	if (use_facade_array && (facade_apply_to_all_faces || (wn.y < 0.72 && (!use_surface_array || sa_resolved_zone_id == SEED_SA_ZONE_NATURAL)))) {
		float cliff_fa_w = facade_apply_to_all_faces
			? clamp(facade_cliff_blend, 0.0, 1.0)
			: ((1.0 - smoothstep(0.42, 0.72, wn.y)) * clamp(facade_cliff_blend, 0.0, 1.0) * (1.0 - alpha1_gentle_veg_riser_w) * (1.0 - alpha1_steep_rock_w * 0.82));
		if (cliff_fa_w > 0.01) {
			int fa_lith_id = v07_ground_use_substrate_override
				? clamp(v07_ground_substrate_id, 0, 7)
				: clamp(int(floor(clamp(v_custom0.x, 0.0, 1.0) * 7.0 + 0.5)), 0, 7);
			int fa_layer = facade_apply_to_all_faces
				? facade_primary_layer
				: seed_fa_select_terrain_cliff_layer(fa_lith_id, v_world_pos.y, alpine_snowline_m);
			int fa_coord = facade_apply_to_all_faces ? facade_coord_mode : SEED_FA_PROJ_WALL_TRIPLANAR;
			float fa_ao_str = clamp(min(semantic_contact_ao_strength, v07_ground_ao_strength), 0.0, 1.0);
			SeedFacadeSurfaceResult fa_res = seed_fa_evaluate_facade(
				v_local_pos,
				v_local_normal,
				v_world_pos,
				wn,
				v_axis_x,
				v_axis_y,
				v_axis_z,
				cam_dist,
				fa_layer,
				fa_coord,
				final_albedo,
				wetness_global,
				geo_macro_breakup,
				regional_style_preset,
				regional_harmony_strength,
				fa_ao_str,
				v07_ground_ao_light_affect
			);
			final_albedo = mix(final_albedo, fa_res.albedo, cliff_fa_w);
			final_world_n = normalize(mix(final_world_n, fa_res.world_normal, cliff_fa_w));
			final_rough = mix(final_rough, fa_res.roughness, cliff_fa_w);
			final_spec = mix(final_spec, fa_res.specular, cliff_fa_w);
			final_ao = mix(final_ao, fa_res.ao, cliff_fa_w);
			final_ao_light_affect = min(mix(final_ao_light_affect, fa_res.ao_light_affect, cliff_fa_w), 0.24);
			final_clearcoat = mix(final_clearcoat, fa_res.clearcoat, cliff_fa_w);
			final_clearcoat_rough = mix(final_clearcoat_rough, fa_res.clearcoat_roughness, cliff_fa_w);
		}
	}

	// Wave 1A Sub-Biome floor coupling: shift sunlit turf into leaf-litter/pine-needle duff + damp moss under canopies
	if (u_canopy_density > 0.001 || u_ground_duff_strength > 0.001 || length(u_sub_biome_tint - vec3(1.0)) > 0.002) {
		float sb_floor_w = smoothstep(0.55, 0.85, wn.y);
		if (sb_floor_w > 0.001) {
			float sb_patch = 0.5;
			float sb_moss_n = 0.5;
			if (cam_dist < 65.0 && micro_detail_lod > 0.001) {
				sb_patch = mix(0.5, fbm2_fast(v_world_pos.xz * 0.19 + vec2(11.3, -7.7)), micro_detail_lod);
				sb_moss_n = mix(0.5, value_noise(v_world_pos.xz * 0.31 + vec2(-19.1, 23.4)), micro_detail_lod);
			}
			float sb_duff_drive = clamp(max(u_ground_duff_strength, u_canopy_density * 0.85), 0.0, 1.0);
			float sb_duff_mask = clamp(smoothstep(0.18, 0.82, sb_patch * 0.65 + sb_duff_drive * 0.55) * sb_duff_drive * sb_floor_w, 0.0, 0.88);
			float sb_moss_mask = clamp(smoothstep(0.42, 0.86, sb_moss_n) * u_canopy_density * 0.62 * sb_floor_w, 0.0, 0.55);
			vec3 sb_duff_lin = srgb_to_linear(vec3(0.28, 0.21, 0.14)) * mix(vec3(1.0), u_sub_biome_tint, 0.45);
			vec3 sb_moss_lin = srgb_to_linear(vec3(0.17, 0.28, 0.15)) * mix(vec3(1.0), u_sub_biome_tint, 0.30);
			final_albedo = mix(final_albedo, sb_duff_lin, sb_duff_mask * 0.68);
			final_albedo = mix(final_albedo, sb_moss_lin, sb_moss_mask * 0.52);
			final_albedo *= mix(vec3(1.0), u_sub_biome_tint, 0.32 * sb_floor_w);
			final_albedo *= mix(1.0, 0.84, clamp(u_canopy_density * sb_floor_w, 0.0, 1.0));
			final_rough = mix(final_rough, 0.84, sb_duff_mask * 0.35);
		}
	}

	NORMAL = normalize((VIEW_MATRIX * vec4(final_world_n, 0.0)).xyz);
	ALBEDO = clamp(final_albedo, vec3(0.004), vec3(0.95));
	ROUGHNESS = surface_array_done
		? clamp(final_rough, 0.05, 0.96)
		: clamp(final_rough + (top_micro_for_rough - 0.5) * 0.04 * micro_fade * (1.0 - surface_porosity), 0.14, 0.96);
	METALLIC = clamp(final_metal, 0.0, 1.0);
	SPECULAR = clamp(final_spec, 0.0, 0.96);
	AO = clamp(final_ao, 0.22, 1.0);
	AO_LIGHT_AFFECT = final_ao_light_affect;
	CLEARCOAT = clamp(final_clearcoat, 0.0, 1.0);
	CLEARCOAT_ROUGHNESS = clamp(final_clearcoat_rough, 0.04, 1.0);
}

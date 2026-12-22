// WP-070-P: Unified v0.7.0 World-Space Ground, Rock, and Paving Material Include
//
// Shared across:
//   - res://shaders/seed_terrain_triplanar_pbr.gdshader
//   - res://shaders/capital_cobble_relief.gdshader
//
// Contracts enforced:
//   1. Exact WP-070-H CUSTOM0/CUSTOM1 semantic channel decoding locked to
//      `rust/seed_core/src/relief/surface.rs::encode_surface()`:
//        CUSTOM0 = [lithology_norm (0..7 / 7.0), wetness, macro_slope_norm, soil_depth_norm]
//        CUSTOM1 = [grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]
//   2. Unified 8-class geological lithology palette (0=Limestone .. 7=CoastalCliff) so exposed
//      rock, retaining walls, plinths, and paving share coherent local mineral identity.
//   3. Identical world-space stone/masonry scale across terrain paving, streets, foundations,
//      and retaining walls (`v07_ground_stone_unit_m` == `v07_ground_wall_course_m`, zero scale jump).
//   4. Three Astra Plan Section 5.4 spatial frequencies in world space:
//        - Macro geology & wetness regions: 12-48 m
//        - Ground patches, wear tracks, curb gravel/dirt intrusion & moss: 0.8-4.0 m
//        - Voxel grain & stone mortar joints: 0.03125-0.25 m
//   5. World-space stochastic cell-rotated / multi-variant anti-tiling synthesis breaking
//      periodic 1-8 m repeating block artifacts across all 3 Market visual presets:
//        - 0 = A_precision_flagstone   (pale limestone flagstones, fine warm sand joints)
//        - 1 = B_weathered_cobble_moss (weathered cobbles, worn ruts, damp crevice moss)
//        - 2 = C_rough_stone_earth     (rough-hewn voxel stone interlocking with forest soil/gravel)
//   6. Unified canal/shore wetness gradient darkening & specular sheen response.
//   7. Strictly separate single-pass AO (`AO`, `AO_LIGHT_AFFECT <= 0.24`), NEVER baked into ALBEDO.
//   8. Zero symbol or uniform collisions with `seed_regional_material.gdshaderinc` and
//      `seed_horizon_aerial.gdshaderinc`.

// -----------------------------------------------------------------------------
// Shared v0.7.0 Ground Material Unification Uniforms
// -----------------------------------------------------------------------------
// 0 = A_precision_flagstone, 1 = B_weathered_cobble_moss, 2 = C_rough_stone_earth
uniform int v07_ground_style_preset : hint_range(0, 2) = 1;
uniform float v07_ground_style_blend : hint_range(0.0, 1.0) = 1.0;

// Shared stone & masonry physical world-space scale (strictly 1:1 across terrain, street, wall)
uniform float v07_ground_stone_unit_m : hint_range(0.25, 2.0) = 0.64;
uniform float v07_ground_stone_aspect : hint_range(0.45, 2.0) = 0.72;
uniform float v07_ground_wall_course_m : hint_range(0.25, 2.0) = 0.64;
uniform float v07_ground_mortar_width : hint_range(0.015, 0.16) = 0.064;
uniform float v07_ground_voxel_grain_m : hint_range(0.03125, 0.25) = 0.0625;
uniform float v07_ground_stone_relief_scale : hint_range(0.25, 2.0) = 1.08;

// Three-frequency world-space detail & stochastic anti-tiling controls (Astra Section 5.4)
uniform float v07_ground_macro_scale_m : hint_range(12.0, 48.0) = 26.0;
uniform float v07_ground_macro_strength : hint_range(0.0, 1.0) = 0.65;
uniform float v07_ground_patch_scale_m : hint_range(0.8, 4.0) = 2.1;
uniform float v07_ground_patch_strength : hint_range(0.0, 1.0) = 0.74;
uniform float v07_ground_grain_strength : hint_range(0.0, 1.0) = 0.60;
uniform float v07_ground_antitiling_strength : hint_range(0.0, 1.0) = 0.92;
uniform float v07_ground_antitiling_cell_m : hint_range(2.5, 16.0) = 5.9;

// Environmental GroundCover weights (aligned 1:1 with Rust `site_contract::GroundCover`)
uniform int v07_ground_substrate_id : hint_range(0, 7) = 1;
uniform bool v07_ground_use_substrate_override = false;
uniform float v07_ground_cover_paving : hint_range(0.0, 1.0) = 0.82;
uniform float v07_ground_cover_soil : hint_range(0.0, 1.0) = 0.14;
uniform float v07_ground_cover_moss : hint_range(0.0, 1.0) = 0.42;
uniform float v07_ground_cover_gravel : hint_range(0.0, 1.0) = 0.20;
uniform float v07_ground_cover_wear : hint_range(0.0, 1.0) = 0.58;
uniform float v07_ground_cover_runoff : hint_range(0.0, 1.0) = 0.38;
uniform float v07_ground_cover_snow : hint_range(0.0, 1.0) = 0.0;
uniform float v07_ground_curb_intrusion : hint_range(0.0, 1.0) = 0.44;

// Shared canal/shore wetness gradient & separate single-pass AO controls
uniform float v07_ground_waterline_y_m : hint_range(-8.0, 64.0) = 2.4;
uniform float v07_ground_wet_band_height_m : hint_range(0.25, 8.0) = 2.8;
uniform float v07_ground_wet_darkening : hint_range(0.0, 0.85) = 0.54;
uniform float v07_ground_wet_spec_boost : hint_range(0.0, 1.0) = 0.86;
uniform float v07_ground_ao_strength : hint_range(0.0, 1.0) = 0.82;
uniform float v07_ground_ao_light_affect : hint_range(0.0, 0.28) = 0.22;

// Style preset mineral & organic palettes (sRGB authored, linearized by Godot `: source_color`)
uniform vec3 v07_ground_stone_tint : source_color = vec3(0.515, 0.495, 0.465);
uniform vec3 v07_ground_mortar_tint : source_color = vec3(0.220, 0.235, 0.225);
uniform vec3 v07_ground_soil_tint : source_color = vec3(0.265, 0.230, 0.185);
uniform vec3 v07_ground_moss_tint : source_color = vec3(0.195, 0.320, 0.155);
uniform vec3 v07_ground_gravel_tint : source_color = vec3(0.420, 0.415, 0.395);
uniform float v07_ground_stone_roughness : hint_range(0.45, 0.86) = 0.67;
uniform float v07_ground_wet_roughness : hint_range(0.14, 0.38) = 0.20;
uniform float v07_ground_strata_emphasis : hint_range(0.0, 1.5) = 1.05;

// -----------------------------------------------------------------------------
// 1. Private-Prefixed Math, Hash, Rotation & IEC sRGB Helpers (Zero Clashes)
// -----------------------------------------------------------------------------
vec3 seed_gnd_srgb_to_linear(vec3 c) {
	vec3 x = max(c, vec3(0.0));
	vec3 lo = x / 12.92;
	vec3 hi = pow((x + vec3(0.055)) / 1.055, vec3(2.4));
	return mix(lo, hi, step(vec3(0.04045), x));
}

float seed_gnd_hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

vec2 seed_gnd_hash22(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.xx + p3.yz) * p3.zy);
}

float seed_gnd_noise2(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = seed_gnd_hash21(i);
	float b = seed_gnd_hash21(i + vec2(1.0, 0.0));
	float c = seed_gnd_hash21(i + vec2(0.0, 1.0));
	float d = seed_gnd_hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 seed_gnd_rot2(vec2 p, float angle_rad) {
	float ca = cos(angle_rad);
	float sa = sin(angle_rad);
	return vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
}

float seed_gnd_fbm2(vec2 p) {
	// Precomputed cos(0.618), sin(0.618) avoids per-octave trig ALU
	const float CA = 0.81503542;
	const float SA = 0.57941113;
	float v = 0.6666667 * seed_gnd_noise2(p);
	vec2 p2 = p * 2.03;
	p2 = vec2(CA * p2.x - SA * p2.y, SA * p2.x + CA * p2.y) + vec2(17.31, -11.47);
	v += 0.3333333 * seed_gnd_noise2(p2);
	return v;
}

float seed_gnd_fbm3(vec2 p) {
	const float CA = 0.81503542;
	const float SA = 0.57941113;
	float v = 0.0;
	float amp = 0.5;
	for (int i = 0; i < 3; i++) {
		v += amp * seed_gnd_noise2(p);
		vec2 ps = p * 2.03;
		p = vec2(CA * ps.x - SA * ps.y, SA * ps.x + CA * ps.y) + vec2(17.31, -11.47);
		amp *= 0.5;
	}
	return v;
}

float seed_gnd_aa_seam_mask(float min_edge, float seam_w, float cell_fw_max, float aa_weight) {
	float filter_w = max(seam_w * 0.52, cell_fw_max * 0.85);
	float raw_seam = 1.0 - smoothstep(max(seam_w - filter_w, 0.001), seam_w + filter_w, min_edge);
	return raw_seam * clamp(aa_weight, 0.0, 1.0);
}

// -----------------------------------------------------------------------------
// 2. Canonical WP-070-H CUSTOM0 / CUSTOM1 Channel Decoder
//    Locked 100% to `rust/seed_core/src/relief/surface.rs::encode_surface()`
// -----------------------------------------------------------------------------
void seed_gnd_decode_wp070h_channels(
	vec4 custom0,
	vec4 custom1,
	out int out_lith_id,
	out float out_wetness,
	out float out_macro_slope,
	out float out_soil_depth,
	out vec4 out_weights
) {
	float lith_code_f = clamp(custom0.x, 0.0, 1.0) * 7.0;
	out_lith_id = int(clamp(floor(lith_code_f + 0.5), 0.0, 7.0));
	out_wetness = clamp(custom0.y, 0.0, 1.0);
	out_macro_slope = clamp(custom0.z, 0.0, 1.0);
	out_soil_depth = clamp(custom0.w, 0.0, 1.0);

	vec4 c1_pos = max(custom1, vec4(0.0));
	float c1_sum = dot(c1_pos, vec4(1.0));
	// Canonical Rust fallback (`CANONICAL_FALLBACK_WEIGHTS`): 100% rock_strata
	out_weights = (c1_sum > 0.01) ? (c1_pos / c1_sum) : vec4(0.0, 1.0, 0.0, 0.0);
}

// -----------------------------------------------------------------------------
// 3. Unified 8-Class Geological Lithology Palette (Shared Across Terrain & Walls)
// -----------------------------------------------------------------------------
void seed_gnd_decode_lithology(
	int lith_id,
	out vec3 out_col_light,
	out vec3 out_col_dark,
	out vec3 out_col_vein,
	out float out_bed_thick_m,
	out float out_basalt_fiss,
	out float out_sandstone_w,
	out float out_dry_rough
) {
	// Default 0 = Limestone (warm sunlit buff-cream & dove-grey marine bedding, sRGB authored)
	vec3 srgb_light = vec3(0.64, 0.60, 0.53);
	vec3 srgb_dark = vec3(0.41, 0.40, 0.37);
	vec3 srgb_vein = vec3(0.53, 0.49, 0.43);
	out_bed_thick_m = 2.5;
	out_basalt_fiss = 0.14;
	out_sandstone_w = 0.15;
	out_dry_rough = 0.68;

	if (lith_id == 1) {
		// 1 = Basalt (dark stratified volcanic slate-blue columnar crags)
		srgb_light = vec3(0.41, 0.43, 0.46);
		srgb_dark = vec3(0.24, 0.26, 0.30);
		srgb_vein = vec3(0.33, 0.35, 0.39);
		out_bed_thick_m = 4.0;
		out_basalt_fiss = 0.96;
		out_sandstone_w = 0.0;
		out_dry_rough = 0.62;
	} else if (lith_id == 2) {
		// 2 = Granite (cool alpine silver-grey speckled crystalline massif)
		srgb_light = vec3(0.58, 0.59, 0.61);
		srgb_dark = vec3(0.36, 0.38, 0.42);
		srgb_vein = vec3(0.68, 0.67, 0.68);
		out_bed_thick_m = 5.0;
		out_basalt_fiss = 0.32;
		out_sandstone_w = 0.0;
		out_dry_rough = 0.66;
	} else if (lith_id == 3) {
		// 3 = Shale / Slate (finely laminated blue-slate & olive-charcoal cleavage)
		srgb_light = vec3(0.45, 0.47, 0.50);
		srgb_dark = vec3(0.27, 0.29, 0.33);
		srgb_vein = vec3(0.36, 0.38, 0.38);
		out_bed_thick_m = 1.5;
		out_basalt_fiss = 0.48;
		out_sandstone_w = 0.12;
		out_dry_rough = 0.64;
	} else if (lith_id == 4) {
		// 4 = Sandstone (warm ochre, terracotta & honey cross-bedded strata)
		srgb_light = vec3(0.71, 0.56, 0.39);
		srgb_dark = vec3(0.47, 0.33, 0.22);
		srgb_vein = vec3(0.63, 0.44, 0.28);
		out_bed_thick_m = 2.0;
		out_basalt_fiss = 0.12;
		out_sandstone_w = 0.95;
		out_dry_rough = 0.73;
	} else if (lith_id == 5) {
		// 5 = Alluvium (warm river-stone cobble & damp valley silt conglomerate)
		srgb_light = vec3(0.55, 0.50, 0.43);
		srgb_dark = vec3(0.35, 0.32, 0.27);
		srgb_vein = vec3(0.46, 0.42, 0.36);
		out_bed_thick_m = 1.5;
		out_basalt_fiss = 0.08;
		out_sandstone_w = 0.25;
		out_dry_rough = 0.74;
	} else if (lith_id == 6) {
		// 6 = Scree (fractured angular cliff-toe talus rubble)
		srgb_light = vec3(0.53, 0.51, 0.47);
		srgb_dark = vec3(0.32, 0.32, 0.31);
		srgb_vein = vec3(0.44, 0.42, 0.39);
		out_bed_thick_m = 1.5;
		out_basalt_fiss = 0.42;
		out_sandstone_w = 0.10;
		out_dry_rough = 0.72;
	} else if (lith_id == 7) {
		// 7 = CoastalCliff (salt-bleached sea limestone + dark stratified ledges)
		srgb_light = vec3(0.56, 0.54, 0.50);
		srgb_dark = vec3(0.30, 0.32, 0.35);
		srgb_vein = vec3(0.45, 0.42, 0.38);
		out_bed_thick_m = 3.0;
		out_basalt_fiss = 0.52;
		out_sandstone_w = 0.28;
		out_dry_rough = 0.66;
	}

	out_col_light = seed_gnd_srgb_to_linear(srgb_light);
	out_col_dark = seed_gnd_srgb_to_linear(srgb_dark);
	out_col_vein = seed_gnd_srgb_to_linear(srgb_vein);
}

// -----------------------------------------------------------------------------
// 4. World-Space Stochastic Simplex Cell-Rotated Anti-Tiling Sampler
//    Breaks periodic 1-8 m tiling completely via rotated, phase-shifted,
//    scale-jittered multi-variant lattice vertices with variance-preserving blend.
// -----------------------------------------------------------------------------
void seed_gnd_simplex_lattice(
	vec2 world_xy,
	float cell_m,
	out vec2 out_v0,
	out vec2 out_v1,
	out vec2 out_v2,
	out vec3 out_w
) {
	vec2 p = world_xy / max(cell_m, 1.0);
	// Skew square grid into equilateral triangle lattice (Heitz/Burley hex-tile basis)
	vec2 s = vec2(p.x + p.y * 0.57735027, p.y * 1.15470054);
	vec2 i = floor(s);
	vec2 f = fract(s);
	vec2 v0 = i;
	vec2 v1 = i + ((f.x > f.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0));
	vec2 v2 = i + vec2(1.0, 1.0);

	float w0 = 1.0 - max(f.x, f.y);
	float w1 = abs(f.x - f.y);
	float w2 = min(f.x, f.y);

	// Sharpen weights slightly while preserving smooth C1 transitions across cell edges
	vec3 wb = vec3(w0, w1, w2);
	wb = wb * wb * (3.0 - 2.0 * wb);
	wb /= max(wb.x + wb.y + wb.z, 1e-5);

	out_v0 = v0;
	out_v1 = v1;
	out_v2 = v2;
	out_w = wb;
}

vec2 seed_gnd_stochastic_variant_uv(vec2 world_xy, vec2 cell_id, float antitile_str, float seed_offset) {
	float h_ang = seed_gnd_hash21(cell_id + vec2(11.7 + seed_offset, 29.3));
	float h_scl = seed_gnd_hash21(cell_id + vec2(43.1, 7.9 + seed_offset));
	vec2 h_off = seed_gnd_hash22(cell_id + vec2(19.4 + seed_offset, 61.2)) * 37.0;
	float angle = (h_ang * 6.2831853) * clamp(antitile_str, 0.0, 1.0);
	float scale = mix(1.0, mix(0.79, 1.27, h_scl), clamp(antitile_str, 0.0, 1.0));
	return seed_gnd_rot2(world_xy * scale, angle) + h_off * clamp(antitile_str, 0.0, 1.0);
}

// Evaluates a scalar multi-variant noise field with zero 1-8 m periodic repetition
float seed_gnd_eval_stochastic_patch_noise(vec2 world_xy, float patch_scale_m, float cell_m, float antitile_str, float seed_offset) {
	float inv_patch = 1.0 / clamp(patch_scale_m, 0.8, 4.0);
	if (antitile_str <= 0.001) {
		return seed_gnd_fbm2(world_xy * inv_patch + vec2(seed_offset, -seed_offset * 0.7));
	}
	vec2 v0;
	vec2 v1;
	vec2 v2;
	vec3 w;
	seed_gnd_simplex_lattice(world_xy, cell_m, v0, v1, v2, w);

	vec2 uv0 = seed_gnd_stochastic_variant_uv(world_xy * inv_patch, v0, antitile_str, seed_offset);
	vec2 uv1 = seed_gnd_stochastic_variant_uv(world_xy * inv_patch, v1, antitile_str, seed_offset);
	vec2 uv2 = seed_gnd_stochastic_variant_uv(world_xy * inv_patch, v2, antitile_str, seed_offset);

	float n0 = seed_gnd_fbm2(uv0);
	float n1 = seed_gnd_fbm2(uv1);
	float n2 = seed_gnd_fbm2(uv2);
	// Contrast-preserving variance blend around 0.5
	float blended = 0.5 + (w.x * (n0 - 0.5) + w.y * (n1 - 0.5) + w.z * (n2 - 0.5)) / sqrt(max(dot(w, w), 0.15));
	return clamp(blended, 0.0, 1.0);
}

// -----------------------------------------------------------------------------
// 5. Three-Frequency World-Space Ground Field (Astra Plan Section 5.4)
//    Freq 1: Macro geology & wetness regions           (12.0 - 48.0 m)
//    Freq 2: Patches, wear, curb gravel/soil & moss    (0.8  - 4.0  m)
//    Freq 3: Crisp voxel grain & micro stone speckles  (0.03125 - 0.25 m)
//    WP-PERF-E Diet: collapsed from 12 fbm3 (38 noise2, 96 trig) down to
//    4 cheap 2-octave fbm2 lookups near (2 far > 110 m), zero trig, and
//    distance-gated micro voxel grain (smooth fade 35-45 m, branch-skipped > 45 m).
// -----------------------------------------------------------------------------
void seed_gnd_eval_3freq_field(
	vec3 world_pos,
	float cam_dist,
	out float out_macro_geo,
	out float out_macro_wet,
	out float out_patch_wear,
	out float out_patch_moss,
	out float out_patch_intrusion,
	out float out_voxel_grain
) {
	// Precomputed constant rotations (0.645 rad, 0.510 rad, -0.830 rad, atan(0.5)) -> 0 trig ALU
	const float C_M2 = 0.79909450;
	const float S_M2 = 0.60120544;
	const float C_P1 = 0.87274410;
	const float S_P1 = 0.48817796;
	const float C_P2 = 0.67487576;
	const float S_P2 = -0.73793137;
	const float C_PY = 0.89442719;
	const float S_PY = 0.44721360;

	// Frequency 1: Macro geology & wetness regions (12-48 m, golden-ratio dual 2-octave bands)
	float macro_m = clamp(v07_ground_macro_scale_m, 12.0, 48.0);
	float inv_m1 = 1.0 / macro_m;
	float inv_m2 = 1.0 / clamp(macro_m * 1.6180339, 12.0, 48.0);
	vec2 mp1 = world_pos.xz * inv_m1 + vec2(world_pos.y * 0.015, -world_pos.y * 0.011);
	float mg_a = seed_gnd_fbm2(mp1);
	vec2 wp2 = world_pos.xz * inv_m2 + vec2((mg_a - 0.5) * 0.32, (0.5 - mg_a) * 0.26);
	vec2 mp2 = vec2(C_M2 * wp2.x - S_M2 * wp2.y, S_M2 * wp2.x + C_M2 * wp2.y) + vec2(27.4, -19.8);
	float mg_b = seed_gnd_fbm2(mp2);

	out_macro_geo = clamp(mg_a * 0.58 + mg_b * 0.42, 0.0, 1.0);
	out_macro_wet = clamp(mg_b * 0.66 + (1.0 - mg_a) * 0.34, 0.0, 1.0);

	// Frequency 2: Domain-warped, rotated mid-scale patches (0.8-4.0 m)
	// Fades cleanly into macro geology beyond 90-110 m where 1-4 m patches are sub-pixel.
	float meso_w = 1.0 - smoothstep(90.0, 110.0, cam_dist);
	if (cam_dist < 110.0 && meso_w > 0.001) {
		float patch_m = clamp(v07_ground_patch_scale_m, 0.8, 4.0);
		float inv_p1 = 1.0 / patch_m;
		float inv_p2 = 1.0 / clamp(patch_m * 0.78, 0.8, 4.0);
		float at_str = clamp(v07_ground_antitiling_strength, 0.0, 1.0);
		vec2 warp_vec = vec2(mg_a - 0.5, mg_b - 0.5) * (1.85 * at_str);

		vec2 uv_p1 = world_pos.xz * inv_p1 + warp_vec;
		vec2 rp1 = vec2(C_P1 * uv_p1.x - S_P1 * uv_p1.y, S_P1 * uv_p1.x + C_P1 * uv_p1.y) + vec2(5.1, -3.57);
		float p_wear = seed_gnd_fbm2(rp1);

		vec2 uv_p2 = world_pos.xz * inv_p2 + vec2(warp_vec.y, -warp_vec.x);
		vec2 rp2 = vec2(C_P2 * uv_p2.x - S_P2 * uv_p2.y, S_P2 * uv_p2.x + C_P2 * uv_p2.y) + vec2(23.7, -16.59);
		float p_moss = seed_gnd_fbm2(rp2);

		float p_intr = clamp(p_wear * 0.46 + p_moss * 0.54, 0.0, 1.0);
		out_patch_wear = mix(out_macro_geo, p_wear, meso_w);
		out_patch_moss = mix(out_macro_wet, p_moss, meso_w);
		out_patch_intrusion = mix(clamp(mg_a * 0.42 + mg_b * 0.58, 0.0, 1.0), p_intr, meso_w);
	} else {
		out_patch_wear = out_macro_geo;
		out_patch_moss = out_macro_wet;
		out_patch_intrusion = clamp(mg_a * 0.42 + mg_b * 0.58, 0.0, 1.0);
	}

	// Frequency 3: Crisp voxel grain (0.03125-0.25 m), smoothly faded 35-45 m & skipped > 45 m
	if (cam_dist <= 45.0) {
		float micro_w = 1.0 - smoothstep(35.0, 45.0, cam_dist);
		float grain_m = clamp(v07_ground_voxel_grain_m, 0.03125, 0.25);
		float inv_g = 1.0 / grain_m;
		vec2 g_cell_a = floor(world_pos.xz * inv_g + vec2(floor(world_pos.y * inv_g * 0.5) * 0.37));
		vec2 rot_g = vec2(C_PY * world_pos.x - S_PY * world_pos.z, S_PY * world_pos.x + C_PY * world_pos.z);
		vec2 g_cell_b = floor(rot_g * (inv_g * 1.5));
		float ga = seed_gnd_hash21(g_cell_a + vec2(3.7, 19.1));
		float gb = seed_gnd_hash21(g_cell_b + vec2(41.2, 7.3));
		out_voxel_grain = mix(0.5, clamp(ga * 0.62 + gb * 0.38, 0.0, 1.0), micro_w);
	} else {
		out_voxel_grain = 0.5;
	}
}

void seed_gnd_eval_3freq_field(
	vec3 world_pos,
	out float out_macro_geo,
	out float out_macro_wet,
	out float out_patch_wear,
	out float out_patch_moss,
	out float out_patch_intrusion,
	out float out_voxel_grain
) {
	seed_gnd_eval_3freq_field(
		world_pos,
		0.0,
		out_macro_geo,
		out_macro_wet,
		out_patch_wear,
		out_patch_moss,
		out_patch_intrusion,
		out_voxel_grain
	);
}

// -----------------------------------------------------------------------------
// 6. Unified World-Space Stochastic Stone & Masonry Evaluator
//    Identical stone module across terrain paving, streets, foundations & walls.
//    Breaks 1-8 m periodic blocks via variable-width ashlar / Voronoi / rotated
//    macro-zone synthesis while staying razor sharp at close Market camera ranges.
// -----------------------------------------------------------------------------

// Variable-width irregular ashlar / flagstone pattern (non-periodic courses & block lengths)
// Returns: x = stone crown height [0..1], y = mortar mask [0..1], z = per-stone ID [0..1]
vec3 seed_gnd_eval_irregular_flagstone(
	vec2 uv,
	vec2 base_cell_m,
	float mortar_w,
	float antitile_str,
	float cell_fw_max,
	float aa_w,
	bool is_wall
) {
	vec2 safe_cell = max(base_cell_m, vec2(0.18));
	vec2 p = uv / safe_cell;

	// Break periodic row spacing with smooth low-frequency non-periodic course height warp
	float row_warp = (seed_gnd_noise2(vec2(p.y * 0.27, p.x * 0.05 + 4.3)) - 0.5) * 0.72 * antitile_str;
	float py = p.y + row_warp;
	float row_idx = floor(py);
	float row_f = fract(py);
	float row_rnd = seed_gnd_hash21(vec2(row_idx, 13.7));

	// Per-row random horizontal shift + variable block width (0.72x .. 1.48x) so vertical joints never line up
	float row_width_scale = mix(1.0, mix(0.72, 1.48, seed_gnd_hash21(vec2(row_idx, 41.9))), antitile_str);
	float col_warp = (seed_gnd_noise2(vec2(p.x * 0.31 + row_rnd * 7.0, row_idx * 0.43)) - 0.5) * 0.55 * antitile_str;
	float px = p.x / row_width_scale + mod(row_idx, 2.0) * 0.50 + (row_rnd - 0.5) * 0.62 * antitile_str + col_warp;
	float col_idx = floor(px);
	float col_f = fract(px);

	// Stochastic multi-slab merging (Opus Quadratum / Versailles ashlar: occasional 2x1 or 1x2 slabs)
	// On vertical retaining walls, merge horizontally only (preserving level load-bearing beds!)
	float pair_h_x = seed_gnd_hash21(vec2(floor(col_idx * 0.5), row_idx * 3.1 + 9.2));
	bool merge_x = (antitile_str > 0.25) && (pair_h_x > 0.66);
	float eff_col_idx = col_idx;
	float eff_col_f = col_f;
	if (merge_x) {
		float half_p = mod(col_idx, 2.0);
		eff_col_idx = col_idx - half_p;
		eff_col_f = (col_f + half_p) * 0.5;
	}

	float eff_row_idx = row_idx;
	float eff_row_f = row_f;
	if (!is_wall && antitile_str > 0.25) {
		float pair_h_y = seed_gnd_hash21(vec2(eff_col_idx * 1.7 + 3.3, floor(row_idx * 0.5)));
		if (pair_h_y > 0.72) {
			float half_r = mod(row_idx, 2.0);
			eff_row_idx = row_idx - half_r;
			eff_row_f = (row_f + half_r) * 0.5;
		}
	}

	vec2 stone_cid = vec2(eff_col_idx, eff_row_idx);
	float stone_id = seed_gnd_hash21(stone_cid + vec2(19.3, 47.1));
	vec2 edge_d = min(vec2(eff_col_f, eff_row_f), vec2(1.0) - vec2(eff_col_f, eff_row_f));
	float min_edge = min(edge_d.x, edge_d.y);

	float seam = seed_gnd_aa_seam_mask(min_edge, mortar_w, cell_fw_max, aa_w);
	float bevel = smoothstep(mortar_w, mortar_w + max(mortar_w * 1.45, cell_fw_max * 0.85), min_edge);
	float slab_h = mix(0.76, 0.98, floor(stone_id * 4.0 + 0.5) * 0.25);
	float h = mix(0.08, slab_h, bevel);
	return vec3(mix(0.80, h, aa_w), seam, mix(0.5, stone_id, aa_w));
}

// Irregular Voronoi cobble / rough-hewn polygonal stone evaluator (zero Cartesian grid periodicity)
vec3 seed_gnd_eval_voronoi_stone(
	vec2 uv,
	vec2 base_cell_m,
	float mortar_w,
	float jitter_amp,
	bool quantized_voxel_step,
	float cell_fw_max,
	float aa_w,
	float cam_dist
) {
	vec2 safe_cell = max(base_cell_m, vec2(0.18));
	vec2 p = uv / safe_cell;
	vec2 ip = floor(p);
	vec2 fp = fract(p);

	float d1 = 8.0;
	float d2 = 8.0;
	vec2 best_cell = ip;
	vec2 best_delta = vec2(0.0);
	float j_amp = clamp(jitter_amp, 0.15, 0.88);

	for (int gy = -1; gy <= 1; gy++) {
		for (int gx = -1; gx <= 1; gx++) {
			vec2 g = vec2(float(gx), float(gy));
			vec2 cell = ip + g;
			vec2 rnd = seed_gnd_hash22(cell + vec2(3.1, 17.9));
			vec2 pt = g + vec2(0.5) + (rnd - vec2(0.5)) * j_amp;
			vec2 diff = pt - fp;
			float dist = dot(diff, diff);
			if (dist < d1) {
				d2 = d1;
				d1 = dist;
				best_delta = diff;
				best_cell = cell;
			} else if (dist < d2) {
				d2 = dist;
			}
		}
	}

	float best_id = seed_gnd_hash21(best_cell + vec2(29.7, 11.3));
	float edge_dist = max(sqrt(d2) - sqrt(d1), 0.0);
	// Slight organic edge chip wobble close up (< 28 m), zero extra noise beyond
	float chip = 0.0;
	if (cam_dist < 28.0) {
		float chip_fade = 1.0 - smoothstep(20.0, 28.0, cam_dist);
		chip = (seed_gnd_noise2(p * 3.8 + best_id * 11.0) - 0.5) * (quantized_voxel_step ? 0.048 : 0.018) * chip_fade;
	}
	float eff_edge = max(edge_dist + chip, 0.0);

	float seam_thresh = mortar_w * (quantized_voxel_step ? 1.55 : 1.35);
	float seam = seed_gnd_aa_seam_mask(eff_edge, seam_thresh, cell_fw_max, aa_w);
	float crown = smoothstep(seam_thresh * 0.75, seam_thresh + (quantized_voxel_step ? 0.14 : 0.24) + cell_fw_max * 0.65, eff_edge);
	float base_h = mix(0.60, 1.0, quantized_voxel_step ? (floor(best_id * 4.0 + 0.5) * 0.25) : best_id);
	// Subtle rounded dome on cobbles vs crisp chiseled flat top on rough-hewn voxel stones
	float dome = quantized_voxel_step ? 1.0 : clamp(1.0 - dot(best_delta, best_delta) * 0.42, 0.65, 1.0);
	float h = mix(0.05, base_h * dome, crown);
	return vec3(mix(0.74, h, aa_w), seam, mix(0.5, best_id, aa_w));
}

// Helper evaluating one stochastically rotated/offset stone cell domain for horizontal paving
vec3 seed_gnd_eval_stone_cell_domain(
	vec2 uv,
	vec2 cell_id,
	vec2 gentle_warp,
	vec2 base_cell,
	int style_preset,
	float mortar_w,
	float at_s,
	float cell_fw_max,
	float aa_w,
	float cam_dist,
	float voronoi_lod,
	float patch_mix_in
) {
	float ang_hash = seed_gnd_hash21(cell_id + vec2(17.3, 41.9));
	float scl_hash = seed_gnd_hash21(cell_id + vec2(61.7, 9.1));
	vec2 off = seed_gnd_hash22(cell_id + vec2(23.9, 53.3)) * 13.7;

	if (style_preset == 0) {
		// Style A: Precision limestone flagstones (0/45/90/135 deg plaza bays + irregular Opus Quadratum)
		float bay_ang = floor(ang_hash * 4.0) * 0.78539816 * at_s;
		float bay_scl = mix(1.0, mix(0.88, 1.14, scl_hash), at_s);
		vec2 p_uv = seed_gnd_rot2(uv + gentle_warp * (0.28 * at_s), bay_ang) + off * (0.45 * at_s);
		return seed_gnd_eval_irregular_flagstone(p_uv, base_cell * bay_scl, mortar_w * 0.85, at_s, cell_fw_max, aa_w, false);
	} else if (style_preset == 1) {
		// Style B: Weathered cobblestone (3x3 Voronoi gated to < 42 m, smooth cross-fade 32..42 m to clean courses)
		float cob_ang = ang_hash * 6.2831853 * at_s;
		float cob_scl = mix(1.0, mix(0.86, 1.18, scl_hash), at_s);
		vec2 p_uv = seed_gnd_rot2(uv + gentle_warp * (0.65 * at_s), cob_ang) + off * at_s;
		vec3 crs = seed_gnd_eval_irregular_flagstone(p_uv, base_cell * vec2(0.88, 0.78) * cob_scl, mortar_w * 1.10, at_s, cell_fw_max, aa_w, false);
		if (cam_dist < 42.0 && voronoi_lod > 0.001) {
			vec3 vor = seed_gnd_eval_voronoi_stone(p_uv, base_cell * vec2(0.76, 0.76) * cob_scl, mortar_w * 1.05, 0.74, false, cell_fw_max, aa_w, cam_dist);
			vec3 blended = mix(vor, crs, patch_mix_in * 0.38);
			return mix(crs, blended, voronoi_lod);
		}
		return crs;
	}
	// Style C: Rough-hewn voxel stone interlocking with rich soil & gravel (3x3 Voronoi gated < 42 m)
	float rough_ang = ang_hash * 6.2831853 * at_s;
	float rough_scl = mix(1.0, mix(0.84, 1.22, scl_hash), at_s);
	vec2 p_uv = seed_gnd_rot2(uv + gentle_warp * (0.82 * at_s), rough_ang) + off * at_s;
	if (cam_dist < 42.0 && voronoi_lod > 0.001) {
		vec3 vor_c = seed_gnd_eval_voronoi_stone(p_uv, base_cell * vec2(0.96, 0.92) * rough_scl, mortar_w * 1.22, 0.84, true, cell_fw_max, aa_w, cam_dist);
		if (voronoi_lod < 0.999) {
			vec3 crs_c = seed_gnd_eval_irregular_flagstone(p_uv, base_cell * vec2(0.96, 0.92) * rough_scl, mortar_w * 1.22, at_s, cell_fw_max, aa_w, false);
			return mix(crs_c, vor_c, voronoi_lod);
		}
		return vor_c;
	}
	return seed_gnd_eval_irregular_flagstone(p_uv, base_cell * vec2(0.96, 0.92) * rough_scl, mortar_w * 1.22, at_s, cell_fw_max, aa_w, false);
}

// Unified world-space stochastic stone evaluator with distance-LOD Voronoi/micro-grain gating.
void seed_gnd_eval_unified_stone(
	vec2 uv,
	bool is_wall,
	int style_preset,
	float stone_unit_m,
	float stone_aspect,
	float wall_course_m,
	float mortar_w,
	float voxel_grain_m,
	float antitile_str,
	float antitile_cell_m,
	float cell_fw_max,
	float aa_w,
	float cam_dist,
	out float out_height,
	out float out_mortar,
	out float out_stone_id,
	out float out_micro_grain
) {
	float eff_unit = is_wall ? clamp(wall_course_m, 0.25, 2.0) : clamp(stone_unit_m, 0.25, 2.0);
	float eff_aspect = clamp(stone_aspect, 0.45, 2.0);
	vec2 base_cell = vec2(eff_unit, eff_unit * eff_aspect);
	float at_s = clamp(antitile_str, 0.0, 1.0);

	// Fast far path (>= 56 m or fully AA-attenuated): 1-tap macro stone tint, 0 Voronoi, 0 micro grain
	if (cam_dist >= 56.0 || aa_w <= 0.005) {
		float macro_id = seed_gnd_noise2(uv * (0.35 / eff_unit) + vec2(7.3, -11.9));
		out_micro_grain = 0.5;
		out_height = mix(0.74, 0.84, macro_id);
		out_mortar = 0.0;
		out_stone_id = mix(0.5, macro_id, aa_w);
		return;
	}

	// Crisp micro-voxel mineral grain strictly in 0.03125-0.25 m band, branch-skipped > 45 m
	if (cam_dist <= 45.0) {
		const float C_PY = 0.89442719;
		const float S_PY = 0.44721360;
		float micro_lod = (1.0 - smoothstep(35.0, 45.0, cam_dist)) * aa_w;
		float g_m = clamp(voxel_grain_m, 0.03125, 0.25);
		float inv_g = 1.0 / g_m;
		float ga = seed_gnd_hash21(floor(uv * inv_g) + vec2(5.3, 21.7));
		vec2 ruv = vec2(C_PY * uv.x - S_PY * uv.y, S_PY * uv.x + C_PY * uv.y);
		float gb = seed_gnd_hash21(floor(ruv * (inv_g * 1.5)) + vec2(37.1, 9.4));
		out_micro_grain = mix(0.5, ga * 0.62 + gb * 0.38, micro_lod);
	} else {
		out_micro_grain = 0.5;
	}

	float voronoi_lod = 1.0 - smoothstep(32.0, 42.0, cam_dist);
	float stone_detail_lod = 1.0 - smoothstep(46.0, 56.0, cam_dist);

	if (is_wall) {
		// Vertical foundations & retaining walls keep gravity-aligned horizontal beds at exact wall_course_m scale
		vec3 wall_res = seed_gnd_eval_irregular_flagstone(uv, base_cell, mortar_w, at_s, cell_fw_max, aa_w, true);
		if (style_preset == 2 && cam_dist < 42.0 && voronoi_lod > 0.001) {
			// Style C: rough-hewn voxel strata wall blends polygonal rock cleavage into courses (< 42 m)
			vec3 rough_res = seed_gnd_eval_voronoi_stone(uv, base_cell * vec2(0.95, 0.90), mortar_w * 1.15, 0.68, true, cell_fw_max, aa_w, cam_dist);
			wall_res = mix(wall_res, rough_res, 0.42 * voronoi_lod);
		}
		out_height = clamp(wall_res.x * 0.84 + out_micro_grain * 0.16, 0.0, 1.0);
		out_mortar = clamp(wall_res.y, 0.0, 1.0);
		out_stone_id = clamp(wall_res.z, 0.0, 1.0);
		if (stone_detail_lod < 0.999) {
			float macro_id = seed_gnd_noise2(uv * (0.35 / eff_unit) + vec2(7.3, -11.9));
			out_height = mix(mix(0.74, 0.84, macro_id), out_height, stone_detail_lod);
			out_mortar *= stone_detail_lod;
			out_stone_id = mix(mix(0.5, macro_id, aa_w), out_stone_id, stone_detail_lod);
		}
		return;
	}

	// Horizontal ground / plazas / roads:
	// Stochastic simplex cell-rotated multi-variant domains with C1 height-aware dual-cell transition
	// (eliminates 1-8 m periodic tiling AND guarantees zero finite-difference normal seam creases!).
	vec2 v0;
	vec2 v1;
	vec2 v2;
	vec3 w;
	seed_gnd_simplex_lattice(uv, clamp(antitile_cell_m, 2.5, 16.0), v0, v1, v2, w);

	// Order top 2 simplex vertices (c_a, w_a) >= (c_b, w_b)
	vec2 c_a = v0;
	float w_a = w.x;
	vec2 c_b = v1;
	float w_b = w.y;
	if (w.y > w_a) {
		c_b = c_a;
		w_b = w_a;
		c_a = v1;
		w_a = w.y;
	}
	if (w.z > w_a) {
		c_b = c_a;
		w_b = w_a;
		c_a = v2;
		w_a = w.z;
	} else if (w.z > w_b) {
		c_b = v2;
		w_b = w.z;
	}

	// Smooth low-frequency domain warp (single-octave value noise replaces 2x fbm3)
	vec2 gentle_warp = vec2(
		seed_gnd_noise2(uv * 0.17 + vec2(4.1, -9.3)) - 0.5,
		seed_gnd_noise2(uv * 0.17 + vec2(-12.7, 6.8)) - 0.5
	);
	float patch_mix_shared = (style_preset == 1 && cam_dist < 42.0)
		? smoothstep(0.28, 0.74, seed_gnd_noise2(uv * 0.24 + vec2(9.2, -15.4)))
		: 0.5;

	vec3 res_a = seed_gnd_eval_stone_cell_domain(uv, c_a, gentle_warp, base_cell, style_preset, mortar_w, at_s, cell_fw_max, aa_w, cam_dist, voronoi_lod, patch_mix_shared);
	vec3 res = res_a;
	// Symmetric height-aware C1 transition strictly within narrow boundary band (w_a - w_b < 0.22)
	if ((w_a - w_b) < 0.22 && at_s > 0.001) {
		vec3 res_b = seed_gnd_eval_stone_cell_domain(uv, c_b, gentle_warp, base_cell, style_preset, mortar_w, at_s, cell_fw_max, aa_w, cam_dist, voronoi_lod, patch_mix_shared);
		float delta_w = (w_a - w_b) + (res_a.x - res_b.x) * 0.10;
		float alpha_a = smoothstep(-0.11, 0.11, delta_w);
		res = mix(res_b, res_a, alpha_a);
	}

	out_height = clamp(res.x * 0.82 + out_micro_grain * 0.18, 0.0, 1.0);
	out_mortar = clamp(res.y, 0.0, 1.0);
	out_stone_id = clamp(res.z, 0.0, 1.0);
	if (stone_detail_lod < 0.999) {
		float macro_id = seed_gnd_noise2(uv * (0.35 / eff_unit) + vec2(7.3, -11.9));
		out_height = mix(mix(0.74, 0.84, macro_id), out_height, stone_detail_lod);
		out_mortar *= stone_detail_lod;
		out_stone_id = mix(mix(0.5, macro_id, aa_w), out_stone_id, stone_detail_lod);
	}
}

// Backward-compatible 16-argument overload (cam_dist = 0.0)
void seed_gnd_eval_unified_stone(
	vec2 uv,
	bool is_wall,
	int style_preset,
	float stone_unit_m,
	float stone_aspect,
	float wall_course_m,
	float mortar_w,
	float voxel_grain_m,
	float antitile_str,
	float antitile_cell_m,
	float cell_fw_max,
	float aa_w,
	out float out_height,
	out float out_mortar,
	out float out_stone_id,
	out float out_micro_grain
) {
	seed_gnd_eval_unified_stone(
		uv,
		is_wall,
		style_preset,
		stone_unit_m,
		stone_aspect,
		wall_course_m,
		mortar_w,
		voxel_grain_m,
		antitile_str,
		antitile_cell_m,
		cell_fw_max,
		aa_w,
		0.0,
		out_height,
		out_mortar,
		out_stone_id,
		out_micro_grain
	);
}

// -----------------------------------------------------------------------------
// 7. Environmental GroundCover Distribution Masks (Astra Plan Section 5.4)
//      M_moss   = W_wet * (1 - W_traffic) * W_shade * W_porosity
//      M_gravel = W_slopeFoot * W_erosion
//      M_wear   = exp(-(d_route / r)^2) modulated by 0.8-4.0 m wear patches
// -----------------------------------------------------------------------------
void seed_gnd_eval_cover_masks(
	vec3 world_normal,
	float eff_wet,
	float mortar_mask,
	float stone_height,
	float patch_wear,
	float patch_moss,
	float patch_intrusion,
	float macro_geo,
	out float out_wear_mask,
	out float out_moss_mask,
	out float out_gravel_mask,
	out float out_soil_mask
) {
	float w_traffic = clamp(v07_ground_cover_wear * smoothstep(0.18, 0.84, patch_wear), 0.0, 1.0);
	out_wear_mask = clamp(w_traffic * (1.0 - mortar_mask * 0.85) * smoothstep(0.35, 0.85, stone_height), 0.0, 1.0);

	// Shade affinity increases on north-facing (-Z) & recessed crevice faces
	float w_shade = clamp(0.45 + 0.35 * clamp(-world_normal.z, 0.0, 1.0) + 0.35 * mortar_mask, 0.0, 1.0);
	float w_porosity = mix(0.45, 1.0, clamp(mortar_mask * 0.72 + (1.0 - stone_height) * 0.40, 0.0, 1.0));
	float w_wet_eff = clamp(max(eff_wet, v07_ground_cover_moss * 0.72), 0.0, 1.0);
	float raw_moss = w_wet_eff * (1.0 - w_traffic * 0.82) * w_shade * w_porosity;
	out_moss_mask = clamp(
		raw_moss * v07_ground_cover_moss * (0.55 + 0.90 * smoothstep(0.22, 0.78, patch_moss)) * 1.85,
		0.0,
		1.0
	);

	// Curb / slope-foot gravel & soil intrusion creeps into joints and low-traffic edges
	float curb_drive = clamp(v07_ground_curb_intrusion * (0.45 + 0.55 * patch_intrusion), 0.0, 1.0);
	float erosion_w = clamp(0.40 + 0.60 * smoothstep(0.25, 0.80, macro_geo), 0.0, 1.0);
	out_gravel_mask = clamp(
		v07_ground_cover_gravel * erosion_w * (0.35 + 0.65 * mortar_mask + 0.35 * curb_drive) * (1.0 - out_wear_mask * 0.55),
		0.0,
		1.0
	);
	out_soil_mask = clamp(
		v07_ground_cover_soil * (0.32 + 0.68 * mortar_mask + 0.42 * curb_drive) * (0.55 + 0.55 * patch_intrusion) * (1.0 - out_wear_mask * 0.60),
		0.0,
		1.0
	);
}

// -----------------------------------------------------------------------------
// 8. Unified Canal/Shore Wetness Gradient, Darkening & Specular Sheen Response
// -----------------------------------------------------------------------------
void seed_gnd_eval_wetness_response(
	vec3 world_pos,
	vec3 world_normal,
	float sem_wetness,
	float global_wetness,
	float waterline_y_m,
	float wet_band_h_m,
	float macro_wet_01,
	float patch_wet_01,
	float dry_rough,
	float dry_spec,
	float micro_grain,
	out float out_eff_wet,
	out float out_albedo_scale,
	out float out_roughness,
	out float out_specular,
	out float out_clearcoat,
	out float out_clearcoat_rough
) {
	float above_water = max(world_pos.y - waterline_y_m, 0.0);
	float band_h = max(wet_band_h_m, 0.25);
	float shore_capillary = 1.0 - smoothstep(band_h * 0.08, band_h, above_water);
	float tide_mod = 0.78 + 0.22 * patch_wet_01;
	float runoff_wet = clamp(v07_ground_cover_runoff * (0.55 + 0.45 * macro_wet_01) * (0.72 + 0.28 * patch_wet_01), 0.0, 1.0);
	float rain_up = 0.45 + 0.55 * clamp(world_normal.y, 0.0, 1.0);

	float eff_wet = clamp(
		max(max(sem_wetness, shore_capillary * tide_mod), max(runoff_wet, clamp(global_wetness, 0.0, 1.0) * rain_up)),
		0.0,
		1.0
	);
	out_eff_wet = eff_wet;

	// Physically grounded wet stone darkening (internal reflection in damp pores, never black)
	float dark_amt = clamp(v07_ground_wet_darkening, 0.0, 0.85);
	out_albedo_scale = mix(1.0, 1.0 - dark_amt, eff_wet * 0.88);

	// Calibrated wet stone roughness (0.18-0.32) & Fresnel sheen
	float target_wet_r = clamp(v07_ground_wet_roughness + (micro_grain - 0.5) * 0.06, 0.16, 0.34);
	float wet_spec_target = mix(0.58, 0.88, clamp(v07_ground_wet_spec_boost, 0.0, 1.0));
	out_roughness = mix(dry_rough, target_wet_r, eff_wet * 0.90);
	out_specular = mix(dry_spec, wet_spec_target, eff_wet * 0.88);
	out_clearcoat = clamp(eff_wet * 0.58 * clamp(v07_ground_wet_spec_boost, 0.0, 1.0), 0.0, 0.65);
	out_clearcoat_rough = mix(0.24, 0.06, eff_wet);
}

// -----------------------------------------------------------------------------
// 9. Unified Separate Single-Pass AO (NEVER Multiplied Into ALBEDO)
// -----------------------------------------------------------------------------
float seed_gnd_eval_separate_proc_ao(
	float mortar_or_crevice,
	float fissure_or_soot,
	float top_cavity_ao,
	float underside_ao
) {
	float raw = clamp(
		(1.0 - clamp(mortar_or_crevice, 0.0, 1.0) * 0.38 - clamp(fissure_or_soot, 0.0, 1.0) * 0.28)
		* clamp(top_cavity_ao, 0.50, 1.0)
		* clamp(underside_ao, 0.55, 1.0),
		0.30,
		1.0
	);
	return raw;
}

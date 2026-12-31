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
//   9. Reusable 6-pattern Multi-Zone Road, Pavement & Plaza Surface Texture Library
//      (`seed_gnd_eval_road_pavement_pattern` + `seed_gnd_shade_road_pavement_pattern`)
//      following strict RTX 4060 ALU budget (zero fbm3, zero 3x3 Voronoi loops, smooth
//      32..42 m distance-LOD fade to 1-tap macro tint).

// Reusable multi-zone road, pavement & plaza pattern IDs (shared across Capital, towns, trails & ruins)
const int PATTERN_AUTO_ZONE = -1;
const int PATTERN_0_HERRINGBONE_FAN_COBBLE = 0;
const int PATTERN_1_TRAVERTINE_BRASS_PLAZA = 1;
const int PATTERN_2_MOSSY_RIVER_COBBLE_RUTS = 2;
const int PATTERN_3_HARBOR_TIMBER_QUAY = 3;
const int PATTERN_4_RURAL_GRAVEL_STEPPING_STONES = 4;
const int PATTERN_5_CRACKED_RUIN_ASHLAR = 5;

// -----------------------------------------------------------------------------
// Shared v0.7.0 Ground Material Unification Uniforms
// -----------------------------------------------------------------------------
// 0 = A_precision_flagstone, 1 = B_weathered_cobble_moss, 2 = C_rough_stone_earth
uniform int v07_ground_style_preset : hint_range(0, 2) = 1;
uniform float v07_ground_style_blend : hint_range(0.0, 1.0) = 1.0;

// Reusable multi-zone road & pavement pattern selector (-1 = auto by zone/district, 0..5 = explicit lock)
uniform int v07_ground_pavement_pattern : hint_range(-1, 5) = -1;
uniform float v07_ground_pavement_pattern_blend : hint_range(0.0, 1.0) = 1.0;
uniform float v07_ground_pavement_scale : hint_range(0.4, 2.5) = 1.0;

// Shared stone & masonry physical world-space scale (strictly 1:1 across terrain, street, wall)
uniform float v07_ground_stone_unit_m : hint_range(0.25, 2.0) = 0.64;
uniform float v07_ground_stone_aspect : hint_range(0.45, 2.0) = 0.72;
uniform float v07_ground_wall_course_m : hint_range(0.25, 2.0) = 0.64;
uniform float v07_ground_mortar_width : hint_range(0.015, 0.16) = 0.064;
uniform float v07_ground_voxel_grain_m : hint_range(0.03125, 0.25) = 0.0625;
uniform float v07_ground_stone_relief_scale : hint_range(0.25, 2.0) = 1.08;

// Three-frequency world-space detail & stochastic anti-tiling controls (Astra Section 5.4)
uniform float v07_ground_macro_scale_m : hint_range(12.0, 48.0) = 26.0;
uniform vec3 ground_macro_sweep_wavelengths_m = vec3(18.0, 29.0, 48.0);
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
	// Integrate both sides of the joint. Widening a one-sided smoothstep alone
	// turns thin brass and mortar into broad, dark bands at grazing angles.
	float filter_w = max(seam_w * 0.52, cell_fw_max * 0.55);
	float outer = smoothstep(-filter_w, filter_w, seam_w - min_edge);
	float inner = smoothstep(-filter_w, filter_w, -seam_w - min_edge);
	float raw_seam = outer - inner;
	return raw_seam * clamp(aa_weight, 0.0, 1.0);
}

// World-space grain needs a much shorter footprint than a stone course.
// Input is computed before divergent branches in each fragment shader.
float seed_gnd_grain_visibility(float footprint_m, float pitch_m) {
	return 1.0 - smoothstep(0.32, 0.95, footprint_m / max(pitch_m, 0.001));
}

// A dry, scuffed crown exposes warm mineral. Recessed rims collect cool fines.
// Use the existing warped fields; no texture, hash or extra height evaluations.
void seed_gnd_dress_stone_edges(
	float height_01, float seam, float wear, float wet, float patch_value, float grain,
	float strength, inout vec3 stone, inout float roughness
) {
	float rim = (1.0 - smoothstep(0.36, 0.82, height_01)) * (1.0 - seam);
	float deposit = smoothstep(0.33, 0.72, patch_value + (grain - 0.5) * 0.32);
	float exposed = (1.0 - v07_ground_cover_paving) * v07_ground_curb_intrusion;
	float fines = (rim * 0.44 + exposed) * deposit * (1.0 - wear) * strength;
	float green = clamp(v07_ground_cover_moss * (0.35 + wet) * 1.6, 0.0, 1.0);
	vec3 sediment = mix(v07_ground_soil_tint, v07_ground_gravel_tint, v07_ground_cover_gravel);
	sediment = mix(sediment, v07_ground_moss_tint, green);
	fines *= clamp(v07_ground_cover_soil + v07_ground_cover_gravel + green, 0.0, 1.0);
	stone = mix(stone, sediment, clamp(fines, 0.0, 0.66));
	stone *= vec3(1.0) + vec3(0.12, 0.068, 0.008) * wear * (1.0 - wet) * strength;
	roughness = mix(roughness, 0.81, clamp(fines, 0.0, 0.66));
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
	// Precomputed irrational-angle constant rotations (23 deg, 67 deg, -38 deg, 29 deg, -47 deg, atan(0.5)) -> 0 trig ALU
	const float C_S1 = 0.92050485;
	const float S_S1 = 0.39073113;
	const float C_S2 = 0.39073113;
	const float S_S2 = 0.92050485;
	const float C_S3 = 0.78801075;
	const float S_S3 = -0.61566148;
	const float C_P1 = 0.87274410;
	const float S_P1 = 0.48817796;
	const float C_P2 = 0.67487576;
	const float S_P2 = -0.73793137;
	const float C_PY = 0.89442719;
	const float S_PY = 0.44721360;

	// Frequency 1: Mutually rotated incommensurate macro sweep (18 / 29 / 48 m from worldgen_tuning.v1.json)
	// with zero linear world_pos.y phase ramp so terraced hills never exhibit contour banding or periodic stripes.
	float lam_scale = clamp(v07_ground_macro_scale_m, 12.0, 48.0) / 26.0;
	float inv_l1 = 1.0 / max(ground_macro_sweep_wavelengths_m.x * lam_scale, 6.0);
	float inv_l2 = 1.0 / max(ground_macro_sweep_wavelengths_m.y * lam_scale, 10.0);
	float inv_l3 = 1.0 / max(ground_macro_sweep_wavelengths_m.z * lam_scale, 16.0);

	vec2 r3 = vec2(C_S3 * world_pos.x - S_S3 * world_pos.z, S_S3 * world_pos.x + C_S3 * world_pos.z);
	float mg_l = seed_gnd_noise2(r3 * inv_l3 + vec2(11.7, -23.4));

	vec2 r2 = vec2(C_S2 * world_pos.x - S_S2 * world_pos.z, S_S2 * world_pos.x + C_S2 * world_pos.z);
	vec2 mp2 = r2 * inv_l2 + vec2((mg_l - 0.5) * 0.42, (0.5 - mg_l) * 0.36) + vec2(27.4, -19.8);
	float mg_a = seed_gnd_fbm2(mp2);

	vec2 r1 = vec2(C_S1 * world_pos.x - S_S1 * world_pos.z, S_S1 * world_pos.x + C_S1 * world_pos.z);
	vec2 mp1 = r1 * inv_l1 + vec2((mg_a - 0.5) * 0.34, (mg_l - 0.5) * 0.28) + vec2(-15.3, 33.1);
	float mg_b = seed_gnd_fbm2(mp1);

	out_macro_geo = clamp(mg_l * 0.30 + mg_a * 0.42 + mg_b * 0.28, 0.0, 1.0);
	out_macro_wet = clamp(mg_a * 0.54 + (1.0 - mg_b) * 0.26 + mg_l * 0.20, 0.0, 1.0);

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

// Irregular Voronoi cobble / rough-hewn polygonal stone evaluator (zero Cartesian grid periodicity).
// Wave C26: 3x3 Voronoi cell search strictly gated inside cam_dist < 48.0m with smooth fadeout
// over 36..48m into fast procedural cobble/hash beyond 48m.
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

	float seam_thresh = mortar_w * (quantized_voxel_step ? 1.55 : 1.35);

	// Fast procedural cobble/hash fallback (zero 3x3 Voronoi cell loop beyond 48 m)
	float fast_id = seed_gnd_hash21(ip + vec2(29.7, 11.3));
	float fast_n = seed_gnd_noise2(p * 1.45 + vec2(7.3, -4.1));
	vec2 fast_edge_v = min(fp, vec2(1.0) - fp);
	float fast_edge = max(min(fast_edge_v.x, fast_edge_v.y) + (fast_n - 0.5) * 0.14, 0.0);
	float fast_seam = seed_gnd_aa_seam_mask(fast_edge, seam_thresh, cell_fw_max, aa_w);
	float fast_crown = smoothstep(seam_thresh * 0.75, seam_thresh + (quantized_voxel_step ? 0.14 : 0.24) + cell_fw_max * 0.65, fast_edge);
	float fast_base_h = mix(0.60, 0.96, quantized_voxel_step ? (floor(fast_id * 4.0 + 0.5) * 0.25) : mix(fast_id, fast_n, 0.45));
	float fast_h = mix(0.05, fast_base_h, fast_crown);
	vec3 fast_res = vec3(mix(0.74, fast_h, aa_w), fast_seam, mix(0.5, fast_id, aa_w));

	if (cam_dist >= 48.0) {
		return fast_res;
	}
	float vor_lod = 1.0 - smoothstep(36.0, 48.0, cam_dist);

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

	float seam = seed_gnd_aa_seam_mask(eff_edge, seam_thresh, cell_fw_max, aa_w);
	float crown = smoothstep(seam_thresh * 0.75, seam_thresh + (quantized_voxel_step ? 0.14 : 0.24) + cell_fw_max * 0.65, eff_edge);
	float base_h = mix(0.60, 1.0, quantized_voxel_step ? (floor(best_id * 4.0 + 0.5) * 0.25) : best_id);
	// Subtle rounded dome on cobbles vs crisp chiseled flat top on rough-hewn voxel stones
	float dome = quantized_voxel_step ? 1.0 : clamp(1.0 - dot(best_delta, best_delta) * 0.42, 0.65, 1.0);
	float h = mix(0.05, base_h * dome, crown);
	vec3 vor_res = vec3(mix(0.74, h, aa_w), seam, mix(0.5, best_id, aa_w));
	return mix(fast_res, vor_res, vor_lod);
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
	float shore_exposure,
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
	float warped_above = max(above_water + (patch_wet_01 - 0.5) * 0.18, 0.0);
	float cap_fringe_h = min(0.38, band_h * 0.55);
	float capillary_core = (1.0 - smoothstep(0.0, cap_fringe_h, warped_above)) * clamp(shore_exposure, 0.0, 1.0);
	float upper_splash = (1.0 - smoothstep(cap_fringe_h * 0.65, band_h, warped_above)) * clamp(shore_exposure, 0.0, 1.0) * 0.62;
	float shore_capillary = max(capillary_core, upper_splash);
	float tide_mod = 0.78 + 0.22 * patch_wet_01;
	float drainage = smoothstep(0.26, 0.74, macro_wet_01 * 0.56 + patch_wet_01 * 0.44);
	float water_supply = max(max(sem_wetness, global_wetness), shore_capillary);
	float runoff_wet = clamp(v07_ground_cover_runoff * drainage * water_supply, 0.0, 1.0);
	float rain_up = 0.45 + 0.55 * clamp(world_normal.y, 0.0, 1.0);

	float eff_wet = clamp(
		max(max(sem_wetness, shore_capillary * tide_mod), max(runoff_wet, clamp(global_wetness, 0.0, 1.0) * rain_up)),
		0.0,
		1.0
	);
	out_eff_wet = eff_wet;

	// Physically grounded wet stone/bank darkening (crisp +0.38m capillary fringe + smooth upper splash taper)
	float dark_amt = clamp(v07_ground_wet_darkening, 0.0, 0.85);
	float cap_boost = clamp(capillary_core * 0.14, 0.0, 0.14);
	out_albedo_scale = mix(1.0, clamp(1.0 - dark_amt * 0.84 - cap_boost, 0.46, 1.0), eff_wet);

	// Calibrated wet stone/bank roughness (0.18-0.28 in capillary collar, 0.18-0.32 general wet) & Fresnel sheen
	float target_wet_r = clamp(mix(v07_ground_wet_roughness, 0.20, capillary_core * 0.55) + (micro_grain - 0.5) * 0.05, 0.18, 0.32);
	float wet_spec_target = mix(0.62, 0.86, clamp(max(v07_ground_wet_spec_boost, capillary_core * 0.85), 0.0, 1.0));
	out_roughness = mix(dry_rough, target_wet_r, eff_wet * 0.90);
	out_specular = mix(dry_spec, wet_spec_target, eff_wet * 0.88);
	float cc_gate = max(smoothstep(0.55, 0.94, eff_wet), capillary_core * 0.82);
	out_clearcoat = cc_gate * 0.52 * clamp(v07_ground_wet_spec_boost, 0.0, 1.0);
	out_clearcoat_rough = mix(0.22, 0.08, max(eff_wet, capillary_core));
}

void seed_gnd_limit_porous_sheen(float porous, inout float roughness, inout float specular, inout float coat) {
	float porosity = clamp(porous, 0.0, 1.0);
	roughness = mix(roughness, max(roughness, 0.87), porosity);
	specular = mix(specular, min(specular, 0.17), porosity);
	coat *= 1.0 - porosity;
}

// Meter-scale repairs and dust keep the dressed stone legible after joints fade.
// Edge and wear come from the built cross-section where the mesh supplies it.
void seed_gnd_apply_paving_weathering(
	float macro_geo, float patch, float edge, float wear, float metal,
	inout vec3 stone, inout float roughness
) {
	float repair = smoothstep(0.42, 0.68, patch * 0.56 + macro_geo * 0.44);
	float stone_weight = 1.0 - clamp(metal, 0.0, 1.0);
	vec3 weathered = mix(vec3(0.79, 0.82, 0.84), vec3(1.16, 1.12, 1.04), repair);
	stone *= mix(vec3(1.0), weathered, stone_weight);
	float dust = edge * (0.34 + 0.30 * patch) * (1.0 - wear * 0.60) * stone_weight;
	stone = mix(stone, stone * 0.63 + vec3(0.019, 0.011, 0.005), dust);
	roughness = mix(roughness, max(roughness, 0.84), dust * 0.72);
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

// -----------------------------------------------------------------------------
// 10. Reusable Multi-Zone Road, Pavement & Plaza Surface Texture Library (0..5)
//     Usable by ANY Capital street/plaza/harbor, town, rural trail, or ruin shader.
//     Strict RTX 4060 ALU & Distance-LOD Budget:
//       - ZERO fbm3 calls, ZERO 3x3 Voronoi loops (analytical grid/herringbone/
//         fan/plank/slab math + <= 2 cheap single-octave noise/hash ops).
//       - Fine mortar/grain/nail/fissure detail fades smoothly across 32..42 m;
//         cam_dist >= 42.0 m runs the ultra-cheap 1-tap macro tint path.
// -----------------------------------------------------------------------------

// Resolves automatic pattern ID for Capital terrace districts & tagged road meshes.
// Explicit `v07_ground_pavement_pattern` in [0, 5] always overrides auto selection.
int seed_gnd_resolve_capital_pattern_id(int mat_id, float role, vec3 world_pos) {
	if (v07_ground_pavement_pattern >= 0 && v07_ground_pavement_pattern <= 5) {
		return v07_ground_pavement_pattern;
	}
	if (mat_id == 1) {
		return PATTERN_3_HARBOR_TIMBER_QUAY;
	}
	if (mat_id == 6) {
		return PATTERN_1_TRAVERTINE_BRASS_PLAZA;
	}
	if (mat_id == 2 || mat_id == 5) {
		return PATTERN_0_HERRINGBONE_FAN_COBBLE;
	}
	if (mat_id == 3 || mat_id == 4) {
		return PATTERN_2_MOSSY_RIVER_COBBLE_RUTS;
	}
	if (mat_id == 7) {
		return PATTERN_4_RURAL_GRAVEL_STEPPING_STONES;
	}
	if (mat_id == 11) {
		return PATTERN_5_CRACKED_RUIN_ASHLAR;
	}
	if (mat_id == 8 && world_pos.y > 42.0) {
		return PATTERN_5_CRACKED_RUIN_ASHLAR;
	}
	if (role >= 0.18 && role <= 0.34) {
		return PATTERN_0_HERRINGBONE_FAN_COBBLE;
	}
	return PATTERN_2_MOSSY_RIVER_COBBLE_RUTS;
}

// Resolves automatic pattern ID for triplanar terrain road/plaza/ruin surfaces (`w_cobble`).
// Explicit `v07_ground_pavement_pattern` in [0, 5] always overrides auto selection.
int seed_gnd_resolve_terrain_pattern_id(vec3 world_pos, int lith_id, float sem_wetness, float sem_soil_depth) {
	if (v07_ground_pavement_pattern >= 0 && v07_ground_pavement_pattern <= 5) {
		return v07_ground_pavement_pattern;
	}
	// Harbor piers, coastal wharves & low waterfront quays
	if (world_pos.y <= 5.5 && (sem_wetness > 0.28 || lith_id == 7)) {
		return PATTERN_3_HARBOR_TIMBER_QUAY;
	}
	// Citadel, Acropolis & elevated limestone ceremonial plazas
	if (world_pos.y >= 112.0 && lith_id == 0 && sem_soil_depth < 0.12) {
		return PATTERN_1_TRAVERTINE_BRASS_PLAZA;
	}
	// Ancient ruins, highland scree passes & abandoned stone keeps
	if (lith_id == 6 || (world_pos.y >= 92.0 && (lith_id == 2 || lith_id == 3))) {
		return PATTERN_5_CRACKED_RUIN_ASHLAR;
	}
	// Countryside roads, forest trails & wilderness stepping-stone paths
	if (sem_soil_depth >= 0.24 || (world_pos.x < -620.0 && world_pos.z < -420.0)) {
		return PATTERN_4_RURAL_GRAVEL_STEPPING_STONES;
	}
	// Old Town alleys, Hydro-Mill district & damp river-stone lanes
	if (lith_id == 5 || (sem_wetness > 0.32 && world_pos.y < 68.0)) {
		return PATTERN_2_MOSSY_RIVER_COBBLE_RUTS;
	}
	// Default dressed avenues, market streets & town thoroughfares
	return PATTERN_0_HERRINGBONE_FAN_COBBLE;
}

// Crossings occur only where the two worn courses overlap. Bias each patch
// toward one axis instead of stamping a square wagon grid across every road.
float seed_gnd_wheel_wear(vec2 lane, float gauge, float width, float course) {
	vec2 d = abs(abs(lane) - vec2(gauge));
	vec2 tracks = vec2(1.0) - smoothstep(vec2(0.0), vec2(width * 1.62), d);
	float axis = smoothstep(0.26, 0.74, course);
	return max(tracks.x * (1.0 - axis * 0.82), tracks.y * (0.18 + axis * 0.82));
}

// Cohesive silhouettes beyond the last resolvable joint. Use the same masks in
// the 32..42 m transition, the cheap path and the terrain-only 52..60 m blend.
vec2 seed_gnd_paving_landmarks(int pid, vec2 xz, float scale_m, float patch_value) {
	if (pid == PATTERN_2_MOSSY_RIVER_COBBLE_RUTS) {
		return vec2(smoothstep(0.44, 0.80, patch_value) * 0.30, 0.0);
	}
	if (pid == PATTERN_3_HARBOR_TIMBER_QUAY) {
		float bay = fract(xz.y / (6.4 * scale_m));
		return vec2(smoothstep(0.77, 0.79, bay), 0.0);
	}
	if (pid == PATTERN_4_RURAL_GRAVEL_STEPPING_STONES) {
		float lane = abs(mod(xz.x + (patch_value - 0.5) * 1.45 + 1024.0, 5.2) - 2.6);
		return vec2(0.0, smoothstep(1.15, 2.05, lane));
	}
	if (pid == PATTERN_5_CRACKED_RUIN_ASHLAR) {
		return vec2(0.0, smoothstep(0.46, 0.82, patch_value) * 0.40);
	}
	return vec2(0.0);
}

// Core reusable evaluator for all 6 road, pavement & plaza patterns in world XZ space.
// Outputs:
//   out_height    : relief height [0..1] (for normal perturbation, bevels & cavity AO)
//   out_seam      : mortar / plank gap / fissure / stone rim mask [0..1]
//   out_tile_id   : per-brick / per-slab / per-plank / per-stone tone jitter [0..1]
//   out_accent    : pattern feature A [0..1]
//                     0 = wheel-wear polish, 1 = warm brass inlay, 2 = crevice moss,
//                     3 = dark basalt quay flagstone, 4 = stepping-stone slab, 5 = sunken stone/fissure
//   out_secondary : pattern feature B [0..1]
//                     0 = dressed soldier border, 1 = dark corner diamond medallion,
//                     2 = dual wagon-wheel rut & damp puddle, 3 = iron nail-head band,
//                     4 = grassy roadside verge, 5 = creeping lichen/moss growth
void seed_gnd_eval_road_pavement_pattern(
	vec2 world_xz,
	int pattern_id,
	float cam_dist,
	float scale_mult,
	float mortar_w,
	float base_cell_fw,
	float aa_w,
	out float out_height,
	out float out_seam,
	out float out_tile_id,
	out float out_accent,
	out float out_secondary
) {
	int pid = clamp(pattern_id, 0, 5);
	float eff_scale = clamp(scale_mult, 0.4, 2.5);
	float detail_lod = 1.0 - smoothstep(32.0, 42.0, cam_dist);
	float cell_fw_max = base_cell_fw / eff_scale;
	float eff_aa = clamp(aa_w, 0.0, 1.0) * (1.0 - smoothstep(0.26, 0.65, cell_fw_max));
	float eff_detail = detail_lod * eff_aa;

	// Ultra-cheap macro fast path (>= 42 m or sub-Nyquist): strictly 1 noise tap, 0 fine math
	float macro_v = seed_gnd_noise2(world_xz * (0.32 / eff_scale) + vec2(float(pid) * 13.7, -9.3));
	vec2 landmarks = seed_gnd_paving_landmarks(pid, world_xz, eff_scale, macro_v);
	float macro_height = mix(0.76, 0.86, macro_v);
	if (cam_dist >= 42.0 || eff_detail <= 0.001) {
		out_height = macro_height;
		out_seam = 0.0;
		out_tile_id = mix(0.5, macro_v, eff_aa);
		out_accent = landmarks.x;
		out_secondary = landmarks.y;
		return;
	}

	float stone_unit = clamp(v07_ground_stone_unit_m, 0.25, 2.0) * eff_scale;
	float m_w = clamp(mortar_w, 0.015, 0.16);

	if (pid == PATTERN_0_HERRINGBONE_FAN_COBBLE) {
		// Pattern 0: Interlocking 2:1 herringbone brick & Roman fan-arch cobble with wheel-wear polish
		// Smooth macro bay selector chooses Herringbone vs Roman Fan-Arch separated by dressed stone band
		float bay_sel = macro_v;
		float border_dist = abs(bay_sel - 0.50);
		float border_mask = 1.0 - smoothstep(0.022, 0.055, border_dist);

		float tile_h = 0.84;
		float tile_seam = 0.0;
		float tile_id = 0.5;

		if (bay_sel < 0.50) {
			// Exact analytical 45-degree 2:1 Herringbone brick lattice (zero loops, zero trig)
			vec2 hb = world_xz / (stone_unit * 0.42);
			vec2 hp = vec2(hb.x + hb.y, hb.y - hb.x) * 0.70710678;
			vec2 hi = floor(hp);
			vec2 hf = fract(hp);
			float r = mod(hi.x - hi.y, 4.0);
			vec2 bid = hi;
			float edge_x = 0.5;
			float edge_y = 0.5;
			if (r < 0.5) {
				bid = hi;
				float lu = hf.x * 0.5;
				edge_x = min(lu, 1.0 - lu) * 2.0;
				edge_y = min(hf.y, 1.0 - hf.y);
			} else if (r < 1.5) {
				bid = hi - vec2(1.0, 0.0);
				float lu = 0.5 + hf.x * 0.5;
				edge_x = min(lu, 1.0 - lu) * 2.0;
				edge_y = min(hf.y, 1.0 - hf.y);
			} else if (r < 2.5) {
				bid = hi - vec2(0.0, 1.0);
				float lv = 0.5 + hf.y * 0.5;
				edge_x = min(hf.x, 1.0 - hf.x);
				edge_y = min(lv, 1.0 - lv) * 2.0;
			} else {
				bid = hi;
				float lv = hf.y * 0.5;
				edge_x = min(hf.x, 1.0 - hf.x);
				edge_y = min(lv, 1.0 - lv) * 2.0;
			}
			float min_edge = min(edge_x, edge_y);
			float hb_mw = max(m_w * 0.95, 0.036);
			tile_seam = seed_gnd_aa_seam_mask(min_edge, hb_mw, cell_fw_max * 1.4, eff_detail);
			float bevel = smoothstep(hb_mw, hb_mw + max(hb_mw * 1.35, cell_fw_max * 0.85), min_edge);
			tile_id = seed_gnd_hash21(bid + vec2(17.3, 41.9));
			tile_h = mix(0.10, mix(0.76, 0.97, tile_id), bevel);
		} else {
			// Analytical Roman fan-arch cobble (2-row overlapping fish-scale arcs, zero Voronoi loop)
			vec2 fp = world_xz / (stone_unit * 2.15);
			float row = floor(fp.y);
			float row_shift = mod(row, 2.0) * 0.5;
			float col = floor(fp.x - row_shift);
			vec2 ctr = vec2(col + 0.5 + row_shift, row);
			vec2 dv = fp - ctr;

			// Test overlapping lower fan arch directly above base line
			float next_row = row + 1.0;
			float next_shift = mod(next_row, 2.0) * 0.5;
			float next_col = floor(fp.x - next_shift);
			vec2 next_ctr = vec2(next_col + 0.5 + next_shift, next_row - 0.12);
			vec2 next_dv = fp - next_ctr;
			float r_cur = length(dv);
			float r_next = length(next_dv);
			vec2 use_dv = dv;
			vec2 use_bay = vec2(col, row);
			float use_r = r_cur;
			if (r_next < 0.66 && next_dv.y >= -0.05) {
				use_dv = next_dv;
				use_bay = vec2(next_col, next_row);
				use_r = r_next;
			}

			float ring_u = use_r * 5.2;
			float ring_i = floor(ring_u);
			float ring_f = fract(ring_u);
			float ang = atan(max(use_dv.y, 0.0001), use_dv.x);
			float arc_cnt = max(4.0, (ring_i + 1.4) * 3.8);
			float arc_u = (ang * 0.31830989) * arc_cnt + mod(ring_i, 2.0) * 0.5;
			float arc_i = floor(arc_u);
			float arc_f = fract(arc_u);

			float fan_edge = min(min(ring_f, 1.0 - ring_f), min(arc_f, 1.0 - arc_f));
			float fan_mw = max(m_w * 1.10, 0.045);
			tile_seam = seed_gnd_aa_seam_mask(fan_edge, fan_mw, cell_fw_max * 1.4, eff_detail);
			float bevel = smoothstep(fan_mw, fan_mw + max(fan_mw * 1.5, cell_fw_max * 0.85), fan_edge);
			tile_id = seed_gnd_hash21(use_bay * vec2(19.7, 31.3) + vec2(arc_i, ring_i * 7.1));
			tile_h = mix(0.09, mix(0.74, 0.96, tile_id), bevel);
		}

		// Dressed soldier-course transition band eliminates seam discontinuity across bay boundary
		if (border_mask > 0.005) {
			float b_seam = seed_gnd_aa_seam_mask(abs(border_dist - 0.038), 0.006, cell_fw_max * 0.25, eff_detail);
			tile_h = mix(tile_h, mix(0.88, 0.22, b_seam), border_mask);
			tile_seam = mix(tile_seam, b_seam, border_mask);
			tile_id = mix(tile_id, 0.62, border_mask * 0.65);
		}

		// Wheel-wear polishing tracks along carriageway lanes
		float lane_x = mod(world_xz.x + 1024.0, 5.2) - 2.6;
		float lane_z = mod(world_xz.y + 1024.0, 5.2) - 2.6;
		float track = seed_gnd_wheel_wear(vec2(lane_x, lane_z), 0.86, 0.28, macro_v);
		float wear_polish = track * (0.45 + 0.55 * macro_v) * (1.0 - tile_seam * 0.8);

		out_height = mix(macro_height, tile_h, eff_detail);
		out_seam = tile_seam;
		out_tile_id = mix(mix(0.5, macro_v, eff_aa), tile_id, eff_detail);
		out_accent = wear_polish * eff_detail;
		out_secondary = border_mask * eff_detail;
		return;
	}

	if (pid == PATTERN_1_TRAVERTINE_BRASS_PLAZA) {
		// Pattern 1: Large cut warm travertine / pale marble ceremonial slabs with recessed dark grout,
		// diamond corner medallions, and inlaid warm-brass geometric border strips.
		vec2 p = world_xz / (1.85 * eff_scale);
		vec2 cid = floor(p);
		vec2 f = fract(p);
		vec2 edge = min(f, 1.0 - f);
		float outer_d = min(edge.x, edge.y);
		float corner_manh = edge.x + edge.y;

		float grout_w = clamp(m_w * 0.34, 0.012, 0.026);
		float outer_seam = seed_gnd_aa_seam_mask(outer_d, grout_w, cell_fw_max * 0.5, eff_detail);

		// Diamond corner medallion centered at every 4-slab intersection
		float med_rim_d = abs(corner_manh - 0.165);
		float med_body = (1.0 - smoothstep(0.145, 0.162, corner_manh)) * eff_detail;
		float med_brass = seed_gnd_aa_seam_mask(med_rim_d, 0.016, cell_fw_max * 0.5, eff_detail);

		// Geometric warm-brass inset border strip + alternating central rosette diamond
		vec2 inner_e = abs(edge - vec2(0.115));
		float inner_d = min(inner_e.x, inner_e.y);
		float brass_frame = seed_gnd_aa_seam_mask(inner_d, 0.015, cell_fw_max * 0.5, eff_detail) * smoothstep(0.165, 0.195, corner_manh);
		float checker_bay = step(0.5, mod(cid.x + cid.y, 2.0));
		vec2 c_off = abs(f - vec2(0.5));
		float center_diamond_d = abs((c_off.x + c_off.y) - 0.21);
		float brass_rosette = seed_gnd_aa_seam_mask(center_diamond_d, 0.014, cell_fw_max * 0.5, eff_detail) * checker_bay * smoothstep(0.16, 0.22, outer_d);
		float brass_mask = clamp(max(med_brass, max(brass_frame, brass_rosette)), 0.0, 1.0);

		// Subtle warm travertine mineral veining (1 single-octave noise)
		float slab_id = seed_gnd_hash21(cid + vec2(31.4, 17.9));
		float vein_n = seed_gnd_noise2(world_xz * vec2(0.72, 0.44) + vec2(slab_id * 7.3, -slab_id * 4.1));
		float vein = smoothstep(0.36, 0.68, sin(world_xz.x * 1.05 + world_xz.y * 0.62 + vein_n * 3.4) * 0.5 + 0.5);

		float bevel = smoothstep(grout_w, grout_w + max(0.032, cell_fw_max * 0.45), outer_d);
		float slab_h = mix(0.14, mix(0.84, 0.96, slab_id), bevel);
		slab_h = mix(slab_h, 0.78, med_body * 0.75);
		slab_h = mix(slab_h, 0.93, brass_mask * 0.85);

		// Clear dark grout only outside corner medallions
		float eff_grout = outer_seam * (1.0 - med_body * 0.85);
		out_height = mix(macro_height, slab_h, eff_detail);
		out_seam = eff_grout;
		out_tile_id = mix(mix(0.5, macro_v, eff_aa), clamp(slab_id * 0.65 + vein * 0.35, 0.0, 1.0), eff_detail);
		out_accent = brass_mask;
		out_secondary = med_body;
		return;
	}

	if (pid == PATTERN_2_MOSSY_RIVER_COBBLE_RUTS) {
		// Pattern 2: Worn irregular river-cobbles (analytical warped oval SDF, ZERO 3x3 Voronoi!),
		// mossy green mortar seams, damp crevices & longitudinal dual wagon-wheel ruts.
		vec2 base_p = world_xz / (max(stone_unit * 0.54, 0.22));
		float warp_x = seed_gnd_noise2(base_p * 0.38 + vec2(3.1, 7.4)) - 0.5;
		float warp_y = macro_v - 0.5;
		vec2 wp = base_p + vec2(warp_x, warp_y) * 0.46;

		float row = floor(wp.y);
		float rf = fract(wp.y);
		float row_rnd = seed_gnd_hash21(vec2(row, 17.3));
		float row_w = mix(0.76, 1.32, row_rnd);
		float col_u = wp.x / row_w + mod(row, 2.0) * 0.50 + (row_rnd - 0.5) * 0.42;
		float col = floor(col_u);
		float cf = fract(col_u);
		float cob_id = seed_gnd_hash21(vec2(col, row) + vec2(23.7, 9.1));

		// Hand-dressed river stones keep broad, squarish crowns. Vary corner
		// wear per stone and let damp patches open up the fine moss joints.
		vec2 d = abs(vec2(cf, rf) * 2.0 - 1.0);
		float oval_r = mix(length(d), max(d.x, d.y), 0.52 + 0.30 * cob_id);
		float cob_edge = max(1.0 - oval_r, 0.0);
		float cob_mw = max(m_w, 0.044) * (0.92 + 0.36 * macro_v);
		float cob_seam = seed_gnd_aa_seam_mask(cob_edge, cob_mw, cell_fw_max * 1.2, eff_detail);
		float cob_crown = smoothstep(cob_mw * 0.65, cob_mw + 0.34, cob_edge);
		float cob_h = mix(0.06, mix(0.66, 0.98, cob_id) * clamp(1.0 - oval_r * oval_r * 0.24, 0.68, 1.0), cob_crown);

		// Longitudinal dual wagon-wheel ruts with subtle organic meander
		float lane_x = mod(world_xz.x + warp_x * 0.32 + 1024.0, 4.8) - 2.4;
		float lane_z = mod(world_xz.y + warp_y * 0.32 + 1024.0, 4.8) - 2.4;
		float rut_mask = seed_gnd_wheel_wear(vec2(lane_x, lane_z), 0.78, 0.24, macro_v) * (0.52 + 0.48 * macro_v);

		// Depress cobble profile slightly inside wagon ruts & pool damp puddles in ruts/low crevices
		cob_h = max(cob_h - rut_mask * 0.16, 0.04);
		float moss_mask = clamp(cob_seam * (1.0 - rut_mask * 0.72) * (0.45 + 0.55 * (warp_y + 0.5)), 0.0, 1.0);
		float damp_rut = clamp(rut_mask * 0.78 + cob_seam * (0.35 + 0.35 * (1.0 - macro_v)), 0.0, 1.0);

		out_height = mix(macro_height, cob_h, eff_detail);
		out_seam = cob_seam;
		out_tile_id = mix(mix(0.5, macro_v, eff_aa), cob_id, eff_detail);
		out_accent = moss_mask + landmarks.x * (1.0 - eff_detail);
		out_secondary = damp_rut * eff_detail;
		return;
	}

	if (pid == PATTERN_3_HARBOR_TIMBER_QUAY) {
		// Pattern 3: Weathered salt-bleached dock timber planks with iron nail-head bands
		// + dark basalt quay edge flagstones and damp brine-line weathering.
		float bay_u = fract(world_xz.y / (6.4 * eff_scale));
		float quay_mask = landmarks.x;

		float h_val = 0.82;
		float seam_val = 0.0;
		float id_val = 0.5;
		float nail_mask = 0.0;

		if (quay_mask < 0.5) {
			// Salt-bleached dock timber planks (2.4 m x 0.26 m) + staggered butt joints + iron nail bands
			vec2 puv = world_xz / (vec2(2.40, 0.26) * eff_scale);
			float prow = floor(puv.y);
			float pfy = fract(puv.y);
			float p_off = seed_gnd_hash21(vec2(prow, 11.7)) * 0.72 + mod(prow, 2.0) * 0.5;
			float pcol = floor(puv.x + p_off);
			float pfx = fract(puv.x + p_off);
			float plank_id = seed_gnd_hash21(vec2(pcol, prow) + vec2(31.1, 7.9));

			float gap_y = min(pfy, 1.0 - pfy);
			float gap_x = min(pfx, 1.0 - pfx) * 6.0;
			float plank_edge = min(gap_x, gap_y);
			float gap_w = max(m_w * 0.88, 0.048);
			seam_val = seed_gnd_aa_seam_mask(plank_edge, gap_w, cell_fw_max * 1.5, eff_detail);
			float bevel = smoothstep(gap_w, gap_w + 0.09, plank_edge);

			// Longitudinal weathered wood grain (1 stretched single-octave noise)
			float grain = seed_gnd_noise2(vec2(world_xz.x * 1.35 / eff_scale, world_xz.y * 13.5 / eff_scale + plank_id * 19.0));
			id_val = clamp(plank_id * 0.64 + grain * 0.36, 0.0, 1.0);
			h_val = mix(0.08, mix(0.76, 0.95, plank_id) + (grain - 0.5) * 0.08, bevel);

			// Iron nail-head bands at plank butt joints and mid-joist bearer
			float nx = min(min(abs(pfx - 0.045), abs(pfx - 0.955)), abs(pfx - 0.50)) * 9.0;
			float ny = min(abs(pfy - 0.26), abs(pfy - 0.74));
			float nail_d = length(vec2(nx, ny));
			nail_mask = (1.0 - smoothstep(0.055, 0.115, nail_d)) * eff_detail;
			h_val = mix(h_val, 0.98, nail_mask * 0.85);
		} else {
			// Dark basalt quay edge flagstones framing harbor wharf edges
			vec2 quv = world_xz / (vec2(0.95, 0.62) * eff_scale);
			float qrow = floor(quv.y);
			float qfy = fract(quv.y);
			float qcol_u = quv.x + mod(qrow, 2.0) * 0.5;
			float qcol = floor(qcol_u);
			float qfx = fract(qcol_u);
			float q_id = seed_gnd_hash21(vec2(qcol, qrow) + vec2(47.3, 13.9));
			float q_edge = min(min(qfx, 1.0 - qfx), min(qfy, 1.0 - qfy));
			float q_mw = max(m_w * 0.95, 0.045);
			seam_val = seed_gnd_aa_seam_mask(q_edge, q_mw, cell_fw_max, eff_detail);
			float bevel = smoothstep(q_mw, q_mw + 0.09, q_edge);
			float brine_n = seed_gnd_noise2(world_xz * (1.8 / eff_scale) + vec2(5.4, -8.2));
			id_val = clamp(q_id * 0.68 + brine_n * 0.32, 0.0, 1.0);
			h_val = mix(0.12, mix(0.80, 0.96, q_id), bevel);
		}

		// Clean coping joint between timber deck and basalt quay edge
		float coping_seam = seed_gnd_aa_seam_mask(abs(bay_u - 0.78), 0.008, cell_fw_max * 0.2, eff_detail);
		seam_val = max(seam_val, coping_seam);
		h_val = mix(h_val, 0.16, coping_seam * 0.85);

		out_height = mix(macro_height, h_val, eff_detail);
		out_seam = seam_val;
		out_tile_id = mix(mix(0.5, macro_v, eff_aa), id_val, eff_detail);
		out_accent = quay_mask;
		out_secondary = nail_mask;
		return;
	}

	if (pid == PATTERN_4_RURAL_GRAVEL_STEPPING_STONES) {
		// Pattern 4: Packed warm earth & fine gravel carriage track flanked by grassy verges
		// and inset irregular stepping-stone slabs (2 cheap noise ops + 2 hashes, zero Voronoi).
		float bend = (macro_v - 0.5) * 1.45;
		float lane_u = abs(mod(world_xz.x + bend + 1024.0, 5.2) - 2.6);
		float verge_mask = clamp(landmarks.y + (1.0 - smoothstep(0.0, 0.30, lane_u)) * 0.28 * eff_detail, 0.0, 1.0);

		float pebble_n = seed_gnd_noise2(world_xz * (3.6 / eff_scale) + vec2(-9.1, 6.4));
		float gravel_h = seed_gnd_hash21(floor(world_xz * (11.5 / eff_scale)) + vec2(17.3, 41.9));
		float gravel_tone = mix(pebble_n, gravel_h, 0.45 * (1.0 - smoothstep(0.05, 0.18, cell_fw_max)));

		// Inset irregular stepping-stone slabs embedded along the packed carriage track
		vec2 sp = (world_xz + vec2(bend * 0.70, 0.0)) / (0.86 * eff_scale);
		vec2 si = floor(sp);
		vec2 sf = fract(sp);
		float has_stone = step(0.46, seed_gnd_hash21(si + vec2(53.1, 19.7)));
		vec2 s_rnd = seed_gnd_hash22(si + vec2(7.3, 31.9));
		vec2 sd = (sf - vec2(0.5) - (s_rnd - vec2(0.5)) * 0.26) * mix(vec2(1.88, 2.25), vec2(2.35, 1.85), s_rnd.x);
		float stone_r = length(sd) + (pebble_n - 0.5) * 0.22;
		float stone_mask = (1.0 - smoothstep(0.54, 0.70, stone_r)) * has_stone * (1.0 - verge_mask * 0.68) * eff_detail;
		float stone_rim = smoothstep(0.48, 0.64, stone_r) * (1.0 - smoothstep(0.64, 0.80, stone_r)) * has_stone * (1.0 - verge_mask * 0.68) * eff_detail;
		float stone_h = mix(0.48, mix(0.84, 0.98, s_rnd.y), 1.0 - smoothstep(0.44, 0.70, stone_r));

		float earth_h = 0.42 + gravel_tone * 0.24 + verge_mask * 0.14;
		float final_h = mix(earth_h, stone_h, stone_mask);
		float seam_val = clamp(stone_rim * 0.85 + (1.0 - gravel_tone) * 0.28 * (1.0 - stone_mask) * eff_detail, 0.0, 1.0);

		out_height = mix(macro_height, final_h, eff_detail);
		out_seam = seam_val;
		out_tile_id = mix(mix(0.5, macro_v, eff_aa), mix(gravel_tone, s_rnd.y, stone_mask), eff_detail);
		out_accent = stone_mask;
		out_secondary = verge_mask;
		return;
	}

	// Pattern 5: PATTERN_5_CRACKED_RUIN_ASHLAR
	// Fractured ancient monumental flagstone blocks with jagged diagonal fissures,
	// missing sunken stones, and creeping lichen/moss growth (2 cheap noises, 0 Voronoi, 0 fbm3).
	vec2 ap = world_xz / (vec2(1.15, 0.78) * eff_scale);
	float arow = floor(ap.y);
	float afy = fract(ap.y);
	float r_shift = mod(arow, 2.0) * 0.50 + (seed_gnd_hash21(vec2(arow, 9.7)) - 0.5) * 0.22;
	float acol = floor(ap.x + r_shift);
	float afx = fract(ap.x + r_shift);
	float block_id = seed_gnd_hash21(vec2(acol, arow) + vec2(43.1, 17.3));

	float block_edge = min(min(afx, 1.0 - afx), min(afy, 1.0 - afy));
	float ruin_mw = max(m_w * 1.18, 0.055);
	float block_seam = seed_gnd_aa_seam_mask(block_edge, ruin_mw, cell_fw_max, eff_detail);
	float block_bevel = smoothstep(ruin_mw, ruin_mw + max(ruin_mw * 1.4, cell_fw_max * 0.8), block_edge);

	// Missing / subsided sunken flagstones (~19% of blocks) + weathered per-slab settling tilt
	float sunken_roll = seed_gnd_hash21(vec2(acol, arow) + vec2(89.3, 61.7));
	float is_sunken = smoothstep(0.79, 0.85, sunken_roll);
	float slab_tilt = ((afx - 0.5) * (block_id - 0.5) + (afy - 0.5) * (sunken_roll - 0.5)) * 0.16;

	// Jagged diagonal fracture network across ancient blocks (1 single-octave noise + analytical zig-zag)
	vec2 fp = vec2(world_xz.x * 0.82 + world_xz.y * 0.57, -world_xz.x * 0.57 + world_xz.y * 0.82) / eff_scale;
	float n_crack = seed_gnd_noise2(fp * 1.35 + vec2(block_id * 5.0, -block_id * 3.0));
	float n_jag = abs(fract(fp.x * 2.15 + fp.y * 1.45 + macro_v * 0.85) - 0.5) * 2.0;
	float crack_dist = abs((n_crack - 0.5) + (n_jag - 0.5) * 0.26);
	float fissure = (1.0 - smoothstep(0.014, 0.052 + cell_fw_max * 0.25, crack_dist)) * (1.0 - is_sunken * 0.65) * eff_detail;

	float slab_h = mix(0.10, clamp(mix(0.76, 0.96, block_id) + slab_tilt, 0.55, 1.0), block_bevel);
	slab_h = mix(slab_h, 0.16 + n_jag * 0.12, is_sunken);
	slab_h = mix(slab_h, 0.06, fissure * 0.90);

	float combined_seam = clamp(max(block_seam, fissure), 0.0, 1.0);
	float lichen_patch = smoothstep(0.32, 0.74, n_crack * 0.62 + macro_v * 0.38);
	float moss_lichen = clamp(max(is_sunken * 0.78, combined_seam * 0.85) * (0.45 + 0.55 * lichen_patch), 0.0, 1.0);

	out_height = mix(macro_height, slab_h, eff_detail);
	out_seam = combined_seam;
	out_tile_id = mix(mix(0.5, macro_v, eff_aa), block_id, eff_detail);
	out_accent = clamp(max(is_sunken, fissure * 0.85), 0.0, 1.0) * eff_detail;
	out_secondary = mix(landmarks.y, moss_lichen, eff_detail);
}

// Companion linear-space PBR shading evaluator for all 6 reusable road & pavement patterns.
// Keeps albedo in linear space, calibrates dry/wet/metal/timber/foliage roughness, and routes
// crevice/fissure darkening cleanly to separate single-pass AO (NEVER baked into ALBEDO).
void seed_gnd_shade_road_pavement_pattern(
	int pattern_id,
	vec3 base_albedo,
	vec3 lith_mid,
	vec3 reg_paving_lin,
	vec3 reg_foliage_lin,
	float height_01,
	float seam_01,
	float tile_id_01,
	float accent_01,
	float secondary_01,
	float macro_var,
	float micro_grain,
	float style_w,
	float moss_scale,
	float aa_w,
	inout vec3 io_albedo,
	inout vec3 io_seam_col,
	inout float io_rough,
	inout float io_metal,
	inout float io_spec,
	inout float io_wet_boost,
	inout float io_ao_penalty
) {
	int pid = clamp(pattern_id, 0, 5);
	float jitter = (tile_id_01 - 0.5) * 0.20 * clamp(aa_w, 0.0, 1.0);
	float sw = clamp(style_w, 0.0, 1.0);
	float ms = clamp(moss_scale, 0.0, 1.5);

	if (pid == PATTERN_0_HERRINGBONE_FAN_COBBLE) {
		vec3 brick_warm = seed_gnd_srgb_to_linear(vec3(0.59, 0.53, 0.45));
		vec3 brick_cool = seed_gnd_srgb_to_linear(vec3(0.47, 0.45, 0.42));
		vec3 brick_col = mix(brick_cool, brick_warm, tile_id_01);
		brick_col = mix(brick_col, reg_paving_lin * 1.10, 0.28);
		brick_col = mix(brick_col, mix(v07_ground_stone_tint, lith_mid, 0.22), sw * 0.54);
		brick_col = mix(base_albedo, brick_col, 0.72) * (1.0 + jitter * 1.05);
		// Subtle lighter cut limestone soldier border strip
		brick_col = mix(brick_col, brick_col * 1.08, secondary_01 * 0.65);
		// Wheel-wear polishing brightens crown gently and lowers roughness
		brick_col = mix(brick_col, brick_col * 1.06, accent_01 * 0.55);
		io_albedo = brick_col;
		io_seam_col = mix(seed_gnd_srgb_to_linear(vec3(0.24, 0.22, 0.19)), v07_ground_mortar_tint, sw * 0.70);
		io_rough = clamp(mix(v07_ground_stone_roughness, max(v07_ground_stone_roughness - 0.10, 0.56), accent_01 * 0.75) + (tile_id_01 - 0.5) * 0.06, 0.56, 0.78);
		io_spec = mix(0.48, 0.60, accent_01 * 0.65);
		return;
	}

	if (pid == PATTERN_1_TRAVERTINE_BRASS_PLAZA) {
		vec3 trav_light = seed_gnd_srgb_to_linear(vec3(0.76, 0.71, 0.63));
		vec3 trav_vein = seed_gnd_srgb_to_linear(vec3(0.66, 0.61, 0.53));
		vec3 slab_col = mix(trav_vein, trav_light, tile_id_01);
		slab_col = mix(slab_col, v07_ground_stone_tint * 1.14, sw * 0.22);
		slab_col = mix(base_albedo, slab_col, 0.74) * (1.0 + jitter * 0.45);
		// Honed dark marble corner diamond medallion
		vec3 med_col = seed_gnd_srgb_to_linear(vec3(0.24, 0.23, 0.22)) * (0.94 + 0.12 * micro_grain);
		slab_col = mix(slab_col, med_col, secondary_01 * 0.88);
		io_albedo = slab_col;
		io_seam_col = seed_gnd_srgb_to_linear(vec3(0.21, 0.19, 0.17));
		io_rough = clamp(mix(0.60, 0.52, secondary_01 * 0.75) + (tile_id_01 - 0.5) * 0.05, 0.50, 0.72);
		io_spec = mix(0.54, 0.60, secondary_01);
		// Warm burnished brass geometric border strips & corner medallion rims
		if (accent_01 > 0.005) {
			vec3 brass_col = seed_gnd_srgb_to_linear(vec3(0.79, 0.63, 0.30)) * (0.92 + 0.16 * micro_grain);
			io_albedo = mix(io_albedo, brass_col, accent_01);
			io_metal = mix(io_metal, 0.88, accent_01);
			io_rough = mix(io_rough, clamp(0.30 + (micro_grain - 0.5) * 0.06, 0.25, 0.38), accent_01);
			io_spec = mix(io_spec, 0.72, accent_01);
		}
		return;
	}

	if (pid == PATTERN_2_MOSSY_RIVER_COBBLE_RUTS) {
		vec3 river_cool = seed_gnd_srgb_to_linear(vec3(0.41, 0.43, 0.44));
		vec3 river_warm = seed_gnd_srgb_to_linear(vec3(0.53, 0.49, 0.43));
		vec3 cob_col = mix(river_cool, river_warm, tile_id_01);
		cob_col = mix(cob_col, mix(v07_ground_stone_tint, lith_mid, 0.28), sw * 0.46);
		cob_col = mix(base_albedo, cob_col, 0.70) * (1.0 + jitter);
		vec3 moss_lin = mix(seed_gnd_srgb_to_linear(vec3(0.18, 0.30, 0.14)), mix(reg_foliage_lin, v07_ground_moss_tint, sw * 0.60), 0.55);
		vec3 dark_crevice = mix(seed_gnd_srgb_to_linear(vec3(0.18, 0.19, 0.18)), v07_ground_mortar_tint, sw * 0.65);
		float eff_moss = clamp(accent_01 * ms, 0.0, 1.0);
		io_seam_col = mix(dark_crevice, moss_lin, clamp(eff_moss * 0.88, 0.0, 0.90));
		// Creeping moss halo around wet cobble rims
		cob_col = mix(cob_col, moss_lin * 0.90, clamp(eff_moss * (1.0 - height_01) * 0.45, 0.0, 0.48));
		io_albedo = cob_col;
		io_rough = clamp(v07_ground_stone_roughness + (tile_id_01 - 0.5) * 0.08, 0.58, 0.78);
		io_spec = 0.48;
		// Damp puddles & darkened wet crevices in dual wagon-wheel ruts
		io_wet_boost = max(io_wet_boost, clamp(secondary_01 * 0.76 + seam_01 * 0.30, 0.0, 0.88));
		return;
	}

	if (pid == PATTERN_3_HARBOR_TIMBER_QUAY) {
		// Weathered salt-bleached dock timber planks + dark basalt quay flagstones + iron nails
		vec3 wood_salt = seed_gnd_srgb_to_linear(vec3(0.47, 0.44, 0.39));
		vec3 wood_tar = seed_gnd_srgb_to_linear(vec3(0.30, 0.25, 0.20));
		vec3 plank_col = mix(wood_tar, wood_salt, tile_id_01);
		float salt_crust = smoothstep(0.68, 0.96, height_01) * smoothstep(0.42, 0.84, macro_var) * 0.045 * clamp(aa_w, 0.0, 1.0);
		plank_col += vec3(salt_crust * 0.90, salt_crust * 0.92, salt_crust * 0.95);

		vec3 basalt_dark = seed_gnd_srgb_to_linear(vec3(0.28, 0.31, 0.35));
		vec3 basalt_lit = seed_gnd_srgb_to_linear(vec3(0.39, 0.41, 0.45));
		vec3 quay_col = mix(basalt_dark, basalt_lit, tile_id_01) * (1.0 + jitter * 0.65);

		vec3 dock_col = mix(plank_col, quay_col, accent_01);
		io_albedo = mix(base_albedo, dock_col, 0.78);
		io_seam_col = mix(seed_gnd_srgb_to_linear(vec3(0.11, 0.10, 0.09)), seed_gnd_srgb_to_linear(vec3(0.14, 0.17, 0.19)), accent_01);
		io_rough = clamp(mix(0.68, 0.62, accent_01) + (tile_id_01 - 0.5) * 0.08, 0.58, 0.76);
		io_spec = mix(0.45, 0.50, accent_01);
		// Damp brine-line weathering along dock planks and basalt quay blocks
		io_wet_boost = max(io_wet_boost, clamp(0.30 + accent_01 * 0.28 + seam_01 * 0.32 + (1.0 - macro_var) * 0.18, 0.0, 0.84));
		// Iron nail-head bands on timber planks
		if (secondary_01 > 0.005) {
			vec3 iron_col = mix(seed_gnd_srgb_to_linear(vec3(0.20, 0.20, 0.21)), seed_gnd_srgb_to_linear(vec3(0.29, 0.21, 0.15)), micro_grain * 0.45);
			io_albedo = mix(io_albedo, iron_col, secondary_01);
			io_metal = mix(io_metal, 0.78, secondary_01);
			io_rough = mix(io_rough, clamp(0.35 + (micro_grain - 0.5) * 0.06, 0.26, 0.42), secondary_01);
			io_spec = mix(io_spec, 0.68, secondary_01);
		}
		return;
	}

	if (pid == PATTERN_4_RURAL_GRAVEL_STEPPING_STONES) {
		// Packed warm earth & fine gravel carriage track + grassy verges + inset stepping stones
		vec3 earth_col = mix(seed_gnd_srgb_to_linear(vec3(0.38, 0.31, 0.22)), v07_ground_soil_tint, sw * 0.42);
		vec3 gravel_col = mix(seed_gnd_srgb_to_linear(vec3(0.55, 0.50, 0.43)), v07_ground_gravel_tint, sw * 0.42);
		vec3 track_col = mix(earth_col, gravel_col, clamp(tile_id_01 * 0.82 + 0.10, 0.0, 1.0));

		vec3 grass_a = seed_gnd_srgb_to_linear(vec3(0.24, 0.35, 0.18));
		vec3 grass_b = seed_gnd_srgb_to_linear(vec3(0.35, 0.43, 0.22));
		vec3 verge_col = mix(mix(grass_a, grass_b, macro_var), reg_foliage_lin, 0.48);

		vec3 step_stone = mix(seed_gnd_srgb_to_linear(vec3(0.47, 0.45, 0.41)), seed_gnd_srgb_to_linear(vec3(0.57, 0.54, 0.49)), tile_id_01);
		step_stone = mix(step_stone, mix(v07_ground_stone_tint, lith_mid, 0.35), sw * 0.45);

		vec3 combined = mix(track_col, verge_col, secondary_01);
		combined = mix(combined, step_stone, accent_01);
		io_albedo = mix(base_albedo, combined, 0.78);
		io_seam_col = mix(earth_col * 0.62, verge_col * 0.70, secondary_01);
		float base_r = mix(0.76, 0.74, secondary_01);
		io_rough = clamp(mix(base_r, 0.66, accent_01) + (tile_id_01 - 0.5) * 0.06, 0.58, 0.82);
		io_spec = mix(mix(0.38, 0.36, secondary_01), 0.48, accent_01);
		return;
	}

	// Pattern 5: PATTERN_5_CRACKED_RUIN_ASHLAR
	// Fractured ancient monumental flagstones + diagonal fissures + sunken stones + lichen/moss
	vec3 ruin_dark = seed_gnd_srgb_to_linear(vec3(0.38, 0.37, 0.35));
	vec3 ruin_light = seed_gnd_srgb_to_linear(vec3(0.52, 0.50, 0.45));
	vec3 ruin_stone = mix(ruin_dark, ruin_light, tile_id_01);
	ruin_stone = mix(ruin_stone, mix(v07_ground_stone_tint, lith_mid, 0.38), sw * 0.48) * (1.0 + jitter * 0.90);

	// Sunken / missing stone cavity filled with dark earth rubble
	vec3 rubble_earth = mix(seed_gnd_srgb_to_linear(vec3(0.20, 0.18, 0.15)), v07_ground_soil_tint, sw * 0.52);
	ruin_stone = mix(ruin_stone, rubble_earth, accent_01 * 0.78);

	// Pale sage lichen + deep creeping ruin moss along fissures, seams & sunken hollows
	vec3 lichen_col = seed_gnd_srgb_to_linear(vec3(0.41, 0.47, 0.34));
	vec3 moss_col = mix(seed_gnd_srgb_to_linear(vec3(0.18, 0.30, 0.15)), v07_ground_moss_tint, sw * 0.55);
	vec3 growth_col = mix(moss_col, lichen_col, clamp(macro_var * 0.70, 0.0, 0.72));
	float growth_w = clamp(secondary_01 * ms, 0.0, 1.0);
	ruin_stone = mix(ruin_stone, growth_col, clamp(growth_w * 0.62, 0.0, 0.68));

	io_albedo = mix(base_albedo, ruin_stone, 0.76);
	io_seam_col = mix(seed_gnd_srgb_to_linear(vec3(0.13, 0.13, 0.12)), growth_col * 0.85, clamp(growth_w * 0.75, 0.0, 0.80));
	io_rough = clamp(mix(0.71, 0.76, max(accent_01, growth_w)) + (tile_id_01 - 0.5) * 0.07, 0.58, 0.82);
	io_spec = mix(0.46, 0.36, max(accent_01 * 0.6, growth_w * 0.7));
	io_ao_penalty = max(io_ao_penalty, clamp(accent_01 * 0.65, 0.0, 0.70));
}

// -----------------------------------------------------------------------------
// 11. M1-07 Surface Array Procedural Cobble Conflict Guard & Natural Meadow Craft
//     Suppresses the legacy random-rotated 0.64 m world-space procedural cobble
//     overlay whenever native Texture2DArray Layout v2 is active so there is
//     never a dual fighting stone grid on roads, sidewalks, curbs, or plazas.
// -----------------------------------------------------------------------------
bool seed_gnd_allow_procedural_cobble_overlay(bool surface_array_enabled, int layout_version) {
	return !(surface_array_enabled && layout_version >= 2);
}

// Shared non-periodic Teardown micro-voxel meadow craft synthesizer (zero fbm3, zero loops,
// zero 4m wallpaper striping, zero smooth blurry airbrush) reused by Texture2DArray v2 & legacy paths.
// Quantizes botanical patch edges, per-voxel turf hue/value steps, clover/wildflower 1-voxel flecks,
// tiny field pebbles, and ragged loam micro-patches to crisp 12.5cm/25cm world-space voxels over
// non-periodic 18-48m landscape swells.
vec3 seed_gnd_eval_natural_meadow_craft(
	vec3 world_pos,
	vec3 world_normal,
	float wetness_01,
	float cam_dist,
	vec3 reg_foliage_lin,
	float harmony_str
) {
	// Distance-filtered Teardown 6.25cm/12.5cm/25cm voxel cascade (matches 0.0625m asset scale!)
	float aa062 = 1.0 - smoothstep(10.0, 26.0, cam_dist);
	float aa125 = 1.0 - smoothstep(22.0, 56.0, cam_dist);
	float aa250 = 1.0 - smoothstep(48.0, 115.0, cam_dist);

	vec2 cell062 = floor(world_pos.xz * 16.0);
	vec2 vpos062 = (cell062 + vec2(0.5)) * 0.0625;
	vec2 cell125 = floor(world_pos.xz * 8.0);
	vec2 vpos125 = (cell125 + vec2(0.5)) * 0.125;
	vec2 cell250 = floor(world_pos.xz * 4.0);
	vec2 vpos250 = (cell250 + vec2(0.5)) * 0.25;
	vec2 vpos_q = mix(vpos250, mix(vpos125, vpos062, aa062), max(aa062, aa125));
	vec2 sample_xz = mix(world_pos.xz, vpos_q, max(max(aa062, aa125), aa250 * 0.80));

	// Retuned mutually-rotated incommensurate macro sweep (18 / 29 / 48 m from worldgen_tuning.v1.json)
	// Breaks up flat meadows organically with zero axis-aligned periodicity or terraced-hill striping.
	float inv_w18 = 1.0 / max(ground_macro_sweep_wavelengths_m.x, 6.0);
	float inv_w29 = 1.0 / max(ground_macro_sweep_wavelengths_m.y, 10.0);
	float inv_w48 = 1.0 / max(ground_macro_sweep_wavelengths_m.z, 16.0);
	vec2 p48 = vec2(sample_xz.x * 0.78801075 + sample_xz.y * 0.61566148, -sample_xz.x * 0.61566148 + sample_xz.y * 0.78801075);
	float wx = seed_gnd_noise2(p48 * inv_w48 + vec2(17.1, -9.4)) - 0.5;
	float wz = seed_gnd_noise2(p48 * inv_w48 + vec2(-13.7, 23.2)) - 0.5;
	vec2 wp = sample_xz + vec2(wx, wz) * 6.4;

	vec2 wp_r23 = vec2(wp.x * 0.92050485 - wp.y * 0.39073113, wp.x * 0.39073113 + wp.y * 0.92050485);
	vec2 wp_r67 = vec2(wp.x * 0.39073113 - wp.y * 0.92050485, wp.x * 0.92050485 + wp.y * 0.39073113);
	float swell_48 = seed_gnd_noise2(p48 * inv_w48 + vec2(3.7, 11.9));
	float swell_29 = seed_gnd_noise2(wp_r67 * inv_w29 + vec2(-19.4, 8.2));
	float swell_18 = seed_gnd_noise2(wp_r23 * inv_w18 + vec2(23.1, -14.6));
	float broad_swell = clamp(swell_48 * 0.32 + swell_29 * 0.42 + swell_18 * 0.26, 0.0, 1.0);
	vec2 wp_rot = vec2(wp.x * 0.819 - wp.y * 0.574, wp.x * 0.574 + wp.y * 0.819);
	float mid_glade = seed_gnd_noise2(wp_rot * (inv_w18 * 2.15) + vec2(-19.4, 8.2));
	float clover_pocket = seed_gnd_noise2(wp_r23 * 0.31 - vec2(7.3, 15.8));
	float ragged_field = seed_gnd_noise2(wp_rot * 0.74 + vec2(21.4, -33.7));

	// Aperiodic per-voxel Teardown turf grain (6.25cm, 12.5cm & 25cm integer cell hashes)
	float h062_v = seed_gnd_hash21(cell062 + vec2(31.1, -17.9));
	float h062_c = seed_gnd_hash21(cell062 * 1.19 + vec2(-23.7, 47.3));
	float h062_f = seed_gnd_hash21(cell062 * 1.67 + vec2(19.3, 61.1));
	float h125_v = seed_gnd_hash21(cell125 + vec2(13.7, -29.3));
	float h125_c = seed_gnd_hash21(cell125 * 1.13 + vec2(-41.9, 17.3));
	float h250_v = seed_gnd_hash21(cell250 + vec2(-19.1, 37.7));
	float h250_c = seed_gnd_hash21(cell250 * 1.29 + vec2(29.3, -11.7));

	// Discrete 4-step micro-voxel value & hue quantization (fine Teardown micro-voxel turf)
	float q062 = floor(h062_v * 4.0) * 0.3333;
	float q125 = floor(h125_v * 4.0) * 0.3333;
	float q250 = floor(h250_v * 4.0) * 0.3333;
	float vox_val = mix(0.5, q250, aa250 * 0.60);
	vox_val = mix(vox_val, q125 * 0.72 + q250 * 0.28, aa125 * 0.85);
	vox_val = mix(vox_val, q062 * 0.65 + q125 * 0.35, aa062);
	float vox_hue = mix(0.5, h250_c, aa250 * 0.60);
	vox_hue = mix(vox_hue, h125_c * 0.70 + h250_c * 0.30, aa125 * 0.82);
	vox_hue = mix(vox_hue, h062_c * 0.62 + h125_c * 0.38, aa062);

	vec3 moss_trough = seed_gnd_srgb_to_linear(vec3(0.152, 0.282, 0.122));
	vec3 emerald_turf = seed_gnd_srgb_to_linear(vec3(0.258, 0.422, 0.160));
	vec3 clover_green = seed_gnd_srgb_to_linear(vec3(0.188, 0.378, 0.168));
	vec3 dry_upland = seed_gnd_srgb_to_linear(vec3(0.458, 0.478, 0.200));
	vec3 loam_peek = seed_gnd_srgb_to_linear(vec3(0.312, 0.248, 0.162));

	float slope_amt = clamp(1.0 - world_normal.y, 0.0, 1.0);
	float gentle_slope_dry = smoothstep(0.08, 0.42, slope_amt) * 0.36;
	// Quantized jagged patch thresholds: crisp ragged voxel transitions (never periodic hill stripes!)
	float dry_sig = broad_swell * 0.58 + mid_glade * 0.42 + gentle_slope_dry + (vox_hue - 0.5) * 0.15 * aa250;
	float dry_mask = smoothstep(0.46, 0.74, dry_sig) * (1.0 - clamp(wetness_01, 0.0, 1.0) * 0.78);
	float clover_sig = clover_pocket * 0.62 + (1.0 - mid_glade) * 0.38 + (vox_val - 0.5) * 0.16 * aa250;
	float clover_mask = smoothstep(0.44, 0.70, clover_sig) * (1.0 - dry_mask * 0.52);
	float trough_mask = 1.0 - smoothstep(0.20, 0.54, broad_swell * 0.58 + mid_glade * 0.42);

	vec3 col = mix(emerald_turf, moss_trough, trough_mask * 0.68);
	col = mix(col, clover_green, clover_mask * 0.60);
	col = mix(col, dry_upland, dry_mask * 0.64);

	// Per-voxel crisp stepped hue & value micro-granularity (Teardown 6.25cm-12.5cm tactility)
	vec3 warm_shift = vec3(1.10, 1.05, 0.90);
	vec3 cool_shift = vec3(0.90, 1.02, 0.97);
	col *= mix(cool_shift, warm_shift, vox_hue);
	col *= mix(0.84, 1.16, vox_val);

	// Ragged micro-voxel worn-loam & dry-thatch flecks (irregular voxel edges on slopes/dry knolls)
	float loam_sig = ragged_field * 0.60 + slope_amt * 1.25 + (1.0 - clover_pocket) * 0.26 + (h125_v - 0.5) * 0.22;
	float loam_vox = smoothstep(0.83, 0.90, loam_sig) * max(aa062, aa125 * 0.80);
	col = mix(col, loam_peek * mix(0.86, 1.14, h062_v), loam_vox * 0.68);

	// Delicate 6.25cm 1-voxel meadow buttercup/daisy flecks & tiny field pebbles (subtle, never confetti)
	if (aa062 > 0.02) {
		float fl_hit = step(0.986, h062_f) * smoothstep(0.38, 0.68, clover_mask) * aa062;
		vec3 fl_col = (h062_c > 0.48)
			? seed_gnd_srgb_to_linear(vec3(0.80, 0.78, 0.60))
			: seed_gnd_srgb_to_linear(vec3(0.76, 0.70, 0.28));
		col = mix(col, fl_col, fl_hit * 0.62);

		float peb_hit = step(0.988, fract(h062_f * 7.31 + h062_v * 3.17)) * smoothstep(0.24, 0.78, dry_mask + slope_amt * 1.4) * aa062;
		vec3 peb_col = mix(seed_gnd_srgb_to_linear(vec3(0.38, 0.40, 0.41)), seed_gnd_srgb_to_linear(vec3(0.52, 0.50, 0.45)), h062_c);
		col = mix(col, peb_col, peb_hit * 0.72);
	}

	col = mix(col, reg_foliage_lin * mix(0.86, 1.14, vox_val), clamp(harmony_str * 0.30, 0.0, 0.30));
	return col;
}

// Completely eliminates baked cow-pie ovals, charcoal outlines, white dots, and 4m
// brightness-gradient stripes in layer 0 meadow albedo, retaining only a subtle
// outlier-masked high-frequency luminance ripple over non-periodic botanical meadow craft.
vec3 seed_gnd_harmonize_meadow_texel(vec3 raw_lin, vec3 craft_meadow_lin, float detail_keep) {
	float r = raw_lin.r;
	float g = raw_lin.g;
	float b = raw_lin.b;
	float max_c = max(r, max(g, b));
	float rg_ratio = r / max(g, 0.005);

	float brown_blob = smoothstep(0.74, 0.90, rg_ratio) * (1.0 - smoothstep(0.11, 0.19, g));
	float dot_or_grey = max(
		smoothstep(0.075, 0.124, b),
		max(smoothstep(0.32, 0.46, max_c), smoothstep(0.80, 0.92, rg_ratio))
	);
	float dark_outline = 1.0 - smoothstep(0.070, 0.138, g);
	float outlier = clamp(max(brown_blob, max(dot_or_grey, dark_outline)), 0.0, 1.0);

	float keep = clamp(detail_keep, 0.0, 1.0);
	float blade_ratio = clamp(g / 0.215, 0.93, 1.07);
	return craft_meadow_lin * mix(1.0, blade_ratio, keep * (1.0 - outlier) * 0.45);
}

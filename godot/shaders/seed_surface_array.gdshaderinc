// M1-07: Unified Native Texture2DArray Ground, Road & Plaza PBR Surface Include
//
// Requires prior include of:
//   - res://shaders/seed_regional_material.gdshaderinc
//   - res://shaders/seed_voxel_response.gdshaderinc
//
// Shared seamlessly across:
//   - res://shaders/seed_terrain_triplanar_pbr.gdshader
//   - res://shaders/capital_cobble_relief.gdshader
//
// Design Contracts:
//   1. Samples 3 native Godot 4.7 Texture2DArray resources baked at 0.05m voxel
//      resolution (4m x 4m tile, 80x80 grid -> 160x160 / 320x320):
//        - surface_albedo_arr (sRGB, filter_nearest_mipmap_anisotropic)
//        - surface_normal_arr (linear tangent-space normal, renormalized mips)
//        - surface_ormh_arr   (linear RGBA: R=AO, G=roughness, B=puddle mask, A=height)
//   2. Consumes Layout v2 vertex ABI (`material_layout_version >= 2`):
//        - CUSTOM2 = [roadS_m, roadD_m, zoneId, gradeId]
//        - UV2     = [kit_primary, kit_secondary]
//        - COLOR   = [linear_tint.rgb, secondary_blend_a]
//      AND supports legacy Layout v1 (`material_layout_version == 1`) with zero regressions.
//   3. Zero dual fighting stone grids:
//        - Road/street zones (1..4, 7, 9..14) sample directional courses using continuous
//          road-aligned UV `(roadS_m / tile_m, roadD_m / tile_m)` with derivative tangent basis.
//        - Plaza zone (8) samples derivative-continuous polar/radial medallion UV around
//          plaza center with smooth outer apron blend to Cartesian paving.
//        - Natural terrain zones (0, 5, 6) sample cheap top-down `world_pos.xz / tile_m` on
//          flat/walkable surfaces (`n.y >= 0.70`) and switch cleanly to triplanar ONLY on
//          steep slopes (`n.y < 0.70`) to stay well within RTX 4060 ALU budget.
//   4. Distance-LOD anti-shimmer fade beyond 36..48m into pre-filtered macro mip tint
//      + calls `seed_surface_response(...)` for unified building/prop/ground materiality
//      across dawn_clear, noon_clear, overcast, rain, dusk, and night.
//   5. Physically grounded dry/wet puddle & Shadows-of-Doubt SSR response:
//      combines `ormh.b` puddle capacity + terrain wetness + weather `puddle_fill_01`
//      -> darkens wet crevices ~30% and drops active puddle roughness cleanly to 0.05-0.15.
//   6. Strictly single-pass AO (`AO`, `AO_LIGHT_AFFECT <= 0.24`), never double-baked in ALBEDO.

// -----------------------------------------------------------------------------
// 1. Frozen SurfaceZone & 24-Layer Surface Kit Binding v2 Constants
//    Locked 1:1 with:
//      - rust/seed_core/src/relief/street_section.rs::surface_kits (`0..=23`)
//      - data/asset_standards/surface_binding.v2.json
// -----------------------------------------------------------------------------
const int SEED_SA_BINDING_VERSION = 2;
const int SEED_SA_KIT_COUNT       = 24;

const int SEED_SA_KIT_NATURAL_MEADOW        = 0;
const int SEED_SA_KIT_NATURAL_SOIL          = 1;
const int SEED_SA_KIT_NATURAL_SCREE         = 2;
const int SEED_SA_KIT_NATURAL_ROCK          = 3;
const int SEED_SA_KIT_NATURAL_FOREST_DUFF   = 4;
const int SEED_SA_KIT_NATURAL_SAND          = 5;
const int SEED_SA_KIT_ASHLAR_CEREMONIAL     = 6;
const int SEED_SA_KIT_COBBLE_COMMERCIAL     = 7;
const int SEED_SA_KIT_COBBLE_RESIDENTIAL    = 8;
const int SEED_SA_KIT_COBBLE_POST_ROAD      = 9;
const int SEED_SA_KIT_GUTTER_CHANNEL_STONE  = 10;
const int SEED_SA_KIT_GUTTER_IRON_GRATE     = 11;
const int SEED_SA_KIT_CURB_DRESSED_STONE    = 12;
const int SEED_SA_KIT_SIDEWALK_FLAGSTONE    = 13;
const int SEED_SA_KIT_FRONTAGE_APRON_TILE   = 14;
const int SEED_SA_KIT_PLAZA_MOSAIC_ASHLAR   = 15;
const int SEED_SA_KIT_QUAY_HARBOR_SLAB      = 16;
const int SEED_SA_KIT_CROSSING_SETT         = 17;
const int SEED_SA_KIT_STAIR_TREAD_STONE     = 18;
const int SEED_SA_KIT_BRIDGE_DECK_MASONRY   = 19;
const int SEED_SA_KIT_RUTTED_EARTH_TRACK    = 20;
const int SEED_SA_KIT_GRAVEL_SHOULDER       = 21;
const int SEED_SA_KIT_TRAIL_COMPACTED_DUFF  = 22;
const int SEED_SA_KIT_TREE_PIT_MULCH_SOIL   = 23;

const int SEED_SA_ZONE_NATURAL     = 0;
const int SEED_SA_ZONE_CARRIAGEWAY = 1;
const int SEED_SA_ZONE_GUTTER      = 2;
const int SEED_SA_ZONE_CURB        = 3;
const int SEED_SA_ZONE_SIDEWALK    = 4;
const int SEED_SA_ZONE_GREENBELT   = 5;
const int SEED_SA_ZONE_TREE_PIT    = 6;
const int SEED_SA_ZONE_FRONTAGE    = 7;
const int SEED_SA_ZONE_PLAZA       = 8;
const int SEED_SA_ZONE_QUAY        = 9;
const int SEED_SA_ZONE_TRAIL       = 10;
const int SEED_SA_ZONE_SHOULDER    = 11;
const int SEED_SA_ZONE_CROSSING    = 12;
const int SEED_SA_ZONE_STAIRS      = 13;
const int SEED_SA_ZONE_BRIDGE      = 14;

// -----------------------------------------------------------------------------
// 2. Public Texture2DArray Samplers & ABI / Weather Uniforms
// -----------------------------------------------------------------------------
uniform sampler2DArray surface_albedo_arr : source_color, filter_nearest_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray surface_normal_arr : hint_normal, filter_nearest_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray surface_ormh_arr : filter_nearest_mipmap_anisotropic, repeat_enable;

uniform bool use_surface_array = false;
uniform int material_layout_version : hint_range(1, 2) = 1;
uniform int surface_array_layer_count : hint_range(1, 256) = 24;
uniform float surface_array_tile_m : hint_range(1.0, 16.0) = 4.0;
uniform float surface_array_blend_strength : hint_range(0.0, 1.0) = 1.0;
uniform float surface_array_normal_strength : hint_range(0.0, 2.0) = 1.0;
uniform float surface_array_lod_start_m : hint_range(16.0, 96.0) = 36.0;
uniform float surface_array_lod_end_m : hint_range(24.0, 128.0) = 48.0;
uniform float surface_array_triplanar_ny_threshold : hint_range(0.35, 0.90) = 0.70;
uniform float surface_array_exposure_factor : hint_range(0.05, 3.0) = 1.0;

// Plaza radial/polar medallion UV & outer apron blend controls (zoneId == 8)
uniform vec2 surface_plaza_center_xz = vec2(0.0, 0.0);
uniform bool surface_plaza_use_world_center = false;
uniform float surface_plaza_radial_scale : hint_range(0.1, 4.0) = 1.0;
uniform float surface_plaza_apron_radius_m : hint_range(2.0, 64.0) = 18.0;
uniform float surface_plaza_polar_blend : hint_range(0.0, 1.0) = 0.88;

// Weather / wet puddle / SSR controls (bound automatically by seed_atmosphere_weather_v2.gd)
uniform float puddle_fill_01 : hint_range(0.0, 1.0) = 0.0;
uniform float rain_intensity_01 : hint_range(0.0, 1.0) = 0.0;
uniform float snow_cover_01 : hint_range(0.0, 1.0) = 0.0;
uniform float surface_wet_crevice_darken : hint_range(0.0, 0.55) = 0.30;
uniform float surface_puddle_roughness_min : hint_range(0.02, 0.15) = 0.05;
uniform float surface_puddle_roughness_max : hint_range(0.08, 0.25) = 0.15;
uniform float surface_puddle_ssr_specular : hint_range(0.50, 1.0) = 0.94;

// Natural riverbank stratification & shoreline capillary collar controls (WP-WATER-SHORE-GROUND-CRAFT)
uniform float surface_bank_stratification_strength : hint_range(0.0, 1.0) = 0.85;
uniform float surface_shore_capillary_height_m : hint_range(0.05, 1.5) = 0.38;

// WP-A1 Ground Spine: config-driven vertical riser & retaining masonry controls (worldgen_tuning.v1.json)
uniform float ground_riser_normal_y_threshold : hint_range(0.35, 0.80) = 0.55;
uniform int ground_riser_root_loam_kit : hint_range(0, 23) = 14;
uniform int ground_riser_strata_kit : hint_range(0, 23) = 1;
uniform int ground_retaining_masonry_pri_kit : hint_range(0, 23) = 6;
uniform int ground_retaining_masonry_sec_kit : hint_range(0, 23) = 12;
uniform int ground_retaining_masonry_trigger_kit : hint_range(0, 23) = 7;

// -----------------------------------------------------------------------------
// 3. Public Surface Array Evaluation Struct
// -----------------------------------------------------------------------------
struct SeedSurfaceArrayResult {
	vec3 albedo;
	vec3 world_normal;
	float roughness;
	float metallic;
	float specular;
	float ao;
	float ao_light_affect;
	float clearcoat;
	float clearcoat_roughness;
	float puddle_mask;
	float effective_wetness;
	float marsh_mud_w;
	float marsh_capillary_w;
	float marsh_noise_coarse;
	float marsh_noise_mid;
};

// -----------------------------------------------------------------------------
// 4. Mode & Zone Classification Helpers (`seed_sa_*`)
// -----------------------------------------------------------------------------
bool seed_sa_is_v2_active() {
	return use_surface_array && (material_layout_version >= 2);
}

bool seed_sa_is_v1_array_active() {
	return use_surface_array && (material_layout_version == 1);
}

bool seed_sa_is_natural_zone(int zone_id) {
	return (zone_id == SEED_SA_ZONE_NATURAL)
		|| (zone_id == SEED_SA_ZONE_GREENBELT)
		|| (zone_id == SEED_SA_ZONE_TREE_PIT);
}

bool seed_sa_is_road_aligned_zone(int zone_id) {
	return (zone_id == SEED_SA_ZONE_CARRIAGEWAY)
		|| (zone_id == SEED_SA_ZONE_GUTTER)
		|| (zone_id == SEED_SA_ZONE_CURB)
		|| (zone_id == SEED_SA_ZONE_SIDEWALK)
		|| (zone_id == SEED_SA_ZONE_FRONTAGE)
		|| (zone_id == SEED_SA_ZONE_QUAY)
		|| (zone_id == SEED_SA_ZONE_TRAIL)
		|| (zone_id == SEED_SA_ZONE_SHOULDER)
		|| (zone_id == SEED_SA_ZONE_CROSSING)
		|| (zone_id == SEED_SA_ZONE_STAIRS)
		|| (zone_id == SEED_SA_ZONE_BRIDGE);
}

// Guards against terrain meshes that pack shore wetness (0..1) into CUSTOM2.z
// while leaving CUSTOM2.xy == (0, 0). Recovers natural zone & wetness cleanly.
void seed_sa_resolve_natural_zone_wetness(
	vec2 road_sd,
	vec2 ddx_sd,
	vec2 ddy_sd,
	int raw_zone_id,
	float custom2_z_raw,
	float raw_pri_layer,
	float in_wetness,
	out int out_zone_id,
	out float out_wetness
) {
	bool road_uv_valid = (dot(road_sd, road_sd) > 1e-6)
		|| (dot(ddx_sd, ddx_sd) + dot(ddy_sd, ddy_sd) > 1e-8);
	out_zone_id = raw_zone_id;
	out_wetness = clamp(in_wetness, 0.0, 1.0);
	if (!road_uv_valid && raw_zone_id != SEED_SA_ZONE_PLAZA) {
		if (raw_pri_layer <= 5.5 && custom2_z_raw > 0.001 && custom2_z_raw <= 1.05) {
			out_zone_id = SEED_SA_ZONE_NATURAL;
			out_wetness = max(out_wetness, clamp(custom2_z_raw, 0.0, 1.0));
		} else if (seed_sa_is_road_aligned_zone(raw_zone_id)) {
			out_zone_id = SEED_SA_ZONE_NATURAL;
		}
	}
}

float seed_sa_clamp_layer(float raw_layer) {
	float max_idx = max(float(surface_array_layer_count - 1), 0.0);
	return clamp(floor(raw_layer + 0.5), 0.0, max_idx);
}

// Maps 24-kit layer index (0..=23) to canonical semantic material ID for seed_surface_response().
// Locked 1:1 with data/asset_standards/surface_binding.v2.json (`semanticId`).
int seed_sa_kit_to_semantic_id(int kit_id, int zone_id) {
	if (kit_id == SEED_SA_KIT_GUTTER_IRON_GRATE) {
		return 11; // gutter_iron_grate -> iron
	}
	if (kit_id == SEED_SA_KIT_NATURAL_MEADOW) {
		return 22; // natural_meadow -> foliage
	}
	if (kit_id == SEED_SA_KIT_NATURAL_SOIL || kit_id == SEED_SA_KIT_NATURAL_FOREST_DUFF || kit_id == SEED_SA_KIT_RUTTED_EARTH_TRACK || kit_id == SEED_SA_KIT_TRAIL_COMPACTED_DUFF || kit_id == SEED_SA_KIT_TREE_PIT_MULCH_SOIL) {
		return 23; // soil / forest_duff / rutted_earth / trail / tree_pit -> soil
	}
	if (kit_id == SEED_SA_KIT_NATURAL_SAND) {
		return 24; // natural_sand -> sand
	}
	if (kit_id == SEED_SA_KIT_FRONTAGE_APRON_TILE) {
		return 6; // frontage_apron_tile -> tile
	}
	if (kit_id == SEED_SA_KIT_ASHLAR_CEREMONIAL || kit_id == SEED_SA_KIT_CURB_DRESSED_STONE || kit_id == SEED_SA_KIT_SIDEWALK_FLAGSTONE || kit_id == SEED_SA_KIT_PLAZA_MOSAIC_ASHLAR || kit_id == SEED_SA_KIT_QUAY_HARBOR_SLAB) {
		return 3; // ceremonial ashlar / curb / sidewalk / plaza mosaic / quay slab -> ashlar
	}
	if (zone_id == SEED_SA_ZONE_GREENBELT) {
		return 22;
	}
	return 2; // stone / cobble / scree / rock / gutter / crossing / stairs / bridge / shoulder
}

// -----------------------------------------------------------------------------
// 5. Tangent Basis & Texture2DArray Sampling Helpers
// -----------------------------------------------------------------------------
vec3 seed_sa_decode_normal(vec4 n_sample) {
	vec3 ts = vec3(n_sample.xy * 2.0 - 1.0, n_sample.z * 2.0 - 1.0);
	float len_sq = dot(ts, ts);
	if (len_sq < 1e-5) {
		return vec3(0.0, 0.0, 1.0);
	}
	return ts * inversesqrt(len_sq);
}

// Constructs orthonormal world tangent basis (T, B) aligned to arbitrary continuous UV field
// via screen-space derivatives (supports curved road (s, d) without vertex tangents).
void seed_sa_cotangent_basis(
	vec3 world_pos,
	vec3 world_n,
	vec2 uv,
	vec3 fallback_t,
	out vec3 out_t,
	out vec3 out_b
) {
	vec3 dp1 = dFdx(world_pos);
	vec3 dp2 = dFdy(world_pos);
	vec2 duv1 = dFdx(uv);
	vec2 duv2 = dFdy(uv);

	vec3 dp2perp = cross(dp2, world_n);
	vec3 dp1perp = cross(world_n, dp1);
	vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
	vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
	float invmax = max(dot(T, T), dot(B, B));

	if (invmax > 1e-10) {
		float inv_scale = inversesqrt(invmax);
		T *= inv_scale;
		B *= inv_scale;
		T = normalize(T - world_n * dot(T, world_n));
		B = normalize(B - world_n * dot(B, world_n));
		out_t = T;
		out_b = B;
	} else {
		vec3 ft = fallback_t - world_n * dot(fallback_t, world_n);
		if (dot(ft, ft) < 1e-5) {
			ft = vec3(0.0, 0.0, 1.0) - world_n * world_n.z;
		}
		out_t = normalize(ft);
		out_b = normalize(cross(world_n, out_t));
	}
}

void seed_sa_sample_planar_grad(
	vec2 uv,
	vec2 uv_ddx,
	vec2 uv_ddy,
	float layer_idx,
	float lod_fade,
	out vec3 out_albedo,
	out vec3 out_ts_normal,
	out vec4 out_ormh
) {
	vec3 coord = vec3(uv, layer_idx);
	vec3 alb_fine = textureGrad(surface_albedo_arr, coord, uv_ddx, uv_ddy).rgb;
	// Sample 1x1 mean mip (lod 7.5) + smooth continuous world-space variation so distant
	// surfaces never degrade into 40cm nearest-filtered mip 4 mosaic blocks.
	vec3 mean_coord = vec3(0.5, 0.5, layer_idx);
	float macro_var = mix(0.93, 1.07, seed_gnd_noise2(uv * 0.42 + vec2(3.7, -9.1)));
	vec3 alb_macro = textureLod(surface_albedo_arr, mean_coord, 7.5).rgb * macro_var;
	out_albedo = mix(alb_macro, alb_fine, lod_fade);

	vec4 n_raw = textureGrad(surface_normal_arr, coord, uv_ddx, uv_ddy);
	out_ts_normal = normalize(mix(vec3(0.0, 0.0, 1.0), seed_sa_decode_normal(n_raw), lod_fade));

	vec4 ormh_fine = textureGrad(surface_ormh_arr, coord, uv_ddx, uv_ddy);
	vec4 ormh_macro = textureLod(surface_ormh_arr, mean_coord, 7.5);
	out_ormh = mix(ormh_macro, ormh_fine, lod_fade);
}

// Harmonizes per-layer natural kit outlier blobs (e.g. scree yellow-ochre edge patches)
// and computes smooth grid-free macro targets for natural kits 0..5.
vec3 seed_sa_clean_natural_kit_albedo(vec3 raw_lin, float layer_idx, vec3 craft_meadow_lin, float detail_keep) {
	if (layer_idx < 0.5) {
		return seed_gnd_harmonize_meadow_texel(raw_lin, craft_meadow_lin, detail_keep);
	}
	if (layer_idx > 1.5 && layer_idx < 2.5) {
		// Neutralize bright yellow-ochre edge blotches on layer 2 (natural_scree) into cool river pebble slate
		float yellow_blob = smoothstep(1.32, 1.58, raw_lin.r / max(raw_lin.b, 0.005))
			* smoothstep(1.18, 1.42, raw_lin.g / max(raw_lin.b, 0.005))
			* smoothstep(0.11, 0.18, raw_lin.r);
		vec3 slate_pebble = vec3(0.118, 0.128, 0.136);
		return mix(raw_lin, slate_pebble, clamp(yellow_blob, 0.0, 1.0));
	}
	return raw_lin;
}

vec3 seed_sa_natural_far_macro_albedo(vec2 uv_plane, float layer_idx, vec3 craft_meadow_lin) {
	if (layer_idx < 0.5) {
		return craft_meadow_lin;
	}
	vec3 mean_alb = textureLod(surface_albedo_arr, vec3(0.5, 0.5, layer_idx), 7.5).rgb;
	float n_a = seed_gnd_noise2(uv_plane * 0.34 + vec2(11.3, -17.9));
	float n_b = seed_gnd_noise2(uv_plane * 0.92 + vec2(-23.4, 7.2));
	float tone = mix(0.86, 1.14, n_a * 0.65 + n_b * 0.35);
	vec3 chroma = vec3(1.0 + (n_a - 0.5) * 0.08, 1.0 + (n_b - 0.5) * 0.04, 1.0 - (n_a - 0.5) * 0.09);
	return mean_alb * tone * chroma;
}

// Deterministic 3-vertex simplex-triangle hex lattice for zero-periodicity stochastic tiling
// (Heitz & Neyret / Deliot 2019: 3 taps, zero loops, completely eliminates wallpaper striping).
void seed_sa_hex_simplex(vec2 p, out vec2 v1, out vec2 v2, out vec2 v3, out vec3 weights) {
	vec2 sp = vec2(p.x * 1.15470054, p.y - p.x * 0.57735027);
	vec2 f = floor(sp);
	vec2 fr = sp - f;
	if (fr.x + fr.y <= 1.0) {
		v1 = f;
		v2 = f + vec2(1.0, 0.0);
		v3 = f + vec2(0.0, 1.0);
		weights = vec3(1.0 - fr.x - fr.y, fr.x, fr.y);
	} else {
		v1 = f + vec2(1.0, 1.0);
		v2 = f + vec2(1.0, 0.0);
		v3 = f + vec2(0.0, 1.0);
		weights = vec3(fr.x + fr.y - 1.0, 1.0 - fr.y, 1.0 - fr.x);
	}
}

void seed_sa_hex_tap_xform(vec2 cell_id, vec2 uv, vec2 ddx, vec2 ddy, out vec2 out_uv, out vec2 out_ddx, out vec2 out_ddy, out vec2 out_cs) {
	float h1 = seed_gnd_hash21(cell_id * 1.37 + vec2(11.3, 27.9));
	float h2 = seed_gnd_hash21(cell_id * 2.13 + vec2(-19.7, 5.1));
	float ang = floor(seed_gnd_hash21(cell_id * 3.41 + vec2(7.3, -13.1)) * 6.0) * 1.04719755;
	float c = cos(ang);
	float s = sin(ang);
	out_cs = vec2(c, s);
	out_uv = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y) + vec2(h1, h2) * 3.17;
	out_ddx = vec2(c * ddx.x - s * ddx.y, s * ddx.x + c * ddx.y);
	out_ddy = vec2(c * ddy.x - s * ddy.y, s * ddy.x + c * ddy.y);
}

// Non-periodic stochastic hex-tiling natural planar sampler with zero 4m wallpaper repetition,
// zero mowed-lawn striping, and zero 40cm nearest-mip grid blocks on hillsides and riverbanks.
void seed_sa_sample_natural_organic_plane(
	vec2 uv,
	vec2 uv_ddx,
	vec2 uv_ddy,
	float layer_idx,
	float nat_lod_fade,
	vec3 craft_meadow_lin,
	out vec3 out_albedo,
	out vec3 out_ts_normal,
	out vec4 out_ormh
) {
	// Screen-space UV footprint fade: smoothly transition into continuous world-space macro
	// before nearest-filtered mip 3..5 mosaic blocks ever appear on grazing slopes or far banks.
	float px_uv_fp = max(length(uv_ddx), length(uv_ddy));
	float fp_fade = 1.0 - smoothstep(0.022, 0.056, px_uv_fp);
	float eff_detail = clamp(nat_lod_fade * fp_fade, 0.0, 1.0);

	vec3 alb_macro = seed_sa_natural_far_macro_albedo(uv, layer_idx, craft_meadow_lin);
	vec4 ormh_macro = (layer_idx < 0.5)
		? vec4(0.94, 0.82, 0.16, 0.52)
		: textureLod(surface_ormh_arr, vec3(0.5, 0.5, layer_idx), 7.5);
	if (eff_detail <= 0.005) {
		out_albedo = alb_macro;
		out_ts_normal = vec3(0.0, 0.0, 1.0);
		out_ormh = ormh_macro;
		return;
	}

	// Kit 0 (natural_meadow): crisp Teardown 6.25cm/12.5cm micro-voxel stepped height-bevel normals & crease AO
	// (matches 0.0625m asset voxel pitch with smooth footprint AA; zero stripes, zero blurry airbrush).
	if (layer_idx < 0.5) {
		float vox_cells_per_uv = 64.0; // 4.0m tile / 64 = 0.0625m (6.25cm micro-voxel cell)
		float aa062 = 1.0 - smoothstep(0.009, 0.028, px_uv_fp);
		float aa125 = 1.0 - smoothstep(0.022, 0.062, px_uv_fp);
		vec2 g062 = uv * vox_cells_per_uv;
		vec2 c062 = floor(g062);
		vec2 f062 = fract(g062);
		float h_c = floor(seed_gnd_hash21(c062 + vec2(31.1, -17.9)) * 4.0) * 0.3333;
		float h_px = floor(seed_gnd_hash21(c062 + vec2(32.1, -17.9)) * 4.0) * 0.3333;
		float h_nx = floor(seed_gnd_hash21(c062 + vec2(30.1, -17.9)) * 4.0) * 0.3333;
		float h_py = floor(seed_gnd_hash21(c062 + vec2(31.1, -16.9)) * 4.0) * 0.3333;
		float h_ny = floor(seed_gnd_hash21(c062 + vec2(31.1, -18.9)) * 4.0) * 0.3333;
		float bx = (1.0 - smoothstep(0.0, 0.24, f062.x)) * (h_nx - h_c)
			+ smoothstep(0.76, 1.0, f062.x) * (h_c - h_px);
		float by = (1.0 - smoothstep(0.0, 0.24, f062.y)) * (h_ny - h_c)
			+ smoothstep(0.76, 1.0, f062.y) * (h_c - h_py);

		vec2 g125 = uv * (vox_cells_per_uv * 0.5);
		vec2 c125 = floor(g125);
		vec2 f125 = fract(g125);
		float h2_c = floor(seed_gnd_hash21(c125 + vec2(13.7, -29.3)) * 4.0) * 0.3333;
		float h2_px = floor(seed_gnd_hash21(c125 + vec2(14.7, -29.3)) * 4.0) * 0.3333;
		float h2_nx = floor(seed_gnd_hash21(c125 + vec2(12.7, -29.3)) * 4.0) * 0.3333;
		float h2_py = floor(seed_gnd_hash21(c125 + vec2(13.7, -28.3)) * 4.0) * 0.3333;
		float h2_ny = floor(seed_gnd_hash21(c125 + vec2(13.7, -30.3)) * 4.0) * 0.3333;
		float b2x = (1.0 - smoothstep(0.0, 0.26, f125.x)) * (h2_nx - h2_c)
			+ smoothstep(0.74, 1.0, f125.x) * (h2_c - h2_px);
		float b2y = (1.0 - smoothstep(0.0, 0.26, f125.y)) * (h2_ny - h2_c)
			+ smoothstep(0.74, 1.0, f125.y) * (h2_c - h2_py);

		vec2 v_grad = vec2(bx, by) * (0.34 * aa062) + vec2(b2x, b2y) * (0.28 * aa125);
		vec3 tn_fine = normalize(vec3(v_grad.x, v_grad.y, 1.0));
		float rim_d = min(min(f062.x, 1.0 - f062.x), min(f062.y, 1.0 - f062.y));
		float crease = (1.0 - smoothstep(0.0, 0.18, rim_d)) * aa062 * 0.12;
		float turf_h = mix(h2_c, h_c * 0.65 + h2_c * 0.35, aa062);
		vec4 ormh_fine = vec4(clamp(mix(0.84, 1.0, turf_h) - crease, 0.72, 1.0), mix(0.75, 0.90, 1.0 - turf_h), 0.16, turf_h);
		out_albedo = craft_meadow_lin;
		out_ormh = mix(ormh_macro, ormh_fine, max(aa062, aa125));
		out_ts_normal = normalize(mix(vec3(0.0, 0.0, 1.0), tn_fine, max(aa062, aa125)));
		return;
	}

	// Clamp gradient magnitude so textureGrad never jumps into coarse nearest-mip blocks
	float g_scale = min(1.0, 0.022 / max(px_uv_fp, 1e-5));
	vec2 ddx_s = uv_ddx * g_scale;
	vec2 ddy_s = uv_ddy * g_scale;

	// True 3-vertex stochastic hex-tiling for natural kits 1..5 (soil, scree, cobble, moss, sand)
	vec2 h_v1, h_v2, h_v3;
	vec3 h_w;
	seed_sa_hex_simplex(uv * 0.52, h_v1, h_v2, h_v3, h_w);

	vec2 uv1, ddx1, ddy1, cs1;
	vec2 uv2, ddx2, ddy2, cs2;
	vec2 uv3, ddx3, ddy3, cs3;
	seed_sa_hex_tap_xform(h_v1, uv, ddx_s, ddy_s, uv1, ddx1, ddy1, cs1);
	seed_sa_hex_tap_xform(h_v2, uv, ddx_s, ddy_s, uv2, ddx2, ddy2, cs2);
	seed_sa_hex_tap_xform(h_v3, uv, ddx_s, ddy_s, uv3, ddx3, ddy3, cs3);

	vec3 alb1 = seed_sa_clean_natural_kit_albedo(textureGrad(surface_albedo_arr, vec3(uv1, layer_idx), ddx1, ddy1).rgb, layer_idx, craft_meadow_lin, eff_detail);
	vec3 alb2 = seed_sa_clean_natural_kit_albedo(textureGrad(surface_albedo_arr, vec3(uv2, layer_idx), ddx2, ddy2).rgb, layer_idx, craft_meadow_lin, eff_detail);
	vec3 alb3 = seed_sa_clean_natural_kit_albedo(textureGrad(surface_albedo_arr, vec3(uv3, layer_idx), ddx3, ddy3).rgb, layer_idx, craft_meadow_lin, eff_detail);

	vec4 ormh1 = textureGrad(surface_ormh_arr, vec3(uv1, layer_idx), ddx1, ddy1);
	vec4 ormh2 = textureGrad(surface_ormh_arr, vec3(uv2, layer_idx), ddx2, ddy2);
	vec4 ormh3 = textureGrad(surface_ormh_arr, vec3(uv3, layer_idx), ddx3, ddy3);

	vec3 r1 = seed_sa_decode_normal(textureGrad(surface_normal_arr, vec3(uv1, layer_idx), ddx1, ddy1));
	vec3 r2 = seed_sa_decode_normal(textureGrad(surface_normal_arr, vec3(uv2, layer_idx), ddx2, ddy2));
	vec3 r3 = seed_sa_decode_normal(textureGrad(surface_normal_arr, vec3(uv3, layer_idx), ddx3, ddy3));
	vec3 tn1 = normalize(vec3(cs1.x * r1.x + cs1.y * r1.y, -cs1.y * r1.x + cs1.x * r1.y, r1.z));
	vec3 tn2 = normalize(vec3(cs2.x * r2.x + cs2.y * r2.y, -cs2.y * r2.x + cs2.x * r2.y, r2.z));
	vec3 tn3 = normalize(vec3(cs3.x * r3.x + cs3.y * r3.y, -cs3.y * r3.x + cs3.x * r3.y, r3.z));

	// Height-sharpened smooth stochastic hex weights prevent ghosting while removing all periodicity
	vec3 bw = pow(max(h_w, vec3(1e-4)), vec3(3.0)) * (vec3(0.45) + vec3(ormh1.a, ormh2.a, ormh3.a) * 0.55);
	bw /= max(bw.x + bw.y + bw.z, 1e-4);

	vec3 alb_fine = alb1 * bw.x + alb2 * bw.y + alb3 * bw.z;
	vec4 ormh_fine = ormh1 * bw.x + ormh2 * bw.y + ormh3 * bw.z;
	vec3 tn_fine = normalize(tn1 * bw.x + tn2 * bw.y + tn3 * bw.z);

	out_albedo = mix(alb_macro, alb_fine, eff_detail);
	out_ormh = mix(ormh_macro, ormh_fine, eff_detail);
	out_ts_normal = normalize(mix(vec3(0.0, 0.0, 1.0), tn_fine, eff_detail));
}

// Samples natural terrain: cheap single planar XZ projection when flat (`n.y >= threshold`),
// smoothly switching to weight-guarded triplanar projection ONLY on steep slopes (`n.y < threshold`).
// Uses dual-scale rotated anti-tiling & cow-pie elimination for natural kits (0..5).
void seed_sa_sample_natural_layer_craft(
	vec3 world_pos,
	vec3 world_n,
	float inv_tile,
	float layer_idx,
	float lod_fade,
	vec3 craft_meadow_lin,
	vec2 ddx_xz,
	vec2 ddy_xz,
	vec2 ddx_zy,
	vec2 ddy_zy,
	vec2 ddx_xy,
	vec2 ddy_xy,
	out vec3 out_albedo,
	out vec3 out_world_normal,
	out vec4 out_ormh
) {
	bool is_natural_kit = (layer_idx <= 5.5);
	vec2 uv_y = world_pos.xz * inv_tile;
	vec3 alb_y;
	vec3 tn_y;
	vec4 ormh_y;
	if (is_natural_kit) {
		seed_sa_sample_natural_organic_plane(uv_y, ddx_xz, ddy_xz, layer_idx, lod_fade, craft_meadow_lin, alb_y, tn_y, ormh_y);
	} else {
		seed_sa_sample_planar_grad(uv_y, ddx_xz, ddy_xz, layer_idx, lod_fade, alb_y, tn_y, ormh_y);
	}

	// Top-down world normal from XZ tangent space
	vec3 wn_y = normalize(vec3(
		world_n.x + tn_y.x * surface_array_normal_strength,
		world_n.y,
		world_n.z + tn_y.y * surface_array_normal_strength
	));

	float ny_thresh = clamp(surface_array_triplanar_ny_threshold, 0.35, 0.90);
	if (world_n.y >= ny_thresh) {
		// Fast path: flat/walkable ground uses 1-plane top-down sampling only (RTX 4060 ALU budget)
		out_albedo = alb_y;
		out_world_normal = wn_y;
		out_ormh = ormh_y;
		return;
	}

	// Steep slope / cliff triplanar blend (strictly guarded per axis > 0.02)
	float tri_blend = 1.0 - smoothstep(ny_thresh - 0.12, ny_thresh, world_n.y);
	vec3 tri_w = pow(abs(world_n), vec3(4.0));
	tri_w /= max(tri_w.x + tri_w.y + tri_w.z, 1e-4);

	vec3 alb_acc = alb_y * tri_w.y;
	vec4 ormh_acc = ormh_y * tri_w.y;
	vec3 wn_acc = wn_y * tri_w.y;

	if (tri_w.x > 0.02) {
		vec2 uv_x = vec2(world_pos.z * sign(world_n.x), world_pos.y) * inv_tile;
		vec3 alb_x;
		vec3 tn_x;
		vec4 ormh_x;
		if (is_natural_kit) {
			seed_sa_sample_natural_organic_plane(uv_x, ddx_zy, ddy_zy, layer_idx, lod_fade, craft_meadow_lin, alb_x, tn_x, ormh_x);
		} else {
			seed_sa_sample_planar_grad(uv_x, ddx_zy, ddy_zy, layer_idx, lod_fade, alb_x, tn_x, ormh_x);
		}
		vec3 wn_x = normalize(vec3(
			world_n.x,
			world_n.y + tn_x.y * surface_array_normal_strength,
			world_n.z + tn_x.x * sign(world_n.x) * surface_array_normal_strength
		));
		alb_acc += alb_x * tri_w.x;
		ormh_acc += ormh_x * tri_w.x;
		wn_acc += wn_x * tri_w.x;
	}

	if (tri_w.z > 0.02) {
		vec2 uv_z = vec2(world_pos.x * -sign(world_n.z), world_pos.y) * inv_tile;
		vec3 alb_z;
		vec3 tn_z;
		vec4 ormh_z;
		if (is_natural_kit) {
			seed_sa_sample_natural_organic_plane(uv_z, ddx_xy, ddy_xy, layer_idx, lod_fade, craft_meadow_lin, alb_z, tn_z, ormh_z);
		} else {
			seed_sa_sample_planar_grad(uv_z, ddx_xy, ddy_xy, layer_idx, lod_fade, alb_z, tn_z, ormh_z);
		}
		vec3 wn_z = normalize(vec3(
			world_n.x - tn_z.x * sign(world_n.z) * surface_array_normal_strength,
			world_n.y + tn_z.y * surface_array_normal_strength,
			world_n.z
		));
		alb_acc += alb_z * tri_w.z;
		ormh_acc += ormh_z * tri_w.z;
		wn_acc += wn_z * tri_w.z;
	}

	out_albedo = mix(alb_y, alb_acc, tri_blend);
	out_ormh = mix(ormh_y, ormh_acc, tri_blend);
	out_world_normal = normalize(mix(wn_y, normalize(wn_acc), tri_blend));
}

// Backward-compatible signature wrapper for seed_sa_sample_natural_layer
void seed_sa_sample_natural_layer(
	vec3 world_pos,
	vec3 world_n,
	float inv_tile,
	float layer_idx,
	float lod_fade,
	vec2 ddx_xz,
	vec2 ddy_xz,
	vec2 ddx_zy,
	vec2 ddy_zy,
	vec2 ddx_xy,
	vec2 ddy_xy,
	out vec3 out_albedo,
	out vec3 out_world_normal,
	out vec4 out_ormh
) {
	vec3 def_meadow = seed_gnd_eval_natural_meadow_craft(
		world_pos, world_n, 0.0, 0.0,
		seed_regional_foliage_tint_linear(regional_style_preset),
		regional_harmony_strength
	);
	seed_sa_sample_natural_layer_craft(
		world_pos, world_n, inv_tile, layer_idx, lod_fade, def_meadow,
		ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy,
		out_albedo, out_world_normal, out_ormh
	);
}

// Samples plaza zone (zoneId == 8) using derivative-continuous polar/radial medallion UV
// around the plaza focal center, blending cleanly into Cartesian apron paving near perimeter.
void seed_sa_sample_plaza_layer(
	vec2 p_rel,
	vec2 dp_dx,
	vec2 dp_dy,
	vec3 world_n,
	float tile_m,
	float layer_idx,
	float lod_fade,
	out vec3 out_albedo,
	out vec3 out_world_normal,
	out vec4 out_ormh,
	out vec2 out_cell_uv
) {
	float r = length(p_rel);
	float inv_tile = 1.0 / max(tile_m, 1.0);
	float rad_scale = clamp(surface_plaza_radial_scale, 0.1, 4.0);
	float apron_r = max(surface_plaza_apron_radius_m, 2.0);
	float apron_t = smoothstep(apron_r * 0.72, apron_r, r);
	float polar_w = clamp(surface_plaza_polar_blend * (1.0 - apron_t), 0.0, 1.0);

	// Cartesian apron UV (used at perimeter and blended cleanly with concentric medallion center)
	vec2 uv_cart = p_rel * inv_tile;
	vec2 cart_ddx = dp_dx * inv_tile;
	vec2 cart_ddy = dp_dy * inv_tile;

	vec3 alb_cart = vec3(0.5);
	vec3 tn_cart = vec3(0.0, 0.0, 1.0);
	vec4 ormh_cart = vec4(1.0, 0.65, 0.5, 0.5);
	if (polar_w < 0.995) {
		seed_sa_sample_planar_grad(uv_cart, cart_ddx, cart_ddy, layer_idx, lod_fade, alb_cart, tn_cart, ormh_cart);
	}
	vec3 wn_cart = normalize(vec3(
		world_n.x + tn_cart.x * surface_array_normal_strength,
		world_n.y,
		world_n.z + tn_cart.y * surface_array_normal_strength
	));

	if (polar_w <= 0.005) {
		out_albedo = alb_cart;
		out_world_normal = wn_cart;
		out_ormh = ormh_cart;
		out_cell_uv = uv_cart;
		return;
	}

	// Derivative-continuous concentric masonry polar coordinates:
	// Quantizes integer angular repeats per 0.5-tile radial course so circumferential paving slabs
	// maintain crisp ~1:1 physical metric aspect ratio at every radius with ZERO atan or mipmap seams.
	float theta = atan(p_rel.y, p_rel.x);
	float scale_r = inv_tile * rad_scale;
	float radial_u = r * scale_r;
	float course_step = 0.5;
	float band_idx = floor(radial_u / course_step);
	float band_mid_r = max((band_idx + 0.5) * course_step / max(scale_r, 1e-4), 1.25);
	float ang_repeats = max(4.0, floor((6.2831853 * band_mid_r * scale_r) + 0.5));
	float angular_v = (theta * 0.15915494 + 0.5) * ang_repeats;
	vec2 uv_polar = vec2(radial_u, angular_v);

	float safe_r = max(r, 0.25);
	vec2 e_r = (r > 1e-4) ? (p_rel / r) : vec2(1.0, 0.0);
	vec2 e_t = vec2(-e_r.y, e_r.x);
	float scale_t = (ang_repeats / 6.2831853) / safe_r;
	vec2 polar_ddx = vec2(dot(dp_dx, e_r) * scale_r, dot(dp_dx, e_t) * scale_t);
	vec2 polar_ddy = vec2(dot(dp_dy, e_r) * scale_r, dot(dp_dy, e_t) * scale_t);

	vec3 alb_pol;
	vec3 tn_pol;
	vec4 ormh_pol;
	seed_sa_sample_planar_grad(uv_polar, polar_ddx, polar_ddy, layer_idx, lod_fade, alb_pol, tn_pol, ormh_pol);

	// Crisp carved masonry ring border mortar joint along concentric 0.5-tile course boundaries
	float course_dist_m = abs(fract(radial_u / course_step + 0.5) - 0.5) * (course_step / max(scale_r, 1e-4));
	float ring_joint = (1.0 - smoothstep(0.015, 0.055, course_dist_m)) * smoothstep(0.25, 0.65, r) * lod_fade;
	alb_pol *= mix(1.0, 0.78, ring_joint);
	ormh_pol.r = min(ormh_pol.r, mix(1.0, 0.62, ring_joint));
	ormh_pol.a = mix(ormh_pol.a, 0.18, ring_joint);

	// Map radial/tangential tangent normal into world space using (e_r, e_t)
	vec3 t_rad = normalize(vec3(e_r.x, 0.0, e_r.y) - world_n * (world_n.x * e_r.x + world_n.z * e_r.y));
	vec3 b_tan = normalize(cross(world_n, t_rad));
	vec3 wn_pol = normalize(
		world_n
		+ (t_rad * tn_pol.x + b_tan * tn_pol.y) * surface_array_normal_strength
	);

	out_albedo = mix(alb_cart, alb_pol, polar_w);
	out_ormh = mix(ormh_cart, ormh_pol, polar_w);
	out_world_normal = normalize(mix(wn_cart, wn_pol, polar_w));
	out_cell_uv = (polar_w >= 0.5) ? uv_polar : uv_cart;
}

// -----------------------------------------------------------------------------
// 6. Unified Layout v2 Evaluation (CUSTOM2 + UV2 + COLOR + seed_surface_response)
// -----------------------------------------------------------------------------
SeedSurfaceArrayResult seed_sa_evaluate_v2(
	vec3 world_pos,
	vec3 world_normal,
	float cam_dist,
	vec2 road_sd,
	int zone_id,
	int grade_id,
	vec2 kit_layers_uv2,
	vec4 vertex_color_linear,
	float terrain_wetness,
	float global_wetness,
	vec3 macro_breakup,
	int reg_preset,
	float reg_harmony,
	float ao_strength,
	float ao_light_affect_cap,
	int lith_id,
	bool allow_retaining_masonry
) {
	vec3 wn = (length(world_normal) > 1e-4) ? normalize(world_normal) : vec3(0.0, 1.0, 0.0);
	float tile_m = max(surface_array_tile_m, 1.0);
	float inv_tile = 1.0 / tile_m;
	float lod_start = max(surface_array_lod_start_m, 8.0);
	float lod_end = max(surface_array_lod_end_m, lod_start + 2.0);
	float lod_fade = 1.0 - smoothstep(lod_start, lod_end, cam_dist);
	// Extended natural terrain fade (56..120m) prevents premature blocky far-bank degradation
	float nat_lod_fade = 1.0 - smoothstep(max(lod_start, 56.0), max(lod_end, 120.0), cam_dist);

	// Unconditional screen-space derivatives before any branch (hardware quad-safe!)
	vec2 uv_world_xz = world_pos.xz * inv_tile;
	vec2 ddx_xz = dFdx(uv_world_xz);
	vec2 ddy_xz = dFdy(uv_world_xz);
	vec2 ddx_zy = dFdx(vec2(world_pos.z, world_pos.y) * inv_tile);
	vec2 ddy_zy = dFdy(vec2(world_pos.z, world_pos.y) * inv_tile);
	vec2 ddx_xy = dFdx(vec2(world_pos.x, world_pos.y) * inv_tile);
	vec2 ddy_xy = dFdy(vec2(world_pos.x, world_pos.y) * inv_tile);

	vec2 uv_road = road_sd * inv_tile;
	vec2 ddx_road = dFdx(uv_road);
	vec2 ddy_road = dFdy(uv_road);

	bool use_world_plaza = surface_plaza_use_world_center || (dot(road_sd, road_sd) <= 1e-6);
	vec2 plaza_rel = use_world_plaza ? (world_pos.xz - surface_plaza_center_xz) : road_sd;
	vec2 plaza_dp_dx = dFdx(plaza_rel);
	vec2 plaza_dp_dy = dFdy(plaza_rel);

	vec3 road_t;
	vec3 road_b;
	seed_sa_cotangent_basis(world_pos, wn, uv_road, vec3(1.0, 0.0, 0.0), road_t, road_b);

	float pri_layer = seed_sa_clamp_layer(kit_layers_uv2.x);
	float sec_layer = seed_sa_clamp_layer(kit_layers_uv2.y);
	float raw_blend = clamp(vertex_color_linear.a * surface_array_blend_strength, 0.0, 1.0);
	bool do_secondary = (raw_blend > 0.005) && (abs(sec_layer - pri_layer) > 0.5);

	// Degenerate road_sd guard: if road_sd and its screen derivatives are zero, NEVER sample
	// constant uv_road = (0,0) across a riverbank or natural slope. Fall back to natural world-space!
	bool road_uv_valid = (dot(road_sd, road_sd) > 1e-6)
		|| (dot(ddx_road, ddx_road) + dot(ddy_road, ddy_road) > 1e-8);
	int eff_zone = zone_id;
	if (seed_sa_is_road_aligned_zone(zone_id) && !road_uv_valid) {
		eff_zone = SEED_SA_ZONE_NATURAL;
	}

	// WP-A1 Ground Spine vertical-riser craft (`wn.y < ground_riser_normal_y_threshold`, config default 0.55):
	// 1. Global retaining masonry (`pri_k == 7` -> Kit 6 / Kit 12 dressed masonry, no box-bound hacks).
	// 2. Natural stepped-meadow risers render triplanar root-loam / strata (Kit 1 / Kit 14) instead of
	//    stretched grass or dark bank-moss stripes.
	float riser_ny_thresh = clamp(ground_riser_normal_y_threshold, 0.35, 0.80);
	bool is_vertical_riser = (wn.y < riser_ny_thresh);
	int raw_pri_kit = int(pri_layer + 0.5);
	// Guard retaining-masonry ashlar swap strictly to caller-verified paved/urban/masonry contexts
	// (supports Limestone/Granite/Basalt masonry across Greyharbor, Frostgate & Copperanvil while
	// rejecting natural wilderness cliffs, alpine snow & coastal sand via `allow_retaining_masonry`).
	bool is_retaining_masonry_riser = is_vertical_riser
		&& allow_retaining_masonry
		&& (raw_pri_kit == ground_retaining_masonry_trigger_kit);
	bool is_natural_meadow_riser = false;
	if (is_retaining_masonry_riser) {
		pri_layer = seed_sa_clamp_layer(float(ground_retaining_masonry_pri_kit));
		sec_layer = seed_sa_clamp_layer(float(ground_retaining_masonry_sec_kit));
		raw_blend = clamp(max(raw_blend, 0.30) * surface_array_blend_strength, 0.0, 1.0);
		do_secondary = (raw_blend > 0.005) && (abs(sec_layer - pri_layer) > 0.5);
		eff_zone = SEED_SA_ZONE_NATURAL;
	} else if (is_vertical_riser && seed_sa_is_natural_zone(eff_zone) && (raw_pri_kit == SEED_SA_KIT_NATURAL_MEADOW || raw_pri_kit == SEED_SA_KIT_NATURAL_FOREST_DUFF)) {
		pri_layer = seed_sa_clamp_layer(float(ground_riser_strata_kit));
		sec_layer = seed_sa_clamp_layer(float(ground_riser_root_loam_kit));
		raw_blend = clamp(max(raw_blend, 0.28) * surface_array_blend_strength, 0.0, 1.0);
		do_secondary = (raw_blend > 0.005) && (abs(sec_layer - pri_layer) > 0.5);
		is_natural_meadow_riser = true;
	}

	float eff_wet_in = clamp(terrain_wetness, 0.0, 1.0);
	vec3 reg_foliage_lin = seed_regional_foliage_tint_linear(reg_preset);
	vec3 craft_meadow_lin = vec3(0.11, 0.21, 0.045);
	if (seed_sa_is_natural_zone(eff_zone) && (pri_layer <= 5.5 || (do_secondary && sec_layer <= 5.5))) {
		craft_meadow_lin = seed_gnd_eval_natural_meadow_craft(
			world_pos, wn, eff_wet_in, cam_dist, reg_foliage_lin, reg_harmony
		);
	}

	vec3 pri_alb = vec3(0.5);
	vec3 pri_wn = wn;
	vec4 pri_ormh = vec4(1.0, 0.68, 0.5, 0.5);
	vec2 active_uv = uv_world_xz;

	if (eff_zone == SEED_SA_ZONE_PLAZA) {
		seed_sa_sample_plaza_layer(
			plaza_rel, plaza_dp_dx, plaza_dp_dy, wn, tile_m, pri_layer, lod_fade,
			pri_alb, pri_wn, pri_ormh, active_uv
		);
	} else if (seed_sa_is_road_aligned_zone(eff_zone) && road_uv_valid) {
		vec3 pri_tn;
		seed_sa_sample_planar_grad(uv_road, ddx_road, ddy_road, pri_layer, lod_fade, pri_alb, pri_tn, pri_ormh);
		pri_wn = normalize(wn + (road_t * pri_tn.x + road_b * pri_tn.y) * surface_array_normal_strength);
		active_uv = uv_road;
	} else {
		float use_lod = (pri_layer <= 5.5) ? nat_lod_fade : lod_fade;
		seed_sa_sample_natural_layer_craft(
			world_pos, wn, inv_tile, pri_layer, use_lod, craft_meadow_lin,
			ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy,
			pri_alb, pri_wn, pri_ormh
		);
		active_uv = uv_world_xz;
	}

	vec3 comb_alb = pri_alb;
	vec3 comb_wn = pri_wn;
	vec4 comb_ormh = pri_ormh;

	if (do_secondary) {
		vec3 sec_alb = pri_alb;
		vec3 sec_wn = pri_wn;
		vec4 sec_ormh = pri_ormh;
		vec2 sec_cell_uv = active_uv;

		if (eff_zone == SEED_SA_ZONE_PLAZA) {
			seed_sa_sample_plaza_layer(
				plaza_rel, plaza_dp_dx, plaza_dp_dy, wn, tile_m, sec_layer, lod_fade,
				sec_alb, sec_wn, sec_ormh, sec_cell_uv
			);
		} else if (seed_sa_is_road_aligned_zone(eff_zone) && road_uv_valid) {
			vec3 sec_tn;
			seed_sa_sample_planar_grad(uv_road, ddx_road, ddy_road, sec_layer, lod_fade, sec_alb, sec_tn, sec_ormh);
			sec_wn = normalize(wn + (road_t * sec_tn.x + road_b * sec_tn.y) * surface_array_normal_strength);
		} else {
			float sec_lod = (sec_layer <= 5.5) ? nat_lod_fade : lod_fade;
			seed_sa_sample_natural_layer_craft(
				world_pos, wn, inv_tile, sec_layer, sec_lod, craft_meadow_lin,
				ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy,
				sec_alb, sec_wn, sec_ormh
			);
		}

		// Height-aware interlocking stone/earth transition preserving exact 0 and 1 endpoints
		if (is_natural_meadow_riser && int(sec_layer + 0.5) == ground_riser_root_loam_kit) {
			// Harmonize root-loam companion sample into warm earth/clay loam tone on natural step risers
			sec_alb = mix(sec_alb * vec3(0.76, 0.72, 0.64), srgb_to_linear(vec3(0.50, 0.41, 0.29)), 0.35);
		}
		float h_bias = (sec_ormh.a - pri_ormh.a) * 0.28;
		float h_blend = smoothstep(-0.20, 0.20, (raw_blend - 0.5) + h_bias);
		float eff_blend = clamp(mix(raw_blend, h_blend, 0.62 * smoothstep(0.0, 0.12, raw_blend) * (1.0 - smoothstep(0.88, 1.0, raw_blend))), 0.0, 1.0);
		comb_alb = mix(pri_alb, sec_alb, eff_blend);
		comb_ormh = mix(pri_ormh, sec_ormh, eff_blend);
		comb_wn = normalize(mix(pri_wn, sec_wn, eff_blend));
	}

	// Organic domain-warped riverbank & shoreline stratification for natural terrain:
	// meadow turf -> warm bank earth/loam (Kit 1) -> river pebbles/scree & warm sand/rock (Kit 2/5/3)
	// -> darkened capillary wet-bank collar (+0.38m above water, roughness 0.18..0.28).
	// On Mistfen Marsh ground & marsh pads (lith_id == 5, wetness >= 0.72, y <= 18m, excluding natural sand kit 5),
	// suppress grey scree/river-sand overwrite completely and blend dark glistening wet peat/silt/mud instead (1:1 with round4-cpu.cpp).
	int cur_pri_kit_bank = int(pri_layer + 0.5);
	bool is_marsh_ground = (lith_id == 5)
		&& (eff_wet_in >= 0.72)
		&& (world_pos.y <= 18.0)
		&& (raw_pri_kit != SEED_SA_KIT_NATURAL_SAND)
		&& (cur_pri_kit_bank != SEED_SA_KIT_NATURAL_SAND);
	float bank_capillary_collar = 0.0;
	float out_marsh_mud_w = 0.0;
	float out_marsh_cap_w = 0.0;
	float out_marsh_n_coarse = 0.5;
	float out_marsh_n_mid = 0.5;
	float strat_str = clamp(surface_bank_stratification_strength, 0.0, 1.0);
	if (eff_zone == SEED_SA_ZONE_NATURAL && !is_retaining_masonry_riser && pri_layer <= 5.5 && strat_str > 0.005) {
		float bw_coarse = seed_gnd_noise2(world_pos.xz * 0.085 + vec2(11.3, -17.9)) - 0.5;
		float bw_mid = seed_gnd_noise2(world_pos.xz * 0.24 + vec2(-23.1, 14.7) + vec2(bw_coarse * 1.4, -bw_coarse * 1.2)) - 0.5;
		float bw_fine = seed_gnd_noise2(world_pos.xz * 0.72 + vec2(7.7, 29.3)) - 0.5;
		float bank_warp = bw_coarse * 0.58 + bw_mid * 0.30 + bw_fine * 0.12;

		float warped_wet = clamp(eff_wet_in + bank_warp * 0.24 * smoothstep(0.04, 0.24, eff_wet_in), 0.0, 1.0);
		float coast_above = world_pos.y - v07_ground_waterline_y_m;
		bool is_step_riser = is_vertical_riser;

		if (is_marsh_ground) {
			out_marsh_n_coarse = clamp(0.5 + bw_coarse, 0.0, 1.0);
			out_marsh_n_mid = clamp(0.5 + bw_mid, 0.0, 1.0);
			float coast_mud_w = (1.0 - smoothstep(0.18, 0.85, max(coast_above + bank_warp * 0.16, 0.0)))
				* smoothstep(-2.5, -0.1, coast_above);
			float sat_mud_w = smoothstep(0.84, 0.96, warped_wet);
			out_marsh_mud_w = clamp(max(coast_mud_w, sat_mud_w) * strat_str, 0.0, 1.0);
			if (out_marsh_mud_w > 0.008) {
				vec3 marsh_mud_dark = srgb_to_linear(vec3(0.09, 0.095, 0.08));
				vec3 marsh_mud_peat = srgb_to_linear(vec3(0.15, 0.14, 0.10));
				vec3 marsh_mud_col = mix(marsh_mud_dark, marsh_mud_peat, smoothstep(0.20, 0.80, out_marsh_n_coarse))
					* mix(0.90, 1.10, out_marsh_n_mid);
				comb_alb = mix(comb_alb, marsh_mud_col, out_marsh_mud_w * 0.72);
				comb_ormh.g = mix(comb_ormh.g, mix(0.42, 0.28, out_marsh_n_mid), out_marsh_mud_w * 0.82);
			}
		} else {
			float slope_loam = is_step_riser ? 0.0 : (1.0 - smoothstep(0.76, 0.93, wn.y + bank_warp * 0.085));
			float wet_loam = smoothstep(0.14, 0.42, warped_wet) * (1.0 - smoothstep(0.62, 0.90, warped_wet));
			float loam_w = clamp(max(slope_loam * 0.80, wet_loam * 0.86) * strat_str, 0.0, 0.86);

			if (loam_w > 0.015 && abs(pri_layer - float(SEED_SA_KIT_NATURAL_SOIL)) > 0.5) {
				vec3 loam_alb;
				vec3 loam_wn;
				vec4 loam_ormh;
				seed_sa_sample_natural_layer_craft(
					world_pos, wn, inv_tile, float(SEED_SA_KIT_NATURAL_SOIL), nat_lod_fade, craft_meadow_lin,
					ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy,
					loam_alb, loam_wn, loam_ormh
				);
				// Warm bank loam & root-clod soil interlocking organically with turf
				loam_alb *= mix(vec3(0.94, 0.92, 0.88), vec3(1.14, 1.08, 0.98), clamp(0.5 + bw_mid, 0.0, 1.0));
				float lh_bias = (loam_ormh.a - comb_ormh.a) * 0.24;
				float eff_loam = clamp(loam_w + lh_bias * smoothstep(0.05, 0.25, loam_w) * (1.0 - smoothstep(0.75, 0.95, loam_w)), 0.0, 0.86);
				comb_alb = mix(comb_alb, loam_alb, eff_loam);
				comb_ormh = mix(comb_ormh, loam_ormh, eff_loam);
				comb_wn = normalize(mix(comb_wn, loam_wn, eff_loam));
			}

			float shore_scree_w = smoothstep(0.42, 0.78, warped_wet) * strat_str;
			float steep_bank_w = is_step_riser ? 0.0 : ((1.0 - smoothstep(0.56, 0.76, wn.y + bank_warp * 0.065)) * strat_str);
			float scree_w = clamp(max(shore_scree_w * 0.90, steep_bank_w * 0.78), 0.0, 0.92);

			if (scree_w > 0.015 && abs(pri_layer - float(SEED_SA_KIT_NATURAL_SCREE)) > 0.5) {
				vec3 sc_alb;
				vec3 sc_wn;
				vec4 sc_ormh;
				seed_sa_sample_natural_layer_craft(
					world_pos, wn, inv_tile, float(SEED_SA_KIT_NATURAL_SCREE), nat_lod_fade, craft_meadow_lin,
					ddx_xz, ddy_xz, ddx_zy, ddy_zy, ddx_xy, ddy_xy,
					sc_alb, sc_wn, sc_ormh
				);
				// Blend warm river sand/silt pockets on gentler wet shores and weathered rock on steeper bank cuts
				float silt_pocket = smoothstep(0.02, 0.42, bw_coarse + bw_mid * 0.5) * smoothstep(0.78, 0.94, wn.y) * smoothstep(0.32, 0.70, warped_wet);
				vec3 river_sand_lin = srgb_to_linear(vec3(0.60, 0.53, 0.41)) * mix(0.88, 1.12, clamp(0.5 + bw_fine, 0.0, 1.0));
				vec3 bank_rock_lin = srgb_to_linear(vec3(0.44, 0.46, 0.47)) * mix(0.86, 1.14, clamp(0.5 + bw_mid, 0.0, 1.0));
				float rock_cut = (1.0 - smoothstep(0.52, 0.74, wn.y + bank_warp * 0.05)) * 0.50;
				sc_alb = mix(sc_alb, river_sand_lin, clamp(silt_pocket * 0.62, 0.0, 0.65));
				sc_alb = mix(sc_alb, bank_rock_lin, clamp(rock_cut, 0.0, 0.50));
				// Crisp micro-pebble normal relief along river scree
				float sh_bias = (sc_ormh.a - comb_ormh.a) * 0.28;
				float eff_scree = clamp(scree_w + sh_bias * smoothstep(0.05, 0.25, scree_w) * (1.0 - smoothstep(0.75, 0.95, scree_w)), 0.0, 0.92);
				comb_alb = mix(comb_alb, sc_alb, eff_scree);
				comb_ormh = mix(comb_ormh, sc_ormh, eff_scree);
				comb_wn = normalize(mix(comb_wn, sc_wn, eff_scree));
			}
		}

		// Stepped micro-voxel vertical riser strata (`wn.y < ground_riser_normal_y_threshold`):
		// Steep rocky face fallback synced 1:1 with `round4-cpu.cpp`: smooth continuous horizontal layered strata
		// with grounded side-lit rock face normal (ZERO 0.25m block-hash spots or upward-flattened treads!).
		if (is_step_riser && wn.y >= -0.001) {
			float shared_fold_3d = seed_gnd_noise2(
				world_pos.xz * 0.028 + vec2(world_pos.y * 0.019, -world_pos.y * 0.015) + vec2(13.7, -21.4)
			);
			float horiz_c = (abs(wn.x) >= abs(wn.z)) ? world_pos.z : world_pos.x;
			float rh_v = seed_gnd_noise2(vec2(horiz_c * 0.42, world_pos.y * 0.78) + vec2(17.3, -23.7));
			float strata_band = sin((world_pos.y - shared_fold_3d * 2.2) * 1.15) * 0.5 + 0.5;

			vec3 dark_rock = srgb_to_linear(vec3(0.36, 0.37, 0.39));
			vec3 mid_rock = srgb_to_linear(vec3(0.48, 0.48, 0.46));
			vec3 warm_strata = srgb_to_linear(vec3(0.52, 0.48, 0.41));
			vec3 riser_col = mix(dark_rock, mid_rock, smoothstep(0.20, 0.78, strata_band * 0.62 + shared_fold_3d * 0.38));
			riser_col = mix(riser_col, warm_strata, smoothstep(0.55, 0.88, shared_fold_3d) * 0.36);
			riser_col *= mix(0.94, 1.06, rh_v);

			int cur_pri_kit = int(pri_layer + 0.5);
			float strata_mix = (cur_pri_kit == ground_riser_root_loam_kit || cur_pri_kit == ground_riser_strata_kit) ? 0.52 : 0.68;
			comb_alb = mix(comb_alb, riser_col, strata_mix * strat_str);
			comb_ormh.g = mix(comb_ormh.g, mix(0.88, 0.78, strata_band), 0.72 * strat_str);
			vec3 horiz_t = (abs(wn.x) >= abs(wn.z)) ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
			float clod_nx = (rh_v - 0.5) * 0.14;
			comb_wn = normalize(mix(comb_wn, normalize(wn * 0.86 + vec3(0.0, 0.34, 0.0) + horiz_t * clod_nx), strat_str));
			comb_ormh.r = max(comb_ormh.r, 0.72);
		}

		// Capillary wet-bank collar (+0.38m above water): intense darkened wet bank rim
		float cap_h = clamp(surface_shore_capillary_height_m, 0.05, 1.5);
		float cap_scale = clamp(0.38 / cap_h, 0.35, 2.0);
		float wet_collar = is_marsh_ground
			? smoothstep(0.84, 0.96, warped_wet)
			: smoothstep(clamp(0.46 / cap_scale, 0.16, 0.72), clamp(0.84 / cap_scale, 0.44, 0.96), warped_wet);
		float coast_collar = (eff_wet_in > 0.04 || pri_layer > 4.5)
			? (1.0 - smoothstep(0.0, cap_h, max(coast_above + bank_warp * 0.12, 0.0))) * smoothstep(-2.5, -0.1, coast_above)
			: 0.0;
		bank_capillary_collar = clamp(max(wet_collar, coast_collar) * strat_str, 0.0, 1.0);
	}

	// Apply authored linear vertex base tint (neutral white when unset/zero)
	vec3 lin_tint = (dot(vertex_color_linear.rgb, vec3(1.0)) > 0.005)
		? clamp(vertex_color_linear.rgb, vec3(0.25), vec3(1.65))
		: vec3(1.0);
	comb_alb *= lin_tint;

	// Unified M1-08 micro-voxel material response (shared with buildings & props across all 6 conditions)
	int pri_kit_i = int(pri_layer + 0.5);
	int sem_id = seed_sa_kit_to_semantic_id(pri_kit_i, eff_zone);
	vec3 local_cell = vec3(active_uv.x * 80.0, world_pos.y * 20.0, active_uv.y * 80.0);
	float dampness = clamp(
		max(eff_wet_in, max(clamp(global_wetness, 0.0, 1.0), clamp(puddle_fill_01, 0.0, 1.0) * 0.85)),
		0.0,
		1.0
	);

	SeedSurfaceResponse vr = seed_surface_response(
		sem_id,
		local_cell,
		world_pos,
		wn,
		dampness,
		surface_array_exposure_factor
	);

	// Restrained micro-voxel albedo modulation + distance-filtered macro breakup + exposure guard
	float vr_lod = (seed_sa_is_natural_zone(eff_zone) && pri_layer <= 5.5) ? nat_lod_fade : lod_fade;
	vec3 albedo = comb_alb * mix(vec3(1.0), vr.albedo_mul, 0.50 * vr_lod) * macro_breakup;
	// Subtle grade differentiation (ceremonial grade 0 slightly brighter honed stone; rural grade 4+ dustier)
	if (grade_id == 0 && eff_zone != SEED_SA_ZONE_NATURAL) {
		albedo *= vec3(1.04, 1.03, 1.01);
	}
	albedo = seed_regional_exposure_albedo_guard(
		albedo,
		surface_array_exposure_factor,
		reg_preset,
		clamp(reg_harmony * 0.55, 0.0, 0.65)
	);

	// Blend baked ORMH roughness (G) with unified semantic micro-voxel roughness
	float baked_rough = clamp(comb_ormh.g, 0.14, 0.92);
	float dry_rough = clamp(mix(baked_rough, vr.roughness, 0.35), 0.18, 0.90);
	float metallic = vr.metallic;
	float specular = vr.specular;

	// Subtle micro-bevel normal refinement from seed_surface_response (< 28m, zero shimmer)
	vec3 final_wn = normalize(comb_wn + vr.normal_bevel * (0.45 * vr_lod));

	// Dynamic snow dusting on upward-facing surfaces
	float snow_w = clamp(snow_cover_01, 0.0, 1.0) * smoothstep(0.62, 0.90, wn.y) * clamp(0.45 + comb_ormh.a * 0.55, 0.0, 1.0);
	if (snow_w > 0.005) {
		vec3 snow_lin = srgb_to_linear(vec3(0.86, 0.89, 0.93));
		albedo = mix(albedo, snow_lin, snow_w * 0.82);
		dry_rough = mix(dry_rough, 0.56, snow_w * 0.82);
		specular = mix(specular, 0.58, snow_w * 0.82);
	}

	// Physically grounded dry/wet puddle & Shadows-of-Doubt SSR response:
	// - Bright noon sun (wetness=0, puddle_fill_01=0) stays 100% dry & textured
	// - Rain/dampness darkens wet crevices ~30% and drops active puddle roughness to 0.05-0.15
	// - Capillary wet-bank collar (+0.38m above water) darkens porous bank 38-46% with roughness 0.18-0.28
	float eff_damp = dampness * (1.0 - snow_w * 0.85);
	float flat_up = smoothstep(0.78, 0.94, wn.y);
	float puddle_cap = clamp(comb_ormh.b, 0.0, 1.0) * flat_up;
	float puddle_supply = clamp(puddle_fill_01 * 1.15 + eff_wet_in * 0.45 + rain_intensity_01 * 0.25, 0.0, 1.0);
	float puddle_active_gate = smoothstep(0.05, 0.24, max(puddle_fill_01, eff_wet_in * 0.65));
	float puddle_mask = smoothstep(0.26, 0.66, puddle_cap * puddle_supply) * puddle_active_gate * (1.0 - snow_w * 0.90);

	float rough_out = dry_rough;
	float clearcoat = 0.0;
	float clearcoat_rough = 0.16;

	if (eff_damp > 0.005) {
		// Crevice-weighted wet darkening (~30% in damp recessed stone joints/pores, never crushed black)
		float crevice_weight = clamp(0.45 + (1.0 - comb_ormh.a) * 0.35 + (1.0 - comb_ormh.r) * 0.25, 0.0, 1.0);
		float damp_darken = mix(1.0, 1.0 - clamp(surface_wet_crevice_darken, 0.0, 0.55), eff_damp * crevice_weight);
		albedo *= mix(damp_darken, 1.0, metallic * 0.70);

		// Damp stone sheen (0.20..0.34) transitioning smoothly into mirror-like puddles (0.05..0.15)
		float damp_rough = clamp(mix(dry_rough, min(vr.wet_roughness, 0.30), eff_damp * 0.88), 0.18, 0.85);
		rough_out = mix(damp_rough, dry_rough, metallic * 0.65);
		specular = mix(specular, max(specular, 0.78), eff_damp * 0.72 * (1.0 - metallic * 0.5));
		clearcoat = smoothstep(0.45, 0.92, eff_damp) * 0.42 * (1.0 - metallic * 0.65);
		clearcoat_rough = mix(0.22, 0.08, eff_damp);
	}

	if (bank_capillary_collar > 0.005) {
		float cap_w = bank_capillary_collar * (1.0 - snow_w * 0.85) * (1.0 - metallic * 0.70);
		if (is_marsh_ground) {
			// Dark glistening wet peat/mud rim near marsh pools (roughness ~0.28..0.38, never crushed black)
			out_marsh_cap_w = cap_w;
			float wet_floor = is_vertical_riser ? 0.78 : 0.74;
			albedo *= mix(1.0, wet_floor, cap_w);
			float cap_rough = mix(0.38, 0.28, out_marsh_n_mid);
			rough_out = mix(rough_out, min(rough_out, cap_rough), cap_w * 0.85);
			specular = mix(specular, max(specular, 0.62), cap_w * 0.80);
			clearcoat = max(clearcoat, cap_w * 0.36);
			clearcoat_rough = mix(clearcoat_rough, 0.12, cap_w);
		} else {
			// Porous capillary wet bank darkening (~38-46% total wet-bank darkening, crisp sheen)
			albedo *= mix(1.0, 0.64, cap_w);
			float cap_rough = clamp(mix(0.28, 0.18, cap_w) + (comb_ormh.g - 0.5) * 0.04, 0.18, 0.28);
			rough_out = mix(rough_out, min(rough_out, cap_rough), cap_w);
			specular = mix(specular, mix(0.78, 0.86, cap_w), cap_w);
			clearcoat = max(clearcoat, mix(0.36, 0.48, cap_w) * smoothstep(0.12, 0.85, cap_w));
			clearcoat_rough = min(clearcoat_rough, mix(0.18, 0.10, cap_w));
		}
	}

	if (puddle_mask > 0.005) {
		// Flatten puddle surface normal to horizontal water plane for crisp SSR reflections
		final_wn = normalize(mix(final_wn, wn, puddle_mask * 0.92));
		float r_min = clamp(surface_puddle_roughness_min, 0.02, 0.15);
		float r_max = max(clamp(surface_puddle_roughness_max, 0.08, 0.25), r_min + 0.01);
		float puddle_rough = mix(r_max, r_min, puddle_mask);
		rough_out = mix(rough_out, puddle_rough, puddle_mask);
		specular = mix(specular, clamp(surface_puddle_ssr_specular, 0.50, 1.0), puddle_mask);
		clearcoat = max(clearcoat, puddle_mask * 0.88);
		clearcoat_rough = mix(clearcoat_rough, r_min, puddle_mask);
		// Subtle wet-film darkening beneath pooled water (capped to stay readable at night)
		albedo *= mix(1.0, 0.86, puddle_mask * 0.65);
	}

	// Single-pass AO strictly separated from ALBEDO (`AO_LIGHT_AFFECT <= 0.24`)
	float raw_ao = clamp(comb_ormh.r * vr.ao_mul, 0.26, 1.0);
	vec2 ao_cal = seed_calibrate_single_pass_ao(1.0, raw_ao, clamp(ao_strength, 0.0, 1.0));
	float capped_ao_affect = min(ao_cal.y, min(clamp(ao_light_affect_cap, 0.0, 0.24), 0.24));

	SeedSurfaceArrayResult res;
	res.albedo = clamp(albedo, vec3(0.004), vec3(0.95));
	res.world_normal = final_wn;
	res.roughness = clamp(rough_out, 0.05, 0.94);
	res.metallic = clamp(metallic, 0.0, 1.0);
	res.specular = clamp(specular, 0.0, 0.96);
	res.ao = clamp(ao_cal.x, 0.22, 1.0);
	res.ao_light_affect = capped_ao_affect;
	res.clearcoat = clamp(clearcoat, 0.0, 1.0);
	res.clearcoat_roughness = clamp(clearcoat_rough, 0.04, 1.0);
	res.puddle_mask = puddle_mask;
	res.effective_wetness = max(eff_damp, puddle_mask);
	res.marsh_mud_w = is_marsh_ground ? (out_marsh_mud_w * (1.0 - snow_w * 0.85)) : 0.0;
	res.marsh_capillary_w = is_marsh_ground ? out_marsh_cap_w : 0.0;
	res.marsh_noise_coarse = out_marsh_n_coarse;
	res.marsh_noise_mid = out_marsh_n_mid;
	return res;
}

// Backward-compatible 15-argument overload for capital_cobble_relief.gdshader & headless unit shaders
SeedSurfaceArrayResult seed_sa_evaluate_v2(
	vec3 world_pos,
	vec3 world_normal,
	float cam_dist,
	vec2 road_sd,
	int zone_id,
	int grade_id,
	vec2 kit_layers_uv2,
	vec4 vertex_color_linear,
	float terrain_wetness,
	float global_wetness,
	vec3 macro_breakup,
	int reg_preset,
	float reg_harmony,
	float ao_strength,
	float ao_light_affect_cap
) {
	return seed_sa_evaluate_v2(
		world_pos,
		world_normal,
		cam_dist,
		road_sd,
		zone_id,
		grade_id,
		kit_layers_uv2,
		vertex_color_linear,
		terrain_wetness,
		global_wetness,
		macro_breakup,
		reg_preset,
		reg_harmony,
		ao_strength,
		ao_light_affect_cap,
		0,
		true
	);
}

// -----------------------------------------------------------------------------
// 7. Legacy Layout v1 -> 24-Kit Layer Mappers (Optional Array Mode on v1 Meshes)
// -----------------------------------------------------------------------------
vec3 seed_sa_map_terrain_v1_kits(vec4 sem_w, int lith_id, float world_y, float soil_depth) {
	// Returns vec3(primary_kit, secondary_kit, blend_weight)
	float w_grass = sem_w.x;
	float w_rock = sem_w.y;
	float w_moss = sem_w.z;
	float w_spec = sem_w.w;

	float rock_kit = (lith_id == 6) ? 2.0 : 3.0;
	float spec_kit = (world_y < 5.5 && soil_depth > 0.14) ? 5.0 : 7.0;

	// Pick dominant and runner-up weights cleanly
	float best_w = w_grass;
	float best_k = 0.0;
	float sec_w = w_rock;
	float sec_k = rock_kit;
	if (w_rock > best_w) {
		sec_w = best_w;
		sec_k = best_k;
		best_w = w_rock;
		best_k = rock_kit;
	}
	if (w_moss > best_w) {
		sec_w = best_w;
		sec_k = best_k;
		best_w = w_moss;
		best_k = 4.0;
	} else if (w_moss > sec_w) {
		sec_w = w_moss;
		sec_k = 4.0;
	}
	if (w_spec > best_w) {
		sec_w = best_w;
		sec_k = best_k;
		best_w = w_spec;
		best_k = spec_kit;
	} else if (w_spec > sec_w) {
		sec_w = w_spec;
		sec_k = spec_kit;
	}
	float sum_top = max(best_w + sec_w, 1e-4);
	float blend_w = clamp(sec_w / sum_top, 0.0, 1.0);
	return vec3(best_k, sec_k, blend_w);
}

int seed_sa_map_capital_v1_kit(int mat_id, float role) {
	if (mat_id == 10 || role > 0.90) {
		return 11; // gutter_iron_grate
	}
	if (mat_id == 9 || (role >= 0.45 && role < 0.68)) {
		return 12; // curb_dressed_stone
	}
	if (role >= 0.68 && role <= 0.85) {
		return 18; // stair_tread_stone
	}
	if (mat_id == 1 || mat_id == 8) {
		return 16; // quay_harbor_slab
	}
	if (mat_id == 6) {
		return 15; // plaza_mosaic_ashlar
	}
	if (mat_id == 2 || mat_id == 5) {
		return 7; // cobble_commercial
	}
	if (mat_id == 3 || mat_id == 4) {
		return 8; // cobble_residential
	}
	if (mat_id == 7) {
		return 20; // rutted_earth_track
	}
	if (mat_id == 11) {
		return 6; // ashlar_ceremonial
	}
	return 7;
}

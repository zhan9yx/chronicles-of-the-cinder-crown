// V5-13: Dedicated 16-Layer Building Facade, Retaining Wall, Roof & Geology Strata Include
//
// Strictly isolated from V5-02's 24-layer ground/road `surface_*_arr` (layers 0..23).
// Consumes `data/asset_standards/facade_binding.v1.json` &
// `godot/assets/facade_kits/facade_kit_array_manifest.json` (16 layers @ 320x320, 4.0m tile).
//
// Requires prior include of:
//   - res://shaders/seed_regional_material.gdshaderinc
//
// Shared cleanly across:
//   - res://shaders/capital_cobble_relief.gdshader
//   - res://shaders/seed_terrain_triplanar_pbr.gdshader
//   - Standalone building / retaining wall / plinth / streetwall facade shaders
//
// Design Contracts:
//   1. Strictly `SEED_FA_*` / `facade_*` / `seed_fa_*` prefixed for ZERO symbol or uniform
//      collisions with regional, voxel_response, ground_v07, horizon_aerial, or surface_array.
//   2. Local building-axis metric projection (`facade_tile_m = 4.0m`):
//        - Horizontal masonry/brick courses stay level (`v` top-to-bottom along `-local_y`).
//        - Vertical timber planks and columnar basalt stay strictly vertical.
//        - 90-degree wall corners share exact continuous `u_m = p.x + p.z`, `v_m = -(p.y - base_y)`
//          yielding 0.0m corner UV seam error and zero cross-module texture jumps when
//          `facade_uv_origin_m` carries modular panel offsets.
//        - Pitched roofs project `u` along eave/ridge and `v` strictly down-slope so slate
//          shingles and terracotta barrel tiles shed water downward on every pitch.
//        - Supports both `wall_uv` (mode 0) and `wall_triplanar` (mode 1).
//   3. Causal physical weathering (ZERO random per-voxel confetti):
//        - Rising damp and crevice-seeking moss driven by height above wall footing/waterline,
//          cardinal north/shade aspect, and recessed mortar/crevice depth (`ormh.r`, `ormh.a`).
//        - Harbor salt efflorescence bloom above capillary damp line on porous stone/brick.
//        - Eave/cornice rain shelter and overhang drip grime band beneath `facade_eave_height_m`.
//   4. Sculpted micro-voxel preservation:
//        - Uses top-level mip (`textureLod(..., 8.0)`) to separate high-frequency masonry/grain
//          detail from average layer color so authored voxel colors and carved silhouettes are
//          enhanced rather than washed out.
//   5. Material-specific dry vs. wet PBR response (NO global plastic wet look):
//        - Wet slate roof: crisp specular sheen (`roughness ~0.20`, clearcoat).
//        - Wet terracotta roof: semi-glazed clay sheen (`roughness ~0.30`).
//        - Wet stone/geology: moderate darkening + tactile damp sheen (`roughness ~0.34`).
//        - Wet brick/plaster: absorbent darkening + moderate matte tightening (`roughness ~0.40-0.48`).
//        - Wet timber: deep tannin darkening with strictly limited mirror glare (`roughness ~0.50`).
//   6. Strictly single-pass AO (`AO`, `AO_LIGHT_AFFECT <= 0.24`), never double-baked in ALBEDO.

// -----------------------------------------------------------------------------
// 1. Frozen 16-Layer Facade Kit Binding v1 Constants
//    Locked 1:1 with `data/asset_standards/facade_binding.v1.json` (`0..=15`)
// -----------------------------------------------------------------------------
const int SEED_FA_BINDING_VERSION = 1;
const int SEED_FA_KIT_COUNT       = 16;

const int SEED_FA_KIT_ASHLAR_DRESSED_LIMESTONE                = 0;
const int SEED_FA_KIT_ASHLAR_PLINTH_DAMP_MOSS                 = 1;
const int SEED_FA_KIT_RUBBLE_FIELDSTONE_MORTAR                = 2;
const int SEED_FA_KIT_RED_BRICK_FLEMISH_BOND                  = 3;
const int SEED_FA_KIT_HALF_TIMBER_LIME_PLASTER                = 4;
const int SEED_FA_KIT_CHIPPED_PLASTER_EXPOSED_STONE           = 5;
const int SEED_FA_KIT_VERTICAL_WEATHERED_TIMBER_PLANKS        = 6;
const int SEED_FA_KIT_STONE_QUOIN_CORNICE_BAND                = 7;
const int SEED_FA_KIT_SLATE_ROOF_SHINGLES_LAYERED             = 8;
const int SEED_FA_KIT_TERRACOTTA_BARREL_ROOF_TILES            = 9;
const int SEED_FA_KIT_EXT_PLAZA_FAN_COBBLE_MEDALLION          = 10;
const int SEED_FA_KIT_EXT_RETAINING_CYCLOPEAN_BUTTRESS_STONE  = 11;
const int SEED_FA_KIT_EXT_MARKET_WORN_FLAGSTONE_REPAIRED      = 12;
const int SEED_FA_KIT_GEO_VOLCANIC_COLUMNAR_BASALT_STRATA     = 13;
const int SEED_FA_KIT_GEO_VOLCANIC_SCORIA_TUFF_LAYERS         = 14;
const int SEED_FA_KIT_GEO_ALPINE_WEATHERED_GRANITE_SNOW_LEDGE = 15;

// Projection modes locked with `facade_binding.v1.json` (`coordMode`)
const int SEED_FA_PROJ_WALL_UV        = 0;
const int SEED_FA_PROJ_WALL_TRIPLANAR = 1;

// Material family classes for causal weathering & differentiated wet PBR response
const int SEED_FA_MAT_STONE      = 0;
const int SEED_FA_MAT_BRICK      = 1;
const int SEED_FA_MAT_TIMBER     = 2;
const int SEED_FA_MAT_PLASTER    = 3;
const int SEED_FA_MAT_ROOF_SLATE = 4;
const int SEED_FA_MAT_ROOF_CLAY  = 5;
const int SEED_FA_MAT_GEOLOGY    = 6;

// -----------------------------------------------------------------------------
// 2. Independent 16-Layer Texture2DArray Samplers & Facade Uniforms
// -----------------------------------------------------------------------------
uniform sampler2DArray facade_albedo_array : source_color, filter_nearest_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray facade_normal_array : hint_normal, filter_nearest_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray facade_ormh_array : filter_nearest_mipmap_anisotropic, repeat_enable;

uniform bool use_facade_array = false;
uniform bool facade_apply_to_all_faces = false;
uniform int facade_array_layer_count : hint_range(1, 64) = 16;
uniform int facade_coord_mode : hint_range(0, 1) = 0;

// Active semantic facade layer assignments (strictly 0..15)
uniform int facade_primary_layer : hint_range(0, 15) = 0;
uniform int facade_plinth_layer : hint_range(0, 15) = 1;
uniform int facade_trim_layer : hint_range(0, 15) = 7;
uniform int facade_roof_layer : hint_range(0, 15) = 8;
uniform int facade_retaining_layer : hint_range(0, 15) = 11;
uniform int facade_geo_basalt_layer : hint_range(0, 15) = 13;
uniform int facade_geo_scoria_layer : hint_range(0, 15) = 14;
uniform int facade_geo_alpine_layer : hint_range(0, 15) = 15;

// Metric local-axis wall projection controls (physicalSizeM = 4.0)
uniform float facade_tile_m : hint_range(1.0, 16.0) = 4.0;
uniform vec3 facade_uv_origin_m = vec3(0.0, 0.0, 0.0);
uniform bool facade_use_world_space_projection = false;
uniform float facade_base_y_m = 0.0;
uniform float facade_plinth_height_m : hint_range(0.0, 4.0) = 0.0;
uniform float facade_eave_height_m : hint_range(0.0, 64.0) = 10.0;
uniform float facade_eave_overhang_shelter : hint_range(0.0, 1.0) = 0.42;

// Blending, relief, LOD & sculpted vertex-color preservation controls
uniform float facade_albedo_blend : hint_range(0.0, 1.0) = 0.82;
uniform float facade_preserve_vertex_color : hint_range(0.0, 1.0) = 0.35;
uniform float facade_normal_strength : hint_range(0.0, 2.0) = 1.0;
uniform float facade_roughness_blend : hint_range(0.0, 1.0) = 0.78;
uniform float facade_cliff_blend : hint_range(0.0, 1.0) = 0.85;
uniform float facade_lod_start_m : hint_range(16.0, 128.0) = 42.0;
uniform float facade_lod_end_m : hint_range(24.0, 256.0) = 76.0;

// Causal physical weathering controls (rising damp, moss, salt efflorescence, mortar, eaves)
uniform float facade_damp_height_m : hint_range(0.2, 6.0) = 1.45;
uniform float facade_moss_strength : hint_range(0.0, 1.5) = 0.68;
uniform float facade_salt_efflorescence : hint_range(0.0, 1.5) = 0.36;
uniform float facade_mortar_shadow_strength : hint_range(0.0, 1.0) = 0.45;
uniform float facade_eave_grime_strength : hint_range(0.0, 1.0) = 0.42;
uniform float facade_waterline_y_m : hint_range(-16.0, 64.0) = 2.4;
uniform float facade_harbor_exposure : hint_range(0.0, 1.0) = 0.45;
uniform float facade_wetness_override : hint_range(0.0, 1.0) = 0.0;

// -----------------------------------------------------------------------------
// 3. Public Facade Evaluation Struct
// -----------------------------------------------------------------------------
struct SeedFacadeSurfaceResult {
	vec3 albedo;
	vec3 world_normal;
	float roughness;
	float metallic;
	float specular;
	float ao;
	float ao_light_affect;
	float clearcoat;
	float clearcoat_roughness;
	float rising_damp;
	float moss_mask;
	float salt_mask;
	float effective_wetness;
};

// -----------------------------------------------------------------------------
// 4. Layer Classification, Hash & Tangent-Space Helpers (`seed_fa_*`)
// -----------------------------------------------------------------------------
float seed_fa_clamp_layer(int raw_layer) {
	int max_idx = max(facade_array_layer_count - 1, 0);
	return float(clamp(raw_layer, 0, max_idx));
}

bool seed_fa_is_geology_layer(int layer_idx) {
	return (layer_idx >= SEED_FA_KIT_GEO_VOLCANIC_COLUMNAR_BASALT_STRATA)
		&& (layer_idx <= SEED_FA_KIT_GEO_ALPINE_WEATHERED_GRANITE_SNOW_LEDGE);
}

bool seed_fa_is_roof_layer(int layer_idx) {
	return (layer_idx == SEED_FA_KIT_SLATE_ROOF_SHINGLES_LAYERED)
		|| (layer_idx == SEED_FA_KIT_TERRACOTTA_BARREL_ROOF_TILES);
}

int seed_fa_layer_material_class(int layer_idx) {
	if (layer_idx == SEED_FA_KIT_RED_BRICK_FLEMISH_BOND) {
		return SEED_FA_MAT_BRICK;
	}
	if (layer_idx == SEED_FA_KIT_VERTICAL_WEATHERED_TIMBER_PLANKS) {
		return SEED_FA_MAT_TIMBER;
	}
	if (layer_idx == SEED_FA_KIT_HALF_TIMBER_LIME_PLASTER || layer_idx == SEED_FA_KIT_CHIPPED_PLASTER_EXPOSED_STONE) {
		return SEED_FA_MAT_PLASTER;
	}
	if (layer_idx == SEED_FA_KIT_SLATE_ROOF_SHINGLES_LAYERED) {
		return SEED_FA_MAT_ROOF_SLATE;
	}
	if (layer_idx == SEED_FA_KIT_TERRACOTTA_BARREL_ROOF_TILES) {
		return SEED_FA_MAT_ROOF_CLAY;
	}
	if (seed_fa_is_geology_layer(layer_idx)) {
		return SEED_FA_MAT_GEOLOGY;
	}
	return SEED_FA_MAT_STONE;
}

float seed_fa_hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float seed_fa_smooth_noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = seed_fa_hash21(i);
	float b = seed_fa_hash21(i + vec2(1.0, 0.0));
	float c = seed_fa_hash21(i + vec2(0.0, 1.0));
	float d = seed_fa_hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec3 seed_fa_decode_normal(vec4 n_sample) {
	vec3 ts = vec3(n_sample.xy * 2.0 - 1.0, n_sample.z * 2.0 - 1.0);
	float len_sq = dot(ts, ts);
	if (len_sq < 1e-5) {
		return vec3(0.0, 0.0, 1.0);
	}
	return ts * inversesqrt(len_sq);
}

vec3 seed_fa_safe_ortho(vec3 v, vec3 n, vec3 fallback_v) {
	vec3 p = v - n * dot(v, n);
	float l2 = dot(p, p);
	if (l2 > 1e-5) {
		return p * inversesqrt(l2);
	}
	vec3 f = fallback_v - n * dot(fallback_v, n);
	float fl2 = dot(f, f);
	if (fl2 > 1e-5) {
		return f * inversesqrt(fl2);
	}
	return vec3(1.0, 0.0, 0.0);
}

// -----------------------------------------------------------------------------
// 5. Texture2DArray Sampling & Local-Axis Metric Wall Projection
// -----------------------------------------------------------------------------
void seed_fa_sample_planar_grad(
	vec2 uv,
	vec2 uv_ddx,
	vec2 uv_ddy,
	float layer_idx,
	float lod_fade,
	out vec3 out_albedo,
	out vec3 out_layer_avg,
	out vec3 out_ts_normal,
	out vec4 out_ormh
) {
	vec3 coord = vec3(uv, layer_idx);
	vec3 alb_fine = textureGrad(facade_albedo_array, coord, uv_ddx, uv_ddy).rgb;
	vec3 alb_macro = textureLod(facade_albedo_array, coord, 4.5).rgb;
	out_albedo = mix(alb_macro, alb_fine, lod_fade);
	out_layer_avg = textureLod(facade_albedo_array, vec3(0.5, 0.5, layer_idx), 8.0).rgb;

	vec4 n_raw = textureGrad(facade_normal_array, coord, uv_ddx, uv_ddy);
	vec3 ts_decoded = seed_fa_decode_normal(n_raw);
	out_ts_normal = normalize(mix(vec3(0.0, 0.0, 1.0), ts_decoded, lod_fade));

	vec4 ormh_fine = textureGrad(facade_ormh_array, coord, uv_ddx, uv_ddy);
	vec4 ormh_macro = textureLod(facade_ormh_array, coord, 4.5);
	out_ormh = mix(ormh_macro, ormh_fine, lod_fade);
}

// Projects local building-axis coordinates onto vertical walls, 90-degree corners,
// pitched roofs, or triplanar geological cliffs with continuous metric repeat (4.0m).
void seed_fa_sample_projected(
	vec3 local_pos,
	vec3 local_n,
	vec3 world_n,
	vec3 ax_x,
	vec3 ax_y,
	vec3 ax_z,
	int layer_idx,
	int coord_mode,
	float lod_fade,
	out vec3 out_albedo,
	out vec3 out_layer_avg,
	out vec3 out_world_normal,
	out vec4 out_ormh,
	out vec2 out_metric_uv
) {
	float tile_m = max(facade_tile_m, 1.0);
	float inv_tile = 1.0 / tile_m;
	vec3 p = local_pos + facade_uv_origin_m;
	vec3 ln = (length(local_n) > 1e-4) ? normalize(local_n) : vec3(0.0, 0.0, 1.0);
	vec3 wn = (length(world_n) > 1e-4) ? normalize(world_n) : vec3(0.0, 0.0, 1.0);
	float f_layer = seed_fa_clamp_layer(layer_idx);

	// Unconditional screen-space derivatives before any branch (GPU quad-safe!)
	// Continuous corner-matched horizontal run `u = p.x + p.z`, top-to-bottom `v = -(p.y - base_y)`
	vec2 uv_wall_corner = vec2(p.x + p.z, -(p.y - facade_base_y_m)) * inv_tile;
	vec2 ddx_wall_corner = dFdx(uv_wall_corner);
	vec2 ddy_wall_corner = dFdy(uv_wall_corner);

	vec2 uv_tri_x = vec2(p.z, -(p.y - facade_base_y_m)) * inv_tile;
	vec2 ddx_tri_x = dFdx(uv_tri_x);
	vec2 ddy_tri_x = dFdy(uv_tri_x);

	vec2 uv_tri_z = vec2(p.x, -(p.y - facade_base_y_m)) * inv_tile;
	vec2 ddx_tri_z = dFdx(uv_tri_z);
	vec2 ddy_tri_z = dFdy(uv_tri_z);

	vec2 uv_top_xz = vec2(p.x, p.z) * inv_tile;
	vec2 ddx_top_xz = dFdx(uv_top_xz);
	vec2 ddy_top_xz = dFdy(uv_top_xz);

	// Pitched roof / upward sloped coordinate frame: `u` along horizontal eave/ridge, `v` down-slope
	vec3 down_proj = vec3(0.0, -1.0, 0.0) - ln * (-ln.y);
	bool is_pitched = length(down_proj) > 0.06;
	vec3 roof_b_local = is_pitched ? normalize(down_proj) : vec3(0.0, 0.0, 1.0);
	vec3 roof_t_local = is_pitched ? normalize(cross(roof_b_local, ln)) : vec3(1.0, 0.0, 0.0);
	vec2 uv_roof = vec2(dot(p, roof_t_local), dot(p, roof_b_local)) * inv_tile;
	vec2 ddx_roof = dFdx(uv_roof);
	vec2 ddy_roof = dFdy(uv_roof);

	// Mode A: Dedicated pitched roof projection for roof layers or sloped top surfaces in wall_uv mode
	if (seed_fa_is_roof_layer(layer_idx) && abs(ln.y) >= 0.25) {
		vec3 alb_r;
		vec3 avg_r;
		vec3 tn_r;
		vec4 orm_r;
		seed_fa_sample_planar_grad(uv_roof, ddx_roof, ddy_roof, f_layer, lod_fade, alb_r, avg_r, tn_r, orm_r);
		vec3 t_w = seed_fa_safe_ortho(ax_x * roof_t_local.x + ax_y * roof_t_local.y + ax_z * roof_t_local.z, wn, ax_x);
		vec3 b_w = seed_fa_safe_ortho(ax_x * roof_b_local.x + ax_y * roof_b_local.y + ax_z * roof_b_local.z, wn, ax_z);
		out_albedo = alb_r;
		out_layer_avg = avg_r;
		out_ormh = orm_r;
		out_world_normal = normalize(wn + (t_w * tn_r.x + b_w * tn_r.y) * facade_normal_strength);
		out_metric_uv = uv_roof;
		return;
	}

	// Mode B: Local building-axis metric `wall_uv` projection with exact 0.0m 90-degree corner continuity
	bool use_triplanar = (coord_mode == SEED_FA_PROJ_WALL_TRIPLANAR) || seed_fa_is_geology_layer(layer_idx);
	if (!use_triplanar) {
		if (abs(ln.y) >= 0.72) {
			vec3 alb_t;
			vec3 avg_t;
			vec3 tn_t;
			vec4 orm_t;
			seed_fa_sample_planar_grad(uv_top_xz, ddx_top_xz, ddy_top_xz, f_layer, lod_fade, alb_t, avg_t, tn_t, orm_t);
			vec3 t_w = seed_fa_safe_ortho(ax_x, wn, ax_z);
			vec3 b_w = seed_fa_safe_ortho(ax_z, wn, ax_x);
			out_albedo = alb_t;
			out_layer_avg = avg_t;
			out_ormh = orm_t;
			out_world_normal = normalize(wn + (t_w * tn_t.x + b_w * tn_t.y) * facade_normal_strength);
			out_metric_uv = uv_top_xz;
			return;
		}
		// Vertical wall: both X-facing and Z-facing faces sample identical `u = p.x + p.z`, `v = -(p.y - base_y)`
		// so every 90-degree building corner aligns continuously with 0.0m seam jump.
		vec3 alb_w;
		vec3 avg_w;
		vec3 tn_w;
		vec4 orm_w;
		seed_fa_sample_planar_grad(
			uv_wall_corner, ddx_wall_corner, ddy_wall_corner, f_layer, lod_fade,
			alb_w, avg_w, tn_w, orm_w
		);
		bool x_dominant = abs(ln.x) >= abs(ln.z);
		vec3 t_w = seed_fa_safe_ortho(x_dominant ? ax_z : ax_x, wn, ax_x);
		vec3 b_down_w = seed_fa_safe_ortho(-ax_y, wn, ax_z);
		out_albedo = alb_w;
		out_layer_avg = avg_w;
		out_ormh = orm_w;
		out_world_normal = normalize(wn + (t_w * tn_w.x + b_down_w * tn_w.y) * facade_normal_strength);
		out_metric_uv = uv_wall_corner;
		return;
	}

	// Mode C: Weight-guarded metric `wall_triplanar` (retaining walls, battered stonework, natural cliffs)
	vec3 tri_w = pow(abs(ln), vec3(4.0));
	tri_w /= max(tri_w.x + tri_w.y + tri_w.z, 1e-4);

	bool is_geo = seed_fa_is_geology_layer(layer_idx);
	vec2 chosen_uv_x = is_geo ? uv_tri_x : uv_wall_corner;
	vec2 chosen_ddx_x = is_geo ? ddx_tri_x : ddx_wall_corner;
	vec2 chosen_ddy_x = is_geo ? ddy_tri_x : ddy_wall_corner;

	vec2 chosen_uv_z = is_geo ? uv_tri_z : uv_wall_corner;
	vec2 chosen_ddx_z = is_geo ? ddx_tri_z : ddx_wall_corner;
	vec2 chosen_ddy_z = is_geo ? ddy_tri_z : ddy_wall_corner;

	vec3 alb_acc = vec3(0.0);
	vec3 avg_acc = vec3(0.0);
	vec4 orm_acc = vec4(0.0);
	vec3 wn_acc = vec3(0.0);
	float w_acc = 0.0;

	if (tri_w.x > 0.02) {
		vec3 a_x;
		vec3 g_x;
		vec3 tn_x;
		vec4 o_x;
		seed_fa_sample_planar_grad(chosen_uv_x, chosen_ddx_x, chosen_ddy_x, f_layer, lod_fade, a_x, g_x, tn_x, o_x);
		vec3 t_x = seed_fa_safe_ortho(ax_z, wn, ax_x);
		vec3 b_x = seed_fa_safe_ortho(-ax_y, wn, ax_z);
		vec3 n_x = normalize(wn + (t_x * tn_x.x + b_x * tn_x.y) * facade_normal_strength);
		alb_acc += a_x * tri_w.x;
		avg_acc += g_x * tri_w.x;
		orm_acc += o_x * tri_w.x;
		wn_acc += n_x * tri_w.x;
		w_acc += tri_w.x;
	}

	if (tri_w.z > 0.02) {
		vec3 a_z;
		vec3 g_z;
		vec3 tn_z;
		vec4 o_z;
		seed_fa_sample_planar_grad(chosen_uv_z, chosen_ddx_z, chosen_ddy_z, f_layer, lod_fade, a_z, g_z, tn_z, o_z);
		vec3 t_z = seed_fa_safe_ortho(ax_x, wn, ax_z);
		vec3 b_z = seed_fa_safe_ortho(-ax_y, wn, ax_x);
		vec3 n_z = normalize(wn + (t_z * tn_z.x + b_z * tn_z.y) * facade_normal_strength);
		alb_acc += a_z * tri_w.z;
		avg_acc += g_z * tri_w.z;
		orm_acc += o_z * tri_w.z;
		wn_acc += n_z * tri_w.z;
		w_acc += tri_w.z;
	}

	if (tri_w.y > 0.02) {
		vec3 a_y;
		vec3 g_y;
		vec3 tn_y;
		vec4 o_y;
		seed_fa_sample_planar_grad(uv_top_xz, ddx_top_xz, ddy_top_xz, f_layer, lod_fade, a_y, g_y, tn_y, o_y);
		vec3 t_y = seed_fa_safe_ortho(ax_x, wn, ax_z);
		vec3 b_y = seed_fa_safe_ortho(ax_z, wn, ax_x);
		vec3 n_y = normalize(wn + (t_y * tn_y.x + b_y * tn_y.y) * facade_normal_strength);
		alb_acc += a_y * tri_w.y;
		avg_acc += g_y * tri_w.y;
		orm_acc += o_y * tri_w.y;
		wn_acc += n_y * tri_w.y;
		w_acc += tri_w.y;
	}

	float inv_w = 1.0 / max(w_acc, 1e-4);
	out_albedo = alb_acc * inv_w;
	out_layer_avg = avg_acc * inv_w;
	out_ormh = orm_acc * inv_w;
	out_world_normal = normalize(wn_acc * inv_w);
	out_metric_uv = (tri_w.y >= max(tri_w.x, tri_w.z))
		? uv_top_xz
		: ((tri_w.x >= tri_w.z) ? chosen_uv_x : chosen_uv_z);
}

// -----------------------------------------------------------------------------
// 6. Material-Specific Dry vs. Wet PBR Response Calibration
//    (NO global plastic wet look: stone, brick, plaster, timber, slate, clay, geology)
// -----------------------------------------------------------------------------
void seed_fa_apply_material_wet_response(
	int mat_class,
	float eff_wet,
	float crevice_w,
	float base_rough,
	inout vec3 io_albedo,
	out float out_roughness,
	out float out_specular,
	out float out_clearcoat,
	out float out_clearcoat_rough
) {
	float w = clamp(eff_wet, 0.0, 1.0);
	float dry_r = clamp(base_rough, 0.28, 0.92);
	float wet_r_target = 0.34;
	float darken_amp = 0.28;
	float dry_spec = 0.46;
	float wet_spec = 0.64;
	float cc_max = 0.24;
	float cc_r_wet = 0.16;

	if (mat_class == SEED_FA_MAT_ROOF_SLATE) {
		// Wet slate shingles: strong specular sheen & crisp clearcoat
		dry_r = clamp(mix(dry_r, 0.56, 0.35), 0.44, 0.72);
		wet_r_target = 0.18;
		darken_amp = 0.28;
		dry_spec = 0.54;
		wet_spec = 0.80;
		cc_max = 0.56;
		cc_r_wet = 0.11;
	} else if (mat_class == SEED_FA_MAT_ROOF_CLAY) {
		// Wet terracotta tiles: rich dark clay with semi-glazed wet sheen
		dry_r = clamp(mix(dry_r, 0.62, 0.35), 0.48, 0.78);
		wet_r_target = 0.26;
		darken_amp = 0.34;
		dry_spec = 0.50;
		wet_spec = 0.70;
		cc_max = 0.36;
		cc_r_wet = 0.15;
	} else if (mat_class == SEED_FA_MAT_BRICK) {
		// Kiln brick: absorbent clay darkening, restrained wet sheen
		dry_r = clamp(mix(dry_r, 0.74, 0.30), 0.58, 0.86);
		wet_r_target = 0.38;
		darken_amp = 0.36;
		dry_spec = 0.44;
		wet_spec = 0.58;
		cc_max = 0.18;
		cc_r_wet = 0.22;
	} else if (mat_class == SEED_FA_MAT_PLASTER) {
		// Lime plaster / stucco: strong absorption darkening, stays matte-satin (never plastic!)
		dry_r = clamp(mix(dry_r, 0.80, 0.35), 0.64, 0.90);
		wet_r_target = 0.48;
		darken_amp = 0.32;
		dry_spec = 0.40;
		wet_spec = 0.50;
		cc_max = 0.10;
		cc_r_wet = 0.28;
	} else if (mat_class == SEED_FA_MAT_TIMBER) {
		// Porous weathered timber: strong dark tannin darkening with strictly limited mirror glare
		dry_r = clamp(mix(dry_r, 0.76, 0.35), 0.60, 0.90);
		wet_r_target = 0.50;
		darken_amp = 0.42;
		dry_spec = 0.42;
		wet_spec = 0.52;
		cc_max = 0.08;
		cc_r_wet = 0.30;
	} else if (mat_class == SEED_FA_MAT_GEOLOGY) {
		// Basalt / scoria / alpine granite cliffs
		dry_r = clamp(mix(dry_r, 0.72, 0.30), 0.54, 0.88);
		wet_r_target = 0.30;
		darken_amp = 0.30;
		dry_spec = 0.46;
		wet_spec = 0.66;
		cc_max = 0.26;
		cc_r_wet = 0.16;
	} else {
		// Architectural limestone ashlar, plinth, fieldstone & retaining masonry
		dry_r = clamp(mix(dry_r, 0.68, 0.30), 0.52, 0.84);
		wet_r_target = 0.32;
		darken_amp = 0.28;
		dry_spec = 0.48;
		wet_spec = 0.66;
		cc_max = 0.26;
		cc_r_wet = 0.16;
	}

	// Darken crevices slightly stronger than proud crowns
	float dark_factor = 1.0 - darken_amp * w * mix(0.80, 1.18, clamp(crevice_w, 0.0, 1.0));
	io_albedo *= clamp(dark_factor, 0.48, 1.0);

	out_roughness = clamp(mix(dry_r, min(dry_r, wet_r_target), w * 0.90), 0.14, 0.92);
	out_specular = clamp(mix(dry_spec, wet_spec, w * 0.88), 0.32, 0.88);
	out_clearcoat = clamp(smoothstep(0.28, 0.92, w) * cc_max, 0.0, 0.65);
	out_clearcoat_rough = clamp(mix(0.32, cc_r_wet, w), 0.08, 0.40);
}

// -----------------------------------------------------------------------------
// 7. Unified Facade, Retaining Wall, Roof & Cliff Geology Evaluator
// -----------------------------------------------------------------------------
SeedFacadeSurfaceResult seed_fa_evaluate_facade(
	vec3 local_pos,
	vec3 local_normal,
	vec3 world_pos,
	vec3 world_normal,
	vec3 ax_x,
	vec3 ax_y,
	vec3 ax_z,
	float cam_dist,
	int layer_idx,
	int coord_mode,
	vec3 vertex_color_linear,
	float global_wetness,
	vec3 macro_breakup,
	int reg_preset,
	float reg_harmony,
	float ao_strength,
	float ao_light_affect_cap
) {
	vec3 wn = (length(world_normal) > 1e-4) ? normalize(world_normal) : vec3(0.0, 0.0, 1.0);
	vec3 ln = (length(local_normal) > 1e-4) ? normalize(local_normal) : wn;

	float lod_start = max(facade_lod_start_m, 12.0);
	float lod_end = max(facade_lod_end_m, lod_start + 4.0);
	float lod_fade = 1.0 - smoothstep(lod_start, lod_end, cam_dist);

	vec3 sample_pos = facade_use_world_space_projection ? world_pos : local_pos;
	vec3 sample_n = facade_use_world_space_projection ? wn : ln;
	vec3 eff_ax_x = facade_use_world_space_projection ? vec3(1.0, 0.0, 0.0) : ax_x;
	vec3 eff_ax_y = facade_use_world_space_projection ? vec3(0.0, 1.0, 0.0) : ax_y;
	vec3 eff_ax_z = facade_use_world_space_projection ? vec3(0.0, 0.0, 1.0) : ax_z;

	// Optional vertical plinth zone blend when `facade_plinth_height_m > 0` on building walls
	float h_above_base = max(sample_pos.y - facade_base_y_m, 0.0);
	bool allow_plinth = (facade_plinth_height_m > 0.05)
		&& (layer_idx != facade_plinth_layer)
		&& (!seed_fa_is_roof_layer(layer_idx))
		&& (!seed_fa_is_geology_layer(layer_idx))
		&& (abs(sample_n.y) < 0.55);
	float plinth_blend = allow_plinth
		? (1.0 - smoothstep(max(facade_plinth_height_m - 0.16, 0.0), facade_plinth_height_m + 0.08, h_above_base))
		: 0.0;

	vec3 tex_alb;
	vec3 tex_avg;
	vec3 tex_wn;
	vec4 tex_ormh;
	vec2 metric_uv;
	seed_fa_sample_projected(
		sample_pos, sample_n, wn, eff_ax_x, eff_ax_y, eff_ax_z,
		layer_idx, coord_mode, lod_fade,
		tex_alb, tex_avg, tex_wn, tex_ormh, metric_uv
	);

	int active_layer = layer_idx;
	if (layer_idx == SEED_FA_KIT_EXT_RETAINING_CYCLOPEAN_BUTTRESS_STONE && abs(sample_n.y) < 0.55) {
		// Harmonize tall cyclopean retaining expanses with warm dressed limestone ashlar on upper courses
		// so retaining walls complement sunlit capital limestone facades instead of reading as dark slate.
		vec3 ash_alb;
		vec3 ash_avg;
		vec3 ash_wn;
		vec4 ash_ormh;
		vec2 ash_uv;
		seed_fa_sample_projected(
			sample_pos, sample_n, wn, eff_ax_x, eff_ax_y, eff_ax_z,
			SEED_FA_KIT_ASHLAR_DRESSED_LIMESTONE, coord_mode, lod_fade,
			ash_alb, ash_avg, ash_wn, ash_ormh, ash_uv
		);
		float upper_w = clamp(max(smoothstep(1.8, 6.5, h_above_base), smoothstep(6.0, 20.0, world_pos.y) * 0.78), 0.25, 0.78);
		tex_alb = mix(tex_alb, ash_alb, upper_w);
		tex_avg = mix(tex_avg, ash_avg, upper_w);
		tex_ormh = mix(tex_ormh, ash_ormh, upper_w);
		tex_wn = normalize(mix(tex_wn, ash_wn, upper_w));
	}
	if (plinth_blend > 0.01) {
		vec3 p_alb;
		vec3 p_avg;
		vec3 p_wn;
		vec4 p_ormh;
		vec2 p_uv;
		seed_fa_sample_projected(
			sample_pos, sample_n, wn, eff_ax_x, eff_ax_y, eff_ax_z,
			facade_plinth_layer, coord_mode, lod_fade,
			p_alb, p_avg, p_wn, p_ormh, p_uv
		);
		// Height-interlocked transition between plinth sockle and upper wall course
		float h_shift = (p_ormh.a - tex_ormh.a) * 0.22;
		float pb = clamp(smoothstep(0.18, 0.82, plinth_blend + h_shift * smoothstep(0.0, 0.25, plinth_blend) * (1.0 - smoothstep(0.75, 1.0, plinth_blend))), 0.0, 1.0);
		tex_alb = mix(tex_alb, p_alb, pb);
		tex_avg = mix(tex_avg, p_avg, pb);
		tex_ormh = mix(tex_ormh, p_ormh, pb);
		tex_wn = normalize(mix(tex_wn, p_wn, pb));
		if (pb > 0.5) {
			active_layer = facade_plinth_layer;
		}
	}

	// Preserve sculpted voxel silhouettes & authored vertex colors without random per-voxel confetti:
	// Separate high-frequency masonry/grain detail from top-mip layer mean color.
	bool has_vcol = dot(vertex_color_linear, vec3(1.0)) > 0.005;
	vec3 vcol_lin = has_vcol ? clamp(vertex_color_linear, vec3(0.02), vec3(1.25)) : vec3(1.0);
	vec3 detail_ratio = clamp(tex_alb / max(tex_avg, vec3(0.12)), vec3(0.42), vec3(1.62));
	vec3 detail_modulated = vcol_lin * detail_ratio;
	vec3 tinted_facade = tex_alb * mix(vec3(1.0), clamp(vcol_lin / max(seed_linear_luma(vcol_lin), 0.12), vec3(0.76), vec3(1.26)), 0.35);
	vec3 preserved_albedo = mix(tinted_facade, detail_modulated, clamp(facade_preserve_vertex_color, 0.0, 1.0));
	vec3 albedo = mix(vcol_lin, preserved_albedo, clamp(facade_albedo_blend, 0.0, 1.0));

	// Causal weathering driven strictly by physical cues (continuous low-freq modulation, ZERO confetti):
	// 1. Height above wall footing & waterline -> rising damp
	// 2. Cardinal north/shade aspect (`-wn.z`) -> slower drying & moss preference
	// 3. Eave/cornice proximity (`facade_eave_height_m - y`) -> rain shelter & overhang grime
	// 4. Baked recessed mortar/crevice depth (`1.0 - ormh.a`, `1.0 - ormh.r`) -> mortar shadow & moss anchoring
	int mat_class = seed_fa_layer_material_class(active_layer);
	float is_wall = 1.0 - smoothstep(0.45, 0.78, abs(wn.y));
	float north_aspect = clamp(-wn.z, 0.0, 1.0);
	float south_sun = clamp(wn.z, 0.0, 1.0);

	float drift_macro = seed_fa_smooth_noise(world_pos.xz * 0.28 + vec2(3.7, -8.3));
	float drift_streak = seed_fa_smooth_noise(vec2((world_pos.x + world_pos.z) * 0.85, world_pos.y * 0.14));
	float crevice_w = clamp((1.0 - tex_ormh.a) * 0.58 + (1.0 - tex_ormh.r) * 0.42, 0.0, 1.0);

	float damp_h = max(facade_damp_height_m, 0.25);
	float footing_damp = (1.0 - smoothstep(0.0, damp_h, h_above_base)) * is_wall;
	float above_water = max(world_pos.y - facade_waterline_y_m, 0.0);
	float tidal_damp = (1.0 - smoothstep(0.0, damp_h * 1.4, above_water))
		* step(-0.5, world_pos.y - facade_waterline_y_m)
		* clamp(facade_harbor_exposure, 0.0, 1.0);
	float rising_damp = clamp(
		max(footing_damp, tidal_damp) * (0.62 + 0.48 * drift_macro) * (0.85 + 0.30 * north_aspect),
		0.0,
		1.0
	);

	// Eave / cornice rain shelter & drip grime band
	float dist_below_eave = max(facade_eave_height_m - sample_pos.y, 0.0);
	float under_eave_band = (facade_eave_height_m > 1.5)
		? (1.0 - smoothstep(0.0, 1.05, dist_below_eave)) * step(-0.15, facade_eave_height_m - sample_pos.y) * is_wall
		: 0.0;
	float rain_shelter = clamp(under_eave_band * facade_eave_overhang_shelter, 0.0, 0.85);
	float eave_grime = clamp(
		under_eave_band * (0.52 + 0.48 * drift_streak) * facade_eave_grime_strength,
		0.0,
		0.85
	);

	// Moss grows causally in damp recessed mortar/crevices near footing/waterline & shaded north walls
	float moss_mat_affinity = (mat_class == SEED_FA_MAT_STONE || mat_class == SEED_FA_MAT_GEOLOGY)
		? 1.0
		: ((mat_class == SEED_FA_MAT_BRICK || mat_class == SEED_FA_MAT_ROOF_SLATE) ? 0.55 : 0.22);
	float moss_mask = clamp(
		(rising_damp * 0.82 + north_aspect * 0.24 * is_wall)
		* (0.35 + 0.65 * crevice_w)
		* (0.55 + 0.45 * drift_macro)
		* facade_moss_strength
		* moss_mat_affinity,
		0.0,
		0.78
	);

	// Salt efflorescence bloom forms above capillary evaporation zone on harbor stone/brick
	float salt_mat_affinity = (mat_class == SEED_FA_MAT_STONE || mat_class == SEED_FA_MAT_BRICK || mat_class == SEED_FA_MAT_GEOLOGY) ? 1.0 : 0.0;
	float cap_evap_band = smoothstep(damp_h * 0.20, damp_h * 0.55, h_above_base)
		* (1.0 - smoothstep(damp_h * 0.72, damp_h * 1.25, h_above_base));
	float harbor_evap_band = smoothstep(0.15, 0.75, above_water)
		* (1.0 - smoothstep(1.05, 2.25, above_water))
		* step(-0.2, world_pos.y - facade_waterline_y_m);
	float salt_patch = smoothstep(0.44, 0.82, seed_fa_smooth_noise(world_pos.xz * 0.95 + vec2(world_pos.y * 0.55, 11.4)));
	float salt_mask = clamp(
		max(cap_evap_band, harbor_evap_band)
		* salt_patch
		* is_wall
		* clamp(facade_harbor_exposure, 0.0, 1.0)
		* facade_salt_efflorescence
		* salt_mat_affinity
		* (1.0 - moss_mask * 0.85),
		0.0,
		0.65
	);

	// Apply subtle causal weathering to linear albedo
	// 1. Subtle recessed mortar darkening (never crushes to black; complements single-pass AO)
	float mortar_dark = clamp(crevice_w * facade_mortar_shadow_strength * 0.26 * lod_fade, 0.0, 0.28);
	albedo *= (1.0 - mortar_dark);

	// 2. Subtle sun-warmed south aspect vs cool shaded north aspect
	albedo *= mix(vec3(0.97, 0.985, 1.02), vec3(1.02, 1.005, 0.98), clamp(0.5 + (south_sun - north_aspect) * 0.5, 0.0, 1.0));

	// 3. Under-eave / cornice drip grime
	if (eave_grime > 0.005) {
		albedo *= mix(1.0, 0.72, eave_grime * 0.55);
	}

	// 4. Crevice moss patina
	if (moss_mask > 0.005) {
		vec3 reg_fol = seed_regional_foliage_tint_linear(reg_preset);
		vec3 moss_col = mix(srgb_to_linear(vec3(0.18, 0.29, 0.14)), reg_fol * 0.82, 0.45);
		albedo = mix(albedo, moss_col, moss_mask * 0.62);
	}

	// 5. Harbor salt efflorescence chalky mineral bloom
	if (salt_mask > 0.005) {
		vec3 salt_col = srgb_to_linear(vec3(0.80, 0.78, 0.73));
		albedo = mix(albedo, salt_col, salt_mask * 0.48);
	}

	// Distance-coherent macro geological breakup & gentle regional harmony
	albedo *= macro_breakup;
	albedo = seed_regional_apply_value_harmony(albedo, reg_preset, clamp(reg_harmony * 0.45, 0.0, 0.45));

	// Effective wetness combines global rain/weather (reduced under eaves), rising damp & override
	float rain_exposed_wet = max(clamp(global_wetness, 0.0, 1.0), clamp(facade_wetness_override, 0.0, 1.0)) * (1.0 - rain_shelter);
	float tex_wet_mod = mix(0.75, 1.18, clamp(tex_ormh.b, 0.0, 1.0));
	float eff_wet = clamp(max(rain_exposed_wet * tex_wet_mod, rising_damp * 0.86), 0.0, 1.0);
	// Salt crust dries out slightly compared to bare stone
	eff_wet *= (1.0 - salt_mask * 0.55);

	float base_rough = clamp(mix(0.68, tex_ormh.g, clamp(facade_roughness_blend, 0.0, 1.0)), 0.24, 0.92);
	// Moss and salt crust increase dry roughness naturally
	base_rough = mix(base_rough, 0.84, moss_mask * 0.65);
	base_rough = mix(base_rough, 0.90, salt_mask * 0.70);

	float rough_out = base_rough;
	float spec_out = 0.46;
	float cc_out = 0.0;
	float cc_rough_out = 0.20;
	seed_fa_apply_material_wet_response(
		mat_class,
		eff_wet,
		crevice_w,
		base_rough,
		albedo,
		rough_out,
		spec_out,
		cc_out,
		cc_rough_out
	);

	// Strictly separate single-pass contact/mortar/eave AO (`AO_LIGHT_AFFECT <= 0.24`)
	float raw_ao = clamp(tex_ormh.r * (1.0 - eave_grime * 0.22) * (1.0 - crevice_w * facade_mortar_shadow_strength * 0.18), 0.26, 1.0);
	vec2 ao_cal = seed_calibrate_single_pass_ao(1.0, raw_ao, clamp(ao_strength, 0.0, 1.0));
	float capped_ao_affect = min(ao_cal.y, min(clamp(ao_light_affect_cap, 0.0, 0.24), 0.24));

	SeedFacadeSurfaceResult res;
	res.albedo = clamp(albedo, vec3(0.004), vec3(0.95));
	res.world_normal = normalize(tex_wn);
	res.roughness = clamp(rough_out, 0.14, 0.94);
	res.metallic = 0.0;
	res.specular = clamp(spec_out, 0.28, 0.92);
	res.ao = clamp(ao_cal.x, 0.22, 1.0);
	res.ao_light_affect = capped_ao_affect;
	res.clearcoat = clamp(cc_out, 0.0, 0.65);
	res.clearcoat_roughness = clamp(cc_rough_out, 0.08, 1.0);
	res.rising_damp = rising_damp;
	res.moss_mask = moss_mask;
	res.salt_mask = salt_mask;
	res.effective_wetness = eff_wet;
	return res;
}

// Helper: selects the appropriate geological strata or retaining layer for terrain cliffs
// Canonical Rust LithologyId (rust/seed_core/src/relief/types.rs:738-749):
//   0=Limestone, 1=Basalt, 2=Granite, 3=Shale, 4=Sandstone, 5=Alluvium, 6=Scree, 7=CoastalCliff
int seed_fa_select_terrain_cliff_layer(int lith_id, float world_y, float alpine_snowline_y) {
	if (lith_id == 1) {
		return facade_geo_basalt_layer; // Basalt (1): volcanic columnar basalt strata (13)
	}
	if (world_y >= alpine_snowline_y - 6.0) {
		return facade_geo_alpine_layer; // Genuine high alpine snow ledge (15), never on basalt
	}
	if (lith_id == 3 || lith_id == 6) {
		return facade_geo_scoria_layer; // Shale (3) & Scree (6): dark layered scoria/tuff strata (14)
	}
	if (lith_id == 4 || lith_id == 5) {
		return facade_geo_scoria_layer; // Sandstone (4) & Alluvium (5): warm sedimentary strata rock (14)
	}
	if (lith_id == 7) {
		return facade_retaining_layer; // CoastalCliff (7): coastal rock & battered strata (11)
	}
	// Limestone (0) & sub-snowline Granite (2): weathered limestone/granite rock strata (11), never snow ledge (15)
	return facade_retaining_layer;
}

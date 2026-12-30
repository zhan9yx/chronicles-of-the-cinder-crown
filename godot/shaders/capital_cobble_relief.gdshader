shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_voxel_response.gdshaderinc"
#include "res://shaders/seed_ground_material_v07.gdshaderinc"
#include "res://shaders/seed_surface_array.gdshaderinc"
#include "res://shaders/v5_facade_surface.gdshaderinc"

// WP-060-G + Reusable Multi-Zone Road/Pavement Library:
// Linear-Space Procedural Capital Cobblestone, Multi-Zone Road/Pavement & Retaining-Wall Masonry Shader
// for the terraced Capital ground mesh (CapitalTerraceMesh), reusable town/rural/ruin roads, and walls.
//
// Reads per-vertex sRGB COLOR (linearized via srgb_vertex_to_linear) and optional UV tags:
//   UV.x: district/surface material code (0=auto from world position,
//         1=Harbor timber quay & basalt flagstones [Pattern 3],
//         2=Market herringbone & Roman fan-arch cobble [Pattern 0],
//         3=Hydro-Mill mossy river-cobble & dual ruts [Pattern 2],
//         4=Craftsmen/Old Town mossy cobbles & ruts [Pattern 2],
//         5=Inner Rampart & Merchant herringbone/fan cobble [Pattern 0],
//         6=Acropolis & Citadel travertine/marble slabs with brass inlay [Pattern 1],
//         7=Outer Wilds rural gravel track, verges & stepping stones [Pattern 4],
//         8=Canal wet basalt masonry, 9=Cut-stone stepped curb / edging,
//         10=Cast-iron drainage grate, 11=Ancient Ruin cracked ashlar [Pattern 5])
//   UV.y: surface role (0.0=field, 0.10=central court, 0.25=avenue,
//         0.50=sidewalk/curb edging, 0.75=stair landing treads, 1.0=grate/metal)
//   For a cambered street mesh, UV.y interpolates from 0.16 at the gutters to 0.38 at the crown.
//   NOTE: When `v07_ground_pavement_pattern` in [0..5] is explicitly locked, the top surface renders
//   that exact reusable world-space pattern cleanly on ANY mesh regardless of UV tags.
//
// v0.6.0 Upgrades:
//   - Exact sRGB-to-linear conversion for vertex COLOR & every district stone palette literal.
//   - fwidth + 60-180 m procedural brick/cobble anti-aliasing (zero distant shimmer/aliasing).
//   - Calibrated PBR roughness/specular (dry stone 0.58-0.78, wet stone 0.18-0.32, metal 0.25-0.42).
//   - Ground/waterline moisture, vertical rain-soot streaks, climbing moss & >50 m macro breakup.
//   - Single-pass contact AO (`AO_LIGHT_AFFECT ~ 0.24`) and native atmosphere.

uniform float relief_strength : hint_range(0.0, 2.0) = 1.05;
uniform float mortar_depth : hint_range(0.0, 1.0) = 0.68;
uniform float wetness_global : hint_range(0.0, 1.0) = 0.0;
uniform float moss_intensity : hint_range(0.0, 1.0) = 0.85;
uniform float wheel_rut_strength : hint_range(0.0, 1.0) = 0.72;
uniform float micro_grain_scale : hint_range(1.0, 32.0) = 11.0;
uniform float detail_fade_start_m : hint_range(16.0, 180.0) = 48.0;
uniform float detail_fade_end_m : hint_range(60.0, 600.0) = 230.0;
uniform float waterline_height_m : hint_range(-4.0, 12.0) = 2.4;
uniform float weathering_strength : hint_range(0.0, 1.5) = 0.85;
uniform bool road_cross_section = false;

// Legacy snapshot and tooling parameters. Atmosphere comes from WorldEnvironment.
uniform bool aerial_fog_enabled = false;
uniform float aerial_beta0 : hint_range(0.0, 0.01) = 0.00042;
uniform float aerial_scale_height_m : hint_range(10.0, 4000.0) = 320.0;
uniform float aerial_near_start_m : hint_range(0.0, 2000.0) = 180.0;
uniform vec3 aerial_sun_dir = vec3(0.35, 0.80, 0.48);
uniform vec3 aerial_air_color : source_color = vec3(0.62, 0.74, 0.88);
uniform vec3 aerial_sun_inscatter_color : source_color = vec3(0.98, 0.86, 0.68);
uniform vec3 night_sky_color : source_color = vec3(0.045, 0.068, 0.125);
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;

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

vec2 hash22(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.xx + p3.yz) * p3.zy);
}

float value_noise_2d(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Irregular mossy river-stone cobbles (delegates to ALU-light Pattern 2 with ZERO 3x3 Voronoi loop)
// Returns x = stone height [0..1], y = seam mask [0..1], z = cell ID [0..1]
vec3 eval_river_cobble(vec2 xz, float scale, float cell_fw_max, float aa_w) {
	float h = 0.78;
	float seam = 0.0;
	float cid = 0.5;
	float moss_acc = 0.0;
	float rut_sec = 0.0;
	float inv_scale = 1.0 / max(scale, 0.25);
	seed_gnd_eval_road_pavement_pattern(
		xz,
		PATTERN_2_MOSSY_RIVER_COBBLE_RUTS,
		0.0,
		clamp(inv_scale, 0.4, 2.5),
		v07_ground_mortar_width,
		cell_fw_max,
		aa_w,
		h,
		seam,
		cid,
		moss_acc,
		rut_sec
	);
	return vec3(h, seam, cid);
}

// Acropolis travertine/marble coffer grid with metallic brass geometric inlay (delegates to Pattern 1)
// Returns x = height, y = seam mask, z = brass_inlay_mask [0..1]
vec3 eval_marble_brass_inlay(vec2 xz, float cell_fw_max, float aa_w) {
	float h = 0.88;
	float seam = 0.0;
	float cid = 0.5;
	float brass_acc = 0.0;
	float med_sec = 0.0;
	seed_gnd_eval_road_pavement_pattern(
		xz,
		PATTERN_1_TRAVERTINE_BRASS_PLAZA,
		0.0,
		v07_ground_pavement_scale,
		v07_ground_mortar_width,
		cell_fw_max,
		aa_w,
		h,
		seam,
		cid,
		brass_acc,
		med_sec
	);
	return vec3(h, seam, brass_acc);
}

int resolve_district_mat_id(vec3 wpos, vec2 tag_uv) {
	int tagged = int(floor(tag_uv.x + 0.5));
	if (tagged >= 1 && tagged <= 11) {
		return tagged;
	}
	if (wpos.x < -675.0 && wpos.z < -450.0) {
		return 7; // Outer Wilds meadow / rural gravel trail
	}
	if (wpos.y <= 5.5) {
		return 1; // Zone A Harbor
	}
	if (wpos.y <= 22.0) {
		return 2; // Zone B Port Market
	}
	if (wpos.x < -210.0 && wpos.y < 60.0) {
		return 3; // Zone C Hydro-Mill
	}
	if (wpos.y < 66.0) {
		return 4; // Zone D Artisan & Guild
	}
	if (wpos.y < 118.0) {
		return 5; // Zone E Inner Rampart & Merchant
	}
	return 6; // Zone F Acropolis & Citadel
}

float eval_ground_height(
	vec2 xz,
	int mat_id,
	float role,
	bool use_reusable_pattern,
	bool explicit_pattern,
	int active_pattern_id,
	float pattern_blend,
	float cell_fw_max,
	float aa_w,
	float cam_dist,
	out float seam_out,
	out float id_out,
	out float special_out,
	out float secondary_out
) {
	seam_out = 0.0;
	id_out = 0.5;
	special_out = 0.0;
	secondary_out = 0.0;

	if (!explicit_pattern && (mat_id == 10 || role > 0.90)) {
		if (cam_dist >= 56.0 || aa_w <= 0.005) {
			seam_out = 0.38;
			special_out = 0.62;
			return 0.5856;
		}
		vec2 g = fract(xz * 6.0);
		float bar_x = smoothstep(0.18, 0.26, g.x) * (1.0 - smoothstep(0.74, 0.82, g.x));
		float cross_bar = 1.0 - smoothstep(0.08, 0.14, min(g.y, 1.0 - g.y));
		float metal_rib = mix(0.62, clamp(max(1.0 - bar_x, cross_bar), 0.0, 1.0), aa_w);
		seam_out = 1.0 - metal_rib;
		special_out = metal_rib;
		return mix(0.04, 0.92, metal_rib);
	}

	if (!explicit_pattern && (mat_id == 9 || (role >= 0.45 && role <= 0.85))) {
		bool is_stair_tread = role >= 0.68;
		float h_curb = 0.8;
		float micro_curb = 0.5;
		float curb_aspect = is_stair_tread ? 0.50 : v07_ground_stone_aspect;
		seed_gnd_eval_unified_stone(
			xz,
			false,
			v07_ground_style_preset,
			v07_ground_stone_unit_m,
			curb_aspect,
			v07_ground_wall_course_m,
			v07_ground_mortar_width * 0.85,
			v07_ground_voxel_grain_m,
			v07_ground_antitiling_strength,
			v07_ground_antitiling_cell_m,
			cell_fw_max,
			aa_w,
			cam_dist,
			h_curb,
			seam_out,
			id_out,
			micro_curb
		);
		if (is_stair_tread && cam_dist < 42.0) {
			float groove = mix(0.5, sin(xz.y * 42.0) * 0.5 + 0.5, aa_w * (1.0 - smoothstep(30.0, 42.0, cam_dist)));
			special_out = groove;
			return h_curb * 0.90 + groove * 0.08;
		}
		return h_curb;
	}

	if (use_reusable_pattern) {
		float h_pat = 0.8;
		float s_pat = 0.0;
		float id_pat = 0.5;
		float acc_pat = 0.0;
		float sec_pat = 0.0;
		vec2 laid_xz = xz;
		float course_scale = v07_ground_pavement_scale;
		if (!explicit_pattern && mat_id >= 2 && mat_id <= 6) {
			// Districts lay their courses at different angles. Courts inside a
			// district have a separate bed of wider cut stones within their coping.
			float angle = (float(mat_id) - 4.0) * 0.13;
			vec2 axis = vec2(cos(angle), sin(angle));
			laid_xz = vec2(dot(xz, axis), dot(xz, vec2(-axis.y, axis.x)));
			bool is_court = role > 0.06 && role < 0.14;
			laid_xz += vec2(float(mat_id) * 13.7, is_court ? 7.1 : 0.0);
			course_scale *= is_court ? 1.40 : (mat_id == 4 ? 1.18 : 1.0);
		}
		seed_gnd_eval_road_pavement_pattern(
			laid_xz,
			active_pattern_id,
			cam_dist,
			course_scale,
			v07_ground_mortar_width,
			cell_fw_max,
			aa_w,
			h_pat,
			s_pat,
			id_pat,
			acc_pat,
			sec_pat
		);
		if (pattern_blend < 0.995) {
			float h_u = 0.8;
			float s_u = 0.0;
			float id_u = 0.5;
			float micro_u = 0.5;
			seed_gnd_eval_unified_stone(
				xz,
				false,
				v07_ground_style_preset,
				v07_ground_stone_unit_m,
				v07_ground_stone_aspect,
				v07_ground_wall_course_m,
				v07_ground_mortar_width,
				v07_ground_voxel_grain_m,
				v07_ground_antitiling_strength,
				v07_ground_antitiling_cell_m,
				cell_fw_max,
				aa_w,
				cam_dist,
				h_u,
				s_u,
				id_u,
				micro_u
			);
			seam_out = mix(s_u, s_pat, pattern_blend);
			id_out = mix(id_u, id_pat, pattern_blend);
			special_out = acc_pat * pattern_blend;
			secondary_out = sec_pat * pattern_blend;
			return mix(h_u, h_pat, pattern_blend);
		}
		seam_out = s_pat;
		id_out = id_pat;
		special_out = acc_pat;
		secondary_out = sec_pat;
		return h_pat;
	}

	// Fallback unified v0.7 world-space stochastic stone (canal wet masonry / pattern_blend == 0)
	int eff_preset = (mat_id == 3) ? 1 : v07_ground_style_preset;
	float h_u = 0.8;
	float micro_u = 0.5;
	seed_gnd_eval_unified_stone(
		xz,
		false,
		eff_preset,
		v07_ground_stone_unit_m,
		v07_ground_stone_aspect,
		v07_ground_wall_course_m,
		v07_ground_mortar_width,
		v07_ground_voxel_grain_m,
		v07_ground_antitiling_strength,
		v07_ground_antitiling_cell_m,
		cell_fw_max,
		aa_w,
		cam_dist,
		h_u,
		seam_out,
		id_out,
		micro_u
	);
	return h_u;
}

// =============================================================================
// ORCH-ALPHA-1: Micro-Voxel Rural Dirt/Gravel Road Craft & Organic Verges
// Replaces flat solid-tan cardboard ribbons & razor-straight edges with:
//   - Twin meandering compacted wheel ruts + damp earth variation
//   - Discontinuous central grassy/weedy crown strip
//   - Scattered 12.5cm-25cm embedded cobble/pebble micro-bumps
//   - Noisy micro-voxel feathered organic grass-soil verges
// Preserves dry-quay clamps (rough >= 0.62, spec <= 0.36, clearcoat <= 0.08)
// and strictly ZERO FOG writes.
// =============================================================================

float alpha1_road_rot_noise(vec2 p, vec2 seed_ofs) {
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

void alpha1_eval_rural_road_microvoxel(
	vec3 wpos,
	vec3 wn,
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
	// Ultra-cheap 1-tap macro breakup beyond 65m; multi-octave meanders, crown, pebbles & meadow craft strictly < 65m
	float far_var = value_noise_2d(wpos.xz * 0.095 + vec2(4.2, -9.1));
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
		float near_meander = (alpha1_road_rot_noise(wpos.xz * 0.095, vec2(4.2, -9.1)) - 0.5) * 0.16
			+ (alpha1_road_rot_noise(wpos.xz * 0.28, vec2(-11.3, 3.7)) - 0.5) * 0.07;
		meander = mix(meander, near_meander, micro_lod);
		macro_soil = mix(macro_soil, alpha1_road_rot_noise(wpos.xz * 0.085, vec2(17.1, 29.4)), micro_lod);
		wear_along = mix(wear_along, alpha1_road_rot_noise(wpos.xz * 0.18, vec2(-6.1, 13.4)), micro_lod);
		damp_pocket = mix(damp_pocket, smoothstep(0.44, 0.82, alpha1_road_rot_noise(wpos.xz * 0.14, vec2(-14.2, 7.8))), micro_lod);
		float near_crown = alpha1_road_rot_noise(wpos.xz * 0.26, vec2(19.7, -8.3)) * 0.65
			+ alpha1_road_rot_noise(wpos.xz * 0.78, vec2(-3.4, 5.1)) * 0.35;
		crown_patch = mix(crown_patch, near_crown, micro_lod);
		crown_vox = mix(0.5, hash21(floor(wpos.xz * 8.0) + vec2(41.3, 9.7)), micro_lod);
		verge_macro = mix(verge_macro, alpha1_road_rot_noise(wpos.xz * 0.17, vec2(7.3, 15.1)), micro_lod);
		verge_meso = mix(verge_meso, alpha1_road_rot_noise(wpos.xz * 0.58, vec2(-9.4, -4.6)), micro_lod);
		verge_vox = mix(0.5, hash21(floor(wpos.xz * 8.0) + vec2(29.1, 13.7)), micro_lod);
	}
	float lat_w = clamp(lat_01 + meander * smoothstep(0.06, 0.32, lat_01), 0.0, 1.35);

	// 1. Twin compacted wheel ruts symmetrically placed at lat_w ~ 0.38
	float rut_profile = (1.0 - smoothstep(0.05, 0.20, abs(lat_w - 0.38)))
		* (1.0 - smoothstep(0.56, 0.80, lat_w));
	float rut_mask = clamp(rut_profile * mix(0.58, 1.0, wear_along) * max(wheel_rut_strength, 0.55), 0.0, 1.0);

	// 2. Central grassy/weedy crown strip in organic broken patches
	float crown_grass = (1.0 - smoothstep(0.06, 0.24, lat_w))
		* smoothstep(0.36, 0.74, crown_patch + (crown_vox - 0.5) * 0.20)
		* (1.0 - town_cobble_mix);

	// 3. Noisy micro-voxel feathered organic grass-soil verges (replaces razor-straight edges)
	float verge_coord = lat_01 + (verge_macro - 0.5) * 0.32 + (verge_meso - 0.5) * 0.18 + (verge_vox - 0.5) * 0.12;
	float verge_grass = smoothstep(0.54, 0.84, verge_coord) * (1.0 - town_cobble_mix);
	float grass_intrude = clamp(max(crown_grass * 0.82, verge_grass), 0.0, 1.0);

	// Multi-tone gravel/soil carriageway with darkened compacted ruts & damp loam variation
	vec3 dusty_gravel = srgb_to_linear(vec3(0.52, 0.45, 0.35)) * mix(0.86, 1.14, macro_soil);
	vec3 packed_loam = srgb_to_linear(vec3(0.29, 0.22, 0.15)) * mix(0.88, 1.12, wear_along);
	vec3 damp_earth = srgb_to_linear(vec3(0.21, 0.16, 0.11));
	vec3 road_col = mix(io_albedo, dusty_gravel * geo_macro, 0.54);
	road_col = mix(road_col, packed_loam * geo_macro, rut_mask * 0.70);
	float damp_eff = damp_pocket * (0.34 + 0.54 * rut_mask);
	road_col = mix(road_col, damp_earth * geo_macro, damp_eff * 0.48);

	float road_rough = mix(0.93, 0.83, macro_soil);
	road_rough = mix(road_rough, 0.68, rut_mask * 0.75);
	road_rough = mix(road_rough, 0.64, damp_eff * 0.55);
	float road_spec = mix(0.24, 0.32, clamp(rut_mask * 0.65 + damp_eff * 0.45, 0.0, 1.0));
	float road_ao = io_ao * mix(1.0, 0.83, rut_mask * 0.78);

	// 4. Scattered embedded 12.5cm-25cm cobbles & pebbles with crisp relief normals (< 65m LOD)
	if (cam_dist < 65.0 && micro_lod > 0.001) {
		vec2 c25 = floor(wpos.xz * 4.0);
		vec2 f25 = fract(wpos.xz * 4.0) - 0.5;
		vec2 j25 = vec2(hash21(c25 + vec2(3.1, 11.7)), hash21(c25 + vec2(27.3, 5.9))) - 0.5;
		float d25 = length(f25 - j25 * 0.42);
		float cobble_hit = step(0.66, hash21(c25 + vec2(61.4, -19.2)))
			* (1.0 - smoothstep(0.16, 0.36, d25))
			* (1.0 - grass_intrude * 0.85);

		vec2 c12 = floor(wpos.xz * 8.0);
		vec2 f12 = fract(wpos.xz * 8.0) - 0.5;
		vec2 j12 = vec2(hash21(c12 + vec2(17.9, 43.1)), hash21(c12 + vec2(-23.4, 15.8))) - 0.5;
		float d12 = length(f12 - j12 * 0.45);
		float pebble_hit = step(0.54, hash21(c12 + vec2(83.2, 31.7)))
			* (1.0 - smoothstep(0.14, 0.34, d12))
			* (1.0 - grass_intrude * 0.78);

		float stone_mask = clamp(max(cobble_hit, pebble_hit * 0.86), 0.0, 1.0) * micro_lod;
		if (stone_mask > 0.01) {
			float st_hue = hash21(c12 + vec2(12.7, 73.1));
			vec3 st_col = (st_hue < 0.38)
				? srgb_to_linear(vec3(0.58, 0.54, 0.47))
				: ((st_hue < 0.74) ? srgb_to_linear(vec3(0.45, 0.47, 0.49)) : srgb_to_linear(vec3(0.62, 0.56, 0.44)));
			road_col = mix(road_col, st_col * geo_macro, stone_mask * 0.80);
			road_rough = mix(road_rough, mix(0.62, 0.74, st_hue), stone_mask * 0.80);
			road_spec = mix(road_spec, 0.35, stone_mask * 0.65);
			vec2 stone_grad = (cobble_hit >= pebble_hit) ? (f25 - j25 * 0.42) : (f12 - j12 * 0.45);
			io_wn = normalize(io_wn + vec3(stone_grad.x * 0.44 * stone_mask * relief_strength, 0.0, stone_grad.y * 0.44 * stone_mask * relief_strength));
		}
		float grit_n = hash21(c12 + vec2(5.1, -37.2));
		road_col *= mix(0.92, 1.08, grit_n * micro_lod);
		vec2 rut_n = vec2(hash21(c12 + vec2(6.1, -37.2)) - grit_n, hash21(c12 + vec2(5.1, -36.2)) - grit_n);
		io_wn = normalize(io_wn + vec3(-rut_n.x * 0.17 * micro_lod * relief_strength, 0.0, -rut_n.y * 0.17 * micro_lod * relief_strength));
	}

	// Organic meadow grass/clover tufts on central crown & feathered road verges
	if (grass_intrude > 0.01) {
		vec3 reg_fol = seed_regional_foliage_tint_linear(regional_style_preset);
		vec3 verge_turf = reg_fol * geo_macro;
		if (cam_dist < 65.0 && micro_lod > 0.001) {
			vec3 near_turf = seed_gnd_eval_natural_meadow_craft(
				wpos, wn, wetness_in, cam_dist, reg_fol, regional_harmony_strength
			) * geo_macro;
			verge_turf = mix(verge_turf, near_turf, micro_lod);
		}
		verge_turf *= mix(vec3(0.84, 1.02, 0.78), vec3(1.12, 1.06, 0.80), verge_macro);
		road_col = mix(road_col, verge_turf, grass_intrude);
		road_rough = mix(road_rough, mix(0.84, 0.95, verge_vox), grass_intrude);
		road_spec = mix(road_spec, 0.24, grass_intrude);
		road_ao = mix(road_ao, max(io_ao, 0.90), grass_intrude * 0.65);
	}

	io_albedo = road_col;
	float dry_gate = 1.0 - smoothstep(0.28, 0.75, max(wetness_in, wetness_global));
	io_rough = mix(io_rough, road_rough, dry_gate * 0.88 + 0.12);
	io_spec = mix(io_spec, min(road_spec, 0.36), dry_gate);
	io_clearcoat = mix(io_clearcoat, min(io_clearcoat, 0.08), dry_gate);
	io_ao = clamp(road_ao, 0.24, 1.0);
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
	float detail_fade = 1.0 - smoothstep(detail_fade_start_m, detail_fade_end_m, cam_dist);
	float micro_fade = 1.0 - smoothstep(18.0, 85.0, cam_dist);
	// WP-PERF-1: Distance-tiered near-field micro-detail ALU gate (full detail < 42 m, smooth fade out by 65 m)
	float micro_detail_lod = 1.0 - smoothstep(42.0, 65.0, cam_dist);

	// Unconditional fwidth derivatives before branches for clean Nyquist AA over 60-180 m
	vec2 ground_fw = max(fwidth(v_world_pos.xz), vec2(1e-5));
	vec2 wall_uv_pre = (abs(wn.x) > abs(wn.z)) ? vec2(v_world_pos.z, v_world_pos.y) : vec2(v_world_pos.x, v_world_pos.y);
	vec2 wall_fw = max(fwidth(wall_uv_pre), vec2(1e-5));

	int mat_id = resolve_district_mat_id(v_world_pos, v_tag_uv);
	float role = clamp(v_tag_uv.y, 0.0, 1.0);
	bool is_top_surface = wn.y >= clamp(ground_riser_normal_y_threshold, 0.35, 0.80);

	// Convert sRGB vertex color strictly to linear space (fixing washed-out chalky stone bug!)
	vec3 base_albedo = srgb_vertex_to_linear(v_vert_color.rgb, vec3(0.50, 0.47, 0.43));
	vec3 geo_macro = seed_eval_macro_geological_breakup(
		v_world_pos.xz,
		v_world_pos.y,
		regional_macro_breakup_strength
	);

	float ground_aa = 0.0;
	float wall_aa = 0.0;
	float micro_grain = 0.5;
	float rough = v07_ground_stone_roughness;
	float metal = 0.0;
	float spec = 0.48;
	float ao_val = 1.0;
	float clearcoat_val = 0.0;
	float clearcoat_rough = 0.16;

	vec3 albedo = base_albedo;

	// =========================================================================
	// M1-07 UNIFIED NATIVE Texture2DArray PATH (Layout v2 CUSTOM2/UV2 + v1 map)
	// Completely eliminates the conflicting random-rotated 0.64m world-space
	// procedural cobble overlay whenever `use_surface_array` is enabled.
	// =========================================================================
	bool surface_array_done = false;
	float final_ao_out = 1.0;
	float final_ao_light_affect = 0.22;
	bool facade_owns_fragment = use_facade_array && (facade_apply_to_all_faces || !is_top_surface);
	if (facade_owns_fragment) {
		int fa_layer = facade_primary_layer;
		if (!facade_apply_to_all_faces && !is_top_surface) {
			fa_layer = facade_retaining_layer;
		} else if (facade_apply_to_all_faces && is_top_surface && facade_plinth_height_m > 0.05) {
			fa_layer = facade_roof_layer;
		}
		int fa_coord = (!facade_apply_to_all_faces && !is_top_surface)
			? SEED_FA_PROJ_WALL_TRIPLANAR
			: facade_coord_mode;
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
			base_albedo,
			wetness_global,
			geo_macro,
			regional_style_preset,
			regional_harmony_strength,
			v07_ground_ao_strength,
			v07_ground_ao_light_affect
		);
		NORMAL = normalize((VIEW_MATRIX * vec4(fa_res.world_normal, 0.0)).xyz);
		albedo = fa_res.albedo;
		rough = fa_res.roughness;
		metal = fa_res.metallic;
		spec = fa_res.specular;
		final_ao_out = fa_res.ao;
		final_ao_light_affect = fa_res.ao_light_affect;
		clearcoat_val = fa_res.clearcoat;
		clearcoat_rough = fa_res.clearcoat_roughness;
		surface_array_done = true;
	} else if (use_surface_array && !seed_gnd_allow_procedural_cobble_overlay(use_surface_array, material_layout_version)) {
		bool has_v2_attribs = (dot(v_kit_layers, v_kit_layers) > 0.001)
			|| (dot(v_road_sd, v_road_sd) > 1e-6)
			|| (abs(v_custom2_z_raw) > 0.001)
			|| (abs(v_custom2_w_raw) > 0.001);
		float eff_waterline_sa = min(waterline_height_m, v07_ground_waterline_y_m);
		bool is_quay_sa = (v_surface_zone_id == SEED_SA_ZONE_QUAY || mat_id == 1 || mat_id == 8);
		bool is_gutter_sa = (v_surface_zone_id == SEED_SA_ZONE_GUTTER);
		float above_water_sa = v_world_pos.y - eff_waterline_sa;
		float splash_band_h_sa = min(max(v07_ground_wet_band_height_m, 0.25), 0.45);
		// Reserve waterline splash sheen strictly for narrow <= 0.45m splash band (never flooding dry high quay decks!)
		float splash_mask_sa = (1.0 - smoothstep(0.0, splash_band_h_sa, max(above_water_sa, 0.0)))
			* smoothstep(-0.25, -0.02, above_water_sa);
		float shore_wet_sa = splash_mask_sa * weathering_strength * (is_quay_sa ? 1.0 : 0.0);
		float rain_wet_sa = clamp(max(wetness_global, max(rain_intensity_01, puddle_fill_01)), 0.0, 1.0);
		float night_dew_sa = smoothstep(0.45, 0.05, daylight_factor);
		float v_wet_sa = clamp(v_custom0.y, 0.0, 1.0);
		float quay_wet_gate_sa = is_quay_sa ? max(rain_wet_sa, splash_mask_sa) : 1.0;
		float local_wet_sa = clamp(max(v_wet_sa * quay_wet_gate_sa, shore_wet_sa * 0.72), 0.0, 1.0);
		float eff_global_wet_sa = clamp(max(wetness_global, max(shore_wet_sa * 0.50, night_dew_sa * 0.24 * v_wet_sa * quay_wet_gate_sa)), 0.0, 1.0);
		vec2 sa_kits_c = v_kit_layers;
		int sa_zone_c = v_surface_zone_id;
		int sa_grade_c = v_road_grade_id;
		vec4 sa_col_c = v_vert_color;
		if (!has_v2_attribs) {
			// Legacy V1 CapitalTerraceMesh rendered via shared V2 street material: map district/role & retaining risers
			int cap_kit = seed_sa_map_capital_v1_kit(mat_id, role);
			int cap_sec = cap_kit;
			float cap_blend = 0.0;
			if (!is_top_surface && mat_id != 10 && mat_id != 7) {
				cap_kit = (mat_id == 9 || role >= 0.45) ? ground_retaining_masonry_sec_kit : ground_retaining_masonry_pri_kit;
				cap_sec = ground_retaining_masonry_sec_kit;
				cap_blend = 0.28;
			}
			sa_kits_c = vec2(float(cap_kit), float(cap_sec));
			sa_zone_c = (mat_id == 6 && is_top_surface) ? SEED_SA_ZONE_PLAZA : SEED_SA_ZONE_NATURAL;
			sa_grade_c = 0;
			sa_col_c = vec4(1.0, 1.0, 1.0, cap_blend);
		}
		SeedSurfaceArrayResult sa_res = seed_sa_evaluate_v2(
			v_world_pos,
			wn,
			cam_dist,
			has_v2_attribs ? v_road_sd : vec2(0.0),
			sa_zone_c,
			sa_grade_c,
			sa_kits_c,
			sa_col_c,
			local_wet_sa,
			eff_global_wet_sa,
			geo_macro,
			regional_style_preset,
			regional_harmony_strength,
			v07_ground_ao_strength,
			v07_ground_ao_light_affect
		);
		vec3 sa_wn_out = sa_res.world_normal;
		albedo = sa_res.albedo;
		rough = sa_res.roughness;
		metal = sa_res.metallic;
		spec = sa_res.specular;
		final_ao_out = sa_res.ao;
		final_ao_light_affect = sa_res.ao_light_affect;
		clearcoat_val = sa_res.clearcoat;
		clearcoat_rough = sa_res.clearcoat_roughness;

		// ORCH-ALPHA-1: Genuine micro-voxel rural dirt/gravel track & organic feathered verge craft
		int sa_pri_k = int(floor(sa_kits_c.x + 0.5));
		int sa_sec_k = int(floor(sa_kits_c.y + 0.5));
		bool is_rural_track_sa = is_top_surface && !is_quay_sa && (
			sa_pri_k == SEED_SA_KIT_RUTTED_EARTH_TRACK
			|| sa_pri_k == SEED_SA_KIT_GRAVEL_SHOULDER
			|| sa_pri_k == SEED_SA_KIT_TRAIL_COMPACTED_DUFF
			|| sa_sec_k == SEED_SA_KIT_RUTTED_EARTH_TRACK
			|| sa_sec_k == SEED_SA_KIT_GRAVEL_SHOULDER
			|| sa_sec_k == SEED_SA_KIT_TRAIL_COMPACTED_DUFF
			|| sa_zone_c == SEED_SA_ZONE_TRAIL
			|| sa_zone_c == SEED_SA_ZONE_SHOULDER
			|| (mat_id == 7 && (sa_pri_k <= 5 || sa_sec_k <= 5))
		);
		if (is_rural_track_sa) {
			bool sa_has_sd = has_v2_attribs && (dot(v_road_sd, v_road_sd) > 1e-6);
			float half_w_sa = (sa_zone_c == SEED_SA_ZONE_TRAIL) ? 1.45 : ((sa_grade_c >= 3) ? 2.40 : 3.20);
			float rural_lat_01 = sa_has_sd
				? clamp(abs(v_road_sd.y) / half_w_sa, 0.0, 1.25)
				: clamp((0.38 - role) / 0.24, 0.0, 1.25);
			float town_cobble_mix = (sa_sec_k >= 6 && sa_sec_k <= 15) ? clamp(sa_col_c.a, 0.0, 1.0) : 0.0;
			alpha1_eval_rural_road_microvoxel(
				v_world_pos, wn, rural_lat_01, town_cobble_mix, local_wet_sa, geo_macro,
				cam_dist, micro_detail_lod, albedo, sa_wn_out, rough, spec, clearcoat_val, final_ao_out
			);
		}
		NORMAL = normalize((VIEW_MATRIX * vec4(sa_wn_out, 0.0)).xyz);

		// Wave 6 Polish #5 + P1-1 #6: Deepen wet-stone specular sheen & localized micro-puddle contrast
		// strictly inside recessed drainage gutters, cobble wheel ruts, or harbor quays during actual
		// rain wetness / narrow <= 0.45m waterline splash zone while keeping dry quay decks (y >= water + 0.5m)
		// crisp weathered stone (rough >= 0.58, spec <= 0.38, clearcoat <= 0.12).
		float wet_channel_gate = clamp(max(rain_wet_sa, max(shore_wet_sa * 0.82, night_dew_sa * 0.36 * quay_wet_gate_sa)), 0.0, 1.0);
		bool is_rut_sa = (v_surface_zone_id == SEED_SA_ZONE_CARRIAGEWAY && v_wet_sa >= 0.35);
		bool quay_wet_eligible = is_quay_sa && (rain_wet_sa > 0.06 || shore_wet_sa > 0.06);
		if (wet_channel_gate > 0.04 && (is_gutter_sa || is_rut_sa || quay_wet_eligible) && metal < 0.35) {
			float zone_damp = is_gutter_sa
				? clamp(v_wet_sa * 1.12, 0.0, 1.0)
				: (is_quay_sa ? clamp(max(v_wet_sa * rain_wet_sa, shore_wet_sa * 0.90), 0.0, 1.0) : clamp(v_wet_sa * 0.95, 0.0, 1.0));
			float active_wet = clamp(zone_damp * wet_channel_gate * (is_gutter_sa ? 1.35 : 1.10), 0.0, 1.0);
			if (active_wet > 0.03) {
				float micro_puddle = 0.0;
				if (cam_dist < 65.0 && micro_detail_lod > 0.001) {
					float p_n = value_noise_2d(v_world_pos.xz * 0.58 + vec2(3.1, -1.7)) * 0.65
						+ value_noise_2d(v_world_pos.xz * 1.95 + vec2(-7.4, 5.2)) * 0.35;
					float puddle_bias = is_gutter_sa ? 0.22 : (is_rut_sa ? 0.12 : 0.04);
					micro_puddle = smoothstep(0.56 - puddle_bias, 0.80 - puddle_bias, p_n)
						* smoothstep(0.18, 0.58, active_wet)
						* smoothstep(0.75, 0.96, wn.y)
						* micro_detail_lod;
				}
				albedo *= mix(1.0, 0.78, active_wet * 0.65 + micro_puddle * 0.25);
				float damp_rough = max(mix(rough, 0.20, active_wet * 0.72), 0.18);
				float puddle_rough = max(mix(0.14, 0.07, micro_puddle), 0.06);
				rough = mix(damp_rough, puddle_rough, micro_puddle);
				spec = max(spec, mix(0.56, 0.80, clamp(active_wet * 0.65 + micro_puddle * 0.45, 0.0, 1.0)));
				clearcoat_val = max(clearcoat_val, clamp(active_wet * 0.45 + micro_puddle * 0.52, 0.0, 0.92));
				clearcoat_rough = min(clearcoat_rough, mix(0.18, 0.06, micro_puddle));
			}
		}
		if (is_quay_sa && is_top_surface && rain_wet_sa < 0.08 && shore_wet_sa < 0.08 && metal < 0.35) {
			rough = max(rough, 0.62);
			spec = min(spec, 0.36);
			clearcoat_val = min(clearcoat_val, 0.08);
			clearcoat_rough = max(clearcoat_rough, 0.42);
		}
		surface_array_done = true;
	} else if (seed_sa_is_v1_array_active()) {
		int cap_kit = seed_sa_map_capital_v1_kit(mat_id, role);
		int cap_zone = (mat_id == 6 && is_top_surface) ? SEED_SA_ZONE_PLAZA : SEED_SA_ZONE_NATURAL;
		float eff_waterline_v1 = min(waterline_height_m, v07_ground_waterline_y_m);
		float above_water_v1 = v_world_pos.y - eff_waterline_v1;
		float splash_band_h_v1 = min(max(v07_ground_wet_band_height_m, 0.25), 0.45);
		bool is_quay_v1 = (mat_id == 1 || mat_id == 8);
		float shore_wet_v1 = (1.0 - smoothstep(0.0, splash_band_h_v1, max(above_water_v1, 0.0)))
			* smoothstep(-0.25, -0.02, above_water_v1)
			* weathering_strength * (is_quay_v1 ? 1.0 : 0.0);
		float rain_wet_v1 = clamp(max(wetness_global, max(rain_intensity_01, puddle_fill_01)), 0.0, 1.0);
		vec4 v1_tint = vec4(1.0, 1.0, 1.0, 0.0);
		SeedSurfaceArrayResult v1_res = seed_sa_evaluate_v2(
			v_world_pos,
			wn,
			cam_dist,
			vec2(0.0),
			cap_zone,
			0,
			vec2(float(cap_kit), float(cap_kit)),
			v1_tint,
			clamp(shore_wet_v1 * 0.72, 0.0, 1.0),
			wetness_global,
			geo_macro,
			regional_style_preset,
			regional_harmony_strength,
			v07_ground_ao_strength,
			v07_ground_ao_light_affect
		);
		vec3 v1_wn_out = v1_res.world_normal;
		albedo = v1_res.albedo;
		rough = v1_res.roughness;
		metal = v1_res.metallic;
		spec = v1_res.specular;
		final_ao_out = v1_res.ao;
		final_ao_light_affect = v1_res.ao_light_affect;
		clearcoat_val = v1_res.clearcoat;
		clearcoat_rough = v1_res.clearcoat_roughness;
		if (mat_id == 7 && is_top_surface) {
			float v1_lat_01 = clamp((0.38 - role) / 0.24, 0.0, 1.25);
			alpha1_eval_rural_road_microvoxel(
				v_world_pos, wn, v1_lat_01, 0.0, clamp(shore_wet_v1 * 0.72, 0.0, 1.0), geo_macro,
				cam_dist, micro_detail_lod, albedo, v1_wn_out, rough, spec, clearcoat_val, final_ao_out
			);
		}
		NORMAL = normalize((VIEW_MATRIX * vec4(v1_wn_out, 0.0)).xyz);
		if (is_quay_v1 && is_top_surface && rain_wet_v1 < 0.08 && shore_wet_v1 < 0.08 && metal < 0.35) {
			rough = max(rough, 0.62);
			spec = min(spec, 0.36);
			clearcoat_val = min(clearcoat_val, 0.08);
			clearcoat_rough = max(clearcoat_rough, 0.42);
		}
		surface_array_done = true;
	} else {
		// WP-PERF-1: Evaluate procedural AA, lithology & 3-frequency fields ONLY in procedural fallback path
		// (completely skipped when active V2 Texture2DArray or Facade Array owns the fragment).
		float inv_stone_u = 1.0 / max(v07_ground_stone_unit_m, 0.25);
		float inv_stone_v = 1.0 / max(v07_ground_stone_unit_m * v07_ground_stone_aspect, 0.18);
		float inv_wall_u = 1.0 / max(v07_ground_wall_course_m, 0.25);
		float inv_wall_v = 1.0 / max(v07_ground_wall_course_m * v07_ground_stone_aspect, 0.18);
		float ground_cell_fw = max(ground_fw.x * inv_stone_u, ground_fw.y * inv_stone_v);
		float wall_cell_fw = max(wall_fw.x * inv_wall_u, wall_fw.y * inv_wall_v);
		ground_aa = seed_eval_procedural_aa_from_fw(vec2(ground_fw.x * inv_stone_u, ground_fw.y * inv_stone_v), cam_dist);
		wall_aa = seed_eval_procedural_aa_from_fw(vec2(wall_fw.x * inv_wall_u, wall_fw.y * inv_wall_v), cam_dist);

		vec3 reg_stone_lin = seed_regional_stone_tint_linear(regional_style_preset);
		vec3 reg_paving_lin = seed_regional_paving_tint_linear(regional_style_preset);
		vec3 reg_foliage_lin = seed_regional_foliage_tint_linear(regional_style_preset);

		vec3 lith_light = srgb_to_linear(vec3(0.58));
		vec3 lith_dark = srgb_to_linear(vec3(0.34));
		vec3 lith_vein = srgb_to_linear(vec3(0.46));
		float lith_bed_m = 2.5;
		float lith_basalt = 0.2;
		float lith_sandstone = 0.1;
		float lith_dry_rough = 0.68;
		seed_gnd_decode_lithology(
			v07_ground_substrate_id,
			lith_light,
			lith_dark,
			lith_vein,
			lith_bed_m,
			lith_basalt,
			lith_sandstone,
			lith_dry_rough
		);
		vec3 lith_mid = mix(lith_dark, lith_light, 0.62);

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

		float style_w = clamp(v07_ground_style_blend, 0.0, 1.0);
		float macro_str = clamp(v07_ground_macro_strength, 0.0, 1.0);
		float macro_var = (macro_str < 0.99 && cam_dist < 110.0)
			? mix(value_noise_2d(v_world_pos.xz * 0.065), gnd_macro_geo, macro_str)
			: gnd_macro_geo;
		float grain_str = clamp(v07_ground_grain_strength, 0.0, 1.0);
		float grain_pixel = max(max(ground_fw.x, ground_fw.y), wall_fw.y);
		float grain_visibility = seed_gnd_grain_visibility(grain_pixel, v07_ground_voxel_grain_m);
		gnd_voxel_grain = mix(0.5, gnd_voxel_grain, grain_visibility);
		if (cam_dist <= 45.0 && grain_visibility > 0.001) {
			float mg_lod = 1.0 - smoothstep(35.0, 45.0, cam_dist);
			micro_grain = gnd_voxel_grain;
			if (grain_str < 0.99) {
				float coarse = mix(0.5, value_noise_2d(v_world_pos.xz * micro_grain_scale), mg_lod * grain_visibility);
				micro_grain = mix(coarse, gnd_voxel_grain, grain_str);
			}
		}
		float bump_dist_lod = 1.0 - smoothstep(28.0, 36.0, cam_dist);

	if (is_top_surface) {
		bool explicit_pattern = (v07_ground_pavement_pattern >= 0 && v07_ground_pavement_pattern <= 5);
		bool is_grate = (!explicit_pattern) && (mat_id == 10 || role > 0.90);
		bool is_curb_or_stair = (!explicit_pattern) && (!is_grate) && (mat_id == 9 || (role >= 0.45 && role <= 0.85));
		bool is_canal_bed = (!explicit_pattern) && (mat_id == 8 && v_world_pos.y <= 42.0);
		float pat_blend = clamp(v07_ground_pavement_pattern_blend, 0.0, 1.0);
		bool use_reusable_pattern = explicit_pattern || (!is_grate && !is_curb_or_stair && !is_canal_bed && pat_blend > 0.005);
		int active_pattern_id = seed_gnd_resolve_capital_pattern_id(mat_id, role, v_world_pos);

		float seam = 0.0;
		float stone_id = 0.5;
		float special = 0.0;
		float secondary = 0.0;
		float eff_top_aa = detail_fade * ground_aa;
		float h_c = 0.8;
		if (use_reusable_pattern || is_grate || (cam_dist < 65.0 && micro_detail_lod > 0.001)) {
			h_c = eval_ground_height(
				v_world_pos.xz,
				mat_id,
				role,
				use_reusable_pattern,
				explicit_pattern,
				active_pattern_id,
				pat_blend,
				ground_cell_fw,
				ground_aa,
				cam_dist,
				seam,
				stone_id,
				special,
				secondary
			);
			if (!use_reusable_pattern && !is_grate) {
				seam *= micro_detail_lod;
				stone_id = mix(0.5, stone_id, micro_detail_lod);
				h_c = mix(0.8, h_c, micro_detail_lod);
			}
		}

		// Paved road wear follows the actual curb and camber across bends.
		// Older tagged avenues still have their authored pattern-based wear.
		float rut_mask = 0.0;
		float dirty_edge = is_curb_or_stair ? 0.42 : 0.0;
		bool has_road_profile = road_cross_section && !explicit_pattern && role >= 0.15 && role <= 0.39;
		if (has_road_profile) {
			dirty_edge = 1.0 - smoothstep(0.163, 0.233, role);
			float track = 1.0 - smoothstep(0.012, 0.039, abs(role - 0.281));
			rut_mask = track * (0.32 + gnd_patch_wear * 0.60) * wheel_rut_strength;
			if (active_pattern_id == PATTERN_0_HERRINGBONE_FAN_COBBLE) {
				special = rut_mask * 0.85;
			} else if (active_pattern_id == PATTERN_2_MOSSY_RIVER_COBBLE_RUTS) {
				secondary = rut_mask * 0.24 + dirty_edge * gnd_patch_moss * 0.36;
				special *= 0.24 + dirty_edge * 0.72;
			} else if (active_pattern_id == PATTERN_4_RURAL_GRAVEL_STEPPING_STONES) {
				// The mesh ends at the verge, so its packed track has no grassy stripe.
				secondary = 0.0;
			}
		} else if (!explicit_pattern && wheel_rut_strength > 0.005 && role >= 0.18 && role <= 0.34 && mat_id != 6 && mat_id != 7) {
			if (use_reusable_pattern && active_pattern_id == PATTERN_0_HERRINGBONE_FAN_COBBLE) {
				rut_mask = special * wheel_rut_strength;
			} else if (!use_reusable_pattern && cam_dist < 42.0) {
				vec2 lane = mod(v_world_pos.xz + vec2(1024.0), vec2(5.2)) - vec2(2.6);
				float rut_wear = seed_gnd_wheel_wear(lane, 0.88, 0.24, macro_var);
				rut_mask = rut_wear * wheel_rut_strength * ground_aa * (1.0 - smoothstep(32.0, 42.0, cam_dist));
			}
		}
		if (!has_road_profile && use_reusable_pattern && active_pattern_id == PATTERN_2_MOSSY_RIVER_COBBLE_RUTS) {
			rut_mask = max(rut_mask, secondary * wheel_rut_strength);
		}

		// Finite-difference world-space normal perturbation gated strictly to cam_dist < 36.0 m
		// (smooth blend 28..36 m to geometric normal -> zero popping, eliminates 2/3 of distant height evals!)
		float bump_amp = 0.055 * relief_strength * v07_ground_stone_relief_scale * eff_top_aa * bump_dist_lod;
		if (use_reusable_pattern) {
			bump_amp *= 1.0 - smoothstep(0.10, 0.32, ground_cell_fw / max(v07_ground_pavement_scale, 0.4));
		}
		if (cam_dist < 36.0 && bump_amp > 0.0005) {
			float eps = mix(0.09, 0.032, ground_aa);
			float s_dummy = 0.0;
			float id_dummy = 0.0;
			float sp_dummy = 0.0;
			float sc_dummy = 0.0;
			float h_x = eval_ground_height(
				v_world_pos.xz + vec2(eps, 0.0),
				mat_id, role, use_reusable_pattern, explicit_pattern, active_pattern_id, pat_blend,
				ground_cell_fw, ground_aa, cam_dist, s_dummy, id_dummy, sp_dummy, sc_dummy
			);
			float h_z = eval_ground_height(
				v_world_pos.xz + vec2(0.0, eps),
				mat_id, role, use_reusable_pattern, explicit_pattern, active_pattern_id, pat_blend,
				ground_cell_fw, ground_aa, cam_dist, s_dummy, id_dummy, sp_dummy, sc_dummy
			);

			float dh_dx = (h_x - h_c) / eps;
			float dh_dz = (h_z - h_c) / eps;
			if (rut_mask > 0.005) {
				dh_dx *= mix(1.0, 0.55, rut_mask);
				dh_dz *= mix(1.0, 0.55, rut_mask);
			}
			vec3 perturbed = normalize(wn + vec3(-dh_dx * bump_amp, 0.0, -dh_dz * bump_amp));
			NORMAL = normalize((VIEW_MATRIX * vec4(perturbed, 0.0)).xyz);
		} else {
			NORMAL = normalize((VIEW_MATRIX * vec4(wn, 0.0)).xyz);
		}

		// District-aware linear PBR palette, mortar seam & shared v0.7 wetness/cover masks
		vec3 seam_col = mix(albedo * 0.36, v07_ground_mortar_tint, style_w * 0.72);
		float stone_jitter = (stone_id - 0.5) * 0.18 * ground_aa;
		float eff_waterline = max(waterline_height_m, v07_ground_waterline_y_m);
		float shore_exposure = (mat_id == 1 || mat_id == 8) ? 1.0 : 0.0;
		float shore_wet = (1.0 - smoothstep(0.0, max(v07_ground_wet_band_height_m, 0.25), max(v_world_pos.y - eff_waterline, 0.0))) * weathering_strength * shore_exposure;
		float local_wet = clamp(max(wetness_global, shore_wet * 0.72), 0.0, 1.0);
		float pat_ao_penalty = 0.0;

		if (is_grate) {
			// Cast-iron storm drainage grate (metal roughness 0.25-0.42)
			vec3 iron_col = srgb_to_linear(vec3(0.22, 0.23, 0.25)) * (0.92 + 0.16 * micro_grain);
			vec3 pit_col = srgb_to_linear(vec3(0.05, 0.055, 0.06));
			albedo = mix(pit_col, iron_col, special);
			metal = mix(0.05, 0.80, special);
			vec2 m_pbr = seed_calibrate_metal_pbr(0.35, micro_grain);
			rough = mix(0.78, m_pbr.x, special);
			spec = mix(0.36, m_pbr.y, special);
			ao_val = mix(0.30, 0.95, special);
		} else if (use_reusable_pattern) {
			// Reusable 6-pattern Multi-Zone Road, Pavement & Plaza Surface Texture Library
			float pat_wet_boost = 0.0;
			seed_gnd_shade_road_pavement_pattern(
				active_pattern_id,
				base_albedo,
				lith_mid,
				reg_paving_lin,
				reg_foliage_lin,
				h_c,
				seam,
				stone_id,
				special,
				secondary,
				macro_var,
				micro_grain,
				style_w,
				moss_intensity,
				eff_top_aa,
				albedo,
				seam_col,
				rough,
				metal,
				spec,
				pat_wet_boost,
				pat_ao_penalty
			);
			// Subtle Capital district weathering accents in auto mode (preserved while keeping pattern identity)
			if (!explicit_pattern) {
				if (mat_id == 4 && weathering_strength > 0.005) {
					float soot_w = smoothstep(0.35, 0.85, macro_var) * 0.30 * weathering_strength;
					albedo = mix(albedo, srgb_to_linear(vec3(0.22, 0.21, 0.20)), soot_w * 0.38);
				} else if (mat_id == 1) {
					pat_wet_boost = max(pat_wet_boost, clamp(0.40 + seam * 0.35 - max(v_world_pos.y - waterline_height_m, 0.0) * 0.05, 0.16, 0.84));
				}
			}
			float retained_water = explicit_pattern ? 1.0 : mix(0.18, 1.0, max(shore_exposure, wetness_global));
			local_wet = max(local_wet, pat_wet_boost * retained_water);
		} else if (mat_id == 8) {
			// Canal bed wet basalt masonry (0.18-0.32 wet stone)
			albedo = mix(albedo, srgb_to_linear(vec3(0.28, 0.30, 0.29)), 0.55) * (1.0 + stone_jitter * 0.8);
			seam_col = srgb_to_linear(vec3(0.13, 0.18, 0.14));
			local_wet = max(local_wet, 0.82);
			vec2 sp = seed_calibrate_stone_pbr(0.64, stone_id, local_wet);
			rough = sp.x;
			spec = sp.y;
		} else {
			// Dressed stone curbs & plaza edging steps (mat_id == 9 or curb/stair role)
			vec3 curb_stone = mix(albedo * 1.05, reg_stone_lin * 0.82, 0.38);
			albedo = curb_stone * (1.0 + stone_jitter * 0.6);
			seam_col = albedo * 0.38;
			vec2 sp = seed_calibrate_stone_pbr(0.67, stone_id, local_wet);
			rough = sp.x;
			spec = sp.y;
		}

		// Apply AA-filtered mortar seam shading, 3-freq anti-tiling, GroundCover & unified wetness
		if (!is_grate) {
			float eff_seam = seam * mortar_depth * eff_top_aa;
			float cover_wear = 0.0;
			float cover_moss = 0.0;
			float cover_gravel = 0.0;
			float cover_soil = 0.0;
			seed_gnd_eval_cover_masks(
				wn,
				local_wet,
				eff_seam,
				h_c,
				gnd_patch_wear,
				gnd_patch_moss,
				gnd_patch_intrusion,
				gnd_macro_geo,
				cover_wear,
				cover_moss,
				cover_gravel,
				cover_soil
			);

			// Blend unified v0.7 Market preset stone tint on non-pattern curbs/canal (patterns harmonize internally)
			float generic_stone_w = use_reusable_pattern ? (1.0 - pat_blend) : 1.0;
			if (style_w > 0.005 && generic_stone_w > 0.005) {
				vec3 style_stone = mix(v07_ground_stone_tint, lith_mid, 0.22) * (1.0 + stone_jitter * 0.95);
				albedo = mix(albedo, style_stone, style_w * 0.62 * generic_stone_w);
				if (eff_seam > 0.005) {
					seam_col = mix(seam_col, v07_ground_mortar_tint, style_w * 0.72 * generic_stone_w);
				}
			}
			bool protect_pattern_materials = use_reusable_pattern
				&& (active_pattern_id == PATTERN_1_TRAVERTINE_BRASS_PLAZA
					|| active_pattern_id == PATTERN_3_HARBOR_TIMBER_QUAY
					|| active_pattern_id == PATTERN_4_RURAL_GRAVEL_STEPPING_STONES);
			if (eff_seam > 0.005) {
				if (!protect_pattern_materials) {
					if (cover_soil > 0.005 && style_w > 0.005) {
						seam_col = mix(seam_col, v07_ground_soil_tint, clamp(cover_soil * 0.58 * style_w, 0.0, 0.64));
					}
					if (cover_gravel > 0.005 && style_w > 0.005) {
						seam_col = mix(seam_col, v07_ground_gravel_tint, clamp(cover_gravel * 0.48 * style_w, 0.0, 0.54));
					}
					if (cover_moss > 0.005 && moss_intensity > 0.005) {
						seam_col = mix(seam_col, v07_ground_moss_tint, clamp(cover_moss * moss_intensity * 0.75, 0.0, 0.80));
					}
				}
				albedo = mix(albedo, seam_col, eff_seam * (1.0 - metal * 0.85));
			}
			// Curb gravel, forest soil & damp moss creeping into stone edges (branch-skipped when zero-weight)
			float edge_intrude = clamp((1.0 - h_c) * 0.65 + eff_seam * 0.55, 0.0, 1.0) * (1.0 - metal);
			if (!protect_pattern_materials && style_w > 0.005 && edge_intrude > 0.005) {
				if (cover_soil > 0.005) {
					albedo = mix(albedo, v07_ground_soil_tint * mix(0.86, 1.12, gnd_voxel_grain), clamp(cover_soil * edge_intrude * 0.48 * style_w, 0.0, 0.52));
				}
				if (cover_gravel > 0.005) {
					albedo = mix(albedo, v07_ground_gravel_tint * mix(0.88, 1.14, gnd_voxel_grain), clamp(cover_gravel * edge_intrude * 0.44 * style_w, 0.0, 0.48));
				}
				if (cover_moss > 0.005 && moss_intensity > 0.005) {
					albedo = mix(albedo, v07_ground_moss_tint * mix(0.85, 1.12, gnd_patch_moss), clamp(cover_moss * edge_intrude * moss_intensity * 0.46 * style_w, 0.0, 0.50));
				}
			}

			albedo *= mix(0.92, 1.08, macro_var) * geo_macro;
			if (cam_dist <= 45.0) {
				albedo += (micro_grain - 0.5) * 0.022 * grain_str * micro_fade * ground_aa;
			}
			float eff_wear = clamp(max(rut_mask, cover_wear * 0.78), 0.0, 1.0) * (1.0 - metal);
			if (!protect_pattern_materials && style_w > 0.005) {
				seed_gnd_dress_stone_edges(h_c, eff_seam, eff_wear, local_wet,
					gnd_patch_intrusion, gnd_voxel_grain, style_w * (1.0 - metal),
					albedo, rough);
			}
			if (eff_wear > 0.005) {
				rough = clamp(mix(rough, max(rough - 0.08, 0.54), eff_wear * 0.55), 0.16, 0.86);
				spec = mix(spec, 0.62, eff_wear * 0.45);
			}
			if (!explicit_pattern && mat_id != 7 && mat_id != 8) {
				float edge = max(dirty_edge, eff_seam * 0.36 * gnd_patch_intrusion);
				seed_gnd_apply_paving_weathering(gnd_macro_geo, gnd_patch_intrusion, edge, eff_wear, metal, albedo, rough);
			}

			// Separate geometric AO strictly for AO output channel (NEVER multiplied into ALBEDO!)
			ao_val = seed_gnd_eval_separate_proc_ao(eff_seam, pat_ao_penalty, 1.0, 1.0);

			// Unified v0.7 canal/shore wetness darkening & specular sheen response
			float eff_wet_out = 0.0;
			float wet_alb_s = 1.0;
			float wet_r_out = rough;
			float wet_s_out = spec;
			float wet_cc = 0.0;
			float wet_cc_r = 0.18;
			seed_gnd_eval_wetness_response(
				v_world_pos,
				wn,
				local_wet,
				wetness_global,
				eff_waterline,
				v07_ground_wet_band_height_m,
				shore_exposure,
				gnd_macro_wet,
				gnd_patch_moss,
				rough,
				spec,
				gnd_voxel_grain,
				eff_wet_out,
				wet_alb_s,
				wet_r_out,
				wet_s_out,
				wet_cc,
				wet_cc_r
			);
			if (eff_wet_out > 0.02) {
				albedo *= mix(wet_alb_s, 1.0, metal * 0.70);
				rough = mix(wet_r_out, rough, metal * 0.65);
				spec = mix(wet_s_out, spec, metal * 0.50);
				clearcoat_val = wet_cc * (1.0 - metal * 0.65);
				clearcoat_rough = wet_cc_r;
			}
			// Localized gutter, wheel-rut & harbor-quay specular puddle contrast in procedural path
			float proc_night_dew = smoothstep(0.45, 0.05, daylight_factor);
			float proc_wet_gate = clamp(max(wetness_global, max(shore_wet * 0.80, proc_night_dew * 0.34)), 0.0, 1.0);
			float proc_gutter_rut = clamp(max(dirty_edge * 0.90, rut_mask * 0.85), 0.0, 1.0);
			if (proc_wet_gate > 0.04 && metal < 0.35 && (proc_gutter_rut > 0.20 || shore_exposure > 0.5)) {
				float p_zone = max(proc_gutter_rut, shore_exposure * 0.80);
				float p_act = clamp(p_zone * proc_wet_gate * 1.15, 0.0, 1.0);
				float p_mask = 0.0;
				if (cam_dist < 65.0 && micro_detail_lod > 0.001) {
					float p_noise = value_noise_2d(v_world_pos.xz * 0.58 + vec2(3.1, -1.7)) * 0.65
						+ value_noise_2d(v_world_pos.xz * 1.95 + vec2(-7.4, 5.2)) * 0.35;
					p_mask = smoothstep(0.46, 0.76, p_noise) * smoothstep(0.18, 0.58, p_act) * micro_detail_lod;
				}
				albedo *= mix(1.0, 0.80, p_act * 0.55 + p_mask * 0.25);
				rough = mix(max(mix(rough, 0.20, p_act * 0.65), 0.18), max(mix(0.14, 0.07, p_mask), 0.06), p_mask);
				spec = max(spec, mix(0.55, 0.78, clamp(p_act * 0.60 + p_mask * 0.45, 0.0, 1.0)));
				clearcoat_val = max(clearcoat_val, clamp(p_act * 0.42 + p_mask * 0.48, 0.0, 0.90));
				clearcoat_rough = min(clearcoat_rough, mix(0.18, 0.06, p_mask));
			}
			if (mat_id == 7 || (use_reusable_pattern && active_pattern_id == PATTERN_4_RURAL_GRAVEL_STEPPING_STONES)) {
				float proc_lat_01 = has_road_profile
					? clamp((0.38 - role) / 0.24, 0.0, 1.25)
					: clamp(abs(fract(v_world_pos.x * 0.14) - 0.5) * 2.0, 0.0, 1.0);
				vec3 proc_rural_wn = wn;
				alpha1_eval_rural_road_microvoxel(
					v_world_pos, wn, proc_lat_01, 0.0, local_wet, geo_macro,
					cam_dist, micro_detail_lod, albedo, proc_rural_wn, rough, spec, clearcoat_val, ao_val
				);
				NORMAL = normalize((VIEW_MATRIX * vec4(proc_rural_wn, 0.0)).xyz);
				seed_gnd_limit_porous_sheen(0.78, rough, spec, clearcoat_val);
			}
		}
	} else {
		// Vertical retaining walls, foundations, terrace cliffs, parapets -> unified v0.7 course scale!
		vec2 wall_uv = wall_uv_pre;
		float eff_wall_aa = detail_fade * wall_aa;
		float wm_h = 0.8;
		float wm_seam = 0.0;
		float wm_id = 0.5;
		float wm_micro = 0.5;
		if (cam_dist < 65.0 && micro_detail_lod > 0.001) {
			seed_gnd_eval_unified_stone(
				wall_uv,
				true,
				v07_ground_style_preset,
				v07_ground_stone_unit_m,
				v07_ground_stone_aspect,
				v07_ground_wall_course_m,
				v07_ground_mortar_width,
				v07_ground_voxel_grain_m,
				v07_ground_antitiling_strength,
				v07_ground_antitiling_cell_m,
				wall_cell_fw,
				wall_aa,
				cam_dist,
				wm_h,
				wm_seam,
				wm_id,
				wm_micro
			);
			wm_seam *= micro_detail_lod;
			wm_id = mix(0.5, wm_id, micro_detail_lod);
			wm_micro = mix(0.5, wm_micro, micro_detail_lod);
		}

		// Gate 3-tap finite-difference wall normal perturbation strictly to cam_dist < 36.0 m
		float bump_w = 0.050 * relief_strength * v07_ground_stone_relief_scale * eff_wall_aa * bump_dist_lod;
		if (cam_dist < 36.0 && bump_w > 0.0005) {
			float eps = mix(0.12, 0.04, wall_aa);
			float wu_h = 0.8;
			float wv_h = 0.8;
			float d_s = 0.0;
			float d_i = 0.0;
			float d_m = 0.0;
			seed_gnd_eval_unified_stone(wall_uv + vec2(eps, 0.0), true, v07_ground_style_preset, v07_ground_stone_unit_m, v07_ground_stone_aspect, v07_ground_wall_course_m, v07_ground_mortar_width, v07_ground_voxel_grain_m, v07_ground_antitiling_strength, v07_ground_antitiling_cell_m, wall_cell_fw, wall_aa, cam_dist, wu_h, d_s, d_i, d_m);
			seed_gnd_eval_unified_stone(wall_uv + vec2(0.0, eps), true, v07_ground_style_preset, v07_ground_stone_unit_m, v07_ground_stone_aspect, v07_ground_wall_course_m, v07_ground_mortar_width, v07_ground_voxel_grain_m, v07_ground_antitiling_strength, v07_ground_antitiling_cell_m, wall_cell_fw, wall_aa, cam_dist, wv_h, d_s, d_i, d_m);
			float dh_du = (wu_h - wm_h) / eps;
			float dh_dv = (wv_h - wm_h) / eps;

			vec3 u_axis = (abs(wn.x) > abs(wn.z)) ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
			vec3 v_axis = vec3(0.0, 1.0, 0.0);
			vec3 pnorm = normalize(wn - u_axis * (dh_du * bump_w) - v_axis * (dh_dv * bump_w));
			NORMAL = normalize((VIEW_MATRIX * vec4(pnorm, 0.0)).xyz);
		} else {
			NORMAL = normalize((VIEW_MATRIX * vec4(wn, 0.0)).xyz);
		}

		// Per-course tone variation (+/-12%) + 12-48 m batch drift + unified lithology & preset palette
		float course_row = floor(wall_uv.y / max(v07_ground_wall_course_m * v07_ground_stone_aspect, 0.18));
		float course_tone = mix(0.88, 1.12, hash21(vec2(course_row, 29.3)));
		float batch_macro = (macro_str < 0.99)
			? mix(value_noise_2d(wall_uv * 0.045 + vec2(17.1, -6.4)), gnd_macro_geo, macro_str)
			: gnd_macro_geo;
		float w_jitter = (wm_id - 0.5) * 0.18 * wall_aa;
		albedo = mix(albedo, reg_stone_lin * 0.62, clamp(regional_harmony_strength * 0.40, 0.0, 0.40));
		if (style_w > 0.005) {
			albedo = mix(albedo, mix(v07_ground_stone_tint, lith_mid, 0.34), style_w * 0.58);
		}
		albedo *= course_tone * (1.0 + w_jitter) * mix(0.88, 1.12, batch_macro) * geo_macro;

		// Ground/waterline moisture gradient, vertical rain-soot drip streaks & climbing crevice moss
		// WP-PERF-1: Full fine-drip weathering gated cleanly to cam_dist < 65 m (full < 42 m, smooth fade 42..65 m)
		float w_moisture = 0.0;
		float w_soot = 0.0;
		float w_moss_climb = 0.0;
		float eff_wall_waterline = max(waterline_height_m, v07_ground_waterline_y_m);
		float zone_moss_boost = (mat_id == 1 || mat_id == 3 || mat_id == 8) ? 1.35 : 0.80;
		if (weathering_strength > 0.005) {
			float above_w = max(v_world_pos.y - eff_wall_waterline, 0.0);
			float tide_cap = 1.0 - smoothstep(0.0, 2.8, above_w);
			float tier_y = mod(max(v_world_pos.y, 0.0), 14.0);
			float base_sp = (1.0 - smoothstep(0.0, 2.2, tier_y)) * 0.58;
			float far_moist = clamp(max(tide_cap, base_sp) * (0.62 + 0.55 * gnd_macro_wet), 0.0, 1.0);
			float far_moss = clamp(smoothstep(0.38, 0.78, gnd_patch_moss) * (0.28 + 0.72 * max(tide_cap * 0.95, base_sp * 1.15)) * clamp(moss_intensity * zone_moss_boost * weathering_strength, 0.0, 1.5), 0.0, 1.0);
			if (cam_dist < 65.0 && micro_detail_lod > 0.001) {
				float near_moist = 0.0;
				float near_soot = 0.0;
				float near_moss = 0.0;
				seed_eval_wall_weathering(
					wall_uv,
					v_world_pos.y,
					eff_wall_waterline,
					moss_intensity * zone_moss_boost * weathering_strength,
					near_moist,
					near_soot,
					near_moss
				);
				w_moisture = mix(far_moist, near_moist, micro_detail_lod);
				w_soot = near_soot * micro_detail_lod;
				w_moss_climb = mix(far_moss, near_moss, micro_detail_lod);
			} else {
				w_moisture = far_moist;
				w_moss_climb = far_moss;
			}
		}

		vec3 wall_moss_lin = mix(mix(srgb_to_linear(vec3(0.17, 0.28, 0.14)), reg_foliage_lin * 0.85, 0.45), v07_ground_moss_tint, style_w * 0.65);
		float wall_moss_eff = clamp(max(w_moss_climb, v07_ground_cover_moss * gnd_patch_moss * 0.85), 0.0, 1.0);
		float eff_wall_seam = wm_seam * mortar_depth * eff_wall_aa;
		if (eff_wall_seam > 0.005) {
			vec3 w_seam_col = mix(albedo * 0.36, v07_ground_mortar_tint, style_w * 0.75);
			if (wall_moss_eff > 0.005) {
				w_seam_col = mix(w_seam_col, wall_moss_lin, clamp(wall_moss_eff * 0.85, 0.0, 0.85));
			}
			albedo = mix(albedo, w_seam_col, eff_wall_seam);
		}
		// Subtle climbing moss creeping onto lower damp stone faces
		if (wall_moss_eff * w_moisture > 0.005) {
			albedo = mix(albedo, wall_moss_lin * 0.88, clamp(wall_moss_eff * w_moisture * 0.42, 0.0, 0.45));
		}
		// Rain/soot vertical weathering streaks
		if (w_soot > 0.005 && weathering_strength > 0.005) {
			albedo *= mix(1.0, 0.66, w_soot * 0.48 * weathering_strength);
		}
		if (cam_dist <= 45.0) {
			albedo += (micro_grain - 0.5) * 0.020 * grain_str * micro_fade * wall_aa;
		}

		vec2 dry_wall_pbr = seed_calibrate_stone_pbr(mix(lith_dry_rough, v07_ground_stone_roughness, style_w * 0.65) + eff_wall_seam * 0.06, wm_id, 0.0);
		float wall_wet_out = 0.0;
		float wall_wet_alb = 1.0;
		float wall_r_out = dry_wall_pbr.x;
		float wall_s_out = dry_wall_pbr.y;
		float wall_cc = 0.0;
		float wall_cc_r = 0.18;
		seed_gnd_eval_wetness_response(
			v_world_pos,
			wn,
			w_moisture * weathering_strength,
			wetness_global * 0.72,
			eff_wall_waterline,
			v07_ground_wet_band_height_m,
			(mat_id == 1 || mat_id == 8) ? 1.0 : 0.0,
			gnd_macro_wet,
			gnd_patch_moss,
			dry_wall_pbr.x,
			dry_wall_pbr.y,
			wm_micro,
			wall_wet_out,
			wall_wet_alb,
			wall_r_out,
			wall_s_out,
			wall_cc,
			wall_cc_r
		);
		if (wall_wet_out > 0.02) {
			albedo *= wall_wet_alb;
			clearcoat_val = wall_cc * 0.85;
			clearcoat_rough = wall_cc_r;
		}
		rough = wall_r_out;
		spec = wall_s_out;
		ao_val = seed_gnd_eval_separate_proc_ao(eff_wall_seam, w_soot * 0.42 * weathering_strength, 1.0, 1.0);
	}
	}

	if (!surface_array_done) {
		// Regional value harmony so plazas & retaining walls match GLB buildings seamlessly
		albedo = seed_regional_apply_value_harmony(albedo, regional_style_preset, regional_harmony_strength * 0.65);

		// Strictly separate single-pass contact AO (never double-multiplied into ALBEDO!)
		vec2 ao_cal = seed_calibrate_single_pass_ao(1.0, ao_val, v07_ground_ao_strength);
		final_ao_out = ao_cal.x;
		final_ao_light_affect = min(ao_cal.y, v07_ground_ao_light_affect);
	}

	ALBEDO = clamp(albedo, vec3(0.004), vec3(0.95));
	ROUGHNESS = surface_array_done
		? clamp(rough, 0.05, 0.96)
		: clamp(rough + (micro_grain - 0.5) * 0.04 * micro_fade * mix(wall_aa, ground_aa, is_top_surface ? 1.0 : 0.0), 0.14, 0.96);
	METALLIC = clamp(metal, 0.0, 1.0);
	SPECULAR = clamp(spec, 0.0, 0.96);
	AO = clamp(final_ao_out, 0.22, 1.0);
	AO_LIGHT_AFFECT = final_ao_light_affect;
	CLEARCOAT = clamp(clearcoat_val, 0.0, 1.0);
	CLEARCOAT_ROUGHNESS = clamp(clearcoat_rough, 0.04, 1.0);
}

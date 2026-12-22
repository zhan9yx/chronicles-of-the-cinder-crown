shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_ground_material_v07.gdshaderinc"

// WP-060-G: Linear-Space Procedural Capital Cobblestone, Ashlar Flagstone & Retaining-Wall Masonry Shader
// for the terraced Capital ground mesh (CapitalTerraceMesh) and architectural plinth/wall masonry.
//
// Reads per-vertex sRGB COLOR (linearized via srgb_vertex_to_linear) and optional UV tags:
//   UV.x: district/surface material code (0=auto from world position,
//         1=Harbor granite wet-seam, 2=Market warm sandstone flagstones,
//         3=Hydro-Mill mossy river-stone, 4=Craftsmen soot-dusted cobbles,
//         5=Inner Rampart & Merchant dressed ashlar,
//         6=Acropolis & Citadel pale ivory marble with brass trim,
//         7=Outer Wilds meadow/earth trail, 8=Canal wet masonry,
//         9=Cut-stone stepped curb / edging, 10=Cast-iron drainage grate)
//   UV.y: surface role (0.0=field, 0.25=avenue with wheel ruts,
//         0.50=sidewalk/curb edging, 0.75=stair landing treads, 1.0=grate/metal)
//
// v0.6.0 Upgrades:
//   - Exact sRGB-to-linear conversion for vertex COLOR & every district stone palette literal.
//   - fwidth + 60-180 m procedural brick/cobble anti-aliasing (zero distant shimmer/aliasing).
//   - Calibrated PBR roughness/specular (dry stone 0.58-0.78, wet stone 0.18-0.32, metal 0.25-0.42).
//   - Ground/waterline moisture, vertical rain-soot streaks, climbing moss & >50 m macro breakup.
//   - Single-pass contact AO (`AO_LIGHT_AFFECT ~ 0.24`) + optional post-lighting HDR `FOG`.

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

// Unified v0.6 Post-Lighting Aerial Perspective Contract (opt-in: strict no-op when false)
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
varying vec4 v_vert_color;
varying vec2 v_tag_uv;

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

float fbm2(vec2 p) {
	float v = 0.0;
	float amp = 0.5;
	for (int i = 0; i < 3; i++) {
		v += amp * value_noise_2d(p);
		p = p * 2.07 + vec2(13.7, 9.2);
		amp *= 0.5;
	}
	return v;
}

// Distance-filtered staggered ashlar / cobblestone brick grid returning:
//   x = stone height [0..1] (0 in mortar seam, ~1 on beveled stone crown)
//   y = AA-filtered seam mask [0..1] (1 inside recessed mortar seam)
//   z = per-stone random ID [0..1] (converges smoothly to 0.5 at far distance)
vec3 eval_course_masonry(vec2 uv, vec2 cell_size, float stagger, float seam_w, float bevel_w, float cell_fw_max, float aa_w) {
	vec2 scaled = uv / max(cell_size, vec2(0.05));
	float row = floor(scaled.y);
	float row_shift = mod(row, 2.0) * stagger + (hash21(vec2(row, 7.13)) - 0.5) * 0.14;
	vec2 shifted = vec2(scaled.x + row_shift, scaled.y);
	vec2 cid = floor(shifted);
	vec2 f = fract(shifted);

	float rnd = hash21(cid + vec2(19.3, 41.7));
	float jitter_x = (hash21(cid + vec2(3.1, 11.4)) - 0.5) * 0.045;
	float jitter_y = (hash21(cid + vec2(27.9, 5.8)) - 0.5) * 0.045;
	vec2 edge_d = min(f + vec2(jitter_x, jitter_y), 1.0 - f - vec2(jitter_x, jitter_y));
	float min_edge = min(edge_d.x, edge_d.y);

	float seam_mask = seed_eval_aa_seam_mask(min_edge, seam_w, cell_fw_max, aa_w);
	float bevel = smoothstep(seam_w, seam_w + max(bevel_w, cell_fw_max * 0.85), min_edge);
	float step_h = mix(0.66, 1.0, rnd);
	float quantized_h = floor(step_h * 4.0 + 0.5) * 0.25;
	float h = mix(0.06, quantized_h, bevel);
	return vec3(mix(0.75, h, aa_w), seam_mask, mix(0.5, rnd, aa_w));
}

// Irregular Voronoi river-stone cobbles for Hydro-Mill wet terrace
// Returns x = stone height [0..1], y = seam mask [0..1], z = cell ID [0..1]
vec3 eval_river_cobble(vec2 xz, float scale, float cell_fw_max, float aa_w) {
	vec2 p = xz * scale;
	vec2 ip = floor(p);
	vec2 fp = fract(p);

	float d1 = 8.0;
	float d2 = 8.0;
	float best_id = 0.0;

	for (int gy = -1; gy <= 1; gy++) {
		for (int gx = -1; gx <= 1; gx++) {
			vec2 g = vec2(float(gx), float(gy));
			vec2 cell = ip + g;
			vec2 rnd = hash22(cell);
			vec2 pt = g + 0.16 + 0.68 * rnd;
			vec2 diff = pt - fp;
			float dist = dot(diff, diff);
			if (dist < d1) {
				d2 = d1;
				d1 = dist;
				best_id = hash21(cell + vec2(5.7, 23.1));
			} else if (dist < d2) {
				d2 = dist;
			}
		}
	}

	float edge_dist = sqrt(d2) - sqrt(d1);
	float seam_mask = seed_eval_aa_seam_mask(edge_dist, 0.105, cell_fw_max, aa_w);
	float crown = smoothstep(0.08, 0.30 + cell_fw_max * 0.6, edge_dist);
	float step_h = mix(0.62, 1.0, floor(best_id * 4.0 + 0.5) * 0.25);
	float h = mix(0.05, step_h, crown);
	return vec3(mix(0.72, h, aa_w), seam_mask, mix(0.5, best_id, aa_w));
}

// Acropolis ivory marble coffer grid with metallic brass geometric inlay
// Returns x = height, y = seam mask, z = brass_inlay_mask [0..1]
vec3 eval_marble_brass_inlay(vec2 xz, float cell_fw_max, float aa_w) {
	vec2 p = xz * 0.5; // 2.0m grand marble coffers
	vec2 cid = floor(p);
	vec2 f = fract(p);
	vec2 edge = min(f, 1.0 - f);
	float outer_d = min(edge.x, edge.y);

	vec2 inner_e = abs(edge - vec2(0.12));
	float inner_d = min(inner_e.x, inner_e.y);
	vec2 c = abs(f - vec2(0.5));
	float diamond_d = abs((c.x + c.y) - 0.24);

	float outer_seam = seed_eval_aa_seam_mask(outer_d, 0.018, cell_fw_max, aa_w);
	float brass_frame = seed_eval_aa_seam_mask(inner_d, 0.020, cell_fw_max, aa_w);
	float brass_diamond = seed_eval_aa_seam_mask(diamond_d, 0.018, cell_fw_max, aa_w) * step(0.14, outer_d);
	float brass_mask = clamp(max(brass_frame, brass_diamond), 0.0, 1.0);

	float slab_id = hash21(cid + vec2(31.4, 17.9));
	float bevel = smoothstep(0.014, 0.055 + cell_fw_max * 0.5, outer_d);
	float h = mix(0.18, mix(0.84, 0.96, slab_id), bevel);
	h = mix(h, 0.92, brass_mask * 0.8);
	return vec3(mix(0.88, h, aa_w), outer_seam, brass_mask);
}

int resolve_district_mat_id(vec3 wpos, vec2 tag_uv) {
	int tagged = int(floor(tag_uv.x + 0.5));
	if (tagged >= 1 && tagged <= 10) {
		return tagged;
	}
	if (wpos.x < -675.0 && wpos.z < -450.0) {
		return 7; // Outer Wilds meadow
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
	float cell_fw_max,
	float aa_w,
	float cam_dist,
	out float seam_out,
	out float id_out,
	out float special_out
) {
	seam_out = 0.0;
	id_out = 0.5;
	special_out = 0.0;

	if (mat_id == 10 || role > 0.90) {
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

	if (mat_id == 9 || (role >= 0.45 && role <= 0.85)) {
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

	if (mat_id == 6) {
		if (cam_dist >= 56.0 || aa_w <= 0.005) {
			seam_out = 0.0;
			special_out = 0.0;
			id_out = 0.5;
			return 0.88;
		}
		vec3 mb = eval_marble_brass_inlay(xz, cell_fw_max * 0.5, aa_w);
		seam_out = mb.y;
		special_out = mb.z;
		id_out = mix(0.5, hash21(floor(xz * 0.5)), aa_w);
		return mb.x;
	} else if (mat_id == 7) {
		float n = value_noise_2d(xz * 0.45);
		float micro = (cam_dist < 45.0) ? mix(0.5, value_noise_2d(xz * 2.6), 1.0 - smoothstep(35.0, 45.0, cam_dist)) : 0.5;
		seam_out = smoothstep(0.62, 0.25, n);
		id_out = micro;
		return n * 0.65 + micro * 0.35;
	} else {
		// Unified v0.7 world-space stochastic stone scale across ALL paved districts (1,2,3,4,5,8)
		// matching `seed_terrain_triplanar_pbr.gdshader` and retaining walls strictly 1:1 (ZERO scale jump!).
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
}

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_vert_color = COLOR;
	v_tag_uv = UV;
}

void fragment() {
	vec3 wn = normalize(v_world_normal);
	float cam_dist = length(CAMERA_POSITION_WORLD - v_world_pos);
	float detail_fade = 1.0 - smoothstep(detail_fade_start_m, detail_fade_end_m, cam_dist);
	float micro_fade = 1.0 - smoothstep(18.0, 85.0, cam_dist);

	// Unconditional fwidth derivatives before branches for clean Nyquist AA over 60-180 m
	vec2 ground_fw = max(fwidth(v_world_pos.xz), vec2(1e-5));
	vec2 wall_uv_pre = (abs(wn.x) > abs(wn.z)) ? vec2(v_world_pos.z, v_world_pos.y) : vec2(v_world_pos.x, v_world_pos.y);
	vec2 wall_fw = max(fwidth(wall_uv_pre), vec2(1e-5));
	float inv_stone_u = 1.0 / max(v07_ground_stone_unit_m, 0.25);
	float inv_stone_v = 1.0 / max(v07_ground_stone_unit_m * v07_ground_stone_aspect, 0.18);
	float inv_wall_u = 1.0 / max(v07_ground_wall_course_m, 0.25);
	float inv_wall_v = 1.0 / max(v07_ground_wall_course_m * v07_ground_stone_aspect, 0.18);
	float ground_cell_fw = max(ground_fw.x * inv_stone_u, ground_fw.y * inv_stone_v);
	float wall_cell_fw = max(wall_fw.x * inv_wall_u, wall_fw.y * inv_wall_v);
	float ground_aa = seed_eval_procedural_aa_from_fw(vec2(ground_fw.x * inv_stone_u, ground_fw.y * inv_stone_v), cam_dist);
	float wall_aa = seed_eval_procedural_aa_from_fw(vec2(wall_fw.x * inv_wall_u, wall_fw.y * inv_wall_v), cam_dist);

	int mat_id = resolve_district_mat_id(v_world_pos, v_tag_uv);
	float role = clamp(v_tag_uv.y, 0.0, 1.0);
	bool is_top_surface = wn.y >= 0.55;

	// Convert sRGB vertex color strictly to linear space (fixing washed-out chalky stone bug!)
	vec3 base_albedo = srgb_vertex_to_linear(v_vert_color.rgb, vec3(0.50, 0.47, 0.43));
	vec3 reg_stone_lin = seed_regional_stone_tint_linear(regional_style_preset);
	vec3 reg_paving_lin = seed_regional_paving_tint_linear(regional_style_preset);
	vec3 reg_foliage_lin = seed_regional_foliage_tint_linear(regional_style_preset);

	// Shared v0.7 geological lithology palette + 3-frequency world-space anti-tiling field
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
	float macro_var = (macro_str < 0.99)
		? mix(value_noise_2d(v_world_pos.xz * 0.065), gnd_macro_geo, macro_str)
		: gnd_macro_geo;
	vec3 geo_macro = seed_eval_macro_geological_breakup(
		v_world_pos.xz,
		v_world_pos.y,
		regional_macro_breakup_strength
	);
	float grain_str = clamp(v07_ground_grain_strength, 0.0, 1.0);
	float micro_grain = 0.5;
	if (cam_dist <= 45.0) {
		float mg_lod = 1.0 - smoothstep(35.0, 45.0, cam_dist);
		float raw_mg = (grain_str < 0.99)
			? mix(value_noise_2d(v_world_pos.xz * micro_grain_scale), gnd_voxel_grain, grain_str)
			: gnd_voxel_grain;
		micro_grain = mix(0.5, raw_mg, mg_lod);
	}
	float bump_dist_lod = 1.0 - smoothstep(28.0, 36.0, cam_dist);
	float rough = v07_ground_stone_roughness;
	float metal = 0.0;
	float spec = 0.48;
	float ao_val = 1.0;
	float clearcoat_val = 0.0;
	float clearcoat_rough = 0.16;

	vec3 albedo = base_albedo;

	if (is_top_surface) {
		float seam = 0.0;
		float stone_id = 0.5;
		float special = 0.0;
		float eff_top_aa = detail_fade * ground_aa;
		float h_c = eval_ground_height(v_world_pos.xz, mat_id, role, ground_cell_fw, ground_aa, cam_dist, seam, stone_id, special);

		// Worn wheel-rut modulation on avenues / roadways (role ~ 0.25), branch-skipped when weight == 0
		float rut_mask = 0.0;
		if (wheel_rut_strength > 0.005 && role >= 0.18 && role <= 0.34 && mat_id != 6 && mat_id != 7) {
			float lane_coord = mod(v_world_pos.x + 1024.0, 5.2) - 2.6;
			float lane_coord_z = mod(v_world_pos.z + 1024.0, 5.2) - 2.6;
			float track_x = exp(-pow((abs(lane_coord) - 0.88) / 0.24, 2.0));
			float track_z = exp(-pow((abs(lane_coord_z) - 0.88) / 0.24, 2.0));
			float rut_wear = max(track_x, track_z) * smoothstep(0.25, 0.78, macro_var);
			rut_mask = rut_wear * wheel_rut_strength;
		}

		// Finite-difference world-space normal perturbation gated strictly to cam_dist < 36.0 m
		// (smooth blend 28..36 m to geometric normal -> zero popping, eliminates 2/3 of distant height evals!)
		float bump_amp = 0.055 * relief_strength * v07_ground_stone_relief_scale * eff_top_aa * bump_dist_lod;
		if (cam_dist < 36.0 && bump_amp > 0.0005) {
			float eps = mix(0.09, 0.032, ground_aa);
			float s_dummy = 0.0;
			float id_dummy = 0.0;
			float sp_dummy = 0.0;
			float h_x = eval_ground_height(v_world_pos.xz + vec2(eps, 0.0), mat_id, role, ground_cell_fw, ground_aa, cam_dist, s_dummy, id_dummy, sp_dummy);
			float h_z = eval_ground_height(v_world_pos.xz + vec2(0.0, eps), mat_id, role, ground_cell_fw, ground_aa, cam_dist, s_dummy, id_dummy, sp_dummy);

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
		float shore_wet = (1.0 - smoothstep(0.0, max(v07_ground_wet_band_height_m, 0.25), max(v_world_pos.y - eff_waterline, 0.0))) * weathering_strength;
		float local_wet = clamp(max(wetness_global, shore_wet * 0.72), 0.0, 1.0);

		if (mat_id == 10 || role > 0.90) {
			// Cast-iron storm drainage grate (metal roughness 0.25-0.42)
			vec3 iron_col = srgb_to_linear(vec3(0.22, 0.23, 0.25)) * (0.92 + 0.16 * micro_grain);
			vec3 pit_col = srgb_to_linear(vec3(0.05, 0.055, 0.06));
			albedo = mix(pit_col, iron_col, special);
			metal = mix(0.05, 0.80, special);
			vec2 m_pbr = seed_calibrate_metal_pbr(0.35, micro_grain);
			rough = mix(0.78, m_pbr.x, special);
			spec = mix(0.36, m_pbr.y, special);
			ao_val = mix(0.30, 0.95, special);
		} else if (mat_id == 1) {
			// Zone A Harbor: salt-washed granite with wet dark seams
			vec3 granite_tint = srgb_to_linear(vec3(0.44, 0.47, 0.51));
			albedo = mix(albedo, granite_tint, 0.45) * (1.0 + stone_jitter * 1.10);
			seam_col = srgb_to_linear(vec3(0.16, 0.19, 0.22));
			float salt_rim = smoothstep(0.76, 0.98, h_c) * smoothstep(0.55, 0.85, macro_var) * 0.045 * ground_aa;
			albedo += vec3(salt_rim * 0.88, salt_rim * 0.90, salt_rim * 0.94);
			local_wet = max(local_wet, clamp(0.45 + seam * 0.45 - max(v_world_pos.y - waterline_height_m, 0.0) * 0.05, 0.18, 0.88));
			vec2 sp = seed_calibrate_stone_pbr(0.66, stone_id, local_wet);
			rough = sp.x;
			spec = sp.y;
		} else if (mat_id == 2) {
			// Zone B Port Market: warm sandstone flagstones matching regional stone harmony
			vec3 warm_sand = srgb_to_linear(vec3(0.62, 0.54, 0.43));
			vec3 rose_sand = srgb_to_linear(vec3(0.58, 0.48, 0.39));
			vec3 flag_col = mix(warm_sand, rose_sand, stone_id);
			flag_col = mix(flag_col, reg_paving_lin * 1.12, clamp(regional_harmony_strength * 0.50, 0.0, 0.50));
			albedo = mix(albedo, flag_col, 0.52) * (1.0 + stone_jitter * 0.85);
			seam_col = srgb_to_linear(vec3(0.28, 0.24, 0.19));
			vec2 sp = seed_calibrate_stone_pbr(mix(0.70, 0.59, rut_mask), stone_id, local_wet);
			rough = sp.x;
			spec = sp.y;
		} else if (mat_id == 3) {
			// Zone C Hydro-Mill: mossy river-stone cobbles with olive-emerald seams & mist sheen
			vec3 river_stone = mix(srgb_to_linear(vec3(0.43, 0.44, 0.42)), srgb_to_linear(vec3(0.54, 0.51, 0.46)), stone_id);
			albedo = mix(albedo, river_stone, 0.48) * (1.0 + stone_jitter);
			if (moss_intensity > 0.005) {
				float moss_patch = smoothstep(0.26, 0.74, gnd_patch_moss) * moss_intensity;
				float moss_w = clamp(seam * (0.55 + 0.45 * moss_patch) + moss_patch * 0.22 * (1.0 - h_c), 0.0, 1.0);
				vec3 moss_col = mix(srgb_to_linear(vec3(0.18, 0.29, 0.15)), reg_foliage_lin, 0.45);
				seam_col = mix(srgb_to_linear(vec3(0.20, 0.21, 0.19)), moss_col, moss_w);
			} else {
				seam_col = srgb_to_linear(vec3(0.20, 0.21, 0.19));
			}
			local_wet = max(local_wet, 0.38 * (0.5 + 0.5 * seam));
			vec2 sp = seed_calibrate_stone_pbr(0.66, stone_id, local_wet);
			rough = sp.x;
			spec = sp.y;
		} else if (mat_id == 4) {
			// Zone D Craftsmen / Artisan: soot-dusted warm-charcoal cobbles
			vec3 craft_stone = mix(srgb_to_linear(vec3(0.47, 0.44, 0.40)), srgb_to_linear(vec3(0.37, 0.35, 0.34)), stone_id);
			albedo = mix(albedo, craft_stone, 0.48) * (1.0 + stone_jitter);
			float soot_w = smoothstep(0.35, 0.85, macro_var) * 0.35 * weathering_strength;
			albedo = mix(albedo, srgb_to_linear(vec3(0.22, 0.21, 0.20)), soot_w * 0.42);
			seam_col = srgb_to_linear(vec3(0.16, 0.15, 0.15));
			vec2 sp = seed_calibrate_stone_pbr(mix(0.72, 0.58, rut_mask), stone_id, local_wet);
			rough = sp.x;
			spec = sp.y;
		} else if (mat_id == 5) {
			// Zone E Inner Rampart & Merchant: crisp dressed limestone ashlar
			vec3 ashlar = mix(srgb_to_linear(vec3(0.58, 0.55, 0.51)), srgb_to_linear(vec3(0.51, 0.49, 0.46)), stone_id);
			ashlar = mix(ashlar, reg_paving_lin * 1.10, clamp(regional_harmony_strength * 0.55, 0.0, 0.55));
			albedo = mix(albedo, ashlar, 0.50) * (1.0 + stone_jitter * 0.75);
			seam_col = srgb_to_linear(vec3(0.26, 0.25, 0.23));
			vec2 sp = seed_calibrate_stone_pbr(0.66, stone_id, local_wet);
			rough = sp.x;
			spec = sp.y;
		} else if (mat_id == 6) {
			// Zone F Acropolis & Citadel: sunlit ivory marble inlay + burnished brass trim
			float vein = (cam_dist < 60.0)
				? smoothstep(0.42, 0.62, sin(v_world_pos.x * 1.15 + v_world_pos.z * 0.85 + value_noise_2d(v_world_pos.xz * 0.65) * 4.5) * 0.5 + 0.5) * (1.0 - smoothstep(45.0, 60.0, cam_dist))
				: 0.0;
			vec3 ivory = mix(srgb_to_linear(vec3(0.75, 0.72, 0.66)), srgb_to_linear(vec3(0.66, 0.63, 0.58)), vein * 0.45);
			ivory = mix(ivory, reg_stone_lin, clamp(regional_harmony_strength * 0.45, 0.0, 0.45));
			albedo = mix(albedo, ivory, 0.62) * (1.0 + stone_jitter * 0.35);
			seam_col = srgb_to_linear(vec3(0.42, 0.39, 0.35));
			float brass_w = special * eff_top_aa;
			if (brass_w > 0.005) {
				vec3 brass_col = srgb_to_linear(vec3(0.77, 0.62, 0.30)) * (0.92 + 0.16 * micro_grain);
				albedo = mix(albedo, brass_col, brass_w);
				metal = mix(0.0, 0.88, brass_w);
				vec2 brass_pbr = seed_calibrate_metal_pbr(0.29, micro_grain);
				rough = mix(0.46, brass_pbr.x, brass_w);
				spec = mix(0.56, brass_pbr.y, brass_w);
			} else {
				rough = 0.46;
				spec = 0.56;
			}
		} else if (mat_id == 8) {
			// Canal bed wet basalt masonry (0.18-0.32 wet stone)
			albedo = mix(albedo, srgb_to_linear(vec3(0.28, 0.30, 0.29)), 0.55) * (1.0 + stone_jitter * 0.8);
			seam_col = srgb_to_linear(vec3(0.13, 0.18, 0.14));
			local_wet = max(local_wet, 0.82);
			vec2 sp = seed_calibrate_stone_pbr(0.64, stone_id, local_wet);
			rough = sp.x;
			spec = sp.y;
		} else if (mat_id == 9) {
			// Dressed stone curbs & plaza edging steps
			vec3 curb_stone = mix(albedo * 1.05, reg_stone_lin * 0.82, 0.38);
			albedo = curb_stone * (1.0 + stone_jitter * 0.6);
			seam_col = albedo * 0.38;
			vec2 sp = seed_calibrate_stone_pbr(0.67, stone_id, local_wet);
			rough = sp.x;
			spec = sp.y;
		} else {
			// Zone W Wilds meadow & packed earth (foliage roughness 0.68-0.82)
			vec3 grass_a = srgb_to_linear(vec3(0.27, 0.37, 0.21));
			vec3 grass_b = srgb_to_linear(vec3(0.36, 0.43, 0.24));
			vec3 wild_turf = mix(mix(grass_a, grass_b, macro_var), reg_foliage_lin, clamp(regional_harmony_strength * 0.55, 0.0, 0.55));
			albedo = mix(albedo, wild_turf, 0.50);
			seam_col = albedo * 0.72;
			vec2 fp = seed_calibrate_foliage_pbr(0.75, micro_grain, local_wet);
			rough = fp.x;
			spec = fp.y;
		}

		// Apply AA-filtered mortar seam shading, 3-freq anti-tiling, GroundCover & unified wetness
		if (mat_id != 10 && role <= 0.90) {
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

			// Blend unified v0.7 Market preset stone & lithology identity cleanly (preserving brass/wilds)
			if (style_w > 0.005 && mat_id != 6 && mat_id != 7) {
				vec3 style_stone = mix(v07_ground_stone_tint, lith_mid, 0.22) * (1.0 + stone_jitter * 0.95);
				albedo = mix(albedo, style_stone, style_w * 0.62);
				if (eff_seam > 0.005) {
					seam_col = mix(seam_col, v07_ground_mortar_tint, style_w * 0.72);
				}
			}
			if (eff_seam > 0.005) {
				if (cover_soil > 0.005 && style_w > 0.005) {
					seam_col = mix(seam_col, v07_ground_soil_tint, clamp(cover_soil * 0.72 * style_w, 0.0, 0.76));
				}
				if (cover_gravel > 0.005 && style_w > 0.005) {
					seam_col = mix(seam_col, v07_ground_gravel_tint, clamp(cover_gravel * 0.58 * style_w, 0.0, 0.64));
				}
				if (cover_moss > 0.005 && moss_intensity > 0.005) {
					seam_col = mix(seam_col, v07_ground_moss_tint, clamp(cover_moss * moss_intensity * 0.85, 0.0, 0.88));
				}
				albedo = mix(albedo, seam_col, eff_seam);
			}
			// Curb gravel, forest soil & damp moss creeping into stone edges (branch-skipped when zero-weight)
			float edge_intrude = clamp((1.0 - h_c) * 0.65 + eff_seam * 0.55, 0.0, 1.0);
			if (mat_id != 6 && style_w > 0.005 && edge_intrude > 0.005) {
				if (cover_soil > 0.005) {
					albedo = mix(albedo, v07_ground_soil_tint * mix(0.86, 1.12, gnd_voxel_grain), clamp(cover_soil * edge_intrude * 0.58 * style_w, 0.0, 0.62));
				}
				if (cover_gravel > 0.005) {
					albedo = mix(albedo, v07_ground_gravel_tint * mix(0.88, 1.14, gnd_voxel_grain), clamp(cover_gravel * edge_intrude * 0.52 * style_w, 0.0, 0.56));
				}
				if (cover_moss > 0.005 && moss_intensity > 0.005) {
					albedo = mix(albedo, v07_ground_moss_tint * mix(0.85, 1.12, gnd_patch_moss), clamp(cover_moss * edge_intrude * moss_intensity * 0.52 * style_w, 0.0, 0.56));
				}
			}

			albedo *= mix(0.92, 1.08, macro_var) * geo_macro;
			if (cam_dist <= 45.0) {
				albedo += (micro_grain - 0.5) * 0.022 * grain_str * micro_fade * ground_aa;
			}
			float eff_wear = clamp(max(rut_mask, cover_wear * 0.78), 0.0, 1.0);
			if (eff_wear > 0.005) {
				albedo = mix(albedo, albedo * 1.05, eff_wear * 0.35);
				rough = clamp(mix(rough, max(rough - 0.08, 0.54), eff_wear * 0.55), 0.16, 0.86);
				spec = mix(spec, 0.62, eff_wear * 0.45);
			}

			// Separate geometric AO strictly for AO output channel (NEVER multiplied into ALBEDO!)
			ao_val = seed_gnd_eval_separate_proc_ao(eff_seam, 0.0, 1.0, 1.0);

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
				albedo *= wet_alb_s;
				rough = wet_r_out;
				spec = wet_s_out;
				clearcoat_val = wet_cc;
				clearcoat_rough = wet_cc_r;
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
		// Full fine-drip weathering gated to cam_dist < 110 m (saves 9 noise2/px on distant walls)
		float w_moisture = 0.0;
		float w_soot = 0.0;
		float w_moss_climb = 0.0;
		float eff_wall_waterline = max(waterline_height_m, v07_ground_waterline_y_m);
		float zone_moss_boost = (mat_id == 1 || mat_id == 3 || mat_id == 8) ? 1.35 : 0.80;
		if (weathering_strength > 0.005) {
			if (cam_dist < 110.0) {
				seed_eval_wall_weathering(
					wall_uv,
					v_world_pos.y,
					eff_wall_waterline,
					moss_intensity * zone_moss_boost * weathering_strength,
					w_moisture,
					w_soot,
					w_moss_climb
				);
				float w_fade = 1.0 - smoothstep(85.0, 110.0, cam_dist);
				w_soot *= w_fade;
			} else {
				float above_w = max(v_world_pos.y - eff_wall_waterline, 0.0);
				float tide_cap = 1.0 - smoothstep(0.0, 2.8, above_w);
				float tier_y = mod(max(v_world_pos.y, 0.0), 14.0);
				float base_sp = (1.0 - smoothstep(0.0, 2.2, tier_y)) * 0.58;
				w_moisture = clamp(max(tide_cap, base_sp) * (0.62 + 0.55 * gnd_macro_wet), 0.0, 1.0);
				w_moss_climb = clamp(smoothstep(0.38, 0.78, gnd_patch_moss) * (0.28 + 0.72 * max(tide_cap * 0.95, base_sp * 1.15)) * clamp(moss_intensity * zone_moss_boost * weathering_strength, 0.0, 1.5), 0.0, 1.0);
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

	// Regional value harmony so plazas & retaining walls match GLB buildings seamlessly
	albedo = seed_regional_apply_value_harmony(albedo, regional_style_preset, regional_harmony_strength * 0.65);

	// Strictly separate single-pass contact AO (never double-multiplied into ALBEDO!)
	vec2 ao_cal = seed_calibrate_single_pass_ao(1.0, ao_val, v07_ground_ao_strength);
	float final_ao_light_affect = min(ao_cal.y, v07_ground_ao_light_affect);

	// Post-lighting HDR aerial perspective (strict no-op when aerial_fog_enabled == false)
	float transmittance = 1.0;
	vec4 aerial_fog_out = seed_eval_post_lighting_aerial_fog(
		CAMERA_POSITION_WORLD,
		v_world_pos,
		aerial_fog_enabled,
		aerial_beta0,
		aerial_scale_height_m,
		aerial_near_start_m,
		aerial_sun_dir,
		aerial_air_color,
		aerial_sun_inscatter_color,
		360.0,
		4500.0,
		0.0,
		aerial_air_color,
		night_sky_color,
		aerial_sun_inscatter_color,
		aerial_sun_dir,
		daylight_factor,
		0.0,
		transmittance
	);

	ALBEDO = clamp(albedo, vec3(0.004), vec3(0.95));
	ROUGHNESS = clamp(rough + (micro_grain - 0.5) * 0.04 * micro_fade * mix(wall_aa, ground_aa, is_top_surface ? 1.0 : 0.0), 0.14, 0.86);
	METALLIC = clamp(metal, 0.0, 1.0);
	SPECULAR = clamp(spec, 0.22, 0.96);
	AO = clamp(ao_cal.x, 0.22, 1.0);
	AO_LIGHT_AFFECT = final_ao_light_affect;
	CLEARCOAT = clamp(clearcoat_val, 0.0, 1.0);
	CLEARCOAT_ROUGHNESS = clamp(clearcoat_rough, 0.04, 1.0);
	FOG = aerial_fog_out;
}

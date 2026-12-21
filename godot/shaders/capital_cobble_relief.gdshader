shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

// Procedural stepped-cobblestone, ashlar flagstone, curb-gutter, moss-seam,
// worn-wheel-rut, brass-inlaid Acropolis marble, and retaining-wall masonry shader
// for the terraced Capital ground mesh (CapitalTerraceMesh).
//
// Reads per-vertex COLOR as the site-plan base stone tone and optional UV tags:
//   UV.x: district/surface material code (0=auto from world position,
//         1=Harbor granite wet-seam, 2=Market warm sandstone flagstones,
//         3=Hydro-Mill mossy river-stone, 4=Craftsmen soot-dusted cobbles,
//         5=Inner Rampart & Merchant dressed ashlar,
//         6=Acropolis & Citadel pale ivory marble with brass trim,
//         7=Outer Wilds meadow/earth trail, 8=Canal wet masonry,
//         9=Cut-stone stepped curb / edging, 10=Cast-iron drainage grate)
//   UV.y: surface role (0.0=field, 0.25=avenue with wheel ruts,
//         0.50=sidewalk/curb edging, 0.75=stair landing treads, 1.0=grate/metal)

uniform float relief_strength : hint_range(0.0, 2.0) = 1.05;
uniform float mortar_depth : hint_range(0.0, 1.0) = 0.68;
uniform float wetness_global : hint_range(0.0, 1.0) = 0.0;
uniform float moss_intensity : hint_range(0.0, 1.0) = 0.85;
uniform float wheel_rut_strength : hint_range(0.0, 1.0) = 0.72;
uniform float micro_grain_scale : hint_range(1.0, 32.0) = 11.0;
uniform float detail_fade_start_m : hint_range(16.0, 180.0) = 48.0;
uniform float detail_fade_end_m : hint_range(60.0, 600.0) = 230.0;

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

// Staggered ashlar / cobblestone brick grid returning:
//   x = stone height [0..1] (0 in mortar seam, ~1 on beveled stone crown)
//   y = seam mask [0..1] (1 inside recessed mortar seam)
//   z = per-stone random ID [0..1]
vec3 eval_course_masonry(vec2 uv, vec2 cell_size, float stagger, float seam_w, float bevel_w) {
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

	float seam_mask = 1.0 - smoothstep(seam_w * 0.45, seam_w, min_edge);
	float bevel = smoothstep(seam_w, seam_w + bevel_w, min_edge);
	float step_h = mix(0.66, 1.0, rnd);
	// Quantized stepped voxel-friendly stone terrace height
	float quantized_h = floor(step_h * 4.0 + 0.5) * 0.25;
	float h = mix(0.06, quantized_h, bevel);
	return vec3(h, seam_mask, rnd);
}

// Irregular Voronoi river-stone cobbles for Hydro-Mill wet terrace
// Returns x = stone height [0..1], y = seam mask [0..1], z = cell ID [0..1]
vec3 eval_river_cobble(vec2 xz, float scale) {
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
	float seam_mask = 1.0 - smoothstep(0.045, 0.13, edge_dist);
	float crown = smoothstep(0.08, 0.30, edge_dist);
	float step_h = mix(0.62, 1.0, floor(best_id * 4.0 + 0.5) * 0.25);
	float h = mix(0.05, step_h, crown);
	return vec3(h, seam_mask, best_id);
}

// Acropolis ivory marble coffer grid with metallic brass geometric inlay
// Returns x = height, y = seam/brass channel mask, z = brass_inlay_mask [0..1]
vec3 eval_marble_brass_inlay(vec2 xz) {
	vec2 p = xz * 0.5; // 2.0m grand marble coffers
	vec2 cid = floor(p);
	vec2 f = fract(p);
	vec2 edge = min(f, 1.0 - f);
	float outer_d = min(edge.x, edge.y);

	// Inner framed border 0.12 inside coffer
	vec2 inner_e = abs(edge - vec2(0.12));
	float inner_d = min(inner_e.x, inner_e.y);
	// Center diamond inlay
	vec2 c = abs(f - vec2(0.5));
	float diamond_d = abs((c.x + c.y) - 0.24);

	float outer_seam = 1.0 - smoothstep(0.008, 0.022, outer_d);
	float brass_frame = 1.0 - smoothstep(0.009, 0.024, inner_d);
	float brass_diamond = (1.0 - smoothstep(0.008, 0.022, diamond_d)) * step(0.14, outer_d);
	float brass_mask = clamp(max(brass_frame, brass_diamond), 0.0, 1.0);

	float slab_id = hash21(cid + vec2(31.4, 17.9));
	float bevel = smoothstep(0.014, 0.055, outer_d);
	float h = mix(0.18, mix(0.84, 0.96, slab_id), bevel);
	h = mix(h, 0.92, brass_mask * 0.8);
	return vec3(h, outer_seam, brass_mask);
}

int resolve_district_mat_id(vec3 wpos, vec2 tag_uv) {
	int tagged = int(floor(tag_uv.x + 0.5));
	if (tagged >= 1 && tagged <= 10) {
		return tagged;
	}
	// Fallback auto-classification from world elevation & capital footprint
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

float eval_ground_height(vec2 xz, int mat_id, float role, out float seam_out, out float id_out, out float special_out) {
	seam_out = 0.0;
	id_out = 0.5;
	special_out = 0.0;

	// Cast-iron storm drainage grate
	if (mat_id == 10 || role > 0.90) {
		vec2 g = fract(xz * 6.0);
		float bar_x = smoothstep(0.18, 0.26, g.x) * (1.0 - smoothstep(0.74, 0.82, g.x));
		float cross_bar = 1.0 - smoothstep(0.08, 0.14, min(g.y, 1.0 - g.y));
		float metal_rib = clamp(max(1.0 - bar_x, cross_bar), 0.0, 1.0);
		seam_out = 1.0 - metal_rib;
		special_out = metal_rib;
		return mix(0.04, 0.92, metal_rib);
	}

	// Cut-stone stepped curb / sidewalk edging / stair landing treads
	if (mat_id == 9 || (role >= 0.45 && role <= 0.85)) {
		bool is_stair_tread = role >= 0.68;
		vec2 cell_sz = is_stair_tread ? vec2(0.85, 0.375) : vec2(0.95, 0.55);
		vec3 curbm = eval_course_masonry(xz, cell_sz, is_stair_tread ? 0.0 : 0.5, 0.045, 0.08);
		seam_out = curbm.y;
		id_out = curbm.z;
		if (is_stair_tread) {
			// Fine antislip chiseled tread grooves
			float groove = sin(xz.y * 42.0) * 0.5 + 0.5;
			special_out = groove;
			return curbm.x * 0.90 + groove * 0.08;
		}
		return curbm.x;
	}

	if (mat_id == 1) {
		// Harbor granite setts with damp deep joints
		vec3 m = eval_course_masonry(xz, vec2(0.62, 0.42), 0.5, 0.075, 0.11);
		seam_out = m.y;
		id_out = m.z;
		return m.x;
	} else if (mat_id == 2) {
		// Market warm sandstone flagstones (broad ashlar courses)
		vec3 m = eval_course_masonry(xz, vec2(1.18, 0.84), 0.5, 0.055, 0.085);
		seam_out = m.y;
		id_out = m.z;
		return m.x;
	} else if (mat_id == 3) {
		// Hydro-Mill mossy river-stone cobbles
		vec3 rc = eval_river_cobble(xz, 1.55);
		seam_out = rc.y;
		id_out = rc.z;
		return rc.x;
	} else if (mat_id == 4) {
		// Craftsmen / Artisan stepped tight cobbles
		vec3 m = eval_course_masonry(xz, vec2(0.48, 0.36), 0.5, 0.085, 0.10);
		seam_out = m.y;
		id_out = m.z;
		return m.x;
	} else if (mat_id == 5) {
		// Inner Rampart & Merchant dressed ashlar
		vec3 m = eval_course_masonry(xz, vec2(1.35, 0.90), 0.5, 0.048, 0.075);
		seam_out = m.y;
		id_out = m.z;
		return m.x;
	} else if (mat_id == 6) {
		// Acropolis & Citadel pale ivory marble with brass geometric trim
		vec3 mb = eval_marble_brass_inlay(xz);
		seam_out = mb.y;
		special_out = mb.z;
		id_out = hash21(floor(xz * 0.5));
		return mb.x;
	} else if (mat_id == 8) {
		// Canal wet cut masonry blocks
		vec3 m = eval_course_masonry(xz, vec2(0.90, 0.55), 0.5, 0.07, 0.10);
		seam_out = m.y;
		id_out = m.z;
		return m.x;
	} else {
		// Outer Wilds meadow & dirt trail organic relief
		float n = fbm2(xz * 0.45);
		float micro = value_noise_2d(xz * 2.6);
		seam_out = smoothstep(0.62, 0.25, n);
		id_out = micro;
		return n * 0.65 + micro * 0.35;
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

	int mat_id = resolve_district_mat_id(v_world_pos, v_tag_uv);
	float role = clamp(v_tag_uv.y, 0.0, 1.0);
	bool is_top_surface = wn.y >= 0.55;

	vec3 base_albedo = v_vert_color.rgb;
	if (dot(base_albedo, vec3(1.0)) < 0.005) {
		base_albedo = vec3(0.52, 0.50, 0.46);
	}

	float macro_var = fbm2(v_world_pos.xz * 0.065);
	float micro_grain = value_noise_2d(v_world_pos.xz * micro_grain_scale);
	float rough = 0.84;
	float metal = 0.0;
	float spec = 0.42;
	float ao_val = 1.0;
	float clearcoat_val = 0.0;
	float clearcoat_rough = 0.16;

	vec3 albedo = base_albedo;

	if (is_top_surface) {
		float seam = 0.0;
		float stone_id = 0.5;
		float special = 0.0;
		float h_c = eval_ground_height(v_world_pos.xz, mat_id, role, seam, stone_id, special);

		// Finite-difference world-space normal perturbation
		float eps = 0.032;
		float s_dummy = 0.0;
		float id_dummy = 0.0;
		float sp_dummy = 0.0;
		float h_x = eval_ground_height(v_world_pos.xz + vec2(eps, 0.0), mat_id, role, s_dummy, id_dummy, sp_dummy);
		float h_z = eval_ground_height(v_world_pos.xz + vec2(0.0, eps), mat_id, role, s_dummy, id_dummy, sp_dummy);

		float dh_dx = (h_x - h_c) / eps;
		float dh_dz = (h_z - h_c) / eps;

		// Worn wheel-rut modulation on avenues / roadways (role ~ 0.25)
		float rut_mask = 0.0;
		if (role >= 0.18 && role <= 0.34 && mat_id != 6 && mat_id != 7) {
			float lane_coord = mod(v_world_pos.x + 1024.0, 5.2) - 2.6;
			float lane_coord_z = mod(v_world_pos.z + 1024.0, 5.2) - 2.6;
			float track_x = exp(-pow((abs(lane_coord) - 0.88) / 0.24, 2.0));
			float track_z = exp(-pow((abs(lane_coord_z) - 0.88) / 0.24, 2.0));
			float rut_wear = max(track_x, track_z) * smoothstep(0.25, 0.78, macro_var);
			rut_mask = rut_wear * wheel_rut_strength;
			// Slightly depress stone relief along polished wheel ruts
			dh_dx *= mix(1.0, 0.55, rut_mask);
			dh_dz *= mix(1.0, 0.55, rut_mask);
		}

		float bump_amp = 0.055 * relief_strength * detail_fade;
		vec3 perturbed = normalize(wn + vec3(-dh_dx * bump_amp, 0.0, -dh_dz * bump_amp));
		NORMAL = normalize((VIEW_MATRIX * vec4(perturbed, 0.0)).xyz);

		// District-aware material palette, mortar seam & surface personality
		vec3 seam_col = albedo * 0.42;
		float stone_jitter = (stone_id - 0.5) * 0.14;
		float local_wet = wetness_global;

		if (mat_id == 10 || role > 0.90) {
			// Cast-iron storm drainage grate
			vec3 iron_col = vec3(0.18, 0.19, 0.21) + (micro_grain - 0.5) * 0.04;
			vec3 pit_col = vec3(0.03, 0.035, 0.04);
			albedo = mix(pit_col, iron_col, special);
			metal = mix(0.05, 0.78, special);
			rough = mix(0.95, 0.42, special);
			ao_val = mix(0.25, 0.95, special);
		} else if (mat_id == 1) {
			// Zone A Harbor: cool salt-washed granite with wet dark seams
			vec3 granite_tint = vec3(0.42, 0.46, 0.50);
			albedo = mix(albedo, granite_tint, 0.42) * (1.0 + stone_jitter * 1.15);
			seam_col = vec3(0.13, 0.16, 0.19);
			float salt_rim = smoothstep(0.75, 0.98, h_c) * smoothstep(0.55, 0.85, macro_var) * 0.10;
			albedo += vec3(salt_rim * 0.85, salt_rim * 0.88, salt_rim * 0.92);
			local_wet = max(local_wet, clamp(0.42 + seam * 0.48 - max(v_world_pos.y, 0.0) * 0.05, 0.15, 0.85));
			rough = mix(0.76, 0.22, local_wet);
		} else if (mat_id == 2) {
			// Zone B Port Market: warm sandstone flagstones with ochre mortar & bustling dust
			vec3 warm_sand = vec3(0.68, 0.59, 0.46);
			vec3 rose_sand = vec3(0.64, 0.52, 0.41);
			vec3 flag_col = mix(warm_sand, rose_sand, stone_id);
			albedo = mix(albedo, flag_col, 0.48) * (1.0 + stone_jitter * 0.85);
			seam_col = vec3(0.28, 0.23, 0.18);
			rough = mix(0.84, 0.62, rut_mask);
		} else if (mat_id == 3) {
			// Zone C Hydro-Mill: mossy river-stone cobbles with lush emerald seams & mist sheen
			vec3 river_stone = mix(vec3(0.42, 0.43, 0.41), vec3(0.54, 0.51, 0.46), stone_id);
			albedo = mix(albedo, river_stone, 0.46) * (1.0 + stone_jitter);
			float moss_patch = smoothstep(0.26, 0.74, fbm2(v_world_pos.xz * 0.18)) * moss_intensity;
			float moss_w = clamp(seam * (0.55 + 0.45 * moss_patch) + moss_patch * 0.22 * (1.0 - h_c), 0.0, 1.0);
			vec3 moss_col = mix(vec3(0.16, 0.28, 0.13), vec3(0.24, 0.38, 0.16), micro_grain);
			seam_col = mix(vec3(0.18, 0.19, 0.17), moss_col, moss_w);
			local_wet = max(local_wet, 0.36 * (0.5 + 0.5 * seam));
			rough = mix(0.74, 0.26, local_wet);
		} else if (mat_id == 4) {
			// Zone D Craftsmen / Artisan: soot-dusted charcoal-warm cobbles
			vec3 craft_stone = mix(vec3(0.46, 0.43, 0.40), vec3(0.36, 0.34, 0.33), stone_id);
			albedo = mix(albedo, craft_stone, 0.45) * (1.0 + stone_jitter);
			float soot_w = smoothstep(0.35, 0.85, macro_var) * 0.35;
			albedo = mix(albedo, vec3(0.20, 0.19, 0.18), soot_w * 0.45);
			seam_col = vec3(0.12, 0.11, 0.11);
			rough = mix(0.86, 0.56, rut_mask);
		} else if (mat_id == 5) {
			// Zone E Inner Rampart & Merchant: crisp dressed limestone ashlar
			vec3 ashlar = mix(vec3(0.62, 0.60, 0.56), vec3(0.55, 0.53, 0.50), stone_id);
			albedo = mix(albedo, ashlar, 0.44) * (1.0 + stone_jitter * 0.75);
			seam_col = vec3(0.25, 0.24, 0.22);
			rough = 0.76;
		} else if (mat_id == 6) {
			// Zone F Acropolis & Citadel: pale ivory marble inlay + burnished brass trim!
			float vein = smoothstep(0.42, 0.62, sin(v_world_pos.x * 1.15 + v_world_pos.z * 0.85 + fbm2(v_world_pos.xz * 0.65) * 4.5) * 0.5 + 0.5);
			vec3 ivory = mix(vec3(0.85, 0.82, 0.76), vec3(0.76, 0.73, 0.68), vein * 0.45);
			albedo = mix(albedo, ivory, 0.62) * (1.0 + stone_jitter * 0.35);
			seam_col = vec3(0.44, 0.41, 0.37);
			vec3 brass_col = vec3(0.78, 0.63, 0.30) * (0.92 + 0.16 * micro_grain);
			albedo = mix(albedo, brass_col, special * detail_fade);
			metal = mix(0.0, 0.86, special * detail_fade);
			rough = mix(0.44, 0.26, special * detail_fade);
			spec = mix(0.56, 0.85, special * detail_fade);
		} else if (mat_id == 8) {
			// Canal bed wet basalt masonry
			albedo = mix(albedo, vec3(0.24, 0.26, 0.25), 0.55) * (1.0 + stone_jitter * 0.8);
			seam_col = vec3(0.09, 0.14, 0.10);
			local_wet = max(local_wet, 0.78);
			rough = 0.24;
		} else if (mat_id == 9) {
			// Dressed stone curbs & plaza edging steps
			vec3 curb_stone = mix(albedo * 1.06, vec3(0.64, 0.61, 0.56), 0.30);
			albedo = curb_stone * (1.0 + stone_jitter * 0.6);
			seam_col = albedo * 0.38;
			rough = 0.78;
		} else {
			// Zone W Wilds meadow & packed earth
			vec3 grass_a = vec3(0.30, 0.40, 0.23);
			vec3 grass_b = vec3(0.39, 0.46, 0.26);
			albedo = mix(albedo, mix(grass_a, grass_b, macro_var), 0.36);
			seam_col = albedo * 0.76;
			rough = 0.92;
		}

		// Apply mortar seam shading, macro tonal variation, worn wheel ruts, micro stone grain
		if (mat_id != 10 && role <= 0.90) {
			float eff_seam = seam * mortar_depth * detail_fade;
			albedo = mix(albedo, seam_col, eff_seam);
			albedo *= mix(0.92, 1.08, macro_var);
			albedo += (micro_grain - 0.5) * 0.045 * micro_fade;
			if (rut_mask > 0.01) {
				albedo = mix(albedo, albedo * 0.82, rut_mask * 0.65);
				spec = mix(spec, 0.62, rut_mask * 0.5);
			}
			ao_val = mix(1.0, 0.48, eff_seam);
			if (local_wet > 0.05) {
				albedo *= mix(1.0, 0.76, local_wet * 0.65);
				rough = mix(rough, 0.18, local_wet * 0.75);
				clearcoat_val = local_wet * 0.55;
				clearcoat_rough = mix(0.24, 0.07, local_wet);
			}
		}
	} else {
		// Vertical retaining walls, terrace cliffs, parapets, curb risers -> coursed ashlar wall masonry!
		vec2 wall_uv = (abs(wn.x) > abs(wn.z)) ? vec2(v_world_pos.z, v_world_pos.y) : vec2(v_world_pos.x, v_world_pos.y);
		vec3 wm = eval_course_masonry(wall_uv, vec2(1.35, 0.68), 0.5, 0.055, 0.085);

		float eps = 0.04;
		vec3 wm_u = eval_course_masonry(wall_uv + vec2(eps, 0.0), vec2(1.35, 0.68), 0.5, 0.055, 0.085);
		vec3 wm_v = eval_course_masonry(wall_uv + vec2(0.0, eps), vec2(1.35, 0.68), 0.5, 0.055, 0.085);
		float dh_du = (wm_u.x - wm.x) / eps;
		float dh_dv = (wm_v.x - wm.x) / eps;

		vec3 u_axis = (abs(wn.x) > abs(wn.z)) ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
		vec3 v_axis = vec3(0.0, 1.0, 0.0);
		float bump_w = 0.048 * relief_strength * detail_fade;
		vec3 pnorm = normalize(wn - u_axis * (dh_du * bump_w) - v_axis * (dh_dv * bump_w));
		NORMAL = normalize((VIEW_MATRIX * vec4(pnorm, 0.0)).xyz);

		float w_jitter = (wm.z - 0.5) * 0.14;
		albedo = albedo * (1.0 + w_jitter) * mix(0.90, 1.06, macro_var);
		vec3 w_seam_col = albedo * 0.40;
		// Subtle climbing damp moss near lower courses in Hydro-Mill & Harbor
		if (mat_id == 1 || mat_id == 3 || mat_id == 8) {
			float w_moss = smoothstep(0.45, 0.85, fbm2(wall_uv * 0.25)) * moss_intensity * 0.45;
			w_seam_col = mix(w_seam_col, vec3(0.17, 0.28, 0.13), w_moss);
		}
		albedo = mix(albedo, w_seam_col, wm.y * mortar_depth * detail_fade);
		albedo += (micro_grain - 0.5) * 0.04 * micro_fade;
		ao_val = mix(1.0, 0.52, wm.y * mortar_depth * detail_fade);
		rough = 0.86;
	}

	ALBEDO = clamp(albedo, vec3(0.02), vec3(0.98));
	ROUGHNESS = clamp(rough + (micro_grain - 0.5) * 0.05 * micro_fade, 0.06, 0.98);
	METALLIC = clamp(metal, 0.0, 1.0);
	SPECULAR = clamp(spec, 0.0, 1.0);
	AO = clamp(ao_val, 0.2, 1.0);
	AO_LIGHT_AFFECT = 0.55;
	CLEARCOAT = clamp(clearcoat_val, 0.0, 1.0);
	CLEARCOAT_ROUGHNESS = clamp(clearcoat_rough, 0.04, 1.0);
}

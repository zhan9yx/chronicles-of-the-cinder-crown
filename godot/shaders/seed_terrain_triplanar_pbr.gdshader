shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

// WP-V03-TERRAIN-PBR: Surpass-Minecraft Procedural Triplanar Voxel-Strata PBR Terrain Shader
// Shared seamlessly across:
//   - SeedTerrainStreamer Ring 0 (1.0m near / 2.0m mid stepped voxel chunks + overhangs)
//   - Horizon Rings 1-3 (4m / 16m / 48m continuous foothills, coastline, alpine mountains -> 4500m)
//   - SeedMicroLandscapeRuntime (stepped stratified voxel-rock ledges & carved rock ruins)
//
// Features:
// - Pure world-space triplanar evaluation (zero UV dependency, zero stretched triangles).
// - Top faces (normal.y > 0.65): multi-scale micro-voxel turf/grass blade speckle, subtle meadow
//   wildflower flecks, tide/wind sandy beach ripple grain, or alpine crisp snow sastrugi & sparkle,
//   paired with voxel-step edge chamfer shading and recessed cavity darkening at block corners.
// - Steep/vertical cliff faces (normal.y <= 0.65): horizontally stratified rock beds, mortar &
//   tectonic fracture crevices, hanging top-lip turf/moss overhang shadow, vertical basalt fissures,
//   and world-space finite-difference normal perturbation.
// - Biome-aware PBR roughness + wet-shoreline specular sheen & clearcoat near sea level (y < 2.2m).
// - Elevation- and sun-aware atmospheric aerial perspective blending Rings 1-3 smoothly into sky.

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

// Atmospheric aerial perspective synced to sky horizon (night-safe via daylight_factor)
uniform float aerial_haze_start_m : hint_range(120.0, 2400.0) = 360.0;
uniform float aerial_haze_end_m : hint_range(800.0, 6000.0) = 4500.0;
uniform float aerial_haze_strength : hint_range(0.0, 0.88) = 0.62;
uniform vec3 horizon_sky_color : source_color = vec3(0.66, 0.77, 0.89);
uniform vec3 night_sky_color : source_color = vec3(0.045, 0.068, 0.125);
uniform vec3 sun_haze_color : source_color = vec3(0.96, 0.87, 0.72);
uniform vec3 sun_direction = vec3(0.35, 0.80, 0.48);
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform float is_horizon_ring : hint_range(0.0, 1.0) = 0.0;

varying vec3 v_world_pos;
varying vec3 v_world_normal;
varying vec4 v_vert_color;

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
float eval_top_relief_height(
	vec2 xz,
	float grass_w,
	float sand_w,
	float snow_w,
	float rock_w,
	float grid_m,
	float step_m,
	out float out_chamfer_shade,
	out float out_cavity_ao,
	out float out_micro_grain
) {
	float micro_vox = eval_micro_voxel_grain(xz, grid_m);
	out_micro_grain = micro_vox;

	// Macro voxel-step block edge chamfer & corner cavity shading
	vec2 block_f = fract(xz / max(step_m, 0.25));
	vec2 edge_d = min(block_f, 1.0 - block_f);
	float min_edge = min(edge_d.x, edge_d.y);
	float max_edge = max(edge_d.x, edge_d.y);
	float chamfer = smoothstep(0.015, 0.095, min_edge);
	float corner_cav = (1.0 - smoothstep(0.0, 0.14, min_edge)) * (1.0 - smoothstep(0.0, 0.18, max_edge));
	float edge_groove = 1.0 - smoothstep(0.004, 0.042, min_edge);

	// Sub-voxel tactile height per surface material family
	// 1. Turf/grass blades: fine directional micro-tufts + organic moss hummocks
	float turf_blades = value_noise(vec2(xz.x * 7.5 + xz.y * 2.1, xz.y * 7.5 - xz.x * 2.1));
	float turf_h = turf_blades * 0.50 + micro_vox * 0.35 + value_noise(xz * 2.2) * 0.15;

	// 2. Sandy beach ripples: wind/wave aligned sine ripples warped by low-freq drift
	float ripple_warp = fbm3(xz * 0.32) * 2.6;
	float sand_ripple = sin(xz.x * 3.8 + xz.y * 2.4 + ripple_warp) * 0.5 + 0.5;
	float sand_h = sand_ripple * 0.55 + micro_vox * 0.25 + value_noise(xz * 9.0) * 0.20;

	// 3. Alpine snow sastrugi: soft wind-carved snow dunes + crisp frozen crust grain
	float snow_wave = value_noise(vec2(xz.x * 0.55 + xz.y * 0.18, xz.y * 1.45));
	float snow_h = snow_wave * 0.65 + micro_vox * 0.20 + value_noise(xz * 4.5) * 0.15;

	// 4. Exposed stone / cobble / canyon shelf: stepped micro-fracture rock chips
	float rock_step = floor(value_noise(xz * 2.4) * 4.0 + 0.5) * 0.25;
	float rock_h = rock_step * 0.52 + micro_vox * 0.32 + value_noise(xz * 6.5) * 0.16;

	float w_sum = max(grass_w + sand_w + snow_w + rock_w, 0.001);
	float mat_h = (turf_h * grass_w + sand_h * sand_w + snow_h * snow_w + rock_h * rock_w) / w_sum;

	// Voxel step edge chamfer lowers slightly into crisp seams without artificial wireframe lines
	float chamfer_depth = mix(0.16, 0.34, rock_w);
	float final_h = mat_h * (1.0 - chamfer_depth * 0.35) + chamfer * chamfer_depth - edge_groove * 0.14;

	out_chamfer_shade = mix(0.86, 1.04, chamfer);
	out_cavity_ao = clamp(1.0 - edge_groove * 0.16 - corner_cav * 0.24, 0.58, 1.0);
	return final_h;
}

// Vertical / steep cliff face procedural strata, masonry fractures & basalt fissures:
// uv.x = horizontal run along cliff wall, uv.y = world Y elevation.
float eval_cliff_strata_height(
	vec2 wall_uv,
	float basalt_w,
	float canyon_w,
	float grid_m,
	out float out_strata_band,
	out float out_crevice,
	out float out_fissure,
	out float out_block_id
) {
	// Organic horizontal bedding warp (sedimentary wave)
	float bed_warp = (fbm3(vec2(wall_uv.x * 0.085, wall_uv.y * 0.06)) - 0.5) * 1.35;
	float sy = wall_uv.y + bed_warp;

	// Multi-frequency horizontal rock strata beds
	float bed_freq = mix(1.35, 2.25, canyon_w);
	float bed_row = floor(sy * bed_freq);
	float bed_f = fract(sy * bed_freq);
	float bed_rnd = hash21(vec2(bed_row, 13.7));
	float bed_seam = 1.0 - smoothstep(0.02, 0.11, min(bed_f, 1.0 - bed_f));
	float bed_shelf = smoothstep(0.06, 0.22, bed_f) * (1.0 - smoothstep(0.82, 0.96, bed_f));

	// Staggered stone-course / fracture block joints
	float course_w = mix(1.45, 0.85, basalt_w);
	float row_shift = mod(bed_row, 2.0) * 0.47 + (bed_rnd - 0.5) * 0.28;
	float block_u = wall_uv.x / course_w + row_shift;
	float block_col = floor(block_u);
	float block_f = fract(block_u);
	float joint_w = mix(0.045, 0.075, basalt_w);
	float vert_joint = 1.0 - smoothstep(joint_w * 0.4, joint_w, min(block_f, 1.0 - block_f));
	float block_id = hash21(vec2(block_col + bed_row * 0.37, bed_row * 3.1 + 5.9));

	// Vertical basalt columnar fissures (prominent in dark basalt gorges & crags)
	float fiss_coord = wall_uv.x * 1.65 + (value_noise(vec2(wall_uv.x * 0.5, wall_uv.y * 0.35)) - 0.5) * 0.35;
	float fiss_d = min(fract(fiss_coord), 1.0 - fract(fiss_coord));
	float basalt_fiss = (1.0 - smoothstep(0.012, 0.068, fiss_d)) * (0.35 + 0.65 * basalt_w);

	// Diagonal / micro fracture crack network
	float crack_n = abs(value_noise(vec2(wall_uv.x * 1.9 + sy * 0.45, sy * 2.4 - wall_uv.x * 0.35)) - 0.5);
	float micro_crack = 1.0 - smoothstep(0.01, 0.055, crack_n);

	float micro_vox = eval_micro_voxel_grain(wall_uv, grid_m);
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

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_vert_color = COLOR;
}

void fragment() {
	vec3 wn = normalize(v_world_normal);
	float cam_dist = length(CAMERA_POSITION_WORLD - v_world_pos);
	float detail_fade = 1.0 - smoothstep(detail_fade_start_m, max(detail_fade_end_m, detail_fade_start_m + 1.0), cam_dist);
	float micro_fade = 1.0 - smoothstep(22.0, 130.0, cam_dist);

	vec3 base_col = v_vert_color.rgb;
	if (dot(base_col, vec3(1.0)) < 0.005) {
		base_col = vec3(0.42, 0.48, 0.38);
	}

	// Infer biome surface affinity smoothly from vertex albedo + world altitude
	float luma = dot(base_col, vec3(0.299, 0.587, 0.114));
	float max_c = max(base_col.r, max(base_col.g, base_col.b));
	float min_c = min(base_col.r, min(base_col.g, base_col.b));
	float sat = (max_c > 0.001) ? ((max_c - min_c) / max_c) : 0.0;

	float snow_w = clamp(
		smoothstep(126.0, 156.0, v_world_pos.y) * 0.85
		+ smoothstep(0.64, 0.82, luma) * (1.0 - smoothstep(0.10, 0.28, sat)) * smoothstep(55.0, 125.0, v_world_pos.y),
		0.0, 1.0
	);
	float green_excess = base_col.g - max(base_col.r * 0.94, base_col.b * 1.04);
	float grass_w = clamp(smoothstep(-0.01, 0.10, green_excess) * (1.0 - snow_w) * smoothstep(0.4, 2.4, v_world_pos.y), 0.0, 1.0);
	float warm_sand = clamp(
		smoothstep(0.44, 0.68, base_col.r)
		* smoothstep(0.06, 0.22, base_col.r - base_col.b)
		* (1.0 - smoothstep(0.14, 0.32, base_col.r - base_col.g))
		* (1.0 - smoothstep(2.2, 6.2, v_world_pos.y))
		* smoothstep(-1.2, 0.4, v_world_pos.y),
		0.0, 1.0
	);
	float canyon_w = clamp(
		smoothstep(0.10, 0.28, base_col.r - base_col.g)
		* smoothstep(0.18, 0.42, base_col.r - base_col.b),
		0.0, 1.0
	);
	float basalt_w = clamp(
		(1.0 - smoothstep(0.22, 0.42, luma)) * (1.0 - smoothstep(0.14, 0.32, sat)),
		0.0, 1.0
	);
	float rock_w = clamp(1.0 - clamp(grass_w + warm_sand + snow_w, 0.0, 1.0), 0.0, 1.0);

	// Macro organic earth/biome variation preventing flat tiled plastic color blocks
	float macro_a = fbm3(v_world_pos.xz * 0.042);
	float macro_b = fbm3(v_world_pos.xz * 0.135 + vec2(31.4, -19.2));
	float macro_mod = mix(0.89, 1.11, macro_a * 0.65 + macro_b * 0.35);

	// Smooth blend between top surfaces (normal.y > 0.65) and steep/vertical cliff faces (normal.y <= 0.65)
	float top_mask = smoothstep(0.56, 0.74, wn.y);

	// Effective micro-voxel grid scales gently on far horizon rings to avoid aliasing shimmer
	float eff_grid = voxel_grid_size_m * mix(1.0, 2.5, is_horizon_ring);
	float eff_step = voxel_step_edge_m * mix(1.0, 2.0, is_horizon_ring);

	// =========================================================================
	// 1. TOP FACES (normal.y > 0.65)
	// =========================================================================
	float chamfer_shade = 1.0;
	float top_cavity_ao = 1.0;
	float top_micro = 0.5;
	float top_h_c = eval_top_relief_height(
		v_world_pos.xz, grass_w, warm_sand, snow_w, rock_w, eff_grid, eff_step,
		chamfer_shade, top_cavity_ao, top_micro
	);

	vec3 top_world_n = wn;
	if (top_mask > 0.02 && detail_fade > 0.01) {
		float eps = mix(0.042, 0.14, is_horizon_ring);
		float d1 = 0.0;
		float d2 = 0.0;
		float d3 = 0.0;
		float top_h_x = eval_top_relief_height(
			v_world_pos.xz + vec2(eps, 0.0), grass_w, warm_sand, snow_w, rock_w, eff_grid, eff_step, d1, d2, d3
		);
		float top_h_z = eval_top_relief_height(
			v_world_pos.xz + vec2(0.0, eps), grass_w, warm_sand, snow_w, rock_w, eff_grid, eff_step, d1, d2, d3
		);
		float dh_dx = (top_h_x - top_h_c) / eps;
		float dh_dz = (top_h_z - top_h_c) / eps;
		float top_bump = 0.052 * relief_strength * detail_fade * mix(1.0, 0.55, is_horizon_ring);
		top_world_n = normalize(wn + vec3(-dh_dx * top_bump, 0.0, -dh_dz * top_bump));
	}

	vec3 top_albedo = base_col * macro_mod;

	// Turf/grass blade micro-voxel speckle & sunlit meadow wildflower flecks
	if (grass_w > 0.01) {
		float blade_cell = eval_micro_voxel_grain(v_world_pos.xz * 1.45, eff_grid);
		float lush_patch = smoothstep(0.28, 0.78, macro_b);
		vec3 deep_turf = top_albedo * vec3(0.76, 0.86, 0.74);
		vec3 sunlit_blade = top_albedo * vec3(1.16, 1.18, 0.90) + vec3(0.02, 0.035, 0.0);
		vec3 soil_peep = vec3(0.27, 0.22, 0.16);
		vec3 turf_col = mix(deep_turf, sunlit_blade, clamp(blade_cell * 0.78 + lush_patch * 0.26, 0.0, 1.0));
		float soil_mask = (1.0 - smoothstep(0.14, 0.34, top_h_c)) * 0.32 * detail_fade;
		turf_col = mix(turf_col, soil_peep, soil_mask);

		// Subtle handcrafted wildflower flecks on flatter sunlit grass cells
		vec2 wf_cell = floor(v_world_pos.xz / max(eff_grid * 0.85, 0.125));
		float wf_roll = hash21(wf_cell + vec2(91.3, 47.1));
		float wf_cluster = smoothstep(0.46, 0.82, value_noise(v_world_pos.xz * 0.24 + vec2(12.0, -7.0)));
		float wf_thresh = mix(0.996, 0.962, clamp(wildflower_density * wf_cluster, 0.0, 1.0));
		float wf_mask = step(wf_thresh, wf_roll) * grass_w * micro_fade * smoothstep(0.84, 0.96, wn.y);
		if (wf_mask > 0.01) {
			float wf_hue = hash21(wf_cell + vec2(13.1, 107.7));
			vec3 petal_col = (wf_hue < 0.38)
				? vec3(0.95, 0.84, 0.30) // meadow buttercup
				: ((wf_hue < 0.72) ? vec3(0.95, 0.94, 0.86) : vec3(0.74, 0.62, 0.92)); // clover white / wild lavender
			turf_col = mix(turf_col, petal_col, wf_mask * 0.88);
		}
		top_albedo = mix(top_albedo, turf_col, grass_w * clamp(turf_speckle_strength, 0.0, 1.0));
	}

	// Sandy beach ripple grain & fine quartz speckle
	if (warm_sand > 0.01) {
		float ripple_crest = smoothstep(0.32, 0.78, top_h_c);
		vec3 sand_trough = top_albedo * vec3(0.84, 0.80, 0.75);
		vec3 sand_crest = top_albedo * vec3(1.10, 1.08, 1.02);
		vec3 sand_col = mix(sand_trough, sand_crest, ripple_crest);
		float quartz = smoothstep(0.82, 0.98, top_micro) * 0.09 * micro_fade;
		sand_col += vec3(quartz, quartz * 0.96, quartz * 0.88);
		top_albedo = mix(top_albedo, sand_col, warm_sand);
	}

	// Alpine crisp snow sastrugi cool shadow tint + view-dependent diamond sparkle
	float snow_sparkle_spec = 0.0;
	if (snow_w > 0.01) {
		vec3 snow_shadow = vec3(0.74, 0.83, 0.94);
		vec3 snow_lit = vec3(0.95, 0.97, 0.99);
		vec3 snow_col = mix(snow_shadow, snow_lit, smoothstep(0.22, 0.78, top_h_c));
		vec2 sp_cell = floor(v_world_pos.xz * 7.5);
		float sp_rnd = hash21(sp_cell + vec2(17.9, 63.4));
		vec3 to_cam = CAMERA_POSITION_WORLD - v_world_pos;
		vec3 view_dir_w = length(to_cam) > 1e-4 ? normalize(to_cam) : vec3(0.0, 1.0, 0.0);
		vec3 sun_n = length(sun_direction) > 1e-4 ? normalize(sun_direction) : vec3(0.0, 1.0, 0.0);
		vec3 half_v = normalize(view_dir_w + sun_n);
		float glint_align = pow(max(dot(top_world_n, half_v), 0.0), 10.0);
		float glint = smoothstep(0.91, 0.995, sp_rnd) * (0.35 + 0.65 * glint_align) * snow_sparkle_strength * clamp(daylight_factor, 0.0, 1.0) * micro_fade;
		snow_col = min(snow_col + vec3(glint * 0.42), vec3(1.0));
		snow_sparkle_spec = glint * snow_w;
		top_albedo = mix(top_albedo, snow_col, snow_w * 0.78);
	}

	// Exposed stone/canyon top micro-grain & weathered lichen
	if (rock_w > 0.01) {
		float rock_var = mix(0.86, 1.12, top_micro);
		top_albedo = mix(top_albedo, top_albedo * rock_var, rock_w * 0.75 * detail_fade);
	}

	// Apply subtle voxel-step edge chamfer & corner cavity darkening on top faces
	float edge_weight = detail_fade * mix(1.0, 0.35, is_horizon_ring);
	top_albedo *= mix(1.0, chamfer_shade, 0.65 * edge_weight);
	top_albedo *= mix(1.0, top_cavity_ao, 0.75 * edge_weight);
	top_albedo += (top_micro - 0.5) * 0.055 * micro_fade;

	// =========================================================================
	// 2. STEEP / VERTICAL CLIFF FACES (normal.y <= 0.65) — True Triplanar Strata
	// =========================================================================
	vec3 tri_w = pow(abs(wn), vec3(4.0));
	float horiz_sum = max(tri_w.x + tri_w.z, 0.0001);
	float wx_proj = tri_w.x / horiz_sum;
	float wz_proj = tri_w.z / horiz_sum;

	vec2 uv_x = vec2(v_world_pos.z, v_world_pos.y);
	vec2 uv_z = vec2(v_world_pos.x, v_world_pos.y);

	float st_x = 0.5;
	float cr_x = 0.0;
	float fi_x = 0.0;
	float id_x = 0.5;
	float h_cx = eval_cliff_strata_height(uv_x, basalt_w, canyon_w, eff_grid, st_x, cr_x, fi_x, id_x);

	float st_z = 0.5;
	float cr_z = 0.0;
	float fi_z = 0.0;
	float id_z = 0.5;
	float h_cz = eval_cliff_strata_height(uv_z, basalt_w, canyon_w, eff_grid, st_z, cr_z, fi_z, id_z);

	float strata_band = st_x * wx_proj + st_z * wz_proj;
	float crevice_mask = cr_x * wx_proj + cr_z * wz_proj;
	float fissure_mask = fi_x * wx_proj + fi_z * wz_proj;
	float block_id = id_x * wx_proj + id_z * wz_proj;

	vec3 cliff_world_n = wn;
	if (top_mask < 0.98 && detail_fade > 0.01) {
		float ceps = mix(0.045, 0.16, is_horizon_ring);
		float s0 = 0.0;
		float c0 = 0.0;
		float f0 = 0.0;
		float i0 = 0.0;
		// Perturb along dominant horizontal triplanar axis for clean crisp strata ledges
		if (wx_proj >= wz_proj) {
			float hx_u = eval_cliff_strata_height(uv_x + vec2(ceps, 0.0), basalt_w, canyon_w, eff_grid, s0, c0, f0, i0);
			float hx_v = eval_cliff_strata_height(uv_x + vec2(0.0, ceps), basalt_w, canyon_w, eff_grid, s0, c0, f0, i0);
			float du = (hx_u - h_cx) / ceps;
			float dv = (hx_v - h_cx) / ceps;
			float cbump = 0.068 * relief_strength * detail_fade * mix(1.0, 0.60, is_horizon_ring);
			cliff_world_n = normalize(wn - vec3(0.0, dv * cbump, du * cbump));
		} else {
			float hz_u = eval_cliff_strata_height(uv_z + vec2(ceps, 0.0), basalt_w, canyon_w, eff_grid, s0, c0, f0, i0);
			float hz_v = eval_cliff_strata_height(uv_z + vec2(0.0, ceps), basalt_w, canyon_w, eff_grid, s0, c0, f0, i0);
			float du = (hz_u - h_cz) / ceps;
			float dv = (hz_v - h_cz) / ceps;
			float cbump = 0.068 * relief_strength * detail_fade * mix(1.0, 0.60, is_horizon_ring);
			cliff_world_n = normalize(wn - vec3(du * cbump, dv * cbump, 0.0));
		}
	}

	// Stratified horizontal rock palette shifts (sandstone, shale, limestone, terracotta, basalt)
	vec3 strata_warm = mix(vec3(0.56, 0.49, 0.41), vec3(0.78, 0.43, 0.24), canyon_w);
	vec3 strata_cool = mix(vec3(0.36, 0.38, 0.40), vec3(0.18, 0.20, 0.24), basalt_w);
	vec3 strata_tint = mix(strata_cool, strata_warm, strata_band);
	vec3 cliff_albedo = mix(base_col, base_col * 0.52 + strata_tint * 0.56, clamp(0.45 + strata_contrast * 0.38, 0.0, 0.88));
	cliff_albedo *= mix(0.86, 1.12, block_id) * mix(0.92, 1.08, macro_a);

	// Recessed mortar / tectonic fracture crevices & vertical basalt fissures
	float eff_crevice = crevice_mask * clamp(strata_contrast, 0.0, 1.2) * detail_fade;
	float eff_fissure = fissure_mask * detail_fade;
	vec3 crevice_col = cliff_albedo * 0.34;
	vec3 fissure_col = vec3(0.07, 0.08, 0.10);
	cliff_albedo = mix(cliff_albedo, crevice_col, clamp(eff_crevice * 0.82, 0.0, 0.88));
	cliff_albedo = mix(cliff_albedo, fissure_col, clamp(eff_fissure * 0.72, 0.0, 0.82));

	// Hanging top-lip turf/moss overhang shadow along upper edge of stepped voxel risers
	float step_phase = fract(v_world_pos.y / max(eff_step, 0.5));
	float drip_noise = value_noise(vec2(v_world_pos.x * 2.2 + v_world_pos.z * 2.2, floor(v_world_pos.y)));
	float dist_below_lip = 1.0 - step_phase;
	float lip_turf_reach = 0.11 + drip_noise * 0.16;
	float is_vegetated_elev = smoothstep(1.8, 5.0, v_world_pos.y) * (1.0 - smoothstep(118.0, 148.0, v_world_pos.y)) * (1.0 - canyon_w * 0.75);
	float lip_fringe = (1.0 - smoothstep(0.0, lip_turf_reach, dist_below_lip)) * is_vegetated_elev * overhang_lip_shadow * detail_fade;
	float lip_shadow_band = smoothstep(lip_turf_reach * 0.45, lip_turf_reach + 0.06, dist_below_lip)
		* (1.0 - smoothstep(lip_turf_reach + 0.06, lip_turf_reach + 0.30, dist_below_lip))
		* overhang_lip_shadow * detail_fade;

	vec3 overhang_moss_col = mix(vec3(0.22, 0.37, 0.18), vec3(0.32, 0.48, 0.22), drip_noise);
	if (snow_w > 0.35) {
		overhang_moss_col = vec3(0.86, 0.91, 0.96);
		lip_fringe = (1.0 - smoothstep(0.0, 0.16 + drip_noise * 0.14, dist_below_lip)) * snow_w * overhang_lip_shadow * detail_fade;
	}
	cliff_albedo = mix(cliff_albedo, overhang_moss_col, clamp(lip_fringe * 0.85, 0.0, 0.88));
	cliff_albedo *= (1.0 - lip_shadow_band * 0.36);

	float cliff_ao = clamp(1.0 - eff_crevice * 0.44 - eff_fissure * 0.38 - lip_shadow_band * 0.28, 0.34, 1.0);

	// =========================================================================
	// 3. BLEND TOP & CLIFF + BIOME PBR ROUGHNESS + WET SHORELINE SHEEN
	// =========================================================================
	vec3 final_albedo = mix(cliff_albedo, top_albedo, top_mask);
	vec3 final_world_n = normalize(mix(cliff_world_n, top_world_n, top_mask));
	float final_ao = mix(cliff_ao, mix(1.0, top_cavity_ao, edge_weight), top_mask);

	// Biome-aware dry roughness
	float top_rough = mix(0.84, 0.93, grass_w);
	top_rough = mix(top_rough, 0.86, warm_sand);
	top_rough = mix(top_rough, 0.66, snow_w);
	float cliff_rough = mix(0.87, 0.78, basalt_w) + eff_crevice * 0.08;
	float final_rough = mix(cliff_rough, top_rough, top_mask);
	float final_spec = mix(0.42, 0.56, snow_w * top_mask) + snow_sparkle_spec * 0.35;
	float final_clearcoat = 0.0;
	float final_clearcoat_rough = 0.18;

	// Subtle wet-shoreline darkening, glossy specular sheen & clearcoat near sea level (y < 2.2m)
	float shore_band = 1.0 - smoothstep(wet_shore_height_m * 0.15, max(wet_shore_height_m, 0.25), v_world_pos.y);
	float tide_wave = 0.82 + 0.18 * value_noise(v_world_pos.xz * 0.45);
	float local_wet = clamp(max(shore_band * tide_wave, wetness_global * (0.45 + 0.55 * top_mask)), 0.0, 1.0);
	if (local_wet > 0.01) {
		final_albedo *= mix(1.0, 0.62, local_wet * 0.78);
		final_rough = mix(final_rough, 0.16, local_wet * 0.82);
		final_spec = mix(final_spec, 0.86, local_wet * 0.78);
		final_clearcoat = local_wet * 0.58;
		final_clearcoat_rough = mix(0.24, 0.06, local_wet);
	}

	// =========================================================================
	// 4. SOFT ATMOSPHERIC DISTANCE AERIAL PERSPECTIVE (Horizon Rings 1-3 Blend)
	// =========================================================================
	float haze_t = smoothstep(aerial_haze_start_m, max(aerial_haze_end_m, aerial_haze_start_m + 100.0), cam_dist);
	// Low valleys gather slightly richer mist; alpine peaks keep bold distant silhouettes
	float elev_clarity = 1.0 - smoothstep(45.0, 210.0, v_world_pos.y) * 0.32;
	float haze_max = aerial_haze_strength * mix(1.0, 0.82, is_horizon_ring);
	float haze_w = clamp(haze_t * haze_t * (3.0 - 2.0 * haze_t) * haze_max * elev_clarity, 0.0, 0.82);

	if (haze_w > 0.002) {
		float day = clamp(daylight_factor, 0.0, 1.0);
		vec3 cam_to_frag = v_world_pos - CAMERA_POSITION_WORLD;
		vec3 view_dir = length(cam_to_frag) > 1e-4 ? normalize(cam_to_frag) : vec3(0.0, 0.0, -1.0);
		vec3 sun_n = length(sun_direction) > 1e-4 ? normalize(sun_direction) : vec3(0.0, 1.0, 0.0);
		float sun_mie = pow(max(dot(view_dir, sun_n), 0.0), 4.0) * 0.35 * day;
		vec3 sky_col = mix(night_sky_color, horizon_sky_color, day);
		vec3 aerial_col = mix(sky_col, sun_haze_color, sun_mie);
		// Prevent night-time static bright haze baked into far horizon vertices from glowing
		vec3 night_grounded = final_albedo * mix(0.45, 1.0, day);
		final_albedo = mix(night_grounded, aerial_col, haze_w);
		final_rough = mix(final_rough, 0.94, haze_w * 0.65);
		final_spec = mix(final_spec, 0.25, haze_w * 0.65);
	}

	NORMAL = normalize((VIEW_MATRIX * vec4(final_world_n, 0.0)).xyz);
	ALBEDO = clamp(final_albedo, vec3(0.015), vec3(0.985));
	ROUGHNESS = clamp(final_rough + (top_micro - 0.5) * 0.05 * micro_fade, 0.06, 0.98);
	METALLIC = 0.0;
	SPECULAR = clamp(final_spec, 0.12, 0.96);
	AO = clamp(final_ao, 0.25, 1.0);
	AO_LIGHT_AFFECT = 0.58;
	CLEARCOAT = clamp(final_clearcoat, 0.0, 1.0);
	CLEARCOAT_ROUGHNESS = clamp(final_clearcoat_rough, 0.04, 1.0);
}

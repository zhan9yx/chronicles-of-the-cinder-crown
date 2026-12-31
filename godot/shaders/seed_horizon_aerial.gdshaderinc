// WP-050-O + WP-060-H: Unified Aerial-Perspective & Post-Lighting FOG Include (Astra Section 6.2)
//
// Shared contract matching `godot/shaders/seed_terrain_triplanar_pbr.gdshader` (WP-050-L):
//   - Exact 7 `aerial_*` uniforms ensure Ring 0 terrain and Horizon Rings 1-3 share ONE
//     identical atmospheric pass with ZERO double fog baking.
//   - Closed-form height-exponential transmittance integral over `[aerial_near_start_m, d]`:
//       T(d, h) = exp(-integral_{d0}^{d} beta0 * exp(-h(s) / H_a) ds)
//       L_out = T * L_lit + (1 - T) * L_air   (composited post-lighting via Godot 4 `FOG`)
//   - Denser low-altitude valley and coastal bay mist; high alpine peaks break cleanly above
//     low valley mist layers.
//   - Sun-direction forward Mie in-scattering and cool Rayleigh back-scattering.
//   - v0.6.0 (WP-060-H): Exact IEC sRGB->linear vertex-color conversion (`seed_srgb_to_linear`)
//     and linear post-lighting `FOG` output helper (`seed_eval_aerial_fog_output`) so aerial haze
//     is NEVER baked into `ALBEDO` before lighting.

// Ground-to-sun, published once per LightingFrame. No per-ring sun override.
global uniform vec3 seed_sun_dir;
#ifndef SEED_DISTANT_NATIVE
// Standalone optical fallback for legacy water and calibration scenes.
uniform bool aerial_fog_enabled = false;
uniform float aerial_beta0 : hint_range(0.0, 0.01) = 0.00042;
uniform float aerial_scale_height_m : hint_range(10.0, 4000.0) = 320.0;
uniform float aerial_near_start_m : hint_range(0.0, 2000.0) = 180.0;
uniform vec3 aerial_sun_dir = vec3(0.35, 0.80, 0.48);
uniform vec3 aerial_air_color : source_color = vec3(0.62, 0.74, 0.88);
uniform vec3 aerial_sun_inscatter_color : source_color = vec3(0.98, 0.86, 0.68);
#endif

// Exact IEC 61966-2-1 sRGB to linear RGB conversion for vertex colors and sRGB-authored palettes.
// Godot custom spatial shaders do NOT auto-linearize vertex `COLOR`, so converting once here
// prevents washed-out chalky stone, forest, and snow midtones.
vec3 seed_srgb_to_linear(vec3 srgb_col) {
	vec3 c = max(srgb_col, vec3(0.0));
	vec3 lo = c / 12.92;
	vec3 hi = pow((c + vec3(0.055)) / 1.055, vec3(2.4));
	return mix(lo, hi, step(vec3(0.04045), c));
}

// WP-070-Q: World-coordinate geological bedding-plane strata phase in [0.0, 1.0).
// Matches `orography.rs` (`0.028 * x + 0.018 * z + 5.5 * dip_noise - fault_offset`) so all
// 3 horizon rings share identical strata alignment with zero LOD shift and zero periodic striping.
float seed_strata_hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float seed_eval_world_strata_phase(vec3 world_pos, float fault_offset_m, float bed_thickness_m) {
	float t = clamp(bed_thickness_m, 1.5, 5.0);
	vec2 p = world_pos.xz * (1.0 / 340.0);
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = seed_strata_hash21(i);
	float b = seed_strata_hash21(i + vec2(1.0, 0.0));
	float c = seed_strata_hash21(i + vec2(0.0, 1.0));
	float d = seed_strata_hash21(i + vec2(1.0, 1.0));
	float dip_n = mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 2.0 - 1.0;
	float base_tilt = 0.028 * world_pos.x + 0.018 * world_pos.z + 5.5 * dip_n - fault_offset_m;
	return fract((world_pos.y - base_tilt) / t);
}

// Evaluates rock-strata step riser mask in [0, 1] from shared world-space strata phase
// (high along steep rock bench faces, zero on flat terrace shelves).
float seed_eval_strata_riser_mask(vec3 world_pos, float fault_offset_m, float bed_thickness_m) {
	float phase = seed_eval_world_strata_phase(world_pos, fault_offset_m, bed_thickness_m);
	return smoothstep(0.64, 0.90, phase) * (1.0 - smoothstep(0.95, 1.0, phase));
}

// V5-12: Continuous macro horizon depth-tier weight in [0.0, 3.0] mapping the 3 layered
// silhouette bands (Ring 1 near headlands 220..620 m, Ring 2 mid ranges & forest belts
// 620..1580 m, Ring 3 far cordillera 1580..4100 m) without baking fog into surface ALBEDO.
float seed_eval_horizon_depth_layer(float cam_dist_m) {
	float b1 = smoothstep(220.0, 620.0, cam_dist_m);
	float b2 = smoothstep(620.0, 1580.0, cam_dist_m);
	float b3 = smoothstep(1580.0, 4100.0, cam_dist_m);
	return clamp(b1 + b2 + b3, 0.0, 3.0);
}

// V5-12: Layered horizon surface-structure helper preserving geological strata bands,
// forest-belt tonal separation, and crisp ridge-crest silhouettes in linear space while
// leaving distance-only atmospheric scattering strictly to post-lighting FOG.
// `strata_weight` in [0, 1] attenuates sedimentary bedding risers/treads on non-sedimentary
// lithologies (e.g. volcanic basalt ridges) without altering forest/depth-plane separation.
vec3 seed_eval_horizon_strata_and_forest_separation_weighted(
	vec3 base_albedo,
	vec3 world_pos,
	vec3 world_normal,
	float forest_belt_mask,
	float fault_offset_m,
	float bed_thickness_m,
	float cam_dist_m,
	float strata_weight
) {
	vec3 n = (length(world_normal) > 1e-4) ? normalize(world_normal) : vec3(0.0, 1.0, 0.0);
	float steep_w = 1.0 - smoothstep(0.46, 0.84, n.y);
	float sw = clamp(strata_weight, 0.0, 1.0);

	// Distance-stabilized bedding strata contrast: stays crisp across 220..2600 m and
	// smoothly transitions into broad macro bed bands beyond 2600 m to prevent aliasing.
	float strata_dist_w = 1.0 - smoothstep(1850.0, 3800.0, cam_dist_m);
	float fine_phase = seed_eval_world_strata_phase(world_pos, fault_offset_m, bed_thickness_m);
	float fine_riser = seed_eval_strata_riser_mask(world_pos, fault_offset_m, bed_thickness_m);
	float macro_riser = seed_eval_strata_riser_mask(world_pos, fault_offset_m, clamp(bed_thickness_m * 1.65, 2.5, 5.0));
	float strata_riser = mix(macro_riser, fine_riser, strata_dist_w) * steep_w * sw;
	float strata_tread = smoothstep(0.08, 0.34, fine_phase) * (1.0 - smoothstep(0.46, 0.64, fine_phase)) * steep_w * strata_dist_w * sw;

	// Undercut bedding risers darken rock ledges; sunlit horizontal shelf treads lift cleanly.
	float strata_tone = mix(1.0, 0.72, strata_riser) * (1.0 + 0.08 * strata_tread);
	vec3 col = base_albedo * strata_tone;

	// Preserve forest-belt vs exposed-rock tonal separation on mid-distance slopes
	// (deep canopy value contrast against lighter bedrock strata and ridge crests).
	float veg_w = clamp(forest_belt_mask, 0.0, 1.0) * (1.0 - steep_w * 0.72);
	float alt_belt = smoothstep(42.0, 178.0, world_pos.y);
	vec3 forest_deep_tint = mix(vec3(0.88, 0.99, 0.85), vec3(0.78, 0.92, 0.88), alt_belt);
	col = mix(col, col * forest_deep_tint, veg_w * 0.48);

	// 3-plane surface-chroma depth separation (near warm crisp -> mid deep forest/strata ->
	// far cool slate ridge crests) using pure surface-normal modulation without fog washout.
	float depth_tier = seed_eval_horizon_depth_layer(cam_dist_m);
	float near_w = 1.0 - smoothstep(0.35, 1.15, depth_tier);
	float far_w = smoothstep(1.65, 2.75, depth_tier);
	vec3 plane_grade = mix(vec3(1.0), vec3(1.03, 1.01, 0.97), near_w * 0.65);
	plane_grade = mix(plane_grade, vec3(0.92, 0.96, 1.04), far_w * 0.55);
	col *= plane_grade;

	// Crisp ridge-crest shoulder separation between stacked mountain chains (pure geometry cue).
	float ridge_graze = pow(1.0 - clamp(n.y, 0.0, 1.0), 1.55) * smoothstep(95.0, 250.0, world_pos.y);
	col *= mix(1.0, 0.91, ridge_graze * 0.32 * (1.0 - far_w * 0.35));

	return clamp(col, vec3(0.010), vec3(0.98));
}

vec3 seed_eval_horizon_strata_and_forest_separation(
	vec3 base_albedo,
	vec3 world_pos,
	vec3 world_normal,
	float forest_belt_mask,
	float fault_offset_m,
	float bed_thickness_m,
	float cam_dist_m
) {
	return seed_eval_horizon_strata_and_forest_separation_weighted(
		base_albedo,
		world_pos,
		world_normal,
		forest_belt_mask,
		fault_offset_m,
		bed_thickness_m,
		cam_dist_m,
		1.0
	);
}

#ifndef SEED_DISTANT_NATIVE
// Analytical average exponential factor `(1 - exp(-u)) / u` with Taylor-safe small-|u| branch.
float seed_aerial_avg_exp_factor(float u) {
	if (abs(u) > 0.001) {
		return (1.0 - exp(-u)) / u;
	}
	float u2 = u * u;
	return 1.0 - 0.5 * u + u2 * 0.16666667 - (u2 * u) * 0.04166667;
}

// Compute exact height-exponential atmospheric transmittance `T(d, h)` from `cam_pos` to `frag_pos`
// starting at `aerial_near_start_m` (partitioning cleanly from Godot near VolumetricFog `[0, d0]`).
// Also outputs `out_valley_mist` in `[0, 1]` capturing low-altitude basin/valley mist strictly below
// mountain ridges so mid-distance ranges, forest belts, and volcanic flanks stay crisp with zero
// milky washout while distant layered ridgelines separate cleanly by atmospheric distance.
float seed_eval_aerial_transmittance(
	vec3 cam_pos,
	vec3 frag_pos,
	out float out_valley_mist
) {
	vec3 delta = frag_pos - cam_pos;
	float dist = length(delta);
	float d0 = max(aerial_near_start_m, 0.0);
	float d_eff = max(dist - d0, 0.0);
	if (d_eff <= 0.01 || aerial_beta0 <= 1e-7) {
		out_valley_mist = 0.0;
		return 1.0;
	}

	float h_scale = max(aerial_scale_height_m, 10.0);
	float start_t = clamp(d0 / max(dist, 0.001), 0.0, 1.0);
	float h0 = max(mix(cam_pos.y, frag_pos.y, start_t), -24.0);
	float h1 = max(frag_pos.y, -24.0);
	float dh = h1 - h0;

	// Primary Astra Section 6.2 exponential optical depth integral (bit-aligned with WP-050-L).
	float u_main = dh / h_scale;
	float avg_main = seed_aerial_avg_exp_factor(u_main);
	float tau_main = max(aerial_beta0 * d_eff * exp(-h0 / h_scale) * avg_main, 0.0);

	// Low-altitude intermontane valley & coastal basin mist sub-layer (`H_valley = 0.24 * H_a`):
	// Confined strictly to low valleys (`h1 < 210 m`) beyond `d0 + 280 m` so mid-distance
	// foothills, volcanic flanks, and layered ridgelines break cleanly above valley mist with
	// zero milky washout erasing mid-distance mountain structure.
	float h_valley = max(h_scale * 0.24, 16.0);
	float u_val = dh / h_valley;
	float avg_val = seed_aerial_avg_exp_factor(u_val);
	float valley_dist_ramp = smoothstep(d0 + 280.0, d0 + 1180.0, dist);
	float peak_breakout = 1.0 - smoothstep(85.0, 210.0, h1);
	float tau_valley = max(
		aerial_beta0 * 0.32 * valley_dist_ramp * peak_breakout * d_eff * exp(-max(h0, 0.0) / h_valley) * avg_val,
		0.0
	);

	out_valley_mist = clamp(1.0 - exp(-tau_valley * 1.35), 0.0, 1.0);
	return clamp(exp(-(tau_main + tau_valley)), 0.0, 1.0);
}

// Evaluate directional in-scattered air color combining:
//   - Sun forward scattering (Mie lobe + restrained warm aureole)
//   - Cool Rayleigh separation on anti-solar slopes and far layered ridgelines
//   - Clean distance-only atmospheric depth separation without flat milky brightening
vec3 seed_eval_aerial_air_color(
	vec3 view_dir,
	float frag_height_m,
	float valley_mist,
	float day,
	vec3 night_sky_col
) {
	vec3 sun_n = (length(seed_sun_dir) > 1e-4) ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);
	float cos_theta = dot(view_dir, sun_n);
	float fwd_cos = max(cos_theta, 0.0);
	float back_cos = max(-cos_theta, 0.0);

	// Forward Mie scattering (tight solar lobe + clean directional aureole)
	float mie_lobe = pow(fwd_cos, 5.5) * 0.38 + pow(fwd_cos, 2.0) * 0.10;
	float sun_low_boost = mix(1.20, 0.90, clamp(sun_n.y, 0.0, 1.0));
	float mie = clamp(mie_lobe * sun_low_boost * day, 0.0, 0.72);

	// Crisp cool Rayleigh tint separating stacked mid/far ridgelines against the sky
	float high_alt_t = smoothstep(160.0, 640.0, frag_height_m);
	vec3 rayleigh_cool = aerial_air_color * vec3(0.84, 0.94, 1.14);
	vec3 base_air = mix(aerial_air_color, rayleigh_cool, clamp(back_cos * 0.38 + high_alt_t * 0.30, 0.0, 0.62));

	// Low-valley mist stays softly translucent and chromatic (never flat whitewash)
	vec3 valley_air = mix(base_air, base_air * 1.02 + vec3(0.008, 0.012, 0.018), valley_mist * 0.45);
	vec3 air_day = mix(valley_air, aerial_sun_inscatter_color, mie);
	return mix(night_sky_col, air_day, clamp(day, 0.0, 1.0));
}

// Apply warm sunlit / cool shadow side-lighting and alpine grazing snow rim illumination
// so snow-capped ridges retain vivid sculpted silhouette contrast at 2-4.5 km distance.
vec3 seed_eval_alpine_snow_rim(
	vec3 surface_col,
	vec3 world_normal,
	vec3 view_dir,
	float frag_height_m,
	float snow_mask,
	float day
) {
	vec3 n = (length(world_normal) > 1e-4) ? normalize(world_normal) : vec3(0.0, 1.0, 0.0);
	vec3 sun_n = (length(seed_sun_dir) > 1e-4) ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);

	float ndl = dot(n, sun_n);
	float lit_t = smoothstep(-0.22, 0.68, ndl);
	float alt_alpine = smoothstep(145.0, 420.0, frag_height_m);

	// Warm sunlit snow face vs cool azure alpine shadow face
	vec3 warm_snow_tint = mix(vec3(1.03, 1.00, 0.95), aerial_sun_inscatter_color * 1.08, 0.32);
	vec3 cool_shadow_tint = vec3(0.68, 0.80, 0.98);
	vec3 side_tint = mix(cool_shadow_tint, warm_snow_tint, lit_t);

	// Grazing alpine snow rim light along ridge crests facing/skimming the sun
	float fresnel = pow(1.0 - max(dot(n, -view_dir), 0.0), 3.0);
	float sun_rim_align = clamp(dot(view_dir, sun_n) * 0.5 + 0.5, 0.0, 1.0);
	float rim_mask = fresnel * (0.35 + 0.65 * sun_rim_align) * clamp(snow_mask, 0.0, 1.0) * alt_alpine * clamp(day, 0.0, 1.0);
	vec3 rim_col = mix(vec3(0.84, 0.92, 1.0), aerial_sun_inscatter_color, 0.58) * 0.34;

	float tint_strength = clamp((0.28 + 0.52 * snow_mask) * (0.45 + 0.55 * alt_alpine) * day, 0.0, 0.85);
	vec3 sculpted = mix(surface_col, surface_col * side_tint, tint_strength);
	return clamp(sculpted + rim_col * rim_mask, vec3(0.015), vec3(1.0));
}

// All-in-one unified single-pass aerial perspective entry point for Horizon Rings 1-3 and Terrain:
//   C = T * C_surface + (1 - T) * C_air
// Strictly no-op when `aerial_fog_enabled == false`.
vec3 seed_apply_unified_aerial_perspective(
	vec3 surface_col,
	vec3 world_normal,
	vec3 cam_pos,
	vec3 frag_pos,
	float snow_mask,
	float day,
	vec3 night_sky_col,
	out float out_transmittance
) {
	if (!aerial_fog_enabled) {
		out_transmittance = 1.0;
		return surface_col;
	}

	vec3 delta = frag_pos - cam_pos;
	float dist = length(delta);
	vec3 view_dir = (dist > 1e-4) ? (delta / dist) : vec3(0.0, 0.0, -1.0);

	vec3 lit_surface = seed_eval_alpine_snow_rim(
		surface_col, world_normal, view_dir, frag_pos.y, snow_mask, day
	);

	float valley_mist = 0.0;
	float T = seed_eval_aerial_transmittance(cam_pos, frag_pos, valley_mist);
	out_transmittance = T;

	vec3 air_col = seed_eval_aerial_air_color(
		view_dir, frag_pos.y, valley_mist, day, night_sky_col
	);
	vec3 grounded_surf = lit_surface * mix(0.52, 1.0, clamp(day, 0.0, 1.0));
	return mix(air_col, grounded_surf, T);
}

// v0.6.0 (WP-060-H) Post-Lighting Linear Atmospheric Scattering Output for Godot 4 `FOG`.
// Evaluates Astra Section 6.2 height-exponential transmittance `T(d, h)` and linear HDR
// in-scattered air radiance `L_air`, returning `vec4(fog_rgb_linear, clamp(1.0 - T, 0.0, 1.0))`
// for direct assignment to Godot 4's built-in post-lighting `FOG` output:
//   L_out = T * L_lit + (1 - T) * L_air
// Strictly returns `vec4(0.0)` with `out_transmittance = 1.0` when `aerial_fog_enabled == false`.
vec4 seed_eval_aerial_fog_output(
	vec3 cam_pos,
	vec3 frag_pos,
	float day,
	vec3 night_sky_col,
	out float out_transmittance
) {
	if (!aerial_fog_enabled) {
		out_transmittance = 1.0;
		return vec4(0.0, 0.0, 0.0, 0.0);
	}

	vec3 delta = frag_pos - cam_pos;
	float dist = length(delta);
	vec3 view_dir = (dist > 1e-4) ? (delta / dist) : vec3(0.0, 0.0, -1.0);

	float valley_mist = 0.0;
	float T = seed_eval_aerial_transmittance(cam_pos, frag_pos, valley_mist);
	out_transmittance = T;

	vec3 fog_rgb_linear = max(
		seed_eval_aerial_air_color(view_dir, frag_pos.y, valley_mist, day, night_sky_col),
		vec3(0.0)
	);
	float fog_alpha = clamp(1.0 - T, 0.0, 1.0);
	return vec4(fog_rgb_linear, fog_alpha);
}
#endif

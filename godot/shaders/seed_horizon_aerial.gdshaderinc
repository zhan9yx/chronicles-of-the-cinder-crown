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
// Also outputs `out_valley_mist` in `[0, 1]` capturing denser coastal/valley low-altitude mist
// while high alpine summits break crisply above the mist ceiling.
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

	// Low-altitude valley & coastal mist sub-layer (`H_valley = 0.28 * H_a`):
	// Smoothly activates beyond `d0 + 240 m` so the Ring 0 / Ring 1 seam matches Ring 0 seamlessly,
	// thickens inside valleys/coastal bays (`h < 90 m`), and vanishes on high alpine peaks (`h > 260 m`).
	float h_valley = max(h_scale * 0.28, 18.0);
	float u_val = dh / h_valley;
	float avg_val = seed_aerial_avg_exp_factor(u_val);
	float valley_dist_ramp = smoothstep(d0 + 220.0, d0 + 960.0, dist);
	float peak_breakout = 1.0 - smoothstep(140.0, 320.0, h1);
	float tau_valley = max(
		aerial_beta0 * 0.48 * valley_dist_ramp * peak_breakout * d_eff * exp(-max(h0, 0.0) / h_valley) * avg_val,
		0.0
	);

	out_valley_mist = clamp(1.0 - exp(-tau_valley * 1.45), 0.0, 1.0);
	return clamp(exp(-(tau_main + tau_valley)), 0.0, 1.0);
}

// Evaluate directional in-scattered air color combining:
//   - Sun forward scattering (Mie lobe + broad aureole)
//   - Cool Rayleigh back-scattering when viewing away from the sun
//   - Subtle altitude clarity shift (high peaks sit in cooler, crisper upper sky air; valleys in softer mist)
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

	// Forward Mie scattering (tight solar lobe + warm atmospheric aureole)
	float mie_lobe = pow(fwd_cos, 5.0) * 0.42 + pow(fwd_cos, 1.8) * 0.12;
	float sun_low_boost = mix(1.22, 0.92, clamp(sun_n.y, 0.0, 1.0));
	float mie = clamp(mie_lobe * sun_low_boost * day, 0.0, 0.78);

	// Cool Rayleigh tint on anti-solar slopes and crisp high-altitude air
	float high_alt_t = smoothstep(180.0, 680.0, frag_height_m);
	vec3 rayleigh_cool = aerial_air_color * vec3(0.88, 0.96, 1.12);
	vec3 base_air = mix(aerial_air_color, rayleigh_cool, clamp(back_cos * 0.34 + high_alt_t * 0.24, 0.0, 0.55));

	// Low-valley / coastal mist softens slightly brighter and warmer-neutral near sea level
	vec3 valley_air = mix(base_air, base_air * 1.08 + vec3(0.03, 0.035, 0.04), valley_mist * 0.55);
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

// WP-060-G + M1-08: Regional Material Unity, Linear Color-Space, Distance AA & Post-Lighting FOG Include
//
// Shared across all 4 core Godot 4.7 Forward+ PBR shaders:
//   - seed_terrain_triplanar_pbr.gdshader
//   - capital_cobble_relief.gdshader
//   - voxel_atlas.gdshader
//   - seed_surface.gdshader
//
// Pairs cleanly with `seed_voxel_response.gdshaderinc` (M1-08 unified micro-voxel response)
// with zero uniform or symbol collisions.
//
// Key contracts:
//   1. Exact IEC 61966-2-1 srgb_to_linear() for ALL vertex colors & hardcoded sRGB palette literals.
//      (Uniforms marked `: source_color` are already linearized by Godot and must NOT be converted twice.)
//   2. Unified micro-roughness & specular calibration aligned with `res://data/regional_palette_v06.json`:
//      stone 0.58-0.78, wet stone 0.18-0.32, terracotta/slate roof 0.52-0.70,
//      foliage/grass 0.68-0.82, metal 0.25-0.42 (zero dead matte 0.94 clay).
//   3. Distance-filtered procedural anti-aliasing (fwidth + 60-180 m mip attenuation) so far brick,
//      cobble, and masonry seams never shimmer or alias.
//   4. World-space macro geological & architectural breakup (> 50 m wavelengths: 62 m / 145 m / 270 m).
//   5. Post-lighting linear HDR aerial fog helper driving Godot 4's built-in `FOG = vec4(rgb, alpha)`
//      so atmospheric scattering is NEVER baked into `ALBEDO` or shadowed by N dot L.
//   6. Single-pass contact AO modulation (`AO`, `AO_LIGHT_AFFECT ~ 0.24`) with zero double-darkening.
//   7. Zero uniform collisions with `seed_horizon_aerial.gdshaderinc` (WP-060-H safe).

// v0.6.0 Regional Style Preset & Material Calibration Uniforms
// 0 = A_nest_capital, 1 = B_aldermere_hybrid (default hero), 2 = C_emberfall_crisp
uniform int regional_style_preset : hint_range(0, 2) = 1;
uniform float regional_harmony_strength : hint_range(0.0, 1.0) = 0.35;
uniform float regional_macro_breakup_strength : hint_range(0.0, 1.0) = 0.55;
uniform float regional_aa_fade_start_m : hint_range(20.0, 160.0) = 60.0;
uniform float regional_aa_fade_end_m : hint_range(80.0, 400.0) = 180.0;
uniform float regional_aerial_radiance_scale : hint_range(0.1, 3.0) = 1.0;

// -----------------------------------------------------------------------------
// 1. Exact Color-Space Conversion (IEC 61966-2-1)
// -----------------------------------------------------------------------------
vec3 srgb_to_linear(vec3 c) {
	vec3 x = max(c, vec3(0.0));
	vec3 lo = x / 12.92;
	vec3 hi = pow((x + vec3(0.055)) / 1.055, vec3(2.4));
	return mix(lo, hi, step(vec3(0.04045), x));
}

vec3 linear_to_srgb(vec3 c) {
	vec3 x = max(c, vec3(0.0));
	vec3 lo = x * 12.92;
	vec3 hi = vec3(1.055) * pow(x, vec3(1.0 / 2.4)) - vec3(0.055);
	return mix(lo, hi, step(vec3(0.0031308), x));
}

float seed_linear_luma(vec3 lin_col) {
	return dot(max(lin_col, vec3(0.0)), vec3(0.2126, 0.7152, 0.0722));
}

vec3 srgb_vertex_to_linear(vec3 vcol_srgb, vec3 fallback_srgb) {
	vec3 src = (dot(vcol_srgb, vec3(1.0)) > 0.005) ? vcol_srgb : fallback_srgb;
	return srgb_to_linear(src);
}

// -----------------------------------------------------------------------------
// 2. Private-Prefixed Macro Noise Helpers (Zero Symbol Clashes)
// -----------------------------------------------------------------------------
float seed_reg_hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float seed_reg_noise2(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = seed_reg_hash21(i);
	float b = seed_reg_hash21(i + vec2(1.0, 0.0));
	float c = seed_reg_hash21(i + vec2(0.0, 1.0));
	float d = seed_reg_hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// The medium band stays in world space as fine voxel grain becomes subpixel.
// Its slanted projection gives vertical faces detail without height-only bands.
float seed_reg_terrain_landform(vec3 world_pos, vec3 world_normal, float cam_dist) {
	float cliff = 1.0 - smoothstep(0.32, 0.82, world_normal.y);
	vec2 p = vec2(
		dot(world_pos.xz, vec2(0.84, 0.54)),
		dot(world_pos.xz, vec2(-0.54, 0.84)) * (1.0 - 0.62 * cliff) + world_pos.y * 0.86 * cliff
	);
	vec2 fw = fwidth(p);
	float footprint = max(fw.x, fw.y);
	float gentle_fade = (1.0 - smoothstep(118.0, 238.0, cam_dist)) * (1.0 - smoothstep(1.65, 3.8, footprint));
	float fine_fade = (1.0 - smoothstep(52.0, 125.0, cam_dist)) * (1.0 - smoothstep(0.34, 1.20, footprint));
	float hummock_fade = (1.0 - smoothstep(26.0, 58.0, cam_dist)) * (1.0 - smoothstep(0.14, 0.45, footprint));
	float broad = seed_reg_noise2(p * 0.19 + vec2(11.4, 31.8)) - 0.5;
	float fractured = seed_reg_noise2(p * 0.63 + vec2(-7.4, 19.2) + vec2(broad * 0.56, -broad * 0.68)) - 0.5;
	float hummock = (hummock_fade > 0.005)
		? (seed_reg_noise2(p * 1.42 + vec2(19.7, -23.1) + vec2(-fractured * 0.45, fractured * 0.38)) - 0.5) * hummock_fade * 0.34
		: 0.0;
	return broad * gentle_fade * 0.76 + fractured * fine_fade * 0.52 + hummock;
}

vec3 seed_reg_relief_normal(vec3 position, vec3 normal, float height) {
	vec3 dx = dFdx(position);
	vec3 dy = dFdy(position);
	vec3 tangent_x = cross(dy, normal);
	vec3 tangent_y = cross(normal, dx);
	float det = dot(dx, tangent_x);
	vec3 grad = sign(det) * (dFdx(height) * tangent_x + dFdy(height) * tangent_y);
	return normalize(max(abs(det), 0.0000001) * normal - grad);
}

float seed_reg_fbm3(vec2 p) {
	float v = 0.0;
	float amp = 0.5;
	for (int i = 0; i < 3; i++) {
		v += amp * seed_reg_noise2(p);
		p = p * 2.03 + vec2(19.7, -11.3);
		amp *= 0.5;
	}
	return v;
}

// Multi-scale world-space geological & masonry breakup strictly > 50 m
// Wavelengths: ~62 m (0.0161/m), ~145 m (0.0069/m), ~270 m (0.0037/m).
// Returns linear tonal/chromatic multiplier centered near 1.0 so hills and long walls never tile.
vec3 seed_eval_macro_geological_breakup(vec2 world_xz, float world_y, float strength) {
	float s = clamp(strength, 0.0, 1.0);
	if (s <= 0.001) {
		return vec3(1.0);
	}
	vec2 warp = vec2(
		seed_reg_noise2(world_xz * 0.0042 + vec2(7.3, -15.1)) - 0.5,
		seed_reg_noise2(world_xz * 0.0042 + vec2(-23.4, 9.8)) - 0.5
	) * 18.0;
	vec2 wp = world_xz + warp;

	float band_62m = seed_reg_noise2(wp * 0.0161 + vec2(world_y * 0.006, -world_y * 0.004));
	float band_145m = seed_reg_noise2(wp * 0.0069 + vec2(41.2, -29.6));
	float band_270m = seed_reg_noise2(wp * 0.0037 + vec2(-13.8, 53.1));

	float tonal = band_62m * 0.44 + band_145m * 0.36 + band_270m * 0.20;
	float warm_cool = (band_145m - band_62m);

	float luma_mod = mix(0.84, 1.15, tonal);
	vec3 chroma_mod = vec3(
		1.0 + warm_cool * 0.075,
		1.0 + warm_cool * 0.025,
		1.0 - warm_cool * 0.085
	);
	return mix(vec3(1.0), chroma_mod * luma_mod, s);
}

// -----------------------------------------------------------------------------
// 3. Regional Style Presets (Bit-Aligned with res://data/regional_palette_v06.json)
// -----------------------------------------------------------------------------
vec3 seed_regional_stone_tint_linear(int preset) {
	if (preset == 0) {
		// A_nest_capital: warm ivory-cream limestone (#C5BBA8)
		return srgb_to_linear(vec3(0.773, 0.733, 0.659));
	}
	if (preset == 2) {
		// C_emberfall_crisp: crisp golden stonework (#C6AE82)
		return srgb_to_linear(vec3(0.776, 0.682, 0.510));
	}
	// B_aldermere_hybrid (default hero): warm sunlit limestone (#B8AE9B)
	return srgb_to_linear(vec3(0.722, 0.682, 0.608));
}

vec3 seed_regional_paving_tint_linear(int preset) {
	if (preset == 0) {
		// A_nest_capital (#857C6E)
		return srgb_to_linear(vec3(0.522, 0.486, 0.431));
	}
	if (preset == 2) {
		// C_emberfall_crisp (#82745E)
		return srgb_to_linear(vec3(0.510, 0.455, 0.369));
	}
	// B_aldermere_hybrid (#787166)
	return srgb_to_linear(vec3(0.471, 0.443, 0.400));
}

vec3 seed_regional_foliage_tint_linear(int preset) {
	if (preset == 0) {
		// A_nest_capital: muted sage hillside (#5E6E47)
		return srgb_to_linear(vec3(0.369, 0.431, 0.278));
	}
	if (preset == 2) {
		// C_emberfall_crisp: crisp highland olive-emerald (#4E6A36)
		return srgb_to_linear(vec3(0.306, 0.416, 0.212));
	}
	// B_aldermere_hybrid: cohesive pine/olive coastal foliage (#526839)
	return srgb_to_linear(vec3(0.322, 0.408, 0.224));
}

vec3 seed_regional_cliff_tint_linear(int preset) {
	if (preset == 0) {
		// A_nest_capital: sunlit buff limestone cliff (#887F71)
		return srgb_to_linear(vec3(0.533, 0.498, 0.443));
	}
	if (preset == 2) {
		// C_emberfall_crisp: warm golden-granite escarpment (#817665)
		return srgb_to_linear(vec3(0.506, 0.463, 0.396));
	}
	// B_aldermere_hybrid: dark stratified basalt/granite coastal cliff (#6B6F73)
	return srgb_to_linear(vec3(0.420, 0.435, 0.451));
}

vec3 seed_regional_roof_accent_linear(int preset) {
	if (preset == 0) {
		// A_nest_capital: warm terracotta roof sea (#B35935)
		return srgb_to_linear(vec3(0.702, 0.349, 0.208));
	}
	if (preset == 2) {
		// C_emberfall_crisp: crisp cerulean civic roof (#2D6D9E)
		return srgb_to_linear(vec3(0.176, 0.427, 0.620));
	}
	// B_aldermere_hybrid: deep slate-blue upper spires (#3E5470)
	return srgb_to_linear(vec3(0.243, 0.329, 0.439));
}

// Gentle value-hierarchy & color-temperature cohesion in linear space:
// Compresses extreme clipped white walls (> 0.54-0.58 linear, ~0.78 sRGB) without crushing midtones,
// and harmonizes GLB buildings, cobblestone plazas, retaining walls, and terrain into one painted world.
vec3 seed_regional_apply_value_harmony(vec3 lin_albedo, int preset, float strength) {
	float s = clamp(strength, 0.0, 1.0);
	if (s <= 0.001) {
		return max(lin_albedo, vec3(0.0));
	}
	vec3 col = max(lin_albedo, vec3(0.0));

	float knee = (preset == 0) ? 0.56 : ((preset == 2) ? 0.58 : 0.54);
	float sat_scale = (preset == 0) ? 0.96 : ((preset == 2) ? 1.08 : 1.00);
	vec3 warm_bal = (preset == 0)
		? vec3(1.03, 0.99, 0.91)
		: ((preset == 2) ? vec3(1.06, 0.99, 0.87) : vec3(1.02, 0.99, 0.93));

	float luma = seed_linear_luma(col);
	if (luma > knee) {
		float excess = luma - knee;
		float compressed_luma = knee + excess / (1.0 + excess * 2.2);
		col *= compressed_luma / max(luma, 1e-5);
		luma = compressed_luma;
	}

	vec3 sat_col = mix(vec3(luma), col, mix(1.0, sat_scale, s));
	vec3 harmonized = sat_col * mix(vec3(1.0), warm_bal, s * 0.55);
	return clamp(harmonized, vec3(0.004), vec3(0.95));
}

// Exposure-aware regional value harmony (M1-08):
// Keeps sunlit limestone/plaster from chalking under bright noon exposure (> 1.0) while
// protecting midtone/shadow separation under overcast, rain, dusk, and night lighting (< 0.8).
vec3 seed_regional_exposure_albedo_guard(vec3 lin_albedo, float exposure, int preset, float strength) {
	vec3 harmonized = seed_regional_apply_value_harmony(lin_albedo, preset, strength);
	float exp_f = clamp(exposure, 0.15, 2.5);
	float bright_t = smoothstep(1.05, 1.55, exp_f);
	float dim_t = 1.0 - smoothstep(0.25, 0.85, exp_f);
	float luma = seed_linear_luma(harmonized);
	if (bright_t > 0.001 && luma > 0.46) {
		float excess = luma - 0.46;
		float capped = 0.46 + excess / (1.0 + excess * 1.4 * bright_t);
		harmonized *= capped / max(luma, 1e-5);
	}
	if (dim_t > 0.001) {
		// Gentle toe lift prevents dark timber/basalt from crushing flat at dusk/night
		harmonized = max(harmonized, vec3(0.008 * dim_t));
	}
	return clamp(harmonized, vec3(0.004), vec3(0.95));
}

// -----------------------------------------------------------------------------
// 4. Distance-Filtered Procedural Anti-Aliasing (fwidth + 60-180 m Attenuation)
// -----------------------------------------------------------------------------
float seed_eval_procedural_aa_from_fw(vec2 cell_fw, float cam_dist_m) {
	float max_fw = max(max(cell_fw.x, cell_fw.y), 1e-5);
	float px_per_cell = 1.0 / max_fw;
	float nyquist_w = smoothstep(1.5, 6.0, px_per_cell);
	float d_start = max(regional_aa_fade_start_m, 10.0);
	float d_end = max(regional_aa_fade_end_m, d_start + 10.0);
	float dist_w = 1.0 - smoothstep(d_start, d_end, cam_dist_m);
	return clamp(nyquist_w * dist_w, 0.0, 1.0);
}

float seed_eval_procedural_aa_weight(vec2 scaled_uv, float cam_dist_m) {
	vec2 fw = max(fwidth(scaled_uv), vec2(1e-5));
	return seed_eval_procedural_aa_from_fw(fw, cam_dist_m);
}

// Derivative-filtered procedural mortar/joint edge mask that smoothly blurs as frequency hits Nyquist.
float seed_eval_aa_seam_mask(float min_edge, float seam_w, float cell_fw_max, float aa_weight) {
	float filter_w = max(seam_w * 0.55, cell_fw_max * 0.85);
	float raw_seam = 1.0 - smoothstep(max(seam_w - filter_w, 0.001), seam_w + filter_w, min_edge);
	return raw_seam * aa_weight;
}

// -----------------------------------------------------------------------------
// 5. Retaining Wall & Plaza Weathering (Ground/Waterline Moisture, Soot, Moss)
// -----------------------------------------------------------------------------
void seed_eval_wall_weathering(
	vec2 wall_uv,
	float world_y,
	float waterline_y,
	float moss_strength,
	out float out_moisture,
	out float out_soot_streak,
	out float out_moss_climb
) {
	// Waterline / low-ground damp capillary band
	float above_water = max(world_y - waterline_y, 0.0);
	float tide_capillary = 1.0 - smoothstep(0.0, 2.8, above_water);
	// Periodic terrace-tier ground-splash / damp base band (every ~12-18 m elevation terrace plinth)
	float tier_local_y = mod(max(world_y, 0.0), 14.0);
	float base_splash = (1.0 - smoothstep(0.0, 2.2, tier_local_y)) * 0.58;
	float damp_patch = seed_reg_fbm3(wall_uv * 0.09 + vec2(4.1, -7.3));
	out_moisture = clamp(max(tide_capillary, base_splash) * (0.62 + 0.55 * damp_patch), 0.0, 1.0);

	// Vertical rain-runoff & hearth soot streaks below parapets and weep holes
	float streak_col = seed_reg_noise2(vec2(wall_uv.x * 0.72, wall_uv.y * 0.045));
	float fine_drip = seed_reg_noise2(vec2(wall_uv.x * 2.85 + 11.4, wall_uv.y * 0.08));
	float drip_mask = smoothstep(0.56, 0.88, streak_col) * (0.45 + 0.55 * smoothstep(0.42, 0.80, fine_drip));
	float height_stain = 0.45 + 0.55 * smoothstep(0.25, 0.85, seed_reg_noise2(vec2(wall_uv.x * 0.05, wall_uv.y * 0.14)));
	out_soot_streak = clamp(drip_mask * height_stain, 0.0, 1.0);

	// Climbing damp moss concentrated near lower courses & damp crevices
	float moss_n = seed_reg_fbm3(wall_uv * 0.22 + vec2(-13.7, 5.2));
	float moss_low = max(tide_capillary * 0.95, base_splash * 1.15);
	out_moss_climb = clamp(smoothstep(0.38, 0.78, moss_n) * (0.28 + 0.72 * moss_low) * clamp(moss_strength, 0.0, 1.5), 0.0, 1.0);
}

// -----------------------------------------------------------------------------
// 6. Unified Micro-Roughness & Specular Calibration (No Dead 0.94 Clay)
// -----------------------------------------------------------------------------
vec2 seed_calibrate_stone_pbr(float base_rough, float micro_var, float wet_01) {
	float dry_r = clamp(base_rough + (micro_var - 0.5) * 0.10, 0.58, 0.78);
	float wet_r = clamp(mix(0.32, 0.18, clamp(wet_01, 0.0, 1.0)), 0.18, 0.32);
	float r = mix(dry_r, wet_r, clamp(wet_01, 0.0, 1.0));
	float spec = mix(0.48, 0.82, clamp(wet_01, 0.0, 1.0));
	return vec2(r, spec);
}

vec2 seed_calibrate_roof_pbr(float base_rough, float micro_var, float wet_01) {
	float dry_r = clamp(base_rough + (micro_var - 0.5) * 0.08, 0.52, 0.70);
	float r = mix(dry_r, 0.22, clamp(wet_01, 0.0, 1.0));
	float spec = mix(0.56, 0.84, clamp(wet_01, 0.0, 1.0));
	return vec2(r, spec);
}

vec2 seed_calibrate_foliage_pbr(float base_rough, float micro_var, float wet_01) {
	float dry_r = clamp(base_rough + (micro_var - 0.5) * 0.08, 0.68, 0.82);
	float r = mix(dry_r, 0.30, clamp(wet_01, 0.0, 1.0) * 0.85);
	float spec = mix(0.36, 0.66, clamp(wet_01, 0.0, 1.0));
	return vec2(r, spec);
}

vec2 seed_calibrate_metal_pbr(float base_rough, float micro_var) {
	float r = clamp(base_rough + (micro_var - 0.5) * 0.06, 0.25, 0.42);
	return vec2(r, 0.68);
}

// Unified PBR roughness/specular table for semantic material IDs 1..32
// Shared identically between voxel_atlas.gdshader and seed_surface.gdshader.
vec2 seed_calibrate_semantic_pbr(int semantic_mat_id, float in_rough, float in_spec, float in_metal) {
	float r = in_rough;
	float s = in_spec;
	if (semantic_mat_id == 2 || semantic_mat_id == 3) {
		// stone (2) / ashlar (3): calibrated mineral masonry 0.58-0.78 (no dead 0.94 clay)
		r = clamp(mix(r, 0.68, 0.55), 0.58, 0.78);
		s = 0.48;
	} else if (semantic_mat_id == 4) {
		// plaster (4): painted sunlit lime stucco 0.64-0.78
		r = clamp(mix(r, 0.71, 0.55), 0.64, 0.78);
		s = 0.42;
	} else if (semantic_mat_id == 5 || semantic_mat_id == 28) {
		// timber (5) / endgrain (28): dressed warm wood 0.60-0.76; preserve authored lacquer/polish gloss < 0.42
		float gloss_t = 1.0 - smoothstep(0.32, 0.42, in_rough);
		float matte_r = clamp(mix(r, 0.68, 0.50), 0.60, 0.76);
		r = mix(matte_r, clamp(in_rough, 0.12, 0.42), gloss_t);
		s = mix(0.45, 0.66, gloss_t);
	} else if (semantic_mat_id == 6) {
		// tile (6): terracotta / slate roof tile 0.52-0.70 with subtle sheen
		r = clamp(mix(r, 0.60, 0.55), 0.52, 0.70);
		s = 0.56;
	} else if (semantic_mat_id == 22 || semantic_mat_id == 23 || semantic_mat_id == 24) {
		// foliage (22) / soil (23) / sand (24): organic diffuse 0.68-0.82
		r = clamp(mix(r, 0.75, 0.50), 0.68, 0.82);
		s = 0.36;
	} else if (semantic_mat_id == 26) {
		// snow (26): crisp snowpack 0.48-0.66
		r = clamp(mix(r, 0.58, 0.50), 0.48, 0.66);
		s = 0.58;
	} else if (semantic_mat_id == 7 || semantic_mat_id == 12 || semantic_mat_id == 14 || semantic_mat_id == 15) {
		// thatch / fabric / rug / fur / feather: matte tactile organic weave 0.70-0.90
		r = clamp(mix(r, 0.80, 0.45), 0.70, 0.90);
		s = 0.34;
	} else if (semantic_mat_id == 8 || semantic_mat_id == 9 || semantic_mat_id == 11) {
		// metal / forged_metal / iron: 0.25-0.42
		r = clamp(r, 0.25, 0.42);
		s = 0.68;
	} else if (semantic_mat_id == 10) {
		// brass / gold trim: 0.25-0.38
		r = clamp(r, 0.25, 0.38);
		s = 0.72;
	} else if (semantic_mat_id == 13) {
		// silk: soft satin sheen
		r = clamp(r, 0.38, 0.54);
		s = 0.56;
	} else if (semantic_mat_id == 16) {
		// scale: chitin/keratin
		r = clamp(r, 0.42, 0.60);
		s = 0.58;
	} else if (semantic_mat_id == 17 || semantic_mat_id == 25) {
		// glass / ice
		r = clamp(r, 0.08, 0.22);
		s = 0.82;
	} else if (semantic_mat_id == 18) {
		// emissive_rune
		r = clamp(r, 0.32, 0.54);
		s = 0.58;
	} else if (semantic_mat_id == 19 || semantic_mat_id == 20) {
		// water / oil
		r = clamp(r, 0.06, 0.18);
		s = 0.86;
	} else if (semantic_mat_id == 21) {
		// magma
		r = 0.45;
		s = 0.50;
	} else if (semantic_mat_id == 27) {
		// glaze: glazed ceramic/terracotta sheen
		r = clamp(min(r, 0.36), 0.22, 0.40);
		s = 0.76;
	} else if (semantic_mat_id == 29) {
		// matte_voxel fallback: natural mineral 0.60-0.78; preserve authored polished prop gloss < 0.42
		float gloss_t = 1.0 - smoothstep(0.32, 0.42, in_rough);
		float matte_r = clamp(mix(r, 0.70, 0.50), 0.60, 0.78);
		r = mix(matte_r, clamp(in_rough, 0.14, 0.42), gloss_t);
		s = mix(0.44, 0.64, gloss_t);
	} else if (semantic_mat_id == 33) {
		// eye_luminous (33): Style-B crisp luminous visor 0.10-0.24
		r = clamp(r, 0.10, 0.24);
		s = 0.86;
	} else if (in_metal > 0.5) {
		r = clamp(r, 0.25, 0.42);
		s = 0.68;
	}
	return vec2(r, s);
}

// Unified semantic metallic calibration (coherent with seed_voxel_response.gdshaderinc).
float seed_calibrate_semantic_metallic(int semantic_mat_id, float in_metal) {
	if (semantic_mat_id == 8 || semantic_mat_id == 9 || semantic_mat_id == 11) {
		return clamp(max(in_metal, 0.80), 0.75, 0.92);
	}
	if (semantic_mat_id == 10) {
		return clamp(max(in_metal, 0.88), 0.82, 0.95);
	}
	if (semantic_mat_id == 27) {
		return clamp(in_metal, 0.0, 0.08);
	}
	if (
		semantic_mat_id == 2 || semantic_mat_id == 3 || semantic_mat_id == 4 ||
		semantic_mat_id == 5 || semantic_mat_id == 6 || semantic_mat_id == 7 ||
		semantic_mat_id == 12 || semantic_mat_id == 14 || semantic_mat_id == 15 ||
		semantic_mat_id == 22 || semantic_mat_id == 23 || semantic_mat_id == 24 ||
		semantic_mat_id == 26 || semantic_mat_id == 28 || semantic_mat_id == 29 ||
		semantic_mat_id == 31 || semantic_mat_id == 32 || semantic_mat_id == 33
	) {
		return 0.0;
	}
	return clamp(in_metal, 0.0, 1.0);
}

// -----------------------------------------------------------------------------
// 7. Single-Pass Contact AO Modulation (ZERO Double-Darkening)
// -----------------------------------------------------------------------------
// Returns vec2(ao_output, ao_light_affect). Never multiply AO into ALBEDO!
vec2 seed_calibrate_single_pass_ao(float baked_ao, float proc_ao, float strength) {
	float w = clamp(strength, 0.0, 1.0);
	float combined = clamp(min(baked_ao, proc_ao) * 0.70 + (baked_ao * proc_ao) * 0.30, 0.22, 1.0);
	float ao_val = mix(1.0, combined, w);
	float ao_light_affect = clamp(0.24 * w, 0.0, 0.24);
	return vec2(ao_val, ao_light_affect);
}

// -----------------------------------------------------------------------------
// 8. Post-Lighting Linear HDR Aerial Perspective (`FOG = vec4(rgb, 1 - T)`)
// -----------------------------------------------------------------------------
float seed_regional_avg_exp_factor(float u) {
	if (abs(u) > 0.001) {
		return (1.0 - exp(-u)) / u;
	}
	float u2 = u * u;
	return 1.0 - 0.5 * u + u2 * 0.16666667 - (u2 * u) * 0.04166667;
}

float seed_regional_aerial_transmittance(
	vec3 cam_pos,
	vec3 frag_pos,
	float beta0,
	float scale_height_m,
	float near_start_m
) {
	vec3 delta = frag_pos - cam_pos;
	float dist = length(delta);
	float d0 = max(near_start_m, 0.0);
	float d_eff = max(dist - d0, 0.0);
	if (d_eff <= 0.01 || beta0 <= 1e-7) {
		return 1.0;
	}
	float h_scale = max(scale_height_m, 10.0);
	float start_t = clamp(d0 / max(dist, 0.001), 0.0, 1.0);
	float h0 = max(mix(cam_pos.y, frag_pos.y, start_t), -24.0);
	float h1 = max(frag_pos.y, -24.0);
	float u = (h1 - h0) / h_scale;
	float avg_exp = seed_regional_avg_exp_factor(u);
	float optical_depth = max(beta0 * d_eff * exp(-h0 / h_scale) * avg_exp, 0.0);
	return clamp(exp(-optical_depth), 0.0, 1.0);
}

// Evaluates linear HDR atmospheric scattering for Godot 4's built-in `FOG` fragment output:
//   FOG = vec4(aerial_color_linear, 1.0 - transmittance)
// Strictly post-lighting so distant mountains, walls, and roofs converge cleanly to sky radiance
// without N dot L or shadow maps darkening the air column.
vec4 seed_eval_post_lighting_aerial_fog(
	vec3 cam_pos,
	vec3 frag_pos,
	bool unified_enabled,
	float beta0,
	float scale_height_m,
	float near_start_m,
	vec3 aerial_sun_dir_in,
	vec3 aerial_air_col_lin,
	vec3 aerial_inscatter_col_lin,
	float legacy_start_m,
	float legacy_end_m,
	float legacy_strength,
	vec3 legacy_sky_col_lin,
	vec3 legacy_night_col_lin,
	vec3 legacy_sun_col_lin,
	vec3 legacy_sun_dir_in,
	float daylight_01,
	float is_horizon_01,
	out float out_transmittance
) {
	float day = clamp(daylight_01, 0.0, 1.0);
	vec3 delta = frag_pos - cam_pos;
	float dist = length(delta);
	vec3 view_dir = (dist > 1e-4) ? (delta / dist) : vec3(0.0, 0.0, -1.0);

	if (unified_enabled) {
		float T = seed_regional_aerial_transmittance(cam_pos, frag_pos, beta0, scale_height_m, near_start_m);
		out_transmittance = T;
		float fog_alpha = clamp(1.0 - T, 0.0, 1.0);
		if (fog_alpha <= 0.0005) {
			return vec4(0.0);
		}
		vec3 sun_n = (length(aerial_sun_dir_in) > 1e-4) ? normalize(aerial_sun_dir_in) : vec3(0.0, 1.0, 0.0);
		float cos_theta = dot(view_dir, sun_n);
		float fwd_cos = max(cos_theta, 0.0);
		float back_cos = max(-cos_theta, 0.0);
		float mie = clamp((pow(fwd_cos, 5.0) * 0.42 + pow(fwd_cos, 1.8) * 0.10) * day, 0.0, 0.72);
		vec3 rayleigh_cool = aerial_air_col_lin * vec3(0.88, 0.96, 1.12);
		vec3 base_air = mix(aerial_air_col_lin, rayleigh_cool, clamp(back_cos * 0.30, 0.0, 0.38));
		vec3 air_day = mix(base_air, aerial_inscatter_col_lin, mie);
		vec3 air_lin = mix(legacy_night_col_lin, air_day, day) * regional_aerial_radiance_scale;
		return vec4(max(air_lin, vec3(0.0)), fog_alpha);
	}

	// Legacy v0.4 distance haze (also routed strictly to post-lighting FOG, NEVER baked into ALBEDO)
	if (legacy_strength <= 0.001) {
		out_transmittance = 1.0;
		return vec4(0.0);
	}
	float haze_t = smoothstep(legacy_start_m, max(legacy_end_m, legacy_start_m + 100.0), dist);
	float elev_clarity = 1.0 - smoothstep(45.0, 210.0, frag_pos.y) * 0.32;
	float haze_max = legacy_strength * mix(1.0, 0.82, clamp(is_horizon_01, 0.0, 1.0));
	float haze_w = clamp(haze_t * haze_t * (3.0 - 2.0 * haze_t) * haze_max * elev_clarity, 0.0, 0.82);
	out_transmittance = 1.0 - haze_w;
	if (haze_w <= 0.002) {
		return vec4(0.0);
	}
	vec3 sun_n = (length(legacy_sun_dir_in) > 1e-4) ? normalize(legacy_sun_dir_in) : vec3(0.0, 1.0, 0.0);
	float sun_mie = pow(max(dot(view_dir, sun_n), 0.0), 4.0) * 0.35 * day;
	vec3 sky_col = mix(legacy_night_col_lin, legacy_sky_col_lin, day);
	vec3 aerial_col = mix(sky_col, legacy_sun_col_lin, sun_mie) * regional_aerial_radiance_scale;
	return vec4(max(aerial_col, vec3(0.0)), haze_w);
}

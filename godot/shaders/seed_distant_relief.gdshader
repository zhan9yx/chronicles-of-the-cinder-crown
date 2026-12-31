shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

#define SEED_DISTANT_NATIVE
#include "res://shaders/seed_horizon_aerial.gdshaderinc"

// 7-Family Geological Stratified Distant Horizon Shader (M2-04).
// - Quantized 2-4m horizontal/tilted basalt & sedimentary strata bands on steep slopes (n.y < 0.78).
// - Distinct geological altitude/slope/lithology material belts:
//   Volcanic (charcoal stepped basalt + rust-red scoria + pale ash, never snow-whitewashed),
//   Erosion/Mesa (warm layered sandstone), Karst/Hydrothermal (pale limestone & travertine),
//   Glacial/Impact (frost-blue bedrock, breccia scree & leeward snowdrifts), Coastal cliffs,
//   and rich multi-tone conifer/broadleaf woodland canopy breakup (~30% foothill meadows).
// - Exposure-stable single-pass AO (AO_LIGHT_AFFECT <= 0.24) and weather-driven aerial response
//   holding up across bright noon sun, overcast, rain, dusk, and night.

// An absent Ring 0 tile must reveal the mountain mesh, including after a warp.
uniform sampler2D near_residency : filter_nearest, repeat_disable;
uniform vec2 near_tile_origin = vec2(0.0, 0.0);
uniform float near_tile_size_m = 32.0;
uniform float alpine_snowline_m : hint_range(80.0, 380.0) = 260.0;
uniform float crag_normal_strength : hint_range(0.0, 1.2) = 0.68;
uniform float strata_contrast : hint_range(0.0, 1.5) = 0.94;
uniform float strata_band_m : hint_range(2.0, 4.0) = 3.0;
uniform float ao_light_affect : hint_range(0.0, 0.24) = 0.22;

// Weather and time-of-day response (noon sun, overcast, rain, dusk, night).
// weather_aerial_strength defaults to 0.0 so WorldEnvironment native fog stays single-pass;
// weather presets may modulate post-lighting FOG clarity/mist without double-baking ALBEDO.
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform float weather_overcast : hint_range(0.0, 1.0) = 0.0;
uniform float weather_rain_wetness : hint_range(0.0, 1.0) = 0.0;
uniform float weather_aerial_clarity : hint_range(0.0, 1.0) = 1.0;
uniform float weather_aerial_strength : hint_range(0.0, 0.65) = 0.0;
uniform vec3 weather_air_tint : source_color = vec3(0.62, 0.74, 0.88);
uniform vec3 weather_sun_tint : source_color = vec3(0.98, 0.86, 0.68);
uniform vec3 night_air_tint : source_color = vec3(0.045, 0.068, 0.125);

varying vec3 world_p;
varying vec3 world_n;
varying vec4 v_col;
varying vec4 v_custom0;
varying vec4 v_custom1;

float field(vec2 p) {
	vec2 i = floor(p);
	vec2 t = fract(p);
	t = t * t * (3.0 - 2.0 * t);
	return mix(
		mix(seed_strata_hash21(i), seed_strata_hash21(i + vec2(1.0, 0.0)), t.x),
		mix(seed_strata_hash21(i + vec2(0.0, 1.0)), seed_strata_hash21(i + vec2(1.0, 1.0)), t.x),
		t.y
	);
}

float lith_weight(float lith_f, float target_id) {
	return 1.0 - smoothstep(0.18, 0.62, abs(lith_f - target_id));
}

void vertex() {
	world_p = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	world_n = normalize(MODEL_NORMAL_MATRIX * NORMAL);
	v_col = COLOR;
	v_custom0 = CUSTOM0;
	v_custom1 = CUSTOM1;
}

void fragment() {
	ivec2 tile = ivec2(floor(world_p.xz / near_tile_size_m) - near_tile_origin);
	ivec2 bounds = textureSize(near_residency, 0);
	if (all(greaterThanEqual(tile, ivec2(0))) && all(lessThan(tile, bounds))) {
		if (texelFetch(near_residency, tile, 0).r > 0.5) {
			discard;
		}
	}

	vec3 geom_n = normalize(world_n);
	vec3 raw_srgb = v_col.rgb;
	if (dot(raw_srgb, vec3(1.0)) < 0.005) {
		raw_srgb = vec3(0.36, 0.42, 0.34);
	}
	vec3 soil_lin = seed_srgb_to_linear(raw_srgb);

	// Decode authoritative geological lithology from CUSTOM0/CUSTOM1 when present,
	// with deterministic vertex-color fallback for legacy meshes.
	float has_sem = step(
		0.01,
		dot(v_custom1, vec4(1.0)) + v_custom0.x + v_custom0.y + v_custom0.z + v_custom0.w
	);
	float lith_f = clamp(v_custom0.x * 7.0, 0.0, 7.0);
	float vert_wet = clamp(v_custom0.y, 0.0, 1.0);

	float w_limestone = lith_weight(lith_f, 0.0) * has_sem;
	float w_basalt = lith_weight(lith_f, 1.0) * has_sem;
	float w_granite = lith_weight(lith_f, 2.0) * has_sem;
	float w_shale = lith_weight(lith_f, 3.0) * has_sem;
	float w_sandstone = lith_weight(lith_f, 4.0) * has_sem;
	float w_alluvium = lith_weight(lith_f, 5.0) * has_sem;
	float w_scree = lith_weight(lith_f, 6.0) * has_sem;
	float w_coastal = lith_weight(lith_f, 7.0) * has_sem;

	// Guard against linear barycentric interpolation of discrete CUSTOM0.x lithology enum
	// sweeping through lith_id=1 (Basalt) or lith_id=4 (Sandstone) on flat vegetated plains
	// straddling Limestone (0) <-> Alluvium (5) Voronoi geology cell borders!
	if (has_sem >= 0.5) {
		float sem_veg_raw = clamp(v_custom1.x + v_custom1.z, 0.0, 1.0);
		float plain_veg_guard = smoothstep(0.50, 0.78, sem_veg_raw)
			* smoothstep(0.76, 0.92, geom_n.y)
			* (1.0 - smoothstep(115.0, 175.0, world_p.y));
		float green_plain = smoothstep(0.035, 0.11, raw_srgb.g - raw_srgb.b)
			* (1.0 - smoothstep(0.06, 0.14, raw_srgb.r - raw_srgb.g));
		float enum_interp_mask = plain_veg_guard * green_plain;
		w_alluvium += (w_basalt + w_sandstone * 0.85) * enum_interp_mask;
		w_basalt *= (1.0 - enum_interp_mask);
		w_sandstone *= (1.0 - enum_interp_mask * 0.85);
	}

	if (has_sem < 0.5) {
		float luma = dot(raw_srgb, vec3(0.299, 0.587, 0.114));
		float warm_rg = raw_srgb.r - raw_srgb.b;
		float cool_bg = raw_srgb.b - raw_srgb.r;
		float green_ex = raw_srgb.g - max(raw_srgb.r, raw_srgb.b);
		w_basalt = (1.0 - smoothstep(0.24, 0.38, luma)) * (1.0 - smoothstep(0.01, 0.08, green_ex));
		w_sandstone = smoothstep(0.11, 0.24, warm_rg) * smoothstep(0.32, 0.55, raw_srgb.r);
		w_limestone = smoothstep(0.47, 0.62, luma) * (1.0 - smoothstep(0.05, 0.15, abs(warm_rg))) * (1.0 - smoothstep(0.01, 0.07, green_ex));
		w_coastal = (1.0 - smoothstep(4.0, 42.0, world_p.y)) * (1.0 - smoothstep(0.45, 0.78, geom_n.y));
		w_granite = clamp(smoothstep(0.01, 0.10, cool_bg) + smoothstep(160.0, 320.0, world_p.y) * (1.0 - w_basalt), 0.0, 1.0);
		w_alluvium = smoothstep(0.01, 0.09, green_ex);
	}
	float lith_sum = max(w_limestone + w_basalt + w_granite + w_shale + w_sandstone + w_alluvium + w_scree + w_coastal, 0.001);
	w_limestone /= lith_sum;
	w_basalt /= lith_sum;
	w_granite /= lith_sum;
	w_shale /= lith_sum;
	w_sandstone /= lith_sum;
	w_alluvium /= lith_sum;
	w_scree /= lith_sum;
	w_coastal /= lith_sum;

	// World-locked drainage basins, nested spurs, erosion gullies, rocky outcrops, and canopy relief.
	vec2 p = mat2(vec2(0.80, 0.60), vec2(-0.60, 0.80)) * world_p.xz;
	vec2 q = p + world_p.y * vec2(0.30, -0.20);
	float basin = field(q / 178.0);
	vec2 fold = q + vec2(42.0, -28.0) * (basin - 0.5);
	float spur = 1.0 - abs(2.0 * field(fold / vec2(37.0, 68.0)) - 1.0);
	float gully = field(fold / vec2(13.0, 24.0) + 4.2 * spur);
	float fine = field((q + vec2(gully, spur) * 4.0) / 5.0);
	// Lean cross-cutting crag fracture ribs & wind-swept snow drift streaks for alpine/coastal cliffs.
	float crag_fracture = 1.0 - abs(2.0 * field(vec2(fold.y, -fold.x) / vec2(23.0, 54.0) + vec2(3.1, -7.4)) - 1.0);
	float wind_streak = field(vec2(world_p.x * 0.011 + world_p.z * 0.019, world_p.y * 0.028) + vec2(spur * 1.4, gully * 0.9));
	float detail = 1.0 - smoothstep(1.7, 7.5, length(fwidth(world_p)));

	// Detect vertex-encoded biome cues (post roads, golden steppe, deep forest, volcanic apron).
	float green_cue = smoothstep(0.002, 0.095, raw_srgb.g - max(raw_srgb.r, raw_srgb.b));
	float warm_rb = raw_srgb.r - raw_srgb.b;
	float road_cue = smoothstep(0.055, 0.145, raw_srgb.r - raw_srgb.g)
		* smoothstep(0.065, 0.18, warm_rb)
		* smoothstep(0.36, 0.52, raw_srgb.r)
		* smoothstep(0.72, 0.90, geom_n.y)
		* (1.0 - smoothstep(190.0, 255.0, world_p.y))
		* (1.0 - w_sandstone * 0.75)
		* (1.0 - w_basalt * 0.75);
	float warm_steppe_cue = smoothstep(0.03, 0.14, warm_rb)
		* smoothstep(0.02, 0.12, raw_srgb.g - raw_srgb.b)
		* (1.0 - smoothstep(0.035, 0.11, raw_srgb.g - max(raw_srgb.r, raw_srgb.b)));
	float deep_wood_cue = smoothstep(0.02, 0.11, raw_srgb.g - max(raw_srgb.r, raw_srgb.b))
		* (1.0 - smoothstep(0.24, 0.40, raw_srgb.g));

	// Multi-scale woodland tapestry & lumpy canopy relief field (~52% deep forest belts, ~35% sunlit meadows,
	// rocky ridge outcrops strictly on sloped ridges, zero overgrowth on surveyed post roads).
	float biome_tapestry = field(world_p.xz / 290.0 + vec2(17.3, -23.1));
	float grove_macro = field(fold / 74.0 + vec2(3.7, -9.1));
	float stand_mid = field(fold / 24.0 + vec2(-5.2, 11.4));
	float crown_dapple = field((world_p.xz + vec2(gully, spur) * 3.5) / 8.5);
	float canopy_signal = biome_tapestry * 0.36 + grove_macro * 0.34 + stand_mid * 0.20 + crown_dapple * 0.10
		+ deep_wood_cue * 0.26 - warm_steppe_cue * 0.18;
	float canopy_density = smoothstep(0.24, 0.60, canopy_signal);

	// Geological strata on non-volcanic moderate-to-steep walls (geom_n.y < 0.84 reveals
	// stepped rocky outcrops & 2-4m sedimentary/limestone benches; suppressed on volcanic cones
	// so volcanoes read as sweeping radial basalt dikes & scoria chutes, ZERO horizontal rings!).
	float steep_strata = (1.0 - smoothstep(0.44, 0.84, geom_n.y)) * smoothstep(2.0, 14.0, world_p.y);
	float strata_suppress = (1.0 - w_basalt * 0.90) * (0.42 + 0.58 * spur);
	float bed_thick_m = clamp(
		strata_band_m * (
			w_basalt * 1.12
			+ w_sandstone * 0.78
			+ w_limestone * 0.90
			+ w_shale * 0.72
			+ w_coastal * 0.86
			+ (w_granite + w_scree + w_alluvium) * 1.22
		),
		2.0,
		4.0
	);
	float tilt_strength = mix(0.36, 1.0, w_basalt + w_shale + w_coastal * 0.8 + w_granite * 0.6);
	float fold_warp = (basin - 0.5) * 6.4 + (spur - 0.5) * 2.2;
	float dip_y = (0.022 * world_p.x + 0.015 * world_p.z) * tilt_strength + fold_warp;
	float strata_coord = (world_p.y - dip_y) / bed_thick_m;
	float strata_fw = fwidth(strata_coord);
	float strata_aa = 1.0 - smoothstep(0.24, 0.82, strata_fw);

	float bed_idx = floor(strata_coord);
	float bed_phase = fract(strata_coord);
	float bed_hash = seed_strata_hash21(vec2(bed_idx, floor(basin * 5.0) + w_basalt * 11.0 + w_sandstone * 23.0));
	float macro_bed_hash = seed_strata_hash21(vec2(floor(strata_coord * 0.25), floor(basin * 3.0) + 7.0));
	float band_id_tone = mix(macro_bed_hash, bed_hash, 0.35 + 0.65 * strata_aa);

	// Stepped riser & tread profile with voxel-bench quantization (suppressed on volcanic rock).
	float world_riser = seed_eval_strata_riser_mask(world_p, 0.0, bed_thick_m);
	float bed_riser = smoothstep(0.58, 0.86, bed_phase) * (1.0 - smoothstep(0.94, 1.0, bed_phase));
	float strata_riser = mix(world_riser, bed_riser, 0.62) * strata_aa * steep_strata * strata_suppress;
	float strata_step_height = (smoothstep(0.54, 0.86, bed_phase) * 0.84 + 0.16 * bed_hash) * strata_aa * strata_suppress;
	float micro_bench = floor(clamp(spur * 4.0 + gully * 1.5, 0.0, 5.0)) * 0.20;

	float sem_veg = clamp(v_custom1.x + v_custom1.z * 0.85, 0.0, 1.0);
	float sem_rock_exp = clamp(v_custom1.y, 0.0, 1.0) * has_sem;
	float sem_ridge_crest = clamp(v_custom1.w, 0.0, 1.0) * has_sem;
	float non_rock_veg_cue = smoothstep(0.030, 0.120, raw_srgb.g - raw_srgb.b)
		* (1.0 - smoothstep(0.065, 0.145, raw_srgb.r - raw_srgb.g));
	float veg_weight = mix(green_cue, max(min(sem_veg, non_rock_veg_cue), sem_veg * 0.55 * (1.0 - sem_rock_exp)), has_sem);
	float treeline_m = 218.0 + 38.0 * (basin - 0.5) - w_basalt * 68.0;
	float piedmont_band = smoothstep(3.5, 16.0, world_p.y)
		* (1.0 - smoothstep(treeline_m - 52.0, treeline_m + 14.0, world_p.y))
		* smoothstep(0.46, 0.80, geom_n.y);
	float wood_mask = clamp(veg_weight * piedmont_band * (1.0 - w_basalt * 0.78) * (1.0 - road_cue * 0.95), 0.0, 1.0);
	float canopy_relief = wood_mask * canopy_density * (3.05 * crown_dapple + 1.65 * stand_mid);

	// Combined angular crag facets + cross-cutting cliff ribs + stepped strata benches + woodland canopy relief.
	float rock_slope_mask = 1.0 - smoothstep(0.50, 0.88, geom_n.y);
	float relief = 7.4 * spur * spur
		+ 2.35 * gully
		+ 2.45 * crag_fracture * crag_fracture * rock_slope_mask
		+ 1.25 * micro_bench * steep_strata
		+ 0.55 * detail * fine
		+ 0.52 * strata_step_height * steep_strata * clamp(strata_contrast, 0.0, 1.5)
		+ canopy_relief;

	vec3 dx = dFdx(world_p);
	vec3 dy = dFdy(world_p);
	vec3 r1 = cross(dy, geom_n);
	vec3 r2 = cross(geom_n, dx);
	float det = dot(dx, r1);
	vec3 grad = (r1 * dFdx(relief) + r2 * dFdy(relief)) * sign(det) / max(abs(det), 0.00001);
	grad /= max(1.0, length(grad) * 1.38);
	float normal_gain = max(0.28 + 0.90 * max(steep_strata, rock_slope_mask * 0.72), wood_mask * canopy_density * 0.76);
	vec3 n = normalize(geom_n - grad * crag_normal_strength * normal_gain);

	// Distinct 7-family geological linear-space rock palettes.
	// 1. Volcanic: dark charred obsidian-basalt crags & radial dike ribs + organic oxidized rust-sienna
	//    scoria chutes (world-space 3D noise, ZERO horizontal y-rings!) + lower-apron warm tuff-ash
	//    strictly below y < 285 m (ZERO pale grey caps on summit peaks!).
	vec3 basalt_dark = vec3(0.022, 0.024, 0.030);
	vec3 basalt_mid = vec3(0.064, 0.068, 0.078);
	vec3 scoria_rust = vec3(0.195, 0.056, 0.024);
	vec3 ash_pale = vec3(0.195, 0.152, 0.114);
	float scoria_chute = smoothstep(0.42, 0.78, 0.48 * grove_macro + 0.34 * gully + 0.18 * basin)
		* smoothstep(55.0, 210.0, world_p.y);
	float ash_apron = (1.0 - smoothstep(135.0, 285.0, world_p.y))
		* (0.42 + 0.58 * gully)
		* (0.48 + 0.52 * (1.0 - steep_strata));
	vec3 volcanic_rock = mix(basalt_dark, basalt_mid, clamp(spur * 0.74 + fine * 0.26, 0.0, 1.0));
	volcanic_rock = mix(volcanic_rock, scoria_rust, scoria_chute * 0.66);
	volcanic_rock = mix(volcanic_rock, ash_pale, ash_apron * 0.48);

	// 2. Erosion canyons & mesas: warm layered sandstone (terracotta / iron-ochre / pale buff).
	vec3 sand_terra = vec3(0.265, 0.105, 0.052);
	vec3 sand_ochre = vec3(0.365, 0.212, 0.104);
	vec3 sand_buff = vec3(0.435, 0.328, 0.205);
	vec3 sandstone_rock = mix(sand_terra, sand_ochre, smoothstep(0.18, 0.62, band_id_tone));
	sandstone_rock = mix(sandstone_rock, sand_buff, smoothstep(0.64, 0.90, band_id_tone));

	// 3. Karst & hydrothermal: pale limestone karsts + warm travertine mineral benches when wet.
	vec3 karst_pale = mix(vec3(0.295, 0.285, 0.252), vec3(0.455, 0.438, 0.392), clamp(band_id_tone * 0.45 + spur * 0.55, 0.0, 1.0));
	vec3 travertine_warm = vec3(0.465, 0.405, 0.285);
	vec3 limestone_rock = mix(karst_pale, travertine_warm, smoothstep(0.32, 0.78, vert_wet) * 0.55);

	// 4. Glacial & Alpine: dark slate/basalt cliff bands + craggy granite ribs + sunlit pale scree chutes.
	float alpine_band = clamp(crag_fracture * 0.55 + band_id_tone * 0.45, 0.0, 1.0);
	vec3 glacial_dark = vec3(0.052, 0.068, 0.098);
	vec3 glacial_mid = vec3(0.145, 0.172, 0.215);
	vec3 glacial_light = vec3(0.275, 0.305, 0.352);
	vec3 glacial_rock = mix(glacial_dark, glacial_mid, smoothstep(0.18, 0.62, alpine_band));
	glacial_rock = mix(glacial_rock, glacial_light, smoothstep(0.60, 0.92, spur * 0.62 + crag_fracture * 0.38));
	float scree_fan = smoothstep(0.38, 0.78, gully * 0.62 + wind_streak * 0.38) * smoothstep(0.42, 0.78, geom_n.y);
	vec3 shale_rock = mix(vec3(0.058, 0.066, 0.084), vec3(0.195, 0.208, 0.232), clamp(spur * 0.48 + alpine_band * 0.52, 0.0, 1.0));
	vec3 scree_rock = mix(vec3(0.135, 0.125, 0.114), vec3(0.285, 0.268, 0.242), clamp(gully * 0.55 + wind_streak * 0.45, 0.0, 1.0));
	glacial_rock = mix(glacial_rock, scree_rock, scree_fan * 0.42);
	shale_rock = mix(shale_rock, scree_rock, scree_fan * 0.32);

	// 5. Coastal cliffs: dark wave-cut basalt/granite + stratified rock ledges + clinging coastal grass shelves.
	float splash_zone = 1.0 - smoothstep(1.5, 9.5, world_p.y);
	vec3 coastal_rock = mix(vec3(0.115, 0.120, 0.122), vec3(0.305, 0.288, 0.248), clamp(crag_fracture * 0.42 + band_id_tone * 0.58, 0.0, 1.0));
	coastal_rock = mix(coastal_rock, vec3(0.058, 0.064, 0.072), splash_zone * 0.68);
	float coastal_grass_shelf = smoothstep(0.56, 0.80, geom_n.y) * smoothstep(10.0, 34.0, world_p.y) * smoothstep(0.28, 0.72, bed_phase);
	vec3 coastal_turf = mix(vec3(0.048, 0.098, 0.036), vec3(0.112, 0.142, 0.048), crown_dapple);
	coastal_rock = mix(coastal_rock, coastal_turf, coastal_grass_shelf * 0.52);

	vec3 lith_rock = volcanic_rock * w_basalt
		+ sandstone_rock * w_sandstone
		+ limestone_rock * w_limestone
		+ glacial_rock * w_granite
		+ shale_rock * w_shale
		+ scree_rock * (w_scree + w_alluvium * 0.5)
		+ coastal_rock * (w_coastal + w_alluvium * 0.5);

	// Sculpted non-volcanic strata shelf shading & sunlit bench cap contrast.
	float strata_shade = mix(1.0, 0.80, strata_riser * clamp(strata_contrast, 0.0, 1.5));
	float strata_ledge_hi = smoothstep(0.10, 0.40, bed_phase) * (1.0 - smoothstep(0.52, 0.70, bed_phase))
		* strata_aa * steep_strata * strata_suppress;
	lith_rock *= strata_shade * (1.0 + 0.11 * strata_ledge_hi * clamp(strata_contrast, 0.0, 1.5));

	// Rich multi-biome woodland canopies (valley meadows -> emerald broadleaf -> deep pine conifer ->
	// Mediterranean olive/cypress hillside groves -> subalpine heather) with zero flat khaki wash!
	float elev_conifer = smoothstep(46.0, 138.0, world_p.y + (basin - 0.5) * 42.0);
	float subalpine_t = smoothstep(145.0, 215.0, world_p.y + (spur - 0.5) * 28.0);
	float med_warm_t = clamp(w_sandstone * 0.75 + warm_steppe_cue * 0.65, 0.0, 1.0);
	vec3 conifer_deep = vec3(0.008, 0.030, 0.018);
	vec3 conifer_mid = vec3(0.015, 0.056, 0.023);
	vec3 broadleaf_emerald = vec3(0.021, 0.084, 0.019);
	vec3 broadleaf_sun = vec3(0.054, 0.128, 0.024);
	vec3 med_olive = vec3(0.044, 0.072, 0.022);
	vec3 med_cypress = vec3(0.016, 0.042, 0.018);
	vec3 meadow_lush = vec3(0.082, 0.148, 0.034);
	vec3 meadow_golden = vec3(0.192, 0.158, 0.044);
	vec3 subalpine_heather = vec3(0.086, 0.078, 0.056);

	vec3 broadleaf_col = mix(broadleaf_emerald, broadleaf_sun, smoothstep(0.42, 0.85, crown_dapple));
	vec3 med_grove_col = mix(med_cypress, med_olive, smoothstep(0.32, 0.78, crown_dapple));
	vec3 base_tree_col = mix(broadleaf_col, med_grove_col, med_warm_t * 0.78);
	vec3 canopy_col = mix(
		mix(base_tree_col, conifer_mid, elev_conifer),
		conifer_deep,
		clamp(0.26 + 0.54 * (1.0 - crown_dapple) + 0.24 * elev_conifer, 0.0, 1.0)
	);
	float steppe_mix = clamp(warm_steppe_cue * 0.76 + smoothstep(0.54, 0.84, 1.0 - biome_tapestry) * 0.42, 0.0, 1.0);
	vec3 clearing_col = mix(meadow_lush, meadow_golden, steppe_mix) * (0.82 + 0.30 * stand_mid);
	clearing_col = mix(clearing_col, subalpine_heather, subalpine_t * 0.62);
	vec3 piedmont_col = mix(clearing_col, canopy_col * (0.76 + 0.38 * crown_dapple), canopy_density);
	// Preserve authored vertex biome tint nuance while driving vivid canopy/clearing contrast
	piedmont_col = mix(piedmont_col, soil_lin * mix(0.74, 1.16, crown_dapple), 0.16);

	// Exposed rocky limestone/basalt/granite outcrops strictly on ACTUAL sloped ridges (NEVER flat plains!).
	float ridge_outcrop = clamp(
		smoothstep(0.54, 0.82, spur)
		* smoothstep(0.07, 0.28, 1.0 - geom_n.y)
		* smoothstep(20.0, 76.0, world_p.y)
		+ sem_ridge_crest * 0.45 * smoothstep(0.06, 0.26, 1.0 - geom_n.y),
		0.0,
		1.0
	) * (1.0 - road_cue);

	// Blend geological bedrock with soil/alluvium, rocky ridge outcrops, and woodland belts.
	float rock_blend = clamp(
		steep_strata * 0.90
		+ ridge_outcrop * 0.68
		+ sem_rock_exp * 0.42 * (1.0 - smoothstep(0.86, 0.96, geom_n.y))
		+ smoothstep(145.0, 245.0, world_p.y) * 0.52
		+ w_basalt * 0.56
		+ w_sandstone * 0.44,
		0.0,
		1.0
	);
	vec3 surface = mix(soil_lin, lith_rock, rock_blend);
	surface = mix(surface, piedmont_col, wood_mask * (1.0 - ridge_outcrop * 0.70) * 0.90);

	// Stacked ridge depth separation & geological strata accent (strictly un-fogged linear albedo!).
	// Suppress sedimentary horizontal strata banding on volcanic basalt ridges to match strata_suppress.
	float cam_dist = length(world_p - CAMERA_POSITION_WORLD);
	float horizon_strata_w = clamp(1.0 - w_basalt * 0.90, 0.08, 1.0);
	surface = seed_eval_horizon_strata_and_forest_separation_weighted(
		surface,
		world_p,
		n,
		wood_mask * canopy_density,
		0.0,
		bed_thick_m,
		cam_dist,
		horizon_strata_w
	);

	// Keep surveyed post-road ribbons warmly legible with fine compacted gravel/clay grain
	if (road_cue > 0.01) {
		vec3 road_col = mix(vec3(0.24, 0.18, 0.105), vec3(0.35, 0.27, 0.165), 0.45 + 0.55 * fine);
		surface = mix(surface, mix(soil_lin, road_col, 0.55), road_cue * 0.85);
	}

	// Coastal sandy/shingle beach transition near sea datum.
	float beach_mask = (1.0 - smoothstep(0.6, 4.2, world_p.y)) * smoothstep(0.62, 0.88, geom_n.y);
	vec3 beach_col = mix(vec3(0.22, 0.19, 0.13), vec3(0.36, 0.31, 0.22), gully);
	surface = mix(surface, beach_col, beach_mask * 0.65);

	// Aspect-, wind-drift-, and lithology-aware snowdrifts (glacial/alpine peaks get wind-swept snow streaks
	// with dark protruding granite/slate cliff ribs; volcanic basalt peaks resist ALL snow whitewash!).
	vec3 sun_n = (length(seed_sun_dir) > 1e-4) ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);
	float exposure = max(0.0, dot(n, sun_n)) * smoothstep(0.0, 0.42, sun_n.y);
	float volcanic_snow_resist = w_basalt * 650.0 + w_sandstone * 95.0;
	float drift_offset = (wind_streak - 0.5) * 44.0 - (crag_fracture - 0.5) * 26.0;
	float line = alpine_snowline_m + volcanic_snow_resist + 74.0 * steep_strata + 24.0 * exposure
		+ 44.0 * (basin - 0.5) + 26.0 * (gully - 0.5) - 18.0 * spur + drift_offset;
	float snow_from_alt = smoothstep(line - 26.0, line + 58.0, world_p.y);
	float vert_snow = v_col.a * (1.0 - w_basalt * 0.99) * (1.0 - w_sandstone * 0.75);
	float wind_scour = smoothstep(0.32, 0.78, n.y + (wind_streak - 0.46) * 0.26 + (gully - 0.5) * 0.14);
	float crag_breakout = 1.0 - smoothstep(0.58, 0.90, crag_fracture) * steep_strata * 0.55;
	float snow = max(vert_snow * 0.76, snow_from_alt)
		* wind_scour
		* crag_breakout
		* (1.0 - w_basalt * 0.99);
	snow = clamp(snow, 0.0, 1.0);

	// Micro-crag tonal modulation without baking AO into ALBEDO.
	float crag_tonal = 0.80 + 0.15 * gully + 0.14 * spur + 0.10 * crag_fracture * rock_slope_mask + 0.08 * (fine - 0.5) * detail;
	surface *= crag_tonal;

	vec3 snow_albedo = mix(vec3(0.62, 0.71, 0.82), vec3(0.76, 0.81, 0.86), clamp(0.45 + 0.55 * exposure, 0.0, 1.0));
	// Soften snow glare under heavy overcast so noon/overcast/dusk/night stay exposure-stable.
	snow_albedo = mix(snow_albedo, vec3(0.64, 0.69, 0.75), clamp(weather_overcast, 0.0, 1.0) * 0.45);
	vec3 final_albedo = mix(surface, snow_albedo, snow);

	// Physical rain/shoreline wetness darkening and specular sheen response.
	float total_wet = clamp(max(weather_rain_wetness, max(vert_wet * 0.65, splash_zone * 0.85)), 0.0, 1.0) * (1.0 - snow);
	final_albedo *= mix(1.0, 0.74, total_wet);

	// Native WorldEnvironment fog owns aerial extinction (no custom material fog write; avoids Vulkan FOG_USED black-out).

	// Single-pass exposure-stable AO (AO_LIGHT_AFFECT strictly <= 0.24).
	float crag_crevice = (1.0 - spur) * (1.0 - gully);
	float canopy_crevice = wood_mask * canopy_density * (1.0 - crown_dapple) * 0.45;
	float strata_crevice = strata_riser * 0.42;
	float final_ao = clamp(1.0 - (crag_crevice * (0.16 + 0.28 * steep_strata) + canopy_crevice + strata_crevice), 0.44, 1.0);

	float base_rough = mix(0.88, 0.94, wood_mask);
	base_rough = mix(base_rough, 0.62, snow);
	float final_rough = clamp(mix(base_rough, 0.36, total_wet), 0.30, 0.96);

	ALBEDO = clamp(final_albedo, vec3(0.012), vec3(0.94));
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	ROUGHNESS = final_rough;
	METALLIC = 0.0;
	SPECULAR = clamp(mix(mix(0.32, 0.24, wood_mask), 0.54, max(snow, total_wet)), 0.20, 0.62);
	AO = final_ao;
	AO_LIGHT_AFFECT = clamp(ao_light_affect, 0.0, 0.24);
}

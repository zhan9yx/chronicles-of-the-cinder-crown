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

	// World-locked drainage basins, nested spurs, erosion gullies, and micro-crags.
	vec2 p = mat2(vec2(0.80, 0.60), vec2(-0.60, 0.80)) * world_p.xz;
	vec2 q = p + world_p.y * vec2(0.30, -0.20);
	float basin = field(q / 178.0);
	vec2 fold = q + vec2(42.0, -28.0) * (basin - 0.5);
	float spur = 1.0 - abs(2.0 * field(fold / vec2(37.0, 68.0)) - 1.0);
	float gully = field(fold / vec2(13.0, 24.0) + 4.2 * spur);
	float fine = field((q + vec2(gully, spur) * 4.0) / 5.0);
	float detail = 1.0 - smoothstep(1.7, 7.5, length(fwidth(world_p)));

	// Quantized 2-4m horizontal/tilted basalt & sedimentary strata bands on steep slopes (n.y < 0.78).
	float steep_strata = (1.0 - smoothstep(0.42, 0.78, geom_n.y)) * smoothstep(2.0, 18.0, world_p.y);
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

	// Stepped riser & tread profile plus shared world strata phase for cross-ring lock.
	float world_riser = seed_eval_strata_riser_mask(world_p, 0.0, bed_thick_m);
	float bed_riser = smoothstep(0.62, 0.86, bed_phase) * (1.0 - smoothstep(0.94, 1.0, bed_phase));
	float strata_riser = mix(world_riser, bed_riser, 0.65) * strata_aa * steep_strata;
	float strata_step_height = (smoothstep(0.58, 0.88, bed_phase) * 0.85 + 0.15 * bed_hash) * strata_aa;

	// Combined crag + quantized strata relief field for projected screen-space normal detail.
	float relief = 5.8 * spur * spur
		+ 1.45 * gully
		+ 0.42 * detail * fine
		+ 2.35 * strata_step_height * steep_strata * clamp(strata_contrast, 0.0, 1.5);

	vec3 dx = dFdx(world_p);
	vec3 dy = dFdy(world_p);
	vec3 r1 = cross(dy, geom_n);
	vec3 r2 = cross(geom_n, dx);
	float det = dot(dx, r1);
	vec3 grad = (r1 * dFdx(relief) + r2 * dFdy(relief)) * sign(det) / max(abs(det), 0.00001);
	grad /= max(1.0, length(grad) * 1.60);
	vec3 n = normalize(geom_n - grad * crag_normal_strength * (0.16 + 0.84 * steep_strata));

	// Distinct 7-family geological linear-space rock palettes.
	// 1. Volcanic: dark charcoal stepped basalt + rust-red scoria bands + pale volcanic ash ledges.
	vec3 basalt_dark = vec3(0.044, 0.047, 0.054);
	vec3 basalt_mid = vec3(0.088, 0.092, 0.102);
	vec3 scoria_rust = vec3(0.205, 0.066, 0.038);
	vec3 ash_pale = vec3(0.242, 0.226, 0.204);
	float scoria_band = smoothstep(0.58, 0.82, band_id_tone) * smoothstep(35.0, 140.0, world_p.y);
	float ash_band = (1.0 - smoothstep(0.14, 0.34, band_id_tone)) * smoothstep(0.32, 0.78, gully);
	vec3 volcanic_rock = mix(basalt_dark, basalt_mid, clamp(spur * 0.6 + strata_step_height * 0.4, 0.0, 1.0));
	volcanic_rock = mix(volcanic_rock, scoria_rust, scoria_band * 0.72);
	volcanic_rock = mix(volcanic_rock, ash_pale, ash_band * 0.56);

	// 2. Erosion canyons & mesas: warm layered sandstone (terracotta / iron-ochre / pale buff).
	vec3 sand_terra = vec3(0.265, 0.105, 0.052);
	vec3 sand_ochre = vec3(0.365, 0.212, 0.104);
	vec3 sand_buff = vec3(0.435, 0.328, 0.205);
	vec3 sandstone_rock = mix(sand_terra, sand_ochre, smoothstep(0.18, 0.62, band_id_tone));
	sandstone_rock = mix(sandstone_rock, sand_buff, smoothstep(0.64, 0.90, band_id_tone));

	// 3. Karst & hydrothermal: pale limestone karsts + warm travertine mineral benches when wet.
	vec3 karst_pale = mix(vec3(0.295, 0.285, 0.252), vec3(0.455, 0.438, 0.392), clamp(band_id_tone * 0.62 + spur * 0.38, 0.0, 1.0));
	vec3 travertine_warm = vec3(0.465, 0.405, 0.285);
	vec3 limestone_rock = mix(karst_pale, travertine_warm, smoothstep(0.32, 0.78, vert_wet) * 0.55);

	// 4. Glacial & Impact: frost-blue glacial bedrock + dark slate/granite fractures + breccia scree.
	vec3 glacial_rock = mix(vec3(0.105, 0.132, 0.178), vec3(0.245, 0.286, 0.345), clamp(spur * 0.55 + band_id_tone * 0.45, 0.0, 1.0));
	vec3 shale_rock = mix(vec3(0.088, 0.098, 0.118), vec3(0.185, 0.198, 0.222), band_id_tone);
	vec3 scree_rock = mix(vec3(0.135, 0.128, 0.122), vec3(0.245, 0.232, 0.212), clamp(gully * 0.6 + fine * 0.4, 0.0, 1.0));

	// 5. Coastal cliffs: dark wave-cut basalt/granite with pale salt-weathered upper shelves.
	float splash_zone = 1.0 - smoothstep(1.5, 9.5, world_p.y);
	vec3 coastal_rock = mix(vec3(0.165, 0.162, 0.148), vec3(0.285, 0.272, 0.240), band_id_tone);
	coastal_rock = mix(coastal_rock, vec3(0.068, 0.072, 0.078), splash_zone * 0.65);

	vec3 lith_rock = volcanic_rock * w_basalt
		+ sandstone_rock * w_sandstone
		+ limestone_rock * w_limestone
		+ glacial_rock * w_granite
		+ shale_rock * w_shale
		+ scree_rock * (w_scree + w_alluvium * 0.5)
		+ coastal_rock * (w_coastal + w_alluvium * 0.5);

	// Accentuate dark undercut strata risers and sunlit bench tops on steep cliffs (n.y < 0.78).
	float strata_shade = mix(1.0, 0.72, strata_riser * clamp(strata_contrast, 0.0, 1.5));
	float strata_ledge_hi = smoothstep(0.12, 0.45, bed_phase) * (1.0 - smoothstep(0.55, 0.72, bed_phase)) * strata_aa * steep_strata;
	lith_rock *= strata_shade * (1.0 + 0.12 * strata_ledge_hi * clamp(strata_contrast, 0.0, 1.5));

	// Rich multi-tone conifer / broadleaf woodland canopy breakup on lower piedmont & valley slopes
	// (~30% foothill meadows & glades transitioning cleanly into near-field trees).
	float green_cue = smoothstep(0.002, 0.095, raw_srgb.g - max(raw_srgb.r, raw_srgb.b));
	float sem_veg = clamp(v_custom1.x + v_custom1.z * 0.85, 0.0, 1.0);
	float veg_weight = mix(green_cue, max(sem_veg, green_cue * 0.65), has_sem);
	float treeline_m = 212.0 + 38.0 * (basin - 0.5) - w_basalt * 55.0;
	float piedmont_band = smoothstep(4.0, 18.0, world_p.y)
		* (1.0 - smoothstep(treeline_m - 52.0, treeline_m + 14.0, world_p.y))
		* smoothstep(0.48, 0.80, n.y);
	float wood_mask = clamp(veg_weight * piedmont_band * (1.0 - w_basalt * 0.65), 0.0, 1.0);

	// 3-scale woodland stand & crown canopy modulation (~30% open sunlit meadow glades).
	float grove_macro = field(world_p.xz / 68.0 + vec2(3.7, -9.1));
	float stand_mid = field(fold / 19.0 + vec2(-5.2, 11.4));
	float crown_dapple = field((world_p.xz + vec2(gully, spur) * 3.0) / 5.5);
	float canopy_density = smoothstep(0.28, 0.68, grove_macro * 0.52 + stand_mid * 0.34 + crown_dapple * 0.14);

	float elev_conifer = smoothstep(55.0, 155.0, world_p.y + (basin - 0.5) * 40.0);
	vec3 conifer_deep = vec3(0.020, 0.058, 0.036);
	vec3 conifer_mid = vec3(0.034, 0.088, 0.048);
	vec3 broadleaf_oak = vec3(0.062, 0.128, 0.040);
	vec3 meadow_glade = vec3(0.118, 0.156, 0.054);

	vec3 canopy_col = mix(
		mix(broadleaf_oak, conifer_mid, elev_conifer),
		conifer_deep,
		clamp(0.25 + 0.55 * (1.0 - crown_dapple) + 0.20 * elev_conifer, 0.0, 1.0)
	);
	vec3 piedmont_col = mix(meadow_glade * (0.86 + 0.24 * stand_mid), canopy_col * (0.82 + 0.32 * crown_dapple), canopy_density);

	// Blend geological bedrock with soil/alluvium and woodland piedmont belts.
	float rock_blend = clamp(steep_strata * 0.88 + smoothstep(145.0, 245.0, world_p.y) * 0.52 + w_basalt * 0.45 + w_sandstone * 0.35, 0.0, 1.0);
	vec3 surface = mix(soil_lin, lith_rock, rock_blend);
	surface = mix(surface, piedmont_col, wood_mask * 0.86);

	// Coastal sandy/shingle beach transition near sea datum.
	float beach_mask = (1.0 - smoothstep(0.6, 4.2, world_p.y)) * smoothstep(0.62, 0.88, geom_n.y);
	vec3 beach_col = mix(vec3(0.22, 0.19, 0.13), vec3(0.36, 0.31, 0.22), gully);
	surface = mix(surface, beach_col, beach_mask * 0.65);

	// Aspect- and lithology-aware snowdrifts (glacial/alpine peaks get frost-blue snowdrifts;
	// volcanic basalt peaks resist uniform snow whitewash so charcoal/scoria/ash stay readable!).
	vec3 sun_n = (length(seed_sun_dir) > 1e-4) ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);
	float exposure = max(0.0, dot(n, sun_n)) * smoothstep(0.0, 0.42, sun_n.y);
	float volcanic_snow_resist = w_basalt * 135.0 + w_sandstone * 95.0;
	float line = alpine_snowline_m + volcanic_snow_resist + 72.0 * steep_strata + 24.0 * exposure
		+ 48.0 * (basin - 0.5) + 30.0 * (gully - 0.5) - 18.0 * spur;
	float snow_from_alt = smoothstep(line - 18.0, line + 46.0, world_p.y);
	float vert_snow = v_col.a * (1.0 - w_basalt * 0.82) * (1.0 - w_sandstone * 0.75);
	float snow = max(vert_snow * 0.72, snow_from_alt)
		* smoothstep(0.36, 0.78, n.y + (gully - 0.5) * 0.20)
		* (1.0 - w_basalt * 0.72);
	snow = clamp(snow, 0.0, 1.0);

	// Micro-crag tonal modulation without baking AO into ALBEDO.
	float crag_tonal = 0.84 + 0.16 * gully + 0.14 * spur + 0.08 * (fine - 0.5) * detail;
	surface *= crag_tonal;

	vec3 snow_albedo = mix(vec3(0.62, 0.71, 0.82), vec3(0.76, 0.81, 0.86), clamp(0.45 + 0.55 * exposure, 0.0, 1.0));
	// Soften snow glare under heavy overcast so noon/overcast/dusk/night stay exposure-stable.
	snow_albedo = mix(snow_albedo, vec3(0.64, 0.69, 0.75), clamp(weather_overcast, 0.0, 1.0) * 0.45);
	vec3 final_albedo = mix(surface, snow_albedo, snow);

	// Physical rain/shoreline wetness darkening and specular sheen response.
	float total_wet = clamp(max(weather_rain_wetness, max(vert_wet * 0.65, splash_zone * 0.85)), 0.0, 1.0) * (1.0 - snow);
	final_albedo *= mix(1.0, 0.74, total_wet);

	// Weather-driven post-lighting aerial perspective (crisp & clear on sunny noon;
	// strict no-op when weather_aerial_strength == 0.0 so native WorldEnvironment fog owns single-pass).
	if (weather_aerial_strength > 0.001) {
		vec3 delta = world_p - CAMERA_POSITION_WORLD;
		float dist = length(delta);
		vec3 vdir = (dist > 1e-4) ? (delta / dist) : vec3(0.0, 0.0, -1.0);
		float d_eff = max(dist - 240.0, 0.0);
		float clarity = clamp(weather_aerial_clarity, 0.0, 1.0);
		float overcast_boost = mix(0.45, 1.35, clamp(weather_overcast, 0.0, 1.0));
		float beta = weather_aerial_strength * 0.00055 * mix(1.45, 0.55, clarity) * overcast_boost;
		float height_att = exp(-max(world_p.y, 0.0) / 360.0);
		float fog_alpha = clamp(1.0 - exp(-beta * d_eff * (0.35 + 0.65 * height_att)), 0.0, 0.88);
		float fwd = pow(max(dot(vdir, sun_n), 0.0), 4.0) * (1.0 - weather_overcast * 0.75) * clamp(daylight_factor, 0.0, 1.0);
		vec3 day_air = mix(weather_air_tint, weather_sun_tint, clamp(fwd * 0.42, 0.0, 0.55));
		vec3 fog_rgb = mix(night_air_tint, day_air, clamp(daylight_factor, 0.0, 1.0));
		FOG = vec4(max(fog_rgb, vec3(0.0)), fog_alpha);
	}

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

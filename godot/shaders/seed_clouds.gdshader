shader_type spatial;
render_mode unshaded, cull_disabled, blend_mix, depth_draw_never, fog_disabled;

// W2-01 Living Sky & Wind-Advected Volumetric Cloud Deck for Chronicles of the Cinder Crown.
// Dual-tier hybrid companion to SunshineClouds2:
// - Low / Medium / Planar Reflections / Offline Replay: sculpted cumulus raymarch + wispy cirrus.
// - High / Ultra live GPU (volumetric_clouds_active = true): yields lower cumulus to SunshineClouds2
//   while rendering high-altitude wispy cirrus, twin moons, starfield, Frostgate aurora,
//   Cinder Crown volcanic ash-glow plume, and 42/51 deg rainbows cleanly.
// Quality-tier fallback raymarch step budget:
//   Uniform budget: Low=4, Medium=8, High=16, Ultra=24.
//   WP-PERF-1 effective fallback march steps (with smooth screen-space step jitter):
//   Low=4, Medium=8, High=10 (trimmed from 16), Ultra=14 (trimmed from 24) (~38-42% lower ALU).

uniform float cloud_cover : hint_range(0.0, 1.0) = 0.38;
uniform vec2 wind_offset = vec2(0.0, 0.0);
uniform vec3 wind_direction = vec3(1.0, 0.0, 0.0);
global uniform vec3 seed_sun_dir;
// Retain this parameter for legacy calibration readback.
uniform vec3 sun_direction = vec3(-0.774, 0.326, -0.542);
uniform vec4 sun_color : source_color = vec4(1.0, 0.95, 0.86, 1.0);
uniform vec4 cloud_lit_color : source_color = vec4(0.96, 0.97, 0.99, 1.0);
uniform vec4 cloud_shadow_color : source_color = vec4(0.32, 0.38, 0.48, 1.0);
uniform bool far_plane_layer = false;
uniform sampler2D cloud_density_map : filter_linear_mipmap, repeat_enable;
uniform float solar_height : hint_range(-1.0, 1.0) = 0.32;
uniform float sky_energy : hint_range(0.0, 4.0) = 1.0;
uniform vec2 rainbow_cosines = vec2(0.743145, 0.629320);
uniform float primary_rainbow_strength : hint_range(0.0, 1.0) = 0.0;
uniform float secondary_rainbow_strength : hint_range(0.0, 1.0) = 0.0;
uniform float aurora_strength : hint_range(0.0, 1.0) = 0.0;
uniform float rain_darkening : hint_range(0.0, 1.0) = 0.0;
uniform float time_sec = 0.0;
uniform int cloud_steps : hint_range(4, 24) = 16;
uniform int shadow_quality : hint_range(0, 3) = 2;
uniform float scattering_anisotropy : hint_range(0.0, 0.95) = 0.65;

// WP-060-R linear HDR & single-pass compositor synchronization uniforms
uniform bool single_pass_compositor_active = false;
uniform vec4 sky_zenith_color : source_color = vec4(0.13, 0.30, 0.62, 1.0);
uniform vec4 sky_horizon_color : source_color = vec4(0.95, 0.69, 0.45, 1.0);
uniform float sun_energy : hint_range(0.0, 8.0) = 1.0;
uniform float ambient_sky_fill : hint_range(0.0, 2.0) = 0.42;
uniform float exposure_scale : hint_range(0.1, 4.0) = 1.0;

// W2-01 Living Sky & Celestial / Regional Biome Uniforms
uniform float cirrus_cover : hint_range(0.0, 1.0) = 0.30;
uniform float cloud_density_scale : hint_range(0.25, 2.5) = 1.0;
uniform vec4 cloud_tint : source_color = vec4(1.0, 1.0, 1.0, 1.0);
uniform bool volumetric_clouds_active = false;
uniform vec3 moon_direction = vec3(0.54, 0.56, 0.63);
uniform vec3 secondary_moon_direction = vec3(0.32, 0.44, 0.84);
uniform float moon_phase : hint_range(0.0, 1.0) = 0.68;
uniform float moon_strength : hint_range(0.0, 1.0) = 0.0;
uniform float star_strength : hint_range(0.0, 1.0) = 0.0;
uniform float ash_plume_strength : hint_range(0.0, 1.0) = 0.0;
uniform vec3 ash_plume_direction = vec3(0.38, 0.16, -0.91);

varying vec3 v_world_ray;

const mat2 CLOUD_OCTAVE_ROT = mat2(vec2(0.80, 0.60), vec2(-0.60, 0.80));
const mat2 CLOUD_DETAIL_ROT = mat2(vec2(0.6428, 0.7660), vec2(-0.7660, 0.6428));

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float value_noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	// Quintic C2 Hermite curve eliminates axis-aligned grid creases in procedural fallback.
	vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float cloud_fbm(vec2 p, int octaves) {
	if (far_plane_layer) {
		// Explicit LOD inside a divergent march. The same map is used for
		// lighting and density so high-frequency shadows stay registered.
		float level = float(4 - octaves) * 0.65;
		return textureLod(cloud_density_map, p / 16.0, level).r;
	}
	float total = 0.0;
	float norm = 0.0;
	float amp = 0.54;
	vec2 q = p;
	for (int i = 0; i < 4; i++) {
		if (i >= octaves) {
			break;
		}
		total += value_noise(q) * amp;
		norm += amp;
		// Rotate each octave to eliminate axis-aligned square/boxy puff artifacts.
		q = (CLOUD_OCTAVE_ROT * q) * 2.04 + vec2(1.73, -2.41);
		amp *= 0.49;
	}
	return total / max(norm, 0.001);
}

// WP-PERF-1 + Wave C26: Map quality-tier cloud_steps budget (Low=4, Medium=8, High=16, Ultra=24)
// to trimmed effective fallback march steps (Low=4, Medium=8, High=10, Ultra=12).
int resolve_effective_cloud_steps(int requested_steps) {
	int req = clamp(requested_steps, 4, 24);
	if (req <= 8) {
		return req;
	}
	if (req <= 16) {
		return 8 + (req - 8 + 2) / 4;
	}
	return min(12, 10 + (req - 16 + 2) / 4);
}

float hg_phase(float cos_theta, float g) {
	float g_c = clamp(g, -0.86, 0.86);
	float g2 = g_c * g_c;
	float denom = pow(max(1.0 + g2 - 2.0 * g_c * cos_theta, 0.002), 1.5);
	return clamp((1.0 - g2) / (12.56637 * denom), 0.0, 1.85);
}

vec3 rainbow_spectrum(float t) {
	// Continuous overlapping bands, red through yellow/green to blue/violet.
	vec3 lobes = max(vec3(0.0), 1.0 - abs(t - vec3(0.09, 0.44, 0.78)) * vec3(2.7, 2.8, 2.8));
	lobes.r += 0.37 * smoothstep(0.78, 1.0, t);
	return 0.13 + lobes * vec3(1.2, 1.0, 1.15);
}

// Crisp celestial moon disc with lunar phase terminator, subtle maria, and Mie halo.
vec3 render_moon(vec3 ray, vec3 raw_dir, float cos_radius, float phase, vec3 tint, float halo_scale) {
	if (length(raw_dir) < 1e-4) {
		return vec3(0.0);
	}
	vec3 m_dir = normalize(raw_dir);
	if (m_dir.y < -0.05) {
		return vec3(0.0);
	}
	float cos_m = dot(ray, m_dir);
	float horizon_vis = smoothstep(-0.02, 0.08, m_dir.y);
	// Soft atmospheric Mie halo around the moon (strictly positive pow base for Vulkan safety).
	float halo = 0.0;
	if (cos_m > 0.001) {
		float cos_pos = max(cos_m, 0.001);
		float cos_gate = smoothstep(0.001, 0.04, cos_m);
		halo = (pow(cos_pos, 64.0) * 0.42 + pow(cos_pos, 10.0) * 0.095) * cos_gate * halo_scale;
	}
	vec3 out_col = tint * halo;

	if (cos_m > cos_radius - 0.0015) {
		vec3 ref_up = (abs(m_dir.y) < 0.96) ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
		vec3 right = normalize(cross(ref_up, m_dir));
		vec3 up = cross(m_dir, right);
		float sin_r = sqrt(max(1e-6, 1.0 - cos_radius * cos_radius));
		vec2 uv = vec2(dot(ray, right), dot(ray, up)) / sin_r;
		float r = length(uv);
		if (r <= 1.08) {
			float disc_mask = 1.0 - smoothstep(0.90, 1.02, r);
			vec2 clamped_uv = uv / max(1.0, r);
			float nz = sqrt(max(0.0, 1.0 - dot(clamped_uv, clamped_uv)));
			vec3 n_sphere = vec3(clamped_uv.x, clamped_uv.y, nz);
			float phase_angle = (1.0 - clamp(phase, 0.0, 1.0)) * 3.14159265;
			vec3 l_dir = normalize(vec3(sin(phase_angle), 0.16, cos(phase_angle)));
			float ndotl = smoothstep(-0.06, 0.22, dot(n_sphere, l_dir));
			float maria = mix(0.76, 1.08, value_noise(clamped_uv * 3.4 + vec2(2.3, 4.1)));
			float crater_fine = mix(0.92, 1.06, value_noise(clamped_uv * 9.2 + vec2(7.1, 1.9)));
			float limb = mix(0.72, 1.0, pow(max(nz, 0.001), 0.42));
			float earthshine = 0.055 * (1.0 - ndotl);
			float lit = (ndotl * 1.55 + earthshine) * maria * crater_fine * limb;
			out_col += tint * lit * disc_mask;
		}
	}
	return out_col * horizon_vis;
}

// Multi-magnitude twinkling starfield + faint galactic veil + twin moons + Frostgate aurora.
vec3 night_radiance(vec3 ray, float eff_stars, float eff_moon, float eff_aurora) {
	vec2 polar = ray.xz / (1.0 + max(ray.y, 0.0));
	vec3 radiance = vec3(0.0);

	if (eff_stars > 0.001) {
		// Primary bright stars with warm/cool spectral tint and subtle twinkle
		vec2 cell_a = polar * 175.0;
		vec2 id_a = floor(cell_a);
		float seed_a = hash21(id_a);
		float mag_a = smoothstep(0.984, 1.0, seed_a);
		float shape_a = 1.0 - smoothstep(0.02, 0.19, length(fract(cell_a) - 0.5));
		float twinkle_a = 0.80 + 0.20 * sin(time_sec * (1.6 + seed_a * 2.8) + seed_a * 41.0);
		vec3 star_col_a = mix(vec3(0.68, 0.82, 1.0), vec3(1.0, 0.90, 0.74), fract(seed_a * 37.3));
		radiance += star_col_a * mag_a * shape_a * twinkle_a * 0.92 * eff_stars;

		// Secondary finer star layer for rich night sky depth
		if (shadow_quality >= 1) {
			vec2 cell_b = (polar + vec2(0.37, -0.21)) * 310.0;
			vec2 id_b = floor(cell_b);
			float seed_b = hash21(id_b + vec2(17.3, 9.1));
			float mag_b = smoothstep(0.987, 1.0, seed_b);
			float shape_b = 1.0 - smoothstep(0.02, 0.22, length(fract(cell_b) - 0.5));
			radiance += vec3(0.66, 0.78, 0.98) * mag_b * shape_b * 0.48 * eff_stars;

			// Faint dusty galactic band arching diagonally overhead (zero pow(neg, 2.0))
			vec3 gal_axis = normalize(vec3(0.42, 0.52, -0.74));
			float gal_d = dot(ray, gal_axis) * 4.2;
			float band = exp(-(gal_d * gal_d));
			float dust = value_noise(polar * 6.5 + vec2(3.2, -1.4)) * value_noise(polar * 14.0 + vec2(-2.1, 5.7));
			radiance += vec3(0.11, 0.15, 0.24) * band * dust * 0.32 * eff_stars;
		}
	}

	if (eff_moon > 0.001) {
		// Primary silver-ivory moon + smaller pale-amber companion moon
		radiance += render_moon(ray, moon_direction, 0.99942, moon_phase, vec3(0.92, 0.95, 1.0), 1.0) * eff_moon;
		float companion_phase = fract(moon_phase + 0.22);
		radiance += render_moon(ray, secondary_moon_direction, 0.99978, companion_phase, vec3(0.98, 0.84, 0.68), 0.52) * eff_moon * 0.82;
	}

	// Frostgate alpine aurora ribbons (single curtain on Low/Medium, rich dual-curtain on High/Ultra)
	if (eff_aurora > 0.001) {
		float u1 = polar.x * 5.4 + time_sec * 0.016;
		float fold1 = 0.17 * sin(u1 * 1.6) + 0.055 * sin(u1 * 4.8 + time_sec * 0.042);
		float h1 = polar.y + 0.46 - fold1;
		float veil1 = smoothstep(-0.036, 0.010, h1) * (1.0 - smoothstep(0.0, 0.23, h1));
		float strands1 = value_noise(vec2(u1 * 32.0, h1 * 2.1 + time_sec * 0.19));
		vec3 aurora_col1 = mix(vec3(0.06, 0.82, 0.52), vec3(0.36, 0.12, 0.62), smoothstep(0.0, 0.16, h1));
		radiance += aurora_col1 * veil1 * (0.28 + strands1 * 0.95) * eff_aurora;

		if (shadow_quality >= 2) {
			float u2 = polar.x * 4.2 - time_sec * 0.011 + 1.9;
			float fold2 = 0.14 * cos(u2 * 1.9) + 0.045 * sin(u2 * 5.6 - time_sec * 0.036);
			float h2 = polar.y + 0.26 - fold2;
			float veil2 = smoothstep(-0.030, 0.012, h2) * (1.0 - smoothstep(0.0, 0.19, h2));
			float strands2 = value_noise(vec2(u2 * 28.0 + 4.3, h2 * 1.9 + time_sec * 0.15));
			vec3 aurora_col2 = mix(vec3(0.08, 0.68, 0.78), vec3(0.46, 0.16, 0.68), smoothstep(0.0, 0.14, h2));
			radiance += aurora_col2 * veil2 * (0.20 + strands2 * 0.75) * eff_aurora * 0.72;
		}
	}

	return radiance;
}

// Cinder Crown volcanic ash-glow plume rising from the caldera horizon.
vec4 eval_ash_plume(vec3 ray, float horizon_fade) {
	if (ash_plume_strength <= 0.001) {
		return vec4(0.0);
	}
	vec3 p_dir = (length(ash_plume_direction) > 1e-4) ? normalize(ash_plume_direction) : normalize(vec3(0.38, 0.16, -0.91));
	vec2 horiz_dir = normalize(vec2(p_dir.x, p_dir.z) + vec2(1e-5, 0.0));
	vec2 horiz_perp = vec2(-horiz_dir.y, horiz_dir.x);
	vec2 ray_xz = normalize(ray.xz + vec2(1e-5, 0.0));
	float forward = dot(ray_xz, horiz_dir);
	if (forward <= 0.25) {
		return vec4(0.0);
	}
	float lateral = dot(ray_xz, horiz_perp);
	float y = clamp(ray.y, 0.0, 0.70);
	// Plume column widens into an anvil canopy as it rises into upper winds
	float wind_shear = dot(wind_direction.xz, horiz_perp) * y * 0.34;
	float half_width = mix(0.11, 0.42, smoothstep(0.0, 0.46, y));
	float lat_dist = abs(lateral - wind_shear) / max(half_width, 0.02);
	float col_mask = (1.0 - smoothstep(0.45, 1.15, lat_dist)) * (1.0 - smoothstep(0.32, 0.62, y));
	if (col_mask <= 0.001) {
		return vec4(0.0);
	}
	vec2 billow_uv = vec2(lateral * 4.8 - wind_shear * 2.0, y * 5.2 - time_sec * 0.045);
	float n1 = cloud_fbm(billow_uv + vec2(7.3, 2.1), 3);
	float n2 = value_noise(billow_uv * 2.6 + vec2(-1.8, -time_sec * 0.07));
	float density = smoothstep(0.24, 0.72, n1 * 0.72 + n2 * 0.28) * col_mask;
	float alpha = clamp(density * ash_plume_strength * 0.88 * smoothstep(0.002, 0.06, ray.y), 0.0, 0.92);

	// Charred basalt-ash body + warm caldera ember underglow near base & turbulent ridges
	float base_glow = (1.0 - smoothstep(0.01, 0.26, y)) * smoothstep(0.18, 0.78, n2);
	float ridge_glow = (1.0 - smoothstep(0.05, 0.40, y)) * pow(max(1.0 - n1, 0.001), 1.8) * 0.48;
	vec3 smoke_col = mix(vec3(0.075, 0.068, 0.072), vec3(0.22, 0.17, 0.15), smoothstep(-0.08, 0.28, solar_height));
	vec3 ember_col = vec3(1.05, 0.34, 0.08) * (base_glow * 1.35 + ridge_glow) * (0.65 + 0.55 * (1.0 - smoothstep(-0.06, 0.22, solar_height)));
	vec3 plume_rgb = (smoke_col + ember_col) * horizon_fade;
	return vec4(plume_rgb, alpha);
}

void vertex() {
	if (far_plane_layer) {
		// Godot reverse-Z: depth-tested against opaque terrain, no scene-depth
		// readback, no near/far clipping or world-space translation on teleports.
		vec4 near_point = INV_PROJECTION_MATRIX * vec4(VERTEX.xy, 1.0, 1.0);
		v_world_ray = mat3(INV_VIEW_MATRIX) * near_point.xyz;
		POSITION = vec4(VERTEX.xy, CLIP_SPACE_FAR, 1.0);
	} else {
		v_world_ray = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz - CAMERA_POSITION_WORLD;
		POSITION = PROJECTION_MATRIX * MODELVIEW_MATRIX * vec4(VERTEX, 1.0);
	}
}

void fragment() {
	vec3 view_dir = normalize(v_world_ray);
	if (view_dir.y <= 0.0) {
		discard;
	}
	vec3 sun_dir = (length(seed_sun_dir) > 1e-4) ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);

	float horizon_fade = smoothstep(0.005, 0.16, view_dir.y);
	vec2 projected_xz = view_dir.xz / sqrt(view_dir.y * view_dir.y + 0.008);
	vec2 wind_drift = vec2(11.82, -5.6) - wind_offset;

	int steps = resolve_effective_cloud_steps(cloud_steps);
	int octaves = shadow_quality >= 3 ? 4 : (shadow_quality >= 1 ? 3 : 2);
	int detail_octaves = shadow_quality >= 1 ? 2 : 1;
	float inv_steps = 1.0 / float(steps);
	// Smooth interleaved-gradient step jitter eliminates slice banding at 8/10/12 fallback steps.
	float step_jitter = fract(52.9829189 * fract(dot(FRAGCOORD.xy, vec2(0.06711056, 0.00583715))));
	float jitter_offset = mix(0.18, 0.82, step_jitter);

	float transmittance = 1.0;
	float scattered_light = 0.0;
	float belly_accum = 0.0;
	float cos_sun = dot(view_dir, sun_dir);
	float g_fwd = clamp(scattering_anisotropy, 0.0, 0.80);
	float dual_hg = mix(hg_phase(cos_sun, g_fwd), hg_phase(cos_sun, -0.24), 0.26);
	float silver_hg = hg_phase(cos_sun, 0.84);
	float phase = clamp(mix(0.30, dual_hg * 4.4, 0.68), 0.18, 2.25);

	// Macro cloud-bank envelope (1 lookup/pixel): clusters fair-weather cumulus into organic
	// drifting archipelagos and bands instead of isolated boxy grid puffs.
	float clamped_cover = clamp(cloud_cover, 0.0, 1.0);
	float storm_thick = smoothstep(0.56, 0.92, max(clamped_cover, rain_darkening));
	vec2 macro_uv = (CLOUD_OCTAVE_ROT * projected_xz) * 0.34 + wind_drift * 0.44 + vec2(2.7, -4.3);
	float macro_bank = cloud_fbm(macro_uv, 2);
	float bank_bias = (0.50 - macro_bank) * mix(0.20, 0.06, storm_thick);

	// Lifted cumulus puff remap so fair-weather skies (0.34-0.42) stay sculpted and painterly,
	// while storm/overcast decks (0.78-0.94) thicken into cohesive multi-layered ceilings.
	float threshold = clamp(mix(0.63, 0.21, clamped_cover) + bank_bias, 0.12, 0.84);
	// A sunshower requires a break towards the light, not a hole at the bow.
	threshold += smoothstep(0.945, 0.999, cos_sun) * min(0.42, primary_rainbow_strength * 2.0);

	if (!volumetric_clouds_active && clamped_cover > 0.005) {
		float dens_scale = clamp(cloud_density_scale, 0.25, 2.5);
		float base_rise = mix(0.18, 0.10, storm_thick);
		float dome_top = mix(0.50, 0.66, storm_thick);
		float deck_ext_scale = mix(5.4, 6.4, storm_thick);
		for (int s = 0; s < 14; s++) {
			if (s >= steps) {
				break;
			}
			float h_frac = (float(s) + jitter_offset) * inv_steps;
			vec2 sample_uv = projected_xz * (0.90 + h_frac * 0.32) + wind_drift + wind_direction.xz * (h_frac * 0.12);
			float n_base = cloud_fbm(sample_uv, octaves);
			// Rotated 2-octave billow-erosion detail breaks up tiling and carves wispy cauliflower edges,
			// skipped on clearly empty sky samples where erosion cannot cross the puff threshold.
			float n_sculpted = n_base;
			if (n_base > threshold - 0.20) {
				vec2 detail_uv = (CLOUD_DETAIL_ROT * sample_uv) * 2.15 + vec2(5.1, -3.4) + wind_direction.xz * (h_frac * 0.24);
				float n_detail = cloud_fbm(detail_uv, detail_octaves);
				float erosion_w = mix(0.16, 0.34, h_frac) * (1.0 - 0.42 * storm_thick);
				n_sculpted = n_base + (n_detail - 0.52) * erosion_w;
			}

			// Flat condensation base + billowing cauliflower dome; merges smoothly in overcast/storm.
			float height_profile = smoothstep(0.0, base_rise, h_frac) * (1.0 - smoothstep(dome_top, 1.0, h_frac));
			float raw_puff = max(0.0, (n_sculpted - threshold) / max(0.18, 1.0 - threshold));
			// Soft feathered silhouette erosion without hard square clipping.
			float puff = raw_puff * (0.60 + 0.58 * smoothstep(0.06, 0.58, raw_puff));
			// Cohesive stratocumulus under-veil during heavy overcast/rain/storm.
			float stratus_floor = storm_thick * 0.22 * smoothstep(0.02, 0.16, h_frac) * (1.0 - smoothstep(0.28, 0.58, h_frac)) * smoothstep(0.20, 0.72, n_base);
			float density = (puff * 2.40 * height_profile + stratus_floor) * dens_scale;

			if (density > 0.001) {
				float sun_shadow = 1.0;
				float multi_scatter = 0.0;
				if (shadow_quality > 0) {
					vec2 shadow_uv = sample_uv + sun_dir.xz * 0.14;
					float sun_n = cloud_fbm(shadow_uv, 2);
					float sun_occ = max(0.0, (sun_n - threshold) * 2.10);
					// Beer-Powder self-shadowing + 2nd-octave multi-scatter keeps thick clouds luminous & sculpted.
					float beer = exp(-sun_occ * (0.86 + 0.32 * float(shadow_quality)));
					float beer_multi = exp(-sun_occ * 0.32) * 0.36;
					float powder = mix(1.0, 1.0 - exp(-sun_occ * 2.3), 0.38);
					sun_shadow = max(max(beer, beer_multi) * (0.72 + 0.42 * powder), 0.12);
					multi_scatter = beer_multi * (1.0 - 0.50 * rain_darkening);
				}
				float step_ext = exp(-density * inv_steps * deck_ext_scale);
				float step_weight = transmittance * (1.0 - step_ext);
				float lit_contrib = 0.15 + 0.36 * h_frac + (0.64 * sun_shadow + 0.18 * multi_scatter) * phase;
				scattered_light += step_weight * lit_contrib;
				belly_accum += step_weight * (1.0 - smoothstep(0.05, 0.62, h_frac));
				transmittance *= step_ext;
				if (transmittance < 0.02) {
					break;
				}
			}
		}
	}

	float daylight = smoothstep(-0.08, 0.15, solar_height);
	float golden_w = smoothstep(-0.04, 0.04, solar_height) * (1.0 - smoothstep(0.14, 0.36, solar_height)) * (1.0 - 0.72 * rain_darkening);
	float cloud_alpha = (1.0 - transmittance) * horizon_fade;
	float sun_rad_scale = clamp(sun_energy * 0.48, 0.0, 2.4) * mix(0.18, 1.0, daylight);
	vec3 lit_tint = mix(cloud_lit_color.rgb, cloud_lit_color.rgb * 0.46, rain_darkening) * sun_color.rgb * sun_rad_scale * cloud_tint.rgb;
	vec3 sky_bounce = mix(sky_horizon_color.rgb, sky_zenith_color.rgb, 0.60) * sky_energy * clamp(ambient_sky_fill, 0.12, 1.5);
	vec3 shadow_base = cloud_shadow_color.rgb * mix(0.026, 1.0, daylight) * (1.0 - 0.48 * rain_darkening) * cloud_tint.rgb;
	vec3 shadow_tint = mix(shadow_base, sky_bounce, mix(0.56, 0.30, rain_darkening));

	float inv_opacity = 1.0 / max(0.001, 1.0 - transmittance);
	float lit_fraction = clamp(scattered_light * inv_opacity, 0.0, 1.0);
	float belly_fraction = clamp(belly_accum * inv_opacity, 0.0, 1.0);
	vec3 deck = mix(shadow_tint, lit_tint, lit_fraction);

	// Warm golden-hour underbelly glow illuminated from below by horizon bounce & low sun.
	if (golden_w > 0.001) {
		float sun_align = 0.42 + 0.58 * smoothstep(-0.35, 0.85, cos_sun);
		vec3 underbelly_col = mix(sky_horizon_color.rgb, sun_color.rgb, 0.52) * max(sky_energy, 0.65) * cloud_tint.rgb;
		deck = mix(deck, max(deck, underbelly_col * 0.82), belly_fraction * golden_w * sun_align * 0.62);
	}

	// Crisp silver-lining forward scattering on thin sun-facing cumulus rims (bounded safely for AgX HDR).
	float silver_rim = clamp(silver_hg * 2.1, 0.0, 1.35) * (0.35 + 0.65 * transmittance) * (1.0 - 0.62 * rain_darkening);
	deck += lit_tint * (min(1.25, phase) * transmittance * 0.46 + silver_rim * 0.34) * (1.0 - 0.52 * rain_darkening);

	float to_horizon = 1.0 - smoothstep(0.02, 0.34, view_dir.y);
	deck = mix(deck, sky_horizon_color.rgb * sky_energy, to_horizon * (single_pass_compositor_active ? 0.58 : 0.48));
	vec3 premul = deck * cloud_alpha;

	// High-altitude curl-warped wispy cirrus streak layer (active on ALL tiers when cirrus_cover > 0.01)
	float eff_cirrus = clamp(cirrus_cover, 0.0, 1.0);
	if (eff_cirrus > 0.01) {
		vec2 w_dir = normalize(wind_direction.xz + vec2(1e-4, 0.0));
		vec2 w_perp = vec2(-w_dir.y, w_dir.x);
		vec2 sheared_xz = vec2(dot(projected_xz, w_dir) * 0.48, dot(projected_xz, w_perp) * 2.65);
		vec2 high_uv = sheared_xz - 0.32 * wind_offset;
		// Gentle wind-curl warp turns straight lines into natural mare's-tail cirrus wisps.
		vec2 cirrus_warp = vec2(
			cloud_fbm(high_uv * 0.75 + vec2(1.7, 8.2), 2) - 0.5,
			cloud_fbm(high_uv * 0.75 + vec2(-6.4, 2.9), 2) - 0.5
		) * 0.62;
		vec2 warped_uv = high_uv + cirrus_warp;
		float c_base = cloud_fbm(warped_uv + vec2(4.1, 3.9), 2);
		float c_wisp = cloud_fbm((CLOUD_DETAIL_ROT * warped_uv) * 2.05 + vec2(-2.3, 6.4), 2);
		float c_thresh = mix(0.66, 0.38, eff_cirrus);
		float cirrus = smoothstep(c_thresh, c_thresh + 0.34, c_base * 0.64 + c_wisp * 0.36);
		float high_alpha = cirrus * mix(0.18, 0.42, eff_cirrus) * (1.0 - cloud_alpha) * horizon_fade * (1.0 - 0.48 * rain_darkening);
		vec3 cirrus_warm = mix(lit_tint, mix(sky_horizon_color.rgb, sun_color.rgb, 0.45) * max(sky_energy, 0.70), golden_w * 0.58);
		vec3 cirrus_col = mix(sky_bounce, cirrus_warm, 0.78) + lit_tint * clamp(silver_hg * 0.45, 0.0, 0.42) * (1.0 - rain_darkening);
		premul += high_alpha * cirrus_col;
		cloud_alpha += high_alpha;
	}

	// Night cosmos: multi-magnitude starfield, crisp twin moons, and Frostgate alpine aurora.
	float night_gate = smoothstep(0.04, 0.22, -solar_height);
	float eff_stars = max(star_strength, night_gate * (1.0 - rain_darkening * 0.85));
	float eff_moon = max(moon_strength, night_gate * (1.0 - rain_darkening * 0.70));
	float eff_aurora = aurora_strength * smoothstep(0.02, 0.16, -solar_height);
	if (eff_stars > 0.001 || eff_moon > 0.001 || eff_aurora > 0.001) {
		float sky_clear = 1.0 - cloud_alpha;
		vec3 night = night_radiance(view_dir, eff_stars, eff_moon, eff_aurora) * horizon_fade * sky_clear;
		premul += night;
		cloud_alpha += min(1.0 - cloud_alpha, max(night.r, max(night.g, night.b)));
	}

	// Cinder Crown volcanic ash-glow plume along caldera horizon.
	if (ash_plume_strength > 0.001) {
		vec4 plume = eval_ash_plume(view_dir, horizon_fade);
		if (plume.a > 0.001) {
			premul = premul * (1.0 - plume.a) + plume.rgb * plume.a;
			cloud_alpha = clamp(cloud_alpha + (1.0 - cloud_alpha) * plume.a, 0.0, 1.0);
		}
	}

	// Cosine-space cones around -sun. Larger angular radius means smaller
	// cosine. Red is outside at 42 degrees, inside at 51 degrees (reversed).
	if (primary_rainbow_strength > 0.001 && solar_height > 0.0 && cos_sun < -0.56) {
		float anti_cos = -cos_sun;
		float primary = (anti_cos - rainbow_cosines.x) / 0.019;
		float secondary = (anti_cos - rainbow_cosines.y) / 0.023;
		float foot = smoothstep(0.002, 0.12, view_dir.y);
		float opacity = primary_rainbow_strength * (1.0 - smoothstep(0.54, 1.0, abs(primary)));
		float spectrum = 0.5 + primary * 0.5;
		if (shadow_quality >= 2 && abs(secondary) < 1.0) {
			opacity = secondary_rainbow_strength * (1.0 - smoothstep(0.48, 1.0, abs(secondary)));
			spectrum = 0.5 - secondary * 0.5;
		}
		opacity *= foot;
		premul = mix(premul, rainbow_spectrum(clamp(spectrum, 0.0, 1.0)), opacity);
		cloud_alpha += (1.0 - cloud_alpha) * opacity;
	}

	// Straight-alpha output. Environment applies camera exposure exactly once.
	ALBEDO = max(premul / max(0.0001, cloud_alpha), vec3(0.0));
	ALPHA = clamp(cloud_alpha, 0.0, 1.0);
}

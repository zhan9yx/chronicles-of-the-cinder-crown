shader_type spatial;
render_mode unshaded, cull_disabled, blend_mix, depth_draw_never, fog_disabled;

// Wind-advected volumetric cloud deck for Chronicles of the Cinder Crown (Wave 213A + WP-060-R).
// Quality-tier raymarch step budget: Low=4, Medium=8, High=16, Ultra=24.
// Synchronized single-source sun direction and linear HDR sky-bounce radiance.

uniform float cloud_cover : hint_range(0.0, 1.0) = 0.45;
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

varying vec3 v_world_ray;

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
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

float cloud_fbm(vec2 p, int octaves) {
	if (far_plane_layer) {
		// Explicit LOD inside a divergent march. The same map is used for
		// lighting and density so the high-frequency shadows stay registered.
		float level = float(4 - octaves) * 0.65;
		return textureLod(cloud_density_map, p / 16.0, level).r;
	}
	float total = 0.0;
	float amp = 0.55;
	float freq = 1.0;
	for (int i = 0; i < 4; i++) {
		if (i >= octaves) {
			break;
		}
		total += value_noise(p * freq) * amp;
		freq *= 2.07;
		amp *= 0.48;
	}
	return total;
}

float hg_phase(float cos_theta, float g) {
	float g2 = g * g;
	float denom = pow(max(1.0 + g2 - 2.0 * g * cos_theta, 0.001), 1.5);
	return (1.0 - g2) / (12.56637 * denom);
}

vec3 rainbow_spectrum(float t) {
	// Continuous overlapping bands, red through yellow/green to blue/violet.
	vec3 lobes = max(vec3(0.0), 1.0 - abs(t - vec3(0.09, 0.44, 0.78)) * vec3(2.7, 2.8, 2.8));
	lobes.r += 0.37 * smoothstep(0.78, 1.0, t);
	return 0.13 + lobes * vec3(1.2, 1.0, 1.15);
}

// Cosmos behind both decks. The polar projection is seam-free across north,
// so neither the star field nor the folded curtain swims with the camera.
vec3 night_radiance(vec3 ray) {
	vec2 polar = ray.xz / (1.0 + max(ray.y, 0.0));
	vec2 cell = polar * 185.0;
	float seed = hash21(floor(cell));
	float star = smoothstep(0.986, 1.0, seed) * (1.0 - smoothstep(0.02, 0.19, length(fract(cell) - 0.5)));
	vec3 radiance = vec3(0.62, 0.78, 1.0) * star * 0.65;
	if (aurora_strength > 0.001 && shadow_quality >= 2) {
		float u = polar.x * 6.0 + time_sec * 0.014;
		float fold = 0.18 * sin(u * 1.7) + 0.055 * sin(u * 5.0 + time_sec * 0.04);
		float h = polar.y + 0.52 - fold;
		float veil = smoothstep(-0.034, 0.008, h) * (1.0 - smoothstep(0.0, 0.20, h));
		float strands = value_noise(vec2(u * 35.0, h * 1.7 + time_sec * 0.18));
		radiance += mix(vec3(0.05, 0.7, 0.46), vec3(0.27, 0.09, 0.52), smoothstep(0.0, 0.14, h))
			* veil * (0.24 + strands) * aurora_strength;
	}
	return radiance;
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

	float horizon_fade = smoothstep(0.005, 0.17, view_dir.y);
	vec2 projected_xz = view_dir.xz / sqrt(view_dir.y * view_dir.y + 0.008);
	vec2 wind_drift = vec2(11.82, -5.6) - wind_offset;

	int steps = clamp(cloud_steps, 4, 24);
	int octaves = shadow_quality >= 2 ? 4 : (shadow_quality == 1 ? 3 : 2);
	float inv_steps = 1.0 / float(steps);

	float transmittance = 1.0;
	float scattered_light = 0.0;
	float cos_sun = dot(view_dir, sun_dir);
	float phase = mix(0.25, hg_phase(cos_sun, scattering_anisotropy) * 4.5, 0.65);

	float threshold = mix(0.71, 0.27, clamp(cloud_cover, 0.0, 1.0));
	// A sunshower requires a break towards the light, not a hole at the bow.
	threshold += smoothstep(0.945, 0.999, cos_sun) * min(0.42, primary_rainbow_strength * 2.0);

	for (int s = 0; s < 24; s++) {
		if (s >= steps) {
			break;
		}
		float h_frac = (float(s) + 0.5) * inv_steps;
		vec2 sample_uv = projected_xz * (0.95 + h_frac * 0.28) + wind_drift + wind_direction.xz * (h_frac * 0.09);
		float n = cloud_fbm(sample_uv, octaves);
		float height_profile = sin(h_frac * 3.14159265);
		float density = max(0.0, (n - threshold) * 2.4) * height_profile;

		if (density > 0.001) {
			float sun_shadow = 1.0;
			if (shadow_quality > 0) {
				vec2 shadow_uv = sample_uv + sun_dir.xz * 0.14;
				float sun_n = cloud_fbm(shadow_uv, max(octaves - 1, 2));
				float sun_occ = max(0.0, (sun_n - threshold) * 2.0);
				sun_shadow = exp(-sun_occ * (0.9 + 0.35 * float(shadow_quality)));
			}
			float step_ext = exp(-density * inv_steps * 5.4);
			float lit_contrib = (1.0 - step_ext) * (0.15 + 0.35 * h_frac + 0.65 * sun_shadow * phase);
			scattered_light += transmittance * lit_contrib;
			transmittance *= step_ext;
			if (transmittance < 0.02) {
				break;
			}
		}
	}

	float daylight = smoothstep(-0.07, 0.16, solar_height);
	float cloud_alpha = (1.0 - transmittance) * horizon_fade;
	float sun_rad_scale = clamp(sun_energy * 0.48, 0.0, 2.4) * mix(0.18, 1.0, daylight);
	vec3 lit_tint = mix(cloud_lit_color.rgb, cloud_lit_color.rgb * 0.52, rain_darkening) * sun_color.rgb * sun_rad_scale;
	vec3 sky_bounce = mix(sky_horizon_color.rgb, sky_zenith_color.rgb, 0.62) * sky_energy * clamp(ambient_sky_fill, 0.12, 1.5);
	vec3 shadow_base = cloud_shadow_color.rgb * mix(0.018, 1.0, daylight) * (1.0 - 0.45 * rain_darkening);
	vec3 shadow_tint = mix(shadow_base, sky_bounce, 0.58);
	float lit_fraction = scattered_light / max(0.001, 1.0 - transmittance);
	vec3 deck = mix(shadow_tint, lit_tint, min(lit_fraction, 1.0));
	// Thin sun-facing rims stay HDR, thick cores attenuate direct light.
	deck += lit_tint * min(1.35, phase) * transmittance * 0.58;
	float to_horizon = 1.0 - smoothstep(0.02, 0.32, view_dir.y);
	deck = mix(deck, sky_horizon_color.rgb * sky_energy, to_horizon * (single_pass_compositor_active ? 0.58 : 0.46));
	vec3 premul = deck * cloud_alpha;
	// An independent, slower high-altitude streak layer behind the cumulus.
	if (shadow_quality >= 1) {
		vec2 high_uv = projected_xz * vec2(0.65, 2.8) - 0.36 * wind_offset;
		float cirrus = smoothstep(0.46, 0.82, cloud_fbm(high_uv + vec2(4.1, 3.9), 2));
		float high_alpha = cirrus * 0.31 * (1.0 - cloud_alpha) * horizon_fade;
		premul += high_alpha * mix(sky_bounce, lit_tint, 0.74);
		cloud_alpha += high_alpha;
	}
	if (solar_height < -0.06 && shadow_quality >= 1) {
		vec3 night = night_radiance(view_dir) * smoothstep(0.06, 0.24, -solar_height) * horizon_fade * (1.0 - cloud_alpha);
		premul += night;
		cloud_alpha += min(1.0 - cloud_alpha, max(night.r, max(night.g, night.b)));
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

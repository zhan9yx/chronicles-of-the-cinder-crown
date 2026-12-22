shader_type spatial;
render_mode unshaded, cull_disabled, blend_mix, depth_draw_never;

// Wind-advected volumetric cloud deck for Chronicles of the Cinder Crown (Wave 213A + WP-060-R).
// Quality-tier raymarch step budget: Low=4, Medium=8, High=16, Ultra=24.
// Synchronized single-source sun direction and linear HDR sky-bounce radiance.

uniform float cloud_cover : hint_range(0.0, 1.0) = 0.45;
uniform vec2 wind_offset = vec2(0.0, 0.0);
uniform vec3 wind_direction = vec3(1.0, 0.0, 0.0);
uniform vec3 sun_direction = vec3(-0.774, 0.326, -0.542);
uniform vec4 sun_color : source_color = vec4(1.0, 0.95, 0.86, 1.0);
uniform vec4 cloud_lit_color : source_color = vec4(0.96, 0.97, 0.99, 1.0);
uniform vec4 cloud_shadow_color : source_color = vec4(0.32, 0.38, 0.48, 1.0);
uniform float secondary_rainbow_strength : hint_range(0.0, 1.0) = 0.0;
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

varying vec3 v_world_pos;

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
	vec3 c_red = vec3(0.95, 0.25, 0.20);
	vec3 c_green = vec3(0.25, 0.88, 0.42);
	vec3 c_blue = vec3(0.26, 0.48, 0.96);
	vec3 lower = mix(c_red, c_green, clamp(t * 2.0, 0.0, 1.0));
	return mix(lower, c_blue, clamp((t - 0.5) * 2.0, 0.0, 1.0));
}

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec3 view_dir = normalize(v_world_pos - CAMERA_POSITION_WORLD);
	vec3 sun_dir = (length(sun_direction) > 1e-4) ? normalize(sun_direction) : vec3(0.0, 1.0, 0.0);

	float horizon_fade = smoothstep(0.02, 0.22, view_dir.y);
	vec2 projected_xz = view_dir.xz / max(view_dir.y, 0.14);
	vec2 wind_drift = wind_offset + wind_direction.xz * (time_sec * 0.012);

	int steps = clamp(cloud_steps, 4, 24);
	int octaves = shadow_quality >= 2 ? 4 : (shadow_quality == 1 ? 3 : 2);
	float inv_steps = 1.0 / float(steps);

	float transmittance = 1.0;
	float scattered_light = 0.0;
	float cos_sun = dot(view_dir, sun_dir);
	float phase = mix(0.25, hg_phase(cos_sun, scattering_anisotropy) * 4.5, 0.65);

	float threshold = mix(0.76, 0.24, clamp(cloud_cover, 0.0, 1.0));

	for (int s = 0; s < 24; s++) {
		if (s >= steps) {
			break;
		}
		float h_frac = (float(s) + 0.5) * inv_steps;
		vec2 sample_uv = projected_xz * (0.42 + h_frac * 0.18) + wind_drift * (1.0 + h_frac * 0.25);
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
			float step_ext = exp(-density * inv_steps * 4.5);
			float lit_contrib = (1.0 - step_ext) * (0.28 + 0.72 * sun_shadow * phase);
			scattered_light += transmittance * lit_contrib;
			transmittance *= step_ext;
			if (transmittance < 0.02) {
				break;
			}
		}
	}

	float cloud_alpha = (1.0 - transmittance) * horizon_fade;
	float sun_rad_scale = clamp(mix(1.0, sun_energy * 0.48, single_pass_compositor_active ? 1.0 : 0.0), 0.35, 2.4);
	vec3 lit_tint = mix(cloud_lit_color.rgb, cloud_lit_color.rgb * 0.52, rain_darkening) * sun_color.rgb * sun_rad_scale;
	vec3 sky_bounce = mix(sky_horizon_color.rgb, sky_zenith_color.rgb, 0.45) * clamp(ambient_sky_fill, 0.12, 1.5);
	vec3 shadow_base = mix(cloud_shadow_color.rgb, cloud_shadow_color.rgb * 0.55, rain_darkening);
	vec3 shadow_tint = single_pass_compositor_active ? mix(shadow_base, sky_bounce, 0.58) : shadow_base;
	vec3 final_col = mix(shadow_tint, lit_tint, clamp(scattered_light * 1.4, 0.0, 1.0));

	// Smooth linear HDR horizon atmosphere convergence when unified compositor is active
	// (clouds do not write scene depth, so they blend once cleanly with horizon radiance)
	if (single_pass_compositor_active) {
		float dist_horizon_blend = 1.0 - smoothstep(0.04, 0.30, view_dir.y);
		vec3 horizon_rad = mix(sky_horizon_color.rgb, sun_color.rgb, clamp(max(cos_sun, 0.0) * 0.35, 0.0, 0.45));
		final_col = mix(final_col, horizon_rad, dist_horizon_blend * 0.55);
		final_col *= clamp(exposure_scale, 0.5, 2.0);
	}

	// Secondary rainbow arc near ~51 deg around anti-solar vector when active
	if (secondary_rainbow_strength > 0.001 && view_dir.y > 0.02) {
		float anti_cos = dot(view_dir, -sun_dir);
		float arc_band = 1.0 - smoothstep(0.0, 0.045, abs(anti_cos - 0.629));
		float band_t = clamp((anti_cos - 0.584) / 0.09, 0.0, 1.0);
		vec3 rb_col = rainbow_spectrum(1.0 - band_t);
		float rb_mask = arc_band * secondary_rainbow_strength * horizon_fade * 0.55;
		final_col += rb_col * rb_mask;
		cloud_alpha = max(cloud_alpha, rb_mask * 0.65);
	}

	ALBEDO = max(final_col, vec3(0.0));
	ALPHA = clamp(cloud_alpha, 0.0, 1.0);
}

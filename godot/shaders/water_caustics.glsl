#[compute]
#version 450

layout(local_size_x = 8, local_size_y = 8, local_size_z = 1) in;

// Seat 210B: Energy-Conserving Forward+ Water Caustics Projection Compute Shader
// Enforces hard zero-fake-caustics invariants:
//   1. Dry / non-water receiver (water_depth <= 1e-4 or wet_mask <= 1e-4) -> strictly 0.0
//   2. Nighttime / sun below horizon (light_dir.y <= 0.0 or light_intensity <= 1e-4) -> strictly 0.0
//   3. Roof / bridge / solid shadow occlusion (occlusion_factor <= 1e-4) -> strictly 0.0

layout(set = 0, binding = 0, std140) uniform CausticsParams {
	uvec4 grid_tier_flags;     // x=width, y=height, z=tier(0=off..4=ultra), w=dispersion_taps(1..3)
	vec4 light_dir_intensity;  // xyz=unit light dir toward sun, w=light_intensity
	vec4 light_color_ior;      // rgb=light_color, w=eta(n_air/n_water ~ 0.7501875)
	vec4 absorption_rgb_scale; // rgb=Beer-Lambert sigma_a (1/m), w=cell_size_m
	vec4 energy_clamp_disp;    // x=min_jacobian_det, y=max_caustic_gain, z=chromatic_dispersion, w=depth_max_m
	vec4 surface_params;       // x=time_sec, y=seam_blend_width, z=global_gain, w=reserved
} u_params;

// Per-pixel water surface sample: xyz = unit surface normal, w = surface height (m).
layout(set = 0, binding = 1, std430) readonly buffer SurfaceSamples {
	vec4 surface_normal_height[];
} u_surface;

// Per-pixel receiver sample: x = water_depth (m), y = wet_mask (0..1), z = occlusion_factor (0..1), w = bed_roughness.
layout(set = 0, binding = 2, std430) readonly buffer ReceiverSamples {
	vec4 receiver_data[];
} u_receivers;

// Per-pixel projected caustic irradiance: rgb = linear caustic irradiance, a = scalar luminance intensity.
layout(set = 0, binding = 3, std430) writeonly buffer CausticsOutput {
	vec4 caustics_rgba[];
} u_output;

vec3 safe_unit_normal(ivec2 coord, ivec2 dims) {
	ivec2 c = clamp(coord, ivec2(0), dims - ivec2(1));
	uint idx = uint(c.y) * uint(dims.x) + uint(c.x);
	vec3 n = u_surface.surface_normal_height[idx].xyz;
	float len2 = dot(n, n);
	if (len2 <= 1e-8) {
		return vec3(0.0, 1.0, 0.0);
	}
	vec3 u = n * inversesqrt(len2);
	return (u.y < 0.0) ? -u : u;
}

vec3 compute_refracted_ray(vec3 incident_down, vec3 normal_up, float eta) {
	float cosi = clamp(dot(-incident_down, normal_up), 0.0, 1.0);
	float sin2_t = eta * eta * max(1.0 - cosi * cosi, 0.0);
	float k = 1.0 - sin2_t;
	if (k <= 0.0) {
		return vec3(0.0, -1.0, 0.0);
	}
	return normalize(eta * incident_down + (eta * cosi - sqrt(k)) * normal_up);
}

vec2 ray_bed_offset_xz(vec3 refracted_dir, float depth) {
	float denom = max(-refracted_dir.y, 0.15);
	return (depth / denom) * refracted_dir.xz;
}

float schlick_fresnel_transmission(float cosi) {
	const float F0 = 0.0204;
	float m = clamp(1.0 - cosi, 0.0, 1.0);
	float m2 = m * m;
	float fresnel = F0 + (1.0 - F0) * (m2 * m2 * m);
	return clamp(1.0 - fresnel, 0.0, 1.0);
}

float evaluate_channel_convergence(
	ivec2 px,
	ivec2 dims,
	vec3 incident_down,
	float depth,
	float eta,
	float cell_size,
	float min_det,
	float max_gain,
	out float out_cos_t
) {
	ivec2 x_lo = ivec2(max(px.x - 1, 0), px.y);
	ivec2 x_hi = ivec2(min(px.x + 1, dims.x - 1), px.y);
	ivec2 y_lo = ivec2(px.x, max(px.y - 1, 0));
	ivec2 y_hi = ivec2(px.x, min(px.y + 1, dims.y - 1));

	vec3 n_c = safe_unit_normal(px, dims);
	vec3 n_xm = safe_unit_normal(x_lo, dims);
	vec3 n_xp = safe_unit_normal(x_hi, dims);
	vec3 n_ym = safe_unit_normal(y_lo, dims);
	vec3 n_yp = safe_unit_normal(y_hi, dims);

	vec3 r_c = compute_refracted_ray(incident_down, n_c, eta);
	vec3 r_xm = compute_refracted_ray(incident_down, n_xm, eta);
	vec3 r_xp = compute_refracted_ray(incident_down, n_xp, eta);
	vec3 r_ym = compute_refracted_ray(incident_down, n_ym, eta);
	vec3 r_yp = compute_refracted_ray(incident_down, n_yp, eta);

	out_cos_t = max(-r_c.y, 0.15);

	vec2 p_xm = ray_bed_offset_xz(r_xm, depth);
	vec2 p_xp = ray_bed_offset_xz(r_xp, depth);
	vec2 p_ym = ray_bed_offset_xz(r_ym, depth);
	vec2 p_yp = ray_bed_offset_xz(r_yp, depth);

	float span_x = max(float(x_hi.x - x_lo.x) * cell_size, 1e-4);
	float span_y = max(float(y_hi.y - y_lo.y) * cell_size, 1e-4);

	vec2 dp_dx = (p_xp - p_xm) / span_x;
	vec2 dp_dy = (p_yp - p_ym) / span_y;

	// Jacobian determinant det(I + depth * d(refract_xz)/dx)
	float j00 = 1.0 + dp_dx.x;
	float j01 = dp_dy.x;
	float j10 = dp_dx.y;
	float j11 = 1.0 + dp_dy.y;
	float det_j = j00 * j11 - j01 * j10;

	float safe_det = max(abs(det_j), max(min_det, 0.15));
	return clamp(1.0 / safe_det, 0.0, max(max_gain, 0.0));
}

void main() {
	ivec2 dims = ivec2(u_params.grid_tier_flags.xy);
	ivec2 px = ivec2(gl_GlobalInvocationID.xy);
	if (px.x >= dims.x || px.y >= dims.y) {
		return;
	}

	uint idx = uint(px.y) * uint(dims.x) + uint(px.x);

	// Quality tier 0 ("off"): produce strictly 0.0 output.
	uint quality_tier = u_params.grid_tier_flags.z;
	if (quality_tier == 0u) {
		u_output.caustics_rgba[idx] = vec4(0.0);
		return;
	}

	// Hard invariant 2: nighttime / sun below horizon or zero intensity -> strictly 0.0.
	vec3 light_dir_raw = u_params.light_dir_intensity.xyz;
	float light_intensity = u_params.light_dir_intensity.w;
	float light_len2 = dot(light_dir_raw, light_dir_raw);
	if (light_len2 <= 1e-8 || light_dir_raw.y <= 0.0 || light_intensity <= 1e-4) {
		u_output.caustics_rgba[idx] = vec4(0.0);
		return;
	}

	vec4 recv = u_receivers.receiver_data[idx];
	float water_depth = recv.x;
	float wet_mask = recv.y;
	float occlusion_factor = recv.z;

	// Hard invariant 1: dry / non-water receiver -> strictly 0.0.
	if (water_depth <= 1e-4 || wet_mask <= 1e-4) {
		u_output.caustics_rgba[idx] = vec4(0.0);
		return;
	}

	// Hard invariant 3: occluded by roof / bridge / solid shadow -> strictly 0.0.
	if (occlusion_factor <= 1e-4) {
		u_output.caustics_rgba[idx] = vec4(0.0);
		return;
	}

	vec3 light_dir = light_dir_raw * inversesqrt(light_len2);
	vec3 incident_down = -light_dir;
	vec3 n_center = safe_unit_normal(px, dims);

	float ndotl = max(dot(n_center, light_dir), 0.0);
	if (ndotl <= 1e-5) {
		u_output.caustics_rgba[idx] = vec4(0.0);
		return;
	}

	float eta_base = clamp(u_params.light_color_ior.w, 0.5, 0.99);
	float cell_size = max(u_params.absorption_rgb_scale.w, 0.01);
	float min_det = u_params.energy_clamp_disp.x;
	float max_gain = u_params.energy_clamp_disp.y;
	float disp = max(u_params.energy_clamp_disp.z, 0.0);
	float depth_max = max(u_params.energy_clamp_disp.w, 0.1);
	float clamped_depth = min(water_depth, depth_max);

	float transmission = schlick_fresnel_transmission(ndotl);
	float global_gain = max(u_params.surface_params.z, 0.0);
	vec3 sigma_a = max(u_params.absorption_rgb_scale.xyz, vec3(0.0));
	vec3 light_rgb = max(u_params.light_color_ior.rgb, vec3(0.0));

	uint taps = clamp(u_params.grid_tier_flags.w, 1u, 3u);
	vec3 caustic_rgb = vec3(0.0);

	if (taps == 1u) {
		float cos_t = 1.0;
		float conv = evaluate_channel_convergence(
			px, dims, incident_down, clamped_depth, eta_base, cell_size, min_det, max_gain, cos_t
		);
		float optical_path = clamped_depth / cos_t;
		vec3 beer = exp(-sigma_a * optical_path);
		caustic_rgb = light_rgb * conv * beer;
	} else if (taps == 2u) {
		float cos_r = 1.0;
		float cos_b = 1.0;
		float conv_r = evaluate_channel_convergence(
			px, dims, incident_down, clamped_depth, clamp(eta_base - disp, 0.5, 0.99), cell_size, min_det, max_gain, cos_r
		);
		float conv_b = evaluate_channel_convergence(
			px, dims, incident_down, clamped_depth, clamp(eta_base + disp, 0.5, 0.99), cell_size, min_det, max_gain, cos_b
		);
		float conv_g = 0.5 * (conv_r + conv_b);
		float path_r = clamped_depth / cos_r;
		float path_b = clamped_depth / cos_b;
		float path_g = 0.5 * (path_r + path_b);
		vec3 beer = vec3(
			exp(-sigma_a.r * path_r),
			exp(-sigma_a.g * path_g),
			exp(-sigma_a.b * path_b)
		);
		caustic_rgb = light_rgb * vec3(conv_r, conv_g, conv_b) * beer;
	} else {
		float cos_r = 1.0;
		float cos_g = 1.0;
		float cos_b = 1.0;
		float conv_r = evaluate_channel_convergence(
			px, dims, incident_down, clamped_depth, clamp(eta_base - disp, 0.5, 0.99), cell_size, min_det, max_gain, cos_r
		);
		float conv_g = evaluate_channel_convergence(
			px, dims, incident_down, clamped_depth, eta_base, cell_size, min_det, max_gain, cos_g
		);
		float conv_b = evaluate_channel_convergence(
			px, dims, incident_down, clamped_depth, clamp(eta_base + disp, 0.5, 0.99), cell_size, min_det, max_gain, cos_b
		);
		vec3 beer = vec3(
			exp(-sigma_a.r * (clamped_depth / cos_r)),
			exp(-sigma_a.g * (clamped_depth / cos_g)),
			exp(-sigma_a.b * (clamped_depth / cos_b))
		);
		caustic_rgb = light_rgb * vec3(conv_r, conv_g, conv_b) * beer;
	}

	float scalar_weight = light_intensity * clamp(occlusion_factor, 0.0, 1.0) * clamp(wet_mask, 0.0, 1.0) * ndotl * transmission * global_gain;
	caustic_rgb *= scalar_weight;
	float luminance = dot(caustic_rgb, vec3(0.2126, 0.7152, 0.0722));
	u_output.caustics_rgba[idx] = vec4(caustic_rgb, luminance);
}

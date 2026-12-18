#[compute]
#version 450

layout(local_size_x = 8, local_size_y = 8, local_size_z = 1) in;

// 32-byte (2 x 16B) std430 push constants, backward-compatible with FluidCompositorEffect
// Quality-tier filter_radius: low = 2.0, medium = 4.0, high = 6.0, ultra = 8.0
layout(push_constant, std430) uniform PushConstants {
    int dir_x;
    int dir_y;
    int width;
    int height;
    float filter_radius;
    float spatial_sigma;
    float range_threshold;
    float mode_flags; // 0.0 = linear depth, 1.0 = reverse-Z depth, 2.0 = thickness channel
} pc;

layout(set = 0, binding = 0, r32f) uniform readonly image2D u_in_depth;
layout(set = 0, binding = 1, r32f) uniform writeonly image2D u_out_depth;

void main() {
    ivec2 px = ivec2(gl_GlobalInvocationID.xy);
    if (px.x >= pc.width || px.y >= pc.height) {
        return;
    }

    float center_val = imageLoad(u_in_depth, px).r;
    // Empty fluid pixels stay strictly zero: never bleed fluid onto background or foreground silhouettes
    if (center_val <= 1e-6 || isnan(center_val) || isinf(center_val)) {
        imageStore(u_out_depth, px, vec4(0.0));
        return;
    }

    // Radius <= 0.5 acts as pass-through (e.g. off/bypass tier)
    if (pc.filter_radius <= 0.5) {
        imageStore(u_out_depth, px, vec4(center_val, 0.0, 0.0, 0.0));
        return;
    }

    int radius = int(clamp(round(pc.filter_radius), 1.0, 10.0));
    float sigma_s = max(pc.spatial_sigma, float(radius) * 0.45);
    float inv_two_sigma_s2 = 1.0 / max(2.0 * sigma_s * sigma_s, 1e-4);

    // Narrow-range discontinuity threshold scaled to active space (linear depth, reverse-Z, or thickness)
    bool is_revz = (pc.mode_flags > 0.5 && pc.mode_flags < 1.5);
    bool is_thickness = (pc.mode_flags >= 1.5);
    float base_range = max(pc.range_threshold, 0.01);
    float range_lim = is_revz
        ? max(base_range * center_val, 1e-5)
        : (is_thickness ? max(base_range * 1.5, 0.02) : max(base_range, 0.02));
    float inv_two_sigma_r2 = 1.0 / max(2.0 * range_lim * range_lim, 1e-8);

    // Narrow-range adaptive clamping bounds (prevents halo bleeding across silhouettes/foreground)
    float mu = center_val;
    float low_bound = center_val - range_lim * 1.25;
    float high_bound = center_val + range_lim * 1.25;

    float sum_val = center_val;
    float sum_w = 1.0;

    ivec2 step_dir = ivec2(pc.dir_x, pc.dir_y);
    ivec2 max_coord = ivec2(pc.width - 1, pc.height - 1);

    for (int i = -radius; i <= radius; i++) {
        if (i == 0) {
            continue;
        }
        ivec2 sample_px = clamp(px + step_dir * i, ivec2(0), max_coord);
        float sample_val = imageLoad(u_in_depth, sample_px).r;
        if (sample_val <= 1e-6 || isnan(sample_val) || isinf(sample_val)) {
            continue;
        }

        // Strict narrow-range rejection across depth/thickness discontinuities
        if (sample_val < low_bound || sample_val > high_bound) {
            continue;
        }

        float dist_s = float(i);
        float ws = exp(-(dist_s * dist_s) * inv_two_sigma_s2);
        float diff_r = sample_val - mu;
        float wr = exp(-(diff_r * diff_r) * inv_two_sigma_r2);
        float w = ws * wr;

        sum_val += sample_val * w;
        sum_w += w;

        // Track narrow-range running mean without expanding bounds past initial discontinuity guard
        mu = sum_val / max(sum_w, 1e-5);
        low_bound = max(low_bound, mu - range_lim * 1.25);
        high_bound = min(high_bound, mu + range_lim * 1.25);
    }

    float smoothed = sum_val / max(sum_w, 1e-5);
    imageStore(u_out_depth, px, vec4(max(smoothed, 0.0), 0.0, 0.0, 0.0));
}

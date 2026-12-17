#[compute]
#version 450

layout(local_size_x = 8, local_size_y = 8, local_size_z = 1) in;

layout(push_constant, std430) uniform PushConstants {
    int dir_x;
    int dir_y;
    int width;
    int height;
    float filter_radius;
    float spatial_sigma;
    float range_threshold;
    float pad0;
} pc;

layout(set = 0, binding = 0, r32f) uniform readonly image2D u_in_depth;
layout(set = 0, binding = 1, r32f) uniform writeonly image2D u_out_depth;

void main() {
    ivec2 px = ivec2(gl_GlobalInvocationID.xy);
    if (px.x >= pc.width || px.y >= pc.height) {
        return;
    }

    float center_d = imageLoad(u_in_depth, px).r;
    if (center_d <= 0.0001) {
        imageStore(u_out_depth, px, vec4(0.0));
        return;
    }

    // Narrow-Range Separable Bilateral Filter (preserves spray edges and silhouettes)
    int radius = int(clamp(pc.filter_radius, 1.0, 10.0));
    float inv_two_sigma_s2 = 1.0 / max(2.0 * pc.spatial_sigma * pc.spatial_sigma, 1e-4);
    float range_lim = max(pc.range_threshold, 0.02);
    float inv_two_sigma_r2 = 1.0 / max(2.0 * range_lim * range_lim, 1e-5);

    float sum_d = center_d;
    float sum_w = 1.0;

    // Narrow-range adaptive clamping bounds around center depth
    float mu = center_d;
    float lower_bound = center_d - range_lim * 1.25;
    float upper_bound = center_d + range_lim * 1.25;

    ivec2 step_dir = ivec2(pc.dir_x, pc.dir_y);

    for (int i = -radius; i <= radius; i++) {
        if (i == 0) {
            continue;
        }
        ivec2 sample_px = clamp(px + step_dir * i, ivec2(0), ivec2(pc.width - 1, pc.height - 1));
        float sample_d = imageLoad(u_in_depth, sample_px).r;
        if (sample_d <= 0.0001) {
            continue;
        }

        // Reject foreground/background depth discontinuities across splashes
        if (sample_d < lower_bound || sample_d > upper_bound) {
            continue;
        }

        float dist_s = float(i);
        float ws = exp(-(dist_s * dist_s) * inv_two_sigma_s2);
        float diff_r = sample_d - mu;
        float wr = exp(-(diff_r * diff_r) * inv_two_sigma_r2);
        float w = ws * wr;

        sum_d += sample_d * w;
        sum_w += w;
    }

    float smoothed_d = sum_d / max(sum_w, 1e-5);
    imageStore(u_out_depth, px, vec4(smoothed_d, 0.0, 0.0, 0.0));
}

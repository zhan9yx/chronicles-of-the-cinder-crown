#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

const uint MAX_DEPTH_UINT = 0xFFFFFFFFu;
const float DEPTH_FP_SCALE = 10000.0;
const float INV_DEPTH_FP_SCALE = 0.0001;

struct Particle {
    vec4 pos_mass;
    vec4 vel_foam;
    vec4 c0;
    vec4 c1;
    vec4 c2;
    vec4 meta;
};

layout(push_constant, std430) uniform PushConstants {
    uint mode;
    uint width;
    uint height;
    uint particle_count;
    float particle_radius;
    float pad0;
    float pad1;
    float pad2;
} pc;

layout(set = 0, binding = 0, std140) uniform CameraUBO {
    mat4 view_mat;
    mat4 proj_mat;
    mat4 inv_proj_mat;
    mat4 inv_view_mat;
    vec4 sun_dir_intensity;
    vec4 fog_color_density;
    vec4 absorption_refract;
} u_cam;

layout(set = 0, binding = 1, std430) readonly buffer ParticleBuffer {
    Particle particles[];
} b_particles;

layout(set = 0, binding = 2, std430) buffer AtomicDepth {
    uint depth_fp[];
} b_depth;

layout(set = 0, binding = 3, std430) buffer AtomicThick {
    uint thick_fp[];
} b_thick;

layout(set = 0, binding = 4, std430) buffer AtomicFoam {
    uint foam_fp[];
} b_foam;

layout(set = 0, binding = 5) uniform sampler2D u_scene_depth;
layout(set = 0, binding = 6, r32f) uniform writeonly image2D u_out_depth;
layout(set = 0, binding = 7, rg16f) uniform writeonly image2D u_out_thick_foam;

float linearize_scene_depth(vec2 uv) {
    float raw_d = textureLod(u_scene_depth, uv, 0.0).r;
    vec4 clip = vec4(uv * 2.0 - 1.0, raw_d, 1.0);
    vec4 view_p = u_cam.inv_proj_mat * clip;
    if (abs(view_p.w) < 1e-6) {
        return 1000.0;
    }
    return max(-view_p.z / view_p.w, 0.01);
}

void main() {
    uint gid = gl_GlobalInvocationID.x;
    uint total_pixels = pc.width * pc.height;

    if (pc.mode == 0u) {
        if (gid >= total_pixels) {
            return;
        }
        b_depth.depth_fp[gid] = MAX_DEPTH_UINT;
        b_thick.thick_fp[gid] = 0u;
        b_foam.foam_fp[gid] = 0u;
        return;
    }

    if (pc.mode == 2u) {
        if (gid >= total_pixels) {
            return;
        }
        ivec2 px = ivec2(int(gid % pc.width), int(gid / pc.width));
        uint d_u = b_depth.depth_fp[gid];
        if (d_u == MAX_DEPTH_UINT) {
            imageStore(u_out_depth, px, vec4(0.0));
            imageStore(u_out_thick_foam, px, vec4(0.0));
        } else {
            float linear_d = float(d_u) * INV_DEPTH_FP_SCALE;
            float thickness = float(b_thick.thick_fp[gid]) * INV_DEPTH_FP_SCALE;
            float foam = clamp(float(b_foam.foam_fp[gid]) * INV_DEPTH_FP_SCALE, 0.0, 4.0);
            imageStore(u_out_depth, px, vec4(linear_d, 0.0, 0.0, 0.0));
            imageStore(u_out_thick_foam, px, vec4(thickness, foam, 0.0, 0.0));
        }
        return;
    }

    // Mode 1: Splat active particles as view-space spheres with scene depth occlusion test
    if (gid >= pc.particle_count) {
        return;
    }

    Particle p = b_particles.particles[gid];
    if (p.pos_mass.w <= 0.0) {
        return;
    }

    vec4 view_pos = u_cam.view_mat * vec4(p.pos_mass.xyz, 1.0);
    float dist = -view_pos.z;
    if (dist <= 0.08 || dist > 120.0) {
        return;
    }

    vec4 clip = u_cam.proj_mat * view_pos;
    if (abs(clip.w) < 1e-6) {
        return;
    }
    vec3 ndc = clip.xyz / clip.w;
    if (abs(ndc.x) > 1.15 || abs(ndc.y) > 1.15) {
        return;
    }

    vec2 uv_center = ndc.xy * 0.5 + 0.5;
    float cx = uv_center.x * float(pc.width);
    float cy = uv_center.y * float(pc.height);

    float r_p = pc.particle_radius;
    float proj_scale_y = abs(u_cam.proj_mat[1][1]) * 0.5 * float(pc.height);
    int px_r = int(clamp(ceil(r_p * proj_scale_y / max(dist, 0.1)), 1.0, 22.0));

    int min_x = max(int(floor(cx)) - px_r, 0);
    int max_x = min(int(ceil(cx)) + px_r, int(pc.width) - 1);
    int min_y = max(int(floor(cy)) - px_r, 0);
    int max_y = min(int(ceil(cy)) + px_r, int(pc.height) - 1);

    float inv_r = 1.0 / max(float(px_r), 1.0);
    float foam_w = clamp(p.vel_foam.w, 0.0, 1.0);

    for (int py = min_y; py <= max_y; py++) {
        float ny = (float(py) + 0.5 - cy) * inv_r;
        float ny2 = ny * ny;
        if (ny2 > 1.0) {
            continue;
        }
        for (int px = min_x; px <= max_x; px++) {
            float nx = (float(px) + 0.5 - cx) * inv_r;
            float r2 = nx * nx + ny2;
            if (r2 > 1.0) {
                continue;
            }

            float dz = sqrt(max(1.0 - r2, 0.0));
            float surf_dist = max(dist - r_p * dz, 0.02);

            vec2 uv = (vec2(float(px), float(py)) + 0.5) / vec2(float(pc.width), float(pc.height));
            float scene_dist = linearize_scene_depth(uv);
            if (surf_dist >= scene_dist + 0.01) {
                continue;
            }

            uint pixel_idx = uint(py) * pc.width + uint(px);
            uint surf_fp = uint(clamp(surf_dist * DEPTH_FP_SCALE, 1.0, 4000000000.0));
            uint thick_fp = uint(clamp((2.0 * r_p * dz) * DEPTH_FP_SCALE, 1.0, 100000.0));
            uint foam_fp = uint(clamp((foam_w * dz) * DEPTH_FP_SCALE, 0.0, 100000.0));

            atomicMin(b_depth.depth_fp[pixel_idx], surf_fp);
            atomicAdd(b_thick.thick_fp[pixel_idx], thick_fp);
            if (foam_fp > 0u) {
                atomicAdd(b_foam.foam_fp[pixel_idx], foam_fp);
            }
        }
    }
}

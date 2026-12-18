#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

const uint REVZ_EMPTY_FRONT = 0u;
const uint REVZ_EMPTY_BACK = 0x3F800000u; // floatBitsToUint(1.0)
const float THICK_FP_SCALE = 10000.0;
const float INV_THICK_FP_SCALE = 0.0001;
const uint FLAG_REVZ_OUTPUT = 1u << 0;
const uint FLAG_EXTENDED_BUFFERS = 1u << 1;

// Exact 112-byte (7 x 16B) M2 MPM Particle layout matching mpm_p2g.glsl
struct Particle {
    vec4  pos_mass;      // xyz = world position (m), w = mass (kg, >0 active)
    vec4  vel_foam;      // xyz = velocity (m/s), w = foam/spray weight
    vec4  c0;            // APIC affine matrix C row 0 (xyz), w = vorticity (1/s)
    vec4  c1;            // APIC affine matrix C row 1 (xyz), w = deformation volume ratio J
    vec4  c2;            // APIC affine matrix C row 2 (xyz), w = age (s)
    vec4  thermo;        // x = density (kg/m^3), y = pressure (Pa), z = kinetic_energy (J), w = max_lifetime (s)
    uvec4 ids_and_flags; // x = tile_slot, y = particle_flags, z = body_or_container_id, w = crossed_boundary_id
};

// 32-byte (2 x 16B) std430 push constants, backward-compatible with FluidCompositorEffect
layout(push_constant, std430) uniform PushConstants {
    uint mode;             // 0 = clear, 1 = splat, 2 = resolve
    uint width;
    uint height;
    uint particle_count;
    float particle_radius;
    float domain_margin;   // off-screen NDC margin padding (default 0.15 when <= 0.0)
    float min_aa_radius;   // min sub-pixel AA radius in px (default 0.55 when <= 0.0)
    uint flags;            // bit 0: write reverse-Z depth, bit 1: extended back-depth + velocity halves
} pc;

// 304-byte (19 x 16B) std140 CameraUBO matching FluidCompositorEffect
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

// [0 .. N-1]: reverse-Z front depth (uint-encoded IEEE-754 float, atomicMax)
// [N .. 2N-1] (when FLAG_EXTENDED_BUFFERS): reverse-Z back depth (atomicMin)
layout(set = 0, binding = 2, std430) buffer AtomicDepth {
    uint depth_fp[];
} b_depth;

// [0 .. N-1]: accumulated optical thickness (fixed-point, atomicAdd)
layout(set = 0, binding = 3, std430) buffer AtomicThick {
    uint thick_fp[];
} b_thick;

// [0 .. N-1]: accumulated foam/spray weight (fixed-point, atomicAdd)
// [N .. 2N-1] (when FLAG_EXTENDED_BUFFERS): packed half2x16 screen-space fluid velocity
layout(set = 0, binding = 4, std430) buffer AtomicFoam {
    uint foam_fp[];
} b_foam;

layout(set = 0, binding = 5) uniform sampler2D u_scene_depth;
layout(set = 0, binding = 6, r32f) uniform writeonly image2D u_out_depth;
layout(set = 0, binding = 7, rg16f) uniform writeonly image2D u_out_thick_foam;

float unproject_linear_depth(vec2 uv, float raw_d) {
    vec4 clip = vec4(uv * 2.0 - 1.0, raw_d, 1.0);
    vec4 view_p = u_cam.inv_proj_mat * clip;
    if (abs(view_p.w) < 1e-6) {
        return 1000.0;
    }
    return max(-view_p.z / view_p.w, 0.01);
}

float linearize_scene_depth(vec2 uv) {
    float raw_d = textureLod(u_scene_depth, uv, 0.0).r;
    return unproject_linear_depth(uv, raw_d);
}

float project_reverse_z(vec3 view_pos) {
    vec4 clip = u_cam.proj_mat * vec4(view_pos, 1.0);
    if (abs(clip.w) < 1e-6) {
        return 0.0;
    }
    return clamp(clip.z / clip.w, 1e-6, 1.0);
}

void main() {
    uint gid = gl_GlobalInvocationID.x;
    uint total_pixels = pc.width * pc.height;
    bool extended_buf = (pc.flags & FLAG_EXTENDED_BUFFERS) != 0u;
    bool revz_output = (pc.flags & FLAG_REVZ_OUTPUT) != 0u;

    // Mode 0: Clear atomic buffers (strict zero state for empty fluid domains)
    if (pc.mode == 0u) {
        if (gid >= total_pixels) {
            return;
        }
        b_depth.depth_fp[gid] = REVZ_EMPTY_FRONT;
        b_thick.thick_fp[gid] = 0u;
        b_foam.foam_fp[gid] = 0u;
        if (extended_buf) {
            b_depth.depth_fp[total_pixels + gid] = REVZ_EMPTY_BACK;
            b_foam.foam_fp[total_pixels + gid] = 0u;
        }
        return;
    }

    // Mode 2: Resolve atomic front/back depth, optical thickness, and foam into textures
    if (pc.mode == 2u) {
        if (gid >= total_pixels) {
            return;
        }
        ivec2 px = ivec2(int(gid % pc.width), int(gid / pc.width));
        uint front_u = b_depth.depth_fp[gid];
        uint thick_u = b_thick.thick_fp[gid];
        if (front_u == REVZ_EMPTY_FRONT || thick_u == 0u || pc.particle_count == 0u) {
            imageStore(u_out_depth, px, vec4(0.0));
            imageStore(u_out_thick_foam, px, vec4(0.0));
            return;
        }

        vec2 uv = (vec2(px) + 0.5) / vec2(float(pc.width), float(pc.height));
        float revz_front = uintBitsToFloat(front_u);
        float front_linear = unproject_linear_depth(uv, revz_front);

        // Final strict foreground occlusion guard on resolve (zero foreground leak)
        float scene_linear = linearize_scene_depth(uv);
        if (front_linear >= scene_linear) {
            imageStore(u_out_depth, px, vec4(0.0));
            imageStore(u_out_thick_foam, px, vec4(0.0));
            return;
        }

        float thickness = float(thick_u) * INV_THICK_FP_SCALE;
        if (extended_buf) {
            uint back_u = b_depth.depth_fp[total_pixels + gid];
            if (back_u != REVZ_EMPTY_BACK && back_u <= front_u) {
                float revz_back = uintBitsToFloat(back_u);
                float back_linear = unproject_linear_depth(uv, revz_back);
                float clamped_back = min(back_linear, scene_linear);
                float layer_span = max(clamped_back - front_linear, 0.0);
                // Preserve monotonic optical thickness while accounting for multi-layer/cave span
                thickness = max(thickness, layer_span);
            }
        }

        float foam = clamp(float(b_foam.foam_fp[gid]) * INV_THICK_FP_SCALE, 0.0, 4.0);
        float out_depth_val = revz_output ? revz_front : front_linear;
        imageStore(u_out_depth, px, vec4(out_depth_val, 0.0, 0.0, 0.0));
        imageStore(u_out_thick_foam, px, vec4(max(thickness, 0.0), foam, 0.0, 0.0));
        return;
    }

    // Mode 1: Splat active 112B MPM particles with reverse-Z depth, thickness, velocity, and occlusion
    if (pc.particle_count == 0u || gid >= pc.particle_count) {
        return;
    }

    Particle p = b_particles.particles[gid];
    if (p.pos_mass.w <= 0.0 || any(isnan(p.pos_mass)) || any(isinf(p.pos_mass))) {
        return;
    }

    vec4 view_pos = u_cam.view_mat * vec4(p.pos_mass.xyz, 1.0);
    float dist = -view_pos.z;
    if (dist <= 0.05 || dist > 200.0) {
        return;
    }

    vec4 clip = u_cam.proj_mat * view_pos;
    if (abs(clip.w) < 1e-6) {
        return;
    }
    vec3 ndc = clip.xyz / clip.w;
    float margin = (pc.domain_margin > 0.0) ? pc.domain_margin : 0.15;
    if (abs(ndc.x) > 1.0 + margin || abs(ndc.y) > 1.0 + margin) {
        return;
    }

    vec2 uv_center = ndc.xy * 0.5 + 0.5;
    float cx = uv_center.x * float(pc.width);
    float cy = uv_center.y * float(pc.height);

    // Compute screen-space fluid velocity (uv/s scaled for 1/60s frame delta)
    vec2 ss_vel = vec2(0.0);
    if (!any(isnan(p.vel_foam)) && !any(isinf(p.vel_foam))) {
        vec4 next_view = u_cam.view_mat * vec4(p.pos_mass.xyz + p.vel_foam.xyz * 0.0166667, 1.0);
        if (-next_view.z > 0.05) {
            vec4 next_clip = u_cam.proj_mat * next_view;
            if (abs(next_clip.w) > 1e-6) {
                vec2 next_uv = (next_clip.xy / next_clip.w) * 0.5 + 0.5;
                ss_vel = clamp(next_uv - uv_center, vec2(-2.0), vec2(2.0));
            }
        }
    }

    float r_p = max(pc.particle_radius, 0.005);
    float proj_scale_y = abs(u_cam.proj_mat[1][1]) * 0.5 * float(pc.height);
    float proj_r = r_p * proj_scale_y / max(dist, 0.1);
    float min_aa_r = (pc.min_aa_radius > 0.0) ? pc.min_aa_radius : 0.55;

    // Sub-pixel thin-stream AA coverage: never inflate tiny distant drops into fake flat planes
    float eff_r = clamp(proj_r, min_aa_r, 22.0);
    float aa_cov = clamp(proj_r / eff_r, 0.0, 1.0);
    float aa_area = aa_cov * aa_cov;
    int px_r = max(int(ceil(eff_r)), 1);

    int min_x = max(int(floor(cx)) - px_r, 0);
    int max_x = min(int(ceil(cx)) + px_r, int(pc.width) - 1);
    int min_y = max(int(floor(cy)) - px_r, 0);
    int max_y = min(int(ceil(cy)) + px_r, int(pc.height) - 1);
    if (min_x > max_x || min_y > max_y) {
        return;
    }

    float inv_r = 1.0 / max(eff_r, 0.5);
    float speed_foam = clamp(length(ss_vel) * 12.0, 0.0, 0.45);
    float foam_w = clamp(max(p.vel_foam.w, 0.0) + speed_foam, 0.0, 1.0);
    uint vel_packed = packHalf2x16(ss_vel);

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
            float back_dist = dist + r_p * dz;

            vec2 uv = (vec2(float(px), float(py)) + 0.5) / vec2(float(pc.width), float(pc.height));
            float scene_dist = linearize_scene_depth(uv);

            // Strict foreground opaque occlusion test: zero foreground leak
            if (surf_dist >= scene_dist) {
                continue;
            }

            // Reverse-Z front and back depth encoding (near = 1.0, far = 0.0)
            float revz_front = project_reverse_z(vec3(view_pos.xy, -surf_dist));
            uint front_u = floatBitsToUint(revz_front);

            // Clamped optical path chord length (monotonically positive, clipped by scene depth)
            float clipped_back = min(back_dist, scene_dist);
            float chord_len = max(clipped_back - surf_dist, 0.0) * aa_area;
            uint thick_fp = uint(clamp(chord_len * THICK_FP_SCALE, 1.0, 200000.0));
            uint foam_fp = uint(clamp((foam_w * dz * aa_area) * THICK_FP_SCALE, 0.0, 100000.0));

            uint pixel_idx = uint(py) * pc.width + uint(px);
            uint prev_front = atomicMax(b_depth.depth_fp[pixel_idx], front_u);
            atomicAdd(b_thick.thick_fp[pixel_idx], thick_fp);
            if (foam_fp > 0u) {
                atomicAdd(b_foam.foam_fp[pixel_idx], foam_fp);
            }

            if (extended_buf) {
                float revz_back = project_reverse_z(vec3(view_pos.xy, -clipped_back));
                uint back_u = floatBitsToUint(revz_back);
                atomicMin(b_depth.depth_fp[total_pixels + pixel_idx], back_u);
                if (front_u >= prev_front) {
                    atomicExchange(b_foam.foam_fp[total_pixels + pixel_idx], vel_packed);
                }
            }
        }
    }
}

#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

const float FP_SCALE = 10000.0;
const float INV_FP_SCALE = 0.0001;
const float PI = 3.14159265359;
const float TWO_PI = 6.28318530718;

layout(set = 0, binding = 0, std140) uniform SimParams {
    vec4 domain_min_dx;
    vec4 domain_size_invdx;
    vec4 sim_params;
    vec4 rest_params;
    uvec4 counts;
    vec4 source_pos_rate;
    vec4 source_vel_radius;
    vec4 wheel_center_radius;
    vec4 wheel_state;
    vec4 wheel_blade_dims;
    vec4 bucket_pos_radius;
    vec4 bucket_vel_height;
    vec4 bucket_axis_wall;
    vec4 bucket_angvel_pad;
    vec4 magic_origin_radius;
    vec4 magic_vel_active;
    vec4 trough_min;
    vec4 trough_max;
} u_sim;

layout(set = 0, binding = 1, std430) buffer GridFixed {
    int data[];
} b_grid_fixed;

layout(set = 0, binding = 2, std430) buffer GridFloat {
    vec4 data[];
} b_grid_float;

// 0 = air, 1 = static solid (cliff, channel walls, stone trough), 2 = sluice gate
layout(set = 0, binding = 3, std430) readonly buffer SolidOccupancy {
    uint solid[];
} b_solid;

layout(set = 0, binding = 4, std430) buffer TorqueReadback {
    int wheel_torque_z_fp;
    int wheel_impact_count;
    int bucket_particle_count;
    int trough_particle_count;
    int active_particle_count;
    int overflow_count;
    int pad0;
    int pad1;
} b_readback;

bool is_cell_solid(ivec3 c, int dim, uint sluice_open) {
    if (c.x < 0 || c.x >= dim || c.y < 0 || c.y >= dim || c.z < 0 || c.z >= dim) {
        return true;
    }
    uint idx = uint((c.z * dim + c.y) * dim + c.x);
    uint v = b_solid.solid[idx];
    if (v == 1u) {
        return true;
    }
    if (v == 2u && sluice_open == 0u) {
        return true;
    }
    return false;
}

vec3 estimate_solid_normal(ivec3 c, int dim, uint sluice_open) {
    float nx = float(is_cell_solid(c + ivec3(-1, 0, 0), dim, sluice_open)) -
               float(is_cell_solid(c + ivec3(1, 0, 0), dim, sluice_open));
    float ny = float(is_cell_solid(c + ivec3(0, -1, 0), dim, sluice_open)) -
               float(is_cell_solid(c + ivec3(0, 1, 0), dim, sluice_open));
    float nz = float(is_cell_solid(c + ivec3(0, 0, -1), dim, sluice_open)) -
               float(is_cell_solid(c + ivec3(0, 0, 1), dim, sluice_open));
    vec3 n = vec3(nx, ny, nz);
    float len_n = length(n);
    if (len_n < 1e-4) {
        return vec3(0.0, 1.0, 0.0);
    }
    return n / len_n;
}

void build_basis_from_up(vec3 up_axis, out vec3 right_axis, out vec3 fwd_axis) {
    vec3 ref = (abs(up_axis.y) < 0.99) ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    right_axis = normalize(cross(ref, up_axis));
    fwd_axis = cross(up_axis, right_axis);
}

void collide_bucket_sdf(vec3 pos_w, float dx, inout vec3 vel) {
    if (u_sim.bucket_angvel_pad.w < 0.5) {
        return;
    }

    vec3 b_pos = u_sim.bucket_pos_radius.xyz;
    float r_in = u_sim.bucket_pos_radius.w;
    vec3 b_vel = u_sim.bucket_vel_height.xyz;
    float height = u_sim.bucket_vel_height.w;
    vec3 up_axis = normalize(u_sim.bucket_axis_wall.xyz);
    float wall = u_sim.bucket_axis_wall.w;
    vec3 b_angvel = u_sim.bucket_angvel_pad.xyz;
    float r_out = r_in + wall;

    vec3 rel = pos_w - b_pos;
    // Quick bounding sphere reject
    float bound_r = max(r_out, height) + dx * 2.0;
    if (dot(rel, rel) > bound_r * bound_r) {
        return;
    }

    vec3 right_axis;
    vec3 fwd_axis;
    build_basis_from_up(up_axis, right_axis, fwd_axis);

    float lx = dot(rel, right_axis);
    float ly = dot(rel, up_axis);
    float lz = dot(rel, fwd_axis);
    float radial = sqrt(lx * lx + lz * lz);

    float margin = dx * 0.65;
    bool hit = false;
    vec3 normal_local = vec3(0.0, 1.0, 0.0);

    // Bottom disk solid: ly in [-wall - margin, margin] and radial <= r_out + margin
    if (ly >= -wall - margin && ly <= margin && radial <= r_out + margin) {
        hit = true;
        normal_local = (ly >= -0.5 * wall) ? vec3(0.0, 1.0, 0.0) : vec3(0.0, -1.0, 0.0);
    }

    // Hollow cylindrical wall: ly in [0, height] and radial in [r_in - margin, r_out + margin]
    if (!hit && ly >= -margin && ly <= height + margin) {
        if (radial >= r_in - margin && radial <= r_out + margin) {
            hit = true;
            vec2 r_dir = (radial > 1e-4) ? vec2(lx, lz) / radial : vec2(1.0, 0.0);
            float mid_r = 0.5 * (r_in + r_out);
            if (radial < mid_r) {
                normal_local = vec3(-r_dir.x, 0.0, -r_dir.y);
            } else {
                normal_local = vec3(r_dir.x, 0.0, r_dir.y);
            }
            if (ly > height - margin * 0.5 && radial > r_in && radial < r_out) {
                normal_local = vec3(0.0, 1.0, 0.0);
            }
        }
    }

    if (hit) {
        vec3 n_w = normalize(
            normal_local.x * right_axis +
            normal_local.y * up_axis +
            normal_local.z * fwd_axis
        );
        vec3 v_surf = b_vel + cross(b_angvel, rel);
        vec3 v_rel = vel - v_surf;
        float vn = dot(v_rel, n_w);
        if (vn < 0.0) {
            vec3 v_tan = v_rel - vn * n_w;
            // Slight wall friction so water rides smoothly with moving bucket
            vel = v_surf + v_tan * 0.92;
        }
    }
}

void collide_waterwheel_obb(vec3 pos_w, float mass, float dx, float dt, inout vec3 vel) {
    vec3 w_center = u_sim.wheel_center_radius.xyz;
    float w_outer_r = u_sim.wheel_center_radius.w;
    float w_angle = u_sim.wheel_state.x;
    float w_omega = u_sim.wheel_state.y;
    float w_half_z = u_sim.wheel_state.z;
    float w_hub_r = u_sim.wheel_state.w;

    int blade_count = int(u_sim.wheel_blade_dims.x);
    float blade_half_t = u_sim.wheel_blade_dims.y;
    float blade_inner_r = u_sim.wheel_blade_dims.z;
    float blade_outer_r = u_sim.wheel_blade_dims.w;

    vec3 rel = pos_w - w_center;
    float margin = dx * 0.75;
    if (abs(rel.z) > w_half_z + margin) {
        return;
    }
    float r_xy = length(rel.xy);
    if (r_xy > w_outer_r + margin) {
        return;
    }

    // Check central hub cylinder collision
    if (r_xy <= w_hub_r + margin) {
        vec2 n_xy = (r_xy > 1e-4) ? (rel.xy / r_xy) : vec2(0.0, 1.0);
        vec3 n_w = vec3(n_xy.x, n_xy.y, 0.0);
        vec3 v_hub = cross(vec3(0.0, 0.0, w_omega), rel);
        vec3 v_rel = vel - v_hub;
        float vn = dot(v_rel, n_w);
        if (vn < 0.0) {
            vel = v_hub + (v_rel - vn * n_w) * 0.9;
        }
        return;
    }

    // Rotate relative XY into wheel local frame (-w_angle)
    float ca = cos(-w_angle);
    float sa = sin(-w_angle);
    vec2 p_rot = vec2(ca * rel.x - sa * rel.y, sa * rel.x + ca * rel.y);

    // Find nearest radial blade index out of 8 blades
    float theta = atan(p_rot.y, p_rot.x);
    if (theta < 0.0) {
        theta += TWO_PI;
    }
    float sector = TWO_PI / max(float(blade_count), 1.0);
    float blade_idx = floor((theta + 0.5 * sector) / sector);
    float blade_angle = blade_idx * sector;

    // Transform into individual blade OBB frame (x along blade length, y perpendicular to blade face)
    float cb = cos(-blade_angle);
    float sb = sin(-blade_angle);
    vec2 p_blade = vec2(cb * p_rot.x - sb * p_rot.y, sb * p_rot.x + cb * p_rot.y);

    float half_len = 0.5 * (blade_outer_r - blade_inner_r);
    float mid_r = 0.5 * (blade_outer_r + blade_inner_r);
    float dx_b = abs(p_blade.x - mid_r) - half_len;
    float dy_b = abs(p_blade.y) - blade_half_t;
    float dz_b = abs(rel.z) - w_half_z;

    float sdf = max(max(dx_b, dy_b), dz_b);
    if (sdf <= margin) {
        // Primary contact normal is perpendicular to the blade paddle face
        vec2 n_blade_2d;
        if (dy_b >= dx_b) {
            n_blade_2d = vec2(0.0, (p_blade.y >= 0.0) ? 1.0 : -1.0);
        } else {
            n_blade_2d = vec2((p_blade.x >= mid_r) ? 1.0 : -1.0, 0.0);
        }

        // Rotate blade normal back to world space (+blade_angle + w_angle)
        float total_ang = w_angle + blade_angle;
        float ct = cos(total_ang);
        float st = sin(total_ang);
        vec3 n_w = normalize(vec3(
            ct * n_blade_2d.x - st * n_blade_2d.y,
            st * n_blade_2d.x + ct * n_blade_2d.y,
            0.0
        ));

        vec3 v_blade = cross(vec3(0.0, 0.0, w_omega), rel);
        vec3 v_rel = vel - v_blade;
        float vn = dot(v_rel, n_w);

        if (vn < 0.0) {
            // Fluid transfers momentum to the wooden paddle
            float impulse_mag = -mass * vn;
            vec3 impulse_on_blade = impulse_mag * (-n_w);
            // Torque = r x F = r x (J / dt)
            float inv_dt = 1.0 / max(dt, 1e-4);
            float tau_z = (rel.x * impulse_on_blade.y - rel.y * impulse_on_blade.x) * inv_dt;
            tau_z = clamp(tau_z, -120.0, 120.0);

            int tau_fp = int(round(tau_z * FP_SCALE));
            atomicAdd(b_readback.wheel_torque_z_fp, tau_fp);
            atomicAdd(b_readback.wheel_impact_count, 1);

            // Bounce/slide fluid velocity off blade surface
            vec3 v_tan = v_rel - vn * n_w;
            vel = v_blade + v_tan * 0.85;
        }
    }
}

void main() {
    uint idx = gl_GlobalInvocationID.x;
    int dim = int(u_sim.counts.y);
    uint total_cells = uint(dim * dim * dim);
    if (idx >= total_cells) {
        return;
    }

    uint base = idx * 4u;
    int m_fp = b_grid_fixed.data[base + 0u];
    if (m_fp <= 0) {
        b_grid_float.data[idx] = vec4(0.0);
        return;
    }

    float mass = float(m_fp) * INV_FP_SCALE;
    vec3 momentum = vec3(
        float(b_grid_fixed.data[base + 1u]),
        float(b_grid_fixed.data[base + 2u]),
        float(b_grid_fixed.data[base + 3u])
    ) * INV_FP_SCALE;

    vec3 vel = momentum / max(mass, 1e-6);

    float dt = u_sim.sim_params.x;
    float gravity_y = u_sim.sim_params.y;
    float dx = u_sim.domain_min_dx.w;
    vec3 domain_min = u_sim.domain_min_dx.xyz;
    uint sluice_open = u_sim.counts.z;

    // Decode 3D grid coordinate
    int gx = int(idx % uint(dim));
    int gy = int((idx / uint(dim)) % uint(dim));
    int gz = int(idx / uint(dim * dim));
    ivec3 cell = ivec3(gx, gy, gz);
    vec3 pos_w = domain_min + (vec3(cell) + vec3(0.5)) * dx;

    // Gravity integration
    vel.y += gravity_y * dt;

    // Domain boundary slip/clamp (2-cell safety margin)
    const int BOUND = 2;
    if (gx < BOUND && vel.x < 0.0) vel.x = 0.0;
    if (gx >= dim - BOUND && vel.x > 0.0) vel.x = 0.0;
    if (gy < BOUND && vel.y < 0.0) {
        vel.y = 0.0;
        vel.xz *= 0.94;
    }
    if (gy >= dim - BOUND && vel.y > 0.0) vel.y = 0.0;
    if (gz < BOUND && vel.z < 0.0) vel.z = 0.0;
    if (gz >= dim - BOUND && vel.z > 0.0) vel.z = 0.0;

    // Static voxel solid occupancy collision (cliff, sluice channel, stone trough, sluice gate)
    if (is_cell_solid(cell, dim, sluice_open)) {
        vec3 n = estimate_solid_normal(cell, dim, sluice_open);
        float vn = dot(vel, n);
        if (vn < 0.0) {
            vel -= vn * n;
        }
        vel *= 0.88;
    }

    // Dynamic kinematic wooden bucket SDF collision
    collide_bucket_sdf(pos_w, dx, vel);

    // Dynamic 8-blade RigidBody3D waterwheel OBB collision and torque accumulation
    collide_waterwheel_obb(pos_w, mass, dx, dt, vel);

    // Velocity safety clamp to satisfy CFL stability
    float speed = length(vel);
    float max_speed = 18.0;
    if (speed > max_speed) {
        vel *= (max_speed / speed);
    }

    b_grid_float.data[idx] = vec4(vel, mass);
}

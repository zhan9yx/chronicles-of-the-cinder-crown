#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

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

// Fixed-point grid storage: 4 ints per cell (mass, px, py, pz)
layout(set = 0, binding = 1, std430) buffer GridFixed {
    int data[];
} b_grid_fixed;

// Float grid storage: vec4(vx, vy, vz, mass)
layout(set = 0, binding = 2, std430) buffer GridFloat {
    vec4 data[];
} b_grid_float;

// Torque and container telemetry readback buffer
layout(set = 0, binding = 3, std430) buffer TorqueReadback {
    int wheel_torque_z_fp;
    int wheel_impact_count;
    int bucket_particle_count;
    int trough_particle_count;
    int active_particle_count;
    int overflow_count;
    int pad0;
    int pad1;
} b_readback;

void main() {
    uint idx = gl_GlobalInvocationID.x;
    uint dim = u_sim.counts.y;
    uint total_cells = dim * dim * dim;

    if (idx < total_cells) {
        uint base = idx * 4u;
        b_grid_fixed.data[base + 0u] = 0;
        b_grid_fixed.data[base + 1u] = 0;
        b_grid_fixed.data[base + 2u] = 0;
        b_grid_fixed.data[base + 3u] = 0;
        b_grid_float.data[idx] = vec4(0.0);
    }

    if (idx == 0u) {
        b_readback.wheel_torque_z_fp = 0;
        b_readback.wheel_impact_count = 0;
        b_readback.bucket_particle_count = 0;
        b_readback.trough_particle_count = 0;
        b_readback.active_particle_count = 0;
        b_readback.overflow_count = 0;
        b_readback.pad0 = 0;
        b_readback.pad1 = 0;
    }
}

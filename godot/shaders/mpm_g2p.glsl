#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

struct Particle {
    vec4 pos_mass;   // xyz = world position, w = mass (>0 active)
    vec4 vel_foam;   // xyz = velocity, w = foam/spray weight
    vec4 c0;         // APIC affine matrix C row 0 (xyz), w = vorticity magnitude
    vec4 c1;         // APIC affine matrix C row 1 (xyz), w = container tag (0=free,1=bucket,2=trough)
    vec4 c2;         // APIC affine matrix C row 2 (xyz), w = age
    vec4 meta;       // x = density estimate, y = pressure, z = flags, w = pad
};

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

layout(set = 0, binding = 1, std430) buffer ParticleBuffer {
    Particle particles[];
} b_particles;

layout(set = 0, binding = 2, std430) readonly buffer GridFloat {
    vec4 data[];
} b_grid_float;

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

float hash11(uint n) {
    n = (n << 13u) ^ n;
    n = n * (n * n * 15731u + 789221u) + 1376312589u;
    return float(n & 0x7fffffffu) / float(0x7fffffff);
}

vec3 random_unit_sphere(uint seed) {
    float u = hash11(seed * 3u + 1u);
    float v = hash11(seed * 3u + 2u);
    float w = hash11(seed * 3u + 3u);
    float theta = u * 6.28318530718;
    float phi = acos(clamp(2.0 * v - 1.0, -1.0, 1.0));
    float r = pow(w, 0.3333333);
    return r * vec3(sin(phi) * cos(theta), cos(phi), sin(phi) * sin(theta));
}

bool is_inside_bucket_interior(vec3 pos_w) {
    if (u_sim.bucket_angvel_pad.w < 0.5) {
        return false;
    }
    vec3 b_pos = u_sim.bucket_pos_radius.xyz;
    float r_in = u_sim.bucket_pos_radius.w;
    float height = u_sim.bucket_vel_height.w;
    vec3 up_axis = normalize(u_sim.bucket_axis_wall.xyz);

    vec3 rel = pos_w - b_pos;
    float ly = dot(rel, up_axis);
    if (ly < 0.0 || ly > height) {
        return false;
    }
    vec3 radial_vec = rel - ly * up_axis;
    return length(radial_vec) < r_in;
}

bool is_inside_trough_interior(vec3 pos_w) {
    vec3 tmin = u_sim.trough_min.xyz;
    vec3 tmax = u_sim.trough_max.xyz;
    return all(greaterThanEqual(pos_w, tmin)) && all(lessThanEqual(pos_w, tmax));
}

void main() {
    uint p_idx = gl_GlobalInvocationID.x;
    uint total_particles = u_sim.counts.x;
    if (p_idx >= total_particles) {
        return;
    }

    Particle p = b_particles.particles[p_idx];
    uint frame_idx = u_sim.counts.w;
    float dt = u_sim.sim_params.x;
    float rest_density = u_sim.rest_params.x;
    vec3 domain_min = u_sim.domain_min_dx.xyz;
    vec3 domain_size = u_sim.domain_size_invdx.xyz;
    float dx = u_sim.domain_min_dx.w;
    float inv_dx = u_sim.domain_size_invdx.w;
    int dim = int(u_sim.counts.y);

    // Water magic burst injection (reserves trailing 384 particles for on-demand water ball)
    uint magic_slice_start = (total_particles > 384u) ? (total_particles - 384u) : 0u;
    if (u_sim.magic_vel_active.w > 0.5 && p_idx >= magic_slice_start) {
        vec3 offset = random_unit_sphere(p_idx + frame_idx * 97u) * u_sim.magic_origin_radius.w;
        p.pos_mass = vec4(u_sim.magic_origin_radius.xyz + offset, 1.0);
        p.vel_foam = vec4(u_sim.magic_vel_active.xyz + offset * 1.5, 0.85);
        p.c0 = vec4(0.0);
        p.c1 = vec4(0.0);
        p.c2 = vec4(0.0);
        p.meta = vec4(rest_density, 0.0, 2.0, 0.0);
        b_particles.particles[p_idx] = p;
        atomicAdd(b_readback.active_particle_count, 1);
        return;
    }

    // Spring source injection and downstream drain recycling
    float flow_rate = u_sim.source_pos_rate.w;
    bool drained = (p.pos_mass.w > 0.0) &&
                   (u_sim.trough_max.w > 0.5) &&
                   (p.pos_mass.y < domain_min.y + 0.35) &&
                   (p.pos_mass.x > 3.85 || p.pos_mass.x < -4.65 || abs(p.pos_mass.z) > 4.45);

    if (drained) {
        p.pos_mass.w = 0.0;
    }

    if (p.pos_mass.w <= 0.0) {
        if (flow_rate > 0.0 && p_idx < magic_slice_start) {
            // Deterministic rotating spawn window proportional to flow_rate
            uint spawn_budget = uint(clamp(flow_rate * 48.0, 4.0, 160.0));
            uint slot = (p_idx + frame_idx * 37u) % max(magic_slice_start, 1u);
            if (slot < spawn_budget) {
                vec3 jitter = random_unit_sphere(p_idx * 13u + frame_idx * 53u);
                float sr = u_sim.source_vel_radius.w;
                vec3 spawn_pos = u_sim.source_pos_rate.xyz + vec3(jitter.x * sr * 0.5, jitter.y * sr * 0.4, jitter.z * sr);
                p.pos_mass = vec4(spawn_pos, 1.0);
                p.vel_foam = vec4(u_sim.source_vel_radius.xyz + jitter * 0.25, 0.12);
                p.c0 = vec4(0.0);
                p.c1 = vec4(0.0);
                p.c2 = vec4(0.0);
                p.meta = vec4(rest_density, 0.0, 1.0, 0.0);
                b_particles.particles[p_idx] = p;
                atomicAdd(b_readback.active_particle_count, 1);
                return;
            }
        }
        b_particles.particles[p_idx] = p;
        return;
    }

    // Gather velocity, APIC affine matrix C, and density estimate from 3x3x3 B-spline neighborhood
    vec3 grid_pos = (p.pos_mass.xyz - domain_min) * inv_dx;
    ivec3 base = ivec3(floor(grid_pos - vec3(0.5)));
    vec3 fx = grid_pos - vec3(base);

    vec3 w[3];
    w[0] = 0.5 * (vec3(1.5) - fx) * (vec3(1.5) - fx);
    w[1] = vec3(0.75) - (fx - vec3(1.0)) * (fx - vec3(1.0));
    w[2] = 0.5 * (fx - vec3(0.5)) * (fx - vec3(0.5));

    vec3 new_vel = vec3(0.0);
    mat3 new_C = mat3(0.0);
    float gathered_mass = 0.0;
    float apic_scale = 4.0 * inv_dx * inv_dx;

    for (int i = 0; i < 3; i++) {
        int gx = base.x + i;
        if (gx < 0 || gx >= dim) {
            continue;
        }
        for (int j = 0; j < 3; j++) {
            int gy = base.y + j;
            if (gy < 0 || gy >= dim) {
                continue;
            }
            for (int k = 0; k < 3; k++) {
                int gz = base.z + k;
                if (gz < 0 || gz >= dim) {
                    continue;
                }
                float weight = w[i].x * w[j].y * w[k].z;
                if (weight <= 1e-6) {
                    continue;
                }

                uint cell_idx = uint((gz * dim + gy) * dim + gx);
                vec4 g_data = b_grid_float.data[cell_idx];
                vec3 g_vel = g_data.xyz;
                float g_mass = g_data.w;

                vec3 dpos = (vec3(float(i), float(j), float(k)) - fx) * dx;
                new_vel += weight * g_vel;
                gathered_mass += weight * g_mass;
                new_C += (apic_scale * weight) * outerProduct(g_vel, dpos);
            }
        }
    }

    // Semi-implicit Euler advection
    vec3 new_pos = p.pos_mass.xyz + new_vel * dt;

    // Clamp to safe inner domain
    vec3 min_bound = domain_min + vec3(dx * 2.1);
    vec3 max_bound = domain_min + domain_size - vec3(dx * 2.1);
    new_pos = clamp(new_pos, min_bound, max_bound);

    // Vorticity from antisymmetric part of C
    vec3 curl = vec3(
        new_C[1][2] - new_C[2][1],
        new_C[2][0] - new_C[0][2],
        new_C[0][1] - new_C[1][0]
    );
    float vorticity = length(curl);
    float speed = length(new_vel);
    float target_foam = clamp((speed - 2.2) * 0.14 + vorticity * 0.045, 0.0, 1.0);
    float new_foam = mix(p.vel_foam.w * 0.985, target_foam, clamp(dt * 4.0, 0.0, 1.0));

    // Estimate local mass density for next frame Tait EOS
    float cell_vol = dx * dx * dx;
    float rho_est = gathered_mass / max(cell_vol, 1e-6);

    // Container tracking and overflow detection
    float prev_tag = p.c1.w;
    float new_tag = 0.0;
    if (is_inside_bucket_interior(new_pos)) {
        new_tag = 1.0;
        atomicAdd(b_readback.bucket_particle_count, 1);
    } else if (is_inside_trough_interior(new_pos)) {
        new_tag = 2.0;
        atomicAdd(b_readback.trough_particle_count, 1);
    } else if (prev_tag > 1.5 && new_pos.x > u_sim.trough_max.x && new_pos.y >= u_sim.trough_min.w - 0.12) {
        atomicAdd(b_readback.overflow_count, 1);
    }

    p.pos_mass.xyz = new_pos;
    p.vel_foam = vec4(new_vel, new_foam);
    p.c0 = vec4(new_C[0][0], new_C[1][0], new_C[2][0], vorticity);
    p.c1 = vec4(new_C[0][1], new_C[1][1], new_C[2][1], new_tag);
    p.c2 = vec4(new_C[0][2], new_C[1][2], new_C[2][2], p.c2.w + dt);
    p.meta.x = rho_est;

    b_particles.particles[p_idx] = p;
    atomicAdd(b_readback.active_particle_count, 1);
}

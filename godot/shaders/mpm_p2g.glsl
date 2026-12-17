#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

const float FP_SCALE = 10000.0;
const float MAX_PRESSURE = 2500.0;

struct Particle {
    vec4 pos_mass;   // xyz = world position, w = mass (>0 active)
    vec4 vel_foam;   // xyz = velocity, w = foam/spray weight
    vec4 c0;         // APIC affine matrix C row 0 (xyz), w = vorticity magnitude
    vec4 c1;         // APIC affine matrix C row 1 (xyz), w = container tag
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

layout(set = 0, binding = 2, std430) buffer GridFixed {
    int data[];
} b_grid_fixed;

void main() {
    uint p_idx = gl_GlobalInvocationID.x;
    if (p_idx >= u_sim.counts.x) {
        return;
    }

    Particle p = b_particles.particles[p_idx];
    float mass = p.pos_mass.w;
    if (mass <= 0.0) {
        return;
    }

    vec3 domain_min = u_sim.domain_min_dx.xyz;
    float dx = u_sim.domain_min_dx.w;
    float inv_dx = u_sim.domain_size_invdx.w;
    float dt = u_sim.sim_params.x;
    float bulk_modulus = u_sim.sim_params.z;
    float viscosity = u_sim.sim_params.w;
    float rest_density = u_sim.rest_params.x;
    float particle_vol = u_sim.rest_params.y;
    float gamma_eos = u_sim.rest_params.z;
    int dim = int(u_sim.counts.y);

    vec3 grid_pos = (p.pos_mass.xyz - domain_min) * inv_dx;
    ivec3 base = ivec3(floor(grid_pos - vec3(0.5)));
    vec3 fx = grid_pos - vec3(base);

    // Quadratic B-spline weights
    vec3 w[3];
    w[0] = 0.5 * (vec3(1.5) - fx) * (vec3(1.5) - fx);
    w[1] = vec3(0.75) - (fx - vec3(1.0)) * (fx - vec3(1.0));
    w[2] = 0.5 * (fx - vec3(0.5)) * (fx - vec3(0.5));

    // Reconstruct APIC affine velocity matrix C (stored row-major in c0, c1, c2)
    mat3 C = mat3(
        vec3(p.c0.x, p.c1.x, p.c2.x),
        vec3(p.c0.y, p.c1.y, p.c2.y),
        vec3(p.c0.z, p.c1.z, p.c2.z)
    );

    // Weakly compressible Tait equation of state for water
    float rho = max(p.meta.x, rest_density * 0.5);
    float ratio = max(rho / max(rest_density, 1e-4), 1.0);
    float pressure = bulk_modulus * (pow(ratio, gamma_eos) - 1.0);
    pressure = clamp(pressure, 0.0, MAX_PRESSURE);
    b_particles.particles[p_idx].meta.y = pressure;

    // Cauchy stress: isotropic pressure + Newtonian viscous stress
    mat3 strain_rate = 0.5 * (C + transpose(C));
    mat3 stress = mat3(-pressure) + (2.0 * viscosity) * strain_rate;

    // MLS-MPM stress + APIC affine momentum transfer matrix
    float stress_coeff = -dt * 4.0 * inv_dx * inv_dx * particle_vol;
    mat3 affine = stress_coeff * stress + mass * C;
    vec3 vel = p.vel_foam.xyz;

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

                vec3 dpos = (vec3(float(i), float(j), float(k)) - fx) * dx;
                vec3 momentum = weight * (mass * vel + affine * dpos);
                float mass_contrib = weight * mass;

                uint cell_idx = uint((gz * dim + gy) * dim + gx);
                uint cell_base = cell_idx * 4u;

                int m_fp = int(round(clamp(mass_contrib * FP_SCALE, -1e8, 1e8)));
                int px_fp = int(round(clamp(momentum.x * FP_SCALE, -1e8, 1e8)));
                int py_fp = int(round(clamp(momentum.y * FP_SCALE, -1e8, 1e8)));
                int pz_fp = int(round(clamp(momentum.z * FP_SCALE, -1e8, 1e8)));

                atomicAdd(b_grid_fixed.data[cell_base + 0u], m_fp);
                atomicAdd(b_grid_fixed.data[cell_base + 1u], px_fp);
                atomicAdd(b_grid_fixed.data[cell_base + 2u], py_fp);
                atomicAdd(b_grid_fixed.data[cell_base + 3u], pz_fp);
            }
        }
    }
}

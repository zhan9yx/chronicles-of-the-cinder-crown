#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

// Diagnostic flag bitmask (Frozen M2 Contract)
const uint FLAG_OK = 0u;
const uint FLAG_DENSITY_OVERFLOW_SUBDIVIDE = 1u << 0;
const uint FLAG_VELOCITY_CFL_REJECT = 1u << 1;
const uint FLAG_CAPACITY_EXCEEDED = 1u << 2;
const uint FLAG_NAN_REJECT = 1u << 3;

// Particle flag bits
const uint PFLAG_ACTIVE = 1u << 0;
const uint PFLAG_INJECTED = 1u << 1;
const uint PFLAG_TILE_CROSSED = 1u << 2;

// Shared 192-byte (12 x 16B) std140 UBO
layout(set = 0, binding = 0, std140) uniform MpmSimParams {
    vec4  domain_origin_dx;          // xyz = world origin (m), w = cell_size_m
    vec4  step_phys;                 // x = substep_dt_s, y = inv_cell_size_m, z = gravity_y_m_s2, w = cfl_max
    vec4  fluid_eos;                 // x = rest_density_kg_m3, y = bulk_modulus_pa, z = gamma_eos, w = viscosity_pa_s
    vec4  particle_si;               // x = particle_mass_kg, y = particle_volume_m3, z = max_density_ratio, w = fp_scale
    uvec4 epoch_tick;                // x = epochLo, y = epochHi, z = tickLo, w = tickHi
    uvec4 step_meta;                 // x = seq, y = substep, z = inject_target_substep, w = active_tile_count
    uvec4 counts;                    // x = particle_capacity, y = active_particle_count, z = collider_count, w = boundary_record_count
    uvec4 tile_layout;               // x = tile_interior_dim, y = halo_cells, z = tile_dim_with_halo, w = cells_per_tile
    uvec4 spawn_and_collider_range;  // x = spawn_range_start, y = spawn_range_count, z = collider_range_start, w = collider_range_count
    uvec4 reduce_meta;               // x = output_record_capacity, y = total_grid_cells, z = flags_init, w = unit_code (1u = SI)
    vec4  solver_limits;             // x = max_fp_abs, y = min_j_ratio, z = max_j_ratio, w = wall_friction
    vec4  domain_extent_pad;         // xyz = domain_size_m, w = boundary_margin_cells
} u_sim;

// Particle record (112 bytes = 7 x 16B, strictly uvec4 for IDs/flags)
struct Particle {
    vec4  pos_mass;      // xyz = world position (m), w = mass (kg, >0 active)
    vec4  vel_foam;      // xyz = velocity (m/s), w = foam/spray weight
    vec4  c0;            // APIC affine matrix C row 0 (xyz), w = vorticity (1/s)
    vec4  c1;            // APIC affine matrix C row 1 (xyz), w = deformation volume ratio J (rest = 1.0)
    vec4  c2;            // APIC affine matrix C row 2 (xyz), w = age (s)
    vec4  thermo;        // x = density (kg/m^3), y = pressure (Pa), z = kinetic_energy (J), w = max_lifetime (s, 0=inf)
    uvec4 ids_and_flags; // x = tile_slot, y = particle_flags, z = body_or_container_id, w = crossed_boundary_id
};

// Tile descriptor (64 bytes = 4 x 16B)
struct TileDescriptor {
    ivec4 origin_cell_and_id;  // xyz = tile_origin_cell, w = int(tile_id)
    uvec4 dims_and_halo;       // x = interior_dim, y = halo_cells, z = dim_with_halo, w = grid_cell_offset
    uvec4 particle_and_spawn;  // x = particle_range_start, y = particle_range_count, z = spawn_range_start, w = spawn_range_count
    uvec4 collider_and_flags;  // x = collider_range_start, y = collider_range_count, z = neighbor_mask, w = tile_flags
};

// One-shot spawn particle descriptor (48 bytes = 3 x 16B)
struct SpawnParticle {
    vec4  pos_mass;      // xyz = world position (m), w = mass (kg)
    vec4  vel_lifetime;  // xyz = velocity (m/s), w = max_lifetime (s, 0=inf)
    uvec4 target_and_id; // x = target_particle_slot, y = tile_slot, z = flags, w = source_boundary_id
};

layout(set = 0, binding = 1, std430) buffer ParticleBuffer {
    Particle particles[];
} b_particles;

layout(set = 0, binding = 2, std430) buffer GridFixed {
    int data[];
} b_grid_fixed;

layout(set = 0, binding = 3, std430) readonly buffer TileBuffer {
    TileDescriptor tiles[];
} b_tiles;

layout(set = 0, binding = 4, std430) readonly buffer SpawnBuffer {
    SpawnParticle spawns[];
} b_spawns;

layout(set = 0, binding = 5, std430) buffer DiagnosticsBuffer {
    uint flags;
    uint density_overflow_count;
    uint cfl_reject_count;
    uint capacity_reject_count;
    uint nan_reject_count;
    uint active_particle_count;
    uint tile_crossing_count;
    int  max_speed_fp;
} b_diag;

bool vec3_is_bad(vec3 v) {
    return any(isnan(v)) || any(isinf(v));
}

bool vec4_is_bad(vec4 v) {
    return any(isnan(v)) || any(isinf(v));
}

void main() {
    uint p_idx = gl_GlobalInvocationID.x;
    uint particle_cap = u_sim.counts.x;
    uint spawn_start = u_sim.spawn_and_collider_range.x;
    uint spawn_count = u_sim.spawn_and_collider_range.y;
    uint substep = u_sim.step_meta.y;
    uint inject_substep = u_sim.step_meta.z;

    // Capacity guard for one-shot spawn range on injection substep
    if (p_idx == 0u && substep == inject_substep && spawn_count > 0u) {
        if (spawn_start + spawn_count > particle_cap) {
            atomicOr(b_diag.flags, FLAG_CAPACITY_EXCEEDED);
            atomicAdd(b_diag.capacity_reject_count, 1u);
        }
    }

    if (p_idx >= particle_cap) {
        return;
    }

    float rest_density = max(u_sim.fluid_eos.x, 1e-3);
    float default_mass = u_sim.particle_si.x;

    // Consume one-shot spawn range ONLY when substep == inject_target_substep
    Particle p;
    bool in_spawn_range = (spawn_count > 0u) &&
                          (p_idx >= spawn_start) &&
                          (p_idx < spawn_start + spawn_count);

    if (substep == inject_substep && in_spawn_range) {
        SpawnParticle sp = b_spawns.spawns[p_idx - spawn_start];
        if (vec4_is_bad(sp.pos_mass) || vec4_is_bad(sp.vel_lifetime)) {
            atomicOr(b_diag.flags, FLAG_NAN_REJECT);
            atomicAdd(b_diag.nan_reject_count, 1u);
            return;
        }
        float inj_mass = (sp.pos_mass.w > 0.0) ? sp.pos_mass.w : default_mass;
        p.pos_mass = vec4(sp.pos_mass.xyz, inj_mass);
        p.vel_foam = vec4(sp.vel_lifetime.xyz, 0.0);
        p.c0 = vec4(0.0);
        p.c1 = vec4(0.0, 0.0, 0.0, 1.0); // J = 1.0 at rest
        p.c2 = vec4(0.0);
        p.thermo = vec4(rest_density, 0.0, 0.5 * inj_mass * dot(sp.vel_lifetime.xyz, sp.vel_lifetime.xyz), sp.vel_lifetime.w);
        p.ids_and_flags = uvec4(sp.target_and_id.y, sp.target_and_id.z | PFLAG_ACTIVE | PFLAG_INJECTED, 0u, sp.target_and_id.w);
        b_particles.particles[p_idx] = p;
    } else {
        p = b_particles.particles[p_idx];
    }

    float mass = p.pos_mass.w;
    if (mass <= 0.0) {
        return;
    }

    // Strict NaN / Inf guard
    if (vec4_is_bad(p.pos_mass) || vec4_is_bad(p.vel_foam) ||
        vec4_is_bad(p.c0) || vec4_is_bad(p.c1) || vec4_is_bad(p.c2) || vec4_is_bad(p.thermo)) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        return;
    }

    uint tile_slot = p.ids_and_flags.x;
    if (tile_slot >= u_sim.step_meta.w) {
        atomicOr(b_diag.flags, FLAG_CAPACITY_EXCEEDED);
        atomicAdd(b_diag.capacity_reject_count, 1u);
        return;
    }

    TileDescriptor td = b_tiles.tiles[tile_slot];
    int dim_halo = int(td.dims_and_halo.z);
    int halo = int(td.dims_and_halo.y);
    uint cell_offset = td.dims_and_halo.w;
    uint cells_per_tile = uint(dim_halo * dim_halo * dim_halo);
    if (cell_offset + cells_per_tile > u_sim.reduce_meta.y) {
        atomicOr(b_diag.flags, FLAG_CAPACITY_EXCEEDED);
        atomicAdd(b_diag.capacity_reject_count, 1u);
        return;
    }

    vec3 domain_origin = u_sim.domain_origin_dx.xyz;
    float dx = u_sim.domain_origin_dx.w;
    float dt = u_sim.step_phys.x;
    float inv_dx = u_sim.step_phys.y;
    float cfl_max = u_sim.step_phys.w;
    float bulk_modulus = u_sim.fluid_eos.y;
    float gamma_eos = u_sim.fluid_eos.z;
    float viscosity = u_sim.fluid_eos.w;
    float max_density_ratio = u_sim.particle_si.z;
    float fp_scale = u_sim.particle_si.w;
    float max_fp_abs = u_sim.solver_limits.x;
    float min_j_ratio = u_sim.solver_limits.y;

    // Consistent SI particle volume: V_p = m_p / rho_0
    float particle_vol = (u_sim.particle_si.y > 0.0) ? u_sim.particle_si.y : (mass / rest_density);
    if (default_mass > 0.0 && abs(mass - default_mass) > 1e-6) {
        particle_vol = mass / rest_density;
    }

    // CFL velocity check (diagnostic rejection, NEVER silent clamping)
    vec3 vel = p.vel_foam.xyz;
    float speed = length(vel);
    if (speed * dt > cfl_max * dx) {
        atomicOr(b_diag.flags, FLAG_VELOCITY_CFL_REJECT);
        atomicAdd(b_diag.cfl_reject_count, 1u);
    }

    // Tile-local coordinates with halo offset
    vec3 global_grid_pos = (p.pos_mass.xyz - domain_origin) * inv_dx;
    vec3 local_grid_pos = global_grid_pos - vec3(td.origin_cell_and_id.xyz) + vec3(float(halo));
    ivec3 base = ivec3(floor(local_grid_pos - vec3(0.5)));
    vec3 fx = local_grid_pos - vec3(base);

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

    // Deformation ratio J and density ratio for Tait EOS (NO silent pressure clamping)
    float J = p.c1.w;
    if (J <= 0.0 || isnan(J) || isinf(J)) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        return;
    }

    float rho_from_j = rest_density / J;
    float rho = max(p.thermo.x, rho_from_j);
    float density_ratio = rho / rest_density;

    if (density_ratio > max_density_ratio || J < min_j_ratio) {
        atomicOr(b_diag.flags, FLAG_DENSITY_OVERFLOW_SUBDIVIDE);
        atomicAdd(b_diag.density_overflow_count, 1u);
    }

    // Weakly compressible Tait EOS: P = B * ((rho / rho_0)^gamma - 1) for compression
    float pressure = 0.0;
    if (density_ratio > 1.0) {
        pressure = bulk_modulus * (pow(density_ratio, gamma_eos) - 1.0);
    }
    if (isnan(pressure) || isinf(pressure)) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        return;
    }
    b_particles.particles[p_idx].thermo.y = pressure;

    // Cauchy stress: isotropic pressure + Newtonian viscous stress
    mat3 strain_rate = 0.5 * (C + transpose(C));
    mat3 stress = mat3(-pressure) + (2.0 * viscosity) * strain_rate;

    // MLS-MPM stress + APIC affine momentum transfer matrix
    // Volume scaled by J for current particle volume V = J * V_0
    float stress_coeff = -dt * 4.0 * inv_dx * inv_dx * (particle_vol * J);
    mat3 affine = stress_coeff * stress + mass * C;

    for (int i = 0; i < 3; i++) {
        int gx = base.x + i;
        if (gx < 0 || gx >= dim_halo) {
            continue;
        }
        for (int j = 0; j < 3; j++) {
            int gy = base.y + j;
            if (gy < 0 || gy >= dim_halo) {
                continue;
            }
            for (int k = 0; k < 3; k++) {
                int gz = base.z + k;
                if (gz < 0 || gz >= dim_halo) {
                    continue;
                }

                float weight = w[i].x * w[j].y * w[k].z;
                if (weight <= 1e-7) {
                    continue;
                }

                vec3 dpos = (vec3(float(i), float(j), float(k)) - fx) * dx;
                vec3 momentum = weight * (mass * vel + affine * dpos);
                float mass_contrib = weight * mass;

                if (vec3_is_bad(momentum) || isnan(mass_contrib) || isinf(mass_contrib)) {
                    atomicOr(b_diag.flags, FLAG_NAN_REJECT);
                    atomicAdd(b_diag.nan_reject_count, 1u);
                    continue;
                }

                // Explicit fixed-point range guard before atomicAdd (NEVER silent wrap-around)
                float m_scaled = mass_contrib * fp_scale;
                vec3 p_scaled = momentum * fp_scale;

                if (abs(m_scaled) > max_fp_abs) {
                    atomicOr(b_diag.flags, FLAG_DENSITY_OVERFLOW_SUBDIVIDE);
                    atomicAdd(b_diag.density_overflow_count, 1u);
                    continue;
                }
                if (abs(p_scaled.x) > max_fp_abs || abs(p_scaled.y) > max_fp_abs || abs(p_scaled.z) > max_fp_abs) {
                    atomicOr(b_diag.flags, FLAG_VELOCITY_CFL_REJECT);
                    atomicAdd(b_diag.cfl_reject_count, 1u);
                    continue;
                }

                uint local_cell_idx = uint((gz * dim_halo + gy) * dim_halo + gx);
                uint cell_base = (cell_offset + local_cell_idx) * 4u;

                int m_fp = int(round(m_scaled));
                int px_fp = int(round(p_scaled.x));
                int py_fp = int(round(p_scaled.y));
                int pz_fp = int(round(p_scaled.z));

                int prev_m = atomicAdd(b_grid_fixed.data[cell_base + 0u], m_fp);
                int prev_px = atomicAdd(b_grid_fixed.data[cell_base + 1u], px_fp);
                int prev_py = atomicAdd(b_grid_fixed.data[cell_base + 2u], py_fp);
                int prev_pz = atomicAdd(b_grid_fixed.data[cell_base + 3u], pz_fp);

                // Post-add accumulation overflow detection
                int safe_lim = int(max_fp_abs);
                if (prev_m > safe_lim || (prev_m + m_fp) < 0) {
                    atomicOr(b_diag.flags, FLAG_DENSITY_OVERFLOW_SUBDIVIDE);
                    atomicAdd(b_diag.density_overflow_count, 1u);
                }
                if (abs(prev_px) > safe_lim || abs(prev_py) > safe_lim || abs(prev_pz) > safe_lim) {
                    atomicOr(b_diag.flags, FLAG_VELOCITY_CFL_REJECT);
                    atomicAdd(b_diag.cfl_reject_count, 1u);
                }
            }
        }
    }
}

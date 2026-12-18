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

layout(set = 0, binding = 1, std430) buffer ParticleBuffer {
    Particle particles[];
} b_particles;

layout(set = 0, binding = 2, std430) readonly buffer GridFloat {
    vec4 data[];
} b_grid_float;

layout(set = 0, binding = 3, std430) readonly buffer TileBuffer {
    TileDescriptor tiles[];
} b_tiles;

layout(set = 0, binding = 4, std430) buffer DiagnosticsBuffer {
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

    if (vec3_is_bad(p.pos_mass.xyz) || isnan(mass) || isinf(mass)) {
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
    int interior_dim = int(td.dims_and_halo.x);
    int halo = int(td.dims_and_halo.y);
    int dim_halo = int(td.dims_and_halo.z);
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
    float rest_density = max(u_sim.fluid_eos.x, 1e-3);
    float min_j_ratio = u_sim.solver_limits.y;
    float max_j_ratio = u_sim.solver_limits.z;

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

    vec3 new_vel = vec3(0.0);
    mat3 new_C = mat3(0.0);
    float gathered_mass = 0.0;
    float apic_scale = 4.0 * inv_dx * inv_dx;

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

                uint local_cell_idx = uint((gz * dim_halo + gy) * dim_halo + gx);
                vec4 g_data = b_grid_float.data[cell_offset + local_cell_idx];
                vec3 g_vel = g_data.xyz;
                float g_mass = g_data.w;

                vec3 dpos = (vec3(float(i), float(j), float(k)) - fx) * dx;
                new_vel += weight * g_vel;
                gathered_mass += weight * g_mass;
                new_C += (apic_scale * weight) * outerProduct(g_vel, dpos);
            }
        }
    }

    // Strict NaN / Inf guard before mutating particle state
    if (vec3_is_bad(new_vel) ||
        vec3_is_bad(new_C[0]) || vec3_is_bad(new_C[1]) || vec3_is_bad(new_C[2]) ||
        isnan(gathered_mass) || isinf(gathered_mass)) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        return;
    }

    // CFL velocity diagnostic check (NO silent velocity clamping)
    float speed = length(new_vel);
    if (speed * dt > cfl_max * dx) {
        atomicOr(b_diag.flags, FLAG_VELOCITY_CFL_REJECT);
        atomicAdd(b_diag.cfl_reject_count, 1u);
    }

    // Update deformation volume ratio J via velocity divergence trace(C)
    float div_v = new_C[0][0] + new_C[1][1] + new_C[2][2];
    float J_prev = (p.c1.w > 0.0) ? p.c1.w : 1.0;
    float J_new = J_prev * (1.0 + dt * div_v);

    if (isnan(J_new) || isinf(J_new) || J_new <= 0.0) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        return;
    }
    if (J_new < min_j_ratio) {
        atomicOr(b_diag.flags, FLAG_DENSITY_OVERFLOW_SUBDIVIDE);
        atomicAdd(b_diag.density_overflow_count, 1u);
    }
    if (max_j_ratio > 1.0 && J_new > max_j_ratio) {
        J_new = max_j_ratio;
    }

    // Semi-implicit Euler advection
    vec3 new_pos = p.pos_mass.xyz + new_vel * dt;
    if (vec3_is_bad(new_pos)) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        return;
    }

    // Strict domain bounds check (diagnostic flag rather than silent teleportation)
    vec3 domain_min = domain_origin;
    vec3 domain_max = domain_origin + u_sim.domain_extent_pad.xyz;
    if (any(lessThan(new_pos, domain_min)) || any(greaterThan(new_pos, domain_max))) {
        atomicOr(b_diag.flags, FLAG_VELOCITY_CFL_REJECT);
        atomicAdd(b_diag.cfl_reject_count, 1u);
    }

    // Particle lifetime tracking
    float new_age = p.c2.w + dt;
    float max_life = p.thermo.w;
    uint p_flags = p.ids_and_flags.y & ~PFLAG_INJECTED;
    if (max_life > 0.0 && new_age >= max_life) {
        p.pos_mass.w = 0.0;
        p.ids_and_flags.y = p_flags & ~PFLAG_ACTIVE;
        b_particles.particles[p_idx] = p;
        return;
    }

    // Tile-crossing detection against tile interior [0, interior_dim)
    ivec3 new_global_cell = ivec3(floor((new_pos - domain_origin) * inv_dx));
    ivec3 new_local_interior = new_global_cell - td.origin_cell_and_id.xyz;
    bool crossed_tile = any(lessThan(new_local_interior, ivec3(0))) ||
                        any(greaterThanEqual(new_local_interior, ivec3(interior_dim)));
    if (crossed_tile) {
        p_flags |= PFLAG_TILE_CROSSED;
        atomicAdd(b_diag.tile_crossing_count, 1u);
    } else {
        p_flags &= ~PFLAG_TILE_CROSSED;
    }

    // Vorticity and foam telemetry
    vec3 curl = vec3(
        new_C[1][2] - new_C[2][1],
        new_C[2][0] - new_C[0][2],
        new_C[0][1] - new_C[1][0]
    );
    float vorticity = length(curl);
    float target_foam = clamp((speed - 2.2) * 0.14 + vorticity * 0.045, 0.0, 1.0);
    float new_foam = mix(p.vel_foam.w * 0.985, target_foam, clamp(dt * 4.0, 0.0, 1.0));

    // SI density estimate (kg/m^3) and kinetic energy (J)
    float cell_vol = max(dx * dx * dx, 1e-9);
    float rho_grid = gathered_mass / cell_vol;
    float rho_j = rest_density / J_new;
    float rho_est = max(rho_grid, rho_j);
    float ke_j = 0.5 * mass * dot(new_vel, new_vel);

    p.pos_mass.xyz = new_pos;
    p.vel_foam = vec4(new_vel, new_foam);
    p.c0 = vec4(new_C[0][0], new_C[1][0], new_C[2][0], vorticity);
    p.c1 = vec4(new_C[0][1], new_C[1][1], new_C[2][1], J_new);
    p.c2 = vec4(new_C[0][2], new_C[1][2], new_C[2][2], new_age);
    p.thermo.x = rho_est;
    p.thermo.z = ke_j;
    p.ids_and_flags.y = p_flags | PFLAG_ACTIVE;

    b_particles.particles[p_idx] = p;
    atomicAdd(b_diag.active_particle_count, 1u);
}

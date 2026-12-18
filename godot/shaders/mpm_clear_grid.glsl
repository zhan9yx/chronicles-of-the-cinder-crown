#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

// Diagnostic flag bitmask (Frozen M2 Contract)
const uint FLAG_OK = 0u;
const uint FLAG_DENSITY_OVERFLOW_SUBDIVIDE = 1u << 0;
const uint FLAG_VELOCITY_CFL_REJECT = 1u << 1;
const uint FLAG_CAPACITY_EXCEEDED = 1u << 2;
const uint FLAG_NAN_REJECT = 1u << 3;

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

// Binding 1: Per-tile fixed-point grid storage (4 ints per cell: mass_fp, px_fp, py_fp, pz_fp)
layout(set = 0, binding = 1, std430) buffer GridFixed {
    int data[];
} b_grid_fixed;

// Binding 2: Per-tile float grid storage (vec4: vx_m_s, vy_m_s, vz_m_s, mass_kg)
layout(set = 0, binding = 2, std430) buffer GridFloat {
    vec4 data[];
} b_grid_float;

// Binding 3: Per-body / per-boundary fixed-point impulse accumulator (64 bytes = 4 x 16B)
// Cleared ONLY on substep == 0u (per-tick once, NOT every substep).
struct BodyImpulseAccum {
    uvec4 key_and_flags;   // x = bodyKeyLo, y = bodyKeyHi, z = boundaryId, w = flags
    ivec4 impulse_and_cnt; // x = impulseX_fp, y = impulseY_fp, z = impulseZ_fp, w = contact_count
    ivec4 ang_and_mass;    // x = angImpulseX_fp, y = angImpulseY_fp, z = angImpulseZ_fp, w = crossedMass_fp
    ivec4 contact_energy;  // x = contactSumX_fp, y = contactSumY_fp, z = contactSumZ_fp, w = energy_fp
};

layout(set = 0, binding = 3, std430) buffer BodyAccumBuffer {
    BodyImpulseAccum items[];
} b_body_accum;

// Binding 4: Shared diagnostic status buffer (32 bytes = 2 x 16B)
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

void main() {
    uint idx = gl_GlobalInvocationID.x;
    uint total_cells = u_sim.reduce_meta.y;

    // Always clear per-tile grid buffers every substep
    if (idx < total_cells) {
        uint base = idx * 4u;
        b_grid_fixed.data[base + 0u] = 0;
        b_grid_fixed.data[base + 1u] = 0;
        b_grid_fixed.data[base + 2u] = 0;
        b_grid_fixed.data[base + 3u] = 0;
        b_grid_float.data[idx] = vec4(0.0);
    }

    // Clear per-tick body/boundary impulse accumulators and diagnostics ONLY on substep == 0u
    if (u_sim.step_meta.y == 0u) {
        uint record_count = u_sim.counts.w;
        if (idx < record_count) {
            // Preserve registered bodyKeyLo, bodyKeyHi, boundaryId; reset flags and accumulators
            b_body_accum.items[idx].key_and_flags.w = FLAG_OK;
            b_body_accum.items[idx].impulse_and_cnt = ivec4(0);
            b_body_accum.items[idx].ang_and_mass = ivec4(0);
            b_body_accum.items[idx].contact_energy = ivec4(0);
        }

        if (idx == 0u) {
            b_diag.flags = u_sim.reduce_meta.z;
            b_diag.density_overflow_count = 0u;
            b_diag.cfl_reject_count = 0u;
            b_diag.capacity_reject_count = 0u;
            b_diag.nan_reject_count = 0u;
            b_diag.active_particle_count = 0u;
            b_diag.tile_crossing_count = 0u;
            b_diag.max_speed_fp = 0;
        }
    }
}

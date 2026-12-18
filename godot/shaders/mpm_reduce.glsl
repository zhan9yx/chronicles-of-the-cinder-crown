#[compute]
#version 450

// Single-workgroup deterministic parallel tree reduction (workgroup_size = 64)
// Shared memory footprint: 64 * (4 + 12 + 12 + 4 + 4 + 4) = 2560 bytes (<= 16 KB)
layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

// Diagnostic flag bitmask (Frozen M2 Contract)
const uint FLAG_OK = 0u;
const uint FLAG_DENSITY_OVERFLOW_SUBDIVIDE = 1u << 0;
const uint FLAG_VELOCITY_CFL_REJECT = 1u << 1;
const uint FLAG_CAPACITY_EXCEEDED = 1u << 2;
const uint FLAG_NAN_REJECT = 1u << 3;

const uint REDUCE_LAYOUT_VER = 1u;
const uint REDUCE_RECORD_STRIDE_BYTES = 64u;
const uint REDUCE_UNIT_CODE_SI = 1u;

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

// Particle record (112 bytes = 7 x 16B)
struct Particle {
    vec4  pos_mass;      // xyz = world position (m), w = mass (kg, >0 active)
    vec4  vel_foam;      // xyz = velocity (m/s), w = foam/spray weight
    vec4  c0;            // APIC affine matrix C row 0 (xyz), w = vorticity (1/s)
    vec4  c1;            // APIC affine matrix C row 1 (xyz), w = deformation volume ratio J
    vec4  c2;            // APIC affine matrix C row 2 (xyz), w = age (s)
    vec4  thermo;        // x = density (kg/m^3), y = pressure (Pa), z = kinetic_energy (J), w = max_lifetime (s)
    uvec4 ids_and_flags; // x = tile_slot, y = particle_flags, z = body_or_container_id, w = crossed_boundary_id
};

// Per-body / per-boundary fixed-point impulse accumulator (64 bytes = 4 x 16B)
struct BodyImpulseAccum {
    uvec4 key_and_flags;   // x = bodyKeyLo, y = bodyKeyHi, z = boundaryId, w = flags
    ivec4 impulse_and_cnt; // x = impulseX_fp, y = impulseY_fp, z = impulseZ_fp, w = contact_count
    ivec4 ang_and_mass;    // x = angImpulseX_fp, y = angImpulseY_fp, z = angImpulseZ_fp, w = crossedMass_fp
    ivec4 contact_energy;  // x = contactSumX_fp, y = contactSumY_fp, z = contactSumZ_fp, w = energy_fp
};

// Frozen M2 CPU/GPU Binary Contract: 64-byte output record (4 x 16B)
struct ReduceRecord {
    uvec4 key_and_flags;              // (bodyKeyLo, bodyKeyHi, boundaryId, flags) -- STRICTLY uvec4
    vec4  contact_and_mass;           // (contactX_m, contactY_m, contactZ_m, crossedMass_kg)
    vec4  linear_impulse_and_dt;      // (impulseX_Ns, impulseY_Ns, impulseZ_Ns, substepDt_s)
    vec4  angular_impulse_and_energy; // (angImpulseX_Nms, angImpulseY_Nms, angImpulseZ_Nms, energy_j)
};

layout(set = 0, binding = 1, std430) readonly buffer ParticleBuffer {
    Particle particles[];
} b_particles;

layout(set = 0, binding = 2, std430) readonly buffer BodyAccumBuffer {
    BodyImpulseAccum items[];
} b_body_accum;

layout(set = 0, binding = 3, std430) readonly buffer DiagnosticsBuffer {
    uint flags;
    uint density_overflow_count;
    uint cfl_reject_count;
    uint capacity_reject_count;
    uint nan_reject_count;
    uint active_particle_count;
    uint tile_crossing_count;
    int  max_speed_fp;
} b_diag;

// Frozen M2 CPU/GPU Binary Contract: 48-byte Header (3 x uvec4) + N * 64-byte records
layout(set = 0, binding = 4, std430) writeonly buffer ReductionOutput {
    uvec4 hdr0;            // offset  0: (layoutVer = 1u, epochLo, epochHi, tickLo)
    uvec4 hdr1;            // offset 16: (tickHi, seq, substep, count)
    uvec4 hdr2;            // offset 32: (recordStrideBytes = 64u, recordCount, flags, unitCode = 1u)
    ReduceRecord records[]; // offset 48: record[0] = fluid global summary, record[1..N] = per-body / per-boundary
} b_out;

shared float s_mass[64];
shared vec3  s_mom[64];
shared vec3  s_com_num[64];
shared float s_energy[64];
shared uint  s_count[64];
shared uint  s_flags[64];

void main() {
    uint tid = gl_LocalInvocationID.x;
    uint particle_cap = u_sim.counts.x;
    uint body_count = u_sim.counts.w;
    uint out_rec_cap = u_sim.reduce_meta.x;
    float substep_dt = u_sim.step_phys.x;
    float fp_scale = max(u_sim.particle_si.w, 1.0);
    float inv_fp_scale = 1.0 / fp_scale;

    // 1. Deterministic strided accumulation over provable particle range [0, particle_cap)
    float local_mass = 0.0;
    vec3  local_mom = vec3(0.0);
    vec3  local_com_num = vec3(0.0);
    float local_energy = 0.0;
    uint  local_count = 0u;
    uint  local_flags = FLAG_OK;

    for (uint i = tid; i < particle_cap; i += 64u) {
        Particle p = b_particles.particles[i];
        float m = p.pos_mass.w;
        if (m <= 0.0) {
            continue;
        }
        vec3 pos = p.pos_mass.xyz;
        vec3 vel = p.vel_foam.xyz;
        if (isnan(m) || isinf(m) || any(isnan(pos)) || any(isinf(pos)) || any(isnan(vel)) || any(isinf(vel))) {
            local_flags |= FLAG_NAN_REJECT;
            continue;
        }
        local_mass += m;
        local_mom += m * vel;
        local_com_num += m * pos;
        local_energy += 0.5 * m * dot(vel, vel);
        local_count += 1u;
    }

    // 2. Convert per-body / per-boundary fixed-point accumulators into output records [1 .. body_count]
    uint max_writable_bodies = (out_rec_cap > 1u) ? (out_rec_cap - 1u) : 0u;
    uint emitted_bodies = min(body_count, max_writable_bodies);
    if (body_count > max_writable_bodies) {
        local_flags |= FLAG_CAPACITY_EXCEEDED;
    }

    for (uint r = tid; r < emitted_bodies; r += 64u) {
        BodyImpulseAccum acc = b_body_accum.items[r];
        uint rec_flags = acc.key_and_flags.w;

        vec3 impulse_ns = vec3(
            float(acc.impulse_and_cnt.x),
            float(acc.impulse_and_cnt.y),
            float(acc.impulse_and_cnt.z)
        ) * inv_fp_scale;

        vec3 ang_impulse_nms = vec3(
            float(acc.ang_and_mass.x),
            float(acc.ang_and_mass.y),
            float(acc.ang_and_mass.z)
        ) * inv_fp_scale;

        float crossed_mass_kg = float(acc.ang_and_mass.w) * inv_fp_scale;
        float energy_j = float(acc.contact_energy.w) * inv_fp_scale;

        int cnt = acc.impulse_and_cnt.w;
        vec3 contact_m = vec3(0.0);
        if (cnt > 0) {
            vec3 contact_sum_m = vec3(
                float(acc.contact_energy.x),
                float(acc.contact_energy.y),
                float(acc.contact_energy.z)
            ) * inv_fp_scale;
            contact_m = contact_sum_m / float(cnt);
        }

        if (any(isnan(impulse_ns)) || any(isinf(impulse_ns)) ||
            any(isnan(ang_impulse_nms)) || any(isinf(ang_impulse_nms)) ||
            any(isnan(contact_m)) || any(isinf(contact_m)) ||
            isnan(crossed_mass_kg) || isinf(crossed_mass_kg) ||
            isnan(energy_j) || isinf(energy_j)) {
            rec_flags |= FLAG_NAN_REJECT;
        }

        local_flags |= rec_flags;

        ReduceRecord rec;
        rec.key_and_flags = uvec4(
            acc.key_and_flags.x,
            acc.key_and_flags.y,
            acc.key_and_flags.z,
            rec_flags
        );
        rec.contact_and_mass = vec4(contact_m, crossed_mass_kg);
        rec.linear_impulse_and_dt = vec4(impulse_ns, substep_dt);
        rec.angular_impulse_and_energy = vec4(ang_impulse_nms, energy_j);
        b_out.records[1u + r] = rec;
    }

    // 3. Deterministic binary tree reduction in shared memory
    s_mass[tid] = local_mass;
    s_mom[tid] = local_mom;
    s_com_num[tid] = local_com_num;
    s_energy[tid] = local_energy;
    s_count[tid] = local_count;
    s_flags[tid] = local_flags;
    barrier();

    for (uint stride = 32u; stride > 0u; stride >>= 1u) {
        if (tid < stride) {
            s_mass[tid] += s_mass[tid + stride];
            s_mom[tid] += s_mom[tid + stride];
            s_com_num[tid] += s_com_num[tid + stride];
            s_energy[tid] += s_energy[tid + stride];
            s_count[tid] += s_count[tid + stride];
            s_flags[tid] |= s_flags[tid + stride];
        }
        barrier();
    }

    // 4. Lane 0 writes the 48-byte Header + global fluid summary record[0]
    if (tid == 0u) {
        uint global_flags = b_diag.flags | s_flags[0];
        float total_mass = s_mass[0];
        vec3 total_mom = s_mom[0];
        vec3 com_m = (total_mass > 1e-9) ? (s_com_num[0] / total_mass) : vec3(0.0);
        float total_energy = s_energy[0];

        if (isnan(total_mass) || isinf(total_mass) ||
            any(isnan(total_mom)) || any(isinf(total_mom)) ||
            isnan(total_energy) || isinf(total_energy)) {
            global_flags |= FLAG_NAN_REJECT;
        }

        uint total_records = (out_rec_cap > 0u) ? (1u + emitted_bodies) : 0u;
        if (out_rec_cap == 0u) {
            global_flags |= FLAG_CAPACITY_EXCEEDED;
        }
        uint unit_code = (u_sim.reduce_meta.w != 0u) ? u_sim.reduce_meta.w : REDUCE_UNIT_CODE_SI;

        b_out.hdr0 = uvec4(REDUCE_LAYOUT_VER, u_sim.epoch_tick.x, u_sim.epoch_tick.y, u_sim.epoch_tick.z);
        b_out.hdr1 = uvec4(u_sim.epoch_tick.w, u_sim.step_meta.x, u_sim.step_meta.y, s_count[0]);
        b_out.hdr2 = uvec4(REDUCE_RECORD_STRIDE_BYTES, total_records, global_flags, unit_code);

        if (out_rec_cap > 0u) {
            ReduceRecord summary_rec;
            summary_rec.key_and_flags = uvec4(0u, 0u, 0u, global_flags);
            summary_rec.contact_and_mass = vec4(com_m, total_mass);
            summary_rec.linear_impulse_and_dt = vec4(total_mom, substep_dt);
            summary_rec.angular_impulse_and_energy = vec4(0.0, 0.0, 0.0, total_energy);
            b_out.records[0] = summary_rec;
        }
    }
}

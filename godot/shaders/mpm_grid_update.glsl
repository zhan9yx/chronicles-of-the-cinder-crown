#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

// Diagnostic flag bitmask (Frozen M2 Contract)
const uint FLAG_OK = 0u;
const uint FLAG_DENSITY_OVERFLOW_SUBDIVIDE = 1u << 0;
const uint FLAG_VELOCITY_CFL_REJECT = 1u << 1;
const uint FLAG_CAPACITY_EXCEEDED = 1u << 2;
const uint FLAG_NAN_REJECT = 1u << 3;

// Collider shape types
const uint SHAPE_THIN_SHELL_PLANE = 0u;
const uint SHAPE_BOX = 1u;
const uint SHAPE_SPHERE = 2u;
const uint SHAPE_HOLLOW_CYLINDER = 3u;
const uint SHAPE_BOUNDARY_CROSSING_PLANE = 4u;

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

// Tile descriptor (64 bytes = 4 x 16B)
struct TileDescriptor {
    ivec4 origin_cell_and_id;  // xyz = tile_origin_cell, w = int(tile_id)
    uvec4 dims_and_halo;       // x = interior_dim, y = halo_cells, z = dim_with_halo, w = grid_cell_offset
    uvec4 particle_and_spawn;  // x = particle_range_start, y = particle_range_count, z = spawn_range_start, w = spawn_range_count
    uvec4 collider_and_flags;  // x = collider_range_start, y = collider_range_count, z = neighbor_mask, w = tile_flags
};

// Collider descriptor (96 bytes = 6 x 16B, strictly uvec4 for IDs)
struct ColliderDesc {
    uvec4 body_key_and_meta;   // x = bodyKeyLo, y = bodyKeyHi, z = boundaryId, w = record_slot
    uvec4 shape_and_flags;     // x = shape_type, y = collider_flags, z = pad0, w = pad1
    vec4  center_radius;       // xyz = world center/origin (m), w = radius (m)
    vec4  half_extents_thick;  // xyz = half-extents or unit normal, w = shell half-thickness (m)
    vec4  vel_friction;        // xyz = linear velocity (m/s), w = tangential friction [0..1]
    vec4  angvel_restitution;  // xyz = angular velocity (rad/s), w = restitution [0..1]
};

// Per-body / per-boundary fixed-point impulse accumulator (64 bytes = 4 x 16B)
struct BodyImpulseAccum {
    uvec4 key_and_flags;   // x = bodyKeyLo, y = bodyKeyHi, z = boundaryId, w = flags
    ivec4 impulse_and_cnt; // x = impulseX_fp, y = impulseY_fp, z = impulseZ_fp, w = contact_count
    ivec4 ang_and_mass;    // x = angImpulseX_fp, y = angImpulseY_fp, z = angImpulseZ_fp, w = crossedMass_fp
    ivec4 contact_energy;  // x = contactSumX_fp, y = contactSumY_fp, z = contactSumZ_fp, w = energy_fp
};

layout(set = 0, binding = 1, std430) buffer GridFixed {
    int data[];
} b_grid_fixed;

layout(set = 0, binding = 2, std430) buffer GridFloat {
    vec4 data[];
} b_grid_float;

layout(set = 0, binding = 3, std430) readonly buffer TileBuffer {
    TileDescriptor tiles[];
} b_tiles;

layout(set = 0, binding = 4, std430) readonly buffer ColliderBuffer {
    ColliderDesc colliders[];
} b_colliders;

layout(set = 0, binding = 5, std430) buffer BodyAccumBuffer {
    BodyImpulseAccum items[];
} b_body_accum;

layout(set = 0, binding = 6, std430) buffer DiagnosticsBuffer {
    uint flags;
    uint density_overflow_count;
    uint cfl_reject_count;
    uint capacity_reject_count;
    uint nan_reject_count;
    uint active_particle_count;
    uint tile_crossing_count;
    int  max_speed_fp;
} b_diag;

void accumulate_body_impulse(
    uint record_slot,
    uvec3 body_key_boundary,
    vec3 contact_pos_m,
    vec3 j_body_ns,
    vec3 ang_j_body_nms,
    float energy_j,
    float fp_scale,
    float max_fp_abs
) {
    if (record_slot >= u_sim.counts.w) {
        atomicOr(b_diag.flags, FLAG_CAPACITY_EXCEEDED);
        atomicAdd(b_diag.capacity_reject_count, 1u);
        return;
    }

    vec3 j_scaled = j_body_ns * fp_scale;
    vec3 a_scaled = ang_j_body_nms * fp_scale;
    vec3 c_scaled = contact_pos_m * fp_scale;
    float e_scaled = energy_j * fp_scale;

    if (any(isnan(j_scaled)) || any(isinf(j_scaled)) ||
        any(isnan(a_scaled)) || any(isinf(a_scaled)) ||
        isnan(e_scaled) || isinf(e_scaled)) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicOr(b_body_accum.items[record_slot].key_and_flags.w, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        return;
    }

    if (max(max(abs(j_scaled.x), abs(j_scaled.y)), abs(j_scaled.z)) > max_fp_abs ||
        max(max(abs(a_scaled.x), abs(a_scaled.y)), abs(a_scaled.z)) > max_fp_abs) {
        atomicOr(b_diag.flags, FLAG_VELOCITY_CFL_REJECT);
        atomicOr(b_body_accum.items[record_slot].key_and_flags.w, FLAG_VELOCITY_CFL_REJECT);
        atomicAdd(b_diag.cfl_reject_count, 1u);
        return;
    }

    // Ensure key metadata is stamped (idempotent for same collider/body)
    b_body_accum.items[record_slot].key_and_flags.x = body_key_boundary.x;
    b_body_accum.items[record_slot].key_and_flags.y = body_key_boundary.y;
    b_body_accum.items[record_slot].key_and_flags.z = body_key_boundary.z;

    atomicAdd(b_body_accum.items[record_slot].impulse_and_cnt.x, int(round(j_scaled.x)));
    atomicAdd(b_body_accum.items[record_slot].impulse_and_cnt.y, int(round(j_scaled.y)));
    atomicAdd(b_body_accum.items[record_slot].impulse_and_cnt.z, int(round(j_scaled.z)));
    atomicAdd(b_body_accum.items[record_slot].impulse_and_cnt.w, 1);

    atomicAdd(b_body_accum.items[record_slot].ang_and_mass.x, int(round(a_scaled.x)));
    atomicAdd(b_body_accum.items[record_slot].ang_and_mass.y, int(round(a_scaled.y)));
    atomicAdd(b_body_accum.items[record_slot].ang_and_mass.z, int(round(a_scaled.z)));

    atomicAdd(b_body_accum.items[record_slot].contact_energy.x, int(round(clamp(c_scaled.x, -max_fp_abs, max_fp_abs))));
    atomicAdd(b_body_accum.items[record_slot].contact_energy.y, int(round(clamp(c_scaled.y, -max_fp_abs, max_fp_abs))));
    atomicAdd(b_body_accum.items[record_slot].contact_energy.z, int(round(clamp(c_scaled.z, -max_fp_abs, max_fp_abs))));
    atomicAdd(b_body_accum.items[record_slot].contact_energy.w, int(round(clamp(e_scaled, 0.0, max_fp_abs))));
}

void accumulate_crossed_mass(
    uint record_slot,
    uvec3 body_key_boundary,
    vec3 contact_pos_m,
    float crossed_mass_kg,
    float fp_scale,
    float max_fp_abs
) {
    if (record_slot >= u_sim.counts.w) {
        atomicOr(b_diag.flags, FLAG_CAPACITY_EXCEEDED);
        atomicAdd(b_diag.capacity_reject_count, 1u);
        return;
    }

    float m_scaled = crossed_mass_kg * fp_scale;
    if (isnan(m_scaled) || isinf(m_scaled)) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicOr(b_body_accum.items[record_slot].key_and_flags.w, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        return;
    }
    if (abs(m_scaled) > max_fp_abs) {
        atomicOr(b_diag.flags, FLAG_DENSITY_OVERFLOW_SUBDIVIDE);
        atomicOr(b_body_accum.items[record_slot].key_and_flags.w, FLAG_DENSITY_OVERFLOW_SUBDIVIDE);
        atomicAdd(b_diag.density_overflow_count, 1u);
        return;
    }

    b_body_accum.items[record_slot].key_and_flags.x = body_key_boundary.x;
    b_body_accum.items[record_slot].key_and_flags.y = body_key_boundary.y;
    b_body_accum.items[record_slot].key_and_flags.z = body_key_boundary.z;

    atomicAdd(b_body_accum.items[record_slot].ang_and_mass.w, int(round(m_scaled)));
    atomicAdd(b_body_accum.items[record_slot].impulse_and_cnt.w, 1);

    vec3 c_scaled = contact_pos_m * fp_scale;
    atomicAdd(b_body_accum.items[record_slot].contact_energy.x, int(round(clamp(c_scaled.x, -max_fp_abs, max_fp_abs))));
    atomicAdd(b_body_accum.items[record_slot].contact_energy.y, int(round(clamp(c_scaled.y, -max_fp_abs, max_fp_abs))));
    atomicAdd(b_body_accum.items[record_slot].contact_energy.z, int(round(clamp(c_scaled.z, -max_fp_abs, max_fp_abs))));
}

bool evaluate_collider_sdf(ColliderDesc col, vec3 pos_w, float margin, out float sdf_m, out vec3 normal_w) {
    uint shape = col.shape_and_flags.x;
    vec3 center = col.center_radius.xyz;
    float radius = col.center_radius.w;
    vec3 rel = pos_w - center;
    sdf_m = 1e6;
    normal_w = vec3(0.0, 1.0, 0.0);

    if (shape == SHAPE_THIN_SHELL_PLANE) {
        vec3 n = col.half_extents_thick.xyz;
        float n_len = length(n);
        if (n_len < 1e-6) {
            return false;
        }
        n /= n_len;
        float half_t = max(col.half_extents_thick.w, 0.0);
        float signed_d = dot(rel, n);
        // Optional radial extent bound if radius > 0
        if (radius > 0.0) {
            vec3 tan_rel = rel - signed_d * n;
            if (length(tan_rel) > radius + margin) {
                return false;
            }
        }
        if (half_t > 0.0) {
            sdf_m = abs(signed_d) - half_t;
            normal_w = (signed_d >= 0.0) ? n : -n;
        } else {
            // Half-space solid on negative side of plane
            sdf_m = signed_d;
            normal_w = n;
        }
        return (sdf_m <= margin);
    }

    if (shape == SHAPE_BOX) {
        vec3 he = col.half_extents_thick.xyz;
        vec3 q = abs(rel) - he;
        float outside_d = length(max(q, vec3(0.0)));
        float inside_d = min(max(q.x, max(q.y, q.z)), 0.0);
        sdf_m = outside_d + inside_d;
        if (sdf_m > margin) {
            return false;
        }
        if (q.x >= q.y && q.x >= q.z) {
            normal_w = vec3((rel.x >= 0.0) ? 1.0 : -1.0, 0.0, 0.0);
        } else if (q.y >= q.x && q.y >= q.z) {
            normal_w = vec3(0.0, (rel.y >= 0.0) ? 1.0 : -1.0, 0.0);
        } else {
            normal_w = vec3(0.0, 0.0, (rel.z >= 0.0) ? 1.0 : -1.0);
        }
        return true;
    }

    if (shape == SHAPE_SPHERE) {
        float r_len = length(rel);
        sdf_m = r_len - radius;
        if (sdf_m > margin) {
            return false;
        }
        normal_w = (r_len > 1e-6) ? (rel / r_len) : vec3(0.0, 1.0, 0.0);
        return true;
    }

    if (shape == SHAPE_HOLLOW_CYLINDER) {
        float r_in = radius;
        float height = col.half_extents_thick.x;
        float wall = max(col.half_extents_thick.y, 1e-4);
        float r_out = r_in + wall;
        float ly = rel.y;
        float radial = length(rel.xz);

        // Bottom disk
        if (ly >= -wall - margin && ly <= margin && radial <= r_out + margin) {
            sdf_m = ly;
            normal_w = (ly >= -0.5 * wall) ? vec3(0.0, 1.0, 0.0) : vec3(0.0, -1.0, 0.0);
            return true;
        }
        // Cylindrical shell wall
        if (ly >= -margin && ly <= height + margin && radial >= r_in - margin && radial <= r_out + margin) {
            vec2 r_dir = (radial > 1e-5) ? (rel.xz / radial) : vec2(1.0, 0.0);
            float mid_r = 0.5 * (r_in + r_out);
            sdf_m = abs(radial - mid_r) - 0.5 * wall;
            normal_w = (radial < mid_r) ? vec3(-r_dir.x, 0.0, -r_dir.y) : vec3(r_dir.x, 0.0, r_dir.y);
            return true;
        }
        return false;
    }

    return false;
}

void main() {
    uint idx = gl_GlobalInvocationID.x;
    uint total_cells = u_sim.reduce_meta.y;
    if (idx >= total_cells) {
        return;
    }

    uint base = idx * 4u;
    int m_fp = b_grid_fixed.data[base + 0u];
    if (m_fp <= 0) {
        b_grid_float.data[idx] = vec4(0.0);
        return;
    }

    float fp_scale = max(u_sim.particle_si.w, 1.0);
    float inv_fp_scale = 1.0 / fp_scale;
    float max_fp_abs = u_sim.solver_limits.x;

    float mass_kg = float(m_fp) * inv_fp_scale;
    vec3 momentum_ns = vec3(
        float(b_grid_fixed.data[base + 1u]),
        float(b_grid_fixed.data[base + 2u]),
        float(b_grid_fixed.data[base + 3u])
    ) * inv_fp_scale;

    vec3 vel = momentum_ns / max(mass_kg, 1e-9);

    float dt = u_sim.step_phys.x;
    float dx = u_sim.domain_origin_dx.w;
    float gravity_y = u_sim.step_phys.z;
    float cfl_max = u_sim.step_phys.w;
    vec3 domain_origin = u_sim.domain_origin_dx.xyz;

    // Decode tile and 3D world cell coordinate
    uint cells_per_tile = max(u_sim.tile_layout.w, 1u);
    uint tile_slot = idx / cells_per_tile;
    uint local_idx = idx % cells_per_tile;
    if (tile_slot >= u_sim.step_meta.w) {
        b_grid_float.data[idx] = vec4(0.0);
        return;
    }

    TileDescriptor td = b_tiles.tiles[tile_slot];
    uint dim_halo = max(td.dims_and_halo.z, 1u);
    int halo = int(td.dims_and_halo.y);

    int lx = int(local_idx % dim_halo);
    int ly = int((local_idx / dim_halo) % dim_halo);
    int lz = int(local_idx / (dim_halo * dim_halo));

    ivec3 global_cell = td.origin_cell_and_id.xyz + ivec3(lx - halo, ly - halo, lz - halo);
    vec3 pos_w = domain_origin + (vec3(global_cell) + vec3(0.5)) * dx;

    // Gravity integration (SI m/s^2)
    vel.y += gravity_y * dt;

    // Evaluate tile-scoped collider range (fallback to global collider range if tile count == 0)
    uint col_start = td.collider_and_flags.x;
    uint col_count = td.collider_and_flags.y;
    if (col_count == 0u) {
        col_start = u_sim.spawn_and_collider_range.z;
        col_count = u_sim.spawn_and_collider_range.w;
    }
    uint max_colliders = u_sim.counts.z;
    float margin = dx * 0.55;

    for (uint c = 0u; c < col_count; c++) {
        uint c_idx = col_start + c;
        if (c_idx >= max_colliders) {
            atomicOr(b_diag.flags, FLAG_CAPACITY_EXCEEDED);
            atomicAdd(b_diag.capacity_reject_count, 1u);
            break;
        }

        ColliderDesc col = b_colliders.colliders[c_idx];
        uint shape = col.shape_and_flags.x;
        uvec3 key_bnd = col.body_key_and_meta.xyz;
        uint rec_slot = col.body_key_and_meta.w;

        if (shape == SHAPE_BOUNDARY_CROSSING_PLANE) {
            vec3 n = col.half_extents_thick.xyz;
            float n_len = length(n);
            if (n_len > 1e-6) {
                n /= n_len;
                vec3 rel = pos_w - col.center_radius.xyz;
                float signed_d = dot(rel, n);
                float vn_cross = dot(vel, n);
                if (abs(signed_d) <= 0.5 * dx && vn_cross > 0.0) {
                    float flux_frac = clamp((vn_cross * dt) / max(dx, 1e-5), 0.0, 1.0);
                    accumulate_crossed_mass(rec_slot, key_bnd, pos_w, mass_kg * flux_frac, fp_scale, max_fp_abs);
                }
            }
            continue;
        }

        float sdf_m;
        vec3 n_w;
        if (evaluate_collider_sdf(col, pos_w, margin, sdf_m, n_w)) {
            vec3 r = pos_w - col.center_radius.xyz;
            vec3 v_surf = col.vel_friction.xyz + cross(col.angvel_restitution.xyz, r);
            vec3 v_rel = vel - v_surf;
            float vn = dot(v_rel, n_w);

            if (vn < 0.0) {
                vec3 vel_before = vel;
                float restitution = clamp(col.angvel_restitution.w, 0.0, 1.0);
                float friction = clamp(col.vel_friction.w, 0.0, 1.0);

                vec3 v_tan = v_rel - vn * n_w;
                vec3 v_rel_after = (-restitution * vn) * n_w + v_tan * (1.0 - friction);
                vel = v_surf + v_rel_after;

                // Exact equal-and-opposite impulse transfer:
                // J_fluid = m * (v_after - v_before), J_body = -J_fluid
                vec3 j_fluid = mass_kg * (vel - vel_before);
                vec3 j_body = -j_fluid;
                vec3 ang_j_body = cross(r, j_body);
                float d_energy = 0.5 * mass_kg * max(dot(vel_before, vel_before) - dot(vel, vel), 0.0);

                accumulate_body_impulse(rec_slot, key_bnd, pos_w, j_body, ang_j_body, d_energy, fp_scale, max_fp_abs);
            }
        }
    }

    // Strict NaN / Inf guard
    if (any(isnan(vel)) || any(isinf(vel))) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        b_grid_float.data[idx] = vec4(0.0);
        return;
    }

    // Overspeed CFL diagnostic detection (NO silent velocity clamping!)
    float speed = length(vel);
    if (speed * dt > cfl_max * dx) {
        atomicOr(b_diag.flags, FLAG_VELOCITY_CFL_REJECT);
        atomicAdd(b_diag.cfl_reject_count, 1u);
    }

    int speed_fp = int(round(min(speed * fp_scale, max_fp_abs)));
    atomicMax(b_diag.max_speed_fp, speed_fp);

    b_grid_float.data[idx] = vec4(vel, mass_kg);
}

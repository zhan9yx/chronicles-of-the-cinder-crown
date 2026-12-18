#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

// Diagnostic flag bitmask (Frozen M2 Contract, identical to mpm_p2g.glsl)
const uint FLAG_OK = 0u;
const uint FLAG_DENSITY_OVERFLOW_SUBDIVIDE = 1u << 0;
const uint FLAG_VELOCITY_CFL_REJECT = 1u << 1;
const uint FLAG_CAPACITY_EXCEEDED = 1u << 2;
const uint FLAG_NAN_REJECT = 1u << 3;

// Particle flag bits (identical to mpm_p2g.glsl)
const uint PFLAG_ACTIVE = 1u << 0;
const uint PFLAG_INJECTED = 1u << 1;
const uint PFLAG_TILE_CROSSED = 1u << 2;

// Spell shape kinds
const uint SHAPE_ORB = 0u;
const uint SHAPE_JET = 1u;
const uint SHAPE_ZONE = 2u;

// Authorized 96-byte (6 x 16B) std140 UBO for one-shot hydro spell fluid injection
layout(set = 0, binding = 0, std140) uniform SpellInjectParams {
    uvec4 ids_and_step;      // x = cast_id, y = ticket_id, z = target_substep, w = current_substep
    uvec4 counts_and_slots;  // x = particle_count, y = spawn_capacity, z = target_slot_start, w = tile_slot
    uvec4 meta;              // x = shape_kind (0=Orb,1=Jet,2=Zone), y = flags, z = source_boundary_id, w = particle_capacity
    vec4  origin_mass;       // xyz = world origin (m), w = particle_mass_kg
    vec4  vel_lifetime;      // xyz = velocity (m/s), w = max_lifetime_s (0 = inf)
    vec4  shape_params;      // x = radius_m, y = length_m, z = authorized_mass_kg, w = spread_rad
} u_inject;

// One-shot spawn particle descriptor (48 bytes = 3 x 16B, 100% layout-compatible with mpm_p2g.glsl)
struct SpawnParticle {
    vec4  pos_mass;      // xyz = world position (m), w = mass (kg)
    vec4  vel_lifetime;  // xyz = velocity (m/s), w = max_lifetime (s, 0=inf)
    uvec4 target_and_id; // x = target_particle_slot, y = tile_slot, z = flags, w = source_boundary_id
};

layout(set = 0, binding = 1, std430) buffer SpawnBuffer {
    SpawnParticle spawns[];
} b_spawns;

layout(set = 0, binding = 2, std430) buffer DiagnosticsBuffer {
    uint flags;
    uint density_overflow_count;
    uint cfl_reject_count;
    uint capacity_reject_count;
    uint nan_reject_count;
    uint active_particle_count;
    uint tile_crossing_count;
    int  max_speed_fp;
} b_diag;

bool vec4_is_bad(vec4 v) {
    return any(isnan(v)) || any(isinf(v));
}

// Deterministic [0, 1) hash from (cast_id, particle_idx, salt)
float hash_unit(uint cast_id, uint idx, uint salt) {
    uint h = cast_id * 747796405u + idx * 2891336453u + salt * 277803737u + 1013904223u;
    h = ((h >> ((h >> 28u) + 4u)) ^ h) * 277803737u;
    h = (h >> 22u) ^ h;
    return float(h & 0x00FFFFFFu) / 16777216.0;
}

void main() {
    uint gid = gl_GlobalInvocationID.x;

    uint cast_id = u_inject.ids_and_step.x;
    uint target_substep = u_inject.ids_and_step.z;
    uint current_substep = u_inject.ids_and_step.w;

    uint particle_count = u_inject.counts_and_slots.x;
    uint spawn_capacity = u_inject.counts_and_slots.y;
    uint target_slot_start = u_inject.counts_and_slots.z;
    uint tile_slot = u_inject.counts_and_slots.w;

    uint shape_kind = u_inject.meta.x;
    uint extra_flags = u_inject.meta.y;
    uint source_boundary_id = u_inject.meta.z;
    uint particle_capacity = u_inject.meta.w;

    // One-shot consumption guard: only emit spawns on the authorized target substep
    if (current_substep != target_substep) {
        return;
    }

    if (particle_count == 0u) {
        return;
    }

    // Strict capacity guard (diagnostic flag, never silent out-of-bounds write)
    bool exceeds_spawn = (particle_count > spawn_capacity);
    bool exceeds_particles = (particle_capacity > 0u) && (target_slot_start + particle_count > particle_capacity);
    if (exceeds_spawn || exceeds_particles) {
        if (gid == 0u) {
            atomicOr(b_diag.flags, FLAG_CAPACITY_EXCEEDED);
            atomicAdd(b_diag.capacity_reject_count, 1u);
        }
        return;
    }

    if (gid >= particle_count) {
        return;
    }

    // Strict NaN / Inf guard on UBO inputs
    if (vec4_is_bad(u_inject.origin_mass) ||
        vec4_is_bad(u_inject.vel_lifetime) ||
        vec4_is_bad(u_inject.shape_params)) {
        atomicOr(b_diag.flags, FLAG_NAN_REJECT);
        atomicAdd(b_diag.nan_reject_count, 1u);
        return;
    }

    float authorized_mass_kg = u_inject.shape_params.z;
    if (authorized_mass_kg <= 0.0) {
        return;
    }

    // Exact total mass conservation: sum(m_i) == authorized_mass_kg
    // All particles [0..N-2] receive uniform base_mass; particle N-1 absorbs any float residual.
    float base_mass = authorized_mass_kg / float(particle_count);
    float particle_mass = (gid + 1u == particle_count)
        ? max(authorized_mass_kg - base_mass * float(particle_count - 1u), 0.0)
        : base_mass;

    vec3 origin = u_inject.origin_mass.xyz;
    vec3 vel = u_inject.vel_lifetime.xyz;
    float max_lifetime = max(u_inject.vel_lifetime.w, 0.0);
    float radius_m = max(u_inject.shape_params.x, 0.0);
    float length_m = max(u_inject.shape_params.y, 0.0);

    vec3 offset = vec3(0.0);
    float u = (float(gid) + 0.5) / float(particle_count);

    if (shape_kind == SHAPE_JET) {
        float vlen = length(vel);
        vec3 fwd = (vlen > 1e-6) ? (vel / vlen) : vec3(0.0, 0.0, -1.0);
        vec3 up_ref = (abs(fwd.y) < 0.9) ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 tangent = normalize(cross(up_ref, fwd));
        vec3 bitangent = cross(fwd, tangent);

        float angle = 2.39996323 * float(gid + 1u) + hash_unit(cast_id, gid, 1u) * 0.25;
        float r_disk = radius_m * sqrt(hash_unit(cast_id, gid, 2u));
        float axial = length_m * u;
        offset = fwd * axial + (tangent * cos(angle) + bitangent * sin(angle)) * r_disk;
    } else {
        // Deterministic Fibonacci-sphere volumetric distribution for Orb / Zone
        float golden_angle = 2.39996323 * float(gid + 1u) + float(cast_id & 1023u) * 0.01745329;
        float cos_theta = clamp(1.0 - 2.0 * u, -1.0, 1.0);
        float sin_theta = sqrt(max(0.0, 1.0 - cos_theta * cos_theta));
        float r_vol = radius_m * pow(hash_unit(cast_id, gid, 3u), 1.0 / 3.0);
        offset = vec3(sin_theta * cos(golden_angle), cos_theta, sin_theta * sin(golden_angle)) * r_vol;
    }

    SpawnParticle sp;
    sp.pos_mass = vec4(origin + offset, particle_mass);
    sp.vel_lifetime = vec4(vel, max_lifetime);
    sp.target_and_id = uvec4(
        target_slot_start + gid,
        tile_slot,
        extra_flags | PFLAG_ACTIVE | PFLAG_INJECTED,
        source_boundary_id
    );

    b_spawns.spawns[gid] = sp;
}

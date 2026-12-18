#[compute]
#version 450

layout(local_size_x = 64, local_size_y = 1, local_size_z = 1) in;

// 16B-aligned UBO (32 bytes total)
layout(set = 0, binding = 0, std140) uniform ClothParams {
    uint vertex_count;
    uint constraint_count;
    uint collider_count;
    uint mode; // 0 = distance constraints, 1 = collider projection, 2 = exact pin lock
    float dt;
    float thickness;
    float stiffness_factor;
    float max_stretch_ratio;
} params;

// xyz = world position, w = inv_mass (0.0 strictly indicates a pinned vertex)
layout(set = 0, binding = 1, std430) buffer PositionsBuffer {
    vec4 pos_inv_mass[];
};

// xyz = exact target world position, w > 0.5 indicates pinned vertex
layout(set = 0, binding = 2, std430) readonly buffer PinsBuffer {
    vec4 pin_targets[];
};

struct DistanceConstraint {
    uint a;
    uint b;
    float rest_length;
    float compliance;
};

layout(set = 0, binding = 3, std430) readonly buffer ConstraintsBuffer {
    DistanceConstraint constraints[];
};

// p0_radius: xyz = capsule.a or center, w = radius
// p1_kind:   xyz = capsule.b or half_extents, w = kind (0=capsule, 1=sphere, 2=box, 3=neck_keepout)
struct ClothCollider {
    vec4 p0_radius;
    vec4 p1_kind;
};

layout(set = 0, binding = 4, std430) readonly buffer CollidersBuffer {
    ClothCollider colliders[];
};

vec3 closest_point_on_segment(vec3 p, vec3 a, vec3 b) {
    vec3 ab = b - a;
    float denom = dot(ab, ab);
    if (denom <= 1e-12) {
        return a;
    }
    float t = clamp(dot(p - a, ab) / denom, 0.0, 1.0);
    return a + ab * t;
}

vec3 project_collider(vec3 p, ClothCollider col, float thickness) {
    int kind = int(col.p1_kind.w + 0.5);
    if (kind == 0) {
        // Capsule
        vec3 closest = closest_point_on_segment(p, col.p0_radius.xyz, col.p1_kind.xyz);
        vec3 diff = p - closest;
        float dist = length(diff);
        float min_dist = max(col.p0_radius.w, 0.0) + thickness;
        if (dist < min_dist) {
            vec3 n = (dist > 1e-6) ? (diff / dist) : vec3(0.0, 0.0, -1.0);
            return closest + n * min_dist;
        }
        return p;
    } else if (kind == 1 || kind == 3) {
        // Sphere or NeckKeepout
        vec3 center = col.p0_radius.xyz;
        vec3 diff = p - center;
        float dist = length(diff);
        float min_dist = max(col.p0_radius.w, 0.0) + thickness;
        if (dist < min_dist) {
            vec3 n = (dist > 1e-6) ? (diff / dist) : vec3(0.0, 0.0, -1.0);
            return center + n * min_dist;
        }
        return p;
    } else if (kind == 2) {
        // EquipmentSdfBox
        vec3 center = col.p0_radius.xyz;
        vec3 half_ext = max(col.p1_kind.xyz, vec3(0.0)) + vec3(thickness);
        vec3 rel = p - center;
        if (abs(rel.x) < half_ext.x && abs(rel.y) < half_ext.y && abs(rel.z) < half_ext.z) {
            float px = half_ext.x - abs(rel.x);
            float py = half_ext.y - abs(rel.y);
            float pz = half_ext.z - abs(rel.z);
            vec3 out_p = p;
            if (px <= py && px <= pz) {
                out_p.x = center.x + ((rel.x >= 0.0) ? half_ext.x : -half_ext.x);
            } else if (py <= px && py <= pz) {
                out_p.y = center.y + ((rel.y >= 0.0) ? half_ext.y : -half_ext.y);
            } else {
                out_p.z = center.z + ((rel.z >= 0.0) ? half_ext.z : -half_ext.z);
            }
            return out_p;
        }
        return p;
    }
    return p;
}

void main() {
    uint gid = gl_GlobalInvocationID.x;

    if (params.mode == 0u) {
        if (gid >= params.constraint_count) {
            return;
        }
        DistanceConstraint c = constraints[gid];
        if (c.a >= params.vertex_count || c.b >= params.vertex_count || c.a == c.b) {
            return;
        }
        vec4 pa = pos_inv_mass[c.a];
        vec4 pb = pos_inv_mass[c.b];
        float w1 = pa.w;
        float w2 = pb.w;
        float w_sum = w1 + w2;
        if (w_sum <= 0.0 || c.rest_length <= 1e-6) {
            return;
        }

        vec3 delta = pb.xyz - pa.xyz;
        float dist = length(delta);
        if (dist <= 1e-6) {
            return;
        }

        float dt_safe = max(params.dt, 1e-5);
        float alpha = (max(c.compliance, 0.0) / max(params.stiffness_factor, 1.0)) / (dt_safe * dt_safe);
        float err = dist - c.rest_length;
        float corr = err / (w_sum + alpha);
        vec3 dir = delta / dist;

        // Strictly preserve exact pin lock: inv_mass == 0.0 never moves.
        if (w1 > 0.0) {
            pa.xyz += dir * (corr * w1);
        }
        if (w2 > 0.0) {
            pb.xyz -= dir * (corr * w2);
        }

        // Strain-limit clamp
        vec3 delta_post = pb.xyz - pa.xyz;
        float dist_post = length(delta_post);
        float max_len = c.rest_length * max(params.max_stretch_ratio, 1.0);
        if (dist_post > max_len && dist_post > 1e-6) {
            float excess = dist_post - max_len;
            vec3 dir_post = delta_post / dist_post;
            if (w1 > 0.0) {
                pa.xyz += dir_post * (excess * (w1 / w_sum));
            }
            if (w2 > 0.0) {
                pb.xyz -= dir_post * (excess * (w2 / w_sum));
            }
        }

        if (w1 > 0.0) {
            pos_inv_mass[c.a] = pa;
        }
        if (w2 > 0.0) {
            pos_inv_mass[c.b] = pb;
        }
    } else if (params.mode == 1u) {
        if (gid >= params.vertex_count) {
            return;
        }
        vec4 pv = pos_inv_mass[gid];
        // Pinned vertices (inv_mass == 0.0) never move.
        if (pv.w <= 0.0) {
            return;
        }
        vec3 p = pv.xyz;
        for (uint i = 0u; i < params.collider_count; i++) {
            p = project_collider(p, colliders[i], max(params.thickness, 0.002));
        }
        pos_inv_mass[gid] = vec4(p, pv.w);
    } else if (params.mode == 2u) {
        if (gid >= params.vertex_count) {
            return;
        }
        vec4 pin = pin_targets[gid];
        if (pin.w > 0.5 || pos_inv_mass[gid].w <= 0.0) {
            pos_inv_mass[gid] = vec4(pin.xyz, 0.0);
        }
    }
}

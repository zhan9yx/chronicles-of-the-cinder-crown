#[compute]
#version 450

// WP-060-R: Unified Single-Pass Linear HDR Atmospheric Compositor
//
// Unifies near fog (0..300m) and far aerial perspective (300m..4500m) into ONE
// single post-lighting linear HDR Beer-Lambert + Henyey-Greenstein scattering pass.
// Guarantees:
//   1. Exact single-pass compositing (double_fog_count == 0).
//   2. Bit-identical transmittance T(d, y) for city geometry and distant mountain
//      relief at any equal linear depth d and elevation y.
//   3. Strict monotonic continuity of T(d, y) across 0m..4500m with T(0) = 1.0.
//   4. Linear HDR sky-visibility / cool cerulean hemisphere bounce fill calibrated
//      to eliminate crushed pitch-black shadow troughs while keeping sunlit faces crisp.
//   5. Pure sky pixels (reverse-Z <= 1e-6 or standard-Z >= 0.999999) untouched.

layout(local_size_x = 8, local_size_y = 8, local_size_z = 1) in;

const float PI = 3.14159265359;
const int FLAG_COMPOSITOR_ENABLED = 1;
const int FLAG_SKY_VIS_FILL_ENABLED = 2;
const int FLAG_REVERSE_Z = 4;
const int FLAG_NEAR_VOLUMETRIC_PARTITION = 8;
const int FLAG_PRESERVE_WATER_DEPTH = 16;

// 16-byte std430 push constants
layout(push_constant, std430) uniform PushConstants {
    int width;
    int height;
    int quality_tier; // 0=Low, 1=Medium, 2=High, 3=Ultra
    int flags;
} pc;

// 256-byte (16 x 16B) std140 UBO aligned with SeedAerialCompositor.pack_ubo_bytes()
layout(set = 0, binding = 0, std140) uniform AerialUBO {
    mat4 inv_proj_mat;
    mat4 inv_view_mat;
    vec4 sun_dir_mie_g;          // xyz = unit sun direction, w = mie_g
    vec4 sun_color_energy;       // rgb = sun_color_linear, w = sun_energy
    vec4 sky_zenith_exposure;    // rgb = sky_zenith_linear, w = exposure
    vec4 sky_horizon_daylight;   // rgb = sky_horizon_linear, w = daylight_factor
    vec4 cerulean_fill_strength; // rgb = cerulean_bounce_linear, w = sky_fill_energy
    vec4 ground_bounce_far_occ;  // rgb = ground_bounce_linear, w = far_occlusion_strength
    vec4 fog_params;             // x = beta0, y = scale_height_m, z = valley_beta, w = valley_scale_height_m
    vec4 range_params;           // x = near_far_boundary_m, y = max_distance_m, z = min_transmittance, w = shadow_lift_knee
} u_aerial;

layout(set = 0, binding = 1) uniform sampler2D u_scene_color;
layout(set = 0, binding = 2) uniform sampler2D u_scene_depth;
layout(set = 0, binding = 3, rgba16f) uniform writeonly image2D u_out_color;

float linear_luma(vec3 c) {
    return dot(max(c, vec3(0.0)), vec3(0.2126, 0.7152, 0.0722));
}

// Taylor-safe analytical average exponential factor (1 - exp(-u)) / u.
float avg_exp_factor(float u) {
    if (abs(u) > 0.001) {
        return (1.0 - exp(-u)) / u;
    }
    float u2 = u * u;
    return 1.0 - 0.5 * u + u2 * 0.16666667 - (u2 * u) * 0.04166667;
}

// Physically based Henyey-Greenstein phase function.
float henyey_greenstein(float cos_theta, float g) {
    float gc = clamp(g, 0.0, 0.90);
    float g2 = gc * gc;
    float denom = max(1.0 + g2 - 2.0 * gc * cos_theta, 0.0005);
    return (1.0 - g2) / (4.0 * PI * pow(denom, 1.5));
}

vec3 reconstruct_view_pos(vec2 uv, float raw_depth) {
    vec4 clip = vec4(uv * 2.0 - 1.0, raw_depth, 1.0);
    vec4 view_p = u_aerial.inv_proj_mat * clip;
    float w = (abs(view_p.w) > 1e-6) ? view_p.w : 1.0;
    return view_p.xyz / w;
}

bool is_sky_depth(float raw_depth) {
    if ((pc.flags & FLAG_REVERSE_Z) != 0) {
        return raw_depth <= 0.000001;
    }
    return raw_depth >= 0.999999;
}

// WP-070-Q: Water-depth preservation helper.
// When viewing submerged seabed (`world_pos.y < water_datum_y`) through transparent water from
// above sea level (`cam_pos.y > water_datum_y`), clamp the atmospheric air column at the water
// surface intersection so air scattering NEVER double-integrates through underwater depth.
void eval_air_endpoint_for_water(
    vec3 cam_pos,
    vec3 world_pos,
    float water_datum_y,
    out float out_dist_m,
    out float out_end_y
) {
    if ((pc.flags & FLAG_PRESERVE_WATER_DEPTH) != 0
        && cam_pos.y > water_datum_y + 0.02
        && world_pos.y < water_datum_y - 0.02) {
        float denom = min(world_pos.y - cam_pos.y, -0.0001);
        float t_water = clamp((water_datum_y - cam_pos.y) / denom, 0.0, 1.0);
        vec3 water_hit = mix(cam_pos, world_pos, t_water);
        out_dist_m = length(water_hit - cam_pos);
        out_end_y = water_datum_y;
        return;
    }
    out_dist_m = length(world_pos - cam_pos);
    out_end_y = world_pos.y;
}

// Closed-form continuous height-exponential Beer-Lambert transmittance over [0, dist_m].
// Integrates strictly positive density beta(h) = beta0 * exp(-h/H_a) + beta_v * exp(-h/H_v).
// Identical for city geometry and mountain relief at any equal (dist_m, frag_y).
// When `FLAG_NEAR_VOLUMETRIC_PARTITION` is active, deducts only the near volumetric fog band
// `[0, near_boundary_m]` by `near_deduct` (<= 0.85) so near local shafts and mid-to-far aerial
// perspective never double-integrate the same optical depth while preserving strict monotonicity.
float eval_unified_transmittance(float cam_y, float frag_y, float dist_m) {
    float d = clamp(dist_m, 0.0, max(u_aerial.range_params.y, 4500.0));
    if (d <= 0.0001) {
        return 1.0;
    }
    float beta0 = max(u_aerial.fog_params.x, 0.0);
    float h_scale = max(u_aerial.fog_params.y, 10.0);
    float beta_v = max(u_aerial.fog_params.z, 0.0);
    float h_valley = max(u_aerial.fog_params.w, 10.0);

    float h0 = max(cam_y, -24.0);
    float h1 = max(frag_y, -24.0);
    float tau_main = 0.0;
    if (beta0 > 1e-8) {
        float u_main = (h1 - h0) / h_scale;
        tau_main = max(beta0 * d * exp(-h0 / h_scale) * avg_exp_factor(u_main), 0.0);
    }

    float hv0 = max(cam_y, 0.0);
    float hv1 = max(frag_y, 0.0);
    float tau_valley = 0.0;
    if (beta_v > 1e-8) {
        float u_val = (hv1 - hv0) / h_valley;
        tau_valley = max(beta_v * d * exp(-hv0 / h_valley) * avg_exp_factor(u_val), 0.0);
    }

    float tau_total = tau_main + tau_valley;
    if ((pc.flags & FLAG_NEAR_VOLUMETRIC_PARTITION) != 0) {
        float near_bound = max(u_aerial.range_params.x, 32.0);
        float near_deduct = clamp(u_aerial.range_params.z, 0.0, 0.85);
        if (near_deduct > 0.0001) {
            float d_near = min(d, near_bound);
            float near_frac = d_near / d;
            tau_total *= (1.0 - near_deduct * near_frac);
        }
    }

    return clamp(exp(-max(tau_total, 0.0)), 0.0, 1.0);
}

// Screen-space sky-visibility and far-city architectural canyon occlusion estimate.
// Scales cleanly across quality tiers (0=Low analytical, 1=Medium 4-tap, 2/3=High/Ultra 8-tap).
float eval_screen_sky_visibility(
    vec2 uv,
    vec2 inv_res,
    float center_dist_m,
    float frag_y,
    int tier,
    out float out_far_occ
) {
    float alt_open = clamp(0.62 + smoothstep(0.0, 160.0, frag_y) * 0.34, 0.45, 0.98);
    if (tier <= 0) {
        out_far_occ = 0.0;
        return alt_open;
    }

    const vec2 dirs[8] = vec2[8](
        vec2(0.0, -1.0),
        vec2(-0.7071, -0.7071),
        vec2(0.7071, -0.7071),
        vec2(-1.0, 0.0),
        vec2(1.0, 0.0),
        vec2(-0.7071, 0.7071),
        vec2(0.7071, 0.7071),
        vec2(0.0, 1.0)
    );

    int tap_count = (tier == 1) ? 4 : 8;
    float radius_px = (tier >= 3) ? 14.0 : ((tier == 2) ? 10.0 : 6.0);
    float occ_accum = 0.0;
    float far_accum = 0.0;

    for (int i = 0; i < 8; i++) {
        if (i >= tap_count) {
            break;
        }
        vec2 sample_uv = clamp(uv + dirs[i] * radius_px * inv_res, vec2(0.001), vec2(0.999));
        float sd = textureLod(u_scene_depth, sample_uv, 0.0).r;
        if (!is_sky_depth(sd)) {
            float neighbor_dist = length(reconstruct_view_pos(sample_uv, sd));
            float delta_d = center_dist_m - neighbor_dist;
            if (delta_d > 0.35) {
                float local_w = clamp(delta_d / max(center_dist_m * 0.18, 4.0), 0.0, 1.0);
                float upper_bias = (dirs[i].y < 0.0) ? 1.25 : 0.75;
                occ_accum += local_w * upper_bias;
                far_accum += clamp(delta_d / max(center_dist_m * 0.35, 18.0), 0.0, 1.0);
            }
        }
    }

    float norm_occ = clamp(occ_accum / float(tap_count), 0.0, 0.72);
    out_far_occ = clamp((far_accum / float(tap_count)) * smoothstep(90.0, 650.0, center_dist_m), 0.0, 0.55);
    return clamp(alt_open * (1.0 - norm_occ * 0.62), 0.24, 1.0);
}

// Linear HDR Rayleigh + Henyey-Greenstein atmospheric in-scattering radiance.
vec3 eval_inscatter_hdr(vec3 view_dir, float frag_y) {
    vec3 sun_n = (length(u_aerial.sun_dir_mie_g.xyz) > 1e-4)
        ? normalize(u_aerial.sun_dir_mie_g.xyz)
        : vec3(0.0, 1.0, 0.0);
    float mie_g = clamp(u_aerial.sun_dir_mie_g.w, 0.0, 0.88);
    float cos_theta = clamp(dot(view_dir, sun_n), -1.0, 1.0);

    vec3 zenith_lin = max(u_aerial.sky_zenith_exposure.rgb, vec3(0.0));
    vec3 horizon_lin = max(u_aerial.sky_horizon_daylight.rgb, vec3(0.0));
    float daylight = clamp(u_aerial.sky_horizon_daylight.w, 0.0, 1.0);
    vec3 sun_lin = max(u_aerial.sun_color_energy.rgb, vec3(0.0));
    float sun_energy = max(u_aerial.sun_color_energy.w, 0.0);

    // Elevation-aware sky air column (high peaks meet cooler, crisper upper sky)
    float elev_t = clamp(max(view_dir.y, 0.0) * 1.4 + smoothstep(160.0, 700.0, frag_y) * 0.28, 0.0, 0.78);
    float back_cos = max(-cos_theta, 0.0);
    float rayleigh_phase = 0.75 * (1.0 + cos_theta * cos_theta);
    vec3 base_air = mix(horizon_lin, zenith_lin, elev_t);
    vec3 cool_rayleigh = base_air * vec3(0.90, 0.97, 1.10);
    vec3 air_scatter = mix(base_air, cool_rayleigh, clamp(back_cos * 0.35, 0.0, 0.45)) * mix(0.86, 1.08, clamp(rayleigh_phase * 0.5, 0.0, 1.0));

    // Normalized Henyey-Greenstein forward Mie aureole
    float hg_val = henyey_greenstein(cos_theta, mie_g);
    float hg_peak = max(henyey_greenstein(1.0, mie_g), 0.08);
    float mie_norm = clamp(hg_val / (hg_peak * 0.42 + 0.12), 0.0, 1.0);
    float sun_low_boost = mix(1.22, 0.88, clamp(sun_n.y, 0.0, 1.0));
    vec3 mie_rad = sun_lin * clamp(sun_energy * 0.28, 0.0, 1.25) * mie_norm * sun_low_boost * daylight;

    return max(air_scatter * mix(0.18, 0.92, daylight) + mie_rad, vec3(0.0));
}

void main() {
    ivec2 px = ivec2(gl_GlobalInvocationID.xy);
    if (px.x >= pc.width || px.y >= pc.height) {
        return;
    }

    vec2 inv_res = 1.0 / vec2(float(pc.width), float(pc.height));
    vec2 uv = (vec2(px) + 0.5) * inv_res;
    vec4 scene_rgba = textureLod(u_scene_color, uv, 0.0);

    if ((pc.flags & FLAG_COMPOSITOR_ENABLED) == 0) {
        imageStore(u_out_color, px, scene_rgba);
        return;
    }

    float raw_depth = textureLod(u_scene_depth, uv, 0.0).r;
    if (is_sky_depth(raw_depth) || isnan(raw_depth)) {
        imageStore(u_out_color, px, scene_rgba);
        return;
    }

    vec3 view_pos = reconstruct_view_pos(uv, raw_depth);
    float dist_m = length(view_pos);
    if (isnan(dist_m) || isinf(dist_m) || dist_m <= 0.001) {
        imageStore(u_out_color, px, scene_rgba);
        return;
    }

    vec3 world_pos = (u_aerial.inv_view_mat * vec4(view_pos, 1.0)).xyz;
    vec3 cam_pos = u_aerial.inv_view_mat[3].xyz;
    vec3 delta = world_pos - cam_pos;
    float world_dist = length(delta);
    vec3 view_dir = (world_dist > 1e-4) ? (delta / world_dist) : vec3(0.0, 0.0, -1.0);

    // 1. Linear HDR sky-visibility / cool cerulean hemisphere bounce fill for shadow troughs
    vec3 lit_hdr = max(scene_rgba.rgb, vec3(0.0));
    if ((pc.flags & FLAG_SKY_VIS_FILL_ENABLED) != 0) {
        float far_occ = 0.0;
        float sky_vis = eval_screen_sky_visibility(uv, inv_res, dist_m, world_pos.y, pc.quality_tier, far_occ);
        float scene_y = linear_luma(lit_hdr);
        float knee = max(u_aerial.range_params.w, 0.12);
        float shadow_w = 1.0 - smoothstep(0.03, knee, scene_y);
        vec3 hemi_col = mix(
            max(u_aerial.ground_bounce_far_occ.rgb, vec3(0.0)),
            max(u_aerial.cerulean_fill_strength.rgb, vec3(0.0)),
            sky_vis
        );
        float occ_mod = 1.0 - far_occ * clamp(u_aerial.ground_bounce_far_occ.w, 0.0, 0.65);
        vec3 fill_rad = hemi_col * max(u_aerial.cerulean_fill_strength.w, 0.0) * mix(0.42, 1.0, sky_vis) * occ_mod;
        lit_hdr = lit_hdr + fill_rad * shadow_w;
    }

    // 2. Unified single-pass Beer-Lambert + Henyey-Greenstein linear HDR atmospheric composite
    //    Preserves exact water-surface air-column depth when viewing submerged seabed through bay water.
    float air_dist_m = dist_m;
    float air_end_y = world_pos.y;
    eval_air_endpoint_for_water(cam_pos, world_pos, 0.0, air_dist_m, air_end_y);
    float transmittance = eval_unified_transmittance(cam_pos.y, air_end_y, air_dist_m);
    vec3 air_hdr = eval_inscatter_hdr(view_dir, air_end_y);
    vec3 out_hdr = lit_hdr * transmittance + air_hdr * (1.0 - transmittance);

    imageStore(u_out_color, px, vec4(max(out_hdr, vec3(0.0)), scene_rgba.a));
}

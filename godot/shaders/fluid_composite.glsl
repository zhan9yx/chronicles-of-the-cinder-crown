#[compute]
#version 450

layout(local_size_x = 8, local_size_y = 8, local_size_z = 1) in;

layout(push_constant, std430) uniform PushConstants {
    int width;
    int height;
    float foam_strength;
    float fog_enabled;
} pc;

layout(set = 0, binding = 0, std140) uniform CameraUBO {
    mat4 view_mat;
    mat4 proj_mat;
    mat4 inv_proj_mat;
    mat4 inv_view_mat;
    vec4 sun_dir_intensity;
    vec4 fog_color_density;
    vec4 absorption_refract;
} u_cam;

layout(set = 0, binding = 1, r32f) uniform readonly image2D u_fluid_depth;
layout(set = 0, binding = 2, rg16f) uniform readonly image2D u_thick_foam;
layout(set = 0, binding = 3) uniform sampler2D u_scene_color;
layout(set = 0, binding = 4) uniform sampler2D u_scene_depth;
layout(set = 0, binding = 5, rgba16f) uniform writeonly image2D u_out_color;

vec3 reconstruct_view_pos(vec2 uv, float linear_dist) {
    vec4 clip = vec4(uv * 2.0 - 1.0, 0.5, 1.0);
    vec4 view_ray = u_cam.inv_proj_mat * clip;
    vec3 view_p = view_ray.xyz / ((abs(view_ray.w) > 1e-6) ? view_ray.w : 1.0);
    float inv_z = 1.0 / max(abs(view_p.z), 1e-5);
    // In Godot view space, forward is -Z
    return vec3(view_p.x * inv_z * linear_dist, view_p.y * inv_z * linear_dist, -linear_dist);
}

float linearize_scene_depth(vec2 uv) {
    float raw_d = textureLod(u_scene_depth, uv, 0.0).r;
    vec4 clip = vec4(uv * 2.0 - 1.0, raw_d, 1.0);
    vec4 view_p = u_cam.inv_proj_mat * clip;
    if (abs(view_p.w) < 1e-6) {
        return 1000.0;
    }
    return max(-view_p.z / view_p.w, 0.01);
}

vec3 sample_sky_reflection(vec3 refl_world, vec3 sun_dir) {
    float up = clamp(refl_world.y, -0.2, 1.0);
    vec3 horizon_col = vec3(0.72, 0.83, 0.92);
    vec3 zenith_col = vec3(0.24, 0.48, 0.82);
    vec3 ground_col = vec3(0.18, 0.22, 0.20);
    vec3 env = (up >= 0.0)
        ? mix(horizon_col, zenith_col, pow(up, 0.55))
        : mix(horizon_col, ground_col, clamp(-up * 3.0, 0.0, 1.0));
    float sun_dot = max(dot(refl_world, sun_dir), 0.0);
    env += vec3(1.0, 0.95, 0.84) * pow(sun_dot, 128.0) * 1.8;
    return env;
}

void main() {
    ivec2 px = ivec2(gl_GlobalInvocationID.xy);
    if (px.x >= pc.width || px.y >= pc.height) {
        return;
    }

    float d_center = imageLoad(u_fluid_depth, px).r;
    if (d_center <= 0.0001) {
        return;
    }

    vec2 inv_res = 1.0 / vec2(float(pc.width), float(pc.height));
    vec2 uv = (vec2(px) + 0.5) * inv_res;

    // One-sided minimum-delta finite differences to prevent silhouette normal halos
    ivec2 px_r = min(px + ivec2(1, 0), ivec2(pc.width - 1, pc.height - 1));
    ivec2 px_l = max(px - ivec2(1, 0), ivec2(0));
    ivec2 px_u = min(px + ivec2(0, 1), ivec2(pc.width - 1, pc.height - 1));
    ivec2 px_d = max(px - ivec2(0, 1), ivec2(0));

    float d_r = imageLoad(u_fluid_depth, px_r).r;
    float d_l = imageLoad(u_fluid_depth, px_l).r;
    float d_u = imageLoad(u_fluid_depth, px_u).r;
    float d_d = imageLoad(u_fluid_depth, px_d).r;

    vec3 pos_v = reconstruct_view_pos(uv, d_center);

    vec3 ddx = vec3(1.0, 0.0, 0.0);
    bool valid_r = d_r > 0.0001;
    bool valid_l = d_l > 0.0001;
    if (valid_r && valid_l) {
        vec3 ddx_r = reconstruct_view_pos((vec2(px_r) + 0.5) * inv_res, d_r) - pos_v;
        vec3 ddx_l = pos_v - reconstruct_view_pos((vec2(px_l) + 0.5) * inv_res, d_l);
        ddx = (abs(ddx_r.z) < abs(ddx_l.z)) ? ddx_r : ddx_l;
    } else if (valid_r) {
        ddx = reconstruct_view_pos((vec2(px_r) + 0.5) * inv_res, d_r) - pos_v;
    } else if (valid_l) {
        ddx = pos_v - reconstruct_view_pos((vec2(px_l) + 0.5) * inv_res, d_l);
    }

    vec3 ddy = vec3(0.0, 1.0, 0.0);
    bool valid_u = d_u > 0.0001;
    bool valid_d = d_d > 0.0001;
    if (valid_u && valid_d) {
        vec3 ddy_u = reconstruct_view_pos((vec2(px_u) + 0.5) * inv_res, d_u) - pos_v;
        vec3 ddy_d = pos_v - reconstruct_view_pos((vec2(px_d) + 0.5) * inv_res, d_d);
        ddy = (abs(ddy_u.z) < abs(ddy_d.z)) ? ddy_u : ddy_d;
    } else if (valid_u) {
        ddy = reconstruct_view_pos((vec2(px_u) + 0.5) * inv_res, d_u) - pos_v;
    } else if (valid_d) {
        ddy = pos_v - reconstruct_view_pos((vec2(px_d) + 0.5) * inv_res, d_d);
    }

    vec3 normal_v = cross(ddx, ddy);
    float n_len = length(normal_v);
    normal_v = (n_len > 1e-6) ? (normal_v / n_len) : vec3(0.0, 0.0, 1.0);
    if (normal_v.z < 0.0) {
        normal_v = -normal_v;
    }

    vec3 view_dir_v = normalize(-pos_v);
    vec3 normal_w = normalize((u_cam.inv_view_mat * vec4(normal_v, 0.0)).xyz);
    vec3 view_dir_w = normalize((u_cam.inv_view_mat * vec4(view_dir_v, 0.0)).xyz);

    vec2 tf = imageLoad(u_thick_foam, px).rg;
    float thickness = max(tf.r, 0.025);
    float raw_foam = max(tf.g, 0.0);

    // Screen-space background refraction sampled from race-free _color_copy_tex
    float refract_strength = u_cam.absorption_refract.a;
    vec2 refr_offset = normal_v.xy * refract_strength * clamp(thickness * 0.85, 0.05, 1.25);
    vec2 refr_uv = clamp(uv + refr_offset, vec2(0.001), vec2(0.999));
    float refr_scene_d = linearize_scene_depth(refr_uv);
    if (refr_scene_d < d_center - 0.03) {
        refr_uv = uv;
    }
    vec3 bg_color = max(textureLod(u_scene_color, refr_uv, 0.0).rgb, vec3(0.0));

    // Beer-Lambert optical thickness absorption and volumetric subsurface scatter
    vec3 sun_dir = normalize(u_cam.sun_dir_intensity.xyz);
    float sun_int = u_cam.sun_dir_intensity.w;
    float sun_wrap = clamp(dot(normal_w, sun_dir) * 0.5 + 0.5, 0.25, 1.0);
    vec3 absorption = u_cam.absorption_refract.rgb;
    vec3 transmittance = exp(-absorption * thickness * 3.6);
    vec3 deep_scatter = vec3(0.06, 0.30, 0.40) * (0.65 + 0.35 * sun_wrap) * sun_int;
    vec3 refracted = bg_color * transmittance + deep_scatter * (vec3(1.0) - transmittance) * 0.65;

    // Schlick Fresnel reflection (boosted floor for crisp daylight water readability)
    float ndotv = clamp(dot(normal_v, view_dir_v), 0.0, 1.0);
    float fresnel = 0.05 + 0.95 * pow(1.0 - ndotv, 4.5);

    vec3 refl_w = reflect(-view_dir_w, normal_w);
    vec3 reflection = sample_sky_reflection(refl_w, sun_dir);

    // Direct sun specular highlight
    vec3 half_w = normalize(sun_dir + view_dir_w);
    float spec = pow(max(dot(normal_w, half_w), 0.0), 160.0) * 1.45 * sun_int;

    vec3 water_col = mix(refracted, reflection, clamp(fresnel, 0.0, 0.92)) + vec3(1.0, 0.96, 0.88) * spec;

    // Velocity/vorticity foam and thin-edge wet highlight
    float foam_factor = clamp(raw_foam * pc.foam_strength, 0.0, 0.92);
    float edge_wet = smoothstep(0.18, 0.025, thickness) * 0.20;
    float sun_diffuse = clamp(dot(normal_w, sun_dir) * 0.5 + 0.5, 0.35, 1.0);
    vec3 foam_col = vec3(0.92, 0.97, 1.0) * sun_diffuse * sun_int;
    water_col = mix(water_col, foam_col, clamp(foam_factor + edge_wet, 0.0, 0.92));

    // Distance atmospheric fog matching WorldEnvironment
    if (pc.fog_enabled > 0.5) {
        float fog_density = u_cam.fog_color_density.a;
        float fog_factor = 1.0 - exp(-d_center * fog_density);
        water_col = mix(water_col, u_cam.fog_color_density.rgb, clamp(fog_factor, 0.0, 0.85));
    }

    imageStore(u_out_color, px, vec4(max(water_col, vec3(0.0)), 1.0));
}

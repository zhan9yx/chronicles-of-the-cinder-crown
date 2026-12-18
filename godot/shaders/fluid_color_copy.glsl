#[compute]
#version 450

layout(local_size_x = 8, local_size_y = 8, local_size_z = 1) in;

layout(push_constant, std430) uniform PushConstants {
    ivec2 size;
    int mode;
    int pad;
} pc;

layout(set = 0, binding = 0) uniform sampler2D u_src_color;
layout(rgba16f, set = 0, binding = 1) writeonly uniform image2D u_dst_color;

void main() {
    ivec2 px = ivec2(gl_GlobalInvocationID.xy);
    if (px.x >= pc.size.x || px.y >= pc.size.y) {
        return;
    }
    vec4 src_color = texelFetch(u_src_color, px, 0);
    if (pc.mode == 1) {
        src_color = max(src_color, vec4(0.0));
    }
    imageStore(u_dst_color, px, src_color);
}

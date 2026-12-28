shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_back, unshaded;

// Track 2A: Shared unshaded Fresnel target hit-flash material_overlay shader (Godot 4.7 Forward+).
// Flashed on struck targets for ~0.09s using per-instance uniforms so zero per-target
// ShaderMaterial cloning ever occurs.

uniform float u_local_time = 0.0;

instance uniform vec4 u_flash_color : source_color = vec4(1.0, 0.94, 0.72, 1.0);
instance uniform float u_flash_amount : hint_range(0.0, 1.0) = 0.0;

void fragment() {
	float amt = clamp(u_flash_amount, 0.0, 1.0);
	if (amt <= 0.005) {
		discard;
	}
	float ndv = abs(dot(normalize(NORMAL), normalize(VIEW)));
	float fresnel = pow(clamp(1.0 - ndv, 0.0, 1.0), 1.8);
	float rim_snap = smoothstep(0.32, 0.56, fresnel);
	float mask = clamp(amt * (0.62 + 0.55 * rim_snap), 0.0, 1.0);
	vec3 rgb = mix(u_flash_color.rgb, vec3(1.0, 1.0, 1.0), rim_snap * 0.65);
	ALBEDO = rgb;
	EMISSION = rgb * (2.6 + 1.8 * rim_snap) * amt;
	ALPHA = mask;
}

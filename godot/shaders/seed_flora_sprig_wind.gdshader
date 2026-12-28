shader_type spatial;
render_mode cull_disabled, depth_draw_opaque;

// WP-V02-E + WP-070-N: Dense 3D-Tilted Voxel-Art Leaf-Sprig & Ground Tuft Wind Shader (Godot 4.7 Forward+)
// Designed for MultiMeshInstance3D dense canopy foliage and alpha-cutout grass tufts:
// - Crisp alpha-cutout voxel-art multi-leaflet sprig or multi-blade grass silhouette
//   (`ALPHA_SCISSOR_THRESHOLD`, zero solid rectangular cards or blurry translucent ghosting).
// - Upward-biased tuft shading + backface ambient lift (eliminates dead-black backlit/backface
//   grass slabs under `cull_disabled` at every sun azimuth).
// - Distance-smooth LOD color harmony blending near cards smoothly into midground MultiMesh foliage.
// - Bottom-pinned wind sway (`UV.y` root anchor guarantees grass bases remain pinned to terrain).
// - Outward dome-normal 3D tilt (encoded in INSTANCE_CUSTOM.xyz, fallback to canopy center)
//   for rounded canopy sprig crowns + dual-frequency vertex-phase wind sway and leaf-edge flutter.

uniform bool use_albedo_texture = false;
uniform sampler2D albedo_tex : source_color, filter_nearest, repeat_disable;
uniform float alpha_scissor : hint_range(0.1, 0.9) = 0.48;
uniform float voxel_sprig_resolution : hint_range(8.0, 32.0) = 16.0;
// Habitat cards share one cutout atlas. Instance colors carry linear leaf albedo.
// The default single-card path retains the dome-normal encoding used by canopy callers.
uniform float ground_cover_atlas_columns = 1.0;
uniform float ground_cover_atlas_offset = 0.0;

// Botanical palette & backlit SSS
uniform vec4 leaf_base_color : source_color = vec4(0.16, 0.40, 0.15, 1.0);
uniform vec4 leaf_tip_color : source_color = vec4(0.42, 0.68, 0.24, 1.0);
uniform vec4 vein_accent_color : source_color = vec4(0.28, 0.52, 0.18, 1.0);
uniform vec4 subsurface_color : source_color = vec4(0.56, 0.80, 0.24, 1.0);
uniform float subsurface_strength : hint_range(0.0, 1.5) = 0.58;
uniform float roughness_base : hint_range(0.2, 1.0) = 0.74;

// WP-070-N: Upward-biased tuft shading, backface lift & distance-smooth LOD color harmony
uniform float upward_normal_bias : hint_range(0.0, 1.0) = 0.72;
uniform float backface_ambient_lift : hint_range(0.0, 0.5) = 0.22;
uniform vec4 lod_harmony_color : source_color = vec4(0.28, 0.48, 0.24, 1.0);
uniform float lod_harmony_start_m : hint_range(8.0, 140.0) = 35.0;
uniform float lod_harmony_end_m : hint_range(24.0, 480.0) = 120.0;
uniform float lod_harmony_strength : hint_range(0.0, 1.0) = 0.35;
uniform float root_pin_uv_threshold : hint_range(0.70, 1.0) = 0.94;

// Outward 3D dome-normal tilt controls (fixes sparse vertically stiff cards!)
uniform vec3 canopy_dome_center_local = vec3(0.0, 0.0, 0.0);
uniform float dome_tilt_strength : hint_range(0.0, 1.0) = 0.82;
uniform float sprig_arch_droop : hint_range(-0.4, 0.6) = 0.22;
uniform float card_density_fill : hint_range(0.5, 1.35) = 1.08;

// Live world wind coupling (updated by SeedAtmosphereWeatherV2)
uniform vec3 world_wind_vector = vec3(3.2, 0.0, 1.1);
uniform float wind_gust_strength : hint_range(0.0, 2.5) = 0.45;
uniform float wind_turbulence_hz : hint_range(0.5, 12.0) = 2.6;
uniform float flutter_amplitude_m : hint_range(0.0, 0.25) = 0.055;
uniform float sim_time = 0.0;

// W2-05 (Internal MIT SimpleGrassTextured techniques):
// Player-trample bend, terrain-normal alignment, distance-dither fade (55 -> 68 m), and biome tint variation
uniform vec3 player_world_pos = vec3(0.0, -10000.0, 0.0);
uniform float player_trample_radius_m : hint_range(0.0, 6.0) = 1.65;
uniform float player_trample_strength : hint_range(0.0, 1.5) = 0.85;
uniform float terrain_normal_align : hint_range(0.0, 1.0) = 0.65;
uniform float dither_fade_start_m : hint_range(0.0, 250.0) = 55.0;
uniform float dither_fade_end_m : hint_range(0.0, 300.0) = 68.0;
uniform float distance_dither_strength : hint_range(0.0, 1.0) = 1.0;
uniform vec4 biome_tint_color : source_color = vec4(1.0, 1.0, 1.0, 1.0);
uniform float biome_tint_variation : hint_range(0.0, 0.5) = 0.14;

// Weather & rare anomalous atmosphere coupling
uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform float snow_dusting_01 : hint_range(0.0, 1.0) = 0.0;
uniform float wet_gloss_01 : hint_range(0.0, 1.0) = 0.0;
uniform vec4 anomalous_tint : source_color = vec4(1.0, 1.0, 1.0, 0.0);
global uniform vec3 seed_sun_dir;

varying float v_tip_mask;
varying float v_instance_seed;
varying vec3 v_dome_normal_world;
varying vec3 v_terrain_up_world;
varying vec2 v_world_xz;
varying float v_canopy_height;
varying float v_cam_dist_m;

float eval_bayer_4x4(vec2 frag_xy) {
	int px = int(mod(floor(frag_xy.x), 4.0));
	int py = int(mod(floor(frag_xy.y), 4.0));
	int idx = py * 4 + px;
	if (idx == 0) return 0.0 / 16.0;
	if (idx == 1) return 8.0 / 16.0;
	if (idx == 2) return 2.0 / 16.0;
	if (idx == 3) return 10.0 / 16.0;
	if (idx == 4) return 12.0 / 16.0;
	if (idx == 5) return 4.0 / 16.0;
	if (idx == 6) return 14.0 / 16.0;
	if (idx == 7) return 6.0 / 16.0;
	if (idx == 8) return 3.0 / 16.0;
	if (idx == 9) return 11.0 / 16.0;
	if (idx == 10) return 1.0 / 16.0;
	if (idx == 11) return 9.0 / 16.0;
	if (idx == 12) return 15.0 / 16.0;
	if (idx == 13) return 7.0 / 16.0;
	if (idx == 14) return 13.0 / 16.0;
	return 5.0 / 16.0;
}

float hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

mat3 build_dome_tilt_basis(vec3 dome_n) {
	vec3 up_n = normalize(dome_n);
	vec3 ref_axis = abs(up_n.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
	vec3 right_n = normalize(cross(ref_axis, up_n));
	vec3 fwd_n = normalize(cross(up_n, right_n));
	return mat3(right_n, up_n, fwd_n);
}

// Dense 5-lobe voxel-art botanical leaf sprig procedural mask (16x16 pixel-art grid)
float eval_voxel_leaf_sprig(vec2 uv, float fill, out float vein_mask, out float edge_mask) {
	float res = max(voxel_sprig_resolution, 8.0);
	vec2 q_uv = (floor(uv * res) + 0.5) / res;
	vec2 p = q_uv * 2.0 - 1.0; // [-1, 1]
	p /= max(fill, 0.5);

	// Central stem from bottom (y=-1) to top tip (y=+0.78)
	float stem = step(abs(p.x), 0.11) * step(-0.98, p.y) * step(p.y, 0.72);

	// 5 lush overlapping leaflets arranged in a fan sprig (eliminates sparse gaps)
	vec2 c_top = (p - vec2(0.0, 0.42)) / vec2(0.42, 0.56);
	vec2 c_ul = (p - vec2(-0.46, 0.16)) / vec2(0.46, 0.36);
	vec2 c_ur = (p - vec2(0.46, 0.16)) / vec2(0.46, 0.36);
	vec2 c_ll = (p - vec2(-0.42, -0.34)) / vec2(0.44, 0.34);
	vec2 c_lr = (p - vec2(0.42, -0.34)) / vec2(0.44, 0.34);

	float d_min = min(
		length(c_top),
		min(
			min(length(c_ul), length(c_ur)),
			min(length(c_ll), length(c_lr))
		)
	);
	float lobes = 1.0 - smoothstep(0.82, 1.02, d_min);
	float alpha = max(stem, lobes);

	vein_mask = clamp(stem + (1.0 - smoothstep(0.18, 0.46, d_min)) * 0.45, 0.0, 1.0);
	edge_mask = clamp(smoothstep(0.58, 0.92, d_min) * lobes, 0.0, 1.0);
	return alpha;
}

void vertex() {
	vec3 inst_origin = MODEL_MATRIX[3].xyz;
	// INSTANCE_CUSTOM.xyz optionally stores outward canopy dome normal; .w stores random seed [0,1]
	vec3 custom_dome = INSTANCE_CUSTOM.xyz;
	float seed = INSTANCE_CUSTOM.w;
	bool habitat_card = ground_cover_atlas_columns > 1.0;
	if (habitat_card) {
		custom_dome = vec3(0.0);
	}
	if (seed <= 1e-5) {
		float phase_height = habitat_card ? 0.0 : inst_origin.y;
		seed = hash21(inst_origin.xz * 1.37 + vec2(phase_height * 0.73, 2.1));
	}
	v_instance_seed = seed;

	// Determine outward 3D dome normal (radially outward from crown dome center, never stiff vertical!)
	vec3 fallback_dome = normalize(vec3(
		sin(seed * 6.2831853) * 0.62,
		0.68 + 0.25 * fract(seed * 7.13),
		cos(seed * 6.2831853) * 0.62
	));
	vec3 dome_n = length(custom_dome) > 0.05
		? normalize(custom_dome)
		: (length(inst_origin - canopy_dome_center_local) > 0.2
			? normalize((inst_origin - canopy_dome_center_local) + vec3(0.0, 0.45, 0.0))
			: fallback_dome);

	// Bottom-pinned UV.y root anchor: when UV.y approaches 1.0 (base of tuft), root_anchor == 0.0
	// so grass/tuft bases remain strictly pinned to the terrain with zero lifting or sliding.
	float raw_tip = clamp(1.0 - UV.y, 0.0, 1.0);
	float root_anchor = 1.0 - smoothstep(min(root_pin_uv_threshold, 0.995), 0.999, UV.y);
	float tip_weight = raw_tip * root_anchor;
	v_tip_mask = tip_weight;

	mat3 tilt_basis = build_dome_tilt_basis(dome_n);
	vec3 tilted_local = tilt_basis * VERTEX;
	vec3 arched_pos = mix(VERTEX, tilted_local, dome_tilt_strength);
	// Slight outward botanical arch strictly above the pinned root band
	arched_pos -= dome_n * (tip_weight * tip_weight * sprig_arch_droop * 0.25);

	// Upward-biased tuft shading normal blended toward terrain-aligned instance up & optional canopy dome normal
	vec3 inst_up_world = (MODEL_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
	v_terrain_up_world = length(inst_up_world) > 1e-4 ? normalize(inst_up_world) : vec3(0.0, 1.0, 0.0);
	v_world_xz = inst_origin.xz;
	vec3 up_biased_local = normalize(mix(NORMAL, vec3(0.0, 1.0, 0.0), upward_normal_bias));
	vec3 final_local_n = normalize(mix(up_biased_local, dome_n, clamp(dome_tilt_strength * 0.85, 0.0, 0.92)));
	vec3 world_dome = normalize((MODEL_MATRIX * vec4(mix(vec3(0.0, 1.0, 0.0), dome_n, clamp(dome_tilt_strength, 0.25, 1.0)), 0.0)).xyz);
	v_dome_normal_world = world_dome;
	v_canopy_height = clamp(final_local_n.y * 0.5 + 0.5, 0.0, 1.0);
	NORMAL = final_local_n;

	// Live world wind sway + high-frequency vertex-phase leaf-edge flutter (strictly 0 at UV.y == 1.0 root)
	float wind_speed = length(world_wind_vector.xz);
	vec2 wind_dir = wind_speed > 1e-4 ? (world_wind_vector.xz / wind_speed) : vec2(1.0, 0.0);
	vec2 wind_perp = vec2(-wind_dir.y, wind_dir.x);

	float t = sim_time > 0.0001 ? sim_time : TIME;
	float spatial_phase = dot(inst_origin.xz, wind_dir) * 0.36 + seed * 6.2831853;
	float gust_wave = sin(t * wind_turbulence_hz + spatial_phase) * 0.65
		+ sin(t * (wind_turbulence_hz * 1.93) + spatial_phase * 1.47 + 1.1) * 0.35;
	float edge_flutter = cos(t * (wind_turbulence_hz * 3.85) + spatial_phase * 2.3 + UV.x * 5.2)
		* flutter_amplitude_m * (0.35 + 0.65 * clamp(wind_speed / 10.0, 0.0, 1.5));

	float bend_w = tip_weight * tip_weight;
	float steady_lean = clamp(wind_speed * 0.032, 0.0, 0.42);
	float sway_mag = (steady_lean + gust_wave * wind_gust_strength * clamp(0.25 + wind_speed * 0.08, 0.2, 1.8)) * bend_w;

	// Player-trample radial bend (roots strictly pinned by tip_weight * root_anchor)
	vec3 trample_disp = vec3(0.0);
	if (player_trample_radius_m > 0.01 && player_trample_strength > 0.001) {
		vec2 to_grass = inst_origin.xz - player_world_pos.xz;
		float h_dist = length(to_grass);
		float v_gate = 1.0 - smoothstep(1.2, 2.8, abs(inst_origin.y - player_world_pos.y));
		if (h_dist < player_trample_radius_m && v_gate > 0.001) {
			float radial_t = 1.0 - clamp(h_dist / player_trample_radius_m, 0.0, 1.0);
			float trample_amt = pow(radial_t, 1.5) * player_trample_strength * v_gate * tip_weight;
			vec2 push_dir = h_dist > 1e-4 ? (to_grass / h_dist) : vec2(cos(seed * 6.2831853), sin(seed * 6.2831853));
			trample_disp = vec3(push_dir.x * trample_amt * 0.58, -trample_amt * 0.36, push_dir.y * trample_amt * 0.58);
		}
	}

	vec3 world_disp = (vec3(
		wind_dir.x * sway_mag + wind_perp.x * edge_flutter * tip_weight,
		-abs(sway_mag) * 0.20 + edge_flutter * 0.24 * tip_weight,
		wind_dir.y * sway_mag + wind_perp.y * edge_flutter * tip_weight
	) + trample_disp) * root_anchor;
	vec3 local_disp = (inverse(MODEL_MATRIX) * vec4(world_disp, 0.0)).xyz;
	VERTEX = arched_pos + local_disp;
	v_cam_dist_m = length((MODELVIEW_MATRIX * vec4(VERTEX, 1.0)).xyz);

	if (habitat_card && use_albedo_texture) {
		float atlas_w = float(textureSize(albedo_tex, 0).x);
		float page_w = atlas_w / ground_cover_atlas_columns;
		// Keep the textured card inside its cell and preserve the UV used by wind above.
		UV.x = ground_cover_atlas_offset + INSTANCE_CUSTOM.x + mix(0.5, page_w - 0.5, UV.x) / atlas_w;
	}
}

void fragment() {
	float alpha_val = 1.0;
	vec3 tex_rgb = vec3(1.0);
	float vein_m = 0.0;
	float edge_m = 0.0;
	bool habitat_card = ground_cover_atlas_columns > 1.0;

	if (use_albedo_texture) {
		vec4 samp = texture(albedo_tex, UV);
		tex_rgb = samp.rgb;
		alpha_val = samp.a;
	} else {
		alpha_val = eval_voxel_leaf_sprig(UV, card_density_fill, vein_m, edge_m);
	}

	// Clean alpha-scissor cutout for crisp botanical silhouettes (zero rectangular solid cards)
	if (distance_dither_strength > 0.001 && dither_fade_end_m > dither_fade_start_m + 0.01 && v_cam_dist_m > dither_fade_start_m) {
		float fade_t = 1.0 - smoothstep(dither_fade_start_m, dither_fade_end_m, v_cam_dist_m);
		float dither_cut = eval_bayer_4x4(FRAGCOORD.xy) * clamp(distance_dither_strength, 0.0, 1.0);
		if (fade_t <= 0.001 || fade_t <= dither_cut) {
			discard;
		}
	}
	ALPHA = alpha_val;
	ALPHA_SCISSOR_THRESHOLD = clamp(alpha_scissor, 0.1, 0.9);

	// Terrain-normal aligned upward-biased hemisphere shading on both front & back faces (prevents dead-black backlit grass slabs!)
	vec3 aligned_up_world = normalize(mix(vec3(0.0, 1.0, 0.0), v_terrain_up_world, clamp(terrain_normal_align, 0.0, 1.0)));
	vec3 world_up_view = normalize((VIEW_MATRIX * vec4(aligned_up_world, 0.0)).xyz);
	vec3 oriented_n = FRONT_FACING ? NORMAL : -NORMAL;
	NORMAL = normalize(mix(oriented_n, world_up_view, clamp(upward_normal_bias * 0.68, 0.0, 0.88)));

	// Botanical gradient from grounded root to sunlit outer tips + per-tuft & world-patch biome tint variation
	float hue_var = (v_instance_seed - 0.5) * 0.12;
	float sunlit_grad = clamp(v_tip_mask * 0.60 + v_canopy_height * 0.40 + hue_var, 0.0, 1.0);
	vec3 foliage_rgb = mix(leaf_base_color.rgb, leaf_tip_color.rgb, sunlit_grad);
	foliage_rgb = mix(foliage_rgb, vein_accent_color.rgb, vein_m * 0.36);
	foliage_rgb *= tex_rgb * COLOR.rgb;
	if (habitat_card) {
		// Stay close to the authored patch or bloom albedo under both front and back lighting.
		foliage_rgb = COLOR.rgb * mix(0.87, 1.15, sunlit_grad) * mix(0.87, 1.05, tex_rgb.r);
	}
	float patch_wave = sin(v_world_xz.x * 0.085 + v_world_xz.y * 0.045) * cos(v_world_xz.y * 0.075 - v_world_xz.x * 0.035);
	float biome_var_scale = 1.0 + (patch_wave * 0.65 + (v_instance_seed - 0.5) * 0.70) * clamp(biome_tint_variation, 0.0, 0.5);
	foliage_rgb *= biome_tint_color.rgb * clamp(biome_var_scale, 0.72, 1.28);

	// Subtle ground-contact shading at base while lifting backfaces so backlit tufts never turn black
	float root_ao = mix(0.80, 1.0, smoothstep(0.0, 0.35, v_tip_mask));
	float backface_lift = FRONT_FACING ? 0.0 : (backface_ambient_lift * (0.50 + 0.50 * v_tip_mask));
	foliage_rgb = foliage_rgb * root_ao + foliage_rgb * backface_lift;

	// Distance-smooth LOD color harmony blending near tufts cleanly into midground MultiMesh canopy/turf
	float harmony_span = max(lod_harmony_end_m, lod_harmony_start_m + 1.0);
	float harmony_t = smoothstep(lod_harmony_start_m, harmony_span, v_cam_dist_m) * clamp(lod_harmony_strength, 0.0, 1.0);
	vec3 harmony_target = habitat_card
		? COLOR.rgb * mix(0.94, 1.05, v_tip_mask)
		: lod_harmony_color.rgb * mix(0.84, 1.12, v_tip_mask);
	foliage_rgb = mix(foliage_rgb, harmony_target, clamp(harmony_t, 0.0, 0.72));

	// Weather coupling: snow dusting on top dome faces & rare anomalous event tint
	float snow_mask = clamp(snow_dusting_01 * smoothstep(0.35, 0.88, v_canopy_height) * (0.55 + 0.45 * v_tip_mask), 0.0, 0.88);
	foliage_rgb = mix(foliage_rgb, vec3(0.90, 0.94, 0.98), snow_mask);
	foliage_rgb = mix(foliage_rgb, foliage_rgb * anomalous_tint.rgb, clamp(anomalous_tint.a, 0.0, 0.85));

	// Backlit subsurface scattering (SSS) strongest on thin leaf edges and backfaces during daylight
	vec3 sun_n = length(seed_sun_dir) > 1e-4 ? normalize(seed_sun_dir) : vec3(0.0, 1.0, 0.0);
	float sun_wrap = clamp(dot(v_dome_normal_world, sun_n) * 0.5 + 0.5, 0.0, 1.0);
	float backface_sss_boost = FRONT_FACING ? 1.0 : (1.0 + backface_ambient_lift * 1.4);
	float sss_factor = subsurface_strength * backface_sss_boost * clamp(daylight_factor, 0.0, 1.0)
		* (0.40 + 0.60 * max(v_tip_mask, edge_m)) * (0.48 + 0.52 * sun_wrap) * (1.0 - 0.75 * snow_mask);

	ALBEDO = clamp(foliage_rgb, vec3(0.0), vec3(1.0));
	ROUGHNESS = clamp(mix(roughness_base, 0.32, wet_gloss_01) + snow_mask * 0.18, 0.22, 0.96);
	METALLIC = 0.0;
	SPECULAR = mix(0.22, 0.52, wet_gloss_01);
	vec3 transmission_color = habitat_card ? mix(subsurface_color.rgb, COLOR.rgb, 0.45) : subsurface_color.rgb;
	BACKLIGHT = transmission_color * sss_factor;
}

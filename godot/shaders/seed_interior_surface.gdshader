shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back, diffuse_burley, specular_schlick_ggx;

// WP-INT-1: Dedicated Isolated 24-Layer Micro-Voxel Interior PBR Surface Shader.
// Strictly isolated from outdoor ground (`surface_*_arr`) and exterior facade (`facade_*_array`).
//
// Vertex channel contract:
//   UV    : Metric surface coordinates in meters (4.0m = 1.0 tile, continuous across wall corners)
//   UV2.x : Interior Texture2DArray layer index (0..23 core or registered extension pack)
//   UV2.y : Architectural role ID (0=floor, 1=baseboard, 2=wainscot, 3=upper_wall,
//           4=crown_cornice, 5=ceiling, 6=beam_column, 7=hearth_masonry, 8=window_glass, 9=rug_textile)
//   COLOR : RGB = linear vertex tint/patina, A = pre-baked architectural corner/floor/beam contact AO

const int SEED_IN_ROLE_FLOOR = 0;
const int SEED_IN_ROLE_BASEBOARD = 1;
const int SEED_IN_ROLE_WAINSCOT = 2;
const int SEED_IN_ROLE_UPPER_WALL = 3;
const int SEED_IN_ROLE_CROWN = 4;
const int SEED_IN_ROLE_CEILING = 5;
const int SEED_IN_ROLE_BEAM = 6;
const int SEED_IN_ROLE_HEARTH = 7;
const int SEED_IN_ROLE_WINDOW_GLASS = 8;
const int SEED_IN_ROLE_RUG = 9;

uniform sampler2DArray interior_albedo_array : source_color, filter_nearest_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray interior_normal_array : hint_normal, filter_nearest_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray interior_ormh_array : filter_nearest_mipmap_anisotropic, repeat_enable;

uniform bool use_interior_array = true;
uniform int interior_array_layer_count : hint_range(1, 128) = 24;
uniform float interior_tile_m : hint_range(1.0, 16.0) = 4.0;
uniform float interior_normal_strength : hint_range(0.0, 2.0) = 1.18;
uniform float interior_crevice_ao_strength : hint_range(0.0, 1.0) = 0.72;
uniform float interior_corner_ao_strength : hint_range(0.0, 1.0) = 0.85;

// RoomCustomizer < 0.1ms uniform hot-swap overrides (-1 = use vertex UV2.x layer)
uniform int override_floor_layer : hint_range(-1, 127) = -1;
uniform int override_wainscot_layer : hint_range(-1, 127) = -1;
uniform int override_wall_layer : hint_range(-1, 127) = -1;
uniform int override_ceiling_layer : hint_range(-1, 127) = -1;
uniform vec3 wall_tint : source_color = vec3(1.0, 1.0, 1.0);

// Localized hearth warmth & window cool bounce tinting
uniform vec3 hearth_world_pos = vec3(0.0, 0.8, -4.0);
uniform float hearth_warmth_radius : hint_range(0.5, 24.0) = 7.5;
uniform float hearth_warmth_strength : hint_range(0.0, 1.0) = 0.22;
uniform vec3 hearth_tint : source_color = vec3(1.08, 0.88, 0.68);
uniform vec3 window_sky_glow : source_color = vec3(0.76, 0.88, 1.0);
uniform float window_glass_emission : hint_range(0.0, 4.0) = 1.35;

varying vec3 v_world_pos;
varying vec3 v_local_pos;
varying vec3 v_world_normal;
varying vec2 v_metric_uv;
varying vec2 v_layer_role;
varying vec4 v_col;

void vertex() {
	vec4 wp = MODEL_MATRIX * vec4(VERTEX, 1.0);
	v_world_pos = wp.xyz;
	v_local_pos = VERTEX;
	v_world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_metric_uv = UV;
	v_layer_role = UV2;
	v_col = COLOR;
}

void fragment() {
	int raw_layer = int(floor(v_layer_role.x + 0.5));
	int role_id = int(floor(v_layer_role.y + 0.5));

	if (role_id == SEED_IN_ROLE_FLOOR && override_floor_layer >= 0) {
		raw_layer = override_floor_layer;
	} else if (role_id == SEED_IN_ROLE_WAINSCOT && override_wainscot_layer >= 0) {
		raw_layer = override_wainscot_layer;
	} else if (role_id == SEED_IN_ROLE_UPPER_WALL && override_wall_layer >= 0) {
		raw_layer = override_wall_layer;
	} else if (role_id == SEED_IN_ROLE_CEILING && override_ceiling_layer >= 0) {
		raw_layer = override_ceiling_layer;
	}

	int max_layer = max(interior_array_layer_count - 1, 0);
	int layer_idx = clamp(raw_layer, 0, max_layer);
	float f_layer = float(layer_idx);

	float inv_tile = 1.0 / max(interior_tile_m, 0.5);
	vec2 uv_scaled = v_metric_uv * inv_tile;
	vec3 tex_coord = vec3(uv_scaled, f_layer);

	vec3 alb = vec3(0.55);
	vec4 nrm_raw = vec4(0.5, 0.5, 1.0, 1.0);
	vec4 ormh = vec4(1.0, 0.72, 0.25, 0.5);

	if (use_interior_array) {
		alb = texture(interior_albedo_array, tex_coord).rgb;
		nrm_raw = texture(interior_normal_array, tex_coord);
		ormh = texture(interior_ormh_array, tex_coord);
	}

	// Apply authored vertex tint and RoomCustomizer wall tint
	vec3 tint_rgb = (dot(v_col.rgb, vec3(1.0)) > 0.01) ? v_col.rgb : vec3(1.0);
	alb *= tint_rgb;
	if (role_id == SEED_IN_ROLE_UPPER_WALL) {
		alb *= wall_tint;
	}

	// Subtle hearth radial warmth tinting (never washes out cool window corners)
	float dist_hearth = distance(v_world_pos, hearth_world_pos);
	float hearth_w = (1.0 - smoothstep(0.5, max(hearth_warmth_radius, 1.0), dist_hearth)) * hearth_warmth_strength;
	alb *= mix(vec3(1.0), hearth_tint, hearth_w);

	// Dual contact AO: baked architectural corner/floor/beam AO (v_col.a) + micro-voxel crevice AO (ormh.r)
	float corner_ao = mix(1.0, clamp(v_col.a, 0.28, 1.0), interior_corner_ao_strength);
	float crevice_ao = mix(1.0, clamp(ormh.r, 0.30, 1.0), interior_crevice_ao_strength);
	float combined_ao = clamp(corner_ao * crevice_ao, 0.24, 1.0);

	// Subtle recessed mortar/crevice grounding without double-crushing highlights
	float mortar_ground = mix(1.0, 0.84, (1.0 - clamp(ormh.r, 0.0, 1.0)) * 0.55);
	alb *= mortar_ground;

	float rough = clamp(ormh.g, 0.12, 0.95);
	float metal = 0.0;
	float spec = clamp(0.38 + ormh.b * 0.34, 0.30, 0.86);
	float clearcoat = 0.0;
	float clearcoat_rough = 0.24;
	vec3 em = vec3(0.0);

	// PEEPER P1.2: Selective clearcoat on polished herringbone (2), marble inlay (4), and glazed mosaic (21).
	// Recessed mortar/grout lines carry high (1.0 - ormh.r) so joints stay strictly matte.
	float grout_mask = 1.0 - clamp(ormh.r, 0.0, 1.0);
	float polish_mask = clamp(1.0 - grout_mask * 2.4, 0.0, 1.0);
	if (layer_idx == 2) {
		clearcoat = 0.42 * polish_mask;
		clearcoat_rough = mix(0.24, 0.16, polish_mask);
	} else if (layer_idx == 4) {
		clearcoat = 0.58 * polish_mask;
		clearcoat_rough = mix(0.24, 0.14, polish_mask);
	} else if (layer_idx == 21) {
		clearcoat = 0.62 * polish_mask;
		clearcoat_rough = mix(0.24, 0.14, polish_mask);
	}

	// Matte woven wool rug / tapestry contrast against waxed floors & lacquered furniture
	if (role_id == SEED_IN_ROLE_RUG || layer_idx == 22) {
		rough = clamp(max(rough, 0.86), 0.78, 0.92);
		spec = min(spec, 0.34);
		clearcoat = 0.0;
	}

	// Layer 20 = forged riveted cast iron
	if (layer_idx == 20) {
		metal = clamp(0.45 + ormh.b * 0.42, 0.35, 0.85);
		spec = 0.72;
	}
	// Layer 23 or Window Glass role = leaded diamond quarry glass with translucent cool sky glow
	if (role_id == SEED_IN_ROLE_WINDOW_GLASS || layer_idx == 23) {
		float pane_mask = smoothstep(0.35, 0.15, ormh.a);
		em = window_sky_glow * pane_mask * window_glass_emission;
		rough = mix(rough, 0.16, pane_mask);
		spec = mix(spec, 0.88, pane_mask);
		metal = mix(0.35, 0.0, pane_mask);
		clearcoat = max(clearcoat, 0.45 * pane_mask);
		clearcoat_rough = min(clearcoat_rough, 0.10);
	}

	ALBEDO = clamp(alb, vec3(0.004), vec3(0.96));
	ROUGHNESS = rough;
	METALLIC = metal;
	SPECULAR = spec;
	CLEARCOAT = clamp(clearcoat, 0.0, 1.0);
	CLEARCOAT_ROUGHNESS = clamp(clearcoat_rough, 0.04, 1.0);
	AO = combined_ao;
	AO_LIGHT_AFFECT = 0.26;
	EMISSION = em;
	NORMAL_MAP = nrm_raw.rgb;
	NORMAL_MAP_DEPTH = interior_normal_strength;
}

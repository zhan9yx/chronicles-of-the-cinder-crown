shader_type spatial;
render_mode blend_mix, depth_draw_opaque, cull_back, diffuse_burley, specular_schlick_ggx;

// WP-INT-1: Dedicated Isolated 24-Layer Micro-Voxel Interior PBR Surface Shader.
// Strictly isolated from outdoor ground (`surface_*_arr`) and exterior facade (`facade_*_array`).
//
// Vertex channel contract:
//   UV    : Metric surface coordinates in meters (4.0m = 1.0 tile, continuous across wall corners)
//   UV2.x : Interior Texture2DArray layer index (0..23 core or registered extension pack)
//   UV2.y : Architectural role ID (0=floor, 1=baseboard, 2=wainscot, 3=upper_wall,
//           4=crown_cornice, 5=ceiling, 6=beam_column, 7=hearth_masonry, 8=window_glass,
//           9=rug_textile, 10=sconce_glow, 11=hearth_ember)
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
const int SEED_IN_ROLE_SCONCE_GLOW = 10;
const int SEED_IN_ROLE_EMBER = 11;

uniform sampler2DArray interior_albedo_array : source_color, filter_nearest_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray interior_normal_array : hint_normal, filter_nearest_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray interior_ormh_array : filter_nearest_mipmap_anisotropic, repeat_enable;

uniform bool use_interior_array = true;
uniform int interior_array_layer_count : hint_range(1, 128) = 24;
uniform float interior_tile_m : hint_range(1.0, 16.0) = 4.0;
uniform float interior_normal_strength : hint_range(0.0, 2.0) = 1.24;
uniform float interior_crevice_ao_strength : hint_range(0.0, 1.0) = 0.74;
uniform float interior_corner_ao_strength : hint_range(0.0, 1.0) = 0.88;

// RoomCustomizer < 0.1ms uniform hot-swap overrides (-1 = use vertex UV2.x layer)
uniform int override_floor_layer : hint_range(-1, 127) = -1;
uniform int override_wainscot_layer : hint_range(-1, 127) = -1;
uniform int override_wall_layer : hint_range(-1, 127) = -1;
uniform int override_ceiling_layer : hint_range(-1, 127) = -1;
uniform vec3 wall_tint : source_color = vec3(1.0, 1.0, 1.0);

// Localized hearth warmth, cool/dusk window bounce & dynamic practical emissive response
uniform vec3 hearth_world_pos = vec3(0.0, 0.8, -4.0);
uniform float hearth_warmth_radius : hint_range(0.5, 24.0) = 7.5;
uniform float hearth_warmth_strength : hint_range(0.0, 1.0) = 0.24;
uniform vec3 hearth_tint : source_color = vec3(1.10, 0.87, 0.64);
uniform vec3 window_sky_glow : source_color = vec3(0.76, 0.88, 1.0);
uniform float window_glass_emission : hint_range(0.0, 4.0) = 1.35;
uniform vec3 window_bounce_tint : source_color = vec3(0.84, 0.92, 1.0);
uniform float window_bounce_strength : hint_range(0.0, 0.5) = 0.14;
uniform float practical_emissive_scale : hint_range(0.2, 3.0) = 1.0;
uniform float room_eave_height_m : hint_range(2.0, 12.0) = 4.2;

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

	// Subtle hearth radial warmth vs cool/dusk window bounce interplay
	float dist_hearth = distance(v_world_pos, hearth_world_pos);
	float hearth_w = (1.0 - smoothstep(0.5, max(hearth_warmth_radius, 1.0), dist_hearth)) * hearth_warmth_strength;
	alb *= mix(vec3(1.0), hearth_tint, hearth_w);
	float cool_e0 = max(hearth_warmth_radius * 0.42, 0.8);
	float cool_e1 = max(hearth_warmth_radius * 1.15, cool_e0 + 0.5);
	float cool_w = smoothstep(cool_e0, cool_e1, dist_hearth) * window_bounce_strength;
	alb *= mix(vec3(1.0), window_bounce_tint, cool_w);

	// Dual contact AO: baked architectural corner/floor/beam AO (v_col.a) + micro-voxel crevice AO (ormh.r)
	// plus subtle floor-baseboard & ceiling-corner junction ambient occlusion on vertical wall bands.
	float corner_ao = mix(1.0, clamp(v_col.a, 0.28, 1.0), interior_corner_ao_strength);
	float crevice_ao = mix(1.0, clamp(ormh.r, 0.30, 1.0), interior_crevice_ao_strength);
	float junction_ao = 1.0;
	if (role_id >= SEED_IN_ROLE_BASEBOARD && role_id <= SEED_IN_ROLE_CROWN) {
		float floor_band = smoothstep(0.0, 0.32, max(v_local_pos.y, 0.0));
		float ceil_lo = min(max(room_eave_height_m - 0.38, 1.0), room_eave_height_m - 0.05);
		float ceil_band = 1.0 - smoothstep(ceil_lo, room_eave_height_m, v_local_pos.y);
		junction_ao = mix(0.84, 1.0, floor_band) * mix(0.86, 1.0, ceil_band);
	}
	float combined_ao = clamp(corner_ao * crevice_ao * junction_ao, 0.24, 1.0);

	// Micro-voxel relief & recessed mortar/crevice grounding without double-crushing highlights
	float grout_mask = 1.0 - clamp(ormh.r, 0.0, 1.0);
	float height_relief = (clamp(ormh.a, 0.0, 1.0) - 0.5) * 0.10;
	float mortar_ground = mix(1.0, 0.80, grout_mask * 0.62);
	alb *= clamp(mortar_ground + height_relief, 0.68, 1.08);

	float raw_rough = clamp(ormh.g, 0.0, 1.0);
	float rough = clamp(raw_rough, 0.12, 0.95);
	float metal = 0.0;
	float spec = clamp(0.38 + ormh.b * 0.34, 0.28, 0.86);
	float clearcoat = 0.0;
	float clearcoat_rough = 0.24;
	vec3 em = vec3(0.0);

	// PEEPER P1.2 + Beta2 Material-Family PBR Calibration:
	//   - Matte plaster / limewash / damask wallpaper (layers 6, 10, 17): 0.85..0.92
	//   - Oiled plank floorboards (layers 0, 1, 2): 0.48..0.65 (grooved seams rougher; layer 2 clearcoat)
	//   - Satin timber wainscoting / beams / carved trim / plank ceiling (layers 11, 12, 14, 15, 16): 0.54..0.72
	//   - Stone hearth masonry / flagstone / brick / ashlar / vault (layers 3, 7, 8, 9, 13, 18, 19): 0.78..0.88
	//   - Glazed ceramic tile & marble inlay (layers 4, 21): 0.22..0.38 on faces, matte grout joints
	float polish_mask = clamp(1.0 - grout_mask * 2.4, 0.0, 1.0);

	if (layer_idx == 6 || layer_idx == 10 || layer_idx == 17) {
		rough = mix(0.85, 0.92, raw_rough);
		spec = min(spec, 0.35);
	} else if (layer_idx == 0 || layer_idx == 1 || layer_idx == 2) {
		float plank_rough = mix(0.48, 0.65, raw_rough);
		rough = mix(plank_rough, 0.78, smoothstep(0.22, 0.60, grout_mask));
		spec = clamp(0.46 + ormh.b * 0.24, 0.36, 0.72);
		if (layer_idx == 2) {
			clearcoat = 0.42 * polish_mask;
			clearcoat_rough = mix(0.24, 0.16, polish_mask);
		}
	} else if (layer_idx == 11 || layer_idx == 12 || layer_idx == 14 || layer_idx == 15 || layer_idx == 16) {
		rough = mix(0.54, 0.72, raw_rough);
		spec = clamp(0.42 + ormh.b * 0.22, 0.34, 0.66);
	} else if (layer_idx == 3 || layer_idx == 7 || layer_idx == 8 || layer_idx == 9 || layer_idx == 13 || layer_idx == 18 || layer_idx == 19) {
		rough = mix(0.78, 0.88, raw_rough);
		spec = clamp(0.32 + ormh.b * 0.18, 0.26, 0.50);
	} else if (layer_idx == 4) {
		rough = mix(mix(0.22, 0.36, raw_rough), 0.85, smoothstep(0.18, 0.55, grout_mask));
		spec = mix(0.72, 0.34, smoothstep(0.18, 0.55, grout_mask));
		clearcoat = 0.58 * polish_mask;
		clearcoat_rough = mix(0.24, 0.14, polish_mask);
	} else if (layer_idx == 21) {
		rough = mix(mix(0.22, 0.38, raw_rough), 0.86, smoothstep(0.18, 0.55, grout_mask));
		spec = mix(0.74, 0.34, smoothstep(0.18, 0.55, grout_mask));
		clearcoat = 0.62 * polish_mask;
		clearcoat_rough = mix(0.24, 0.14, polish_mask);
	} else if (layer_idx == 5) {
		rough = mix(mix(0.52, 0.68, raw_rough), 0.86, smoothstep(0.20, 0.58, grout_mask));
		spec = mix(0.48, 0.32, smoothstep(0.20, 0.58, grout_mask));
	}

	// Matte woven wool rug / tapestry contrast against waxed floors & lacquered furniture
	if (role_id == SEED_IN_ROLE_RUG || layer_idx == 22) {
		rough = clamp(max(rough, 0.86), 0.78, 0.92);
		spec = min(spec, 0.34);
		clearcoat = 0.0;
	}

	// Layer 20 = forged riveted cast iron / brass trim hardware
	if (layer_idx == 20) {
		metal = clamp(0.52 + ormh.b * 0.36, 0.45, 0.88);
		rough = mix(0.24, 0.38, raw_rough);
		spec = 0.76;
	}
	// Layer 23 or Window Glass role = leaded diamond quarry glass with translucent sky/dusk/moon glow
	if (role_id == SEED_IN_ROLE_WINDOW_GLASS || layer_idx == 23) {
		float pane_mask = 1.0 - smoothstep(0.15, 0.35, ormh.a);
		em = window_sky_glow * pane_mask * window_glass_emission;
		rough = mix(rough, 0.16, pane_mask);
		spec = mix(spec, 0.88, pane_mask);
		metal = mix(0.35, 0.0, pane_mask);
		clearcoat = max(clearcoat, 0.45 * pane_mask);
		clearcoat_rough = min(clearcoat_rough, 0.10);
	}
	// Practical warm sconce lantern glass & mantel candle flames (zero extra draw calls!)
	if (role_id == SEED_IN_ROLE_SCONCE_GLOW) {
		em = vec3(1.0, 0.68, 0.28) * tint_rgb * (2.15 * practical_emissive_scale);
		metal = 0.0;
		rough = 0.22;
		spec = 0.65;
		clearcoat = 0.25;
	}
	// Hearth firelogs & forge glowing coal bed embers
	if (role_id == SEED_IN_ROLE_EMBER) {
		float ember_crack = smoothstep(0.20, 0.78, 1.0 - clamp(ormh.a, 0.0, 1.0));
		em = mix(vec3(0.45, 0.10, 0.02), vec3(1.0, 0.46, 0.10), ember_crack) * (2.45 * practical_emissive_scale);
		rough = 0.88;
		spec = 0.24;
	}

	ALBEDO = clamp(alb, vec3(0.004), vec3(0.96));
	ROUGHNESS = clamp(rough, 0.12, 0.95);
	METALLIC = metal;
	SPECULAR = spec;
	CLEARCOAT = clamp(clearcoat, 0.0, 1.0);
	CLEARCOAT_ROUGHNESS = clamp(clearcoat_rough, 0.04, 1.0);
	AO = combined_ao;
	AO_LIGHT_AFFECT = 0.28;
	EMISSION = em;
	NORMAL_MAP = nrm_raw.rgb;
	NORMAL_MAP_DEPTH = interior_normal_strength;
}

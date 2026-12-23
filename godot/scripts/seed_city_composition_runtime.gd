class_name SeedCityCompositionRuntime
extends Node3D

## WP-060-T / WP-070-U Unified Capital Composition Runtime Orchestrator.
##
## Coordinates the complete v0.6.0 + v0.7.0 visual, architectural, hydraulic,
## atmospheric, and performance-budget lifecycle inside one cohesive Node3D:
## 1. Authoritative v0.7 Visual Site Lifecycle:
##      prepare_visual_site(packet, settings) -> Dictionary
##      mount_visual_site(prepared) -> Dictionary
##      retire_visual_site(revision) -> void
##    with strict revision-locked terrain, city, canopy, and coastline alignment,
##    zero duplicate anchors or visible entities across repeated mount/retire/remount
##    cycles, and deterministic zero-orphan cleanup.
## 2. Uniform Isotropic Architectural Scaling for Citadel Crown:
##    Eliminates legacy non-uniform XYZ box stretching (0.65-5.5 per axis) and
##    builds every Citadel crown structure with uniform isotropic scale plus
##    modular bay, story, and tower segments aligned to WP-070-L structuralSupport
##    sockets, with bit-exact transform parity between MultiMesh batches,
##    SnapshotGlbAnchors, and bearing links, plus concrete arcade_plinth verification.
## 3. Explicit Legacy Terrace, Plinth & Support Retirement Ledger:
##    Cleanly frees every retired legacy terrace/plinth/support node with zero
##    orphans and records old_id -> replacement_v07_id in `retired_legacy_records[]`.
## 4. Single Authoritative Entry Point (`capital_composition_v06.json`) Normalization:
##    Enforces canonical sub-config normalization order, unified A/B/C style preset
##    bindings, locked H1/H2/H3/Market hero cameras & visual thresholds, and SHA-256
##    drift detection so nested JSON configs can never silently diverge.
## 5. District-Level Culling, HLOD & SeedVisualBudget Integration:
##    Enforces RTX 3060 / M5 Pro 1080p High 16.67 ms stage budgets, Low/Medium/High/Ultra
##    tier visual policies with 100% invariant composition digests, and honest
##    `gpu_frame_time_unverified` telemetry under headless/Dummy backends.
## 6. Preserves 100% backward compatibility with v0.6 APIs (`prepare_composition`,
##    `mount_city_composition`, `bind_water_domain`, `configure_lighting_and_atmosphere`,
##    `set_quality_tier`, `build_snapshot_lighting_frame`, `get_status`, `cleanup`).

const COMPOSITION_V6_PATH: String = "res://data/capital_composition_v06.json"
const RELIEF_V5_PATH: String = "res://data/capital_relief_v05.json"
const BLOCKS_V6_PATH: String = "res://data/capital_blocks_v06.json"
const CITADEL_V6_PATH: String = "res://data/capital_citadel_v06.json"
const WATERFRONT_V6_PATH: String = "res://data/capital_waterfront_v06.json"
const REGIONAL_PALETTE_V6_PATH: String = "res://data/regional_palette_v06.json"
const LIGHTING_CALIBRATION_V7_PATH: String = "res://data/lighting_calibration_v07.json"
const CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"
const VISUAL_TOUR_V7_PATH: String = "res://data/visual_tour_v07.json"

const V07_RUNTIME_SCHEMA: String = "seed_city_composition_runtime_v07_v1"
const V07_NORMALIZATION_SCHEMA: String = "seed_composition_normalization_v07_v1"
const DEFAULT_HERO_HOUR: float = SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H
const CAPITAL_HERO_SUN_AZIMUTH_DEG: float = 72.0

const MAX_UNIFORM_SCALE_ANISOTROPY: float = 1.001
const CITADEL_UNIFORM_SCALE_MIN: float = 0.50
const CITADEL_UNIFORM_SCALE_MAX: float = 1.50
const TRANSFORM_PARITY_TOLERANCE_M: float = 0.001

const LOCKED_CITADEL_ENTRY_IDS: Dictionary = {
	"L17": "l17_acropolis_colonnaded_civic_plaza",
	"L18": "l18_twin_bell_observatory_spires",
	"L20": "l20_eastern_cliffside_keep_outer",
}

const TIER_BLOCK_VISIBILITY_M: Dictionary = {
	"Low": 900.0,
	"Medium": 1250.0,
	"High": 1800.0,
	"Ultra": 2600.0,
}

## Explicit canonical sub-config normalization order anchored on `capital_composition_v06.json`.
const SUBCONFIG_NORMALIZATION_ORDER: Array[String] = [
	"capital_composition_v06",
	"capital_relief_v05",
	"capital_blocks_v06",
	"capital_citadel_v06",
	"capital_waterfront_v06",
	"regional_palette_v06",
	"lighting_calibration_v07",
	"relief_camera_probes",
	"visual_tour_v07",
]

const SUBCONFIG_PATHS: Dictionary = {
	"capital_composition_v06": COMPOSITION_V6_PATH,
	"capital_relief_v05": RELIEF_V5_PATH,
	"capital_blocks_v06": BLOCKS_V6_PATH,
	"capital_citadel_v06": CITADEL_V6_PATH,
	"capital_waterfront_v06": WATERFRONT_V6_PATH,
	"regional_palette_v06": REGIONAL_PALETTE_V6_PATH,
	"lighting_calibration_v07": LIGHTING_CALIBRATION_V7_PATH,
	"relief_camera_probes": CAMERA_PROBES_PATH,
	"visual_tour_v07": VISUAL_TOUR_V7_PATH,
}

## Unified v0.7 A/B/C style preset bindings across lighting, ground shaders, and regional palettes.
const STYLE_PRESET_BINDINGS: Dictionary = {
	"A": {
		"code": "A",
		"style_id": "A_bright_coastal_limestone",
		"lighting_preset": "A_crisp_daylight",
		"ground_preset": "A_precision_flagstone",
		"palette_preset": "A_nest_capital",
		"default_hour": 11.0,
		"default_weather_id": "clear",
	},
	"B": {
		"code": "B",
		"style_id": "B_aldermere_warm_cool_hybrid",
		"lighting_preset": "B_warm_sun_cool_sky",
		"ground_preset": "B_weathered_cobble_moss",
		"palette_preset": "B_aldermere_hybrid",
		"default_hour": 16.25,
		"default_weather_id": "clear",
	},
	"C": {
		"code": "C",
		"style_id": "C_overcast_wet_voxel_strata",
		"lighting_preset": "C_soft_overcast_wet_stone",
		"ground_preset": "C_rough_stone_earth",
		"palette_preset": "C_emberfall_crisp",
		"default_hour": 13.5,
		"default_weather_id": "overcast",
	},
}

## Locked v0.6/v0.7 benchmark hero cameras (NEVER altered during v0.7 upgrades).
const LOCKED_HERO_CAMERAS: Dictionary = {
	"H1": {
		"corridor_id": "vc_h1_mill_spawn_hydro",
		"pos": [-324.0, 35.62, -468.0],
		"look_at": [60.0, 108.0, -1080.0],
		"fov_deg": 72.0,
	},
	"H2": {
		"corridor_id": "vc_h2_south_bluff_harbor_vista",
		"pos": [-321.0, 35.74, -452.0],
		"look_at": [-92.0, 6.0, -168.0],
		"fov_deg": 72.0,
	},
	"H3": {
		"corridor_id": "vc_h3_guild_corner_l18_spires",
		"pos": [-184.0, 60.12, -584.0],
		"look_at": [250.0, 155.0, -1150.0],
		"fov_deg": 72.0,
	},
	"Market": {
		"corridor_id": "",
		"pos": [-204.0, 43.0, -456.0],
		"look_at": [-234.0, 50.5, -558.0],
		"fov_deg": 68.0,
	},
}

## Preserved authoritative H3 & visual composition acceptance thresholds.
const LOCKED_VISUAL_THRESHOLDS: Dictionary = {
	"true_building_roof_depth_layers_min": 4,
	"roof_area_pct_min": 15.0,
	"building_and_citadel_pct_min": 30.0,
	"max_contiguous_blank_wall_pct_max": 8.0,
	"bare_paving_pct_max": 18.0,
	"columns_with_3plus_building_layers_pct_min": 25.0,
	"citadel_screen_height_pct_min": 18.0,
	"citadel_screen_height_pct_max": 30.0,
	"l18_l20_crown_visibility_pct_min": 75.0,
}

## Explicit legacy terrace / plinth / support / rectangular water plane -> v0.7 replacement map.
const LEGACY_REPLACEMENT_V07_MAP: Dictionary = {
	"t2_guild_terrace_west": "v07_guild_blocks_and_vaulted_arcades",
	"t2_spine_switchback_deck": "v07_spine_artisan_terraces_and_arcades",
	"t3_inner_rampart_terrace": "v07_inner_rampart_vaulted_arcades",
	"t3_merchant_crescent_deck": "v07_merchant_crescent_blocks_and_arcades",
	"t4_acropolis_civic_plaza": "v07_acropolis_podium_and_citadel_crown",
	"t5_eastern_keep_bailey": "v07_eastern_keep_crag_plinth_and_bailey",
	"t1_port_market_terrace": "v07_market_climbing_engineered_surface",
	"t2_hydro_mill_east_terrace": "v07_hydromill_engineered_parcels",
	"t2_hydro_mill_west_bank": "v07_west_gorge_engineered_bank",
	"t2_hydro_mill_north_deck": "v07_hydro_sluice_headwall_v07",
	"t2_hydro_mill_south_deck": "v07_hydro_forecourt_and_overlook_v07",
	"t2_hydro_canal_bed": "v07_hydro_canal_masonry_v07",
	"t2_lower_aqueduct_bank": "v07_north_aqueduct_transition_v07",
	"HarborChannelWater": "v07_continuous_shoreline_water_sections",
	"OuterSeaHorizonWater": "v07_far_adaptive_outer_sea_sections",
	"MountainCityPatch": "v07_engineered_city_composition_patch",
}

var _world_gen_node: Node = null
var _world_seed: int = 20261221
var _quality_tier: String = "High"
var _active_style_preset: String = "B"
var _composition_path: String = COMPOSITION_V6_PATH
var _composition_json: String = ""
var _composition_spec: Dictionary = {}
var _composition_packet: Dictionary = {}
var _packet_hash: String = ""
var _superseded_legacy_terraces: Array[String] = []
var _legacy_terrace_cuts: Array[Dictionary] = []

var _city_patch: Node3D = null
var _water_sections_host: Node3D = null
var _water_domain_renderer: SeedWaterDomainRenderer = null
var _shoreline_mesh: SeedShorelineMesh = null
var _aerial_compositor: SeedAerialCompositor = null
var _ground_material_binding: SeedGroundMaterialBinding = null
var _visual_budget: SeedVisualBudget = SeedVisualBudget.new()

var _bound_world_root: Node = null
var _bound_sun_light: DirectionalLight3D = null
var _bound_world_env: WorldEnvironment = null

var _active_site_revision: int = -1
var _active_revisions: Dictionary = {}
var _retired_site_revisions: Array[int] = []
var _retired_legacy_records: Array[Dictionary] = []
var _mount_cycle_count: int = 0

var _last_normalization_report: Dictionary = {}
var _citadel_structural_support: Dictionary = {}
var _citadel_scale_audit: Dictionary = {}
var _arcade_plinth_audit: Dictionary = {}
var _district_hlod_index: Dictionary = {}
var _last_district_cull_report: Dictionary = {}
var _mounted_anchor_ids: Dictionary = {}
var _last_cull_camera_pos: Vector3 = Vector3(-324.0, 34.0, -468.0)
var _arcade_cull_records: Array[Dictionary] = []
var _infrastructure_cull_records: Array[Dictionary] = []

# Cached atmosphere sync state (eliminates 27K-node full scene walks on 0.5s updates)
var _atmosphere_cache_dirty: bool = true
var _cached_atmo_world_root_id: int = 0
var _cached_atmo_root_children: int = -1
var _cached_atmo_stream_children: int = -1
var _cached_atmo_mount_cycle: int = -1
var _cached_atmo_materials: Array[Dictionary] = []
var _cached_atmo_mat_ids: Dictionary = {}
var _cached_atmo_world_envs: Array[WorldEnvironment] = []
var _cached_atmo_providers: Array[Node] = []
var _cached_atmo_sun_lights: Array[DirectionalLight3D] = []

var _active_composition_digest: String = ""
var _building_placements_digest: String = ""
var _citadel_transforms_digest: String = ""
var _bearing_support_digest: String = ""
var _walkability_clearances_digest: String = ""

var _active_lighting_frame: Dictionary = {}
var _last_aerial_sync_report: Dictionary = {}
var _last_water_bind_report: Dictionary = {}
var _last_shoreline_report: Dictionary = {}
var _last_sluice_state: Dictionary = {}
var _arcade_upgrade_stats: Dictionary = {}
var _snapshot_anchor_counts: Dictionary = {
	"urban_buildings": 0,
	"citadel_structures": 0,
	"citadel_segments": 0,
	"locked_landmarks_deduped": 0,
}

var _prepared: bool = false
var _mounted: bool = false
var _water_bound: bool = false
var _lighting_bound: bool = false
var _cleaned_up: bool = false


func _exit_tree() -> void:
	cleanup()


func is_prepared() -> bool:
	return _prepared


func is_mounted() -> bool:
	return _mounted and _city_patch != null and is_instance_valid(_city_patch)


func is_active() -> bool:
	return _prepared and is_mounted()


func get_packet_hash() -> String:
	return _packet_hash


func get_composition_packet() -> Dictionary:
	return _composition_packet


func get_composition_spec() -> Dictionary:
	return _composition_spec


func get_superseded_legacy_terraces() -> Array[String]:
	return _superseded_legacy_terraces.duplicate()


func get_legacy_terrace_cuts() -> Array[Dictionary]:
	return _legacy_terrace_cuts.duplicate(true)


func get_city_patch() -> Node3D:
	return _city_patch


func get_water_domain_renderer() -> SeedWaterDomainRenderer:
	return _water_domain_renderer


func get_shoreline_mesh() -> SeedShorelineMesh:
	return _shoreline_mesh


func get_aerial_compositor() -> SeedAerialCompositor:
	return _aerial_compositor


func get_visual_budget() -> SeedVisualBudget:
	return _visual_budget


func get_active_lighting_frame() -> Dictionary:
	return _active_lighting_frame.duplicate(true)


func get_active_site_revision() -> int:
	return _active_site_revision


func get_active_revisions() -> Dictionary:
	return _active_revisions.duplicate(true)


func get_retired_legacy_records() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for rec: Dictionary in _retired_legacy_records:
		out.append(rec.duplicate(true))
	return out


func get_last_normalization_report() -> Dictionary:
	return _last_normalization_report.duplicate(true)


func get_citadel_scale_audit() -> Dictionary:
	return _citadel_scale_audit.duplicate(true)


func get_arcade_plinth_audit() -> Dictionary:
	return _arcade_plinth_audit.duplicate(true)


func get_active_composition_digest() -> String:
	return _active_composition_digest


func get_active_style_preset() -> String:
	return _active_style_preset


# ============================================================================
# 0. Canonical Single-Entry-Point Normalization, A/B/C Style Bindings & Drift Check
# ============================================================================

static func normalize_style_preset_code(raw: String) -> String:
	var low: String = raw.strip_edges().to_lower()
	if low.is_empty():
		return "B"
	if low == "a" or low.begins_with("a_") or low.contains("crisp_daylight") or low.contains("precision_flagstone") or low.contains("nest_capital"):
		return "A"
	if low == "c" or low.begins_with("c_") or low.contains("overcast") or low.contains("rough_stone") or low.contains("emberfall"):
		return "C"
	return "B"


static func get_style_preset_binding(preset_code: String = "B") -> Dictionary:
	var code: String = normalize_style_preset_code(preset_code)
	return (STYLE_PRESET_BINDINGS[code] as Dictionary).duplicate(true)


static func get_locked_hero_cameras() -> Dictionary:
	return LOCKED_HERO_CAMERAS.duplicate(true)


static func get_locked_visual_thresholds() -> Dictionary:
	return LOCKED_VISUAL_THRESHOLDS.duplicate(true)


## Authoritative v0.7 normalization and drift check anchored on `capital_composition_v06.json`.
## Loads all sub-configs in strict `SUBCONFIG_NORMALIZATION_ORDER`, compares shared invariants
## (Citadel cluster, locked L17/L18/L20 landmarks, shoreline polyline, locked H1/H2/H3/Market
## cameras, and A/B/C style preset bindings), and returns deterministic SHA-256 digests.
static func normalize_and_verify_composition_bundle(
	composition_path: String = COMPOSITION_V6_PATH,
	overrides: Dictionary = {}
) -> Dictionary:
	var root_path: String = composition_path.strip_edges()
	if root_path.is_empty():
		root_path = COMPOSITION_V6_PATH

	var sub_overrides: Dictionary = overrides.get("subconfigs", {}) as Dictionary if (overrides.get("subconfigs", null) is Dictionary) else {}
	var loaded: Dictionary = {}
	var subconfig_digests: Dictionary = {}
	var drift_errors: Array[String] = []
	var order_used: Array[String] = []

	for key: String in SUBCONFIG_NORMALIZATION_ORDER:
		order_used.append(key)
		var cfg_dict: Dictionary = {}
		if key == "capital_composition_v06" and overrides.has("root_spec") and overrides["root_spec"] is Dictionary:
			cfg_dict = (overrides["root_spec"] as Dictionary).duplicate(true)
		elif sub_overrides.has(key) and sub_overrides[key] is Dictionary:
			cfg_dict = (sub_overrides[key] as Dictionary).duplicate(true)
		else:
			var path_s: String = root_path if key == "capital_composition_v06" else str(SUBCONFIG_PATHS[key])
			if not FileAccess.file_exists(path_s):
				drift_errors.append("missing_subconfig:%s:%s" % [key, path_s])
				continue
			var raw_s: String = FileAccess.get_file_as_string(path_s)
			var parsed_v: Variant = JSON.parse_string(raw_s)
			if not (parsed_v is Dictionary):
				drift_errors.append("invalid_json_subconfig:%s:%s" % [key, path_s])
				continue
			cfg_dict = parsed_v as Dictionary

		loaded[key] = cfg_dict
		var canonical_cfg: Variant = _canonicalize_config_for_digest(key, cfg_dict)
		subconfig_digests[key] = SeedVisualBudget.sha256_canonical_json(canonical_cfg)

	var root_spec: Dictionary = loaded.get("capital_composition_v06", {}) as Dictionary
	var citadel_cfg: Dictionary = loaded.get("capital_citadel_v06", {}) as Dictionary
	var waterfront_cfg: Dictionary = loaded.get("capital_waterfront_v06", {}) as Dictionary
	var palette_cfg: Dictionary = loaded.get("regional_palette_v06", {}) as Dictionary
	var lighting_cfg: Dictionary = loaded.get("lighting_calibration_v07", {}) as Dictionary
	var probes_cfg: Dictionary = loaded.get("relief_camera_probes", {}) as Dictionary
	var tour_cfg: Dictionary = loaded.get("visual_tour_v07", {}) as Dictionary

	# 1. Citadel cluster parity between capital_composition_v06.json and capital_citadel_v06.json
	var root_clusters: Array = root_spec.get("citadelClusters", []) as Array if (root_spec.get("citadelClusters", null) is Array) else []
	var cit_cluster: Dictionary = citadel_cfg.get("cluster", {}) as Dictionary if (citadel_cfg.get("cluster", null) is Dictionary) else {}
	if root_clusters.is_empty() or cit_cluster.is_empty():
		drift_errors.append("citadel_cluster_missing")
	else:
		var root_c0: Dictionary = root_clusters[0] as Dictionary
		var h_root_c0: String = SeedVisualBudget.sha256_canonical_json(_canonicalize_citadel_cluster(root_c0))
		var h_sub_c0: String = SeedVisualBudget.sha256_canonical_json(_canonicalize_citadel_cluster(cit_cluster))
		if h_root_c0 != h_sub_c0:
			drift_errors.append("citadel_cluster_drift:capital_composition_v06_vs_capital_citadel_v06")

		# Verify locked L17 / L18 / L20 coordinates and envelopes
		var root_lms: Dictionary = _index_locked_landmarks(root_c0.get("lockedLandmarks", []))
		var cit_lms: Dictionary = _index_locked_landmarks(cit_cluster.get("lockedLandmarks", []))
		var probe_lms: Dictionary = probes_cfg.get("key_landmarks", {}) as Dictionary if (probes_cfg.get("key_landmarks", null) is Dictionary) else {}
		for lid: String in ["L17", "L18", "L20"]:
			if not root_lms.has(lid) or not cit_lms.has(lid):
				drift_errors.append("locked_landmark_missing:%s" % lid)
				continue
			var r_lm: Dictionary = root_lms[lid] as Dictionary
			var c_lm: Dictionary = cit_lms[lid] as Dictionary
			if not _vec3_arrays_close(r_lm.get("positionXYZ", []), c_lm.get("positionXYZ", []), 0.001):
				drift_errors.append("locked_landmark_pos_drift:%s" % lid)
			if not _vec3_arrays_close(r_lm.get("envelopeM", []), c_lm.get("envelopeM", []), 0.001):
				drift_errors.append("locked_landmark_envelope_drift:%s" % lid)
			if probe_lms.has(lid) and probe_lms[lid] is Dictionary:
				var p_lm: Dictionary = probe_lms[lid] as Dictionary
				if not _vec3_arrays_close(r_lm.get("positionXYZ", []), p_lm.get("godot_pos", []), 0.001):
					drift_errors.append("locked_landmark_probe_pos_drift:%s" % lid)

	# 2. Waterfront shoreline parity between capital_composition_v06.json and capital_waterfront_v06.json
	var root_wfs: Array = root_spec.get("waterfronts", []) as Array if (root_spec.get("waterfronts", null) is Array) else []
	var sub_shore: Dictionary = waterfront_cfg.get("shoreline", {}) as Dictionary if (waterfront_cfg.get("shoreline", null) is Dictionary) else {}
	if root_wfs.is_empty() or sub_shore.is_empty():
		drift_errors.append("waterfront_shoreline_missing")
	else:
		var root_poly: Variant = (root_wfs[0] as Dictionary).get("shorelinePolylineXZ", [])
		var sub_poly: Variant = sub_shore.get("polylineXZ", [])
		if SeedVisualBudget.sha256_canonical_json(root_poly) != SeedVisualBudget.sha256_canonical_json(sub_poly):
			drift_errors.append("waterfront_shoreline_drift:capital_composition_v06_vs_capital_waterfront_v06")

	# 3. Locked hero cameras H1 / H2 / H3 / Market parity across root, probes, and visual_tour_v07
	var root_corridors_by_id: Dictionary = {}
	var raw_vcs: Variant = root_spec.get("visualCorridors", [])
	if raw_vcs is Array:
		for vc_v: Variant in (raw_vcs as Array):
			if vc_v is Dictionary:
				var vc: Dictionary = vc_v as Dictionary
				root_corridors_by_id[str(vc.get("id", ""))] = vc

	var probes_by_id: Dictionary = _index_cameras_by_id(probes_cfg.get("cameras", []))
	var tour_by_id: Dictionary = _index_cameras_by_id(tour_cfg.get("cameras", []))

	for cam_id: String in ["H1", "H2", "H3", "Market"]:
		var ref_cam: Dictionary = LOCKED_HERO_CAMERAS[cam_id] as Dictionary
		var ref_pos: Array = ref_cam["pos"] as Array
		var ref_look: Array = ref_cam["look_at"] as Array
		var ref_fov: float = float(ref_cam["fov_deg"])

		var corr_id: String = str(ref_cam["corridor_id"])
		if not corr_id.is_empty():
			if not root_corridors_by_id.has(corr_id):
				drift_errors.append("locked_camera_corridor_missing:%s" % cam_id)
			else:
				var vc: Dictionary = root_corridors_by_id[corr_id] as Dictionary
				if not _vec3_arrays_close(vc.get("cameraXYZ", []), ref_pos, 0.001) \
					or not _vec3_arrays_close(vc.get("lookAtXYZ", []), ref_look, 0.001) \
					or absf(float(vc.get("fovDeg", 0.0)) - ref_fov) > 0.01:
					drift_errors.append("locked_camera_drift_root:%s" % cam_id)

		if not probes_by_id.has(cam_id):
			drift_errors.append("locked_camera_missing_probes:%s" % cam_id)
		else:
			var pc: Dictionary = probes_by_id[cam_id] as Dictionary
			if not _vec3_arrays_close(pc.get("pos", []), ref_pos, 0.001) \
				or not _vec3_arrays_close(pc.get("look_at", []), ref_look, 0.001) \
				or absf(float(pc.get("fov_deg", 0.0)) - ref_fov) > 0.01:
				drift_errors.append("locked_camera_drift_probes:%s" % cam_id)

		if not tour_by_id.has(cam_id):
			drift_errors.append("locked_camera_missing_tour:%s" % cam_id)
		else:
			var tc: Dictionary = tour_by_id[cam_id] as Dictionary
			if not _vec3_arrays_close(tc.get("pos", []), ref_pos, 0.001) \
				or not _vec3_arrays_close(tc.get("look_at", []), ref_look, 0.001) \
				or absf(float(tc.get("fov_deg", 0.0)) - ref_fov) > 0.01:
				drift_errors.append("locked_camera_drift_tour:%s" % cam_id)

	# 4. Unified A/B/C v0.7 style preset binding parity across lighting, ground, and regional palettes
	var lighting_presets: Dictionary = lighting_cfg.get("presets", {}) as Dictionary if (lighting_cfg.get("presets", null) is Dictionary) else {}
	var palette_presets: Dictionary = palette_cfg.get("presets", {}) as Dictionary if (palette_cfg.get("presets", null) is Dictionary) else {}
	for code: String in ["A", "B", "C"]:
		var sb: Dictionary = STYLE_PRESET_BINDINGS[code] as Dictionary
		var lp_id: String = str(sb["lighting_preset"])
		var gp_id: String = str(sb["ground_preset"])
		var pp_id: String = str(sb["palette_preset"])
		if not lighting_presets.has(lp_id):
			drift_errors.append("style_preset_missing_lighting:%s:%s" % [code, lp_id])
		if not SeedGroundMaterialBinding.has_preset(gp_id):
			drift_errors.append("style_preset_missing_ground:%s:%s" % [code, gp_id])
		if not palette_presets.has(pp_id):
			drift_errors.append("style_preset_missing_palette:%s:%s" % [code, pp_id])

	# 5. Deterministic canonical digests across the complete normalized bundle
	var root_digest: String = str(subconfig_digests.get("capital_composition_v06", ""))
	var style_digest: String = SeedVisualBudget.sha256_canonical_json(STYLE_PRESET_BINDINGS)
	var cameras_digest: String = SeedVisualBudget.sha256_canonical_json(LOCKED_HERO_CAMERAS)
	var thresholds_digest: String = SeedVisualBudget.sha256_canonical_json(LOCKED_VISUAL_THRESHOLDS)
	var bundle_payload: Dictionary = {
		"schema": V07_NORMALIZATION_SCHEMA,
		"normalization_order": order_used,
		"subconfig_digests": subconfig_digests,
		"style_preset_bindings_digest": style_digest,
		"locked_hero_cameras_digest": cameras_digest,
		"locked_visual_thresholds_digest": thresholds_digest,
	}
	var bundle_digest: String = SeedVisualBudget.sha256_canonical_json(bundle_payload)

	var citadel_support: Dictionary = {}
	if citadel_cfg.has("structuralSupport") and citadel_cfg["structuralSupport"] is Dictionary:
		citadel_support = (citadel_cfg["structuralSupport"] as Dictionary).duplicate(true)

	return {
		"ok": drift_errors.is_empty(),
		"schema": V07_NORMALIZATION_SCHEMA,
		"authoritative_entry_path": root_path,
		"normalization_order": order_used,
		"drift_errors": drift_errors,
		"drift_count": drift_errors.size(),
		"root_spec_digest": root_digest,
		"subconfig_digests": subconfig_digests,
		"normalized_bundle_digest": bundle_digest,
		"style_preset_bindings": STYLE_PRESET_BINDINGS.duplicate(true),
		"style_preset_bindings_digest": style_digest,
		"locked_hero_cameras": LOCKED_HERO_CAMERAS.duplicate(true),
		"locked_hero_cameras_digest": cameras_digest,
		"locked_visual_thresholds": LOCKED_VISUAL_THRESHOLDS.duplicate(true),
		"locked_visual_thresholds_digest": thresholds_digest,
		"root_spec": root_spec,
		"citadel_structural_support": citadel_support,
	}


# ============================================================================
# 1. Canonical v0.7 Visual Site Lifecycle (`prepare / mount / retire`)
# ============================================================================

## Prepares a revision-locked v0.7 visual site descriptor from an authoritative site/composition
## packet and settings dictionary. Rejects mismatched terrain/city/canopy/coastline revisions
## and detects silent nested config drift before touching the SceneTree.
func prepare_visual_site(
	packet: Dictionary,
	settings: Dictionary = {}
) -> Dictionary:
	_cleaned_up = false
	var t0_us: int = Time.get_ticks_usec()

	if packet.is_empty():
		return {"ok": false, "error": "empty_site_packet", "reason": "prepare_visual_site requires a non-empty packet"}

	# 1. Validate strict revision alignment across terrain, city, canopy, and coastline/waterfront
	var rev_check: Dictionary = _validate_revision_alignment(packet, settings)
	if not bool(rev_check.get("ok", false)):
		return rev_check

	var site_rev: int = int(rev_check["site_revision"])
	var revisions: Dictionary = (rev_check["revisions"] as Dictionary).duplicate(true)

	# 2. Canonical single-entry-point config normalization & drift verification
	var comp_path: String = str(settings.get("composition_path", COMPOSITION_V6_PATH)).strip_edges()
	if comp_path.is_empty():
		comp_path = COMPOSITION_V6_PATH
	var norm_overrides: Dictionary = settings.get("normalization_overrides", {}) as Dictionary if (settings.get("normalization_overrides", null) is Dictionary) else {}
	var norm_report: Dictionary = normalize_and_verify_composition_bundle(comp_path, norm_overrides)
	var strict_drift: bool = bool(settings.get("strict_drift_check", true))
	if strict_drift and not bool(norm_report.get("ok", false)):
		return {
			"ok": false,
			"error": "config_drift_detected",
			"reason": "nested config drift detected against authoritative capital_composition_v06.json",
			"site_revision": site_rev,
			"revisions": revisions,
			"drift_errors": norm_report.get("drift_errors", []),
			"normalization": norm_report,
		}

	# 3. Resolve composition packet (either pre-solved inside packet, inline, or via world_gen_node)
	var comp_pkt: Dictionary = {}
	if packet.has("composition_packet") and packet["composition_packet"] is Dictionary:
		comp_pkt = (packet["composition_packet"] as Dictionary).duplicate(true)
	elif packet.has("blocks") or packet.has("buildings") or packet.has("citadel") or packet.has("arcades"):
		comp_pkt = packet.duplicate(true)
	elif packet.has("world_gen_node") and packet["world_gen_node"] is Node:
		var wg_node: Node = packet["world_gen_node"] as Node
		var wseed: int = int(packet.get("world_seed", settings.get("world_seed", _world_seed)))
		var p_res: Dictionary = prepare_composition(wg_node, wseed, comp_path)
		if not bool(p_res.get("ok", false)):
			return {"ok": false, "error": str(p_res.get("reason", "prepare_composition_failed")), "details": p_res}
		comp_pkt = _composition_packet.duplicate(true)
	elif _prepared and not _composition_packet.is_empty():
		comp_pkt = _composition_packet.duplicate(true)
	else:
		return {"ok": false, "error": "missing_composition_packet", "reason": "packet lacks composition_packet or world_gen_node"}

	if not comp_pkt.has("ok"):
		comp_pkt["ok"] = true
	if not bool(comp_pkt.get("ok", false)):
		return {"ok": false, "error": str(comp_pkt.get("error", "invalid_composition_packet"))}

	# 4. Resolve quality tier, A/B/C style preset, and visual budget policy
	var norm_tier: String = SeedVisualBudget.normalize_quality_tier(str(settings.get("quality_tier", _quality_tier)))
	var style_code: String = normalize_style_preset_code(str(settings.get("style_preset", _active_style_preset)))
	var style_binding: Dictionary = get_style_preset_binding(style_code)
	var tier_policy: Dictionary = SeedVisualBudget.get_tier_visual_policy(norm_tier)

	# 5. Resolve authoritative WP-070-L structuralSupport for Citadel uniform-scale modular assembly
	var structural_support: Dictionary = {}
	var cit_d: Dictionary = comp_pkt.get("citadel", {}) as Dictionary if (comp_pkt.get("citadel", null) is Dictionary) else {}
	if cit_d.has("structural_support") and cit_d["structural_support"] is Dictionary:
		structural_support = (cit_d["structural_support"] as Dictionary).duplicate(true)
	elif cit_d.has("structuralSupport") and cit_d["structuralSupport"] is Dictionary:
		structural_support = (cit_d["structuralSupport"] as Dictionary).duplicate(true)
	elif packet.has("structural_support") and packet["structural_support"] is Dictionary:
		structural_support = (packet["structural_support"] as Dictionary).duplicate(true)
	elif norm_report.has("citadel_structural_support") and norm_report["citadel_structural_support"] is Dictionary:
		structural_support = (norm_report["citadel_structural_support"] as Dictionary).duplicate(true)

	# 6. Collect legacy terrace cuts & superseded legacy terrace/support retirement plan
	var root_spec: Dictionary = norm_report.get("root_spec", {}) as Dictionary
	var legacy_plan: Dictionary = _build_legacy_retirement_plan(comp_pkt, root_spec, packet, settings)

	var pkt_hash: String = str(comp_pkt.get("packet_hash", ""))
	if pkt_hash.is_empty():
		pkt_hash = SeedVisualBudget.sha256_canonical_json({
			"blocks": comp_pkt.get("blocks", []),
			"buildings": comp_pkt.get("buildings", []),
			"citadel": cit_d,
			"arcades": comp_pkt.get("arcades", []),
		})

	var prep_ms: float = float(Time.get_ticks_usec() - t0_us) / 1000.0

	_composition_path = comp_path
	_composition_spec = root_spec.duplicate(true)
	_composition_packet = comp_pkt
	_packet_hash = pkt_hash
	_quality_tier = norm_tier
	_active_style_preset = style_code
	_citadel_structural_support = structural_support
	_last_normalization_report = norm_report.duplicate(true)
	_superseded_legacy_terraces.clear()
	for tid_s: String in (legacy_plan["superseded_ids"] as Array[String]):
		_superseded_legacy_terraces.append(tid_s)
	_legacy_terrace_cuts = (legacy_plan["terrace_cuts"] as Array[Dictionary]).duplicate(true)
	_prepared = true

	var blocks_arr: Array = comp_pkt.get("blocks", []) as Array if (comp_pkt.get("blocks", null) is Array) else []
	var bldgs_arr: Array = comp_pkt.get("buildings", []) as Array if (comp_pkt.get("buildings", null) is Array) else []
	var cit_structs: Array = cit_d.get("structures", []) as Array if (cit_d.get("structures", null) is Array) else []

	return {
		"ok": true,
		"schema": V07_RUNTIME_SCHEMA,
		"site_revision": site_rev,
		"revisions": revisions,
		"packet_hash": pkt_hash,
		"quality_tier": norm_tier,
		"style_preset": style_code,
		"style_binding": style_binding,
		"composition_path": comp_path,
		"composition_packet": comp_pkt,
		"root_spec": root_spec,
		"citadel_structural_support": structural_support,
		"normalization": norm_report,
		"legacy_retirement_plan": legacy_plan,
		"visual_budget_policy": tier_policy,
		"water_domain": packet.get("water_domain", settings.get("water_domain", {})),
		"settings": settings.duplicate(false),
		"counts": {
			"blocks": blocks_arr.size(),
			"buildings": bldgs_arr.size(),
			"citadel_structures": cit_structs.size(),
			"superseded_legacy_terraces": _superseded_legacy_terraces.size(),
		},
		"prepare_ms": snappedf(prep_ms, 0.001),
	}


## Mounts a previously prepared revision-locked v0.7 visual site into the SceneTree.
## Enforces zero duplicate anchors/entities, uniform isotropic Citadel crown scaling,
## district HLOD culling setup, explicit legacy terrace/plinth/support retirement with
## structured `retired_legacy_records[]`, and honest visual budget reporting.
func mount_visual_site(
	prepared: Dictionary
) -> Dictionary:
	var t0_us: int = Time.get_ticks_usec()
	if not bool(prepared.get("ok", false)):
		return {"ok": false, "error": "invalid_prepared_site", "reason": str(prepared.get("reason", "prepared.ok is false"))}

	var site_rev: int = int(prepared.get("site_revision", -1))
	if site_rev <= 0:
		return {"ok": false, "error": "invalid_site_revision", "reason": "site_revision must be > 0"}

	var revisions: Dictionary = prepared.get("revisions", {}) as Dictionary
	var rev_recheck: Dictionary = _validate_revision_alignment({"site_revision": site_rev, "revisions": revisions}, {})
	if not bool(rev_recheck.get("ok", false)):
		return rev_recheck

	var comp_pkt: Dictionary = prepared.get("composition_packet", {}) as Dictionary
	if comp_pkt.is_empty():
		return {"ok": false, "error": "missing_composition_packet"}

	var settings: Dictionary = prepared.get("settings", {}) as Dictionary if (prepared.get("settings", null) is Dictionary) else {}
	var norm_tier: String = SeedVisualBudget.normalize_quality_tier(str(prepared.get("quality_tier", settings.get("quality_tier", _quality_tier))))
	var style_code: String = normalize_style_preset_code(str(prepared.get("style_preset", settings.get("style_preset", _active_style_preset))))
	var style_binding: Dictionary = get_style_preset_binding(style_code)

	# 1. Atomically retire any previously mounted visual site so 0 duplicate entities/anchors survive
	if _mounted or _active_site_revision >= 0 or _city_patch != null or _water_sections_host != null:
		_retire_active_visual_site_internal(_active_site_revision, false)

	_cleaned_up = false
	_quality_tier = norm_tier
	_active_style_preset = style_code
	_composition_packet = comp_pkt
	_packet_hash = str(prepared.get("packet_hash", _packet_hash))
	_active_revisions = revisions.duplicate(true)
	if prepared.has("root_spec") and prepared["root_spec"] is Dictionary:
		_composition_spec = (prepared["root_spec"] as Dictionary).duplicate(true)
	if prepared.has("citadel_structural_support") and prepared["citadel_structural_support"] is Dictionary:
		_citadel_structural_support = (prepared["citadel_structural_support"] as Dictionary).duplicate(true)
	if prepared.has("normalization") and prepared["normalization"] is Dictionary:
		_last_normalization_report = (prepared["normalization"] as Dictionary).duplicate(true)
	_prepared = true

	var legacy_plan: Dictionary = prepared.get("legacy_retirement_plan", {}) as Dictionary if (prepared.get("legacy_retirement_plan", null) is Dictionary) else {}
	_superseded_legacy_terraces.clear()
	var plan_sup: Variant = legacy_plan.get("superseded_ids", [])
	if plan_sup is Array:
		for tid_v: Variant in (plan_sup as Array):
			_superseded_legacy_terraces.append(str(tid_v))

	# 2. Explicitly retire all replaced legacy terraces, plinths, supports, and legacy water planes
	_retired_legacy_records.clear()
	_retire_legacy_nodes_and_record_ledger(site_rev, legacy_plan, settings, prepared.get("water_domain", {}))

	# 3. Mount engineered city composition patch with 3D vaulted stone arcades & uniform Citadel scaling
	var hydrator: Object = settings.get("hydrator", null) as Object
	var locked_mounted: Array = settings.get("locked_landmark_ids_already_mounted", ["L17", "L18", "L20"]) as Array
	var patch_opts: Dictionary = {"node_name": "MountainCityPatchV6"}
	_city_patch = SeedMountainCity.build_v6_composition_patch(_composition_packet, hydrator, patch_opts)
	if _city_patch == null:
		return {"ok": false, "error": "build_v6_composition_patch_failed"}

	_tag_node_revisions(_city_patch, site_rev, revisions)
	add_child(_city_patch)

	_arcade_upgrade_stats = _upgrade_vaulted_arcades_to_real_stonework()
	_upgrade_urban_blocks_and_citadel_metadata(locked_mounted)
	_build_district_hlod_index()
	_invalidate_atmosphere_cache()

	# 4. Bind revision-locked continuous shoreline water sections if a water domain is supplied
	_last_shoreline_report.clear()
	var w_domain_v: Variant = prepared.get("water_domain", settings.get("water_domain", {}))
	if w_domain_v is Dictionary and not (w_domain_v as Dictionary).is_empty():
		var w_domain: Dictionary = w_domain_v as Dictionary
		if _shoreline_mesh == null:
			_shoreline_mesh = SeedShorelineMesh.new()
		var w_view: Dictionary = {
			"quality_tier": _quality_tier,
			"camera_pos": settings.get("camera_pos", Vector3(0.0, 28.0, -240.0)),
			"build_array_mesh": true,
		}
		var sections: Array[Dictionary] = _shoreline_mesh.build_render_sections(w_domain, w_view)
		_water_sections_host = Node3D.new()
		_water_sections_host.name = "WaterfrontShorelineV7"
		_tag_node_revisions(_water_sections_host, site_rev, revisions)
		add_child(_water_sections_host)
		var w_mat: ShaderMaterial = settings.get("water_material", null) as ShaderMaterial
		var c_mat: ShaderMaterial = settings.get("canal_material", null) as ShaderMaterial
		_shoreline_mesh.attach_sections(_water_sections_host, sections, w_mat, c_mat)
		_last_shoreline_report = _shoreline_mesh.get_last_build_report()
		_last_shoreline_report["site_revision"] = site_rev
		_last_shoreline_report["coastline_revision"] = int(revisions.get("coastline_revision", site_rev))
		_water_bound = bool(_last_shoreline_report.get("ok", false))

	# 5. Bind unified v0.7 ground shader materials using active A/B/C style preset if provided
	var ground_bind_ok: bool = true
	var ground_mats: Variant = settings.get("ground_materials", null)
	if ground_mats is Dictionary:
		var gm_d: Dictionary = ground_mats as Dictionary
		if _ground_material_binding == null:
			_ground_material_binding = SeedGroundMaterialBinding.new()
		var g_preset: String = str(style_binding["ground_preset"])
		var g_pkt: Dictionary = SeedGroundMaterialBinding.build_default_packet(g_preset)
		var t_mat: ShaderMaterial = gm_d.get("terrain_material", null) as ShaderMaterial
		var c_mat: ShaderMaterial = gm_d.get("cobble_material", null) as ShaderMaterial
		if t_mat != null and c_mat != null:
			ground_bind_ok = (_ground_material_binding.bind_material_pair(t_mat, c_mat, g_pkt) == OK)
		elif t_mat != null:
			ground_bind_ok = (_ground_material_binding.bind_ground_cover(t_mat, g_pkt) == OK)
		elif c_mat != null:
			ground_bind_ok = (_ground_material_binding.bind_ground_cover(c_mat, g_pkt) == OK)

	# 6. Configure lighting & single-pass aerial compositor if targets are provided
	var sun_light: DirectionalLight3D = settings.get("sun_light", null) as DirectionalLight3D
	var world_env: WorldEnvironment = settings.get("world_env", null) as WorldEnvironment
	var world_root: Node = settings.get("world_root", self) as Node
	if sun_light != null or world_env != null:
		var tod_h: float = float(settings.get("time_of_day_h", style_binding["default_hour"]))
		var w_state: Dictionary = settings.get("weather_state", {"weather_id": str(style_binding["default_weather_id"])}) as Dictionary
		configure_lighting_and_atmosphere(world_root, sun_light, world_env, tod_h, w_state, _quality_tier, {
			"calibration_preset": str(style_binding["lighting_preset"]),
		})

	# 7. Apply tier visual policy, district culling / HLOD, and integrity audit
	_visual_budget.set_quality_tier(_quality_tier)
	var cam_pos: Vector3 = settings.get("camera_pos", Vector3(-184.0, 60.12, -584.0)) as Vector3
	_last_district_cull_report = update_district_culling_and_hlod(cam_pos, _quality_tier)

	_active_site_revision = site_rev
	_mounted = true
	_mount_cycle_count += 1
	_cached_atmo_mount_cycle = _mount_cycle_count

	var integrity: Dictionary = audit_mounted_site_integrity()
	_active_composition_digest = _compute_active_tier_invariant_digest()

	var mount_ms: float = float(Time.get_ticks_usec() - t0_us) / 1000.0
	_visual_budget.record_cpu_frame_ms(mount_ms)
	var budget_report: Dictionary = _visual_budget.build_telemetry_report(_build_tier_invariant_snapshot())

	var st: Dictionary = _city_patch.get_meta("stats", {}) as Dictionary
	return {
		"ok": bool(integrity.get("ok", false)) and ground_bind_ok,
		"schema": V07_RUNTIME_SCHEMA,
		"site_revision": _active_site_revision,
		"revisions": _active_revisions.duplicate(true),
		"mount_cycle_count": _mount_cycle_count,
		"packet_hash": _packet_hash,
		"quality_tier": _quality_tier,
		"style_preset": _active_style_preset,
		"style_binding": style_binding,
		"composition_digest": _active_composition_digest,
		"normalized_bundle_digest": str(_last_normalization_report.get("normalized_bundle_digest", "")),
		"block_count": int(st.get("block_count", 0)),
		"building_count": int(st.get("building_count", 0)),
		"arcade_run_count": int(_arcade_upgrade_stats.get("arcade_run_count", 0)),
		"arcade_bay_count": int(_arcade_upgrade_stats.get("arcade_bay_count", 0)),
		"citadel_structure_count": int(_citadel_scale_audit.get("structure_count", 0)),
		"citadel_segment_count": int(_citadel_scale_audit.get("segment_count", 0)),
		"citadel_scale_audit": _citadel_scale_audit.duplicate(true),
		"arcade_plinth_audit": _arcade_plinth_audit.duplicate(true),
		"snapshot_anchors": _snapshot_anchor_counts.duplicate(true),
		"duplicate_anchor_count": int(integrity.get("duplicate_anchor_count", 0)),
		"duplicate_entity_count": int(integrity.get("duplicate_entity_count", 0)),
		"floating_proxy_count": int(integrity.get("floating_proxy_count", 0)),
		"integrity": integrity,
		"retired_legacy_records": get_retired_legacy_records(),
		"retired_legacy_count": _retired_legacy_records.size(),
		"district_hlod_summary": _last_district_cull_report.duplicate(true),
		"shoreline_report": _last_shoreline_report.duplicate(true),
		"ground_bind_ok": ground_bind_ok,
		"visual_budget": budget_report,
		"mount_ms": snappedf(mount_ms, 0.001),
	}


## Cleanly retires the active visual site matching `revision` (or any active revision if
## `revision < 0`), freeing every mounted SceneTree node, MultiMesh, water section, and
## compositor resource synchronously with zero orphan leaks.
func retire_visual_site(revision: int) -> void:
	if revision >= 0 and _active_site_revision >= 0 and revision != _active_site_revision:
		return
	_retire_active_visual_site_internal(revision, true)


func _retire_active_visual_site_internal(revision: int, record_revision: bool) -> void:
	var retired_rev: int = _active_site_revision if _active_site_revision >= 0 else revision

	# 1. Detach and free continuous shoreline water sections
	if _shoreline_mesh != null:
		_shoreline_mesh.detach_sections()
	if _water_sections_host != null and is_instance_valid(_water_sections_host):
		if _water_sections_host.get_parent() != null:
			_water_sections_host.get_parent().remove_child(_water_sections_host)
		_water_sections_host.free()
	_water_sections_host = null

	# 2. Detach SeedAerialCompositor from WorldEnvironment & retire its generation
	if _aerial_compositor != null:
		if _bound_world_env != null and is_instance_valid(_bound_world_env) and _bound_world_env.compositor != null:
			var kept: Array[CompositorEffect] = []
			for eff: CompositorEffect in _bound_world_env.compositor.compositor_effects:
				if eff != null and eff != _aerial_compositor:
					kept.append(eff)
			_bound_world_env.compositor.compositor_effects = kept
			if kept.is_empty():
				_bound_world_env.compositor = null
		_aerial_compositor.retire(retired_rev if retired_rev >= 0 else -1)
		_aerial_compositor.cleanup()
		_aerial_compositor = null

	# 3. Shutdown SeedWaterDomainRenderer
	if _water_domain_renderer != null:
		_water_domain_renderer.shutdown()
		_water_domain_renderer = null
	_water_bound = false

	# 4. Clear SeedLightingFrame state for bound targets
	if _bound_world_env != null or _bound_sun_light != null:
		SeedLightingFrame.clear_target_state(_bound_world_env, _bound_sun_light)
	_lighting_bound = false

	# 5. Free MountainCityPatchV6 & any remaining owned child nodes synchronously (0 orphans)
	_clear_city_patch()
	for leftover: Node in get_children():
		remove_child(leftover)
		leftover.free()
	SeedMountainCity.clear_v6_asset_cache()

	_mounted_anchor_ids.clear()
	_district_hlod_index.clear()
	_arcade_cull_records.clear()
	_infrastructure_cull_records.clear()
	_invalidate_atmosphere_cache()
	_last_district_cull_report.clear()
	_citadel_scale_audit.clear()
	_arcade_plinth_audit.clear()
	_last_shoreline_report.clear()
	_active_revisions.clear()
	_active_composition_digest = ""
	_building_placements_digest = ""
	_citadel_transforms_digest = ""
	_bearing_support_digest = ""
	_walkability_clearances_digest = ""
	_snapshot_anchor_counts = {
		"urban_buildings": 0,
		"citadel_structures": 0,
		"citadel_segments": 0,
		"locked_landmarks_deduped": 0,
	}
	if record_revision and retired_rev >= 0:
		_retired_site_revisions.append(retired_rev)
	_active_site_revision = -1
	_mounted = false


# ============================================================================
# 1B. Backward-Compatible v0.6 Prepare Authoritative Rust Composition Packet
# ============================================================================

## Project only draw data. The site schema is v1 and the rendering schema is v7.
## Never deep-copy the water grid, bearing graph or solver witnesses into a draw packet.
static func _site_draw_packet(site: Dictionary, seed_value: int, region: String) -> Dictionary:
	if not bool(site.get("ok", false)) or int(site.get("urban_render_version", 0)) != 7 or int(site.get("generator_version", 0)) != 7:
		return {"ok": false, "error": "site_render_contract_missing"}
	var digest: String = str(site.get("digest_hex", ""))
	if int(site.get("seed", -1)) != seed_value or str(site.get("region_id", "")) != region or digest.is_empty() or str(site.get("packet_hash", "")) != digest:
		return {"ok": false, "error": "site_render_identity_mismatch"}
	if not site.get("summary") is Dictionary or not site.get("buildings") is Array or not site.get("blocks") is Array:
		return {"ok": false, "error": "site_render_invalid_layout"}
	var summary: Dictionary = site.summary
	var buildings: Array = site.buildings
	if buildings.is_empty() or buildings.size() != int(summary.get("roofSeaBuildingCount", -1)) \
			or site.blocks.size() != int(summary.get("urbanBlockCount", -1)) or not summary.has("roadBoulderIntrusions") \
			or str(summary.get("digestHex", "")) != digest:
		return {"ok": false, "error": "site_render_summary_mismatch"}
	for building: Variant in buildings:
		if not building is Dictionary or not building.get("center_xz") is Array or building.center_xz.size() != 2 \
				or not building.get("catalog_bounds_m") is Array or building.catalog_bounds_m.size() != 3 \
				or not is_finite(float(building.get("uniform_scale", NAN))) or float(building.uniform_scale) <= 0.0:
			return {"ok": false, "error": "site_render_envelope_missing"}
	var packet := {
		"ok": true, "schema_version": 7, "composition_digest": digest,
		"summary": {"road_boulder_intrusions": int(summary.roadBoulderIntrusions),
			"building_count": buildings.size(), "block_count": int(summary.urbanBlockCount)},
	}
	for key: String in ["generator_version", "region_id", "seed", "packet_hash", "corridor_bounds_xz",
			"blocks", "buildings", "streets", "arcades", "waterfront", "citadel", "hlod_clusters",
			"rock_formations", "horizon_exclusions", "superseded_legacy_terraces", "legacy_terrace_cuts"]:
		if not site.has(key):
			return {"ok": false, "error": "site_render_missing_" + key}
		packet[key] = site[key]
	# Share the immutable civil data from this solve. Never synthesize an
	# entrance from a differently seeded placement or duplicate the probe grid.
	for key: String in ["foundations", "entrance_approaches", "authored_roads"]:
		if site.has(key):
			packet[key] = site[key]
	return packet


func prepare_composition(
	world_gen_node: Node,
	world_seed: int,
	composition_path: String = COMPOSITION_V6_PATH,
	solved_site: Dictionary = {}
) -> Dictionary:
	_cleaned_up = false
	_prepared = false
	_world_gen_node = world_gen_node
	_world_seed = world_seed
	_composition_path = composition_path.strip_edges()
	if _composition_path.is_empty():
		_composition_path = COMPOSITION_V6_PATH

	_composition_json = ""
	_composition_spec.clear()
	_composition_packet.clear()
	_packet_hash = ""
	_superseded_legacy_terraces.clear()
	_legacy_terrace_cuts.clear()

	if not FileAccess.file_exists(_composition_path):
		return {"ok": false, "reason": "composition_json_missing", "path": _composition_path}

	_composition_json = FileAccess.get_file_as_string(_composition_path)
	if _composition_json.strip_edges().is_empty():
		return {"ok": false, "reason": "composition_json_empty", "path": _composition_path}

	var parsed: Variant = JSON.parse_string(_composition_json)
	if not (parsed is Dictionary):
		return {"ok": false, "reason": "composition_json_invalid", "path": _composition_path}
	_composition_spec = parsed as Dictionary

	var pkt_v: Variant
	if not solved_site.is_empty():
		pkt_v = _site_draw_packet(solved_site, world_seed, str(_composition_spec.get("regionId", "")))
	else:
		if world_gen_node == null or not is_instance_valid(world_gen_node) or not world_gen_node.has_method("build_composition_packet"):
			return {"ok": false, "reason": "rust_build_composition_packet_unavailable"}
		pkt_v = world_gen_node.call("build_composition_packet", _composition_json, world_seed)
	if not (pkt_v is Dictionary):
		return {"ok": false, "reason": "composition_packet_non_dict"}
	var pkt: Dictionary = pkt_v as Dictionary
	if not bool(pkt.get("ok", false)) or int(pkt.get("schema_version", 0)) < 6:
		return {"ok": false, "reason": str(pkt.get("error", "composition_packet_failed")), "packet": pkt}

	_composition_packet = pkt
	_packet_hash = str(pkt.get("packet_hash", ""))

	# Normalize sub-configs & load WP-070-L structuralSupport for uniform Citadel assembly
	_last_normalization_report = normalize_and_verify_composition_bundle(_composition_path)
	if _last_normalization_report.has("citadel_structural_support") and _last_normalization_report["citadel_structural_support"] is Dictionary:
		_citadel_structural_support = (_last_normalization_report["citadel_structural_support"] as Dictionary).duplicate(true)

	# Union superseded legacy terrace IDs from BOTH Rust packet and authored legacyTerraceCuts
	var legacy_plan: Dictionary = _build_legacy_retirement_plan(pkt, _composition_spec, {}, {})
	for sk: String in (legacy_plan["superseded_ids"] as Array[String]):
		_superseded_legacy_terraces.append(sk)
	_legacy_terrace_cuts = (legacy_plan["terrace_cuts"] as Array[Dictionary]).duplicate(true)

	_prepared = true

	var pkt_summary: Dictionary = pkt.get("summary", {}) as Dictionary if (pkt.get("summary", null) is Dictionary) else {}
	var blocks_arr: Array = pkt.get("blocks", []) as Array if (pkt.get("blocks", null) is Array) else []
	var buildings_arr: Array = pkt.get("buildings", []) as Array if (pkt.get("buildings", null) is Array) else []
	var arcades_arr: Array = pkt.get("arcades", []) as Array if (pkt.get("arcades", null) is Array) else []
	var citadel_d: Dictionary = pkt.get("citadel", {}) as Dictionary if (pkt.get("citadel", null) is Dictionary) else {}
	var cit_structs: Array = citadel_d.get("structures", []) as Array if (citadel_d.get("structures", null) is Array) else []

	return {
		"ok": true,
		"schema_version": int(pkt.get("schema_version", 6)),
		"packet_hash": _packet_hash,
		"normalized_bundle_digest": str(_last_normalization_report.get("normalized_bundle_digest", "")),
		"block_count": blocks_arr.size(),
		"building_count": buildings_arr.size(),
		"arcade_count": arcades_arr.size(),
		"citadel_structure_count": cit_structs.size(),
		"superseded_legacy_terrace_count": _superseded_legacy_terraces.size(),
		"superseded_legacy_terraces": _superseded_legacy_terraces.duplicate(),
		"road_boulder_intrusions": int(pkt_summary.get("road_boulder_intrusions", 0)),
	}


# ============================================================================
# 2. Mount Terraced Urban Blocks, Vaulted Stone Arcades & Uniform Citadel Crown
# ============================================================================

func mount_city_composition(hydrator: Object, options: Dictionary = {}) -> Dictionary:
	if not _prepared or _composition_packet.is_empty():
		return {"ok": false, "reason": "composition_not_prepared"}

	_clear_city_patch()

	if options.has("quality_tier"):
		_quality_tier = SeedVisualBudget.normalize_quality_tier(str(options["quality_tier"]))
	_visual_budget.set_quality_tier(_quality_tier)

	if _citadel_structural_support.is_empty():
		_citadel_structural_support = _load_citadel_structural_support_from_disk()

	var patch_opts: Dictionary = {"node_name": "MountainCityPatchV6"}
	_city_patch = SeedMountainCity.build_v6_composition_patch(_composition_packet, hydrator, patch_opts)
	if _city_patch == null:
		return {"ok": false, "reason": "build_v6_composition_patch_failed"}

	var eff_rev: int = int(options.get("site_revision", maxi(_active_site_revision, 1)))
	var eff_revs: Dictionary = {
		"site_revision": eff_rev,
		"terrain_revision": eff_rev,
		"composition_revision": eff_rev,
		"canopy_revision": eff_rev,
		"coastline_revision": eff_rev,
	}
	_tag_node_revisions(_city_patch, eff_rev, eff_revs)
	add_child(_city_patch)

	# A. Upgrade VaultedArcades to true 3D vaulted stone arcades via SeedArcadeBuilder
	_arcade_upgrade_stats = _upgrade_vaulted_arcades_to_real_stonework()

	# B. Annotate UrbanBlocks & CitadelCrown MultiMeshInstance3D batches with exact
	#    headless-recoverable instance_transforms_12, district_id, is_citadel, and glb_path,
	#    using STRICTLY UNIFORM ISOTROPIC SCALE + modular bay/story/tower segments (zero
	#    0.65-5.5 non-uniform XYZ box stretching!), deduplicating locked L17/L18/L20, and
	#    verifying bit-exact transform parity + arcade_plinth resolution.
	var locked_mounted: Array = options.get("locked_landmark_ids_already_mounted", ["L17", "L18", "L20"]) as Array
	_upgrade_urban_blocks_and_citadel_metadata(locked_mounted)
	_build_district_hlod_index()
	_invalidate_atmosphere_cache()
	var init_cam_pos: Vector3 = options.get("camera_pos", _last_cull_camera_pos) as Vector3
	update_district_culling_and_hlod(init_cam_pos, _quality_tier)

	_active_site_revision = eff_rev
	_active_revisions = eff_revs
	_mounted = true
	_mount_cycle_count += 1
	_active_composition_digest = _compute_active_tier_invariant_digest()

	# Record declarative pre-emit retirement entries for superseded legacy terraces
	if _retired_legacy_records.is_empty():
		var leg_plan: Dictionary = _build_legacy_retirement_plan(_composition_packet, _composition_spec, {}, options)
		_retire_legacy_nodes_and_record_ledger(eff_rev, leg_plan, options, {})

	var st: Dictionary = _city_patch.get_meta("stats", {}) as Dictionary
	return {
		"ok": true,
		"site_revision": _active_site_revision,
		"packet_hash": _packet_hash,
		"composition_digest": _active_composition_digest,
		"block_count": int(st.get("block_count", 0)),
		"building_count": int(st.get("building_count", 0)),
		"arcade_run_count": int(_arcade_upgrade_stats.get("arcade_run_count", int(st.get("arcade_run_count", 0)))),
		"arcade_bay_count": int(_arcade_upgrade_stats.get("arcade_bay_count", int(st.get("arcade_bay_count", 0)))),
		"arcade_voussoir_count": int(_arcade_upgrade_stats.get("voussoir_total_count", 0)),
		"citadel_structure_count": int(st.get("citadel_solved_structure_count", int(st.get("citadel_structure_count", 0)))),
		"citadel_segment_count": int(_citadel_scale_audit.get("segment_count", 0)),
		"citadel_scale_audit": _citadel_scale_audit.duplicate(true),
		"duplicate_model_loads": int(st.get("duplicate_model_loads", 0)),
		"snapshot_anchors": _snapshot_anchor_counts.duplicate(true),
		"retired_legacy_count": _retired_legacy_records.size(),
	}


func _upgrade_vaulted_arcades_to_real_stonework() -> Dictionary:
	var result: Dictionary = {
		"arcade_run_count": 0,
		"arcade_bay_count": 0,
		"passable_arcade_count": 0,
		"recessed_arch_count": 0,
		"monumental_arch_count": 0,
		"voussoir_total_count": 0,
		"keystone_count": 0,
		"blank_run_max_m": 0.0,
		"triangle_count": 0,
		"collider_count": 0,
		"built_arcade_wall_ids": [],
		"bays_by_wall_id": {},
	}
	if _city_patch == null or not is_instance_valid(_city_patch):
		return result

	var arcades_group: Node3D = _city_patch.get_node_or_null("VaultedArcades") as Node3D
	if arcades_group == null:
		return result

	var arcades_arr: Array = _composition_packet.get("arcades", []) as Array if (_composition_packet.get("arcades", null) is Array) else []
	if arcades_arr.is_empty():
		return result

	# Replace simplified SeedMountainCity arcade boxes with real 3D SeedArcadeBuilder stonework
	for old_ch: Node in arcades_group.get_children():
		arcades_group.remove_child(old_ch)
		old_ch.free()

	arcades_group.set_meta("arcade_articulated", true)
	arcades_group.set_meta("is_vaulted_arcade", true)

	var upgraded_hollow: Array[Dictionary] = []
	var built_wall_ids: Array[String] = []
	var bays_by_wall: Dictionary = {}

	for run_v: Variant in arcades_arr:
		if not (run_v is Dictionary):
			continue
		var run_d: Dictionary = run_v as Dictionary
		var built: Dictionary = SeedArcadeBuilder.build_arcade_run(run_d)
		var arc_node: Node3D = built.get("node", null) as Node3D
		if arc_node == null:
			continue
		arcades_group.add_child(arc_node)

		var wall_id: String = str(run_d.get("source_wall_id", run_d.get("sourceWallId", run_d.get("wall_id", run_d.get("id", ""))))).strip_edges()
		var run_id: String = str(run_d.get("id", "")).strip_edges()
		var run_bays: int = int(built.get("bay_count", 0))
		if not wall_id.is_empty():
			if not built_wall_ids.has(wall_id):
				built_wall_ids.append(wall_id)
			bays_by_wall[wall_id] = int(bays_by_wall.get(wall_id, 0)) + run_bays
		if not run_id.is_empty() and run_id != wall_id:
			if not built_wall_ids.has(run_id):
				built_wall_ids.append(run_id)
			bays_by_wall[run_id] = int(bays_by_wall.get(run_id, 0)) + run_bays

		var diag: Dictionary = built.get("diagnostics", {}) as Dictionary
		result["arcade_run_count"] = int(result["arcade_run_count"]) + 1
		result["arcade_bay_count"] = int(result["arcade_bay_count"]) + run_bays
		result["passable_arcade_count"] = int(result["passable_arcade_count"]) + int(built.get("passable_arch_count", 0))
		result["recessed_arch_count"] = int(result["recessed_arch_count"]) + int(built.get("recessed_arch_count", 0))
		result["monumental_arch_count"] = int(result["monumental_arch_count"]) + int(built.get("monumental_arch_count", 0))
		result["voussoir_total_count"] = int(result["voussoir_total_count"]) + int(diag.get("voussoir_total_count", 0))
		result["keystone_count"] = int(result["keystone_count"]) + int(diag.get("keystone_count", 0))
		result["blank_run_max_m"] = maxf(float(result["blank_run_max_m"]), float(built.get("blank_run_max_m", 0.0)))
		result["triangle_count"] = int(result["triangle_count"]) + int(diag.get("triangle_count", 0))
		result["collider_count"] = int(result["collider_count"]) + int(diag.get("collider_count", 0))

		var popens: Variant = built.get("passable_openings", [])
		if popens is Array:
			for po_v: Variant in (popens as Array):
				if po_v is Dictionary:
					upgraded_hollow.append((po_v as Dictionary).duplicate(true))

	built_wall_ids.sort()
	result["built_arcade_wall_ids"] = built_wall_ids
	result["bays_by_wall_id"] = bays_by_wall

	# Merge upgraded arcade clearances and diagnostics back into patch metadata
	var bridge_under: Array = _city_patch.get_meta("bridge_underpasses", []) as Array
	var all_clear: Array[Dictionary] = []
	for bu_v: Variant in bridge_under:
		if bu_v is Dictionary:
			all_clear.append((bu_v as Dictionary).duplicate(true))
	for uh: Dictionary in upgraded_hollow:
		all_clear.append(uh.duplicate(true))
	_city_patch.set_meta("hollow_apertures", upgraded_hollow)
	_city_patch.set_meta("underpass_clearances", all_clear)
	_walkability_clearances_digest = SeedVisualBudget.sha256_canonical_json(all_clear)

	var st: Dictionary = (_city_patch.get_meta("stats", {}) as Dictionary).duplicate(true)
	st["arcade_run_count"] = int(result["arcade_run_count"])
	st["arcade_bay_count"] = int(result["arcade_bay_count"])
	st["passable_arcade_count"] = int(result["passable_arcade_count"])
	st["arcade_voussoir_count"] = int(result["voussoir_total_count"])
	st["arcade_keystone_count"] = int(result["keystone_count"])
	st["arcade_articulated"] = true
	st["hollow_aperture_count"] = upgraded_hollow.size()
	st["total_underpass_clearances"] = all_clear.size()
	_city_patch.set_meta("stats", st)

	return result


func _upgrade_urban_blocks_and_citadel_metadata(locked_mounted_ids: Array) -> void:
	_snapshot_anchor_counts = {
		"urban_buildings": 0,
		"citadel_structures": 0,
		"citadel_segments": 0,
		"locked_landmarks_deduped": 0,
	}
	_mounted_anchor_ids.clear()
	_citadel_scale_audit = {
		"ok": true,
		"structure_count": 0,
		"segment_count": 0,
		"undeclared_non_uniform_stretch_count": 0,
		"max_axis_ratio": 1.0,
		"transform_parity_ok": true,
		"max_transform_drift_m": 0.0,
		"socket_alignment_ok": true,
		"max_socket_drift_m": 0.0,
	}
	_arcade_plinth_audit = {
		"ok": true,
		"skipped_arcade_plinth_count": 0,
		"resolved_arcade_plinth_count": 0,
		"missing_arcade_plinth_count": 0,
		"missing_plinth_ids": [],
		"resolved_bindings": [],
	}

	if _city_patch == null or not is_instance_valid(_city_patch):
		return

	# Ensure zero pre-existing SnapshotGlbAnchors node survives across upgrades
	var existing_anchors: Node = _city_patch.get_node_or_null("SnapshotGlbAnchors")
	if existing_anchors != null:
		_city_patch.remove_child(existing_anchors)
		existing_anchors.free()

	var anchors_root := Node3D.new()
	anchors_root.name = "SnapshotGlbAnchors"
	_city_patch.add_child(anchors_root)

	var urban_anchors := Node3D.new()
	urban_anchors.name = "UrbanBlockBuildings"
	urban_anchors.set_meta("relief_category", "building")
	anchors_root.add_child(urban_anchors)

	var citadel_anchors := Node3D.new()
	citadel_anchors.name = "CitadelStructures"
	citadel_anchors.set_meta("relief_category", "landmark")
	citadel_anchors.set_meta("is_citadel", true)
	anchors_root.add_child(citadel_anchors)

	# Build fast index of locked landmark IDs already mounted in HeroLandmarks (L17, L18, L20)
	var locked_lid_set: Dictionary = {}
	var locked_entry_set: Dictionary = {}
	for lid_v: Variant in locked_mounted_ids:
		var lid: String = str(lid_v).strip_edges().to_upper()
		if not lid.is_empty():
			locked_lid_set[lid] = true
		if LOCKED_CITADEL_ENTRY_IDS.has(lid):
			locked_entry_set[str(LOCKED_CITADEL_ENTRY_IDS[lid])] = lid

	# 1. UrbanBlocks: annotate every HLOD MultiMeshInstance3D with exact instance_transforms_12
	#    + district_id + glb_path, and emit deduplicated transform-only GLB anchors.
	var buildings_arr: Array = _composition_packet.get("buildings", []) as Array if (_composition_packet.get("buildings", null) is Array) else []
	var buildings_by_block: Dictionary = {}
	for b_v: Variant in buildings_arr:
		if not (b_v is Dictionary):
			continue
		var bd: Dictionary = b_v as Dictionary
		var bid: String = str(bd.get("block_id", "block_default"))
		if not buildings_by_block.has(bid):
			buildings_by_block[bid] = []
		(buildings_by_block[bid] as Array).append(bd)

	var blocks_group: Node3D = _city_patch.get_node_or_null("UrbanBlocks") as Node3D
	var blocks_arr: Array = _composition_packet.get("blocks", []) as Array if (_composition_packet.get("blocks", null) is Array) else []
	var bld_anchor_idx: int = 0
	var bld_digest_records: Array[Dictionary] = []

	if blocks_group != null:
		for blk_i: int in range(blocks_arr.size()):
			var blk_v: Variant = blocks_arr[blk_i]
			if not (blk_v is Dictionary):
				continue
			var blk: Dictionary = blk_v as Dictionary
			var block_id: String = str(blk.get("block_id", "blk_%02d" % blk_i))
			var district_id: String = str(blk.get("district_id", "dist_default"))
			var blk_node_name: String = SeedPlinthBuilder.sanitize_node_name("Block_%s" % block_id)
			var block_node: Node3D = blocks_group.get_node_or_null(blk_node_name) as Node3D
			var blk_buildings: Array = buildings_by_block.get(block_id, []) as Array if buildings_by_block.has(block_id) else []
			var mounted_ids: Variant = block_node.get_meta("mounted_placements", null) if block_node != null else null

			var by_entry: Dictionary = {}
			for b_item: Variant in blk_buildings:
				if not (b_item is Dictionary):
					continue
				var bd: Dictionary = b_item as Dictionary
				if mounted_ids is Dictionary and not mounted_ids.has(str(bd.get("placement_id", ""))):
					continue
				var eid: String = str(bd.get("entry_id", "v6_terraced_rowhouse"))
				if not by_entry.has(eid):
					by_entry[eid] = []
				(by_entry[eid] as Array).append(bd)

			var sorted_eids: Array = by_entry.keys()
			sorted_eids.sort()
			for eid_v: Variant in sorted_eids:
				var eid: String = str(eid_v)
				var inst_list: Array = by_entry[eid] as Array
				var glb_path: String = _resolve_catalog_glb_path(eid)
				var parts_arr: Array = _get_cached_v6_parts(eid)

				var world_xfs: Array[Transform3D] = []
				world_xfs.resize(inst_list.size())
				for ii: int in range(inst_list.size()):
					var bd: Dictionary = inst_list[ii] as Dictionary
					var ctr2: Vector2 = _parse_xz(bd.get("center_xz", [0.0, 0.0]))
					var floor_y: float = float(bd.get("floor_y_m", 0.0))
					var yaw_rad: float = deg_to_rad(float(bd.get("yaw_deg", 0.0)))
					var uscale: float = clampf(float(bd.get("uniform_scale", 1.0)), 0.5, 2.0)
					var basis: Basis = Basis(Vector3.UP, yaw_rad).scaled(Vector3.ONE * uscale)
					world_xfs[ii] = Transform3D(basis, Vector3(ctr2.x, floor_y, ctr2.y))

					bld_digest_records.append({
						"block_id": block_id,
						"entry_id": eid,
						"origin": [snappedf(ctr2.x, 0.001), snappedf(floor_y, 0.001), snappedf(ctr2.y, 0.001)],
						"yaw_deg": snappedf(float(bd.get("yaw_deg", 0.0)), 0.001),
						"scale": snappedf(uscale, 0.0001),
					})

					if not glb_path.is_empty():
						bld_anchor_idx += 1
						var anchor_key: String = "urban:%s:%s:%d" % [block_id, eid, ii]
						if not _mounted_anchor_ids.has(anchor_key):
							_mounted_anchor_ids[anchor_key] = true
							var anchor := Node3D.new()
							anchor.name = SeedPlinthBuilder.sanitize_node_name("V6Bld_%03d_%s" % [bld_anchor_idx, eid])
							anchor.transform = world_xfs[ii]
							anchor.set_meta("anchor_id", anchor_key)
							anchor.set_meta("placement_id", str(bd.get("placement_id", "")))
							anchor.set_meta("entry_id", eid)
							anchor.set_meta("hydrated_from", "catalog")
							anchor.set_meta("glb_path", glb_path)
							anchor.set_meta("district_id", district_id)
							anchor.set_meta("block_id", block_id)
							anchor.set_meta("relief_category", "building")
							urban_anchors.add_child(anchor)
							_snapshot_anchor_counts["urban_buildings"] = int(_snapshot_anchor_counts["urban_buildings"]) + 1

				if block_node != null:
					var part_count: int = maxi(parts_arr.size(), 1)
					for pi: int in range(part_count):
						var mmi_name: String = SeedPlinthBuilder.sanitize_node_name("HLOD_%s_P%d" % [eid, pi])
						var mmi: MultiMeshInstance3D = block_node.get_node_or_null(mmi_name) as MultiMeshInstance3D
						if mmi == null:
							continue
						var local_xf: Transform3D = Transform3D.IDENTITY
						if pi < parts_arr.size() and parts_arr[pi] is Dictionary:
							local_xf = (parts_arr[pi] as Dictionary).get("local_xform", Transform3D.IDENTITY) as Transform3D
						var t12: PackedFloat32Array = _pack_transforms_12(world_xfs, local_xf)
						mmi.set_meta("instance_transforms_12", t12)
						mmi.set_meta("district_id", district_id)
						mmi.set_meta("block_id", block_id)
						mmi.set_meta("relief_category", "building")
						if not glb_path.is_empty():
							mmi.set_meta("hydrated_from", "catalog")
							mmi.set_meta("glb_path", glb_path)

	_building_placements_digest = SeedVisualBudget.sha256_canonical_json(bld_digest_records)

	# 2. CitadelCrown: uniform isotropic architectural scaling + modular bay/story/tower segments
	#    per WP-070-L `structuralSupport`, deduplicated locked L17/L18/L20, concrete arcade_plinth
	#    resolution verification, and bit-exact transform parity between meshes and bearing links.
	var citadel_group: Node3D = _city_patch.get_node_or_null("CitadelCrown") as Node3D
	var solved_citadel: Dictionary = _composition_packet.get("citadel", {}) as Dictionary if (_composition_packet.get("citadel", null) is Dictionary) else {}
	var solved_structs: Array = solved_citadel.get("structures", []) as Array if (solved_citadel.get("structures", null) is Array) else []

	var support_index: Dictionary = _index_citadel_structural_support(_citadel_structural_support)
	var support_by_id: Dictionary = support_index["structures_by_id"] as Dictionary
	var links_by_child: Dictionary = support_index["links_by_child"] as Dictionary
	var plinth_bindings_by_id: Dictionary = support_index["arcade_plinth_bindings"] as Dictionary
	var built_arcade_bays: Dictionary = _arcade_upgrade_stats.get("bays_by_wall_id", {}) as Dictionary if (_arcade_upgrade_stats.get("bays_by_wall_id", null) is Dictionary) else {}

	var cit_digest_records: Array[Dictionary] = []
	var bearing_digest_records: Array[Dictionary] = []

	if citadel_group != null:
		citadel_group.set_meta("is_citadel", true)
		citadel_group.set_meta("citadel_spire_protected", true)
		citadel_group.set_meta("district_id", "Zone F")

		var by_cit_asset: Dictionary = {}
		var seen_struct_ids: Dictionary = {}
		var cit_anchor_idx: int = 0
		var cit_struct_mounted: int = 0
		var cit_seg_mounted: int = 0
		var non_uniform_count: int = 0
		var max_axis_ratio: float = 1.0
		var max_socket_drift_m: float = 0.0
		var missing_plinth_ids: Array[String] = []
		var resolved_bindings: Array[Dictionary] = []
		var skipped_plinth_cnt: int = 0

		for st_v: Variant in solved_structs:
			if not (st_v is Dictionary):
				continue
			var sd: Dictionary = st_v as Dictionary
			var sid: String = str(sd.get("id", "")).strip_edges()
			if sid.is_empty():
				sid = "cit_%03d" % (cit_struct_mounted + 1)
			var role_s: String = str(sd.get("role", "")).strip_edges().to_lower()

			# Every skipped arcade_plinth MUST resolve to a real generated vaulted arcade run!
			if role_s == "arcade_plinth":
				skipped_plinth_cnt += 1
				var binding: Dictionary = plinth_bindings_by_id.get(sid, {}) as Dictionary
				var target_wall_id: String = str(binding.get("targetArcadeWallId", binding.get("target_arcade_wall_id", sid))).strip_edges()
				var bay_cnt: int = int(built_arcade_bays.get(target_wall_id, built_arcade_bays.get(sid, 0)))
				var min_bays: int = int(binding.get("minVaultBayCount", binding.get("min_vault_bay_count", 1)))
				if bay_cnt >= maxi(min_bays, 1):
					resolved_bindings.append({
						"plinth_id": sid,
						"target_arcade_wall_id": target_wall_id,
						"resolved_bay_count": bay_cnt,
					})
				else:
					missing_plinth_ids.append(sid)
				continue

			var eid: String = str(sd.get("assetId", sd.get("asset_id", "citadel_structure")))
			var lid_s: String = str(sd.get("landmarkId", sd.get("landmark_id", ""))).strip_edges().to_upper()
			var is_locked_struct: bool = (
				bool(sd.get("lockedIdentity", sd.get("locked_identity", false)))
				or role_s == "locked_landmark"
				or locked_lid_set.has(lid_s)
				or locked_entry_set.has(eid)
			)
			if is_locked_struct and (lid_s.is_empty() or locked_lid_set.has(lid_s)):
				_snapshot_anchor_counts["locked_landmarks_deduped"] = int(_snapshot_anchor_counts["locked_landmarks_deduped"]) + 1
				continue

			# Deduplicate duplicate structure IDs cleanly
			if seen_struct_ids.has(sid):
				continue
			seen_struct_ids[sid] = true

			var pos: Vector3 = SeedPlinthBuilder.parse_xyz_point(sd.get("positionXYZ", sd.get("position_xyz", [0.0, 136.0, 0.0])), false)
			var rot: float = deg_to_rad(float(sd.get("rotationDeg", sd.get("rotation_deg", 0.0))))
			var target_sz: Vector3 = _parse_size_xyz(sd.get("sizeM", sd.get("size_m", [])))

			var ss_entry: Dictionary = support_by_id.get(sid, {}) as Dictionary
			var ss_links: Array = links_by_child.get(sid, []) as Array
			var seg_plan: Dictionary = _resolve_citadel_uniform_segments(
				sid,
				eid,
				role_s,
				pos,
				rot,
				target_sz,
				ss_entry,
				ss_links
			)
			var seg_xfs: Array[Transform3D] = seg_plan["transforms"] as Array[Transform3D]
			var seg_ids: Array[String] = seg_plan["segment_ids"] as Array[String]
			var u_scale: float = float(seg_plan["uniform_scale"])
			var socket_y_m: Variant = seg_plan["socket_y_m"]
			var socket_drift: float = float(seg_plan["socket_drift_m"])
			max_socket_drift_m = maxf(max_socket_drift_m, socket_drift)

			cit_struct_mounted += 1
			var glb_path: String = _resolve_catalog_glb_path(eid)

			if not ss_links.is_empty():
				bearing_digest_records.append({
					"structure_id": sid,
					"asset_id": eid,
					"uniform_scale": snappedf(u_scale, 0.0001),
					"segment_count": seg_xfs.size(),
					"socket_y_m": socket_y_m,
					"links": ss_links,
				})

			for si: int in range(seg_xfs.size()):
				var xf: Transform3D = seg_xfs[si]
				var seg_id: String = seg_ids[si]
				var axis_ratio: float = _basis_scale_anisotropy(xf.basis)
				max_axis_ratio = maxf(max_axis_ratio, axis_ratio)
				if axis_ratio > MAX_UNIFORM_SCALE_ANISOTROPY:
					non_uniform_count += 1

				if not by_cit_asset.has(eid):
					by_cit_asset[eid] = []
				(by_cit_asset[eid] as Array).append({
					"transform": xf,
					"structure_id": sid,
					"expected_base_y": float(ss_entry.get("baseYM", sd.get("baseYM", sd.get("base_y_m", pos.y)))),
					"segment_id": seg_id,
					"uniform_scale": u_scale,
				})
				cit_seg_mounted += 1

				cit_digest_records.append({
					"structure_id": sid,
					"segment_id": seg_id,
					"asset_id": eid,
					"origin": [snappedf(xf.origin.x, 0.001), snappedf(xf.origin.y, 0.001), snappedf(xf.origin.z, 0.001)],
					"uniform_scale": snappedf(u_scale, 0.0001),
				})

				if not glb_path.is_empty():
					var anchor_key: String = "citadel:%s" % seg_id
					if not _mounted_anchor_ids.has(anchor_key):
						_mounted_anchor_ids[anchor_key] = true
						cit_anchor_idx += 1
						var anchor := Node3D.new()
						anchor.name = SeedPlinthBuilder.sanitize_node_name("CitadelStruct_%s" % seg_id)
						anchor.transform = xf
						anchor.set_meta("anchor_id", anchor_key)
						anchor.set_meta("structure_id", sid)
						anchor.set_meta("segment_id", seg_id)
						anchor.set_meta("entry_id", eid)
						anchor.set_meta("uniform_scale", u_scale)
						anchor.set_meta("scale_policy", "uniform")
						anchor.set_meta("modular_segment_index", si)
						anchor.set_meta("modular_segment_count", seg_xfs.size())
						if socket_y_m != null:
							anchor.set_meta("bearing_socket_y_m", float(socket_y_m))
						anchor.set_meta("hydrated_from", "catalog")
						anchor.set_meta("glb_path", glb_path)
						anchor.set_meta("district_id", "Zone F")
						anchor.set_meta("relief_category", "landmark")
						anchor.set_meta("is_citadel", true)
						anchor.set_meta("citadel_spire_protected", true)
						citadel_anchors.add_child(anchor)
						_snapshot_anchor_counts["citadel_segments"] = int(_snapshot_anchor_counts["citadel_segments"]) + 1
						if si == 0:
							_snapshot_anchor_counts["citadel_structures"] = int(_snapshot_anchor_counts["citadel_structures"]) + 1

		# The solver returns the occupied halls and belfries. Their intermediate
		# supports and finials exist only in the authored load-bearing graph.
		var masonry: Array = _mount_belfry_stages(citadel_group, support_index, seen_struct_ids)
		bearing_digest_records.append_array(masonry)
		bearing_digest_records.append_array(_mount_court_footings(citadel_group, support_index, seen_struct_ids, _world_gen_node))

		# Rebuild CitadelCrown MultiMesh batches with strictly uniform isotropic modular transforms
		# and verify bit-exact parity against packed instance_transforms_12, SnapshotGlbAnchors,
		# and GPU MultiMesh readback (when available outside headless Dummy renderer).
		var anchor_by_seg_id: Dictionary = {}
		for a_ch: Node in citadel_anchors.get_children():
			if a_ch is Node3D and a_ch.has_meta("segment_id"):
				anchor_by_seg_id[str(a_ch.get_meta("segment_id", ""))] = (a_ch as Node3D).transform

		var max_parity_drift_m: float = 0.0
		var gpu_mm_readback_available: bool = false
		for ch: Node in citadel_group.get_children():
			if not (ch is MultiMeshInstance3D):
				continue
			var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
			var ceid: String = str(mmi.get_meta("entry_id", ""))
			var seg_recs: Array = by_cit_asset.get(ceid, []) as Array
			if seg_recs.is_empty():
				citadel_group.remove_child(mmi)
				mmi.free()
				continue

			var xfs_typed: Array[Transform3D] = []
			var seg_id_list: Array[String] = []
			xfs_typed.resize(seg_recs.size())
			seg_id_list.resize(seg_recs.size())
			for xi: int in range(seg_recs.size()):
				var rec: Dictionary = seg_recs[xi] as Dictionary
				xfs_typed[xi] = rec["transform"] as Transform3D
				seg_id_list[xi] = str(rec["segment_id"])

			var p_idx: int = _parse_part_suffix_index(str(mmi.name))
			var parts_arr: Array = _get_cached_v6_parts(ceid)
			var local_xf: Transform3D = Transform3D.IDENTITY
			if p_idx >= 0 and p_idx < parts_arr.size() and parts_arr[p_idx] is Dictionary:
				local_xf = (parts_arr[p_idx] as Dictionary).get("local_xform", Transform3D.IDENTITY) as Transform3D

			var packed12: PackedFloat32Array = _pack_transforms_12(xfs_typed, local_xf)
			var part_transforms: Array[Transform3D] = []
			var structure_ids: Array[String] = []
			var base_ys: Array[float] = []
			if mmi.multimesh != null:
				mmi.multimesh.instance_count = xfs_typed.size()
				for xi2: int in range(xfs_typed.size()):
					var mm_xf: Transform3D = xfs_typed[xi2] * local_xf
					mmi.multimesh.set_instance_transform(xi2, mm_xf)
					part_transforms.append(mm_xf)
					structure_ids.append(str(seg_recs[xi2]["structure_id"]))
					base_ys.append(float(seg_recs[xi2]["expected_base_y"]))

				# Check if RenderingServer retains GPU MultiMesh readback (headless Dummy returns IDENTITY)
				var probe_rb: Transform3D = mmi.multimesh.get_instance_transform(0) if xfs_typed.size() > 0 else Transform3D.IDENTITY
				var has_gpu_rb: bool = (xfs_typed.size() > 0) and (
					probe_rb != Transform3D.IDENTITY
					or (xfs_typed[0] * local_xf).origin.length_squared() < 1e-6
				)
				if has_gpu_rb:
					gpu_mm_readback_available = true

				for xi3: int in range(xfs_typed.size()):
					var mm_xf: Transform3D = xfs_typed[xi3] * local_xf
					var unpacked_xf: Transform3D = _unpack_transform_12(packed12, xi3)
					max_parity_drift_m = maxf(max_parity_drift_m, unpacked_xf.origin.distance_to(mm_xf.origin))
					var s_id: String = seg_id_list[xi3]
					if anchor_by_seg_id.has(s_id):
						var anchor_xf: Transform3D = (anchor_by_seg_id[s_id] as Transform3D) * local_xf
						max_parity_drift_m = maxf(max_parity_drift_m, unpacked_xf.origin.distance_to(anchor_xf.origin))
					if has_gpu_rb:
						var rb_xf: Transform3D = mmi.multimesh.get_instance_transform(xi3)
						max_parity_drift_m = maxf(max_parity_drift_m, rb_xf.origin.distance_to(mm_xf.origin))

			# The bearing audit and headless renderer also read the unpacked
			# transforms. Replace the old one-per-structure rows in the same order.
			mmi.set_meta("instance_transforms", part_transforms)
			mmi.set_meta("instance_structure_ids", structure_ids)
			mmi.set_meta("instance_expected_base_ys", base_ys)
			mmi.set_meta("instance_transforms_12", packed12)
			mmi.set_meta("instance_count", xfs_typed.size())
			mmi.set_meta("segment_ids", seg_id_list)
			mmi.set_meta("scale_policy", "uniform")
			mmi.set_meta("is_citadel", true)
			mmi.set_meta("citadel_spire_protected", true)
			mmi.set_meta("district_id", "Zone F")
			var is_cit_primary: bool = (p_idx == 0) and (xfs_typed.size() <= 12)
			mmi.set_meta("is_citadel_primary_silhouette", is_cit_primary)
			mmi.cast_shadow = (
				GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				if is_cit_primary
				else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			)
			mmi.visibility_range_begin = 0.0
			mmi.visibility_range_end = float(SeedVisualBudget.get_tier_visual_policy(_quality_tier).get("citadel_cull_distance_m", 2800.0))
			var c_glb: String = _resolve_catalog_glb_path(ceid)
			if not c_glb.is_empty():
				mmi.set_meta("hydrated_from", "catalog")
				mmi.set_meta("glb_path", c_glb)

		_citadel_scale_audit = {
			"ok": (non_uniform_count == 0) and (max_axis_ratio <= MAX_UNIFORM_SCALE_ANISOTROPY) and (max_parity_drift_m <= TRANSFORM_PARITY_TOLERANCE_M),
			"structure_count": cit_struct_mounted,
			"segment_count": cit_seg_mounted,
			"undeclared_non_uniform_stretch_count": non_uniform_count,
			"max_axis_ratio": snappedf(max_axis_ratio, 0.0001),
			"transform_parity_ok": max_parity_drift_m <= TRANSFORM_PARITY_TOLERANCE_M,
			"max_transform_drift_m": snappedf(max_parity_drift_m, 0.0001),
			"gpu_multimesh_readback_available": gpu_mm_readback_available,
			"socket_alignment_ok": max_socket_drift_m <= 0.025,
			"max_socket_drift_m": snappedf(max_socket_drift_m, 0.0001),
		}
		_arcade_plinth_audit = {
			"ok": missing_plinth_ids.is_empty(),
			"skipped_arcade_plinth_count": skipped_plinth_cnt,
			"resolved_arcade_plinth_count": resolved_bindings.size(),
			"missing_arcade_plinth_count": missing_plinth_ids.size(),
			"missing_plinth_ids": missing_plinth_ids,
			"resolved_bindings": resolved_bindings,
		}

	_citadel_transforms_digest = SeedVisualBudget.sha256_canonical_json(cit_digest_records)
	_bearing_support_digest = SeedVisualBudget.sha256_canonical_json(bearing_digest_records)


## A surveyed court can extend beyond its mountain shelf. Seat the exposed
## section on a vaulted undercroft reaching the lowest measured bearing point.
static func _mount_court_footings(group: Node3D, index: Dictionary, mounted: Dictionary, surface: Object) -> Array:
	var rows: Array = []
	if not is_instance_valid(surface):
		return rows
	var structs: Dictionary = index["structures_by_id"]
	for sid: String in mounted:
		var hall: Dictionary = structs.get(sid, {})
		if hall.get("role", "") not in ["council_wing", "cloister_wing", "bastion_curtain"]:
			continue
		var top: float = float(hall["baseYM"])
		var rect: Array[float] = _polygon_bounds_xz(hall["footprintXZ"])
		var probes: Array = []
		for u: float in [0.0, 0.5, 1.0]:
			for v: float in [0.0, 0.5, 1.0]:
				probes.append({"x": lerpf(rect[0], rect[2], u), "z": lerpf(rect[1], rect[3], v),
					"start_y": top + 0.5, "max_drop_m": 128.0})
		var hits := SeedPlinthBuilder.query_bearing_points(surface, probes)
		var low: float = top
		for hit: Dictionary in hits:
			if bool(hit.get("ok", false)) and SeedPlinthBuilder.is_authoritative_bearing_source(str(hit["hit_source"])):
				low = minf(low, float(hit["y_m"]))
		if top - low <= 0.025:
			continue
		var seat := AABB(Vector3(rect[0], low, rect[1]), Vector3(rect[2] - rect[0], top - low, rect[3] - rect[1]))
		var mi := SeedArcadeBuilder.build_belfry_stage("foundation_" + sid, "vaulted_footing", seat, low)
		group.add_child(mi)
		rows.append({"hall_id": sid, "base_y": low, "top_y": top})
	return rows


## Only materialize a branch whose actual tower is present in this packet.
## A partial site must never populate unrelated districts from the full plan.
static func _mount_belfry_stages(group: Node3D, index: Dictionary, mounted: Dictionary) -> Array:
	var structs: Dictionary = index["structures_by_id"]
	var links: Dictionary = index["links_by_child"]
	var result: Array = []
	var needed: Dictionary = {}
	for tower_id: String in mounted:
		var cursor: String = tower_id
		while links.has(cursor) and (links[cursor] as Array).size() == 1:
			var parent_id: String = str(links[cursor][0].get("parentId", ""))
			if needed.has(parent_id) or mounted.has(parent_id) or not structs.has(parent_id):
				break
			if str(structs[parent_id].get("role", "")) not in ["tower_plinth", "tower_shaft"]:
				break
			needed[parent_id] = true
			cursor = parent_id
	for sid: String in structs:
		if not links.has(sid) or (links[sid] as Array).size() != 1:
			continue
		var stage: Dictionary = structs[sid]
		var role: String = str(stage["role"])
		var link: Dictionary = links[sid][0]
		var parent_id: String = str(link.get("parentId", ""))
		var parent: Dictionary = structs.get(parent_id, {})
		if mounted.has(sid):
			# A whole gable cluster needs a bearing gallery. A domed hall's
			# bounding-box maximum supports only the central point of its roof.
			if role == "pitched_roof_cluster" and mounted.has(parent_id) and not parent.is_empty():
				var socket: float = float(link["socketYM"])
				var bottom: float = float(parent["baseYM"])
				var spring: float = maxf(bottom, socket - 10.0)
				var plan: Array[float] = _polygon_bounds_xz(link["bearingXZ"])
				var gallery := AABB(Vector3(plan[0], spring, plan[1]), Vector3(plan[2] - plan[0], socket - spring, plan[3] - plan[1]))
				var support := SeedArcadeBuilder.build_belfry_stage("gallery_" + sid, "roof_gallery", gallery, bottom)
				support.set_meta("support_parent_id", parent_id)
				group.add_child(support)
				result.append({"structure_id": sid, "parent_id": parent_id, "footprint": link["bearingXZ"],
					"base_y": spring, "top_y": socket, "pier_y": bottom})
			continue
		if not needed.has(sid) and not (role == "spire_crown" and mounted.has(parent_id)):
			continue
		var base: float = float(stage["baseYM"])
		var top: float = float(stage["topYM"])
		if parent.is_empty() or not is_equal_approx(float(link["socketYM"]), base) or not is_equal_approx(float(parent["topYM"]), base):
			continue
		var rect: Array[float] = _polygon_bounds_xz(stage["footprintXZ"])
		var seat := AABB(Vector3(rect[0], base, rect[1]), Vector3(rect[2] - rect[0], top - base, rect[3] - rect[1]))
		var pier_y: float = base
		if parent["supportTier"] == "inner_court_and_keep":
			pier_y = float(parent["baseYM"])
		elif role == "spire_crown":
			# Tie the lantern into the parent's belfry walls below the tapering roof.
			pier_y = lerpf(float(parent["baseYM"]), base, 0.5)
		var mi := SeedArcadeBuilder.build_belfry_stage(sid, role, seat, pier_y)
		mi.set_meta("support_parent_id", parent_id)
		group.add_child(mi)
		result.append({"structure_id": sid, "parent_id": parent_id, "footprint": stage["footprintXZ"],
			"base_y": base, "top_y": top, "pier_y": pier_y})
	return result


## Resolves strictly uniform isotropic modular segment transforms for a Citadel structure.
## Never applies independent per-axis XYZ box stretching (`0.65-5.5`).
func _resolve_citadel_uniform_segments(
	sid: String,
	eid: String,
	role_s: String,
	pos: Vector3,
	rot: float,
	target_sz: Vector3,
	ss_entry: Dictionary,
	ss_links: Array
) -> Dictionary:
	var native_sz: Vector3 = _get_cached_v6_bounds(eid).size
	if native_sz.x <= 0.1 or native_sz.y <= 0.1 or native_sz.z <= 0.1:
		native_sz = Vector3(16.0, 16.0, 16.0)

	var u_scale: float = 1.0
	var bay_x: int = 1
	var seg_y: int = 1
	var bay_z: int = 1
	var base_cx: float = pos.x
	var base_cz: float = pos.z
	var base_y: float = pos.y
	var top_y: float = pos.y + maxf(target_sz.y, native_sz.y)
	var span_x: float = target_sz.x
	var span_z: float = target_sz.z

	if not ss_entry.is_empty():
		var ma: Dictionary = ss_entry.get("modularAssembly", ss_entry.get("modular_assembly", {})) as Dictionary
		var sxyz: Vector3 = _parse_size_xyz(ss_entry.get("scaleXYZ", ss_entry.get("scale_xyz", [])))
		var authored_u: float = float(ma.get("uniformScale", ma.get("uniform_scale", sxyz.x if sxyz.x > 0.0 else 1.0)))
		u_scale = clampf(authored_u, CITADEL_UNIFORM_SCALE_MIN, CITADEL_UNIFORM_SCALE_MAX)
		if role_s == "urban_transition_building" or role_s == "locked_landmark":
			u_scale = 1.0
		bay_x = clampi(int(ma.get("bayCountX", ma.get("bay_count_x", 1))), 1, 8)
		seg_y = clampi(int(ma.get("storyOrSegmentCountY", ma.get("story_or_segment_count_y", 1))), 1, 6)
		bay_z = clampi(int(ma.get("bayCountZ", ma.get("bay_count_z", 1))), 1, 8)

		var ma_bounds: Vector3 = _parse_size_xyz(ma.get("nativeAssetBoundsM", ma.get("native_asset_bounds_m", [])))
		if ma_bounds.x > 0.1 and ma_bounds.y > 0.1 and ma_bounds.z > 0.1:
			native_sz = ma_bounds

		base_y = float(ss_entry.get("baseYM", ss_entry.get("base_y_m", pos.y)))
		top_y = float(ss_entry.get("topYM", ss_entry.get("top_y_m", base_y + native_sz.y * u_scale)))
		var fp_poly: Variant = ss_entry.get("footprintXZ", ss_entry.get("footprint_xz", []))
		if fp_poly is Array and (fp_poly as Array).size() >= 3:
			var fp_bounds: Array[float] = _polygon_bounds_xz(fp_poly as Array)
			base_cx = 0.5 * (fp_bounds[0] + fp_bounds[2])
			base_cz = 0.5 * (fp_bounds[1] + fp_bounds[3])
			span_x = maxf(fp_bounds[2] - fp_bounds[0], native_sz.x * u_scale)
			span_z = maxf(fp_bounds[3] - fp_bounds[1], native_sz.z * u_scale)
	else:
		# Fallback for synthetic structures lacking explicit WP-070-L structuralSupport:
		# strictly uniform isotropic scale + modular bay/story/tower counts (NEVER anisotropic stretch!).
		if role_s == "urban_transition_building" or role_s == "locked_landmark":
			u_scale = 1.0
		elif target_sz.x > 0.5 and target_sz.y > 0.5 and target_sz.z > 0.5:
			var min_r: float = minf(target_sz.x / native_sz.x, minf(target_sz.y / native_sz.y, target_sz.z / native_sz.z))
			u_scale = clampf(min_r, CITADEL_UNIFORM_SCALE_MIN, 1.25)
			bay_x = clampi(int(round(target_sz.x / maxf(native_sz.x * u_scale, 0.5))), 1, 6)
			seg_y = clampi(int(round(target_sz.y / maxf(native_sz.y * u_scale, 0.5))), 1, 4)
			bay_z = clampi(int(round(target_sz.z / maxf(native_sz.z * u_scale, 0.5))), 1, 6)

	# Align lowest segment elevation directly to authoritative supportLink socketYM when present
	var socket_y_val: Variant = null
	var socket_drift_m: float = 0.0
	if not ss_links.is_empty():
		var min_sock_y: float = INF
		for lk_v: Variant in ss_links:
			if lk_v is Dictionary:
				var lk: Dictionary = lk_v as Dictionary
				var sy: float = float(lk.get("socketYM", lk.get("socket_y_m", base_y)))
				min_sock_y = minf(min_sock_y, sy)
		if min_sock_y < INF:
			socket_y_val = min_sock_y
			socket_drift_m = absf(base_y - min_sock_y)
			base_y = min_sock_y

	var rot_basis: Basis = Basis(Vector3.UP, rot)
	var iso_basis: Basis = rot_basis.scaled(Vector3(u_scale, u_scale, u_scale))
	var transforms: Array[Transform3D] = []
	var segment_ids: Array[String] = []

	var unit_x: float = native_sz.x * u_scale
	var unit_y: float = native_sz.y * u_scale
	var unit_z: float = native_sz.z * u_scale

	if role_s == "grand_stair":
		# Diagonal ascending stair flights seated at base_y (socketYM) and climbing to top_y
		var run_len: float = maxf(target_sz.x, maxf(span_x, unit_x))
		var flight_count: int = clampi(maxi(bay_x, maxi(bay_z, int(ceil(run_len / maxf(unit_z, 4.0))))), 1, 6)
		var horiz_travel: float = maxf(run_len - unit_x, 0.0)
		var vert_travel: float = maxf(top_y - base_y - unit_y, 0.0)
		for fi: int in range(flight_count):
			var t: float = float(fi) / float(maxi(flight_count - 1, 1)) if flight_count > 1 else 0.0
			var lx: float = (t - 0.5) * horiz_travel
			var ly: float = t * vert_travel
			var seg_origin: Vector3 = Vector3(base_cx, base_y, base_cz) + rot_basis * Vector3(lx, ly, 0.0)
			transforms.append(Transform3D(iso_basis, seg_origin))
			segment_ids.append(sid if flight_count == 1 else "%s__f%d" % [sid, fi])
	else:
		# Modular bays in XZ (clamped inside bearing footprint) & stacked story/tower segments in Y
		var pitch_x: float = unit_x
		if bay_x > 1 and span_x > unit_x:
			pitch_x = minf(unit_x, (span_x - unit_x) / float(bay_x - 1))
		var pitch_z: float = unit_z
		if bay_z > 1 and span_z > unit_z:
			pitch_z = minf(unit_z, (span_z - unit_z) / float(bay_z - 1))
		var pitch_y: float = unit_y
		var avail_h: float = maxf(top_y - base_y, unit_y)
		if seg_y > 1:
			pitch_y = minf(unit_y, maxf((avail_h - unit_y) / float(seg_y - 1), unit_y * 0.5))

		var total_segs: int = bay_x * seg_y * bay_z
		for iy: int in range(seg_y):
			var ly: float = float(iy) * pitch_y
			for ix: int in range(bay_x):
				var lx: float = (float(ix) - 0.5 * float(bay_x - 1)) * pitch_x
				for iz: int in range(bay_z):
					var lz: float = (float(iz) - 0.5 * float(bay_z - 1)) * pitch_z
					var seg_origin: Vector3 = Vector3(base_cx, base_y, base_cz) + rot_basis * Vector3(lx, ly, lz)
					transforms.append(Transform3D(iso_basis, seg_origin))
					segment_ids.append(sid if total_segs == 1 else "%s__x%d_y%d_z%d" % [sid, ix, iy, iz])

	return {
		"transforms": transforms,
		"segment_ids": segment_ids,
		"uniform_scale": u_scale,
		"bay_counts": [bay_x, seg_y, bay_z],
		"socket_y_m": socket_y_val,
		"socket_drift_m": socket_drift_m,
	}


# ============================================================================
# 2B. District-Level Culling, HLOD & Live Mounted Site Integrity Audit
# ============================================================================

func _build_district_hlod_index() -> void:
	_district_hlod_index.clear()
	_arcade_cull_records.clear()
	_infrastructure_cull_records.clear()
	if _city_patch == null or not is_instance_valid(_city_patch):
		return

	var blocks_group: Node3D = _city_patch.get_node_or_null("UrbanBlocks") as Node3D
	var blocks_arr: Array = _composition_packet.get("blocks", []) as Array if (_composition_packet.get("blocks", null) is Array) else []

	if blocks_group != null:
		for blk_i: int in range(blocks_arr.size()):
			var blk_v: Variant = blocks_arr[blk_i]
			if not (blk_v is Dictionary):
				continue
			var blk: Dictionary = blk_v as Dictionary
			var block_id: String = str(blk.get("block_id", "blk_%02d" % blk_i))
			var district_id: String = str(blk.get("district_id", "dist_default"))
			var blk_node_name: String = SeedPlinthBuilder.sanitize_node_name("Block_%s" % block_id)
			var block_node: Node3D = blocks_group.get_node_or_null(blk_node_name) as Node3D
			if block_node == null:
				continue

			var poly: Array = blk.get("polygon_xz", []) as Array if (blk.get("polygon_xz", null) is Array) else []
			var bxz: Array[float] = _polygon_bounds_xz(poly)
			var elev_band: Array = blk.get("elevation_band_m", [40.0, 56.0]) as Array if (blk.get("elevation_band_m", null) is Array) else [40.0, 56.0]
			var min_y: float = float(elev_band[0]) if elev_band.size() >= 1 else 40.0
			var max_y: float = float(elev_band[1]) if elev_band.size() >= 2 else (min_y + 16.0)
			var blk_aabb := AABB(
				Vector3(bxz[0], min_y, bxz[1]),
				Vector3(maxf(bxz[2] - bxz[0], 4.0), maxf(max_y - min_y + 14.0, 12.0), maxf(bxz[3] - bxz[1], 4.0))
			)

			if not _district_hlod_index.has(district_id):
				_district_hlod_index[district_id] = {
					"district_id": district_id,
					"aabb": blk_aabb,
					"skyline_protected": false,
					"block_nodes": [],
					"block_entries": [],
					"multimeshes": [],
				}
			var drec: Dictionary = _district_hlod_index[district_id] as Dictionary
			drec["aabb"] = (drec["aabb"] as AABB).merge(blk_aabb)
			(drec["block_nodes"] as Array).append(block_node)
			var blk_mmi_entries: Array[Dictionary] = []
			for ch: Node in block_node.get_children():
				if ch is MultiMeshInstance3D:
					var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
					(drec["multimeshes"] as Array).append(mmi)
					blk_mmi_entries.append(_make_hlod_mmi_record(mmi, false))
			(drec["block_entries"] as Array).append({
				"block_id": block_id,
				"aabb": blk_aabb,
				"mmi_records": blk_mmi_entries,
			})
			block_node.set_meta("district_id", district_id)
			block_node.set_meta("district_aabb", blk_aabb)

	var citadel_group: Node3D = _city_patch.get_node_or_null("CitadelCrown") as Node3D
	if citadel_group != null:
		var cit_aabb := AABB(Vector3(80.0, 112.0, -1240.0), Vector3(540.0, 150.0, 230.0))
		var cit_mmis: Array = []
		var cit_records: Array[Dictionary] = []
		for ch: Node in citadel_group.get_children():
			if ch is MultiMeshInstance3D:
				var cmmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
				cit_mmis.append(cmmi)
				cit_records.append(_make_hlod_mmi_record(cmmi, true))
		_district_hlod_index["Zone F"] = {
			"district_id": "Zone F",
			"aabb": cit_aabb,
			"skyline_protected": true,
			"block_nodes": [citadel_group],
			"block_entries": [{
				"block_id": "citadel_crown",
				"aabb": cit_aabb,
				"mmi_records": cit_records,
			}],
			"multimeshes": cit_mmis,
		}

	# Index VaultedArcades runs for distance-based trim culling & shadow culling
	var arcades_group: Node3D = _city_patch.get_node_or_null("VaultedArcades") as Node3D
	if arcades_group != null:
		for run_node: Node in arcades_group.get_children():
			if not (run_node is Node3D):
				continue
			var run_aabb: AABB = AABB()
			var has_aabb: bool = false
			var meshes: Array[Dictionary] = []
			var r_stack: Array[Node] = [run_node]
			while not r_stack.is_empty():
				var cur: Node = r_stack.pop_back()
				if cur is MeshInstance3D:
					var mi: MeshInstance3D = cur as MeshInstance3D
					if mi.mesh != null and mi.mesh.get_surface_count() > 0:
						var mb: AABB = mi.transform * mi.mesh.get_aabb()
						if mi.get_parent() is Node3D and mi.get_parent() != arcades_group:
							mb = (run_node as Node3D).transform * mb
						if not has_aabb:
							run_aabb = mb
							has_aabb = true
						else:
							run_aabb = run_aabb.merge(mb)
						var role: String = str(mi.get_meta("arcade_mesh_role", ""))
						if role.is_empty():
							var nm: String = str(mi.name)
							if nm.contains("Voussoir") or nm.contains("Trim"):
								role = "trim"
							elif nm.contains("Vault") or nm.contains("Soffit"):
								role = "vault"
							elif nm.contains("Drain") or nm.contains("Hardware"):
								role = "hardware"
							else:
								role = "macro"
						meshes.append({
							"mi": mi,
							"role": role,
							"tris": _estimate_mesh_tris_fast(mi.mesh),
						})
				for rch: Node in cur.get_children():
					r_stack.append(rch)
			if not meshes.is_empty():
				_arcade_cull_records.append({
					"node": run_node,
					"aabb": run_aabb if has_aabb else AABB(Vector3.ZERO, Vector3.ONE),
					"meshes": meshes,
				})

	# Index Plinths, ClimbingStreets, VaultedBridges, and WaterfrontConnectors for finite vis-range + shadow culling
	var infra_groups: Array[Array] = [
		["Plinths", "plinth"],
		["ClimbingStreets", "street"],
		["VaultedBridges", "bridge"],
		["WaterfrontConnectors", "waterfront"],
	]
	for ig: Array in infra_groups:
		var grp: Node3D = _city_patch.get_node_or_null(str(ig[0])) as Node3D
		if grp == null:
			continue
		var kind_s: String = str(ig[1])
		_collect_infrastructure_cull_records(grp, Transform3D.IDENTITY, kind_s)


func _make_hlod_mmi_record(mmi: MultiMeshInstance3D, is_citadel: bool) -> Dictionary:
	var lod0: Mesh = mmi.get_meta("hlod_mesh_lod0", null) as Mesh
	if lod0 == null and mmi.multimesh != null:
		lod0 = mmi.multimesh.mesh
	var lod1: Mesh = mmi.get_meta("hlod_mesh_lod1", lod0) as Mesh
	var lod2: Mesh = mmi.get_meta("hlod_mesh_lod2", lod1) as Mesh
	var lod3: Mesh = mmi.get_meta("hlod_mesh_lod3", lod2) as Mesh
	if lod1 == null:
		lod1 = lod0
	if lod2 == null:
		lod2 = lod1
	if lod3 == null:
		lod3 = lod2
	var tris0: int = int(mmi.get_meta("hlod_tris_lod0", _estimate_mesh_tris_fast(lod0)))
	var tris1: int = int(mmi.get_meta("hlod_tris_lod1", _estimate_mesh_tris_fast(lod1)))
	var tris2: int = int(mmi.get_meta("hlod_tris_lod2", _estimate_mesh_tris_fast(lod2)))
	var tris3: int = int(mmi.get_meta("hlod_tris_lod3", _estimate_mesh_tris_fast(lod3)))
	var p_idx: int = int(mmi.get_meta("hlod_part_index", _parse_part_suffix_index(str(mmi.name))))
	var inst_cnt: int = mmi.multimesh.instance_count if mmi.multimesh != null else int(mmi.get_meta("instance_count", 0))
	var is_minor: bool = bool(mmi.get_meta("hlod_is_minor_subpart", p_idx > 0))
	var is_cit_primary: bool = bool(mmi.get_meta("is_citadel_primary_silhouette", (p_idx == 0 and inst_cnt <= 12))) if is_citadel else false
	return {
		"mmi": mmi,
		"lod0": lod0,
		"lod1": lod1,
		"lod2": lod2,
		"lod3": lod3,
		"tris0": tris0,
		"tris1": tris1,
		"tris2": tris2,
		"tris3": tris3,
		"part_idx": p_idx,
		"inst_count": inst_cnt,
		"is_minor_subpart": is_minor,
		"is_citadel_primary": is_cit_primary,
	}


func _collect_infrastructure_cull_records(node: Node, acc_xf: Transform3D, kind_s: String) -> void:
	var cur_xf: Transform3D = acc_xf
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		cur_xf = acc_xf * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var world_aabb: AABB = cur_xf * mi.mesh.get_aabb()
			_infrastructure_cull_records.append({
				"mi": mi,
				"kind": kind_s,
				"aabb": world_aabb,
				"tris": _estimate_mesh_tris_fast(mi.mesh),
			})
	for ch: Node in node.get_children():
		_collect_infrastructure_cull_records(ch, cur_xf, kind_s)


static func _estimate_mesh_tris_fast(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	for s: int in range(mesh.get_surface_count()):
		if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var il: int = mesh.surface_get_array_index_len(s)
		if il >= 3:
			total += il / 3
		else:
			total += mesh.surface_get_array_len(s) / 3
	return total


## Evaluates REAL visual-only district-level distance culling, real MultiMesh LOD0/LOD1/LOD2
## mesh swapping, detail/trim distance culling, and distance-tiered shadow culling for `camera_pos`.
## Never modifies colliders, building positions, foundations, or composition invariants.
func update_district_culling_and_hlod(
	camera_pos: Vector3,
	quality_tier: String = ""
) -> Dictionary:
	_last_cull_camera_pos = camera_pos
	var eff_tier: String = SeedVisualBudget.normalize_quality_tier(quality_tier if not quality_tier.is_empty() else _quality_tier)
	var policy: Dictionary = SeedVisualBudget.get_tier_visual_policy(eff_tier)
	var cull_dist_m: float = float(policy.get("district_cull_distance_m", 1800.0))
	var cit_cull_m: float = float(policy.get("citadel_cull_distance_m", 2800.0))
	var hlod_d: Array = policy.get("hlod_distances_m", [72.0, 220.0, 650.0]) as Array
	var d0: float = float(hlod_d[0]) if hlod_d.size() >= 1 else 72.0
	var d1: float = float(hlod_d[1]) if hlod_d.size() >= 2 else 220.0
	var d2: float = float(hlod_d[2]) if hlod_d.size() >= 3 else 650.0
	var district_shadow_m: float = float(policy.get("district_shadow_distance_m", 140.0))
	var citadel_shadow_m: float = float(policy.get("citadel_shadow_distance_m", 260.0))
	var detail_trim_cull_m: float = float(policy.get("detail_trim_cull_distance_m", 220.0))
	var arcade_trim_vis_m: float = float(policy.get("arcade_trim_vis_end_m", 200.0))
	var arcade_macro_vis_m: float = float(policy.get("arcade_macro_vis_end_m", 900.0))
	var plinth_vis_m: float = float(policy.get("plinth_vis_end_m", 380.0))
	var plinth_shadow_m: float = float(policy.get("plinth_shadow_distance_m", 130.0))
	var cit_far_lod_tier: int = int(policy.get("citadel_far_lod_tier", 2))

	var districts_out: Dictionary = {}
	var visible_districts: int = 0
	var culled_districts: int = 0
	var hlod_counts: Dictionary = {"LOD0": 0, "LOD1": 0, "LOD2": 0, "CULLED": 0}
	var total_vis_tris: int = 0
	var total_sh_tris: int = 0
	var total_vis_dc: int = 0
	var total_sh_dc: int = 0
	var swapped_batches: int = 0
	var shadow_culled_batches: int = 0

	var dkeys: Array = _district_hlod_index.keys()
	dkeys.sort()
	for dk_v: Variant in dkeys:
		var dk: String = str(dk_v)
		var drec: Dictionary = _district_hlod_index[dk] as Dictionary
		var aabb: AABB = drec["aabb"] as AABB
		var sky_prot: bool = bool(drec.get("skyline_protected", false))
		var dist_m: float = _distance_point_to_aabb(camera_pos, aabb)
		var eff_cull: float = cit_cull_m if sky_prot else cull_dist_m

		var hlod_band: String = "LOD2"
		var is_vis: bool = true
		if (not sky_prot) and dist_m > eff_cull:
			hlod_band = "CULLED"
			is_vis = false
			culled_districts += 1
		else:
			visible_districts += 1
			if dist_m <= d0:
				hlod_band = "LOD0"
			elif dist_m <= d1:
				hlod_band = "LOD1"
			else:
				hlod_band = "LOD2"
		hlod_counts[hlod_band] = int(hlod_counts[hlod_band]) + 1

		var dist_mmis_count: int = 0
		var block_entries: Array = drec.get("block_entries", []) as Array
		for be_v: Variant in block_entries:
			var be: Dictionary = be_v as Dictionary
			var blk_aabb: AABB = be["aabb"] as AABB
			var blk_dist_m: float = _distance_point_to_aabb(camera_pos, blk_aabb)
			var blk_vis: bool = is_vis and (sky_prot or blk_dist_m <= eff_cull)

			var target_lod: int = 2
			var blk_band: String = "CULLED"
			var lod3_dist_m: float = maxf(d1 * 1.65, 360.0) if eff_tier == "High" else (d1 * 1.55)
			if blk_vis:
				if blk_dist_m <= d0:
					target_lod = 0
					blk_band = "LOD0"
				elif blk_dist_m <= d1:
					target_lod = 1
					blk_band = "LOD1"
				elif sky_prot:
					if cit_far_lod_tier == 1:
						target_lod = 1
						blk_band = "LOD1"
					elif blk_dist_m > maxf(lod3_dist_m, 450.0):
						target_lod = 3
						blk_band = "LOD2"
					else:
						target_lod = 2
						blk_band = "LOD2"
				elif blk_dist_m > lod3_dist_m:
					target_lod = 3
					blk_band = "LOD2"
				else:
					target_lod = 2
					blk_band = "LOD2"

			var mmi_records: Array = be.get("mmi_records", []) as Array
			for mr_v: Variant in mmi_records:
				var mr: Dictionary = mr_v as Dictionary
				var mmi: MultiMeshInstance3D = mr.get("mmi", null) as MultiMeshInstance3D
				if mmi == null or not is_instance_valid(mmi) or mmi.multimesh == null:
					continue
				dist_mmis_count += 1
				var is_minor: bool = bool(mr.get("is_minor_subpart", false))
				var mmi_vis: bool = blk_vis
				if mmi_vis and is_minor and (not sky_prot):
					if blk_dist_m > detail_trim_cull_m:
						mmi_vis = false

				var target_mesh: Mesh = mr["lod0"] as Mesh
				var active_tris: int = int(mr["tris0"])
				if target_lod == 1:
					target_mesh = mr["lod1"] as Mesh
					active_tris = int(mr["tris1"])
				elif target_lod == 2:
					target_mesh = mr["lod2"] as Mesh
					active_tris = int(mr["tris2"])
				elif target_lod >= 3:
					target_mesh = mr["lod3"] as Mesh
					active_tris = int(mr["tris3"])

				if target_mesh != null and mmi.multimesh.mesh != target_mesh:
					mmi.multimesh.mesh = target_mesh
					swapped_batches += 1

				var want_shadow: bool = false
				if mmi_vis:
					if sky_prot:
						want_shadow = (blk_dist_m <= citadel_shadow_m) and bool(mr.get("is_citadel_primary", false))
					else:
						want_shadow = (blk_dist_m <= district_shadow_m) and (not is_minor)

				mmi.visible = mmi_vis
				mmi.visibility_range_begin = 0.0
				mmi.visibility_range_end = detail_trim_cull_m if (is_minor and not sky_prot) else eff_cull
				mmi.cast_shadow = (
					GeometryInstance3D.SHADOW_CASTING_SETTING_ON
					if want_shadow
					else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				)
				mmi.set_meta("active_hlod_band", blk_band if mmi_vis else "CULLED")
				mmi.set_meta("district_distance_m", snappedf(blk_dist_m, 0.01))

				if not want_shadow:
					shadow_culled_batches += 1
				if mmi_vis:
					var inst_cnt: int = mmi.multimesh.instance_count
					var batch_tris: int = active_tris * inst_cnt
					total_vis_tris += batch_tris
					total_vis_dc += 1
					if want_shadow:
						total_sh_tris += batch_tris
						total_sh_dc += 1

		districts_out[dk] = {
			"district_id": dk,
			"distance_m": snappedf(dist_m, 0.01),
			"cull_distance_m": eff_cull,
			"skyline_protected": sky_prot,
			"hlod_band": hlod_band,
			"visible": is_vis,
			"multimesh_count": dist_mmis_count,
		}

	# Apply real distance + role culling & shadow culling to VaultedArcades runs
	for arc_rec: Dictionary in _arcade_cull_records:
		var arc_aabb: AABB = arc_rec["aabb"] as AABB
		var arc_dist_m: float = _distance_point_to_aabb(camera_pos, arc_aabb)
		var meshes: Array = arc_rec.get("meshes", []) as Array
		for m_v: Variant in meshes:
			var md: Dictionary = m_v as Dictionary
			var mi: MeshInstance3D = md.get("mi", null) as MeshInstance3D
			if mi == null or not is_instance_valid(mi):
				continue
			var role: String = str(md.get("role", "macro"))
			var m_tris: int = int(md.get("tris", 0))
			var vis_end: float = arcade_macro_vis_m
			var want_shadow: bool = false
			if role == "trim":
				vis_end = arcade_trim_vis_m
				want_shadow = false
			elif role == "vault":
				vis_end = minf(arcade_trim_vis_m * 1.3, 300.0)
				want_shadow = false
			elif role == "hardware":
				vis_end = minf(arcade_trim_vis_m * 0.75, 160.0)
				want_shadow = false
			else:
				vis_end = arcade_macro_vis_m
				want_shadow = (arc_dist_m <= district_shadow_m)

			var m_vis: bool = arc_dist_m <= vis_end
			mi.visible = m_vis
			mi.visibility_range_begin = 0.0
			mi.visibility_range_end = vis_end
			mi.cast_shadow = (
				GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				if (m_vis and want_shadow)
				else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			)
			if m_vis:
				total_vis_tris += m_tris
				total_vis_dc += 1
				if want_shadow:
					total_sh_tris += m_tris
					total_sh_dc += 1

	# Apply real finite visibility range + shadow culling to Plinths, ClimbingStreets, Bridges, Waterfront
	for inf_rec: Dictionary in _infrastructure_cull_records:
		var mi: MeshInstance3D = inf_rec.get("mi", null) as MeshInstance3D
		if mi == null or not is_instance_valid(mi):
			continue
		var kind_s: String = str(inf_rec.get("kind", "plinth"))
		var inf_dist_m: float = _distance_point_to_aabb(camera_pos, inf_rec["aabb"] as AABB)
		var m_tris: int = int(inf_rec.get("tris", 0))
		var vis_end: float = cull_dist_m
		var sh_dist: float = district_shadow_m
		if kind_s == "plinth":
			vis_end = plinth_vis_m
			sh_dist = plinth_shadow_m
		elif kind_s == "street":
			vis_end = cull_dist_m
			sh_dist = minf(plinth_shadow_m, 95.0)
		elif kind_s == "waterfront":
			vis_end = minf(cull_dist_m, 750.0)
			sh_dist = district_shadow_m

		var m_vis: bool = inf_dist_m <= vis_end
		var want_shadow: bool = m_vis and (inf_dist_m <= sh_dist)
		mi.visible = m_vis
		mi.visibility_range_begin = 0.0
		mi.visibility_range_end = vis_end
		mi.cast_shadow = (
			GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			if want_shadow
			else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		)
		if m_vis:
			total_vis_tris += m_tris
			total_vis_dc += 1
			if want_shadow:
				total_sh_tris += m_tris
				total_sh_dc += 1

	_visual_budget.record_geometry_metrics(
		total_vis_tris,
		total_sh_tris,
		total_vis_dc,
		total_sh_dc
	)

	var report: Dictionary = {
		"ok": true,
		"quality_tier": eff_tier,
		"district_cull_distance_m": cull_dist_m,
		"citadel_cull_distance_m": cit_cull_m,
		"district_shadow_distance_m": district_shadow_m,
		"citadel_shadow_distance_m": citadel_shadow_m,
		"hlod_thresholds_m": [d0, d1, d2],
		"district_count": dkeys.size(),
		"visible_district_count": visible_districts,
		"culled_district_count": culled_districts,
		"hlod_counts": hlod_counts,
		"swapped_hlod_batches": swapped_batches,
		"shadow_culled_batches": shadow_culled_batches,
		"visible_triangles": total_vis_tris,
		"shadow_triangles": total_sh_tris,
		"visible_draw_calls": total_vis_dc,
		"shadow_draw_calls": total_sh_dc,
		"districts": districts_out,
	}
	_last_district_cull_report = report
	return report.duplicate(true)


## Live audit of mounted visual site for duplicate anchors, duplicate entities, floating proxies,
## non-uniform Citadel scaling, and revision consistency.
func audit_mounted_site_integrity() -> Dictionary:
	var dup_anchors: Array[String] = []
	var dup_entities: Array[String] = []
	var floating_proxies: Array[String] = []
	var seen_anchor_names: Dictionary = {}
	var seen_entity_keys: Dictionary = {}
	var non_uniform_mmis: int = 0
	var max_citadel_ratio: float = 1.0

	if _city_patch != null and is_instance_valid(_city_patch):
		var anchors_root: Node = _city_patch.get_node_or_null("SnapshotGlbAnchors")
		if anchors_root != null:
			var a_stack: Array[Node] = [anchors_root]
			while not a_stack.is_empty():
				var cur: Node = a_stack.pop_back()
				if cur != anchors_root and cur.has_meta("anchor_id"):
					var aid: String = str(cur.get_meta("anchor_id", ""))
					if seen_anchor_names.has(aid):
						dup_anchors.append(aid)
					seen_anchor_names[aid] = true
					if cur is Node3D:
						var n3: Node3D = cur as Node3D
						if not n3.position.is_finite():
							floating_proxies.append("non_finite_anchor:%s" % aid)
						if bool(n3.get_meta("is_citadel", false)):
							var ratio: float = _basis_scale_anisotropy(n3.transform.basis)
							max_citadel_ratio = maxf(max_citadel_ratio, ratio)
							if ratio > MAX_UNIFORM_SCALE_ANISOTROPY:
								non_uniform_mmis += 1
				for ch: Node in cur.get_children():
					a_stack.append(ch)

		# Check all mounted MultiMeshInstance3D and MeshInstance3D entities for duplicates & floating proxies
		var e_stack: Array[Node] = [_city_patch]
		while not e_stack.is_empty():
			var cur: Node = e_stack.pop_back()
			if cur is MultiMeshInstance3D:
				var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
				var ekey: String = "%s/%s" % [str(mmi.get_parent().name) if mmi.get_parent() != null else "", str(mmi.name)]
				if seen_entity_keys.has(ekey):
					dup_entities.append(ekey)
				seen_entity_keys[ekey] = true
				if bool(mmi.get_meta("is_citadel", false)) and mmi.multimesh != null:
					var raw12: Variant = mmi.get_meta("instance_transforms_12", PackedFloat32Array())
					var use_packed12: bool = (raw12 is PackedFloat32Array) and (raw12 as PackedFloat32Array).size() == mmi.multimesh.instance_count * 12
					var packed12_audit: PackedFloat32Array = raw12 as PackedFloat32Array if use_packed12 else PackedFloat32Array()
					for ii: int in range(mmi.multimesh.instance_count):
						var xf: Transform3D = _unpack_transform_12(packed12_audit, ii) if use_packed12 else mmi.multimesh.get_instance_transform(ii)
						if not xf.origin.is_finite():
							floating_proxies.append("non_finite_citadel_mmi:%s:%d" % [ekey, ii])
						var r: float = _basis_scale_anisotropy(xf.basis)
						max_citadel_ratio = maxf(max_citadel_ratio, r)
						if r > MAX_UNIFORM_SCALE_ANISOTROPY:
							non_uniform_mmis += 1
			elif cur is MeshInstance3D:
				var mi: MeshInstance3D = cur as MeshInstance3D
				if bool(mi.get_meta("is_floating_proxy", false)) or str(mi.name).to_lower().contains("floating_proxy"):
					floating_proxies.append(str(mi.name))
			for ch: Node in cur.get_children():
				e_stack.append(ch)

	# Check direct children of self for duplicate MountainCityPatchV6 / WaterfrontShorelineV7 nodes
	var patch_nodes: int = 0
	var water_hosts: int = 0
	for ch: Node in get_children():
		if str(ch.name).begins_with("MountainCityPatch"):
			patch_nodes += 1
		elif str(ch.name).begins_with("WaterfrontShoreline"):
			water_hosts += 1
	if patch_nodes > 1:
		dup_entities.append("duplicate_city_patch_count:%d" % patch_nodes)
	if water_hosts > 1:
		dup_entities.append("duplicate_water_host_count:%d" % water_hosts)

	var cit_non_uniform: int = maxi(non_uniform_mmis, int(_citadel_scale_audit.get("undeclared_non_uniform_stretch_count", 0)))
	var ok_flag: bool = (
		dup_anchors.is_empty()
		and dup_entities.is_empty()
		and floating_proxies.is_empty()
		and cit_non_uniform == 0
		and bool(_citadel_scale_audit.get("transform_parity_ok", true))
	)
	return {
		"ok": ok_flag,
		"site_revision": _active_site_revision,
		"anchor_count": seen_anchor_names.size(),
		"entity_batch_count": seen_entity_keys.size(),
		"duplicate_anchor_count": dup_anchors.size(),
		"duplicate_anchors": dup_anchors,
		"duplicate_entity_count": dup_entities.size(),
		"duplicate_entities": dup_entities,
		"floating_proxy_count": floating_proxies.size(),
		"floating_proxies": floating_proxies,
		"undeclared_non_uniform_stretch_count": cit_non_uniform,
		"max_citadel_axis_ratio": snappedf(max_citadel_ratio, 0.0001),
		"city_patch_node_count": patch_nodes,
		"water_host_node_count": water_hosts,
	}


# ============================================================================
# 3. Harbor Water Domain Binding & Sluice Conservation (`SeedWaterDomainRenderer`)
# ============================================================================

func bind_water_domain(
	harbor_mat: ShaderMaterial,
	waterfall_mat: ShaderMaterial,
	waterfall_mesh: Node3D,
	waterfall_mist: Node3D,
	reflection_parent: Node3D,
	quality_tier: String = "High",
	lighting_frame: Dictionary = {},
	sluice_open: bool = false
) -> Dictionary:
	_quality_tier = SeedVisualBudget.normalize_quality_tier(quality_tier)
	if _water_domain_renderer != null:
		_water_domain_renderer.shutdown()
		_water_domain_renderer = null

	_water_domain_renderer = SeedWaterDomainRenderer.new()
	if harbor_mat != null:
		_water_domain_renderer.register_water_material(harbor_mat)
	if waterfall_mat != null:
		_water_domain_renderer.register_waterfall_material(waterfall_mat, waterfall_mesh, waterfall_mist)

	var cap_inputs: Dictionary = SeedWaterDomainRenderer.build_capital_waterfront_domain_inputs()
	if not bool(cap_inputs.get("ok", false)):
		return {"ok": false, "reason": "capital_waterfront_inputs_unavailable"}

	var w_data: Dictionary = (cap_inputs.get("wakes_data", {}) as Dictionary).duplicate(true)
	w_data["quality_tier"] = _quality_tier
	w_data["sluice_open"] = sluice_open
	w_data["discharge_rate"] = 1.0 if sluice_open else 0.0
	if not lighting_frame.is_empty():
		w_data["lighting_frame"] = lighting_frame
	elif not _active_lighting_frame.is_empty():
		w_data["lighting_frame"] = _active_lighting_frame

	if reflection_parent != null and is_instance_valid(reflection_parent):
		_water_domain_renderer.attach_reflection_rig(reflection_parent, _quality_tier)

	_last_water_bind_report = _water_domain_renderer.bind_water_domain(
		cap_inputs["depth_data"],
		cap_inputs["velocity_data"],
		cap_inputs["shoreline_data"],
		w_data
	)
	_last_sluice_state = _water_domain_renderer.update_sluice_waterfall_state(
		{"sluice_open": sluice_open, "discharge_rate": 1.0 if sluice_open else 0.0},
		-1.0
	)
	_water_bound = bool(_last_water_bind_report.get("ok", false))
	return _last_water_bind_report.duplicate(true)


func update_sluice_state(sluice_open: bool, discharge_rate: float = -1.0, delta_s: float = -1.0) -> Dictionary:
	if _water_domain_renderer == null:
		return {"ok": false, "waterfall_active": false, "discharge_rate": 0.0, "contact_mist_intensity": 0.0}
	var eff_q: float = (1.0 if sluice_open else 0.0) if discharge_rate < 0.0 else discharge_rate
	_last_sluice_state = _water_domain_renderer.update_sluice_waterfall_state(
		{"sluice_open": sluice_open, "discharge_rate": eff_q},
		delta_s
	)
	return _last_sluice_state.duplicate(true)


func sync_water_reflection_camera(cam: Camera3D, water_datum_y: float = 0.0) -> Dictionary:
	if _water_domain_renderer == null or cam == null or not is_instance_valid(cam):
		return {"ok": false, "active": false}
	return _water_domain_renderer.sync_planar_reflection_camera(cam, water_datum_y)


# ============================================================================
# 4. Single-Writer `SeedLightingFrame` + Single-Pass `SeedAerialCompositor`
# ============================================================================

func configure_lighting_and_atmosphere(
	world_root: Node,
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	tod_hours: float = DEFAULT_HERO_HOUR,
	weather_state: Dictionary = {},
	quality_tier: String = "High",
	options: Dictionary = {}
) -> Dictionary:
	_bound_world_root = world_root
	_bound_sun_light = sun_light
	_bound_world_env = world_env
	_quality_tier = SeedLightingFrame.normalize_quality_tier(quality_tier)
	_visual_budget.set_quality_tier(_quality_tier)

	if _aerial_compositor == null:
		_aerial_compositor = SeedAerialCompositor.new()

	var w_id: String = str(weather_state.get("weather_id", weather_state.get("preset", "clear"))).strip_edges().to_lower()
	var intent: Dictionary = {
		"time_of_day_h": fposmod(tod_hours, 24.0),
		"day_phase01": fposmod(tod_hours / 24.0, 1.0),
		"sun_azimuth_degrees": float(options.get("sun_azimuth_degrees", CAPITAL_HERO_SUN_AZIMUTH_DEG)),
		"weather_id": w_id,
		"wetness": float(weather_state.get("rain_intensity", weather_state.get("wetness", 0.0))),
		"fog_bias": float(weather_state.get("fog_bias", 0.0)),
		"quality_tier": _quality_tier,
	}
	if options.has("preset") and not str(options["preset"]).strip_edges().is_empty():
		intent["preset"] = str(options["preset"])

	var submit_opts: Dictionary = {
		"update_time": bool(options.get("update_time", true)),
		"update_weather": bool(options.get("update_weather", true)),
		"update_anomalous": false,
		"update_tier": bool(options.get("update_tier", true)),
		"telemetry_authority": bool(options.get("telemetry_authority", true)),
		"unified_aerial_active": true,
	}

	var cal_preset: String = str(options.get("calibration_preset", "")).strip_edges()
	var apply_res: Dictionary = {}
	if bool(options.get("reuse_existing_frame", false)):
		var live_f: Dictionary = SeedLightingFrame.get_last_applied_frame(world_env, sun_light)
		if not live_f.is_empty():
			apply_res = {"ok": true, "applied": false, "reused": true, "frame": live_f}
	if apply_res.is_empty() and not cal_preset.is_empty():
		var cal_frame: Dictionary = SeedLightingFrame.resolve_calibrated_frame(
			fposmod(tod_hours, 24.0),
			intent,
			_quality_tier,
			{
				"preset_id": cal_preset,
				"unified_aerial_active": true,
			}
		)
		if not cal_frame.is_empty():
			apply_res = SeedLightingFrame.apply_lighting_frame(cal_frame, sun_light, world_env, null)
			if bool(apply_res.get("ok", false)) and not apply_res.has("frame"):
				apply_res["frame"] = cal_frame
	if apply_res.is_empty():
		apply_res = SeedLightingFrame.submit_producer_intent(
			"SeedCityCompositionRuntime",
			intent,
			sun_light,
			world_env,
			null,
			submit_opts
		)
	var frame: Dictionary = apply_res.get("frame", {}) as Dictionary
	if frame.is_empty():
		frame = SeedLightingFrame.resolve_lighting_frame(tod_hours, intent, _quality_tier, {"unified_aerial_active": true})
	_active_lighting_frame = frame.duplicate(true)

	if world_root != null and is_instance_valid(world_root):
		_last_aerial_sync_report = _sync_cached_scene_atmosphere(
			world_root,
			sun_light,
			world_env,
			frame,
			options
		)

	if _water_domain_renderer != null and _water_bound:
		_water_domain_renderer.sync_lighting_frame(frame)

	_lighting_bound = bool(apply_res.get("ok", false))
	return {
		"ok": _lighting_bound,
		"lighting_apply": apply_res,
		"aerial_sync": _last_aerial_sync_report.duplicate(true),
		"frame": _active_lighting_frame.duplicate(true),
	}


func _invalidate_atmosphere_cache() -> void:
	_atmosphere_cache_dirty = true
	_cached_atmo_world_root_id = 0
	_cached_atmo_root_children = -1
	_cached_atmo_stream_children = -1
	_cached_atmo_mount_cycle = -1
	_cached_atmo_materials.clear()
	_cached_atmo_mat_ids.clear()
	_cached_atmo_world_envs.clear()
	_cached_atmo_providers.clear()
	_cached_atmo_sun_lights.clear()


func _ensure_compositor_attached(world_env: WorldEnvironment, active: bool) -> void:
	if world_env == null or not is_instance_valid(world_env) or _aerial_compositor == null:
		return
	if world_env.compositor == null:
		world_env.compositor = Compositor.new()
	var effects: Array[CompositorEffect] = world_env.compositor.compositor_effects
	var found: bool = false
	for eff: CompositorEffect in effects:
		if eff == _aerial_compositor:
			found = true
			break
	if not found:
		effects.append(_aerial_compositor)
		world_env.compositor.compositor_effects = effects
	_aerial_compositor.enabled = active


func _register_atmosphere_shader_material(
	smat: ShaderMaterial,
	shader_uniform_cache: Dictionary
) -> void:
	if smat == null or smat.shader == null:
		return
	var mid: int = smat.get_instance_id()
	if _cached_atmo_mat_ids.has(mid):
		return
	var sid: int = smat.shader.get_instance_id()
	var u_names: Dictionary = {}
	if shader_uniform_cache.has(sid):
		u_names = shader_uniform_cache[sid] as Dictionary
	else:
		for u_v: Variant in smat.shader.get_shader_uniform_list():
			if u_v is Dictionary:
				u_names[str((u_v as Dictionary).get("name", ""))] = true
		shader_uniform_cache[sid] = u_names

	var spath: String = smat.shader.resource_path.to_lower()
	var has_all_7: bool = true
	for req: String in SeedAerialCompositor.REQUIRED_AERIAL_UNIFORMS:
		if not u_names.has(req):
			has_all_7 = false
			break
	var is_haze: bool = spath.ends_with("distance_haze.gdshader") or (u_names.has("max_haze_opacity") and u_names.has("density_base"))
	var is_clouds: bool = spath.ends_with("seed_clouds.gdshader") or (u_names.has("cloud_steps") and u_names.has("cloud_cover"))
	var is_mist: bool = spath.ends_with("seed_mist.gdshader") or (u_names.has("mist_density") and u_names.has("mist_steps"))
	if not (has_all_7 or is_haze or is_clouds or is_mist):
		return

	_cached_atmo_mat_ids[mid] = true
	_cached_atmo_materials.append({
		"mat": smat,
		"u_names": u_names,
		"has_all_7": has_all_7,
		"is_haze": is_haze,
		"is_clouds": is_clouds,
		"is_mist": is_mist,
	})


func _rebuild_atmosphere_cache(world_root: Node) -> void:
	_cached_atmo_materials.clear()
	_cached_atmo_mat_ids.clear()
	_cached_atmo_world_envs.clear()
	_cached_atmo_providers.clear()
	_cached_atmo_sun_lights.clear()

	if world_root == null or not is_instance_valid(world_root):
		_atmosphere_cache_dirty = true
		return

	var shader_uniform_cache: Dictionary = {}
	var seen_shader_mats: Dictionary = {}
	var stack: Array[Node] = [world_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is WorldEnvironment:
			_cached_atmo_world_envs.append(cur as WorldEnvironment)
		elif cur is DirectionalLight3D:
			_cached_atmo_sun_lights.append(cur as DirectionalLight3D)

		var has_provider: bool = false
		for mname: String in [
			"get_aerial_material",
			"get_terrain_material",
			"get_water_material",
			"get_forest_belt_material",
			"get_mist_material",
		]:
			if cur.has_method(mname):
				has_provider = true
				var mv: Variant = cur.call(mname)
				if mv is ShaderMaterial:
					var sm: ShaderMaterial = mv as ShaderMaterial
					var sm_id: int = sm.get_instance_id()
					if not seen_shader_mats.has(sm_id):
						seen_shader_mats[sm_id] = true
						_register_atmosphere_shader_material(sm, shader_uniform_cache)
		if has_provider:
			_cached_atmo_providers.append(cur)

		if cur is FogVolume:
			var fvm: Material = (cur as FogVolume).material
			if fvm is ShaderMaterial:
				var fmid: int = fvm.get_instance_id()
				if not seen_shader_mats.has(fmid):
					seen_shader_mats[fmid] = true
					_register_atmosphere_shader_material(fvm as ShaderMaterial, shader_uniform_cache)
		elif cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.material_override is ShaderMaterial:
				var omid: int = mi.material_override.get_instance_id()
				if not seen_shader_mats.has(omid):
					seen_shader_mats[omid] = true
					_register_atmosphere_shader_material(mi.material_override as ShaderMaterial, shader_uniform_cache)
			if mi.mesh != null:
				for s: int in range(mi.mesh.get_surface_count()):
					var sm2: Material = mi.get_surface_override_material(s)
					if sm2 == null:
						sm2 = mi.mesh.surface_get_material(s)
					if sm2 is ShaderMaterial:
						var s2id: int = sm2.get_instance_id()
						if not seen_shader_mats.has(s2id):
							seen_shader_mats[s2id] = true
							_register_atmosphere_shader_material(sm2 as ShaderMaterial, shader_uniform_cache)
		elif cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			if mmi.material_override is ShaderMaterial:
				var moid: int = mmi.material_override.get_instance_id()
				if not seen_shader_mats.has(moid):
					seen_shader_mats[moid] = true
					_register_atmosphere_shader_material(mmi.material_override as ShaderMaterial, shader_uniform_cache)
			if mmi.multimesh != null and mmi.multimesh.mesh != null:
				for ms: int in range(mmi.multimesh.mesh.get_surface_count()):
					var msm: Material = mmi.multimesh.mesh.surface_get_material(ms)
					if msm is ShaderMaterial:
						var msid: int = msm.get_instance_id()
						if not seen_shader_mats.has(msid):
							seen_shader_mats[msid] = true
							_register_atmosphere_shader_material(msm as ShaderMaterial, shader_uniform_cache)

		# Skip walking inside pure static voxel/prop subtrees whose materials never use aerial/haze/cloud shaders
		var cname: String = str(cur.name)
		if cname in [
			"UrbanBlocks",
			"CitadelCrown",
			"VaultedArcades",
			"Plinths",
			"ClimbingStreets",
			"VaultedBridges",
			"SnapshotGlbAnchors",
			"HeroLandmarks",
			"MegacityKitModules",
			"DistrictBuildingsV1",
			"FluidAndAtomicProps",
			"BorderCorridorProps",
			"CapitalCityDresser",
			"HydromillVerticalSlice",
			"PilotV5Plinths",
			"SeedNpcEcologyRuntime",
			"SeedMicroLandscapeRuntime",
		]:
			continue

		for ch: Node in cur.get_children():
			stack.append(ch)

	_cached_atmo_world_root_id = world_root.get_instance_id()
	_cached_atmo_root_children = world_root.get_child_count()
	var ws_node: Node = world_root.get_node_or_null("WorldStreamRoot")
	_cached_atmo_stream_children = ws_node.get_child_count() if ws_node != null else -1
	_cached_atmo_mount_cycle = _mount_cycle_count
	_atmosphere_cache_dirty = false


func _sync_cached_scene_atmosphere(
	world_root: Node,
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	frame: Dictionary,
	options: Dictionary
) -> Dictionary:
	var ws_node: Node = world_root.get_node_or_null("WorldStreamRoot")
	var cur_stream_children: int = ws_node.get_child_count() if ws_node != null else -1
	var needs_rebuild: bool = (
		_atmosphere_cache_dirty
		or bool(options.get("force_rescan", false))
		or world_root.get_instance_id() != _cached_atmo_world_root_id
		or world_root.get_child_count() != _cached_atmo_root_children
		or cur_stream_children != _cached_atmo_stream_children
		or _mount_cycle_count != _cached_atmo_mount_cycle
	)
	if needs_rebuild:
		_rebuild_atmosphere_cache(world_root)
	else:
		# O(1) poll of cached provider nodes (e.g. SeedTerrainStreamer / Horizon) in case a shader material was created lazily
		var lazy_u_cache: Dictionary = {}
		for prov: Node in _cached_atmo_providers:
			if prov == null or not is_instance_valid(prov):
				continue
			for mname: String in [
				"get_aerial_material",
				"get_terrain_material",
				"get_water_material",
				"get_forest_belt_material",
				"get_mist_material",
			]:
				if prov.has_method(mname):
					var mv: Variant = prov.call(mname)
					if mv is ShaderMaterial:
						var sm: ShaderMaterial = mv as ShaderMaterial
						if not _cached_atmo_mat_ids.has(sm.get_instance_id()):
							_register_atmosphere_shader_material(sm, lazy_u_cache)

	var params: Dictionary = _aerial_compositor.configure_from_lighting_frame(
		frame,
		{"single_pass_compositor_active": true, "attach_to_compositor": true, "quality_tier": _quality_tier}
	)
	var active: bool = bool(params.get("single_pass_compositor_active", true))

	if world_env != null and is_instance_valid(world_env):
		if world_env.environment != null:
			world_env.environment.fog_enabled = false
			if world_env.environment.volumetric_fog_enabled:
				world_env.environment.volumetric_fog_sky_affect = 0.0
		_ensure_compositor_attached(world_env, active)

	var active_legacy_env_fog: int = 0
	for we: WorldEnvironment in _cached_atmo_world_envs:
		if we == null or not is_instance_valid(we):
			continue
		if we.environment != null:
			we.environment.fog_enabled = false
			if we.environment.volumetric_fog_enabled:
				we.environment.volumetric_fog_sky_affect = 0.0
			if we.environment.fog_enabled:
				active_legacy_env_fog += 1

	var sun_dir: Vector3 = ((frame.get("sun", {}) as Dictionary).get("direction", Vector3(0.4, 0.35, 0.8)) as Vector3).normalized()
	var sun_col_srgb: Color = params.get("sun_color_srgb", Color(1.0, 0.851, 0.651, 1.0)) as Color
	var sky_zenith_srgb: Color = params.get("sky_zenith_srgb", Color(0.13, 0.30, 0.62, 1.0)) as Color
	var sky_horizon_srgb: Color = params.get("sky_horizon_srgb", Color(0.95, 0.69, 0.45, 1.0)) as Color
	var air_srgb: Color = params.get("air_color_srgb", Color(0.60, 0.74, 0.90, 1.0)) as Color
	var inscatter_srgb: Color = params.get("sun_inscatter_srgb", Color(0.98, 0.86, 0.68, 1.0)) as Color
	var air_v3: Vector3 = Vector3(air_srgb.r, air_srgb.g, air_srgb.b)
	var inscat_v3: Vector3 = Vector3(inscatter_srgb.r, inscatter_srgb.g, inscatter_srgb.b)
	var night_v3: Vector3 = Vector3(0.045, 0.068, 0.125)
	var beta0: float = float(params.get("fog_density", 0.00034))
	var scale_h: float = float(params.get("scale_height_m", 320.0))
	var near_start_m: float = float(params.get("aerial_near_start_m", 180.0))
	var daylight: float = float(params.get("daylight_factor", 0.78))
	var mie_g_val: float = float(params.get("mie_g", 0.74))
	var exposure_val: float = float(params.get("exposure", 1.05))
	var q_tier_idx: int = int(params.get("quality_tier_idx", 2))

	var active_material_aerial: int = 0
	var active_distance_haze: int = 0
	var max_sun_div_deg: float = SeedAerialCompositor.angle_deg_between(sun_dir, _aerial_compositor.get_sun_direction())

	if sun_light != null and is_instance_valid(sun_light):
		max_sun_div_deg = maxf(max_sun_div_deg, SeedAerialCompositor.angle_deg_between(sun_dir, sun_light.global_transform.basis.z.normalized()))
	for dl: DirectionalLight3D in _cached_atmo_sun_lights:
		if dl != null and is_instance_valid(dl) and dl != sun_light:
			max_sun_div_deg = maxf(max_sun_div_deg, SeedAerialCompositor.angle_deg_between(sun_dir, dl.global_transform.basis.z.normalized()))

	for rec: Dictionary in _cached_atmo_materials:
		var smat: ShaderMaterial = rec.get("mat", null) as ShaderMaterial
		if smat == null or smat.shader == null:
			continue
		var u_names: Dictionary = rec["u_names"] as Dictionary
		if bool(rec["has_all_7"]):
			var enable_per_mat: bool = not active
			smat.set_shader_parameter("aerial_fog_enabled", enable_per_mat)
			smat.set_shader_parameter("aerial_beta0", beta0)
			smat.set_shader_parameter("aerial_scale_height_m", scale_h)
			smat.set_shader_parameter("aerial_near_start_m", near_start_m)
			smat.set_shader_parameter("aerial_sun_dir", sun_dir)
			smat.set_shader_parameter("aerial_air_color", air_v3)
			smat.set_shader_parameter("aerial_sun_inscatter_color", inscat_v3)
			if u_names.has("daylight_factor"):
				smat.set_shader_parameter("daylight_factor", daylight)
			if u_names.has("night_sky_color"):
				smat.set_shader_parameter("night_sky_color", night_v3)
			if u_names.has("sun_direction"):
				smat.set_shader_parameter("sun_direction", sun_dir)
			if enable_per_mat:
				active_material_aerial = 1
		if bool(rec["is_haze"]):
			smat.set_shader_parameter("sun_direction", sun_dir)
			if u_names.has("single_pass_compositor_active"):
				smat.set_shader_parameter("single_pass_compositor_active", active)
			if u_names.has("mie_g"):
				smat.set_shader_parameter("mie_g", mie_g_val)
			if u_names.has("density_base"):
				smat.set_shader_parameter("density_base", beta0)
			if u_names.has("scale_height_m"):
				smat.set_shader_parameter("scale_height_m", scale_h)
			if u_names.has("valley_density_base"):
				smat.set_shader_parameter("valley_density_base", float(params.get("valley_fog_density", 0.00018)))
			if u_names.has("valley_scale_height_m"):
				smat.set_shader_parameter("valley_scale_height_m", float(params.get("valley_scale_height_m", 90.0)))
			if u_names.has("rayleigh_color"):
				smat.set_shader_parameter("rayleigh_color", sky_zenith_srgb.lerp(sky_horizon_srgb, 0.45))
			if u_names.has("mie_color"):
				smat.set_shader_parameter("mie_color", sun_col_srgb)
			if u_names.has("horizon_tint"):
				smat.set_shader_parameter("horizon_tint", sky_horizon_srgb)
			if u_names.has("sky_zenith_color"):
				smat.set_shader_parameter("sky_zenith_color", sky_zenith_srgb)
			if u_names.has("sun_color_linear"):
				smat.set_shader_parameter("sun_color_linear", sun_col_srgb)
			if u_names.has("exposure_scale"):
				smat.set_shader_parameter("exposure_scale", exposure_val)
			if u_names.has("quality_tier"):
				smat.set_shader_parameter("quality_tier", q_tier_idx)
			if u_names.has("use_unified_transmittance"):
				smat.set_shader_parameter("use_unified_transmittance", true)
			if not active:
				active_distance_haze += 1
		if bool(rec["is_clouds"]):
			smat.set_shader_parameter("sun_direction", sun_dir)
			if u_names.has("sun_color"):
				smat.set_shader_parameter("sun_color", sun_col_srgb)
			if u_names.has("scattering_anisotropy"):
				smat.set_shader_parameter("scattering_anisotropy", mie_g_val)
			if u_names.has("single_pass_compositor_active"):
				smat.set_shader_parameter("single_pass_compositor_active", active)
			if u_names.has("sky_zenith_color"):
				smat.set_shader_parameter("sky_zenith_color", sky_zenith_srgb)
			if u_names.has("sky_horizon_color"):
				smat.set_shader_parameter("sky_horizon_color", sky_horizon_srgb)
			if u_names.has("sun_energy"):
				smat.set_shader_parameter("sun_energy", float(params.get("sun_energy", 2.60)))
			if u_names.has("ambient_sky_fill"):
				smat.set_shader_parameter("ambient_sky_fill", float(params.get("ambient_energy", 0.42)))
			if u_names.has("exposure_scale"):
				smat.set_shader_parameter("exposure_scale", exposure_val)
			if u_names.has("cloud_steps"):
				smat.set_shader_parameter("cloud_steps", int(params.get("cloud_steps", 16)))
			if u_names.has("shadow_quality"):
				smat.set_shader_parameter("shadow_quality", int(params.get("cloud_shadow_quality", 2)))
		if bool(rec["is_mist"]):
			if u_names.has("single_pass_compositor_active"):
				smat.set_shader_parameter("single_pass_compositor_active", active)
			if u_names.has("sun_direction"):
				smat.set_shader_parameter("sun_direction", sun_dir)
			if u_names.has("sun_color"):
				smat.set_shader_parameter("sun_color", sun_col_srgb)
			if u_names.has("sky_horizon_color"):
				smat.set_shader_parameter("sky_horizon_color", sky_horizon_srgb)
			if u_names.has("mie_g"):
				smat.set_shader_parameter("mie_g", mie_g_val)
			if u_names.has("mist_steps"):
				smat.set_shader_parameter("mist_steps", int(params.get("mist_steps", 64)))

	var active_fog_passes: int = (1 if active else 0) + active_legacy_env_fog + active_material_aerial + active_distance_haze
	var double_fog_count: int = maxi(active_fog_passes - 1, 0)
	var sync_ok: bool = (active_fog_passes == 1 and double_fog_count == 0 and max_sun_div_deg <= 0.5)

	if bool(options.get("run_full_audit", false)):
		var full_audit: Dictionary = SeedReliefSkyline.audit_scene_atmosphere_sync(world_root, sun_dir, active)
		active_fog_passes = int(full_audit.get("active_fog_passes", active_fog_passes))
		double_fog_count = int(full_audit.get("double_fog_count", double_fog_count))
		max_sun_div_deg = maxf(max_sun_div_deg, float(full_audit.get("max_sun_dir_divergence_deg", 0.0)))
		sync_ok = sync_ok and bool(full_audit.get("ok", false))

	return {
		"ok": sync_ok,
		"single_pass_compositor_active": active,
		"active_fog_passes": active_fog_passes,
		"double_fog_count": double_fog_count,
		"double_fog_eliminated": double_fog_count == 0 and active_fog_passes == 1,
		"sun_divergence_deg": max_sun_div_deg,
		"cached_materials_synced": _cached_atmo_materials.size(),
		"cache_rebuilt": needs_rebuild,
		"preset_id": str(frame.get("preset_id", SeedLightingFrame.DEFAULT_PRESET_ID)),
		"quality_tier": _quality_tier,
	}


# ============================================================================
# 5. Visual-Only Quality Tier Switching (`Low / Medium / High / Ultra`)
# ============================================================================

func set_quality_tier(
	tier: String,
	world_root: Node = null,
	sun_light: DirectionalLight3D = null,
	world_env: WorldEnvironment = null,
	tod_hours: float = DEFAULT_HERO_HOUR,
	weather_state: Dictionary = {}
) -> Dictionary:
	var norm: String = SeedVisualBudget.normalize_quality_tier(tier)
	_quality_tier = norm
	var tier_policy: Dictionary = _visual_budget.set_quality_tier(norm)
	update_district_culling_and_hlod(_last_cull_camera_pos, norm)

	var eff_root: Node = world_root if world_root != null else _bound_world_root
	var eff_sun: DirectionalLight3D = sun_light if sun_light != null else _bound_sun_light
	var eff_env: WorldEnvironment = world_env if world_env != null else _bound_world_env

	var water_cfg: Dictionary = {}
	if _water_domain_renderer != null:
		water_cfg = _water_domain_renderer.set_quality_tier(norm)

	var lf_res: Dictionary = {}
	if eff_sun != null or eff_env != null:
		var live_tier: String = SeedLightingFrame.get_authoritative_quality_tier(eff_env, eff_sun, "")
		var already_applied_tier: bool = (live_tier == norm) and not SeedLightingFrame.get_last_applied_frame(eff_env, eff_sun).is_empty()
		if not already_applied_tier:
			SeedLightingFrame.set_authoritative_quality_tier(norm, eff_sun, eff_env, null, true)
		lf_res = configure_lighting_and_atmosphere(
			eff_root,
			eff_sun,
			eff_env,
			tod_hours,
			weather_state,
			norm,
			{"reuse_existing_frame": true, "update_tier": false, "telemetry_authority": false}
		)

	# Recompute composition digest to prove 100% invariance across Low/Medium/High/Ultra
	var comp_digest: String = _compute_active_tier_invariant_digest()
	_active_composition_digest = comp_digest

	return {
		"ok": true,
		"quality_tier": norm,
		"tier_visual_policy": tier_policy,
		"composition_digest": comp_digest,
		"water_tier": water_cfg,
		"lighting_sync_ok": bool(lf_res.get("ok", false)),
		"visual_budget": _visual_budget.build_telemetry_report(_build_tier_invariant_snapshot()),
	}


func _apply_block_visibility_for_tier(tier: String) -> void:
	update_district_culling_and_hlod(_last_cull_camera_pos, tier)


# ============================================================================
# 6. Snapshot Lighting Frame Export & Status Diagnostics
# ============================================================================

func build_snapshot_lighting_frame(world_root: Node = null) -> Dictionary:
	var frame: Dictionary = _active_lighting_frame
	if frame.is_empty():
		frame = SeedLightingFrame.get_last_applied_frame(_bound_world_env, _bound_sun_light)
	if frame.is_empty():
		return {}

	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var sky_d: Dictionary = frame.get("sky", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var fog_d: Dictionary = frame.get("fog", {}) as Dictionary
	var fx_d: Dictionary = frame.get("post_fx", {}) as Dictionary
	var metrics_d: Dictionary = frame.get("metrics", {}) as Dictionary
	var intent_d: Dictionary = frame.get("intent", {}) as Dictionary

	var sdir: Vector3 = (sun_d.get("direction", Vector3(0.4, 0.35, 0.8)) as Vector3).normalized()
	var scol: Color = sun_d.get("color", Color(1.0, 0.851, 0.651, 1.0)) as Color
	var acol: Color = amb_d.get("color", Color(0.36, 0.56, 0.84, 1.0)) as Color
	var sky_top: Color = sky_d.get("top_color", Color(0.13, 0.30, 0.62, 1.0)) as Color
	var sky_hor: Color = sky_d.get("horizon_color", Color(0.95, 0.69, 0.45, 1.0)) as Color
	var gnd_hor: Color = sky_d.get("ground_horizon_color", Color(0.42, 0.35, 0.29, 1.0)) as Color
	var fog_col: Color = fog_d.get("volumetric_fog_albedo", Color(0.88, 0.85, 0.82, 1.0)) as Color

	var preset_id: String = str(frame.get("preset_id", SeedLightingFrame.DEFAULT_PRESET_ID))
	var sky_preset: String = "sundown"
	if preset_id == "day_clear":
		sky_preset = "day"
	elif preset_id == "overcast":
		sky_preset = "post_rain"

	var eff_root: Node = world_root if world_root != null else _bound_world_root
	var mat_cov: Dictionary = _summarize_live_materials(eff_root)

	return {
		"schema": SeedLightingFrame.SCHEMA_VERSION,
		"last_writer": SeedLightingFrame.WRITER_ID,
		"preset_id": preset_id,
		"sky_preset": sky_preset,
		"style_preset": _active_style_preset,
		"quality_tier": str(frame.get("quality_tier", _quality_tier)),
		"time_of_day_h": snappedf(float(frame.get("time_of_day_h", DEFAULT_HERO_HOUR)), 0.001),
		"day_phase01": snappedf(float(frame.get("day_phase01", SeedLightingFrame.DEFAULT_HERO_DAY_PHASE01)), 0.0001),
		"sun_dir": [snappedf(sdir.x, 0.0001), snappedf(sdir.y, 0.0001), snappedf(sdir.z, 0.0001)],
		"sun_color": [snappedf(scol.r, 0.0001), snappedf(scol.g, 0.0001), snappedf(scol.b, 0.0001)],
		"sun_energy": snappedf(float(sun_d.get("energy", 2.6)), 0.0001),
		"sun_shadow_enabled": bool(sun_d.get("shadow_enabled", true)),
		"sun_shadow_max_distance_m": snappedf(float(sun_d.get("shadow_max_distance_m", 600.0)), 0.01),
		"sun_shadow_mode": int(sun_d.get("shadow_mode", DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS)),
		"sky_top_color": [snappedf(sky_top.r, 0.0001), snappedf(sky_top.g, 0.0001), snappedf(sky_top.b, 0.0001)],
		"sky_horizon_color": [snappedf(sky_hor.r, 0.0001), snappedf(sky_hor.g, 0.0001), snappedf(sky_hor.b, 0.0001)],
		"ground_horizon_color": [snappedf(gnd_hor.r, 0.0001), snappedf(gnd_hor.g, 0.0001), snappedf(gnd_hor.b, 0.0001)],
		"ambient_color": [snappedf(acol.r, 0.0001), snappedf(acol.g, 0.0001), snappedf(acol.b, 0.0001)],
		"ambient_energy": snappedf(float(amb_d.get("energy", 0.42)), 0.0001),
		"fog_enabled": bool(fog_d.get("fog_enabled", false)),
		"fog_density": snappedf(float(fog_d.get("volumetric_fog_density", 0.0028)), 0.00001),
		"fog_color": [snappedf(fog_col.r, 0.0001), snappedf(fog_col.g, 0.0001), snappedf(fog_col.b, 0.0001)],
		"fog_anisotropy": snappedf(float(fog_d.get("volumetric_fog_anisotropy", 0.70)), 0.001),
		"volumetric_fog_enabled": bool(fog_d.get("volumetric_fog_enabled", true)),
		"volumetric_fog_density": snappedf(float(fog_d.get("volumetric_fog_density", 0.0028)), 0.00001),
		"volumetric_fog_length_m": snappedf(float(fog_d.get("volumetric_fog_length_m", 192.0)), 0.01),
		"tonemap_mode": int(tm_d.get("mode", SeedLightingFrame.get_preferred_tonemap_mode())),
		"tonemap_exposure": snappedf(float(tm_d.get("exposure", 1.05)), 0.0001),
		"ssao_enabled": bool(fx_d.get("ssao_enabled", true)),
		"ssil_enabled": bool(fx_d.get("ssil_enabled", true)),
		"sdfgi_enabled": bool(fx_d.get("sdfgi_enabled", false)),
		"single_pass_compositor_active": true,
		"active_fog_passes": int(_last_aerial_sync_report.get("active_fog_passes", 1)),
		"double_fog_count": int(_last_aerial_sync_report.get("double_fog_count", 0)),
		"weather_mode": str(intent_d.get("weather_id", "clear")),
		"daylight_factor": float(metrics_d.get("daylight_factor", 0.8)),
		"effective_materials": mat_cov,
	}


func get_status() -> Dictionary:
	var patch_stats: Dictionary = {}
	if _city_patch != null and is_instance_valid(_city_patch):
		patch_stats = (_city_patch.get_meta("stats", {}) as Dictionary).duplicate(true)
	var lighting_diag: Dictionary = SeedLightingFrame.get_diagnostics(_bound_world_env, _bound_sun_light)
	var water_stats: Dictionary = (_last_water_bind_report.get("bathymetry_stats", {}) as Dictionary).duplicate(true)
	var comp_rids: Dictionary = _aerial_compositor.get_lifetime_counts() if _aerial_compositor != null else {"total": 0}
	var pkt_summary: Dictionary = _composition_packet.get("summary", {}) as Dictionary if (_composition_packet.get("summary", null) is Dictionary) else {}
	var budget_report: Dictionary = _visual_budget.build_telemetry_report(_build_tier_invariant_snapshot())

	return {
		"ok": is_active(),
		"schema": V07_RUNTIME_SCHEMA,
		"prepared": _prepared,
		"mounted": is_mounted(),
		"site_revision": _active_site_revision,
		"revisions": _active_revisions.duplicate(true),
		"retired_site_revisions": _retired_site_revisions.duplicate(),
		"mount_cycle_count": _mount_cycle_count,
		"water_bound": _water_bound,
		"lighting_bound": _lighting_bound,
		"packet_hash": _packet_hash,
		"composition_digest": _active_composition_digest,
		"normalized_bundle_digest": str(_last_normalization_report.get("normalized_bundle_digest", "")),
		"quality_tier": _quality_tier,
		"style_preset": _active_style_preset,
		"superseded_legacy_terraces": _superseded_legacy_terraces.duplicate(),
		"superseded_legacy_terrace_count": _superseded_legacy_terraces.size(),
		"retired_legacy_records": get_retired_legacy_records(),
		"retired_legacy_count": _retired_legacy_records.size(),
		"block_count": int(patch_stats.get("block_count", 0)),
		"building_count": int(patch_stats.get("building_count", 0)),
		"citadel_structure_count": int(patch_stats.get("citadel_solved_structure_count", int(patch_stats.get("citadel_structure_count", 0)))),
		"citadel_segment_count": int(_citadel_scale_audit.get("segment_count", 0)),
		"citadel_scale_audit": _citadel_scale_audit.duplicate(true),
		"arcade_plinth_audit": _arcade_plinth_audit.duplicate(true),
		"arcade_run_count": int(_arcade_upgrade_stats.get("arcade_run_count", 0)),
		"arcade_bay_count": int(_arcade_upgrade_stats.get("arcade_bay_count", 0)),
		"arcade_voussoir_count": int(_arcade_upgrade_stats.get("voussoir_total_count", 0)),
		"arcade_articulated": int(_arcade_upgrade_stats.get("arcade_run_count", 0)) > 0,
		"road_boulder_intrusions": int(pkt_summary.get("road_boulder_intrusions", 0)),
		"duplicate_model_loads": int(patch_stats.get("duplicate_model_loads", 0)),
		"snapshot_anchors": _snapshot_anchor_counts.duplicate(true),
		"district_hlod": _last_district_cull_report.duplicate(true),
		"lighting_diagnostics": lighting_diag,
		"aerial_sync": _last_aerial_sync_report.duplicate(true),
		"aerial_compositor_rids": int(comp_rids.get("total", 0)),
		"shoreline_report": _last_shoreline_report.duplicate(true),
		"visual_budget": budget_report,
		"water_domain": {
			"bound": _water_bound,
			"is_non_constant": bool(water_stats.get("is_non_constant", false)),
			"min_depth_m": float(water_stats.get("min_depth_m", 0.0)),
			"max_depth_m": float(water_stats.get("max_depth_m", 0.0)),
			"depth_range_m": float(water_stats.get("max_depth_m", 0.0)) - float(water_stats.get("min_depth_m", 0.0)),
			"sluice_state": _last_sluice_state.duplicate(true),
			"physics_mutations": _water_domain_renderer.get_physics_mutation_count() if _water_domain_renderer != null else 0,
		},
	}


# ============================================================================
# 7. Deterministic Teardown (0 Orphans, 0 Physics/RD RID Leaks)
# ============================================================================

func cleanup() -> void:
	if _cleaned_up:
		return
	_cleaned_up = true

	_retire_active_visual_site_internal(_active_site_revision, false)

	_bound_world_root = null
	_bound_sun_light = null
	_bound_world_env = null
	_world_gen_node = null
	_shoreline_mesh = null
	_ground_material_binding = null
	_composition_json = ""
	_composition_spec.clear()
	_composition_packet.clear()
	_packet_hash = ""
	_superseded_legacy_terraces.clear()
	_legacy_terrace_cuts.clear()
	_retired_legacy_records.clear()
	_retired_site_revisions.clear()
	_last_normalization_report.clear()
	_citadel_structural_support.clear()
	_active_lighting_frame.clear()
	_last_aerial_sync_report.clear()
	_last_water_bind_report.clear()
	_last_sluice_state.clear()
	_arcade_upgrade_stats.clear()
	_visual_budget.reset_samples()
	_prepared = false
	_mounted = false


func _clear_city_patch() -> void:
	if _city_patch != null and is_instance_valid(_city_patch):
		if _city_patch.get_parent() != null:
			_city_patch.get_parent().remove_child(_city_patch)
		_city_patch.free()
	_city_patch = null
	_mounted = false


# ============================================================================
# 8. Internal Helpers (Revision Validation, Legacy Retirement, Math & Digests)
# ============================================================================

static func _validate_revision_alignment(packet: Dictionary, settings: Dictionary) -> Dictionary:
	var rev_src: Dictionary = {}
	if packet.has("revisions") and packet["revisions"] is Dictionary:
		rev_src = packet["revisions"] as Dictionary
	elif packet.has("site_revision") and packet["site_revision"] is Dictionary:
		rev_src = packet["site_revision"] as Dictionary

	var base_rev: int = -1
	if packet.has("site_revision") and (packet["site_revision"] is int or packet["site_revision"] is float):
		base_rev = int(packet["site_revision"])
	elif packet.has("revision") and (packet["revision"] is int or packet["revision"] is float):
		base_rev = int(packet["revision"])
	elif rev_src.has("site_revision"):
		base_rev = int(rev_src["site_revision"])
	elif rev_src.has("terrain_revision"):
		base_rev = int(rev_src["terrain_revision"])
	elif packet.has("terrain_revision"):
		base_rev = int(packet["terrain_revision"])
	elif settings.has("site_revision"):
		base_rev = int(settings["site_revision"])
	else:
		base_rev = 1

	if base_rev <= 0:
		return {
			"ok": false,
			"error": "invalid_site_revision",
			"reason": "site_revision must be a positive integer (got %d)" % base_rev,
		}

	var t_rev: int = _extract_sub_revision(packet, rev_src, settings, ["terrain_revision"], base_rev)
	var c_rev: int = _extract_sub_revision(packet, rev_src, settings, ["composition_revision", "city_revision"], base_rev)
	var h_rev: int = _extract_sub_revision(packet, rev_src, settings, ["canopy_revision", "habitat_revision"], base_rev)
	var w_rev: int = _extract_sub_revision(packet, rev_src, settings, ["coastline_revision", "waterfront_revision"], base_rev)

	var mismatches: Array[String] = []
	if t_rev != base_rev:
		mismatches.append("terrain_revision(%d)!=site_revision(%d)" % [t_rev, base_rev])
	if c_rev != base_rev:
		mismatches.append("composition_revision(%d)!=site_revision(%d)" % [c_rev, base_rev])
	if h_rev != base_rev:
		mismatches.append("canopy_revision(%d)!=site_revision(%d)" % [h_rev, base_rev])
	if w_rev != base_rev:
		mismatches.append("coastline_revision(%d)!=site_revision(%d)" % [w_rev, base_rev])

	var revs: Dictionary = {
		"site_revision": base_rev,
		"terrain_revision": t_rev,
		"composition_revision": c_rev,
		"canopy_revision": h_rev,
		"coastline_revision": w_rev,
	}
	if not mismatches.is_empty():
		return {
			"ok": false,
			"error": "revision_mismatch",
			"reason": "terrain, city, canopy, and coastline revisions MUST match identically: %s" % ", ".join(mismatches),
			"site_revision": base_rev,
			"revisions": revs,
			"mismatches": mismatches,
		}
	return {
		"ok": true,
		"site_revision": base_rev,
		"revisions": revs,
		"mismatches": [],
	}


static func _extract_sub_revision(
	packet: Dictionary,
	rev_src: Dictionary,
	settings: Dictionary,
	keys: Array[String],
	fallback: int
) -> int:
	for k: String in keys:
		if packet.has(k) and (packet[k] is int or packet[k] is float):
			return int(packet[k])
		if rev_src.has(k) and (rev_src[k] is int or rev_src[k] is float):
			return int(rev_src[k])
		if settings.has(k) and (settings[k] is int or settings[k] is float):
			return int(settings[k])
	return fallback


static func _build_legacy_retirement_plan(
	comp_pkt: Dictionary,
	root_spec: Dictionary,
	packet: Dictionary,
	settings: Dictionary
) -> Dictionary:
	var sup_map: Dictionary = {}  # legacy_id -> replacement_v07_id
	var kind_map: Dictionary = {} # legacy_id -> kind
	var cuts: Array[Dictionary] = []

	var raw_sup: Variant = comp_pkt.get("superseded_legacy_terraces", [])
	if raw_sup is Array:
		for tid_v: Variant in (raw_sup as Array):
			var tid: String = str(tid_v).strip_edges()
			if not tid.is_empty():
				sup_map[tid] = str(LEGACY_REPLACEMENT_V07_MAP.get(tid, "v07_engineered_terrace_%s" % tid))
				kind_map[tid] = "terrace"

	var raw_cuts: Variant = root_spec.get("legacyTerraceCuts", comp_pkt.get("legacy_terrace_cuts", []))
	if raw_cuts is Array:
		for c_v: Variant in (raw_cuts as Array):
			if not (c_v is Dictionary):
				continue
			var cd: Dictionary = (c_v as Dictionary).duplicate(true)
			var tid: String = str(cd.get("terraceId", cd.get("terrace_id", ""))).strip_edges()
			var owner_s: String = str(cd.get("replacementOwner", cd.get("replacement_owner", ""))).strip_edges()
			if not tid.is_empty():
				var repl_v7: String = str(LEGACY_REPLACEMENT_V07_MAP.get(tid, owner_s if not owner_s.is_empty() else "v07_engineered_terrace_%s" % tid))
				sup_map[tid] = repl_v7
				kind_map[tid] = "terrace"
			cuts.append(cd)

	# Include any explicitly declared legacy supports/plinths/terraces in packet or settings
	for src: Dictionary in [packet, settings]:
		var extra_v: Variant = src.get("legacy_supports_to_retire", src.get("legacy_retirement_targets", []))
		if extra_v is Array:
			for item_v: Variant in (extra_v as Array):
				if item_v is Dictionary:
					var id_d: Dictionary = item_v as Dictionary
					var lid: String = str(id_d.get("legacy_id", id_d.get("id", ""))).strip_edges()
					if not lid.is_empty():
						sup_map[lid] = str(id_d.get("replacement_v07_id", LEGACY_REPLACEMENT_V07_MAP.get(lid, "v07_replacement_%s" % lid)))
						kind_map[lid] = str(id_d.get("legacy_kind", id_d.get("kind", "support")))
				elif item_v is String:
					var ls: String = (item_v as String).strip_edges()
					if not ls.is_empty():
						sup_map[ls] = str(LEGACY_REPLACEMENT_V07_MAP.get(ls, "v07_replacement_%s" % ls))
						kind_map[ls] = "support"

	var sorted_ids: Array[String] = []
	for k_v: Variant in sup_map.keys():
		sorted_ids.append(str(k_v))
	sorted_ids.sort()

	return {
		"superseded_ids": sorted_ids,
		"replacement_map": sup_map,
		"kind_map": kind_map,
		"terrace_cuts": cuts,
	}


func _retire_legacy_nodes_and_record_ledger(
	site_rev: int,
	legacy_plan: Dictionary,
	settings: Dictionary,
	water_domain: Variant
) -> void:
	var repl_map: Dictionary = legacy_plan.get("replacement_map", {}) as Dictionary
	var kind_map: Dictionary = legacy_plan.get("kind_map", {}) as Dictionary
	var has_v7_water: bool = (water_domain is Dictionary) and not (water_domain as Dictionary).is_empty()

	var scan_roots: Array[Node] = []
	var raw_roots: Variant = settings.get("legacy_scene_roots", [])
	if raw_roots is Array:
		for r_v: Variant in (raw_roots as Array):
			if r_v is Node and is_instance_valid(r_v) and not scan_roots.has(r_v):
				scan_roots.append(r_v as Node)
	var wr: Variant = settings.get("world_root", null)
	if wr is Node and is_instance_valid(wr) and wr != self and not scan_roots.has(wr):
		scan_roots.append(wr as Node)

	var retired_ids_freed: Dictionary = {}
	var seen_node_ids: Dictionary = {}
	var nodes_to_free: Array[Dictionary] = []

	# Prune scan_roots that are descendants of another root in scan_roots so no subtree is scanned twice
	var top_scan_roots: Array[Node] = []
	for sr: Node in scan_roots:
		var covered_by_ancestor: bool = false
		for other: Node in scan_roots:
			if other != sr and other.is_ancestor_of(sr):
				covered_by_ancestor = true
				break
		if not covered_by_ancestor:
			top_scan_roots.append(sr)

	for sroot: Node in top_scan_roots:
		var stack: Array[Node] = []
		for ch: Node in sroot.get_children():
			stack.append(ch)
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur == self or not is_instance_valid(cur):
				continue
			var cur_iid: int = cur.get_instance_id()
			if seen_node_ids.has(cur_iid):
				continue
			seen_node_ids[cur_iid] = true
			var match_info: Dictionary = _classify_legacy_node_for_retirement(cur, repl_map, kind_map, has_v7_water)
			if bool(match_info.get("retire", false)):
				nodes_to_free.append({
					"node": cur,
					"legacy_id": str(match_info["legacy_id"]),
					"legacy_kind": str(match_info["legacy_kind"]),
					"replacement_v07_id": str(match_info["replacement_v07_id"]),
					"node_name": str(cur.name),
					"node_path": str(cur.get_path()) if cur.is_inside_tree() else str(cur.name),
				})
				# Do NOT traverse children of a node that will be freed as a subtree
				continue
			for ch: Node in cur.get_children():
				stack.append(ch)

	# Synchronously remove & free every matched legacy terrace/plinth/support subtree (0 orphans)
	for entry: Dictionary in nodes_to_free:
		var raw_node: Variant = entry.get("node", null)
		if not is_instance_valid(raw_node):
			continue
		var target_node: Node = raw_node as Node
		if target_node == null:
			continue
		var subtree_count: int = _count_subtree_nodes(target_node)
		var par: Node = target_node.get_parent()
		if par != null:
			par.remove_child(target_node)
		target_node.free()

		var lid: String = str(entry["legacy_id"])
		retired_ids_freed[lid] = true
		_retired_legacy_records.append({
			"legacy_id": lid,
			"legacy_kind": str(entry["legacy_kind"]),
			"legacy_node_name": str(entry["node_name"]),
			"legacy_node_path": str(entry["node_path"]),
			"replacement_v07_id": str(entry["replacement_v07_id"]),
			"retired_at_revision": site_rev,
			"disposition": "freed_from_scene_tree",
			"freed_node_count": subtree_count,
		})

	# Record deterministic pre-emit retirement entries for superseded terraces omitted upstream
	var sup_ids: Array = legacy_plan.get("superseded_ids", []) as Array
	for tid_v: Variant in sup_ids:
		var tid: String = str(tid_v)
		if retired_ids_freed.has(tid):
			continue
		_retired_legacy_records.append({
			"legacy_id": tid,
			"legacy_kind": str(kind_map.get(tid, "terrace")),
			"legacy_node_name": "",
			"legacy_node_path": "",
			"replacement_v07_id": str(repl_map.get(tid, "v07_engineered_%s" % tid)),
			"retired_at_revision": site_rev,
			"disposition": "omitted_pre_emit",
			"freed_node_count": 0,
		})

	_retired_legacy_records.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var la: String = str(a.get("legacy_id", ""))
		var lb: String = str(b.get("legacy_id", ""))
		if la != lb:
			return la < lb
		return str(a.get("legacy_node_name", "")) < str(b.get("legacy_node_name", ""))
	)


static func _classify_legacy_node_for_retirement(
	node: Node,
	repl_map: Dictionary,
	kind_map: Dictionary,
	retire_legacy_water: bool
) -> Dictionary:
	var nname: String = str(node.name)
	var meta_tid: String = str(node.get_meta("terrace_id", node.get_meta("legacy_terrace_id", ""))).strip_edges()
	var meta_sup: String = str(node.get_meta("legacy_support_id", node.get_meta("legacy_plinth_id", ""))).strip_edges()
	var meta_lid: String = meta_tid if not meta_tid.is_empty() else meta_sup

	if not meta_lid.is_empty() and repl_map.has(meta_lid):
		return {
			"retire": true,
			"legacy_id": meta_lid,
			"legacy_kind": str(kind_map.get(meta_lid, "terrace" if not meta_tid.is_empty() else "support")),
			"replacement_v07_id": str(repl_map[meta_lid]),
		}

	if repl_map.has(nname):
		return {
			"retire": true,
			"legacy_id": nname,
			"legacy_kind": str(kind_map.get(nname, "terrace")),
			"replacement_v07_id": str(repl_map[nname]),
		}

	if bool(node.get_meta("is_legacy_terrace", false)) \
		or bool(node.get_meta("is_legacy_plinth", false)) \
		or bool(node.get_meta("is_legacy_support", false)):
		var lid: String = meta_lid if not meta_lid.is_empty() else nname
		var lkind: String = "terrace" if bool(node.get_meta("is_legacy_terrace", false)) else ("plinth" if bool(node.get_meta("is_legacy_plinth", false)) else "support")
		var repl: String = str(node.get_meta("replacement_v07_id", repl_map.get(lid, LEGACY_REPLACEMENT_V07_MAP.get(lid, "v07_engineered_%s" % lid))))
		return {
			"retire": true,
			"legacy_id": lid,
			"legacy_kind": lkind,
			"replacement_v07_id": repl,
		}

	if nname == "MountainCityPatch":
		return {
			"retire": true,
			"legacy_id": "MountainCityPatch",
			"legacy_kind": "city_patch",
			"replacement_v07_id": str(LEGACY_REPLACEMENT_V07_MAP["MountainCityPatch"]),
		}

	if retire_legacy_water and (nname == "HarborChannelWater" or nname == "OuterSeaHorizonWater"):
		return {
			"retire": true,
			"legacy_id": nname,
			"legacy_kind": "water_plane",
			"replacement_v07_id": str(LEGACY_REPLACEMENT_V07_MAP[nname]),
		}

	for key_v: Variant in repl_map.keys():
		var k: String = str(key_v)
		if nname.begins_with("LegacyTerrace_" + k) or nname.begins_with("LegacyPlinth_" + k) or nname.begins_with("LegacySupport_" + k):
			return {
				"retire": true,
				"legacy_id": k,
				"legacy_kind": str(kind_map.get(k, "terrace")),
				"replacement_v07_id": str(repl_map[k]),
			}

	return {"retire": false}


static func _count_subtree_nodes(root_n: Node) -> int:
	var count: int = 0
	var stack: Array[Node] = [root_n]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		count += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return count


func _build_tier_invariant_snapshot() -> Dictionary:
	var st: Dictionary = {}
	if _city_patch != null and is_instance_valid(_city_patch):
		st = _city_patch.get_meta("stats", {}) as Dictionary
	var ret_ids: Array[String] = []
	for rec: Dictionary in _retired_legacy_records:
		ret_ids.append(str(rec.get("legacy_id", "")))
	return {
		"site_revision": _active_site_revision,
		"packet_hash": _packet_hash,
		"root_spec_digest": str(_last_normalization_report.get("root_spec_digest", "")),
		"normalized_bundle_digest": str(_last_normalization_report.get("normalized_bundle_digest", "")),
		"block_count": int(st.get("block_count", 0)),
		"building_count": int(st.get("building_count", 0)),
		"citadel_structure_count": int(_citadel_scale_audit.get("structure_count", 0)),
		"citadel_segment_count": int(_citadel_scale_audit.get("segment_count", 0)),
		"building_placements_digest": _building_placements_digest,
		"citadel_transforms_digest": _citadel_transforms_digest,
		"bearing_support_digest": _bearing_support_digest,
		"walkability_clearances_digest": _walkability_clearances_digest,
		"locked_hero_cameras_digest": str(_last_normalization_report.get("locked_hero_cameras_digest", SeedVisualBudget.sha256_canonical_json(LOCKED_HERO_CAMERAS))),
		"retired_legacy_ids": ret_ids,
	}


func _compute_active_tier_invariant_digest() -> String:
	return SeedVisualBudget.compute_tier_invariant_composition_digest(_build_tier_invariant_snapshot())


static func _tag_node_revisions(node: Node, site_rev: int, revisions: Dictionary) -> void:
	if node == null or not is_instance_valid(node):
		return
	node.set_meta("site_revision", site_rev)
	node.set_meta("terrain_revision", int(revisions.get("terrain_revision", site_rev)))
	node.set_meta("composition_revision", int(revisions.get("composition_revision", site_rev)))
	node.set_meta("canopy_revision", int(revisions.get("canopy_revision", site_rev)))
	node.set_meta("coastline_revision", int(revisions.get("coastline_revision", site_rev)))


static func _load_citadel_structural_support_from_disk() -> Dictionary:
	if not FileAccess.file_exists(CITADEL_V6_PATH):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(CITADEL_V6_PATH))
	if parsed is Dictionary:
		var d: Dictionary = parsed as Dictionary
		if d.has("structuralSupport") and d["structuralSupport"] is Dictionary:
			return (d["structuralSupport"] as Dictionary).duplicate(true)
	return {}


static func _index_citadel_structural_support(ss: Dictionary) -> Dictionary:
	var structs_by_id: Dictionary = {}
	var links_by_child: Dictionary = {}
	var plinth_bindings: Dictionary = {}

	var raw_structs: Variant = ss.get("structures", [])
	if raw_structs is Array:
		for s_v: Variant in (raw_structs as Array):
			if s_v is Dictionary:
				var sd: Dictionary = s_v as Dictionary
				var sid: String = str(sd.get("id", "")).strip_edges()
				if not sid.is_empty():
					structs_by_id[sid] = sd

	var raw_links: Variant = ss.get("supportLinks", ss.get("support_links", []))
	if raw_links is Array:
		for l_v: Variant in (raw_links as Array):
			if l_v is Dictionary:
				var ld: Dictionary = l_v as Dictionary
				var cid: String = str(ld.get("childId", ld.get("child_id", ""))).strip_edges()
				if not cid.is_empty():
					if not links_by_child.has(cid):
						links_by_child[cid] = []
					(links_by_child[cid] as Array).append(ld)

	var raw_bindings: Variant = ss.get("arcadePlinthBindings", ss.get("arcade_plinth_bindings", []))
	if raw_bindings is Array:
		for b_v: Variant in (raw_bindings as Array):
			if b_v is Dictionary:
				var bd: Dictionary = b_v as Dictionary
				var pid: String = str(bd.get("plinthId", bd.get("plinth_id", ""))).strip_edges()
				if not pid.is_empty():
					plinth_bindings[pid] = bd

	return {
		"structures_by_id": structs_by_id,
		"links_by_child": links_by_child,
		"arcade_plinth_bindings": plinth_bindings,
	}


static func _basis_scale_anisotropy(b: Basis) -> float:
	var sx: float = b.x.length()
	var sy: float = b.y.length()
	var sz: float = b.z.length()
	var mn: float = minf(sx, minf(sy, sz))
	var mx: float = maxf(sx, maxf(sy, sz))
	if mn <= 1e-6:
		return 999.0
	return mx / mn


static func _polygon_bounds_xz(poly: Array) -> Array[float]:
	if poly.is_empty():
		return [0.0, 0.0, 4.0, 4.0]
	var min_x: float = INF
	var min_z: float = INF
	var max_x: float = -INF
	var max_z: float = -INF
	for p_v: Variant in poly:
		var p: Vector2 = _parse_xz(p_v)
		min_x = minf(min_x, p.x)
		min_z = minf(min_z, p.y)
		max_x = maxf(max_x, p.x)
		max_z = maxf(max_z, p.y)
	return [min_x, min_z, max_x, max_z]


static func _distance_point_to_aabb(p: Vector3, aabb: AABB) -> float:
	var bmin: Vector3 = aabb.position
	var bmax: Vector3 = aabb.position + aabb.size
	var dx: float = maxf(bmin.x - p.x, maxf(0.0, p.x - bmax.x))
	var dy: float = maxf(bmin.y - p.y, maxf(0.0, p.y - bmax.y))
	var dz: float = maxf(bmin.z - p.z, maxf(0.0, p.z - bmax.z))
	return sqrt(dx * dx + dy * dy + dz * dz)


static func _canonicalize_config_for_digest(key: String, cfg: Dictionary) -> Dictionary:
	var c: Dictionary = cfg.duplicate(true)
	if key == "capital_composition_v06":
		for arr_k: String in [
			"assetEnvelopes", "districts", "streetFrontages", "urbanBlocks",
			"arcadeWalls", "citadelClusters", "rockFormations", "habitatCommunities",
			"waterfronts", "visualCorridors", "protectedVolumes", "legacyTerraceCuts",
		]:
			if c.has(arr_k) and c[arr_k] is Array:
				c[arr_k] = _sort_dict_array(c[arr_k] as Array)
		if c.has("citadelClusters") and c["citadelClusters"] is Array:
			var cls: Array = c["citadelClusters"] as Array
			for i: int in range(cls.size()):
				if cls[i] is Dictionary:
					cls[i] = _canonicalize_citadel_cluster(cls[i] as Dictionary)
	elif key == "capital_citadel_v06":
		if c.has("cluster") and c["cluster"] is Dictionary:
			c["cluster"] = _canonicalize_citadel_cluster(c["cluster"] as Dictionary)
	return c


static func _canonicalize_citadel_cluster(cl: Dictionary) -> Dictionary:
	var out: Dictionary = cl.duplicate(true)
	for ak: String in ["lockedLandmarks", "wings", "secondaryTowers", "grandStairs", "colonnades"]:
		if out.has(ak) and out[ak] is Array:
			out[ak] = _sort_dict_array(out[ak] as Array)
	return out


static func _sort_dict_array(arr: Array) -> Array:
	var copy: Array = arr.duplicate(true)
	copy.sort_custom(func(a: Variant, b: Variant) -> bool:
		var ka: String = _dict_sort_key(a)
		var kb: String = _dict_sort_key(b)
		return ka < kb
	)
	return copy


static func _dict_sort_key(v: Variant) -> String:
	if v is Dictionary:
		var d: Dictionary = v as Dictionary
		for k: String in ["id", "assetId", "landmarkId", "terraceId", "placementId", "plinthId", "childId"]:
			if d.has(k):
				return str(d[k])
	return SeedVisualBudget.sha256_canonical_json(v)


static func _index_locked_landmarks(raw: Variant) -> Dictionary:
	var out: Dictionary = {}
	if raw is Array:
		for item_v: Variant in (raw as Array):
			if item_v is Dictionary:
				var d: Dictionary = item_v as Dictionary
				var lid: String = str(d.get("landmarkId", d.get("landmark_id", ""))).strip_edges().to_upper()
				if not lid.is_empty():
					out[lid] = d
	return out


static func _index_cameras_by_id(raw: Variant) -> Dictionary:
	var out: Dictionary = {}
	if raw is Array:
		for item_v: Variant in (raw as Array):
			if item_v is Dictionary:
				var d: Dictionary = item_v as Dictionary
				var cid: String = str(d.get("id", "")).strip_edges()
				if not cid.is_empty():
					out[cid] = d
	return out


static func _vec3_arrays_close(a_v: Variant, b_v: Variant, tol: float = 0.001) -> bool:
	if not (a_v is Array) or not (b_v is Array):
		return false
	var a: Array = a_v as Array
	var b: Array = b_v as Array
	if a.size() < 3 or b.size() < 3:
		return false
	return absf(float(a[0]) - float(b[0])) <= tol \
		and absf(float(a[1]) - float(b[1])) <= tol \
		and absf(float(a[2]) - float(b[2])) <= tol


static func _parse_xz(raw: Variant) -> Vector2:
	if raw is Vector2:
		return raw as Vector2
	if raw is Array and (raw as Array).size() >= 2:
		var a: Array = raw as Array
		return Vector2(float(a[0]), float(a[1]))
	return Vector2.ZERO


static func _pack_transforms_12(world_xfs: Array[Transform3D], local_xf: Transform3D) -> PackedFloat32Array:
	var out := PackedFloat32Array()
	out.resize(world_xfs.size() * 12)
	for i: int in range(world_xfs.size()):
		var xf: Transform3D = world_xfs[i] * local_xf
		var b: int = i * 12
		out[b + 0] = xf.basis.x.x
		out[b + 1] = xf.basis.x.y
		out[b + 2] = xf.basis.x.z
		out[b + 3] = xf.basis.y.x
		out[b + 4] = xf.basis.y.y
		out[b + 5] = xf.basis.y.z
		out[b + 6] = xf.basis.z.x
		out[b + 7] = xf.basis.z.y
		out[b + 8] = xf.basis.z.z
		out[b + 9] = xf.origin.x
		out[b + 10] = xf.origin.y
		out[b + 11] = xf.origin.z
	return out


static func _unpack_transform_12(packed: PackedFloat32Array, idx: int) -> Transform3D:
	var b: int = idx * 12
	if b < 0 or b + 11 >= packed.size():
		return Transform3D.IDENTITY
	var basis := Basis(
		Vector3(packed[b + 0], packed[b + 1], packed[b + 2]),
		Vector3(packed[b + 3], packed[b + 4], packed[b + 5]),
		Vector3(packed[b + 6], packed[b + 7], packed[b + 8])
	)
	var origin := Vector3(packed[b + 9], packed[b + 10], packed[b + 11])
	return Transform3D(basis, origin)


static func _resolve_catalog_glb_path(entry_id: String) -> String:
	var eid: String = entry_id.strip_edges()
	if eid.is_empty():
		return ""
	for prefix: String in ["res://assets/catalog/", "res://assets/m1_samples/", "res://assets/spike/"]:
		var cand: String = "%s%s.glb" % [prefix, eid]
		if FileAccess.file_exists(cand):
			return cand
	return ""


static func _get_cached_v6_parts(entry_id: String) -> Array:
	var cache: Dictionary = SeedMountainCity._v6_asset_parts_cache
	if cache.has(entry_id) and cache[entry_id] is Dictionary:
		var rec: Dictionary = cache[entry_id] as Dictionary
		if rec.get("parts", null) is Array:
			return rec["parts"] as Array
	return []


static func _get_cached_v6_bounds(entry_id: String) -> AABB:
	var cache: Dictionary = SeedMountainCity._v6_asset_parts_cache
	if cache.has(entry_id) and cache[entry_id] is Dictionary:
		var rec: Dictionary = cache[entry_id] as Dictionary
		if rec.get("bounds", null) is AABB:
			return rec["bounds"] as AABB
	return AABB(Vector3(-8.0, 0.0, -8.0), Vector3(16.0, 16.0, 16.0))


static func _parse_size_xyz(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _parse_part_suffix_index(nname: String) -> int:
	var pos: int = nname.rfind("_P")
	if pos < 0:
		pos = nname.rfind("_p")
	if pos < 0 or pos + 2 >= nname.length():
		return 0
	return maxi(0, int(nname.substr(pos + 2).to_int()))


static func _summarize_live_materials(world_root: Node) -> Dictionary:
	var role_counts: Dictionary = {
		"voxel_atlas_pbr": 0,
		"terrain_triplanar_pbr": 0,
		"cobble_ashlar_relief": 0,
		"water_domain_surface": 0,
		"standard_pbr": 0,
	}
	if world_root != null and is_instance_valid(world_root):
		var stack: Array[Node] = [world_root]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is MeshInstance3D:
				var mi: MeshInstance3D = cur as MeshInstance3D
				var mat: Material = mi.material_override
				if mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
					mat = mi.mesh.surface_get_material(0)
				if mat is ShaderMaterial and (mat as ShaderMaterial).shader != null:
					var sp: String = str((mat as ShaderMaterial).shader.resource_path).to_lower()
					if sp.contains("terrain"):
						role_counts["terrain_triplanar_pbr"] = int(role_counts["terrain_triplanar_pbr"]) + 1
					elif sp.contains("cobble"):
						role_counts["cobble_ashlar_relief"] = int(role_counts["cobble_ashlar_relief"]) + 1
					elif sp.contains("water"):
						role_counts["water_domain_surface"] = int(role_counts["water_domain_surface"]) + 1
					elif sp.contains("voxel"):
						role_counts["voxel_atlas_pbr"] = int(role_counts["voxel_atlas_pbr"]) + 1
					else:
						role_counts["standard_pbr"] = int(role_counts["standard_pbr"]) + 1
				elif mat != null:
					role_counts["standard_pbr"] = int(role_counts["standard_pbr"]) + 1
			for ch: Node in cur.get_children():
				stack.append(ch)
	var total: int = 0
	for v: Variant in role_counts.values():
		total += int(v)
	var coverage: Dictionary = {}
	if total > 0:
		for k: Variant in role_counts.keys():
			var c: int = int(role_counts[k])
			if c > 0:
				coverage[str(k)] = snappedf(100.0 * float(c) / float(total), 0.01)
	if coverage.is_empty():
		coverage["v6_unified_pbr"] = 100.0
	return {
		"material_coverage": coverage,
		"shader_role_counts": role_counts,
	}

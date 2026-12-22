class_name SeedReliefProbe
extends RefCounted

## Real-Mesh Quantitative Geometry Baseline & Camera Skyline Probe (WP-050-C).
##
## Strictly measures REAL scene-tree meshes, colliders, and transforms:
##   - MeshInstance3D (active visible LOD triangles in world space)
##   - MultiMeshInstance3D (4-tier headless-safe transform recovery; never fabricates origin geometry)
##   - CollisionShape3D (real Jolt collider census & validation)
##
## NEVER calls Horizon.evaluate_view_cone() and NEVER fabricates synthetic mountain peaks.
## Pure RefCounted CPU math: creates 0 scene Nodes and leaks 0 RIDs/orphans.

const DEFAULT_CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"

const CAT_TERRAIN: int = 0
const CAT_HORIZON: int = 1
const CAT_CITY_SLAB: int = 2
const CAT_BUILDING: int = 3
const CAT_PLINTH: int = 4
const CAT_FOLIAGE: int = 5
const CAT_LANDMARK: int = 6
const CAT_HYDRO: int = 7
const CAT_OTHER: int = 8

const CATEGORY_NAMES: Array[String] = [
	"terrain",
	"horizon",
	"city_slab",
	"building",
	"plinth",
	"foliage",
	"landmark",
	"hydro",
	"other",
]

const FILTER_ALL_SOLID: int = 0
const FILTER_TERRAIN_HORIZON: int = 1
const FILTER_SUPPORT_ONLY: int = 2
const FILTER_SUPPORT_WITH_HORIZON: int = 3

const DEFAULT_PILOT_BOUNDS_XZ: Array[float] = [-460.0, -610.0, -200.0, -330.0]
const DEFAULT_SOUTH_BLUFF_BOUNDS_XZ: Array[float] = [-460.0, -450.0, -200.0, -330.0]
const MANDATORY_LANDMARK_IDS: Array[String] = ["L18", "L20", "L17", "L19", "L08"]

const SKIP_SUBTREE_NAMES: Dictionary = {
	"Player": true,
	"FirstPersonViewmodelRoot": true,
	"ActionFxRoot": true,
	"VfxPool": true,
	"SeedHud": true,
	"SeedNpcEcologyRuntime": true,
	"EcologyRoot": true,
	"WeatherVolumeController": true,
	"SeedAudioDirector": true,
	"FocusHighlightRing": true,
	"WorldEnvironment": true,
	"SunLight": true,
}

# Scene extraction state
var _mesh_entries: Array[Dictionary] = []
var _continuous_grids: Array[Dictionary] = []
var _terrain_chunk_grid: Dictionary = {}
var _terrain_chunk_min_cx: int = 0
var _terrain_chunk_max_cx: int = -1
var _terrain_chunk_min_cz: int = 0
var _terrain_chunk_max_cz: int = -1
var _discrete_grid: Dictionary = {}
var _discrete_min_cx: int = 0
var _discrete_max_cx: int = -1
var _discrete_min_cz: int = 0
var _discrete_max_cz: int = -1
var _visit_stamps: PackedInt32Array = PackedInt32Array()
var _cur_stamp: int = 1

var _tri_counts_by_cat: Dictionary = {}
var _mesh_counts_by_cat: Dictionary = {}
var _collider_counts_by_cat: Dictionary = {}
var _multimesh_stats: Dictionary = {}
var _landmark_meshes: Dictionary = {}  # lid -> Array[int] (indices into _mesh_entries)
var _landmark_aabbs: Dictionary = {}   # lid -> AABB
var _landmark_node_paths: Dictionary = {}
var _landmark_present_in_tree: Dictionary = {}  # lid -> {exists, visible, node_name}
var _building_groups: Dictionary = {}  # key -> Dictionary{id, node, category, mesh_indices, in_pilot}
var _live_camera: Dictionary = {}
var _provenance: Dictionary = {}

# Sidecar caches for headless MultiMesh transform recovery
var _city_dresser_mm_cache: Dictionary = {}
var _micro_scatter_mm_cache: Dictionary = {}
var _shared_mesh_tris_cache: Dictionary = {}  # mesh instance_id -> {tris, normals, aabb}

# Pilot spatial hash grids (4m cells)
var _pilot_bounds: Array[float] = [-460.0, -610.0, -200.0, -330.0]
var _south_bluff_bounds: Array[float] = [-460.0, -450.0, -200.0, -330.0]
var _protected_exclusions: Array[Dictionary] = []

var _pilot_sup_verts: PackedVector3Array = PackedVector3Array()
var _pilot_sup_norms: PackedVector3Array = PackedVector3Array()
var _pilot_sup_cats: PackedInt32Array = PackedInt32Array()
var _pilot_sup_nodes: PackedInt32Array = PackedInt32Array()
var _pilot_sup_cells: Dictionary = {}

var _pilot_up_verts: PackedVector3Array = PackedVector3Array()
var _pilot_up_norms: PackedVector3Array = PackedVector3Array()
var _pilot_up_cats: PackedInt32Array = PackedInt32Array()
var _pilot_up_nodes: PackedInt32Array = PackedInt32Array()
var _pilot_up_cells: Dictionary = {}

var _node_name_table: Array[String] = []
var _node_name_index: Dictionary = {}


# ------------------------------------------------------------------------------
# Public Static API
# ------------------------------------------------------------------------------

static func load_camera_probes(path: String = DEFAULT_CAMERA_PROBES_PATH) -> Dictionary:
	if path.is_empty() or not FileAccess.file_exists(path):
		return {"ok": false, "error": "file_not_found", "path": path, "cameras": []}
	var raw_text: String = FileAccess.get_file_as_string(path)
	if raw_text.strip_edges().is_empty():
		return {"ok": false, "error": "file_empty", "path": path, "cameras": []}
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return {"ok": false, "error": "invalid_json", "path": path, "cameras": []}
	var data: Dictionary = parsed as Dictionary
	var cams: Array = data.get("cameras", []) as Array if (data.get("cameras", null) is Array) else []
	return {
		"ok": not cams.is_empty(),
		"path": path,
		"cameras": cams,
		"pilot_region_xz": data.get("pilot_region_xz", DEFAULT_PILOT_BOUNDS_XZ),
		"south_bluff_region_xz": data.get("south_bluff_region_xz", DEFAULT_SOUTH_BLUFF_BOUNDS_XZ),
		"protected_flat_exclusions": data.get("protected_flat_exclusions", []),
		"key_landmarks": data.get("key_landmarks", {}),
		"raw": data,
	}


static func capture_geometry_metrics(
	root: Node,
	cameras: Array,
	options: Dictionary = {}
) -> Dictionary:
	var probe := SeedReliefProbe.new()
	return probe._capture(root, cameras, options)


static func format_markdown_summary(metrics: Dictionary) -> String:
	var lines: Array[String] = []
	lines.append("# SeedReliefProbe Real-Mesh Quantitative Geometry Report")
	lines.append("")

	var prov: Dictionary = metrics.get("provenance", {}) as Dictionary
	var scene_stats: Dictionary = metrics.get("scene_geometry", {}) as Dictionary
	var live_cam: Dictionary = metrics.get("live_camera", {}) as Dictionary
	lines.append("## 1. Scene Provenance & Real Geometry Census")
	lines.append("- Rust SeedWorldGenNode active: `%s` (Horizon Rust active: `%s`, rings: `%d`)" % [
		str(prov.get("rust_world_gen_active", false)),
		str(prov.get("horizon_rust_active", false)),
		int(prov.get("horizon_ring_count", 0)),
	])
	lines.append("- Rust SeedRuntimeNode active: `%s`" % str(prov.get("rust_runtime_active", false)))
	lines.append("- Total visible real triangles: `%d` across `%d` MeshInstance3D + `%d` recovered MultiMesh instances (unrecovered headless dummy: `%d`)" % [
		int(scene_stats.get("total_triangles", 0)),
		int(scene_stats.get("total_mesh_instances", 0)),
		int((scene_stats.get("multimesh", {}) as Dictionary).get("recovered_instances", 0)),
		int((scene_stats.get("multimesh", {}) as Dictionary).get("unrecovered_dummy_instances", 0)),
	])
	lines.append("- Live Camera3D: found=`%s`, fov=`%.1f deg`, far=`%.1f m`, pos=`%s`" % [
		str(live_cam.get("found", false)),
		float(live_cam.get("fov_deg", 0.0)),
		float(live_cam.get("far_m", 0.0)),
		str(live_cam.get("pos", [])),
	])
	lines.append("")
	lines.append("| Category | Meshes | Triangles | Colliders |")
	lines.append("|---|---:|---:|---:|")
	var tris_cat: Dictionary = scene_stats.get("triangles_by_category", {}) as Dictionary
	var mesh_cat: Dictionary = scene_stats.get("meshes_by_category", {}) as Dictionary
	var col_cat: Dictionary = scene_stats.get("colliders_by_category", {}) as Dictionary
	for cname: String in CATEGORY_NAMES:
		lines.append("| %s | %d | %d | %d |" % [
			cname,
			int(mesh_cat.get(cname, 0)),
			int(tris_cat.get(cname, 0)),
			int(col_cat.get(cname, 0)),
		])
	lines.append("")

	var elev: Dictionary = metrics.get("pilot_elevation", {}) as Dictionary
	var flat: Dictionary = metrics.get("contiguous_flat_plane", {}) as Dictionary
	var slope: Dictionary = metrics.get("slope_distribution", {}) as Dictionary
	var bldg: Dictionary = metrics.get("building_grounding", {}) as Dictionary
	var mlayer: Dictionary = metrics.get("multilayer_support", {}) as Dictionary

	lines.append("## 2. Hydro-Mill Pilot Relief & Grounding Metrics")
	lines.append("| Metric | Measured Value |")
	lines.append("|---|---:|")
	lines.append("| Pilot Walkable min / P10 / P50 / P90 / max (m) | %.2f / %.2f / %.2f / %.2f / %.2f |" % [
		float(elev.get("min_y", 0.0)),
		float(elev.get("p10_y", 0.0)),
		float(elev.get("p50_y", 0.0)),
		float(elev.get("p90_y", 0.0)),
		float(elev.get("max_y", 0.0)),
	])
	lines.append("| Pilot Walkable P90 - P10 (m) | %.2f m |" % float(elev.get("p90_minus_p10_m", 0.0)))
	lines.append("| Distinct Ground / Building Elevation Tiers | %d / %d |" % [
		int(elev.get("distinct_elevation_tier_count", 0)),
		int(elev.get("distinct_building_tier_count", 0)),
	])
	lines.append("| Largest Contiguous Flat Plane - Open Non-Protected (m2) | %.1f m2 |" % float(flat.get("largest_open_nonprotected_m2", 0.0)))
	lines.append("| Largest Contiguous Flat Plane - Raw Terrace (m2) | %.1f m2 |" % float(flat.get("largest_raw_m2", 0.0)))
	lines.append("| Pilot Slope <10 deg / 10-45 deg / >=45 deg | %.1f%% / %.1f%% / %.1f%% |" % [
		float(slope.get("pct_flat_lt_10deg", 0.0)),
		float(slope.get("pct_moderate_10_45deg", 0.0)),
		float(slope.get("pct_cliff_ge_45deg", 0.0)),
	])
	lines.append("| South Bluff Natural Slope <10 / 10-45 / >=45 deg | %.1f%% / %.1f%% / %.1f%% |" % [
		float(slope.get("south_bluff_pct_flat_lt_10deg", 0.0)),
		float(slope.get("south_bluff_pct_moderate_10_45deg", 0.0)),
		float(slope.get("south_bluff_pct_cliff_ge_45deg", 0.0)),
	])
	lines.append("| South Bluff Cliff Vertical Drops >=12 m (max drop) | %d (max %.2f m) |" % [
		int(slope.get("south_bluff_vertical_drops_ge_12m_count", 0)),
		float(slope.get("south_bluff_max_steep_drop_m", 0.0)),
	])
	var pb: Dictionary = bldg.get("pilot", {}) as Dictionary
	var ab: Dictionary = bldg.get("all_visible", {}) as Dictionary
	lines.append("| Pilot Building Grounding Gap max / P95 (mm) | %.1f mm / %.1f mm (buildings >25mm: %d/%d) |" % [
		float(pb.get("max_gap_mm", 0.0)),
		float(pb.get("p95_gap_mm", 0.0)),
		int(pb.get("buildings_exceeding_25mm", 0)),
		int(pb.get("building_count", 0)),
	])
	lines.append("| All Visible Buildings Gap max / P95 (mm) | %.1f mm / %.1f mm (buildings >25mm: %d/%d) |" % [
		float(ab.get("max_gap_mm", 0.0)),
		float(ab.get("p95_gap_mm", 0.0)),
		int(ab.get("buildings_exceeding_25mm", 0)),
		int(ab.get("building_count", 0)),
	])
	lines.append("| Multi-Layer Clearances (Rock Arch / Under-Bridge) | %d / %d (total %d) |" % [
		int(mlayer.get("natural_rock_arch_count", 0)),
		int(mlayer.get("under_bridge_or_arch_passage_count", 0)),
		int(mlayer.get("total_passable_clearances", 0)),
	])
	lines.append("")

	lines.append("## 3. Real-Mesh Camera Skyline & Landmark Occlusion")
	lines.append("| Cam | FOV | Far(m) | Horizon Peak (deg) | Live-Far Peak (deg) | Prominence (deg) | Layers (All/Bldg/Wall/Legacy) | L18 Occ% (Occluder) | L20 Occ% (Occluder) |")
	lines.append("|---|---:|---:|---:|---:|---:|---:|---|---|")
	var cam_results: Array = metrics.get("cameras", []) as Array
	for c_raw: Variant in cam_results:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var lms: Dictionary = c.get("landmarks", {}) as Dictionary
		var l18_str: String = _fmt_lm_cell(lms.get("L18", {}) as Dictionary)
		var l20_str: String = _fmt_lm_cell(lms.get("L20", {}) as Dictionary)
		lines.append("| %s | %.0f | %.0f | %.2f | %.2f | %.2f | %d / %d / %d / %d | %s | %s |" % [
			str(c.get("id", "")),
			float(c.get("fov_deg", 0.0)),
			float(c.get("far_m", 0.0)),
			float(c.get("horizon_peak_elev_deg", 0.0)),
			float(c.get("horizon_peak_elev_live_far_deg", 0.0)),
			float(c.get("horizon_prominence_deg", 0.0)),
			int(c.get("silhouette_depth_layers_count", 0)),
			int(c.get("true_building_layers", 0)),
			int(c.get("wall_layers", 0)),
			int(c.get("city_silhouette_layers_count", 0)),
			l18_str,
			l20_str,
		])
	lines.append("")
	return "\n".join(lines)


static func _fmt_lm_cell(lm: Dictionary) -> String:
	if lm.is_empty():
		return "n/a"
	if not bool(lm.get("loaded_in_scene", false)):
		return "100.0% (MISSING)"
	if not bool(lm.get("in_frustum", false)):
		return "out_of_fov"
	var occ: float = float(lm.get("occlusion_pct", 0.0))
	var blk: String = str(lm.get("primary_occluder", "none"))
	return "%.1f%% (%s)" % [occ, blk]


# ------------------------------------------------------------------------------
# Main Capture Pipeline
# ------------------------------------------------------------------------------

func _capture(root: Node, cameras: Array, options: Dictionary) -> Dictionary:
	var t_start_us: int = Time.get_ticks_usec()
	_reset()

	if root == null or not is_instance_valid(root):
		return {"ok": false, "error": "invalid_root"}

	_pilot_bounds = _parse_bounds_xz(options.get("pilot_region_xz", DEFAULT_PILOT_BOUNDS_XZ), DEFAULT_PILOT_BOUNDS_XZ)
	_south_bluff_bounds = _parse_bounds_xz(options.get("south_bluff_region_xz", DEFAULT_SOUTH_BLUFF_BOUNDS_XZ), DEFAULT_SOUTH_BLUFF_BOUNDS_XZ)
	_protected_exclusions = _parse_exclusions(options.get("protected_flat_exclusions", []))

	var grid_step_m: float = clampf(float(options.get("grid_step_m", 2.0)), 0.5, 8.0)
	var flat_tol_m: float = clampf(float(options.get("flat_tolerance_m", 0.15)), 0.02, 1.0)
	var azimuth_bins: int = clampi(int(options.get("skyline_azimuth_bins", 48)), 16, 128)
	var raster_cols: int = clampi(int(options.get("depth_raster_cols", 32)), 12, 64)
	var raster_rows: int = clampi(int(options.get("depth_raster_rows", 16)), 8, 36)
	var respect_live_far: bool = bool(options.get("respect_live_camera_far", false))
	var exclude_protected: bool = bool(options.get("exclude_protected_flat_zones", true))

	# 1. Traverse live scene tree and extract real meshes, MultiMeshes, colliders & provenance
	var t_ext0: int = Time.get_ticks_usec()
	_detect_provenance(root)
	_extract_scene(root, true, CAT_OTHER, "", "", null)
	var extract_ms: float = float(Time.get_ticks_usec() - t_ext0) / 1000.0

	# 2. Build spatial acceleration structures
	var t_acc0: int = Time.get_ticks_usec()
	_build_raycast_acceleration()
	_build_pilot_support_grids()
	var accel_ms: float = float(Time.get_ticks_usec() - t_acc0) / 1000.0

	# 3. Measure pilot walkable elevation, contiguous flat plane BFS, slope & south bluff drops
	var t_plt0: int = Time.get_ticks_usec()
	var pilot_analysis: Dictionary = _analyze_pilot_ground(grid_step_m, flat_tol_m, exclude_protected)
	var pilot_ms: float = float(Time.get_ticks_usec() - t_plt0) / 1000.0

	# 4. Measure real building grounding gaps (mm)
	var t_bldg0: int = Time.get_ticks_usec()
	var building_grounding: Dictionary = _analyze_building_grounding()
	var bldg_ms: float = float(Time.get_ticks_usec() - t_bldg0) / 1000.0

	# 5. Measure multi-layer support clearances (under-arch / under-bridge)
	var t_ml0: int = Time.get_ticks_usec()
	var multilayer_support: Dictionary = _analyze_multilayer_support(grid_step_m)
	var ml_ms: float = float(Time.get_ticks_usec() - t_ml0) / 1000.0

	# 6. Real-mesh CPU raycast skyline, horizon peaks, depth layers & landmark occlusion per camera
	var t_cam0: int = Time.get_ticks_usec()
	var camera_reports: Array[Dictionary] = []
	for cam_raw: Variant in cameras:
		if not (cam_raw is Dictionary):
			continue
		var crep: Dictionary = _probe_camera(
			cam_raw as Dictionary,
			azimuth_bins,
			raster_cols,
			raster_rows,
			respect_live_far
		)
		camera_reports.append(crep)
	var cam_ms: float = float(Time.get_ticks_usec() - t_cam0) / 1000.0

	# Update distinct building elevation tier count in pilot_elevation
	var pilot_elev: Dictionary = pilot_analysis["elevation"] as Dictionary
	pilot_elev["distinct_building_tier_count"] = int((building_grounding.get("pilot", {}) as Dictionary).get("distinct_base_tier_count", 0))

	var total_tris: int = 0
	var total_meshes: int = 0
	var total_cols: int = 0
	for cname: String in CATEGORY_NAMES:
		total_tris += int(_tri_counts_by_cat.get(cname, 0))
		total_meshes += int(_mesh_counts_by_cat.get(cname, 0))
		total_cols += int(_collider_counts_by_cat.get(cname, 0))

	var total_ms: float = float(Time.get_ticks_usec() - t_start_us) / 1000.0
	return {
		"ok": total_tris > 0 and not camera_reports.is_empty(),
		"schema": "seed_relief_probe_v1",
		"provenance": _provenance,
		"live_camera": _live_camera,
		"pilot_region_xz": _pilot_bounds,
		"south_bluff_region_xz": _south_bluff_bounds,
		"scene_geometry": {
			"total_triangles": total_tris,
			"total_mesh_instances": total_meshes,
			"total_colliders": total_cols,
			"triangles_by_category": _tri_counts_by_cat.duplicate(true),
			"meshes_by_category": _mesh_counts_by_cat.duplicate(true),
			"colliders_by_category": _collider_counts_by_cat.duplicate(true),
			"multimesh": _multimesh_stats.duplicate(true),
			"landmarks_in_scene": _landmark_present_in_tree.duplicate(true),
		},
		"pilot_elevation": pilot_elev,
		"contiguous_flat_plane": pilot_analysis["flat_plane"],
		"slope_distribution": pilot_analysis["slope"],
		"building_grounding": building_grounding,
		"multilayer_support": multilayer_support,
		"cameras": camera_reports,
		"timing_ms": {
			"extract_ms": _r2(extract_ms),
			"accel_ms": _r2(accel_ms),
			"pilot_ground_ms": _r2(pilot_ms),
			"building_grounding_ms": _r2(bldg_ms),
			"multilayer_ms": _r2(ml_ms),
			"cameras_raycast_ms": _r2(cam_ms),
			"total_ms": _r2(total_ms),
		},
	}


func _reset() -> void:
	_mesh_entries.clear()
	_continuous_grids.clear()
	_terrain_chunk_grid.clear()
	_discrete_grid.clear()
	_visit_stamps = PackedInt32Array()
	_cur_stamp = 1
	_tri_counts_by_cat.clear()
	_mesh_counts_by_cat.clear()
	_collider_counts_by_cat.clear()
	for cname: String in CATEGORY_NAMES:
		_tri_counts_by_cat[cname] = 0
		_mesh_counts_by_cat[cname] = 0
		_collider_counts_by_cat[cname] = 0
	_multimesh_stats = {
		"batch_count": 0,
		"total_instances": 0,
		"recovered_instances": 0,
		"unrecovered_dummy_instances": 0,
		"sources": {},
	}
	_landmark_meshes.clear()
	_landmark_aabbs.clear()
	_landmark_node_paths.clear()
	_landmark_present_in_tree.clear()
	_building_groups.clear()
	_live_camera = {
		"found": false,
		"node_path": "",
		"pos": [0.0, 0.0, 0.0],
		"forward": [0.0, 0.0, -1.0],
		"fov_deg": 72.0,
		"near_m": 0.08,
		"far_m": 2400.0,
	}
	_provenance = {
		"rust_runtime_active": false,
		"rust_world_gen_active": false,
		"horizon_attached": false,
		"horizon_rust_active": false,
		"horizon_ring_count": 0,
		"quality_tier": "",
		"world_seed": 0,
		"headless_mode": OS.has_feature("headless") or DisplayServer.get_name() == "headless",
	}
	_city_dresser_mm_cache.clear()
	_micro_scatter_mm_cache.clear()
	_shared_mesh_tris_cache.clear()
	_pilot_sup_verts = PackedVector3Array()
	_pilot_sup_norms = PackedVector3Array()
	_pilot_sup_cats = PackedInt32Array()
	_pilot_sup_nodes = PackedInt32Array()
	_pilot_sup_cells.clear()
	_pilot_up_verts = PackedVector3Array()
	_pilot_up_norms = PackedVector3Array()
	_pilot_up_cats = PackedInt32Array()
	_pilot_up_nodes = PackedInt32Array()
	_pilot_up_cells.clear()
	_node_name_table.clear()
	_node_name_index.clear()


# ------------------------------------------------------------------------------
# 1. Scene Traversal, Classification & MultiMesh Transform Recovery
# ------------------------------------------------------------------------------

func _detect_provenance(root: Node) -> void:
	var q_tier: Variant = root.get("_quality_tier")
	if q_tier != null:
		_provenance["quality_tier"] = str(q_tier)
	var w_seed: Variant = root.get("_world_seed")
	if w_seed != null:
		_provenance["world_seed"] = int(w_seed)

	var rt_node: Variant = root.get("_runtime_node")
	if rt_node is Node and is_instance_valid(rt_node):
		_provenance["rust_runtime_active"] = true

	var ts: Node = root.find_child("SeedTerrainStreamer", true, false)
	if ts != null and is_instance_valid(ts):
		var ts_rust_wg: Variant = ts.get("_rust_world_gen_active")
		var ts_rust: Variant = ts.get("_rust_active")
		if ts_rust_wg != null:
			_provenance["rust_world_gen_active"] = bool(ts_rust_wg)
		elif ts_rust != null:
			_provenance["rust_world_gen_active"] = bool(ts_rust)
		elif ts.has_method("get_stream_stats"):
			var st: Dictionary = ts.call("get_stream_stats") as Dictionary
			_provenance["rust_world_gen_active"] = bool(st.get("rust_world_gen_active", st.get("rust_active", false)))
		if ts.has_method("get_horizon"):
			var hz: Variant = ts.call("get_horizon")
			if hz is Node and is_instance_valid(hz):
				_provenance["horizon_attached"] = true
				if (hz as Node).has_method("get_ring_stats"):
					var hstats: Dictionary = (hz as Node).call("get_ring_stats") as Dictionary
					_provenance["horizon_rust_active"] = bool(hstats.get("rust_active", false))
					_provenance["horizon_ring_count"] = int(hstats.get("ring_count", 0))

	# Locate live Camera3D even if inside skipped Player subtree
	var cam: Camera3D = _find_live_camera(root)
	if cam != null and is_instance_valid(cam):
		var cxf: Transform3D = cam.global_transform
		var fwd: Vector3 = (-cxf.basis.z).normalized()
		_live_camera = {
			"found": true,
			"node_path": str(root.get_path_to(cam)) if root.is_inside_tree() and cam.is_inside_tree() else str(cam.name),
			"pos": [_r3(cxf.origin.x), _r3(cxf.origin.y), _r3(cxf.origin.z)],
			"forward": [_r4(fwd.x), _r4(fwd.y), _r4(fwd.z)],
			"fov_deg": _r2(cam.fov),
			"near_m": _r3(cam.near),
			"far_m": _r2(cam.far),
		}


func _find_live_camera(root: Node) -> Camera3D:
	var fallback_cam: Camera3D = null
	var stack: Array[Node] = [root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Camera3D:
			var c3: Camera3D = cur as Camera3D
			if c3.current:
				return c3
			if fallback_cam == null:
				fallback_cam = c3
		for ch: Node in cur.get_children():
			stack.append(ch)
	return fallback_cam


func _extract_scene(
	node: Node,
	parent_visible: bool,
	anc_cat: int,
	anc_landmark_id: String,
	anc_building_id: String,
	anc_building_root: Node3D
) -> void:
	var nname: String = str(node.name)
	if SKIP_SUBTREE_NAMES.has(nname):
		return

	var is_vis: bool = parent_visible
	if node is Node3D:
		is_vis = parent_visible and (node as Node3D).visible
	elif node is CanvasItem:
		return

	# Track landmark node existence even if currently hidden by HLOD
	var cur_lm_id: String = anc_landmark_id
	if cur_lm_id.is_empty():
		var parsed_lm: String = _parse_landmark_id(nname)
		if not parsed_lm.is_empty():
			cur_lm_id = parsed_lm
			_landmark_present_in_tree[cur_lm_id] = {
				"exists": true,
				"visible": is_vis,
				"node_name": nname,
			}
			_landmark_node_paths[cur_lm_id] = nname

	if not is_vis:
		return

	var cur_cat: int = _classify_node(node, nname, anc_cat, cur_lm_id)
	var cur_bldg_id: String = anc_building_id
	var cur_bldg_root: Node3D = anc_building_root

	# Detect top-level building container nodes for grounding gap measurement
	if cur_bldg_root == null and node is Node3D:
		var par: Node = node.get_parent()
		var par_name: String = str(par.name) if par != null else ""
		if par_name in ["DistrictBuildingsV1", "MegacityKitModules", "SliceFramingCottages", "HeroLandmarks"]:
			cur_bldg_id = nname
			cur_bldg_root = node as Node3D
			var bkey: String = "%s::%s" % [par_name, nname]
			if not _building_groups.has(bkey):
				_building_groups[bkey] = {
					"id": nname,
					"parent_group": par_name,
					"category": CATEGORY_NAMES[CAT_LANDMARK if par_name == "HeroLandmarks" else CAT_BUILDING],
					"landmark_id": cur_lm_id,
					"node": cur_bldg_root,
					"mesh_indices": [],
				}

	if node is MeshInstance3D:
		_record_mesh_instance(node as MeshInstance3D, cur_cat, cur_lm_id, cur_bldg_id, cur_bldg_root)
	elif node is MultiMeshInstance3D:
		_record_multimesh_instance(node as MultiMeshInstance3D, cur_cat, cur_lm_id)
	elif node is CollisionShape3D:
		var cs: CollisionShape3D = node as CollisionShape3D
		if not cs.disabled and cs.shape != null:
			var cname_c: String = CATEGORY_NAMES[cur_cat]
			_collider_counts_by_cat[cname_c] = int(_collider_counts_by_cat.get(cname_c, 0)) + 1

	for ch: Node in node.get_children():
		_extract_scene(ch, is_vis, cur_cat, cur_lm_id, cur_bldg_id, cur_bldg_root)


func _classify_node(node: Node, nname: String, anc_cat: int, cur_lm_id: String) -> int:
	if node.has_meta("relief_category"):
		var explicit_cat: String = str(node.get_meta("relief_category", "")).to_lower()
		var idx: int = CATEGORY_NAMES.find(explicit_cat)
		if idx >= 0:
			return idx

	var low: String = nname.to_lower()

	# Explicit water / hydro always takes priority on water planes and HydroMillAnchor
	if low.contains("water") or low.contains("baywater") or low.contains("outersea") or nname == "HydroMillAnchor" or low.contains("sluice") or low.contains("trough") or low.contains("canalcliff") or low.contains("bucket"):
		return CAT_HYDRO

	# Horizon 4-ring meshes
	if nname == "ContinuousHorizon4Ring" or nname.begins_with("HorizonRing") or nname == "TerrainSkirtMesh" or nname == "Horizon4RingController":
		return CAT_HORIZON

	# Landmark hierarchy
	if not cur_lm_id.is_empty() or nname == "HeroLandmarks":
		return CAT_LANDMARK

	# Plinth / foundation / retaining / buttress / bridge pier
	if low.contains("plinth") or low.contains("foundation") or low.contains("buttress") or low.contains("retaining") or low.contains("pedestal") or low.contains("parapet") or low.contains("balustrade") or low.contains("aqueductpier"):
		return CAT_PLINTH

	# City terrace slabs & masonry road connectors
	if nname in ["TerracedTerrain", "CapitalTerraceMesh", "CapitalTerraceBody", "SliceMasonryArchitecture", "SculptedAqueductGorgeCore"] or nname.begins_with("TerraceCol_") or nname.begins_with("ConnectorCol_"):
		return CAT_CITY_SLAB

	# Procedural voxel terrain chunks
	if nname in ["ProceduralTerrainChunks", "SeedTerrainStreamer", "VoxelSurfaceMesh", "TerrainJoltBody", "ChunkMeshBuilder"] or nname.begins_with("TerrainChunk_"):
		return CAT_TERRAIN

	# Buildings & modular megacity kits (evaluated BEFORE foliage so `mc09_..._stair_spine` or
	# `c3_eb_bld_canopy_herb_tea_house` are never misclassified as foliage!)
	if nname in ["DistrictBuildingsV1", "MegacityKitModules", "SliceFramingCottages"] or low.begins_with("pilotv5_") or low.begins_with("v1_") or low.begins_with("v03_") or low.begins_with("kit_") or low.begins_with("mc"):
		return CAT_BUILDING

	# Foliage & flora (explicit foliage roots or strict word-token flora names; never override buildings/plinths/landmarks)
	if nname in ["SeedHabitatRenderer", "CoastalBluffGrove", "SliceSculptedTreesAndFlora", "BiomeCatalogScatter"]:
		return CAT_FOLIAGE
	if anc_cat != CAT_BUILDING and anc_cat != CAT_PLINTH and anc_cat != CAT_LANDMARK and anc_cat != CAT_CITY_SLAB and _is_foliage_node_name(nname):
		return CAT_FOLIAGE

	return anc_cat


func _is_foliage_node_name(nname: String) -> bool:
	var low: String = nname.to_lower()
	# Exclude non-flora architectural / street / timber furniture items whose material or word overlaps (e.g. street_well, stair_spine, oak_ale_cask, TrestleOakFrame)
	if low.contains("street") or low.contains("spine") or low.contains("stair") or low.contains("cask") or low.contains("barrel") or low.contains("trestle") or low.contains("bench") or low.contains("bld_") or low.contains("house") or low.contains("shop") or low.contains("well"):
		return false
	# Tokenize on underscores, hyphens, spaces, digits, and CamelCase transitions
	var tokens: Array[String] = []
	var cur: String = ""
	for i: int in range(nname.length()):
		var ch: String = nname.substr(i, 1)
		var code: int = nname.unicode_at(i)
		var is_upper: bool = (code >= 65 and code <= 90)
		var is_lower: bool = (code >= 97 and code <= 122)
		if is_upper:
			if not cur.is_empty():
				tokens.append(cur)
			cur = ch.to_lower()
		elif is_lower:
			cur += ch
		else:
			if not cur.is_empty():
				tokens.append(cur)
				cur = ""
	if not cur.is_empty():
		tokens.append(cur)
	for tok: String in tokens:
		if tok in ["tree", "trees", "pine", "pines", "oak", "fir", "spruce", "larch", "cypress", "cedar", "maple", "willow", "cherry", "ginkgo", "birch", "beech", "shrub", "shrubs", "bush", "bushes", "flora", "flr", "canopy", "foliage", "grass", "tuft", "tufts", "wildflower", "wildflowers", "clover", "reed", "reeds", "fern", "ferns", "hydrangea", "bracken", "ivy", "sapling", "grove"]:
			return true
	return false


func _parse_landmark_id(nname: String) -> String:
	if nname.length() >= 4 and nname[0] == "L" and nname[3] == "_":
		var d1: int = nname.unicode_at(1)
		var d2: int = nname.unicode_at(2)
		if d1 >= 48 and d1 <= 57 and d2 >= 48 and d2 <= 57:
			return nname.substr(0, 3)
	return ""


func _is_water_mesh(mi: MeshInstance3D, cat: int) -> bool:
	if cat != CAT_HYDRO:
		return false
	var low: String = str(mi.name).to_lower()
	if low.contains("water") or low.contains("sea") or low.contains("meniscus"):
		return true
	var mat: Material = mi.material_override
	if mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
		mat = mi.mesh.surface_get_material(0)
	if mat is ShaderMaterial:
		var sh: Shader = (mat as ShaderMaterial).shader
		if sh != null and str(sh.resource_path).to_lower().contains("water"):
			return true
	return false


func _count_mesh_triangles(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	if mesh is PrimitiveMesh:
		var arrs: Array = (mesh as PrimitiveMesh).get_mesh_arrays()
		if arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array:
			var idx: PackedInt32Array = arrs[Mesh.ARRAY_INDEX] as PackedInt32Array
			if idx.size() >= 3:
				return idx.size() / 3
		if arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
			return (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
		return 0
	var total: int = 0
	var sc: int = mesh.get_surface_count()
	for s: int in range(sc):
		if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var ilen: int = mesh.surface_get_array_index_len(s)
		if ilen >= 3:
			total += ilen / 3
		else:
			total += mesh.surface_get_array_len(s) / 3
	return total


func _record_mesh_instance(
	mi: MeshInstance3D,
	cat: int,
	lm_id: String,
	bldg_id: String,
	bldg_root: Node3D
) -> void:
	if mi.mesh == null:
		return
	var tcount: int = _count_mesh_triangles(mi.mesh)
	if tcount <= 0:
		return

	var xform: Transform3D = mi.global_transform
	var local_aabb: AABB = mi.mesh.get_aabb()
	var world_aabb: AABB = _transform_aabb(local_aabb, xform)
	var is_water: bool = _is_water_mesh(mi, cat)

	var owner_name: String = _resolve_descriptive_owner_name(mi, lm_id, bldg_id)

	var cname: String = CATEGORY_NAMES[cat]
	_tri_counts_by_cat[cname] = int(_tri_counts_by_cat.get(cname, 0)) + tcount
	_mesh_counts_by_cat[cname] = int(_mesh_counts_by_cat.get(cname, 0)) + 1

	var entry_idx: int = _mesh_entries.size()
	var span_xz: float = maxf(world_aabb.size.x, world_aabb.size.z)
	var is_terrain_chunk: bool = (cat == CAT_TERRAIN and owner_name.begins_with("TerrainChunk_"))
	var is_continuous: bool = (cat == CAT_HORIZON) or (cat == CAT_CITY_SLAB and span_xz > 80.0) or (cat == CAT_TERRAIN and not is_terrain_chunk and span_xz > 80.0)

	_mesh_entries.append({
		"idx": entry_idx,
		"node_name": str(mi.name),
		"owner_name": owner_name,
		"owner_name_id": _intern_node_name(owner_name),
		"category": cat,
		"landmark_id": lm_id,
		"building_id": bldg_id,
		"mesh": mi.mesh,
		"world_xform": xform,
		"inv_xform": Transform3D.IDENTITY,
		"world_aabb": world_aabb,
		"tri_count": tcount,
		"is_water": is_water,
		"is_multimesh_inst": false,
		"is_terrain_chunk": is_terrain_chunk,
		"is_continuous": is_continuous,
		"unpacked": false,
		"tris": PackedVector3Array(),
		"normals": PackedVector3Array(),
		"subgrid": {},
	})

	if not lm_id.is_empty():
		if not _landmark_meshes.has(lm_id):
			_landmark_meshes[lm_id] = []
		(_landmark_meshes[lm_id] as Array).append(entry_idx)
		if _landmark_aabbs.has(lm_id):
			_landmark_aabbs[lm_id] = (_landmark_aabbs[lm_id] as AABB).merge(world_aabb)
		else:
			_landmark_aabbs[lm_id] = world_aabb

	if bldg_root != null:
		var par: Node = bldg_root.get_parent()
		var par_name: String = str(par.name) if par != null else ""
		var bkey: String = "%s::%s" % [par_name, bldg_id]
		if _building_groups.has(bkey):
			((_building_groups[bkey] as Dictionary)["mesh_indices"] as Array).append(entry_idx)


func _record_multimesh_instance(mmi: MultiMeshInstance3D, cat: int, lm_id: String) -> void:
	var mm: MultiMesh = mmi.multimesh
	if mm == null or mm.mesh == null or mm.instance_count <= 0:
		return
	var ic: int = mm.visible_instance_count if (mm.visible_instance_count >= 0 and mm.visible_instance_count < mm.instance_count) else mm.instance_count
	if ic <= 0:
		return

	var base_tris: int = _count_mesh_triangles(mm.mesh)
	if base_tris <= 0:
		return

	var world_xform: Transform3D = mmi.global_transform
	var entry_id: String = str(mmi.get_meta("entry_id", ""))
	var unpacked: Dictionary = _recover_multimesh_transforms(mmi, mm, entry_id, world_xform, ic)
	var tsrc: String = str(unpacked["transform_source"])
	var xforms: Array = unpacked["transforms"] as Array

	_multimesh_stats["batch_count"] = int(_multimesh_stats["batch_count"]) + 1
	_multimesh_stats["total_instances"] = int(_multimesh_stats["total_instances"]) + ic
	var srcs: Dictionary = _multimesh_stats["sources"] as Dictionary
	srcs[tsrc] = int(srcs.get(tsrc, 0)) + ic

	if tsrc == "headless_dummy_identity_unrecovered":
		_multimesh_stats["unrecovered_dummy_instances"] = int(_multimesh_stats["unrecovered_dummy_instances"]) + ic
		return

	_multimesh_stats["recovered_instances"] = int(_multimesh_stats["recovered_instances"]) + xforms.size()
	var cname: String = CATEGORY_NAMES[cat]
	_tri_counts_by_cat[cname] = int(_tri_counts_by_cat.get(cname, 0)) + base_tris * xforms.size()
	_mesh_counts_by_cat[cname] = int(_mesh_counts_by_cat.get(cname, 0)) + 1

	var local_aabb: AABB = mm.mesh.get_aabb()
	var owner_name: String = str(mmi.name)
	var owner_id: int = _intern_node_name(owner_name)

	# Register significant instances (height >= 0.8m) as lightweight instanced raycast proxies
	for i: int in range(xforms.size()):
		var ixf: Transform3D = xforms[i] as Transform3D
		var waabb: AABB = _transform_aabb(local_aabb, ixf)
		if waabb.size.y < 0.8 and waabb.size.x < 1.2 and waabb.size.z < 1.2:
			continue
		var entry_idx: int = _mesh_entries.size()
		_mesh_entries.append({
			"idx": entry_idx,
			"node_name": "%s#%d" % [owner_name, i],
			"owner_name": owner_name,
			"owner_name_id": owner_id,
			"category": cat,
			"landmark_id": lm_id,
			"building_id": "",
			"mesh": mm.mesh,
			"world_xform": ixf,
			"inv_xform": ixf.affine_inverse(),
			"world_aabb": waabb,
			"tri_count": base_tris,
			"is_water": false,
			"is_multimesh_inst": true,
			"is_terrain_chunk": false,
			"is_continuous": false,
			"unpacked": false,
			"tris": PackedVector3Array(),
			"normals": PackedVector3Array(),
			"subgrid": {},
		})


func _recover_multimesh_transforms(
	mmi: MultiMeshInstance3D,
	mm: MultiMesh,
	entry_id: String,
	world_xform: Transform3D,
	ic: int
) -> Dictionary:
	var out: Array = []

	# Tier A1: explicit meta instance_transforms_12
	if mmi.has_meta("instance_transforms_12"):
		var raw12: Variant = mmi.get_meta("instance_transforms_12")
		if (raw12 is Array or raw12 is PackedFloat32Array) and raw12.size() >= ic * 12:
			out.resize(ic)
			for i: int in range(ic):
				var b: int = i * 12
				var lxf := Transform3D(
					Basis(
						Vector3(float(raw12[b + 0]), float(raw12[b + 1]), float(raw12[b + 2])),
						Vector3(float(raw12[b + 3]), float(raw12[b + 4]), float(raw12[b + 5])),
						Vector3(float(raw12[b + 6]), float(raw12[b + 7]), float(raw12[b + 8]))
					),
					Vector3(float(raw12[b + 9]), float(raw12[b + 10]), float(raw12[b + 11]))
				)
				out[i] = world_xform * lxf
			return {"transforms": out, "transform_source": "meta_instance_transforms_12"}

	# Tier A2: explicit meta instance_transforms
	if mmi.has_meta("instance_transforms"):
		var raw_xfs: Variant = mmi.get_meta("instance_transforms")
		if raw_xfs is Array and (raw_xfs as Array).size() >= ic:
			var xarr: Array = raw_xfs as Array
			out.resize(ic)
			for i: int in range(ic):
				var lxf: Transform3D = xarr[i] as Transform3D if (xarr[i] is Transform3D) else Transform3D.IDENTITY
				out[i] = world_xform * lxf
			return {"transforms": out, "transform_source": "meta_instance_transforms"}

	# Tier B1: MultiMesh GPU buffer (works on Metal/Vulkan; dummy identity under --headless)
	var non_id: bool = false
	for p: int in range(mini(ic, 8)):
		if mm.get_instance_transform(p) != Transform3D.IDENTITY:
			non_id = true
			break
	if non_id:
		out.resize(ic)
		for i: int in range(ic):
			out[i] = world_xform * mm.get_instance_transform(i)
		return {"transforms": out, "transform_source": "multimesh_gpu_buffer"}

	# Tier B2: MultiMesh packed float buffer
	var stride: int = 12 + (4 if mm.use_colors else 0) + (4 if mm.use_custom_data else 0)
	var buf: PackedFloat32Array = mm.buffer
	if buf.size() >= ic * stride:
		var nonzero: bool = false
		for p: int in range(mini(ic, 8)):
			var bo: int = p * stride
			if absf(buf[bo + 3]) > 1e-5 or absf(buf[bo + 7]) > 1e-5 or absf(buf[bo + 11]) > 1e-5:
				nonzero = true
				break
		if nonzero:
			out.resize(ic)
			for i: int in range(ic):
				var bo: int = i * stride
				var lxf := Transform3D(
					Basis(
						Vector3(buf[bo + 0], buf[bo + 4], buf[bo + 8]),
						Vector3(buf[bo + 1], buf[bo + 5], buf[bo + 9]),
						Vector3(buf[bo + 2], buf[bo + 6], buf[bo + 10])
					),
					Vector3(buf[bo + 3], buf[bo + 7], buf[bo + 11])
				)
				out[i] = world_xform * lxf
			return {"transforms": out, "transform_source": "multimesh_packed_buffer"}

	# Tier C1: Ancestor SeedCityDresser.get_placed_props()
	var dresser_anc: Node = _find_ancestor_with_method(mmi, "get_placed_props")
	if dresser_anc != null and not entry_id.is_empty():
		var dkey: int = dresser_anc.get_instance_id()
		if not _city_dresser_mm_cache.has(dkey):
			_city_dresser_mm_cache[dkey] = _build_city_dresser_mm_cache(dresser_anc)
		var by_eid: Dictionary = _city_dresser_mm_cache[dkey] as Dictionary
		if by_eid.has(entry_id):
			var recs: Array = by_eid[entry_id] as Array
			if recs.size() >= ic:
				out.resize(ic)
				for i: int in range(ic):
					out[i] = world_xform * (recs[i] as Transform3D)
				return {"transforms": out, "transform_source": "city_dresser_placed_props"}

	# Tier C2: Ancestor SeedMicroLandscapeRuntime._scatter_items
	var scatter_anc: Node = _find_ancestor_with_property(mmi, "_scatter_items")
	if scatter_anc != null and str(mmi.name).begins_with("Scatter_"):
		var skey: int = scatter_anc.get_instance_id()
		if not _micro_scatter_mm_cache.has(skey):
			_micro_scatter_mm_cache[skey] = _build_micro_scatter_mm_cache(scatter_anc)
		var mkind: String = str(mmi.name).substr(8)
		var by_kind: Dictionary = _micro_scatter_mm_cache[skey] as Dictionary
		if by_kind.has(mkind):
			var s_entries: Array = by_kind[mkind] as Array
			if s_entries.size() >= ic:
				out.resize(ic)
				for i: int in range(ic):
					out[i] = world_xform * (s_entries[i] as Transform3D)
				return {"transforms": out, "transform_source": "micro_landscape_scatter_items"}

	# Tier D: Unrecovered dummy identity under headless (honestly reported, never fabricated!)
	return {"transforms": [], "transform_source": "headless_dummy_identity_unrecovered"}


func _build_city_dresser_mm_cache(dresser: Node) -> Dictionary:
	var out: Dictionary = {}
	var props_raw: Variant = dresser.call("get_placed_props")
	if not (props_raw is Array):
		return out
	var proto_cache_raw: Variant = dresser.get("_prototype_cache")
	var proto_cache: Dictionary = proto_cache_raw as Dictionary if (proto_cache_raw is Dictionary) else {}
	for p_raw: Variant in (props_raw as Array):
		if not (p_raw is Dictionary):
			continue
		var rec: Dictionary = p_raw as Dictionary
		if str(rec.get("mode", "")) != "multimesh":
			continue
		var eid: String = str(rec.get("entry_id", ""))
		if eid.is_empty():
			continue
		var lift: float = 0.010
		if proto_cache.has(eid) and proto_cache[eid] is Dictionary:
			var bounds_v: Variant = (proto_cache[eid] as Dictionary).get("bounds", null)
			if bounds_v is AABB:
				var b: AABB = bounds_v as AABB
				if eid == "c10_urb_irongrate_storm_drain":
					lift = -b.position.y + 0.004
				elif b.size.length_squared() >= 1e-5 and absf(b.position.y) <= 2.0:
					lift = -b.position.y + 0.010
		var pos: Vector3 = rec.get("pos", Vector3.ZERO) as Vector3
		var rot_y: float = float(rec.get("rot_y", 0.0))
		var sc: float = float(rec.get("scale", 1.0))
		var xf := Transform3D(Basis(Vector3.UP, rot_y).scaled(Vector3(sc, sc, sc)), pos + Vector3(0.0, lift, 0.0))
		if not out.has(eid):
			out[eid] = []
		(out[eid] as Array).append(xf)
	return out


func _build_micro_scatter_mm_cache(micro_rt: Node) -> Dictionary:
	var out: Dictionary = {}
	var raw_items: Variant = micro_rt.get("_scatter_items")
	if not (raw_items is Array):
		return out
	for item_raw: Variant in (raw_items as Array):
		if not (item_raw is Dictionary):
			continue
		var item: Dictionary = item_raw as Dictionary
		if str(item.get("hydrated_from", "")) != "sculpted_multimesh":
			continue
		var kind: String = str(item.get("kind", ""))
		if kind.is_empty():
			continue
		var wpos: Vector3 = item.get("world_pos", Vector3.ZERO) as Vector3
		var yaw: float = float(item.get("yaw", 0.0))
		var sc: float = clampf(float(item.get("scale", 1.0)), 0.25, 2.5)
		var xf := Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(sc, sc, sc)), wpos)
		if not out.has(kind):
			out[kind] = []
		(out[kind] as Array).append(xf)
	return out


# ------------------------------------------------------------------------------
# 2. On-Demand Triangle Unpacking & Spatial Acceleration
# ------------------------------------------------------------------------------

func _unpack_mesh_triangles_raw(mesh: Mesh, xform: Transform3D, apply_xform: bool) -> Dictionary:
	var verts: PackedVector3Array = PackedVector3Array()
	var norms: PackedVector3Array = PackedVector3Array()
	if mesh == null:
		return {"tris": verts, "normals": norms}

	if mesh is PrimitiveMesh:
		var arrs: Array = (mesh as PrimitiveMesh).get_mesh_arrays()
		_append_surface_arrays(arrs, xform, apply_xform, verts, norms)
	else:
		var sc: int = mesh.get_surface_count()
		for s: int in range(sc):
			if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
				continue
			var arrs: Array = mesh.surface_get_arrays(s)
			_append_surface_arrays(arrs, xform, apply_xform, verts, norms)

	return {"tris": verts, "normals": norms}


func _append_surface_arrays(
	arrs: Array,
	xform: Transform3D,
	apply_xform: bool,
	verts_out: PackedVector3Array,
	norms_out: PackedVector3Array
) -> void:
	if arrs.size() <= Mesh.ARRAY_VERTEX or not (arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array):
		return
	var src_v: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
	if src_v.size() < 3:
		return

	var has_idx: bool = (arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array and (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).size() >= 3)
	if has_idx:
		var idx: PackedInt32Array = arrs[Mesh.ARRAY_INDEX] as PackedInt32Array
		var tri_n: int = idx.size() / 3
		for t: int in range(tri_n):
			var b: int = t * 3
			var i0: int = idx[b]
			var i1: int = idx[b + 1]
			var i2: int = idx[b + 2]
			if i0 < 0 or i1 < 0 or i2 < 0 or i0 >= src_v.size() or i1 >= src_v.size() or i2 >= src_v.size():
				continue
			var v0: Vector3 = xform * src_v[i0] if apply_xform else src_v[i0]
			var v1: Vector3 = xform * src_v[i1] if apply_xform else src_v[i1]
			var v2: Vector3 = xform * src_v[i2] if apply_xform else src_v[i2]
			var cr: Vector3 = (v1 - v0).cross(v2 - v0)
			var lsq: float = cr.length_squared()
			if lsq < 1e-12:
				continue
			verts_out.append(v0)
			verts_out.append(v1)
			verts_out.append(v2)
			norms_out.append(cr / sqrt(lsq))
	else:
		var tri_n: int = src_v.size() / 3
		for t: int in range(tri_n):
			var b: int = t * 3
			var v0: Vector3 = xform * src_v[b] if apply_xform else src_v[b]
			var v1: Vector3 = xform * src_v[b + 1] if apply_xform else src_v[b + 1]
			var v2: Vector3 = xform * src_v[b + 2] if apply_xform else src_v[b + 2]
			var cr: Vector3 = (v1 - v0).cross(v2 - v0)
			var lsq: float = cr.length_squared()
			if lsq < 1e-12:
				continue
			verts_out.append(v0)
			verts_out.append(v1)
			verts_out.append(v2)
			norms_out.append(cr / sqrt(lsq))


func _ensure_entry_unpacked(entry: Dictionary) -> void:
	if bool(entry["unpacked"]):
		return
	entry["unpacked"] = true
	var mesh: Mesh = entry["mesh"] as Mesh
	if bool(entry["is_multimesh_inst"]):
		var mid: int = mesh.get_instance_id()
		if not _shared_mesh_tris_cache.has(mid):
			var raw_local: Dictionary = _unpack_mesh_triangles_raw(mesh, Transform3D.IDENTITY, false)
			_shared_mesh_tris_cache[mid] = raw_local
		var shared: Dictionary = _shared_mesh_tris_cache[mid] as Dictionary
		entry["tris"] = shared["tris"]
		entry["normals"] = shared["normals"]
		return

	var xform: Transform3D = entry["world_xform"] as Transform3D
	var raw_w: Dictionary = _unpack_mesh_triangles_raw(mesh, xform, true)
	var tris: PackedVector3Array = raw_w["tris"] as PackedVector3Array
	entry["tris"] = tris
	entry["normals"] = raw_w["normals"]

	var tcount: int = tris.size() / 3
	if tcount > 96:
		var waabb: AABB = entry["world_aabb"] as AABB
		var span_xz: float = maxf(waabb.size.x, waabb.size.z)
		var sub_cell: float = clampf(span_xz / 6.0, 2.0, 64.0)
		entry["subgrid"] = _build_tri_grid_2d(tris, sub_cell)


func _build_tri_grid_2d(tris: PackedVector3Array, cell_size: float) -> Dictionary:
	var cells: Dictionary = {}
	var cell_min_y: Dictionary = {}
	var cell_max_y: Dictionary = {}
	var inv_cs: float = 1.0 / maxf(cell_size, 0.25)
	var min_cx: int = 100000000
	var max_cx: int = -100000000
	var min_cz: int = 100000000
	var max_cz: int = -100000000

	var tri_n: int = tris.size() / 3
	for t: int in range(tri_n):
		var b: int = t * 3
		var v0: Vector3 = tris[b]
		var v1: Vector3 = tris[b + 1]
		var v2: Vector3 = tris[b + 2]
		var x0: float = minf(v0.x, minf(v1.x, v2.x))
		var x1: float = maxf(v0.x, maxf(v1.x, v2.x))
		var y0: float = minf(v0.y, minf(v1.y, v2.y))
		var y1: float = maxf(v0.y, maxf(v1.y, v2.y))
		var z0: float = minf(v0.z, minf(v1.z, v2.z))
		var z1: float = maxf(v0.z, maxf(v1.z, v2.z))

		var cx0: int = int(floor(x0 * inv_cs))
		var cx1: int = int(floor(x1 * inv_cs))
		var cz0: int = int(floor(z0 * inv_cs))
		var cz1: int = int(floor(z1 * inv_cs))
		if cx0 < min_cx:
			min_cx = cx0
		if cx1 > max_cx:
			max_cx = cx1
		if cz0 < min_cz:
			min_cz = cz0
		if cz1 > max_cz:
			max_cz = cz1

		for cz: int in range(cz0, cz1 + 1):
			for cx: int in range(cx0, cx1 + 1):
				var ck: int = _cell_key(cx, cz)
				if not cells.has(ck):
					cells[ck] = PackedInt32Array([t])
					cell_min_y[ck] = y0
					cell_max_y[ck] = y1
				else:
					var arr: PackedInt32Array = cells[ck] as PackedInt32Array
					arr.append(t)
					cells[ck] = arr
					if y0 < float(cell_min_y[ck]):
						cell_min_y[ck] = y0
					if y1 > float(cell_max_y[ck]):
						cell_max_y[ck] = y1

	return {
		"cell_size": cell_size,
		"inv_cs": inv_cs,
		"min_cx": min_cx,
		"max_cx": max_cx,
		"min_cz": min_cz,
		"max_cz": max_cz,
		"cells": cells,
		"min_y": cell_min_y,
		"max_y": cell_max_y,
	}


func _build_raycast_acceleration() -> void:
	_visit_stamps = PackedInt32Array()
	_visit_stamps.resize(_mesh_entries.size())
	_visit_stamps.fill(0)

	_terrain_chunk_min_cx = 100000000
	_terrain_chunk_max_cx = -100000000
	_terrain_chunk_min_cz = 100000000
	_terrain_chunk_max_cz = -100000000

	_discrete_min_cx = 100000000
	_discrete_max_cx = -100000000
	_discrete_min_cz = 100000000
	_discrete_max_cz = -100000000

	for i: int in range(_mesh_entries.size()):
		var entry: Dictionary = _mesh_entries[i]
		if bool(entry["is_water"]):
			continue
		var waabb: AABB = entry["world_aabb"] as AABB

		if bool(entry["is_continuous"]):
			var raw_w: Dictionary = _unpack_mesh_triangles_raw(entry["mesh"] as Mesh, entry["world_xform"] as Transform3D, true)
			var tris: PackedVector3Array = raw_w["tris"] as PackedVector3Array
			entry["tris"] = tris
			entry["normals"] = raw_w["normals"]
			entry["unpacked"] = true
			if tris.is_empty():
				continue
			var span: float = maxf(waabb.size.x, waabb.size.z)
			var cs: float = 192.0 if span > 2600.0 else (64.0 if span > 900.0 else 32.0)
			var grid: Dictionary = _build_tri_grid_2d(tris, cs)
			grid["entry_idx"] = i
			grid["category"] = int(entry["category"])
			grid["owner_name"] = str(entry["owner_name"])
			grid["landmark_id"] = str(entry["landmark_id"])
			grid["world_aabb"] = waabb
			_continuous_grids.append(grid)
		elif bool(entry["is_terrain_chunk"]):
			var inv32: float = 1.0 / 32.0
			var cx0: int = int(floor(waabb.position.x * inv32))
			var cx1: int = int(floor(waabb.end.x * inv32))
			var cz0: int = int(floor(waabb.position.z * inv32))
			var cz1: int = int(floor(waabb.end.z * inv32))
			_terrain_chunk_min_cx = mini(_terrain_chunk_min_cx, cx0)
			_terrain_chunk_max_cx = maxi(_terrain_chunk_max_cx, cx1)
			_terrain_chunk_min_cz = mini(_terrain_chunk_min_cz, cz0)
			_terrain_chunk_max_cz = maxi(_terrain_chunk_max_cz, cz1)
			for cz: int in range(cz0, cz1 + 1):
				for cx: int in range(cx0, cx1 + 1):
					var ck: int = _cell_key(cx, cz)
					if not _terrain_chunk_grid.has(ck):
						_terrain_chunk_grid[ck] = PackedInt32Array([i])
					else:
						var arr: PackedInt32Array = _terrain_chunk_grid[ck] as PackedInt32Array
						arr.append(i)
						_terrain_chunk_grid[ck] = arr
		else:
			var inv64: float = 1.0 / 64.0
			var cx0: int = int(floor(waabb.position.x * inv64))
			var cx1: int = int(floor(waabb.end.x * inv64))
			var cz0: int = int(floor(waabb.position.z * inv64))
			var cz1: int = int(floor(waabb.end.z * inv64))
			_discrete_min_cx = mini(_discrete_min_cx, cx0)
			_discrete_max_cx = maxi(_discrete_max_cx, cx1)
			_discrete_min_cz = mini(_discrete_min_cz, cz0)
			_discrete_max_cz = maxi(_discrete_max_cz, cz1)
			for cz: int in range(cz0, cz1 + 1):
				for cx: int in range(cx0, cx1 + 1):
					var ck: int = _cell_key(cx, cz)
					if not _discrete_grid.has(ck):
						_discrete_grid[ck] = PackedInt32Array([i])
					else:
						var arr: PackedInt32Array = _discrete_grid[ck] as PackedInt32Array
						arr.append(i)
						_discrete_grid[ck] = arr


func _build_pilot_support_grids() -> void:
	var pad: float = 16.0
	var px0: float = _pilot_bounds[0] - pad
	var pz0: float = _pilot_bounds[1] - pad
	var px1: float = _pilot_bounds[2] + pad
	var pz1: float = _pilot_bounds[3] + pad
	var inv_cs: float = 1.0 / 4.0

	for i: int in range(_mesh_entries.size()):
		var entry: Dictionary = _mesh_entries[i]
		if bool(entry["is_water"]) or bool(entry["is_multimesh_inst"]):
			continue
		var cat: int = int(entry["category"])
		var is_support: bool = (cat == CAT_TERRAIN or cat == CAT_CITY_SLAB or cat == CAT_PLINTH)
		var is_upper: bool = (cat == CAT_BUILDING or cat == CAT_LANDMARK)
		if not is_support and not is_upper:
			continue

		var waabb: AABB = entry["world_aabb"] as AABB
		if waabb.end.x < px0 or waabb.position.x > px1 or waabb.end.z < pz0 or waabb.position.z > pz1:
			continue

		_ensure_entry_unpacked(entry)
		var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
		var norms: PackedVector3Array = entry["normals"] as PackedVector3Array
		var owner_id: int = int(entry["owner_name_id"])
		var tri_n: int = tris.size() / 3

		for t: int in range(tri_n):
			var b: int = t * 3
			var v0: Vector3 = tris[b]
			var v1: Vector3 = tris[b + 1]
			var v2: Vector3 = tris[b + 2]
			var tx0: float = minf(v0.x, minf(v1.x, v2.x))
			var tx1: float = maxf(v0.x, maxf(v1.x, v2.x))
			var tz0: float = minf(v0.z, minf(v1.z, v2.z))
			var tz1: float = maxf(v0.z, maxf(v1.z, v2.z))
			if tx1 < px0 or tx0 > px1 or tz1 < pz0 or tz0 > pz1:
				continue
			# Vertical walls have zero XZ projection area and cannot be hit by vertical rays
			var n: Vector3 = norms[t]
			if absf(n.y) < 0.05:
				continue

			var cx0: int = int(floor(tx0 * inv_cs))
			var cx1: int = int(floor(tx1 * inv_cs))
			var cz0: int = int(floor(tz0 * inv_cs))
			var cz1: int = int(floor(tz1 * inv_cs))

			if is_support:
				var tidx: int = _pilot_sup_norms.size()
				_pilot_sup_verts.append(v0)
				_pilot_sup_verts.append(v1)
				_pilot_sup_verts.append(v2)
				_pilot_sup_norms.append(n)
				_pilot_sup_cats.append(cat)
				_pilot_sup_nodes.append(owner_id)
				for cz: int in range(cz0, cz1 + 1):
					for cx: int in range(cx0, cx1 + 1):
						var ck: int = _cell_key(cx, cz)
						if not _pilot_sup_cells.has(ck):
							_pilot_sup_cells[ck] = PackedInt32Array([tidx])
						else:
							var arr: PackedInt32Array = _pilot_sup_cells[ck] as PackedInt32Array
							arr.append(tidx)
							_pilot_sup_cells[ck] = arr
			else:
				var tidx: int = _pilot_up_norms.size()
				_pilot_up_verts.append(v0)
				_pilot_up_verts.append(v1)
				_pilot_up_verts.append(v2)
				_pilot_up_norms.append(n)
				_pilot_up_cats.append(cat)
				_pilot_up_nodes.append(owner_id)
				for cz: int in range(cz0, cz1 + 1):
					for cx: int in range(cx0, cx1 + 1):
						var ck: int = _cell_key(cx, cz)
						if not _pilot_up_cells.has(ck):
							_pilot_up_cells[ck] = PackedInt32Array([tidx])
						else:
							var arr: PackedInt32Array = _pilot_up_cells[ck] as PackedInt32Array
							arr.append(tidx)
							_pilot_up_cells[ck] = arr


# ------------------------------------------------------------------------------
# 3. Pilot Ground Elevation, Contiguous Flat Plane BFS & Slope Distribution
# ------------------------------------------------------------------------------

func _sample_vertical_column(
	wx: float,
	wz: float,
	verts: PackedVector3Array,
	norms: PackedVector3Array,
	cats: PackedInt32Array,
	nodes: PackedInt32Array,
	cells: Dictionary
) -> Array[Dictionary]:
	var hits: Array[Dictionary] = []
	var cx: int = int(floor(wx * 0.25))
	var cz: int = int(floor(wz * 0.25))
	var ck: int = _cell_key(cx, cz)
	if not cells.has(ck):
		return hits
	var bucket: PackedInt32Array = cells[ck] as PackedInt32Array
	for bi: int in range(bucket.size()):
		var t: int = bucket[bi]
		var b: int = t * 3
		var v0: Vector3 = verts[b]
		var v1: Vector3 = verts[b + 1]
		var v2: Vector3 = verts[b + 2]

		var y_hit: float = _intersect_vertical_tri_xz(wx, wz, v0, v1, v2)
		if is_nan(y_hit):
			continue
		hits.append({
			"y": y_hit,
			"ny": norms[t].y,
			"cat": cats[t],
			"node_id": nodes[t],
		})
	return hits


static func _intersect_vertical_tri_xz(wx: float, wz: float, v0: Vector3, v1: Vector3, v2: Vector3) -> float:
	var x0: float = v0.x
	var z0: float = v0.z
	var x1: float = v1.x
	var z1: float = v1.z
	var x2: float = v2.x
	var z2: float = v2.z

	if wx < minf(x0, minf(x1, x2)) - 1e-4 or wx > maxf(x0, maxf(x1, x2)) + 1e-4:
		return NAN
	if wz < minf(z0, minf(z1, z2)) - 1e-4 or wz > maxf(z0, maxf(z1, z2)) + 1e-4:
		return NAN

	var dx1: float = x1 - x0
	var dz1: float = z1 - z0
	var dx2: float = x2 - x0
	var dz2: float = z2 - z0
	var denom: float = dx1 * dz2 - dz1 * dx2
	if absf(denom) < 1e-9:
		return NAN
	var inv_d: float = 1.0 / denom
	var rx: float = wx - x0
	var rz: float = wz - z0
	var u: float = (rx * dz2 - rz * dx2) * inv_d
	if u < -1e-4 or u > 1.0001:
		return NAN
	var v: float = (dx1 * rz - dz1 * rx) * inv_d
	if v < -1e-4 or (u + v) > 1.0001:
		return NAN
	return v0.y + u * (v1.y - v0.y) + v * (v2.y - v0.y)


func _analyze_pilot_ground(step_m: float, flat_tol_m: float, exclude_protected: bool) -> Dictionary:
	var x_min: float = _pilot_bounds[0]
	var z_min: float = _pilot_bounds[1]
	var x_max: float = _pilot_bounds[2]
	var z_max: float = _pilot_bounds[3]

	var nx: int = maxi(4, int(floor((x_max - x_min) / step_m)))
	var nz: int = maxi(4, int(floor((z_max - z_min) / step_m)))
	var total_cells: int = nx * nz
	var cell_area: float = step_m * step_m

	var grid_y: PackedFloat32Array = PackedFloat32Array()
	grid_y.resize(total_cells)
	grid_y.fill(NAN)

	var grid_tri_slope: PackedFloat32Array = PackedFloat32Array()
	grid_tri_slope.resize(total_cells)
	grid_tri_slope.fill(0.0)

	var grid_cat: PackedInt32Array = PackedInt32Array()
	grid_cat.resize(total_cells)
	grid_cat.fill(-1)

	var grid_has_bldg: PackedByteArray = PackedByteArray()
	grid_has_bldg.resize(total_cells)
	grid_has_bldg.fill(0)

	var grid_protected: PackedByteArray = PackedByteArray()
	grid_protected.resize(total_cells)
	grid_protected.fill(0)

	# 1. Sample topmost real ground surface per grid cell
	for iz: int in range(nz):
		var wz: float = z_min + (float(iz) + 0.5) * step_m
		for ix: int in range(nx):
			var wx: float = x_min + (float(ix) + 0.5) * step_m
			var idx: int = iz * nx + ix

			var sup_hits: Array[Dictionary] = _sample_vertical_column(
				wx, wz, _pilot_sup_verts, _pilot_sup_norms, _pilot_sup_cats, _pilot_sup_nodes, _pilot_sup_cells
			)
			if sup_hits.is_empty():
				continue

			var best_y: float = -1e18
			var best_ny: float = 1.0
			var best_cat: int = -1
			for h: Dictionary in sup_hits:
				var hy: float = float(h["y"])
				var hny: float = float(h["ny"])
				# Prefer upward-facing faces; allow double-sided if abs(ny) >= 0.25
				if absf(hny) < 0.25:
					continue
				if hy > best_y:
					best_y = hy
					best_ny = absf(hny)
					best_cat = int(h["cat"])

			if best_cat < 0:
				continue

			grid_y[idx] = best_y
			grid_tri_slope[idx] = rad_to_deg(acos(clampf(best_ny, 0.0, 1.0)))
			grid_cat[idx] = best_cat

			if _is_point_in_protected_exclusions(wx, wz):
				grid_protected[idx] = 1

			# Check if a building/landmark sits on this ground cell (for open flat plane metric)
			var up_hits: Array[Dictionary] = _sample_vertical_column(
				wx, wz, _pilot_up_verts, _pilot_up_norms, _pilot_up_cats, _pilot_up_nodes, _pilot_up_cells
			)
			for uh: Dictionary in up_hits:
				var uy: float = float(uh["y"])
				if uy >= best_y - 0.5 and uy <= best_y + 18.0:
					grid_has_bldg[idx] = 1
					break

	# 2. Compute true macro slope combining triangle normal and finite-difference height gradient
	# (crucial for stepped voxel cliffs where step tops have Vector3.UP normals!)
	var grid_slope: PackedFloat32Array = PackedFloat32Array()
	grid_slope.resize(total_cells)
	grid_slope.fill(NAN)

	var walkable_ys: Array[float] = []
	var flat_walkable_ys: Array[float] = []
	var dry_count: int = 0
	var flat_count: int = 0
	var mod_count: int = 0
	var cliff_count: int = 0

	var sb_x0: float = _south_bluff_bounds[0]
	var sb_z0: float = _south_bluff_bounds[1]
	var sb_x1: float = _south_bluff_bounds[2]
	var sb_z1: float = _south_bluff_bounds[3]
	var sb_dry_count: int = 0
	var sb_flat_count: int = 0
	var sb_mod_count: int = 0
	var sb_cliff_count: int = 0

	for iz: int in range(nz):
		var wz: float = z_min + (float(iz) + 0.5) * step_m
		for ix: int in range(nx):
			var idx: int = iz * nx + ix
			var cy: float = grid_y[idx]
			if is_nan(cy):
				continue

			var max_grad: float = 0.0
			var gx_sum: float = 0.0
			var gx_n: int = 0
			var gz_sum: float = 0.0
			var gz_n: int = 0

			if ix > 0 and not is_nan(grid_y[idx - 1]):
				var d: float = absf(cy - grid_y[idx - 1]) / step_m
				gx_sum += (cy - grid_y[idx - 1]) / step_m
				gx_n += 1
				max_grad = maxf(max_grad, d)
			if ix + 1 < nx and not is_nan(grid_y[idx + 1]):
				var d: float = absf(grid_y[idx + 1] - cy) / step_m
				gx_sum += (grid_y[idx + 1] - cy) / step_m
				gx_n += 1
				max_grad = maxf(max_grad, d)
			if iz > 0 and not is_nan(grid_y[idx - nx]):
				var d: float = absf(cy - grid_y[idx - nx]) / step_m
				gz_sum += (cy - grid_y[idx - nx]) / step_m
				gz_n += 1
				max_grad = maxf(max_grad, d)
			if iz + 1 < nz and not is_nan(grid_y[idx + nx]):
				var d: float = absf(grid_y[idx + nx] - cy) / step_m
				gz_sum += (grid_y[idx + nx] - cy) / step_m
				gz_n += 1
				max_grad = maxf(max_grad, d)

			var central_grad: float = 0.0
			if gx_n > 0 or gz_n > 0:
				var gx: float = gx_sum / float(maxi(gx_n, 1))
				var gz: float = gz_sum / float(maxi(gz_n, 1))
				central_grad = sqrt(gx * gx + gz * gz)

			# Use central difference gradient (smoothly captures stepped terrain & slopes)
			# and catch vertical cliff edges where one-sided step jump is steep
			var eff_grad: float = maxf(central_grad, max_grad * 0.85)
			var macro_deg: float = rad_to_deg(atan(eff_grad))
			var sdeg: float = maxf(grid_tri_slope[idx], macro_deg)
			grid_slope[idx] = sdeg

			if cy < 0.05:
				continue

			dry_count += 1
			if sdeg < 10.0:
				flat_count += 1
			elif sdeg < 45.0:
				mod_count += 1
			else:
				cliff_count += 1

			if sdeg < 45.0:
				walkable_ys.append(cy)
				if sdeg < 10.0:
					flat_walkable_ys.append(cy)

			var wx: float = x_min + (float(ix) + 0.5) * step_m
			if wx >= sb_x0 and wx <= sb_x1 and wz >= sb_z0 and wz <= sb_z1:
				# South bluff natural cliff band (exclude city_slab road connectors/terraces)
				if grid_cat[idx] == CAT_TERRAIN:
					sb_dry_count += 1
					if sdeg < 10.0:
						sb_flat_count += 1
					elif sdeg < 45.0:
						sb_mod_count += 1
					else:
						sb_cliff_count += 1

	# 3. Walkable elevation quantiles & distinct flat terrace tiers
	walkable_ys.sort()
	flat_walkable_ys.sort()
	var min_y: float = walkable_ys[0] if not walkable_ys.is_empty() else 0.0
	var max_y: float = walkable_ys[walkable_ys.size() - 1] if not walkable_ys.is_empty() else 0.0
	var p10_y: float = _percentile_sorted(walkable_ys, 0.10)
	var p50_y: float = _percentile_sorted(walkable_ys, 0.50)
	var p90_y: float = _percentile_sorted(walkable_ys, 0.90)
	var tiers_info: Dictionary = _count_distinct_elevation_tiers(flat_walkable_ys, cell_area, 1.5, 64.0)

	# 4. Contiguous same-elevation open flat plane BFS (tolerance 0.15 m)
	var bfs_open_nonprot: Dictionary = _bfs_largest_flat_plane(
		nx, nz, x_min, z_min, step_m, grid_y, grid_slope, grid_cat, grid_has_bldg, grid_protected,
		flat_tol_m, true, exclude_protected
	)
	var bfs_nonprot: Dictionary = _bfs_largest_flat_plane(
		nx, nz, x_min, z_min, step_m, grid_y, grid_slope, grid_cat, grid_has_bldg, grid_protected,
		flat_tol_m, false, exclude_protected
	)
	var bfs_raw: Dictionary = _bfs_largest_flat_plane(
		nx, nz, x_min, z_min, step_m, grid_y, grid_slope, grid_cat, grid_has_bldg, grid_protected,
		flat_tol_m, false, false
	)

	# 5. South bluff contiguous steep vertical drops >= 12 m
	var bluff_drops: Dictionary = _measure_south_bluff_vertical_drops(
		nx, nz, x_min, z_min, step_m, grid_y, grid_slope, grid_cat
	)

	var dry_denom: float = float(maxi(dry_count, 1))
	var sb_denom: float = float(maxi(sb_dry_count, 1))

	return {
		"elevation": {
			"sample_count": walkable_ys.size(),
			"total_dry_cells": dry_count,
			"grid_step_m": step_m,
			"min_y": _r3(min_y),
			"p10_y": _r3(p10_y),
			"p50_y": _r3(p50_y),
			"p90_y": _r3(p90_y),
			"max_y": _r3(max_y),
			"p90_minus_p10_m": _r3(p90_y - p10_y),
			"distinct_elevation_tier_count": int(tiers_info["count"]),
			"elevation_tier_centers_m": tiers_info["centers_m"],
		},
		"flat_plane": {
			"tolerance_m": flat_tol_m,
			"largest_open_nonprotected_m2": _r2(float(bfs_open_nonprot["largest_area_m2"])),
			"largest_nonprotected_m2": _r2(float(bfs_nonprot["largest_area_m2"])),
			"largest_raw_m2": _r2(float(bfs_raw["largest_area_m2"])),
			"top_open_nonprotected_planes": bfs_open_nonprot["top_components"],
			"top_raw_planes": bfs_raw["top_components"],
		},
		"slope": {
			"dry_cell_count": dry_count,
			"pct_flat_lt_10deg": _r2(100.0 * float(flat_count) / dry_denom),
			"pct_moderate_10_45deg": _r2(100.0 * float(mod_count) / dry_denom),
			"pct_cliff_ge_45deg": _r2(100.0 * float(cliff_count) / dry_denom),
			"south_bluff_natural_cell_count": sb_dry_count,
			"south_bluff_pct_flat_lt_10deg": _r2(100.0 * float(sb_flat_count) / sb_denom) if sb_dry_count > 0 else 0.0,
			"south_bluff_pct_moderate_10_45deg": _r2(100.0 * float(sb_mod_count) / sb_denom) if sb_dry_count > 0 else 0.0,
			"south_bluff_pct_cliff_ge_45deg": _r2(100.0 * float(sb_cliff_count) / sb_denom) if sb_dry_count > 0 else 0.0,
			"south_bluff_vertical_drops_ge_12m_count": int(bluff_drops["drop_segments_ge_12m"]),
			"south_bluff_max_steep_drop_m": _r2(float(bluff_drops["max_steep_drop_m"])),
			"south_bluff_drop_segments": bluff_drops["segments"],
		},
	}


func _bfs_largest_flat_plane(
	nx: int,
	nz: int,
	x_min: float,
	z_min: float,
	step_m: float,
	grid_y: PackedFloat32Array,
	grid_slope: PackedFloat32Array,
	grid_cat: PackedInt32Array,
	grid_has_bldg: PackedByteArray,
	grid_protected: PackedByteArray,
	tol_m: float,
	exclude_buildings: bool,
	exclude_protected: bool
) -> Dictionary:
	var total: int = nx * nz
	var cell_area: float = step_m * step_m
	var visited: PackedByteArray = PackedByteArray()
	visited.resize(total)
	visited.fill(0)

	var components: Array[Dictionary] = []
	var queue: PackedInt32Array = PackedInt32Array()

	for start_idx: int in range(total):
		if visited[start_idx] != 0:
			continue
		var sy: float = grid_y[start_idx]
		var ss: float = grid_slope[start_idx]
		if is_nan(sy) or is_nan(ss) or sy < 0.05 or ss >= 10.0:
			continue
		if exclude_buildings and grid_has_bldg[start_idx] != 0:
			continue
		if exclude_protected and grid_protected[start_idx] != 0:
			continue

		visited[start_idx] = 1
		queue.clear()
		queue.append(start_idx)
		var qhead: int = 0
		var count: int = 0
		var y_sum: float = 0.0
		var min_ix: int = start_idx % nx
		var max_ix: int = min_ix
		var min_iz: int = start_idx / nx
		var max_iz: int = min_iz
		var cat_counts: Dictionary = {}

		while qhead < queue.size():
			var cur: int = queue[qhead]
			qhead += 1
			var cy: float = grid_y[cur]
			count += 1
			y_sum += cy

			var cix: int = cur % nx
			var ciz: int = cur / nx
			if cix < min_ix:
				min_ix = cix
			if cix > max_ix:
				max_ix = cix
			if ciz < min_iz:
				min_iz = ciz
			if ciz > max_iz:
				max_iz = ciz
			var cc: int = grid_cat[cur]
			cat_counts[cc] = int(cat_counts.get(cc, 0)) + 1

			# 4-connected neighbors
			var nbs: Array[int] = []
			if cix > 0:
				nbs.append(cur - 1)
			if cix + 1 < nx:
				nbs.append(cur + 1)
			if ciz > 0:
				nbs.append(cur - nx)
			if ciz + 1 < nz:
				nbs.append(cur + nx)

			for nb: int in nbs:
				if visited[nb] != 0:
					continue
				var ny: float = grid_y[nb]
				var ns: float = grid_slope[nb]
				if is_nan(ny) or is_nan(ns) or ny < 0.05 or ns >= 10.0:
					continue
				if exclude_buildings and grid_has_bldg[nb] != 0:
					continue
				if exclude_protected and grid_protected[nb] != 0:
					continue
				# Both local step and anchor-elevation check prevent shallow ramp chaining
				if absf(ny - cy) <= tol_m and absf(ny - sy) <= tol_m:
					visited[nb] = 1
					queue.append(nb)

		if count >= 4:
			var dom_cat: int = CAT_OTHER
			var dom_n: int = -1
			for ck_v: Variant in cat_counts.keys():
				var cn: int = int(cat_counts[ck_v])
				if cn > dom_n:
					dom_n = cn
					dom_cat = int(ck_v)
			components.append({
				"area_m2": _r2(float(count) * cell_area),
				"cell_count": count,
				"mean_y": _r2(y_sum / float(count)),
				"bounds_xz": [
					_r1(x_min + float(min_ix) * step_m),
					_r1(z_min + float(min_iz) * step_m),
					_r1(x_min + float(max_ix + 1) * step_m),
					_r1(z_min + float(max_iz + 1) * step_m),
				],
				"dominant_category": CATEGORY_NAMES[dom_cat] if (dom_cat >= 0 and dom_cat < CATEGORY_NAMES.size()) else "other",
			})

	components.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return float(a["area_m2"]) > float(b["area_m2"])
	)
	var largest: float = float(components[0]["area_m2"]) if not components.is_empty() else 0.0
	var top3: Array[Dictionary] = []
	for i: int in range(mini(components.size(), 3)):
		top3.append(components[i])
	return {
		"largest_area_m2": largest,
		"component_count": components.size(),
		"top_components": top3,
	}


func _measure_south_bluff_vertical_drops(
	nx: int,
	nz: int,
	x_min: float,
	z_min: float,
	step_m: float,
	grid_y: PackedFloat32Array,
	grid_slope: PackedFloat32Array,
	grid_cat: PackedInt32Array
) -> Dictionary:
	var sb_x0: float = _south_bluff_bounds[0]
	var sb_z0: float = _south_bluff_bounds[1]
	var sb_x1: float = _south_bluff_bounds[2]
	var sb_z1: float = _south_bluff_bounds[3]

	var ix0: int = clampi(int(floor((sb_x0 - x_min) / step_m)), 0, nx - 1)
	var ix1: int = clampi(int(ceil((sb_x1 - x_min) / step_m)), 0, nx - 1)
	var iz0: int = clampi(int(floor((sb_z0 - z_min) / step_m)), 0, nz - 1)
	var iz1: int = clampi(int(ceil((sb_z1 - z_min) / step_m)), 0, nz - 1)

	# For each X column along the south bluff, find max contiguous steep natural cliff vertical drop
	var col_max_drop: Array[float] = []
	var col_drop_x: Array[float] = []
	var col_drop_z_top: Array[float] = []
	var max_overall_drop: float = 0.0

	for ix: int in range(ix0, ix1 + 1):
		var wx: float = x_min + (float(ix) + 0.5) * step_m
		var run_y_max: float = -1e18
		var run_y_min: float = 1e18
		var run_active: bool = false
		var best_col_drop: float = 0.0
		var best_col_z: float = sb_z0

		for iz: int in range(iz0, iz1 + 1):
			var idx: int = iz * nx + ix
			var cy: float = grid_y[idx]
			var cs: float = grid_slope[idx]
			# Only count natural cliff terrain (not artificial vertical city_slab wall boxes)
			var is_steep_nat: bool = (not is_nan(cy) and not is_nan(cs) and grid_cat[idx] == CAT_TERRAIN and cs >= 45.0)
			if is_steep_nat:
				if not run_active:
					run_active = true
					run_y_max = cy
					run_y_min = cy
				else:
					run_y_max = maxf(run_y_max, cy)
					run_y_min = minf(run_y_min, cy)
				var d: float = run_y_max - run_y_min
				if d > best_col_drop:
					best_col_drop = d
					best_col_z = z_min + (float(iz) + 0.5) * step_m
			else:
				run_active = false

		col_max_drop.append(best_col_drop)
		col_drop_x.append(wx)
		col_drop_z_top.append(best_col_z)
		max_overall_drop = maxf(max_overall_drop, best_col_drop)

	# Group contiguous X columns with steep drop >= 12 m into distinct cliff segments (allow <= 4m gap)
	var segments: Array[Dictionary] = []
	var in_seg: bool = false
	var seg_x0: float = 0.0
	var seg_x1: float = 0.0
	var seg_max_drop: float = 0.0
	var seg_z: float = 0.0
	var gap_cols: int = 0

	for k: int in range(col_max_drop.size()):
		var d: float = col_max_drop[k]
		if d >= 12.0:
			if not in_seg:
				in_seg = true
				seg_x0 = col_drop_x[k]
				seg_x1 = col_drop_x[k]
				seg_max_drop = d
				seg_z = col_drop_z_top[k]
				gap_cols = 0
			else:
				seg_x1 = col_drop_x[k]
				if d > seg_max_drop:
					seg_max_drop = d
					seg_z = col_drop_z_top[k]
				gap_cols = 0
		elif in_seg:
			gap_cols += 1
			if gap_cols > 2:
				segments.append({
					"x_range": [_r1(seg_x0), _r1(seg_x1)],
					"width_m": _r1(seg_x1 - seg_x0 + step_m),
					"z_m": _r1(seg_z),
					"max_vertical_drop_m": _r2(seg_max_drop),
				})
				in_seg = false

	if in_seg:
		segments.append({
			"x_range": [_r1(seg_x0), _r1(seg_x1)],
			"width_m": _r1(seg_x1 - seg_x0 + step_m),
			"z_m": _r1(seg_z),
			"max_vertical_drop_m": _r2(seg_max_drop),
		})

	return {
		"drop_segments_ge_12m": segments.size(),
		"max_steep_drop_m": max_overall_drop,
		"segments": segments,
	}


func _count_distinct_elevation_tiers(
	sorted_ys: Array[float],
	cell_area: float,
	min_sep_m: float,
	min_tier_area_m2: float
) -> Dictionary:
	if sorted_ys.is_empty():
		return {"count": 0, "centers_m": []}
	var bin_w: float = 0.5
	var bins: Dictionary = {}
	for y: float in sorted_ys:
		var bi: int = int(floor(y / bin_w))
		bins[bi] = int(bins.get(bi, 0)) + 1

	var min_cells: int = maxi(1, int(ceil(min_tier_area_m2 / maxf(cell_area, 0.25))))
	# Greedy mode clustering: pick heaviest bin, merge neighbors within +/- min_sep_m
	var candidates: Array[Dictionary] = []
	for bi_v: Variant in bins.keys():
		var bi: int = int(bi_v)
		candidates.append({"bin": bi, "y": (float(bi) + 0.5) * bin_w, "count": int(bins[bi_v])})
	candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return int(a["count"]) > int(b["count"])
	)

	var claimed: Dictionary = {}
	var tier_centers: Array[float] = []
	for c: Dictionary in candidates:
		var bi: int = int(c["bin"])
		if claimed.has(bi):
			continue
		var cy: float = float(c["y"])
		# Sum all unclaimed cells within +/- (min_sep_m * 0.5)
		var half_bins: int = int(ceil((min_sep_m * 0.5) / bin_w))
		var total_c: int = 0
		var y_weighted: float = 0.0
		for d: int in range(-half_bins, half_bins + 1):
			var nbi: int = bi + d
			if bins.has(nbi) and not claimed.has(nbi):
				var cnt: int = int(bins[nbi])
				total_c += cnt
				y_weighted += ((float(nbi) + 0.5) * bin_w) * float(cnt)
		if total_c < min_cells:
			continue
		var center_y: float = y_weighted / float(total_c)
		# Verify separation from already-accepted tier centers
		var too_close: bool = false
		for existing_y: float in tier_centers:
			if absf(center_y - existing_y) < min_sep_m:
				too_close = true
				break
		if too_close:
			continue
		for d: int in range(-half_bins, half_bins + 1):
			claimed[bi + d] = true
		tier_centers.append(_r2(center_y))

	tier_centers.sort()
	return {"count": tier_centers.size(), "centers_m": tier_centers}


# ------------------------------------------------------------------------------
# 4. Building Grounding Gap (mm)
# ------------------------------------------------------------------------------

func _analyze_building_grounding() -> Dictionary:
	var pilot_corner_gaps: Array[float] = []
	var all_corner_gaps: Array[float] = []
	var pilot_bldg_records: Array[Dictionary] = []
	var all_bldg_records: Array[Dictionary] = []
	var pilot_base_ys: Array[float] = []

	var px0: float = _pilot_bounds[0]
	var pz0: float = _pilot_bounds[1]
	var px1: float = _pilot_bounds[2]
	var pz1: float = _pilot_bounds[3]

	for bkey_v: Variant in _building_groups.keys():
		var grp: Dictionary = _building_groups[bkey_v] as Dictionary
		var bnode: Node3D = grp["node"] as Node3D
		var mindices: Array = grp["mesh_indices"] as Array
		if bnode == null or not is_instance_valid(bnode) or mindices.is_empty():
			continue

		var root_xf: Transform3D = bnode.global_transform
		var root_inv: Transform3D = root_xf.affine_inverse()

		# Compute tight local bounds from actual visible triangles
		var lmin := Vector3(INF, INF, INF)
		var lmax := Vector3(-INF, -INF, -INF)
		var local_pts: PackedVector3Array = PackedVector3Array()

		for ei_v: Variant in mindices:
			var entry: Dictionary = _mesh_entries[int(ei_v)]
			_ensure_entry_unpacked(entry)
			var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
			for vi: int in range(tris.size()):
				var lp: Vector3 = root_inv * tris[vi]
				local_pts.append(lp)
				if lp.x < lmin.x:
					lmin.x = lp.x
				if lp.y < lmin.y:
					lmin.y = lp.y
				if lp.z < lmin.z:
					lmin.z = lp.z
				if lp.x > lmax.x:
					lmax.x = lp.x
				if lp.y > lmax.y:
					lmax.y = lp.y
				if lp.z > lmax.z:
					lmax.z = lp.z

		if local_pts.is_empty() or is_inf(lmin.y):
			continue

		# Isolate ground-floor foundation XZ footprint (vertices within 1.5m of bottom)
		var fmin_x: float = INF
		var fmax_x: float = -INF
		var fmin_z: float = INF
		var fmax_z: float = -INF
		var foot_band_y: float = lmin.y + 1.5
		for vi: int in range(local_pts.size()):
			var lp: Vector3 = local_pts[vi]
			if lp.y <= foot_band_y:
				if lp.x < fmin_x:
					fmin_x = lp.x
				if lp.x > fmax_x:
					fmax_x = lp.x
				if lp.z < fmin_z:
					fmin_z = lp.z
				if lp.z > fmax_z:
					fmax_z = lp.z
		if is_inf(fmin_x):
			fmin_x = lmin.x
			fmax_x = lmax.x
			fmin_z = lmin.z
			fmax_z = lmax.z

		# Slight inset (0.15m) inside outer masonry face to sample foundation corner underside
		var inset_x: float = minf(0.15, (fmax_x - fmin_x) * 0.15)
		var inset_z: float = minf(0.15, (fmax_z - fmin_z) * 0.15)
		var local_corners: Array[Vector3] = [
			Vector3(fmin_x + inset_x, lmin.y, fmin_z + inset_z),
			Vector3(fmax_x - inset_x, lmin.y, fmin_z + inset_z),
			Vector3(fmax_x - inset_x, lmin.y, fmax_z - inset_z),
			Vector3(fmin_x + inset_x, lmin.y, fmax_z - inset_z),
		]

		var ctr_w: Vector3 = root_xf * Vector3((fmin_x + fmax_x) * 0.5, lmin.y, (fmin_z + fmax_z) * 0.5)
		var in_pilot: bool = (ctr_w.x >= px0 and ctr_w.x <= px1 and ctr_w.z >= pz0 and ctr_w.z <= pz1)

		var max_bldg_gap_mm: float = 0.0
		var min_support_y: float = INF
		var valid_corners: int = 0
		var corners_gt_25: int = 0

		for lc: Vector3 in local_corners:
			var wc: Vector3 = root_xf * lc
			var sup_y: float = _query_support_below_world(wc.x, wc.y + 0.65, wc.z)
			if is_nan(sup_y):
				continue
			valid_corners += 1
			min_support_y = minf(min_support_y, sup_y)
			var gap_mm: float = _r2(maxf(0.0, (wc.y - sup_y) * 1000.0))
			if gap_mm > max_bldg_gap_mm:
				max_bldg_gap_mm = gap_mm
			if gap_mm > 25.05:
				corners_gt_25 += 1
			all_corner_gaps.append(gap_mm)
			if in_pilot:
				pilot_corner_gaps.append(gap_mm)

		if valid_corners == 0:
			continue

		var rec: Dictionary = {
			"id": str(grp["id"]),
			"category": str(grp["category"]),
			"parent_group": str(grp["parent_group"]),
			"in_pilot": in_pilot,
			"bottom_y_m": _r3(ctr_w.y),
			"min_support_y_m": _r3(min_support_y),
			"max_corner_gap_mm": _r2(max_bldg_gap_mm),
			"corners_tested": valid_corners,
			"corners_exceeding_25mm": corners_gt_25,
		}
		all_bldg_records.append(rec)
		if in_pilot:
			pilot_bldg_records.append(rec)
			pilot_base_ys.append(ctr_w.y)

	return {
		"pilot": _summarize_grounding_group(pilot_bldg_records, pilot_corner_gaps, pilot_base_ys),
		"all_visible": _summarize_grounding_group(all_bldg_records, all_corner_gaps, []),
	}


func _query_support_below_world(wx: float, start_y: float, wz: float) -> float:
	# Fast path inside pilot region
	if wx >= _pilot_bounds[0] - 12.0 and wx <= _pilot_bounds[2] + 12.0 and wz >= _pilot_bounds[1] - 12.0 and wz <= _pilot_bounds[3] + 12.0:
		var hits: Array[Dictionary] = _sample_vertical_column(
			wx, wz, _pilot_sup_verts, _pilot_sup_norms, _pilot_sup_cats, _pilot_sup_nodes, _pilot_sup_cells
		)
		var best: float = -1e18
		for h: Dictionary in hits:
			var hy: float = float(h["y"])
			if hy <= start_y and hy > best:
				best = hy
		if best > -1e17:
			return best

	# World 3D downward raycast against terrain + city_slab + plinth (and horizon fallback outside Ring 0)
	var rhit: Dictionary = _raycast_3d(Vector3(wx, start_y, wz), Vector3(0.0, -1.0, 0.0), 120.0, FILTER_SUPPORT_WITH_HORIZON)
	if bool(rhit["hit"]):
		return start_y - float(rhit["t"])
	return NAN


func _summarize_grounding_group(
	bldg_records: Array[Dictionary],
	corner_gaps: Array[float],
	base_ys: Array[float]
) -> Dictionary:
	corner_gaps.sort()
	var bldg_gt_25: int = 0
	var corners_gt_25: int = 0
	for r: Dictionary in bldg_records:
		if float(r["max_corner_gap_mm"]) > 25.05:
			bldg_gt_25 += 1
		corners_gt_25 += int(r["corners_exceeding_25mm"])

	bldg_records.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return float(a["max_corner_gap_mm"]) > float(b["max_corner_gap_mm"])
	)
	var worst: Array[Dictionary] = []
	for i: int in range(mini(bldg_records.size(), 5)):
		worst.append(bldg_records[i])

	var distinct_base_tiers: int = 0
	if not base_ys.is_empty():
		base_ys.sort()
		var centers: Array[float] = []
		for y: float in base_ys:
			var matched: bool = false
			for cy: float in centers:
				if absf(y - cy) < 1.5:
					matched = true
					break
			if not matched:
				centers.append(y)
		distinct_base_tiers = centers.size()

	return {
		"building_count": bldg_records.size(),
		"corner_count": corner_gaps.size(),
		"max_gap_mm": _r2(corner_gaps[corner_gaps.size() - 1]) if not corner_gaps.is_empty() else 0.0,
		"p95_gap_mm": _r2(_percentile_sorted(corner_gaps, 0.95)),
		"p50_gap_mm": _r2(_percentile_sorted(corner_gaps, 0.50)),
		"buildings_exceeding_25mm": bldg_gt_25,
		"corners_exceeding_25mm": corners_gt_25,
		"distinct_base_tier_count": distinct_base_tiers,
		"worst_buildings": worst,
	}


# ------------------------------------------------------------------------------
# 5. Multi-Layer Support Check (Under-Arch / Under-Bridge Clearances)
# ------------------------------------------------------------------------------

func _analyze_multilayer_support(step_m: float) -> Dictionary:
	var x_min: float = _pilot_bounds[0]
	var z_min: float = _pilot_bounds[1]
	var x_max: float = _pilot_bounds[2]
	var z_max: float = _pilot_bounds[3]

	var nx: int = maxi(4, int(floor((x_max - x_min) / step_m)))
	var nz: int = maxi(4, int(floor((z_max - z_min) / step_m)))
	var total: int = nx * nz
	var cell_area: float = step_m * step_m

	# Cell flags: 0 = none, 1 = natural_rock_arch (terrain over terrain), 2 = bridge_or_arch (structure over ground)
	var ml_kind: PackedByteArray = PackedByteArray()
	ml_kind.resize(total)
	ml_kind.fill(0)

	var ml_clearance: PackedFloat32Array = PackedFloat32Array()
	ml_clearance.resize(total)
	ml_clearance.fill(0.0)

	var ml_low_y: PackedFloat32Array = PackedFloat32Array()
	ml_low_y.resize(total)
	ml_low_y.fill(0.0)

	var ml_high_y: PackedFloat32Array = PackedFloat32Array()
	ml_high_y.resize(total)
	ml_high_y.fill(0.0)

	var ml_upper_node: PackedInt32Array = PackedInt32Array()
	ml_upper_node.resize(total)
	ml_upper_node.fill(-1)

	var passable_cells: int = 0

	for iz: int in range(nz):
		var wz: float = z_min + (float(iz) + 0.5) * step_m
		for ix: int in range(nx):
			var wx: float = x_min + (float(ix) + 0.5) * step_m
			var idx: int = iz * nx + ix

			var sup_hits: Array[Dictionary] = _sample_vertical_column(
				wx, wz, _pilot_sup_verts, _pilot_sup_norms, _pilot_sup_cats, _pilot_sup_nodes, _pilot_sup_cells
			)
			if sup_hits.is_empty():
				continue
			var up_hits: Array[Dictionary] = _sample_vertical_column(
				wx, wz, _pilot_up_verts, _pilot_up_norms, _pilot_up_cats, _pilot_up_nodes, _pilot_up_cells
			)

			# Merge and sort all solid hits by Y ascending
			var all_h: Array[Dictionary] = []
			for h: Dictionary in sup_hits:
				all_h.append(h)
			for h: Dictionary in up_hits:
				all_h.append(h)
			if all_h.size() < 2:
				continue
			all_h.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
				return float(a["y"]) < float(b["y"])
			)

			# Track exact solid enclosure depth from bottom to top:
			# crossing a downward-facing underside (ny <= -0.45) enters solid geometry;
			# crossing an upward-facing top surface (ny >= 0.45) exits solid geometry.
			# Only pairs with open air (inside_solid == 0) above low_h and >= 2.2m up to
			# the upper span's underside count as real passable under-arch / under-bridge clearances!
			var inside_solid: int = 0
			for k: int in range(all_h.size() - 1):
				var low_h: Dictionary = all_h[k]
				var low_ny: float = float(low_h["ny"])
				var low_cat: int = int(low_h["cat"])
				var low_y: float = float(low_h["y"])

				if low_ny <= -0.45:
					inside_solid += 1
					continue
				if low_ny >= 0.45:
					inside_solid = maxi(0, inside_solid - 1)

				# Check if any coplanar downward-facing face sits within +/- 0.08m (solid box resting right on low_y)
				var coplanar_down: bool = false
				for ck: int in range(k + 1, all_h.size()):
					var ch: Dictionary = all_h[ck]
					if float(ch["y"]) - low_y > 0.08:
						break
					if float(ch["ny"]) <= -0.45:
						coplanar_down = true
						break

				if inside_solid > 0 or coplanar_down:
					continue
				if low_y < 0.0:
					continue
				if low_ny < 0.707 or (low_cat != CAT_TERRAIN and low_cat != CAT_CITY_SLAB and low_cat != CAT_PLINTH):
					continue

				# Find first solid surface strictly above low_y + 0.08m
				var next_k: int = k + 1
				while next_k < all_h.size() and float(all_h[next_k]["y"]) - low_y <= 0.08:
					next_k += 1
				if next_k >= all_h.size():
					break

				var next_h: Dictionary = all_h[next_k]
				var next_y: float = float(next_h["y"])
				var next_ny: float = float(next_h["ny"])
				var clearance: float = next_y - low_y
				if clearance < 2.2 or clearance > 32.0:
					continue

				# Must hit a true downward-facing ceiling/soffit of an upper span with a solid top above it
				if next_ny > -0.45:
					continue

				var has_upper_span: bool = false
				var upper_top_y: float = next_y
				var upper_cat: int = int(next_h["cat"])
				var upper_nid: int = int(next_h["node_id"])
				for m: int in range(next_k + 1, all_h.size()):
					var top_h: Dictionary = all_h[m]
					var ty: float = float(top_h["y"])
					if ty > next_y + 0.15 and float(top_h["ny"]) >= 0.5:
						has_upper_span = true
						upper_top_y = ty
						upper_cat = int(top_h["cat"])
						upper_nid = int(top_h["node_id"])
						break
				if not has_upper_span:
					continue

				var kflag: int = 1 if (low_cat == CAT_TERRAIN and upper_cat == CAT_TERRAIN) else 2
				if kflag == 2 and (upper_cat == CAT_BUILDING or upper_cat == CAT_LANDMARK):
					var un: String = _node_name_table[upper_nid].to_lower() if upper_nid >= 0 else ""
					if not (un.contains("bridge") or un.contains("arch") or un.contains("aqueduct") or un.contains("gate") or un.contains("l05") or un.contains("l09") or un.contains("l11") or un.contains("l14")):
						continue

				ml_kind[idx] = kflag
				ml_clearance[idx] = clearance
				ml_low_y[idx] = low_y
				ml_high_y[idx] = upper_top_y
				ml_upper_node[idx] = upper_nid
				passable_cells += 1
				break

	# BFS connected regions of passable multi-layer cells
	var visited: PackedByteArray = PackedByteArray()
	visited.resize(total)
	visited.fill(0)
	var rock_arch_count: int = 0
	var bridge_arch_count: int = 0
	var passages: Array[Dictionary] = []
	var queue: PackedInt32Array = PackedInt32Array()

	for sidx: int in range(total):
		if visited[sidx] != 0 or ml_kind[sidx] == 0:
			continue
		var target_k: int = ml_kind[sidx]
		visited[sidx] = 1
		queue.clear()
		queue.append(sidx)
		var qh: int = 0
		var cnt: int = 0
		var sx: float = 0.0
		var sz: float = 0.0
		var min_clr: float = INF
		var max_clr: float = 0.0
		var sum_low: float = 0.0
		var sum_hi: float = 0.0
		var rep_nid: int = ml_upper_node[sidx]

		while qh < queue.size():
			var cur: int = queue[qh]
			qh += 1
			var cix: int = cur % nx
			var ciz: int = cur / nx
			cnt += 1
			sx += x_min + (float(cix) + 0.5) * step_m
			sz += z_min + (float(ciz) + 0.5) * step_m
			min_clr = minf(min_clr, ml_clearance[cur])
			max_clr = maxf(max_clr, ml_clearance[cur])
			sum_low += ml_low_y[cur]
			sum_hi += ml_high_y[cur]

			var nbs: Array[int] = []
			if cix > 0:
				nbs.append(cur - 1)
			if cix + 1 < nx:
				nbs.append(cur + 1)
			if ciz > 0:
				nbs.append(cur - nx)
			if ciz + 1 < nz:
				nbs.append(cur + nx)
			for nb: int in nbs:
				if visited[nb] == 0 and ml_kind[nb] == target_k:
					visited[nb] = 1
					queue.append(nb)

		var area: float = float(cnt) * cell_area
		if area < 4.0:
			continue
		if target_k == 1:
			rock_arch_count += 1
		else:
			bridge_arch_count += 1
		passages.append({
			"kind": "natural_rock_arch" if target_k == 1 else "under_bridge_or_arch",
			"center_xz": [_r1(sx / float(cnt)), _r1(sz / float(cnt))],
			"area_m2": _r2(area),
			"min_clearance_m": _r2(min_clr),
			"max_clearance_m": _r2(max_clr),
			"lower_y_m": _r2(sum_low / float(cnt)),
			"upper_y_m": _r2(sum_hi / float(cnt)),
			"upper_node": _node_name_table[rep_nid] if (rep_nid >= 0 and rep_nid < _node_name_table.size()) else "",
		})

	return {
		"passable_multilayer_cell_count": passable_cells,
		"natural_rock_arch_count": rock_arch_count,
		"under_bridge_or_arch_passage_count": bridge_arch_count,
		"total_passable_clearances": rock_arch_count + bridge_arch_count,
		"detected_passages": passages,
	}


# ------------------------------------------------------------------------------
# 6. Real-Mesh 3D CPU Raycaster & Camera Skyline / Landmark Occlusion Probe
# ------------------------------------------------------------------------------

func _probe_camera(
	cam_cfg: Dictionary,
	azimuth_bins: int,
	raster_cols: int,
	raster_rows: int,
	respect_live_far: bool
) -> Dictionary:
	var cid: String = str(cam_cfg.get("id", "CAM"))
	var cam_pos: Vector3 = _parse_vec3(cam_cfg.get("pos", [0.0, 10.0, 0.0]))
	var look_at: Vector3 = _parse_vec3(cam_cfg.get("look_at", [0.0, 10.0, -100.0]))
	var fov_deg: float = clampf(float(cam_cfg.get("fov_deg", 72.0)), 15.0, 120.0)
	var cfg_far_m: float = clampf(float(cam_cfg.get("far_m", 4500.0)), 100.0, 10000.0)
	var live_far_m: float = float(_live_camera.get("far_m", cfg_far_m)) if bool(_live_camera.get("found", false)) else cfg_far_m
	var live_fov_deg: float = float(_live_camera.get("fov_deg", fov_deg)) if bool(_live_camera.get("found", false)) else fov_deg
	var eff_far_m: float = minf(cfg_far_m, live_far_m) if respect_live_far else cfg_far_m
	var aspect: float = 16.0 / 9.0

	var forward: Vector3 = (look_at - cam_pos).normalized()
	if forward.length_squared() < 1e-6:
		forward = Vector3(0.0, 0.0, -1.0)
	var right: Vector3 = forward.cross(Vector3.UP)
	if right.length_squared() < 1e-6:
		right = Vector3.RIGHT
	else:
		right = right.normalized()
	var up: Vector3 = right.cross(forward).normalized()

	var vfov_rad: float = deg_to_rad(fov_deg)
	var tan_half_v: float = tan(vfov_rad * 0.5)
	var tan_half_h: float = tan_half_v * aspect
	var hfov_deg: float = rad_to_deg(2.0 * atan(tan_half_h))

	# Horizontal center azimuth (0 = -Z North, +90 = +X East)
	var horiz_fwd := Vector2(forward.x, -forward.z)
	if horiz_fwd.length_squared() < 1e-6:
		horiz_fwd = Vector2(0.0, 1.0)
	var center_az_deg: float = rad_to_deg(atan2(horiz_fwd.x, horiz_fwd.y))

	# A. Real-mesh skyline elevation curve across horizontal azimuth bins
	var skyline_bins: Array[Dictionary] = []
	var all_elevs: Array[float] = []
	var hz_elevs: Array[float] = []
	var hz_live_elevs: Array[float] = []
	var clipped_live_far_bins: int = 0

	var half_hfov: float = hfov_deg * 0.5
	for b: int in range(azimuth_bins):
		var frac: float = (float(b) + 0.5) / float(azimuth_bins)
		var az_off: float = lerpf(-half_hfov, half_hfov, frac)
		var world_az_deg: float = center_az_deg + az_off
		var az_rad: float = deg_to_rad(world_az_deg)
		var dir_xz := Vector2(sin(az_rad), -cos(az_rad))

		var all_sky: Dictionary = _find_skyline_elevation_at_azimuth(cam_pos, dir_xz, eff_far_m, FILTER_ALL_SOLID)
		var hz_sky: Dictionary = _find_skyline_elevation_at_azimuth(cam_pos, dir_xz, eff_far_m, FILTER_TERRAIN_HORIZON)

		var all_el: float = float(all_sky["elev_deg"])
		var hz_el: float = float(hz_sky["elev_deg"])
		var hz_dist: float = float(hz_sky["distance_m"])

		var hz_live_el: float = hz_el
		if live_far_m + 1.0 < eff_far_m and bool(hz_sky["hit"]) and hz_dist > live_far_m:
			var hz_live: Dictionary = _find_skyline_elevation_at_azimuth(cam_pos, dir_xz, live_far_m, FILTER_TERRAIN_HORIZON)
			hz_live_el = float(hz_live["elev_deg"])
			if hz_el - hz_live_el > 0.15:
				clipped_live_far_bins += 1

		if bool(all_sky["hit"]):
			all_elevs.append(all_el)
		if bool(hz_sky["hit"]):
			hz_elevs.append(hz_el)
			hz_live_elevs.append(hz_live_el)

		skyline_bins.append({
			"az_offset_deg": _r2(az_off),
			"world_az_deg": _r2(world_az_deg),
			"elev_deg": _r2(all_el),
			"distance_m": _r1(float(all_sky["distance_m"])),
			"hit_category": str(all_sky["category"]),
			"hit_node": str(all_sky["owner_name"]),
			"horizon_only_elev_deg": _r2(hz_el),
			"horizon_only_distance_m": _r1(hz_dist),
		})

	var all_peak_el: float = _arr_max(all_elevs, -90.0)
	var all_min_el: float = _arr_min(all_elevs, 0.0)
	var hz_peak_el: float = _arr_max(hz_elevs, -90.0)
	var hz_min_el: float = _arr_min(hz_elevs, 0.0)
	var hz_live_peak_el: float = _arr_max(hz_live_elevs, -90.0)
	var all_prom: float = maxf(0.0, all_peak_el - all_min_el) if all_elevs.size() >= 2 else 0.0
	var hz_prom: float = maxf(0.0, hz_peak_el - hz_min_el) if hz_elevs.size() >= 2 else 0.0

	# B. Real-mesh viewport depth raster for distinct silhouette depth layers
	var layer_stats: Dictionary = _measure_silhouette_depth_layers(
		cam_pos, forward, right, up, tan_half_h, tan_half_v, eff_far_m, raster_cols, raster_rows
	)

	# C. Per-landmark real-mesh visibility & occlusion (mandatory L18/L20/L17/L19/L08 + camera targets)
	var lm_ids_set: Dictionary = {}
	for mid: String in MANDATORY_LANDMARK_IDS:
		lm_ids_set[mid] = true
	for tid_v: Variant in (cam_cfg.get("target_landmarks", []) as Array):
		var tid: String = str(tid_v).strip_edges()
		if not tid.is_empty():
			lm_ids_set[tid] = true
	var lm_ids: Array = lm_ids_set.keys()
	lm_ids.sort()

	var landmark_reports: Dictionary = {}
	for lid_v: Variant in lm_ids:
		var lid: String = str(lid_v)
		landmark_reports[lid] = _probe_landmark_occlusion(
			lid, cam_pos, forward, right, up, tan_half_h, tan_half_v, eff_far_m, live_far_m
		)

	# Verify camera is above real supporting ground (diagnostic against buried camera poses)
	var ground_at_cam: float = _query_support_below_world(cam_pos.x, cam_pos.y + 40.0, cam_pos.z)
	var cam_above_ground: float = (cam_pos.y - ground_at_cam) if not is_nan(ground_at_cam) else NAN

	return {
		"id": cid,
		"group": str(cam_cfg.get("group", "")),
		"pos": [_r2(cam_pos.x), _r2(cam_pos.y), _r2(cam_pos.z)],
		"look_at": [_r2(look_at.x), _r2(look_at.y), _r2(look_at.z)],
		"fov_deg": _r2(fov_deg),
		"hfov_deg": _r2(hfov_deg),
		"far_m": _r1(cfg_far_m),
		"effective_far_m": _r1(eff_far_m),
		"live_camera_far_m": _r1(live_far_m),
		"live_camera_fov_deg": _r2(live_fov_deg),
		"ground_y_at_camera": _r2(ground_at_cam) if not is_nan(ground_at_cam) else null,
		"camera_height_above_ground_m": _r2(cam_above_ground) if not is_nan(cam_above_ground) else null,
		"camera_underground": (not is_nan(cam_above_ground) and cam_above_ground < -0.15),
		"purpose": str(cam_cfg.get("purpose", "")),
		"skyline_peak_elev_deg": _r2(all_peak_el),
		"skyline_min_elev_deg": _r2(all_min_el),
		"skyline_prominence_deg": _r2(all_prom),
		"horizon_peak_elev_deg": _r2(hz_peak_el),
		"horizon_min_elev_deg": _r2(hz_min_el),
		"horizon_prominence_deg": _r2(hz_prom),
		"horizon_peak_elev_live_far_deg": _r2(hz_live_peak_el),
		"horizon_clipped_by_live_far_bins": clipped_live_far_bins,
		"silhouette_depth_layers_count": int(layer_stats["all_layers_count"]),
		"city_silhouette_layers_count": int(layer_stats["legacy_city_layers_count"]),
		"true_building_layers": int(layer_stats["true_building_layers"]),
		"wall_layers": int(layer_stats["wall_layers"]),
		"city_silhouette_layers": {
			"true_building_layers": int(layer_stats["true_building_layers"]),
			"wall_layers": int(layer_stats["wall_layers"]),
			"legacy_combined_layers": int(layer_stats["legacy_city_layers_count"]),
			"true_building_bands_m": layer_stats["true_building_bands_m"],
			"wall_bands_m": layer_stats["wall_bands_m"],
			"legacy_combined_bands_m": layer_stats["legacy_city_bands_m"],
			"true_building_rays": int(layer_stats["true_building_rays"]),
			"wall_rays": int(layer_stats["wall_rays"]),
			"total_hit_rays": int(layer_stats["total_hit_rays"]),
		},
		"max_vertical_stack_layers": int(layer_stats["max_vertical_stack_layers"]),
		"max_true_building_vertical_stack_layers": int(layer_stats["max_true_building_vertical_stack_layers"]),
		"silhouette_depth_bands_m": layer_stats["all_bands_m"],
		"city_depth_bands_m": layer_stats["legacy_city_bands_m"],
		"true_building_depth_bands_m": layer_stats["true_building_bands_m"],
		"wall_depth_bands_m": layer_stats["wall_bands_m"],
		"landmarks": landmark_reports,
		"skyline_azimuth_bins": skyline_bins,
	}


func _find_skyline_elevation_at_azimuth(
	cam_pos: Vector3,
	dir_xz: Vector2,
	max_t: float,
	filter_mode: int
) -> Dictionary:
	# Compute guaranteed upper elevation bound along this horizontal azimuth ray
	var upper_bound_deg: float = _estimate_azimuth_max_elev_deg(cam_pos, dir_xz, max_t, filter_mode)
	var start_deg: float = clampf(upper_bound_deg + 0.6, -15.0, 58.0)
	var min_deg: float = -18.0
	var coarse_step: float = 0.8

	var hit_deg: float = NAN
	var best_hit: Dictionary = {}
	var e: float = start_deg
	while e >= min_deg:
		var er: float = deg_to_rad(e)
		var ce: float = cos(er)
		var dir := Vector3(dir_xz.x * ce, sin(er), dir_xz.y * ce)
		var rh: Dictionary = _raycast_3d(cam_pos, dir, max_t, filter_mode)
		if bool(rh["hit"]):
			hit_deg = e
			best_hit = rh
			break
		e -= coarse_step

	if is_nan(hit_deg):
		return {
			"hit": false,
			"elev_deg": min_deg,
			"distance_m": max_t,
			"category": "sky",
			"owner_name": "sky",
		}

	# 4-step binary search between [hit_deg, min(start_deg, hit_deg + coarse_step)] (~0.05 deg accuracy)
	var lo: float = hit_deg
	var hi: float = minf(start_deg + 0.2, hit_deg + coarse_step)
	for _it: int in range(4):
		var mid: float = (lo + hi) * 0.5
		var mr: float = deg_to_rad(mid)
		var cm: float = cos(mr)
		var dir := Vector3(dir_xz.x * cm, sin(mr), dir_xz.y * cm)
		var rh: Dictionary = _raycast_3d(cam_pos, dir, max_t, filter_mode)
		if bool(rh["hit"]):
			lo = mid
			best_hit = rh
		else:
			hi = mid

	var hit_cat: int = int(best_hit.get("category", CAT_OTHER))
	return {
		"hit": true,
		"elev_deg": lo,
		"distance_m": float(best_hit.get("t", max_t)),
		"category": CATEGORY_NAMES[hit_cat] if (hit_cat >= 0 and hit_cat < CATEGORY_NAMES.size()) else "other",
		"owner_name": str(best_hit.get("owner_name", "")),
	}


func _estimate_azimuth_max_elev_deg(
	cam_pos: Vector3,
	dir_xz: Vector2,
	max_t: float,
	filter_mode: int
) -> float:
	var best_deg: float = -16.0
	var ox: float = cam_pos.x
	var oy: float = cam_pos.y
	var oz: float = cam_pos.z

	# 1. Continuous terrain / horizon / slab grids
	for grid: Dictionary in _continuous_grids:
		var gcat: int = int(grid["category"])
		if not _cat_allowed_by_filter(gcat, filter_mode):
			continue
		var gaabb: AABB = grid["world_aabb"] as AABB
		var t_range: Vector2 = _ray2d_aabb_xz(ox, oz, dir_xz.x, dir_xz.y, gaabb.position.x, gaabb.position.z, gaabb.end.x, gaabb.end.z, max_t)
		if t_range.x > t_range.y:
			continue
		best_deg = maxf(best_deg, _max_elev_over_continuous_grid(ox, oy, oz, dir_xz, t_range.x, t_range.y, grid))

	# 2. Terrain chunk 32m grid
	if _terrain_chunk_max_cx >= _terrain_chunk_min_cx:
		best_deg = maxf(best_deg, _max_elev_over_entry_grid(
			ox, oy, oz, dir_xz, max_t, filter_mode, _terrain_chunk_grid, 32.0,
			_terrain_chunk_min_cx, _terrain_chunk_max_cx, _terrain_chunk_min_cz, _terrain_chunk_max_cz
		))

	# 3. Discrete 64m grid
	if filter_mode != FILTER_TERRAIN_HORIZON and _discrete_max_cx >= _discrete_min_cx:
		best_deg = maxf(best_deg, _max_elev_over_entry_grid(
			ox, oy, oz, dir_xz, max_t, filter_mode, _discrete_grid, 64.0,
			_discrete_min_cx, _discrete_max_cx, _discrete_min_cz, _discrete_max_cz
		))

	return best_deg


func _max_elev_over_continuous_grid(
	ox: float, oy: float, oz: float,
	dir_xz: Vector2, t_start: float, t_end: float,
	grid: Dictionary
) -> float:
	var best_deg: float = -16.0
	var cs: float = float(grid["cell_size"])
	var inv_cs: float = float(grid["inv_cs"])
	var max_y_map: Dictionary = grid["max_y"] as Dictionary
	var min_cx: int = int(grid["min_cx"])
	var max_cx: int = int(grid["max_cx"])
	var min_cz: int = int(grid["min_cz"])
	var max_cz: int = int(grid["max_cz"])

	var sx: float = ox + dir_xz.x * t_start
	var sz: float = oz + dir_xz.y * t_start
	var cx: int = clampi(int(floor(sx * inv_cs)), min_cx, max_cx)
	var cz: int = clampi(int(floor(sz * inv_cs)), min_cz, max_cz)

	var step_x: int = 1 if dir_xz.x > 0.0 else (-1 if dir_xz.x < 0.0 else 0)
	var step_z: int = 1 if dir_xz.y > 0.0 else (-1 if dir_xz.y < 0.0 else 0)
	var t_delta_x: float = absf(cs / dir_xz.x) if absf(dir_xz.x) > 1e-8 else 1e18
	var t_delta_z: float = absf(cs / dir_xz.y) if absf(dir_xz.y) > 1e-8 else 1e18

	var next_bx: float = float(cx + (1 if step_x > 0 else 0)) * cs
	var next_bz: float = float(cz + (1 if step_z > 0 else 0)) * cs
	var t_max_x: float = (next_bx - ox) / dir_xz.x if step_x != 0 else 1e18
	var t_max_z: float = (next_bz - oz) / dir_xz.y if step_z != 0 else 1e18
	var t_cur: float = t_start

	var guard: int = 0
	while t_cur <= t_end and guard < 4096:
		guard += 1
		var ck: int = _cell_key(cx, cz)
		if max_y_map.has(ck):
			var cmax_y: float = float(max_y_map[ck])
			var d_min: float = maxf(t_cur, 0.5)
			var el: float = rad_to_deg(atan2(cmax_y - oy, d_min))
			if el > best_deg:
				best_deg = el
		if t_max_x < t_max_z:
			t_cur = t_max_x
			t_max_x += t_delta_x
			cx += step_x
			if cx < min_cx or cx > max_cx:
				break
		else:
			t_cur = t_max_z
			t_max_z += t_delta_z
			cz += step_z
			if cz < min_cz or cz > max_cz:
				break

	return best_deg


func _max_elev_over_entry_grid(
	ox: float, oy: float, oz: float,
	dir_xz: Vector2, max_t: float, filter_mode: int,
	cell_map: Dictionary, cs: float,
	min_cx: int, max_cx: int, min_cz: int, max_cz: int
) -> float:
	var best_deg: float = -16.0
	var t_range: Vector2 = _ray2d_aabb_xz(
		ox, oz, dir_xz.x, dir_xz.y,
		float(min_cx) * cs, float(min_cz) * cs,
		float(max_cx + 1) * cs, float(max_cz + 1) * cs, max_t
	)
	if t_range.x > t_range.y:
		return best_deg

	_cur_stamp += 1
	var stamp: int = _cur_stamp
	var inv_cs: float = 1.0 / cs
	var sx: float = ox + dir_xz.x * t_range.x
	var sz: float = oz + dir_xz.y * t_range.x
	var cx: int = clampi(int(floor(sx * inv_cs)), min_cx, max_cx)
	var cz: int = clampi(int(floor(sz * inv_cs)), min_cz, max_cz)

	var step_x: int = 1 if dir_xz.x > 0.0 else (-1 if dir_xz.x < 0.0 else 0)
	var step_z: int = 1 if dir_xz.y > 0.0 else (-1 if dir_xz.y < 0.0 else 0)
	var t_delta_x: float = absf(cs / dir_xz.x) if absf(dir_xz.x) > 1e-8 else 1e18
	var t_delta_z: float = absf(cs / dir_xz.y) if absf(dir_xz.y) > 1e-8 else 1e18
	var next_bx: float = float(cx + (1 if step_x > 0 else 0)) * cs
	var next_bz: float = float(cz + (1 if step_z > 0 else 0)) * cs
	var t_max_x: float = (next_bx - ox) / dir_xz.x if step_x != 0 else 1e18
	var t_max_z: float = (next_bz - oz) / dir_xz.y if step_z != 0 else 1e18
	var t_cur: float = t_range.x

	var guard: int = 0
	while t_cur <= t_range.y and guard < 2048:
		guard += 1
		var ck: int = _cell_key(cx, cz)
		if cell_map.has(ck):
			var bucket: PackedInt32Array = cell_map[ck] as PackedInt32Array
			for bi: int in range(bucket.size()):
				var ei: int = bucket[bi]
				if _visit_stamps[ei] == stamp:
					continue
				_visit_stamps[ei] = stamp
				var entry: Dictionary = _mesh_entries[ei]
				if not _cat_allowed_by_filter(int(entry["category"]), filter_mode):
					continue
				var waabb: AABB = entry["world_aabb"] as AABB
				var tr2: Vector2 = _ray2d_aabb_xz(
					ox, oz, dir_xz.x, dir_xz.y,
					waabb.position.x, waabb.position.z, waabb.end.x, waabb.end.z, max_t
				)
				if tr2.x <= tr2.y:
					var el: float = rad_to_deg(atan2(waabb.end.y - oy, maxf(tr2.x, 0.5)))
					if el > best_deg:
						best_deg = el
		if t_max_x < t_max_z:
			t_cur = t_max_x
			t_max_x += t_delta_x
			cx += step_x
			if cx < min_cx or cx > max_cx:
				break
		else:
			t_cur = t_max_z
			t_max_z += t_delta_z
			cz += step_z
			if cz < min_cz or cz > max_cz:
				break

	return best_deg


func _measure_silhouette_depth_layers(
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float,
	max_t: float,
	cols: int,
	rows: int
) -> Dictionary:
	var all_dists: Array[float] = []
	var true_building_dists: Array[float] = []
	var wall_dists: Array[float] = []
	var legacy_city_dists: Array[float] = []
	var max_col_stack: int = 0
	var max_bldg_col_stack: int = 0
	var total_rays: int = cols * rows

	for c: int in range(cols):
		var u: float = ((float(c) + 0.5) / float(cols)) * 2.0 - 1.0
		var prev_d: float = -1.0
		var col_stack: int = 0
		var prev_bldg_d: float = -1.0
		var bldg_col_stack: int = 0
		for r: int in range(rows):
			var v: float = ((float(r) + 0.5) / float(rows)) * 2.0 - 1.0
			var dir: Vector3 = (forward + right * (u * tan_half_h) + up * (v * tan_half_v)).normalized()
			var rh: Dictionary = _raycast_3d(cam_pos, dir, max_t, FILTER_ALL_SOLID)
			if not bool(rh["hit"]):
				continue
			var d: float = float(rh["t"])
			var hcat: int = int(rh["category"])
			all_dists.append(d)

			# WP-060-C: Strictly separate true buildings/landmarks from blank city slabs & unarticulated plinth walls!
			# Blank CAT_CITY_SLAB and CAT_PLINTH are NEVER inflated into true_building_layers.
			var is_true_bldg: bool = (hcat == CAT_BUILDING or hcat == CAT_LANDMARK)
			var is_wall_slab: bool = (hcat == CAT_PLINTH or hcat == CAT_CITY_SLAB)
			if is_true_bldg:
				true_building_dists.append(d)
				legacy_city_dists.append(d)
				if prev_bldg_d < 0.0:
					bldg_col_stack = 1
					prev_bldg_d = d
				elif d > prev_bldg_d * 1.45 and (d - prev_bldg_d) >= 28.0:
					bldg_col_stack += 1
					prev_bldg_d = d
			elif is_wall_slab:
				wall_dists.append(d)
				legacy_city_dists.append(d)

			if prev_d < 0.0:
				col_stack = 1
				prev_d = d
			elif d > prev_d * 1.45 and (d - prev_d) >= 28.0:
				col_stack += 1
				prev_d = d
		if col_stack > max_col_stack:
			max_col_stack = col_stack
		if bldg_col_stack > max_bldg_col_stack:
			max_bldg_col_stack = bldg_col_stack

	var min_layer_rays: int = maxi(4, int(ceil(float(total_rays) * 0.008)))
	var min_city_rays: int = maxi(3, min_layer_rays - 1)
	var all_bands: Array[float] = _cluster_depth_bands(all_dists, 1.55, 35.0, min_layer_rays)
	var true_bldg_bands: Array[float] = _cluster_depth_bands(true_building_dists, 1.45, 30.0, min_city_rays)
	var wall_bands: Array[float] = _cluster_depth_bands(wall_dists, 1.45, 30.0, min_city_rays)
	var legacy_city_bands: Array[float] = _cluster_depth_bands(legacy_city_dists, 1.45, 30.0, min_city_rays)

	return {
		"all_layers_count": all_bands.size(),
		"true_building_layers": true_bldg_bands.size(),
		"wall_layers": wall_bands.size(),
		"legacy_city_layers_count": legacy_city_bands.size(),
		"city_layers_count": legacy_city_bands.size(),
		"max_vertical_stack_layers": max_col_stack,
		"max_true_building_vertical_stack_layers": max_bldg_col_stack,
		"all_bands_m": all_bands,
		"true_building_bands_m": true_bldg_bands,
		"wall_bands_m": wall_bands,
		"legacy_city_bands_m": legacy_city_bands,
		"city_bands_m": legacy_city_bands,
		"true_building_rays": true_building_dists.size(),
		"wall_rays": wall_dists.size(),
		"total_hit_rays": all_dists.size(),
	}


func _cluster_depth_bands(
	dists: Array[float],
	ratio_thresh: float,
	abs_thresh_m: float,
	min_count: int
) -> Array[float]:
	if dists.is_empty():
		return []
	dists.sort()
	var bands: Array[float] = []
	var cur_anchor: float = dists[0]
	var cur_group: Array[float] = [dists[0]]

	for i: int in range(1, dists.size()):
		var d: float = dists[i]
		if d >= cur_anchor * ratio_thresh and (d - cur_anchor) >= abs_thresh_m:
			if cur_group.size() >= min_count:
				bands.append(_r1(cur_group[cur_group.size() / 2]))
			cur_anchor = d
			cur_group = [d]
		else:
			cur_group.append(d)

	if cur_group.size() >= min_count:
		bands.append(_r1(cur_group[cur_group.size() / 2]))
	return bands


func _probe_landmark_occlusion(
	lid: String,
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float,
	eff_far_m: float,
	live_far_m: float
) -> Dictionary:
	var pres: Dictionary = _landmark_present_in_tree.get(lid, {}) as Dictionary
	var exists_in_tree: bool = bool(pres.get("exists", false))
	var vis_in_tree: bool = bool(pres.get("visible", false))

	if not _landmark_meshes.has(lid) or (_landmark_meshes[lid] as Array).is_empty():
		return {
			"id": lid,
			"loaded_in_scene": exists_in_tree,
			"visible_in_tree": vis_in_tree,
			"triangle_count": 0,
			"distance_m": 0.0,
			"actual_peak_y_m": 0.0,
			"actual_peak_elev_deg": 0.0,
			"in_frustum": false,
			"beyond_far_plane": false,
			"beyond_live_camera_far": false,
			"samples_tested": 0,
			"visible_samples": 0,
			"occluded_samples": 0,
			"visible_pct": 0.0,
			"occlusion_pct": 100.0,
			"primary_occluder": "NOT_VISIBLE_OR_CULLED" if exists_in_tree else "MISSING_FROM_SCENE",
			"occluders": {},
		}

	var mindices: Array = _landmark_meshes[lid] as Array
	var waabb: AABB = _landmark_aabbs[lid] as AABB
	var total_tris: int = 0
	for ei_v: Variant in mindices:
		total_tris += int(_mesh_entries[int(ei_v)]["tri_count"])

	var center: Vector3 = waabb.get_center()
	var peak_pt := Vector3(center.x, waabb.end.y, center.z)
	var dist_m: float = cam_pos.distance_to(center)
	var horiz_dist: float = maxf(Vector2(peak_pt.x - cam_pos.x, peak_pt.z - cam_pos.z).length(), 0.1)
	var peak_elev_deg: float = rad_to_deg(atan2(waabb.end.y - cam_pos.y, horiz_dist))
	var beyond_far: bool = dist_m > eff_far_m
	var beyond_live_far: bool = dist_m > live_far_m

	# Collect real world triangle centroids stratified in a 5x5 camera-projected grid
	var sample_pts: Array[Vector3] = _collect_landmark_sample_points(mindices, cam_pos, forward, right, up, tan_half_h, tan_half_v)
	if sample_pts.is_empty():
		return {
			"id": lid,
			"loaded_in_scene": true,
			"visible_in_tree": vis_in_tree,
			"triangle_count": total_tris,
			"distance_m": _r1(dist_m),
			"actual_peak_y_m": _r2(waabb.end.y),
			"actual_peak_elev_deg": _r2(peak_elev_deg),
			"in_frustum": false,
			"beyond_far_plane": beyond_far,
			"beyond_live_camera_far": beyond_live_far,
			"samples_tested": 0,
			"visible_samples": 0,
			"occluded_samples": 0,
			"visible_pct": 0.0,
			"occlusion_pct": 100.0,
			"primary_occluder": "OUT_OF_FRUSTUM",
			"occluders": {},
		}

	if beyond_far:
		return {
			"id": lid,
			"loaded_in_scene": true,
			"visible_in_tree": vis_in_tree,
			"triangle_count": total_tris,
			"distance_m": _r1(dist_m),
			"actual_peak_y_m": _r2(waabb.end.y),
			"actual_peak_elev_deg": _r2(peak_elev_deg),
			"in_frustum": true,
			"beyond_far_plane": true,
			"beyond_live_camera_far": beyond_live_far,
			"samples_tested": sample_pts.size(),
			"visible_samples": 0,
			"occluded_samples": sample_pts.size(),
			"visible_pct": 0.0,
			"occlusion_pct": 100.0,
			"primary_occluder": "CLIPPED_BY_FAR_PLANE",
			"occluders": {"CLIPPED_BY_FAR_PLANE": sample_pts.size()},
		}

	var vis_cnt: int = 0
	var occ_cnt: int = 0
	var occluders: Dictionary = {}

	for sp: Vector3 in sample_pts:
		var delta: Vector3 = sp - cam_pos
		var dlen: float = delta.length()
		if dlen < 0.25:
			vis_cnt += 1
			continue
		var dir: Vector3 = delta / dlen
		var rh: Dictionary = _raycast_3d(cam_pos, dir, minf(dlen + 1.0, eff_far_m), FILTER_ALL_SOLID)
		if not bool(rh["hit"]):
			vis_cnt += 1
			continue
		var hit_lm: String = str(rh.get("landmark_id", ""))
		var hit_t: float = float(rh["t"])
		if hit_lm == lid or hit_t >= dlen - 0.35:
			vis_cnt += 1
		else:
			occ_cnt += 1
			var oname: String = str(rh.get("owner_name", "unknown"))
			occluders[oname] = int(occluders.get(oname, 0)) + 1

	var tested: int = sample_pts.size()
	var primary_occ: String = "none"
	var max_occ_n: int = 0
	for k_v: Variant in occluders.keys():
		var c: int = int(occluders[k_v])
		if c > max_occ_n:
			max_occ_n = c
			primary_occ = str(k_v)

	return {
		"id": lid,
		"loaded_in_scene": true,
		"visible_in_tree": vis_in_tree,
		"triangle_count": total_tris,
		"distance_m": _r1(dist_m),
		"actual_peak_y_m": _r2(waabb.end.y),
		"actual_peak_elev_deg": _r2(peak_elev_deg),
		"in_frustum": true,
		"beyond_far_plane": false,
		"beyond_live_camera_far": beyond_live_far,
		"samples_tested": tested,
		"visible_samples": vis_cnt,
		"occluded_samples": occ_cnt,
		"visible_pct": _r2(100.0 * float(vis_cnt) / float(maxi(tested, 1))),
		"occlusion_pct": _r2(100.0 * float(occ_cnt) / float(maxi(tested, 1))),
		"primary_occluder": primary_occ,
		"occluders": occluders,
	}


func _collect_landmark_sample_points(
	mindices: Array,
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float
) -> Array[Vector3]:
	# Project real triangle centroids of the landmark into camera NDC; stratify into 5x5 screen bins
	# selecting the nearest (front-most) real surface point per bin!
	var ndc_min_u: float = INF
	var ndc_max_u: float = -INF
	var ndc_min_v: float = INF
	var ndc_max_v: float = -INF
	var cand_pts: Array[Vector3] = []
	var cand_u: PackedFloat32Array = PackedFloat32Array()
	var cand_v: PackedFloat32Array = PackedFloat32Array()
	var cand_z: PackedFloat32Array = PackedFloat32Array()

	for ei_v: Variant in mindices:
		var entry: Dictionary = _mesh_entries[int(ei_v)]
		_ensure_entry_unpacked(entry)
		var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
		var tri_n: int = tris.size() / 3
		if tri_n == 0:
			continue
		# Stride deterministically if landmark mesh is very dense (> 1200 tris)
		var stride: int = maxi(1, tri_n / 600)
		var t: int = 0
		while t < tri_n:
			var b: int = t * 3
			var c: Vector3 = (tris[b] + tris[b + 1] + tris[b + 2]) * (1.0 / 3.0)
			var rel: Vector3 = c - cam_pos
			var zc: float = rel.dot(forward)
			if zc > 0.5:
				var uc: float = rel.dot(right) / (zc * tan_half_h)
				var vc: float = rel.dot(up) / (zc * tan_half_v)
				if uc >= -1.02 and uc <= 1.02 and vc >= -1.02 and vc <= 1.02:
					cand_pts.append(c)
					cand_u.append(uc)
					cand_v.append(vc)
					cand_z.append(zc)
					if uc < ndc_min_u:
						ndc_min_u = uc
					if uc > ndc_max_u:
						ndc_max_u = uc
					if vc < ndc_min_v:
						ndc_min_v = vc
					if vc > ndc_max_v:
						ndc_max_v = vc
			t += stride

	if cand_pts.is_empty():
		return []

	var du: float = maxf(ndc_max_u - ndc_min_u, 1e-4)
	var dv: float = maxf(ndc_max_v - ndc_min_v, 1e-4)
	var best_idx: PackedInt32Array = PackedInt32Array()
	best_idx.resize(25)
	best_idx.fill(-1)
	var best_z: PackedFloat32Array = PackedFloat32Array()
	best_z.resize(25)
	best_z.fill(INF)

	for i: int in range(cand_pts.size()):
		var bu: int = clampi(int(floor(((cand_u[i] - ndc_min_u) / du) * 5.0)), 0, 4)
		var bv: int = clampi(int(floor(((cand_v[i] - ndc_min_v) / dv) * 5.0)), 0, 4)
		var bi: int = bv * 5 + bu
		if cand_z[i] < best_z[bi]:
			best_z[bi] = cand_z[i]
			best_idx[bi] = i

	var out: Array[Vector3] = []
	for bi: int in range(25):
		if best_idx[bi] >= 0:
			out.append(cand_pts[best_idx[bi]])
	return out


# ------------------------------------------------------------------------------
# Core 3D Raycast Engine (2D DDA + Cell Y-Pruning + Moller-Trumbore)
# ------------------------------------------------------------------------------

func _raycast_3d(orig: Vector3, dir: Vector3, max_t: float, filter_mode: int) -> Dictionary:
	var best_t: float = max_t
	var hit_found: bool = false
	var hit_cat: int = CAT_OTHER
	var hit_owner: String = ""
	var hit_lm: String = ""

	var inv_dx: float = 1.0 / dir.x if absf(dir.x) > 1e-9 else 1e18
	var inv_dy: float = 1.0 / dir.y if absf(dir.y) > 1e-9 else 1e18
	var inv_dz: float = 1.0 / dir.z if absf(dir.z) > 1e-9 else 1e18

	# 1. Large continuous grids (Horizon rings, CapitalTerraceMesh)
	for grid: Dictionary in _continuous_grids:
		var gcat: int = int(grid["category"])
		if not _cat_allowed_by_filter(gcat, filter_mode):
			continue
		var gaabb: AABB = grid["world_aabb"] as AABB
		var tr: Vector2 = _ray3d_aabb(orig, inv_dx, inv_dy, inv_dz, gaabb, best_t)
		if tr.x > tr.y:
			continue
		var entry: Dictionary = _mesh_entries[int(grid["entry_idx"])]
		var t_hit: float = _raycast_tri_grid_2d(orig, dir, tr.x, minf(tr.y, best_t), best_t, grid, entry["tris"] as PackedVector3Array)
		if t_hit < best_t:
			best_t = t_hit
			hit_found = true
			hit_cat = gcat
			hit_owner = str(grid["owner_name"])
			hit_lm = str(grid["landmark_id"])

	# 2. TerrainChunk 32m grid
	if _terrain_chunk_max_cx >= _terrain_chunk_min_cx:
		var ch_hit: Dictionary = _raycast_entry_grid_2d(
			orig, dir, inv_dx, inv_dy, inv_dz, best_t, filter_mode,
			_terrain_chunk_grid, 32.0,
			_terrain_chunk_min_cx, _terrain_chunk_max_cx, _terrain_chunk_min_cz, _terrain_chunk_max_cz
		)
		if bool(ch_hit["hit"]) and float(ch_hit["t"]) < best_t:
			best_t = float(ch_hit["t"])
			hit_found = true
			hit_cat = int(ch_hit["category"])
			hit_owner = str(ch_hit["owner_name"])
			hit_lm = str(ch_hit["landmark_id"])

	# 3. Discrete 64m grid (buildings, landmarks, plinths, foliage, hydro, recovered MultiMeshes)
	if filter_mode != FILTER_TERRAIN_HORIZON and _discrete_max_cx >= _discrete_min_cx:
		var d_hit: Dictionary = _raycast_entry_grid_2d(
			orig, dir, inv_dx, inv_dy, inv_dz, best_t, filter_mode,
			_discrete_grid, 64.0,
			_discrete_min_cx, _discrete_max_cx, _discrete_min_cz, _discrete_max_cz
		)
		if bool(d_hit["hit"]) and float(d_hit["t"]) < best_t:
			best_t = float(d_hit["t"])
			hit_found = true
			hit_cat = int(d_hit["category"])
			hit_owner = str(d_hit["owner_name"])
			hit_lm = str(d_hit["landmark_id"])

	return {
		"hit": hit_found,
		"t": best_t,
		"category": hit_cat,
		"owner_name": hit_owner,
		"landmark_id": hit_lm,
	}


func _raycast_entry_grid_2d(
	orig: Vector3,
	dir: Vector3,
	inv_dx: float,
	inv_dy: float,
	inv_dz: float,
	max_t: float,
	filter_mode: int,
	cell_map: Dictionary,
	cs: float,
	min_cx: int,
	max_cx: int,
	min_cz: int,
	max_cz: int
) -> Dictionary:
	var best_t: float = max_t
	var hit_found: bool = false
	var hit_cat: int = CAT_OTHER
	var hit_owner: String = ""
	var hit_lm: String = ""

	var inv_cs: float = 1.0 / cs
	var dx: float = dir.x
	var dz: float = dir.z

	# Handle near-vertical rays directly in single cell
	if absf(dx) < 1e-6 and absf(dz) < 1e-6:
		var cxv: int = int(floor(orig.x * inv_cs))
		var czv: int = int(floor(orig.z * inv_cs))
		var ckv: int = _cell_key(cxv, czv)
		if cell_map.has(ckv):
			var bv: PackedInt32Array = cell_map[ckv] as PackedInt32Array
			for bi: int in range(bv.size()):
				var entry: Dictionary = _mesh_entries[bv[bi]]
				if not _cat_allowed_by_filter(int(entry["category"]), filter_mode):
					continue
				var ht: float = _raycast_single_entry(orig, dir, inv_dx, inv_dy, inv_dz, best_t, entry)
				if ht < best_t:
					best_t = ht
					hit_found = true
					hit_cat = int(entry["category"])
					hit_owner = str(entry["owner_name"])
					hit_lm = str(entry["landmark_id"])
		return {"hit": hit_found, "t": best_t, "category": hit_cat, "owner_name": hit_owner, "landmark_id": hit_lm}

	var t_range: Vector2 = _ray2d_aabb_xz(
		orig.x, orig.z, dx, dz,
		float(min_cx) * cs, float(min_cz) * cs,
		float(max_cx + 1) * cs, float(max_cz + 1) * cs, best_t
	)
	if t_range.x > t_range.y:
		return {"hit": false, "t": best_t, "category": CAT_OTHER, "owner_name": "", "landmark_id": ""}

	_cur_stamp += 1
	var stamp: int = _cur_stamp

	var sx: float = orig.x + dx * t_range.x
	var sz: float = orig.z + dz * t_range.x
	var cx: int = clampi(int(floor(sx * inv_cs)), min_cx, max_cx)
	var cz: int = clampi(int(floor(sz * inv_cs)), min_cz, max_cz)

	var step_x: int = 1 if dx > 0.0 else (-1 if dx < 0.0 else 0)
	var step_z: int = 1 if dz > 0.0 else (-1 if dz < 0.0 else 0)
	var t_delta_x: float = absf(cs / dx) if absf(dx) > 1e-8 else 1e18
	var t_delta_z: float = absf(cs / dz) if absf(dz) > 1e-8 else 1e18
	var next_bx: float = float(cx + (1 if step_x > 0 else 0)) * cs
	var next_bz: float = float(cz + (1 if step_z > 0 else 0)) * cs
	var t_max_x: float = (next_bx - orig.x) / dx if step_x != 0 else 1e18
	var t_max_z: float = (next_bz - orig.z) / dz if step_z != 0 else 1e18
	var t_cur: float = t_range.x

	var guard: int = 0
	while t_cur <= minf(t_range.y, best_t) and guard < 2048:
		guard += 1
		var ck: int = _cell_key(cx, cz)
		if cell_map.has(ck):
			var bucket: PackedInt32Array = cell_map[ck] as PackedInt32Array
			for bi: int in range(bucket.size()):
				var ei: int = bucket[bi]
				if _visit_stamps[ei] == stamp:
					continue
				_visit_stamps[ei] = stamp
				var entry: Dictionary = _mesh_entries[ei]
				if not _cat_allowed_by_filter(int(entry["category"]), filter_mode):
					continue
				var ht: float = _raycast_single_entry(orig, dir, inv_dx, inv_dy, inv_dz, best_t, entry)
				if ht < best_t:
					best_t = ht
					hit_found = true
					hit_cat = int(entry["category"])
					hit_owner = str(entry["owner_name"])
					hit_lm = str(entry["landmark_id"])

		if t_max_x < t_max_z:
			t_cur = t_max_x
			t_max_x += t_delta_x
			cx += step_x
			if cx < min_cx or cx > max_cx:
				break
		else:
			t_cur = t_max_z
			t_max_z += t_delta_z
			cz += step_z
			if cz < min_cz or cz > max_cz:
				break

	return {"hit": hit_found, "t": best_t, "category": hit_cat, "owner_name": hit_owner, "landmark_id": hit_lm}


func _raycast_single_entry(
	orig: Vector3,
	dir: Vector3,
	inv_dx: float,
	inv_dy: float,
	inv_dz: float,
	max_t: float,
	entry: Dictionary
) -> float:
	var waabb: AABB = entry["world_aabb"] as AABB
	var tr: Vector2 = _ray3d_aabb(orig, inv_dx, inv_dy, inv_dz, waabb, max_t)
	if tr.x > tr.y:
		return max_t

	_ensure_entry_unpacked(entry)
	var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
	if tris.is_empty():
		return max_t

	if bool(entry["is_multimesh_inst"]):
		# Transform ray into shared mesh local space (0 triangle duplication!)
		var inv_xf: Transform3D = entry["inv_xform"] as Transform3D
		var lorig: Vector3 = inv_xf * orig
		var ldir: Vector3 = inv_xf.basis * dir
		var best_t: float = max_t
		var tri_n: int = tris.size() / 3
		for t: int in range(tri_n):
			var b: int = t * 3
			var ht: float = _moller_trumbore(lorig, ldir, tris[b], tris[b + 1], tris[b + 2], best_t)
			if ht < best_t:
				best_t = ht
		return best_t

	var sg: Dictionary = entry["subgrid"] as Dictionary
	if not sg.is_empty():
		return _raycast_tri_grid_2d(orig, dir, tr.x, minf(tr.y, max_t), max_t, sg, tris)

	var best_t: float = max_t
	var tri_n: int = tris.size() / 3
	for t: int in range(tri_n):
		var b: int = t * 3
		var ht: float = _moller_trumbore(orig, dir, tris[b], tris[b + 1], tris[b + 2], best_t)
		if ht < best_t:
			best_t = ht
	return best_t


func _raycast_tri_grid_2d(
	orig: Vector3,
	dir: Vector3,
	t_start: float,
	t_end: float,
	max_t: float,
	grid: Dictionary,
	tris: PackedVector3Array
) -> float:
	var best_t: float = max_t
	var hit_any: bool = false
	var cs: float = float(grid["cell_size"])
	var inv_cs: float = float(grid["inv_cs"])
	var min_cx: int = int(grid["min_cx"])
	var max_cx: int = int(grid["max_cx"])
	var min_cz: int = int(grid["min_cz"])
	var max_cz: int = int(grid["max_cz"])
	var cells: Dictionary = grid["cells"] as Dictionary
	var min_y_map: Dictionary = grid["min_y"] as Dictionary
	var max_y_map: Dictionary = grid["max_y"] as Dictionary

	var dx: float = dir.x
	var dy: float = dir.y
	var dz: float = dir.z

	if absf(dx) < 1e-6 and absf(dz) < 1e-6:
		var cxv: int = clampi(int(floor(orig.x * inv_cs)), min_cx, max_cx)
		var czv: int = clampi(int(floor(orig.z * inv_cs)), min_cz, max_cz)
		var ckv: int = _cell_key(cxv, czv)
		if cells.has(ckv):
			var bv: PackedInt32Array = cells[ckv] as PackedInt32Array
			for bi: int in range(bv.size()):
				var b: int = bv[bi] * 3
				var ht: float = _moller_trumbore(orig, dir, tris[b], tris[b + 1], tris[b + 2], best_t)
				if ht < best_t:
					best_t = ht
					hit_any = true
		return best_t if hit_any else max_t

	var sx: float = orig.x + dx * t_start
	var sz: float = orig.z + dz * t_start
	var cx: int = clampi(int(floor(sx * inv_cs)), min_cx, max_cx)
	var cz: int = clampi(int(floor(sz * inv_cs)), min_cz, max_cz)

	var step_x: int = 1 if dx > 0.0 else (-1 if dx < 0.0 else 0)
	var step_z: int = 1 if dz > 0.0 else (-1 if dz < 0.0 else 0)
	var t_delta_x: float = absf(cs / dx) if absf(dx) > 1e-8 else 1e18
	var t_delta_z: float = absf(cs / dz) if absf(dz) > 1e-8 else 1e18
	var next_bx: float = float(cx + (1 if step_x > 0 else 0)) * cs
	var next_bz: float = float(cz + (1 if step_z > 0 else 0)) * cs
	var t_max_x: float = (next_bx - orig.x) / dx if step_x != 0 else 1e18
	var t_max_z: float = (next_bz - orig.z) / dz if step_z != 0 else 1e18
	var t_cur: float = t_start

	var guard: int = 0
	while t_cur <= minf(t_end, best_t) and guard < 4096:
		guard += 1
		var t_next: float = minf(minf(t_max_x, t_max_z), minf(t_end, best_t))
		var ck: int = _cell_key(cx, cz)
		if cells.has(ck):
			var ya: float = orig.y + dy * t_cur
			var yb: float = orig.y + dy * t_next
			var ray_ymin: float = minf(ya, yb)
			var ray_ymax: float = maxf(ya, yb)
			# O(1) vertical cell pruning skips >90% of sky/terrain cells immediately
			if ray_ymax >= float(min_y_map[ck]) - 0.05 and ray_ymin <= float(max_y_map[ck]) + 0.05:
				var bucket: PackedInt32Array = cells[ck] as PackedInt32Array
				for bi: int in range(bucket.size()):
					var b: int = bucket[bi] * 3
					var ht: float = _moller_trumbore(orig, dir, tris[b], tris[b + 1], tris[b + 2], best_t)
					if ht < best_t:
						best_t = ht
						hit_any = true

		if t_max_x < t_max_z:
			t_cur = t_max_x
			t_max_x += t_delta_x
			cx += step_x
			if cx < min_cx or cx > max_cx:
				break
		else:
			t_cur = t_max_z
			t_max_z += t_delta_z
			cz += step_z
			if cz < min_cz or cz > max_cz:
				break

	return best_t if hit_any else max_t


static func _moller_trumbore(
	orig: Vector3,
	dir: Vector3,
	v0: Vector3,
	v1: Vector3,
	v2: Vector3,
	max_t: float
) -> float:
	var e1: Vector3 = v1 - v0
	var e2: Vector3 = v2 - v0
	var pvec: Vector3 = dir.cross(e2)
	var det: float = e1.dot(pvec)
	if absf(det) < 1e-8:
		return max_t
	var inv_det: float = 1.0 / det
	var tvec: Vector3 = orig - v0
	var u: float = tvec.dot(pvec) * inv_det
	if u < -1e-5 or u > 1.00001:
		return max_t
	var qvec: Vector3 = tvec.cross(e1)
	var v: float = dir.dot(qvec) * inv_det
	if v < -1e-5 or (u + v) > 1.00001:
		return max_t
	var t: float = e2.dot(qvec) * inv_det
	if t > 1e-4 and t < max_t:
		return t
	return max_t


static func _ray3d_aabb(
	orig: Vector3,
	inv_dx: float,
	inv_dy: float,
	inv_dz: float,
	aabb: AABB,
	max_t: float
) -> Vector2:
	var tx1: float = (aabb.position.x - orig.x) * inv_dx
	var tx2: float = (aabb.end.x - orig.x) * inv_dx
	var tmin: float = minf(tx1, tx2)
	var tmax: float = maxf(tx1, tx2)

	var ty1: float = (aabb.position.y - orig.y) * inv_dy
	var ty2: float = (aabb.end.y - orig.y) * inv_dy
	tmin = maxf(tmin, minf(ty1, ty2))
	tmax = minf(tmax, maxf(ty1, ty2))

	var tz1: float = (aabb.position.z - orig.z) * inv_dz
	var tz2: float = (aabb.end.z - orig.z) * inv_dz
	tmin = maxf(tmin, minf(tz1, tz2))
	tmax = minf(tmax, maxf(tz1, tz2))

	tmin = maxf(tmin, 0.0)
	tmax = minf(tmax, max_t)
	return Vector2(tmin, tmax)


static func _ray2d_aabb_xz(
	ox: float, oz: float, dx: float, dz: float,
	min_x: float, min_z: float, max_x: float, max_z: float,
	max_t: float
) -> Vector2:
	var tmin: float = 0.0
	var tmax: float = max_t
	if absf(dx) > 1e-9:
		var ix: float = 1.0 / dx
		var t1: float = (min_x - ox) * ix
		var t2: float = (max_x - ox) * ix
		tmin = maxf(tmin, minf(t1, t2))
		tmax = minf(tmax, maxf(t1, t2))
	elif ox < min_x or ox > max_x:
		return Vector2(1.0, 0.0)

	if absf(dz) > 1e-9:
		var iz: float = 1.0 / dz
		var t1: float = (min_z - oz) * iz
		var t2: float = (max_z - oz) * iz
		tmin = maxf(tmin, minf(t1, t2))
		tmax = minf(tmax, maxf(t1, t2))
	elif oz < min_z or oz > max_z:
		return Vector2(1.0, 0.0)

	return Vector2(tmin, tmax)


# ------------------------------------------------------------------------------
# Small Utilities
# ------------------------------------------------------------------------------

static func _cat_allowed_by_filter(cat: int, filter_mode: int) -> bool:
	match filter_mode:
		FILTER_TERRAIN_HORIZON:
			return cat == CAT_TERRAIN or cat == CAT_HORIZON
		FILTER_SUPPORT_ONLY:
			return cat == CAT_TERRAIN or cat == CAT_CITY_SLAB or cat == CAT_PLINTH
		FILTER_SUPPORT_WITH_HORIZON:
			return cat == CAT_TERRAIN or cat == CAT_CITY_SLAB or cat == CAT_PLINTH or cat == CAT_HORIZON
		_:
			return true


func _resolve_descriptive_owner_name(mi: MeshInstance3D, lm_id: String, bldg_id: String) -> String:
	if not lm_id.is_empty():
		return str(_landmark_node_paths.get(lm_id, lm_id))
	if not bldg_id.is_empty():
		return bldg_id
	var cur: Node = mi
	var depth: int = 0
	while cur != null and depth < 6:
		var nm: String = str(cur.name)
		var low: String = nm.to_lower()
		if nm.begins_with("TerrainChunk_") or nm.begins_with("HorizonRing"):
			return nm
		var is_generic: bool = (
			low == "lod0" or low == "lod1" or low == "lod2" or low == "lod3"
			or low == "mesh" or low == "body" or low == "visual" or low == "visualroot"
			or low == "model" or low == "root" or low == "scene" or low.begins_with("meshinstance")
			or low == "terrainskirtmesh" or low == "voxelsurfacemesh" or low == "horizonbaywatermesh"
		)
		if not is_generic:
			return nm
		cur = cur.get_parent()
		depth += 1
	return str(mi.name)


static func _cell_key(ix: int, iz: int) -> int:
	return (ix + 1048576) * 2097152 + (iz + 1048576)


func _intern_node_name(name_s: String) -> int:
	if _node_name_index.has(name_s):
		return int(_node_name_index[name_s])
	var idx: int = _node_name_table.size()
	_node_name_table.append(name_s)
	_node_name_index[name_s] = idx
	return idx


func _is_point_in_protected_exclusions(wx: float, wz: float) -> bool:
	for ex: Dictionary in _protected_exclusions:
		var b: Array = ex.get("bounds_xz", []) as Array
		if b.size() >= 4:
			if wx >= float(b[0]) and wx <= float(b[2]) and wz >= float(b[1]) and wz <= float(b[3]):
				return true
	return false


static func _transform_aabb(local_aabb: AABB, xf: Transform3D) -> AABB:
	var p: Vector3 = local_aabb.position
	var s: Vector3 = local_aabb.size
	var mn := Vector3(INF, INF, INF)
	var mx := Vector3(-INF, -INF, -INF)
	for ix: int in range(2):
		for iy: int in range(2):
			for iz: int in range(2):
				var w: Vector3 = xf * Vector3(
					p.x + (s.x if ix == 1 else 0.0),
					p.y + (s.y if iy == 1 else 0.0),
					p.z + (s.z if iz == 1 else 0.0)
				)
				if w.x < mn.x:
					mn.x = w.x
				if w.y < mn.y:
					mn.y = w.y
				if w.z < mn.z:
					mn.z = w.z
				if w.x > mx.x:
					mx.x = w.x
				if w.y > mx.y:
					mx.y = w.y
				if w.z > mx.z:
					mx.z = w.z
	return AABB(mn, mx - mn)


static func _parse_bounds_xz(raw: Variant, fallback: Array[float]) -> Array[float]:
	if raw is Array and (raw as Array).size() >= 4:
		var a: Array = raw as Array
		return [float(a[0]), float(a[1]), float(a[2]), float(a[3])]
	return fallback.duplicate()


static func _parse_exclusions(raw: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if raw is Array:
		for item: Variant in (raw as Array):
			if item is Dictionary:
				out.append((item as Dictionary).duplicate(true))
	return out


static func _parse_vec3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _percentile_sorted(arr: Array[float], q: float) -> float:
	if arr.is_empty():
		return 0.0
	var idx: int = clampi(int(round(clampf(q, 0.0, 1.0) * float(arr.size() - 1))), 0, arr.size() - 1)
	return arr[idx]


static func _arr_max(arr: Array[float], fallback: float) -> float:
	if arr.is_empty():
		return fallback
	var m: float = arr[0]
	for v: float in arr:
		if v > m:
			m = v
	return m


static func _arr_min(arr: Array[float], fallback: float) -> float:
	if arr.is_empty():
		return fallback
	var m: float = arr[0]
	for v: float in arr:
		if v < m:
			m = v
	return m


static func _find_ancestor_with_method(node: Node, method_name: String) -> Node:
	var cur: Node = node.get_parent()
	while cur != null:
		if cur.has_method(method_name):
			return cur
		cur = cur.get_parent()
	return null


static func _find_ancestor_with_property(node: Node, prop_name: String) -> Node:
	var cur: Node = node.get_parent()
	while cur != null:
		if cur.get(prop_name) != null:
			return cur
		cur = cur.get_parent()
	return null


static func _r1(v: float) -> float:
	return snappedf(v, 0.1)


static func _r2(v: float) -> float:
	return snappedf(v, 0.01)


static func _r3(v: float) -> float:
	return snappedf(v, 0.001)


static func _r4(v: float) -> float:
	return snappedf(v, 0.0001)

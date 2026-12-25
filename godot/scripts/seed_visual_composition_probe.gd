class_name SeedVisualCompositionProbe
extends RefCounted

## WP-060-C: Honest CPU Software Semantic Depth Buffer & Visual Composition Probe.
##
## Strictly raycasts REAL scene-tree triangles (MeshInstance3D + headless-recovered
## MultiMeshInstance3D, including water surfaces) into a configurable per-pixel
## Semantic Depth Buffer recording for every visible pixel:
##   {instance_id, asset_id, semantic_class, district_id, depth_m, normal, lod}
##
## Strictly separates real architecture (ROOF, BUILDING_FACADE, CITADEL, ARCADE_WALL)
## from featureless slabs & bare decks (BLANK_WALL, OPEN_PAVING) so blank concrete walls
## can NEVER inflate building/roof depth layers or architectural coverage metrics.
##
## Computes every Astra v0.6 Section 10.1 composition metric plus per-category occlusion
## across ALL solid entity categories (never limited to Horizon alone).
## Pure RefCounted CPU math: creates 0 scene Nodes and leaks 0 RIDs/orphans.

const SEM_ROOF: int = 0
const SEM_BUILDING_FACADE: int = 1
const SEM_CITADEL: int = 2
const SEM_ARCADE_WALL: int = 3
const SEM_BLANK_WALL: int = 4
const SEM_OPEN_PAVING: int = 5
const SEM_TERRAIN_ROCK: int = 6
const SEM_TERRAIN_GRASS: int = 7
const SEM_HORIZON_PEAK: int = 8
const SEM_FOLIAGE: int = 9
const SEM_WATER: int = 10
const SEM_SKY: int = 11

const SEMANTIC_CLASS_NAMES: Array[String] = [
	"ROOF",
	"BUILDING_FACADE",
	"CITADEL",
	"ARCADE_WALL",
	"BLANK_WALL",
	"OPEN_PAVING",
	"TERRAIN_ROCK",
	"TERRAIN_GRASS",
	"HORIZON_PEAK",
	"FOLIAGE",
	"WATER",
	"SKY",
]

const SOLID_SEMANTIC_CLASSES: Array[int] = [
	SEM_ROOF,
	SEM_BUILDING_FACADE,
	SEM_CITADEL,
	SEM_ARCADE_WALL,
	SEM_BLANK_WALL,
	SEM_OPEN_PAVING,
	SEM_TERRAIN_ROCK,
	SEM_TERRAIN_GRASS,
	SEM_HORIZON_PEAK,
	SEM_FOLIAGE,
	SEM_WATER,
]

# Base structural classification prior to per-triangle normal / elevation / custom-channel resolution
const BASE_OTHER: int = 0
const BASE_BUILDING: int = 1
const BASE_CITADEL: int = 2
const BASE_ARCADE_WALL: int = 3
const BASE_BLANK_SLAB: int = 4
const BASE_TERRAIN: int = 5
const BASE_TERRAIN_ROCK: int = 6
const BASE_TERRAIN_GRASS: int = 7
const BASE_HORIZON: int = 8
const BASE_FOLIAGE: int = 9
const BASE_WATER: int = 10
const BASE_EXPLICIT_SEM: int = 11

const DEFAULT_WIDTH: int = 160
const DEFAULT_HEIGHT: int = 90
const MAX_WIDTH: int = 640
const MAX_HEIGHT: int = 360
const TILE_SIZE_PX: int = 8
const BVH_MIN_TRIS: int = 48
const BVH_LEAF_MAX_TRIS: int = 16
const BVH_MAX_DEPTH: int = 18

# Fine-grained structural roles for v0.7 witness isolation (preserving canonical 12-class semantics)
const ROLE_ROOF: int = 0
const ROLE_BUILDING_FACADE: int = 1
const ROLE_CITADEL: int = 2
const ROLE_VAULTED_ARCADE: int = 3
const ROLE_BRIDGE_STRUCTURE: int = 4
const ROLE_BRIDGE_DECK: int = 5
const ROLE_PLINTH: int = 6
const ROLE_BLANK_WALL: int = 7
const ROLE_OPEN_PAVING: int = 8
const ROLE_TERRAIN_ROCK: int = 9
const ROLE_TERRAIN_GRASS: int = 10
const ROLE_HORIZON_PEAK: int = 11
const ROLE_FOLIAGE: int = 12
const ROLE_WATER: int = 13
const ROLE_SKY: int = 14

const STRUCTURAL_ROLE_NAMES: Array[String] = [
	"roof",
	"building_facade",
	"citadel",
	"vaulted_arcade",
	"bridge_structure",
	"bridge_deck",
	"plinth",
	"blank_wall",
	"open_paving",
	"terrain_rock",
	"terrain_grass",
	"horizon_peak",
	"foliage",
	"water",
	"sky",
]

# Honest support states (NEVER collapse unverified support into 0.0 gap!)
const SUPPORT_VERIFIED: int = 0
const SUPPORT_UNVERIFIED: int = 1
const SUPPORT_FLOATING_GAP: int = 2
const SUPPORT_NOT_APPLICABLE: int = 3

const SUPPORT_STATE_NAMES: Array[String] = [
	"verified_supported",
	"unverified_support",
	"floating_gap_detected",
	"not_applicable",
]
const SUPPORT_MAX_VERIFIED_GAP_M: float = 0.025

const CITADEL_LANDMARK_IDS: Array[String] = ["L17", "L18", "L19", "L20"]
const MANDATORY_OCCLUSION_LANDMARKS: Array[String] = ["L18", "L20", "L17", "L19"]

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
var _entries: Array[Dictionary] = []
var _building_group_aabbs: Dictionary = {}  # group_key -> AABB
var _building_group_counts: Dictionary = {} # group_key -> int
var _hollow_apertures: Array[Dictionary] = []
var _landmark_entries: Dictionary = {}      # lid -> Array[int]
var _landmark_aabbs: Dictionary = {}        # lid -> AABB
var _landmark_tree_info: Dictionary = {}    # lid -> {exists, visible, node_name}
var _multimesh_stats: Dictionary = {}
var _total_scene_tris: int = 0

# MultiMesh recovery & shared mesh BVH caches
var _city_dresser_mm_cache: Dictionary = {}
var _micro_scatter_mm_cache: Dictionary = {}
var _shared_mesh_cache: Dictionary = {}

# Frustum-culled screen-tile acceleration state
var _tile_size_px: int = TILE_SIZE_PX
var _tile_cols: int = 0
var _tile_rows: int = 0
var _tile_entries: Array = []          # Array[PackedInt32Array]
var _frustum_continuous: Array[Dictionary] = []
var _frustum_visible_count: int = 0
var _frustum_discrete_count: int = 0

# Full-scene spatial grids for landmark occlusion rays (all solid geometry)
var _occ_continuous: Array[Dictionary] = []
var _occ_terrain_grid: Dictionary = {}
var _occ_terrain_bounds: Array[int] = [0, -1, 0, -1]
var _occ_discrete_grid: Dictionary = {}
var _occ_discrete_bounds: Array[int] = [0, -1, 0, -1]
var _visit_stamps: PackedInt32Array = PackedInt32Array()
var _cur_stamp: int = 1

# Lazy 2D XZ bearing spatial index for O(1) vertical support raycasts
var _bearing_index_ready: bool = false
var _bearing_continuous: Array[Dictionary] = []
var _bearing_discrete_grid: Dictionary = {}

# Interned string tables for semantic depth & witness buffers
var _asset_id_table: Array[String] = []
var _asset_id_index: Dictionary = {}
var _district_id_table: Array[String] = []
var _district_id_index: Dictionary = {}
var _node_path_table: Array[String] = []
var _node_path_index: Dictionary = {}
var _building_id_table: Array[String] = []
var _building_id_index: Dictionary = {}
var _parcel_id_table: Array[String] = []
var _parcel_id_index: Dictionary = {}

# Per-ray scratch hit state (zero per-ray Dictionary allocations in hot loops)
var _tmp_hit_t: float = INF
var _tmp_hit_tri: int = -1
var _bvh_stack: PackedInt32Array = PackedInt32Array()


# ------------------------------------------------------------------------------
# Public Static API
# ------------------------------------------------------------------------------

static func semantic_class_name(cls_id: int) -> String:
	if cls_id >= 0 and cls_id < SEMANTIC_CLASS_NAMES.size():
		return SEMANTIC_CLASS_NAMES[cls_id]
	return "SKY"


static func structural_role_name(role_id: int) -> String:
	if role_id >= 0 and role_id < STRUCTURAL_ROLE_NAMES.size():
		return STRUCTURAL_ROLE_NAMES[role_id]
	return "sky"


static func structural_role_from_string(raw: String) -> int:
	var low: String = raw.strip_edges().to_lower()
	var idx: int = STRUCTURAL_ROLE_NAMES.find(low)
	if idx >= 0:
		return idx
	match low:
		"bridge", "bridge_arch", "viaduct", "aqueduct":
			return ROLE_BRIDGE_STRUCTURE
		"arcade", "arcade_wall", "colonnade":
			return ROLE_VAULTED_ARCADE
		"foundation", "pedestal", "vaulted_plinth":
			return ROLE_PLINTH
		"retaining", "retaining_wall", "terrace_wall":
			return ROLE_BLANK_WALL
		"facade", "building":
			return ROLE_BUILDING_FACADE
		_:
			return -1


static func support_state_name(state_id: int) -> String:
	if state_id >= 0 and state_id < SUPPORT_STATE_NAMES.size():
		return SUPPORT_STATE_NAMES[state_id]
	return "unverified_support"


static func support_state_from_string(raw: String) -> int:
	var low: String = raw.strip_edges().to_lower()
	match low:
		"verified_supported", "verified", "supported":
			return SUPPORT_VERIFIED
		"unverified_support", "unverified", "unknown":
			return SUPPORT_UNVERIFIED
		"floating_gap_detected", "floating", "gap_detected", "unsupported":
			return SUPPORT_FLOATING_GAP
		"not_applicable", "n/a":
			return SUPPORT_NOT_APPLICABLE
		_:
			return -1


static func semantic_class_from_string(raw: String) -> int:
	var up: String = raw.strip_edges().to_upper()
	var idx: int = SEMANTIC_CLASS_NAMES.find(up)
	if idx >= 0:
		return idx
	match up:
		"BUILDING", "FACADE":
			return SEM_BUILDING_FACADE
		"SLAB", "CITY_SLAB", "WALL", "RETAINING", "PLINTH":
			return SEM_BLANK_WALL
		"PAVING", "PLAZA", "ROAD", "STREET", "DECK":
			return SEM_OPEN_PAVING
		"ARCADE", "COLONNADE", "VAULT":
			return SEM_ARCADE_WALL
		"ROCK", "CLIFF", "BOULDER":
			return SEM_TERRAIN_ROCK
		"GRASS", "TURF", "MEADOW":
			return SEM_TERRAIN_GRASS
		"HORIZON", "MOUNTAIN", "PEAK":
			return SEM_HORIZON_PEAK
		"FLORA", "TREE", "SHRUB", "CANOPY":
			return SEM_FOLIAGE
		_:
			return -1


## Measures visual composition from `camera_dict` over REAL scene-tree meshes under `root`.
## `roi` supports optional keys:
##   - `width` (int, default 160), `height` (int, default 90)
##   - `x_min`, `y_min`, `x_max`, `y_max` (normalized [0, 1], default [0.15, 0.15, 0.85, 0.85])
##   - `rect` (Array [x_min, y_min, x_max, y_max])
##   - `materialize_pixels` (bool, default false; if true includes Array of per-pixel Dicts)
static func measure_composition(
	root: Node,
	camera_dict: Dictionary,
	roi: Dictionary = {}
) -> Dictionary:
	var probe := SeedVisualCompositionProbe.new()
	return probe._measure(root, camera_dict, roi)


## Wave 5 V5-15 Real-Mesh Visual Parity Probe wrapping `measure_composition` with explicit
## streetwall/blank-wall/base-slab/horizon/live-wiring metrics over real scene-tree meshes.
static func measure_v5_visual_parity(
	root: Node,
	camera_dict: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	var roi: Dictionary = options.get("roi", {}) as Dictionary if (options.get("roi", null) is Dictionary) else {}
	if not roi.has("width"):
		roi["width"] = int(options.get("width", DEFAULT_WIDTH))
	if not roi.has("height"):
		roi["height"] = int(options.get("height", DEFAULT_HEIGHT))
	var base: Dictionary = measure_composition(root, camera_dict, roi)
	var pcts: Dictionary = base.get("visible_pct_by_semantic_class", base.get("semantic_area_pct", {})) as Dictionary
	var roof_pct: float = float(pcts.get("ROOF", 0.0))
	var facade_pct: float = float(pcts.get("BUILDING_FACADE", 0.0))
	var citadel_pct: float = float(pcts.get("CITADEL", 0.0))
	var arcade_pct: float = float(pcts.get("ARCADE_WALL", 0.0))
	var blank_pct: float = float(pcts.get("BLANK_WALL", 0.0))
	var paving_pct: float = float(pcts.get("OPEN_PAVING", 0.0))
	var rock_pct: float = float(pcts.get("TERRAIN_ROCK", 0.0))
	var grass_pct: float = float(pcts.get("TERRAIN_GRASS", 0.0))
	var horizon_pct: float = float(pcts.get("HORIZON_PEAK", 0.0))
	var foliage_pct: float = float(pcts.get("FOLIAGE", 0.0))
	var water_pct: float = float(pcts.get("WATER", 0.0))
	var sky_pct: float = float(pcts.get("SKY", 0.0))

	var gates: Dictionary = base.get("astra_10_1_gates", {}) as Dictionary
	var blank_run_pct: float = float((gates.get("max_contiguous_blank_wall_pct", {}) as Dictionary).get("measured", blank_pct))
	var arch_total_pct: float = _r2(roof_pct + facade_pct + citadel_pct + arcade_pct)
	var non_sky_pct: float = _r2(maxf(0.0, 100.0 - sky_pct))
	var witness: Dictionary = base.get("witness_summary", base.get("witness_grounding", {})) as Dictionary

	var live_v5_status: Dictionary = {}
	if bool(options.get("include_live_v5_status", true)) and root != null and is_instance_valid(root) and root.has_method("get_v5_visual_parity_status"):
		live_v5_status = root.call("get_v5_visual_parity_status") as Dictionary

	return {
		"ok": bool(base.get("ok", true)),
		"schema": "v5_15_visual_parity_probe_v1",
		"camera_id": str(camera_dict.get("id", base.get("camera_id", "CAM"))),
		"resolution": base.get("resolution", {}),
		"architecture_coverage_pct": arch_total_pct,
		"facade_and_arcade_pct": _r2(facade_pct + arcade_pct),
		"roof_area_pct": _r2(roof_pct),
		"citadel_area_pct": _r2(citadel_pct),
		"blank_wall_area_pct": _r2(blank_pct),
		"max_contiguous_blank_wall_pct": _r2(blank_run_pct),
		"open_paving_pct": _r2(paving_pct),
		"terrain_rock_pct": _r2(rock_pct),
		"terrain_grass_pct": _r2(grass_pct),
		"horizon_visible_pct": _r2(horizon_pct),
		"foliage_visible_pct": _r2(foliage_pct),
		"water_visible_pct": _r2(water_pct),
		"sky_pct": _r2(sky_pct),
		"non_sky_coverage_pct": non_sky_pct,
		"visible_building_count": int(witness.get("visible_building_count", 0)),
		"visible_instance_count": int(witness.get("visible_instance_count", 0)),
		"floating_gap_detected_count": int(witness.get("floating_gap_detected_count", 0)),
		"semantic_area_pct": pcts,
		"live_v5_status": live_v5_status,
	}


## Reads the exact 7-channel semantic depth record at pixel `(px, py)` from a `measure_composition` result.
static func read_pixel(report: Dictionary, px: int, py: int) -> Dictionary:
	var sdb: Dictionary = report.get("semantic_depth_buffer", {}) as Dictionary
	var w: int = int(sdb.get("width", 0))
	var h: int = int(sdb.get("height", 0))
	if w <= 0 or h <= 0 or px < 0 or px >= w or py < 0 or py >= h:
		return {
			"instance_id": 0,
			"asset_id": "",
			"semantic_class": "SKY",
			"district_id": "",
			"depth_m": 0.0,
			"normal": Vector3.ZERO,
			"lod": -1,
		}
	var idx: int = py * w + px
	var inst_ids: PackedInt64Array = sdb.get("instance_ids", PackedInt64Array()) as PackedInt64Array
	var asset_idxs: PackedInt32Array = sdb.get("asset_id_indices", PackedInt32Array()) as PackedInt32Array
	var asset_tbl: Array = sdb.get("asset_id_table", []) as Array
	var sem_cls: PackedInt32Array = sdb.get("semantic_classes", PackedInt32Array()) as PackedInt32Array
	var dist_idxs: PackedInt32Array = sdb.get("district_id_indices", PackedInt32Array()) as PackedInt32Array
	var dist_tbl: Array = sdb.get("district_id_table", []) as Array
	var depths: PackedFloat32Array = sdb.get("depths_m", PackedFloat32Array()) as PackedFloat32Array
	var norms: PackedVector3Array = sdb.get("normals", PackedVector3Array()) as PackedVector3Array
	var lods: PackedInt32Array = sdb.get("lods", PackedInt32Array()) as PackedInt32Array

	var a_i: int = asset_idxs[idx] if idx < asset_idxs.size() else -1
	var d_i: int = dist_idxs[idx] if idx < dist_idxs.size() else -1
	var s_i: int = sem_cls[idx] if idx < sem_cls.size() else SEM_SKY
	return {
		"instance_id": int(inst_ids[idx]) if idx < inst_ids.size() else 0,
		"asset_id": str(asset_tbl[a_i]) if (a_i >= 0 and a_i < asset_tbl.size()) else "",
		"semantic_class": semantic_class_name(s_i),
		"district_id": str(dist_tbl[d_i]) if (d_i >= 0 and d_i < dist_tbl.size()) else "",
		"depth_m": float(depths[idx]) if idx < depths.size() else 0.0,
		"normal": norms[idx] if idx < norms.size() else Vector3.ZERO,
		"lod": int(lods[idx]) if idx < lods.size() else -1,
	}


static func format_markdown_summary(report: Dictionary) -> String:
	var lines: Array[String] = []
	var cid: String = str(report.get("camera_id", "CAM"))
	var res: Dictionary = report.get("resolution", {}) as Dictionary
	lines.append("# SeedVisualCompositionProbe Report (%s, %dx%d)" % [
		cid,
		int(res.get("width", 0)),
		int(res.get("height", 0)),
	])
	lines.append("")
	lines.append("| Metric | Measured | Astra 10.1 Target | Status |")
	lines.append("|---|---:|---:|---|")
	var gates: Dictionary = report.get("astra_10_1_gates", {}) as Dictionary
	var order: Array[String] = [
		"roof_area_pct",
		"building_and_citadel_pct",
		"max_contiguous_blank_wall_pct",
		"bare_paving_pct",
		"true_building_roof_depth_layers",
		"columns_with_3plus_building_layers_pct",
		"citadel_screen_height_pct",
		"l18_l20_crown_visibility_pct",
	]
	for k: String in order:
		if not gates.has(k):
			continue
		var g: Dictionary = gates[k] as Dictionary
		lines.append("| %s | %s | %s | %s |" % [
			k,
			str(g.get("measured", "")),
			str(g.get("target", "")),
			"PASS" if bool(g.get("pass", false)) else "FAIL",
		])
	lines.append("")
	lines.append("## Semantic Class Coverage (Full Frame / Center ROI)")
	lines.append("| Semantic Class | Full Frame (%) | Center ROI (%) |")
	lines.append("|---|---:|---:|")
	var full_pcts: Dictionary = report.get("visible_pct_by_semantic_class", {}) as Dictionary
	var roi_pcts: Dictionary = report.get("roi_pct_by_semantic_class", {}) as Dictionary
	for cname: String in SEMANTIC_CLASS_NAMES:
		lines.append("| %s | %.2f%% | %.2f%% |" % [
			cname,
			float(full_pcts.get(cname, 0.0)),
			float(roi_pcts.get(cname, 0.0)),
		])
	lines.append("")
	return "\n".join(lines)


# ------------------------------------------------------------------------------
# Main Measurement Pipeline
# ------------------------------------------------------------------------------

func _measure(root: Node, camera_dict: Dictionary, roi: Dictionary) -> Dictionary:
	var t_start_us: int = Time.get_ticks_usec()
	var pass_opts: Dictionary = roi.duplicate(false)
	if not pass_opts.has("width") and not pass_opts.has("cols"):
		pass_opts["width"] = DEFAULT_WIDTH
	if not pass_opts.has("height") and not pass_opts.has("rows"):
		pass_opts["height"] = DEFAULT_HEIGHT
	var raw: Dictionary = rasterize_witness_pass(root, camera_dict, pass_opts)
	if not bool(raw.get("ok", false)):
		return raw

	var cid: String = str(raw["camera_id"])
	var cam_info: Dictionary = raw["camera"] as Dictionary
	var cam_pos: Vector3 = raw["cam_pos"] as Vector3
	var forward: Vector3 = raw["forward"] as Vector3
	var right: Vector3 = raw["right"] as Vector3
	var up: Vector3 = raw["up"] as Vector3
	var tan_half_h: float = float(raw["tan_half_h"])
	var tan_half_v: float = float(raw["tan_half_v"])
	var far_m: float = float(raw["far_m"])

	var width: int = int(raw["width"])
	var height: int = int(raw["height"])
	var total_pixels: int = width * height
	var rx0: int = int(raw["rx0"])
	var ry0: int = int(raw["ry0"])
	var rx1: int = int(raw["rx1"])
	var ry1: int = int(raw["ry1"])
	var roi_pixel_count: int = int(raw["roi_pixel_count"])

	var px_inst_ids: PackedInt64Array = raw["px_inst_ids"] as PackedInt64Array
	var px_asset_idx: PackedInt32Array = raw["px_asset_idx"] as PackedInt32Array
	var px_sem_cls: PackedInt32Array = raw["px_sem_cls"] as PackedInt32Array
	var px_legacy_sem_cls: PackedInt32Array = raw["px_legacy_sem_cls"] as PackedInt32Array
	var px_dist_idx: PackedInt32Array = raw["px_dist_idx"] as PackedInt32Array
	var px_depths: PackedFloat32Array = raw["px_depths"] as PackedFloat32Array
	var px_normals: PackedVector3Array = raw["px_normals"] as PackedVector3Array
	var px_lods: PackedInt32Array = raw["px_lods"] as PackedInt32Array
	var px_entry_idx: PackedInt32Array = raw["px_entry_idx"] as PackedInt32Array
	var px_tri_idx: PackedInt32Array = raw["px_tri_idx"] as PackedInt32Array
	var px_world_pos: PackedVector3Array = raw["px_world_pos"] as PackedVector3Array
	var px_role_cls: PackedInt32Array = raw["px_role_cls"] as PackedInt32Array

	# 5. Compute ALL Astra Section 10.1 visual composition metrics from the Semantic Depth Buffer
	var t_met0: int = Time.get_ticks_usec()
	var comp: Dictionary = _compute_composition_metrics(
		width, height, rx0, ry0, rx1, ry1, roi_pixel_count,
		px_inst_ids, px_asset_idx, px_sem_cls, px_dist_idx, px_depths, px_lods
	)

	# Compute pre-fix legacy roof metrics side-by-side for honest baseline comparison
	var legacy_roi_roof_px: int = 0
	var legacy_full_roof_px: int = 0
	var recovered_mm_roof_px: int = 0
	for py: int in range(height):
		var in_ry: bool = (py >= ry0 and py <= ry1)
		var row_base: int = py * width
		for px: int in range(width):
			var pidx: int = row_base + px
			var lsc: int = px_legacy_sem_cls[pidx]
			if lsc == SEM_ROOF:
				legacy_full_roof_px += 1
				if in_ry and px >= rx0 and px <= rx1:
					legacy_roi_roof_px += 1
			if px_sem_cls[pidx] == SEM_ROOF and lsc != SEM_ROOF:
				recovered_mm_roof_px += 1

	var legacy_roof_area_pct: float = _r2(100.0 * float(legacy_roi_roof_px) / float(maxi(roi_pixel_count, 1)))
	var legacy_full_roof_pct: float = _r2(100.0 * float(legacy_full_roof_px) / float(maxi(total_pixels, 1)))

	var probe_support: bool = bool(roi.get("probe_geometric_support", true))
	var witness_summary: Dictionary = _build_compact_witness_summary(
		width, height, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls, px_depths, px_world_pos,
		recovered_mm_roof_px, probe_support
	)
	var metrics_ms: float = float(Time.get_ticks_usec() - t_met0) / 1000.0

	# 6. Exact per-category landmark crown & full-body occlusion across ALL solid entities
	var t_occ0: int = Time.get_ticks_usec()
	var occ_report: Dictionary = _measure_landmark_occlusions(
		camera_dict, cam_pos, forward, right, up, tan_half_h, tan_half_v, far_m
	)
	var occlusion_ms: float = float(Time.get_ticks_usec() - t_occ0) / 1000.0

	var l18_crown_vis: float = float(occ_report.get("l18_crown_visibility_pct", 0.0))
	var l20_crown_vis: float = float(occ_report.get("l20_crown_visibility_pct", 0.0))
	var l18_l20_crown_vis: float = float(occ_report.get("l18_l20_crown_visibility_pct", 0.0))
	var l18_l20_min_crown_vis: float = float(occ_report.get("l18_l20_min_crown_visibility_pct", 0.0))

	# Build compact sample grid (5x5) of full 7-field pixel records for immediate JSON inspection
	var sample_pixels: Array[Dictionary] = []
	for sy: int in range(5):
		var spy: int = clampi(int(round((float(sy) + 0.5) / 5.0 * float(height - 1))), 0, height - 1)
		for sx: int in range(5):
			var spx: int = clampi(int(round((float(sx) + 0.5) / 5.0 * float(width - 1))), 0, width - 1)
			var sp_idx: int = spy * width + spx
			var a_i: int = px_asset_idx[sp_idx]
			var d_i: int = px_dist_idx[sp_idx]
			var n_v: Vector3 = px_normals[sp_idx]
			sample_pixels.append({
				"px": spx,
				"py": spy,
				"instance_id": int(px_inst_ids[sp_idx]),
				"asset_id": _asset_id_table[a_i] if (a_i >= 0 and a_i < _asset_id_table.size()) else "",
				"semantic_class": semantic_class_name(px_sem_cls[sp_idx]),
				"district_id": _district_id_table[d_i] if (d_i >= 0 and d_i < _district_id_table.size()) else "",
				"depth_m": _r2(px_depths[sp_idx]),
				"normal": [_r3(n_v.x), _r3(n_v.y), _r3(n_v.z)],
				"lod": int(px_lods[sp_idx]),
			})

	var sdb: Dictionary = {
		"width": width,
		"height": height,
		"pixel_count": total_pixels,
		"channels": ["instance_id", "asset_id", "semantic_class", "district_id", "depth_m", "normal", "lod"],
		"instance_ids": px_inst_ids,
		"asset_id_indices": px_asset_idx,
		"asset_id_table": _asset_id_table.duplicate(),
		"semantic_classes": px_sem_cls,
		"legacy_semantic_classes": px_legacy_sem_cls,
		"semantic_class_names": SEMANTIC_CLASS_NAMES.duplicate(),
		"district_id_indices": px_dist_idx,
		"district_id_table": _district_id_table.duplicate(),
		"depths_m": px_depths,
		"normals": px_normals,
		"lods": px_lods,
		"triangle_indices": px_tri_idx,
		"sample_pixels": sample_pixels,
	}

	if bool(roi.get("materialize_pixels", false)):
		var mat_px: Array[Dictionary] = []
		mat_px.resize(total_pixels)
		for i: int in range(total_pixels):
			var ai2: int = px_asset_idx[i]
			var di2: int = px_dist_idx[i]
			mat_px[i] = {
				"instance_id": int(px_inst_ids[i]),
				"asset_id": _asset_id_table[ai2] if (ai2 >= 0 and ai2 < _asset_id_table.size()) else "",
				"semantic_class": semantic_class_name(px_sem_cls[i]),
				"district_id": _district_id_table[di2] if (di2 >= 0 and di2 < _district_id_table.size()) else "",
				"depth_m": px_depths[i],
				"normal": px_normals[i],
				"lod": int(px_lods[i]),
			}
		sdb["pixels"] = mat_px

	var roof_area_pct: float = float(comp["roof_area_pct"])
	var full_roof_area_pct: float = float(comp["full_frame_roof_area_pct"])
	var bldg_citadel_pct: float = float(comp["building_and_citadel_pct"])
	var max_blank_wall_pct: float = float(comp["max_contiguous_blank_wall_pct"])
	var bare_paving_pct: float = float(comp["bare_paving_pct"])
	var true_layers: int = int(comp["true_building_roof_depth_layers"])
	var cols_3plus_pct: float = float(comp["columns_with_3plus_building_layers_pct"])
	var citadel_h_pct: float = float(comp["citadel_screen_height_pct"])

	var astra_gates: Dictionary = {
		"roof_area_pct": {
			"measured": roof_area_pct,
			"legacy_measured": legacy_roof_area_pct,
			"target": ">= 15.0%",
			"pass": roof_area_pct >= 15.0,
		},
		"building_and_citadel_pct": {
			"measured": bldg_citadel_pct,
			"target": ">= 30.0%",
			"pass": bldg_citadel_pct >= 30.0,
		},
		"max_contiguous_blank_wall_pct": {
			"measured": max_blank_wall_pct,
			"target": "<= 8.0%",
			"pass": max_blank_wall_pct <= 8.0,
		},
		"bare_paving_pct": {
			"measured": bare_paving_pct,
			"target": "<= 18.0%",
			"pass": bare_paving_pct <= 18.0,
		},
		"true_building_roof_depth_layers": {
			"measured": true_layers,
			"target": ">= 4",
			"pass": true_layers >= 4,
		},
		"columns_with_3plus_building_layers_pct": {
			"measured": cols_3plus_pct,
			"target": ">= 25.0%",
			"pass": cols_3plus_pct >= 25.0,
		},
		"citadel_screen_height_pct": {
			"measured": citadel_h_pct,
			"target": "18.0% - 30.0%",
			"pass": citadel_h_pct >= 18.0 and citadel_h_pct <= 30.0,
		},
		"l18_l20_crown_visibility_pct": {
			"measured": l18_l20_crown_vis,
			"target": ">= 75.0%",
			"pass": l18_l20_crown_vis >= 75.0,
		},
	}

	var total_ms: float = float(Time.get_ticks_usec() - t_start_us) / 1000.0
	var raw_timing: Dictionary = raw["timing_ms"] as Dictionary
	return {
		"ok": true,
		"schema": "seed_visual_composition_probe_v1",
		"camera_id": cid,
		"camera": cam_info,
		"resolution": {
			"width": width,
			"height": height,
			"total_pixels": total_pixels,
		},
		"roi": raw["roi"],
		# Core Astra Section 10.1 Metrics (parity-fixed + legacy side-by-side comparison)
		"roof_area_pct": roof_area_pct,
		"legacy_roof_area_pct": legacy_roof_area_pct,
		"roof_parity_delta_pp": _r2(roof_area_pct - legacy_roof_area_pct),
		"full_frame_roof_area_pct": full_roof_area_pct,
		"legacy_full_frame_roof_area_pct": legacy_full_roof_pct,
		"full_frame_roof_parity_delta_pp": _r2(full_roof_area_pct - legacy_full_roof_pct),
		"building_and_citadel_pct": bldg_citadel_pct,
		"roi_building_and_citadel_pct": float(comp["roi_building_and_citadel_pct"]),
		"max_contiguous_blank_wall_pct": max_blank_wall_pct,
		"total_blank_wall_pct": float(comp["total_blank_wall_pct"]),
		"blank_wall_largest_component": comp["blank_wall_largest_component"],
		"bare_paving_pct": bare_paving_pct,
		"roi_bare_paving_pct": float(comp["roi_bare_paving_pct"]),
		"max_contiguous_open_paving_pct": float(comp["max_contiguous_open_paving_pct"]),
		"true_building_roof_depth_layers": true_layers,
		"true_building_depth_bands_m": comp["true_building_depth_bands_m"],
		"blank_wall_depth_layers": int(comp["blank_wall_depth_layers"]),
		"blank_wall_depth_bands_m": comp["blank_wall_depth_bands_m"],
		"arcade_wall_depth_layers": int(comp["arcade_wall_depth_layers"]),
		"columns_with_3plus_building_layers_pct": cols_3plus_pct,
		"columns_with_3plus_building_layers_count": int(comp["columns_with_3plus_building_layers_count"]),
		"max_column_building_layers": int(comp["max_column_building_layers"]),
		"mean_column_building_layers": float(comp["mean_column_building_layers"]),
		"citadel_screen_height_pct": citadel_h_pct,
		"citadel_screen_width_pct": float(comp["citadel_screen_width_pct"]),
		"citadel_area_pct": float(comp["citadel_area_pct"]),
		"citadel_visible_pixels": int(comp["citadel_visible_pixels"]),
		"l18_l20_crown_visibility_pct": l18_l20_crown_vis,
		"l18_crown_visibility_pct": l18_crown_vis,
		"l20_crown_visibility_pct": l20_crown_vis,
		"l18_l20_min_crown_visibility_pct": l18_l20_min_crown_vis,
		# Detailed Distributions, Witness Summary & Occlusion Breakdown across ALL solid entities
		"visible_pct_by_semantic_class": comp["visible_pct_by_semantic_class"],
		"roi_pct_by_semantic_class": comp["roi_pct_by_semantic_class"],
		"visible_pct_by_district": comp["visible_pct_by_district"],
		"visible_pct_by_lod": comp["visible_pct_by_lod"],
		"unique_visible_assets_count": int(comp["unique_visible_assets_count"]),
		"top_visible_assets": comp["top_visible_assets"],
		"witness_summary": witness_summary,
		"occlusion_breakdown": occ_report["occlusion_breakdown"],
		"astra_10_1_gates": astra_gates,
		"semantic_depth_buffer": sdb,
		"scene_stats": {
			"extracted_entries": _entries.size(),
			"frustum_visible_entries": _frustum_visible_count,
			"frustum_continuous_entries": _frustum_continuous.size(),
			"frustum_discrete_entries": _frustum_discrete_count,
			"total_scene_triangles": _total_scene_tris,
			"multimesh": _multimesh_stats.duplicate(true),
		},
		"timing_ms": {
			"extract_ms": float(raw_timing["extract_ms"]),
			"frustum_cull_ms": float(raw_timing["frustum_cull_ms"]),
			"raster_ms": float(raw_timing["raster_ms"]),
			"metrics_ms": _r2(metrics_ms),
			"occlusion_ms": _r2(occlusion_ms),
			"total_ms": _r2(total_ms),
		},
	}


## Single-pass scene extraction + frustum-tiled exact triangle raycast shared by
## SeedVisualCompositionProbe and SeedGeometryWitness (zero duplicate raycasting).
func rasterize_witness_pass(root: Node, camera_dict: Dictionary, options: Dictionary) -> Dictionary:
	_reset()

	if root == null or not is_instance_valid(root):
		return {"ok": false, "error": "invalid_root"}

	# 1. Parse camera & ROI configuration
	var cid: String = str(camera_dict.get("id", "CAM"))
	var cam_pos: Vector3 = _parse_vec3(camera_dict.get("pos", camera_dict.get("posXYZ", [0.0, 10.0, 0.0])))
	var look_at: Vector3
	if camera_dict.has("look_at"):
		look_at = _parse_vec3(camera_dict.get("look_at"))
	elif camera_dict.has("forward"):
		look_at = cam_pos + _parse_vec3(camera_dict.get("forward")) * 100.0
	else:
		look_at = cam_pos + Vector3(0.0, 0.0, -100.0)

	var fov_deg: float = clampf(float(camera_dict.get("fov_deg", camera_dict.get("fovDeg", 72.0))), 15.0, 125.0)
	var far_m: float = clampf(float(camera_dict.get("far_m", camera_dict.get("farM", 4500.0))), 20.0, 10000.0)
	var near_m: float = clampf(float(camera_dict.get("near_m", 0.15)), 0.05, 10.0)
	var aspect: float = clampf(float(camera_dict.get("aspect", 16.0 / 9.0)), 0.5, 4.0)

	var width: int = clampi(int(options.get("width", options.get("cols", DEFAULT_WIDTH))), 32, MAX_WIDTH)
	var height: int = clampi(int(options.get("height", options.get("rows", DEFAULT_HEIGHT))), 18, MAX_HEIGHT)
	var total_pixels: int = width * height

	var roi_x0: float = 0.15
	var roi_y0: float = 0.15
	var roi_x1: float = 0.85
	var roi_y1: float = 0.85
	var roi_src: Dictionary = options.get("roi", options) as Dictionary if (options.get("roi", null) is Dictionary) else options
	if roi_src.has("rect") and roi_src["rect"] is Array and (roi_src["rect"] as Array).size() >= 4:
		var rarr: Array = roi_src["rect"] as Array
		roi_x0 = float(rarr[0])
		roi_y0 = float(rarr[1])
		roi_x1 = float(rarr[2])
		roi_y1 = float(rarr[3])
	else:
		roi_x0 = float(roi_src.get("x_min", roi_src.get("u_min", 0.15)))
		roi_y0 = float(roi_src.get("y_min", roi_src.get("v_min", 0.15)))
		roi_x1 = float(roi_src.get("x_max", roi_src.get("u_max", 0.85)))
		roi_y1 = float(roi_src.get("y_max", roi_src.get("v_max", 0.85)))
	roi_x0 = clampf(roi_x0, 0.0, 0.99)
	roi_y0 = clampf(roi_y0, 0.0, 0.99)
	roi_x1 = clampf(maxf(roi_x1, roi_x0 + 0.01), 0.01, 1.0)
	roi_y1 = clampf(maxf(roi_y1, roi_y0 + 0.01), 0.01, 1.0)

	var rx0: int = clampi(int(floor(roi_x0 * float(width))), 0, width - 1)
	var rx1: int = clampi(int(ceil(roi_x1 * float(width))) - 1, rx0, width - 1)
	var ry0: int = clampi(int(floor(roi_y0 * float(height))), 0, height - 1)
	var ry1: int = clampi(int(ceil(roi_y1 * float(height))) - 1, ry0, height - 1)
	var roi_pixel_count: int = (rx1 - rx0 + 1) * (ry1 - ry0 + 1)

	# Camera basis (right-handed Godot world: +X East, +Y Up, -Z North)
	var forward: Vector3 = (look_at - cam_pos).normalized()
	if forward.length_squared() < 1e-6:
		forward = Vector3(0.0, 0.0, -1.0)
	var right: Vector3 = forward.cross(Vector3.UP)
	if right.length_squared() < 1e-6:
		right = Vector3.RIGHT
	else:
		right = right.normalized()
	var up: Vector3 = right.cross(forward).normalized()

	var tan_half_v: float = tan(deg_to_rad(fov_deg) * 0.5)
	var tan_half_h: float = tan_half_v * aspect
	var hfov_deg: float = rad_to_deg(2.0 * atan(tan_half_h))

	# 2. Extract real scene-tree meshes & headless-recovered MultiMesh instances
	var t_ext0: int = Time.get_ticks_usec()
	_extract_scene(root, true, BASE_OTHER, -1, "", "", "", -1, "", false, "", "", false, false, -1, {})
	var extract_ms: float = float(Time.get_ticks_usec() - t_ext0) / 1000.0

	# Propagate combined whole-building AABBs & multi-part flags to every mesh inside each building group
	for ei: int in range(_entries.size()):
		var gkey: String = str(_entries[ei]["building_group_key"])
		if not gkey.is_empty() and _building_group_aabbs.has(gkey):
			_entries[ei]["building_aabb"] = _building_group_aabbs[gkey]
			_entries[ei]["is_multi_part_building"] = int(_building_group_counts.get(gkey, 1)) > 1

	# 3. Frustum-cull entries & build front-to-back screen-tile acceleration lists
	var t_cull0: int = Time.get_ticks_usec()
	_build_frustum_tiles(cam_pos, forward, right, up, tan_half_h, tan_half_v, near_m, far_m, width, height)
	var cull_ms: float = float(Time.get_ticks_usec() - t_cull0) / 1000.0

	# 4. Raycast full W x H Semantic Depth & Geometry Witness Buffer
	var t_rast0: int = Time.get_ticks_usec()
	var px_inst_ids := PackedInt64Array()
	px_inst_ids.resize(total_pixels)
	px_inst_ids.fill(0)

	var px_asset_idx := PackedInt32Array()
	px_asset_idx.resize(total_pixels)
	px_asset_idx.fill(-1)

	var px_sem_cls := PackedInt32Array()
	px_sem_cls.resize(total_pixels)
	px_sem_cls.fill(SEM_SKY)

	var px_legacy_sem_cls := PackedInt32Array()
	px_legacy_sem_cls.resize(total_pixels)
	px_legacy_sem_cls.fill(SEM_SKY)

	var px_role_cls := PackedInt32Array()
	px_role_cls.resize(total_pixels)
	px_role_cls.fill(ROLE_SKY)

	var px_dist_idx := PackedInt32Array()
	px_dist_idx.resize(total_pixels)
	px_dist_idx.fill(-1)

	var px_depths := PackedFloat32Array()
	px_depths.resize(total_pixels)
	px_depths.fill(far_m)

	var px_normals := PackedVector3Array()
	px_normals.resize(total_pixels)

	var px_lods := PackedInt32Array()
	px_lods.resize(total_pixels)
	px_lods.fill(-1)

	var px_entry_idx := PackedInt32Array()
	px_entry_idx.resize(total_pixels)
	px_entry_idx.fill(-1)

	var px_tri_idx := PackedInt32Array()
	px_tri_idx.resize(total_pixels)
	px_tri_idx.fill(-1)

	var px_world_pos := PackedVector3Array()
	px_world_pos.resize(total_pixels)

	var empty_asset_idx: int = _intern_asset_id("")
	var empty_dist_idx: int = _intern_district_id("")
	var tsize: int = _tile_size_px

	for py: int in range(height):
		# py = 0 is TOP of screen (ndc_v = +1), py = height - 1 is BOTTOM (ndc_v = -1)
		var ndc_v: float = 1.0 - ((float(py) + 0.5) / float(height)) * 2.0
		var ty: int = py / tsize
		var row_base: int = py * width
		var tile_row_base: int = ty * _tile_cols
		for px: int in range(width):
			var ndc_u: float = ((float(px) + 0.5) / float(width)) * 2.0 - 1.0
			var dir: Vector3 = (forward + right * (ndc_u * tan_half_h) + up * (ndc_v * tan_half_v)).normalized()
			var tx: int = px / tsize
			var tile_list: PackedInt32Array = _tile_entries[tile_row_base + tx] as PackedInt32Array

			var best_t: float = far_m
			var best_ei: int = -1
			var best_tri: int = -1

			var inv_dx: float = 1.0 / dir.x if absf(dir.x) > 1e-9 else 1e18
			var inv_dy: float = 1.0 / dir.y if absf(dir.y) > 1e-9 else 1e18
			var inv_dz: float = 1.0 / dir.z if absf(dir.z) > 1e-9 else 1e18

			# A. Discrete entries sorted front-to-back by camera-space min_z
			for ti: int in range(tile_list.size()):
				var ei: int = tile_list[ti]
				var entry: Dictionary = _entries[ei]
				if float(entry["cam_min_z"]) >= best_t:
					break
				var ht: float = _raycast_entry_exact(cam_pos, dir, inv_dx, inv_dy, inv_dz, best_t, entry)
				if ht < best_t:
					best_t = ht
					best_ei = ei
					best_tri = _tmp_hit_tri

			# B. Large continuous meshes (CapitalTerraceMesh, HorizonRings, Bay/Sea water planes)
			for ci: int in range(_frustum_continuous.size()):
				var cgrid: Dictionary = _frustum_continuous[ci]
				var caabb: AABB = cgrid["world_aabb"] as AABB
				var tr: Vector2 = _ray3d_aabb(cam_pos, inv_dx, inv_dy, inv_dz, caabb, best_t)
				if tr.x > tr.y:
					continue
				var cei: int = int(cgrid["entry_idx"])
				var centry: Dictionary = _entries[cei]
				var ctris: PackedVector3Array = centry["tris"] as PackedVector3Array
				var ht_c: float = _raycast_tri_grid_2d_with_tri(cam_pos, dir, tr.x, minf(tr.y, best_t), best_t, cgrid, ctris)
				if ht_c < best_t:
					best_t = ht_c
					best_ei = cei
					best_tri = _tmp_hit_tri

			var pidx: int = row_base + px
			if best_ei >= 0 and best_tri >= 0:
				var hit_entry: Dictionary = _entries[best_ei]
				var hit_pos: Vector3 = cam_pos + dir * best_t
				var hit_norm: Vector3 = _resolve_hit_normal(hit_entry, best_tri, dir)
				var sem_c: int = _resolve_triangle_semantic_class(hit_entry, best_tri, hit_pos, hit_norm)
				var legacy_sem_c: int = sem_c
				if int(hit_entry["base_kind"]) == BASE_BUILDING and bool(hit_entry["is_multimesh_inst"]):
					legacy_sem_c = _resolve_building_roof_vs_facade_legacy(hit_entry, best_tri, hit_pos, hit_norm)
				var role_c: int = _resolve_structural_role(hit_entry, sem_c, hit_norm)
				px_inst_ids[pidx] = int(hit_entry["instance_id"])
				px_asset_idx[pidx] = int(hit_entry["asset_id_idx"])
				px_sem_cls[pidx] = sem_c
				px_legacy_sem_cls[pidx] = legacy_sem_c
				px_role_cls[pidx] = role_c
				px_dist_idx[pidx] = int(hit_entry["district_id_idx"])
				px_depths[pidx] = best_t
				px_normals[pidx] = hit_norm
				px_lods[pidx] = int(hit_entry["lod"])
				px_entry_idx[pidx] = best_ei
				px_tri_idx[pidx] = best_tri
				px_world_pos[pidx] = hit_pos
			else:
				px_inst_ids[pidx] = 0
				px_asset_idx[pidx] = empty_asset_idx
				px_sem_cls[pidx] = SEM_SKY
				px_legacy_sem_cls[pidx] = SEM_SKY
				px_role_cls[pidx] = ROLE_SKY
				px_dist_idx[pidx] = empty_dist_idx
				px_depths[pidx] = far_m
				px_normals[pidx] = Vector3.ZERO
				px_lods[pidx] = -1
				px_entry_idx[pidx] = -1
				px_tri_idx[pidx] = -1
				px_world_pos[pidx] = Vector3.ZERO

	var raster_ms: float = float(Time.get_ticks_usec() - t_rast0) / 1000.0

	return {
		"ok": true,
		"camera_id": cid,
		"camera": {
			"pos": [_r2(cam_pos.x), _r2(cam_pos.y), _r2(cam_pos.z)],
			"look_at": [_r2(look_at.x), _r2(look_at.y), _r2(look_at.z)],
			"fov_deg": _r2(fov_deg),
			"hfov_deg": _r2(hfov_deg),
			"near_m": _r3(near_m),
			"far_m": _r1(far_m),
			"aspect": _r3(aspect),
		},
		"cam_pos": cam_pos,
		"forward": forward,
		"right": right,
		"up": up,
		"tan_half_h": tan_half_h,
		"tan_half_v": tan_half_v,
		"near_m": near_m,
		"far_m": far_m,
		"width": width,
		"height": height,
		"rx0": rx0,
		"ry0": ry0,
		"rx1": rx1,
		"ry1": ry1,
		"roi_pixel_count": roi_pixel_count,
		"roi": {
			"x_min": _r3(roi_x0),
			"y_min": _r3(roi_y0),
			"x_max": _r3(roi_x1),
			"y_max": _r3(roi_y1),
			"px_min": rx0,
			"py_min": ry0,
			"px_max": rx1,
			"py_max": ry1,
			"pixel_count": roi_pixel_count,
		},
		"px_inst_ids": px_inst_ids,
		"px_asset_idx": px_asset_idx,
		"px_sem_cls": px_sem_cls,
		"px_legacy_sem_cls": px_legacy_sem_cls,
		"px_role_cls": px_role_cls,
		"px_dist_idx": px_dist_idx,
		"px_depths": px_depths,
		"px_normals": px_normals,
		"px_lods": px_lods,
		"px_entry_idx": px_entry_idx,
		"px_tri_idx": px_tri_idx,
		"px_world_pos": px_world_pos,
		"timing_ms": {
			"extract_ms": _r2(extract_ms),
			"frustum_cull_ms": _r2(cull_ms),
			"raster_ms": _r2(raster_ms),
		},
	}


func _reset() -> void:
	_entries.clear()
	_building_group_aabbs.clear()
	_building_group_counts.clear()
	_hollow_apertures.clear()
	_landmark_entries.clear()
	_landmark_aabbs.clear()
	_landmark_tree_info.clear()
	_multimesh_stats = {
		"batch_count": 0,
		"total_instances": 0,
		"recovered_instances": 0,
		"unrecovered_dummy_instances": 0,
		"sources": {},
	}
	_total_scene_tris = 0
	_city_dresser_mm_cache.clear()
	_micro_scatter_mm_cache.clear()
	_shared_mesh_cache.clear()
	_tile_size_px = TILE_SIZE_PX
	_tile_cols = 0
	_tile_rows = 0
	_tile_entries.clear()
	_frustum_continuous.clear()
	_frustum_visible_count = 0
	_frustum_discrete_count = 0
	_occ_continuous.clear()
	_occ_terrain_grid.clear()
	_occ_terrain_bounds = [0, -1, 0, -1]
	_occ_discrete_grid.clear()
	_occ_discrete_bounds = [0, -1, 0, -1]
	_bearing_index_ready = false
	_bearing_continuous.clear()
	_bearing_discrete_grid.clear()
	_visit_stamps = PackedInt32Array()
	_cur_stamp = 1
	_asset_id_table.clear()
	_asset_id_index.clear()
	_district_id_table.clear()
	_district_id_index.clear()
	_node_path_table.clear()
	_node_path_index.clear()
	_building_id_table.clear()
	_building_id_index.clear()
	_parcel_id_table.clear()
	_parcel_id_index.clear()
	_tmp_hit_t = INF
	_tmp_hit_tri = -1
	_bvh_stack = PackedInt32Array()
	_bvh_stack.resize(64)


# ------------------------------------------------------------------------------
# 1. Scene Extraction & Strict Semantic Classification
# ------------------------------------------------------------------------------

func _extract_scene(
	node: Node,
	parent_visible: bool,
	anc_base: int,
	anc_explicit_sem: int,
	anc_lm_id: String,
	anc_asset_id: String,
	anc_district_id: String,
	anc_lod: int,
	anc_bldg_group: String,
	anc_explicit_roof: bool,
	anc_building_id: String = "",
	anc_parcel_id: String = "",
	anc_is_bridge: bool = false,
	anc_is_plinth: bool = false,
	anc_explicit_role: int = -1,
	anc_support_meta: Dictionary = {}
) -> void:
	var nname: String = str(node.name)
	if SKIP_SUBTREE_NAMES.has(nname):
		return

	var is_vis: bool = parent_visible
	if node is Node3D:
		is_vis = parent_visible and (node as Node3D).visible
	elif node is CanvasItem:
		return

	# Track landmark presence even if hidden
	var cur_lm: String = anc_lm_id
	if cur_lm.is_empty():
		var parsed_lm: String = _parse_landmark_id(nname)
		if parsed_lm.is_empty() and node.has_meta("landmark_id"):
			parsed_lm = str(node.get_meta("landmark_id", "")).strip_edges().to_upper()
		if not parsed_lm.is_empty():
			cur_lm = parsed_lm
			_landmark_tree_info[cur_lm] = {
				"exists": true,
				"visible": is_vis,
				"node_name": nname,
			}

	if not is_vis:
		return

	# Collect declared hollow apertures / bridge arch openings on visible Node3D owners
	if node is Node3D:
		_collect_node_hollow_apertures(node as Node3D)

	# Inherit or override asset_id, district_id, building_id, parcel_id, lod, explicit semantic class, explicit roof flag
	var cur_asset: String = anc_asset_id
	if node.has_meta("entry_id"):
		var meid: String = str(node.get_meta("entry_id", "")).strip_edges()
		if not meid.is_empty():
			cur_asset = meid
	elif node.has_meta("species_id"):
		var msid: String = str(node.get_meta("species_id", "")).strip_edges()
		if not msid.is_empty():
			cur_asset = msid
	elif node.has_meta("asset_id"):
		var maid: String = str(node.get_meta("asset_id", "")).strip_edges()
		if not maid.is_empty():
			cur_asset = maid

	var cur_district: String = anc_district_id
	if node.has_meta("district_id"):
		var md: String = str(node.get_meta("district_id", "")).strip_edges()
		if not md.is_empty():
			cur_district = md
	elif node.has_meta("district_zone"):
		var mdz: String = str(node.get_meta("district_zone", "")).strip_edges()
		if not mdz.is_empty():
			cur_district = mdz
	elif node.has_meta("zone_id"):
		var mzd: String = str(node.get_meta("zone_id", "")).strip_edges()
		if not mzd.is_empty():
			cur_district = mzd
	elif node.has_meta("region_id"):
		var mrg: String = str(node.get_meta("region_id", "")).strip_edges()
		if not mrg.is_empty() and cur_district.is_empty():
			cur_district = mrg

	var cur_building_id: String = anc_building_id
	if node.has_meta("building_id"):
		var mbid: String = str(node.get_meta("building_id", "")).strip_edges()
		if not mbid.is_empty():
			cur_building_id = mbid
	elif node.has_meta("placement_id"):
		var mpid: String = str(node.get_meta("placement_id", "")).strip_edges()
		if not mpid.is_empty():
			cur_building_id = mpid

	var cur_parcel_id: String = anc_parcel_id
	if node.has_meta("parcel_id"):
		var mparc: String = str(node.get_meta("parcel_id", "")).strip_edges()
		if not mparc.is_empty():
			cur_parcel_id = mparc

	var cur_lod: int = anc_lod
	if node.has_meta("lod"):
		cur_lod = int(node.get_meta("lod", cur_lod))
	else:
		var nl: int = _parse_lod_from_name(nname)
		if nl >= 0:
			cur_lod = nl

	var cur_explicit_sem: int = anc_explicit_sem
	if node.has_meta("semantic_class"):
		var parsed_sem: int = semantic_class_from_string(str(node.get_meta("semantic_class", "")))
		if parsed_sem >= 0:
			cur_explicit_sem = parsed_sem

	var cur_explicit_role: int = anc_explicit_role
	if node.has_meta("structural_role"):
		var parsed_role: int = structural_role_from_string(str(node.get_meta("structural_role", "")))
		if parsed_role >= 0:
			cur_explicit_role = parsed_role

	var cur_base: int = _classify_base_kind(node, nname, anc_base, cur_explicit_sem, cur_lm, cur_asset)
	var cur_roof: bool = anc_explicit_roof or _is_explicit_roof_name(nname)

	var low_n: String = nname.to_lower()
	var low_a: String = cur_asset.to_lower()
	var cur_is_bridge: bool = anc_is_bridge or _is_bridge_node(node, low_n, low_a)
	var cur_is_plinth: bool = anc_is_plinth or _is_plinth_node(node, nname, low_n)
	var cur_support_meta: Dictionary = _merge_support_meta(anc_support_meta, node)

	# Identify top-level building container so multi-mesh buildings share one combined AABB
	var cur_bldg_group: String = anc_bldg_group
	if cur_bldg_group.is_empty() and node is Node3D:
		var par: Node = node.get_parent()
		var par_name: String = str(par.name) if par != null else ""
		if par_name in ["DistrictBuildingsV1", "MegacityKitModules", "SliceFramingCottages", "HeroLandmarks", "UrbanBlocks", "UrbanBlocksV6", "CitadelCluster"]:
			cur_bldg_group = "%d:%s" % [node.get_instance_id(), nname]
		elif cur_base == BASE_BUILDING and (node.has_meta("entry_id") or node.has_meta("placement_id") or node.has_meta("building_id") or node.has_meta("relief_category")):
			cur_bldg_group = "%d:%s" % [node.get_instance_id(), nname]
	if cur_building_id.is_empty() and not cur_bldg_group.is_empty() and (cur_base == BASE_BUILDING or cur_base == BASE_CITADEL):
		cur_building_id = nname

	if node is MeshInstance3D:
		_record_mesh_instance(
			node as MeshInstance3D, cur_base, cur_explicit_sem, cur_lm, cur_asset,
			cur_district, cur_lod, cur_bldg_group, cur_roof,
			cur_building_id, cur_parcel_id, cur_is_bridge, cur_is_plinth, cur_explicit_role, cur_support_meta
		)
	elif node is MultiMeshInstance3D:
		_record_multimesh_instance(
			node as MultiMeshInstance3D, cur_base, cur_explicit_sem, cur_lm,
			cur_asset, cur_district, cur_lod, cur_roof,
			cur_building_id, cur_parcel_id, cur_is_bridge, cur_is_plinth, cur_explicit_role, cur_support_meta
		)

	for ch: Node in node.get_children():
		_extract_scene(
			ch, is_vis, cur_base, cur_explicit_sem, cur_lm, cur_asset,
			cur_district, cur_lod, cur_bldg_group, cur_roof,
			cur_building_id, cur_parcel_id, cur_is_bridge, cur_is_plinth, cur_explicit_role, cur_support_meta
		)


func _classify_base_kind(
	node: Node,
	nname: String,
	anc_base: int,
	explicit_sem: int,
	lm_id: String,
	asset_id: String
) -> int:
	if explicit_sem >= 0:
		return BASE_EXPLICIT_SEM

	var low: String = nname.to_lower()
	var alow: String = asset_id.to_lower()

	# 1. Explicit water surfaces (never confuse waterwheel/millhouse/aqueduct/trough/bucket with liquid water!)
	if _is_liquid_water_node(node, low):
		return BASE_WATER

	# 2. Horizon mountain rings (excluding HorizonBayWaterMesh already caught above)
	if nname in ["ContinuousHorizon4Ring", "TerrainSkirtMesh", "Horizon4RingController", "HorizonV5Controller"] or nname.begins_with("HorizonRing"):
		return BASE_HORIZON
	if node.has_meta("relief_category") and str(node.get_meta("relief_category", "")).to_lower() == "horizon":
		return BASE_HORIZON

	# 3. Citadel complex: L17/L18/L19/L20 + Citadel monumental wings/towers/spires/keep
	if lm_id in CITADEL_LANDMARK_IDS:
		return BASE_CITADEL
	if bool(node.get_meta("is_citadel", false)) or bool(node.get_meta("citadel_spire_protected", false)):
		return BASE_CITADEL
	if _is_citadel_asset_or_name(low) or _is_citadel_asset_or_name(alow):
		# Ensure flat terrace slabs under Acropolis/Citadel stay BASE_BLANK_SLAB!
		if not _is_blank_slab_name(nname, low):
			return BASE_CITADEL

	# 4. Sculpted vaulted arcade / colonnade retaining structures & multi-arch bridges/aqueducts
	if bool(node.get_meta("arcade_articulated", false)) or bool(node.get_meta("is_vaulted_arcade", false)):
		return BASE_ARCADE_WALL
	if _is_arcade_wall_node(node, nname, low, alow, lm_id):
		return BASE_ARCADE_WALL

	# 5. Featureless CapitalTerraceMesh / unarticulated retaining walls & plinth slabs
	if _is_blank_slab_name(nname, low) or _is_blank_slab_asset(alow):
		return BASE_BLANK_SLAB
	if node.has_meta("relief_category"):
		var rcat: String = str(node.get_meta("relief_category", "")).to_lower()
		if rcat in ["city_slab", "plinth", "retaining"]:
			# VaultedPiers plinths with real hollow apertures are vaulted arcades
			if str(node.get_meta("plinth_kind", "")).to_lower() == "vaulted_piers":
				return BASE_ARCADE_WALL
			return BASE_BLANK_SLAB
		elif rcat == "terrain":
			return BASE_TERRAIN
		elif rcat == "building":
			return BASE_BUILDING
		elif rcat == "landmark":
			return BASE_CITADEL if (lm_id in CITADEL_LANDMARK_IDS) else BASE_BUILDING
		elif rcat == "foliage":
			if _is_rock_or_boulder_name(low) or _is_rock_or_boulder_name(alow):
				return BASE_TERRAIN_ROCK
			return BASE_FOLIAGE

	# 6. Procedural voxel terrain & geological rock formations
	if nname in ["ProceduralTerrainChunks", "SeedTerrainStreamer", "VoxelSurfaceMesh", "TerrainJoltBody", "ChunkMeshBuilder"] or nname.begins_with("TerrainChunk_"):
		return BASE_TERRAIN
	if low.contains("cliffmesh") or low.contains("rockformation") or low.begins_with("cliff_") or low.begins_with("outcrop_"):
		return BASE_TERRAIN_ROCK

	# 7. Real buildings & non-citadel building landmarks (evaluated BEFORE foliage so tea_house etc. stay buildings!)
	if not lm_id.is_empty():
		return BASE_BUILDING
	if nname in ["DistrictBuildingsV1", "MegacityKitModules", "SliceFramingCottages", "UrbanBlocks", "UrbanBlocksV6"]:
		return BASE_BUILDING
	if low.begins_with("pilotv5_") or low.begins_with("v1_") or low.begins_with("v03_") or low.begins_with("bld_") or low.begins_with("kit_") or low.begins_with("mc"):
		if _is_blank_slab_asset(low):
			return BASE_BLANK_SLAB
		return BASE_BUILDING

	# 8. Habitat boulders/rocks vs foliage
	if nname in ["SeedHabitatRenderer", "CoastalBluffGrove", "SliceSculptedTreesAndFlora", "BiomeCatalogScatter", "HabitatCommunities"]:
		return BASE_FOLIAGE
	if anc_base == BASE_FOLIAGE:
		if _is_rock_or_boulder_name(low) or _is_rock_or_boulder_name(alow):
			return BASE_TERRAIN_ROCK
		return BASE_FOLIAGE
	if anc_base != BASE_BUILDING and anc_base != BASE_CITADEL and anc_base != BASE_ARCADE_WALL and anc_base != BASE_BLANK_SLAB:
		if _is_rock_or_boulder_name(low) or _is_rock_or_boulder_name(alow):
			return BASE_TERRAIN_ROCK
		if _is_foliage_node_name(nname) or _is_foliage_node_name(asset_id):
			return BASE_FOLIAGE

	return anc_base


func _is_liquid_water_node(node: Node, low: String) -> bool:
	# Exclude solid hydro architecture/props whose names happen to contain "water"
	if low.contains("waterwheel") or low.contains("millhouse") or low.contains("waterfront") or low.contains("waterway_wall") or low.contains("aqueduct"):
		return false
	if low.contains("baywater") or low.contains("outersea") or low.contains("watersurface") or low.contains("waterplane") or low.contains("watermesh") or low.contains("riverwater") or low.contains("canalwater") or low.contains("seaplane") or low.contains("meniscus") or low == "water" or low.ends_with("_water"):
		return true
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		var mat: Material = mi.material_override
		if mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
			mat = mi.mesh.surface_get_material(0)
		if mat is ShaderMaterial:
			var sh: Shader = (mat as ShaderMaterial).shader
			if sh != null:
				var sp: String = str(sh.resource_path).to_lower()
				if sp.contains("water_surface") or sp.contains("river_surface") or sp.contains("waterfall"):
					return true
	return false


func _is_citadel_asset_or_name(low: String) -> bool:
	if low.is_empty():
		return false
	if low.contains("mc15_") or low.contains("mc16_") or low.contains("mc17_") or low.contains("mc18_") or low.contains("mc19_"):
		return true
	if low.contains("kit_mc15") or low.contains("kit_mc16") or low.contains("kit_mc17") or low.contains("kit_mc18") or low.contains("kit_mc19"):
		return true
	if low.contains("citadel_wing") or low.contains("citadel_tower") or low.contains("citadel_spire") or low.contains("citadel_keep") or low.contains("citadel_palace") or low.contains("citadelcluster") or low.contains("citadelcrown") or low.contains("citadelkeepspire") or low.contains("citadelwatchbelfry"):
		return true
	if low.begins_with("l17_") or low.begins_with("l18_") or low.begins_with("l19_") or low.begins_with("l20_"):
		return true
	return false


func _is_arcade_wall_node(node: Node, nname: String, low: String, alow: String, lm_id: String) -> bool:
	if low.contains("mc13_") or alow.contains("mc13_") or low.contains("kit_mc13"):
		return true
	if low.contains("mc05_") or alow.contains("mc05_") or low.contains("mc06_") or alow.contains("mc06_"):
		return true
	if lm_id in ["L05", "L09", "L11", "L14"]:
		return true
	if low.contains("arcaderun") or low.contains("vaultedarcade") or low.contains("arcadewall") or low.contains("arcade_wall") or low.contains("colonnadewall") or low.contains("vaultedbridge") or low.contains("masonrysluicearchway") or low.contains("mcaccent_"):
		return true
	if nname == "VaultedBridges":
		return true
	if node.has_meta("plinth_kind") and str(node.get_meta("plinth_kind", "")).to_lower() == "vaulted_piers":
		return true
	return false


func _is_blank_slab_name(nname: String, low: String) -> bool:
	if nname in ["TerracedTerrain", "CapitalTerraceMesh", "CapitalTerraceBody", "SliceMasonryArchitecture", "SculptedAqueductGorgeCore", "ClimbingStreets", "Plinths", "RetainingWalls"]:
		return true
	if nname.begins_with("TerraceCol_") or nname.begins_with("ConnectorCol_") or nname.begins_with("Plinth_") or nname.begins_with("RetainingWall"):
		return true
	if low.contains("capitalterrace") or low.contains("blankwall") or low.contains("blank_wall") or low.contains("terracewall") or low.contains("terraceslab") or low.contains("plinth") or low.contains("retaining") or low.contains("foundation") or low.contains("buttress") or low.contains("pedestal") or low.contains("parapet") or low.contains("balustrade") or low.contains("seawall"):
		return true
	return false


func _is_blank_slab_asset(alow: String) -> bool:
	if alow.is_empty():
		return false
	return alow.contains("mc02_") or alow.contains("mc09_") or alow.contains("mc10_") or alow.contains("kit_mc02") or alow.contains("kit_mc09") or alow.contains("kit_mc10")


func _is_explicit_roof_name(nname: String) -> bool:
	var low: String = nname.to_lower()
	return low.contains("roof") or low.contains("shingle") or low.contains("gable_cap") or low.contains("spire_crown") or low.contains("dome_cap")


func _is_rock_or_boulder_name(low: String) -> bool:
	if low.is_empty():
		return false
	if low.contains("bld_") or low.contains("house") or low.contains("shop") or low.contains("tavern") or low.contains("mill") or low.contains("arcade") or low.contains("citadel"):
		return false
	return low.contains("boulder") or low.contains("outcrop") or low.contains("basalt_pillar") or low.contains("cliff_rock") or low.contains("crag") or low.contains("talus") or low.contains("scree") or low.contains("rock_pile") or low.contains("rock_cluster") or low.contains("stone_pile") or low.begins_with("rock_")


func _is_foliage_node_name(nname: String) -> bool:
	if nname.is_empty():
		return false
	var low: String = nname.to_lower()
	if low.contains("street") or low.contains("spine") or low.contains("stair") or low.contains("cask") or low.contains("barrel") or low.contains("trestle") or low.contains("bench") or low.contains("bld_") or low.contains("house") or low.contains("shop") or low.contains("well") or low.contains("boulder") or low.contains("rock"):
		return false
	var tokens: Array[String] = []
	var cur: String = ""
	for i: int in range(nname.length()):
		var ch: String = nname.substr(i, 1)
		var code: int = nname.unicode_at(i)
		if code >= 65 and code <= 90:
			if not cur.is_empty():
				tokens.append(cur)
			cur = ch.to_lower()
		elif code >= 97 and code <= 122:
			cur += ch
		else:
			if not cur.is_empty():
				tokens.append(cur)
				cur = ""
	if not cur.is_empty():
		tokens.append(cur)
	for tok: String in tokens:
		if tok in ["tree", "trees", "pine", "pines", "oak", "fir", "spruce", "larch", "cypress", "cedar", "maple", "willow", "cherry", "ginkgo", "birch", "beech", "shrub", "shrubs", "bush", "bushes", "flora", "flr", "canopy", "foliage", "grass", "tuft", "tufts", "wildflower", "wildflowers", "clover", "reed", "reeds", "fern", "ferns", "hydrangea", "bracken", "ivy", "sapling", "grove", "hedge"]:
			return true
	return false


func _parse_landmark_id(nname: String) -> String:
	if nname.length() >= 3 and nname[0] == "L":
		var d1: int = nname.unicode_at(1)
		var d2: int = nname.unicode_at(2)
		if d1 >= 48 and d1 <= 57 and d2 >= 48 and d2 <= 57:
			if nname.length() == 3 or nname[3] == "_" or nname[3] == "-":
				return nname.substr(0, 3)
	return ""


func _parse_lod_from_name(nname: String) -> int:
	var up: String = nname.to_upper()
	if up == "LOD0" or up == "LOD_0" or up.ends_with("_LOD0") or up.ends_with("-LOD0") or up.contains("LOD0"):
		return 0
	if up == "LOD1" or up == "LOD_1" or up.ends_with("_LOD1") or up.ends_with("-LOD1") or up.contains("LOD1"):
		return 1
	if up == "LOD2" or up == "LOD_2" or up.ends_with("_LOD2") or up.ends_with("-LOD2") or up.contains("LOD2"):
		return 2
	if up == "LOD3" or up == "LOD_3" or up.ends_with("_LOD3") or up.ends_with("-LOD3") or up.contains("LOD3"):
		return 3
	return -1


func _record_mesh_instance(
	mi: MeshInstance3D,
	base_kind: int,
	explicit_sem: int,
	lm_id: String,
	asset_id: String,
	district_id: String,
	lod: int,
	bldg_group: String,
	explicit_roof: bool,
	building_id: String = "",
	parcel_id: String = "",
	is_bridge: bool = false,
	is_plinth: bool = false,
	explicit_role: int = -1,
	support_meta: Dictionary = {}
) -> void:
	if mi.mesh == null:
		return
	var tcount: int = _count_mesh_triangles(mi.mesh)
	if tcount <= 0:
		return

	var xform: Transform3D = mi.global_transform
	var local_aabb: AABB = mi.mesh.get_aabb()
	var world_aabb: AABB = _transform_aabb(local_aabb, xform)
	var owner_name: String = _resolve_owner_name(mi, lm_id, asset_id)
	var resolved_asset: String = asset_id if not asset_id.is_empty() else owner_name
	var resolved_district: String = district_id if not district_id.is_empty() else _infer_district_from_pos(world_aabb.get_center(), base_kind, lm_id)
	var resolved_lod: int = lod if lod >= 0 else _parse_lod_from_name(str(mi.name))
	var node_path_str: String = str(mi.get_path()) if mi.is_inside_tree() else str(mi.name)
	var resolved_bldg_id: String = building_id
	if resolved_bldg_id.is_empty() and (base_kind == BASE_BUILDING or base_kind == BASE_CITADEL):
		resolved_bldg_id = owner_name
	var resolved_parcel_id: String = parcel_id

	# Check mesh/material name for explicit roof hints
	var is_roof_mesh: bool = explicit_roof or _is_explicit_roof_name(str(mi.name))
	if not is_roof_mesh and base_kind == BASE_BUILDING and mi.mesh.get_surface_count() > 0:
		var mat0: Material = mi.material_override if mi.material_override != null else mi.mesh.surface_get_material(0)
		if mat0 != null and _is_explicit_roof_name(str(mat0.resource_name)):
			is_roof_mesh = true

	var span_xz: float = maxf(world_aabb.size.x, world_aabb.size.z)
	var is_terrain_chunk: bool = (base_kind == BASE_TERRAIN and owner_name.begins_with("TerrainChunk_"))
	var is_continuous: bool = (
		base_kind == BASE_HORIZON
		or (base_kind == BASE_BLANK_SLAB and span_xz > 80.0)
		or (base_kind == BASE_WATER and span_xz > 80.0)
		or (base_kind == BASE_TERRAIN and not is_terrain_chunk and span_xz > 80.0)
	)

	var ei: int = _entries.size()
	_total_scene_tris += tcount
	_entries.append({
		"idx": ei,
		"instance_id": mi.get_instance_id(),
		"node_name": str(mi.name),
		"node_path": node_path_str,
		"node_path_idx": _intern_node_path(node_path_str),
		"owner_name": owner_name,
		"asset_id": resolved_asset,
		"asset_id_idx": _intern_asset_id(resolved_asset),
		"district_id": resolved_district,
		"district_id_idx": _intern_district_id(resolved_district),
		"building_id": resolved_bldg_id,
		"building_id_idx": _intern_building_id(resolved_bldg_id),
		"parcel_id": resolved_parcel_id,
		"parcel_id_idx": _intern_parcel_id(resolved_parcel_id),
		"multimesh_instance_idx": -1,
		"base_kind": base_kind,
		"explicit_sem": explicit_sem,
		"explicit_roof": is_roof_mesh,
		"explicit_role": explicit_role,
		"is_bridge": is_bridge,
		"is_plinth": is_plinth,
		"support_meta": support_meta.duplicate(false),
		"resolved_support_state": -1,
		"resolved_support_gap_m": null,
		"resolved_bearing_source": "",
		"landmark_id": lm_id,
		"lod": resolved_lod,
		"building_group_key": bldg_group,
		"is_multi_part_building": false,
		"building_aabb": world_aabb,
		"local_aabb": local_aabb,
		"mesh": mi.mesh,
		"world_xform": xform,
		"inv_xform": xform.affine_inverse(),
		"normal_basis": _safe_normal_basis(xform.basis),
		"world_aabb": world_aabb,
		"tri_count": tcount,
		"is_multimesh_inst": false,
		"is_terrain_chunk": is_terrain_chunk,
		"is_continuous": is_continuous,
		"cam_min_z": INF,
		"unpacked": false,
		"tris": PackedVector3Array(),
		"normals": PackedVector3Array(),
		"tri_flags": PackedByteArray(),
		"bvh": {},
		"subgrid": {},
	})

	if not bldg_group.is_empty():
		if _building_group_aabbs.has(bldg_group):
			_building_group_aabbs[bldg_group] = (_building_group_aabbs[bldg_group] as AABB).merge(world_aabb)
		else:
			_building_group_aabbs[bldg_group] = world_aabb
		_building_group_counts[bldg_group] = int(_building_group_counts.get(bldg_group, 0)) + 1

	if not lm_id.is_empty():
		if not _landmark_entries.has(lm_id):
			_landmark_entries[lm_id] = []
		(_landmark_entries[lm_id] as Array).append(ei)
		if _landmark_aabbs.has(lm_id):
			_landmark_aabbs[lm_id] = (_landmark_aabbs[lm_id] as AABB).merge(world_aabb)
		else:
			_landmark_aabbs[lm_id] = world_aabb


func _record_multimesh_instance(
	mmi: MultiMeshInstance3D,
	base_kind: int,
	explicit_sem: int,
	lm_id: String,
	asset_id: String,
	district_id: String,
	lod: int,
	explicit_roof: bool = false,
	building_id: String = "",
	parcel_id: String = "",
	is_bridge: bool = false,
	is_plinth: bool = false,
	explicit_role: int = -1,
	support_meta: Dictionary = {}
) -> void:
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
	var entry_id: String = str(mmi.get_meta("entry_id", asset_id))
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
	_total_scene_tris += base_tris * xforms.size()

	var local_aabb: AABB = mm.mesh.get_aabb()
	var owner_name: String = str(mmi.name)
	var resolved_asset: String = entry_id if not entry_id.is_empty() else owner_name
	var resolved_base: int = base_kind
	if resolved_base == BASE_FOLIAGE and _is_rock_or_boulder_name(resolved_asset.to_lower()):
		resolved_base = BASE_TERRAIN_ROCK
	var asset_idx: int = _intern_asset_id(resolved_asset)
	var mmi_inst_id: int = mmi.get_instance_id()
	var resolved_lod: int = lod if lod >= 0 else _parse_lod_from_name(owner_name)
	var node_path_str: String = str(mmi.get_path()) if mmi.is_inside_tree() else owner_name
	var node_path_idx: int = _intern_node_path(node_path_str)

	# Parity with MeshInstance3D: inspect explicit_roof on node name & surface 0 material
	var is_roof_mesh: bool = explicit_roof or _is_explicit_roof_name(owner_name)
	if not is_roof_mesh and resolved_base == BASE_BUILDING and mm.mesh.get_surface_count() > 0:
		var mat0: Material = mmi.material_override if mmi.material_override != null else mm.mesh.surface_get_material(0)
		if mat0 != null and _is_explicit_roof_name(str(mat0.resource_name)):
			is_roof_mesh = true

	var is_arch_base: bool = (
		resolved_base == BASE_BUILDING
		or resolved_base == BASE_CITADEL
		or resolved_base == BASE_ARCADE_WALL
		or resolved_base == BASE_BLANK_SLAB
		or resolved_base == BASE_EXPLICIT_SEM
	)

	# Group multi-part HLOD_<eid>_P<k> MultiMesh batches under the same parent so parts share building_aabb
	var par_node: Node = mmi.get_parent()
	var par_id: int = par_node.get_instance_id() if par_node != null else 0
	var is_hlod_part_batch: bool = (
		(resolved_base == BASE_BUILDING or resolved_base == BASE_CITADEL)
		and owner_name.begins_with("HLOD_")
		and owner_name.contains("_P")
		and not resolved_asset.is_empty()
	)

	var inst_bldg_ids: Array = mmi.get_meta("instance_building_ids", []) as Array if (mmi.has_meta("instance_building_ids") and mmi.get_meta("instance_building_ids") is Array) else []
	var inst_parcel_ids: Array = mmi.get_meta("instance_parcel_ids", []) as Array if (mmi.has_meta("instance_parcel_ids") and mmi.get_meta("instance_parcel_ids") is Array) else []
	var inst_sup_states: Array = mmi.get_meta("instance_support_states", []) as Array if (mmi.has_meta("instance_support_states") and mmi.get_meta("instance_support_states") is Array) else []
	var inst_sup_gaps: Array = mmi.get_meta("instance_support_gaps_m", []) as Array if (mmi.has_meta("instance_support_gaps_m") and mmi.get_meta("instance_support_gaps_m") is Array) else []
	var inst_bear_srcs: Array = mmi.get_meta("instance_bearing_sources", []) as Array if (mmi.has_meta("instance_bearing_sources") and mmi.get_meta("instance_bearing_sources") is Array) else []

	for i: int in range(xforms.size()):
		var ixf: Transform3D = xforms[i] as Transform3D
		var waabb: AABB = _transform_aabb(local_aabb, ixf)
		if not is_arch_base and waabb.size.y < 0.45 and waabb.size.x < 0.65 and waabb.size.z < 0.65:
			continue
		var dist_s: String = district_id if not district_id.is_empty() else _infer_district_from_pos(waabb.get_center(), resolved_base, lm_id)

		var inst_bldg_id: String = ""
		if i < inst_bldg_ids.size():
			inst_bldg_id = str(inst_bldg_ids[i]).strip_edges()
		if inst_bldg_id.is_empty():
			if not building_id.is_empty():
				inst_bldg_id = building_id if xforms.size() == 1 else "%s#%d" % [building_id, i]
			elif resolved_base == BASE_BUILDING or resolved_base == BASE_CITADEL:
				inst_bldg_id = "%s#%d" % [resolved_asset, i]

		var inst_parcel_id: String = parcel_id
		if i < inst_parcel_ids.size():
			var ip_s: String = str(inst_parcel_ids[i]).strip_edges()
			if not ip_s.is_empty():
				inst_parcel_id = ip_s

		var inst_sup_meta: Dictionary = support_meta.duplicate(false)
		if i < inst_sup_states.size():
			var st_raw: String = str(inst_sup_states[i]).strip_edges()
			var st_i: int = support_state_from_string(st_raw)
			if st_i >= 0:
				inst_sup_meta["has_explicit_state"] = true
				inst_sup_meta["explicit_state"] = st_i
		if i < inst_sup_gaps.size() and inst_sup_gaps[i] != null:
			var gf: float = float(inst_sup_gaps[i])
			if is_finite(gf):
				inst_sup_meta["has_gap"] = true
				inst_sup_meta["gap_m"] = gf
		if i < inst_bear_srcs.size():
			var bs: String = str(inst_bear_srcs[i]).strip_edges()
			if not bs.is_empty():
				inst_sup_meta["bearing_source"] = bs

		var gkey: String = ""
		if is_hlod_part_batch:
			gkey = "mm:%d:%s:%d" % [par_id, resolved_asset, i]

		var ei: int = _entries.size()
		_entries.append({
			"idx": ei,
			"instance_id": mmi_inst_id,
			"node_name": "%s#%d" % [owner_name, i],
			"node_path": node_path_str,
			"node_path_idx": node_path_idx,
			"owner_name": owner_name,
			"asset_id": resolved_asset,
			"asset_id_idx": asset_idx,
			"district_id": dist_s,
			"district_id_idx": _intern_district_id(dist_s),
			"building_id": inst_bldg_id,
			"building_id_idx": _intern_building_id(inst_bldg_id),
			"parcel_id": inst_parcel_id,
			"parcel_id_idx": _intern_parcel_id(inst_parcel_id),
			"multimesh_instance_idx": i,
			"base_kind": resolved_base,
			"explicit_sem": explicit_sem,
			"explicit_roof": is_roof_mesh,
			"explicit_role": explicit_role,
			"is_bridge": is_bridge,
			"is_plinth": is_plinth,
			"support_meta": inst_sup_meta,
			"resolved_support_state": -1,
			"resolved_support_gap_m": null,
			"resolved_bearing_source": "",
			"landmark_id": lm_id,
			"lod": resolved_lod,
			"building_group_key": gkey,
			"is_multi_part_building": false,
			"building_aabb": waabb,
			"local_aabb": local_aabb,
			"mesh": mm.mesh,
			"world_xform": ixf,
			"inv_xform": ixf.affine_inverse(),
			"normal_basis": _safe_normal_basis(ixf.basis),
			"world_aabb": waabb,
			"tri_count": base_tris,
			"is_multimesh_inst": true,
			"is_terrain_chunk": false,
			"is_continuous": false,
			"cam_min_z": INF,
			"unpacked": false,
			"tris": PackedVector3Array(),
			"normals": PackedVector3Array(),
			"tri_flags": PackedByteArray(),
			"bvh": {},
			"subgrid": {},
		})

		if not gkey.is_empty():
			if _building_group_aabbs.has(gkey):
				_building_group_aabbs[gkey] = (_building_group_aabbs[gkey] as AABB).merge(waabb)
			else:
				_building_group_aabbs[gkey] = waabb
			_building_group_counts[gkey] = int(_building_group_counts.get(gkey, 0)) + 1

		if not lm_id.is_empty():
			if not _landmark_entries.has(lm_id):
				_landmark_entries[lm_id] = []
			(_landmark_entries[lm_id] as Array).append(ei)
			if _landmark_aabbs.has(lm_id):
				_landmark_aabbs[lm_id] = (_landmark_aabbs[lm_id] as AABB).merge(waabb)
			else:
				_landmark_aabbs[lm_id] = waabb


func _recover_multimesh_transforms(
	mmi: MultiMeshInstance3D,
	mm: MultiMesh,
	entry_id: String,
	world_xform: Transform3D,
	ic: int
) -> Dictionary:
	var out: Array = []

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

	if mmi.has_meta("instance_transforms"):
		var raw_xfs: Variant = mmi.get_meta("instance_transforms")
		if raw_xfs is Array and (raw_xfs as Array).size() >= ic:
			var xarr: Array = raw_xfs as Array
			out.resize(ic)
			for i: int in range(ic):
				var lxf: Transform3D = xarr[i] as Transform3D if (xarr[i] is Transform3D) else Transform3D.IDENTITY
				out[i] = world_xform * lxf
			return {"transforms": out, "transform_source": "meta_instance_transforms"}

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

	var stride: int = 12 + (4 if mm.use_colors else 0) + (4 if mm.use_custom_data else 0)
	var buf: PackedFloat32Array = mm.buffer
	if buf.size() >= ic * stride:
		var nonzero: bool = false
		for p: int in range(mini(ic, 8)):
			var bo: int = p * stride
			if (
				absf(buf[bo + 3]) > 1e-5 or absf(buf[bo + 7]) > 1e-5 or absf(buf[bo + 11]) > 1e-5
				or absf(buf[bo + 0] - 1.0) > 1e-5 or absf(buf[bo + 5] - 1.0) > 1e-5 or absf(buf[bo + 10] - 1.0) > 1e-5
				or absf(buf[bo + 1]) > 1e-5 or absf(buf[bo + 2]) > 1e-5 or absf(buf[bo + 4]) > 1e-5
				or absf(buf[bo + 6]) > 1e-5 or absf(buf[bo + 8]) > 1e-5 or absf(buf[bo + 9]) > 1e-5
			):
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

	# Single-instance MultiMesh placed directly via its MultiMeshInstance3D node transform
	if ic == 1:
		return {"transforms": [world_xform], "transform_source": "single_instance_node_transform"}

	return {"transforms": [], "transform_source": "headless_dummy_identity_unrecovered"}


func _build_city_dresser_mm_cache(dresser: Node) -> Dictionary:
	var out: Dictionary = {}
	var props_raw: Variant = dresser.call("get_placed_props")
	if not (props_raw is Array):
		return out
	var proto_raw: Variant = dresser.get("_prototype_cache")
	var proto_cache: Dictionary = proto_raw as Dictionary if (proto_raw is Dictionary) else {}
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
# 2. Frustum Culling, Screen-Tile Front-to-Back Sorting & Per-Mesh Flat BVH
# ------------------------------------------------------------------------------

func _build_frustum_tiles(
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float,
	near_m: float,
	far_m: float,
	width: int,
	height: int
) -> void:
	_tile_size_px = 16 if width >= 320 else TILE_SIZE_PX
	_tile_cols = int(ceil(float(width) / float(_tile_size_px)))
	_tile_rows = int(ceil(float(height) / float(_tile_size_px)))
	var tile_total: int = _tile_cols * _tile_rows
	var tile_buckets: Array = []
	tile_buckets.resize(tile_total)
	for ti: int in range(tile_total):
		tile_buckets[ti] = []

	_frustum_continuous.clear()
	_frustum_visible_count = 0
	_frustum_discrete_count = 0

	for ei: int in range(_entries.size()):
		var entry: Dictionary = _entries[ei]
		var waabb: AABB = entry["world_aabb"] as AABB

		# Project all 8 corners of world AABB into camera space
		var p: Vector3 = waabb.position
		var s: Vector3 = waabb.size
		var min_z: float = INF
		var max_z: float = -INF
		var min_u: float = INF
		var max_u: float = -INF
		var min_v: float = INF
		var max_v: float = -INF
		var behind_near: bool = false

		for ix: int in range(2):
			var wx: float = p.x + (s.x if ix == 1 else 0.0)
			for iy: int in range(2):
				var wy: float = p.y + (s.y if iy == 1 else 0.0)
				for iz: int in range(2):
					var wz: float = p.z + (s.z if iz == 1 else 0.0)
					var rel := Vector3(wx - cam_pos.x, wy - cam_pos.y, wz - cam_pos.z)
					var zc: float = rel.dot(forward)
					if zc < min_z:
						min_z = zc
					if zc > max_z:
						max_z = zc
					if zc <= near_m:
						behind_near = true
					else:
						var uc: float = rel.dot(right) / (zc * tan_half_h)
						var vc: float = rel.dot(up) / (zc * tan_half_v)
						if uc < min_u:
							min_u = uc
						if uc > max_u:
							max_u = uc
						if vc < min_v:
							min_v = vc
						if vc > max_v:
							max_v = vc

		if max_z <= near_m or min_z >= far_m:
			continue

		if behind_near:
			# AABB straddles near plane: conservatively span full screen
			min_u = -1.0
			max_u = 1.0
			min_v = -1.0
			max_v = 1.0
		elif max_u < -1.02 or min_u > 1.02 or max_v < -1.02 or min_v > 1.02:
			continue

		# Skip sub-pixel distant tiny non-architectural MultiMesh scatter (< 0.35 px) for fast clean rasterization
		if bool(entry["is_multimesh_inst"]) and not behind_near:
			var bk: int = int(entry["base_kind"])
			if bk != BASE_BUILDING and bk != BASE_CITADEL and bk != BASE_ARCADE_WALL and bk != BASE_BLANK_SLAB and bk != BASE_EXPLICIT_SEM:
				var span_u_px: float = (max_u - min_u) * 0.5 * float(width)
				var span_v_px: float = (max_v - min_v) * 0.5 * float(height)
				if span_u_px < 0.35 and span_v_px < 0.35:
					continue

		var cam_min_z: float = maxf(min_z, near_m)
		entry["cam_min_z"] = cam_min_z
		_frustum_visible_count += 1

		if bool(entry["is_continuous"]):
			_ensure_entry_unpacked(entry)
			var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
			if tris.is_empty():
				continue
			var grid: Dictionary = entry["subgrid"] as Dictionary
			if grid.is_empty():
				var span: float = maxf(waabb.size.x, waabb.size.z)
				var cs: float = 192.0 if span > 2600.0 else (64.0 if span > 900.0 else 32.0)
				grid = _build_tri_grid_2d(tris, cs)
				grid["entry_idx"] = ei
				grid["world_aabb"] = waabb
				entry["subgrid"] = grid
			_frustum_continuous.append(grid)
		else:
			_frustum_discrete_count += 1
			# Map NDC [-1..1] to screen pixels (py = 0 is top / ndc_v = +1)
			var px0: int = clampi(int(floor((clampf(min_u, -1.0, 1.0) + 1.0) * 0.5 * float(width))), 0, width - 1)
			var px1: int = clampi(int(floor((clampf(max_u, -1.0, 1.0) + 1.0) * 0.5 * float(width))), 0, width - 1)
			var py0: int = clampi(int(floor((1.0 - clampf(max_v, -1.0, 1.0)) * 0.5 * float(height))), 0, height - 1)
			var py1: int = clampi(int(floor((1.0 - clampf(min_v, -1.0, 1.0)) * 0.5 * float(height))), 0, height - 1)
			var tx0: int = px0 / _tile_size_px
			var tx1: int = px1 / _tile_size_px
			var ty0: int = py0 / _tile_size_px
			var ty1: int = py1 / _tile_size_px
			for ty: int in range(ty0, ty1 + 1):
				var row_off: int = ty * _tile_cols
				for tx: int in range(tx0, tx1 + 1):
					(tile_buckets[row_off + tx] as Array).append(ei)

	# Sort each tile's discrete entries front-to-back by cam_min_z and pack into PackedInt32Array
	_tile_entries.resize(tile_total)
	for ti: int in range(tile_total):
		var bucket: Array = tile_buckets[ti] as Array
		if bucket.size() > 1:
			bucket.sort_custom(func(a: int, b: int) -> bool:
				return float(_entries[a]["cam_min_z"]) < float(_entries[b]["cam_min_z"])
			)
		var packed := PackedInt32Array()
		packed.resize(bucket.size())
		for bi: int in range(bucket.size()):
			packed[bi] = int(bucket[bi])
		_tile_entries[ti] = packed


func _ensure_entry_unpacked(entry: Dictionary) -> void:
	if bool(entry["unpacked"]):
		return
	entry["unpacked"] = true
	var mesh: Mesh = entry["mesh"] as Mesh
	var base_kind: int = int(entry["base_kind"])
	var want_terrain_flags: bool = (base_kind == BASE_TERRAIN)

	if bool(entry["is_multimesh_inst"]):
		var mid: int = mesh.get_instance_id()
		if not _shared_mesh_cache.has(mid):
			var raw_local: Dictionary = _unpack_mesh_triangles(mesh, Transform3D.IDENTITY, Basis.IDENTITY, false, want_terrain_flags)
			var ltris: PackedVector3Array = raw_local["tris"] as PackedVector3Array
			var lbvh: Dictionary = _build_bvh(ltris) if (ltris.size() / 3) > BVH_MIN_TRIS else {}
			_shared_mesh_cache[mid] = {
				"tris": ltris,
				"normals": raw_local["normals"],
				"tri_flags": raw_local["tri_flags"],
				"bvh": lbvh,
			}
		var shared: Dictionary = _shared_mesh_cache[mid] as Dictionary
		entry["tris"] = shared["tris"]
		entry["normals"] = shared["normals"]
		entry["tri_flags"] = shared["tri_flags"]
		entry["bvh"] = shared["bvh"]
		return

	var xform: Transform3D = entry["world_xform"] as Transform3D
	var nbasis: Basis = entry["normal_basis"] as Basis
	var raw_w: Dictionary = _unpack_mesh_triangles(mesh, xform, nbasis, true, want_terrain_flags)
	var tris: PackedVector3Array = raw_w["tris"] as PackedVector3Array
	entry["tris"] = tris
	entry["normals"] = raw_w["normals"]
	entry["tri_flags"] = raw_w["tri_flags"]

	var tcount: int = tris.size() / 3
	if not bool(entry["is_continuous"]) and tcount > BVH_MIN_TRIS:
		entry["bvh"] = _build_bvh(tris)


func _unpack_mesh_triangles(
	mesh: Mesh,
	xform: Transform3D,
	nbasis: Basis,
	apply_xform: bool,
	extract_terrain_flags: bool
) -> Dictionary:
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var flags := PackedByteArray()
	if mesh == null:
		return {"tris": verts, "normals": norms, "tri_flags": flags}

	if mesh is PrimitiveMesh:
		var arrs: Array = (mesh as PrimitiveMesh).get_mesh_arrays()
		_append_surface_arrays(arrs, xform, nbasis, apply_xform, extract_terrain_flags, verts, norms, flags)
	else:
		var sc: int = mesh.get_surface_count()
		for s: int in range(sc):
			if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
				continue
			var arrs: Array = mesh.surface_get_arrays(s)
			_append_surface_arrays(arrs, xform, nbasis, apply_xform, extract_terrain_flags, verts, norms, flags)

	return {"tris": verts, "normals": norms, "tri_flags": flags}


func _append_surface_arrays(
	arrs: Array,
	xform: Transform3D,
	nbasis: Basis,
	apply_xform: bool,
	extract_terrain_flags: bool,
	verts_out: PackedVector3Array,
	norms_out: PackedVector3Array,
	flags_out: PackedByteArray
) -> void:
	if arrs.size() <= Mesh.ARRAY_VERTEX or not (arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array):
		return
	var src_v: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
	if src_v.size() < 3:
		return

	var has_n: bool = (arrs.size() > Mesh.ARRAY_NORMAL and arrs[Mesh.ARRAY_NORMAL] is PackedVector3Array and (arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array).size() == src_v.size())
	var src_n: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array if has_n else PackedVector3Array()

	var has_c1: bool = false
	var src_c1: PackedFloat32Array = PackedFloat32Array()
	var has_col: bool = false
	var src_col: PackedColorArray = PackedColorArray()
	if extract_terrain_flags:
		if arrs.size() > Mesh.ARRAY_CUSTOM1 and arrs[Mesh.ARRAY_CUSTOM1] is PackedFloat32Array and (arrs[Mesh.ARRAY_CUSTOM1] as PackedFloat32Array).size() >= src_v.size() * 4:
			has_c1 = true
			src_c1 = arrs[Mesh.ARRAY_CUSTOM1] as PackedFloat32Array
		if arrs.size() > Mesh.ARRAY_COLOR and arrs[Mesh.ARRAY_COLOR] is PackedColorArray and (arrs[Mesh.ARRAY_COLOR] as PackedColorArray).size() == src_v.size():
			has_col = true
			src_col = arrs[Mesh.ARRAY_COLOR] as PackedColorArray

	var has_idx: bool = (arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array and (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).size() >= 3)
	var idx: PackedInt32Array = arrs[Mesh.ARRAY_INDEX] as PackedInt32Array if has_idx else PackedInt32Array()
	var tri_n: int = (idx.size() / 3) if has_idx else (src_v.size() / 3)

	for t: int in range(tri_n):
		var b: int = t * 3
		var i0: int = idx[b] if has_idx else b
		var i1: int = idx[b + 1] if has_idx else (b + 1)
		var i2: int = idx[b + 2] if has_idx else (b + 2)
		if i0 < 0 or i1 < 0 or i2 < 0 or i0 >= src_v.size() or i1 >= src_v.size() or i2 >= src_v.size():
			continue
		var v0: Vector3 = xform * src_v[i0] if apply_xform else src_v[i0]
		var v1: Vector3 = xform * src_v[i1] if apply_xform else src_v[i1]
		var v2: Vector3 = xform * src_v[i2] if apply_xform else src_v[i2]
		# Godot CW front-face outward geometric normal is (v2 - v0).cross(v1 - v0)
		var cr: Vector3 = (v2 - v0).cross(v1 - v0)
		var lsq: float = cr.length_squared()
		if lsq < 1e-12:
			continue

		var fnorm: Vector3
		if has_n:
			var vn: Vector3 = src_n[i0] + src_n[i1] + src_n[i2]
			if apply_xform:
				vn = nbasis * vn
			if vn.length_squared() > 1e-8:
				fnorm = vn.normalized()
			else:
				fnorm = cr / sqrt(lsq)
		else:
			fnorm = cr / sqrt(lsq)

		verts_out.append(v0)
		verts_out.append(v1)
		verts_out.append(v2)
		norms_out.append(fnorm)

		if extract_terrain_flags:
			# Flag 0 = unknown/slope fallback, 1 = grass-dominant, 2 = rock-dominant
			var tflag: int = 0
			if has_c1:
				var g_w: float = (src_c1[i0 * 4] + src_c1[i1 * 4] + src_c1[i2 * 4]) / 3.0
				var r_w: float = (src_c1[i0 * 4 + 1] + src_c1[i1 * 4 + 1] + src_c1[i2 * 4 + 1]) / 3.0
				var m_w: float = (src_c1[i0 * 4 + 2] + src_c1[i1 * 4 + 2] + src_c1[i2 * 4 + 2]) / 3.0
				if (g_w + r_w + m_w) > 0.05:
					tflag = 1 if (g_w + m_w * 0.35 > r_w) else 2
			if tflag == 0 and has_col:
				var c0: Color = src_col[i0]
				var c1c: Color = src_col[i1]
				var c2: Color = src_col[i2]
				var ar: float = (c0.r + c1c.r + c2.r) / 3.0
				var ag: float = (c0.g + c1c.g + c2.g) / 3.0
				var ab: float = (c0.b + c1c.b + c2.b) / 3.0
				if ag > ar * 1.03 and ag > ab * 1.06:
					tflag = 1
				elif absf(ar - ag) < 0.04 and absf(ag - ab) < 0.04:
					tflag = 2
			flags_out.append(tflag)


func _build_bvh(tris: PackedVector3Array) -> Dictionary:
	var tri_n: int = tris.size() / 3
	var tri_order := PackedInt32Array()
	tri_order.resize(tri_n)
	var t_min_x := PackedFloat32Array()
	var t_min_y := PackedFloat32Array()
	var t_min_z := PackedFloat32Array()
	var t_max_x := PackedFloat32Array()
	var t_max_y := PackedFloat32Array()
	var t_max_z := PackedFloat32Array()
	var t_cen_x := PackedFloat32Array()
	var t_cen_y := PackedFloat32Array()
	var t_cen_z := PackedFloat32Array()
	t_min_x.resize(tri_n)
	t_min_y.resize(tri_n)
	t_min_z.resize(tri_n)
	t_max_x.resize(tri_n)
	t_max_y.resize(tri_n)
	t_max_z.resize(tri_n)
	t_cen_x.resize(tri_n)
	t_cen_y.resize(tri_n)
	t_cen_z.resize(tri_n)

	for t: int in range(tri_n):
		tri_order[t] = t
		var b: int = t * 3
		var v0: Vector3 = tris[b]
		var v1: Vector3 = tris[b + 1]
		var v2: Vector3 = tris[b + 2]
		var x0: float = minf(v0.x, minf(v1.x, v2.x))
		var y0: float = minf(v0.y, minf(v1.y, v2.y))
		var z0: float = minf(v0.z, minf(v1.z, v2.z))
		var x1: float = maxf(v0.x, maxf(v1.x, v2.x))
		var y1: float = maxf(v0.y, maxf(v1.y, v2.y))
		var z1: float = maxf(v0.z, maxf(v1.z, v2.z))
		t_min_x[t] = x0
		t_min_y[t] = y0
		t_min_z[t] = z0
		t_max_x[t] = x1
		t_max_y[t] = y1
		t_max_z[t] = z1
		t_cen_x[t] = (x0 + x1) * 0.5
		t_cen_y[t] = (y0 + y1) * 0.5
		t_cen_z[t] = (z0 + z1) * 0.5

	var b_min_x := PackedFloat32Array()
	var b_min_y := PackedFloat32Array()
	var b_min_z := PackedFloat32Array()
	var b_max_x := PackedFloat32Array()
	var b_max_y := PackedFloat32Array()
	var b_max_z := PackedFloat32Array()
	var b_left := PackedInt32Array()
	var b_right := PackedInt32Array()
	var b_count := PackedInt32Array()

	# Allocate root node (index 0)
	b_min_x.append(0.0)
	b_min_y.append(0.0)
	b_min_z.append(0.0)
	b_max_x.append(0.0)
	b_max_y.append(0.0)
	b_max_z.append(0.0)
	b_left.append(0)
	b_right.append(-1)
	b_count.append(0)

	# Iterative build stack: [node_idx, start, count, depth]
	var build_stack: Array[Vector4i] = [Vector4i(0, 0, tri_n, 0)]
	while not build_stack.is_empty():
		var job: Vector4i = build_stack.pop_back()
		var ni: int = job.x
		var start: int = job.y
		var cnt: int = job.z
		var depth: int = job.w

		var mn_x: float = INF
		var mn_y: float = INF
		var mn_z: float = INF
		var mx_x: float = -INF
		var mx_y: float = -INF
		var mx_z: float = -INF
		var cmn_x: float = INF
		var cmn_y: float = INF
		var cmn_z: float = INF
		var cmx_x: float = -INF
		var cmx_y: float = -INF
		var cmx_z: float = -INF

		var end_i: int = start + cnt
		for i: int in range(start, end_i):
			var ti: int = tri_order[i]
			if t_min_x[ti] < mn_x:
				mn_x = t_min_x[ti]
			if t_min_y[ti] < mn_y:
				mn_y = t_min_y[ti]
			if t_min_z[ti] < mn_z:
				mn_z = t_min_z[ti]
			if t_max_x[ti] > mx_x:
				mx_x = t_max_x[ti]
			if t_max_y[ti] > mx_y:
				mx_y = t_max_y[ti]
			if t_max_z[ti] > mx_z:
				mx_z = t_max_z[ti]
			var cx: float = t_cen_x[ti]
			var cy: float = t_cen_y[ti]
			var cz: float = t_cen_z[ti]
			if cx < cmn_x:
				cmn_x = cx
			if cy < cmn_y:
				cmn_y = cy
			if cz < cmn_z:
				cmn_z = cz
			if cx > cmx_x:
				cmx_x = cx
			if cy > cmx_y:
				cmx_y = cy
			if cz > cmx_z:
				cmx_z = cz

		b_min_x[ni] = mn_x
		b_min_y[ni] = mn_y
		b_min_z[ni] = mn_z
		b_max_x[ni] = mx_x
		b_max_y[ni] = mx_y
		b_max_z[ni] = mx_z

		var ex: float = cmx_x - cmn_x
		var ey: float = cmx_y - cmn_y
		var ez: float = cmx_z - cmn_z
		var max_e: float = maxf(ex, maxf(ey, ez))

		if cnt <= BVH_LEAF_MAX_TRIS or depth >= BVH_MAX_DEPTH or max_e < 1e-4:
			b_left[ni] = start
			b_right[ni] = -1
			b_count[ni] = cnt
			continue

		var axis: int = 0
		var split_val: float = (cmn_x + cmx_x) * 0.5
		if ey >= ex and ey >= ez:
			axis = 1
			split_val = (cmn_y + cmx_y) * 0.5
		elif ez >= ex and ez >= ey:
			axis = 2
			split_val = (cmn_z + cmx_z) * 0.5

		var cen_arr: PackedFloat32Array = t_cen_x if axis == 0 else (t_cen_y if axis == 1 else t_cen_z)
		var lo: int = start
		var hi: int = end_i - 1
		while lo <= hi:
			if cen_arr[tri_order[lo]] < split_val:
				lo += 1
			else:
				var tmp: int = tri_order[lo]
				tri_order[lo] = tri_order[hi]
				tri_order[hi] = tmp
				hi -= 1

		var left_cnt: int = lo - start
		if left_cnt <= 0 or left_cnt >= cnt:
			left_cnt = cnt / 2
		var right_cnt: int = cnt - left_cnt

		var left_idx: int = b_left.size()
		var right_idx: int = left_idx + 1
		for _k: int in range(2):
			b_min_x.append(0.0)
			b_min_y.append(0.0)
			b_min_z.append(0.0)
			b_max_x.append(0.0)
			b_max_y.append(0.0)
			b_max_z.append(0.0)
			b_left.append(0)
			b_right.append(-1)
			b_count.append(0)

		b_left[ni] = left_idx
		b_right[ni] = right_idx
		b_count[ni] = 0

		build_stack.append(Vector4i(right_idx, start + left_cnt, right_cnt, depth + 1))
		build_stack.append(Vector4i(left_idx, start, left_cnt, depth + 1))

	return {
		"min_x": b_min_x,
		"min_y": b_min_y,
		"min_z": b_min_z,
		"max_x": b_max_x,
		"max_y": b_max_y,
		"max_z": b_max_z,
		"left": b_left,
		"right": b_right,
		"count": b_count,
		"tri_order": tri_order,
	}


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


# ------------------------------------------------------------------------------
# 3. Exact 3D Triangle Raycasting (Flat BVH + 2D DDA + Moller-Trumbore)
# ------------------------------------------------------------------------------

func _raycast_entry_exact(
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

	var bvh: Dictionary = entry["bvh"] as Dictionary
	if bool(entry["is_multimesh_inst"]):
		var inv_xf: Transform3D = entry["inv_xform"] as Transform3D
		var lorig: Vector3 = inv_xf * orig
		var ldir: Vector3 = inv_xf.basis * dir
		if not bvh.is_empty():
			var lid_x: float = 1.0 / ldir.x if absf(ldir.x) > 1e-9 else 1e18
			var lid_y: float = 1.0 / ldir.y if absf(ldir.y) > 1e-9 else 1e18
			var lid_z: float = 1.0 / ldir.z if absf(ldir.z) > 1e-9 else 1e18
			return _raycast_bvh(lorig, ldir, lid_x, lid_y, lid_z, max_t, bvh, tris)
		return _raycast_brute(lorig, ldir, max_t, tris)

	if not bvh.is_empty():
		return _raycast_bvh(orig, dir, inv_dx, inv_dy, inv_dz, max_t, bvh, tris)
	return _raycast_brute(orig, dir, max_t, tris)


func _raycast_brute(orig: Vector3, dir: Vector3, max_t: float, tris: PackedVector3Array) -> float:
	var best_t: float = max_t
	var best_tri: int = -1
	var tri_n: int = tris.size() / 3
	for t: int in range(tri_n):
		var b: int = t * 3
		var ht: float = _moller_trumbore(orig, dir, tris[b], tris[b + 1], tris[b + 2], best_t)
		if ht < best_t:
			best_t = ht
			best_tri = t
	if best_tri >= 0:
		_tmp_hit_tri = best_tri
	return best_t


func _raycast_bvh(
	orig: Vector3,
	dir: Vector3,
	inv_dx: float,
	inv_dy: float,
	inv_dz: float,
	max_t: float,
	bvh: Dictionary,
	tris: PackedVector3Array
) -> float:
	var b_min_x: PackedFloat32Array = bvh["min_x"] as PackedFloat32Array
	var b_min_y: PackedFloat32Array = bvh["min_y"] as PackedFloat32Array
	var b_min_z: PackedFloat32Array = bvh["min_z"] as PackedFloat32Array
	var b_max_x: PackedFloat32Array = bvh["max_x"] as PackedFloat32Array
	var b_max_y: PackedFloat32Array = bvh["max_y"] as PackedFloat32Array
	var b_max_z: PackedFloat32Array = bvh["max_z"] as PackedFloat32Array
	var b_left: PackedInt32Array = bvh["left"] as PackedInt32Array
	var b_right: PackedInt32Array = bvh["right"] as PackedInt32Array
	var b_count: PackedInt32Array = bvh["count"] as PackedInt32Array
	var tri_order: PackedInt32Array = bvh["tri_order"] as PackedInt32Array

	var ox: float = orig.x
	var oy: float = orig.y
	var oz: float = orig.z

	var best_t: float = max_t
	var best_tri: int = -1

	# Root AABB check
	var root_t: float = _ray_box_tnear(ox, oy, oz, inv_dx, inv_dy, inv_dz, b_min_x[0], b_min_y[0], b_min_z[0], b_max_x[0], b_max_y[0], b_max_z[0], best_t)
	if root_t >= best_t:
		return max_t

	_bvh_stack[0] = 0
	var sp: int = 1
	while sp > 0:
		sp -= 1
		var ni: int = _bvh_stack[sp]
		var cnt: int = b_count[ni]
		if cnt > 0:
			var st: int = b_left[ni]
			for k: int in range(st, st + cnt):
				var ti: int = tri_order[k]
				var b: int = ti * 3
				var ht: float = _moller_trumbore(orig, dir, tris[b], tris[b + 1], tris[b + 2], best_t)
				if ht < best_t:
					best_t = ht
					best_tri = ti
		else:
			var li: int = b_left[ni]
			var ri: int = b_right[ni]
			var tl: float = _ray_box_tnear(ox, oy, oz, inv_dx, inv_dy, inv_dz, b_min_x[li], b_min_y[li], b_min_z[li], b_max_x[li], b_max_y[li], b_max_z[li], best_t)
			var tr_n: float = _ray_box_tnear(ox, oy, oz, inv_dx, inv_dy, inv_dz, b_min_x[ri], b_min_y[ri], b_min_z[ri], b_max_x[ri], b_max_y[ri], b_max_z[ri], best_t)
			var hit_l: bool = tl < best_t
			var hit_r: bool = tr_n < best_t
			if hit_l and hit_r:
				# Push farther child first so nearest child pops first
				if tl <= tr_n:
					_bvh_stack[sp] = ri
					_bvh_stack[sp + 1] = li
				else:
					_bvh_stack[sp] = li
					_bvh_stack[sp + 1] = ri
				sp += 2
			elif hit_l:
				_bvh_stack[sp] = li
				sp += 1
			elif hit_r:
				_bvh_stack[sp] = ri
				sp += 1

	if best_tri >= 0:
		_tmp_hit_tri = best_tri
	return best_t


func _raycast_tri_grid_2d_with_tri(
	orig: Vector3,
	dir: Vector3,
	t_start: float,
	t_end: float,
	max_t: float,
	grid: Dictionary,
	tris: PackedVector3Array
) -> float:
	var best_t: float = max_t
	var best_tri: int = -1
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
				var ti: int = bv[bi]
				var b: int = ti * 3
				var ht: float = _moller_trumbore(orig, dir, tris[b], tris[b + 1], tris[b + 2], best_t)
				if ht < best_t:
					best_t = ht
					best_tri = ti
		if best_tri >= 0:
			_tmp_hit_tri = best_tri
		return best_t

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
			if ray_ymax >= float(min_y_map[ck]) - 0.05 and ray_ymin <= float(max_y_map[ck]) + 0.05:
				var bucket: PackedInt32Array = cells[ck] as PackedInt32Array
				for bi: int in range(bucket.size()):
					var ti: int = bucket[bi]
					var b: int = ti * 3
					var ht: float = _moller_trumbore(orig, dir, tris[b], tris[b + 1], tris[b + 2], best_t)
					if ht < best_t:
						best_t = ht
						best_tri = ti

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

	if best_tri >= 0:
		_tmp_hit_tri = best_tri
	return best_t


func _resolve_hit_normal(entry: Dictionary, tri_idx: int, ray_dir: Vector3) -> Vector3:
	var norms: PackedVector3Array = entry["normals"] as PackedVector3Array
	if tri_idx < 0 or tri_idx >= norms.size():
		return -ray_dir
	var n: Vector3 = norms[tri_idx]
	if bool(entry["is_multimesh_inst"]):
		var nb: Basis = entry["normal_basis"] as Basis
		n = (nb * n).normalized()
	# Always orient normal toward the incoming camera ray so top/side/underside classification is winding-safe
	if n.dot(ray_dir) > 0.0:
		n = -n
	return n


# ------------------------------------------------------------------------------
# 4. Per-Triangle Honest Semantic Resolution (Zero Blank-Wall Inflation!)
# ------------------------------------------------------------------------------

func _resolve_triangle_semantic_class(
	entry: Dictionary,
	tri_idx: int,
	hit_pos: Vector3,
	hit_norm: Vector3
) -> int:
	var base_kind: int = int(entry["base_kind"])
	match base_kind:
		BASE_EXPLICIT_SEM:
			return int(entry["explicit_sem"])
		BASE_CITADEL:
			return SEM_CITADEL
		BASE_HORIZON:
			return SEM_HORIZON_PEAK
		BASE_WATER:
			return SEM_WATER
		BASE_FOLIAGE:
			return SEM_FOLIAGE
		BASE_TERRAIN_ROCK:
			return SEM_TERRAIN_ROCK
		BASE_TERRAIN_GRASS:
			return SEM_TERRAIN_GRASS if hit_norm.y >= 0.55 else SEM_TERRAIN_ROCK
		BASE_TERRAIN:
			var tflags: PackedByteArray = entry["tri_flags"] as PackedByteArray
			var tf: int = int(tflags[tri_idx]) if (tri_idx >= 0 and tri_idx < tflags.size()) else 0
			if tf == 1:
				return SEM_TERRAIN_GRASS if hit_norm.y >= 0.58 else SEM_TERRAIN_ROCK
			if tf == 2:
				return SEM_TERRAIN_ROCK
			return SEM_TERRAIN_GRASS if hit_norm.y >= 0.72 else SEM_TERRAIN_ROCK
		BASE_BLANK_SLAB:
			# Featureless CapitalTerraceMesh / flat retaining slabs / unarticulated plinths:
			# NEVER ROOF, NEVER BUILDING_FACADE, NEVER CITADEL!
			return SEM_OPEN_PAVING if hit_norm.y >= 0.55 else SEM_BLANK_WALL
		BASE_ARCADE_WALL:
			# Sculpted vaulted arcades, colonnade walls, multi-arch bridges & aqueducts
			if hit_norm.y >= 0.78:
				var low_n: String = str(entry["owner_name"]).to_lower()
				if low_n.contains("bridge") or low_n.contains("street") or low_n.contains("road"):
					return SEM_OPEN_PAVING
			return SEM_ARCADE_WALL
		BASE_BUILDING:
			return _resolve_building_roof_vs_facade(entry, tri_idx, hit_pos, hit_norm)
		_:
			# Misc small props / street furniture: never inflate ROOF, BUILDING_FACADE, CITADEL, or BLANK_WALL
			return SEM_OPEN_PAVING


func _resolve_building_roof_vs_facade(
	entry: Dictionary,
	tri_idx: int,
	hit_pos: Vector3,
	hit_norm: Vector3
) -> int:
	if bool(entry["explicit_roof"]):
		return SEM_ROOF

	var baabb: AABB = entry["building_aabb"] as AABB
	var bh: float = maxf(baabb.size.y, 0.25)
	var rel_y: float = (hit_pos.y - baabb.position.y) / bh

	# 1. Genuine sloped / pitched roof or dome / spire triangle (15 deg - 80 deg pitch)
	if hit_norm.y >= 0.25 and hit_norm.y <= 0.985 and rel_y >= 0.30:
		return SEM_ROOF

	# 2. Horizontal crown / stepped micro-voxel roof tread in upper half of building
	if hit_norm.y > 0.55 and rel_y >= 0.52:
		return SEM_ROOF

	# 3. Stepped micro-voxel pitched roof riser (0.0625m voxel roof viewed from level/below):
	#    Parity-fixed in WP-070-C: evaluated identically for BOTH MeshInstance3D and
	#    MultiMeshInstance3D (transforming local MultiMesh triangle vertices to world space
	#    and measuring horizontal perimeter inset in local OBB space for single-part meshes).
	#    Flat-walled unroofed boxes have inset ~ 0 and/or tall wall triangles -> BUILDING_FACADE!
	if absf(hit_norm.y) < 0.28 and rel_y >= 0.62:
		var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
		var b: int = tri_idx * 3
		if b + 2 < tris.size():
			var tri_h: float
			if bool(entry["is_multimesh_inst"]):
				var wxf: Transform3D = entry["world_xform"] as Transform3D
				var wy0: float = (wxf * tris[b]).y
				var wy1: float = (wxf * tris[b + 1]).y
				var wy2: float = (wxf * tris[b + 2]).y
				tri_h = maxf(wy0, maxf(wy1, wy2)) - minf(wy0, minf(wy1, wy2))
			else:
				var y0: float = tris[b].y
				var y1: float = tris[b + 1].y
				var y2: float = tris[b + 2].y
				tri_h = maxf(y0, maxf(y1, y2)) - minf(y0, minf(y1, y2))
			if tri_h <= 0.48:
				var inset: float = _compute_horizontal_perimeter_inset(entry, baabb, hit_pos, hit_norm)
				if inset >= 0.25:
					return SEM_ROOF

	return SEM_BUILDING_FACADE


## Pre-WP-070-C legacy v0.6 classifier kept strictly for side-by-side baseline comparison
## (never used to hide regressions). Reproduces the old MultiMesh riser blind spot.
func _resolve_building_roof_vs_facade_legacy(
	entry: Dictionary,
	_tri_idx: int,
	hit_pos: Vector3,
	hit_norm: Vector3
) -> int:
	var baabb: AABB = entry["building_aabb"] as AABB
	var bh: float = maxf(baabb.size.y, 0.25)
	var rel_y: float = (hit_pos.y - baabb.position.y) / bh
	if hit_norm.y >= 0.25 and hit_norm.y <= 0.985 and rel_y >= 0.30:
		return SEM_ROOF
	if hit_norm.y > 0.55 and rel_y >= 0.52:
		return SEM_ROOF
	return SEM_BUILDING_FACADE


func _compute_horizontal_perimeter_inset(
	entry: Dictionary,
	baabb: AABB,
	hit_pos: Vector3,
	hit_norm: Vector3
) -> float:
	if not bool(entry["is_multi_part_building"]):
		var wxf: Transform3D = entry["world_xform"] as Transform3D
		var inv_xf: Transform3D = entry["inv_xform"] as Transform3D
		var laabb: AABB = entry["local_aabb"] as AABB
		var lpos: Vector3 = inv_xf * hit_pos
		var lnorm: Vector3 = (wxf.basis.transposed() * hit_norm).normalized()
		var sx: float = maxf(wxf.basis.x.length(), 1e-5)
		var sz: float = maxf(wxf.basis.z.length(), 1e-5)
		if lnorm.x > 0.5:
			return (laabb.end.x - lpos.x) * sx
		if lnorm.x < -0.5:
			return (lpos.x - laabb.position.x) * sx
		if lnorm.z > 0.5:
			return (laabb.end.z - lpos.z) * sz
		if lnorm.z < -0.5:
			return (lpos.z - laabb.position.z) * sz
		return minf(
			minf((lpos.x - laabb.position.x) * sx, (laabb.end.x - lpos.x) * sx),
			minf((lpos.z - laabb.position.z) * sz, (laabb.end.z - lpos.z) * sz)
		)

	if hit_norm.x > 0.5:
		return baabb.end.x - hit_pos.x
	if hit_norm.x < -0.5:
		return hit_pos.x - baabb.position.x
	if hit_norm.z > 0.5:
		return baabb.end.z - hit_pos.z
	if hit_norm.z < -0.5:
		return hit_pos.z - baabb.position.z
	return minf(
		minf(hit_pos.x - baabb.position.x, baabb.end.x - hit_pos.x),
		minf(hit_pos.z - baabb.position.z, baabb.end.z - hit_pos.z)
	)


func _resolve_structural_role(entry: Dictionary, sem_c: int, _hit_norm: Vector3) -> int:
	var exp_role: int = int(entry.get("explicit_role", -1))
	if exp_role >= 0 and exp_role < STRUCTURAL_ROLE_NAMES.size():
		return exp_role
	match sem_c:
		SEM_SKY:
			return ROLE_SKY
		SEM_ROOF:
			return ROLE_ROOF
		SEM_BUILDING_FACADE:
			return ROLE_BUILDING_FACADE
		SEM_CITADEL:
			return ROLE_CITADEL
		SEM_WATER:
			return ROLE_WATER
		SEM_FOLIAGE:
			return ROLE_FOLIAGE
		SEM_HORIZON_PEAK:
			return ROLE_HORIZON_PEAK
		SEM_TERRAIN_ROCK:
			return ROLE_TERRAIN_ROCK
		SEM_TERRAIN_GRASS:
			return ROLE_TERRAIN_GRASS
		SEM_ARCADE_WALL:
			if bool(entry.get("is_bridge", false)):
				return ROLE_BRIDGE_STRUCTURE
			if bool(entry.get("is_plinth", false)):
				return ROLE_PLINTH
			return ROLE_VAULTED_ARCADE
		SEM_BLANK_WALL:
			if bool(entry.get("is_plinth", false)):
				return ROLE_PLINTH
			return ROLE_BLANK_WALL
		SEM_OPEN_PAVING:
			if bool(entry.get("is_bridge", false)):
				return ROLE_BRIDGE_DECK
			if bool(entry.get("is_plinth", false)):
				return ROLE_PLINTH
			return ROLE_OPEN_PAVING
		_:
			return ROLE_OPEN_PAVING


# ------------------------------------------------------------------------------
# 5. Astra Section 10.1 Visual Composition Metrics
# ------------------------------------------------------------------------------

func _compute_composition_metrics(
	width: int,
	height: int,
	rx0: int,
	ry0: int,
	rx1: int,
	ry1: int,
	roi_pixel_count: int,
	px_inst_ids: PackedInt64Array,
	px_asset_idx: PackedInt32Array,
	px_sem_cls: PackedInt32Array,
	px_dist_idx: PackedInt32Array,
	px_depths: PackedFloat32Array,
	px_lods: PackedInt32Array
) -> Dictionary:
	var total_pixels: int = width * height
	var full_counts := PackedInt32Array()
	full_counts.resize(SEMANTIC_CLASS_NAMES.size())
	full_counts.fill(0)

	var roi_counts := PackedInt32Array()
	roi_counts.resize(SEMANTIC_CLASS_NAMES.size())
	roi_counts.fill(0)

	var district_counts: Dictionary = {}
	var asset_counts: Dictionary = {}
	var lod_counts: Dictionary = {"lod0": 0, "lod1": 0, "lod2": 0, "lod3": 0, "none": 0}

	var true_bldg_depths: Array[float] = []
	var blank_wall_depths: Array[float] = []
	var arcade_wall_depths: Array[float] = []

	var citadel_min_py: int = height
	var citadel_max_py: int = -1
	var citadel_min_px: int = width
	var citadel_max_px: int = -1
	var citadel_pixels: int = 0

	for py: int in range(height):
		var in_ry: bool = (py >= ry0 and py <= ry1)
		var row_base: int = py * width
		for px: int in range(width):
			var pidx: int = row_base + px
			var sc: int = px_sem_cls[pidx]
			full_counts[sc] += 1
			if in_ry and px >= rx0 and px <= rx1:
				roi_counts[sc] += 1

			var d: float = px_depths[pidx]
			if sc == SEM_ROOF or sc == SEM_BUILDING_FACADE or sc == SEM_CITADEL:
				true_bldg_depths.append(d)
			elif sc == SEM_BLANK_WALL:
				blank_wall_depths.append(d)
			elif sc == SEM_ARCADE_WALL:
				arcade_wall_depths.append(d)

			if sc == SEM_CITADEL:
				citadel_pixels += 1
				if py < citadel_min_py:
					citadel_min_py = py
				if py > citadel_max_py:
					citadel_max_py = py
				if px < citadel_min_px:
					citadel_min_px = px
				if px > citadel_max_px:
					citadel_max_px = px

			if sc != SEM_SKY:
				var di: int = px_dist_idx[pidx]
				var dname: String = _district_id_table[di] if (di >= 0 and di < _district_id_table.size()) else "unknown"
				if dname.is_empty():
					dname = "unknown"
				district_counts[dname] = int(district_counts.get(dname, 0)) + 1

				var ai: int = px_asset_idx[pidx]
				if ai >= 0 and ai < _asset_id_table.size():
					var aname: String = _asset_id_table[ai]
					if not aname.is_empty():
						asset_counts[aname] = int(asset_counts.get(aname, 0)) + 1

				var lv: int = px_lods[pidx]
				match lv:
					0:
						lod_counts["lod0"] = int(lod_counts["lod0"]) + 1
					1:
						lod_counts["lod1"] = int(lod_counts["lod1"]) + 1
					2:
						lod_counts["lod2"] = int(lod_counts["lod2"]) + 1
					3:
						lod_counts["lod3"] = int(lod_counts["lod3"]) + 1
					_:
						lod_counts["none"] = int(lod_counts["none"]) + 1

	# 1. Per-class percentages
	var full_pct_map: Dictionary = {}
	var roi_pct_map: Dictionary = {}
	var inv_total: float = 100.0 / float(maxi(total_pixels, 1))
	var inv_roi: float = 100.0 / float(maxi(roi_pixel_count, 1))
	for ci: int in range(SEMANTIC_CLASS_NAMES.size()):
		var cname: String = SEMANTIC_CLASS_NAMES[ci]
		full_pct_map[cname] = _r2(float(full_counts[ci]) * inv_total)
		roi_pct_map[cname] = _r2(float(roi_counts[ci]) * inv_roi)

	var roof_area_pct: float = _r2(float(roi_counts[SEM_ROOF]) * inv_roi)
	var full_roof_pct: float = _r2(float(full_counts[SEM_ROOF]) * inv_total)
	var full_bldg_citadel: int = full_counts[SEM_ROOF] + full_counts[SEM_BUILDING_FACADE] + full_counts[SEM_CITADEL]
	var roi_bldg_citadel: int = roi_counts[SEM_ROOF] + roi_counts[SEM_BUILDING_FACADE] + roi_counts[SEM_CITADEL]
	var bldg_citadel_pct: float = _r2(float(full_bldg_citadel) * inv_total)
	var roi_bldg_citadel_pct: float = _r2(float(roi_bldg_citadel) * inv_roi)
	var total_blank_wall_pct: float = _r2(float(full_counts[SEM_BLANK_WALL]) * inv_total)
	var bare_paving_pct: float = _r2(float(full_counts[SEM_OPEN_PAVING]) * inv_total)
	var roi_bare_paving_pct: float = _r2(float(roi_counts[SEM_OPEN_PAVING]) * inv_roi)

	# 2. Largest 4-connected contiguous BLANK_WALL & OPEN_PAVING components
	var blank_comp: Dictionary = _find_largest_contiguous_region(width, height, px_sem_cls, px_asset_idx, SEM_BLANK_WALL)
	var max_blank_wall_pct: float = _r2(float(int(blank_comp["pixel_count"])) * inv_total)
	blank_comp["pct"] = max_blank_wall_pct

	var paving_comp: Dictionary = _find_largest_contiguous_region(width, height, px_sem_cls, px_asset_idx, SEM_OPEN_PAVING)
	var max_paving_pct: float = _r2(float(int(paving_comp["pixel_count"])) * inv_total)

	# 3. True building/roof/citadel depth layers (STRICTLY excluding BLANK_WALL & OPEN_PAVING!)
	var min_band_px: int = maxi(8, int(ceil(float(total_pixels) * 0.0020)))
	var true_bands: Array[float] = _cluster_depth_bands(true_bldg_depths, 1.38, 18.0, min_band_px)
	var blank_bands: Array[float] = _cluster_depth_bands(blank_wall_depths, 1.38, 18.0, min_band_px)
	var arcade_bands: Array[float] = _cluster_depth_bands(arcade_wall_depths, 1.38, 18.0, min_band_px)

	# 4. Vertical column stacking: % of columns with >= 3 distinct receding TRUE building/citadel layers
	var cols_3plus: int = 0
	var max_col_layers: int = 0
	var sum_col_layers: int = 0
	for px: int in range(width):
		var col_layers: int = 0
		var prev_d: float = -1.0
		var prev_inst: int = 0
		# Scan bottom-to-top (foreground -> background climbing hillside)
		for py_rev: int in range(height - 1, -1, -1):
			var pidx: int = py_rev * width + px
			var sc: int = px_sem_cls[pidx]
			if sc != SEM_ROOF and sc != SEM_BUILDING_FACADE and sc != SEM_CITADEL:
				continue
			var d: float = px_depths[pidx]
			var inst: int = px_inst_ids[pidx]
			if prev_d < 0.0:
				col_layers = 1
				prev_d = d
				prev_inst = inst
			elif (d >= prev_d * 1.32 and (d - prev_d) >= 15.0) or (inst != prev_inst and d >= prev_d * 1.20 and (d - prev_d) >= 12.0):
				col_layers += 1
				prev_d = d
				prev_inst = inst
		sum_col_layers += col_layers
		if col_layers > max_col_layers:
			max_col_layers = col_layers
		if col_layers >= 3:
			cols_3plus += 1

	var cols_3plus_pct: float = _r2(100.0 * float(cols_3plus) / float(maxi(width, 1)))
	var mean_col_layers: float = _r2(float(sum_col_layers) / float(maxi(width, 1)))

	# 5. Citadel complex screen height & width
	var citadel_h_pct: float = 0.0
	var citadel_w_pct: float = 0.0
	if citadel_pixels > 0 and citadel_max_py >= citadel_min_py:
		citadel_h_pct = _r2(100.0 * float(citadel_max_py - citadel_min_py + 1) / float(height))
		citadel_w_pct = _r2(100.0 * float(citadel_max_px - citadel_min_px + 1) / float(width))
	var citadel_area_pct: float = _r2(float(citadel_pixels) * inv_total)

	# 6. District, LOD, and top visible assets distributions
	var dist_pct_map: Dictionary = {}
	for dk: Variant in district_counts.keys():
		dist_pct_map[str(dk)] = _r2(float(int(district_counts[dk])) * inv_total)

	var lod_pct_map: Dictionary = {}
	for lk: Variant in lod_counts.keys():
		lod_pct_map[str(lk)] = _r2(float(int(lod_counts[lk])) * inv_total)

	var asset_rows: Array[Dictionary] = []
	for ak: Variant in asset_counts.keys():
		var cnt_a: int = int(asset_counts[ak])
		asset_rows.append({
			"asset_id": str(ak),
			"pixels": cnt_a,
			"pct": _r2(float(cnt_a) * inv_total),
		})
	asset_rows.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return int(a["pixels"]) > int(b["pixels"])
	)
	var top_assets: Array[Dictionary] = asset_rows.slice(0, mini(asset_rows.size(), 15))

	return {
		"roof_area_pct": roof_area_pct,
		"full_frame_roof_area_pct": full_roof_pct,
		"building_and_citadel_pct": bldg_citadel_pct,
		"roi_building_and_citadel_pct": roi_bldg_citadel_pct,
		"max_contiguous_blank_wall_pct": max_blank_wall_pct,
		"total_blank_wall_pct": total_blank_wall_pct,
		"blank_wall_largest_component": blank_comp,
		"bare_paving_pct": bare_paving_pct,
		"roi_bare_paving_pct": roi_bare_paving_pct,
		"max_contiguous_open_paving_pct": max_paving_pct,
		"true_building_roof_depth_layers": true_bands.size(),
		"true_building_depth_bands_m": true_bands,
		"blank_wall_depth_layers": blank_bands.size(),
		"blank_wall_depth_bands_m": blank_bands,
		"arcade_wall_depth_layers": arcade_bands.size(),
		"columns_with_3plus_building_layers_pct": cols_3plus_pct,
		"columns_with_3plus_building_layers_count": cols_3plus,
		"max_column_building_layers": max_col_layers,
		"mean_column_building_layers": mean_col_layers,
		"citadel_screen_height_pct": citadel_h_pct,
		"citadel_screen_width_pct": citadel_w_pct,
		"citadel_area_pct": citadel_area_pct,
		"citadel_visible_pixels": citadel_pixels,
		"visible_pct_by_semantic_class": full_pct_map,
		"roi_pct_by_semantic_class": roi_pct_map,
		"visible_pct_by_district": dist_pct_map,
		"visible_pct_by_lod": lod_pct_map,
		"unique_visible_assets_count": asset_counts.size(),
		"top_visible_assets": top_assets,
	}


func _find_largest_contiguous_region(
	width: int,
	height: int,
	px_sem_cls: PackedInt32Array,
	px_asset_idx: PackedInt32Array,
	target_sem: int
) -> Dictionary:
	var n: int = width * height
	var visited := PackedByteArray()
	visited.resize(n)
	visited.fill(0)

	var queue := PackedInt32Array()
	queue.resize(n)

	var best_cnt: int = 0
	var comp_count: int = 0
	var best_bbox: Array[int] = [0, 0, -1, -1]
	var best_dom_asset: String = ""

	for i: int in range(n):
		if visited[i] != 0 or px_sem_cls[i] != target_sem:
			continue
		comp_count += 1
		var qh: int = 0
		var qt: int = 0
		queue[qt] = i
		qt += 1
		visited[i] = 1

		var cnt: int = 0
		var x0: int = width
		var y0: int = height
		var x1: int = -1
		var y1: int = -1
		var local_assets: Dictionary = {}

		while qh < qt:
			var cur: int = queue[qh]
			qh += 1
			cnt += 1
			var cx: int = cur % width
			var cy: int = cur / width
			if cx < x0:
				x0 = cx
			if cx > x1:
				x1 = cx
			if cy < y0:
				y0 = cy
			if cy > y1:
				y1 = cy
			var ai: int = px_asset_idx[cur]
			local_assets[ai] = int(local_assets.get(ai, 0)) + 1

			if cx > 0:
				var nb: int = cur - 1
				if visited[nb] == 0 and px_sem_cls[nb] == target_sem:
					visited[nb] = 1
					queue[qt] = nb
					qt += 1
			if cx + 1 < width:
				var nb: int = cur + 1
				if visited[nb] == 0 and px_sem_cls[nb] == target_sem:
					visited[nb] = 1
					queue[qt] = nb
					qt += 1
			if cy > 0:
				var nb: int = cur - width
				if visited[nb] == 0 and px_sem_cls[nb] == target_sem:
					visited[nb] = 1
					queue[qt] = nb
					qt += 1
			if cy + 1 < height:
				var nb: int = cur + width
				if visited[nb] == 0 and px_sem_cls[nb] == target_sem:
					visited[nb] = 1
					queue[qt] = nb
					qt += 1

		if cnt > best_cnt:
			best_cnt = cnt
			best_bbox = [x0, y0, x1, y1]
			var dom_ai: int = -1
			var dom_c: int = -1
			for k_v: Variant in local_assets.keys():
				var c_v: int = int(local_assets[k_v])
				if c_v > dom_c:
					dom_c = c_v
					dom_ai = int(k_v)
			best_dom_asset = _asset_id_table[dom_ai] if (dom_ai >= 0 and dom_ai < _asset_id_table.size()) else ""

	return {
		"pixel_count": best_cnt,
		"component_count": comp_count,
		"bbox_px": best_bbox,
		"dominant_asset_id": best_dom_asset,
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


# ------------------------------------------------------------------------------
# 6. Full-Entity Landmark Crown & Body Occlusion Breakdown (ALL Solid Classes)
# ------------------------------------------------------------------------------

func _build_occlusion_grids() -> void:
	_visit_stamps = PackedInt32Array()
	_visit_stamps.resize(_entries.size())
	_visit_stamps.fill(0)
	_cur_stamp = 1

	_occ_continuous.clear()
	_occ_terrain_grid.clear()
	_occ_discrete_grid.clear()

	var t_min_cx: int = 100000000
	var t_max_cx: int = -100000000
	var t_min_cz: int = 100000000
	var t_max_cz: int = -100000000

	var d_min_cx: int = 100000000
	var d_max_cx: int = -100000000
	var d_min_cz: int = 100000000
	var d_max_cz: int = -100000000

	for ei: int in range(_entries.size()):
		var entry: Dictionary = _entries[ei]
		if int(entry["base_kind"]) == BASE_WATER:
			continue
		var waabb: AABB = entry["world_aabb"] as AABB
		if bool(entry["is_continuous"]):
			_ensure_entry_unpacked(entry)
			var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
			if tris.is_empty():
				continue
			var grid: Dictionary = entry["subgrid"] as Dictionary
			if grid.is_empty():
				var span: float = maxf(waabb.size.x, waabb.size.z)
				var cs: float = 192.0 if span > 2600.0 else (64.0 if span > 900.0 else 32.0)
				grid = _build_tri_grid_2d(tris, cs)
				grid["entry_idx"] = ei
				grid["world_aabb"] = waabb
				entry["subgrid"] = grid
			_occ_continuous.append(grid)
		elif bool(entry["is_terrain_chunk"]):
			var inv32: float = 1.0 / 32.0
			var cx0: int = int(floor(waabb.position.x * inv32))
			var cx1: int = int(floor(waabb.end.x * inv32))
			var cz0: int = int(floor(waabb.position.z * inv32))
			var cz1: int = int(floor(waabb.end.z * inv32))
			t_min_cx = mini(t_min_cx, cx0)
			t_max_cx = maxi(t_max_cx, cx1)
			t_min_cz = mini(t_min_cz, cz0)
			t_max_cz = maxi(t_max_cz, cz1)
			for cz: int in range(cz0, cz1 + 1):
				for cx: int in range(cx0, cx1 + 1):
					var ck: int = _cell_key(cx, cz)
					if not _occ_terrain_grid.has(ck):
						_occ_terrain_grid[ck] = PackedInt32Array([ei])
					else:
						var arr: PackedInt32Array = _occ_terrain_grid[ck] as PackedInt32Array
						arr.append(ei)
						_occ_terrain_grid[ck] = arr
		else:
			var inv64: float = 1.0 / 64.0
			var cx0: int = int(floor(waabb.position.x * inv64))
			var cx1: int = int(floor(waabb.end.x * inv64))
			var cz0: int = int(floor(waabb.position.z * inv64))
			var cz1: int = int(floor(waabb.end.z * inv64))
			d_min_cx = mini(d_min_cx, cx0)
			d_max_cx = maxi(d_max_cx, cx1)
			d_min_cz = mini(d_min_cz, cz0)
			d_max_cz = maxi(d_max_cz, cz1)
			for cz: int in range(cz0, cz1 + 1):
				for cx: int in range(cx0, cx1 + 1):
					var ck: int = _cell_key(cx, cz)
					if not _occ_discrete_grid.has(ck):
						_occ_discrete_grid[ck] = PackedInt32Array([ei])
					else:
						var arr: PackedInt32Array = _occ_discrete_grid[ck] as PackedInt32Array
						arr.append(ei)
						_occ_discrete_grid[ck] = arr

	_occ_terrain_bounds = [t_min_cx, t_max_cx, t_min_cz, t_max_cz]
	_occ_discrete_bounds = [d_min_cx, d_max_cx, d_min_cz, d_max_cz]


func _measure_landmark_occlusions(
	camera_dict: Dictionary,
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float,
	far_m: float
) -> Dictionary:
	var target_set: Dictionary = {}
	for lid: String in MANDATORY_OCCLUSION_LANDMARKS:
		target_set[lid] = true
	if camera_dict.has("target_landmarks") and camera_dict["target_landmarks"] is Array:
		for tid_v: Variant in (camera_dict["target_landmarks"] as Array):
			var tid: String = str(tid_v).strip_edges().to_upper()
			if not tid.is_empty():
				target_set[tid] = true

	var target_lids: Array = target_set.keys()
	target_lids.sort()

	# Only build full-scene occlusion grids if at least one target landmark exists in the scene
	var any_present: bool = false
	for lid_v: Variant in target_lids:
		if _landmark_entries.has(str(lid_v)):
			any_present = true
			break
	if any_present:
		_build_occlusion_grids()

	var lm_reports: Dictionary = {}
	var agg_occ_counts: Dictionary = {}
	var citadel_occ_counts: Dictionary = {}
	for sc: int in SOLID_SEMANTIC_CLASSES:
		var sn: String = SEMANTIC_CLASS_NAMES[sc]
		agg_occ_counts[sn] = 0
		citadel_occ_counts[sn] = 0
	var agg_total_samples: int = 0
	var agg_total_occluded: int = 0
	var citadel_total_samples: int = 0
	var citadel_total_occluded: int = 0

	for lid_v: Variant in target_lids:
		var lid: String = str(lid_v)
		var lrep: Dictionary = _probe_single_landmark_occlusion(
			lid, cam_pos, forward, right, up, tan_half_h, tan_half_v, far_m
		)
		lm_reports[lid] = lrep

		var full_tested: int = int(lrep.get("full_body_samples_tested", 0))
		var full_occ: int = int(lrep.get("full_body_occluded_samples", 0))
		var cls_counts: Dictionary = lrep.get("full_body_occluder_counts_by_class", {}) as Dictionary
		if full_tested > 0:
			agg_total_samples += full_tested
			agg_total_occluded += full_occ
			for sn_v: Variant in cls_counts.keys():
				var sn: String = str(sn_v)
				agg_occ_counts[sn] = int(agg_occ_counts.get(sn, 0)) + int(cls_counts[sn_v])
			if lid in CITADEL_LANDMARK_IDS:
				citadel_total_samples += full_tested
				citadel_total_occluded += full_occ
				for sn_v: Variant in cls_counts.keys():
					var sn: String = str(sn_v)
					citadel_occ_counts[sn] = int(citadel_occ_counts.get(sn, 0)) + int(cls_counts[sn_v])

	var agg_by_cls_pct: Dictionary = {}
	var citadel_by_cls_pct: Dictionary = {}
	for sc: int in SOLID_SEMANTIC_CLASSES:
		var sn: String = SEMANTIC_CLASS_NAMES[sc]
		agg_by_cls_pct[sn] = _r2(100.0 * float(int(agg_occ_counts[sn])) / float(maxi(agg_total_samples, 1))) if agg_total_samples > 0 else 0.0
		citadel_by_cls_pct[sn] = _r2(100.0 * float(int(citadel_occ_counts[sn])) / float(maxi(citadel_total_samples, 1))) if citadel_total_samples > 0 else 0.0

	var l18: Dictionary = lm_reports.get("L18", {}) as Dictionary
	var l20: Dictionary = lm_reports.get("L20", {}) as Dictionary
	var l18_loaded: bool = bool(l18.get("loaded_in_scene", false)) and int(l18.get("crown_samples_tested", 0)) > 0
	var l20_loaded: bool = bool(l20.get("loaded_in_scene", false)) and int(l20.get("crown_samples_tested", 0)) > 0
	var l18_vis_pct: float = float(l18.get("crown_visibility_pct", 0.0))
	var l20_vis_pct: float = float(l20.get("crown_visibility_pct", 0.0))

	var comb_vis: int = (int(l18.get("crown_visible_samples", 0)) if l18_loaded else 0) + (int(l20.get("crown_visible_samples", 0)) if l20_loaded else 0)
	var comb_tested: int = (int(l18.get("crown_samples_tested", 0)) if l18_loaded else 0) + (int(l20.get("crown_samples_tested", 0)) if l20_loaded else 0)
	var l18_l20_vis_pct: float = _r2(100.0 * float(comb_vis) / float(comb_tested)) if comb_tested > 0 else 0.0
	var l18_l20_min_pct: float = 0.0
	if l18_loaded and l20_loaded:
		l18_l20_min_pct = minf(l18_vis_pct, l20_vis_pct)
	elif l18_loaded:
		l18_l20_min_pct = l18_vis_pct
	elif l20_loaded:
		l18_l20_min_pct = l20_vis_pct

	return {
		"l18_crown_visibility_pct": l18_vis_pct,
		"l20_crown_visibility_pct": l20_vis_pct,
		"l18_l20_crown_visibility_pct": l18_l20_vis_pct,
		"l18_l20_min_crown_visibility_pct": l18_l20_min_pct,
		"occlusion_breakdown": {
			"landmarks": lm_reports,
			"aggregate_total_samples": agg_total_samples,
			"aggregate_occluded_samples": agg_total_occluded,
			"aggregate_occlusion_pct": _r2(100.0 * float(agg_total_occluded) / float(maxi(agg_total_samples, 1))) if agg_total_samples > 0 else 0.0,
			"aggregate_by_semantic_class_pct": agg_by_cls_pct,
			"citadel_total_samples": citadel_total_samples,
			"citadel_occluded_samples": citadel_total_occluded,
			"citadel_occlusion_pct": _r2(100.0 * float(citadel_total_occluded) / float(maxi(citadel_total_samples, 1))) if citadel_total_samples > 0 else 0.0,
			"citadel_by_semantic_class_pct": citadel_by_cls_pct,
		},
	}


func _probe_single_landmark_occlusion(
	lid: String,
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float,
	far_m: float
) -> Dictionary:
	var pres: Dictionary = _landmark_tree_info.get(lid, {}) as Dictionary
	var exists_in_tree: bool = bool(pres.get("exists", false))
	var vis_in_tree: bool = bool(pres.get("visible", false))
	var empty_cls_pct: Dictionary = {}
	for sc: int in SOLID_SEMANTIC_CLASSES:
		empty_cls_pct[SEMANTIC_CLASS_NAMES[sc]] = 0.0

	if not _landmark_entries.has(lid) or (_landmark_entries[lid] as Array).is_empty():
		return {
			"id": lid,
			"loaded_in_scene": exists_in_tree,
			"visible_in_tree": vis_in_tree,
			"in_frustum": false,
			"distance_m": 0.0,
			"peak_y_m": 0.0,
			"full_body_samples_tested": 0,
			"full_body_visible_samples": 0,
			"full_body_occluded_samples": 0,
			"full_body_visibility_pct": 0.0,
			"full_body_occlusion_pct": 100.0,
			"full_body_occluders_by_semantic_class": empty_cls_pct.duplicate(),
			"full_body_occluder_counts_by_class": {},
			"crown_samples_tested": 0,
			"crown_visible_samples": 0,
			"crown_occluded_samples": 0,
			"crown_visibility_pct": 0.0,
			"crown_occlusion_pct": 100.0,
			"crown_occluders_by_semantic_class": empty_cls_pct.duplicate(),
			"occluders_by_node": {},
			"primary_occluder_class": "MISSING_FROM_SCENE",
			"primary_occluder_node": "MISSING_FROM_SCENE",
		}

	var eindices: Array = _landmark_entries[lid] as Array
	var waabb: AABB = _landmark_aabbs[lid] as AABB
	var center: Vector3 = waabb.get_center()
	var dist_m: float = cam_pos.distance_to(center)
	var crown_min_y: float = waabb.position.y + waabb.size.y * 0.65

	var full_pts: Array[Vector3] = _collect_landmark_sample_points(eindices, -1e9, cam_pos, forward, right, up, tan_half_h, tan_half_v)
	var crown_pts: Array[Vector3] = _collect_landmark_sample_points(eindices, crown_min_y, cam_pos, forward, right, up, tan_half_h, tan_half_v)

	if full_pts.is_empty():
		return {
			"id": lid,
			"loaded_in_scene": true,
			"visible_in_tree": vis_in_tree,
			"in_frustum": false,
			"distance_m": _r1(dist_m),
			"peak_y_m": _r2(waabb.end.y),
			"full_body_samples_tested": 0,
			"full_body_visible_samples": 0,
			"full_body_occluded_samples": 0,
			"full_body_visibility_pct": 0.0,
			"full_body_occlusion_pct": 100.0,
			"full_body_occluders_by_semantic_class": empty_cls_pct.duplicate(),
			"full_body_occluder_counts_by_class": {},
			"crown_samples_tested": 0,
			"crown_visible_samples": 0,
			"crown_occluded_samples": 0,
			"crown_visibility_pct": 0.0,
			"crown_occlusion_pct": 100.0,
			"crown_occluders_by_semantic_class": empty_cls_pct.duplicate(),
			"occluders_by_node": {},
			"primary_occluder_class": "OUT_OF_FRUSTUM",
			"primary_occluder_node": "OUT_OF_FRUSTUM",
		}

	var full_eval: Dictionary = _evaluate_point_set_occlusion(lid, full_pts, cam_pos, far_m)
	var crown_eval: Dictionary = _evaluate_point_set_occlusion(lid, crown_pts, cam_pos, far_m)

	return {
		"id": lid,
		"loaded_in_scene": true,
		"visible_in_tree": vis_in_tree,
		"in_frustum": true,
		"distance_m": _r1(dist_m),
		"peak_y_m": _r2(waabb.end.y),
		"crown_threshold_y_m": _r2(crown_min_y),
		"full_body_samples_tested": int(full_eval["tested"]),
		"full_body_visible_samples": int(full_eval["visible"]),
		"full_body_occluded_samples": int(full_eval["occluded"]),
		"full_body_visibility_pct": float(full_eval["visibility_pct"]),
		"full_body_occlusion_pct": float(full_eval["occlusion_pct"]),
		"full_body_occluders_by_semantic_class": full_eval["by_class_pct"],
		"full_body_occluder_counts_by_class": full_eval["by_class_counts"],
		"crown_samples_tested": int(crown_eval["tested"]),
		"crown_visible_samples": int(crown_eval["visible"]),
		"crown_occluded_samples": int(crown_eval["occluded"]),
		"crown_visibility_pct": float(crown_eval["visibility_pct"]),
		"crown_occlusion_pct": float(crown_eval["occlusion_pct"]),
		"crown_occluders_by_semantic_class": crown_eval["by_class_pct"],
		"occluders_by_node": full_eval["by_node"],
		"primary_occluder_class": str(full_eval["primary_class"]),
		"primary_occluder_node": str(full_eval["primary_node"]),
	}


func _evaluate_point_set_occlusion(
	lid: String,
	pts: Array[Vector3],
	cam_pos: Vector3,
	far_m: float
) -> Dictionary:
	var by_cls_cnt: Dictionary = {}
	var by_cls_pct: Dictionary = {}
	for sc: int in SOLID_SEMANTIC_CLASSES:
		var sn: String = SEMANTIC_CLASS_NAMES[sc]
		by_cls_cnt[sn] = 0
		by_cls_pct[sn] = 0.0

	var tested: int = pts.size()
	if tested == 0:
		return {
			"tested": 0,
			"visible": 0,
			"occluded": 0,
			"visibility_pct": 0.0,
			"occlusion_pct": 100.0,
			"by_class_counts": by_cls_cnt,
			"by_class_pct": by_cls_pct,
			"by_node": {},
			"primary_class": "none",
			"primary_node": "none",
		}

	var vis_cnt: int = 0
	var occ_cnt: int = 0
	var by_node: Dictionary = {}

	for sp: Vector3 in pts:
		var delta: Vector3 = sp - cam_pos
		var dlen: float = delta.length()
		if dlen > far_m:
			occ_cnt += 1
			by_node["CLIPPED_BY_FAR_PLANE"] = int(by_node.get("CLIPPED_BY_FAR_PLANE", 0)) + 1
			continue
		if dlen < 0.25:
			vis_cnt += 1
			continue
		var dir: Vector3 = delta / dlen
		var hit: Dictionary = _raycast_all_solid_for_occlusion(cam_pos, dir, minf(dlen + 1.0, far_m))
		if not bool(hit["hit"]):
			vis_cnt += 1
			continue
		var hit_t: float = float(hit["t"])
		var hit_ei: int = int(hit["entry_idx"])
		var hit_entry: Dictionary = _entries[hit_ei]
		if str(hit_entry["landmark_id"]) == lid or hit_t >= dlen - 0.35:
			vis_cnt += 1
		else:
			occ_cnt += 1
			var hit_pos: Vector3 = cam_pos + dir * hit_t
			var hit_norm: Vector3 = _resolve_hit_normal(hit_entry, int(hit["tri_idx"]), dir)
			var sem_c: int = _resolve_triangle_semantic_class(hit_entry, int(hit["tri_idx"]), hit_pos, hit_norm)
			var sname: String = semantic_class_name(sem_c)
			by_cls_cnt[sname] = int(by_cls_cnt.get(sname, 0)) + 1
			var aname: String = str(hit_entry["asset_id"])
			if aname.is_empty():
				aname = str(hit_entry["owner_name"])
			by_node[aname] = int(by_node.get(aname, 0)) + 1

	var prim_cls: String = "none"
	var max_cc: int = 0
	for sc: int in SOLID_SEMANTIC_CLASSES:
		var sn: String = SEMANTIC_CLASS_NAMES[sc]
		var c: int = int(by_cls_cnt[sn])
		by_cls_pct[sn] = _r2(100.0 * float(c) / float(tested))
		if c > max_cc:
			max_cc = c
			prim_cls = sn

	var prim_node: String = "none"
	var max_nc: int = 0
	for nk_v: Variant in by_node.keys():
		var nc: int = int(by_node[nk_v])
		if nc > max_nc:
			max_nc = nc
			prim_node = str(nk_v)

	return {
		"tested": tested,
		"visible": vis_cnt,
		"occluded": occ_cnt,
		"visibility_pct": _r2(100.0 * float(vis_cnt) / float(tested)),
		"occlusion_pct": _r2(100.0 * float(occ_cnt) / float(tested)),
		"by_class_counts": by_cls_cnt,
		"by_class_pct": by_cls_pct,
		"by_node": by_node,
		"primary_class": prim_cls,
		"primary_node": prim_node,
	}


func _collect_landmark_sample_points(
	eindices: Array,
	min_world_y: float,
	cam_pos: Vector3,
	forward: Vector3,
	right: Vector3,
	up: Vector3,
	tan_half_h: float,
	tan_half_v: float
) -> Array[Vector3]:
	var ndc_min_u: float = INF
	var ndc_max_u: float = -INF
	var ndc_min_v: float = INF
	var ndc_max_v: float = -INF
	var cand_pts: Array[Vector3] = []
	var cand_u := PackedFloat32Array()
	var cand_v := PackedFloat32Array()
	var cand_z := PackedFloat32Array()

	for ei_v: Variant in eindices:
		var entry: Dictionary = _entries[int(ei_v)]
		_ensure_entry_unpacked(entry)
		var tris: PackedVector3Array = entry["tris"] as PackedVector3Array
		var tri_n: int = tris.size() / 3
		if tri_n == 0:
			continue
		var stride: int = maxi(1, tri_n / 600)
		var t: int = 0
		while t < tri_n:
			var b: int = t * 3
			var c: Vector3 = (tris[b] + tris[b + 1] + tris[b + 2]) * (1.0 / 3.0)
			if c.y >= min_world_y:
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
	var best_idx := PackedInt32Array()
	best_idx.resize(25)
	best_idx.fill(-1)
	var best_z := PackedFloat32Array()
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


func _raycast_all_solid_for_occlusion(orig: Vector3, dir: Vector3, max_t: float) -> Dictionary:
	var best_t: float = max_t
	var best_ei: int = -1
	var best_tri: int = -1

	var inv_dx: float = 1.0 / dir.x if absf(dir.x) > 1e-9 else 1e18
	var inv_dy: float = 1.0 / dir.y if absf(dir.y) > 1e-9 else 1e18
	var inv_dz: float = 1.0 / dir.z if absf(dir.z) > 1e-9 else 1e18

	for cgrid: Dictionary in _occ_continuous:
		var caabb: AABB = cgrid["world_aabb"] as AABB
		var tr: Vector2 = _ray3d_aabb(orig, inv_dx, inv_dy, inv_dz, caabb, best_t)
		if tr.x > tr.y:
			continue
		var cei: int = int(cgrid["entry_idx"])
		var centry: Dictionary = _entries[cei]
		var ht: float = _raycast_tri_grid_2d_with_tri(orig, dir, tr.x, minf(tr.y, best_t), best_t, cgrid, centry["tris"] as PackedVector3Array)
		if ht < best_t:
			best_t = ht
			best_ei = cei
			best_tri = _tmp_hit_tri

	if _occ_terrain_bounds[1] >= _occ_terrain_bounds[0]:
		var th: Dictionary = _raycast_entry_grid_2d_exact(
			orig, dir, inv_dx, inv_dy, inv_dz, best_t,
			_occ_terrain_grid, 32.0,
			_occ_terrain_bounds[0], _occ_terrain_bounds[1], _occ_terrain_bounds[2], _occ_terrain_bounds[3]
		)
		if bool(th["hit"]) and float(th["t"]) < best_t:
			best_t = float(th["t"])
			best_ei = int(th["entry_idx"])
			best_tri = int(th["tri_idx"])

	if _occ_discrete_bounds[1] >= _occ_discrete_bounds[0]:
		var dh: Dictionary = _raycast_entry_grid_2d_exact(
			orig, dir, inv_dx, inv_dy, inv_dz, best_t,
			_occ_discrete_grid, 64.0,
			_occ_discrete_bounds[0], _occ_discrete_bounds[1], _occ_discrete_bounds[2], _occ_discrete_bounds[3]
		)
		if bool(dh["hit"]) and float(dh["t"]) < best_t:
			best_t = float(dh["t"])
			best_ei = int(dh["entry_idx"])
			best_tri = int(dh["tri_idx"])

	return {
		"hit": best_ei >= 0,
		"t": best_t,
		"entry_idx": best_ei,
		"tri_idx": best_tri,
	}


func _raycast_entry_grid_2d_exact(
	orig: Vector3,
	dir: Vector3,
	inv_dx: float,
	inv_dy: float,
	inv_dz: float,
	max_t: float,
	cell_map: Dictionary,
	cs: float,
	min_cx: int,
	max_cx: int,
	min_cz: int,
	max_cz: int
) -> Dictionary:
	var best_t: float = max_t
	var best_ei: int = -1
	var best_tri: int = -1
	var inv_cs: float = 1.0 / cs
	var dx: float = dir.x
	var dz: float = dir.z

	var t_range: Vector2 = _ray2d_aabb_xz(
		orig.x, orig.z, dx, dz,
		float(min_cx) * cs, float(min_cz) * cs,
		float(max_cx + 1) * cs, float(max_cz + 1) * cs, best_t
	)
	if t_range.x > t_range.y:
		return {"hit": false, "t": best_t, "entry_idx": -1, "tri_idx": -1}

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
				var ht: float = _raycast_entry_exact(orig, dir, inv_dx, inv_dy, inv_dz, best_t, _entries[ei])
				if ht < best_t:
					best_t = ht
					best_ei = ei
					best_tri = _tmp_hit_tri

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

	return {"hit": best_ei >= 0, "t": best_t, "entry_idx": best_ei, "tri_idx": best_tri}


# ------------------------------------------------------------------------------
# Low-Level Geometry & Utilities
# ------------------------------------------------------------------------------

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


static func _ray_box_tnear(
	ox: float, oy: float, oz: float,
	inv_dx: float, inv_dy: float, inv_dz: float,
	mn_x: float, mn_y: float, mn_z: float,
	mx_x: float, mx_y: float, mx_z: float,
	max_t: float
) -> float:
	var tx1: float = (mn_x - ox) * inv_dx
	var tx2: float = (mx_x - ox) * inv_dx
	var tmin: float = minf(tx1, tx2)
	var tmax: float = maxf(tx1, tx2)

	var ty1: float = (mn_y - oy) * inv_dy
	var ty2: float = (mx_y - oy) * inv_dy
	tmin = maxf(tmin, minf(ty1, ty2))
	tmax = minf(tmax, maxf(ty1, ty2))

	var tz1: float = (mn_z - oz) * inv_dz
	var tz2: float = (mx_z - oz) * inv_dz
	tmin = maxf(tmin, minf(tz1, tz2))
	tmax = minf(tmax, maxf(tz1, tz2))

	if tmax < maxf(tmin, 0.0) or tmin >= max_t:
		return max_t
	return maxf(tmin, 0.0)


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


func _resolve_owner_name(mi: MeshInstance3D, lm_id: String, asset_id: String) -> String:
	if not asset_id.is_empty():
		return asset_id
	if not lm_id.is_empty():
		var info: Dictionary = _landmark_tree_info.get(lm_id, {}) as Dictionary
		return str(info.get("node_name", lm_id))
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
			or low == "voxelsurfacemesh"
		)
		if not is_generic:
			return nm
		cur = cur.get_parent()
		depth += 1
	return str(mi.name)


func _infer_district_from_pos(pos: Vector3, base_kind: int, lm_id: String) -> String:
	if base_kind == BASE_HORIZON:
		return "horizon_alpine"
	if base_kind == BASE_WATER:
		return "harbor_sea"
	if base_kind == BASE_CITADEL or lm_id in CITADEL_LANDMARK_IDS:
		return "Zone F"
	if pos.z <= -1000.0 and pos.y >= 115.0:
		return "Zone F"
	if pos.z <= -780.0 and pos.y >= 65.0:
		return "Zone E"
	if pos.x >= -460.0 and pos.x <= -140.0 and pos.z >= -610.0 and pos.z <= -310.0:
		return "Zone C"
	if pos.z <= -540.0 and pos.y >= 36.0:
		return "Zone D"
	if pos.z <= -240.0 and pos.y >= 8.0:
		return "Zone B"
	if pos.z > -240.0:
		return "Zone A"
	return "Zone C"


func _intern_asset_id(s: String) -> int:
	if _asset_id_index.has(s):
		return int(_asset_id_index[s])
	var idx: int = _asset_id_table.size()
	_asset_id_table.append(s)
	_asset_id_index[s] = idx
	return idx


func _intern_district_id(s: String) -> int:
	if _district_id_index.has(s):
		return int(_district_id_index[s])
	var idx: int = _district_id_table.size()
	_district_id_table.append(s)
	_district_id_index[s] = idx
	return idx


func _intern_node_path(s: String) -> int:
	if _node_path_index.has(s):
		return int(_node_path_index[s])
	var idx: int = _node_path_table.size()
	_node_path_table.append(s)
	_node_path_index[s] = idx
	return idx


func _intern_building_id(s: String) -> int:
	if _building_id_index.has(s):
		return int(_building_id_index[s])
	var idx: int = _building_id_table.size()
	_building_id_table.append(s)
	_building_id_index[s] = idx
	return idx


func _intern_parcel_id(s: String) -> int:
	if _parcel_id_index.has(s):
		return int(_parcel_id_index[s])
	var idx: int = _parcel_id_table.size()
	_parcel_id_table.append(s)
	_parcel_id_index[s] = idx
	return idx


func _is_bridge_node(node: Node, low_n: String, low_a: String) -> bool:
	if node.has_meta("is_bridge") and bool(node.get_meta("is_bridge", false)):
		return true
	if low_n.contains("bridge") or low_n.contains("viaduct") or low_n.contains("aqueduct"):
		return true
	if low_a.contains("bridge") or low_a.contains("viaduct") or low_a.contains("mc05_") or low_a.contains("mc06_"):
		return true
	return false


func _is_plinth_node(node: Node, nname: String, low_n: String) -> bool:
	if node.has_meta("relief_category") and str(node.get_meta("relief_category", "")).to_lower() == "plinth":
		return true
	if node.has_meta("plinth_kind"):
		return true
	if nname == "Plinths" or nname.begins_with("Plinth_"):
		return true
	if low_n.contains("plinth") or low_n.contains("foundation") or low_n.contains("pedestal"):
		return true
	return false


func _merge_support_meta(anc: Dictionary, node: Node) -> Dictionary:
	var out: Dictionary = anc.duplicate(false)
	if node.has_meta("support_state"):
		var st_i: int = support_state_from_string(str(node.get_meta("support_state", "")))
		if st_i >= 0:
			out["has_explicit_state"] = true
			out["explicit_state"] = st_i
	if node.has_meta("bearing_verified"):
		out["has_bearing_verified"] = true
		out["bearing_verified"] = bool(node.get_meta("bearing_verified", false))
	if node.has_meta("bearing_source"):
		out["bearing_source"] = str(node.get_meta("bearing_source", "")).strip_edges()
	if node.has_meta("support_gap_m"):
		var sg_v: Variant = node.get_meta("support_gap_m")
		if sg_v != null and is_finite(float(sg_v)):
			out["has_gap"] = true
			out["gap_m"] = float(sg_v)
	elif node.has_meta("grounding_gap_mm"):
		var gg_v: Variant = node.get_meta("grounding_gap_mm")
		if gg_v != null and is_finite(float(gg_v)):
			out["has_gap"] = true
			out["gap_m"] = float(gg_v) * 0.001
	elif node.has_meta("max_gap_m"):
		var mg_v: Variant = node.get_meta("max_gap_m")
		if mg_v != null and is_finite(float(mg_v)):
			out["has_unverified_max_gap"] = true
			out["unverified_max_gap_m"] = float(mg_v)
	return out


func _collect_node_hollow_apertures(node: Node3D) -> void:
	var meta_keys: Array[String] = ["hollow_apertures", "passable_openings", "underpass_clearances"]
	var seen_ids: Dictionary = {}
	for mk: String in meta_keys:
		if not node.has_meta(mk):
			continue
		var raw: Variant = node.get_meta(mk)
		if not (raw is Array):
			continue
		var owner_id: int = node.get_instance_id()
		var owner_path: String = str(node.get_path()) if node.is_inside_tree() else str(node.name)
		var is_bridge_owner: bool = _is_bridge_node(node, str(node.name).to_lower(), str(node.get_meta("entry_id", "")).to_lower())
		for item_v: Variant in (raw as Array):
			if not (item_v is Dictionary):
				continue
			var item: Dictionary = item_v as Dictionary
			var op_id: String = str(item.get("id", "%s_%d" % [str(node.name), _hollow_apertures.size()])).strip_edges()
			if seen_ids.has(op_id):
				continue
			seen_ids[op_id] = true
			var has_bounds: bool = item.has("min_xyz") and item.has("max_xyz")
			var aabb: AABB
			var center_w: Vector3
			if has_bounds:
				var mn: Vector3 = _parse_vec3(item.get("min_xyz"))
				var mx: Vector3 = _parse_vec3(item.get("max_xyz"))
				var lo := Vector3(minf(mn.x, mx.x), minf(mn.y, mx.y), minf(mn.z, mx.z))
				var hi := Vector3(maxf(mn.x, mx.x), maxf(mn.y, mx.y), maxf(mn.z, mx.z))
				aabb = AABB(lo, hi - lo)
				center_w = _parse_vec3(item.get("center_xyz", aabb.get_center()))
			elif item.has("center_xyz"):
				center_w = _parse_vec3(item.get("center_xyz"))
				var cw: float = maxf(float(item.get("clear_width_m", 2.0)), 0.4)
				var ch: float = maxf(float(item.get("clear_height_m", 2.4)), 0.4)
				var cd: float = maxf(float(item.get("depth_m", 2.0)), 0.4)
				var half := Vector3(cw * 0.5, ch * 0.5, cd * 0.5)
				aabb = AABB(center_w - half, half * 2.0)
			else:
				continue
			_hollow_apertures.append({
				"id": op_id,
				"kind": str(item.get("kind", "bridge_arch" if is_bridge_owner else "hollow_aperture")),
				"owner_node_id": owner_id,
				"owner_node_path": owner_path,
				"is_bridge": is_bridge_owner or str(item.get("kind", "")).to_lower().contains("bridge"),
				"center_world": center_w,
				"world_aabb": aabb,
			})


## Honestly resolves support_state and max_gap_m for an extracted scene entry.
## Strict honesty contract: NEVER reports unknown/unverified support as 0.0 gap!
func resolve_entry_support(ei: int, allow_geometric_probe: bool = true) -> Dictionary:
	if ei < 0 or ei >= _entries.size():
		return {
			"support_state_id": SUPPORT_UNVERIFIED,
			"support_state": support_state_name(SUPPORT_UNVERIFIED),
			"max_gap_m": null,
			"gap_status": "unknown",
			"bearing_source": "none",
		}
	var entry: Dictionary = _entries[ei]
	var cached: int = int(entry.get("resolved_support_state", -1))
	if cached >= 0:
		var c_gap: Variant = entry.get("resolved_support_gap_m", null)
		return {
			"support_state_id": cached,
			"support_state": support_state_name(cached),
			"max_gap_m": c_gap,
			"gap_status": _gap_status_for_state(cached),
			"bearing_source": str(entry.get("resolved_bearing_source", "")),
		}

	var bk: int = int(entry["base_kind"])
	var sm: Dictionary = entry.get("support_meta", {}) as Dictionary
	var has_explicit_any: bool = (
		bool(sm.get("has_explicit_state", false))
		or bool(sm.get("has_bearing_verified", false))
		or bool(sm.get("has_gap", false))
		or bool(sm.get("has_unverified_max_gap", false))
	)
	var is_non_structural_env: bool = (
		bk == BASE_TERRAIN
		or bk == BASE_TERRAIN_ROCK
		or bk == BASE_TERRAIN_GRASS
		or bk == BASE_HORIZON
		or bk == BASE_WATER
		or bk == BASE_FOLIAGE
		or bk == BASE_OTHER
		or (bool(entry.get("is_continuous", false)) and not bool(entry.get("is_plinth", false)))
	)
	if not has_explicit_any and is_non_structural_env:
		entry["resolved_support_state"] = SUPPORT_NOT_APPLICABLE
		entry["resolved_support_gap_m"] = null
		entry["resolved_bearing_source"] = "ground_surface"
		return {
			"support_state_id": SUPPORT_NOT_APPLICABLE,
			"support_state": support_state_name(SUPPORT_NOT_APPLICABLE),
			"max_gap_m": null,
			"gap_status": "not_applicable",
			"bearing_source": "ground_surface",
		}

	var bsrc: String = str(sm.get("bearing_source", "")).strip_edges()
	var bsrc_low: String = bsrc.to_lower()
	var bsrc_disallowed: bool = (
		bsrc_low.is_empty()
		or bsrc_low == "macro_fallback"
		or bsrc_low == "unknown"
		or bsrc_low == "unverified"
		or bsrc_low == "none"
		or bsrc_low == "constant"
	)

	var final_state: int = SUPPORT_UNVERIFIED
	var final_gap: Variant = null
	var final_src: String = bsrc if not bsrc.is_empty() else "none"

	# 1. Explicit unverified or disallowed macro fallback ALWAYS stays unverified with null gap!
	var explicit_unverified: bool = (
		(bool(sm.get("has_explicit_state", false)) and int(sm.get("explicit_state", SUPPORT_UNVERIFIED)) == SUPPORT_UNVERIFIED)
		or (bool(sm.get("has_bearing_verified", false)) and not bool(sm.get("bearing_verified", false)))
		or (not bsrc_low.is_empty() and bsrc_disallowed)
	)
	if explicit_unverified:
		final_state = SUPPORT_UNVERIFIED
		final_gap = null
		final_src = bsrc if not bsrc.is_empty() else "unverified"
	elif bool(sm.get("has_explicit_state", false)) and int(sm.get("explicit_state", -1)) == SUPPORT_FLOATING_GAP:
		final_state = SUPPORT_FLOATING_GAP
		if bool(sm.get("has_gap", false)):
			final_gap = _r3(float(sm["gap_m"]))
		elif bool(sm.get("has_unverified_max_gap", false)) and float(sm["unverified_max_gap_m"]) > SUPPORT_MAX_VERIFIED_GAP_M:
			final_gap = _r3(float(sm["unverified_max_gap_m"]))
		else:
			final_gap = null
		final_src = bsrc if not bsrc.is_empty() else "explicit_floating_report"
	elif bool(sm.get("has_explicit_state", false)) and int(sm.get("explicit_state", -1)) == SUPPORT_NOT_APPLICABLE:
		final_state = SUPPORT_NOT_APPLICABLE
		final_gap = null
		final_src = "not_applicable"
	elif bool(sm.get("has_gap", false)) and float(sm["gap_m"]) > SUPPORT_MAX_VERIFIED_GAP_M:
		final_state = SUPPORT_FLOATING_GAP
		final_gap = _r3(float(sm["gap_m"]))
		final_src = bsrc if not bsrc.is_empty() else "explicit_gap_report"
	elif bool(sm.get("has_unverified_max_gap", false)) and float(sm["unverified_max_gap_m"]) > SUPPORT_MAX_VERIFIED_GAP_M:
		final_state = SUPPORT_FLOATING_GAP
		final_gap = _r3(float(sm["unverified_max_gap_m"]))
		final_src = bsrc if not bsrc.is_empty() else "explicit_gap_report"
	elif (
		(bool(sm.get("has_explicit_state", false)) and int(sm.get("explicit_state", -1)) == SUPPORT_VERIFIED)
		or (bool(sm.get("has_bearing_verified", false)) and bool(sm.get("bearing_verified", false)))
	):
		# Explicit verified claim MUST have a real non-macro bearing source and finite gap <= 25mm
		var has_verified_gap: bool = bool(sm.get("has_gap", false)) or bool(sm.get("has_unverified_max_gap", false))
		var v_gap: float = float(sm["gap_m"]) if bool(sm.get("has_gap", false)) else float(sm.get("unverified_max_gap_m", INF))
		if not bsrc_disallowed and has_verified_gap and is_finite(v_gap) and v_gap >= 0.0:
			if v_gap <= SUPPORT_MAX_VERIFIED_GAP_M:
				final_state = SUPPORT_VERIFIED
				final_gap = _r3(v_gap)
				final_src = bsrc
			else:
				final_state = SUPPORT_FLOATING_GAP
				final_gap = _r3(v_gap)
				final_src = bsrc
		else:
			# Missing provenance or finite gap -> honest downgrade to unverified_support (NEVER 0.0!)
			final_state = SUPPORT_UNVERIFIED
			final_gap = null
			final_src = "missing_bearing_provenance"
	elif allow_geometric_probe:
		# No explicit verified/unverified verdict: probe real downward bearing geometry
		# (note: bare max_gap_m=0.0 without bearing_verified is NEVER blindly trusted!)
		var geo: Dictionary = _probe_entry_support_geometric(ei)
		final_state = int(geo["support_state_id"])
		final_gap = geo["max_gap_m"]
		final_src = str(geo["bearing_source"])
	else:
		final_state = SUPPORT_UNVERIFIED
		final_gap = null
		final_src = "unverified_no_probe"

	entry["resolved_support_state"] = final_state
	entry["resolved_support_gap_m"] = final_gap
	entry["resolved_bearing_source"] = final_src
	return {
		"support_state_id": final_state,
		"support_state": support_state_name(final_state),
		"max_gap_m": final_gap,
		"gap_status": _gap_status_for_state(final_state),
		"bearing_source": final_src,
	}


func _probe_entry_support_geometric(ei: int) -> Dictionary:
	var entry: Dictionary = _entries[ei]
	var baabb: AABB = entry["building_aabb"] as AABB
	if baabb.size.x < 1e-4 or baabb.size.z < 1e-4:
		return {"support_state_id": SUPPORT_UNVERIFIED, "max_gap_m": null, "bearing_source": "none"}

	var base_y: float = baabb.position.y
	var probe_start_y: float = clampf(base_y + 0.35, base_y + 0.10, maxf(base_y + 0.15, baabb.end.y - 0.05))
	var max_ray_t: float = 32.0
	var down_dir := Vector3(0.0, -1.0, 0.0)

	# Build 5 footprint sample XZ points (center + 4 inset corners in local OBB if single-part)
	var sample_xz: Array[Vector2] = []
	if not bool(entry["is_multi_part_building"]):
		var laabb: AABB = entry["local_aabb"] as AABB
		var wxf: Transform3D = entry["world_xform"] as Transform3D
		var lx0: float = laabb.position.x + laabb.size.x * 0.15
		var lx1: float = laabb.end.x - laabb.size.x * 0.15
		var lz0: float = laabb.position.z + laabb.size.z * 0.15
		var lz1: float = laabb.end.z - laabb.size.z * 0.15
		var lcx: float = (laabb.position.x + laabb.end.x) * 0.5
		var lcz: float = (laabb.position.z + laabb.end.z) * 0.5
		var ly: float = laabb.position.y
		var lpts: Array[Vector3] = [
			Vector3(lcx, ly, lcz),
			Vector3(lx0, ly, lz0),
			Vector3(lx1, ly, lz0),
			Vector3(lx0, ly, lz1),
			Vector3(lx1, ly, lz1),
		]
		for lp: Vector3 in lpts:
			var wp: Vector3 = wxf * lp
			sample_xz.append(Vector2(wp.x, wp.z))
	else:
		var cx: float = baabb.position.x + baabb.size.x * 0.5
		var cz: float = baabb.position.z + baabb.size.z * 0.5
		var dx: float = baabb.size.x * 0.35
		var dz: float = baabb.size.z * 0.35
		sample_xz = [
			Vector2(cx, cz),
			Vector2(cx - dx, cz - dz),
			Vector2(cx + dx, cz - dz),
			Vector2(cx - dx, cz + dz),
			Vector2(cx + dx, cz + dz),
		]

	# Build lazy O(1) 2D XZ spatial index over valid bearing surfaces (uses 2D subgrid for continuous meshes!)
	_ensure_bearing_index()
	var self_inst: int = int(entry["instance_id"])
	var self_gkey: String = str(entry["building_group_key"])
	var self_bid: String = str(entry["building_id"])
	var self_is_plinth: bool = bool(entry.get("is_plinth", false))
	var inv32: float = 1.0 / 32.0

	var hits: int = 0
	var misses: int = 0
	var max_gap: float = 0.0
	var primary_src: String = ""
	var worst_src: String = ""

	for pt2: Vector2 in sample_xz:
		var orig := Vector3(pt2.x, probe_start_y, pt2.y)
		var best_t: float = max_ray_t
		var best_ci: int = -1

		# A. Continuous bearing meshes (O(1) single-cell vertical lookup in 2D triangle subgrid)
		for cgrid: Dictionary in _bearing_continuous:
			var ci: int = int(cgrid["entry_idx"])
			if ci == ei:
				continue
			var caabb: AABB = cgrid["world_aabb"] as AABB
			if pt2.x < caabb.position.x - 1e-4 or pt2.x > caabb.end.x + 1e-4 or pt2.y < caabb.position.z - 1e-4 or pt2.y > caabb.end.z + 1e-4:
				continue
			if caabb.position.y > probe_start_y + 0.05:
				continue
			var ce: Dictionary = _entries[ci]
			if int(ce["instance_id"]) == self_inst:
				continue
			var ht_c: float = _raycast_tri_grid_2d_with_tri(orig, down_dir, 0.0, best_t, best_t, cgrid, ce["tris"] as PackedVector3Array)
			if ht_c < best_t:
				best_t = ht_c
				best_ci = ci

		# B. Discrete bearing entries in this 32m XZ cell (TerrainChunk_*, plinths, arcades)
		var ck: int = _cell_key(int(floor(pt2.x * inv32)), int(floor(pt2.y * inv32)))
		if _bearing_discrete_grid.has(ck):
			var bucket: PackedInt32Array = _bearing_discrete_grid[ck] as PackedInt32Array
			for bi: int in range(bucket.size()):
				var ci: int = bucket[bi]
				if ci == ei:
					continue
				var ce: Dictionary = _entries[ci]
				if int(ce["instance_id"]) == self_inst and not bool(ce["is_multimesh_inst"]):
					continue
				if not self_gkey.is_empty() and str(ce["building_group_key"]) == self_gkey:
					continue
				if not self_bid.is_empty() and str(ce["building_id"]) == self_bid and (not bool(ce.get("is_plinth", false)) or self_is_plinth):
					continue
				var caabb: AABB = ce["world_aabb"] as AABB
				if pt2.x < caabb.position.x - 1e-4 or pt2.x > caabb.end.x + 1e-4 or pt2.y < caabb.position.z - 1e-4 or pt2.y > caabb.end.z + 1e-4:
					continue
				if caabb.position.y > probe_start_y + 0.05:
					continue
				var ht: float = _raycast_entry_exact(orig, down_dir, 1e18, -1.0, 1e18, best_t, ce)
				if ht < best_t:
					best_t = ht
					best_ci = ci

		if best_ci >= 0:
			hits += 1
			var hit_y: float = probe_start_y - best_t
			var gap_m: float = maxf(0.0, base_y - hit_y)
			var hname: String = str(_entries[best_ci]["owner_name"])
			if primary_src.is_empty():
				primary_src = hname
			if gap_m >= max_gap:
				max_gap = gap_m
				worst_src = hname
		else:
			misses += 1

	if hits > 0 and max_gap > SUPPORT_MAX_VERIFIED_GAP_M:
		return {
			"support_state_id": SUPPORT_FLOATING_GAP,
			"max_gap_m": _r3(max_gap),
			"bearing_source": "geometric_raycast:%s" % worst_src,
		}
	if misses == 0 and hits == sample_xz.size():
		return {
			"support_state_id": SUPPORT_VERIFIED,
			"max_gap_m": _r3(max_gap),
			"bearing_source": "geometric_raycast:%s" % primary_src,
		}
	return {
		"support_state_id": SUPPORT_UNVERIFIED,
		"max_gap_m": null,
		"bearing_source": "unverified_missing_bearing" if hits > 0 else "none",
	}


func _ensure_bearing_index() -> void:
	if _bearing_index_ready:
		return
	_bearing_index_ready = true
	_bearing_continuous.clear()
	_bearing_discrete_grid.clear()
	var inv32: float = 1.0 / 32.0

	for ci: int in range(_entries.size()):
		var ce: Dictionary = _entries[ci]
		var cbk: int = int(ce["base_kind"])
		var is_valid_bearing: bool = (
			cbk == BASE_TERRAIN
			or cbk == BASE_TERRAIN_ROCK
			or cbk == BASE_TERRAIN_GRASS
			or cbk == BASE_BLANK_SLAB
			or cbk == BASE_ARCADE_WALL
		)
		if not is_valid_bearing:
			continue
		var caabb: AABB = ce["world_aabb"] as AABB
		if bool(ce["is_continuous"]):
			_ensure_entry_unpacked(ce)
			var ctris: PackedVector3Array = ce["tris"] as PackedVector3Array
			if ctris.is_empty():
				continue
			var grid: Dictionary = ce["subgrid"] as Dictionary
			if grid.is_empty():
				var span: float = maxf(caabb.size.x, caabb.size.z)
				var cs: float = 192.0 if span > 2600.0 else (64.0 if span > 900.0 else 32.0)
				grid = _build_tri_grid_2d(ctris, cs)
				grid["entry_idx"] = ci
				grid["world_aabb"] = caabb
				ce["subgrid"] = grid
			_bearing_continuous.append(grid)
		else:
			var cx0: int = int(floor(caabb.position.x * inv32))
			var cx1: int = int(floor(caabb.end.x * inv32))
			var cz0: int = int(floor(caabb.position.z * inv32))
			var cz1: int = int(floor(caabb.end.z * inv32))
			# Guard against malformed huge non-continuous AABBs
			if (cx1 - cx0 + 1) * (cz1 - cz0 + 1) > 256:
				continue
			for cz: int in range(cz0, cz1 + 1):
				for cx: int in range(cx0, cx1 + 1):
					var ck: int = _cell_key(cx, cz)
					if not _bearing_discrete_grid.has(ck):
						_bearing_discrete_grid[ck] = PackedInt32Array([ci])
					else:
						var arr: PackedInt32Array = _bearing_discrete_grid[ck] as PackedInt32Array
						arr.append(ci)
						_bearing_discrete_grid[ck] = arr


static func _gap_status_for_state(state_id: int) -> String:
	match state_id:
		SUPPORT_VERIFIED:
			return "verified"
		SUPPORT_FLOATING_GAP:
			return "floating_gap"
		SUPPORT_NOT_APPLICABLE:
			return "not_applicable"
		_:
			return "unknown"


func _build_compact_witness_summary(
	width: int,
	height: int,
	px_entry_idx: PackedInt32Array,
	px_tri_idx: PackedInt32Array,
	px_sem_cls: PackedInt32Array,
	px_role_cls: PackedInt32Array,
	px_depths: PackedFloat32Array,
	px_world_pos: PackedVector3Array,
	recovered_mm_roof_px: int,
	probe_support: bool
) -> Dictionary:
	var seen_entries: Dictionary = {}
	var visible_buildings: Dictionary = {}
	var visible_parcels: Dictionary = {}
	var sample_witnesses: Dictionary = {}

	var total_px: int = width * height
	for pidx: int in range(total_px):
		var ei: int = px_entry_idx[pidx]
		if ei < 0:
			continue
		if not seen_entries.has(ei):
			seen_entries[ei] = pidx
		var e: Dictionary = _entries[ei]
		var bid: String = str(e["building_id"])
		if not bid.is_empty():
			visible_buildings[bid] = true
		var parc: String = str(e["parcel_id"])
		if not parc.is_empty():
			visible_parcels[parc] = true
		var sname: String = semantic_class_name(px_sem_cls[pidx])
		if not sample_witnesses.has(sname):
			var wp: Vector3 = px_world_pos[pidx]
			sample_witnesses[sname] = {
				"px": pidx % width,
				"py": pidx / width,
				"node_id": int(e["instance_id"]),
				"node_path": str(e["node_path"]),
				"triangle_index": int(px_tri_idx[pidx]),
				"world_pos": [_r3(wp.x), _r3(wp.y), _r3(wp.z)],
				"depth_m": _r2(px_depths[pidx]),
				"semantic_class": sname,
				"structural_role": structural_role_name(px_role_cls[pidx]),
				"building_id": bid,
				"parcel_id": parc,
				"multimesh_instance_idx": int(e["multimesh_instance_idx"]),
			}

	var verified_cnt: int = 0
	var unverified_cnt: int = 0
	var floating_cnt: int = 0
	var has_measured: bool = false
	var max_measured: float = 0.0
	var seen_sup_keys: Dictionary = {}

	for ei_v: Variant in seen_entries.keys():
		var ei: int = int(ei_v)
		var e: Dictionary = _entries[ei]
		var sup_key: String = str(e["building_id"])
		if bool(e.get("is_plinth", false)):
			sup_key = "plinth:%d:%d" % [int(e["instance_id"]), int(e["multimesh_instance_idx"])]
		elif sup_key.is_empty():
			sup_key = "%d:%d" % [int(e["instance_id"]), int(e["multimesh_instance_idx"])]
		if seen_sup_keys.has(sup_key):
			continue
		var sres: Dictionary = resolve_entry_support(ei, probe_support)
		var sid: int = int(sres["support_state_id"])
		if sid == SUPPORT_NOT_APPLICABLE:
			continue
		seen_sup_keys[sup_key] = true
		match sid:
			SUPPORT_VERIFIED:
				verified_cnt += 1
			SUPPORT_FLOATING_GAP:
				floating_cnt += 1
			_:
				unverified_cnt += 1
		if sres["max_gap_m"] != null:
			var g: float = float(sres["max_gap_m"])
			if not has_measured or g > max_measured:
				max_measured = g
				has_measured = true

	var total_sup: int = verified_cnt + unverified_cnt + floating_cnt
	var agg_max_gap: Variant = null
	var gap_status: String = "no_structures"
	if total_sup > 0:
		if unverified_cnt > 0:
			agg_max_gap = null
			gap_status = "floating_and_unverified" if floating_cnt > 0 else "unknown"
		elif floating_cnt > 0:
			agg_max_gap = _r3(max_measured) if has_measured else null
			gap_status = "floating_gap"
		else:
			agg_max_gap = _r3(max_measured) if has_measured else null
			gap_status = "verified"

	return {
		"visible_instance_count": seen_entries.size(),
		"visible_building_count": visible_buildings.size(),
		"visible_parcel_count": visible_parcels.size(),
		"multimesh_roof_pixels_recovered": recovered_mm_roof_px,
		"verified_supported_count": verified_cnt,
		"unverified_support_count": unverified_cnt,
		"floating_gap_detected_count": floating_cnt,
		"max_gap_m": agg_max_gap,
		"max_measured_gap_m": _r3(max_measured) if has_measured else null,
		"gap_status": gap_status,
		"sample_witnesses": sample_witnesses,
	}


static func _safe_normal_basis(b: Basis) -> Basis:
	var det: float = b.determinant()
	if absf(det) > 1e-8:
		return b.inverse().transposed()
	return Basis.IDENTITY


static func _cell_key(ix: int, iz: int) -> int:
	return (ix + 1048576) * 2097152 + (iz + 1048576)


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


static func _parse_vec3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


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

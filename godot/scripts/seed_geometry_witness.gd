class_name SeedGeometryWitness
extends RefCounted

## WP-070-C: True Geometry Semantics & Visual Witness Buffer.
##
## Builds an honest CPU software depth + semantic + per-building / per-instance /
## per-support / per-parcel witness buffer (320x180 default, configurable up to 640x360).
##
## Every winning pixel records:
##   depth_m, semantic_class, legacy_semantic_class, structural_role,
##   node_id, node_path, building_id, parcel_id, multimesh_instance_idx,
##   triangle_index, support_state, world_pos, normal, passed_through_opening_id.
##
## Strict honesty invariants:
##   - MeshInstance3D and identically transformed MultiMeshInstance3D classify identically
##     (stepped 0.0625m micro-voxel pitched roofs included on both paths).
##   - Completely occluded geometry behind terrain contributes 0 visible pixels, 0% area,
##     and 0 visible depth layers.
##   - Unknown or unverified support MUST report "unverified_support" with max_gap_m = null
##     (gap_status = "unknown"); NEVER collapsed into 0.0 gap.
##   - Every reported metric exposes traceable live witnesses (node_id, node_path,
##     triangle_index, world_pos) pointing directly to winning SceneTree geometry.
##   - Pure RefCounted CPU math: creates 0 Nodes and leaks 0 RIDs/orphans.

const DEFAULT_WIDTH: int = 320
const DEFAULT_HEIGHT: int = 180
const MAX_WIDTH: int = 640
const MAX_HEIGHT: int = 360

const SUPPORT_VERIFIED: String = "verified_supported"
const SUPPORT_UNVERIFIED: String = "unverified_support"
const SUPPORT_FLOATING_GAP: String = "floating_gap_detected"
const SUPPORT_NOT_APPLICABLE: String = "not_applicable"

const MAX_SAMPLES_PER_METRIC: int = 8


# ------------------------------------------------------------------------------
# Public Static API
# ------------------------------------------------------------------------------

## Measures true unoccluded visible geometry and builds a full per-pixel witness buffer.
## Supported `options` keys:
##   - `width` (int, default 320, max 640), `height` (int, default 180, max 360)
##   - `roi` / `rect` / `x_min`, `y_min`, `x_max`, `y_max` (default center ROI [0.15, 0.15, 0.85, 0.85])
##   - `probe_geometric_support` (bool, default true): downward bearing verification against real scene geometry
##   - `materialize_pixels` (bool, default false): include Array of per-pixel Dictionaries in witness_buffer
##   - `max_witness_samples` (int, default 8): max representative witnesses stored per metric
static func measure_visible_geometry(
	root: Node,
	camera: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	var witness := SeedGeometryWitness.new()
	return witness._measure(root, camera, options)


## Decodes the complete witness record at pixel `(px, py)` from a `measure_visible_geometry` report.
static func read_witness_pixel(report: Dictionary, px: int, py: int) -> Dictionary:
	var wb: Dictionary = report.get("witness_buffer", {}) as Dictionary
	var w: int = int(wb.get("width", 0))
	var h: int = int(wb.get("height", 0))
	if w <= 0 or h <= 0 or px < 0 or px >= w or py < 0 or py >= h:
		return {
			"px": px,
			"py": py,
			"depth_m": 0.0,
			"semantic_class": "SKY",
			"legacy_semantic_class": "SKY",
			"structural_role": "sky",
			"node_id": 0,
			"node_path": "",
			"building_id": "",
			"parcel_id": "",
			"multimesh_instance_idx": -1,
			"triangle_index": -1,
			"support_state": SUPPORT_NOT_APPLICABLE,
			"world_pos": Vector3.ZERO,
			"normal": Vector3.ZERO,
			"passed_through_opening_id": "",
		}

	var idx: int = py * w + px
	var depths: PackedFloat32Array = wb.get("depths_m", PackedFloat32Array()) as PackedFloat32Array
	var sem_cls: PackedInt32Array = wb.get("semantic_classes", PackedInt32Array()) as PackedInt32Array
	var leg_sem: PackedInt32Array = wb.get("legacy_semantic_classes", PackedInt32Array()) as PackedInt32Array
	var role_cls: PackedInt32Array = wb.get("structural_roles", PackedInt32Array()) as PackedInt32Array
	var node_ids: PackedInt64Array = wb.get("node_ids", PackedInt64Array()) as PackedInt64Array
	var path_idxs: PackedInt32Array = wb.get("node_path_indices", PackedInt32Array()) as PackedInt32Array
	var path_tbl: Array = wb.get("node_path_table", []) as Array
	var bldg_idxs: PackedInt32Array = wb.get("building_id_indices", PackedInt32Array()) as PackedInt32Array
	var bldg_tbl: Array = wb.get("building_id_table", []) as Array
	var parc_idxs: PackedInt32Array = wb.get("parcel_id_indices", PackedInt32Array()) as PackedInt32Array
	var parc_tbl: Array = wb.get("parcel_id_table", []) as Array
	var mm_idxs: PackedInt32Array = wb.get("multimesh_instance_indices", PackedInt32Array()) as PackedInt32Array
	var tri_idxs: PackedInt32Array = wb.get("triangle_indices", PackedInt32Array()) as PackedInt32Array
	var sup_states: PackedInt32Array = wb.get("support_states", PackedInt32Array()) as PackedInt32Array
	var wpos_arr: PackedVector3Array = wb.get("world_positions", PackedVector3Array()) as PackedVector3Array
	var norm_arr: PackedVector3Array = wb.get("normals", PackedVector3Array()) as PackedVector3Array
	var op_idxs: PackedInt32Array = wb.get("passed_through_opening_indices", PackedInt32Array()) as PackedInt32Array
	var op_tbl: Array = wb.get("opening_id_table", []) as Array

	var pi_n: int = path_idxs[idx] if idx < path_idxs.size() else -1
	var bi_n: int = bldg_idxs[idx] if idx < bldg_idxs.size() else -1
	var pci_n: int = parc_idxs[idx] if idx < parc_idxs.size() else -1
	var oi_n: int = op_idxs[idx] if idx < op_idxs.size() else -1
	var si_n: int = sem_cls[idx] if idx < sem_cls.size() else SeedVisualCompositionProbe.SEM_SKY
	var lsi_n: int = leg_sem[idx] if idx < leg_sem.size() else si_n
	var ri_n: int = role_cls[idx] if idx < role_cls.size() else SeedVisualCompositionProbe.ROLE_SKY
	var sup_n: int = sup_states[idx] if idx < sup_states.size() else SeedVisualCompositionProbe.SUPPORT_NOT_APPLICABLE

	return {
		"px": px,
		"py": py,
		"depth_m": float(depths[idx]) if idx < depths.size() else 0.0,
		"semantic_class": SeedVisualCompositionProbe.semantic_class_name(si_n),
		"legacy_semantic_class": SeedVisualCompositionProbe.semantic_class_name(lsi_n),
		"structural_role": SeedVisualCompositionProbe.structural_role_name(ri_n),
		"node_id": int(node_ids[idx]) if idx < node_ids.size() else 0,
		"node_path": str(path_tbl[pi_n]) if (pi_n >= 0 and pi_n < path_tbl.size()) else "",
		"building_id": str(bldg_tbl[bi_n]) if (bi_n >= 0 and bi_n < bldg_tbl.size()) else "",
		"parcel_id": str(parc_tbl[pci_n]) if (pci_n >= 0 and pci_n < parc_tbl.size()) else "",
		"multimesh_instance_idx": int(mm_idxs[idx]) if idx < mm_idxs.size() else -1,
		"triangle_index": int(tri_idxs[idx]) if idx < tri_idxs.size() else -1,
		"support_state": SeedVisualCompositionProbe.support_state_name(sup_n),
		"world_pos": wpos_arr[idx] if idx < wpos_arr.size() else Vector3.ZERO,
		"normal": norm_arr[idx] if idx < norm_arr.size() else Vector3.ZERO,
		"passed_through_opening_id": str(op_tbl[oi_n]) if (oi_n >= 0 and oi_n < op_tbl.size()) else "",
	}


static func format_witness_summary(report: Dictionary) -> String:
	var lines: Array[String] = []
	var cid: String = str(report.get("camera_id", "CAM"))
	var res: Dictionary = report.get("resolution", {}) as Dictionary
	lines.append("# SeedGeometryWitness Report (%s, %dx%d)" % [
		cid,
		int(res.get("width", 0)),
		int(res.get("height", 0)),
	])
	lines.append("")
	lines.append("- roi_roof_area_pct: %.2f%% (legacy: %.2f%%)" % [
		float(report.get("roi_roof_area_pct", 0.0)),
		float(report.get("legacy_roi_roof_area_pct", 0.0)),
	])
	lines.append("- full_frame_roof_area_pct: %.2f%% (legacy: %.2f%%)" % [
		float(report.get("full_frame_roof_area_pct", 0.0)),
		float(report.get("legacy_full_frame_roof_area_pct", 0.0)),
	])
	lines.append("- building_and_citadel_pct: %.2f%%" % float(report.get("building_and_citadel_pct", 0.0)))
	lines.append("- citadel_screen_height_pct: %.2f%%" % float(report.get("citadel_screen_height_pct", 0.0)))
	lines.append("- max_contiguous_blank_wall_pct: %.2f%%" % float(report.get("max_contiguous_blank_wall_pct", 0.0)))
	lines.append("- true_building_roof_depth_layers: %d" % int(report.get("true_building_roof_depth_layers", 0)))
	var sup: Dictionary = report.get("support_summary", {}) as Dictionary
	lines.append("- support: verified=%d unverified=%d floating=%d max_gap_m=%s gap_status=%s" % [
		int(sup.get("verified_supported_count", 0)),
		int(sup.get("unverified_support_count", 0)),
		int(sup.get("floating_gap_detected_count", 0)),
		str(sup.get("max_gap_m", null)),
		str(sup.get("gap_status", "unknown")),
	])
	return "\n".join(lines)


# ------------------------------------------------------------------------------
# Main Witness Measurement Pipeline
# ------------------------------------------------------------------------------

func _measure(root: Node, camera: Dictionary, options: Dictionary) -> Dictionary:
	var t_start_us: int = Time.get_ticks_usec()
	if root == null or not is_instance_valid(root):
		return {"ok": false, "error": "invalid_root"}

	var pass_opts: Dictionary = options.duplicate(false)
	var req_w: int = clampi(int(options.get("width", options.get("cols", DEFAULT_WIDTH))), 32, MAX_WIDTH)
	var req_h: int = clampi(int(options.get("height", options.get("rows", DEFAULT_HEIGHT))), 18, MAX_HEIGHT)
	pass_opts["width"] = req_w
	pass_opts["height"] = req_h

	var probe := SeedVisualCompositionProbe.new()
	var raw: Dictionary = probe.rasterize_witness_pass(root, camera, pass_opts)
	if not bool(raw.get("ok", false)):
		return raw

	var t_agg0: int = Time.get_ticks_usec()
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
	var px_role_cls: PackedInt32Array = raw["px_role_cls"] as PackedInt32Array
	var px_depths: PackedFloat32Array = raw["px_depths"] as PackedFloat32Array
	var px_normals: PackedVector3Array = raw["px_normals"] as PackedVector3Array
	var px_entry_idx: PackedInt32Array = raw["px_entry_idx"] as PackedInt32Array
	var px_tri_idx: PackedInt32Array = raw["px_tri_idx"] as PackedInt32Array
	var px_world_pos: PackedVector3Array = raw["px_world_pos"] as PackedVector3Array

	var entries: Array[Dictionary] = probe._entries
	var allow_geo_support: bool = bool(options.get("probe_geometric_support", true))
	var max_samples: int = clampi(int(options.get("max_witness_samples", MAX_SAMPLES_PER_METRIC)), 1, 32)

	# 1. Identify strictly visible entries and honestly resolve support for each visible entry
	var visible_entry_first_px: Dictionary = {}
	for pidx: int in range(total_pixels):
		var ei: int = px_entry_idx[pidx]
		if ei >= 0 and not visible_entry_first_px.has(ei):
			visible_entry_first_px[ei] = pidx

	var entry_support_info: Dictionary = {}
	for ei_v: Variant in visible_entry_first_px.keys():
		var ei: int = int(ei_v)
		entry_support_info[ei] = probe.resolve_entry_support(ei, allow_geo_support)

	# 2. Populate per-pixel witness tables (node_path, building_id, parcel_id, mm_idx, support_state)
	var px_node_path_idx := PackedInt32Array()
	px_node_path_idx.resize(total_pixels)
	px_node_path_idx.fill(-1)

	var px_building_id_idx := PackedInt32Array()
	px_building_id_idx.resize(total_pixels)
	px_building_id_idx.fill(-1)

	var px_parcel_id_idx := PackedInt32Array()
	px_parcel_id_idx.resize(total_pixels)
	px_parcel_id_idx.fill(-1)

	var px_mm_idx := PackedInt32Array()
	px_mm_idx.resize(total_pixels)
	px_mm_idx.fill(-1)

	var px_support_state := PackedInt32Array()
	px_support_state.resize(total_pixels)
	px_support_state.fill(SeedVisualCompositionProbe.SUPPORT_NOT_APPLICABLE)

	# 3. Single linear pass over winning visible pixels for ROI, Full-Frame, per-building,
	#    per-instance, per-parcel, depth bands, citadel bounds, and live witness provenance
	var sem_n: int = SeedVisualCompositionProbe.SEMANTIC_CLASS_NAMES.size()
	var role_n: int = SeedVisualCompositionProbe.STRUCTURAL_ROLE_NAMES.size()

	var full_sem_counts := PackedInt32Array()
	full_sem_counts.resize(sem_n)
	full_sem_counts.fill(0)

	var roi_sem_counts := PackedInt32Array()
	roi_sem_counts.resize(sem_n)
	roi_sem_counts.fill(0)

	var full_legacy_sem_counts := PackedInt32Array()
	full_legacy_sem_counts.resize(sem_n)
	full_legacy_sem_counts.fill(0)

	var roi_legacy_sem_counts := PackedInt32Array()
	roi_legacy_sem_counts.resize(sem_n)
	roi_legacy_sem_counts.fill(0)

	var full_role_counts := PackedInt32Array()
	full_role_counts.resize(role_n)
	full_role_counts.fill(0)

	var roi_role_counts := PackedInt32Array()
	roi_role_counts.resize(role_n)
	roi_role_counts.fill(0)

	var true_bldg_depth_px: Array[Vector2] = []  # x = depth_m, y = pidx
	var blank_wall_depths: Array[float] = []
	var arcade_wall_depths: Array[float] = []

	var citadel_min_py: int = height
	var citadel_max_py: int = -1
	var citadel_min_px: int = width
	var citadel_max_px: int = -1
	var citadel_top_pidx: int = -1
	var citadel_bot_pidx: int = -1
	var citadel_pixels: int = 0

	var buildings_acc: Dictionary = {}   # building_id -> accumulator Dict
	var instances_acc: Dictionary = {}   # "node_id:mm_idx" -> accumulator Dict
	var parcels_acc: Dictionary = {}     # parcel_id -> accumulator Dict

	var w_roi_roof: Array[int] = []
	var w_full_roof: Array[int] = []
	var w_bldg_cit: Array[int] = []
	var w_citadel_mid: Array[int] = []
	var w_by_sem: Dictionary = {}        # sem_id -> Array[int] pidx
	var w_by_role: Dictionary = {}       # role_id -> Array[int] pidx
	var w_by_support: Dictionary = {}    # state_id -> Array[int] pidx
	var recovered_mm_roof_px: int = 0

	for py: int in range(height):
		var in_ry: bool = (py >= ry0 and py <= ry1)
		var row_base: int = py * width
		for px: int in range(width):
			var pidx: int = row_base + px
			var in_roi: bool = in_ry and (px >= rx0 and px <= rx1)
			var sc: int = px_sem_cls[pidx]
			var lsc: int = px_legacy_sem_cls[pidx]
			var rc: int = px_role_cls[pidx]
			var d: float = px_depths[pidx]

			full_sem_counts[sc] += 1
			full_legacy_sem_counts[lsc] += 1
			full_role_counts[rc] += 1
			if in_roi:
				roi_sem_counts[sc] += 1
				roi_legacy_sem_counts[lsc] += 1
				roi_role_counts[rc] += 1

			if sc == SeedVisualCompositionProbe.SEM_ROOF and lsc != SeedVisualCompositionProbe.SEM_ROOF:
				recovered_mm_roof_px += 1

			var ei: int = px_entry_idx[pidx]
			if ei < 0:
				continue

			var e: Dictionary = entries[ei]
			var sup_info: Dictionary = entry_support_info[ei] as Dictionary
			var sup_id: int = int(sup_info["support_state_id"])

			px_node_path_idx[pidx] = int(e["node_path_idx"])
			px_building_id_idx[pidx] = int(e["building_id_idx"])
			px_parcel_id_idx[pidx] = int(e["parcel_id_idx"])
			px_mm_idx[pidx] = int(e["multimesh_instance_idx"])
			px_support_state[pidx] = sup_id

			# Collect metric witness pixel indices
			if sc == SeedVisualCompositionProbe.SEM_ROOF:
				if w_full_roof.size() < max_samples:
					w_full_roof.append(pidx)
				if in_roi and w_roi_roof.size() < max_samples:
					w_roi_roof.append(pidx)

			if sc == SeedVisualCompositionProbe.SEM_ROOF or sc == SeedVisualCompositionProbe.SEM_BUILDING_FACADE or sc == SeedVisualCompositionProbe.SEM_CITADEL:
				true_bldg_depth_px.append(Vector2(d, float(pidx)))
				if w_bldg_cit.size() < max_samples:
					w_bldg_cit.append(pidx)
			elif sc == SeedVisualCompositionProbe.SEM_BLANK_WALL:
				blank_wall_depths.append(d)
			elif sc == SeedVisualCompositionProbe.SEM_ARCADE_WALL:
				arcade_wall_depths.append(d)

			if sc == SeedVisualCompositionProbe.SEM_CITADEL:
				citadel_pixels += 1
				if py < citadel_min_py:
					citadel_min_py = py
					citadel_top_pidx = pidx
				if py > citadel_max_py:
					citadel_max_py = py
					citadel_bot_pidx = pidx
				if px < citadel_min_px:
					citadel_min_px = px
				if px > citadel_max_px:
					citadel_max_px = px
				if w_citadel_mid.size() < max_samples:
					w_citadel_mid.append(pidx)

			if not w_by_sem.has(sc):
				w_by_sem[sc] = [pidx]
			elif (w_by_sem[sc] as Array).size() < max_samples:
				(w_by_sem[sc] as Array).append(pidx)

			if not w_by_role.has(rc):
				w_by_role[rc] = [pidx]
			elif (w_by_role[rc] as Array).size() < max_samples:
				(w_by_role[rc] as Array).append(pidx)

			if sup_id != SeedVisualCompositionProbe.SUPPORT_NOT_APPLICABLE:
				if not w_by_support.has(sup_id):
					w_by_support[sup_id] = [pidx]
				elif (w_by_support[sup_id] as Array).size() < max_samples:
					(w_by_support[sup_id] as Array).append(pidx)

			# Per-instance witness accumulation
			var inst_key: String = "%d:%d" % [int(e["instance_id"]), int(e["multimesh_instance_idx"])]
			if not instances_acc.has(inst_key):
				instances_acc[inst_key] = {
					"instance_key": inst_key,
					"node_id": int(e["instance_id"]),
					"node_path": str(e["node_path"]),
					"node_name": str(e["node_name"]),
					"asset_id": str(e["asset_id"]),
					"district_id": str(e["district_id"]),
					"building_id": str(e["building_id"]),
					"parcel_id": str(e["parcel_id"]),
					"is_multimesh": bool(e["is_multimesh_inst"]),
					"multimesh_instance_idx": int(e["multimesh_instance_idx"]),
					"is_plinth": bool(e["is_plinth"]),
					"is_bridge": bool(e["is_bridge"]),
					"support_state": str(sup_info["support_state"]),
					"support_state_id": sup_id,
					"max_gap_m": sup_info["max_gap_m"],
					"gap_status": str(sup_info["gap_status"]),
					"bearing_source": str(sup_info["bearing_source"]),
					"visible_pixels": 0,
					"roi_visible_pixels": 0,
					"min_depth_m": INF,
					"max_depth_m": 0.0,
					"sem_counts": {},
					"role_counts": {},
					"sample_pidx": pidx,
				}
			var ia: Dictionary = instances_acc[inst_key] as Dictionary
			ia["visible_pixels"] = int(ia["visible_pixels"]) + 1
			if in_roi:
				ia["roi_visible_pixels"] = int(ia["roi_visible_pixels"]) + 1
			if d < float(ia["min_depth_m"]):
				ia["min_depth_m"] = d
			if d > float(ia["max_depth_m"]):
				ia["max_depth_m"] = d
			var isc_map: Dictionary = ia["sem_counts"] as Dictionary
			var sc_name: String = SeedVisualCompositionProbe.semantic_class_name(sc)
			isc_map[sc_name] = int(isc_map.get(sc_name, 0)) + 1
			var irc_map: Dictionary = ia["role_counts"] as Dictionary
			var rc_name: String = SeedVisualCompositionProbe.structural_role_name(rc)
			irc_map[rc_name] = int(irc_map.get(rc_name, 0)) + 1

			# Per-building witness accumulation (strictly for architectural building/citadel hits)
			var bid: String = str(e["building_id"])
			if not bid.is_empty() and not bool(e["is_plinth"]):
				if not buildings_acc.has(bid):
					buildings_acc[bid] = {
						"building_id": bid,
						"parcel_id": str(e["parcel_id"]),
						"asset_id": str(e["asset_id"]),
						"district_id": str(e["district_id"]),
						"node_id": int(e["instance_id"]),
						"node_path": str(e["node_path"]),
						"is_multimesh": bool(e["is_multimesh_inst"]),
						"multimesh_instance_idx": int(e["multimesh_instance_idx"]),
						"support_state": str(sup_info["support_state"]),
						"support_state_id": sup_id,
						"max_gap_m": sup_info["max_gap_m"],
						"gap_status": str(sup_info["gap_status"]),
						"bearing_source": str(sup_info["bearing_source"]),
						"visible_pixels": 0,
						"roi_visible_pixels": 0,
						"roof_pixels": 0,
						"roi_roof_pixels": 0,
						"legacy_roof_pixels": 0,
						"legacy_roi_roof_pixels": 0,
						"facade_pixels": 0,
						"citadel_pixels": 0,
						"min_depth_m": INF,
						"max_depth_m": 0.0,
						"depth_sum": 0.0,
						"sample_pidx": pidx,
					}
				var ba: Dictionary = buildings_acc[bid] as Dictionary
				ba["visible_pixels"] = int(ba["visible_pixels"]) + 1
				if in_roi:
					ba["roi_visible_pixels"] = int(ba["roi_visible_pixels"]) + 1
				if sc == SeedVisualCompositionProbe.SEM_ROOF:
					ba["roof_pixels"] = int(ba["roof_pixels"]) + 1
					if in_roi:
						ba["roi_roof_pixels"] = int(ba["roi_roof_pixels"]) + 1
				elif sc == SeedVisualCompositionProbe.SEM_BUILDING_FACADE:
					ba["facade_pixels"] = int(ba["facade_pixels"]) + 1
				elif sc == SeedVisualCompositionProbe.SEM_CITADEL:
					ba["citadel_pixels"] = int(ba["citadel_pixels"]) + 1
				if lsc == SeedVisualCompositionProbe.SEM_ROOF:
					ba["legacy_roof_pixels"] = int(ba["legacy_roof_pixels"]) + 1
					if in_roi:
						ba["legacy_roi_roof_pixels"] = int(ba["legacy_roi_roof_pixels"]) + 1
				if d < float(ba["min_depth_m"]):
					ba["min_depth_m"] = d
				if d > float(ba["max_depth_m"]):
					ba["max_depth_m"] = d
				ba["depth_sum"] = float(ba["depth_sum"]) + d

			# Per-parcel witness accumulation
			var parc: String = str(e["parcel_id"])
			if not parc.is_empty():
				if not parcels_acc.has(parc):
					parcels_acc[parc] = {
						"parcel_id": parc,
						"building_ids": {},
						"instance_keys": {},
						"visible_pixels": 0,
						"roi_visible_pixels": 0,
						"roof_pixels": 0,
						"sample_pidx": pidx,
					}
				var pa: Dictionary = parcels_acc[parc] as Dictionary
				pa["visible_pixels"] = int(pa["visible_pixels"]) + 1
				if in_roi:
					pa["roi_visible_pixels"] = int(pa["roi_visible_pixels"]) + 1
				if sc == SeedVisualCompositionProbe.SEM_ROOF:
					pa["roof_pixels"] = int(pa["roof_pixels"]) + 1
				if not bid.is_empty():
					(pa["building_ids"] as Dictionary)[bid] = true
				(pa["instance_keys"] as Dictionary)[inst_key] = true

	# 4. Evaluate declared hollow apertures / bridge arch openings against the depth buffer
	var px_opening_idx := PackedInt32Array()
	px_opening_idx.resize(total_pixels)
	px_opening_idx.fill(-1)
	var opening_id_table: Array[String] = []
	var aperture_report: Dictionary = _evaluate_bridge_arch_openings(
		probe, raw, px_sem_cls, px_depths, px_inst_ids, px_entry_idx, px_tri_idx,
		px_world_pos, px_role_cls, px_support_state, px_opening_idx, opening_id_table, max_samples
	)

	# 5. Compute percentages, largest contiguous BLANK_WALL (with live pixel witnesses),
	#    visible-only depth bands (with per-band witnesses), and column depth stacking
	var inv_total: float = 100.0 / float(maxi(total_pixels, 1))
	var inv_roi: float = 100.0 / float(maxi(roi_pixel_count, 1))

	var full_sem_pct: Dictionary = {}
	var roi_sem_pct: Dictionary = {}
	var full_legacy_sem_pct: Dictionary = {}
	var roi_legacy_sem_pct: Dictionary = {}
	for ci: int in range(sem_n):
		var cname: String = SeedVisualCompositionProbe.SEMANTIC_CLASS_NAMES[ci]
		full_sem_pct[cname] = _r2(float(full_sem_counts[ci]) * inv_total)
		roi_sem_pct[cname] = _r2(float(roi_sem_counts[ci]) * inv_roi)
		full_legacy_sem_pct[cname] = _r2(float(full_legacy_sem_counts[ci]) * inv_total)
		roi_legacy_sem_pct[cname] = _r2(float(roi_legacy_sem_counts[ci]) * inv_roi)

	var full_role_pct: Dictionary = {}
	var roi_role_pct: Dictionary = {}
	for ri: int in range(role_n):
		var rname: String = SeedVisualCompositionProbe.STRUCTURAL_ROLE_NAMES[ri]
		full_role_pct[rname] = _r2(float(full_role_counts[ri]) * inv_total)
		roi_role_pct[rname] = _r2(float(roi_role_counts[ri]) * inv_roi)

	var sem_roof: int = SeedVisualCompositionProbe.SEM_ROOF
	var sem_facade: int = SeedVisualCompositionProbe.SEM_BUILDING_FACADE
	var sem_citadel: int = SeedVisualCompositionProbe.SEM_CITADEL
	var sem_blank: int = SeedVisualCompositionProbe.SEM_BLANK_WALL
	var sem_paving: int = SeedVisualCompositionProbe.SEM_OPEN_PAVING

	var roi_roof_area_pct: float = _r2(float(roi_sem_counts[sem_roof]) * inv_roi)
	var legacy_roi_roof_area_pct: float = _r2(float(roi_legacy_sem_counts[sem_roof]) * inv_roi)
	var full_roof_area_pct: float = _r2(float(full_sem_counts[sem_roof]) * inv_total)
	var legacy_full_roof_area_pct: float = _r2(float(full_legacy_sem_counts[sem_roof]) * inv_total)

	var full_bldg_cit: int = full_sem_counts[sem_roof] + full_sem_counts[sem_facade] + full_sem_counts[sem_citadel]
	var roi_bldg_cit: int = roi_sem_counts[sem_roof] + roi_sem_counts[sem_facade] + roi_sem_counts[sem_citadel]
	var bldg_citadel_pct: float = _r2(float(full_bldg_cit) * inv_total)
	var roi_bldg_citadel_pct: float = _r2(float(roi_bldg_cit) * inv_roi)
	var total_blank_wall_pct: float = _r2(float(full_sem_counts[sem_blank]) * inv_total)
	var bare_paving_pct: float = _r2(float(full_sem_counts[sem_paving]) * inv_total)

	var blank_comp: Dictionary = _find_largest_contiguous_component_with_witnesses(
		width, height, px_sem_cls, px_asset_idx, probe._asset_id_table, sem_blank, max_samples
	)
	var max_blank_wall_pct: float = _r2(float(int(blank_comp["pixel_count"])) * inv_total)
	blank_comp["pct"] = max_blank_wall_pct

	var min_band_px: int = maxi(8, int(ceil(float(total_pixels) * 0.0020)))
	var depth_bands_res: Dictionary = _cluster_depth_bands_with_witnesses(
		true_bldg_depth_px, 1.38, 18.0, min_band_px
	)
	var true_bands: Array[float] = depth_bands_res["bands"] as Array[float]
	var true_band_pidxs: Array[int] = depth_bands_res["witness_pidxs"] as Array[int]
	var true_band_counts: Array[int] = depth_bands_res["band_counts"] as Array[int]
	var blank_bands: Array[float] = probe._cluster_depth_bands(blank_wall_depths, 1.38, 18.0, min_band_px)
	var arcade_bands: Array[float] = probe._cluster_depth_bands(arcade_wall_depths, 1.38, 18.0, min_band_px)

	# Vertical column depth stacking across visible unoccluded building/citadel pixels
	var cols_3plus: int = 0
	var max_col_layers: int = 0
	var sum_col_layers: int = 0
	for px: int in range(width):
		var col_layers: int = 0
		var prev_d: float = -1.0
		var prev_ei: int = -1
		for py_rev: int in range(height - 1, -1, -1):
			var pidx: int = py_rev * width + px
			var sc: int = px_sem_cls[pidx]
			if sc != sem_roof and sc != sem_facade and sc != sem_citadel:
				continue
			var d: float = px_depths[pidx]
			var ei: int = px_entry_idx[pidx]
			if prev_d < 0.0:
				col_layers = 1
				prev_d = d
				prev_ei = ei
			elif (d >= prev_d * 1.32 and (d - prev_d) >= 15.0) or (ei != prev_ei and d >= prev_d * 1.20 and (d - prev_d) >= 12.0):
				col_layers += 1
				prev_d = d
				prev_ei = ei
		sum_col_layers += col_layers
		if col_layers > max_col_layers:
			max_col_layers = col_layers
		if col_layers >= 3:
			cols_3plus += 1
	var cols_3plus_pct: float = _r2(100.0 * float(cols_3plus) / float(maxi(width, 1)))

	# Citadel screen height & width (strictly visible unoccluded pixels)
	var citadel_h_pct: float = 0.0
	var citadel_w_pct: float = 0.0
	if citadel_pixels > 0 and citadel_max_py >= citadel_min_py:
		citadel_h_pct = _r2(100.0 * float(citadel_max_py - citadel_min_py + 1) / float(height))
		citadel_w_pct = _r2(100.0 * float(citadel_max_px - citadel_min_px + 1) / float(width))
	var citadel_area_pct: float = _r2(float(citadel_pixels) * inv_total)

	# 6. Finalize per-instance, per-building, per-parcel, and honest support summary tables
	var instances_out: Dictionary = {}
	for ik_v: Variant in instances_acc.keys():
		var ik: String = str(ik_v)
		var ia: Dictionary = instances_acc[ik] as Dictionary
		var vpx: int = int(ia["visible_pixels"])
		var spidx: int = int(ia["sample_pidx"])
		instances_out[ik] = {
			"instance_key": ik,
			"node_id": int(ia["node_id"]),
			"node_path": str(ia["node_path"]),
			"node_name": str(ia["node_name"]),
			"asset_id": str(ia["asset_id"]),
			"district_id": str(ia["district_id"]),
			"building_id": str(ia["building_id"]),
			"parcel_id": str(ia["parcel_id"]),
			"is_multimesh": bool(ia["is_multimesh"]),
			"multimesh_instance_idx": int(ia["multimesh_instance_idx"]),
			"is_plinth": bool(ia["is_plinth"]),
			"is_bridge": bool(ia["is_bridge"]),
			"visible_pixels": vpx,
			"visible_pct": _r2(float(vpx) * inv_total),
			"roi_visible_pixels": int(ia["roi_visible_pixels"]),
			"roi_visible_pct": _r2(float(int(ia["roi_visible_pixels"])) * inv_roi),
			"min_depth_m": _r2(float(ia["min_depth_m"])),
			"max_depth_m": _r2(float(ia["max_depth_m"])),
			"semantic_pixel_counts": ia["sem_counts"],
			"structural_role_pixel_counts": ia["role_counts"],
			"support_state": str(ia["support_state"]),
			"max_gap_m": ia["max_gap_m"],
			"gap_status": str(ia["gap_status"]),
			"bearing_source": str(ia["bearing_source"]),
			"sample_witness": _make_pixel_witness(
				spidx, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
				px_depths, px_world_pos, px_support_state
			),
		}

	var buildings_out: Dictionary = {}
	for bk_v: Variant in buildings_acc.keys():
		var bk: String = str(bk_v)
		var ba: Dictionary = buildings_acc[bk] as Dictionary
		var vpx: int = int(ba["visible_pixels"])
		var spidx: int = int(ba["sample_pidx"])
		buildings_out[bk] = {
			"building_id": bk,
			"parcel_id": str(ba["parcel_id"]),
			"asset_id": str(ba["asset_id"]),
			"district_id": str(ba["district_id"]),
			"node_id": int(ba["node_id"]),
			"node_path": str(ba["node_path"]),
			"is_multimesh": bool(ba["is_multimesh"]),
			"multimesh_instance_idx": int(ba["multimesh_instance_idx"]),
			"visible_pixels": vpx,
			"visible_pct": _r2(float(vpx) * inv_total),
			"roi_visible_pixels": int(ba["roi_visible_pixels"]),
			"roi_visible_pct": _r2(float(int(ba["roi_visible_pixels"])) * inv_roi),
			"roof_pixels": int(ba["roof_pixels"]),
			"roof_pct": _r2(float(int(ba["roof_pixels"])) * inv_total),
			"roi_roof_pixels": int(ba["roi_roof_pixels"]),
			"roi_roof_pct": _r2(float(int(ba["roi_roof_pixels"])) * inv_roi),
			"legacy_roof_pixels": int(ba["legacy_roof_pixels"]),
			"legacy_roi_roof_pixels": int(ba["legacy_roi_roof_pixels"]),
			"facade_pixels": int(ba["facade_pixels"]),
			"citadel_pixels": int(ba["citadel_pixels"]),
			"min_depth_m": _r2(float(ba["min_depth_m"])),
			"mean_depth_m": _r2(float(ba["depth_sum"]) / float(maxi(vpx, 1))),
			"max_depth_m": _r2(float(ba["max_depth_m"])),
			"support_state": str(ba["support_state"]),
			"max_gap_m": ba["max_gap_m"],
			"gap_status": str(ba["gap_status"]),
			"bearing_source": str(ba["bearing_source"]),
			"sample_witness": _make_pixel_witness(
				spidx, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
				px_depths, px_world_pos, px_support_state
			),
		}

	# Build honest aggregate support summary across all visible seated structures
	var sup_entities: Array[Dictionary] = []
	var sup_by_state: Dictionary = {
		SUPPORT_VERIFIED: [],
		SUPPORT_UNVERIFIED: [],
		SUPPORT_FLOATING_GAP: [],
	}
	var seen_sup_keys: Dictionary = {}
	var verified_cnt: int = 0
	var unverified_cnt: int = 0
	var floating_cnt: int = 0
	var has_measured_gap: bool = false
	var max_measured_gap: float = 0.0
	var has_verified_gap: bool = false
	var max_verified_gap: float = 0.0

	var sorted_inst_keys: Array = instances_out.keys()
	sorted_inst_keys.sort()
	for ik_v: Variant in sorted_inst_keys:
		var inst_rec: Dictionary = instances_out[str(ik_v)] as Dictionary
		var sname: String = str(inst_rec["support_state"])
		if sname == SUPPORT_NOT_APPLICABLE:
			continue
		var bid: String = str(inst_rec["building_id"])
		var dedup_key: String = ("plinth:%s" % str(ik_v)) if bool(inst_rec["is_plinth"]) else (bid if not bid.is_empty() else str(ik_v))
		if seen_sup_keys.has(dedup_key):
			continue
		seen_sup_keys[dedup_key] = true

		var s_rec: Dictionary = {
			"entity_key": dedup_key,
			"instance_key": str(ik_v),
			"building_id": bid,
			"parcel_id": str(inst_rec["parcel_id"]),
			"node_id": int(inst_rec["node_id"]),
			"node_path": str(inst_rec["node_path"]),
			"multimesh_instance_idx": int(inst_rec["multimesh_instance_idx"]),
			"support_state": sname,
			"max_gap_m": inst_rec["max_gap_m"],
			"gap_status": str(inst_rec["gap_status"]),
			"bearing_source": str(inst_rec["bearing_source"]),
			"visible_pixels": int(inst_rec["visible_pixels"]),
			"sample_witness": inst_rec["sample_witness"],
		}
		sup_entities.append(s_rec)
		if sup_by_state.has(sname):
			(sup_by_state[sname] as Array).append(s_rec)

		if sname == SUPPORT_VERIFIED:
			verified_cnt += 1
			if s_rec["max_gap_m"] != null:
				var gv: float = float(s_rec["max_gap_m"])
				if not has_verified_gap or gv > max_verified_gap:
					max_verified_gap = gv
					has_verified_gap = true
				if not has_measured_gap or gv > max_measured_gap:
					max_measured_gap = gv
					has_measured_gap = true
		elif sname == SUPPORT_FLOATING_GAP:
			floating_cnt += 1
			if s_rec["max_gap_m"] != null:
				var gf: float = float(s_rec["max_gap_m"])
				if not has_measured_gap or gf > max_measured_gap:
					max_measured_gap = gf
					has_measured_gap = true
		else:
			unverified_cnt += 1

	var total_sup_entities: int = verified_cnt + unverified_cnt + floating_cnt
	var agg_max_gap: Variant = null
	var agg_gap_status: String = "no_structures"
	var all_supports_verified: bool = true
	if total_sup_entities > 0:
		if unverified_cnt > 0:
			# Strict honesty: NEVER report 0.0 when any visible structure has unverified support!
			agg_max_gap = null
			agg_gap_status = "floating_and_unverified" if floating_cnt > 0 else "unknown"
			all_supports_verified = false
		elif floating_cnt > 0:
			agg_max_gap = _r3(max_measured_gap) if has_measured_gap else null
			agg_gap_status = "floating_gap"
			all_supports_verified = false
		else:
			agg_max_gap = _r3(max_verified_gap) if has_verified_gap else null
			agg_gap_status = "verified"
			all_supports_verified = true

	var support_summary: Dictionary = {
		"verified_supported_count": verified_cnt,
		"unverified_support_count": unverified_cnt,
		"floating_gap_detected_count": floating_cnt,
		"total_visible_supported_entities": total_sup_entities,
		"max_gap_m": agg_max_gap,
		"max_measured_gap_m": _r3(max_measured_gap) if has_measured_gap else null,
		"max_verified_gap_m": _r3(max_verified_gap) if has_verified_gap else null,
		"gap_status": agg_gap_status,
		"all_supports_verified": all_supports_verified,
		"by_state": sup_by_state,
		"entities": sup_entities,
	}

	# Finalize per-parcel table (with parcel-level honest support aggregation)
	var parcels_out: Dictionary = {}
	for pk_v: Variant in parcels_acc.keys():
		var pk: String = str(pk_v)
		var pa: Dictionary = parcels_acc[pk] as Dictionary
		var p_bids: Array = (pa["building_ids"] as Dictionary).keys()
		p_bids.sort()
		var p_ver: int = 0
		var p_unv: int = 0
		var p_flt: int = 0
		var p_has_gap: bool = false
		var p_max_gap: float = 0.0
		for ik2_v: Variant in (pa["instance_keys"] as Dictionary).keys():
			var ir2: Dictionary = instances_out[str(ik2_v)] as Dictionary
			var st2: String = str(ir2["support_state"])
			if st2 == SUPPORT_NOT_APPLICABLE:
				continue
			if st2 == SUPPORT_VERIFIED:
				p_ver += 1
			elif st2 == SUPPORT_FLOATING_GAP:
				p_flt += 1
			else:
				p_unv += 1
			if ir2["max_gap_m"] != null:
				var gp2: float = float(ir2["max_gap_m"])
				if not p_has_gap or gp2 > p_max_gap:
					p_max_gap = gp2
					p_has_gap = true
		var p_agg_gap: Variant = null if (p_unv > 0 or not p_has_gap) else _r3(p_max_gap)
		var p_gap_status: String = "no_structures"
		if (p_ver + p_unv + p_flt) > 0:
			if p_unv > 0:
				p_gap_status = "floating_and_unverified" if p_flt > 0 else "unknown"
			elif p_flt > 0:
				p_gap_status = "floating_gap"
			else:
				p_gap_status = "verified"
		var pvpx: int = int(pa["visible_pixels"])
		parcels_out[pk] = {
			"parcel_id": pk,
			"building_ids": p_bids,
			"visible_pixels": pvpx,
			"visible_pct": _r2(float(pvpx) * inv_total),
			"roi_visible_pixels": int(pa["roi_visible_pixels"]),
			"roi_visible_pct": _r2(float(int(pa["roi_visible_pixels"])) * inv_roi),
			"roof_pixels": int(pa["roof_pixels"]),
			"roof_pct": _r2(float(int(pa["roof_pixels"])) * inv_total),
			"verified_supported_count": p_ver,
			"unverified_support_count": p_unv,
			"floating_gap_detected_count": p_flt,
			"max_gap_m": p_agg_gap,
			"gap_status": p_gap_status,
			"sample_witness": _make_pixel_witness(
				int(pa["sample_pidx"]), width, entries, px_entry_idx, px_tri_idx,
				px_sem_cls, px_role_cls, px_depths, px_world_pos, px_support_state
			),
		}

	# 7. Count occluded extracted buildings (0 winning pixels -> strictly excluded from visible layers & buildings)
	var extracted_bldg_ids: Dictionary = {}
	for e: Dictionary in entries:
		var bk_i: int = int(e["base_kind"])
		if bk_i == SeedVisualCompositionProbe.BASE_BUILDING or bk_i == SeedVisualCompositionProbe.BASE_CITADEL:
			var ebid: String = str(e["building_id"])
			if not ebid.is_empty():
				extracted_bldg_ids[ebid] = true
	var occluded_bldg_count: int = 0
	for ebid_v: Variant in extracted_bldg_ids.keys():
		if not buildings_out.has(str(ebid_v)):
			occluded_bldg_count += 1

	# 8. Build traceable per-metric provenance (`witness_samples`)
	var ws_roi_roof: Array[Dictionary] = _make_witness_list(
		w_roi_roof, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
		px_depths, px_world_pos, px_support_state
	)
	var ws_full_roof: Array[Dictionary] = _make_witness_list(
		w_full_roof, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
		px_depths, px_world_pos, px_support_state
	)
	var ws_bldg_cit: Array[Dictionary] = _make_witness_list(
		w_bldg_cit, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
		px_depths, px_world_pos, px_support_state
	)

	var cit_pidxs: Array[int] = []
	if citadel_top_pidx >= 0:
		cit_pidxs.append(citadel_top_pidx)
	if citadel_bot_pidx >= 0 and citadel_bot_pidx != citadel_top_pidx:
		cit_pidxs.append(citadel_bot_pidx)
	for cp: int in w_citadel_mid:
		if cit_pidxs.size() >= max_samples:
			break
		if not cit_pidxs.has(cp):
			cit_pidxs.append(cp)
	var ws_citadel_h: Array[Dictionary] = _make_witness_list(
		cit_pidxs, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
		px_depths, px_world_pos, px_support_state
	)

	var blank_pidxs: Array[int] = blank_comp.get("witness_pidxs", []) as Array[int]
	var ws_blank_wall: Array[Dictionary] = _make_witness_list(
		blank_pidxs, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
		px_depths, px_world_pos, px_support_state
	)
	blank_comp.erase("witness_pidxs")
	blank_comp["witness_samples"] = ws_blank_wall

	var ws_depth_layers: Array[Dictionary] = []
	var depth_band_witnesses: Array[Dictionary] = []
	for bi: int in range(true_bands.size()):
		var bpidx: int = true_band_pidxs[bi]
		var bw: Dictionary = _make_pixel_witness(
			bpidx, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
			px_depths, px_world_pos, px_support_state
		)
		bw["depth_band_index"] = bi
		bw["depth_band_m"] = true_bands[bi]
		ws_depth_layers.append(bw)
		depth_band_witnesses.append({
			"band_index": bi,
			"median_depth_m": true_bands[bi],
			"pixel_count": true_band_counts[bi],
			"witness": bw,
		})

	var ws_sem_classes: Dictionary = {}
	for sc_k: Variant in w_by_sem.keys():
		var sc_id: int = int(sc_k)
		var sc_arr: Array[int] = []
		for pv: Variant in (w_by_sem[sc_k] as Array):
			sc_arr.append(int(pv))
		ws_sem_classes[SeedVisualCompositionProbe.semantic_class_name(sc_id)] = _make_witness_list(
			sc_arr, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
			px_depths, px_world_pos, px_support_state
		)

	var ws_roles: Dictionary = {}
	for rc_k: Variant in w_by_role.keys():
		var rc_id: int = int(rc_k)
		var rc_arr: Array[int] = []
		for pv: Variant in (w_by_role[rc_k] as Array):
			rc_arr.append(int(pv))
		ws_roles[SeedVisualCompositionProbe.structural_role_name(rc_id)] = _make_witness_list(
			rc_arr, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
			px_depths, px_world_pos, px_support_state
		)

	var ws_supports: Dictionary = {}
	for sup_k: Variant in w_by_support.keys():
		var sid_i: int = int(sup_k)
		var sa: Array[int] = []
		for pv: Variant in (w_by_support[sup_k] as Array):
			sa.append(int(pv))
		ws_supports[SeedVisualCompositionProbe.support_state_name(sid_i)] = _make_witness_list(
			sa, width, entries, px_entry_idx, px_tri_idx, px_sem_cls, px_role_cls,
			px_depths, px_world_pos, px_support_state
		)

	var witness_samples: Dictionary = {
		"roi_roof_area_pct": ws_roi_roof,
		"full_frame_roof_area_pct": ws_full_roof,
		"building_and_citadel_pct": ws_bldg_cit,
		"citadel_screen_height_pct": ws_citadel_h,
		"max_contiguous_blank_wall_pct": ws_blank_wall,
		"true_building_roof_depth_layers": ws_depth_layers,
		"semantic_classes": ws_sem_classes,
		"structural_roles": ws_roles,
		"support_states": ws_supports,
		"bridge_arch_openings": aperture_report.get("witness_samples_by_opening", {}),
	}

	# 9. Assemble compact packed witness buffer (optional materialized per-pixel array)
	var wb: Dictionary = {
		"width": width,
		"height": height,
		"pixel_count": total_pixels,
		"channels": [
			"depth_m",
			"semantic_class",
			"legacy_semantic_class",
			"structural_role",
			"node_id",
			"node_path",
			"building_id",
			"parcel_id",
			"multimesh_instance_idx",
			"triangle_index",
			"support_state",
			"world_pos",
			"normal",
			"passed_through_opening_id",
		],
		"depths_m": px_depths,
		"semantic_classes": px_sem_cls,
		"legacy_semantic_classes": px_legacy_sem_cls,
		"semantic_class_names": SeedVisualCompositionProbe.SEMANTIC_CLASS_NAMES.duplicate(),
		"structural_roles": px_role_cls,
		"structural_role_names": SeedVisualCompositionProbe.STRUCTURAL_ROLE_NAMES.duplicate(),
		"node_ids": px_inst_ids,
		"node_path_indices": px_node_path_idx,
		"node_path_table": probe._node_path_table.duplicate(),
		"building_id_indices": px_building_id_idx,
		"building_id_table": probe._building_id_table.duplicate(),
		"parcel_id_indices": px_parcel_id_idx,
		"parcel_id_table": probe._parcel_id_table.duplicate(),
		"multimesh_instance_indices": px_mm_idx,
		"triangle_indices": px_tri_idx,
		"support_states": px_support_state,
		"support_state_names": SeedVisualCompositionProbe.SUPPORT_STATE_NAMES.duplicate(),
		"world_positions": px_world_pos,
		"normals": px_normals,
		"passed_through_opening_indices": px_opening_idx,
		"opening_id_table": opening_id_table,
	}

	if bool(options.get("materialize_pixels", false)):
		var mat_px: Array[Dictionary] = []
		mat_px.resize(total_pixels)
		var ptbl: Array[String] = probe._node_path_table
		var btbl: Array[String] = probe._building_id_table
		var pctbl: Array[String] = probe._parcel_id_table
		for i: int in range(total_pixels):
			var pi_i: int = px_node_path_idx[i]
			var bi_i: int = px_building_id_idx[i]
			var pci_i: int = px_parcel_id_idx[i]
			var oi_i: int = px_opening_idx[i]
			mat_px[i] = {
				"px": i % width,
				"py": i / width,
				"depth_m": px_depths[i],
				"semantic_class": SeedVisualCompositionProbe.semantic_class_name(px_sem_cls[i]),
				"legacy_semantic_class": SeedVisualCompositionProbe.semantic_class_name(px_legacy_sem_cls[i]),
				"structural_role": SeedVisualCompositionProbe.structural_role_name(px_role_cls[i]),
				"node_id": int(px_inst_ids[i]),
				"node_path": ptbl[pi_i] if (pi_i >= 0 and pi_i < ptbl.size()) else "",
				"building_id": btbl[bi_i] if (bi_i >= 0 and bi_i < btbl.size()) else "",
				"parcel_id": pctbl[pci_i] if (pci_i >= 0 and pci_i < pctbl.size()) else "",
				"multimesh_instance_idx": int(px_mm_idx[i]),
				"triangle_index": int(px_tri_idx[i]),
				"support_state": SeedVisualCompositionProbe.support_state_name(px_support_state[i]),
				"world_pos": px_world_pos[i],
				"normal": px_normals[i],
				"passed_through_opening_id": opening_id_table[oi_i] if (oi_i >= 0 and oi_i < opening_id_table.size()) else "",
			}
		wb["pixels"] = mat_px

	var aggregate_ms: float = float(Time.get_ticks_usec() - t_agg0) / 1000.0
	var total_ms: float = float(Time.get_ticks_usec() - t_start_us) / 1000.0
	var raw_timing: Dictionary = raw["timing_ms"] as Dictionary

	aperture_report.erase("witness_samples_by_opening")

	return {
		"ok": true,
		"schema": "seed_geometry_witness_v1",
		"camera_id": str(raw["camera_id"]),
		"camera": raw["camera"],
		"resolution": {
			"width": width,
			"height": height,
			"total_pixels": total_pixels,
		},
		"roi": raw["roi"],
		# Center ROI metrics (parity-fixed + legacy side-by-side)
		"roi_roof_area_pct": roi_roof_area_pct,
		"roof_area_pct": roi_roof_area_pct,
		"legacy_roi_roof_area_pct": legacy_roi_roof_area_pct,
		"legacy_roof_area_pct": legacy_roi_roof_area_pct,
		"roi_roof_parity_delta_pp": _r2(roi_roof_area_pct - legacy_roi_roof_area_pct),
		"roi_semantic_classes": roi_sem_pct,
		"legacy_roi_semantic_classes": roi_legacy_sem_pct,
		"roi_structural_roles": roi_role_pct,
		"roi_building_and_citadel_pct": roi_bldg_citadel_pct,
		# Full-frame metrics (strictly unoccluded visible pixels only)
		"full_frame_roof_area_pct": full_roof_area_pct,
		"legacy_full_frame_roof_area_pct": legacy_full_roof_area_pct,
		"full_frame_roof_parity_delta_pp": _r2(full_roof_area_pct - legacy_full_roof_area_pct),
		"full_frame_semantic_classes": full_sem_pct,
		"visible_pct_by_semantic_class": full_sem_pct,
		"legacy_full_frame_semantic_classes": full_legacy_sem_pct,
		"full_frame_structural_roles": full_role_pct,
		"building_and_citadel_pct": bldg_citadel_pct,
		"citadel_screen_height_pct": citadel_h_pct,
		"citadel_screen_width_pct": citadel_w_pct,
		"citadel_area_pct": citadel_area_pct,
		"max_contiguous_blank_wall_pct": max_blank_wall_pct,
		"total_blank_wall_pct": total_blank_wall_pct,
		"blank_wall_largest_component": blank_comp,
		"bare_paving_pct": bare_paving_pct,
		"true_building_roof_depth_layers": true_bands.size(),
		"true_building_depth_bands_m": true_bands,
		"true_building_depth_band_witnesses": depth_band_witnesses,
		"columns_with_3plus_building_layers_pct": cols_3plus_pct,
		"max_column_building_layers": max_col_layers,
		"mean_column_building_layers": _r2(float(sum_col_layers) / float(maxi(width, 1))),
		"blank_wall_depth_layers": blank_bands.size(),
		"arcade_wall_depth_layers": arcade_bands.size(),
		# Per-building, per-instance, per-parcel, per-support & aperture witness tables
		"buildings": buildings_out,
		"instances": instances_out,
		"parcels": parcels_out,
		"support_summary": support_summary,
		"verified_supported_count": verified_cnt,
		"unverified_support_count": unverified_cnt,
		"floating_gap_detected_count": floating_cnt,
		"max_gap_m": agg_max_gap,
		"gap_status": agg_gap_status,
		"bridge_arch_openings": aperture_report,
		# Traceable per-metric provenance
		"witness_samples": witness_samples,
		"witness_buffer": wb,
		"scene_stats": {
			"extracted_entries": entries.size(),
			"visible_instances_count": instances_out.size(),
			"visible_buildings_count": buildings_out.size(),
			"visible_parcels_count": parcels_out.size(),
			"occluded_extracted_buildings_count": occluded_bldg_count,
			"multimesh_roof_pixels_recovered": recovered_mm_roof_px,
			"total_scene_triangles": probe._total_scene_tris,
			"multimesh": probe._multimesh_stats.duplicate(true),
		},
		"timing_ms": {
			"extract_ms": float(raw_timing["extract_ms"]),
			"frustum_cull_ms": float(raw_timing["frustum_cull_ms"]),
			"raster_ms": float(raw_timing["raster_ms"]),
			"aggregate_ms": _r2(aggregate_ms),
			"total_ms": _r2(total_ms),
		},
	}


# ------------------------------------------------------------------------------
# Bridge Arch Opening & Hollow Aperture Pass-Through Verification
# ------------------------------------------------------------------------------

func _evaluate_bridge_arch_openings(
	probe: SeedVisualCompositionProbe,
	raw: Dictionary,
	px_sem_cls: PackedInt32Array,
	px_depths: PackedFloat32Array,
	px_inst_ids: PackedInt64Array,
	px_entry_idx: PackedInt32Array,
	px_tri_idx: PackedInt32Array,
	px_world_pos: PackedVector3Array,
	px_role_cls: PackedInt32Array,
	px_support_state: PackedInt32Array,
	px_opening_idx: PackedInt32Array,
	opening_id_table: Array[String],
	max_samples: int
) -> Dictionary:
	var apertures: Array[Dictionary] = probe._hollow_apertures
	if apertures.is_empty():
		return {
			"declared_count": 0,
			"visible_open_count": 0,
			"blocked_count": 0,
			"aperture_through_pixels_total": 0,
			"openings": [],
			"witness_samples_by_opening": {},
		}

	var width: int = int(raw["width"])
	var height: int = int(raw["height"])
	var cam_pos: Vector3 = raw["cam_pos"] as Vector3
	var forward: Vector3 = raw["forward"] as Vector3
	var right: Vector3 = raw["right"] as Vector3
	var up: Vector3 = raw["up"] as Vector3
	var tan_half_h: float = float(raw["tan_half_h"])
	var tan_half_v: float = float(raw["tan_half_v"])
	var near_m: float = float(raw["near_m"])
	var far_m: float = float(raw["far_m"])
	var entries: Array[Dictionary] = probe._entries

	var openings_out: Array[Dictionary] = []
	var ws_by_op: Dictionary = {}
	var visible_open_count: int = 0
	var blocked_count: int = 0
	var total_through_px: int = 0

	for oi: int in range(apertures.size()):
		var ap: Dictionary = apertures[oi]
		var op_id: String = str(ap["id"])
		opening_id_table.append(op_id)
		var waabb: AABB = ap["world_aabb"] as AABB
		var ctr: Vector3 = ap["center_world"] as Vector3

		# Project aperture AABB to screen bounds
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
					min_z = minf(min_z, zc)
					max_z = maxf(max_z, zc)
					if zc <= near_m:
						behind_near = true
					else:
						var uc: float = rel.dot(right) / (zc * tan_half_h)
						var vc: float = rel.dot(up) / (zc * tan_half_v)
						min_u = minf(min_u, uc)
						max_u = maxf(max_u, uc)
						min_v = minf(min_v, vc)
						max_v = maxf(max_v, vc)

		var in_frustum: bool = (max_z > near_m and min_z < far_m)
		if behind_near:
			min_u = -1.0
			max_u = 1.0
			min_v = -1.0
			max_v = 1.0
		elif max_u < -1.0 or min_u > 1.0 or max_v < -1.0 or min_v > 1.0:
			in_frustum = false

		var through_px: int = 0
		var blocked_px: int = 0
		var fg_occluded_px: int = 0
		var behind_classes: Dictionary = {}
		var blocked_by_nid: int = 0
		var blocked_by_sem: String = ""
		var through_samples: Array[Dictionary] = []

		if in_frustum:
			var px0: int = clampi(int(floor((clampf(min_u, -1.0, 1.0) + 1.0) * 0.5 * float(width))), 0, width - 1)
			var px1: int = clampi(int(floor((clampf(max_u, -1.0, 1.0) + 1.0) * 0.5 * float(width))), 0, width - 1)
			var py0: int = clampi(int(floor((1.0 - clampf(max_v, -1.0, 1.0)) * 0.5 * float(height))), 0, height - 1)
			var py1: int = clampi(int(floor((1.0 - clampf(min_v, -1.0, 1.0)) * 0.5 * float(height))), 0, height - 1)

			for py: int in range(py0, py1 + 1):
				var ndc_v: float = 1.0 - ((float(py) + 0.5) / float(height)) * 2.0
				var row_base: int = py * width
				for px: int in range(px0, px1 + 1):
					var ndc_u: float = ((float(px) + 0.5) / float(width)) * 2.0 - 1.0
					var dir: Vector3 = (forward + right * (ndc_u * tan_half_h) + up * (ndc_v * tan_half_v)).normalized()
					var inv_dx: float = 1.0 / dir.x if absf(dir.x) > 1e-9 else 1e18
					var inv_dy: float = 1.0 / dir.y if absf(dir.y) > 1e-9 else 1e18
					var inv_dz: float = 1.0 / dir.z if absf(dir.z) > 1e-9 else 1e18
					var tr: Vector2 = SeedVisualCompositionProbe._ray3d_aabb(cam_pos, inv_dx, inv_dy, inv_dz, waabb, far_m)
					if tr.x > tr.y:
						continue
					var pidx: int = row_base + px
					var sc: int = px_sem_cls[pidx]
					var depth_m: float = px_depths[pidx]
					if sc == SeedVisualCompositionProbe.SEM_SKY or depth_m > tr.y - 0.05:
						through_px += 1
						total_through_px += 1
						px_opening_idx[pidx] = oi
						var sname: String = SeedVisualCompositionProbe.semantic_class_name(sc)
						behind_classes[sname] = int(behind_classes.get(sname, 0)) + 1
						if through_samples.size() < max_samples:
							var tw: Dictionary = _make_pixel_witness(
								pidx, width, entries, px_entry_idx, px_tri_idx,
								px_sem_cls, px_role_cls, px_depths, px_world_pos, px_support_state
							)
							tw["opening_id"] = op_id
							tw["aperture_t_enter_m"] = _r2(tr.x)
							tw["aperture_t_exit_m"] = _r2(tr.y)
							through_samples.append(tw)
					elif depth_m >= tr.x - 0.15 and depth_m <= tr.y + 0.15:
						blocked_px += 1
						if blocked_by_nid == 0:
							blocked_by_nid = int(px_inst_ids[pidx])
							blocked_by_sem = SeedVisualCompositionProbe.semantic_class_name(sc)
					else:
						fg_occluded_px += 1

		var pass_through_ok: bool = (through_px > 0 and blocked_px == 0)
		if pass_through_ok:
			visible_open_count += 1
		elif blocked_px > 0:
			blocked_count += 1

		ws_by_op[op_id] = through_samples
		openings_out.append({
			"opening_id": op_id,
			"kind": str(ap["kind"]),
			"is_bridge": bool(ap["is_bridge"]),
			"owner_node_id": int(ap["owner_node_id"]),
			"owner_node_path": str(ap["owner_node_path"]),
			"center_world": [_r2(ctr.x), _r2(ctr.y), _r2(ctr.z)],
			"in_frustum": in_frustum,
			"aperture_pixels_through": through_px,
			"blocked_pixels": blocked_px,
			"foreground_occluded_pixels": fg_occluded_px,
			"pass_through_verified": pass_through_ok,
			"behind_semantic_classes": behind_classes,
			"blocked_by_node_id": blocked_by_nid,
			"blocked_by_semantic_class": blocked_by_sem,
			"sample_through_witness": through_samples[0] if not through_samples.is_empty() else {},
		})

	return {
		"declared_count": apertures.size(),
		"visible_open_count": visible_open_count,
		"blocked_count": blocked_count,
		"aperture_through_pixels_total": total_through_px,
		"openings": openings_out,
		"witness_samples_by_opening": ws_by_op,
	}


# ------------------------------------------------------------------------------
# Connected Component, Depth Band & Witness Record Helpers
# ------------------------------------------------------------------------------

func _find_largest_contiguous_component_with_witnesses(
	width: int,
	height: int,
	px_sem_cls: PackedInt32Array,
	px_asset_idx: PackedInt32Array,
	asset_table: Array[String],
	target_sem: int,
	max_samples: int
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
	var best_pidxs: Array[int] = []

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
		var local_samples: Array[int] = []

		while qh < qt:
			var cur: int = queue[qh]
			qh += 1
			cnt += 1
			if local_samples.size() < max_samples:
				local_samples.append(cur)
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
			best_pidxs = local_samples
			var dom_ai: int = -1
			var dom_c: int = -1
			for k_v: Variant in local_assets.keys():
				var c_v: int = int(local_assets[k_v])
				if c_v > dom_c:
					dom_c = c_v
					dom_ai = int(k_v)
			best_dom_asset = asset_table[dom_ai] if (dom_ai >= 0 and dom_ai < asset_table.size()) else ""

	return {
		"pixel_count": best_cnt,
		"component_count": comp_count,
		"bbox_px": best_bbox,
		"dominant_asset_id": best_dom_asset,
		"witness_pidxs": best_pidxs,
	}


func _cluster_depth_bands_with_witnesses(
	depth_px: Array[Vector2],
	ratio_thresh: float,
	abs_thresh_m: float,
	min_count: int
) -> Dictionary:
	var bands: Array[float] = []
	var witness_pidxs: Array[int] = []
	var band_counts: Array[int] = []
	if depth_px.is_empty():
		return {
			"bands": bands,
			"witness_pidxs": witness_pidxs,
			"band_counts": band_counts,
		}

	var sorted: Array[Vector2] = depth_px.duplicate()
	sorted.sort_custom(func(a: Vector2, b: Vector2) -> bool:
		return a.x < b.x
	)

	var cur_anchor: float = sorted[0].x
	var cur_group: Array[Vector2] = [sorted[0]]
	for i: int in range(1, sorted.size()):
		var item: Vector2 = sorted[i]
		if item.x >= cur_anchor * ratio_thresh and (item.x - cur_anchor) >= abs_thresh_m:
			if cur_group.size() >= min_count:
				var mid_v: Vector2 = cur_group[cur_group.size() / 2]
				bands.append(_r1(mid_v.x))
				witness_pidxs.append(int(mid_v.y))
				band_counts.append(cur_group.size())
			cur_anchor = item.x
			cur_group = [item]
		else:
			cur_group.append(item)

	if cur_group.size() >= min_count:
		var mid_last: Vector2 = cur_group[cur_group.size() / 2]
		bands.append(_r1(mid_last.x))
		witness_pidxs.append(int(mid_last.y))
		band_counts.append(cur_group.size())

	return {
		"bands": bands,
		"witness_pidxs": witness_pidxs,
		"band_counts": band_counts,
	}


func _make_pixel_witness(
	pidx: int,
	width: int,
	entries: Array[Dictionary],
	px_entry_idx: PackedInt32Array,
	px_tri_idx: PackedInt32Array,
	px_sem_cls: PackedInt32Array,
	px_role_cls: PackedInt32Array,
	px_depths: PackedFloat32Array,
	px_world_pos: PackedVector3Array,
	px_support_state: PackedInt32Array
) -> Dictionary:
	if pidx < 0 or pidx >= px_entry_idx.size():
		return {}
	var ei: int = px_entry_idx[pidx]
	var wp: Vector3 = px_world_pos[pidx]
	var px: int = pidx % width
	var py: int = pidx / width
	if ei < 0 or ei >= entries.size():
		return {
			"px": px,
			"py": py,
			"node_id": 0,
			"node_path": "",
			"triangle_index": -1,
			"world_pos": [0.0, 0.0, 0.0],
			"depth_m": _r2(px_depths[pidx]),
			"semantic_class": SeedVisualCompositionProbe.semantic_class_name(px_sem_cls[pidx]),
			"structural_role": SeedVisualCompositionProbe.structural_role_name(px_role_cls[pidx]),
			"building_id": "",
			"parcel_id": "",
			"multimesh_instance_idx": -1,
			"support_state": SUPPORT_NOT_APPLICABLE,
		}
	var e: Dictionary = entries[ei]
	return {
		"px": px,
		"py": py,
		"node_id": int(e["instance_id"]),
		"node_path": str(e["node_path"]),
		"triangle_index": int(px_tri_idx[pidx]),
		"world_pos": [_r3(wp.x), _r3(wp.y), _r3(wp.z)],
		"depth_m": _r2(px_depths[pidx]),
		"semantic_class": SeedVisualCompositionProbe.semantic_class_name(px_sem_cls[pidx]),
		"structural_role": SeedVisualCompositionProbe.structural_role_name(px_role_cls[pidx]),
		"building_id": str(e["building_id"]),
		"parcel_id": str(e["parcel_id"]),
		"multimesh_instance_idx": int(e["multimesh_instance_idx"]),
		"support_state": SeedVisualCompositionProbe.support_state_name(px_support_state[pidx]),
	}


func _make_witness_list(
	pidxs: Array[int],
	width: int,
	entries: Array[Dictionary],
	px_entry_idx: PackedInt32Array,
	px_tri_idx: PackedInt32Array,
	px_sem_cls: PackedInt32Array,
	px_role_cls: PackedInt32Array,
	px_depths: PackedFloat32Array,
	px_world_pos: PackedVector3Array,
	px_support_state: PackedInt32Array
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for pidx: int in pidxs:
		out.append(_make_pixel_witness(
			pidx, width, entries, px_entry_idx, px_tri_idx,
			px_sem_cls, px_role_cls, px_depths, px_world_pos, px_support_state
		))
	return out


static func _r1(v: float) -> float:
	return snappedf(v, 0.1)


static func _r2(v: float) -> float:
	return snappedf(v, 0.01)


static func _r3(v: float) -> float:
	return snappedf(v, 0.001)

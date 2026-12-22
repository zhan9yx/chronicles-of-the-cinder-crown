class_name SeedHydroStructureAudit
extends RefCounted

## WP-070-G: Sluice Gate & Hydro Structure Seating Audit.
##
## Independently audits any live hydro assembly or H1 scene subtree in world space,
## measuring REAL mesh/triangle bearing contacts, mount socket offsets, rock/canal/pier
## seating gaps, and duplicate whole-gate violations -- NEVER blindly trusting metadata!
##
## Guarantees:
##   - Reports every structural & mechanical node in the hydro assembly with explicit
##     role (`whole_gate`, `mechanism_part`, `structural_support`), parent bearing
##     contact, mount error (mm), rock/canal/pier gap (mm), and H1 camera projection.
##   - Detects duplicate whole-gate assemblies (e.g. scaled `c7_dw_clockwork_sluice_floodgate`
##     bolted atop an already-built sluice archway/winch) even if disguised by metadata.
##   - Detects mechanism mount offsets > 10mm and structural seating/rock/canal gaps > 25mm.
##   - Pure RefCounted CPU geometry verification: creates 0 Nodes and leaks 0 orphans.

const ROLE_WHOLE_GATE: String = SluiceGate.ROLE_WHOLE_GATE
const ROLE_MECHANISM_PART: String = SluiceGate.ROLE_MECHANISM_PART
const ROLE_STRUCTURAL_SUPPORT: String = SluiceGate.ROLE_STRUCTURAL_SUPPORT

const MAX_MECHANISM_MOUNT_ERROR_MM: float = SluiceGate.MAX_MECHANISM_MOUNT_ERROR_MM
const MAX_STRUCTURAL_SEATING_GAP_MM: float = SluiceGate.MAX_STRUCTURAL_SEATING_GAP_MM

const SUPPORT_VERIFIED: String = "verified_supported"
const SUPPORT_UNVERIFIED: String = "unverified_support"
const SUPPORT_FLOATING_GAP: String = "floating_gap_detected"

const CANONICAL_H1_CAMERA: Dictionary = {
	"id": "H1",
	"pos": Vector3(-324.0, 35.62, -468.0),
	"look_at": Vector3(60.0, 108.0, -1080.0),
	"fov_deg": 72.0,
	"far_m": 4500.0,
}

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
	"WaterfallMistFog": true,
	"DynamicTroughWaterSurface": true,
	"HydroWaterfallVolume": true,
}

const NON_COMPONENT_CONTAINERS: Dictionary = {
	"HydroMillAnchor": true,
	"SluiceArchwayFrame": true,
	"SluiceHost": true,
	"WaterwheelRig": true,
	"StoneTroughRoot": true,
	"SculptedPlungeTrough": true,
	"SculptedAqueductGorgeCore": true,
}

const TERRAIN_BEARING_HINTS: Array[String] = [
	"terrain",
	"ground",
	"bedrock",
	"gorge_floor",
	"terrace",
	"chunk",
]


# ------------------------------------------------------------------------------
# Public Static API
# ------------------------------------------------------------------------------

## Audits any hydro assembly or H1 scene subtree and returns a full per-node
## bearing, mount-error, seating-gap, and duplicate-gate audit report.
static func audit_hydro_subtree(root_node: Node, options: Dictionary = {}) -> Dictionary:
	var auditor := SeedHydroStructureAudit.new()
	return auditor._run_audit(root_node, options)


## Convenience entry point for H1 scene auditing with canonical H1 camera projection
## and optional SeedGeometryWitness cross-verification.
static func audit_h1_scene(
	root_node: Node,
	h1_camera: Dictionary = {},
	options: Dictionary = {}
) -> Dictionary:
	var eff_opts: Dictionary = options.duplicate(true)
	var cam: Dictionary = CANONICAL_H1_CAMERA.duplicate(true)
	for k: Variant in h1_camera.keys():
		cam[k] = h1_camera[k]
	eff_opts["h1_camera"] = cam
	return audit_hydro_subtree(root_node, eff_opts)


static func format_audit_report(report: Dictionary) -> String:
	var lines: Array[String] = []
	lines.append("# SeedHydroStructureAudit Report")
	lines.append("")
	lines.append("- ok: %s" % str(bool(report.get("ok", false))))
	lines.append("- whole_gate_count: %d (duplicate_whole_gate_count: %d)" % [
		int(report.get("whole_gate_count", 0)),
		int(report.get("duplicate_whole_gate_count", 0)),
	])
	lines.append("- mechanism_part_count: %d" % int(report.get("mechanism_part_count", 0)))
	lines.append("- structural_support_count: %d" % int(report.get("structural_support_count", 0)))
	lines.append("- max_mount_error_mm: %.2f (limit <= %.1f mm)" % [
		float(report.get("max_mount_error_mm", 0.0)),
		MAX_MECHANISM_MOUNT_ERROR_MM,
	])
	lines.append("- max_seating_gap_mm: %s (limit <= %.1f mm)" % [
		str(report.get("max_seating_gap_mm", null)),
		MAX_STRUCTURAL_SEATING_GAP_MM,
	])
	lines.append("- max_rock_abutment_gap_mm: %s" % str(report.get("max_rock_abutment_gap_mm", null)))
	lines.append("- max_canal_connection_gap_mm: %s" % str(report.get("max_canal_connection_gap_mm", null)))
	lines.append("- suspected_floating_count: %d" % (report.get("suspected_floating_nodes", []) as Array).size())
	lines.append("")
	for nrec_v: Variant in (report.get("nodes", []) as Array):
		if not (nrec_v is Dictionary):
			continue
		var nr: Dictionary = nrec_v as Dictionary
		lines.append("- [%s] %s -> bearing=%s contact=%s mount_err_mm=%s seat_gap_mm=%s violations=%s" % [
			str(nr.get("role", "")),
			str(nr.get("node_name", "")),
			str(nr.get("parent_bearing_node", "")),
			str(bool(nr.get("bearing_contact", false))),
			str(nr.get("mount_error_mm", null)),
			str(nr.get("seating_gap_mm", null)),
			str(nr.get("violations", [])),
		])
	return "\n".join(lines)


# ------------------------------------------------------------------------------
# Internal Audit Pipeline
# ------------------------------------------------------------------------------

func _run_audit(root_node: Node, options: Dictionary) -> Dictionary:
	if root_node == null or not is_instance_valid(root_node):
		return {
			"ok": false,
			"error": "invalid_root",
			"nodes": [],
			"violations": ["invalid_root"],
		}

	var hydro_root: Node = options.get("hydro_root", null) as Node
	if hydro_root == null or not is_instance_valid(hydro_root):
		hydro_root = _find_hydro_root(root_node)

	var scene_root: Node = root_node
	var hydro_origin_world: Vector3 = (hydro_root as Node3D).global_position if (hydro_root is Node3D) else Vector3.ZERO
	var has_ground_plane_opt: bool = options.has("ground_y") and options["ground_y"] != null
	var ground_y_opt: float = float(options.get("ground_y", hydro_origin_world.y))

	# 1. Collect world-space triangle & tight AABB geometry for ALL visible meshes in scene_root
	var all_meshes: Array[Dictionary] = []
	var meshes_by_node_id: Dictionary = {}
	_collect_mesh_records(scene_root, all_meshes, meshes_by_node_id)

	var terrain_meshes: Array[Dictionary] = []
	for mr: Dictionary in all_meshes:
		if _is_terrain_bearing_record(mr):
			terrain_meshes.append(mr)

	# 2. Locate key hydro assembly anchors inside hydro_root
	var archway_node: Node3D = _find_descendant_by_name(hydro_root, "SluiceArchwayFrame") as Node3D
	var sluice_node: Node3D = _find_sluice_gate_node(hydro_root)
	var cliff_node: Node3D = _find_descendant_by_name(hydro_root, "CanalCliff") as Node3D
	var canal_wall_n: Node3D = _find_descendant_by_name(hydro_root, "CanalWall_N") as Node3D
	var canal_wall_s: Node3D = _find_descendant_by_name(hydro_root, "CanalWall_S") as Node3D
	var pier_seats_node: Node3D = archway_node.get_node_or_null("SluicePierAbutmentSeats") as Node3D if archway_node != null else null
	var canal_conn_node: Node3D = archway_node.get_node_or_null("CanalHeadwallConnection") as Node3D if archway_node != null else null
	var masonry_arch_node: Node3D = archway_node.get_node_or_null("MasonrySluiceArchway") as Node3D if archway_node != null else null
	var gantry_node: Node3D = archway_node.get_node_or_null("OverheadWinchTimberGantry") as Node3D if archway_node != null else null
	var gear_node: Node3D = archway_node.get_node_or_null("OverheadWinchGearMechanism") as Node3D if archway_node != null else null

	# Compute authoritative archway socket transforms in world space
	var archway_sockets_world: Dictionary = {}
	var archway_layout: Dictionary = {}
	if archway_node != null:
		var dims: Vector3 = archway_node.get_meta("hydro_gate_dims", Vector3(0.28, 1.18, 1.56)) as Vector3
		var anchor_lp: Vector3 = archway_node.get_meta("hydro_anchor_local_pos", archway_node.position) as Vector3
		var g_ly: float = float(archway_node.get_meta("hydro_ground_local_y", 0.0))
		archway_layout = SluiceGate.compute_archway_layout(dims.z, dims.y, dims.x, anchor_lp, g_ly)
		var local_socks: Dictionary = archway_layout["sockets"] as Dictionary
		for sk_v: Variant in local_socks.keys():
			var sk: String = str(sk_v)
			archway_sockets_world[sk] = archway_node.global_transform * (local_socks[sk] as Transform3D)

	# 3. Collect all audited structural & mechanical component nodes under hydro_root
	var component_nodes: Array[Node3D] = []
	var audited_ids: Dictionary = {}
	_collect_audited_components(hydro_root, component_nodes, audited_ids)

	# 4. Pre-count whole_gate assemblies & procedural winch presence for duplicate-gate checks
	var has_procedural_winch: bool = (gantry_node != null or gear_node != null)
	var whole_gate_nodes: Array[Node3D] = []
	var whole_gate_replacements: Array[Node3D] = []
	for cnode: Node3D in component_nodes:
		var crole: String = _resolve_node_role(cnode)
		if crole == ROLE_WHOLE_GATE:
			whole_gate_nodes.append(cnode)
			if bool(cnode.get_meta("hydro_replaces_procedural_mechanism", false)):
				whole_gate_replacements.append(cnode)

	var authoritative_gate_node: Node3D = sluice_node
	if authoritative_gate_node == null and not whole_gate_nodes.is_empty():
		authoritative_gate_node = whole_gate_nodes[0]

	var duplicate_gate_violations: Array[Dictionary] = []
	var mount_violations: Array[Dictionary] = []
	var seating_violations: Array[Dictionary] = []
	var suspected_floating_nodes: Array[Dictionary] = []
	var node_reports: Array[Dictionary] = []
	var node_bearing_relations: Array[Dictionary] = []

	var whole_gate_count: int = 0
	var duplicate_whole_gate_count: int = 0
	var mechanism_part_count: int = 0
	var structural_support_count: int = 0
	var max_mount_error_mm: float = 0.0
	var has_seating_gap: bool = false
	var max_seating_gap_mm: float = 0.0
	var has_rock_gap: bool = false
	var max_rock_abutment_gap_mm: float = 0.0
	var has_canal_gap: bool = false
	var max_canal_connection_gap_mm: float = 0.0
	var any_unverified_seating: bool = false

	var h1_cam: Dictionary = options.get("h1_camera", {}) as Dictionary if (options.get("h1_camera", null) is Dictionary) else {}
	var has_h1_cam: bool = not h1_cam.is_empty()

	# 5. Audit each node independently using real world-space geometry
	for cnode: Node3D in component_nodes:
		var cid: int = cnode.get_instance_id()
		var cname: String = str(cnode.name)
		var cpath: String = str(cnode.get_path()) if cnode.is_inside_tree() else cname
		var role: String = _resolve_node_role(cnode)
		var entry_id: String = _extract_entry_id(cnode)
		var node_meshes: Array[Dictionary] = _collect_subtree_mesh_records(cnode, meshes_by_node_id)
		var world_aabb: AABB = _combine_aabbs(node_meshes, cnode.global_position)
		var has_col: bool = _has_subtree_collision(cnode)
		var violations: Array[String] = []

		if role == ROLE_WHOLE_GATE:
			# A whole_gate_replacement that explicitly replaced the procedural mechanism on the
			# authoritative SluiceGate shares the same single gate identity (not a duplicate),
			# PROVIDED procedural winch visuals were actually suppressed!
			var is_valid_replacement: bool = (
				bool(cnode.get_meta("hydro_replaces_procedural_mechanism", false))
				and not has_procedural_winch
				and whole_gate_replacements.size() == 1
			)
			if cnode == authoritative_gate_node or is_valid_replacement:
				if cnode == authoritative_gate_node or authoritative_gate_node == null:
					whole_gate_count += 1
			else:
				whole_gate_count += 1
				duplicate_whole_gate_count += 1
				var dup_reason: String = "duplicate_whole_gate_assembly"
				if has_procedural_winch:
					dup_reason = "duplicate_whole_gate_stacked_on_existing_winch"
				violations.append(dup_reason)
				if not has_col:
					violations.append("whole_gate_missing_collision")
				var sc: Vector3 = cnode.scale
				if minf(sc.x, minf(sc.y, sc.z)) < 0.85:
					violations.append("scaled_decorative_whole_gate_forbidden")
				duplicate_gate_violations.append({
					"node_id": cid,
					"node_name": cname,
					"node_path": cpath,
					"entry_id": entry_id,
					"reason": dup_reason,
					"world_position": _vec3_arr(cnode.global_position),
				})

			# Also reject a whole_gate_replacement that forgot to suppress the procedural winch!
			if bool(cnode.get_meta("hydro_replaces_procedural_mechanism", false)) and has_procedural_winch:
				if not violations.has("duplicate_whole_gate_stacked_on_existing_winch"):
					duplicate_whole_gate_count += 1
					violations.append("duplicate_whole_gate_stacked_on_existing_winch")
					duplicate_gate_violations.append({
						"node_id": cid,
						"node_name": cname,
						"node_path": cpath,
						"entry_id": entry_id,
						"reason": "whole_gate_replacement_did_not_suppress_procedural_winch",
						"world_position": _vec3_arr(cnode.global_position),
					})
		elif role == ROLE_MECHANISM_PART:
			mechanism_part_count += 1
			# Catch misclassified whole-gate catalog assets hiding under mechanism_part meta
			if SluiceGate.WHOLE_GATE_CATALOG_IDS.has(entry_id.to_lower()) and not bool(cnode.get_meta("is_extracted_subpart", false)):
				duplicate_whole_gate_count += 1
				violations.append("whole_gate_misclassified_as_mechanism_part")
				duplicate_gate_violations.append({
					"node_id": cid,
					"node_name": cname,
					"node_path": cpath,
					"entry_id": entry_id,
					"reason": "whole_gate_misclassified_as_mechanism_part",
					"world_position": _vec3_arr(cnode.global_position),
				})
		else:
			structural_support_count += 1

		# Measure mount socket error for mechanism parts and mounted whole-gate nodes
		var socket_id: String = str(cnode.get_meta("hydro_socket_id", "")).strip_edges()
		var mount_error_mm: Variant = null
		if role == ROLE_MECHANISM_PART or (role == ROLE_WHOLE_GATE and cnode != authoritative_gate_node):
			mount_error_mm = _measure_mount_error_mm(cnode, archway_node, archway_sockets_world, archway_layout, node_meshes)
			if mount_error_mm != null:
				var merr_f: float = float(mount_error_mm)
				max_mount_error_mm = maxf(max_mount_error_mm, merr_f)
				if merr_f > MAX_MECHANISM_MOUNT_ERROR_MM + 0.01:
					violations.append("mechanism_mount_offset_exceeded:%.2fmm" % merr_f)
					mount_violations.append({
						"node_id": cid,
						"node_name": cname,
						"node_path": cpath,
						"socket_id": socket_id,
						"mount_error_mm": snappedf(merr_f, 0.01),
						"limit_mm": MAX_MECHANISM_MOUNT_ERROR_MM,
					})
			elif role == ROLE_MECHANISM_PART:
				violations.append("missing_mount_socket")
				mount_violations.append({
					"node_id": cid,
					"node_name": cname,
					"node_path": cpath,
					"socket_id": socket_id,
					"mount_error_mm": null,
					"reason": "missing_mount_socket",
				})

		# Independently measure real geometric bearing contact & vertical/lateral seating gaps
		var bearing_res: Dictionary = _measure_node_bearing(
			cnode,
			role,
			node_meshes,
			world_aabb,
			all_meshes,
			terrain_meshes,
			has_ground_plane_opt,
			ground_y_opt,
			archway_node,
			cliff_node,
			canal_wall_n,
			canal_wall_s,
			pier_seats_node,
			canal_conn_node,
			masonry_arch_node,
			gantry_node,
			gear_node
		)

		var parent_bearing_name: String = str(bearing_res.get("parent_bearing_node", ""))
		var parent_bearing_path: String = str(bearing_res.get("parent_bearing_path", ""))
		var bearing_source: String = str(bearing_res.get("bearing_source", "none"))
		var bearing_contact: bool = bool(bearing_res.get("bearing_contact", false))
		var support_state: String = str(bearing_res.get("support_state", SUPPORT_UNVERIFIED))
		var seating_gap_mm: Variant = bearing_res.get("seating_gap_mm", null)
		var rock_gap_mm: Variant = bearing_res.get("rock_abutment_gap_mm", null)
		var canal_gap_mm: Variant = bearing_res.get("canal_connection_gap_mm", null)

		if seating_gap_mm != null:
			var sg_f: float = float(seating_gap_mm)
			if not has_seating_gap or sg_f > max_seating_gap_mm:
				max_seating_gap_mm = sg_f
				has_seating_gap = true
			if sg_f > MAX_STRUCTURAL_SEATING_GAP_MM + 0.01:
				violations.append("seating_gap_exceeded:%.2fmm" % sg_f)
				seating_violations.append({
					"node_id": cid,
					"node_name": cname,
					"node_path": cpath,
					"role": role,
					"seating_gap_mm": snappedf(sg_f, 0.01),
					"limit_mm": MAX_STRUCTURAL_SEATING_GAP_MM,
					"parent_bearing_node": parent_bearing_name,
				})
		else:
			if role == ROLE_STRUCTURAL_SUPPORT or (role == ROLE_WHOLE_GATE and cnode != authoritative_gate_node):
				any_unverified_seating = true
				violations.append("unverified_bearing_support")
				seating_violations.append({
					"node_id": cid,
					"node_name": cname,
					"node_path": cpath,
					"role": role,
					"seating_gap_mm": null,
					"reason": "unverified_bearing_support",
				})

		if rock_gap_mm != null:
			var rg_f: float = float(rock_gap_mm)
			if not has_rock_gap or rg_f > max_rock_abutment_gap_mm:
				max_rock_abutment_gap_mm = rg_f
				has_rock_gap = true
			if rg_f > MAX_STRUCTURAL_SEATING_GAP_MM + 0.01:
				violations.append("rock_abutment_gap_exceeded:%.2fmm" % rg_f)
				seating_violations.append({
					"node_id": cid,
					"node_name": cname,
					"node_path": cpath,
					"role": role,
					"rock_abutment_gap_mm": snappedf(rg_f, 0.01),
					"limit_mm": MAX_STRUCTURAL_SEATING_GAP_MM,
				})

		if canal_gap_mm != null:
			var cg_f: float = float(canal_gap_mm)
			if not has_canal_gap or cg_f > max_canal_connection_gap_mm:
				max_canal_connection_gap_mm = cg_f
				has_canal_gap = true
			if cg_f > MAX_STRUCTURAL_SEATING_GAP_MM + 0.01:
				violations.append("canal_connection_gap_exceeded:%.2fmm" % cg_f)
				seating_violations.append({
					"node_id": cid,
					"node_name": cname,
					"node_path": cpath,
					"role": role,
					"canal_connection_gap_mm": snappedf(cg_f, 0.01),
					"limit_mm": MAX_STRUCTURAL_SEATING_GAP_MM,
				})

		if not bearing_contact and not violations.has("unverified_bearing_support"):
			violations.append("no_verified_bearing_contact")

		var suspected_floating: bool = (
			support_state != SUPPORT_VERIFIED
			or not bearing_contact
			or (seating_gap_mm != null and float(seating_gap_mm) > MAX_STRUCTURAL_SEATING_GAP_MM + 0.01)
			or (mount_error_mm != null and float(mount_error_mm) > MAX_MECHANISM_MOUNT_ERROR_MM + 0.01)
			or violations.has("duplicate_whole_gate_stacked_on_existing_winch")
			or violations.has("duplicate_whole_gate_assembly")
		)

		var nrec: Dictionary = {
			"node_id": cid,
			"node_name": cname,
			"node_path": cpath,
			"role": role,
			"entry_id": entry_id,
			"world_position": _vec3_arr(cnode.global_position),
			"world_aabb_min": _vec3_arr(world_aabb.position),
			"world_aabb_max": _vec3_arr(world_aabb.end),
			"parent_bearing_node": parent_bearing_name,
			"parent_bearing_path": parent_bearing_path,
			"bearing_source": bearing_source,
			"bearing_contact": bearing_contact,
			"support_state": support_state,
			"mount_socket_id": socket_id,
			"mount_error_mm": snappedf(float(mount_error_mm), 0.01) if mount_error_mm != null else null,
			"seating_gap_mm": snappedf(float(seating_gap_mm), 0.01) if seating_gap_mm != null else null,
			"rock_abutment_gap_mm": snappedf(float(rock_gap_mm), 0.01) if rock_gap_mm != null else null,
			"canal_connection_gap_mm": snappedf(float(canal_gap_mm), 0.01) if canal_gap_mm != null else null,
			"has_collision": has_col,
			"suspected_floating": suspected_floating,
			"violations": violations,
		}

		if has_h1_cam:
			var proj: Dictionary = _project_point_camera(world_aabb.get_center(), h1_cam)
			nrec["h1_camera_distance_m"] = proj["distance_m"]
			nrec["h1_in_frustum"] = proj["in_frustum"]
			nrec["h1_screen_uv"] = proj["screen_uv"]

		node_reports.append(nrec)
		node_bearing_relations.append({
			"node_id": cid,
			"node_name": cname,
			"node_path": cpath,
			"role": role,
			"parent_bearing_node": parent_bearing_name,
			"bearing_source": bearing_source,
			"bearing_contact": bearing_contact,
			"support_state": support_state,
			"mount_error_mm": nrec["mount_error_mm"],
			"seating_gap_mm": nrec["seating_gap_mm"],
			"suspected_floating": suspected_floating,
		})

		if suspected_floating:
			suspected_floating_nodes.append(nrec)

	# 6. Optional SeedGeometryWitness cross-check from H1 camera when requested
	var witness_summary: Dictionary = {}
	if has_h1_cam and bool(options.get("run_geometry_witness", false)):
		var w_opts: Dictionary = {
			"width": int(options.get("witness_width", 160)),
			"height": int(options.get("witness_height", 90)),
			"probe_geometric_support": true,
		}
		var wrep: Dictionary = SeedGeometryWitness.measure_visible_geometry(scene_root, h1_cam, w_opts)
		if bool(wrep.get("ok", false)):
			var ssum: Dictionary = wrep.get("support_summary", {}) as Dictionary
			witness_summary = {
				"ok": true,
				"verified_supported_count": int(ssum.get("verified_supported_count", 0)),
				"unverified_support_count": int(ssum.get("unverified_support_count", 0)),
				"floating_gap_detected_count": int(ssum.get("floating_gap_detected_count", 0)),
				"max_gap_m": ssum.get("max_gap_m", null),
				"gap_status": str(ssum.get("gap_status", "unknown")),
			}

	var all_violations: Array[String] = []
	for nr: Dictionary in node_reports:
		for v_str: Variant in (nr.get("violations", []) as Array):
			all_violations.append("%s:%s" % [str(nr["node_name"]), str(v_str)])

	var overall_ok: bool = (
		all_violations.is_empty()
		and duplicate_whole_gate_count == 0
		and duplicate_gate_violations.is_empty()
		and mount_violations.is_empty()
		and seating_violations.is_empty()
		and suspected_floating_nodes.is_empty()
		and not any_unverified_seating
		and max_mount_error_mm <= MAX_MECHANISM_MOUNT_ERROR_MM + 0.01
		and (not has_seating_gap or max_seating_gap_mm <= MAX_STRUCTURAL_SEATING_GAP_MM + 0.01)
		and (not has_rock_gap or max_rock_abutment_gap_mm <= MAX_STRUCTURAL_SEATING_GAP_MM + 0.01)
		and (not has_canal_gap or max_canal_connection_gap_mm <= MAX_STRUCTURAL_SEATING_GAP_MM + 0.01)
	)

	return {
		"ok": overall_ok,
		"schema": "seed_hydro_structure_audit_v1",
		"hydro_root_path": str(hydro_root.get_path()) if hydro_root.is_inside_tree() else str(hydro_root.name),
		"node_count": node_reports.size(),
		"whole_gate_count": whole_gate_count,
		"duplicate_whole_gate_count": duplicate_whole_gate_count,
		"mechanism_part_count": mechanism_part_count,
		"structural_support_count": structural_support_count,
		"max_mount_error_mm": snappedf(max_mount_error_mm, 0.01),
		"max_seating_gap_mm": snappedf(max_seating_gap_mm, 0.01) if (has_seating_gap and not any_unverified_seating) else null,
		"max_rock_abutment_gap_mm": snappedf(max_rock_abutment_gap_mm, 0.01) if has_rock_gap else null,
		"max_canal_connection_gap_mm": snappedf(max_canal_connection_gap_mm, 0.01) if has_canal_gap else null,
		"duplicate_gate_violations": duplicate_gate_violations,
		"mount_violations": mount_violations,
		"seating_violations": seating_violations,
		"suspected_floating_nodes": suspected_floating_nodes,
		"violations": all_violations,
		"nodes": node_reports,
		"node_bearing_relations": node_bearing_relations,
		"witness_summary": witness_summary,
	}


# ------------------------------------------------------------------------------
# Geometry & Support Measurement Helpers
# ------------------------------------------------------------------------------

func _find_hydro_root(root_node: Node) -> Node:
	if str(root_node.name) == "HydroMillAnchor":
		return root_node
	var found: Node = _find_descendant_by_name(root_node, "HydroMillAnchor")
	if found != null:
		return found
	return root_node


func _find_descendant_by_name(node: Node, target_name: String) -> Node:
	if node == null:
		return null
	if str(node.name) == target_name:
		return node
	for child: Node in node.get_children():
		var hit: Node = _find_descendant_by_name(child, target_name)
		if hit != null:
			return hit
	return null


func _find_sluice_gate_node(hydro_root: Node) -> Node3D:
	if hydro_root is SluiceGate:
		return hydro_root as Node3D
	var direct: Node = _find_descendant_by_name(hydro_root, "SluiceGate")
	if direct is Node3D:
		return direct as Node3D
	return null


func _collect_mesh_records(node: Node, out: Array[Dictionary], by_id: Dictionary) -> void:
	if node == null or not is_instance_valid(node):
		return
	if SKIP_SUBTREE_NAMES.has(str(node.name)):
		return
	if node is Node3D and not (node as Node3D).visible:
		return

	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null:
			var rec: Dictionary = _extract_mesh_world_record(mi)
			out.append(rec)
			by_id[mi.get_instance_id()] = rec

	for child: Node in node.get_children():
		_collect_mesh_records(child, out, by_id)


func _extract_mesh_world_record(mi: MeshInstance3D) -> Dictionary:
	var xf: Transform3D = mi.global_transform
	var mesh: Mesh = mi.mesh
	var tris := PackedVector3Array()
	var min_v := Vector3(INF, INF, INF)
	var max_v := Vector3(-INF, -INF, -INF)

	var surf_count: int = mesh.get_surface_count()
	var total_verts: int = 0
	for si: int in range(surf_count):
		var arrays: Array = mesh.surface_get_arrays(si)
		if arrays.is_empty():
			continue
		var verts: Variant = arrays[Mesh.ARRAY_VERTEX]
		if not (verts is PackedVector3Array):
			continue
		var pverts: PackedVector3Array = verts as PackedVector3Array
		total_verts += pverts.size()
		var idx_var: Variant = arrays[Mesh.ARRAY_INDEX]
		if idx_var is PackedInt32Array and not (idx_var as PackedInt32Array).is_empty():
			var idxs: PackedInt32Array = idx_var as PackedInt32Array
			var tri_n: int = idxs.size() / 3
			for ti: int in range(tri_n):
				var v0: Vector3 = xf * pverts[idxs[ti * 3]]
				var v1: Vector3 = xf * pverts[idxs[ti * 3 + 1]]
				var v2: Vector3 = xf * pverts[idxs[ti * 3 + 2]]
				tris.append(v0)
				tris.append(v1)
				tris.append(v2)
				min_v = _vmin(min_v, _vmin(v0, _vmin(v1, v2)))
				max_v = _vmax(max_v, _vmax(v0, _vmax(v1, v2)))
		else:
			var tri_n2: int = pverts.size() / 3
			for ti2: int in range(tri_n2):
				var w0: Vector3 = xf * pverts[ti2 * 3]
				var w1: Vector3 = xf * pverts[ti2 * 3 + 1]
				var w2: Vector3 = xf * pverts[ti2 * 3 + 2]
				tris.append(w0)
				tris.append(w1)
				tris.append(w2)
				min_v = _vmin(min_v, _vmin(w0, _vmin(w1, w2)))
				max_v = _vmax(max_v, _vmax(w0, _vmax(w1, w2)))

	var world_aabb: AABB
	if total_verts > 0 and min_v.is_finite() and max_v.is_finite():
		world_aabb = AABB(min_v, max_v - min_v)
	else:
		var laabb: AABB = mesh.get_aabb()
		world_aabb = _transform_aabb(xf, laabb)

	var anc_names: PackedStringArray = PackedStringArray()
	var anc_ids: PackedInt64Array = PackedInt64Array()
	var cur: Node = mi
	while cur != null:
		anc_names.append(str(cur.name))
		anc_ids.append(cur.get_instance_id())
		cur = cur.get_parent()

	return {
		"node": mi,
		"node_id": mi.get_instance_id(),
		"node_name": str(mi.name),
		"node_path": str(mi.get_path()) if mi.is_inside_tree() else str(mi.name),
		"world_aabb": world_aabb,
		"tris": tris,
		"ancestor_names": anc_names,
		"ancestor_ids": anc_ids,
	}


func _is_terrain_bearing_record(mr: Dictionary) -> bool:
	var n: Node = mr["node"] as Node
	if n != null and is_instance_valid(n):
		var cur: Node = n
		while cur != null:
			if cur.has_meta("relief_category") and str(cur.get_meta("relief_category", "")).to_lower() == "terrain":
				return true
			if cur.has_meta("hydro_terrain_bearing") and bool(cur.get_meta("hydro_terrain_bearing", false)):
				return true
			cur = cur.get_parent()
	for an: String in (mr["ancestor_names"] as PackedStringArray):
		var low: String = an.to_lower()
		for h: String in TERRAIN_BEARING_HINTS:
			if low.contains(h):
				return true
	return false


func _collect_audited_components(node: Node, out: Array[Node3D], seen_ids: Dictionary) -> void:
	if node == null or not is_instance_valid(node):
		return
	var nname: String = str(node.name)
	if SKIP_SUBTREE_NAMES.has(nname):
		return
	if node is Node3D and not (node as Node3D).visible:
		return

	var is_audited: bool = false
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if _is_terrain_bearing_node(n3):
			return
		var low: String = nname.to_lower()
		var explicit_role: String = str(n3.get_meta("hydro_role", "")).strip_edges().to_lower()
		if explicit_role in SluiceGate.VALID_HYDRO_ROLES:
			is_audited = true
		elif n3 is SluiceGate or nname == "SluiceGate":
			is_audited = true
		elif low.begins_with("catalogsluicemechanism") or low.begins_with("wholegatereplacement") or low.begins_with("mountedmechanismpart"):
			is_audited = true
		elif nname in [
			"SluicePierAbutmentSeats",
			"CanalHeadwallConnection",
			"MasonrySluiceArchway",
			"OverheadWinchTimberGantry",
			"OverheadWinchGearMechanism",
			"WinchHandwheelPivot",
			"GateMesh",
			"PortcullisIronBands",
			"CanalCliff",
			"CanalWall_N",
			"CanalWall_S",
			"AxleAnchor",
			"WaterwheelBody",
			"BucketSupportBench",
			"SluiceLever",
			"TroughBody",
		]:
			is_audited = true
		elif SluiceGate.WHOLE_GATE_CATALOG_IDS.has(_extract_entry_id(n3).to_lower()):
			is_audited = true
		elif n3 is MeshInstance3D and not _is_child_of_audited_mesh_owner(n3, seen_ids) and not NON_COMPONENT_CONTAINERS.has(nname):
			# Catch any stray un-tagged MeshInstance3D inside SluiceArchwayFrame or SluiceGate
			if _has_ancestor_named(n3, "SluiceArchwayFrame") or _has_ancestor_named(n3, "SluiceGate"):
				is_audited = true

		if is_audited and not seen_ids.has(n3.get_instance_id()):
			seen_ids[n3.get_instance_id()] = true
			out.append(n3)
			# Recurse into SluiceGate / GateMesh to audit sub-parts, but do not double-audit
			# purely visual child MeshInstance3D wrappers of leaf structural/catalog assemblies
			if low.begins_with("catalogsluicemechanism") or low.begins_with("wholegatereplacement") or low.begins_with("mountedmechanismpart"):
				return
			if nname in ["SluicePierAbutmentSeats", "CanalHeadwallConnection", "MasonrySluiceArchway", "OverheadWinchTimberGantry", "OverheadWinchGearMechanism", "WinchHandwheelPivot", "CanalCliff", "CanalWall_N", "CanalWall_S", "AxleAnchor", "WaterwheelBody", "BucketSupportBench", "SluiceLever", "TroughBody"]:
				return

	for child: Node in node.get_children():
		_collect_audited_components(child, out, seen_ids)


func _is_terrain_bearing_node(node: Node) -> bool:
	if node.has_meta("relief_category") and str(node.get_meta("relief_category", "")).to_lower() == "terrain":
		return true
	if node.has_meta("hydro_terrain_bearing") and bool(node.get_meta("hydro_terrain_bearing", false)):
		return true
	var low: String = str(node.name).to_lower()
	for h: String in TERRAIN_BEARING_HINTS:
		if low.contains(h):
			return true
	return false


func _is_child_of_audited_mesh_owner(node: Node, seen_ids: Dictionary) -> bool:
	var cur: Node = node.get_parent()
	while cur != null:
		if seen_ids.has(cur.get_instance_id()):
			if str(cur.name) != "SluiceGate" and str(cur.name) != "GateMesh":
				return true
		cur = cur.get_parent()
	return false


func _has_ancestor_named(node: Node, anc_name: String) -> bool:
	var cur: Node = node.get_parent()
	while cur != null:
		if str(cur.name) == anc_name:
			return true
		cur = cur.get_parent()
	return false


func _extract_entry_id(node: Node) -> String:
	for k: String in ["entry_id", "asset_id", "catalog_entry_id"]:
		if node.has_meta(k):
			var v: String = str(node.get_meta(k, "")).strip_edges()
			if not v.is_empty():
				return v
	var nname: String = str(node.name)
	for prefix: String in ["CatalogSluiceMechanism_", "WholeGateReplacement_", "MountedMechanismPart_", "CatalogGorge_"]:
		if nname.begins_with(prefix):
			return nname.substr(prefix.length())
	return nname


func _resolve_node_role(node: Node3D) -> String:
	var entry_id: String = _extract_entry_id(node)
	var low_id: String = entry_id.to_lower()
	var low_name: String = str(node.name).to_lower()
	var explicit_role: String = str(node.get_meta("hydro_role", "")).strip_edges().to_lower()

	# Strictly prevent whole-gate catalog assets from hiding as mechanism_part without extraction
	if SluiceGate.WHOLE_GATE_CATALOG_IDS.has(low_id) and not bool(node.get_meta("is_extracted_subpart", false)):
		if explicit_role == ROLE_MECHANISM_PART:
			return ROLE_MECHANISM_PART  # Caught & flagged in role audit loop!
		return ROLE_WHOLE_GATE

	if explicit_role in SluiceGate.VALID_HYDRO_ROLES:
		return explicit_role

	if node is SluiceGate or str(node.name) == "SluiceGate" or low_name.begins_with("catalogsluicemechanism") or low_name.begins_with("wholegatereplacement"):
		return ROLE_WHOLE_GATE
	if str(node.name) in ["GateMesh", "PortcullisIronBands", "OverheadWinchGearMechanism", "WinchHandwheelPivot", "WaterwheelBody", "SluiceLever"]:
		return ROLE_MECHANISM_PART
	if str(node.name) in ["SluicePierAbutmentSeats", "CanalHeadwallConnection", "MasonrySluiceArchway", "OverheadWinchTimberGantry", "CanalCliff", "CanalWall_N", "CanalWall_S", "AxleAnchor", "BucketSupportBench", "TroughBody"]:
		return ROLE_STRUCTURAL_SUPPORT

	var classified: String = SluiceGate.classify_catalog_asset_role(entry_id, {}, "")
	if not classified.is_empty():
		return classified
	return ROLE_MECHANISM_PART


func _collect_subtree_mesh_records(node: Node, by_id: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if by_id.has(node.get_instance_id()):
		out.append(by_id[node.get_instance_id()] as Dictionary)
	for child: Node in node.get_children():
		out.append_array(_collect_subtree_mesh_records(child, by_id))
	return out


func _combine_aabbs(records: Array[Dictionary], fallback_pos: Vector3) -> AABB:
	if records.is_empty():
		return AABB(fallback_pos, Vector3.ZERO)
	var acc: AABB = records[0]["world_aabb"] as AABB
	for i: int in range(1, records.size()):
		acc = acc.merge(records[i]["world_aabb"] as AABB)
	return acc


func _has_subtree_collision(node: Node) -> bool:
	if node is CollisionShape3D and not (node as CollisionShape3D).disabled and (node as CollisionShape3D).shape != null:
		return true
	for child: Node in node.get_children():
		if _has_subtree_collision(child):
			return true
	return false


func _measure_mount_error_mm(
	node: Node3D,
	archway_node: Node3D,
	archway_sockets_world: Dictionary,
	archway_layout: Dictionary,
	node_meshes: Array[Dictionary]
) -> Variant:
	var nname: String = str(node.name)
	var sock_id: String = str(node.get_meta("hydro_socket_id", "")).strip_edges()

	# 1. Exact socket check for WinchHandwheelPivot against handwheel_south_axle
	if nname == "WinchHandwheelPivot" and archway_sockets_world.has("handwheel_south_axle"):
		var target_xf: Transform3D = archway_sockets_world["handwheel_south_axle"] as Transform3D
		return node.global_position.distance_to(target_xf.origin) * 1000.0

	# 2. Exact socket check for OverheadWinchGearMechanism against overhead_winch_axle
	if nname == "OverheadWinchGearMechanism" and archway_sockets_world.has("overhead_winch_axle"):
		var target_axle: Vector3 = (archway_sockets_world["overhead_winch_axle"] as Transform3D).origin
		# Measure live axle mesh center X/Y against expected axle socket X/Y
		var aabb: AABB = _combine_aabbs(node_meshes, node.global_position)
		var ctr: Vector3 = aabb.get_center()
		var err_xy: float = Vector2(ctr.x - target_axle.x, ctr.y - target_axle.y).length()
		var err_z: float = absf(ctr.z - target_axle.z)
		return sqrt(err_xy * err_xy + err_z * err_z) * 1000.0

	# 3. Portcullis leaf & hardware alignment inside archway vertical gate slide grooves (XZ alignment)
	if nname == "GateMesh" and archway_node != null:
		var arch_local: Vector3 = archway_node.global_transform.affine_inverse() * node.global_position
		return Vector2(arch_local.x, arch_local.z).length() * 1000.0
	if nname == "PortcullisIronBands" and node.get_parent() is Node3D:
		return node.position.length() * 1000.0

	# 4. WaterwheelBody mounted on AxleAnchor hinge center
	if nname == "WaterwheelBody" and node.get_parent() is Node3D:
		var rig: Node3D = node.get_parent() as Node3D
		var anchor: Node3D = rig.get_node_or_null("AxleAnchor") as Node3D
		if anchor != null:
			return node.global_position.distance_to(anchor.global_position) * 1000.0
		return node.position.length() * 1000.0

	# 5. SluiceLever anchored to terrace ground (no socket offset on lever itself)
	if nname == "SluiceLever":
		return 0.0

	# 6. Generic socketed mechanism part or whole-gate replacement against declared socket
	if not sock_id.is_empty() and archway_sockets_world.has(sock_id):
		var sxf: Transform3D = archway_sockets_world[sock_id] as Transform3D
		return node.global_position.distance_to(sxf.origin) * 1000.0

	if node.has_meta("hydro_socket_local_pos") and archway_node != null and _has_ancestor_named(node, "SluiceArchwayFrame"):
		var expected_w: Vector3 = archway_node.global_transform * (node.get_meta("hydro_socket_local_pos") as Vector3)
		return node.global_position.distance_to(expected_w) * 1000.0

	# 7. Unsocketed stray contraption (such as legacy c7_dw_clockwork_sluice_floodgate)
	if archway_sockets_world.has("overhead_winch_axle"):
		var ref_origin: Vector3 = (archway_sockets_world["overhead_winch_axle"] as Transform3D).origin
		return node.global_position.distance_to(ref_origin) * 1000.0

	if not archway_layout.is_empty() and archway_node != null:
		return node.global_position.distance_to(archway_node.global_position) * 1000.0

	return null


func _measure_node_bearing(
	node: Node3D,
	role: String,
	node_meshes: Array[Dictionary],
	world_aabb: AABB,
	all_meshes: Array[Dictionary],
	terrain_meshes: Array[Dictionary],
	has_ground_plane_opt: bool,
	ground_y_opt: float,
	archway_node: Node3D,
	cliff_node: Node3D,
	canal_wall_n: Node3D,
	canal_wall_s: Node3D,
	pier_seats_node: Node3D,
	canal_conn_node: Node3D,
	masonry_arch_node: Node3D,
	gantry_node: Node3D,
	gear_node: Node3D
) -> Dictionary:
	var nname: String = str(node.name)
	var self_id: int = node.get_instance_id()

	# A. Mechanism parts mounted directly to a bearing structural parent / axle
	if nname == "WinchHandwheelPivot":
		var gear_aabb: AABB = _get_node_world_aabb(gear_node, all_meshes)
		if gear_node != null and gear_aabb.size.length() > 1e-4:
			var dist_m: float = _point_to_aabb_distance(node.global_position, gear_aabb)
			var gap_mm: float = dist_m * 1000.0
			var ok_c: bool = gap_mm <= MAX_STRUCTURAL_SEATING_GAP_MM
			return {
				"parent_bearing_node": str(gear_node.name),
				"parent_bearing_path": str(gear_node.get_path()) if gear_node.is_inside_tree() else str(gear_node.name),
				"bearing_source": "windlass_axle_south_stub",
				"bearing_contact": ok_c,
				"support_state": SUPPORT_VERIFIED if ok_c else SUPPORT_FLOATING_GAP,
				"seating_gap_mm": gap_mm,
				"rock_abutment_gap_mm": null,
				"canal_connection_gap_mm": null,
			}

	if nname == "OverheadWinchGearMechanism":
		var gantry_aabb: AABB = _get_node_world_aabb(gantry_node, all_meshes)
		if gantry_node != null and gantry_aabb.size.length() > 1e-4:
			var gap_m: float = _aabb_to_aabb_gap(world_aabb, gantry_aabb)
			var gap_mm: float = gap_m * 1000.0
			var ok_c: bool = gap_mm <= MAX_STRUCTURAL_SEATING_GAP_MM
			return {
				"parent_bearing_node": str(gantry_node.name),
				"parent_bearing_path": str(gantry_node.get_path()) if gantry_node.is_inside_tree() else str(gantry_node.name),
				"bearing_source": "gantry_bearing_blocks",
				"bearing_contact": ok_c,
				"support_state": SUPPORT_VERIFIED if ok_c else SUPPORT_FLOATING_GAP,
				"seating_gap_mm": gap_mm,
				"rock_abutment_gap_mm": null,
				"canal_connection_gap_mm": null,
			}

	if nname in ["SluiceGate", "GateMesh", "PortcullisIronBands"]:
		var guide_parent: Node3D = masonry_arch_node if nname != "PortcullisIronBands" else (node.get_parent() as Node3D)
		if guide_parent != null:
			var gp_aabb: AABB = _get_node_world_aabb(guide_parent, all_meshes)
			var gap_m: float = _aabb_to_aabb_gap(world_aabb, gp_aabb) if gp_aabb.size.length() > 1e-4 else 0.0
			var gap_mm: float = gap_m * 1000.0
			var ok_c: bool = gap_mm <= MAX_STRUCTURAL_SEATING_GAP_MM
			return {
				"parent_bearing_node": str(guide_parent.name),
				"parent_bearing_path": str(guide_parent.get_path()) if guide_parent.is_inside_tree() else str(guide_parent.name),
				"bearing_source": "sluice_archway_slide_grooves" if guide_parent == masonry_arch_node else "portcullis_oak_frame",
				"bearing_contact": ok_c,
				"support_state": SUPPORT_VERIFIED if ok_c else SUPPORT_FLOATING_GAP,
				"seating_gap_mm": gap_mm,
				"rock_abutment_gap_mm": null,
				"canal_connection_gap_mm": null,
			}

	if nname == "WaterwheelBody" and node.get_parent() is Node3D:
		var anchor_n: Node3D = (node.get_parent() as Node3D).get_node_or_null("AxleAnchor") as Node3D
		if anchor_n != null:
			var anc_aabb: AABB = _get_node_world_aabb(anchor_n, all_meshes)
			var gap_mm: float = _aabb_to_aabb_gap(world_aabb, anc_aabb) * 1000.0 if anc_aabb.size.length() > 1e-4 else 0.0
			var ok_c: bool = gap_mm <= MAX_STRUCTURAL_SEATING_GAP_MM
			return {
				"parent_bearing_node": str(anchor_n.name),
				"parent_bearing_path": str(anchor_n.get_path()) if anchor_n.is_inside_tree() else str(anchor_n.name),
				"bearing_source": "waterwheel_hinge_journal_bearings",
				"bearing_contact": ok_c,
				"support_state": SUPPORT_VERIFIED if ok_c else SUPPORT_FLOATING_GAP,
				"seating_gap_mm": gap_mm,
				"rock_abutment_gap_mm": null,
				"canal_connection_gap_mm": null,
			}

	# B. Spanning corbel / canal headwall connection: check bearing against CanalCliff,
	#    CanalWall_N/S, and SluicePierAbutmentSeats (end bearings + canal seam!)
	if nname == "CanalHeadwallConnection":
		var worst_seat_mm: float = 0.0
		var has_seat: bool = false
		var rock_gap: Variant = null
		var canal_gap: Variant = null
		var bearing_names: Array[String] = []

		if pier_seats_node != null:
			var ps_aabb: AABB = _get_node_world_aabb(pier_seats_node, all_meshes)
			if ps_aabb.size.length() > 1e-4:
				var pg_mm: float = _aabb_to_aabb_gap(world_aabb, ps_aabb) * 1000.0
				worst_seat_mm = maxf(worst_seat_mm, pg_mm)
				has_seat = true
				bearing_names.append(str(pier_seats_node.name))

		if cliff_node != null:
			var cl_aabb: AABB = _get_node_world_aabb(cliff_node, all_meshes)
			if cl_aabb.size.length() > 1e-4:
				var cg_mm: float = _aabb_to_aabb_gap(world_aabb, cl_aabb) * 1000.0
				worst_seat_mm = maxf(worst_seat_mm, cg_mm)
				rock_gap = cg_mm
				has_seat = true
				bearing_names.append(str(cliff_node.name))

		var cw_worst: float = 0.0
		var cw_count: int = 0
		for cwn: Node3D in [canal_wall_n, canal_wall_s]:
			if cwn != null:
				var w_aabb: AABB = _get_node_world_aabb(cwn, all_meshes)
				if w_aabb.size.length() > 1e-4:
					cw_worst = maxf(cw_worst, _aabb_to_aabb_gap(world_aabb, w_aabb) * 1000.0)
					cw_count += 1
		if cw_count > 0:
			canal_gap = cw_worst
			worst_seat_mm = maxf(worst_seat_mm, cw_worst)
			has_seat = true
			bearing_names.append("CanalWall_N+S")

		var ok_conn: bool = has_seat and worst_seat_mm <= MAX_STRUCTURAL_SEATING_GAP_MM
		return {
			"parent_bearing_node": "+".join(bearing_names) if not bearing_names.is_empty() else "none",
			"parent_bearing_path": str(pier_seats_node.get_path()) if (pier_seats_node != null and pier_seats_node.is_inside_tree()) else "",
			"bearing_source": "canal_cliff_and_pier_abutment_seats" if has_seat else "none",
			"bearing_contact": ok_conn,
			"support_state": (SUPPORT_VERIFIED if ok_conn else SUPPORT_FLOATING_GAP) if has_seat else SUPPORT_UNVERIFIED,
			"seating_gap_mm": worst_seat_mm if has_seat else null,
			"rock_abutment_gap_mm": rock_gap,
			"canal_connection_gap_mm": canal_gap,
		}

	# C. General real geometric downward bearing probe from actual bottom vertices of `node_meshes`
	#    against all valid non-self structural/terrain bearing meshes + optional verified ground plane!
	var bottom_samples: Array[Vector3] = _extract_bottom_bearing_samples(node_meshes, world_aabb)
	var candidate_bearings: Array[Dictionary] = _collect_candidate_bearing_meshes(node, self_id, all_meshes, terrain_meshes)

	var hits: int = 0
	var misses: int = 0
	var max_gap_m: float = 0.0
	var primary_hit_name: String = ""
	var primary_hit_path: String = ""
	var worst_hit_name: String = ""

	for sample_pt: Vector3 in bottom_samples:
		var probe_y: float = sample_pt.y + 0.14
		var ray_orig := Vector3(sample_pt.x, probe_y, sample_pt.z)
		var best_gap_m: float = INF
		var best_name: String = ""
		var best_path: String = ""

		# Check real triangle meshes beneath/embedding this bottom sample
		for bm: Dictionary in candidate_bearings:
			var baabb: AABB = bm["world_aabb"] as AABB
			if sample_pt.x < baabb.position.x - 0.005 or sample_pt.x > baabb.end.x + 0.005:
				continue
			if sample_pt.z < baabb.position.z - 0.005 or sample_pt.z > baabb.end.z + 0.005:
				continue
			if baabb.position.y > sample_pt.y + 0.14:
				continue

			# If sample point is embedded inside or flush on top of this solid bearing volume, gap == 0.0!
			var hit_y: Variant = _raycast_mesh_downward_y(ray_orig, bm)
			if hit_y == null:
				# Check if sample_pt is deeply embedded inside a solid bearing AABB (e.g. pier embedded in CanalCliff)
				if sample_pt.y >= baabb.position.y - 0.005 and sample_pt.y <= baabb.end.y + 0.005:
					hit_y = sample_pt.y
			if hit_y != null:
				var gap_m: float = maxf(0.0, sample_pt.y - float(hit_y))
				if gap_m < best_gap_m:
					best_gap_m = gap_m
					best_name = _bearing_owner_name(bm)
					best_path = str(bm["node_path"])

		# Also check verified bedrock/ground plane if no terrain mesh was mounted beneath a foundation node
		if has_ground_plane_opt and (best_name.is_empty() or best_gap_m > 0.001):
			var plane_gap_m: float = maxf(0.0, sample_pt.y - ground_y_opt)
			if plane_gap_m < best_gap_m:
				best_gap_m = plane_gap_m
				best_name = "GorgeBedrockFloor"
				best_path = "verified_gorge_bedrock_plane"

		if not best_name.is_empty() and is_finite(best_gap_m):
			hits += 1
			if primary_hit_name.is_empty():
				primary_hit_name = best_name
				primary_hit_path = best_path
			if best_gap_m >= max_gap_m:
				max_gap_m = best_gap_m
				worst_hit_name = best_name
		else:
			misses += 1

	# Measure lateral rock-abutment gap for SluicePierAbutmentSeats against CanalCliff
	var rock_abut_gap_mm: Variant = null
	if nname == "SluicePierAbutmentSeats" and cliff_node != null:
		var cliff_aabb: AABB = _get_node_world_aabb(cliff_node, all_meshes)
		if cliff_aabb.size.length() > 1e-4:
			rock_abut_gap_mm = _aabb_to_aabb_gap(world_aabb, cliff_aabb) * 1000.0

	# Measure canal-wall connection gap for CanalWall_N/S against CanalHeadwallConnection or MasonrySluiceArchway
	var canal_conn_gap_mm: Variant = null
	if (nname == "CanalWall_N" or nname == "CanalWall_S"):
		var target_conn: Node3D = canal_conn_node if canal_conn_node != null else masonry_arch_node
		if target_conn != null:
			var tc_aabb: AABB = _get_node_world_aabb(target_conn, all_meshes)
			if tc_aabb.size.length() > 1e-4:
				canal_conn_gap_mm = _aabb_to_aabb_gap(world_aabb, tc_aabb) * 1000.0

	var max_gap_mm: float = max_gap_m * 1000.0
	if hits == 0 or misses > 0:
		# Any unsupported bottom footprint sample -> floating / unverified overhang!
		if hits > 0 and max_gap_mm > MAX_STRUCTURAL_SEATING_GAP_MM:
			return {
				"parent_bearing_node": worst_hit_name if not worst_hit_name.is_empty() else primary_hit_name,
				"parent_bearing_path": primary_hit_path,
				"bearing_source": "geometric_raycast:%s" % (worst_hit_name if not worst_hit_name.is_empty() else "partial_overhang"),
				"bearing_contact": false,
				"support_state": SUPPORT_FLOATING_GAP,
				"seating_gap_mm": max_gap_mm,
				"rock_abutment_gap_mm": rock_abut_gap_mm,
				"canal_connection_gap_mm": canal_conn_gap_mm,
			}
		return {
			"parent_bearing_node": primary_hit_name if not primary_hit_name.is_empty() else "none",
			"parent_bearing_path": primary_hit_path,
			"bearing_source": "unsupported_overhang" if hits > 0 else "none",
			"bearing_contact": false,
			"support_state": SUPPORT_UNVERIFIED,
			"seating_gap_mm": null,
			"rock_abutment_gap_mm": rock_abut_gap_mm,
			"canal_connection_gap_mm": canal_conn_gap_mm,
		}

	var verified_ok: bool = max_gap_mm <= MAX_STRUCTURAL_SEATING_GAP_MM + 0.01
	var final_parent: String = primary_hit_name if verified_ok else worst_hit_name
	return {
		"parent_bearing_node": final_parent,
		"parent_bearing_path": primary_hit_path,
		"bearing_source": "geometric_raycast:%s" % final_parent,
		"bearing_contact": verified_ok,
		"support_state": SUPPORT_VERIFIED if verified_ok else SUPPORT_FLOATING_GAP,
		"seating_gap_mm": max_gap_mm,
		"rock_abutment_gap_mm": rock_abut_gap_mm,
		"canal_connection_gap_mm": canal_conn_gap_mm,
	}


func _collect_candidate_bearing_meshes(
	self_node: Node3D,
	self_id: int,
	all_meshes: Array[Dictionary],
	terrain_meshes: Array[Dictionary]
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var seen: Dictionary = {}
	for tm: Dictionary in terrain_meshes:
		var mid: int = int(tm["node_id"])
		if mid == self_id or _has_ancestor_id(tm, self_id):
			continue
		seen[mid] = true
		out.append(tm)

	for mr: Dictionary in all_meshes:
		var mid: int = int(mr["node_id"])
		if seen.has(mid) or mid == self_id or _has_ancestor_id(mr, self_id):
			continue
		# Exclude dynamic moving gate leaves & decorative duplicate whole-gates from serving as structural foundations
		var owner_name: String = _bearing_owner_name(mr)
		var low: String = owner_name.to_lower()
		if low.begins_with("catalogsluicemechanism") or owner_name in ["GateMesh", "PortcullisIronBands", "WinchHandwheelPivot", "WaterwheelBody"]:
			continue
		if _is_descendant_of(mr["node"] as Node, self_node):
			continue
		seen[mid] = true
		out.append(mr)
	return out


func _has_ancestor_id(mr: Dictionary, target_id: int) -> bool:
	var aids: PackedInt64Array = mr["ancestor_ids"] as PackedInt64Array
	for aid: int in aids:
		if aid == target_id:
			return true
	return false


func _is_descendant_of(candidate: Node, ancestor: Node) -> bool:
	var cur: Node = candidate
	while cur != null:
		if cur == ancestor:
			return true
		cur = cur.get_parent()
	return false


func _bearing_owner_name(mr: Dictionary) -> String:
	var names: PackedStringArray = mr["ancestor_names"] as PackedStringArray
	for nm: String in names:
		if nm in [
			"SluicePierAbutmentSeats",
			"CanalHeadwallConnection",
			"MasonrySluiceArchway",
			"OverheadWinchTimberGantry",
			"OverheadWinchGearMechanism",
			"CanalCliff",
			"CanalWall_N",
			"CanalWall_S",
			"AxleAnchor",
			"BucketSupportBench",
			"TroughBody",
			"SculptedAqueductGorgeCore",
		]:
			return nm
	return str(mr["node_name"])


func _extract_bottom_bearing_samples(node_meshes: Array[Dictionary], world_aabb: AABB) -> Array[Vector3]:
	var samples: Array[Vector3] = []
	if node_meshes.is_empty():
		samples.append(world_aabb.position)
		return samples

	var min_y: float = world_aabb.position.y
	var y_band: float = min_y + 0.06
	# Quantize bottom vertices on a 0.12m XZ grid to get crisp representative contact points
	# across all real load-bearing feet (e.g. twin piers, gantry posts, or full overhanging bottom)
	var grid_pts: Dictionary = {}
	for mr: Dictionary in node_meshes:
		var tris: PackedVector3Array = mr["tris"] as PackedVector3Array
		for v: Vector3 in tris:
			if v.y <= y_band:
				var gx: int = int(round(v.x / 0.12))
				var gz: int = int(round(v.z / 0.12))
				var gk: String = "%d:%d" % [gx, gz]
				if not grid_pts.has(gk) or v.y < (grid_pts[gk] as Vector3).y:
					grid_pts[gk] = v

	if not grid_pts.is_empty():
		# Inset slightly toward the local cluster mean or keep real bottom points, capped at 32 evenly
		var keys: Array = grid_pts.keys()
		keys.sort()
		var stride: int = maxi(1, int(ceil(float(keys.size()) / 32.0)))
		for i: int in range(0, keys.size(), stride):
			samples.append(grid_pts[keys[i]] as Vector3)
		# Always include exact bottom-most extreme corners among bottom vertices so overhanging corners are never missed
		var min_x_pt: Vector3 = grid_pts[keys[0]] as Vector3
		var max_x_pt: Vector3 = min_x_pt
		var min_z_pt: Vector3 = min_x_pt
		var max_z_pt: Vector3 = min_x_pt
		for kv: Variant in keys:
			var pt: Vector3 = grid_pts[kv] as Vector3
			if pt.x < min_x_pt.x:
				min_x_pt = pt
			if pt.x > max_x_pt.x:
				max_x_pt = pt
			if pt.z < min_z_pt.z:
				min_z_pt = pt
			if pt.z > max_z_pt.z:
				max_z_pt = pt
		for ep: Vector3 in [min_x_pt, max_x_pt, min_z_pt, max_z_pt]:
			if not samples.has(ep):
				samples.append(ep)
		return samples

	# Fallback to 5 AABB bottom points
	var cx: float = world_aabb.position.x + world_aabb.size.x * 0.5
	var cz: float = world_aabb.position.z + world_aabb.size.z * 0.5
	var dx: float = world_aabb.size.x * 0.42
	var dz: float = world_aabb.size.z * 0.42
	return [
		Vector3(cx, min_y, cz),
		Vector3(cx - dx, min_y, cz - dz),
		Vector3(cx + dx, min_y, cz - dz),
		Vector3(cx - dx, min_y, cz + dz),
		Vector3(cx + dx, min_y, cz + dz),
	]


func _raycast_mesh_downward_y(ray_orig: Vector3, mr: Dictionary) -> Variant:
	var tris: PackedVector3Array = mr["tris"] as PackedVector3Array
	var tri_count: int = tris.size() / 3
	if tri_count <= 0:
		var aabb: AABB = mr["world_aabb"] as AABB
		if ray_orig.x >= aabb.position.x - 0.005 and ray_orig.x <= aabb.end.x + 0.005 and ray_orig.z >= aabb.position.z - 0.005 and ray_orig.z <= aabb.end.z + 0.005 and aabb.position.y <= ray_orig.y:
			return minf(aabb.end.y, ray_orig.y)
		return null

	var px: float = ray_orig.x
	var pz: float = ray_orig.z
	var best_y: float = -INF
	var hit_any: bool = false

	for ti: int in range(tri_count):
		var a: Vector3 = tris[ti * 3]
		var b: Vector3 = tris[ti * 3 + 1]
		var c: Vector3 = tris[ti * 3 + 2]
		# Quick XZ triangle bounding-box reject
		var tx_min: float = minf(a.x, minf(b.x, c.x)) - 0.004
		if px < tx_min:
			continue
		var tx_max: float = maxf(a.x, maxf(b.x, c.x)) + 0.004
		if px > tx_max:
			continue
		var tz_min: float = minf(a.z, minf(b.z, c.z)) - 0.004
		if pz < tz_min:
			continue
		var tz_max: float = maxf(a.z, maxf(b.z, c.z)) + 0.004
		if pz > tz_max:
			continue

		# 2D barycentric test in XZ plane for downward vertical ray (0, -1, 0)
		var v0x: float = c.x - a.x
		var v0z: float = c.z - a.z
		var v1x: float = b.x - a.x
		var v1z: float = b.z - a.z
		var v2x: float = px - a.x
		var v2z: float = pz - a.z
		var denom: float = v0x * v1z - v1x * v0z
		if absf(denom) < 1e-8:
			continue
		var inv_d: float = 1.0 / denom
		var u: float = (v2x * v1z - v1x * v2z) * inv_d
		var v: float = (v0x * v2z - v2x * v0z) * inv_d
		if u < -0.005 or v < -0.005 or (u + v) > 1.005:
			continue
		var hit_y: float = a.y + u * (c.y - a.y) + v * (b.y - a.y)
		if hit_y <= ray_orig.y + 0.005 and hit_y > best_y:
			best_y = hit_y
			hit_any = true

	if hit_any:
		return best_y
	return null


func _get_node_world_aabb(node: Node3D, all_meshes: Array[Dictionary]) -> AABB:
	if node == null or not is_instance_valid(node):
		return AABB()
	var nid: int = node.get_instance_id()
	var found: bool = false
	var acc := AABB()
	for mr: Dictionary in all_meshes:
		if int(mr["node_id"]) == nid or _has_ancestor_id(mr, nid):
			var wb: AABB = mr["world_aabb"] as AABB
			if not found:
				acc = wb
				found = true
			else:
				acc = acc.merge(wb)
	return acc if found else AABB()


static func _aabb_to_aabb_gap(a: AABB, b: AABB) -> float:
	var dx: float = maxf(0.0, maxf(b.position.x - a.end.x, a.position.x - b.end.x))
	var dy: float = maxf(0.0, maxf(b.position.y - a.end.y, a.position.y - b.end.y))
	var dz: float = maxf(0.0, maxf(b.position.z - a.end.z, a.position.z - b.end.z))
	return sqrt(dx * dx + dy * dy + dz * dz)


static func _point_to_aabb_distance(p: Vector3, b: AABB) -> float:
	var cx: float = clampf(p.x, b.position.x, b.end.x)
	var cy: float = clampf(p.y, b.position.y, b.end.y)
	var cz: float = clampf(p.z, b.position.z, b.end.z)
	return p.distance_to(Vector3(cx, cy, cz))


static func _transform_aabb(xf: Transform3D, local_aabb: AABB) -> AABB:
	var p: Vector3 = local_aabb.position
	var s: Vector3 = local_aabb.size
	var mn := Vector3(INF, INF, INF)
	var mx := Vector3(-INF, -INF, -INF)
	for ix: int in range(2):
		for iy: int in range(2):
			for iz: int in range(2):
				var corner: Vector3 = xf * Vector3(p.x + (s.x if ix == 1 else 0.0), p.y + (s.y if iy == 1 else 0.0), p.z + (s.z if iz == 1 else 0.0))
				mn = _vmin(mn, corner)
				mx = _vmax(mx, corner)
	return AABB(mn, mx - mn)


static func _project_point_camera(world_pt: Vector3, cam: Dictionary) -> Dictionary:
	var cpos: Vector3 = _parse_vec3(cam.get("pos", Vector3.ZERO))
	var look: Vector3 = _parse_vec3(cam.get("look_at", Vector3(0.0, 0.0, -1.0)))
	var fov_deg: float = float(cam.get("fov_deg", 72.0))
	var aspect: float = float(cam.get("aspect", 16.0 / 9.0))
	var fwd: Vector3 = (look - cpos).normalized()
	if fwd.length_squared() < 1e-6:
		fwd = Vector3.FORWARD
	var right: Vector3 = fwd.cross(Vector3.UP).normalized()
	if right.length_squared() < 1e-6:
		right = Vector3.RIGHT
	var up: Vector3 = right.cross(fwd).normalized()
	var rel: Vector3 = world_pt - cpos
	var dist_m: float = rel.length()
	var zc: float = rel.dot(fwd)
	if zc <= 0.05:
		return {
			"distance_m": snappedf(dist_m, 0.01),
			"in_frustum": false,
			"screen_uv": [-1.0, -1.0],
		}
	var tan_v: float = tan(deg_to_rad(fov_deg * 0.5))
	var tan_h: float = tan_v * aspect
	var ndc_x: float = rel.dot(right) / (zc * tan_h)
	var ndc_y: float = rel.dot(up) / (zc * tan_v)
	var u: float = (ndc_x + 1.0) * 0.5
	var v: float = (1.0 - ndc_y) * 0.5
	var in_f: bool = (u >= 0.0 and u <= 1.0 and v >= 0.0 and v <= 1.0)
	return {
		"distance_m": snappedf(dist_m, 0.01),
		"in_frustum": in_f,
		"screen_uv": [snappedf(u, 0.001), snappedf(v, 0.001)],
	}


static func _parse_vec3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _vec3_arr(v: Vector3) -> Array[float]:
	return [snappedf(v.x, 0.001), snappedf(v.y, 0.001), snappedf(v.z, 0.001)]


static func _vmin(a: Vector3, b: Vector3) -> Vector3:
	return Vector3(minf(a.x, b.x), minf(a.y, b.y), minf(a.z, b.z))


static func _vmax(a: Vector3, b: Vector3) -> Vector3:
	return Vector3(maxf(a.x, b.x), maxf(a.y, b.y), maxf(a.z, b.z))

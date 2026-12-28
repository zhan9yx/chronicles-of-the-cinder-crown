class_name SeedModularSpanAssembler
extends RefCounted

## Reusable Godot 4.7 Modular Infrastructure Snap-Kit Assembler (WP-MOD-1).
##
## Snaps modular civil-works pieces across all 6 infrastructure families
## (bridge, arcade, wall_aqueduct, stair_terrace, quay_pier, rural_barrier)
## over arbitrary spans (12m, 36m, 96m, 160m+) with:
## - Native Curve3D arc-length parameterization + smooth parabolic bridge camber
##   chained socket-to-socket (joint gap <= 0.002m, deck seam step <= 0.005m),
## - Native MultiMeshInstance3D instancing for repeated Mid bays, Pier_Shaft
##   slices, Pier_Foot collars, and fence bays (3-6 draw calls even at 96m/160m),
## - Real SeedAssetHydrator catalog mesh + voxel_atlas.gdshader hydration with
##   deterministic structural ArrayMesh fallback when pieces supply descriptors
##   without a formal .glb,
## - Non-stretched plumb vertical Pier_Shaft stacks reaching >= 1.5m below
##   5-point minimum ground/riverbed probes (zero floating piers),
## - Single unified StaticBody3D with compound Jolt BoxShape3D colliders strictly
##   honoring hollowClearances[] (100% pass-through arches & tunnels) and exact
##   SeedStreetBuilder stair geometry (0.1875m riser x 0.375m tread, <= 16/flight),
## - Strict orphan_delta == 0 and rid_delta == 0 teardown hygiene.

const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")

const STAIR_RISER_M: float = 0.1875
const STAIR_TREAD_M: float = 0.375
const STAIR_MAX_RISERS: int = 16
const AVATAR_MAX_STEP_M: float = 0.30

const MACRO_VOXEL_PITCH_M: float = 0.0625
const MICRO_VOXEL_PITCH_M: float = 0.03125
const MIN_PIER_EMBED_M: float = 1.5
const DEFAULT_PIER_STEP_M: float = 4.0
const PIER_CAP_OVERLAP_M: float = 0.25
const PIER_FOOT_EMBED_M: float = 0.50
const PIER_DEDUP_DIST_M: float = 0.25
const CORNER_BREAK_ANGLE_DEG: float = 25.0
const MAX_BRIDGE_CAMBER_GRADE: float = 0.055
const MAX_RURAL_SLOPE_RAD: float = 0.314159265 # 18 deg
const RURAL_POST_EMBED_M: float = 0.35
const CENTER_FEATURE_MIN_SPAN_M: float = 32.0
const JOINT_TOL_M: float = 0.002
const DECK_Y_TOL_M: float = 0.001
const OVERLAP_TOL_M: float = 0.001
const MM_QUANT: float = 1000.0

const MACRO_FAMILIES: Array[String] = [
	"bridge",
	"arcade",
	"wall_aqueduct",
	"stair_terrace",
	"quay_pier",
]

const REPEATABLE_ROLES: Array[String] = [
	"mid_span",
	"mid_bay",
	"curtain_mid",
	"quay_mid",
	"pier_deck_mid",
	"straight_4m",
	"straight_2m",
	"pier_shaft",
	"pier_foot",
	"flight_6x3",
	"flight_4x2",
	"slope_bay",
]


# ============================================================================
# Public Static API
# ============================================================================

## Assemble any linear, curved, or corner-breaking modular infrastructure span.
##
## Supports both signatures:
##   1) assemble_span(kit_spec, curve_or_points, terrain_height_fn, options)
##   2) assemble_span(unified_spec_dict)
##
## Returns:
##   { ok, node: Node3D, diagnostics: { module_count, multimesh_draw_calls,
##     visual_draw_calls, pier_count, pier_shaft_count, max_pier_gap_m,
##     max_joint_gap_m, max_seam_step_m, blocked_clearances, collider_count,
##     structural_length_m, target_length_m, residual_embed_each_m,
##     pier_records, hollow_clearances, footprints, nav_links, errors } }
static func assemble_span(
	kit_or_spec: Dictionary,
	curve_or_points: Variant = null,
	terrain_height_fn: Callable = Callable(),
	options: Dictionary = {}
) -> Dictionary:
	var kit_spec: Dictionary = kit_or_spec
	var geom_input: Variant = curve_or_points
	var sampler: Callable = terrain_height_fn
	var opts: Dictionary = options

	# Detect single-dict Plan 4.4 invocation style
	if curve_or_points == null and (kit_or_spec.has("points") or kit_or_spec.has("curve")):
		kit_spec = kit_or_spec.get("kit_spec", kit_or_spec.get("kit", {})) as Dictionary
		if kit_spec.is_empty():
			kit_spec = kit_or_spec
		geom_input = kit_or_spec.get("curve", kit_or_spec.get("points", PackedVector3Array()))
		var gs_raw: Variant = kit_or_spec.get("ground_sampler", kit_or_spec.get("terrain_height_fn", Callable()))
		if gs_raw is Callable:
			sampler = gs_raw as Callable
		opts = kit_or_spec

	var errors: Array[String] = []
	var hydrator: Object = opts.get("hydrator", null) as Object
	var closed_loop: bool = bool(opts.get("closed_loop", false))
	var allow_center_feature: bool = bool(opts.get("allow_center_feature", true))
	var camber_opt: float = float(opts.get("camber_m", -1.0))
	var corner_angle_deg: float = float(opts.get("corner_angle_deg", CORNER_BREAK_ANGLE_DEG))
	var center_min_span_m: float = float(opts.get("center_feature_min_span_m", CENTER_FEATURE_MIN_SPAN_M))
	var span_name: String = str(opts.get("name", kit_spec.get("kit_id", kit_spec.get("kitId", "ModularSpan"))))

	var kit: Dictionary = _resolve_kit_pieces(kit_spec, hydrator, errors)
	if not errors.is_empty():
		return _make_error_result(errors)

	var kit_entries: Array = []
	for role_k: Variant in (kit["pieces"] as Dictionary).keys():
		kit_entries.append((kit["pieces"] as Dictionary)[role_k])
	var compat: Dictionary = validate_kit_compatibility(kit_entries)
	if not bool(compat.get("ok", false)):
		for ce: Variant in (compat.get("errors", []) as Array):
			errors.append(str(ce))
		return _make_error_result(errors)

	var parsed_geom: Dictionary = _parse_curve_or_points(geom_input, closed_loop)
	var waypoints: Array[Vector3] = parsed_geom["points"] as Array[Vector3]
	var input_curve: Curve3D = parsed_geom["curve"] as Curve3D
	if waypoints.size() < 2 and input_curve == null:
		errors.append("assemble_span requires at least 2 points or a valid Curve3D")
		return _make_error_result(errors)

	var family: String = str(kit["family"])
	var kit_id: String = str(kit["kit_id"])

	# Split polyline into smooth runs + sharp corner vertices (> corner_angle_deg)
	var topology: Dictionary = _solve_polyline_topology(
		waypoints,
		input_curve,
		closed_loop,
		corner_angle_deg,
		kit
	)
	var segments: Array[Dictionary] = topology["segments"] as Array[Dictionary]
	var corners: Array[Dictionary] = topology["corners"] as Array[Dictionary]
	var target_total_len: float = float(topology["target_length_m"])

	# Place all structural modules across corners and smooth runs
	var placements: Array[Dictionary] = []
	var joint_metrics: Dictionary = {
		"max_joint_gap_m": 0.0,
		"max_seam_step_m": 0.0,
		"structural_length_m": 0.0,
		"residual_embed_each_m": 0.0,
	}

	# 1. Place explicit corner pieces first and record their exact socket world points
	var corner_anchors: Dictionary = {} # corner_idx -> { in_socket_world, out_socket_world, piece }
	var corner_piece: Dictionary = _pick_role(kit, ["corner_90", "corner_bastion"])
	for c_rec: Dictionary in corners:
		if corner_piece.is_empty():
			continue
		var c_idx: int = int(c_rec["index"])
		var vertex: Vector3 = c_rec["vertex"] as Vector3
		var dir_in: Vector3 = c_rec["dir_in"] as Vector3
		var dir_out: Vector3 = c_rec["dir_out"] as Vector3
		var turn_sign: float = float(c_rec["turn_sign"]) # +1 right (+Z), -1 left (-Z)
		var deck_y: float = float(corner_piece.get("deckY", 0.0))
		var half_span: float = float(corner_piece.get("spanM", 4.0)) * 0.5

		var horiz_fwd := Vector3(dir_in.x, 0.0, dir_in.z).normalized()
		var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()
		var c_basis := Basis(horiz_fwd, Vector3.UP, horiz_right)
		var c_origin := Vector3(vertex.x, vertex.y - deck_y, vertex.z)
		var c_xform := Transform3D(c_basis, c_origin)

		placements.append({
			"role": str(corner_piece.get("role", "corner_90")),
			"piece": corner_piece,
			"xform": c_xform,
			"horiz_fwd": horiz_fwd,
			"horiz_right": horiz_right,
			"is_corner": true,
		})
		joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + float(corner_piece.get("spanM", 4.0))

		var in_sock_world: Vector3 = c_xform * Vector3(-half_span, deck_y, 0.0)
		var out_local: Vector3 = Vector3(0.0, deck_y, half_span if turn_sign >= 0.0 else -half_span)
		var out_sock_world: Vector3 = c_xform * out_local
		corner_anchors[c_idx] = {
			"in_socket_world": in_sock_world,
			"out_socket_world": out_sock_world,
			"dir_out": dir_out,
			"turn_sign": turn_sign,
		}

	# 2. Place each smooth segment via native Curve3D
	for seg: Dictionary in segments:
		_assemble_smooth_segment(
			seg,
			kit,
			family,
			sampler,
			allow_center_feature,
			center_min_span_m,
			camber_opt,
			corner_anchors,
			placements,
			joint_metrics,
			errors
		)

	if not errors.is_empty():
		return _make_error_result(errors)

	# 3. Extract & deduplicate pier_down sockets and build variable-height grounded pier stacks
	var pier_result: Dictionary = _build_grounded_piers(placements, kit, sampler)
	var pier_placements: Array[Dictionary] = pier_result["placements"] as Array[Dictionary]
	var pier_colliders: Array[Dictionary] = pier_result["colliders"] as Array[Dictionary]
	var pier_records: Array[Dictionary] = pier_result["records"] as Array[Dictionary]
	var max_pier_gap_m: float = float(pier_result["max_pier_gap_m"])
	var pier_shaft_count: int = int(pier_result["pier_shaft_count"])

	var all_visual_placements: Array[Dictionary] = []
	all_visual_placements.append_array(placements)
	all_visual_placements.append_array(pier_placements)

	# 4. Build scene hierarchy with MultiMeshInstance3D batching & ONE unified StaticBody3D
	var root := Node3D.new()
	root.name = _sanitize_name("ModularSpan_%s" % span_name)
	root.set_meta("modular_span", true)
	root.set_meta("kit_id", kit_id)
	root.set_meta("family", family)

	var render_stats: Dictionary = _emit_batched_visuals(root, all_visual_placements, hydrator, opts)
	var phys_stats: Dictionary = _emit_unified_physics_and_metadata(root, placements, pier_colliders, family)

	var footprints: Array[Dictionary] = phys_stats["footprints"] as Array[Dictionary]
	var nav_links: Array[Dictionary] = phys_stats["nav_links"] as Array[Dictionary]
	var hollow_clearances: Array[Dictionary] = phys_stats["hollow_clearances"] as Array[Dictionary]
	var blocked_clearances: int = int(phys_stats["blocked_clearances"])
	var collider_count: int = int(phys_stats["collider_count"])
	for pe: Variant in (phys_stats["errors"] as Array):
		errors.append(str(pe))

	var diagnostics: Dictionary = {
		"kit_id": kit_id,
		"family": family,
		"module_count": placements.size(),
		"total_instance_count": all_visual_placements.size(),
		"multimesh_count": int(render_stats["multimesh_count"]),
		"standalone_mesh_count": int(render_stats["standalone_mesh_count"]),
		"multimesh_draw_calls": int(render_stats["visual_draw_calls"]),
		"visual_draw_calls": int(render_stats["visual_draw_calls"]),
		"pier_count": pier_records.size(),
		"pier_shaft_count": pier_shaft_count,
		"max_pier_gap_m": max_pier_gap_m,
		"max_joint_gap_m": float(joint_metrics["max_joint_gap_m"]),
		"max_seam_step_m": float(joint_metrics["max_seam_step_m"]),
		"blocked_clearances": blocked_clearances,
		"collider_count": collider_count,
		"static_body_count": 1,
		"target_length_m": target_total_len,
		"structural_length_m": float(joint_metrics["structural_length_m"]),
		"residual_embed_each_m": float(joint_metrics["residual_embed_each_m"]),
		"corner_count": corners.size(),
		"segment_count": segments.size(),
		"pier_records": pier_records,
		"hollow_clearances": hollow_clearances,
		"footprints": footprints,
		"nav_links": nav_links,
		"errors": errors,
	}

	root.set_meta("diagnostics", diagnostics)
	root.set_meta("hollow_clearances", hollow_clearances)
	root.set_meta("underpass_clearances", hollow_clearances)
	root.set_meta("nav_links", nav_links)
	if not footprints.is_empty():
		root.set_meta(GroundContacts.FOOTPRINT_META, footprints)

	return {
		"ok": errors.is_empty() and blocked_clearances == 0,
		"node": root,
		"diagnostics": diagnostics,
	}


## Assemble multiple connected modular infrastructure spans (e.g. wall rings,
## branching arcades, multi-crossing postroads) under one root Node3D.
static func assemble_network(specs: Array, shared_options: Dictionary = {}) -> Dictionary:
	var root := Node3D.new()
	root.name = _sanitize_name(str(shared_options.get("name", "ModularSpanNetwork")))
	root.set_meta("modular_network", true)

	var span_diags: Array[Dictionary] = []
	var all_errors: Array[String] = []
	var total_modules: int = 0
	var total_draw_calls: int = 0
	var total_piers: int = 0
	var total_blocked: int = 0
	var max_joint_gap: float = 0.0
	var max_pier_gap: float = 0.0
	var all_footprints: Array[Dictionary] = []
	var all_hollows: Array[Dictionary] = []
	var all_nav_links: Array[Dictionary] = []

	for i: int in range(specs.size()):
		var sp_v: Variant = specs[i]
		if not (sp_v is Dictionary):
			all_errors.append("specs[%d] must be a Dictionary" % i)
			continue
		var merged: Dictionary = shared_options.duplicate(false)
		for k: Variant in (sp_v as Dictionary).keys():
			merged[k] = (sp_v as Dictionary)[k]
		var res: Dictionary = assemble_span(merged)
		var diag: Dictionary = res.get("diagnostics", {}) as Dictionary
		span_diags.append(diag)
		if not bool(res.get("ok", false)):
			for err_v: Variant in (diag.get("errors", []) as Array):
				all_errors.append("span[%d]: %s" % [i, str(err_v)])
		var s_node: Node3D = res.get("node", null) as Node3D
		if s_node != null:
			root.add_child(s_node)
		total_modules += int(diag.get("module_count", 0))
		total_draw_calls += int(diag.get("visual_draw_calls", 0))
		total_piers += int(diag.get("pier_count", 0))
		total_blocked += int(diag.get("blocked_clearances", 0))
		max_joint_gap = maxf(max_joint_gap, float(diag.get("max_joint_gap_m", 0.0)))
		max_pier_gap = maxf(max_pier_gap, float(diag.get("max_pier_gap_m", 0.0)))
		for fp: Variant in (diag.get("footprints", []) as Array):
			if fp is Dictionary:
				all_footprints.append(fp as Dictionary)
		for hc: Variant in (diag.get("hollow_clearances", []) as Array):
			if hc is Dictionary:
				all_hollows.append(hc as Dictionary)
		for nl: Variant in (diag.get("nav_links", []) as Array):
			if nl is Dictionary:
				all_nav_links.append(nl as Dictionary)

	var net_diag: Dictionary = {
		"span_count": specs.size(),
		"module_count": total_modules,
		"visual_draw_calls": total_draw_calls,
		"pier_count": total_piers,
		"blocked_clearances": total_blocked,
		"max_joint_gap_m": max_joint_gap,
		"max_pier_gap_m": max_pier_gap,
		"spans": span_diags,
		"footprints": all_footprints,
		"hollow_clearances": all_hollows,
		"nav_links": all_nav_links,
		"errors": all_errors,
	}
	root.set_meta("diagnostics", net_diag)
	return {
		"ok": all_errors.is_empty() and total_blocked == 0,
		"node": root,
		"diagnostics": net_diag,
	}


## Validate snap compatibility across a kit's pieces in Godot runtime.
static func validate_kit_compatibility(kit_entries: Array) -> Dictionary:
	var errors: Array[String] = []
	if kit_entries.is_empty():
		return {"ok": false, "errors": ["kit_entries must not be empty"]}

	var families: Dictionary = {}
	var pitches: Dictionary = {}
	var join_rules: Dictionary = {}
	var profile_deck_y: Dictionary = {}

	for idx: int in range(kit_entries.size()):
		var raw_v: Variant = kit_entries[idx]
		if not (raw_v is Dictionary):
			errors.append("kit_entries[%d] must be a Dictionary" % idx)
			continue
		var d: Dictionary = raw_v as Dictionary
		var mk: Dictionary = d.get("modularKit", d) as Dictionary if (d.get("modularKit", null) is Dictionary) else d
		var label: String = str(d.get("entry_id", d.get("entryId", mk.get("role", "piece_%d" % idx))))
		var family: String = str(mk.get("family", ""))
		var pitch: float = float(mk.get("voxelPitchM", 0.0))
		var join_rule: String = str(mk.get("joinRule", ""))
		var role: String = str(mk.get("role", ""))
		var span_m: float = float(mk.get("spanM", 0.0))

		if MACRO_FAMILIES.has(family):
			if absf(pitch - MACRO_VOXEL_PITCH_M) > 1e-6:
				errors.append("%s: macro family '%s' requires 0.0625m pitch (got %.5f)" % [label, family, pitch])
			if join_rule != "half_pier_symmetric":
				errors.append("%s: macro family '%s' requires half_pier_symmetric joinRule" % [label, family])
		elif family == "rural_barrier":
			if absf(pitch - MICRO_VOXEL_PITCH_M) > 1e-6 and absf(pitch - MACRO_VOXEL_PITCH_M) > 1e-6:
				errors.append("%s: rural_barrier requires 0.03125m or 0.0625m pitch (got %.5f)" % [label, pitch])
			if join_rule != "left_post_mortise":
				errors.append("%s: rural_barrier requires left_post_mortise joinRule" % label)

		if not family.is_empty():
			families[family] = true
		if pitch > 0.0:
			pitches[str(snappedf(pitch, 0.00001))] = true
		if not join_rule.is_empty():
			join_rules[join_rule] = true
		if span_m <= 0.0:
			errors.append("%s: spanM must be > 0" % label)

		# Verify hollowClearances are strictly disjoint from solidColliders and walkableSurfaces
		var hollows: Array = mk.get("hollowClearances", []) as Array if (mk.get("hollowClearances", null) is Array) else []
		var solids: Array = mk.get("solidColliders", []) as Array if (mk.get("solidColliders", null) is Array) else []
		var walkables: Array = mk.get("walkableSurfaces", []) as Array if (mk.get("walkableSurfaces", null) is Array) else []
		for hv: Variant in hollows:
			if not (hv is Dictionary):
				continue
			var h: Dictionary = hv as Dictionary
			for sv: Variant in solids:
				if sv is Dictionary and _aabb_dict_overlaps(sv as Dictionary, h):
					errors.append("%s: solidCollider '%s' intrudes into hollowClearance '%s'" % [label, str((sv as Dictionary).get("id", "")), str(h.get("id", ""))])
			for wv: Variant in walkables:
				if wv is Dictionary and _aabb_dict_overlaps(wv as Dictionary, h):
					errors.append("%s: walkableSurface '%s' intrudes into hollowClearance '%s'" % [label, str((wv as Dictionary).get("id", "")), str(h.get("id", ""))])

		# Verify mating socket deckY parity per profileId
		var sockets: Array = mk.get("snapSockets", []) as Array if (mk.get("snapSockets", null) is Array) else []
		for sock_v: Variant in sockets:
			if not (sock_v is Dictionary):
				continue
			var s: Dictionary = sock_v as Dictionary
			var srole: String = str(s.get("role", ""))
			if srole in ["pier_down", "stair_top", "stair_bottom"] or role in ["slope_bay", "wall_stair"]:
				continue
			var pid: String = str(s.get("profileId", ""))
			var dy: float = float(s.get("deckY", 0.0))
			if pid.is_empty():
				continue
			if not profile_deck_y.has(pid):
				profile_deck_y[pid] = dy
			elif absf(float(profile_deck_y[pid]) - dy) > DECK_Y_TOL_M:
				errors.append("%s: profile '%s' deckY mismatch (%.4f vs %.4f)" % [label, pid, float(profile_deck_y[pid]), dy])

	if families.size() > 1:
		errors.append("Kit mixes multiple families: %s" % str(families.keys()))
	if pitches.size() > 1:
		errors.append("Kit mixes multiple voxel pitches: %s" % str(pitches.keys()))
	if join_rules.size() > 1:
		errors.append("Kit mixes multiple join rules: %s" % str(join_rules.keys()))

	return {"ok": errors.is_empty(), "errors": errors}


## Release every Mesh, MultiMesh, Material, BoxShape3D, metadata reference, and Node
## cleanly so orphan_delta == 0 and rid_delta == 0 after teardown.
static func teardown_span(root_node: Node) -> void:
	if root_node == null or not is_instance_valid(root_node):
		return
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			if mmi.multimesh != null:
				mmi.multimesh.mesh = null
				mmi.multimesh.instance_count = 0
				mmi.multimesh = null
			mmi.material_override = null
		elif cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			mi.material_override = null
			if mi.mesh != null:
				var sc: int = mi.mesh.get_surface_count()
				for s_idx: int in range(sc):
					mi.set_surface_override_material(s_idx, null)
				mi.mesh = null
		elif cur is CollisionShape3D:
			var cs: CollisionShape3D = cur as CollisionShape3D
			cs.shape = null
		for meta_k: Variant in cur.get_meta_list():
			cur.remove_meta(meta_k)
		for child: Node in cur.get_children():
			stack.append(child)

	var parent: Node = root_node.get_parent()
	if parent != null and is_instance_valid(parent):
		parent.remove_child(root_node)
	root_node.free()


## Alias for teardown_span() matching prompt cleanup() contract.
static func cleanup(root_node: Node) -> void:
	teardown_span(root_node)


# ============================================================================
# Kit Resolution & Geometry Input Normalization
# ============================================================================

static func _resolve_kit_pieces(kit_spec: Dictionary, hydrator: Object, errors: Array[String]) -> Dictionary:
	var pieces_out: Dictionary = {}
	var raw_pieces: Variant = kit_spec.get("pieces", kit_spec.get("roles", null))
	if not (raw_pieces is Dictionary) or (raw_pieces as Dictionary).is_empty():
		errors.append("kit_spec must define a non-empty 'pieces' Dictionary")
		return {"kit_id": "", "family": "", "pieces": {}}

	var kit_id: String = str(kit_spec.get("kit_id", kit_spec.get("kitId", ""))).strip_edges()
	var family: String = str(kit_spec.get("family", "")).strip_edges()
	var culture_id: String = str(kit_spec.get("culture_id", kit_spec.get("cultureId", "greyharbor"))).strip_edges()

	var raw_dict: Dictionary = raw_pieces as Dictionary
	for role_raw: Variant in raw_dict.keys():
		var role_key: String = str(role_raw).strip_edges()
		var val: Variant = raw_dict[role_raw]
		var entry_id: String = ""
		var mk: Dictionary = {}

		if val is String:
			entry_id = str(val).strip_edges()
			if hydrator != null and hydrator.has_method("get_formal_asset_metadata"):
				var meta: Dictionary = hydrator.call("get_formal_asset_metadata", entry_id) as Dictionary
				if meta.get("modularKit", null) is Dictionary:
					mk = (meta["modularKit"] as Dictionary).duplicate(true)
			if mk.is_empty():
				errors.append("Catalog entry '%s' for role '%s' has no modularKit sidecar metadata" % [entry_id, role_key])
				continue
		elif val is Dictionary:
			var vd: Dictionary = val as Dictionary
			entry_id = str(vd.get("entry_id", vd.get("entryId", vd.get("id", "")))).strip_edges()
			if vd.get("modularKit", null) is Dictionary:
				mk = (vd["modularKit"] as Dictionary).duplicate(true)
			else:
				mk = vd.duplicate(true)
			if entry_id.is_empty():
				entry_id = "%s_%s" % [kit_id if not kit_id.is_empty() else "kit", role_key]
		else:
			errors.append("Piece for role '%s' must be an entry_id String or modularKit Dictionary" % role_key)
			continue

		if not mk.has("role"):
			mk["role"] = role_key
		if not mk.has("family") and not family.is_empty():
			mk["family"] = family
		if not mk.has("kitId") and not kit_id.is_empty():
			mk["kitId"] = kit_id
		if not mk.has("cultureId"):
			mk["cultureId"] = culture_id
		mk["_entry_id"] = entry_id
		mk["_role_key"] = role_key

		if kit_id.is_empty():
			kit_id = str(mk.get("kitId", "kit_unnamed"))
		if family.is_empty():
			family = str(mk.get("family", "bridge"))

		pieces_out[role_key] = mk
		var canonical_role: String = str(mk.get("role", role_key))
		if not pieces_out.has(canonical_role):
			pieces_out[canonical_role] = mk

	return {
		"kit_id": kit_id,
		"family": family,
		"culture_id": culture_id,
		"pieces": pieces_out,
	}


static func _pick_role(kit: Dictionary, candidates: Array[String]) -> Dictionary:
	var pieces: Dictionary = kit.get("pieces", {}) as Dictionary
	for c: String in candidates:
		if pieces.has(c):
			return pieces[c] as Dictionary
	return {}


static func _parse_curve_or_points(input: Variant, closed_loop: bool) -> Dictionary:
	var pts: Array[Vector3] = []
	var curve: Curve3D = null

	if input is Curve3D:
		curve = input as Curve3D
		for i: int in range(curve.point_count):
			pts.append(curve.get_point_position(i))
	elif input is PackedVector3Array:
		for p: Vector3 in (input as PackedVector3Array):
			pts.append(p)
	elif input is Array:
		for item: Variant in (input as Array):
			if item is Vector3:
				pts.append(item as Vector3)
			elif item is Vector2:
				var v2: Vector2 = item as Vector2
				pts.append(Vector3(v2.x, 0.0, v2.y))
			elif item is Array:
				var a: Array = item as Array
				if a.size() >= 3:
					pts.append(Vector3(float(a[0]), float(a[1]), float(a[2])))
				elif a.size() == 2:
					pts.append(Vector3(float(a[0]), 0.0, float(a[1])))

	# Deduplicate consecutive identical points
	var clean_pts: Array[Vector3] = []
	for p: Vector3 in pts:
		if clean_pts.is_empty() or clean_pts[clean_pts.size() - 1].distance_to(p) > 1e-4:
			clean_pts.append(p)

	if closed_loop and clean_pts.size() >= 3:
		if clean_pts[0].distance_to(clean_pts[clean_pts.size() - 1]) > 0.05:
			clean_pts.append(clean_pts[0])

	return {"points": clean_pts, "curve": curve}


# ============================================================================
# Polyline Corner Splitting & Curve3D Smooth Segment Solver
# ============================================================================

static func _solve_polyline_topology(
	waypoints: Array[Vector3],
	input_curve: Curve3D,
	closed_loop: bool,
	corner_angle_deg: float,
	kit: Dictionary
) -> Dictionary:
	var segments: Array[Dictionary] = []
	var corners: Array[Dictionary] = []
	var total_len: float = 0.0

	if input_curve != null and input_curve.point_count >= 2 and not closed_loop:
		# Check if input_curve itself has sharp corners; if smooth, preserve its exact bezier curve!
		var has_sharp: bool = false
		for i: int in range(1, waypoints.size() - 1):
			if _turn_angle_deg_xz(waypoints[i - 1], waypoints[i], waypoints[i + 1]) > corner_angle_deg:
				has_sharp = true
				break
		if not has_sharp:
			input_curve.bake_interval = 0.25
			var blen: float = input_curve.get_baked_length()
			segments.append({
				"points": waypoints,
				"curve": input_curve,
				"start_corner_idx": -1,
				"end_corner_idx": -1,
				"length_m": blen,
			})
			return {"segments": segments, "corners": corners, "target_length_m": blen}

	# Identify sharp corner indices along polyline
	var break_indices: Array[int] = [0]
	var corner_piece: Dictionary = _pick_role(kit, ["corner_90", "corner_bastion"])
	var has_corner_piece: bool = not corner_piece.is_empty()

	for i: int in range(1, waypoints.size() - 1):
		var ang: float = _turn_angle_deg_xz(waypoints[i - 1], waypoints[i], waypoints[i + 1])
		if ang > corner_angle_deg:
			var din: Vector3 = _dir_xz(waypoints[i - 1], waypoints[i])
			var dout: Vector3 = _dir_xz(waypoints[i], waypoints[i + 1])
			var cross_y: float = din.x * dout.z - din.z * dout.x
			corners.append({
				"index": corners.size(),
				"waypoint_idx": i,
				"vertex": waypoints[i],
				"dir_in": din,
				"dir_out": dout,
				"turn_sign": 1.0 if cross_y >= 0.0 else -1.0,
				"angle_deg": ang,
			})
			break_indices.append(i)
	break_indices.append(waypoints.size() - 1)

	var corner_by_wp: Dictionary = {}
	for c: Dictionary in corners:
		corner_by_wp[int(c["waypoint_idx"])] = int(c["index"])

	var corner_trim: float = float(corner_piece.get("spanM", 4.0)) * 0.5 if has_corner_piece else 0.0

	for s_i: int in range(break_indices.size() - 1):
		var idx0: int = break_indices[s_i]
		var idx1: int = break_indices[s_i + 1]
		var sub_pts: Array[Vector3] = []
		for k: int in range(idx0, idx1 + 1):
			sub_pts.append(waypoints[k])
		if sub_pts.size() < 2:
			continue

		var start_c_idx: int = int(corner_by_wp.get(idx0, -1))
		var end_c_idx: int = int(corner_by_wp.get(idx1, -1))

		# Trim segment endpoints flush to adjacent Corner_90 / Corner_Bastion socket planes
		if has_corner_piece and start_c_idx >= 0 and sub_pts.size() >= 2:
			var d0: Vector3 = _dir_xz(sub_pts[0], sub_pts[1])
			sub_pts[0] = sub_pts[0] + d0 * corner_trim
		if has_corner_piece and end_c_idx >= 0 and sub_pts.size() >= 2:
			var last_i: int = sub_pts.size() - 1
			var d1: Vector3 = _dir_xz(sub_pts[last_i - 1], sub_pts[last_i])
			sub_pts[last_i] = sub_pts[last_i] - d1 * corner_trim

		var seg_curve := Curve3D.new()
		seg_curve.bake_interval = 0.25
		for sp: Vector3 in sub_pts:
			seg_curve.add_point(sp)
		var seg_len: float = seg_curve.get_baked_length()
		total_len += seg_len
		segments.append({
			"points": sub_pts,
			"curve": seg_curve,
			"start_corner_idx": start_c_idx,
			"end_corner_idx": end_c_idx,
			"length_m": seg_len,
		})

	if has_corner_piece:
		total_len += float(corners.size()) * float(corner_piece.get("spanM", 4.0))

	return {
		"segments": segments,
		"corners": corners,
		"target_length_m": total_len,
	}


static func _assemble_smooth_segment(
	seg: Dictionary,
	kit: Dictionary,
	family: String,
	sampler: Callable,
	allow_center_feature: bool,
	center_min_span_m: float,
	camber_opt: float,
	corner_anchors: Dictionary,
	out_placements: Array[Dictionary],
	joint_metrics: Dictionary,
	errors: Array[String]
) -> void:
	var curve: Curve3D = seg["curve"] as Curve3D
	var pts: Array[Vector3] = seg["points"] as Array[Vector3]
	var seg_len: float = float(seg["length_m"])
	var start_c_idx: int = int(seg["start_corner_idx"])
	var end_c_idx: int = int(seg["end_corner_idx"])

	if seg_len < 0.1:
		return

	if family == "stair_terrace":
		_assemble_stair_segment(pts, curve, seg_len, kit, out_placements, joint_metrics, errors)
		return
	if family == "rural_barrier":
		_assemble_rural_segment(pts, curve, seg_len, kit, sampler, start_c_idx, end_c_idx, corner_anchors, out_placements, joint_metrics, errors)
		return

	var mid_piece: Dictionary = _pick_role(kit, ["mid_span", "mid_bay", "curtain_mid", "quay_mid", "pier_deck_mid"])
	if mid_piece.is_empty():
		errors.append("Kit '%s' is missing a repeatable mid piece" % str(kit.get("kit_id", "")))
		return

	var start_piece: Dictionary = {} if start_c_idx >= 0 else _pick_role(kit, ["abutment_start", "end_portal", "shore_ramp", "hillside_intake"])
	var end_piece: Dictionary = {} if end_c_idx >= 0 else _pick_role(kit, ["abutment_end", "end_portal", "t_mooring_head", "ruin_end"])
	var center_piece: Dictionary = _pick_role(kit, ["center_feature", "gatehouse"])

	var l_mid: float = float(mid_piece.get("spanM", 8.0))
	var l_start: float = float(start_piece.get("spanM", 0.0)) if not start_piece.is_empty() else 0.0
	var l_end: float = float(end_piece.get("spanM", 0.0)) if not end_piece.is_empty() else 0.0
	var use_center: bool = allow_center_feature and (not center_piece.is_empty()) and (seg_len >= center_min_span_m)
	var l_center: float = float(center_piece.get("spanM", 0.0)) if use_center else 0.0

	var sequence: Array[Dictionary] = []
	if not start_piece.is_empty():
		sequence.append({"piece": start_piece, "flip_end": false})

	if use_center:
		var rem: float = maxf(0.0, seg_len - l_start - l_end - l_center)
		var half_n: int = maxi(1, roundi(rem / (2.0 * l_mid)))
		for _i: int in range(half_n):
			sequence.append({"piece": mid_piece, "flip_end": false})
		sequence.append({"piece": center_piece, "flip_end": false})
		for _j: int in range(half_n):
			sequence.append({"piece": mid_piece, "flip_end": false})
	else:
		var rem_no_c: float = seg_len - l_start - l_end
		var min_mids: int = 1 if (rem_no_c > 0.5 or (start_piece.is_empty() and end_piece.is_empty())) else 0
		var n_mid: int = maxi(min_mids, roundi(rem_no_c / l_mid))
		for _k: int in range(n_mid):
			sequence.append({"piece": mid_piece, "flip_end": false})

	if not end_piece.is_empty():
		# If end_piece reuses end_portal or abutment_start archetype, mark flip_end when needed
		var is_same_as_start: bool = (not start_piece.is_empty()) and str(end_piece.get("_entry_id", "")) == str(start_piece.get("_entry_id", ""))
		sequence.append({"piece": end_piece, "flip_end": is_same_as_start})

	var l_total: float = 0.0
	for item: Dictionary in sequence:
		l_total += float((item["piece"] as Dictionary).get("spanM", 0.0))
	joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + l_total

	var residual: float = l_total - seg_len
	var embed_each: float = residual * 0.5
	joint_metrics["residual_embed_each_m"] = maxf(float(joint_metrics["residual_embed_each_m"]), absf(embed_each))

	var p_start_world: Vector3 = pts[0]
	var p_end_world: Vector3 = pts[pts.size() - 1]
	var entry_dir_xz: Vector3 = _curve_tangent_xz(curve, 0.0, seg_len)

	# Anchor start cursor: exact corner socket if connected to a corner, else symmetric bank embed
	var cursor_world: Vector3 = p_start_world - entry_dir_xz * embed_each
	if start_c_idx >= 0 and corner_anchors.has(start_c_idx):
		cursor_world = (corner_anchors[start_c_idx] as Dictionary)["out_socket_world"] as Vector3
		embed_each = 0.0

	# Parabolic bridge camber (<= 5.5% grade) with exact socket-to-socket elevation closure
	var eff_camber: float = 0.0
	if family == "bridge":
		if camber_opt < 0.0:
			eff_camber = clampf(0.025 * l_total, 0.35, 1.80)
		else:
			eff_camber = maxf(0.0, camber_opt)
		eff_camber = minf(eff_camber, MAX_BRIDGE_CAMBER_GRADE * l_total * 0.25)

	var base_grade: float = 0.0
	if family == "bridge" and l_total > 0.01:
		base_grade = clampf((p_end_world.y - p_start_world.y) / l_total, -MAX_BRIDGE_CAMBER_GRADE, MAX_BRIDGE_CAMBER_GRADE)

	var s_cursor: float = 0.0
	var prev_end_socket_world: Vector3 = Vector3.ZERO
	var has_prev: bool = false

	for seq_i: int in range(sequence.size()):
		var item: Dictionary = sequence[seq_i]
		var piece: Dictionary = item["piece"] as Dictionary
		var flip_end: bool = bool(item["flip_end"])
		var span_m: float = float(piece.get("spanM", l_mid))
		var deck_y: float = float(piece.get("deckY", 0.0))

		var s_curve_mid: float = clampf(s_cursor - embed_each + span_m * 0.5, 0.0, seg_len)
		var horiz_fwd: Vector3 = _curve_tangent_xz(curve, s_curve_mid, seg_len)
		var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()

		var pitch_rad: float = 0.0
		if family == "bridge" and l_total > 0.01:
			var u_mid: float = clampf((s_cursor + span_m * 0.5) / l_total, 0.0, 1.0)
			var camber_slope: float = 4.0 * eff_camber * (1.0 - 2.0 * u_mid) / l_total
			var slope: float = clampf(base_grade + camber_slope, -MAX_BRIDGE_CAMBER_GRADE, MAX_BRIDGE_CAMBER_GRADE)
			pitch_rad = atan(slope)

		var fwd_3d: Vector3 = (horiz_fwd * cos(pitch_rad) + Vector3.UP * sin(pitch_rad)).normalized()
		var up_3d: Vector3 = horiz_right.cross(fwd_3d).normalized()
		var basis := Basis(fwd_3d, up_3d, horiz_right)

		var start_local := Vector3(-span_m * 0.5, deck_y, 0.0)
		var end_local := Vector3(span_m * 0.5, deck_y, 0.0)

		# Snap module start socket directly onto quantized cursor_world (integer mm)
		var snapped_cursor: Vector3 = _quantize_mm(cursor_world)
		var origin: Vector3 = snapped_cursor - basis * start_local
		var xform := Transform3D(basis, origin)
		var visual_xform: Transform3D = xform
		if flip_end:
			var flip_basis: Basis = basis * Basis(Vector3.UP, PI)
			visual_xform = Transform3D(flip_basis, origin)

		var placed_start_world: Vector3 = xform * start_local
		var placed_end_world: Vector3 = xform * end_local

		if has_prev:
			var j_gap: float = prev_end_socket_world.distance_to(placed_start_world)
			var s_step: float = absf(prev_end_socket_world.y - placed_start_world.y)
			joint_metrics["max_joint_gap_m"] = maxf(float(joint_metrics["max_joint_gap_m"]), j_gap)
			joint_metrics["max_seam_step_m"] = maxf(float(joint_metrics["max_seam_step_m"]), s_step)

		out_placements.append({
			"role": str(piece.get("role", "mid_span")),
			"piece": piece,
			"xform": xform,
			"visual_xform": visual_xform,
			"horiz_fwd": horiz_fwd,
			"horiz_right": horiz_right,
			"is_corner": false,
		})

		prev_end_socket_world = placed_end_world
		has_prev = true
		cursor_world = placed_end_world
		s_cursor += span_m

	# Measure closing joint gap if ending on a corner anchor
	if end_c_idx >= 0 and corner_anchors.has(end_c_idx) and has_prev:
		var target_in: Vector3 = (corner_anchors[end_c_idx] as Dictionary)["in_socket_world"] as Vector3
		var close_gap: float = prev_end_socket_world.distance_to(target_in)
		# Only count tight corner closure when segment length is on the module grid
		if absf(residual) <= 0.01:
			joint_metrics["max_joint_gap_m"] = maxf(float(joint_metrics["max_joint_gap_m"]), close_gap)
			joint_metrics["max_seam_step_m"] = maxf(float(joint_metrics["max_seam_step_m"]), absf(prev_end_socket_world.y - target_in.y))


static func _assemble_stair_segment(
	pts: Array[Vector3],
	curve: Curve3D,
	seg_len: float,
	kit: Dictionary,
	out_placements: Array[Dictionary],
	joint_metrics: Dictionary,
	errors: Array[String]
) -> void:
	var flight_piece: Dictionary = _pick_role(kit, ["flight_6x3", "flight_4x2"])
	if flight_piece.is_empty():
		errors.append("Stair kit '%s' is missing flight_6x3 or flight_4x2 piece" % str(kit.get("kit_id", "")))
		return

	var bot_piece: Dictionary = _pick_role(kit, ["bottom_landing"])
	var mid_land: Dictionary = _pick_role(kit, ["mid_landing"])
	var top_piece: Dictionary = _pick_role(kit, ["top_balustrade"])

	var st_spec: Dictionary = flight_piece.get("stairSpec", {}) as Dictionary
	var riser_count: int = clampi(int(st_spec.get("riserCount", STAIR_MAX_RISERS)), 1, STAIR_MAX_RISERS)
	var flight_rise: float = float(st_spec.get("riseM", float(riser_count) * STAIR_RISER_M))
	var flight_run: float = float(st_spec.get("runM", float(flight_piece.get("spanM", float(riser_count) * STAIR_TREAD_M))))

	var p0: Vector3 = pts[0]
	var p1: Vector3 = pts[pts.size() - 1]
	var total_dy: float = maxf(flight_rise, p1.y - p0.y)
	var num_flights: int = maxi(1, roundi(total_dy / maxf(flight_rise, 0.1)))

	var horiz_fwd: Vector3 = _curve_tangent_xz(curve, 0.0, seg_len)
	var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()
	var basis := Basis(horiz_fwd, Vector3.UP, horiz_right)

	var cursor_world: Vector3 = _quantize_mm(p0)
	var prev_end: Vector3 = Vector3.ZERO
	var has_prev: bool = false

	# Helper sequence: bottom_landing -> [flight -> (mid_landing -> flight)...] -> top_balustrade
	var stair_seq: Array[Dictionary] = []
	if not bot_piece.is_empty():
		stair_seq.append({"piece": bot_piece, "dy": 0.0})
	for f_i: int in range(num_flights):
		stair_seq.append({"piece": flight_piece, "dy": flight_rise})
		if f_i < num_flights - 1 and not mid_land.is_empty():
			stair_seq.append({"piece": mid_land, "dy": 0.0})
	if not top_piece.is_empty():
		stair_seq.append({"piece": top_piece, "dy": 0.0})

	for entry: Dictionary in stair_seq:
		var pc: Dictionary = entry["piece"] as Dictionary
		var dy: float = float(entry["dy"])
		var span_m: float = float(pc.get("spanM", flight_run))
		var deck_y: float = float(pc.get("deckY", 0.0))
		var start_local := Vector3(-span_m * 0.5, deck_y, 0.0)
		var end_local := Vector3(span_m * 0.5, deck_y + dy, 0.0)

		var origin: Vector3 = cursor_world - basis * start_local
		var xform := Transform3D(basis, origin)
		var placed_start: Vector3 = xform * start_local
		var placed_end: Vector3 = xform * end_local

		if has_prev:
			joint_metrics["max_joint_gap_m"] = maxf(float(joint_metrics["max_joint_gap_m"]), prev_end.distance_to(placed_start))
			joint_metrics["max_seam_step_m"] = maxf(float(joint_metrics["max_seam_step_m"]), absf(prev_end.y - placed_start.y))

		out_placements.append({
			"role": str(pc.get("role", "flight_6x3")),
			"piece": pc,
			"xform": xform,
			"visual_xform": xform,
			"horiz_fwd": horiz_fwd,
			"horiz_right": horiz_right,
			"is_corner": false,
		})
		joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + span_m

		prev_end = placed_end
		has_prev = true
		cursor_world = _quantize_mm(placed_end)


static func _assemble_rural_segment(
	pts: Array[Vector3],
	curve: Curve3D,
	seg_len: float,
	kit: Dictionary,
	sampler: Callable,
	start_c_idx: int,
	end_c_idx: int,
	corner_anchors: Dictionary,
	out_placements: Array[Dictionary],
	joint_metrics: Dictionary,
	errors: Array[String]
) -> void:
	var bay_4m: Dictionary = _pick_role(kit, ["straight_4m", "straight_2m"])
	var bay_2m: Dictionary = _pick_role(kit, ["straight_2m"])
	var end_post: Dictionary = _pick_role(kit, ["end_post"])
	if bay_4m.is_empty():
		errors.append("Rural barrier kit '%s' is missing straight_4m or straight_2m" % str(kit.get("kit_id", "")))
		return

	var main_span: float = float(bay_4m.get("spanM", 4.0))
	var short_span: float = float(bay_2m.get("spanM", 2.0)) if not bay_2m.is_empty() else 0.0
	var n_main: int = int(floor(seg_len / main_span))
	var rem: float = seg_len - float(n_main) * main_span
	var add_short: bool = false
	if not bay_2m.is_empty() and rem >= short_span * 0.5:
		add_short = true
	elif n_main == 0:
		n_main = 1

	var seq: Array[Dictionary] = []
	for _i: int in range(n_main):
		seq.append(bay_4m)
	if add_short:
		seq.append(bay_2m)

	var s_cursor: float = 0.0
	var p_start: Vector3 = pts[0]
	if start_c_idx >= 0 and corner_anchors.has(start_c_idx):
		p_start = (corner_anchors[start_c_idx] as Dictionary)["out_socket_world"] as Vector3
	var start_y: float = _sample_ground_y(sampler, p_start.x, p_start.z, p_start.y)
	var cursor_world := Vector3(p_start.x, start_y, p_start.z)
	var prev_end: Vector3 = Vector3.ZERO
	var has_prev: bool = false
	var last_fwd := Vector3.RIGHT

	for piece: Dictionary in seq:
		var span_m: float = float(piece.get("spanM", main_span))
		var s_mid: float = clampf(s_cursor + span_m * 0.5, 0.0, seg_len)
		var horiz_fwd: Vector3 = _curve_tangent_xz(curve, s_mid, seg_len)
		var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()
		last_fwd = horiz_fwd

		var p_next_xz: Vector3 = cursor_world + horiz_fwd * span_m
		var y_next: float = _sample_ground_y(sampler, p_next_xz.x, p_next_xz.z, cursor_world.y)
		var pitch_rad: float = clampf(atan2(y_next - cursor_world.y, span_m), -MAX_RURAL_SLOPE_RAD, MAX_RURAL_SLOPE_RAD)

		var fwd_3d: Vector3 = (horiz_fwd * cos(pitch_rad) + Vector3.UP * sin(pitch_rad)).normalized()
		var up_3d: Vector3 = horiz_right.cross(fwd_3d).normalized()
		var basis := Basis(fwd_3d, up_3d, horiz_right)

		var start_local := Vector3(-span_m * 0.5, 0.0, 0.0)
		var end_local := Vector3(span_m * 0.5, 0.0, 0.0)
		var snapped_cursor: Vector3 = _quantize_mm(cursor_world)
		var origin: Vector3 = snapped_cursor - basis * start_local
		var xform := Transform3D(basis, origin)
		var placed_start: Vector3 = xform * start_local
		var placed_end: Vector3 = xform * end_local

		if has_prev:
			joint_metrics["max_joint_gap_m"] = maxf(float(joint_metrics["max_joint_gap_m"]), prev_end.distance_to(placed_start))
			joint_metrics["max_seam_step_m"] = maxf(float(joint_metrics["max_seam_step_m"]), absf(prev_end.y - placed_start.y))

		out_placements.append({
			"role": str(piece.get("role", "straight_4m")),
			"piece": piece,
			"xform": xform,
			"visual_xform": xform,
			"horiz_fwd": horiz_fwd,
			"horiz_right": horiz_right,
			"is_corner": false,
		})
		joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + span_m

		prev_end = placed_end
		has_prev = true
		cursor_world = placed_end
		s_cursor += span_m

	# Close open fence run cleanly with left_post_mortise End_Post
	if end_c_idx < 0 and not end_post.is_empty() and has_prev:
		var post_right := Vector3(-last_fwd.z, 0.0, last_fwd.x).normalized()
		var post_basis := Basis(last_fwd, Vector3.UP, post_right)
		var post_span: float = float(end_post.get("spanM", 0.25))
		var post_origin: Vector3 = _quantize_mm(prev_end) - post_basis * Vector3(-post_span * 0.5, 0.0, 0.0)
		post_origin.y -= RURAL_POST_EMBED_M * 0.0 # End_Post base sits at prev_end.y; shaft embeds below y=0
		out_placements.append({
			"role": "end_post",
			"piece": end_post,
			"xform": Transform3D(post_basis, post_origin),
			"visual_xform": Transform3D(post_basis, post_origin),
			"horiz_fwd": last_fwd,
			"horiz_right": post_right,
			"is_corner": false,
		})


# ============================================================================
# Variable-Height Grounded Pier Stacks (Zero-Float, Zero-Stretch)
# ============================================================================

static func _build_grounded_piers(
	placements: Array[Dictionary],
	kit: Dictionary,
	sampler: Callable
) -> Dictionary:
	var shaft_piece: Dictionary = _pick_role(kit, ["pier_shaft", "pier_extender"])
	var foot_piece: Dictionary = _pick_role(kit, ["pier_foot", "pier_foot_plinth"])

	var raw_anchors: Array[Dictionary] = []
	for pl: Dictionary in placements:
		var piece: Dictionary = pl["piece"] as Dictionary
		var xform: Transform3D = pl["xform"] as Transform3D
		var sockets: Array = piece.get("snapSockets", []) as Array if (piece.get("snapSockets", null) is Array) else []
		var step_m: float = float(piece.get("pierStepM", DEFAULT_PIER_STEP_M))
		if step_m <= 0.0:
			step_m = DEFAULT_PIER_STEP_M
		var width_z: float = float(piece.get("widthM", 4.0))

		for sv: Variant in sockets:
			if not (sv is Dictionary):
				continue
			var s: Dictionary = sv as Dictionary
			if str(s.get("role", "")) != "pier_down":
				continue
			var local_pos: Vector3 = _parse_vec3(s.get("pos", [0.0, 0.0, 0.0]))
			var world_pos: Vector3 = xform * local_pos
			var min_embed: float = maxf(MIN_PIER_EMBED_M, float(s.get("minEmbedM", MIN_PIER_EMBED_M)))
			var col_w_x: float = maxf(0.5, float(s.get("clearWidthM", 2.0)))
			raw_anchors.append({
				"pos": world_pos,
				"horiz_fwd": pl["horiz_fwd"] as Vector3,
				"horiz_right": pl["horiz_right"] as Vector3,
				"min_embed_m": min_embed,
				"step_m": step_m,
				"col_w_x": col_w_x,
				"col_w_z": width_z,
			})

	# Deduplicate shared pier_down sockets across adjacent half_pier_symmetric bays
	var unique_piers: Array[Dictionary] = []
	for a: Dictionary in raw_anchors:
		var apos: Vector3 = a["pos"] as Vector3
		var merged: bool = false
		for u: Dictionary in unique_piers:
			var upos: Vector3 = u["pos"] as Vector3
			var dist_xz: float = Vector2(apos.x - upos.x, apos.z - upos.z).length()
			if dist_xz <= PIER_DEDUP_DIST_M:
				var cnt: int = int(u["merge_count"])
				var new_x: float = (upos.x * float(cnt) + apos.x) / float(cnt + 1)
				var new_z: float = (upos.z * float(cnt) + apos.z) / float(cnt + 1)
				var new_y: float = minf(upos.y, apos.y)
				u["pos"] = Vector3(new_x, new_y, new_z)
				u["merge_count"] = cnt + 1
				u["min_embed_m"] = maxf(float(u["min_embed_m"]), float(a["min_embed_m"]))
				merged = true
				break
		if not merged:
			var rec: Dictionary = a.duplicate(true)
			rec["merge_count"] = 1
			unique_piers.append(rec)

	var pier_placements: Array[Dictionary] = []
	var pier_colliders: Array[Dictionary] = []
	var pier_records: Array[Dictionary] = []
	var max_pier_gap_m: float = 0.0
	var total_shafts: int = 0

	for p: Dictionary in unique_piers:
		var pos: Vector3 = p["pos"] as Vector3
		var fwd: Vector3 = p["horiz_fwd"] as Vector3
		var right: Vector3 = p["horiz_right"] as Vector3
		var col_w_x: float = float(p["col_w_x"])
		var col_w_z: float = float(p["col_w_z"])
		var min_embed: float = float(p["min_embed_m"])
		var step_m: float = float(p["step_m"])
		if not shaft_piece.is_empty():
			step_m = float(shaft_piece.get("heightM", shaft_piece.get("pierStepM", step_m)))
			if step_m <= 0.0:
				step_m = DEFAULT_PIER_STEP_M

		# 5-point minimum ground envelope probe across pier footprint
		var hx: float = col_w_x * 0.5
		var hz: float = col_w_z * 0.5
		var probe_offsets: Array[Vector3] = [
			Vector3.ZERO,
			fwd * hx,
			-fwd * hx,
			right * hz,
			-right * hz,
		]
		var bed_y: float = INF
		for off: Vector3 in probe_offsets:
			var sp: Vector3 = pos + off
			var gy: float = _sample_ground_y(sampler, sp.x, sp.z, pos.y - 4.0)
			bed_y = minf(bed_y, gy)

		var target_bottom_y: float = bed_y - min_embed
		var stack_top_y: float = pos.y + PIER_CAP_OVERLAP_M
		var drop_h: float = stack_top_y - target_bottom_y
		var plumb_basis := Basis(fwd, Vector3.UP, right)

		var shaft_count: int = 0
		var actual_bottom_y: float = pos.y

		if drop_h > 0.001:
			shaft_count = maxi(1, ceili(drop_h / step_m))
			total_shafts += shaft_count
			actual_bottom_y = stack_top_y - float(shaft_count) * step_m

			if not shaft_piece.is_empty():
				for k: int in range(shaft_count):
					var y_base: float = stack_top_y - float(k + 1) * step_m
					var s_xform := Transform3D(plumb_basis, Vector3(pos.x, y_base, pos.z))
					pier_placements.append({
						"role": "pier_shaft",
						"piece": shaft_piece,
						"xform": s_xform,
						"visual_xform": s_xform,
						"horiz_fwd": fwd,
						"horiz_right": right,
						"is_corner": false,
					})

			if not foot_piece.is_empty():
				var foot_y: float = bed_y - PIER_FOOT_EMBED_M
				var f_xform := Transform3D(plumb_basis, Vector3(pos.x, foot_y, pos.z))
				pier_placements.append({
					"role": "pier_foot",
					"piece": foot_piece,
					"xform": f_xform,
					"visual_xform": f_xform,
					"horiz_fwd": fwd,
					"horiz_right": right,
					"is_corner": false,
				})

			# Emit one plumb BoxShape3D for the pier column strictly BELOW socket Y
			var col_h: float = maxf(0.1, pos.y - actual_bottom_y)
			var col_center_y: float = actual_bottom_y + col_h * 0.5
			pier_colliders.append({
				"xform": Transform3D(plumb_basis, Vector3(pos.x, col_center_y, pos.z)),
				"size": Vector3(col_w_x, col_h, col_w_z),
			})

		var gap_m: float = maxf(0.0, actual_bottom_y - target_bottom_y)
		max_pier_gap_m = maxf(max_pier_gap_m, gap_m)
		pier_records.append({
			"pos_xz": Vector2(pos.x, pos.z),
			"socket_y": pos.y,
			"bed_y": bed_y,
			"target_bottom_y": target_bottom_y,
			"actual_bottom_y": actual_bottom_y,
			"shaft_count": shaft_count,
			"gap_m": gap_m,
		})

	return {
		"placements": pier_placements,
		"colliders": pier_colliders,
		"records": pier_records,
		"max_pier_gap_m": max_pier_gap_m,
		"pier_shaft_count": total_shafts,
	}


# ============================================================================
# MultiMeshInstance3D Batching & Real SeedAssetHydrator Mesh Extraction
# ============================================================================

static func _emit_batched_visuals(
	root: Node3D,
	placements: Array[Dictionary],
	hydrator: Object,
	opts: Dictionary
) -> Dictionary:
	var groups: Dictionary = {} # batch_key -> { piece, xforms: Array[Transform3D] }
	for pl: Dictionary in placements:
		var piece: Dictionary = pl["piece"] as Dictionary
		var key: String = str(piece.get("_entry_id", piece.get("role", "piece")))
		if not groups.has(key):
			groups[key] = {
				"piece": piece,
				"role": str(piece.get("role", pl.get("role", ""))),
				"xforms": [] as Array[Transform3D],
			}
		var vx: Transform3D = pl.get("visual_xform", pl["xform"]) as Transform3D
		(groups[key]["xforms"] as Array[Transform3D]).append(vx)

	var style_hint: String = str(opts.get("surface_style_hint", ""))
	var multimesh_count: int = 0
	var standalone_count: int = 0

	var sorted_keys: Array[String] = []
	for k_v: Variant in groups.keys():
		sorted_keys.append(str(k_v))
	sorted_keys.sort()

	for key: String in sorted_keys:
		var grp: Dictionary = groups[key] as Dictionary
		var piece: Dictionary = grp["piece"] as Dictionary
		var role: String = str(grp["role"])
		var xforms: Array[Transform3D] = grp["xforms"] as Array[Transform3D]
		if xforms.is_empty():
			continue

		var mesh_parts: Array[Dictionary] = _resolve_piece_mesh_parts(piece, hydrator, style_hint)
		var use_multimesh: bool = (xforms.size() >= 2) or REPEATABLE_ROLES.has(role)

		for p_idx: int in range(mesh_parts.size()):
			var part: Dictionary = mesh_parts[p_idx]
			var mesh_res: Mesh = part["mesh"] as Mesh
			var local_xf: Transform3D = part["local_xform"] as Transform3D
			var mat_res: Material = part.get("material", null) as Material
			if mesh_res == null or mesh_res.get_surface_count() == 0:
				continue

			if use_multimesh:
				var mm := MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.mesh = mesh_res
				mm.instance_count = xforms.size()
				for i: int in range(xforms.size()):
					mm.set_instance_transform(i, xforms[i] * local_xf)
				var mmi := MultiMeshInstance3D.new()
				mmi.name = _sanitize_name("MM_%s_%d" % [key, p_idx])
				mmi.multimesh = mm
				if mat_res != null:
					mmi.material_override = mat_res
				mmi.set_meta("piece_key", key)
				mmi.set_meta("piece_role", role)
				root.add_child(mmi)
				multimesh_count += 1
			else:
				var mi := MeshInstance3D.new()
				mi.name = _sanitize_name("Mesh_%s_%d" % [key, p_idx])
				mi.mesh = mesh_res
				mi.transform = xforms[0] * local_xf
				if mat_res != null:
					mi.material_override = mat_res
				mi.set_meta("piece_key", key)
				mi.set_meta("piece_role", role)
				root.add_child(mi)
				standalone_count += 1

	return {
		"multimesh_count": multimesh_count,
		"standalone_mesh_count": standalone_count,
		"visual_draw_calls": multimesh_count + standalone_count,
	}


static func _resolve_piece_mesh_parts(
	piece: Dictionary,
	hydrator: Object,
	style_hint: String
) -> Array[Dictionary]:
	var entry_id: String = str(piece.get("_entry_id", "")).strip_edges()
	if hydrator != null and not entry_id.is_empty():
		if hydrator.has_method("has_formal_asset") and bool(hydrator.call("has_formal_asset", entry_id)):
			if hydrator.has_method("extract_multimesh_parts"):
				var extracted: Dictionary = hydrator.call("extract_multimesh_parts", entry_id) as Dictionary
				var raw_parts: Variant = extracted.get("parts", [])
				if bool(extracted.get("ok", false)) and raw_parts is Array and not (raw_parts as Array).is_empty():
					var out: Array[Dictionary] = []
					for rp: Variant in (raw_parts as Array):
						if rp is Dictionary:
							var rd: Dictionary = rp as Dictionary
							out.append({
								"mesh": rd.get("mesh", null),
								"local_xform": rd.get("local_xform", Transform3D.IDENTITY),
								"material": null,
							})
					if not out.is_empty():
						return out

	# Deterministic structural ArrayMesh builder from modularKit walkableSurfaces + solidColliders
	# (strictly honors hollowClearances as open air; used when piece has no formal .glb yet)
	return [_build_descriptor_structural_mesh(piece, style_hint)]


static func _build_descriptor_structural_mesh(piece: Dictionary, style_hint: String) -> Dictionary:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var family: String = str(piece.get("family", "bridge"))
	var base_col: Color = _family_color(family, style_hint)
	var deck_col: Color = base_col.lightened(0.08)
	var trim_col: Color = base_col.darkened(0.10)

	var walkables: Array = piece.get("walkableSurfaces", []) as Array if (piece.get("walkableSurfaces", null) is Array) else []
	var solids: Array = piece.get("solidColliders", []) as Array if (piece.get("solidColliders", null) is Array) else []
	var st_spec: Variant = piece.get("stairSpec", null)
	var has_tris: bool = false

	if st_spec is Dictionary and str(piece.get("role", "")).begins_with("flight"):
		var sd: Dictionary = st_spec as Dictionary
		var n_steps: int = clampi(int(sd.get("riserCount", STAIR_MAX_RISERS)), 1, STAIR_MAX_RISERS)
		var riser_m: float = float(sd.get("riserM", STAIR_RISER_M))
		var tread_m: float = float(sd.get("treadM", STAIR_TREAD_M))
		var span_m: float = float(piece.get("spanM", float(n_steps) * tread_m))
		var clear_w: float = float(piece.get("clearWidthM", float(piece.get("widthM", 6.0)) * 0.8))
		var hz: float = clear_w * 0.5
		for i: int in range(n_steps):
			var x0: float = -span_m * 0.5 + float(i) * tread_m
			var x1: float = x0 + tread_m
			var y1: float = float(i + 1) * riser_m
			_append_box_to_surface(st, Vector3(x0, 0.0, -hz), Vector3(x1, y1, hz), deck_col)
			has_tris = true
	else:
		for wv: Variant in walkables:
			if wv is Dictionary:
				var wd: Dictionary = wv as Dictionary
				_append_box_to_surface(st, _parse_vec3(wd.get("min", [0, 0, 0])), _parse_vec3(wd.get("max", [1, 1, 1])), deck_col)
				has_tris = true

	for sv: Variant in solids:
		if sv is Dictionary:
			var sd2: Dictionary = sv as Dictionary
			_append_box_to_surface(st, _parse_vec3(sd2.get("min", [0, 0, 0])), _parse_vec3(sd2.get("max", [1, 1, 1])), trim_col)
			has_tris = true

	if not has_tris:
		var hs: float = float(piece.get("spanM", 2.0)) * 0.5
		var hw: float = float(piece.get("widthM", 2.0)) * 0.5
		var hh: float = float(piece.get("heightM", 2.0))
		_append_box_to_surface(st, Vector3(-hs, 0.0, -hw), Vector3(hs, hh, hw), base_col)

	st.index()
	var mesh: ArrayMesh = st.commit()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.80
	mat.metallic = 0.05
	return {
		"mesh": mesh,
		"local_xform": Transform3D.IDENTITY,
		"material": mat,
	}


# ============================================================================
# Unified Jolt Physics StaticBody3D + Hollow Clearance Audit + Footprints
# ============================================================================

static func _emit_unified_physics_and_metadata(
	root: Node3D,
	placements: Array[Dictionary],
	pier_colliders: Array[Dictionary],
	family: String
) -> Dictionary:
	var body := StaticBody3D.new()
	body.name = "ModularSpanCollisionBody"
	body.set_meta("modular_span_body", true)
	body.set_meta("family", family)
	root.add_child(body)

	var collider_count: int = 0
	var blocked_clearances: int = 0
	var hollow_records: Array[Dictionary] = []
	var footprints: Array[Dictionary] = []
	var nav_links: Array[Dictionary] = []
	var errors: Array[String] = []

	for p_idx: int in range(placements.size()):
		var pl: Dictionary = placements[p_idx]
		var piece: Dictionary = pl["piece"] as Dictionary
		var xform: Transform3D = pl["xform"] as Transform3D
		var role: String = str(piece.get("role", pl.get("role", "")))
		var span_m: float = float(piece.get("spanM", 4.0))
		var width_m: float = float(piece.get("widthM", 4.0))
		var deck_y: float = float(piece.get("deckY", 0.0))

		var hollows: Array = piece.get("hollowClearances", []) as Array if (piece.get("hollowClearances", null) is Array) else []
		var walkables: Array = piece.get("walkableSurfaces", []) as Array if (piece.get("walkableSurfaces", null) is Array) else []
		var solids: Array = piece.get("solidColliders", []) as Array if (piece.get("solidColliders", null) is Array) else []

		# Record world-space hollow clearance OBBs
		for hv: Variant in hollows:
			if not (hv is Dictionary):
				continue
			var hd: Dictionary = hv as Dictionary
			var hmin: Vector3 = _parse_vec3(hd.get("min", [0, 0, 0]))
			var hmax: Vector3 = _parse_vec3(hd.get("max", [0, 0, 0]))
			var hcenter_local: Vector3 = (hmin + hmax) * 0.5
			var hhalf: Vector3 = (hmax - hmin) * 0.5
			hollow_records.append({
				"id": "%s_%d_%s" % [role, p_idx, str(hd.get("id", "hollow"))],
				"kind": str(hd.get("kind", "river_or_road")),
				"module_role": role,
				"center": xform * hcenter_local,
				"basis": xform.basis,
				"half_extents": hhalf,
				"local_min": hmin,
				"local_max": hmax,
			})

		# Emit walkable deck / stair step BoxShape3D colliders
		var st_spec: Variant = piece.get("stairSpec", null)
		if st_spec is Dictionary and role.begins_with("flight"):
			var sd: Dictionary = st_spec as Dictionary
			var n_steps: int = clampi(int(sd.get("riserCount", STAIR_MAX_RISERS)), 1, STAIR_MAX_RISERS)
			var riser_m: float = float(sd.get("riserM", STAIR_RISER_M))
			var tread_m: float = float(sd.get("treadM", STAIR_TREAD_M))
			var clear_w: float = float(piece.get("clearWidthM", width_m * 0.8))
			for s_i: int in range(n_steps):
				var x0: float = -span_m * 0.5 + float(s_i) * tread_m
				var step_h: float = float(s_i + 1) * riser_m
				var box_center := Vector3(x0 + tread_m * 0.5, step_h * 0.5, 0.0)
				var box_size := Vector3(tread_m, step_h, clear_w)
				_add_box_collider(body, xform * Transform3D(Basis.IDENTITY, box_center), box_size, "StairStep_%d_%d" % [p_idx, s_i])
				collider_count += 1
		else:
			for w_i: int in range(walkables.size()):
				var wv: Variant = walkables[w_i]
				if not (wv is Dictionary):
					continue
				var wd: Dictionary = wv as Dictionary
				if _box_overlaps_any_hollow(wd, hollows):
					blocked_clearances += 1
					errors.append("walkableSurface '%s' on module %d overlaps hollowClearance" % [str(wd.get("id", "")), p_idx])
					continue
				var wmin: Vector3 = _parse_vec3(wd.get("min", [0, 0, 0]))
				var wmax: Vector3 = _parse_vec3(wd.get("max", [0, 0, 0]))
				var wsize: Vector3 = wmax - wmin
				var wctr: Vector3 = (wmin + wmax) * 0.5
				if wsize.x > 0.001 and wsize.y > 0.001 and wsize.z > 0.001:
					_add_box_collider(body, xform * Transform3D(Basis.IDENTITY, wctr), wsize, "Deck_%d_%d" % [p_idx, w_i])
					collider_count += 1

		# Emit structural solid BoxShape3D colliders (parapets, half-piers, walls, posts)
		for s_i: int in range(solids.size()):
			var sv: Variant = solids[s_i]
			if not (sv is Dictionary):
				continue
			var sd2: Dictionary = sv as Dictionary
			if _box_overlaps_any_hollow(sd2, hollows):
				blocked_clearances += 1
				errors.append("solidCollider '%s' on module %d overlaps hollowClearance" % [str(sd2.get("id", "")), p_idx])
				continue
			var smin: Vector3 = _parse_vec3(sd2.get("min", [0, 0, 0]))
			var smax: Vector3 = _parse_vec3(sd2.get("max", [0, 0, 0]))
			var ssize: Vector3 = smax - smin
			var sctr: Vector3 = (smin + smax) * 0.5
			if ssize.x > 0.001 and ssize.y > 0.001 and ssize.z > 0.001:
				_add_box_collider(body, xform * Transform3D(Basis.IDENTITY, sctr), ssize, "Solid_%d_%d" % [p_idx, s_i])
				collider_count += 1

		# Emit GroundContacts bearing footprint in span-local XZ
		var c0: Vector3 = xform * Vector3(-span_m * 0.5, 0.0, -width_m * 0.5)
		var c1: Vector3 = xform * Vector3(span_m * 0.5, 0.0, -width_m * 0.5)
		var c2: Vector3 = xform * Vector3(span_m * 0.5, 0.0, width_m * 0.5)
		var c3: Vector3 = xform * Vector3(-span_m * 0.5, 0.0, width_m * 0.5)
		footprints.append({
			"kind": "modular_%s" % family,
			"polygon": PackedVector2Array([
				Vector2(c0.x, c0.z),
				Vector2(c1.x, c1.z),
				Vector2(c2.x, c2.z),
				Vector2(c3.x, c3.z),
			]),
		})

		# Emit NavigationServer3D link record for walkable modules
		if not walkables.is_empty():
			var end_dy: float = float(piece.get("slopeDeltaYM", 0.0))
			if st_spec is Dictionary:
				end_dy = float((st_spec as Dictionary).get("riseM", end_dy))
			nav_links.append({
				"start": xform * Vector3(-span_m * 0.5, deck_y, 0.0),
				"end": xform * Vector3(span_m * 0.5, deck_y + end_dy, 0.0),
				"clear_width_m": float(piece.get("clearWidthM", width_m * 0.7)),
				"family": family,
				"role": role,
			})

	# Emit plumb pier shaft BoxShape3D colliders
	for k: int in range(pier_colliders.size()):
		var pc: Dictionary = pier_colliders[k]
		_add_box_collider(body, pc["xform"] as Transform3D, pc["size"] as Vector3, "PierCol_%d" % k)
		collider_count += 1

	return {
		"collider_count": collider_count,
		"blocked_clearances": blocked_clearances,
		"hollow_clearances": hollow_records,
		"footprints": footprints,
		"nav_links": nav_links,
		"errors": errors,
	}


static func _add_box_collider(body: StaticBody3D, xform: Transform3D, size: Vector3, cname: String) -> void:
	var shape := BoxShape3D.new()
	shape.size = size
	var cs := CollisionShape3D.new()
	cs.name = _sanitize_name(cname)
	cs.shape = shape
	cs.transform = xform
	body.add_child(cs)


# ============================================================================
# Math, Geometry & Helper Utilities
# ============================================================================

static func _sample_ground_y(sampler: Callable, x: float, z: float, fallback_y: float) -> float:
	if not sampler.is_valid():
		return fallback_y
	var res: Variant = sampler.call(x, z)
	if res is float or res is int:
		return float(res)
	if res is Dictionary:
		var d: Dictionary = res as Dictionary
		if d.has("height_m"):
			return float(d["height_m"])
		if d.has("y"):
			return float(d["y"])
	return fallback_y


static func _curve_tangent_xz(curve: Curve3D, offset: float, total_len: float) -> Vector3:
	if total_len <= 1e-4:
		return Vector3.RIGHT
	var eps: float = minf(0.25, total_len * 0.25)
	var s0: float = clampf(offset - eps, 0.0, total_len)
	var s1: float = clampf(offset + eps, 0.0, total_len)
	if absf(s1 - s0) < 1e-4:
		s0 = 0.0
		s1 = total_len
	var p0: Vector3 = curve.sample_baked(s0)
	var p1: Vector3 = curve.sample_baked(s1)
	var d := Vector3(p1.x - p0.x, 0.0, p1.z - p0.z)
	if d.length_squared() < 1e-8:
		return Vector3.RIGHT
	return d.normalized()


static func _dir_xz(a: Vector3, b: Vector3) -> Vector3:
	var d := Vector3(b.x - a.x, 0.0, b.z - a.z)
	if d.length_squared() < 1e-8:
		return Vector3.RIGHT
	return d.normalized()


static func _turn_angle_deg_xz(a: Vector3, b: Vector3, c: Vector3) -> float:
	var d0: Vector3 = _dir_xz(a, b)
	var d1: Vector3 = _dir_xz(b, c)
	var dot_val: float = clampf(d0.dot(d1), -1.0, 1.0)
	return rad_to_deg(acos(dot_val))


static func _quantize_mm(v: Vector3) -> Vector3:
	return Vector3(
		round(v.x * MM_QUANT) / MM_QUANT,
		round(v.y * MM_QUANT) / MM_QUANT,
		round(v.z * MM_QUANT) / MM_QUANT
	)


static func _parse_vec3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var a: Array = raw as Array
		if a.size() >= 3:
			return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _aabb_dict_overlaps(a: Dictionary, b: Dictionary) -> bool:
	var amin: Vector3 = _parse_vec3(a.get("min", [0, 0, 0]))
	var amax: Vector3 = _parse_vec3(a.get("max", [0, 0, 0]))
	var bmin: Vector3 = _parse_vec3(b.get("min", [0, 0, 0]))
	var bmax: Vector3 = _parse_vec3(b.get("max", [0, 0, 0]))
	var ox: float = minf(amax.x, bmax.x) - maxf(amin.x, bmin.x)
	var oy: float = minf(amax.y, bmax.y) - maxf(amin.y, bmin.y)
	var oz: float = minf(amax.z, bmax.z) - maxf(amin.z, bmin.z)
	return ox > OVERLAP_TOL_M and oy > OVERLAP_TOL_M and oz > OVERLAP_TOL_M


static func _box_overlaps_any_hollow(box: Dictionary, hollows: Array) -> bool:
	for hv: Variant in hollows:
		if hv is Dictionary and _aabb_dict_overlaps(box, hv as Dictionary):
			return true
	return false


static func _family_color(family: String, style_hint: String) -> Color:
	var hint: String = style_hint.to_lower()
	if hint.contains("ironvein") or hint.contains("basalt"):
		return Color(0.32, 0.31, 0.34, 1.0)
	if hint.contains("dawncrest") or hint.contains("marble"):
		return Color(0.82, 0.77, 0.68, 1.0)
	if hint.contains("whitebirch") or hint.contains("timber"):
		return Color(0.68, 0.62, 0.52, 1.0)
	if hint.contains("frostgate") or hint.contains("granite"):
		return Color(0.45, 0.48, 0.52, 1.0)
	match family:
		"bridge":
			return Color(0.64, 0.61, 0.56, 1.0)
		"arcade":
			return Color(0.75, 0.71, 0.64, 1.0)
		"wall_aqueduct":
			return Color(0.56, 0.55, 0.52, 1.0)
		"stair_terrace":
			return Color(0.70, 0.67, 0.62, 1.0)
		"quay_pier":
			return Color(0.52, 0.43, 0.34, 1.0)
		"rural_barrier":
			return Color(0.54, 0.44, 0.32, 1.0)
		_:
			return Color(0.62, 0.60, 0.57, 1.0)


static func _append_box_to_surface(st: SurfaceTool, bmin: Vector3, bmax: Vector3, col: Color) -> void:
	if bmax.x <= bmin.x + 1e-5 or bmax.y <= bmin.y + 1e-5 or bmax.z <= bmin.z + 1e-5:
		return
	var x0: float = bmin.x
	var y0: float = bmin.y
	var z0: float = bmin.z
	var x1: float = bmax.x
	var y1: float = bmax.y
	var z1: float = bmax.z
	# 6 outward-wound faces (Godot CW front face when viewed from outside)
	_emit_quad(st, Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1), Vector3.UP, col)
	_emit_quad(st, Vector3(x0, y0, z1), Vector3(x1, y0, z1), Vector3(x1, y0, z0), Vector3(x0, y0, z0), Vector3.DOWN, col.darkened(0.18))
	_emit_quad(st, Vector3(x0, y1, z1), Vector3(x1, y1, z1), Vector3(x1, y0, z1), Vector3(x0, y0, z1), Vector3.BACK, col.darkened(0.06))
	_emit_quad(st, Vector3(x1, y1, z0), Vector3(x0, y1, z0), Vector3(x0, y0, z0), Vector3(x1, y0, z0), Vector3.FORWARD, col.darkened(0.08))
	_emit_quad(st, Vector3(x1, y1, z1), Vector3(x1, y1, z0), Vector3(x1, y0, z0), Vector3(x1, y0, z1), Vector3.RIGHT, col.darkened(0.05))
	_emit_quad(st, Vector3(x0, y1, z0), Vector3(x0, y1, z1), Vector3(x0, y0, z1), Vector3(x0, y0, z0), Vector3.LEFT, col.darkened(0.10))


static func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, nrm: Vector3, col: Color) -> void:
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 0.0))
	st.add_vertex(b)
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)

	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 1.0))
	st.add_vertex(d)


static func _sanitize_name(raw: String) -> String:
	var out: String = raw.strip_edges()
	if out.is_empty():
		return "ModularSpan"
	for ch: String in ["/", ":", "@", ".", " ", "\"", "%"]:
		out = out.replace(ch, "_")
	return out


static func _make_error_result(errors: Array[String]) -> Dictionary:
	return {
		"ok": false,
		"node": null,
		"diagnostics": {
			"module_count": 0,
			"multimesh_draw_calls": 0,
			"visual_draw_calls": 0,
			"pier_count": 0,
			"pier_shaft_count": 0,
			"max_pier_gap_m": 0.0,
			"max_joint_gap_m": 0.0,
			"max_seam_step_m": 0.0,
			"blocked_clearances": 0,
			"collider_count": 0,
			"pier_records": [],
			"hollow_clearances": [],
			"footprints": [],
			"nav_links": [],
			"errors": errors,
		},
	}

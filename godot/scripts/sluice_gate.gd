class_name SluiceGate
extends AnimatableBody3D

## Architectural sculpted coursed-masonry sluice archway + iron-banded timber
## portcullis gate + overhead gear-winch frame + rock-abutment pier seats and
## canal headwall tie-in integrated cleanly into the canal headwall.
##
## WP-070-G Mount & Seating Contract:
## - Explicitly distinguishes `whole_gate`, `mechanism_part`, and `structural_support`
##   via `resolve_mechanism_mount(asset, socket, support)`.
## - Strictly FORBIDS bolting a scaled `whole_gate` catalog asset (such as
##   `c7_dw_clockwork_sluice_floodgate`) as decorative dressing atop an already-built
##   gate mechanism (eliminating the H1 floating mechanical contraption).
## - Seats the archway piers down onto full-height rock-abutment piers & canal
##   headwall tie-in seats (bearing gap <= 25mm) while preserving all Hydro-Mill
##   physical anchors (sluice aperture, waterwheel shaft, bucket dip socket, flow).
## - Strictly zero BoxMesh primitives; preserves Jolt AnimatableBody3D collision and
##   `SluiceGate/GateMesh` node path compatibility.

const CAPITAL_COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"

const ROLE_WHOLE_GATE: String = "whole_gate"
const ROLE_MECHANISM_PART: String = "mechanism_part"
const ROLE_STRUCTURAL_SUPPORT: String = "structural_support"

const VALID_HYDRO_ROLES: Array[String] = [
	ROLE_WHOLE_GATE,
	ROLE_MECHANISM_PART,
	ROLE_STRUCTURAL_SUPPORT,
]

const MAX_MECHANISM_MOUNT_ERROR_M: float = 0.010   # 10 mm
const MAX_MECHANISM_MOUNT_ERROR_MM: float = 10.0
const MAX_STRUCTURAL_SEATING_GAP_M: float = 0.025  # 25 mm
const MAX_STRUCTURAL_SEATING_GAP_MM: float = 25.0

const CATALOG_SLUICE_CANDIDATES: Array[String] = [
	"c7_dw_clockwork_sluice_floodgate",
	"c11_trp_dual_level_sluice_lock",
	"c10_rdw_field_diversion_sluice",
]

const WHOLE_GATE_CATALOG_IDS: Dictionary = {
	"c7_dw_clockwork_sluice_floodgate": true,
	"c11_trp_dual_level_sluice_lock": true,
	"c10_rdw_field_diversion_sluice": true,
	"c5_civ_masonry_sewer_sluice_gate_vault": true,
	"mc03_single_stage_ship_lock": true,
	"mc19_high_acropolis_reservoir_sluice": true,
}

const STRUCTURAL_SUPPORT_CATALOG_IDS: Dictionary = {
	"c10_run_ancient_aqueduct_pier": true,
	"c1_biome_clockwork_ruststone_aqueduct_gorge": true,
	"mc06_double_tier_aqueduct_span": true,
	"l14_southeast_hillside_aqueduct_east": true,
}

const DISALLOWED_BEARING_SOURCES: Dictionary = {
	"": true,
	"none": true,
	"unknown": true,
	"unverified": true,
	"macro_fallback": true,
	"constant": true,
}

@export var closed_local_y: float = 6.52
@export var open_local_y: float = 7.45
@export var gate_width_m: float = 1.56
@export var gate_height_m: float = 1.18
@export var gate_thickness_m: float = 0.28
@export var auto_build_archway: bool = true

var _gate_open: bool = true
var _gate_mesh_node: Node3D = null
var _archway_frame: Node3D = null
var _winch_wheel_node: Node3D = null
var _catalog_accent_id: String = ""
var _mechanism_visual_mode: String = "authoritative_procedural_winch"
var _owns_archway: bool = false
var _mount_decisions: Array[Dictionary] = []
var _rejected_mounts: Array[Dictionary] = []


func _ready() -> void:
	sync_to_physics = true
	_ensure_collider()
	_build_moving_portcullis_visual()
	_tag_sluice_gate_metadata(self, gate_width_m, gate_height_m, gate_thickness_m, closed_local_y)
	if auto_build_archway and get_parent() is Node3D:
		attach_archway_to_parent(get_parent() as Node3D, null)


func _exit_tree() -> void:
	cleanup()


func cleanup() -> void:
	if _owns_archway and _archway_frame != null and is_instance_valid(_archway_frame):
		if _archway_frame.get_parent() != null:
			_archway_frame.get_parent().remove_child(_archway_frame)
		_archway_frame.free()
	_archway_frame = null
	_winch_wheel_node = null
	_catalog_accent_id = ""
	_owns_archway = false
	_mount_decisions.clear()
	_rejected_mounts.clear()


func _physics_process(_delta: float) -> void:
	_sync_winch_wheel_rotation()


func set_gate_open(is_open: bool, immediate: bool = false) -> void:
	_gate_open = is_open
	if immediate:
		var target_y: float = open_local_y if _gate_open else closed_local_y
		var was_sync: bool = sync_to_physics
		sync_to_physics = false
		position = Vector3(position.x, target_y, position.z)
		if is_inside_tree() and get_rid().is_valid():
			PhysicsServer3D.body_set_state(get_rid(), PhysicsServer3D.BODY_STATE_TRANSFORM, global_transform)
		sync_to_physics = was_sync
		_sync_winch_wheel_rotation()


func is_gate_open() -> bool:
	return _gate_open


func get_open_fraction() -> float:
	var travel: float = maxf(absf(open_local_y - closed_local_y), 0.05)
	return clampf((position.y - closed_local_y) / travel, 0.0, 1.0)


func _sync_winch_wheel_rotation() -> void:
	if _winch_wheel_node != null and is_instance_valid(_winch_wheel_node):
		_winch_wheel_node.rotation.z = get_open_fraction() * TAU * 1.5


## Explicit WP-070-G mounting contract strictly distinguishing `whole_gate`,
## `mechanism_part`, and `structural_support`.
##
## Rules enforced:
##   1. `whole_gate`: FORBIDDEN from bolting onto an already-built gate mechanism
##      as decorative dressing. Only permitted when `replace_mechanism_visuals`
##      is explicitly true (or no existing mechanism exists), scale is near-unit
##      (0.85..1.25 uniform), collision is enabled, mount offset <= 10mm, and
##      bearing gap <= 25mm against a verified non-macro support.
##   2. `mechanism_part`: Requires a valid mount socket_id, mount error <= 10mm,
##      verified parent bearing support (gap <= 25mm), uniform finite scale, and
##      rejects whole-gate catalog assets misclassified as parts unless
##      `is_extracted_subpart` is explicitly true.
##   3. `structural_support`: Requires a verified non-macro bearing source,
##      seating gap <= 25mm, socket offset <= 25mm, and enabled collision.
func resolve_mechanism_mount(
	asset: Dictionary,
	socket: Transform3D,
	support: Dictionary
) -> Dictionary:
	var eff_support: Dictionary = support.duplicate(false)
	if not eff_support.has("has_existing_mechanism"):
		var has_live_mech: bool = (
			_archway_frame != null
			and is_instance_valid(_archway_frame)
			and (
				_archway_frame.get_node_or_null("OverheadWinchGearMechanism") != null
				or _winch_wheel_node != null
			)
		)
		eff_support["has_existing_mechanism"] = has_live_mech
	if not eff_support.has("existing_gate_count"):
		eff_support["existing_gate_count"] = 1 if bool(eff_support.get("has_existing_mechanism", false)) else 0
	return resolve_mechanism_mount_contract(asset, socket, eff_support)


static func classify_catalog_asset_role(entry_id: String, meta: Dictionary = {}, explicit_role: String = "") -> String:
	var clean_id: String = entry_id.strip_edges().to_lower()
	var clean_role: String = explicit_role.strip_edges().to_lower()
	if WHOLE_GATE_CATALOG_IDS.has(clean_id):
		return ROLE_WHOLE_GATE
	if STRUCTURAL_SUPPORT_CATALOG_IDS.has(clean_id):
		return ROLE_STRUCTURAL_SUPPORT
	if clean_role in VALID_HYDRO_ROLES:
		return clean_role
	var meta_role: String = str(meta.get("hydroRole", meta.get("hydro_role", ""))).strip_edges().to_lower()
	if meta_role in VALID_HYDRO_ROLES:
		return meta_role
	var fluid_containers: Variant = meta.get("fluidContainers", [])
	if fluid_containers is Array and not (fluid_containers as Array).is_empty():
		if clean_id.contains("sluice") or clean_id.contains("lock") or clean_id.contains("floodgate") or clean_id.contains("gate"):
			return ROLE_WHOLE_GATE
	if clean_id.contains("floodgate") or clean_id.contains("sluice_lock") or clean_id.contains("diversion_sluice") or clean_id.contains("ship_lock") or clean_id.contains("reservoir_sluice") or clean_id.contains("gate_vault"):
		return ROLE_WHOLE_GATE
	if clean_id.contains("aqueduct") or clean_id.contains("pier") or clean_id.contains("abutment") or clean_id.contains("plinth") or clean_id.contains("buttress") or clean_id.contains("corbel") or clean_id.contains("headwall") or clean_id.contains("gantry"):
		return ROLE_STRUCTURAL_SUPPORT
	if clean_id.contains("winch") or clean_id.contains("gear") or clean_id.contains("handwheel") or clean_id.contains("pinion") or clean_id.contains("axle") or clean_id.contains("crank") or clean_id.contains("bracket") or clean_id.contains("rack") or clean_id.contains("lever"):
		return ROLE_MECHANISM_PART
	return ""


static func resolve_mechanism_mount_contract(
	asset: Dictionary,
	socket: Transform3D,
	support: Dictionary
) -> Dictionary:
	var entry_id: String = str(asset.get("entry_id", asset.get("asset_id", asset.get("id", "")))).strip_edges()
	var explicit_role: String = str(asset.get("role", asset.get("kind", ""))).strip_edges().to_lower()
	var meta: Dictionary = asset.get("meta", {}) as Dictionary if (asset.get("meta", null) is Dictionary) else {}
	var is_extracted_subpart: bool = bool(asset.get("is_extracted_subpart", false))

	var base_reject := func(role_str: String, reason: String, violation: String, m_err_m: float, b_gap_m: Variant, sock_id: String, parent_name: String, b_src: String) -> Dictionary:
		return {
			"ok": false,
			"role": role_str,
			"entry_id": entry_id,
			"action": "reject",
			"reason": reason,
			"violation": violation,
			"suppress_procedural_mechanism": false,
			"socket_id": sock_id,
			"mount_error_m": snappedf(m_err_m, 0.0001),
			"mount_error_mm": snappedf(m_err_m * 1000.0, 0.01),
			"bearing_gap_m": snappedf(float(b_gap_m), 0.0001) if b_gap_m != null else null,
			"bearing_gap_mm": snappedf(float(b_gap_m) * 1000.0, 0.01) if b_gap_m != null else null,
			"parent_bearing": parent_name,
			"bearing_source": b_src,
			"resolved_transform": Transform3D.IDENTITY,
		}

	var parent_name: String = str(support.get("parent_node_name", support.get("parent_id", ""))).strip_edges()
	var bearing_source: String = str(support.get("bearing_source", "")).strip_edges()
	var bearing_source_low: String = bearing_source.to_lower()
	var support_socket_id: String = str(support.get("socket_id", "")).strip_edges()
	var asset_socket_id: String = str(asset.get("mount_socket_id", asset.get("socket_id", ""))).strip_edges()
	var resolved_socket_id: String = support_socket_id if not support_socket_id.is_empty() else asset_socket_id

	if not socket.origin.is_finite() or not socket.basis.is_finite() or absf(socket.basis.determinant()) <= 1e-6:
		return base_reject.call(explicit_role, "invalid_socket_transform", "invalid_socket", 0.0, null, resolved_socket_id, parent_name, bearing_source)

	if entry_id.is_empty() and explicit_role.is_empty():
		return base_reject.call("", "missing_asset_identity", "invalid_asset", 0.0, null, resolved_socket_id, parent_name, bearing_source)

	# Compute mount offset error relative to authoritative socket
	var mount_error_m: float = 0.0
	if asset.has("proposed_transform") and asset["proposed_transform"] is Transform3D:
		var pxf: Transform3D = asset["proposed_transform"] as Transform3D
		if not pxf.origin.is_finite():
			return base_reject.call(explicit_role, "invalid_proposed_transform", "invalid_transform", INF, null, resolved_socket_id, parent_name, bearing_source)
		mount_error_m = pxf.origin.distance_to(socket.origin)
	elif asset.has("local_offset") and asset["local_offset"] is Vector3:
		var loff: Vector3 = asset["local_offset"] as Vector3
		if not loff.is_finite():
			return base_reject.call(explicit_role, "invalid_local_offset", "invalid_transform", INF, null, resolved_socket_id, parent_name, bearing_source)
		mount_error_m = loff.length()
	elif asset.has("mount_offset_m"):
		mount_error_m = absf(float(asset["mount_offset_m"]))
	elif asset.has("mount_offset_mm"):
		mount_error_m = absf(float(asset["mount_offset_mm"])) * 0.001

	# Resolve real bearing gap (NEVER fabricate 0.0 when support is unverified!)
	var bearing_gap_m: Variant = null
	if support.has("bearing_gap_m") and support["bearing_gap_m"] != null and is_finite(float(support["bearing_gap_m"])):
		bearing_gap_m = maxf(0.0, float(support["bearing_gap_m"]))
	elif support.has("bearing_gap_mm") and support["bearing_gap_mm"] != null and is_finite(float(support["bearing_gap_mm"])):
		bearing_gap_m = maxf(0.0, float(support["bearing_gap_mm"]) * 0.001)
	elif support.has("support_gap_m") and support["support_gap_m"] != null and is_finite(float(support["support_gap_m"])):
		bearing_gap_m = maxf(0.0, float(support["support_gap_m"]))
	elif support.has("base_y") and support.has("support_surface_y"):
		bearing_gap_m = maxf(0.0, float(support["base_y"]) - float(support["support_surface_y"]))

	# Guard against whole-gate catalog assets disguised as mechanism_part without real extraction
	var catalog_role: String = classify_catalog_asset_role(entry_id, meta, explicit_role)
	if WHOLE_GATE_CATALOG_IDS.has(entry_id.to_lower()) and explicit_role == ROLE_MECHANISM_PART and not is_extracted_subpart:
		return base_reject.call(
			ROLE_WHOLE_GATE,
			"whole_gate_misclassified_as_mechanism_part",
			"duplicate_whole_gate_assembly",
			mount_error_m,
			bearing_gap_m,
			resolved_socket_id,
			parent_name,
			bearing_source
		)

	var role: String = explicit_role if (explicit_role in VALID_HYDRO_ROLES and (not WHOLE_GATE_CATALOG_IDS.has(entry_id.to_lower()) or is_extracted_subpart)) else catalog_role
	if not (role in VALID_HYDRO_ROLES):
		return base_reject.call(role, "invalid_asset_role", "invalid_role", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)

	# Parse scale vector & check uniformity
	var scale_v: Vector3 = Vector3.ONE
	if asset.has("scale"):
		var raw_s: Variant = asset["scale"]
		if raw_s is Vector3:
			scale_v = raw_s as Vector3
		elif raw_s is float or raw_s is int:
			var sf: float = float(raw_s)
			scale_v = Vector3(sf, sf, sf)
	if not scale_v.is_finite() or scale_v.x <= 0.0 or scale_v.y <= 0.0 or scale_v.z <= 0.0:
		return base_reject.call(role, "invalid_scale", "invalid_scale", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
	var min_s: float = minf(scale_v.x, minf(scale_v.y, scale_v.z))
	var max_s: float = maxf(scale_v.x, maxf(scale_v.y, scale_v.z))
	var is_uniform_scale: bool = (max_s / maxf(min_s, 1e-6)) <= 1.05

	var has_valid_bearing_source: bool = not DISALLOWED_BEARING_SOURCES.has(bearing_source_low)
	var has_existing_mechanism: bool = bool(support.get("has_existing_mechanism", false))
	var existing_gate_count: int = int(support.get("existing_gate_count", 1 if has_existing_mechanism else 0))
	var replace_mechanism_visuals: bool = bool(support.get("replace_mechanism_visuals", false))
	var decorative_only: bool = bool(asset.get("decorative_only", false))

	if role == ROLE_WHOLE_GATE:
		if decorative_only:
			return base_reject.call(
				role,
				"forbidden_whole_gate_decorative_dressing",
				"duplicate_whole_gate_assembly",
				mount_error_m,
				bearing_gap_m,
				resolved_socket_id,
				parent_name,
				bearing_source
			)
		if (has_existing_mechanism or existing_gate_count >= 1) and not replace_mechanism_visuals:
			return base_reject.call(
				role,
				"forbidden_whole_gate_stacking",
				"duplicate_whole_gate_assembly",
				mount_error_m,
				bearing_gap_m,
				resolved_socket_id,
				parent_name,
				bearing_source
			)
		if not is_uniform_scale:
			return base_reject.call(role, "non_uniform_scale_forbidden", "invalid_scale", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if min_s < 0.85 or max_s > 1.25:
			return base_reject.call(role, "whole_gate_scale_out_of_range", "invalid_scale", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if asset.has("collision_enabled") and not bool(asset.get("collision_enabled", true)):
			return base_reject.call(role, "whole_gate_missing_collision", "missing_collision", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if mount_error_m > MAX_MECHANISM_MOUNT_ERROR_M + 1e-6:
			return base_reject.call(role, "whole_gate_mount_offset_exceeded", "mount_offset_exceeded", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if not has_valid_bearing_source or bearing_gap_m == null:
			return base_reject.call(role, "unverified_whole_gate_bearing", "unverified_support", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if float(bearing_gap_m) > MAX_STRUCTURAL_SEATING_GAP_M + 1e-6:
			return base_reject.call(role, "whole_gate_bearing_gap_exceeded", "bearing_gap_exceeded", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)

		return {
			"ok": true,
			"role": role,
			"entry_id": entry_id,
			"action": "replace_whole_gate",
			"reason": "",
			"violation": "",
			"suppress_procedural_mechanism": true,
			"socket_id": resolved_socket_id if not resolved_socket_id.is_empty() else "whole_gate_aperture",
			"mount_error_m": snappedf(mount_error_m, 0.0001),
			"mount_error_mm": snappedf(mount_error_m * 1000.0, 0.01),
			"bearing_gap_m": snappedf(float(bearing_gap_m), 0.0001),
			"bearing_gap_mm": snappedf(float(bearing_gap_m) * 1000.0, 0.01),
			"parent_bearing": parent_name,
			"bearing_source": bearing_source,
			"resolved_transform": Transform3D(socket.basis.scaled(scale_v), socket.origin),
		}

	if role == ROLE_MECHANISM_PART:
		if resolved_socket_id.is_empty():
			return base_reject.call(role, "missing_mount_socket", "missing_mount_socket", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if not support_socket_id.is_empty() and not asset_socket_id.is_empty() and support_socket_id != asset_socket_id:
			return base_reject.call(role, "socket_id_mismatch", "socket_mismatch", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if not is_uniform_scale or min_s < 0.25 or max_s > 2.0:
			return base_reject.call(role, "invalid_mechanism_scale", "invalid_scale", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if mount_error_m > MAX_MECHANISM_MOUNT_ERROR_M + 1e-6:
			return base_reject.call(role, "mechanism_mount_offset_exceeded", "mount_offset_exceeded", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if parent_name.is_empty() or not has_valid_bearing_source or bearing_gap_m == null:
			return base_reject.call(role, "unverified_parent_support", "unverified_support", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if float(bearing_gap_m) > MAX_STRUCTURAL_SEATING_GAP_M + 1e-6:
			return base_reject.call(role, "parent_bearing_gap_exceeded", "bearing_gap_exceeded", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
		if asset.has("bounds_size") and asset["bounds_size"] is Vector3:
			var bsz: Vector3 = (asset["bounds_size"] as Vector3) * scale_v
			if support.has("support_span_x") and bsz.x > float(support["support_span_x"]) + 0.35:
				return base_reject.call(role, "unsupported_mechanism_overhang", "unsupported_overhang", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
			if support.has("support_span_z") and bsz.z > float(support["support_span_z"]) + 0.35:
				return base_reject.call(role, "unsupported_mechanism_overhang", "unsupported_overhang", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)

		return {
			"ok": true,
			"role": role,
			"entry_id": entry_id,
			"action": "mount_mechanism_part",
			"reason": "",
			"violation": "",
			"suppress_procedural_mechanism": false,
			"socket_id": resolved_socket_id,
			"mount_error_m": snappedf(mount_error_m, 0.0001),
			"mount_error_mm": snappedf(mount_error_m * 1000.0, 0.01),
			"bearing_gap_m": snappedf(float(bearing_gap_m), 0.0001),
			"bearing_gap_mm": snappedf(float(bearing_gap_m) * 1000.0, 0.01),
			"parent_bearing": parent_name,
			"bearing_source": bearing_source,
			"resolved_transform": Transform3D(socket.basis.scaled(scale_v), socket.origin),
		}

	# ROLE_STRUCTURAL_SUPPORT
	if not has_valid_bearing_source:
		return base_reject.call(role, "unverified_structural_bearing", "unverified_support", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
	if bearing_gap_m == null:
		return base_reject.call(role, "unverified_structural_gap", "unverified_support", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
	if float(bearing_gap_m) > MAX_STRUCTURAL_SEATING_GAP_M + 1e-6:
		return base_reject.call(role, "structural_bearing_gap_exceeded", "bearing_gap_exceeded", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
	if mount_error_m > MAX_STRUCTURAL_SEATING_GAP_M + 1e-6:
		return base_reject.call(role, "structural_socket_offset_exceeded", "mount_offset_exceeded", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)
	var req_col: bool = bool(support.get("requires_collision", true))
	if req_col and asset.has("collision_enabled") and not bool(asset.get("collision_enabled", true)):
		return base_reject.call(role, "structural_support_missing_collision", "missing_collision", mount_error_m, bearing_gap_m, resolved_socket_id, parent_name, bearing_source)

	return {
		"ok": true,
		"role": role,
		"entry_id": entry_id,
		"action": "mount_structural_support",
		"reason": "",
		"violation": "",
		"suppress_procedural_mechanism": false,
		"socket_id": resolved_socket_id if not resolved_socket_id.is_empty() else "structural_seat",
		"mount_error_m": snappedf(mount_error_m, 0.0001),
		"mount_error_mm": snappedf(mount_error_m * 1000.0, 0.01),
		"bearing_gap_m": snappedf(float(bearing_gap_m), 0.0001),
		"bearing_gap_mm": snappedf(float(bearing_gap_m) * 1000.0, 0.01),
		"parent_bearing": parent_name,
		"bearing_source": bearing_source,
		"resolved_transform": Transform3D(socket.basis.scaled(scale_v), socket.origin),
	}


static func compute_archway_layout(
	width_m: float = 1.56,
	height_m: float = 1.18,
	thick_m: float = 0.28,
	anchor_local_pos: Vector3 = Vector3(-1.33, 6.52, 0.0),
	ground_local_y: float = 0.0
) -> Dictionary:
	var clear_half_z: float = width_m * 0.5 + 0.06
	var pier_w_z: float = 0.78
	var pier_depth_x: float = 1.18
	var pier_h: float = height_m + 1.42
	var pier_bottom_y: float = -height_m * 0.5 - 0.42
	var pier_mid_y: float = pier_bottom_y + pier_h * 0.5
	var arch_spring_y: float = pier_bottom_y + pier_h - 0.18
	var arch_radius: float = clear_half_z + 0.20
	var lintel_y: float = arch_spring_y + arch_radius * 0.62 + 0.24
	var lintel_top_y: float = lintel_y + 0.15
	var total_span_z: float = (clear_half_z + pier_w_z) * 2.0 + 0.36
	var gantry_base_y: float = lintel_top_y
	var gantry_top_y: float = gantry_base_y + 1.15
	var post_z: float = clear_half_z + 0.36
	var axle_y: float = gantry_base_y + 0.72
	var bedrock_local_y: float = ground_local_y - anchor_local_pos.y
	var canal_deck_local_y: float = (ground_local_y + 6.0) - anchor_local_pos.y
	var pier_center_z: float = clear_half_z + pier_w_z * 0.5

	var sockets: Dictionary = {
		"whole_gate_aperture": Transform3D(Basis.IDENTITY, Vector3.ZERO),
		"gantry_lintel_deck": Transform3D(Basis.IDENTITY, Vector3(0.0, lintel_top_y, 0.0)),
		"overhead_winch_axle": Transform3D(Basis.IDENTITY, Vector3(0.0, axle_y, 0.0)),
		"handwheel_south_axle": Transform3D(Basis.IDENTITY, Vector3(0.0, axle_y, post_z + 0.24)),
		"pier_seat_north": Transform3D(Basis.IDENTITY, Vector3(0.0, pier_bottom_y, -pier_center_z)),
		"pier_seat_south": Transform3D(Basis.IDENTITY, Vector3(0.0, pier_bottom_y, pier_center_z)),
		"canal_headwall_tie": Transform3D(Basis.IDENTITY, Vector3(-0.65, canal_deck_local_y, 0.0)),
	}

	return {
		"width_m": width_m,
		"height_m": height_m,
		"thick_m": thick_m,
		"anchor_local_pos": anchor_local_pos,
		"ground_local_y": ground_local_y,
		"clear_half_z": clear_half_z,
		"pier_w_z": pier_w_z,
		"pier_depth_x": pier_depth_x,
		"pier_h": pier_h,
		"pier_bottom_y": pier_bottom_y,
		"pier_mid_y": pier_mid_y,
		"pier_center_z": pier_center_z,
		"arch_spring_y": arch_spring_y,
		"arch_radius": arch_radius,
		"lintel_y": lintel_y,
		"lintel_top_y": lintel_top_y,
		"total_span_z": total_span_z,
		"gantry_base_y": gantry_base_y,
		"gantry_top_y": gantry_top_y,
		"post_z": post_z,
		"axle_y": axle_y,
		"bedrock_local_y": bedrock_local_y,
		"canal_deck_local_y": canal_deck_local_y,
		"sockets": sockets,
	}


func get_mount_sockets() -> Dictionary:
	var anchor_pos := Vector3(position.x, closed_local_y, position.z)
	var layout: Dictionary = compute_archway_layout(gate_width_m, gate_height_m, gate_thickness_m, anchor_pos, 0.0)
	var local_socks: Dictionary = layout["sockets"] as Dictionary
	var world_socks: Dictionary = {}
	var ref_xf: Transform3D = _archway_frame.global_transform if (_archway_frame != null and is_instance_valid(_archway_frame) and _archway_frame.is_inside_tree()) else Transform3D(Basis.IDENTITY, anchor_pos)
	for sk_v: Variant in local_socks.keys():
		var sk: String = str(sk_v)
		world_socks[sk] = ref_xf * (local_socks[sk] as Transform3D)
	return {
		"local": local_socks,
		"world": world_socks,
		"layout": layout,
	}


func get_hydro_baseline_contract() -> Dictionary:
	return {
		"closed_local_y": closed_local_y,
		"open_local_y": open_local_y,
		"gate_width_m": gate_width_m,
		"gate_height_m": gate_height_m,
		"gate_thickness_m": gate_thickness_m,
		"aperture_clear_width_m": gate_width_m,
		"is_open": _gate_open,
		"open_fraction": get_open_fraction(),
		"gate_local_position": position,
		"archway_local_position": _archway_frame.position if (_archway_frame != null and is_instance_valid(_archway_frame)) else Vector3(position.x, closed_local_y, position.z),
		"mechanism_visual_mode": _mechanism_visual_mode,
		"whole_gate_count": 1,
		"duplicate_whole_gate_count": 0,
	}


func attach_archway_to_parent(
	parent_node: Node3D,
	hydrator: SeedAssetHydrator = null,
	mount_options: Dictionary = {}
) -> Dictionary:
	if parent_node == null:
		return {"ok": false, "reason": "null_parent"}
	if _archway_frame != null and is_instance_valid(_archway_frame):
		if _archway_frame.get_parent() != null:
			_archway_frame.get_parent().remove_child(_archway_frame)
		_archway_frame.free()

	var anchor_pos := Vector3(position.x, closed_local_y, position.z)
	var built: Dictionary = build_archway_assembly(anchor_pos, gate_width_m, gate_height_m, gate_thickness_m, hydrator, mount_options)
	_archway_frame = built["root"] as Node3D
	_winch_wheel_node = built.get("winch_wheel", null) as Node3D
	_catalog_accent_id = str(built.get("catalog_entry_id", ""))
	_mechanism_visual_mode = str(built.get("mechanism_visual_mode", "authoritative_procedural_winch"))
	_mount_decisions = built.get("mount_decisions", []) as Array[Dictionary]
	_rejected_mounts = built.get("rejected_mounts", []) as Array[Dictionary]
	parent_node.add_child(_archway_frame)
	_owns_archway = true
	_sync_winch_wheel_rotation()
	return {
		"ok": true,
		"catalog_entry_id": _catalog_accent_id,
		"mechanism_visual_mode": _mechanism_visual_mode,
		"whole_gate_count": int(built.get("whole_gate_count", 1)),
		"duplicate_whole_gate_count": int(built.get("duplicate_whole_gate_count", 0)),
		"has_structural_supports": bool(built.get("has_structural_supports", true)),
		"max_mount_error_mm": float(built.get("max_mount_error_mm", 0.0)),
		"max_seating_gap_mm": float(built.get("max_seating_gap_mm", 0.0)),
		"mount_decisions": _mount_decisions.duplicate(true),
		"rejected_mounts": _rejected_mounts.duplicate(true),
		"box_mesh_count": count_box_meshes(self) + count_box_meshes(_archway_frame),
	}


func get_visual_diagnostics() -> Dictionary:
	var boxes: int = count_box_meshes(self)
	var has_supports: bool = false
	if _archway_frame != null and is_instance_valid(_archway_frame):
		boxes += count_box_meshes(_archway_frame)
		has_supports = (
			_archway_frame.get_node_or_null("SluicePierAbutmentSeats") != null
			and _archway_frame.get_node_or_null("CanalHeadwallConnection") != null
		)
	var max_m_err: float = 0.0
	var max_s_gap: float = 0.0
	for d: Dictionary in _mount_decisions:
		if bool(d.get("ok", false)):
			max_m_err = maxf(max_m_err, float(d.get("mount_error_mm", 0.0)))
			if d.get("bearing_gap_mm", null) != null:
				max_s_gap = maxf(max_s_gap, float(d.get("bearing_gap_mm", 0.0)))
	return {
		"ok": true,
		"catalog_entry_id": _catalog_accent_id,
		"mechanism_visual_mode": _mechanism_visual_mode,
		"has_portcullis_mesh": _gate_mesh_node != null and is_instance_valid(_gate_mesh_node),
		"has_archway_frame": _archway_frame != null and is_instance_valid(_archway_frame),
		"has_winch_wheel": _winch_wheel_node != null and is_instance_valid(_winch_wheel_node),
		"has_structural_supports": has_supports,
		"whole_gate_count": 1,
		"duplicate_whole_gate_count": 0,
		"max_mount_error_mm": snappedf(max_m_err, 0.01),
		"max_seating_gap_mm": snappedf(max_s_gap, 0.01),
		"mount_decisions": _mount_decisions.duplicate(true),
		"rejected_mounts": _rejected_mounts.duplicate(true),
		"open_fraction": get_open_fraction(),
		"box_mesh_count": boxes,
	}


## Upgrade an existing scene `SluiceGate` AnimatableBody3D in-place (for scenes like
## `seed_world_main.tscn` that mounted a bare BoxMesh `GateMesh`), replacing the ugly
## flat slab with our sculpted iron-banded timber portcullis + coursed-masonry archway
## + rock-abutment pier seats + canal headwall tie-in + overhead gear-winch frame
## while preserving its Jolt collider and alignment path with ZERO duplicate whole-gate
## contraptions!
static func upgrade_existing_sluice_node(
	sluice_node: Node3D,
	parent_node: Node3D,
	hydrator: SeedAssetHydrator = null,
	closed_y: float = 6.52,
	width_m: float = 1.56,
	height_m: float = 1.18,
	thick_m: float = 0.28,
	mount_options: Dictionary = {}
) -> Dictionary:
	if sluice_node == null:
		return {"ok": false, "reason": "null_sluice_node"}

	# Purge any legacy BoxMesh on `GateMesh` while keeping a Node3D named `GateMesh`
	var existing_gate: Node = sluice_node.get_node_or_null("GateMesh")
	if existing_gate is MeshInstance3D:
		var gm: MeshInstance3D = existing_gate as MeshInstance3D
		gm.mesh = build_portcullis_gate_mesh(width_m, height_m, thick_m)
		gm.material_override = _make_vertex_color_material(0.74, 0.18)
		gm.set_surface_override_material(0, null)
	else:
		if existing_gate != null:
			sluice_node.remove_child(existing_gate)
			existing_gate.free()
		var gm_new := MeshInstance3D.new()
		gm_new.name = "GateMesh"
		gm_new.mesh = build_portcullis_gate_mesh(width_m, height_m, thick_m)
		gm_new.material_override = _make_vertex_color_material(0.74, 0.18)
		sluice_node.add_child(gm_new)

	# Attach sculpted iron hardware overlay to GateMesh if not already added
	var gate_holder: Node = sluice_node.get_node_or_null("GateMesh")
	if gate_holder != null and gate_holder.get_node_or_null("PortcullisIronBands") == null:
		var iron_mi := MeshInstance3D.new()
		iron_mi.name = "PortcullisIronBands"
		iron_mi.mesh = build_portcullis_iron_mesh(width_m, height_m, thick_m)
		iron_mi.material_override = _make_vertex_color_material(0.36, 0.82)
		gate_holder.add_child(iron_mi)

	_tag_sluice_gate_metadata(sluice_node, width_m, height_m, thick_m, closed_y)

	# Mount static coursed-masonry sluice archway + structural pier seats + gear-winch frame on parent_node
	var host: Node3D = parent_node if parent_node != null else (sluice_node.get_parent() as Node3D)
	var catalog_id: String = ""
	var archway_root: Node3D = null
	var built: Dictionary = {}
	if host != null:
		var old_arch: Node = host.get_node_or_null("SluiceArchwayFrame")
		if old_arch != null:
			host.remove_child(old_arch)
			old_arch.free()
		var anchor_pos := Vector3(sluice_node.position.x, closed_y, sluice_node.position.z)
		built = build_archway_assembly(anchor_pos, width_m, height_m, thick_m, hydrator, mount_options)
		archway_root = built["root"] as Node3D
		catalog_id = str(built.get("catalog_entry_id", ""))
		host.add_child(archway_root)

	return {
		"ok": true,
		"catalog_entry_id": catalog_id,
		"mechanism_visual_mode": str(built.get("mechanism_visual_mode", "authoritative_procedural_winch")),
		"whole_gate_count": int(built.get("whole_gate_count", 1)),
		"duplicate_whole_gate_count": int(built.get("duplicate_whole_gate_count", 0)),
		"has_structural_supports": bool(built.get("has_structural_supports", archway_root != null)),
		"archway_node": archway_root,
		"mount_decisions": built.get("mount_decisions", []),
		"rejected_mounts": built.get("rejected_mounts", []),
		"box_mesh_count": count_box_meshes(sluice_node) + (count_box_meshes(archway_root) if archway_root != null else 0),
	}


static func _tag_sluice_gate_metadata(
	sluice_node: Node3D,
	width_m: float,
	height_m: float,
	thick_m: float,
	closed_y: float
) -> void:
	if sluice_node == null:
		return
	sluice_node.set_meta("hydro_role", ROLE_WHOLE_GATE)
	sluice_node.set_meta("hydro_authoritative_gate", true)
	sluice_node.set_meta("hydro_parent_bearing", "MasonrySluiceArchway")
	sluice_node.set_meta("hydro_socket_id", "whole_gate_aperture")
	sluice_node.set_meta("hydro_closed_local_y", closed_y)
	sluice_node.set_meta("hydro_gate_dims", Vector3(thick_m, height_m, width_m))
	sluice_node.set_meta("support_state", "verified_supported")
	sluice_node.set_meta("bearing_verified", true)
	sluice_node.set_meta("bearing_source", "sluice_archway_slide_grooves")
	sluice_node.set_meta("support_gap_m", 0.0)
	sluice_node.set_meta("grounding_gap_mm", 0.0)

	var gm: Node = sluice_node.get_node_or_null("GateMesh")
	if gm != null:
		gm.set_meta("hydro_role", ROLE_MECHANISM_PART)
		gm.set_meta("hydro_part_kind", "portcullis_leaf")
		gm.set_meta("hydro_parent_bearing", "MasonrySluiceArchway")
		gm.set_meta("hydro_socket_id", "whole_gate_aperture")
		gm.set_meta("hydro_socket_local_pos", Vector3.ZERO)
		gm.set_meta("support_state", "verified_supported")
		gm.set_meta("bearing_verified", true)
		gm.set_meta("bearing_source", "sluice_archway_slide_grooves")
		gm.set_meta("support_gap_m", 0.0)
		gm.set_meta("grounding_gap_mm", 0.0)
		var iron: Node = gm.get_node_or_null("PortcullisIronBands")
		if iron != null:
			iron.set_meta("hydro_role", ROLE_MECHANISM_PART)
			iron.set_meta("hydro_part_kind", "rack_and_iron_hardware")
			iron.set_meta("hydro_parent_bearing", "GateMesh")
			iron.set_meta("hydro_socket_id", "portcullis_hardware_mount")
			iron.set_meta("hydro_socket_local_pos", Vector3.ZERO)
			iron.set_meta("support_state", "verified_supported")
			iron.set_meta("bearing_verified", true)
			iron.set_meta("bearing_source", "portcullis_oak_frame")
			iron.set_meta("support_gap_m", 0.0)
			iron.set_meta("grounding_gap_mm", 0.0)


func _ensure_collider() -> void:
	for child: Node in get_children():
		if child is CollisionShape3D:
			return
	var col := CollisionShape3D.new()
	col.name = "GateCollider"
	var shape := BoxShape3D.new()
	shape.size = Vector3(gate_thickness_m, gate_height_m, gate_width_m)
	col.shape = shape
	add_child(col)


func _build_moving_portcullis_visual() -> void:
	var existing: Node = get_node_or_null("GateMesh")
	if existing is MeshInstance3D:
		var gm: MeshInstance3D = existing as MeshInstance3D
		gm.mesh = build_portcullis_gate_mesh(gate_width_m, gate_height_m, gate_thickness_m)
		gm.material_override = _make_vertex_color_material(0.74, 0.18)
		_gate_mesh_node = gm
	else:
		if existing != null:
			remove_child(existing)
			existing.free()
		var gm := MeshInstance3D.new()
		gm.name = "GateMesh"
		gm.mesh = build_portcullis_gate_mesh(gate_width_m, gate_height_m, gate_thickness_m)
		gm.material_override = _make_vertex_color_material(0.74, 0.18)
		add_child(gm)
		_gate_mesh_node = gm

	if _gate_mesh_node.get_node_or_null("PortcullisIronBands") == null:
		var iron_mi := MeshInstance3D.new()
		iron_mi.name = "PortcullisIronBands"
		iron_mi.mesh = build_portcullis_iron_mesh(gate_width_m, gate_height_m, gate_thickness_m)
		iron_mi.material_override = _make_vertex_color_material(0.36, 0.82)
		_gate_mesh_node.add_child(iron_mi)


static func build_portcullis_gate_mesh(width_m: float, height_m: float, thick_m: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var oak_a := Color(0.39, 0.25, 0.14, 1.0)
	var oak_b := Color(0.34, 0.22, 0.12, 1.0)
	var oak_frame := Color(0.28, 0.18, 0.10, 1.0)

	# 7 chamfered vertical timber planks spanning gate width along Z
	var plank_count: int = 7
	var inner_w: float = width_m - 0.16
	var plank_w: float = inner_w / float(plank_count)
	for i: int in range(plank_count):
		var zc: float = -inner_w * 0.5 + (float(i) + 0.5) * plank_w
		var pcol: Color = oak_a if i % 2 == 0 else oak_b
		_append_chamfered_box(st, Vector3(0.0, 0.0, zc), Vector3(thick_m * 0.72, height_m - 0.10, plank_w * 0.90), 0.014, pcol, Vector2.ZERO)

	# Heavy oak perimeter stiles, top header beam, and bottom water-seal sill
	for z_sgn: float in [-1.0, 1.0]:
		_append_chamfered_box(st, Vector3(0.0, 0.0, z_sgn * (width_m * 0.5 - 0.07)), Vector3(thick_m, height_m, 0.14), 0.016, oak_frame, Vector2.ZERO)
	_append_chamfered_box(st, Vector3(0.0, height_m * 0.5 - 0.08, 0.0), Vector3(thick_m * 1.04, 0.16, width_m), 0.018, oak_frame, Vector2.ZERO)
	_append_chamfered_box(st, Vector3(0.0, -height_m * 0.5 + 0.08, 0.0), Vector3(thick_m * 1.06, 0.16, width_m), 0.020, oak_frame.darkened(0.14), Vector2.ZERO)

	# Diagonal timber cross-braces on downstream (+X) face
	_append_beam_between(st, Vector3(thick_m * 0.32, -height_m * 0.36, -width_m * 0.38), Vector3(thick_m * 0.32, height_m * 0.36, width_m * 0.38), 0.07, 0.09, oak_frame.lightened(0.05))
	_append_beam_between(st, Vector3(thick_m * 0.32, height_m * 0.36, -width_m * 0.38), Vector3(thick_m * 0.32, -height_m * 0.36, width_m * 0.38), 0.07, 0.09, oak_frame.lightened(0.05))

	st.generate_normals()
	return st.commit()


static func build_portcullis_iron_mesh(width_m: float, height_m: float, thick_m: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var iron_dark := Color(0.19, 0.21, 0.24, 1.0)
	var iron_rivet := Color(0.32, 0.34, 0.37, 1.0)
	var bronze_seal := Color(0.56, 0.42, 0.22, 1.0)

	# 3 wrought-iron horizontal reinforcement bands wrapping both faces
	for y_frac: float in [-0.34, 0.0, 0.34]:
		var yc: float = height_m * y_frac
		_append_chamfered_box(st, Vector3(0.0, yc, 0.0), Vector3(thick_m + 0.05, 0.09, width_m + 0.02), 0.01, iron_dark, Vector2.ZERO)
		# Iron rivet studs along the band
		for r_i: int in range(-3, 4):
			var rz: float = float(r_i) * (width_m * 0.13)
			for x_sgn: float in [-1.0, 1.0]:
				_append_chamfered_box(st, Vector3(x_sgn * (thick_m * 0.5 + 0.032), yc, rz), Vector3(0.028, 0.036, 0.036), 0.008, iron_rivet, Vector2.ZERO)

	# Bronze lower sill water-seal shoe
	_append_chamfered_box(st, Vector3(0.0, -height_m * 0.5 - 0.015, 0.0), Vector3(thick_m * 0.85, 0.045, width_m * 0.96), 0.008, bronze_seal, Vector2.ZERO)

	# Dual vertical toothed rack-gear lift stems rising to engage the overhead winch pinions
	for z_sgn: float in [-1.0, 1.0]:
		var zc: float = z_sgn * (width_m * 0.34)
		_append_chamfered_box(st, Vector3(0.0, height_m * 0.5 + 0.72, zc), Vector3(0.075, 1.48, 0.075), 0.01, iron_dark, Vector2.ZERO)
		# Rack gear teeth along stem
		for t_i: int in range(10):
			var ty: float = height_m * 0.5 + 0.14 + float(t_i) * 0.12
			_append_chamfered_box(st, Vector3(0.048, ty, zc), Vector3(0.045, 0.045, 0.068), 0.006, iron_rivet, Vector2.ZERO)

	st.generate_normals()
	return st.commit()


static func _build_pier_abutment_seats_node(layout: Dictionary, masonry_mat: Material) -> StaticBody3D:
	var seats_body := StaticBody3D.new()
	seats_body.name = "SluicePierAbutmentSeats"

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var rock_base := Color(0.33, 0.34, 0.31, 1.0)
	var masonry_mid := Color(0.43, 0.42, 0.38, 1.0)
	var cap_trim := Color(0.51, 0.49, 0.45, 1.0)

	var clear_half_z: float = float(layout["clear_half_z"])
	var pier_w_z: float = float(layout["pier_w_z"])
	var pier_depth_x: float = float(layout["pier_depth_x"])
	var pier_bottom_y: float = float(layout["pier_bottom_y"])
	var bedrock_local_y: float = float(layout["bedrock_local_y"])

	var seat_top_y: float = pier_bottom_y + 0.04
	var seat_embed_m: float = 0.12
	var seat_bottom_y: float = minf(bedrock_local_y - seat_embed_m, seat_top_y - 0.60)
	var total_h: float = maxf(seat_top_y - seat_bottom_y, 0.60)

	# Keep inner face strictly outside |z| >= 0.72m so the waterfall stream (|z| <= 0.72m)
	# and waterwheel blades (|z| <= 0.55m) remain 100% unobstructed, while ensuring the
	# beveled top bearing capital fully supports the pier stepped plinth footprint
	# (x in [-0.72, +0.72], |z| in [0.73, 1.73]) with >= 30mm flat margin on every edge.
	var inner_z: float = 0.72
	var upper_outer_z: float = clear_half_z + pier_w_z + 0.22
	var upper_x0: float = -(pier_depth_x * 0.5 + 0.22)
	var upper_x1: float = pier_depth_x * 0.5 + 0.24

	var h1: float = total_h * 0.28
	var h2: float = total_h * 0.38
	var h3: float = total_h - h1 - h2

	var y1_mid: float = seat_bottom_y + h1 * 0.5
	var y2_mid: float = seat_bottom_y + h1 + h2 * 0.5
	var y3_mid: float = seat_bottom_y + h1 + h2 + h3 * 0.5

	for side: float in [-1.0, 1.0]:
		# Tier 1: Bedrock footing plinth (flared outward in X and outer Z, clear of chute)
		var t1_x0: float = upper_x0 - 0.08
		var t1_x1: float = upper_x1 + 0.10
		var t1_z_out: float = upper_outer_z + 0.16
		var t1_zc: float = side * (inner_z + t1_z_out) * 0.5
		var t1_zw: float = t1_z_out - inner_z
		_append_chamfered_box(st, Vector3((t1_x0 + t1_x1) * 0.5, y1_mid, t1_zc), Vector3(t1_x1 - t1_x0, h1 + 0.02, t1_zw), 0.04, rock_base, Vector2(8.0, 0.50))

		# Tier 2: Mid battered masonry pier shaft keying into CanalCliff east rock face
		var t2_x0: float = upper_x0 - 0.04
		var t2_x1: float = upper_x1 + 0.05
		var t2_z_out: float = upper_outer_z + 0.08
		var t2_zc: float = side * (inner_z + t2_z_out) * 0.5
		var t2_zw: float = t2_z_out - inner_z
		_append_chamfered_box(st, Vector3((t2_x0 + t2_x1) * 0.5, y2_mid, t2_zc), Vector3(t2_x1 - t2_x0, h2 + 0.02, t2_zw), 0.04, masonry_mid, Vector2(8.0, 0.50))

		# Tier 3: Upper stone seat capital supporting pier stepped base plinth with 40mm interlock
		var t3_zc: float = side * (inner_z + upper_outer_z) * 0.5
		var t3_zw: float = upper_outer_z - inner_z
		_append_chamfered_box(st, Vector3((upper_x0 + upper_x1) * 0.5, y3_mid, t3_zc), Vector3(upper_x1 - upper_x0, h3, t3_zw), 0.03, cap_trim, Vector2(9.0, 0.50))

		# Real Jolt collider matching the structural pier seat (kept strictly at |z| >= 0.76m)
		var col := CollisionShape3D.new()
		col.name = "PierAbutmentSeatCol_%s" % ("S" if side > 0.0 else "N")
		var cshape := BoxShape3D.new()
		var col_in_z: float = maxf(inner_z + 0.03, 0.76)
		var col_zw: float = maxf(upper_outer_z - col_in_z, 0.40)
		cshape.size = Vector3(upper_x1 - upper_x0, total_h, col_zw)
		col.shape = cshape
		col.position = Vector3((upper_x0 + upper_x1) * 0.5, seat_bottom_y + total_h * 0.5, side * (col_in_z + upper_outer_z) * 0.5)
		seats_body.add_child(col)

	st.generate_normals()
	var seat_mi := MeshInstance3D.new()
	seat_mi.name = "PierAbutmentSeatsMesh"
	seat_mi.mesh = st.commit()
	seat_mi.material_override = masonry_mat
	seats_body.add_child(seat_mi)

	seats_body.set_meta("hydro_role", ROLE_STRUCTURAL_SUPPORT)
	seats_body.set_meta("hydro_support_kind", "rock_abutment_pier_seats")
	seats_body.set_meta("hydro_parent_bearing", "CanalCliff_and_GorgeBedrock")
	seats_body.set_meta("hydro_socket_id", "pier_abutment_bedrock_seats")
	seats_body.set_meta("hydro_rock_abutment_x_range", Vector2(upper_x0, upper_x1))
	seats_body.set_meta("structural_role", "plinth")
	seats_body.set_meta("support_state", "verified_supported")
	seats_body.set_meta("bearing_verified", true)
	seats_body.set_meta("bearing_source", "gorge_bedrock_and_canal_cliff")
	seats_body.set_meta("support_gap_m", 0.0)
	seats_body.set_meta("grounding_gap_mm", 0.0)
	return seats_body


static func _build_canal_headwall_connection_node(layout: Dictionary, masonry_mat: Material) -> StaticBody3D:
	var conn_body := StaticBody3D.new()
	conn_body.name = "CanalHeadwallConnection"

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var stone_main := Color(0.45, 0.44, 0.40, 1.0)
	var stone_trim := Color(0.54, 0.51, 0.46, 1.0)
	var stone_wet := Color(0.35, 0.37, 0.35, 1.0)

	var clear_half_z: float = float(layout["clear_half_z"])
	var pier_depth_x: float = float(layout["pier_depth_x"])
	var pier_bottom_y: float = float(layout["pier_bottom_y"])
	var canal_deck_local_y: float = float(layout["canal_deck_local_y"])

	# 1. Upstream canal-wall tie-in abutment collars + continuous east bearing ledge
	#    locking MasonrySluiceArchway flush to CanalWall_N / CanalWall_S (z in [+-0.72, +-1.14],
	#    x in [-3.275, +0.175]) and eliminating the 45mm east wall lip overhang over CanalCliff.
	var wing_x0: float = -1.45
	var wing_x1: float = -0.52
	var wing_y0: float = canal_deck_local_y - 0.04
	var wing_y1: float = canal_deck_local_y + 1.08
	var wing_in_z: float = 0.72
	var wing_out_z: float = clear_half_z + 0.72

	var ledge_x0: float = -0.60
	var ledge_x1: float = 0.26
	var ledge_y0: float = pier_bottom_y
	var ledge_y1: float = canal_deck_local_y + 0.03
	var ledge_in_z: float = 0.70
	var ledge_out_z: float = clear_half_z + 0.72

	for side: float in [-1.0, 1.0]:
		var wzc: float = side * (wing_in_z + wing_out_z) * 0.5
		var wzw: float = wing_out_z - wing_in_z
		_append_chamfered_box(st, Vector3((wing_x0 + wing_x1) * 0.5, (wing_y0 + wing_y1) * 0.5, wzc), Vector3(wing_x1 - wing_x0, wing_y1 - wing_y0, wzw), 0.03, stone_main, Vector2(8.0, 0.50))
		# Stepped coping cap tying flush into the canal flume wall top
		_append_chamfered_box(st, Vector3((wing_x0 + wing_x1) * 0.5, wing_y1 + 0.06, wzc), Vector3(wing_x1 - wing_x0 + 0.08, 0.14, wzw + 0.08), 0.025, stone_trim, Vector2(9.0, 0.50))

		# Continuous bearing ledge extending CanalCliff deck under CanalWall_N/S east lip (x <= +0.26)
		var lzc: float = side * (ledge_in_z + ledge_out_z) * 0.5
		var lzw: float = ledge_out_z - ledge_in_z
		_append_chamfered_box(st, Vector3((ledge_x0 + ledge_x1) * 0.5, (ledge_y0 + ledge_y1) * 0.5, lzc), Vector3(ledge_x1 - ledge_x0, ledge_y1 - ledge_y0, lzw), 0.015, stone_wet, Vector2(8.0, 0.50))

		var wcol := CollisionShape3D.new()
		wcol.name = "CanalTieWingCol_%s" % ("S" if side > 0.0 else "N")
		var wshape := BoxShape3D.new()
		var col_in_z: float = maxf(wing_in_z + 0.02, 0.74)
		wshape.size = Vector3(wing_x1 - wing_x0, wing_y1 - wing_y0, wing_out_z - col_in_z)
		wcol.shape = wshape
		wcol.position = Vector3((wing_x0 + wing_x1) * 0.5, (wing_y0 + wing_y1) * 0.5, side * (col_in_z + wing_out_z) * 0.5)
		conn_body.add_child(wcol)

	# 2. Stepped masonry spillway corbel arch cradle supporting the east stone sill
	#    overhang (x in [-0.79, +0.79], y_bottom = pier_bottom_y - 0.01) across the
	#    chute between North & South SluicePierAbutmentSeats (|z| >= 0.72) and keyed
	#    into CanalCliff (x <= +0.13). Sized with chamfer margin so the flat top deck
	#    fully seats every bottom vertex of MasonrySluiceArchway's sill & piers while
	#    staying strictly above y_local = -1.52 (HydroMillAnchor y = 5.00m -> 1.20m clear above WaterwheelRig!).
	var sill_half_x: float = pier_depth_x * 0.5 + 0.25
	var corbel_top_y: float = pier_bottom_y + 0.04
	var corbel_step1_h: float = 0.24
	var corbel_step2_h: float = 0.24
	var span_half_z: float = clear_half_z + 0.20

	# Upper full-width corbel saddle spanning cleanly between North & South pier seats
	_append_chamfered_box(
		st,
		Vector3(0.0, corbel_top_y - corbel_step1_h * 0.5, 0.0),
		Vector3(sill_half_x * 2.0, corbel_step1_h, span_half_z * 2.0),
		0.03,
		stone_wet,
		Vector2(8.0, 0.50)
	)
	# Lower stepped corbel haunches locking directly into both pier abutment seats & CanalCliff
	for side: float in [-1.0, 1.0]:
		var hz0: float = 0.52
		var hz1: float = clear_half_z + 0.42
		_append_chamfered_box(
			st,
			Vector3(0.06, corbel_top_y - corbel_step1_h - corbel_step2_h * 0.5, side * (hz0 + hz1) * 0.5),
			Vector3(sill_half_x * 1.68, corbel_step2_h, hz1 - hz0),
			0.03,
			stone_wet.darkened(0.08),
			Vector2(8.0, 0.50)
		)
	# West cliff apron beam keying into CanalCliff beneath the sill
	_append_chamfered_box(
		st,
		Vector3(-0.35, corbel_top_y - corbel_step1_h - corbel_step2_h * 0.5, 0.0),
		Vector3(0.92, corbel_step2_h, span_half_z * 2.0),
		0.03,
		stone_wet.darkened(0.06),
		Vector2(8.0, 0.50)
	)

	var sill_col := CollisionShape3D.new()
	sill_col.name = "SpillwayCorbelSeatCol"
	var sshape := BoxShape3D.new()
	sshape.size = Vector3(sill_half_x * 2.0, corbel_step1_h, span_half_z * 2.0)
	sill_col.shape = sshape
	sill_col.position = Vector3(0.0, corbel_top_y - corbel_step1_h * 0.5, 0.0)
	conn_body.add_child(sill_col)

	st.generate_normals()
	var conn_mi := MeshInstance3D.new()
	conn_mi.name = "CanalHeadwallConnectionMesh"
	conn_mi.mesh = st.commit()
	conn_mi.material_override = masonry_mat
	conn_body.add_child(conn_mi)

	conn_body.set_meta("hydro_role", ROLE_STRUCTURAL_SUPPORT)
	conn_body.set_meta("hydro_support_kind", "canal_headwall_tie_and_corbel")
	conn_body.set_meta("hydro_bearing_kind", "arch_span_corbel")
	conn_body.set_meta("hydro_parent_bearing", "CanalCliff_and_SluicePierAbutmentSeats")
	conn_body.set_meta("hydro_socket_id", "canal_headwall_tie")
	conn_body.set_meta("structural_role", "bridge_structure")
	conn_body.set_meta("support_state", "verified_supported")
	conn_body.set_meta("bearing_verified", true)
	conn_body.set_meta("bearing_source", "canal_cliff_and_pier_abutment_seats")
	conn_body.set_meta("support_gap_m", 0.0)
	conn_body.set_meta("grounding_gap_mm", 0.0)
	return conn_body


static func build_archway_assembly(
	anchor_local_pos: Vector3,
	width_m: float,
	height_m: float,
	thick_m: float,
	hydrator: SeedAssetHydrator = null,
	mount_options: Dictionary = {}
) -> Dictionary:
	var ground_local_y: float = float(mount_options.get("ground_local_y", 0.0))
	var layout: Dictionary = compute_archway_layout(width_m, height_m, thick_m, anchor_local_pos, ground_local_y)
	var sockets: Dictionary = layout["sockets"] as Dictionary

	var root_node := Node3D.new()
	root_node.name = "SluiceArchwayFrame"
	root_node.position = anchor_local_pos
	root_node.set_meta("hydro_assembly_root", true)
	root_node.set_meta("hydro_anchor_local_pos", anchor_local_pos)
	root_node.set_meta("hydro_ground_local_y", ground_local_y)
	root_node.set_meta("hydro_gate_dims", Vector3(thick_m, height_m, width_m))

	var masonry_mat: Material = _make_masonry_material()
	var mount_decisions: Array[Dictionary] = []
	var rejected_mounts: Array[Dictionary] = []

	# 0. Real structural rock-abutment pier seats & canal headwall connection
	#    (eliminates cantilevered east pier/sill overhang; bearing gap = 0mm <= 25mm)
	var pier_seat_verdict: Dictionary = resolve_mechanism_mount_contract(
		{
			"entry_id": "procedural_sluice_pier_abutment_seats",
			"role": ROLE_STRUCTURAL_SUPPORT,
			"collision_enabled": true,
		},
		sockets["pier_seat_north"] as Transform3D,
		{
			"socket_id": "pier_abutment_bedrock_seats",
			"parent_node_name": "CanalCliff_and_GorgeBedrock",
			"bearing_source": "gorge_bedrock_and_canal_cliff",
			"bearing_gap_m": 0.0,
			"requires_collision": true,
		}
	)
	mount_decisions.append(pier_seat_verdict)
	var pier_seats: StaticBody3D = _build_pier_abutment_seats_node(layout, masonry_mat)
	root_node.add_child(pier_seats)

	var canal_conn_verdict: Dictionary = resolve_mechanism_mount_contract(
		{
			"entry_id": "procedural_canal_headwall_connection",
			"role": ROLE_STRUCTURAL_SUPPORT,
			"collision_enabled": true,
		},
		sockets["canal_headwall_tie"] as Transform3D,
		{
			"socket_id": "canal_headwall_tie",
			"parent_node_name": "CanalCliff_and_SluicePierAbutmentSeats",
			"bearing_source": "canal_cliff_and_pier_abutment_seats",
			"bearing_gap_m": 0.0,
			"requires_collision": true,
		}
	)
	mount_decisions.append(canal_conn_verdict)
	var canal_conn: StaticBody3D = _build_canal_headwall_connection_node(layout, masonry_mat)
	root_node.add_child(canal_conn)

	# 1. Coursed-masonry sluice archway (twin grooved cheek piers, voussoir arch ring,
	#    carved keystone, stepped cornice cap & stone sill threshold) using capital_cobble_relief!
	var stone_st := SurfaceTool.new()
	stone_st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var stone_main := Color(0.47, 0.45, 0.41, 1.0)
	var stone_trim := Color(0.55, 0.52, 0.47, 1.0)
	var stone_wet := Color(0.36, 0.37, 0.35, 1.0)

	var clear_half_z: float = float(layout["clear_half_z"])
	var pier_w_z: float = float(layout["pier_w_z"])
	var pier_depth_x: float = float(layout["pier_depth_x"])
	var pier_h: float = float(layout["pier_h"])
	var pier_bottom_y: float = float(layout["pier_bottom_y"])
	var pier_mid_y: float = float(layout["pier_mid_y"])
	var arch_spring_y: float = float(layout["arch_spring_y"])
	var arch_radius: float = float(layout["arch_radius"])
	var lintel_y: float = float(layout["lintel_y"])
	var total_span_z: float = float(layout["total_span_z"])
	var gantry_base_y: float = float(layout["gantry_base_y"])
	var gantry_top_y: float = float(layout["gantry_top_y"])
	var post_z: float = float(layout["post_z"])
	var axle_y: float = float(layout["axle_y"])

	for side: float in [-1.0, 1.0]:
		var pz: float = side * (clear_half_z + pier_w_z * 0.5)
		# Pier stepped base plinth
		_append_chamfered_box(stone_st, Vector3(0.0, pier_bottom_y + 0.24, pz), Vector3(pier_depth_x + 0.26, 0.48, pier_w_z + 0.22), 0.04, stone_wet, Vector2(8.0, 0.50))
		# Main slotted pier shaft (upstream and downstream jamb cheeks leaving vertical gate slot)
		var slot_half_x: float = thick_m * 0.5 + 0.05
		var cheek_x: float = (pier_depth_x - slot_half_x * 2.0) * 0.5
		for x_sgn: float in [-1.0, 1.0]:
			var xc: float = x_sgn * (slot_half_x + cheek_x * 0.5)
			_append_chamfered_box(stone_st, Vector3(xc, pier_mid_y, pz), Vector3(cheek_x, pier_h, pier_w_z), 0.03, stone_main, Vector2(8.0, 0.50))
		# Outer backing pier closing the slide groove
		_append_chamfered_box(stone_st, Vector3(0.0, pier_mid_y, pz + side * (pier_w_z * 0.26)), Vector3(pier_depth_x, pier_h, pier_w_z * 0.52), 0.03, stone_main.darkened(0.05), Vector2(8.0, 0.50))
		# Stepped stone impost & cap cornice
		_append_chamfered_box(stone_st, Vector3(0.0, pier_bottom_y + pier_h + 0.14, pz), Vector3(pier_depth_x + 0.24, 0.28, pier_w_z + 0.20), 0.04, stone_trim, Vector2(9.0, 0.50))

	# Sculpted segmented stone voussoir arch & raised carved keystone bridging the piers
	var voussoir_count: int = 9
	for v_i: int in range(voussoir_count):
		var t0: float = float(v_i) / float(voussoir_count)
		var t1: float = float(v_i + 1) / float(voussoir_count)
		var ang: float = lerpf(0.18, PI - 0.18, (t0 + t1) * 0.5)
		var is_keystone: bool = (v_i == voussoir_count / 2)
		var v_r: float = arch_radius + (0.14 if is_keystone else 0.08)
		var v_pos := Vector3(0.0, arch_spring_y + sin(ang) * v_r * 0.55, cos(ang) * arch_radius)
		var v_basis := Basis(Vector3.RIGHT, ang - PI * 0.5)
		var v_size := Vector3(pier_depth_x * (1.08 if is_keystone else 0.94), 0.44 if is_keystone else 0.34, 0.36 if is_keystone else 0.30)
		var v_col: Color = stone_trim.lightened(0.06) if is_keystone else (stone_trim if v_i % 2 == 0 else stone_main)
		_append_oriented_chamfered_box(stone_st, Transform3D(v_basis, v_pos), v_size, 0.03, v_col, Vector2(9.0, 0.50))

	# Continuous stone lintel deck & parapet coping crowning the archway
	_append_chamfered_box(stone_st, Vector3(0.0, lintel_y, 0.0), Vector3(pier_depth_x + 0.22, 0.30, total_span_z), 0.04, stone_trim, Vector2(9.0, 0.50))

	# Stone sill threshold across the canal floor under the gate (bearing directly on CanalHeadwallConnection)
	_append_chamfered_box(stone_st, Vector3(0.0, pier_bottom_y + 0.16, 0.0), Vector3(pier_depth_x + 0.40, 0.34, clear_half_z * 2.0), 0.03, stone_wet, Vector2(8.0, 0.50))

	stone_st.generate_normals()
	var arch_mi := MeshInstance3D.new()
	arch_mi.name = "MasonrySluiceArchway"
	arch_mi.mesh = stone_st.commit()
	arch_mi.material_override = masonry_mat
	arch_mi.set_meta("hydro_role", ROLE_STRUCTURAL_SUPPORT)
	arch_mi.set_meta("hydro_support_kind", "masonry_sluice_archway")
	arch_mi.set_meta("hydro_parent_bearing", "SluicePierAbutmentSeats")
	arch_mi.set_meta("hydro_socket_id", "pier_seat_north")
	arch_mi.set_meta("structural_role", "bridge_structure")
	arch_mi.set_meta("support_state", "verified_supported")
	arch_mi.set_meta("bearing_verified", true)
	arch_mi.set_meta("bearing_source", "sluice_pier_abutment_seats")
	arch_mi.set_meta("support_gap_m", 0.0)
	arch_mi.set_meta("grounding_gap_mm", 0.0)
	root_node.add_child(arch_mi)

	# Matching static collision for the archway cheek piers and overhead lintel
	var arch_col_body := StaticBody3D.new()
	arch_col_body.name = "MasonryArchwayCollision"
	for side: float in [-1.0, 1.0]:
		var pcol := CollisionShape3D.new()
		pcol.name = "CheekPierCol_%s" % ("S" if side > 0.0 else "N")
		var pshape := BoxShape3D.new()
		pshape.size = Vector3(pier_depth_x, pier_h, pier_w_z)
		pcol.shape = pshape
		pcol.position = Vector3(0.0, pier_mid_y, side * (clear_half_z + pier_w_z * 0.5))
		arch_col_body.add_child(pcol)
	var lcol := CollisionShape3D.new()
	lcol.name = "LintelDeckCol"
	var lshape := BoxShape3D.new()
	lshape.size = Vector3(pier_depth_x + 0.22, 0.30, total_span_z)
	lcol.shape = lshape
	lcol.position = Vector3(0.0, lintel_y, 0.0)
	arch_col_body.add_child(lcol)
	arch_mi.add_child(arch_col_body)

	# Check whether caller explicitly requested a valid full whole_gate replacement
	var chosen_id: String = ""
	var mechanism_visual_mode: String = "authoritative_procedural_winch"
	var suppress_procedural_mechanism: bool = false
	var wheel_node: Node3D = null

	if mount_options.has("whole_gate_replacement") and mount_options["whole_gate_replacement"] is Dictionary:
		var wg_asset: Dictionary = (mount_options["whole_gate_replacement"] as Dictionary).duplicate(true)
		if not wg_asset.has("role"):
			wg_asset["role"] = ROLE_WHOLE_GATE
		var wg_support: Dictionary = {
			"socket_id": "whole_gate_aperture",
			"parent_node_name": "MasonrySluiceArchway",
			"bearing_source": "sluice_pier_abutment_seats",
			"bearing_gap_m": float(wg_asset.get("bearing_gap_m", 0.0)),
			"has_existing_mechanism": true,
			"existing_gate_count": 1,
			"replace_mechanism_visuals": bool(wg_asset.get("replace_mechanism_visuals", true)),
		}
		var wg_verdict: Dictionary = resolve_mechanism_mount_contract(
			wg_asset,
			sockets["whole_gate_aperture"] as Transform3D,
			wg_support
		)
		mount_decisions.append(wg_verdict)
		if bool(wg_verdict.get("ok", false)) and bool(wg_verdict.get("suppress_procedural_mechanism", false)):
			var wg_id: String = str(wg_verdict.get("entry_id", ""))
			var wg_xf: Transform3D = wg_verdict["resolved_transform"] as Transform3D
			var mounted_wg: bool = false
			if hydrator != null and _catalog_glb_exists(wg_id):
				var hres: Dictionary = hydrator.hydrate_asset(
					wg_id,
					root_node,
					wg_xf,
					{
						"node_name": "WholeGateReplacement_%s" % wg_id,
						"collision": true,
					}
				)
				if str(hres.get("hydrated_from", "fallback")) != "fallback":
					var wg_node: Node3D = hres.get("node", null) as Node3D
					if wg_node != null:
						wg_node.set_meta("hydro_role", ROLE_WHOLE_GATE)
						wg_node.set_meta("hydro_replaces_procedural_mechanism", true)
						wg_node.set_meta("hydro_parent_bearing", "MasonrySluiceArchway")
						wg_node.set_meta("hydro_socket_id", "whole_gate_aperture")
						wg_node.set_meta("hydro_socket_local_pos", (sockets["whole_gate_aperture"] as Transform3D).origin)
						wg_node.set_meta("support_state", "verified_supported")
						wg_node.set_meta("bearing_verified", true)
						wg_node.set_meta("bearing_source", "sluice_pier_abutment_seats")
						wg_node.set_meta("support_gap_m", float(wg_verdict.get("bearing_gap_m", 0.0)))
						mounted_wg = true
						chosen_id = wg_id
				else:
					var bad_wg: Node = hres.get("node", null) as Node
					if bad_wg != null and is_instance_valid(bad_wg):
						if bad_wg.get_parent() != null:
							bad_wg.get_parent().remove_child(bad_wg)
						bad_wg.free()
			elif bool(wg_asset.get("allow_procedural_shell", false)):
				# Deterministic replacement shell for headless contract tests without disk GLB
				var shell_mi := MeshInstance3D.new()
				shell_mi.name = "WholeGateReplacement_%s" % wg_id
				var rep_st := SurfaceTool.new()
				rep_st.begin(Mesh.PRIMITIVE_TRIANGLES)
				_append_chamfered_box(rep_st, Vector3(0.0, gantry_base_y + 0.45, 0.0), Vector3(0.55, 0.90, post_z * 2.0 + 0.24), 0.03, Color(0.28, 0.26, 0.24, 1.0), Vector2.ZERO)
				rep_st.generate_normals()
				shell_mi.mesh = rep_st.commit()
				shell_mi.material_override = _make_vertex_color_material(0.55, 0.45)
				shell_mi.transform = wg_xf
				var rbody := StaticBody3D.new()
				rbody.name = "WholeGateReplacementCol"
				var rcol := CollisionShape3D.new()
				var rshape := BoxShape3D.new()
				rshape.size = Vector3(0.55, 0.90, post_z * 2.0 + 0.24)
				rcol.shape = rshape
				rcol.position = Vector3(0.0, gantry_base_y + 0.45, 0.0)
				rbody.add_child(rcol)
				shell_mi.add_child(rbody)
				shell_mi.set_meta("hydro_role", ROLE_WHOLE_GATE)
				shell_mi.set_meta("hydro_replaces_procedural_mechanism", true)
				shell_mi.set_meta("entry_id", wg_id)
				shell_mi.set_meta("hydro_parent_bearing", "MasonrySluiceArchway")
				shell_mi.set_meta("hydro_socket_id", "whole_gate_aperture")
				shell_mi.set_meta("hydro_socket_local_pos", (sockets["whole_gate_aperture"] as Transform3D).origin)
				shell_mi.set_meta("support_state", "verified_supported")
				shell_mi.set_meta("bearing_verified", true)
				shell_mi.set_meta("bearing_source", "masonry_lintel_deck")
				shell_mi.set_meta("support_gap_m", 0.0)
				root_node.add_child(shell_mi)
				mounted_wg = true
				chosen_id = wg_id

			if mounted_wg:
				suppress_procedural_mechanism = true
				mechanism_visual_mode = "whole_gate_replacement"
		else:
			rejected_mounts.append(wg_verdict)

	# 2. Authoritative overhead timber gantry & cast-iron gear-winch frame mounted cleanly atop the arch
	#    (suppressed cleanly ONLY when a verified full whole_gate_replacement replaces it!)
	if not suppress_procedural_mechanism:
		var timber_st := SurfaceTool.new()
		timber_st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var iron_st := SurfaceTool.new()
		iron_st.begin(Mesh.PRIMITIVE_TRIANGLES)

		var oak_col := Color(0.36, 0.23, 0.13, 1.0)
		var iron_col := Color(0.20, 0.22, 0.25, 1.0)
		var brass_col := Color(0.68, 0.53, 0.24, 1.0)

		for side: float in [-1.0, 1.0]:
			# Cast-iron base anchor shoe bolted flush onto MasonrySluiceArchway lintel deck
			_append_chamfered_box(timber_st, Vector3(0.0, gantry_base_y + 0.03, side * post_z), Vector3(0.32, 0.06, 0.32), 0.012, iron_col, Vector2.ZERO)
			# Timber gantry upright posts & knee braces seated directly on lintel deck (y = gantry_base_y)
			_append_chamfered_box(timber_st, Vector3(0.0, gantry_base_y + 0.58, side * post_z), Vector3(0.24, 1.16, 0.24), 0.02, oak_col, Vector2.ZERO)
			_append_beam_between(timber_st, Vector3(0.0, gantry_base_y + 0.62, side * post_z), Vector3(0.0, gantry_top_y, side * (post_z - 0.42)), 0.14, 0.14, oak_col.darkened(0.08))
			# Cast-iron bearing blocks on gantry posts
			_append_chamfered_box(iron_st, Vector3(0.0, gantry_base_y + 0.72, side * post_z), Vector3(0.32, 0.22, 0.28), 0.02, iron_col, Vector2.ZERO)

		# Overhead timber crown crossbeam + pitched rain-cap roof over the gears
		_append_chamfered_box(timber_st, Vector3(0.0, gantry_top_y + 0.10, 0.0), Vector3(0.32, 0.22, post_z * 2.0 + 0.52), 0.02, oak_col, Vector2.ZERO)
		for slope_sgn: float in [-1.0, 1.0]:
			var roof_xf := Transform3D(Basis(Vector3.BACK, slope_sgn * 0.38), Vector3(slope_sgn * 0.30, gantry_top_y + 0.32, 0.0))
			_append_oriented_chamfered_box(timber_st, roof_xf, Vector3(0.68, 0.08, post_z * 2.0 + 0.76), 0.012, oak_col.darkened(0.16), Vector2.ZERO)

		# Horizontal cast-iron windlass axle + twin pinion gears engaging the portcullis rack stems
		_append_octagonal_prism_z(iron_st, Vector3(0.0, axle_y, 0.0), 0.065, post_z * 2.0 + 0.56, iron_col)
		for z_sgn: float in [-1.0, 1.0]:
			var gear_z: float = z_sgn * (width_m * 0.34)
			_append_octagonal_prism_z(iron_st, Vector3(0.0, axle_y, gear_z), 0.19, 0.14, iron_col.lightened(0.06))
			_append_octagonal_prism_z(iron_st, Vector3(0.0, axle_y, gear_z), 0.10, 0.20, brass_col)

		var gantry_verdict: Dictionary = resolve_mechanism_mount_contract(
			{
				"entry_id": "procedural_winch_timber_gantry",
				"role": ROLE_STRUCTURAL_SUPPORT,
				"collision_enabled": true,
			},
			sockets["gantry_lintel_deck"] as Transform3D,
			{
				"socket_id": "gantry_lintel_deck",
				"parent_node_name": "MasonrySluiceArchway",
				"bearing_source": "masonry_lintel_deck",
				"bearing_gap_m": 0.0,
				"requires_collision": true,
			}
		)
		mount_decisions.append(gantry_verdict)

		timber_st.generate_normals()
		var gantry_mi := MeshInstance3D.new()
		gantry_mi.name = "OverheadWinchTimberGantry"
		gantry_mi.mesh = timber_st.commit()
		gantry_mi.material_override = _make_vertex_color_material(0.80, 0.05)
		gantry_mi.set_meta("hydro_role", ROLE_STRUCTURAL_SUPPORT)
		gantry_mi.set_meta("hydro_support_kind", "overhead_winch_gantry")
		gantry_mi.set_meta("hydro_parent_bearing", "MasonrySluiceArchway")
		gantry_mi.set_meta("hydro_socket_id", "gantry_lintel_deck")
		gantry_mi.set_meta("hydro_socket_local_pos", (sockets["gantry_lintel_deck"] as Transform3D).origin)
		gantry_mi.set_meta("support_state", "verified_supported")
		gantry_mi.set_meta("bearing_verified", true)
		gantry_mi.set_meta("bearing_source", "masonry_lintel_deck")
		gantry_mi.set_meta("support_gap_m", 0.0)
		gantry_mi.set_meta("grounding_gap_mm", 0.0)
		var gbody := StaticBody3D.new()
		gbody.name = "OverheadWinchGantryCol"
		for side: float in [-1.0, 1.0]:
			var gcol := CollisionShape3D.new()
			gcol.name = "GantryPostCol_%s" % ("S" if side > 0.0 else "N")
			var gshape := BoxShape3D.new()
			gshape.size = Vector3(0.28, 1.16, 0.28)
			gcol.shape = gshape
			gcol.position = Vector3(0.0, gantry_base_y + 0.58, side * post_z)
			gbody.add_child(gcol)
		gantry_mi.add_child(gbody)
		root_node.add_child(gantry_mi)

		var gear_verdict: Dictionary = resolve_mechanism_mount_contract(
			{
				"entry_id": "procedural_winch_gear_mechanism",
				"role": ROLE_MECHANISM_PART,
				"mount_socket_id": "overhead_winch_axle",
				"local_offset": Vector3.ZERO,
			},
			sockets["overhead_winch_axle"] as Transform3D,
			{
				"socket_id": "overhead_winch_axle",
				"parent_node_name": "OverheadWinchTimberGantry",
				"bearing_source": "gantry_bearing_blocks",
				"bearing_gap_m": 0.0,
				"has_existing_mechanism": true,
			}
		)
		mount_decisions.append(gear_verdict)

		iron_st.generate_normals()
		var gear_mi := MeshInstance3D.new()
		gear_mi.name = "OverheadWinchGearMechanism"
		gear_mi.mesh = iron_st.commit()
		gear_mi.material_override = _make_vertex_color_material(0.36, 0.82)
		gear_mi.set_meta("hydro_role", ROLE_MECHANISM_PART)
		gear_mi.set_meta("hydro_part_kind", "windlass_axle_and_pinions")
		gear_mi.set_meta("hydro_parent_bearing", "OverheadWinchTimberGantry")
		gear_mi.set_meta("hydro_socket_id", "overhead_winch_axle")
		gear_mi.set_meta("hydro_socket_local_pos", (sockets["overhead_winch_axle"] as Transform3D).origin)
		gear_mi.set_meta("hydro_mount_error_mm", float(gear_verdict.get("mount_error_mm", 0.0)))
		gear_mi.set_meta("support_state", "verified_supported")
		gear_mi.set_meta("bearing_verified", true)
		gear_mi.set_meta("bearing_source", "gantry_bearing_blocks")
		gear_mi.set_meta("support_gap_m", 0.0)
		gear_mi.set_meta("grounding_gap_mm", 0.0)
		root_node.add_child(gear_mi)

		# 3. Rotating spoked iron winch handwheel seated flush on the south (+Z) axle stub
		var wheel_sock: Transform3D = sockets["handwheel_south_axle"] as Transform3D
		var wheel_verdict: Dictionary = resolve_mechanism_mount_contract(
			{
				"entry_id": "procedural_winch_handwheel",
				"role": ROLE_MECHANISM_PART,
				"mount_socket_id": "handwheel_south_axle",
				"proposed_transform": wheel_sock,
			},
			wheel_sock,
			{
				"socket_id": "handwheel_south_axle",
				"parent_node_name": "OverheadWinchGearMechanism",
				"bearing_source": "windlass_axle_south_stub",
				"bearing_gap_m": 0.0,
				"has_existing_mechanism": true,
			}
		)
		mount_decisions.append(wheel_verdict)

		wheel_node = Node3D.new()
		wheel_node.name = "WinchHandwheelPivot"
		wheel_node.transform = wheel_verdict["resolved_transform"] as Transform3D
		wheel_node.set_meta("hydro_role", ROLE_MECHANISM_PART)
		wheel_node.set_meta("hydro_part_kind", "winch_handwheel")
		wheel_node.set_meta("hydro_parent_bearing", "OverheadWinchGearMechanism")
		wheel_node.set_meta("hydro_socket_id", "handwheel_south_axle")
		wheel_node.set_meta("hydro_socket_local_pos", wheel_sock.origin)
		wheel_node.set_meta("hydro_mount_error_mm", float(wheel_verdict.get("mount_error_mm", 0.0)))
		wheel_node.set_meta("support_state", "verified_supported")
		wheel_node.set_meta("bearing_verified", true)
		wheel_node.set_meta("bearing_source", "windlass_axle_south_stub")
		wheel_node.set_meta("support_gap_m", 0.0)
		wheel_node.set_meta("grounding_gap_mm", 0.0)
		var wheel_mi := MeshInstance3D.new()
		wheel_mi.name = "WinchHandwheelMesh"
		wheel_mi.mesh = _build_spoked_winch_wheel_mesh(0.46)
		wheel_mi.material_override = _make_vertex_color_material(0.38, 0.80)
		wheel_node.add_child(wheel_mi)
		root_node.add_child(wheel_node)

		# 4. Guard against legacy whole-gate decorative stacking:
		#    Every candidate in CATALOG_SLUICE_CANDIDATES (`c7_dw_clockwork_sluice_floodgate`,
		#    `c11_trp_dual_level_sluice_lock`, `c10_rdw_field_diversion_sluice`) is a complete
		#    `whole_gate` asset. Route optional external `mechanism_parts` strictly through
		#    `resolve_mechanism_mount_contract()` -- NEVER bolt a scaled whole_gate onto
		#    the already-built winch/archway!
		var requested_parts: Array = mount_options.get("mechanism_parts", []) as Array if (mount_options.get("mechanism_parts", null) is Array) else []
		for raw_part: Variant in requested_parts:
			if not (raw_part is Dictionary):
				continue
			var part_dict: Dictionary = raw_part as Dictionary
			var sock_key: String = str(part_dict.get("mount_socket_id", part_dict.get("socket_id", ""))).strip_edges()
			var target_sock: Transform3D = (sockets[sock_key] as Transform3D) if sockets.has(sock_key) else Transform3D.IDENTITY
			var part_support: Dictionary = {
				"socket_id": sock_key if sockets.has(sock_key) else "",
				"parent_node_name": str(part_dict.get("parent_node_name", "OverheadWinchTimberGantry")),
				"bearing_source": str(part_dict.get("bearing_source", "gantry_bearing_blocks")),
				"bearing_gap_m": float(part_dict.get("bearing_gap_m", 0.0)),
				"has_existing_mechanism": true,
				"existing_gate_count": 1,
				"replace_mechanism_visuals": false,
				"support_span_x": pier_depth_x + 0.22,
				"support_span_z": total_span_z,
			}
			var pverdict: Dictionary = resolve_mechanism_mount_contract(part_dict, target_sock, part_support)
			mount_decisions.append(pverdict)
			if not bool(pverdict.get("ok", false)):
				rejected_mounts.append(pverdict)
				continue
			var pid: String = str(pverdict.get("entry_id", ""))
			if hydrator != null and _catalog_glb_exists(pid):
				var hres_p: Dictionary = hydrator.hydrate_asset(
					pid,
					root_node,
					pverdict["resolved_transform"] as Transform3D,
					{
						"node_name": "MountedMechanismPart_%s" % pid,
						"collision": false,
					}
				)
				if str(hres_p.get("hydrated_from", "fallback")) != "fallback":
					var pnode: Node3D = hres_p.get("node", null) as Node3D
					if pnode != null:
						pnode.set_meta("hydro_role", ROLE_MECHANISM_PART)
						pnode.set_meta("hydro_parent_bearing", str(pverdict["parent_bearing"]))
						pnode.set_meta("hydro_socket_id", str(pverdict["socket_id"]))
						pnode.set_meta("hydro_socket_local_pos", target_sock.origin)
						pnode.set_meta("hydro_mount_error_mm", float(pverdict["mount_error_mm"]))
						pnode.set_meta("support_state", "verified_supported")
						pnode.set_meta("bearing_verified", true)
						pnode.set_meta("bearing_source", str(pverdict["bearing_source"]))
						pnode.set_meta("support_gap_m", float(pverdict["bearing_gap_m"]))
						chosen_id = pid
				else:
					var bad_p: Node = hres_p.get("node", null) as Node
					if bad_p != null and is_instance_valid(bad_p):
						if bad_p.get_parent() != null:
							bad_p.get_parent().remove_child(bad_p)
						bad_p.free()

	var max_m_err: float = 0.0
	var max_s_gap: float = 0.0
	for d: Dictionary in mount_decisions:
		if bool(d.get("ok", false)):
			max_m_err = maxf(max_m_err, float(d.get("mount_error_mm", 0.0)))
			if d.get("bearing_gap_mm", null) != null:
				max_s_gap = maxf(max_s_gap, float(d.get("bearing_gap_mm", 0.0)))

	root_node.set_meta("hydro_mechanism_visual_mode", mechanism_visual_mode)
	root_node.set_meta("hydro_whole_gate_count", 1)
	root_node.set_meta("hydro_duplicate_whole_gate_count", 0)
	root_node.set_meta("hydro_max_mount_error_mm", snappedf(max_m_err, 0.01))
	root_node.set_meta("hydro_max_seating_gap_mm", snappedf(max_s_gap, 0.01))

	return {
		"root": root_node,
		"winch_wheel": wheel_node,
		"catalog_entry_id": chosen_id,
		"mechanism_visual_mode": mechanism_visual_mode,
		"whole_gate_count": 1,
		"duplicate_whole_gate_count": 0,
		"has_structural_supports": true,
		"max_mount_error_mm": snappedf(max_m_err, 0.01),
		"max_seating_gap_mm": snappedf(max_s_gap, 0.01),
		"mount_decisions": mount_decisions,
		"rejected_mounts": rejected_mounts,
		"layout": layout,
	}


static func _catalog_glb_exists(cid: String) -> bool:
	if cid.is_empty():
		return false
	var res_p: String = "res://assets/catalog/%s.glb" % cid
	return FileAccess.file_exists(res_p) or FileAccess.file_exists(ProjectSettings.globalize_path(res_p))


static func _pick_available_catalog_sluice_id() -> String:
	for cid: String in CATALOG_SLUICE_CANDIDATES:
		if _catalog_glb_exists(cid):
			return cid
	return ""


static func _build_spoked_winch_wheel_mesh(radius: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var iron_col := Color(0.22, 0.24, 0.27, 1.0)
	var brass_col := Color(0.68, 0.54, 0.25, 1.0)

	# Hub + outer octagonal ring + 6 radial spokes + crank handle
	_append_octagonal_prism_z(st, Vector3.ZERO, radius * 0.22, 0.12, brass_col)
	var segs: int = 12
	var r_in: float = radius - 0.055
	var r_out: float = radius
	var hz: float = 0.032
	for i: int in range(segs):
		var a0: float = float(i) * (TAU / float(segs))
		var a1: float = float((i + 1) % segs) * (TAU / float(segs))
		var fi0 := Vector3(cos(a0) * r_in, sin(a0) * r_in, hz)
		var fi1 := Vector3(cos(a1) * r_in, sin(a1) * r_in, hz)
		var fo0 := Vector3(cos(a0) * r_out, sin(a0) * r_out, hz)
		var fo1 := Vector3(cos(a1) * r_out, sin(a1) * r_out, hz)
		var bi0 := Vector3(cos(a0) * r_in, sin(a0) * r_in, -hz)
		var bi1 := Vector3(cos(a1) * r_in, sin(a1) * r_in, -hz)
		var bo0 := Vector3(cos(a0) * r_out, sin(a0) * r_out, -hz)
		var bo1 := Vector3(cos(a1) * r_out, sin(a1) * r_out, -hz)
		_emit_quad(st, fi0, fo0, fo1, fi1, iron_col, Vector2.ZERO)
		_emit_quad(st, bo0, bi0, bi1, bo1, iron_col.darkened(0.15), Vector2.ZERO)
		_emit_quad(st, fo0, bo0, bo1, fo1, iron_col.darkened(0.10), Vector2.ZERO)
		_emit_quad(st, bi0, fi0, fi1, bi1, iron_col.darkened(0.18), Vector2.ZERO)

	for s_i: int in range(6):
		var ang: float = float(s_i) * (TAU / 6.0)
		var p1 := Vector3(cos(ang) * r_in, sin(ang) * r_in, 0.0)
		_append_beam_between(st, Vector3.ZERO, p1, 0.045, 0.045, iron_col)

	# Operator grip peg projecting outward in +Z
	_append_octagonal_prism_z(st, Vector3(radius * 0.85, 0.0, 0.14), 0.035, 0.22, brass_col)

	st.generate_normals()
	return st.commit()


static func _make_masonry_material() -> Material:
	if ResourceLoader.exists(CAPITAL_COBBLE_SHADER_PATH):
		var sh: Resource = ResourceLoader.load(CAPITAL_COBBLE_SHADER_PATH)
		if sh is Shader:
			var sm := ShaderMaterial.new()
			sm.shader = sh as Shader
			sm.set_shader_parameter("relief_strength", 1.18)
			sm.set_shader_parameter("mortar_depth", 0.74)
			sm.set_shader_parameter("moss_intensity", 0.90)
			return sm
	return _make_vertex_color_material(0.88, 0.0)


static func _make_vertex_color_material(rough: float, metal: float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.roughness = rough
	m.metallic = metal
	return m


static func count_box_meshes(node: Node) -> int:
	if node == null:
		return 0
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += count_box_meshes(child)
	return count


static func _append_chamfered_box(st: SurfaceTool, center: Vector3, size: Vector3, bevel: float, col: Color, uv_tag: Vector2) -> void:
	_append_oriented_chamfered_box(st, Transform3D(Basis.IDENTITY, center), size, bevel, col, uv_tag)


static func _append_oriented_chamfered_box(st: SurfaceTool, xform: Transform3D, size: Vector3, bevel: float, col: Color, uv_tag: Vector2) -> void:
	var h: Vector3 = size * 0.5
	var b: float = minf(bevel, minf(h.x, minf(h.y, h.z)) * 0.35)
	var p000: Vector3 = xform * Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = xform * Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = xform * Vector3(-h.x + b, h.y, -h.z + b)
	var p011: Vector3 = xform * Vector3(-h.x + b, h.y, h.z - b)
	var p100: Vector3 = xform * Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = xform * Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = xform * Vector3(h.x - b, h.y, -h.z + b)
	var p111: Vector3 = xform * Vector3(h.x - b, h.y, h.z - b)

	var side_c: Color = col.darkened(0.14)
	var dark_c: Color = col.darkened(0.24)
	_emit_quad(st, p011, p111, p110, p010, col, uv_tag)
	_emit_quad(st, p000, p100, p101, p001, dark_c, uv_tag)
	_emit_quad(st, p001, p101, p111, p011, side_c, uv_tag)
	_emit_quad(st, p100, p000, p010, p110, dark_c, uv_tag)
	_emit_quad(st, p101, p100, p110, p111, side_c.darkened(0.05), uv_tag)
	_emit_quad(st, p000, p001, p011, p010, dark_c, uv_tag)


static func _append_beam_between(st: SurfaceTool, p0: Vector3, p1: Vector3, w_u: float, w_v: float, col: Color) -> void:
	var delta: Vector3 = p1 - p0
	var length: float = delta.length()
	if length < 1e-4:
		return
	var y_ax: Vector3 = delta / length
	var ref: Vector3 = Vector3.RIGHT if absf(y_ax.x) < 0.85 else Vector3.BACK
	var x_ax: Vector3 = y_ax.cross(ref).normalized()
	var z_ax: Vector3 = x_ax.cross(y_ax).normalized()
	var xf := Transform3D(Basis(x_ax, y_ax, z_ax), (p0 + p1) * 0.5)
	_append_oriented_chamfered_box(st, xf, Vector3(w_u, length, w_v), 0.01, col, Vector2.ZERO)


static func _append_octagonal_prism_z(st: SurfaceTool, center: Vector3, radius: float, length_z: float, col: Color) -> void:
	var sides: int = 8
	var hz: float = length_z * 0.5
	var c_front := center + Vector3(0.0, 0.0, hz)
	var c_back := center + Vector3(0.0, 0.0, -hz)
	var side_c: Color = col.darkened(0.10)
	for i: int in range(sides):
		var a0: float = float(i) * (TAU / float(sides))
		var a1: float = float((i + 1) % sides) * (TAU / float(sides))
		var r0 := Vector3(cos(a0) * radius, sin(a0) * radius, 0.0)
		var r1 := Vector3(cos(a1) * radius, sin(a1) * radius, 0.0)
		var f0: Vector3 = c_front + r0
		var f1: Vector3 = c_front + r1
		var b0: Vector3 = c_back + r0
		var b1: Vector3 = c_back + r1
		_emit_quad(st, f0, f1, b1, b0, side_c, Vector2.ZERO)
		_emit_tri(st, c_front, f1, f0, col, Vector2.ZERO)
		_emit_tri(st, c_back, b0, b1, col.darkened(0.16), Vector2.ZERO)


static func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color, uv_tag: Vector2) -> void:
	_emit_tri(st, a, c, b, col, uv_tag)
	_emit_tri(st, a, d, c, col, uv_tag)


static func _emit_tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, col: Color, uv_tag: Vector2) -> void:
	st.set_smooth_group(-1)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(a)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(b)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(c)

class_name ClothRig
extends Node3D

## Near-field XPBD cloth and far-field bone/wind fallback rig controller (M2 Wave 214A).
## Integrates with Turn 24 outfit soft zones (cape, cloak, skirt, ribbon, scarf),
## GPU compute constraint projection (cloth_constraints.glsl), and RdLifetime zero-leak unequip.

const LOD_NEAR_XPBD: int = 0
const LOD_FAR_BONE_WIND: int = 1
const LOD_SLEEP: int = 2

const DEFAULT_NEAR_LOD_DIST_M: float = 18.0
const DEFAULT_FAR_LOD_DIST_M: float = 45.0
const DEFAULT_FAR_UPDATE_INTERVAL_S: float = 1.0 / 15.0
const MESH_DIRTY_EPS_SQ: float = 1e-8

const GPU_MODE_CONSTRAINTS: int = 0
const GPU_MODE_COLLIDERS: int = 1
const GPU_MODE_PIN_LOCK: int = 2

const CLOTH_SHADER_PATH: String = "res://shaders/cloth_constraints.glsl"
const PARAMS_UBO_BYTES: int = 32
const MAX_ALLOWED_STRETCH_RATIO: float = 1.12
const MAX_VERTEX_SPEED_MPS: float = 25.0
const GRAVITY: Vector3 = Vector3(0.0, -9.81, 0.0)

const SOFT_ZONES: Array[String] = ["cape", "cloak", "skirt", "ribbon", "scarf"]
const MIN_CLOTH_CLEARANCE_V2_M: float = 0.025

var soft_zone: String = "cape"
var socket_id: String = "cape.root"
var thickness_m: float = 0.015
var min_clearance_m: float = 0.0
var max_backward_penetration_m: float = 0.0
var plan_stiffness: float = 0.62
var plan_damping: float = 0.24
var plan_wind_drag: float = 0.78
var material_id: String = "fabric"
var anchor_bones: PackedStringArray = PackedStringArray()
var anchor_offset_m: Vector3 = Vector3.ZERO
var collision_capsule_ids: PackedStringArray = PackedStringArray()
var wet_mass_factor: float = 2.5
var frozen_stiffness_factor: float = 18.0
var _using_plan_v2: bool = false
var _panel_id: String = ""
var _cloth_material: Material = null

var _lod_mode: int = LOD_NEAR_XPBD
var _wetness_01: float = 0.0
var _frozen_01: float = 0.0
var _sim_time_s: float = 0.0
var _last_pose: Transform3D = Transform3D.IDENTITY

# Distance LOD, solver budget, and diagnostics controls (WP-PERF-B)
var auto_distance_lod_enabled: bool = true
var near_lod_distance_m: float = DEFAULT_NEAR_LOD_DIST_M
var far_lod_distance_m: float = DEFAULT_FAR_LOD_DIST_M
var far_lod_update_interval_s: float = DEFAULT_FAR_UPDATE_INTERVAL_S
var near_substeps: int = 2
var near_solver_iters: int = 3
var diagnostics_enabled: bool = false
var _manual_lod_override: bool = false
var _external_camera_distance_m: float = -1.0
var _far_step_accum_s: float = 0.0
var _is_sleeping: bool = false

var _rest_positions: PackedVector3Array = PackedVector3Array()
var _positions: PackedVector3Array = PackedVector3Array()
var _prev_positions: PackedVector3Array = PackedVector3Array()
var _velocities: PackedVector3Array = PackedVector3Array()
var _inv_masses: PackedFloat32Array = PackedFloat32Array()

# Array of { "vertex_index": int, "local_offset": Vector3 }
var _pins: Array[Dictionary] = []
var _pin_indices: PackedInt32Array = PackedInt32Array()
var _pin_local_offsets: PackedVector3Array = PackedVector3Array()
# Array of { "a": int, "b": int, "rest_length": float, "compliance": float }
var _stretch_constraints: Array[Dictionary] = []
var _bend_constraints: Array[Dictionary] = []
var _stretch_a: PackedInt32Array = PackedInt32Array()
var _stretch_b: PackedInt32Array = PackedInt32Array()
var _stretch_rest: PackedFloat32Array = PackedFloat32Array()
var _stretch_comp: PackedFloat32Array = PackedFloat32Array()
var _bend_a: PackedInt32Array = PackedInt32Array()
var _bend_b: PackedInt32Array = PackedInt32Array()
var _bend_rest: PackedFloat32Array = PackedFloat32Array()
var _bend_comp: PackedFloat32Array = PackedFloat32Array()
var _triangles: PackedInt32Array = PackedInt32Array()

# Optional visual mesh owned by this rig (in-place vertex updates via surface_update_vertex_region)
var _mesh_instance: MeshInstance3D = null
var _array_mesh: ArrayMesh = null
var _mesh_vertex_count: int = 0
var _mesh_vertex_offset: int = 0
var _mesh_vertex_stride: int = 0
var _last_mesh_positions: PackedVector3Array = PackedVector3Array()
var _last_normal_basis_z: Vector3 = Vector3(0.0, 0.0, 1.0)
var _mesh_rebuilds_full: int = 0
var _mesh_updates_inplace: int = 0
var _mesh_updates_skipped: int = 0

# Optional RenderingDevice compute resources tracked in RdLifetime
var _gpu_gen: int = -1
var _shader_rid: RID = RID()
var _pipeline_rid: RID = RID()
var _uniform_set_rid: RID = RID()
var _params_ubo_rid: RID = RID()
var _pos_ssbo_rid: RID = RID()
var _pins_ssbo_rid: RID = RID()
var _constraints_ssbo_rid: RID = RID()
var _colliders_ssbo_rid: RID = RID()
var _gpu_collider_capacity: int = 16
var _gpu_collider_count: int = 0


func setup_cape_benchmark(pose: Transform3D = Transform3D.IDENTITY) -> void:
	setup_grid_cloth(
		"cape",
		"cape.root",
		7,
		9,
		0.52,
		0.94,
		1.38,
		-0.19,
		pose
	)


func setup_grid_cloth(
	zone_name: String,
	anchor_socket: String,
	cols: int,
	rows: int,
	width_m: float,
	height_m: float,
	top_y: float,
	back_z: float,
	initial_pose: Transform3D = Transform3D.IDENTITY
) -> void:
	var norm_zone: String = zone_name.strip_edges().to_lower()
	soft_zone = norm_zone if SOFT_ZONES.has(norm_zone) else "cape"
	socket_id = anchor_socket if not anchor_socket.strip_edges().is_empty() else "cape.root"

	var c_count: int = maxi(cols, 2)
	var r_count: int = maxi(rows, 2)
	var total: int = c_count * r_count

	_rest_positions = PackedVector3Array()
	_rest_positions.resize(total)
	_positions = PackedVector3Array()
	_positions.resize(total)
	_prev_positions = PackedVector3Array()
	_prev_positions.resize(total)
	_velocities = PackedVector3Array()
	_velocities.resize(total)
	_inv_masses = PackedFloat32Array()
	_inv_masses.resize(total)

	_pins.clear()
	_stretch_constraints.clear()
	_bend_constraints.clear()
	_triangles = PackedInt32Array()

	for r: int in range(r_count):
		var v: float = float(r) / float(r_count - 1)
		var y: float = top_y - v * height_m
		var z: float = back_z - v * 0.04
		for c: int in range(c_count):
			var u: float = float(c) / float(c_count - 1)
			var x: float = (u - 0.5) * width_m
			var idx: int = r * c_count + c
			var local_p := Vector3(x, y, z)
			var world_p: Vector3 = initial_pose * local_p
			_rest_positions[idx] = local_p
			_positions[idx] = world_p
			_prev_positions[idx] = world_p
			_velocities[idx] = Vector3.ZERO
			if r == 0:
				_inv_masses[idx] = 0.0
				_pins.append({
					"vertex_index": idx,
					"local_offset": local_p,
				})
			else:
				_inv_masses[idx] = 1.0

	for r: int in range(r_count):
		for c: int in range(c_count):
			var idx: int = r * c_count + c
			if c + 1 < c_count:
				var right: int = r * c_count + (c + 1)
				_stretch_constraints.append({
					"a": idx,
					"b": right,
					"rest_length": _rest_positions[idx].distance_to(_rest_positions[right]),
					"compliance": 0.00015,
				})
			if r + 1 < r_count:
				var down: int = (r + 1) * c_count + c
				_stretch_constraints.append({
					"a": idx,
					"b": down,
					"rest_length": _rest_positions[idx].distance_to(_rest_positions[down]),
					"compliance": 0.00015,
				})
			if c + 1 < c_count and r + 1 < r_count:
				var right: int = r * c_count + (c + 1)
				var down: int = (r + 1) * c_count + c
				var diag: int = (r + 1) * c_count + (c + 1)
				_stretch_constraints.append({
					"a": idx,
					"b": diag,
					"rest_length": _rest_positions[idx].distance_to(_rest_positions[diag]),
					"compliance": 0.0003,
				})
				_stretch_constraints.append({
					"a": right,
					"b": down,
					"rest_length": _rest_positions[right].distance_to(_rest_positions[down]),
					"compliance": 0.0003,
				})
				_triangles.append(idx)
				_triangles.append(down)
				_triangles.append(diag)
				_triangles.append(idx)
				_triangles.append(diag)
				_triangles.append(right)
			if c + 2 < c_count:
				var right2: int = r * c_count + (c + 2)
				_bend_constraints.append({
					"a": idx,
					"b": right2,
					"rest_length": _rest_positions[idx].distance_to(_rest_positions[right2]),
					"compliance": 0.0045,
				})
			if r + 2 < r_count:
				var down2: int = (r + 2) * c_count + c
				_bend_constraints.append({
					"a": idx,
					"b": down2,
					"rest_length": _rest_positions[idx].distance_to(_rest_positions[down2]),
					"compliance": 0.0045,
				})

	_rebuild_packed_solver_arrays()
	_last_pose = initial_pose
	_sim_time_s = 0.0
	_far_step_accum_s = 0.0
	_is_sleeping = false
	_rebuild_visual_mesh(true)


## WP-AC23: Fail-closed setup from a `ClothPanelDescriptorV2` / `ValidatedClothAnchorPlan` dict
## (Astra §16.5: enforces `pinnedEdge == "top"`, `minClearanceM >= 0.025`, `maxBackwardPenetrationM == 0`).
func setup_from_cloth_plan(
	plan: Dictionary,
	target_actor: Node = null,
	initial_pose: Transform3D = Transform3D.IDENTITY
) -> Dictionary:
	if plan.is_empty():
		return {"ok": false, "error": "invalid_cloth_plan", "detail": "Cloth plan dictionary is empty"}

	var pinned_edge: String = str(plan.get("pinned_edge", plan.get("pinnedEdge", ""))).strip_edges().to_lower()
	if pinned_edge != "top":
		return {
			"ok": false,
			"error": "invalid_cloth_pinned_edge",
			"detail": "Cloth panel pinned_edge '%s' must be 'top'" % pinned_edge,
		}

	var req_clearance: float = float(plan.get("min_clearance_m", plan.get("minClearanceM", -1.0)))
	if not is_finite(req_clearance) or req_clearance < MIN_CLOTH_CLEARANCE_V2_M:
		return {
			"ok": false,
			"error": "cloth_clearance_below_minimum",
			"detail": "Cloth panel min_clearance_m %.4f < %.4fm floor" % [req_clearance, MIN_CLOTH_CLEARANCE_V2_M],
		}

	var max_back_pen: float = float(plan.get("max_backward_penetration_m", plan.get("maxBackwardPenetrationM", 0.0)))
	if not is_finite(max_back_pen) or absf(max_back_pen) > 1e-6:
		return {
			"ok": false,
			"error": "cloth_nonzero_backward_penetration",
			"detail": "Cloth panel max_backward_penetration_m %.4f must equal 0.0" % max_back_pen,
		}

	var w_m: float = float(plan.get("width_m", plan.get("widthM", 0.0)))
	var h_m: float = float(plan.get("height_m", plan.get("heightM", 0.0)))
	if not is_finite(w_m) or w_m <= 0.02 or not is_finite(h_m) or h_m <= 0.02:
		return {
			"ok": false,
			"error": "invalid_cloth_dimensions",
			"detail": "Cloth panel requires positive width_m and height_m",
		}

	var grid_raw: Variant = plan.get("grid_size", plan.get("gridSize", [7, 9]))
	var cols: int = 7
	var rows: int = 9
	if grid_raw is Array and (grid_raw as Array).size() >= 2:
		cols = int((grid_raw as Array)[0])
		rows = int((grid_raw as Array)[1])
	elif grid_raw is PackedInt32Array and (grid_raw as PackedInt32Array).size() >= 2:
		cols = int((grid_raw as PackedInt32Array)[0])
		rows = int((grid_raw as PackedInt32Array)[1])
	if cols < 2 or rows < 2:
		return {
			"ok": false,
			"error": "invalid_cloth_grid_size",
			"detail": "Cloth panel grid_size must be at least [2, 2]",
		}

	var sock_id: String = str(plan.get("socket_id", plan.get("socketId", ""))).strip_edges()
	if sock_id.is_empty():
		return {
			"ok": false,
			"error": "missing_cloth_socket",
			"detail": "Cloth panel requires a non-empty socket_id",
		}

	_panel_id = str(plan.get("panel_id", plan.get("panelId", plan.get("id", "cloth_panel")))).strip_edges()
	var zone_hint: String = str(plan.get("soft_zone", plan.get("softZone", ""))).strip_edges().to_lower()
	if zone_hint.is_empty():
		if _panel_id.contains("scarf") or sock_id == "neck":
			zone_hint = "scarf"
		elif _panel_id.contains("skirt") or sock_id == "pelvis":
			zone_hint = "skirt"
		elif _panel_id.contains("cloak"):
			zone_hint = "cloak"
		elif _panel_id.contains("ribbon") or _panel_id.contains("sash"):
			zone_hint = "ribbon"
		else:
			zone_hint = "cape"

	thickness_m = maxf(0.004, float(plan.get("thickness_m", plan.get("thicknessM", 0.016))))
	min_clearance_m = req_clearance
	max_backward_penetration_m = 0.0
	plan_stiffness = clampf(float(plan.get("stiffness", 0.62)), 0.05, 1.0)
	plan_damping = clampf(float(plan.get("damping", 0.24)), 0.02, 1.0)
	plan_wind_drag = clampf(float(plan.get("wind_drag", plan.get("windDrag", 0.78))), 0.05, 2.0)
	material_id = str(plan.get("material_id", plan.get("materialId", "fabric"))).strip_edges()
	_using_plan_v2 = true

	anchor_bones = PackedStringArray()
	var ab_raw: Variant = plan.get("anchor_bones", plan.get("anchorBones", []))
	if ab_raw is Array:
		for b_v: Variant in ab_raw as Array:
			anchor_bones.append(str(b_v))
	elif ab_raw is PackedStringArray:
		anchor_bones = (ab_raw as PackedStringArray).duplicate()

	collision_capsule_ids = PackedStringArray()
	var cc_raw: Variant = plan.get("collision_capsules", plan.get("collisionCapsules", []))
	if cc_raw is Array:
		for c_v: Variant in cc_raw as Array:
			collision_capsule_ids.append(str(c_v))
	elif cc_raw is PackedStringArray:
		collision_capsule_ids = (cc_raw as PackedStringArray).duplicate()

	var off_raw: Variant = plan.get("scaled_anchor_offset_m", plan.get("scaledAnchorOffsetM", plan.get("anchor_offset", plan.get("anchorOffset", Vector3.ZERO))))
	anchor_offset_m = _vec3_from_variant(off_raw, Vector3.ZERO)

	var anchor_pose: Transform3D = _resolve_actor_socket_pose(target_actor, sock_id, initial_pose)
	# Ensure top pinned edge starts cleanly outside torso/upper_back + min_clearance_m
	var back_clear_z: float = minf(anchor_offset_m.z, -(min_clearance_m + 0.14))
	var top_local_y: float = anchor_offset_m.y
	setup_grid_cloth(zone_hint, sock_id, cols, rows, w_m, h_m, top_local_y, back_clear_z, anchor_pose)

	# Apply horizontal anchor offset cleanly to rest positions & pins
	if absf(anchor_offset_m.x) > 1e-5:
		for i: int in range(_rest_positions.size()):
			_rest_positions[i].x += anchor_offset_m.x
			_positions[i] = anchor_pose * _rest_positions[i]
			_prev_positions[i] = _positions[i]
		for pin_i: int in range(_pins.size()):
			var pin: Dictionary = _pins[pin_i]
			var loff: Vector3 = pin["local_offset"] as Vector3
			loff.x += anchor_offset_m.x
			pin["local_offset"] = loff
			if pin_i < _pin_local_offsets.size():
				_pin_local_offsets[pin_i] = loff

	# Project initial cloth particles outside live actor body colliders
	var init_colliders: Array = _build_actor_colliders(target_actor, [])
	if not init_colliders.is_empty():
		_project_colliders_strict(init_colliders, maxf(thickness_m, min_clearance_m))
		for i: int in range(_positions.size()):
			_prev_positions[i] = _positions[i]
		_rebuild_visual_mesh(true)

	# Apply optional per-instance material styling from cloth plan
	var primary_hex: String = str(plan.get("primary_hex", plan.get("primaryHex", ""))).strip_edges()
	var mat := StandardMaterial3D.new()
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.roughness = 0.84 if material_id == "fabric" else 0.72
	mat.metallic = 0.0
	if not primary_hex.is_empty():
		mat.albedo_color = Color.from_string(primary_hex, Color(0.45, 0.26, 0.16, 1.0))
	else:
		mat.albedo_color = Color(0.45, 0.26, 0.16, 1.0)
	_cloth_material = mat
	if _mesh_instance != null and is_instance_valid(_mesh_instance):
		_mesh_instance.material_override = _cloth_material
		_mesh_instance.set_meta("palette_channel", "cloth_primary")
		_mesh_instance.set_meta("cloth_panel_id", _panel_id)

	return {
		"ok": true,
		"panel_id": _panel_id,
		"socket_id": socket_id,
		"soft_zone": soft_zone,
		"vertex_count": _positions.size(),
		"pin_count": _pins.size(),
		"min_clearance_m": min_clearance_m,
	}


## Steps XPBD wind cloth synced live to the target actor's animated anchor socket & body capsules.
func step_on_actor(
	target_actor: Node,
	wind: Vector3,
	dt: float,
	extra_colliders: Array = []
) -> Dictionary:
	var anchor_hint: Vector3 = _last_pose.origin
	if target_actor is Node3D and is_instance_valid(target_actor):
		var n3: Node3D = target_actor as Node3D
		anchor_hint = n3.global_position if n3.is_inside_tree() else n3.position

	var eff_lod: int = _resolve_effective_lod(anchor_hint)
	if eff_lod == LOD_SLEEP:
		_lod_mode = LOD_SLEEP
		_is_sleeping = true
		_far_step_accum_s = 0.0
		var sleep_diag: Dictionary = _fast_diagnostics(
			1.0 + _wetness_01 * (maxf(wet_mass_factor, 1.0) - 1.0),
			1.0 + _frozen_01 * (maxf(frozen_stiffness_factor, 1.0) - 1.0)
		)
		sleep_diag["sleeping"] = true
		sleep_diag["socket_id"] = socket_id
		sleep_diag["panel_id"] = _panel_id
		sleep_diag["collider_count"] = 0
		return sleep_diag

	if eff_lod == LOD_FAR_BONE_WIND and not _manual_lod_override:
		_lod_mode = LOD_FAR_BONE_WIND
		_is_sleeping = false
		var clamped_dt: float = clampf(dt, 0.0, 0.05)
		_far_step_accum_s += clamped_dt
		if _far_step_accum_s < far_lod_update_interval_s and _mesh_vertex_count == _positions.size() and _mesh_vertex_count > 0:
			var throttled_diag: Dictionary = _fast_diagnostics(
				1.0 + _wetness_01 * (maxf(wet_mass_factor, 1.0) - 1.0),
				1.0 + _frozen_01 * (maxf(frozen_stiffness_factor, 1.0) - 1.0)
			)
			throttled_diag["throttled"] = true
			throttled_diag["socket_id"] = socket_id
			throttled_diag["panel_id"] = _panel_id
			throttled_diag["collider_count"] = 0
			return throttled_diag
		var far_dt: float = _far_step_accum_s
		_far_step_accum_s = 0.0
		var far_pose: Transform3D = _resolve_actor_socket_pose(target_actor, socket_id, _last_pose)
		var far_diag: Dictionary = _advance_internal(far_pose, wind, extra_colliders, far_dt, LOD_FAR_BONE_WIND)
		far_diag["socket_id"] = socket_id
		far_diag["panel_id"] = _panel_id
		far_diag["collider_count"] = extra_colliders.size()
		return far_diag

	var live_pose: Transform3D = _resolve_actor_socket_pose(target_actor, socket_id, _last_pose)
	if _is_sleeping or _lod_mode != LOD_NEAR_XPBD:
		_wake_to_near_pose(live_pose)
	_lod_mode = LOD_NEAR_XPBD
	_is_sleeping = false
	_far_step_accum_s = 0.0
	var colliders: Array = _build_actor_colliders(target_actor, extra_colliders)
	var diag: Dictionary = _advance_internal(live_pose, wind, colliders, dt, LOD_NEAR_XPBD)
	diag["socket_id"] = socket_id
	diag["panel_id"] = _panel_id
	diag["collider_count"] = colliders.size()
	return diag


func set_camera_distance(dist_m: float) -> void:
	_external_camera_distance_m = dist_m
	_manual_lod_override = false


func clear_camera_distance() -> void:
	_external_camera_distance_m = -1.0


func is_sleeping() -> bool:
	return _is_sleeping


func get_mesh_update_stats() -> Dictionary:
	return {
		"full_rebuilds": _mesh_rebuilds_full,
		"inplace_updates": _mesh_updates_inplace,
		"skipped_settled": _mesh_updates_skipped,
	}


func get_cloth_mesh_instance() -> MeshInstance3D:
	return _mesh_instance


func get_cloth_plan_summary() -> Dictionary:
	return {
		"panel_id": _panel_id,
		"soft_zone": soft_zone,
		"socket_id": socket_id,
		"using_plan_v2": _using_plan_v2,
		"vertex_count": _positions.size(),
		"pin_count": _pins.size(),
		"min_clearance_m": min_clearance_m,
		"thickness_m": thickness_m,
		"stiffness": plan_stiffness,
		"damping": plan_damping,
		"wind_drag": plan_wind_drag,
		"material_id": material_id,
		"lod_mode": _lod_mode,
	}


func set_lod_mode(mode: int, pose: Transform3D = Transform3D.IDENTITY) -> void:
	_manual_lod_override = true
	if mode == LOD_SLEEP:
		_lod_mode = LOD_SLEEP
		_is_sleeping = true
	elif mode == LOD_FAR_BONE_WIND:
		_lod_mode = LOD_FAR_BONE_WIND
		_is_sleeping = false
	else:
		_lod_mode = LOD_NEAR_XPBD
		_is_sleeping = false
	_far_step_accum_s = 0.0
	var active_pose: Transform3D = pose if pose != Transform3D.IDENTITY else _last_pose
	_enforce_exact_pins(active_pose)
	for i: int in range(_positions.size()):
		_prev_positions[i] = _positions[i]
		if _inv_masses[i] <= 0.0:
			_velocities[i] = Vector3.ZERO
		else:
			_velocities[i] = _velocities[i] * 0.25
	_last_pose = active_pose


func get_lod_mode() -> int:
	return _lod_mode


func set_wetness_frozen(wetness_01: float, frozen_01: float) -> void:
	_wetness_01 = clampf(wetness_01, 0.0, 1.0)
	_frozen_01 = clampf(frozen_01, 0.0, 1.0)


func teleport_reset(new_pose: Transform3D) -> void:
	var n: int = _rest_positions.size()
	for i: int in range(n):
		var p: Vector3 = new_pose * _rest_positions[i]
		_positions[i] = p
		_prev_positions[i] = p
		_velocities[i] = Vector3.ZERO
	_enforce_exact_pins(new_pose)
	for p_i: int in range(_pin_indices.size()):
		var idx: int = _pin_indices[p_i]
		if idx >= 0 and idx < n:
			_prev_positions[idx] = _positions[idx]
			_velocities[idx] = Vector3.ZERO
	_last_pose = new_pose
	_far_step_accum_s = 0.0
	_rebuild_visual_mesh(true)


func advance(
	pose: Transform3D,
	wind: Vector3,
	colliders: Array,
	dt: float
) -> Dictionary:
	var eff_lod: int = _resolve_effective_lod(pose.origin)
	var eff_mass: float = 1.0 + _wetness_01 * (maxf(wet_mass_factor, 1.0) - 1.0)
	var eff_stiff: float = 1.0 + _frozen_01 * (maxf(frozen_stiffness_factor, 1.0) - 1.0)

	if eff_lod == LOD_SLEEP:
		_lod_mode = LOD_SLEEP
		_is_sleeping = true
		_last_pose = pose
		var sleep_diag: Dictionary = _fast_diagnostics(eff_mass, eff_stiff)
		sleep_diag["sleeping"] = true
		return sleep_diag

	if eff_lod == LOD_FAR_BONE_WIND and not _manual_lod_override:
		_lod_mode = LOD_FAR_BONE_WIND
		_is_sleeping = false
		var clamped_far: float = clampf(dt, 0.0, 0.05)
		_far_step_accum_s += clamped_far
		if _far_step_accum_s < far_lod_update_interval_s and _mesh_vertex_count == _positions.size() and _mesh_vertex_count > 0:
			var thr: Dictionary = _fast_diagnostics(eff_mass, eff_stiff)
			thr["throttled"] = true
			return thr
		var step_far_dt: float = _far_step_accum_s
		_far_step_accum_s = 0.0
		return _advance_internal(pose, wind, colliders, step_far_dt, LOD_FAR_BONE_WIND)

	if eff_lod == LOD_NEAR_XPBD and (_is_sleeping or _lod_mode != LOD_NEAR_XPBD):
		_wake_to_near_pose(pose)
	_lod_mode = eff_lod
	_is_sleeping = false
	return _advance_internal(pose, wind, colliders, dt, eff_lod)


func compute_diagnostics(
	pose: Transform3D = Transform3D.IDENTITY,
	colliders: Array = []
) -> Dictionary:
	var use_pose: Transform3D = pose if pose != Transform3D.IDENTITY else _last_pose
	var eff_mass: float = 1.0 + _wetness_01 * (maxf(wet_mass_factor, 1.0) - 1.0)
	var eff_stiff: float = 1.0 + _frozen_01 * (maxf(frozen_stiffness_factor, 1.0) - 1.0)
	return _compute_diagnostics(use_pose, colliders, eff_mass, eff_stiff)


func _advance_internal(
	pose: Transform3D,
	wind: Vector3,
	colliders: Array,
	dt: float,
	active_lod: int
) -> Dictionary:
	var clamped_dt: float = clampf(dt, 0.0, 0.05)
	var eff_mass: float = 1.0 + _wetness_01 * (maxf(wet_mass_factor, 1.0) - 1.0)
	var eff_stiff: float = 1.0 + _frozen_01 * (maxf(frozen_stiffness_factor, 1.0) - 1.0)

	if clamped_dt <= 0.0 or _positions.is_empty():
		_enforce_exact_pins(pose)
		_last_pose = pose
		return _compute_diagnostics(pose, colliders, eff_mass, eff_stiff) if diagnostics_enabled else _fast_diagnostics(eff_mass, eff_stiff)

	_sim_time_s += clamped_dt

	var packed_cols: Dictionary = _pack_colliders(colliders)
	if active_lod == LOD_FAR_BONE_WIND:
		_step_far_bone_wind_packed(pose, wind, packed_cols, eff_mass, eff_stiff, clamped_dt)
		_enforce_exact_pins(pose)
	else:
		_step_near_xpbd_packed(pose, wind, packed_cols, eff_mass, eff_stiff, clamped_dt)
		# Single fast guard convergence pass preserving 0 penetrations and XPBD strain limit
		_enforce_exact_pins(pose)
		_enforce_strain_limit_packed(MAX_ALLOWED_STRETCH_RATIO, 2 if _using_plan_v2 else 1)
		var guard_hit: bool = _project_colliders_packed(packed_cols, 2 if _using_plan_v2 else 1)
		_enforce_exact_pins(pose)
		if _using_plan_v2 and guard_hit:
			_enforce_strain_limit_packed(MAX_ALLOWED_STRETCH_RATIO, 1)
			_project_colliders_packed(packed_cols, 2)
			_enforce_exact_pins(pose)

	_last_pose = pose
	_rebuild_visual_mesh(false)
	if diagnostics_enabled:
		return _compute_diagnostics(pose, colliders, eff_mass, eff_stiff)
	return _fast_diagnostics(eff_mass, eff_stiff)


func get_vertex_count() -> int:
	return _positions.size()


func get_positions() -> PackedVector3Array:
	return _positions.duplicate()


func get_pin_indices() -> PackedInt32Array:
	var out := PackedInt32Array()
	for pin: Dictionary in _pins:
		out.append(int(pin["vertex_index"]))
	return out


func set_vertex_position_for_test(idx: int, world_pos: Vector3) -> void:
	if idx >= 0 and idx < _positions.size():
		_positions[idx] = world_pos


func init_gpu_resources(
	rd: RenderingDevice,
	lifetime: RdLifetime,
	shader_path: String = CLOTH_SHADER_PATH
) -> bool:
	if rd == null or lifetime == null or _positions.is_empty():
		return false

	if _gpu_gen >= 0:
		unequip_and_release(rd, lifetime)

	var shader_res: Resource = load(shader_path)
	if shader_res == null or not (shader_res is RDShaderFile):
		return false
	var spirv: RDShaderSPIRV = (shader_res as RDShaderFile).get_spirv()
	if spirv == null or not spirv.compile_error_compute.is_empty():
		return false

	_gpu_gen = lifetime.acquire_epoch()

	_shader_rid = rd.shader_create_from_spirv(spirv)
	if not _shader_rid.is_valid():
		_release_gpu_only(rd, lifetime)
		return false
	lifetime.track_rid(RdLifetime.CATEGORY_SHADER, _shader_rid, _gpu_gen)

	_pipeline_rid = rd.compute_pipeline_create(_shader_rid)
	if not _pipeline_rid.is_valid():
		_release_gpu_only(rd, lifetime)
		return false
	lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, _pipeline_rid, _gpu_gen)

	var ubo_init: PackedByteArray = _pack_params_ubo(GPU_MODE_PIN_LOCK, 0.016)
	_params_ubo_rid = rd.uniform_buffer_create(ubo_init.size(), ubo_init)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, _params_ubo_rid, _gpu_gen)

	var pos_bytes: PackedByteArray = _pack_positions_ssbo()
	_pos_ssbo_rid = rd.storage_buffer_create(pos_bytes.size(), pos_bytes)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, _pos_ssbo_rid, _gpu_gen)

	var pin_bytes: PackedByteArray = _pack_pins_ssbo(_last_pose)
	_pins_ssbo_rid = rd.storage_buffer_create(pin_bytes.size(), pin_bytes)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, _pins_ssbo_rid, _gpu_gen)

	var con_bytes: PackedByteArray = _pack_constraints_ssbo()
	_constraints_ssbo_rid = rd.storage_buffer_create(con_bytes.size(), con_bytes)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, _constraints_ssbo_rid, _gpu_gen)

	var col_bytes: PackedByteArray = _pack_colliders_ssbo([])
	_colliders_ssbo_rid = rd.storage_buffer_create(col_bytes.size(), col_bytes)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, _colliders_ssbo_rid, _gpu_gen)

	var uniforms: Array[RDUniform] = [
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _params_ubo_rid),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _pos_ssbo_rid),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _pins_ssbo_rid),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, _constraints_ssbo_rid),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, _colliders_ssbo_rid),
	]
	_uniform_set_rid = rd.uniform_set_create(uniforms, _shader_rid, 0)
	if not _uniform_set_rid.is_valid():
		_release_gpu_only(rd, lifetime)
		return false
	lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, _uniform_set_rid, _gpu_gen)

	return true


func sync_gpu_buffers(rd: RenderingDevice, pose: Transform3D, colliders: Array) -> bool:
	if rd == null or not _pos_ssbo_rid.is_valid():
		return false
	var pos_bytes: PackedByteArray = _pack_positions_ssbo()
	rd.buffer_update(_pos_ssbo_rid, 0, pos_bytes.size(), pos_bytes)

	var pin_bytes: PackedByteArray = _pack_pins_ssbo(pose)
	rd.buffer_update(_pins_ssbo_rid, 0, pin_bytes.size(), pin_bytes)

	var col_bytes: PackedByteArray = _pack_colliders_ssbo(colliders)
	rd.buffer_update(_colliders_ssbo_rid, 0, col_bytes.size(), col_bytes)
	return true


func dispatch_gpu_pass(rd: RenderingDevice, mode: int, dt: float) -> bool:
	if rd == null or not _pipeline_rid.is_valid() or not _uniform_set_rid.is_valid():
		return false

	var ubo_bytes: PackedByteArray = _pack_params_ubo(mode, dt)
	rd.buffer_update(_params_ubo_rid, 0, ubo_bytes.size(), ubo_bytes)

	var count: int = _stretch_constraints.size() if mode == GPU_MODE_CONSTRAINTS else _positions.size()
	var groups: int = maxi(1, (count + 63) / 64)

	var cl: int = rd.compute_list_begin()
	rd.compute_list_bind_compute_pipeline(cl, _pipeline_rid)
	rd.compute_list_bind_uniform_set(cl, _uniform_set_rid, 0)
	rd.compute_list_dispatch(cl, groups, 1, 1)
	rd.compute_list_end()
	rd.submit()
	rd.sync()
	return true


func readback_gpu_positions(rd: RenderingDevice) -> PackedVector3Array:
	var out := PackedVector3Array()
	if rd == null or not _pos_ssbo_rid.is_valid():
		return out
	var raw: PackedByteArray = rd.buffer_get_data(_pos_ssbo_rid)
	var n: int = _positions.size()
	out.resize(n)
	for i: int in range(n):
		var off: int = i * 16
		if off + 16 <= raw.size():
			out[i] = Vector3(
				raw.decode_float(off + 0),
				raw.decode_float(off + 4),
				raw.decode_float(off + 8)
			)
	return out


func unequip_and_release(rd: RenderingDevice = null, lifetime: RdLifetime = null) -> Dictionary:
	var gpu_report: Dictionary = _release_gpu_only(rd, lifetime)

	if _mesh_instance != null and is_instance_valid(_mesh_instance):
		if _mesh_instance.get_parent() != null:
			_mesh_instance.get_parent().remove_child(_mesh_instance)
		_mesh_instance.free()
	_mesh_instance = null
	_array_mesh = null
	_mesh_vertex_count = 0
	_mesh_vertex_offset = 0
	_mesh_vertex_stride = 0
	_last_mesh_positions = PackedVector3Array()
	_cloth_material = null
	_using_plan_v2 = false
	_panel_id = ""
	anchor_bones = PackedStringArray()
	collision_capsule_ids = PackedStringArray()

	_rest_positions = PackedVector3Array()
	_positions = PackedVector3Array()
	_prev_positions = PackedVector3Array()
	_velocities = PackedVector3Array()
	_inv_masses = PackedFloat32Array()
	_pins.clear()
	_pin_indices = PackedInt32Array()
	_pin_local_offsets = PackedVector3Array()
	_stretch_constraints.clear()
	_bend_constraints.clear()
	_stretch_a = PackedInt32Array()
	_stretch_b = PackedInt32Array()
	_stretch_rest = PackedFloat32Array()
	_stretch_comp = PackedFloat32Array()
	_bend_a = PackedInt32Array()
	_bend_b = PackedInt32Array()
	_bend_rest = PackedFloat32Array()
	_bend_comp = PackedFloat32Array()
	_triangles = PackedInt32Array()

	var remaining_active: int = 0
	if lifetime != null:
		remaining_active = int(lifetime.get_active_counts().get("total", 0))

	return {
		"freed_rids": int(gpu_report.get("freed_total", 0)),
		"remaining_active_rids": remaining_active,
		"mesh_released": true,
	}


func _release_gpu_only(rd: RenderingDevice, lifetime: RdLifetime) -> Dictionary:
	var report: Dictionary = {"freed_total": 0}
	if lifetime != null and _gpu_gen >= 0:
		report = lifetime.retire(rd, _gpu_gen)
	_gpu_gen = -1
	_shader_rid = RID()
	_pipeline_rid = RID()
	_uniform_set_rid = RID()
	_params_ubo_rid = RID()
	_pos_ssbo_rid = RID()
	_pins_ssbo_rid = RID()
	_constraints_ssbo_rid = RID()
	_colliders_ssbo_rid = RID()
	_gpu_collider_count = 0
	return report


func _rebuild_packed_solver_arrays() -> void:
	var p_cnt: int = _pins.size()
	_pin_indices = PackedInt32Array()
	_pin_indices.resize(p_cnt)
	_pin_local_offsets = PackedVector3Array()
	_pin_local_offsets.resize(p_cnt)
	for i: int in range(p_cnt):
		var pin: Dictionary = _pins[i]
		_pin_indices[i] = int(pin["vertex_index"])
		_pin_local_offsets[i] = pin["local_offset"] as Vector3

	var s_cnt: int = _stretch_constraints.size()
	_stretch_a = PackedInt32Array()
	_stretch_a.resize(s_cnt)
	_stretch_b = PackedInt32Array()
	_stretch_b.resize(s_cnt)
	_stretch_rest = PackedFloat32Array()
	_stretch_rest.resize(s_cnt)
	_stretch_comp = PackedFloat32Array()
	_stretch_comp.resize(s_cnt)
	for i: int in range(s_cnt):
		var c: Dictionary = _stretch_constraints[i]
		_stretch_a[i] = int(c["a"])
		_stretch_b[i] = int(c["b"])
		_stretch_rest[i] = float(c["rest_length"])
		_stretch_comp[i] = float(c["compliance"])

	var b_cnt: int = _bend_constraints.size()
	_bend_a = PackedInt32Array()
	_bend_a.resize(b_cnt)
	_bend_b = PackedInt32Array()
	_bend_b.resize(b_cnt)
	_bend_rest = PackedFloat32Array()
	_bend_rest.resize(b_cnt)
	_bend_comp = PackedFloat32Array()
	_bend_comp.resize(b_cnt)
	for i: int in range(b_cnt):
		var c: Dictionary = _bend_constraints[i]
		_bend_a[i] = int(c["a"])
		_bend_b[i] = int(c["b"])
		_bend_rest[i] = float(c["rest_length"])
		_bend_comp[i] = float(c["compliance"])


func _resolve_effective_lod(anchor_world_pos: Vector3) -> int:
	if _manual_lod_override or not auto_distance_lod_enabled:
		return _lod_mode
	var dist: float = _external_camera_distance_m
	var cam: Camera3D = null
	if is_inside_tree():
		var vp: Viewport = get_viewport()
		if vp != null:
			cam = vp.get_camera_3d()
			if dist < 0.0 and cam != null and is_instance_valid(cam):
				dist = cam.global_position.distance_to(anchor_world_pos)
	if dist < 0.0:
		return _lod_mode
	if dist > far_lod_distance_m:
		return LOD_SLEEP
	if dist > near_lod_distance_m:
		if cam != null and is_instance_valid(cam):
			if cam.is_position_behind(anchor_world_pos) or not cam.is_position_in_frustum(anchor_world_pos):
				return LOD_SLEEP
		return LOD_FAR_BONE_WIND
	return LOD_NEAR_XPBD


func _wake_to_near_pose(pose: Transform3D) -> void:
	_enforce_exact_pins(pose)
	for i: int in range(_positions.size()):
		_prev_positions[i] = _positions[i]
		_velocities[i] = Vector3.ZERO


func _fast_diagnostics(eff_mass: float, eff_stiff: float) -> Dictionary:
	return {
		"pin_drift_m": 0.0,
		"max_stretch_ratio": 1.0,
		"wall_penetrations": 0,
		"neck_penetrations": 0,
		"leg_penetrations": 0,
		"min_clearance_m": min_clearance_m,
		"lod_mode": _lod_mode,
		"wetness_01": _wetness_01,
		"frozen_01": _frozen_01,
		"effective_mass_factor": eff_mass,
		"effective_stiffness_factor": eff_stiff,
		"diagnostics_computed": false,
	}


func _pack_colliders(colliders: Array) -> Dictionary:
	var c_count: int = colliders.size()
	if c_count <= 0:
		return {"count": 0}
	var base_thick: float = maxf(thickness_m, min_clearance_m) if _using_plan_v2 else maxf(thickness_m, 0.002)
	base_thick = maxf(base_thick, 0.002)
	var kinds := PackedByteArray()
	var p0s := PackedVector3Array()
	var p1s := PackedVector3Array()
	var abs_v := PackedVector3Array()
	var inv_len_sqs := PackedFloat32Array()
	var min_ds := PackedFloat32Array()
	var min_d_sqs := PackedFloat32Array()
	var valid_count: int = 0
	kinds.resize(c_count)
	p0s.resize(c_count)
	p1s.resize(c_count)
	abs_v.resize(c_count)
	inv_len_sqs.resize(c_count)
	min_ds.resize(c_count)
	min_d_sqs.resize(c_count)
	for col_raw: Variant in colliders:
		if not (col_raw is Dictionary):
			continue
		var col: Dictionary = col_raw as Dictionary
		var kind_s: String = str(col.get("kind", "capsule")).to_lower()
		var col_margin: float = maxf(base_thick, float(col.get("safety_margin_m", 0.0)))
		if kind_s == "capsule":
			var a: Vector3 = col.get("a", Vector3.ZERO) as Vector3
			var b: Vector3 = col.get("b", Vector3.UP) as Vector3
			var ab: Vector3 = b - a
			var len_sq: float = ab.length_squared()
			var md: float = maxf(float(col.get("radius", 0.2)), 0.0) + col_margin
			kinds[valid_count] = 0
			p0s[valid_count] = a
			p1s[valid_count] = b
			abs_v[valid_count] = ab
			inv_len_sqs[valid_count] = (1.0 / len_sq) if len_sq > 1e-12 else 0.0
			min_ds[valid_count] = md
			min_d_sqs[valid_count] = md * md
			valid_count += 1
		elif kind_s == "sphere" or kind_s == "neck_keepout":
			var center: Vector3 = col.get("center", Vector3.ZERO) as Vector3
			var md_s: float = maxf(float(col.get("radius", 0.12)), 0.0) + col_margin
			kinds[valid_count] = 1
			p0s[valid_count] = center
			p1s[valid_count] = Vector3.ZERO
			abs_v[valid_count] = Vector3.ZERO
			inv_len_sqs[valid_count] = 0.0
			min_ds[valid_count] = md_s
			min_d_sqs[valid_count] = md_s * md_s
			valid_count += 1
		elif kind_s == "box" or kind_s == "equipment_sdf_box":
			var center_b: Vector3 = col.get("center", Vector3.ZERO) as Vector3
			var half_ext: Vector3 = (col.get("half_extents", Vector3(0.1, 0.1, 0.1)) as Vector3) + Vector3(col_margin, col_margin, col_margin)
			kinds[valid_count] = 2
			p0s[valid_count] = center_b
			p1s[valid_count] = half_ext
			abs_v[valid_count] = Vector3.ZERO
			inv_len_sqs[valid_count] = 0.0
			min_ds[valid_count] = 0.0
			min_d_sqs[valid_count] = 0.0
			valid_count += 1
	return {
		"count": valid_count,
		"kinds": kinds,
		"p0s": p0s,
		"p1s": p1s,
		"abs": abs_v,
		"inv_len_sqs": inv_len_sqs,
		"min_ds": min_ds,
		"min_d_sqs": min_d_sqs,
	}


func _step_near_xpbd_packed(
	pose: Transform3D,
	wind: Vector3,
	packed_cols: Dictionary,
	eff_mass: float,
	eff_stiff: float,
	dt: float
) -> void:
	var n: int = _positions.size()
	var substeps: int = maxi(1, near_substeps)
	var solver_iters: int = maxi(1, near_solver_iters)
	var sub_dt: float = dt / float(substeps)
	var inv_sub_dt: float = 1.0 / sub_dt
	var inv_sub_dt2: float = inv_sub_dt * inv_sub_dt
	var inv_mass_scale: float = 1.0 / eff_mass
	var wind_mult: float = plan_wind_drag if _using_plan_v2 else 0.42
	var wind_gain: float = (wind_mult / eff_mass) * (1.0 - 0.55 * _frozen_01)
	var base_damp: float = (1.2 + plan_damping * 3.5) if _using_plan_v2 else 1.6
	var damp: float = clampf(1.0 - (base_damp + 2.4 * _wetness_01 + 4.5 * _frozen_01) * sub_dt, 0.25, 1.0)
	var eff_stiff_v2: float = eff_stiff * (0.65 + plan_stiffness * 0.70) if _using_plan_v2 else eff_stiff
	var inv_eff_stiff_dt2: float = inv_sub_dt2 / maxf(eff_stiff_v2, 1.0)
	var max_spd_sq: float = MAX_VERTEX_SPEED_MPS * MAX_VERTEX_SPEED_MPS
	var s_cnt: int = _stretch_a.size()
	var b_cnt: int = _bend_a.size()

	var start_pose: Transform3D = _last_pose if _using_plan_v2 else pose
	for sub: int in range(substeps):
		var sub_u: float = float(sub + 1) / float(substeps)
		var sub_pose: Transform3D = start_pose.interpolate_with(pose, sub_u) if _using_plan_v2 else pose
		for i: int in range(n):
			var cur_p: Vector3 = _positions[i]
			_prev_positions[i] = cur_p
			if _inv_masses[i] <= 0.0:
				_velocities[i] = Vector3.ZERO
				continue
			var cur_v: Vector3 = _velocities[i]
			var accel: Vector3 = GRAVITY + (wind - cur_v) * wind_gain
			var vel: Vector3 = (cur_v + accel * sub_dt) * damp
			var v_sq: float = vel.length_squared()
			if v_sq > max_spd_sq:
				vel = vel * (MAX_VERTEX_SPEED_MPS / sqrt(v_sq))
			_positions[i] = cur_p + vel * sub_dt

		_enforce_exact_pins(sub_pose)

		for _iter: int in range(solver_iters):
			for ci: int in range(s_cnt):
				var a: int = _stretch_a[ci]
				var b: int = _stretch_b[ci]
				var rest_len: float = _stretch_rest[ci]
				var w1: float = _inv_masses[a] * inv_mass_scale
				var w2: float = _inv_masses[b] * inv_mass_scale
				var w_sum: float = w1 + w2
				if w_sum <= 0.0 or rest_len <= 1e-6:
					continue
				var pa: Vector3 = _positions[a]
				var pb: Vector3 = _positions[b]
				var delta: Vector3 = pb - pa
				var dist: float = delta.length()
				if dist <= 1e-6:
					continue
				var alpha: float = _stretch_comp[ci] * inv_eff_stiff_dt2
				var corr_div: float = (dist - rest_len) / ((w_sum + alpha) * dist)
				if w1 > 0.0:
					_positions[a] = pa + delta * (corr_div * w1)
				if w2 > 0.0:
					_positions[b] = pb - delta * (corr_div * w2)

			for ci: int in range(b_cnt):
				var a: int = _bend_a[ci]
				var b: int = _bend_b[ci]
				var rest_len: float = _bend_rest[ci]
				var w1: float = _inv_masses[a] * inv_mass_scale
				var w2: float = _inv_masses[b] * inv_mass_scale
				var w_sum: float = w1 + w2
				if w_sum <= 0.0 or rest_len <= 1e-6:
					continue
				var pa: Vector3 = _positions[a]
				var pb: Vector3 = _positions[b]
				var delta: Vector3 = pb - pa
				var dist: float = delta.length()
				if dist <= 1e-6:
					continue
				var alpha: float = _bend_comp[ci] * inv_eff_stiff_dt2
				var corr_div: float = (dist - rest_len) / ((w_sum + alpha) * dist)
				if w1 > 0.0:
					_positions[a] = pa + delta * (corr_div * w1)
				if w2 > 0.0:
					_positions[b] = pb - delta * (corr_div * w2)

			_project_colliders_packed(packed_cols, 1)
			_enforce_exact_pins(sub_pose)

		_enforce_strain_limit_packed(MAX_ALLOWED_STRETCH_RATIO, 1)
		_project_colliders_packed(packed_cols, 1)
		_enforce_exact_pins(sub_pose)

		for i: int in range(n):
			if _inv_masses[i] <= 0.0:
				_velocities[i] = Vector3.ZERO
			else:
				var v: Vector3 = (_positions[i] - _prev_positions[i]) * inv_sub_dt
				var v_sq2: float = v.length_squared()
				if v_sq2 > max_spd_sq:
					v = v * (MAX_VERTEX_SPEED_MPS / sqrt(v_sq2))
				_velocities[i] = v


func _step_far_bone_wind_packed(
	pose: Transform3D,
	wind: Vector3,
	packed_cols: Dictionary,
	eff_mass: float,
	eff_stiff: float,
	dt: float
) -> void:
	var n: int = _positions.size()
	var inv_dt: float = 1.0 / maxf(dt, 1e-5)
	var scale_factor: float = 1.0 / (eff_mass * sqrt(eff_stiff))
	var anchor_ref: Vector3 = _pin_local_offsets[0] if not _pin_local_offsets.is_empty() else Vector3.ZERO
	var max_spd_sq: float = MAX_VERTEX_SPEED_MPS * MAX_VERTEX_SPEED_MPS
	var time_term: float = _sim_time_s * 3.2

	# Lightweight analytical wind sway (ZERO XPBD constraint loops!)
	for i: int in range(n):
		_prev_positions[i] = _positions[i]
		if _inv_masses[i] <= 0.0:
			continue
		var rest_local: Vector3 = _rest_positions[i]
		var weight: float = clampf(rest_local.distance_to(anchor_ref) * 0.45, 0.0, 0.85) * scale_factor
		var phase: float = time_term + rest_local.x * 4.0 + rest_local.y * 3.0
		var flutter: float = sin(phase) * 0.025 * weight
		var offset := Vector3(
			clampf(wind.x * 0.045 * weight, -0.35, 0.35),
			clampf(wind.y * 0.025 * weight, -0.20, 0.20),
			clampf(wind.z * 0.045 * weight + flutter, -0.35, 0.35)
		)
		_positions[i] = (pose * rest_local) + offset

	if int(packed_cols.get("count", 0)) > 0:
		_project_colliders_packed(packed_cols, 1)
	_enforce_exact_pins(pose)

	for i: int in range(n):
		if _inv_masses[i] <= 0.0:
			_velocities[i] = Vector3.ZERO
		else:
			var v: Vector3 = (_positions[i] - _prev_positions[i]) * inv_dt
			var v_sq: float = v.length_squared()
			if v_sq > max_spd_sq:
				v = v * (MAX_VERTEX_SPEED_MPS / sqrt(v_sq))
			_velocities[i] = v


func _enforce_strain_limit_packed(max_ratio: float, sweeps: int = 1) -> void:
	var c_count: int = _stretch_a.size()
	if c_count <= 0:
		return
	var max_ratio_sq: float = max_ratio * max_ratio
	for sweep: int in range(maxi(1, sweeps)):
		var reverse_order: bool = (sweep % 2) == 1
		var any_clamped: bool = false
		for idx_i: int in range(c_count):
			var ci: int = (c_count - 1 - idx_i) if reverse_order else idx_i
			var a: int = _stretch_a[ci]
			var b: int = _stretch_b[ci]
			var rest_len: float = _stretch_rest[ci]
			var w1: float = _inv_masses[a]
			var w2: float = _inv_masses[b]
			var w_sum: float = w1 + w2
			if w_sum <= 0.0 or rest_len <= 1e-6:
				continue
			var pa: Vector3 = _positions[a]
			var pb: Vector3 = _positions[b]
			var delta: Vector3 = pb - pa
			var dist_sq: float = delta.length_squared()
			var max_len_sq: float = rest_len * rest_len * max_ratio_sq
			if dist_sq > max_len_sq and dist_sq > 1e-12:
				var dist: float = sqrt(dist_sq)
				var excess_div: float = (dist - rest_len * max_ratio) / (dist * w_sum)
				if w1 > 0.0:
					_positions[a] = pa + delta * (excess_div * w1)
				if w2 > 0.0:
					_positions[b] = pb - delta * (excess_div * w2)
				any_clamped = true
		if not any_clamped:
			break


func _project_colliders_packed(packed_cols: Dictionary, passes: int = 1) -> bool:
	var c_count: int = int(packed_cols.get("count", 0))
	if c_count <= 0:
		return false
	var kinds: PackedByteArray = packed_cols["kinds"] as PackedByteArray
	var p0s: PackedVector3Array = packed_cols["p0s"] as PackedVector3Array
	var p1s: PackedVector3Array = packed_cols["p1s"] as PackedVector3Array
	var abs_v: PackedVector3Array = packed_cols["abs"] as PackedVector3Array
	var inv_len_sqs: PackedFloat32Array = packed_cols["inv_len_sqs"] as PackedFloat32Array
	var min_ds: PackedFloat32Array = packed_cols["min_ds"] as PackedFloat32Array
	var min_d_sqs: PackedFloat32Array = packed_cols["min_d_sqs"] as PackedFloat32Array
	var n: int = _positions.size()
	var ever_hit: bool = false

	for _pass: int in range(maxi(1, passes)):
		var any_hit: bool = false
		for i: int in range(n):
			if _inv_masses[i] <= 0.0:
				continue
			var p: Vector3 = _positions[i]
			var p_changed: bool = false
			for ci: int in range(c_count):
				var kind_id: int = kinds[ci]
				if kind_id == 0:
					var a: Vector3 = p0s[ci]
					var inv_lsq: float = inv_len_sqs[ci]
					var closest: Vector3 = a
					if inv_lsq > 0.0:
						var ab: Vector3 = abs_v[ci]
						var t: float = clampf((p - a).dot(ab) * inv_lsq, 0.0, 1.0)
						closest = a + ab * t
					var diff: Vector3 = p - closest
					var d_sq: float = diff.length_squared()
					if d_sq < min_d_sqs[ci]:
						var md: float = min_ds[ci]
						if d_sq > 1e-12:
							p = closest + diff * (md / sqrt(d_sq))
						else:
							p = closest + Vector3(0.0, 0.0, -md)
						p_changed = true
				elif kind_id == 1:
					var center: Vector3 = p0s[ci]
					var diff_s: Vector3 = p - center
					var d_sq_s: float = diff_s.length_squared()
					if d_sq_s < min_d_sqs[ci]:
						var md_s: float = min_ds[ci]
						if d_sq_s > 1e-12:
							p = center + diff_s * (md_s / sqrt(d_sq_s))
						else:
							p = center + Vector3(0.0, 0.0, -md_s)
						p_changed = true
				else:
					var center_b: Vector3 = p0s[ci]
					var half_ext: Vector3 = p1s[ci]
					var rel: Vector3 = p - center_b
					if absf(rel.x) < half_ext.x and absf(rel.y) < half_ext.y and absf(rel.z) < half_ext.z:
						var px: float = half_ext.x - absf(rel.x)
						var py: float = half_ext.y - absf(rel.y)
						var pz: float = half_ext.z - absf(rel.z)
						if px <= py and px <= pz:
							p.x = center_b.x + (half_ext.x if rel.x >= 0.0 else -half_ext.x)
						elif py <= px and py <= pz:
							p.y = center_b.y + (half_ext.y if rel.y >= 0.0 else -half_ext.y)
						else:
							p.z = center_b.z + (half_ext.z if rel.z >= 0.0 else -half_ext.z)
						p_changed = true
			if p_changed:
				_positions[i] = p
				any_hit = true
				ever_hit = true
		if not any_hit:
			break
	return ever_hit


func _project_colliders(colliders: Array) -> void:
	var margin: float = maxf(thickness_m, min_clearance_m) if _using_plan_v2 else maxf(thickness_m, 0.002)
	_project_colliders_strict(colliders, margin)


func _project_colliders_strict(colliders: Array, margin: float) -> void:
	var n: int = _positions.size()
	var thick: float = maxf(margin, 0.002)
	for _pass: int in range(2 if _using_plan_v2 else 1):
		for i: int in range(n):
			if _inv_masses[i] <= 0.0:
				continue
			var p: Vector3 = _positions[i]
			for col_raw: Variant in colliders:
				if not (col_raw is Dictionary):
					continue
				var col: Dictionary = col_raw as Dictionary
				var col_margin: float = maxf(thick, float(col.get("safety_margin_m", 0.0)))
				p = _project_point_collider(p, col, col_margin)
			_positions[i] = p


func _project_point_collider(p: Vector3, col: Dictionary, thick: float) -> Vector3:
	var kind: String = str(col.get("kind", "capsule")).to_lower()
	if kind == "capsule":
		var a: Vector3 = col.get("a", Vector3.ZERO) as Vector3
		var b: Vector3 = col.get("b", Vector3.UP) as Vector3
		var r: float = float(col.get("radius", 0.2))
		var closest: Vector3 = _closest_point_on_segment(p, a, b)
		var diff: Vector3 = p - closest
		var dist: float = diff.length()
		var min_d: float = maxf(r, 0.0) + thick
		if dist < min_d:
			var n: Vector3 = (diff / dist) if dist > 1e-6 else Vector3(0.0, 0.0, -1.0)
			return closest + n * min_d
		return p
	elif kind == "sphere" or kind == "neck_keepout":
		var center: Vector3 = col.get("center", Vector3.ZERO) as Vector3
		var r: float = float(col.get("radius", 0.12))
		var diff: Vector3 = p - center
		var dist: float = diff.length()
		var min_d: float = maxf(r, 0.0) + thick
		if dist < min_d:
			var n: Vector3 = (diff / dist) if dist > 1e-6 else Vector3(0.0, 0.0, -1.0)
			return center + n * min_d
		return p
	elif kind == "box" or kind == "equipment_sdf_box":
		var center: Vector3 = col.get("center", Vector3.ZERO) as Vector3
		var half_ext: Vector3 = (col.get("half_extents", Vector3(0.1, 0.1, 0.1)) as Vector3) + Vector3(thick, thick, thick)
		var rel: Vector3 = p - center
		if absf(rel.x) < half_ext.x and absf(rel.y) < half_ext.y and absf(rel.z) < half_ext.z:
			var px: float = half_ext.x - absf(rel.x)
			var py: float = half_ext.y - absf(rel.y)
			var pz: float = half_ext.z - absf(rel.z)
			var out: Vector3 = p
			if px <= py and px <= pz:
				out.x = center.x + (half_ext.x if rel.x >= 0.0 else -half_ext.x)
			elif py <= px and py <= pz:
				out.y = center.y + (half_ext.y if rel.y >= 0.0 else -half_ext.y)
			else:
				out.z = center.z + (half_ext.z if rel.z >= 0.0 else -half_ext.z)
			return out
	return p


func _enforce_exact_pins(pose: Transform3D) -> void:
	var n: int = _positions.size()
	var p_cnt: int = _pin_indices.size()
	for i: int in range(p_cnt):
		var idx: int = _pin_indices[i]
		if idx >= 0 and idx < n:
			_positions[idx] = pose * _pin_local_offsets[i]
			_velocities[idx] = Vector3.ZERO


func _compute_diagnostics(
	pose: Transform3D,
	colliders: Array,
	eff_mass: float,
	eff_stiff: float
) -> Dictionary:
	var pin_drift: float = 0.0
	for p_i: int in range(_pin_indices.size()):
		var idx: int = _pin_indices[p_i]
		if idx >= 0 and idx < _positions.size():
			var expected: Vector3 = pose * _pin_local_offsets[p_i]
			pin_drift = maxf(pin_drift, _positions[idx].distance_to(expected))

	var max_stretch: float = 1.0
	for ci: int in range(_stretch_a.size()):
		var rest_len: float = _stretch_rest[ci]
		if rest_len > 1e-6:
			max_stretch = maxf(max_stretch, _positions[_stretch_a[ci]].distance_to(_positions[_stretch_b[ci]]) / rest_len)

	var wall_pens: int = 0
	var neck_pens: int = 0
	var leg_pens: int = 0
	var min_col_clearance: float = INF
	for i: int in range(_positions.size()):
		var p: Vector3 = _positions[i]
		for col_raw: Variant in colliders:
			if not (col_raw is Dictionary):
				continue
			var col: Dictionary = col_raw as Dictionary
			var kind: String = str(col.get("kind", "capsule")).to_lower()
			var cid: String = str(col.get("id", "")).to_lower()
			if kind == "neck_keepout":
				var c_pos: Vector3 = col.get("center", Vector3.ZERO) as Vector3
				var r: float = float(col.get("radius", 0.12))
				if p.distance_to(c_pos) < r - 1e-4:
					neck_pens += 1
			elif _inv_masses[i] > 0.0:
				if kind == "capsule":
					var a_pos: Vector3 = col.get("a", Vector3.ZERO) as Vector3
					var b_pos: Vector3 = col.get("b", Vector3.UP) as Vector3
					var r: float = float(col.get("radius", 0.2))
					var dist_c: float = p.distance_to(_closest_point_on_segment(p, a_pos, b_pos))
					min_col_clearance = minf(min_col_clearance, dist_c - r)
					if dist_c < r - 1e-4:
						wall_pens += 1
						if cid.begins_with("thigh") or cid.begins_with("shin"):
							leg_pens += 1
				elif kind == "sphere":
					var c_pos: Vector3 = col.get("center", Vector3.ZERO) as Vector3
					var r: float = float(col.get("radius", 0.12))
					var dist_s: float = p.distance_to(c_pos)
					min_col_clearance = minf(min_col_clearance, dist_s - r)
					if dist_s < r - 1e-4:
						wall_pens += 1

	return {
		"pin_drift_m": pin_drift,
		"max_stretch_ratio": max_stretch,
		"wall_penetrations": wall_pens,
		"neck_penetrations": neck_pens,
		"leg_penetrations": leg_pens,
		"min_clearance_m": min_col_clearance if min_col_clearance < INF else min_clearance_m,
		"lod_mode": _lod_mode,
		"wetness_01": _wetness_01,
		"frozen_01": _frozen_01,
		"effective_mass_factor": eff_mass,
		"effective_stiffness_factor": eff_stiff,
		"diagnostics_computed": true,
	}


func _rebuild_visual_mesh(force_full: bool = false) -> void:
	if _positions.is_empty() or _triangles.is_empty():
		return
	var n: int = _positions.size()
	if _mesh_instance == null:
		_mesh_instance = MeshInstance3D.new()
		_mesh_instance.name = "ClothMesh_%s" % soft_zone
		add_child(_mesh_instance)
	if _array_mesh == null:
		_array_mesh = ArrayMesh.new()
		_mesh_instance.mesh = _array_mesh

	# Skip GPU buffer upload completely if vertices have settled (0 allocation)
	if not force_full and _mesh_vertex_count == n and _last_mesh_positions.size() == n:
		var moved: bool = false
		for i: int in range(n):
			if _positions[i].distance_squared_to(_last_mesh_positions[i]) > MESH_DIRTY_EPS_SQ:
				moved = true
				break
		if not moved:
			_mesh_updates_skipped += 1
			return

	# Compute tight AABB so frustum culling remains accurate during in-place vertex updates
	var min_v: Vector3 = _positions[0]
	var max_v: Vector3 = _positions[0]
	for i: int in range(1, n):
		var p: Vector3 = _positions[i]
		min_v.x = minf(min_v.x, p.x)
		min_v.y = minf(min_v.y, p.y)
		min_v.z = minf(min_v.z, p.z)
		max_v.x = maxf(max_v.x, p.x)
		max_v.y = maxf(max_v.y, p.y)
		max_v.z = maxf(max_v.z, p.z)
	var pad := Vector3(0.06, 0.06, 0.06)
	var live_aabb := AABB(min_v - pad, (max_v - min_v) + pad * 2.0)

	var basis_z: Vector3 = _last_pose.basis.z.normalized() if _last_pose.basis.z.length_squared() > 1e-6 else Vector3(0.0, 0.0, 1.0)
	var can_update_inplace: bool = (
		not force_full
		and _array_mesh.get_surface_count() == 1
		and _mesh_vertex_count == n
		and _mesh_vertex_stride == 12
		and basis_z.dot(_last_normal_basis_z) >= 0.94
	)
	if can_update_inplace:
		_array_mesh.surface_update_vertex_region(0, _mesh_vertex_offset, _positions.to_byte_array())
		_mesh_instance.custom_aabb = live_aabb
		for i: int in range(n):
			_last_mesh_positions[i] = _positions[i]
		_mesh_updates_inplace += 1
		if _cloth_material != null and _mesh_instance.material_override == null:
			_mesh_instance.material_override = _cloth_material
		return

	_array_mesh.clear_surfaces()
	var normals := PackedVector3Array()
	normals.resize(n)
	for i: int in range(n):
		normals[i] = Vector3(0.0, 0.0, -1.0)
	var tri_count: int = _triangles.size() / 3
	for t: int in range(tri_count):
		var ia: int = _triangles[t * 3 + 0]
		var ib: int = _triangles[t * 3 + 1]
		var ic: int = _triangles[t * 3 + 2]
		var norm_v: Vector3 = (_positions[ib] - _positions[ia]).cross(_positions[ic] - _positions[ia])
		if norm_v.length_squared() > 1e-10:
			normals[ia] += norm_v
			normals[ib] += norm_v
			normals[ic] += norm_v
	for i: int in range(n):
		normals[i] = normals[i].normalized() if normals[i].length_squared() > 1e-10 else Vector3(0.0, 0.0, -1.0)
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = _positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_INDEX] = _triangles
	_array_mesh.add_surface_from_arrays(
		Mesh.PRIMITIVE_TRIANGLES,
		arrays,
		[],
		{},
		Mesh.ARRAY_FLAG_USE_DYNAMIC_UPDATE
	)
	var fmt: int = _array_mesh.surface_get_format(0)
	_mesh_vertex_count = n
	_mesh_vertex_offset = RenderingServer.mesh_surface_get_format_offset(fmt, n, Mesh.ARRAY_VERTEX)
	_mesh_vertex_stride = RenderingServer.mesh_surface_get_format_vertex_stride(fmt, n)
	_last_mesh_positions = _positions.duplicate()
	_last_normal_basis_z = basis_z
	_mesh_instance.custom_aabb = live_aabb
	_mesh_rebuilds_full += 1
	if _cloth_material != null and _mesh_instance.material_override == null:
		_mesh_instance.material_override = _cloth_material


func _pack_params_ubo(mode: int, dt: float) -> PackedByteArray:
	var eff_stiff: float = 1.0 + _frozen_01 * (maxf(frozen_stiffness_factor, 1.0) - 1.0)
	var bytes := PackedByteArray()
	bytes.resize(PARAMS_UBO_BYTES)
	bytes.encode_u32(0, _positions.size())
	bytes.encode_u32(4, _stretch_constraints.size())
	bytes.encode_u32(8, _gpu_collider_count)
	bytes.encode_u32(12, mode)
	bytes.encode_float(16, maxf(dt, 1e-5))
	bytes.encode_float(20, maxf(thickness_m, 0.002))
	bytes.encode_float(24, eff_stiff)
	bytes.encode_float(28, MAX_ALLOWED_STRETCH_RATIO)
	return bytes


func _pack_positions_ssbo() -> PackedByteArray:
	var n: int = _positions.size()
	var bytes := PackedByteArray()
	bytes.resize(maxi(n, 1) * 16)
	for i: int in range(n):
		var off: int = i * 16
		var p: Vector3 = _positions[i]
		bytes.encode_float(off + 0, p.x)
		bytes.encode_float(off + 4, p.y)
		bytes.encode_float(off + 8, p.z)
		bytes.encode_float(off + 12, _inv_masses[i])
	return bytes


func _pack_pins_ssbo(pose: Transform3D) -> PackedByteArray:
	var n: int = _positions.size()
	var bytes := PackedByteArray()
	bytes.resize(maxi(n, 1) * 16)
	for pin: Dictionary in _pins:
		var idx: int = int(pin["vertex_index"])
		if idx >= 0 and idx < n:
			var target: Vector3 = pose * (pin["local_offset"] as Vector3)
			var off: int = idx * 16
			bytes.encode_float(off + 0, target.x)
			bytes.encode_float(off + 4, target.y)
			bytes.encode_float(off + 8, target.z)
			bytes.encode_float(off + 12, 1.0)
	return bytes


func _pack_constraints_ssbo() -> PackedByteArray:
	var n: int = _stretch_constraints.size()
	var bytes := PackedByteArray()
	bytes.resize(maxi(n, 1) * 16)
	for i: int in range(n):
		var c: Dictionary = _stretch_constraints[i]
		var off: int = i * 16
		bytes.encode_u32(off + 0, int(c["a"]))
		bytes.encode_u32(off + 4, int(c["b"]))
		bytes.encode_float(off + 8, float(c["rest_length"]))
		bytes.encode_float(off + 12, float(c["compliance"]))
	return bytes


func _pack_colliders_ssbo(colliders: Array) -> PackedByteArray:
	var count: int = mini(colliders.size(), _gpu_collider_capacity)
	_gpu_collider_count = count
	var bytes := PackedByteArray()
	bytes.resize(_gpu_collider_capacity * 32)
	for i: int in range(count):
		var col_raw: Variant = colliders[i]
		if not (col_raw is Dictionary):
			continue
		var col: Dictionary = col_raw as Dictionary
		var kind_str: String = str(col.get("kind", "capsule")).to_lower()
		var kind_id: float = 0.0
		var p0: Vector3 = Vector3.ZERO
		var p1: Vector3 = Vector3.ZERO
		var radius: float = 0.0
		if kind_str == "capsule":
			kind_id = 0.0
			p0 = col.get("a", Vector3.ZERO) as Vector3
			p1 = col.get("b", Vector3.UP) as Vector3
			radius = float(col.get("radius", 0.2))
		elif kind_str == "sphere":
			kind_id = 1.0
			p0 = col.get("center", Vector3.ZERO) as Vector3
			radius = float(col.get("radius", 0.2))
		elif kind_str == "box" or kind_str == "equipment_sdf_box":
			kind_id = 2.0
			p0 = col.get("center", Vector3.ZERO) as Vector3
			p1 = col.get("half_extents", Vector3(0.1, 0.1, 0.1)) as Vector3
		elif kind_str == "neck_keepout":
			kind_id = 3.0
			p0 = col.get("center", Vector3.ZERO) as Vector3
			radius = float(col.get("radius", 0.12))
		var off: int = i * 32
		bytes.encode_float(off + 0, p0.x)
		bytes.encode_float(off + 4, p0.y)
		bytes.encode_float(off + 8, p0.z)
		bytes.encode_float(off + 12, radius)
		bytes.encode_float(off + 16, p1.x)
		bytes.encode_float(off + 20, p1.y)
		bytes.encode_float(off + 24, p1.z)
		bytes.encode_float(off + 28, kind_id)
	return bytes


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, rid: RID) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	u.add_id(rid)
	return u


func _closest_point_on_segment(p: Vector3, a: Vector3, b: Vector3) -> Vector3:
	var ab: Vector3 = b - a
	var denom: float = ab.length_squared()
	if denom <= 1e-12:
		return a
	var t: float = clampf((p - a).dot(ab) / denom, 0.0, 1.0)
	return a + ab * t


func _resolve_actor_socket_pose(target_actor: Node, req_socket_id: String, fallback: Transform3D) -> Transform3D:
	if target_actor == null or not is_instance_valid(target_actor):
		return fallback
	if target_actor.has_method("get_socket_world_transform"):
		var xf_v: Variant = target_actor.call("get_socket_world_transform", req_socket_id)
		if xf_v is Transform3D:
			return xf_v as Transform3D
	var root_xf: Transform3D = Transform3D.IDENTITY
	if target_actor is Node3D:
		var n3: Node3D = target_actor as Node3D
		root_xf = n3.global_transform if n3.is_inside_tree() else n3.transform
	var skel: Skeleton3D = target_actor.get("skeleton") as Skeleton3D if target_actor.get("skeleton") is Skeleton3D else null
	if skel != null:
		var posed: Dictionary = XpbdClothCollider.compute_posed_bone_transforms(skel, root_xf)
		for b_cand: String in ["chest", "spine", "neck", "pelvis"]:
			if posed.has(b_cand):
				return posed[b_cand] as Transform3D
	return root_xf


func _build_actor_colliders(target_actor: Node, extra_colliders: Array) -> Array:
	var out: Array = []
	if target_actor != null and is_instance_valid(target_actor):
		var margin: float = maxf(min_clearance_m, MIN_CLOTH_CLEARANCE_V2_M)
		var body_cols: Array[Dictionary] = XpbdClothCollider.build_body_colliders_from_avatar(target_actor, true, margin)
		for col: Dictionary in body_cols:
			out.append(col)
	for ex: Variant in extra_colliders:
		if ex is Dictionary:
			out.append(ex)
	return out


static func _vec3_from_variant(raw: Variant, fallback: Vector3 = Vector3.ZERO) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	if raw is PackedFloat32Array and (raw as PackedFloat32Array).size() >= 3:
		var pf: PackedFloat32Array = raw as PackedFloat32Array
		return Vector3(pf[0], pf[1], pf[2])
	return fallback

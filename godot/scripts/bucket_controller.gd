class_name BucketController
extends AnimatableBody3D

## M2/V03 Bucket Controller with real mastercraft `pi_item_wooden_bucket.glb`
## hydration, dynamic interior water-level disc (`seed_water_surface.gdshader`,
## strictly hidden when dry), sculpted oak-stave ArrayMesh fallback (zero BoxMesh!),
## real opening pose, gravity-lowest rim spill lip, zero-fake-fill enforcement,
## dynamic mass & arm load torque, liquid UID, and authoritative ledger receipt parity.

enum BucketMode {
	RESTING_BY_TROUGH,
	UNDER_WATERFALL,
	CARRY_OVER_TROUGH,
	POURING_INTO_TROUGH
}

enum ContainerState {
	EMPTY,
	CONTACT,
	CARRYING,
	POURING,
	DRAINED
}

const GRAVITY_M_S2: float = 9.81
const INVERTED_NORMAL_Y_THRESHOLD: float = -0.1
const CATALOG_BUCKET_ID: String = "pi_item_wooden_bucket"
const WATER_SURFACE_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const DEFAULT_REST_BENCH_HEIGHT_M: float = 0.56

@export var store_id: String = "bucket"
@export var inner_radius: float = 0.36
@export var wall_thickness: float = 0.06
@export var bucket_height: float = 0.62
@export var dry_mass_kg: float = 2.4
@export var arm_lever_m: float = 0.65
@export var capacity_liters: float = 28.0
@export var lid_closed: bool = false
@export var breach_area_m2: float = 0.0
@export var move_lerp_speed: float = 6.5
@export var tilt_lerp_speed: float = 5.5
@export var auto_hydrate_catalog: bool = true

@export var rest_position: Vector3 = Vector3(2.40, 0.56, 1.56)
@export var waterfall_catch_position: Vector3 = Vector3(-0.42, 0.92, 0.0)
@export var carry_over_trough_position: Vector3 = Vector3(2.35, 1.72, 0.98)
@export var pour_tilt_rad: float = -2.02

var current_mode: BucketMode = BucketMode.RESTING_BY_TROUGH
var container_state: ContainerState = ContainerState.EMPTY

var _target_pos: Vector3 = Vector3.ZERO
var _target_tilt_x: float = 0.0
var _current_tilt_x: float = 0.0
var _manual_pose_override: bool = false

var _prev_pos: Vector3 = Vector3.ZERO
var _linear_vel: Vector3 = Vector3.ZERO
var _angular_vel: Vector3 = Vector3.ZERO
var _prev_tilt_x: float = 0.0

var _procedural_visual: Node3D = null
var _external_visual: Node3D = null
var _water_level_disc: MeshInstance3D = null
var _water_surface_mat: ShaderMaterial = null
var _water_height_tex: ImageTexture = null
var _water_vel_tex: ImageTexture = null
var _water_sim_time: float = 0.0
var _visual_mode: String = "uninitialized"
var _fluid_interaction: Node = null

var _liquid_kind: String = "water"
var _liquid_mass_mg: int = 0
var _capacity_mg: int = 28000000
var _liquid_uid: int = 0
var _last_receipt: Dictionary = {}


func _ready() -> void:
	_capacity_mg = maxi(int(round(capacity_liters * 1000000.0)), 1)
	if not _manual_pose_override:
		_target_pos = rest_position
		global_position = rest_position
		_prev_pos = rest_position
	if get_rid().is_valid():
		PhysicsServer3D.body_set_state(get_rid(), PhysicsServer3D.BODY_STATE_TRANSFORM, global_transform)
	sync_to_physics = true
	_init_empty_receipt()
	_build_bucket_geometry()
	if auto_hydrate_catalog:
		hydrate_catalog_visual(null)
	_sync_water_level_disc(0.0)


func _exit_tree() -> void:
	if _water_surface_mat != null:
		_water_surface_mat.shader = null
		_water_surface_mat = null
	_water_height_tex = null
	_water_vel_tex = null


func _init_empty_receipt() -> void:
	_last_receipt = {
		"container_id": store_id,
		"store_id": store_id,
		"state": get_container_state_name(),
		"liquid_kind": _liquid_kind,
		"liquid_uid": _liquid_uid,
		"liquid_mass_mg": _liquid_mass_mg,
		"capacity_mg": _capacity_mg,
		"volume_l": get_volume_liters(),
		"dry_mass_kg": dry_mass_kg,
		"liquid_mass_kg": float(_liquid_mass_mg) * 1.0e-6,
		"total_mass_kg": get_total_mass_kg(),
		"arm_load_force_n": get_arm_load_force_n(),
		"arm_load_torque_nm": get_arm_load_torque_nm(),
		"inflow_mg": 0,
		"outflow_to_receivers_mg": 0,
		"ground_spill_mg": 0,
		"receiver_deltas_mg": {},
		"crossings": [],
		"conservation_error_mg": 0,
		"lid_closed": lid_closed,
		"breach_area_m2": breach_area_m2,
	}


func _build_bucket_geometry() -> void:
	if _procedural_visual != null:
		return

	# Keep exact node name `ProceduralBucket` for alignment diagnostics compatibility
	_procedural_visual = Node3D.new()
	_procedural_visual.name = "ProceduralBucket"
	add_child(_procedural_visual)

	var r_out: float = inner_radius + wall_thickness

	# Physics Jolt colliders (solid bottom + 12 open-top wall staves)
	var bottom_col := CollisionShape3D.new()
	bottom_col.name = "BucketBottomCollider"
	var bot_shape := CylinderShape3D.new()
	bot_shape.radius = r_out
	bot_shape.height = wall_thickness
	bottom_col.shape = bot_shape
	bottom_col.position = Vector3(0.0, -wall_thickness * 0.5, 0.0)
	add_child(bottom_col)

	var stave_count: int = 12
	var stave_width: float = (TAU * r_out / float(stave_count)) * 1.06
	for i: int in range(stave_count):
		var ang: float = float(i) * (TAU / float(stave_count))
		var r_mid: float = inner_radius + wall_thickness * 0.5
		var pos := Vector3(cos(ang) * r_mid, bucket_height * 0.5, sin(ang) * r_mid)

		var stave_col := CollisionShape3D.new()
		stave_col.name = "BucketStaveCol_%d" % i
		var c_box := BoxShape3D.new()
		c_box.size = Vector3(wall_thickness, bucket_height, stave_width)
		stave_col.shape = c_box
		stave_col.position = pos
		stave_col.rotation = Vector3(0.0, -ang, 0.0)
		add_child(stave_col)

	# Sculpted multi-stave tapered oak bucket ArrayMesh fallback (zero BoxMesh/CylinderMesh!)
	var oak_mi := MeshInstance3D.new()
	oak_mi.name = "SculptedOakBucketFallback"
	oak_mi.mesh = _build_sculpted_oak_bucket_mesh()
	var oak_mat := StandardMaterial3D.new()
	oak_mat.vertex_color_use_as_albedo = true
	oak_mat.roughness = 0.74
	oak_mi.material_override = oak_mat
	_procedural_visual.add_child(oak_mi)

	var hoop_mi := MeshInstance3D.new()
	hoop_mi.name = "SculptedIronHoopsFallback"
	hoop_mi.mesh = _build_sculpted_iron_hoops_mesh()
	var hoop_mat := StandardMaterial3D.new()
	hoop_mat.vertex_color_use_as_albedo = true
	hoop_mat.metallic = 0.80
	hoop_mat.roughness = 0.36
	hoop_mi.material_override = hoop_mat
	_procedural_visual.add_child(hoop_mi)

	_visual_mode = "sculpted_oak_arraymesh"

	# Dynamic interior water-level disc (`seed_water_surface.gdshader`, hidden when empty!)
	_build_interior_water_disc()


## Hydrate real mastercraft `pi_item_wooden_bucket.glb` onto the bucket controller
## while preserving Jolt colliders and the live interior dynamic water-level disc.
func hydrate_catalog_visual(hydrator: SeedAssetHydrator = null) -> Dictionary:
	_build_bucket_geometry()
	var glb_path: String = "res://assets/catalog/%s.glb" % CATALOG_BUCKET_ID
	if not _catalog_file_exists(glb_path):
		return {
			"ok": false,
			"mode": _visual_mode,
			"entry_id": CATALOG_BUCKET_ID,
			"reason": "catalog_glb_not_present",
		}

	var eff_h: SeedAssetHydrator = hydrator if hydrator != null else SeedAssetHydrator.new()
	var hres: Dictionary = eff_h.hydrate_asset(
		CATALOG_BUCKET_ID,
		null,
		Transform3D.IDENTITY,
		{"collision": false, "node_name": "CatalogWoodenBucket"}
	)
	var src: String = str(hres.get("hydrated_from", "fallback"))
	var hnode: Node3D = hres.get("node", null) as Node3D
	if src == "fallback" or hnode == null:
		if hnode != null and is_instance_valid(hnode):
			hnode.free()
		return {
			"ok": false,
			"mode": _visual_mode,
			"entry_id": CATALOG_BUCKET_ID,
			"reason": "hydration_fallback",
		}

	var bounds: AABB = hres.get("bounds", AABB(Vector3(-0.115, 0.0, -0.10), Vector3(0.23, 0.24, 0.20))) as AABB
	var r_out: float = inner_radius + wall_thickness
	var target_diam: float = r_out * 2.0
	var sx: float = target_diam / maxf(bounds.size.x, 0.05)
	var sy: float = bucket_height / maxf(bounds.size.y, 0.05)
	var sz: float = target_diam / maxf(bounds.size.z, 0.05)
	hnode.scale = Vector3(sx, sy, sz)
	hnode.position = Vector3(0.0, -bounds.position.y * sy, 0.0)

	attach_external_mesh(hnode)
	_visual_mode = "catalog_glb"
	return {
		"ok": true,
		"mode": _visual_mode,
		"entry_id": CATALOG_BUCKET_ID,
		"hydrated_from": src,
		"scale": hnode.scale,
	}


func attach_external_mesh(mesh_root: Node3D) -> void:
	if mesh_root == null:
		return
	if _external_visual != null and is_instance_valid(_external_visual):
		if _external_visual.get_parent() != null:
			_external_visual.get_parent().remove_child(_external_visual)
		_external_visual.free()
	_external_visual = mesh_root
	add_child(_external_visual)
	if _procedural_visual != null:
		_procedural_visual.visible = false


func get_visual_diagnostics() -> Dictionary:
	return {
		"visual_mode": _visual_mode,
		"has_catalog_mesh": _external_visual != null and is_instance_valid(_external_visual),
		"has_water_level_disc": _water_level_disc != null and is_instance_valid(_water_level_disc),
		"water_disc_visible": _water_level_disc.visible if (_water_level_disc != null and is_instance_valid(_water_level_disc)) else false,
		"water_disc_uses_shader": _water_surface_mat != null and _water_surface_mat.shader != null,
		"box_mesh_count": _count_box_meshes(self),
	}


func bind_fluid_interaction(interaction: Node) -> void:
	_fluid_interaction = interaction


func set_lid_closed(closed: bool) -> void:
	lid_closed = closed
	_last_receipt["lid_closed"] = lid_closed


func set_breach_area_m2(area_m2: float) -> void:
	breach_area_m2 = maxf(area_m2, 0.0)
	_last_receipt["breach_area_m2"] = breach_area_m2


func set_pose_immediate(pos: Vector3, euler_rot: Vector3 = Vector3.ZERO, lin_vel: Vector3 = Vector3.ZERO, ang_vel: Vector3 = Vector3.ZERO) -> void:
	_manual_pose_override = true
	var was_synced: bool = sync_to_physics
	if was_synced:
		sync_to_physics = false
	if is_inside_tree():
		global_position = pos
	else:
		position = pos
	rotation = euler_rot
	if is_inside_tree() and get_rid().is_valid():
		PhysicsServer3D.body_set_state(get_rid(), PhysicsServer3D.BODY_STATE_TRANSFORM, global_transform)
	if was_synced:
		sync_to_physics = true
	_target_pos = pos
	_target_tilt_x = euler_rot.x
	_current_tilt_x = euler_rot.x
	_prev_pos = pos
	_prev_tilt_x = euler_rot.x
	_linear_vel = lin_vel
	_angular_vel = ang_vel


func release_manual_pose_override() -> void:
	_manual_pose_override = false


## Compute the lowest visible mesh vertex Y in world space for the active bucket
## visual (real catalog `pi_item_wooden_bucket.glb` or sculpted ArrayMesh fallback).
func get_visual_bottom_world_y() -> float:
	var active_root: Node3D = _external_visual if (_external_visual != null and is_instance_valid(_external_visual) and _external_visual.visible) else _procedural_visual
	if active_root == null or not is_instance_valid(active_root):
		return global_position.y if is_inside_tree() else position.y
	var min_y: float = INF
	var stack: Array[Node] = [active_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D and (cur as MeshInstance3D).visible:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				var aabb: AABB = mi.mesh.get_aabb()
				var xf: Transform3D = mi.global_transform if mi.is_inside_tree() else mi.transform
				for ix: int in range(2):
					for iy: int in range(2):
						for iz: int in range(2):
							var corner := Vector3(
								aabb.position.x + (aabb.size.x if ix == 1 else 0.0),
								aabb.position.y + (aabb.size.y if iy == 1 else 0.0),
								aabb.position.z + (aabb.size.z if iz == 1 else 0.0)
							)
							min_y = minf(min_y, (xf * corner).y)
		for ch: Node in cur.get_children():
			stack.append(ch)
	if is_inf(min_y):
		return global_position.y if is_inside_tree() else position.y
	return min_y


## Seat the bucket's rest pose flush on top of a solid support surface (zero air gap).
func seat_on_support_surface(support_world_xz: Vector2, support_top_y: float) -> Vector3:
	var target_world := Vector3(support_world_xz.x, support_top_y, support_world_xz.y)
	rest_position = target_world
	if is_inside_tree() and get_parent() is Node3D:
		position = (get_parent() as Node3D).to_local(target_world)
	set_pose_immediate(target_world, Vector3.ZERO)
	# Fine-adjust by any residual local mesh bottom offset so visual bottom sits flush
	var vis_bottom_y: float = get_visual_bottom_world_y()
	var err_y: float = vis_bottom_y - support_top_y
	if absf(err_y) > 0.001 and absf(err_y) < 1.0:
		target_world.y -= err_y
		rest_position = target_world
		if is_inside_tree() and get_parent() is Node3D:
			position = (get_parent() as Node3D).to_local(target_world)
		set_pose_immediate(target_world, Vector3.ZERO)
	release_manual_pose_override()
	return rest_position


func _unhandled_key_input(event: InputEvent) -> void:
	if not (event is InputEventKey):
		return
	var key_event: InputEventKey = event as InputEventKey
	if not key_event.pressed or key_event.echo:
		return

	match key_event.keycode:
		KEY_Q:
			press_fill_action()
		KEY_E:
			toggle_carry_or_place()
		KEY_R:
			press_pour_action()


## Zero-fake-fill action trigger: requests a physical dip/fill pose or steps through
## FluidInteraction if bound. NEVER adds water directly; if moved away from stream,
## inverted, or lid-closed, adds strictly 0.0 L.
func press_fill_action(dt_s: float = 0.0) -> Dictionary:
	if not _manual_pose_override:
		move_under_waterfall()
	if _fluid_interaction != null and _fluid_interaction.has_method("step_bucket") and dt_s > 0.0:
		var receipt: Dictionary = _fluid_interaction.call("step_bucket", self, dt_s) as Dictionary
		return receipt
	return get_ledger_receipt()


func press_pour_action(dt_s: float = 0.0) -> Dictionary:
	if not _manual_pose_override:
		toggle_pour()
	if _fluid_interaction != null and _fluid_interaction.has_method("step_bucket") and dt_s > 0.0:
		var receipt: Dictionary = _fluid_interaction.call("step_bucket", self, dt_s) as Dictionary
		return receipt
	return get_ledger_receipt()


func move_under_waterfall() -> void:
	current_mode = BucketMode.UNDER_WATERFALL
	if not _manual_pose_override:
		_target_pos = waterfall_catch_position
		_target_tilt_x = 0.0


func toggle_carry_or_place() -> void:
	if current_mode == BucketMode.CARRY_OVER_TROUGH or current_mode == BucketMode.POURING_INTO_TROUGH:
		current_mode = BucketMode.RESTING_BY_TROUGH
		if not _manual_pose_override:
			_target_pos = rest_position
			_target_tilt_x = 0.0
	else:
		current_mode = BucketMode.CARRY_OVER_TROUGH
		if not _manual_pose_override:
			_target_pos = carry_over_trough_position
			_target_tilt_x = 0.0


func toggle_pour() -> void:
	if current_mode == BucketMode.POURING_INTO_TROUGH:
		current_mode = BucketMode.CARRY_OVER_TROUGH
		if not _manual_pose_override:
			_target_pos = carry_over_trough_position
			_target_tilt_x = 0.0
	else:
		current_mode = BucketMode.POURING_INTO_TROUGH
		if not _manual_pose_override:
			_target_pos = carry_over_trough_position
			_target_tilt_x = pour_tilt_rad


func _physics_process(delta: float) -> void:
	if delta <= 0.0:
		return

	if not _manual_pose_override:
		var next_pos: Vector3 = global_position.lerp(_target_pos, clampf(delta * move_lerp_speed, 0.0, 1.0))
		var next_tilt: float = lerpf(_current_tilt_x, _target_tilt_x, clampf(delta * tilt_lerp_speed, 0.0, 1.0))

		_linear_vel = (next_pos - _prev_pos) / delta
		var omega_x: float = (next_tilt - _prev_tilt_x) / delta
		_angular_vel = Vector3(omega_x, 0.0, 0.0)

		_prev_pos = next_pos
		_prev_tilt_x = next_tilt
		_current_tilt_x = next_tilt

		global_position = next_pos
		rotation = Vector3(_current_tilt_x, 0.0, 0.0)

	if _fluid_interaction != null and _fluid_interaction.has_method("step_bucket"):
		_fluid_interaction.call("step_bucket", self, delta)

	_sync_water_level_disc(delta)


func get_rim_center_world() -> Vector3:
	return global_transform * Vector3(0.0, bucket_height, 0.0)


func get_rim_normal_world() -> Vector3:
	var n: Vector3 = global_transform.basis.y
	if n.length_squared() < 1.0e-12:
		return Vector3.UP
	return n.normalized()


func get_lowest_spill_point_world() -> Vector3:
	var rim_center: Vector3 = get_rim_center_world()
	var n: Vector3 = get_rim_normal_world()
	var down: Vector3 = Vector3.DOWN
	var proj: Vector3 = down - n * down.dot(n)
	var dir: Vector3 = Vector3.RIGHT
	if proj.length_squared() > 1.0e-12:
		dir = proj.normalized()
	else:
		var fallback: Vector3 = global_transform.basis.x
		var tangent: Vector3 = fallback - n * fallback.dot(n)
		dir = tangent.normalized() if tangent.length_squared() > 1.0e-12 else Vector3.RIGHT
	return rim_center + dir * inner_radius


func get_breach_point_world() -> Vector3:
	return global_position


func get_point_velocity(world_point: Vector3) -> Vector3:
	var r: Vector3 = world_point - global_position
	return _linear_vel + _angular_vel.cross(r)


func apply_ledger_receipt(receipt: Dictionary) -> void:
	if receipt.is_empty():
		return
	_last_receipt = receipt.duplicate(true)
	_liquid_mass_mg = int(receipt.get("liquid_mass_mg", _liquid_mass_mg))
	_capacity_mg = maxi(int(receipt.get("capacity_mg", _capacity_mg)), 1)
	_liquid_kind = str(receipt.get("liquid_kind", _liquid_kind))
	_liquid_uid = int(receipt.get("liquid_uid", _liquid_uid))
	var state_str: String = str(receipt.get("state", "empty"))
	container_state = _parse_state_string(state_str)
	_sync_water_level_disc(0.0)


func get_ledger_receipt() -> Dictionary:
	return _last_receipt.duplicate(true)


func get_container_state_name() -> String:
	match container_state:
		ContainerState.CONTACT:
			return "contact"
		ContainerState.CARRYING:
			return "carrying"
		ContainerState.POURING:
			return "pouring"
		ContainerState.DRAINED:
			return "drained"
		_:
			return "empty"


func _parse_state_string(state_str: String) -> ContainerState:
	match state_str.to_lower():
		"contact":
			return ContainerState.CONTACT
		"carrying":
			return ContainerState.CARRYING
		"pouring":
			return ContainerState.POURING
		"drained":
			return ContainerState.DRAINED
		_:
			return ContainerState.EMPTY


func get_liquid_mass_mg() -> int:
	return _liquid_mass_mg


func get_liquid_mass_kg() -> float:
	return float(_liquid_mass_mg) * 1.0e-6


func get_total_mass_kg() -> float:
	return maxf(dry_mass_kg, 0.05) + get_liquid_mass_kg()


func get_arm_load_force_n() -> float:
	return get_total_mass_kg() * GRAVITY_M_S2


func get_arm_load_torque_nm() -> float:
	return get_arm_load_force_n() * maxf(arm_lever_m, 0.0)


func get_liquid_uid() -> int:
	return _liquid_uid


func get_volume_liters() -> float:
	return float(_liquid_mass_mg) / (_density_for_kind(_liquid_kind) * 1000.0)


func _density_for_kind(kind: String) -> float:
	match kind.to_lower():
		"oil":
			return 850.0
		"brine", "dye":
			return 1120.0
		"molten", "magma", "lava":
			return 2600.0
		_:
			return 1000.0


func is_pouring() -> bool:
	if container_state == ContainerState.POURING:
		return true
	return not lid_closed and _liquid_mass_mg > 0 and get_rim_normal_world().y < 0.65


func is_catching() -> bool:
	if container_state == ContainerState.CONTACT:
		return true
	if lid_closed or get_rim_normal_world().y < INVERTED_NORMAL_Y_THRESHOLD:
		return false
	return current_mode == BucketMode.UNDER_WATERFALL and global_position.distance_to(waterfall_catch_position) < 0.35


func get_bucket_state() -> Dictionary:
	var up_axis: Vector3 = get_rim_normal_world()
	return {
		"store_id": store_id,
		"position": global_position,
		"velocity": _linear_vel,
		"up_axis": up_axis,
		"angular_velocity": _angular_vel,
		"inner_radius": inner_radius,
		"wall_thickness": wall_thickness,
		"height": bucket_height,
		"rim_center": get_rim_center_world(),
		"lowest_spill_point": get_lowest_spill_point_world(),
		"lid_closed": lid_closed,
		"breach_area_m2": breach_area_m2,
		"container_state": get_container_state_name(),
		"liquid_mass_mg": _liquid_mass_mg,
		"liquid_uid": _liquid_uid,
		"dry_mass_kg": dry_mass_kg,
		"total_mass_kg": get_total_mass_kg(),
		"arm_load_torque_nm": get_arm_load_torque_nm(),
		"enabled": true,
		"is_pouring": is_pouring(),
		"is_catching": is_catching(),
		"visual_mode": _visual_mode,
	}


func get_state_label() -> String:
	match container_state:
		ContainerState.CONTACT:
			return "接水接触中 (%.2f L)" % get_volume_liters()
		ContainerState.CARRYING:
			return "提桶携水中 (%.2f L | %.1f kg)" % [get_volume_liters(), get_total_mass_kg()]
		ContainerState.POURING:
			return "倾斜倒水中 (%.2f L)" % get_volume_liters()
		ContainerState.DRAINED:
			return "已倒空 (0.00 L)"
		_:
			return "空桶待命 (0.00 L)"


# ============================================================================
# Dynamic Interior Water Disc (`seed_water_surface.gdshader`) & Sculpted Fallback
# ============================================================================

func _build_interior_water_disc() -> void:
	if _water_level_disc != null:
		return

	_water_level_disc = MeshInstance3D.new()
	_water_level_disc.name = "DynamicBucketWaterDisc"
	_water_level_disc.mesh = _build_tessellated_disc_mesh(maxf(inner_radius * 0.90, 0.08), 20, 2)
	_water_level_disc.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_water_level_disc.visible = false

	if ResourceLoader.exists(WATER_SURFACE_SHADER_PATH):
		var wsh: Resource = ResourceLoader.load(WATER_SURFACE_SHADER_PATH)
		if wsh is Shader:
			_water_height_tex = _make_field_texture(Color(0.0, 0.35, 0.0, 0.0))
			_water_vel_tex = _make_field_texture(Color(0.0, 0.0, 0.0, 0.0))
			_water_surface_mat = ShaderMaterial.new()
			_water_surface_mat.shader = wsh as Shader
			_water_surface_mat.set_shader_parameter("physical_height_tex", _water_height_tex)
			_water_surface_mat.set_shader_parameter("physical_velocity_tex", _water_vel_tex)
			_water_surface_mat.set_shader_parameter("wave_amplitude_m", 0.006)
			_water_surface_mat.set_shader_parameter("refraction_strength", 0.012)
			_water_surface_mat.set_shader_parameter("shore_foam_depth_m", 0.08)
			_water_surface_mat.set_shader_parameter("daylight_factor", 0.92)
			_water_level_disc.material_override = _water_surface_mat
	if _water_level_disc.material_override == null:
		var fallback_w := StandardMaterial3D.new()
		fallback_w.albedo_color = Color(0.16, 0.56, 0.64, 0.84)
		fallback_w.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		fallback_w.roughness = 0.08
		_water_level_disc.material_override = fallback_w

	add_child(_water_level_disc)


func _sync_water_level_disc(delta: float) -> void:
	if _water_level_disc == null or not is_instance_valid(_water_level_disc):
		return
	var fill_01: float = clampf(float(_liquid_mass_mg) / float(maxi(_capacity_mg, 1)), 0.0, 1.0)
	if fill_01 <= 0.002:
		_water_level_disc.visible = false
		return

	_water_level_disc.visible = true
	var disc_y: float = lerpf(bucket_height * 0.12, bucket_height * 0.82, fill_01)
	var taper_scale: float = lerpf(0.84, 0.96, fill_01)
	_water_level_disc.position = Vector3(0.0, disc_y, 0.0)
	_water_level_disc.scale = Vector3(taper_scale, 1.0, taper_scale)

	if _water_surface_mat != null:
		_water_sim_time += maxf(delta, 0.0)
		_water_surface_mat.set_shader_parameter("sim_time", _water_sim_time)
		var gpos: Vector3 = global_position if is_inside_tree() else position
		var amp: float = 0.018 if (container_state == ContainerState.CONTACT or container_state == ContainerState.POURING) else 0.0
		_water_surface_mat.set_shader_parameter("bucket_scoop_impulse", Vector4(gpos.x, gpos.z, amp, fmod(_water_sim_time, 1.0)))


func _make_field_texture(fill_color: Color) -> ImageTexture:
	var img: Image = Image.create(4, 4, false, Image.FORMAT_RGBAF)
	img.fill(fill_color)
	return ImageTexture.create_from_image(img)


func _build_tessellated_disc_mesh(radius: float, radial_segs: int, ring_count: int) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rings: int = maxi(ring_count, 1)
	var segs: int = maxi(radial_segs, 8)
	var center := Vector3.ZERO
	var r_step: float = radius / float(rings)

	for i: int in range(segs):
		var a0: float = float(i) * (TAU / float(segs))
		var a1: float = float((i + 1) % segs) * (TAU / float(segs))
		var p0 := Vector3(cos(a0) * r_step, 0.0, sin(a0) * r_step)
		var p1 := Vector3(cos(a1) * r_step, 0.0, sin(a1) * r_step)
		_emit_water_tri(st, center, p0, p1)

		for r_i: int in range(1, rings):
			var r_in: float = float(r_i) * r_step
			var r_out_ring: float = float(r_i + 1) * r_step
			var q0 := Vector3(cos(a0) * r_in, 0.0, sin(a0) * r_in)
			var q1 := Vector3(cos(a1) * r_in, 0.0, sin(a1) * r_in)
			var q2 := Vector3(cos(a1) * r_out_ring, 0.0, sin(a1) * r_out_ring)
			var q3 := Vector3(cos(a0) * r_out_ring, 0.0, sin(a0) * r_out_ring)
			_emit_water_tri(st, q0, q3, q2)
			_emit_water_tri(st, q0, q2, q1)

	return st.commit()


func _emit_water_tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3) -> void:
	st.set_normal(Vector3.UP)
	st.set_uv(Vector2(a.x + 0.5, a.z + 0.5))
	st.add_vertex(a)
	st.set_normal(Vector3.UP)
	st.set_uv(Vector2(b.x + 0.5, b.z + 0.5))
	st.add_vertex(b)
	st.set_normal(Vector3.UP)
	st.set_uv(Vector2(c.x + 0.5, c.z + 0.5))
	st.add_vertex(c)


func _build_sculpted_oak_bucket_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var segs: int = 16
	var r_bot_out: float = (inner_radius + wall_thickness) * 0.88
	var r_top_out: float = inner_radius + wall_thickness
	var r_bot_in: float = inner_radius * 0.86
	var r_top_in: float = inner_radius
	var y_bot: float = 0.0
	var y_floor: float = wall_thickness * 0.85
	var y_top: float = bucket_height

	var oak_a := Color(0.54, 0.36, 0.20, 1.0)
	var oak_b := Color(0.46, 0.30, 0.16, 1.0)
	var oak_in := Color(0.38, 0.25, 0.13, 1.0)

	for i: int in range(segs):
		var a0: float = float(i) * (TAU / float(segs))
		var a1: float = float((i + 1) % segs) * (TAU / float(segs))
		var c0: float = cos(a0)
		var s0: float = sin(a0)
		var c1: float = cos(a1)
		var s1: float = sin(a1)
		var col: Color = oak_a if i % 2 == 0 else oak_b

		var bo0 := Vector3(c0 * r_bot_out, y_bot, s0 * r_bot_out)
		var bo1 := Vector3(c1 * r_bot_out, y_bot, s1 * r_bot_out)
		var to0 := Vector3(c0 * r_top_out, y_top, s0 * r_top_out)
		var to1 := Vector3(c1 * r_top_out, y_top, s1 * r_top_out)
		var bi0 := Vector3(c0 * r_bot_in, y_floor, s0 * r_bot_in)
		var bi1 := Vector3(c1 * r_bot_in, y_floor, s1 * r_bot_in)
		var ti0 := Vector3(c0 * r_top_in, y_top, s0 * r_top_in)
		var ti1 := Vector3(c1 * r_top_in, y_top, s1 * r_top_in)

		# Outer tapered stave wall
		_emit_quad(st, bo0, to0, to1, bo1, col)
		# Inner tapered stave wall
		_emit_quad(st, bi1, ti1, ti0, bi0, oak_in)
		# Top wooden rim bevel
		_emit_quad(st, to0, ti0, ti1, to1, col.lightened(0.06))
		# Interior floor & exterior base planks
		_emit_tri(st, Vector3(0.0, y_floor, 0.0), bi0, bi1, oak_in.darkened(0.08))
		_emit_tri(st, Vector3(0.0, y_bot, 0.0), bo1, bo0, oak_b.darkened(0.16))

	st.generate_normals()
	return st.commit()


func _build_sculpted_iron_hoops_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var iron_col := Color(0.22, 0.24, 0.27, 1.0)
	var segs: int = 16
	var r_bot_out: float = (inner_radius + wall_thickness) * 0.88
	var r_top_out: float = inner_radius + wall_thickness

	# Dual wrought-iron hoops hugging the tapered staves
	for h_frac: float in [0.22, 0.78]:
		var y0: float = bucket_height * h_frac - 0.028
		var y1: float = bucket_height * h_frac + 0.028
		var r0: float = lerpf(r_bot_out, r_top_out, clampf(y0 / bucket_height, 0.0, 1.0)) + 0.012
		var r1: float = lerpf(r_bot_out, r_top_out, clampf(y1 / bucket_height, 0.0, 1.0)) + 0.012
		var r0_in: float = r0 - 0.016
		var r1_in: float = r1 - 0.016
		for i: int in range(segs):
			var a0: float = float(i) * (TAU / float(segs))
			var a1: float = float((i + 1) % segs) * (TAU / float(segs))
			var p00 := Vector3(cos(a0) * r0, y0, sin(a0) * r0)
			var p01 := Vector3(cos(a1) * r0, y0, sin(a1) * r0)
			var p10 := Vector3(cos(a0) * r1, y1, sin(a0) * r1)
			var p11 := Vector3(cos(a1) * r1, y1, sin(a1) * r1)
			var q10 := Vector3(cos(a0) * r1_in, y1, sin(a0) * r1_in)
			var q11 := Vector3(cos(a1) * r1_in, y1, sin(a1) * r1_in)
			var q00 := Vector3(cos(a0) * r0_in, y0, sin(a0) * r0_in)
			var q01 := Vector3(cos(a1) * r0_in, y0, sin(a1) * r0_in)
			_emit_quad(st, p00, p10, p11, p01, iron_col)
			_emit_quad(st, p10, q10, q11, p11, iron_col.lightened(0.08))
			_emit_quad(st, q00, p00, p01, q01, iron_col.darkened(0.14))

	# Arched iron bail handle spanning the rim
	var bail_segs: int = 10
	var bail_r: float = r_top_out + 0.015
	for b_i: int in range(bail_segs):
		var t0: float = float(b_i) / float(bail_segs)
		var t1: float = float(b_i + 1) / float(bail_segs)
		var ang0: float = t0 * PI
		var ang1: float = t1 * PI
		var v0 := Vector3(cos(ang0) * bail_r, bucket_height + sin(ang0) * (bucket_height * 0.45), 0.0)
		var v1 := Vector3(cos(ang1) * bail_r, bucket_height + sin(ang1) * (bucket_height * 0.45), 0.0)
		_append_wire_segment(st, v0, v1, 0.014, iron_col)

	st.generate_normals()
	return st.commit()


func _append_wire_segment(st: SurfaceTool, p0: Vector3, p1: Vector3, rad: float, col: Color) -> void:
	var delta: Vector3 = p1 - p0
	if delta.length_squared() < 1e-6:
		return
	var dir: Vector3 = delta.normalized()
	var ref: Vector3 = Vector3.BACK if absf(dir.z) < 0.85 else Vector3.UP
	var u_ax: Vector3 = dir.cross(ref).normalized() * rad
	var v_ax: Vector3 = dir.cross(u_ax).normalized() * rad
	var ring0: Array[Vector3] = [p0 + u_ax, p0 + v_ax, p0 - u_ax, p0 - v_ax]
	var ring1: Array[Vector3] = [p1 + u_ax, p1 + v_ax, p1 - u_ax, p1 - v_ax]
	for k: int in range(4):
		var kn: int = (k + 1) % 4
		_emit_quad(st, ring0[k], ring1[k], ring1[kn], ring0[kn], col)


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	_emit_tri(st, a, c, b, col)
	_emit_tri(st, a, d, c, col)


func _emit_tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, col: Color) -> void:
	st.set_smooth_group(-1)
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(b)
	st.set_color(col)
	st.add_vertex(c)


func _catalog_file_exists(res_path: String) -> bool:
	if FileAccess.file_exists(res_path):
		return true
	var abs_p: String = ProjectSettings.globalize_path(res_path)
	return FileAccess.file_exists(abs_p)


func _count_box_meshes(node: Node) -> int:
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += _count_box_meshes(child)
	return count

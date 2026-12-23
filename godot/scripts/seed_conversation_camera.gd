class_name SeedConversationCamera
extends Node3D

## A temporary camera on the live actors. The player camera, orbit, and
## perspective remain available exactly as they were when the dialogue began.
const EYE_HEIGHT_FALLBACK: float = 1.59
const CAMERA_FOV: float = 52.0
const CLEARANCE_M: float = 0.16
const MIN_CAMERA_ARM_M: float = 0.9

var _camera: Camera3D = null
var _previous_camera: Camera3D = null
var _player: PlayerController = null
var _target: Node3D = null
var _target_skeleton: Skeleton3D = null
var _target_head: int = -1
var _fallback_position: Vector3 = Vector3.INF
var _hero_visual: Node3D = null
var _hero_rotation: Vector3 = Vector3.ZERO
var _viewmodel: Node3D = null
var _viewmodel_was_visible: bool = false
var _shadow_only_meshes: Array[GeometryInstance3D] = []
var _side: float = 1.0


func _ready() -> void:
	set_physics_process(false)


func begin(player: PlayerController, target: Node3D, fallback_position: Vector3 = Vector3.INF) -> bool:
	end()
	if not is_inside_tree() or not is_instance_valid(player) or not player.is_inside_tree():
		return false
	if not is_instance_valid(player.camera) or player.get_viewport() != get_viewport():
		return false
	if is_instance_valid(target) and target.is_inside_tree() and target.get_viewport() == get_viewport():
		_target = target
		var rig: AvatarRig = target.get_node_or_null("NpcAppearanceV2Root/NpcAvatarRigV2") as AvatarRig
		if rig != null and rig.skeleton != null:
			_target_skeleton = rig.skeleton
			_target_head = _target_skeleton.find_bone("head")
	elif not fallback_position.is_finite():
		return false

	_player = player
	_fallback_position = fallback_position
	_previous_camera = get_viewport().get_camera_3d()
	if _previous_camera == null:
		_previous_camera = player.camera
	if _camera == null:
		_camera = Camera3D.new()
		_camera.name = "OverShoulder"
		_camera.top_level = true
		add_child(_camera)
	_camera.cull_mask = _previous_camera.cull_mask
	_camera.environment = _previous_camera.environment
	_camera.attributes = _previous_camera.attributes
	_camera.near = 0.06
	_camera.far = _previous_camera.far
	_camera.fov = CAMERA_FOV
	_side = 1.0
	if not _place_camera():
		end()
		return false

	_hero_visual = player.get_node_or_null("AvatarVisual") as Node3D
	if _hero_visual != null:
		_hero_rotation = _hero_visual.rotation
		var actor_direction: Vector3 = _horizontal_direction()
		var local_direction: Vector3 = player.global_basis.inverse() * actor_direction
		_hero_visual.rotation.y = atan2(local_direction.x, local_direction.z)
		_reveal_shadow_meshes(_hero_visual)
	_viewmodel = player.get_viewmodel_root()
	if is_instance_valid(_viewmodel):
		_viewmodel_was_visible = _viewmodel.visible
		_viewmodel.hide()
	_camera.make_current()
	set_physics_process(true)
	return true


func end() -> void:
	set_physics_process(false)
	if is_instance_valid(_camera) and _camera.is_current():
		if is_instance_valid(_previous_camera) and _previous_camera.is_inside_tree():
			_previous_camera.make_current()
		else:
			_camera.clear_current()
	if is_instance_valid(_hero_visual):
		_hero_visual.rotation = _hero_rotation
	for mesh: GeometryInstance3D in _shadow_only_meshes:
		if is_instance_valid(mesh):
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
	_shadow_only_meshes.clear()
	if is_instance_valid(_viewmodel):
		_viewmodel.visible = _viewmodel_was_visible
	_viewmodel = null
	_hero_visual = null
	_previous_camera = null
	_player = null
	_target = null
	_target_skeleton = null
	_target_head = -1
	_fallback_position = Vector3.INF


func is_active() -> bool:
	return is_instance_valid(_camera) and _camera.is_current() and is_instance_valid(_player)


func _exit_tree() -> void:
	end()


func _physics_process(_delta: float) -> void:
	if not is_active() or not _place_camera():
		end()


func _place_camera() -> bool:
	var target_pos: Vector3 = _speaker_position()
	if not target_pos.is_finite():
		return false
	var direction: Vector3 = _horizontal_direction()
	var shoulder: Vector3 = direction.cross(Vector3.UP)
	var hero_eye: Vector3 = _player.global_position + Vector3.UP * minf(_player.get_eye_height(), 1.74)
	var eye_distance: float = Vector2(target_pos.x - hero_eye.x, target_pos.z - hero_eye.z).length()
	var arm: float = clampf(2.05 - eye_distance * 0.16, 1.28, 1.9)
	var origin: Vector3 = hero_eye + Vector3.UP * 0.09
	var exclude: Array[RID] = [_player.get_rid()]
	if is_instance_valid(_target):
		if _target is CollisionObject3D:
			exclude.append((_target as CollisionObject3D).get_rid())
		var collider: CollisionObject3D = _target.get_node_or_null("NpcInteractCollider") as CollisionObject3D
		if collider != null:
			exclude.append(collider.get_rid())
	var space: PhysicsDirectSpaceState3D = get_world_3d().direct_space_state
	if space == null:
		return false
	var camera_position: Vector3 = _try_shoulder(space, origin, target_pos, direction, shoulder * _side, arm, exclude)
	if not camera_position.is_finite():
		camera_position = _try_shoulder(space, origin, target_pos, direction, shoulder * -_side, arm, exclude)
		if not camera_position.is_finite():
			return false
		_side = -_side
	_camera.global_position = camera_position
	var gaze: Vector3 = hero_eye.lerp(target_pos, 0.64)
	gaze.y = target_pos.y - (0.16 + eye_distance * 0.035)
	_camera.look_at(gaze, Vector3.UP)
	return true


func _try_shoulder(
	space: PhysicsDirectSpaceState3D, origin: Vector3, target: Vector3,
	direction: Vector3, shoulder: Vector3, arm: float, exclude: Array[RID]
) -> Vector3:
	var desired: Vector3 = origin - direction * arm + shoulder * 0.66
	var query := PhysicsRayQueryParameters3D.create(origin, desired, 0xFFFFFFFF, exclude)
	query.hit_from_inside = true
	var obstruction: Dictionary = space.intersect_ray(query)
	if not obstruction.is_empty():
		var contact: Vector3 = obstruction["position"] as Vector3
		var clear_length: float = origin.distance_to(contact) - CLEARANCE_M
		if clear_length < MIN_CAMERA_ARM_M:
			return Vector3.INF
		desired = origin + (desired - origin).normalized() * clear_length
	query.from = desired
	query.to = target
	if not space.intersect_ray(query).is_empty():
		return Vector3.INF
	return desired


func _speaker_position() -> Vector3:
	if is_instance_valid(_target_skeleton) and _target_head >= 0:
		return _target_skeleton.global_transform * _target_skeleton.get_bone_global_pose(_target_head).origin + Vector3.UP * 0.05
	var feet: Vector3 = _target.global_position if is_instance_valid(_target) else _fallback_position
	return feet + Vector3.UP * EYE_HEIGHT_FALLBACK if feet.is_finite() else Vector3.INF


func _horizontal_direction() -> Vector3:
	var forward: Vector3 = _speaker_position() - _player.global_position
	forward.y = 0.0
	if forward.length_squared() < 0.04:
		forward = -_player.camera.global_basis.z
		forward.y = 0.0
	if forward.is_zero_approx():
		return Vector3.FORWARD
	return forward.normalized()


func _reveal_shadow_meshes(node: Node) -> void:
	if node is GeometryInstance3D:
		var mesh: GeometryInstance3D = node as GeometryInstance3D
		if mesh.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
			_shadow_only_meshes.append(mesh)
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	for child: Node in node.get_children():
		_reveal_shadow_meshes(child)

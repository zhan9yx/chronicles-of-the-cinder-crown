class_name CombatCamera
extends Node3D

## Combat camera rig supporting ghost-free 1P / 3P / Tactical mode switching,
## anti-wall-clip spring tightening, target lock-on with LOS grace timeout,
## and mandatory muzzle-origin line-of-sight verification for over-the-shoulder aiming
## (M3 Wave 310 Seat 310A).

signal mode_changed(mode: int, mode_name: String)
signal lock_changed(locked: bool, target_id: String)

enum CameraMode {
	FIRST_PERSON = 0,
	THIRD_PERSON = 1,
	TACTICAL = 2,
}

const MODE_PRESETS: Dictionary = {
	CameraMode.FIRST_PERSON: {
		"name": "first_person",
		"arm_length": 0.0,
		"pivot_height": 1.62,
		"shoulder_x": 0.0,
		"fov": 78.0,
		"avatar_visible": false,
	},
	CameraMode.THIRD_PERSON: {
		"name": "third_person",
		"arm_length": 3.4,
		"pivot_height": 1.72,
		"shoulder_x": 0.55,
		"fov": 68.0,
		"avatar_visible": true,
	},
	CameraMode.TACTICAL: {
		"name": "tactical",
		"arm_length": 7.6,
		"pivot_height": 2.45,
		"shoulder_x": 0.0,
		"fov": 58.0,
		"avatar_visible": true,
	},
}

@export var min_pitch_deg: float = -58.0
@export var max_pitch_deg: float = 42.0
@export var min_wall_clearance: float = 0.25
@export var wall_skin_margin: float = 0.18
@export var max_lock_distance: float = 28.0
@export var lock_los_grace_sec: float = 0.65

var _mode: int = CameraMode.THIRD_PERSON
var _yaw_rad: float = 0.0
var _pitch_rad: float = deg_to_rad(-14.0)
var _effective_arm_length: float = 3.4
var _avatar_visible: bool = true
var _fov: float = 68.0
var _ghost_frames_cleared: int = 0

var _locked_target_id: String = ""
var _locked_target_pos: Vector3 = Vector3.ZERO
var _lock_los_lost_timer: float = 0.0


func set_mode(new_mode: int) -> Dictionary:
	var clamped: int = clampi(new_mode, CameraMode.FIRST_PERSON, CameraMode.TACTICAL)
	var preset: Dictionary = MODE_PRESETS.get(clamped, MODE_PRESETS[CameraMode.THIRD_PERSON])
	_mode = clamped
	# Ghost-free snap: immediately reconcile arm length, FOV, and avatar visibility
	# so 1P never renders residual 3P head/torso geometry or wall-clipped ghosts.
	_effective_arm_length = float(preset.get("arm_length", 3.4))
	_fov = float(preset.get("fov", 68.0))
	_avatar_visible = bool(preset.get("avatar_visible", true))
	_ghost_frames_cleared += 1
	var mode_name: String = str(preset.get("name", "third_person"))
	mode_changed.emit(_mode, mode_name)
	return get_camera_state()


func cycle_mode() -> int:
	var next_mode: int = (_mode + 1) % 3
	set_mode(next_mode)
	return _mode


func get_mode() -> int:
	return _mode


func get_mode_name() -> String:
	var preset: Dictionary = MODE_PRESETS.get(_mode, MODE_PRESETS[CameraMode.THIRD_PERSON])
	return str(preset.get("name", "third_person"))


func is_avatar_visible() -> bool:
	return _avatar_visible


func set_orbit_angles(yaw_rad: float, pitch_rad: float) -> void:
	_yaw_rad = yaw_rad
	_pitch_rad = clampf(pitch_rad, deg_to_rad(min_pitch_deg), deg_to_rad(max_pitch_deg))


func apply_look_delta(look_delta: Vector2) -> void:
	_yaw_rad -= look_delta.x
	_pitch_rad = clampf(
		_pitch_rad - look_delta.y,
		deg_to_rad(min_pitch_deg),
		deg_to_rad(max_pitch_deg)
	)


func get_camera_state() -> Dictionary:
	var preset: Dictionary = MODE_PRESETS.get(_mode, MODE_PRESETS[CameraMode.THIRD_PERSON])
	return {
		"mode": str(preset.get("name", "third_person")),
		"mode_enum": _mode,
		"yaw_rad": _yaw_rad,
		"pitch_rad": _pitch_rad,
		"arm_length": _effective_arm_length,
		"target_arm_length": float(preset.get("arm_length", 3.4)),
		"shoulder_x": float(preset.get("shoulder_x", 0.0)),
		"fov": _fov,
		"avatar_visible": _avatar_visible,
		"locked_target_id": _locked_target_id,
		"ghost_frames_cleared": _ghost_frames_cleared,
	}


## Resolve world camera position with anti-wall-clip tightening.
## If `wall_hit_distance >= 0.0`, tightens the spring arm so the camera never clips into geometry.
func resolve_camera_position(
	actor_origin: Vector3,
	wall_hit_distance: float = -1.0
) -> Dictionary:
	var preset: Dictionary = MODE_PRESETS.get(_mode, MODE_PRESETS[CameraMode.THIRD_PERSON])
	var pivot_height: float = float(preset.get("pivot_height", 1.72))
	var shoulder_x: float = float(preset.get("shoulder_x", 0.0))
	var desired_length: float = float(preset.get("arm_length", 3.4))

	var yaw_basis: Basis = Basis(Vector3.UP, _yaw_rad)
	var orbit_basis: Basis = yaw_basis * Basis(Vector3.RIGHT, _pitch_rad)
	var pivot_pos: Vector3 = actor_origin + Vector3(0.0, pivot_height, 0.0) + yaw_basis * Vector3(shoulder_x, 0.0, 0.0)

	var clamped_length: float = desired_length
	var wall_clipped: bool = false
	if desired_length > 0.0 and wall_hit_distance >= 0.0 and wall_hit_distance < desired_length:
		clamped_length = maxf(min_wall_clearance, wall_hit_distance - wall_skin_margin)
		clamped_length = minf(clamped_length, desired_length)
		wall_clipped = true

	_effective_arm_length = clamped_length
	var back_dir: Vector3 = orbit_basis * Vector3(0.0, 0.0, 1.0)
	var cam_pos: Vector3 = pivot_pos + back_dir * clamped_length

	return {
		"pivot_pos": pivot_pos,
		"camera_pos": cam_pos,
		"effective_arm_length": clamped_length,
		"wall_clipped": wall_clipped,
		"forward_dir": (orbit_basis * Vector3(0.0, 0.0, -1.0)).normalized(),
	}


func acquire_lock(
	target_id: String,
	target_pos: Vector3,
	actor_pos: Vector3,
	has_los: bool
) -> bool:
	if target_id.strip_edges().is_empty() or not has_los:
		return false
	if actor_pos.distance_to(target_pos) > max_lock_distance:
		return false
	_locked_target_id = target_id
	_locked_target_pos = target_pos
	_lock_los_lost_timer = 0.0
	_aim_yaw_towards(actor_pos, target_pos)
	lock_changed.emit(true, _locked_target_id)
	return true


func release_lock() -> void:
	if _locked_target_id.is_empty():
		return
	_locked_target_id = ""
	_lock_los_lost_timer = 0.0
	lock_changed.emit(false, "")


func update_lock(
	actor_pos: Vector3,
	target_pos: Vector3,
	has_los: bool,
	delta: float
) -> Dictionary:
	if _locked_target_id.is_empty():
		return {"locked": false, "target_id": "", "reason": "no_lock"}

	if actor_pos.distance_to(target_pos) > max_lock_distance:
		release_lock()
		return {"locked": false, "target_id": "", "reason": "out_of_range"}

	if not has_los:
		_lock_los_lost_timer += maxf(0.0, delta)
		if _lock_los_lost_timer >= lock_los_grace_sec:
			release_lock()
			return {"locked": false, "target_id": "", "reason": "los_lost"}
	else:
		_lock_los_lost_timer = 0.0
		_locked_target_pos = target_pos
		_aim_yaw_towards(actor_pos, target_pos)

	return {
		"locked": true,
		"target_id": _locked_target_id,
		"los_lost_timer": _lock_los_lost_timer,
	}


## Mandatory 310A invariant:
## Even when an over-the-shoulder camera sees `camera_hit_point`, the shot MUST also have
## unobstructed line-of-sight from the character's weapon/hand `muzzle_origin`.
## Supports both live PhysicsDirectSpaceState3D and headless synthetic AABB blockers.
func verify_aim_line_of_sight(
	camera_origin: Vector3,
	camera_hit_point: Vector3,
	muzzle_origin: Vector3,
	world_space_state: Variant = null,
	synthetic_blockers: Array = [],
	exclude_rids: Array = []
) -> Dictionary:
	var cam_block: Dictionary = _trace_segment(camera_origin, camera_hit_point, world_space_state, synthetic_blockers, exclude_rids)
	var camera_visible: bool = not bool(cam_block.get("blocked", false))

	var muzzle_block: Dictionary = _trace_segment(muzzle_origin, camera_hit_point, world_space_state, synthetic_blockers, exclude_rids)
	if bool(muzzle_block.get("blocked", false)):
		return {
			"can_hit": false,
			"blocked": true,
			"camera_visible": camera_visible,
			"reason": "muzzle_los_blocked",
			"blocker_id": str(muzzle_block.get("blocker_id", "wall")),
			"blocked_point": muzzle_block.get("hit_point", muzzle_origin),
			"aim_point": camera_hit_point,
		}

	return {
		"can_hit": true,
		"blocked": false,
		"camera_visible": camera_visible,
		"reason": "clear",
		"blocker_id": "",
		"blocked_point": Vector3.ZERO,
		"aim_point": camera_hit_point,
	}


func _aim_yaw_towards(from_pos: Vector3, to_pos: Vector3) -> void:
	var delta_xz: Vector3 = to_pos - from_pos
	delta_xz.y = 0.0
	if delta_xz.length_squared() <= 0.0001:
		return
	# Godot forward is -Z, so yaw around +Y aligns -Z toward delta_xz.
	_yaw_rad = atan2(-delta_xz.x, -delta_xz.z)


func _trace_segment(
	seg_start: Vector3,
	seg_end: Vector3,
	world_space_state: Variant,
	synthetic_blockers: Array,
	exclude_rids: Array
) -> Dictionary:
	# 1. Check synthetic AABB blockers (deterministic headless & unit test support).
	var closest_t: float = 2.0
	var closest_id: String = ""
	var closest_point: Vector3 = Vector3.ZERO
	for item: Variant in synthetic_blockers:
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var box_variant: Variant = d.get("aabb", null)
		if not (box_variant is AABB):
			continue
		var box: AABB = box_variant as AABB
		var hit_variant: Variant = box.intersects_segment(seg_start, seg_end)
		if hit_variant != null and hit_variant is Vector3:
			var hit_pt: Vector3 = hit_variant as Vector3
			var total_len: float = seg_start.distance_to(seg_end)
			var dist: float = seg_start.distance_to(hit_pt)
			# Ignore hits at the exact target endpoint (within 2 cm) so hitting the target itself is not self-occlusion.
			if total_len > 0.001 and dist < total_len - 0.02:
				var t: float = dist / total_len
				if t < closest_t:
					closest_t = t
					closest_id = str(d.get("id", "blocker"))
					closest_point = hit_pt

	if closest_t <= 1.0:
		return {
			"blocked": true,
			"blocker_id": closest_id,
			"hit_point": closest_point,
		}

	# 2. Check live Godot PhysicsDirectSpaceState3D when provided.
	if world_space_state != null and world_space_state is PhysicsDirectSpaceState3D:
		var space: PhysicsDirectSpaceState3D = world_space_state as PhysicsDirectSpaceState3D
		var query: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(seg_start, seg_end)
		query.exclude = exclude_rids
		var hit: Dictionary = space.intersect_ray(query)
		if not hit.is_empty():
			var hit_pos: Vector3 = hit.get("position", seg_end) as Vector3
			if hit_pos.distance_to(seg_end) > 0.05:
				var collider: Object = hit.get("collider", null)
				var cid: String = str(collider.name) if (collider is Node) else "physics_body"
				return {
					"blocked": true,
					"blocker_id": cid,
					"hit_point": hit_pos,
				}

	return {"blocked": false}

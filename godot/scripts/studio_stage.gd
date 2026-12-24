extends SubViewportContainer

## The studio owns the entire preview tree. Nothing here binds an inventory,
## a playable actor or the running world's camera, lighting and input map.
const Room := preload("res://scripts/studio_stage_set.gd")
const Actor := preload("res://scripts/studio_stage_avatar.gd")
const ThirdArmory := preload("res://scripts/seed_third_armory.gd")
const FRAMES := {
	"full": Vector2(0.515, 1.23),
	"half": Vector2(0.764, 0.64),
	"face": Vector2(0.927, 0.29),
}
const ACTIONS := {
	"idle": "idle", "walk": "walk", "run": "run",
	"sword_draw": "1h_sword", "bow": "bow_ranged", "cast": "magic_hands",
}
const PROPS := {
	"sword_draw": "c9_wpn_dawn_giltridge_longsword",
	"bow": "c2_wep_steppe_horn_cavalry_recurve_bow",
}

var viewport_3d := SubViewport.new()
var camera := Camera3D.new()
var assembler := CharacterAssembler.new()
var rig := AvatarRig.new()
var _room := Room.new()
var _actor := Actor.new()
var _pivot := Node3D.new()
var _armory := ThirdArmory.new()
var _hydrator := SeedAssetHydrator.new()
var _mount := {}
var _recipe := {}
var _outfit := true
var _hide_helmet := false
var _pose := "idle"
var _lighting := "candle"
var _framing := "full"
var _manual := false
var _clock := 0.0
var _time := 0.0
var _height := 1.79
var _camera_goal := Vector3.ZERO
var _pose_ok := true


func _ready() -> void:
	stretch = true
	clip_contents = true
	mouse_filter = Control.MOUSE_FILTER_STOP
	mouse_default_cursor_shape = Control.CURSOR_DRAG
	viewport_3d.name = "StudioViewport"
	viewport_3d.own_world_3d = true
	viewport_3d.render_target_update_mode = SubViewport.UPDATE_WHEN_VISIBLE
	viewport_3d.msaa_3d = Viewport.MSAA_2X
	add_child(viewport_3d)
	_room.name = "StoneAlcove"
	viewport_3d.add_child(_room)
	_pivot.name = "Turntable"
	_pivot.rotation.y = deg_to_rad(12.0)
	viewport_3d.add_child(_pivot)
	camera.name = "PortraitCamera"
	camera.fov = 31.0
	camera.near = 0.035
	camera.far = 20.0
	viewport_3d.add_child(camera)
	camera.make_current()
	rig.name = "StudioAvatar"
	_pivot.add_child(rig)
	rig.initialize_rig_v2("standard")
	assembler.name = "StudioAssembler"
	viewport_3d.add_child(assembler)
	assembler.bind_avatar(rig, null, "studio_preview")
	_actor.bind(rig, assembler)
	resized.connect(_fit_camera)
	_fit_camera()
	camera.position = _camera_goal


func apply_recipe(recipe: Dictionary) -> Dictionary:
	if not is_node_ready():
		return {"ok": false, "error": "stage_not_ready"}
	var result := _actor.apply(recipe, _outfit, _hide_helmet)
	if not result.get("ok", false):
		return result
	_recipe = recipe.duplicate(true)
	_height = result.height_m
	_fit_camera()
	_evaluate_pose(0.0)
	return result


func apply_wardrobe(preview: Dictionary) -> Dictionary:
	var updated := _recipe.duplicate(true)
	updated.wardrobe = preview
	return apply_recipe(updated)


func set_outfit_visible(enabled: bool) -> bool:
	if _outfit != enabled:
		if not _recipe.is_empty() and not _actor.apply(_recipe, enabled, _hide_helmet).ok:
			return false
		_outfit = enabled
	return true


func set_helmet_hidden(hidden: bool) -> bool:
	if _hide_helmet != hidden:
		if not _recipe.is_empty() and not _actor.apply(_recipe, _outfit, hidden).ok:
			return false
		_hide_helmet = hidden
	return true


func set_lighting(id: String) -> bool:
	if not _room.set_lighting(id):
		return false
	_lighting = id
	return true


func set_pose(id: String) -> bool:
	if not ACTIONS.has(id):
		return false
	if id != _pose:
		rig.clear_grip_pose()
		_release_prop()
		_pose = id
		_time = 0.0
		if PROPS.has(id):
			var profile := _armory.resolve(PROPS[id])
			if not profile.is_empty():
				var side := "L" if profile.primary_side == "left" else "R"
				_mount = _armory.prepare(_hydrator, rig.skeleton, profile, side)
				if not _mount.is_empty():
					rig.skeleton.add_child(_mount.anchor)
	_evaluate_pose(0.0)
	return _pose_ok


func _release_prop() -> void:
	if not _mount.is_empty():
		_hydrator.release_hydrated_hierarchy(_mount.node)
		_mount.anchor.free()
		_mount.clear()


func _exit_tree() -> void:
	_release_prop()
	_hydrator.clear_cache()


func _evaluate_pose(delta: float) -> void:
	# Explicit loop prevents combat previews from freezing in cancel_window.
	var result := rig.apply_action_pose(ACTIONS[_pose], _time * (0.56 if _pose in ["sword_draw", "bow", "cast"] else 1.0),
		{"loop_combat": true})
	_pose_ok = result.get("ok", true)
	if not _mount.is_empty():
		if _pose == "bow":
			_armory.play("draw", smoothstep(-0.8, 0.8, -cos(TAU * _time / 2.4)))
			_armory.step({"main": _mount}, delta)
		elif _pose == "sword_draw":
			# Slide the dominant grip from the opposite hip to a raised guard.
			# Use the rig's reach-limited two-link solve, never translate the blade
			# independently from its palm or displace the shoulder joint.
			var lift := smoothstep(-0.72, 0.72, -cos(TAU * _time / 2.6))
			var grip := Vector3(-0.11, 1.02, 0.2).lerp(Vector3(0.38, 1.38, 0.43), lift)
			var blade := Basis.from_euler(Vector3(1.97 - lift * 1.74, -0.58 + lift * 0.75, 0.72 - lift * 1.1))
			rig.pose_grip_targets({"R": Transform3D(blade * _mount.rest_pitch.inverse(), grip)}, false)
	assembler.step(minf(delta, 0.033), Vector3.ZERO, Vector3(0.4, 0.0, -0.8))


func _process(delta: float) -> void:
	if not is_visible_in_tree():
		return
	_clock += delta
	_time += delta
	_room.animate(_clock)
	if not _recipe.is_empty():
		_evaluate_pose(delta)
	camera.position = camera.position.lerp(_camera_goal, 1.0 - exp(-delta * 12.0))


func set_framing(id: String) -> bool:
	if not FRAMES.has(id):
		return false
	_manual = false
	_framing = id
	_fit_camera()
	return true


func _fit_camera() -> void:
	if _manual:
		return
	var frame: Vector2 = FRAMES[_framing]
	var aspect := maxf(size.x, 1.0) / maxf(size.y, 1.0)
	var minimum_width := 0.48 if _framing != "face" else 0.19
	var visible_span := _height * maxf(frame.y, minimum_width / maxf(aspect, 0.25))
	_camera_goal = Vector3(0, _height * frame.x, visible_span / (2.0 * tan(deg_to_rad(camera.fov * 0.5))) + 0.1)


func rotate_by(radians: float) -> void:
	_pivot.rotation.y = wrapf(_pivot.rotation.y + radians, -PI, PI)


func _take_camera() -> void:
	if not _manual:
		_manual = true
		_camera_goal = camera.position


func zoom_by(factor: float) -> void:
	if factor <= 0.0 or not is_finite(factor):
		return
	_take_camera()
	_camera_goal.z = clampf(_camera_goal.z / factor, 0.4, 10.0)


func pan_by(pixels: Vector2) -> void:
	_take_camera()
	var scale_m := 2.0 * _camera_goal.z * tan(deg_to_rad(camera.fov * 0.5)) / maxf(size.y, 1.0)
	_camera_goal.x = clampf(_camera_goal.x - pixels.x * scale_m, -0.85, 0.85)
	_camera_goal.y = clampf(_camera_goal.y + pixels.y * scale_m, 0.05, _height + 0.2)


func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		if event.button_mask & MOUSE_BUTTON_MASK_LEFT:
			rotate_by(event.relative.x * TAU / maxf(220.0, size.x))
		elif event.button_mask & MOUSE_BUTTON_MASK_RIGHT:
			pan_by(event.relative)
		else:
			return
	elif event is InputEventMouseButton and event.pressed:
		if event.button_index == MOUSE_BUTTON_WHEEL_UP:
			zoom_by(1.13)
		elif event.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			zoom_by(1.0 / 1.13)
		elif event.double_click and event.button_index == MOUSE_BUTTON_LEFT:
			set_framing(_framing)
		else:
			return
	else:
		return
	accept_event()


func snapshot() -> Dictionary:
	return {
		"pose": _pose, "pose_ok": _pose_ok, "lighting": _lighting, "framing": _framing,
		"manual": _manual, "yaw": _pivot.rotation.y, "camera_goal": _camera_goal,
		"outfit_visible": _outfit, "helmet_hidden": _hide_helmet,
		"race_id": _recipe.get("raceId", ""), "height_m": _height,
		"prop_id": _mount.get("profile", {}).get("id", ""),
		"body": _actor.receipt.duplicate(true), "assembly": assembler.get_assembly_snapshot(),
	}

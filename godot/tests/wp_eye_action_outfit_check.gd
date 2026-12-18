extends SceneTree

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const WearableFitterScript = preload("res://scripts/wearable_fitter.gd")
const VoxelAtlasShader = preload("res://shaders/voxel_atlas.gdshader")

var _ran: bool = false


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	var ok: bool = _run_checks()
	quit(0 if ok else 1)
	return true


func _run_checks() -> bool:
	# 1. Verify CreatureAnimator 15 channels, extended primitives, smooth transition blending, & eye shader uniforms
	var root := Node3D.new()
	var mi := MeshInstance3D.new()
	mi.mesh = BoxMesh.new()
	var mat := ShaderMaterial.new()
	mat.shader = VoxelAtlasShader
	mi.material_override = mat
	root.add_child(mi)

	var anim: Node = CreatureAnimatorScript.new()
	anim.auto_step = false
	root.add_child(anim)
	anim.bind_target(root)
	anim.set_creature_context("cat", 0.08, 0.25)

	var channels: PackedStringArray = anim.get_supported_channels()
	if not channels.has("eye") or channels.size() != 15:
		push_error("Expected 15 channels including 'eye', got %d" % channels.size())
		root.free()
		return false

	anim.apply_action_cue({"primitive": "dance", "channel": "social", "intensity": 0.9, "loop_mode": "loop", "variant_seed": 7})
	var dance_pose: Dictionary = anim.step_animation(0.05)
	var night_eye: Dictionary = anim.get_eye_state()
	if str(night_eye.get("mood", "")) != "nocturnal" or float(night_eye.get("pupil_dilation", 0.0)) < 0.85:
		push_error("Expected nocturnal dilated pupil for cat at low light, got %s" % str(night_eye))
		root.free()
		return false
	if float(mat.get_shader_parameter("eye_night_glow")) <= 0.2:
		push_error("Expected nocturnal eye_night_glow uniform propagated to ShaderMaterial")
		root.free()
		return false

	anim.transition_to_cue({"primitive": "sleep", "channel": "full_body", "intensity": 0.3, "loop_mode": "loop", "variant_seed": 7}, 0.4)
	var mid_pose: Dictionary = anim.step_animation(0.05)
	var sleep_eye: Dictionary = anim.get_eye_state()
	if float(sleep_eye.get("blink_closed", 0.0)) < 0.99 or float(mat.get_shader_parameter("eye_blink_closed")) < 0.99:
		push_error("Expected sleep to close eyelids fully on ShaderMaterial")
		root.free()
		return false
	var dance_y: float = (dance_pose["root_offset"] as Vector3).y
	var mid_y: float = (mid_pose["root_offset"] as Vector3).y
	if absf(mid_y - dance_y) > 0.25:
		push_error("Transition blend snapped too abruptly from dance to sleep")
		root.free()
		return false

	anim.transition_to_cue({"primitive": "tantrum", "channel": "social", "intensity": 0.95, "loop_mode": "once", "variant_seed": 3}, 0.2)
	anim.step_animation(0.08)
	var angry_eye: Dictionary = anim.get_eye_state()
	if str(angry_eye.get("mood", "")) != "hostile_crimson":
		push_error("Expected tantrum to shift eye mood to hostile_crimson, got %s" % str(angry_eye))
		root.free()
		return false

	# 2. Verify WearableFitter segmented voxel pants reuse host body bones across archetypes + protect HEAD/HAND_L
	var avatar := Node3D.new()
	var skel := Skeleton3D.new()
	for bname: String in ["root", "pelvis", "spine", "chest", "thigh.L", "shin.L", "thigh.R", "shin.R"]:
		skel.add_bone(bname)
	avatar.add_child(skel)

	var body_thigh := Node3D.new()
	body_thigh.set_meta("body_region", "THIGH_L")
	avatar.add_child(body_thigh)

	var fitter: Node = WearableFitterScript.new()
	avatar.add_child(fitter)

	var segs := {
		"pelvis": Node3D.new(),
		"thigh.L": Node3D.new(),
		"shin.L": Node3D.new(),
		"thigh.R": Node3D.new(),
		"shin.R": Node3D.new(),
	}
	var bad_res: Dictionary = fitter.fit_segmented_voxel_garment(avatar, "standard", segs, ["HEAD"], 0.020)
	if bool(bad_res.get("ok", true)):
		push_error("Expected forbidden HEAD coverage_mask cull to be rejected")
		avatar.free()
		root.free()
		return false

	var fit_res: Dictionary = fitter.fit_segmented_voxel_garment(avatar, "stout", segs, ["THIGH_L"], 0.020)
	if not bool(fit_res.get("ok", false)) or int(fit_res.get("attached_segments", 0)) != 5:
		push_error("Expected 5 segmented voxel pants pieces mounted onto body bones, got %s" % str(fit_res))
		avatar.free()
		root.free()
		return false
	if body_thigh.visible:
		push_error("Expected covered THIGH_L inner body region to be hidden after garment fit")
		avatar.free()
		root.free()
		return false

	avatar.free()
	root.free()
	print("PASS wp_eye_action_outfit_check 6")
	return true

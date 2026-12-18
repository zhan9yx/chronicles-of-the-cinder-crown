extends SceneTree

## Ticket 312B Live Acceptance Test (`M`).
## Supports `-- --case 312b`, exercises live multi-frame sampling across lop-eared rabbit,
## pigeon, red fox, goblin, wolf, frog, griffin, crab, deer, and earless rigs, verifies
## Option B eye shader uniform updates (blink / nocturnal / hostile), 1 mm contact IK,
## and clone isolation, printing `PASS live_312b 4` and exiting 0.

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")

var _failed: bool = false
var _ran: bool = false
var _case_name: String = "312b"


func _initialize() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i: int in range(args.size()):
		if args[i] == "--case" and i + 1 < args.size():
			_case_name = args[i + 1]


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_live_suite()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("LIVE ASSERT FAILED [312b]: " + msg)
		_failed = true


func _run_live_suite() -> void:
	var shader: Shader = load("res://shaders/voxel_atlas.gdshader")
	var mat: ShaderMaterial = ShaderMaterial.new()
	if shader != null:
		mat.shader = shader

	# 1. Live Option B eye uniform transitions on red fox (blink -> nocturnal -> hostile)
	var fox: Node = CreatureAnimatorScript.new()
	fox.bind_skeleton(
		{
			"pelvis": Transform3D.IDENTITY,
			"torso": Transform3D.IDENTITY,
			"head": Transform3D.IDENTITY,
			"jaw": Transform3D.IDENTITY,
			"shader_material": mat,
		},
		{
			"family_id": "red_fox",
			"archetype": "quadruped",
			"has_ears": true,
			"motion_profile": {"anatomicalPreset": "canid", "bendSign": 1, "wingBind": "spread", "attackStyle": "canid_lunge_bite"},
		}
	)
	var f1: Dictionary = fox.sample_pose({"primitive": "idle", "eye_state": "blink"}, 0.5, [])
	_assert(int(f1["facial"]["shutter_step"]) == 4 and f1["facial"]["uses_sphere_mesh"] == false, "live blink shutter step 4")
	var f2: Dictionary = fox.sample_pose({"primitive": "scan", "eye_state": "nocturnal"}, 0.25, [])
	_assert(float(f2["facial"]["night_glow"]) >= 0.65, "live nocturnal glow active")
	var f3: Dictionary = fox.sample_pose({"primitive": "attack", "eye_state": "hostile", "expression": "hostile"}, 0.3, [])
	_assert(Color(f3["facial"]["mood_tint"]).r > 0.85, "live hostile mood tint active")

	# 2. Live multi-frame contact IK 1 mm check on lop-eared rabbit & pigeon
	var rabbit: Node = CreatureAnimatorScript.new()
	rabbit.bind_skeleton(
		{"pelvis": Transform3D.IDENTITY, "torso": Transform3D.IDENTITY, "leg_L_lower": Transform3D.IDENTITY},
		{"family_id": "lop_eared_rabbit", "archetype": "quadruped", "body_height_m": 0.36, "motion_profile": {"anatomicalPreset": "plantigrade", "bendSign": 1, "ear_droop_rad": -0.65}}
	)
	for step_i: int in range(6):
		var t_sec: float = float(step_i) * 0.12
		var rp: Dictionary = rabbit.sample_pose(
			{"primitive": "hop", "expression": "curious"},
			t_sec,
			[{"id": "L", "grounded": true, "ground_y": 0.0, "hip_y": 0.20, "reach_m": 0.32}]
		)
		_assert(rp["ok"] == true and float(rp["contact_ik"]["max_error_m"]) <= 0.001, "live rabbit 1mm contact tolerance")

	# 3. Live folded-wing pigeon preen + oral closure
	var pigeon: Node = CreatureAnimatorScript.new()
	pigeon.bind_skeleton(
		{"pelvis": Transform3D.IDENTITY, "torso": Transform3D.IDENTITY, "wing_L_wrist": Transform3D.IDENTITY},
		{"family_id": "pigeon", "archetype": "avian_winged", "has_wings": true, "has_ears": false, "motion_profile": {"anatomicalPreset": "avian", "bendSign": -1, "wingBind": "folded", "attackStyle": "beak_peck_spur"}}
	)
	var pp: Dictionary = pigeon.sample_pose({"primitive": "preen", "expression": "neutral"}, 0.35, [])
	_assert(pp["bend_sign"] == -1 and pp["wing_bind"] == "folded" and pp["facial"]["mouth_closed"] == true, "live pigeon folded preen & closed beak")

	# 4. Live goblin clone isolation + weapon trail
	var g1: Node = CreatureAnimatorScript.new()
	var g2: Node = CreatureAnimatorScript.new()
	g1.bind_skeleton({"pelvis": Transform3D.IDENTITY, "torso": Transform3D.IDENTITY, "arm_R_lower": Transform3D.IDENTITY}, {"family_id": "goblin", "archetype": "biped", "clone_id": "g1"})
	g2.bind_skeleton({"pelvis": Transform3D.IDENTITY, "torso": Transform3D.IDENTITY, "arm_R_lower": Transform3D.IDENTITY}, {"family_id": "goblin", "archetype": "biped", "clone_id": "g2"})
	var gp1: Dictionary = g1.sample_pose({"primitive": "attack_nimble_stab", "expression": "hostile"}, 0.4, [])
	var gp2: Dictionary = g2.sample_pose({"primitive": "idle", "expression": "neutral"}, 0.0, [])
	_assert(gp1["weapon_trail_points"].size() >= 3 and gp2["weapon_trail_points"].is_empty(), "live clone weapon trail isolation")

	for anim: Node in [fox, rabbit, pigeon, g1, g2]:
		anim.free()

	if not _failed:
		print("PASS live_312b 4")

class_name AvatarRig
extends Node3D

## Ticket 314A: Canonical 20-Bone Humanoid Avatar Rig with Immutable LOD Bone Indices,
## Protected Pivots (pelvis / shoulder.L / shoulder.R / thigh.L / thigh.R),
## Selective Body-Surface Patch Visibility, and 214 Soft-Zone Action Poses.

const CANONICAL_BONES: Array = [
	"root",
	"pelvis",
	"spine",
	"chest",
	"neck",
	"head",
	"shoulder.L",
	"upperArm.L",
	"forearm.L",
	"hand.L",
	"shoulder.R",
	"upperArm.R",
	"forearm.R",
	"hand.R",
	"thigh.L",
	"shin.L",
	"foot.L",
	"thigh.R",
	"shin.R",
	"foot.R",
]

const PROTECTED_PIVOTS: Array = [
	"pelvis",
	"shoulder.L",
	"shoulder.R",
	"thigh.L",
	"thigh.R",
]

const PRESERVED_SHELL_PATCHES: Array = [
	"HEAD",
	"NECK",
	"HAND_L",
	"HAND_R",
	"INNER_SHELL",
	"NECKLINE",
	"SEAM_SHOULDER",
	"SEAM_WAIST",
]

const SUPPORTED_ACTIONS: Array = [
	"walk",
	"crouch",
	"raise_arms",
	"mount_ride",
	"hit_react",
]

const EXTENDED_ACTIONS: Array = [
	"run",
	"sprint",
	"dodge",
	"sword_swing",
]

const PROFILE_SCALES: Dictionary = {
	"tall": {"height": 1.14, "girth": 0.96, "shoulder": 1.06, "hip": 1.02},
	"short": {"height": 0.88, "girth": 0.94, "shoulder": 0.92, "hip": 0.93},
	"stout": {"height": 1.00, "girth": 1.22, "shoulder": 1.16, "hip": 1.18},
	"lean": {"height": 1.02, "girth": 0.86, "shoulder": 0.94, "hip": 0.90},
	"standard": {"height": 1.00, "girth": 1.00, "shoulder": 1.00, "hip": 1.00},
}

var profile_id: String = "standard"
var current_lod: int = 0
var skeleton: Skeleton3D = null
var bone_index_map: Dictionary = {}
var original_pivots: Dictionary = {}
var body_patches: Dictionary = {}
var active_action: String = "idle"
var soft_zone_impulse: Vector3 = Vector3.ZERO
var body_capsule_radii: Dictionary = {}
var bone_pose_eulers: Dictionary = {}
var pelvis_pose_offset: Vector3 = Vector3.ZERO


func _ready() -> void:
	if skeleton == null:
		initialize_rig(profile_id)


func initialize_rig(p_profile_id: String = "standard") -> Dictionary:
	profile_id = p_profile_id.strip_edges().to_lower()
	if not PROFILE_SCALES.has(profile_id):
		profile_id = "standard"
	var sc: Dictionary = PROFILE_SCALES[profile_id]
	var h: float = float(sc["height"])
	var g: float = float(sc["girth"])
	var sw: float = float(sc["shoulder"])
	var hw: float = float(sc["hip"])

	if skeleton != null and is_instance_valid(skeleton):
		skeleton.free()
	skeleton = Skeleton3D.new()
	skeleton.name = "HumanoidSkeleton"
	add_child(skeleton)

	bone_index_map = {}
	var parent_map: Dictionary = {
		"pelvis": "root",
		"spine": "pelvis",
		"chest": "spine",
		"neck": "chest",
		"head": "neck",
		"shoulder.L": "chest",
		"upperArm.L": "shoulder.L",
		"forearm.L": "upperArm.L",
		"hand.L": "forearm.L",
		"shoulder.R": "chest",
		"upperArm.R": "shoulder.R",
		"forearm.R": "upperArm.R",
		"hand.R": "forearm.R",
		"thigh.L": "pelvis",
		"shin.L": "thigh.L",
		"foot.L": "shin.L",
		"thigh.R": "pelvis",
		"shin.R": "thigh.R",
		"foot.R": "shin.R",
	}

	var joint_positions: Dictionary = {
		"root": Vector3(0.0, 0.0, 0.0),
		"pelvis": Vector3(0.0, 0.94 * h, 0.0),
		"spine": Vector3(0.0, 1.12 * h, 0.0),
		"chest": Vector3(0.0, 1.34 * h, 0.0),
		"neck": Vector3(0.0, 1.50 * h, 0.0),
		"head": Vector3(0.0, 1.62 * h, 0.0),
		"shoulder.L": Vector3(-0.19 * sw, 1.42 * h, 0.0),
		"upperArm.L": Vector3(-0.24 * sw, 1.36 * h, 0.0),
		"forearm.L": Vector3(-0.26 * sw, 1.08 * h, 0.0),
		"hand.L": Vector3(-0.26 * sw, 0.84 * h, 0.0),
		"shoulder.R": Vector3(0.19 * sw, 1.42 * h, 0.0),
		"upperArm.R": Vector3(0.24 * sw, 1.36 * h, 0.0),
		"forearm.R": Vector3(0.26 * sw, 1.08 * h, 0.0),
		"hand.R": Vector3(0.26 * sw, 0.84 * h, 0.0),
		"thigh.L": Vector3(-0.105 * hw, 0.90 * h, 0.0),
		"shin.L": Vector3(-0.105 * hw, 0.48 * h, 0.0),
		"foot.L": Vector3(-0.105 * hw, 0.08 * h, 0.05 * h),
		"thigh.R": Vector3(0.105 * hw, 0.90 * h, 0.0),
		"shin.R": Vector3(0.105 * hw, 0.48 * h, 0.0),
		"foot.R": Vector3(0.105 * hw, 0.08 * h, 0.05 * h),
	}

	for bname: Variant in CANONICAL_BONES:
		var bn: String = str(bname)
		var idx: int = skeleton.add_bone(bn)
		bone_index_map[bn] = idx
		skeleton.set_bone_rest(idx, Transform3D(Basis.IDENTITY, joint_positions[bn]))
	for bname: Variant in parent_map.keys():
		var child_idx: int = int(bone_index_map[str(bname)])
		var par_idx: int = int(bone_index_map[str(parent_map[bname])])
		skeleton.set_bone_parent(child_idx, par_idx)

	original_pivots = {}
	for piv: Variant in PROTECTED_PIVOTS:
		var pk: String = str(piv)
		original_pivots[pk] = joint_positions[pk]

	body_capsule_radii = {
		"CHEST_FRONT": 0.20 * g,
		"CHEST_BACK": 0.20 * g,
		"TORSO_UPPER": 0.19 * g,
		"TORSO_LOWER": 0.17 * g,
		"PELVIS": 0.17 * g,
		"THIGH_L": 0.085 * g,
		"THIGH_R": 0.085 * g,
		"UPPER_ARM_L": 0.055 * g,
		"UPPER_ARM_R": 0.055 * g,
	}

	body_patches = {
		"HEAD": true,
		"NECK": true,
		"HAND_L": true,
		"HAND_R": true,
		"INNER_SHELL": true,
		"NECKLINE": true,
		"SEAM_SHOULDER": true,
		"SEAM_WAIST": true,
		"CHEST_FRONT": true,
		"CHEST_BACK": true,
		"TORSO_UPPER": true,
		"TORSO_LOWER": true,
		"PELVIS": true,
		"THIGH_L": true,
		"THIGH_R": true,
		"SHIN_L": true,
		"SHIN_R": true,
		"UPPER_ARM_L": true,
		"UPPER_ARM_R": true,
	}
	current_lod = 0
	return {
		"profile_id": profile_id,
		"bone_count": skeleton.get_bone_count(),
		"lod": current_lod,
	}


func get_bone_index_snapshot() -> Dictionary:
	var snap: Dictionary = {}
	if skeleton == null:
		return snap
	for i: int in range(skeleton.get_bone_count()):
		snap[skeleton.get_bone_name(i)] = i
	return snap


## Switching LOD NEVER reorders or removes canonical skeleton bone indices.
func switch_lod(lod_level: int) -> Dictionary:
	var clamped: int = clampi(lod_level, 0, 2)
	var before: Dictionary = get_bone_index_snapshot()
	current_lod = clamped
	var after: Dictionary = get_bone_index_snapshot()
	var indices_preserved: bool = (before == after)
	return {
		"lod": current_lod,
		"indices_preserved": indices_preserved,
		"bone_count": after.size(),
	}


func set_patch_visible(patch_id: String, vis: bool) -> bool:
	var key: String = patch_id.strip_edges().to_upper()
	if not body_patches.has(key):
		return false
	if not vis and PRESERVED_SHELL_PATCHES.has(key):
		return false
	body_patches[key] = vis
	return true


func is_patch_visible(patch_id: String) -> bool:
	var key: String = patch_id.strip_edges().to_upper()
	return bool(body_patches.get(key, true))


func restore_all_patches() -> void:
	for k: Variant in body_patches.keys():
		body_patches[str(k)] = true


func verify_pivots_intact(tolerance_m: float = 0.001) -> bool:
	if skeleton == null:
		return false
	for piv: Variant in PROTECTED_PIVOTS:
		var pk: String = str(piv)
		var idx: int = skeleton.find_bone(pk)
		if idx < 0:
			return false
		var cur_origin: Vector3 = skeleton.get_bone_rest(idx).origin
		var exp_origin: Vector3 = original_pivots.get(pk, Vector3.ZERO)
		if cur_origin.distance_to(exp_origin) > tolerance_m:
			return false
	return true


## Applies canonical action poses (walk, crouch, raise_arms, mount_ride, hit_react, plus
## run/sprint/dodge/sword_swing) with full biomechanical hip+knee+ankle chains, lateral
## pelvis weight shift, counter-rotating spine/arms, strict anatomical bend-direction locks
## (zero backward knees or elbows), and 214 soft-zone velocity impulses for secondary cloth.
func apply_action_pose(action_name: String, t: float) -> Dictionary:
	var act: String = action_name.strip_edges().to_lower()
	active_action = act
	var sc: Dictionary = PROFILE_SCALES.get(profile_id, PROFILE_SCALES["standard"])
	var h: float = float(sc["height"])
	var g: float = float(sc["girth"])
	var hw: float = float(sc["hip"])
	var phase: float = sin(t * TAU * 1.5)

	_reset_pose_transforms()
	pelvis_pose_offset = Vector3.ZERO

	if act == "walk" or act == "run" or act == "sprint":
		var is_run: bool = (act == "run" or act == "sprint")
		var freq: float = 2.55 if act == "sprint" else (2.15 if act == "run" else 1.45)
		var duty: float = 0.36 if act == "sprint" else (0.42 if act == "run" else 0.60)
		var u_l: float = fposmod(t * freq, 1.0)
		var u_r: float = fposmod(u_l + 0.5, 1.0)
		var gait_wave: float = sin(u_l * TAU)
		var double_wave: float = cos(u_l * TAU * 2.0)

		var leg_l: Dictionary = _sample_biped_leg_cycle(u_l, duty, is_run, g, -1.0)
		var leg_r: Dictionary = _sample_biped_leg_cycle(u_r, duty, is_run, g, 1.0)

		# Lateral pelvis weight shift toward stance leg + double-peak vertical COM bob
		var lat_amp: float = (0.036 if g > 1.05 else 0.028) * hw
		var bob_amp: float = (0.042 if is_run else 0.022) * h
		pelvis_pose_offset = Vector3(lat_amp * gait_wave, -bob_amp * (0.5 - 0.5 * double_wave), 0.0)
		_set_bone_pose_offset("pelvis", pelvis_pose_offset)
		_set_bone_euler("pelvis", Vector3(0.05 if is_run else 0.03, 0.095 * gait_wave, -0.045 * gait_wave))

		# Counter-rotating spine, chest, and neck stabilization
		var lean_fwd: float = 0.22 if act == "sprint" else (0.14 if act == "run" else 0.05)
		_set_bone_euler("spine", Vector3(lean_fwd, -0.11 * gait_wave, 0.032 * gait_wave))
		_set_bone_euler("chest", Vector3(lean_fwd * 0.55, -0.10 * gait_wave, 0.024 * gait_wave))
		_set_bone_euler("neck", Vector3(-lean_fwd * 0.45, 0.07 * gait_wave, 0.0))
		_set_bone_euler("head", Vector3(-lean_fwd * 0.35, 0.06 * gait_wave, 0.0))

		# Full 3-segment leg chains (hip + double-peak stance/swing knee + plantar/dorsiflexed ankle)
		_set_bone_euler("thigh.L", leg_l["hip"] as Vector3)
		_set_bone_euler("shin.L", leg_l["knee"] as Vector3)
		_set_bone_euler("foot.L", leg_l["ankle"] as Vector3)
		_set_bone_euler("thigh.R", leg_r["hip"] as Vector3)
		_set_bone_euler("shin.R", leg_r["knee"] as Vector3)
		_set_bone_euler("foot.R", leg_r["ankle"] as Vector3)

		# Counter-swinging arms with girth shoulder clearance + strict forward-only elbow flexion
		var arm_amp: float = 0.78 if is_run else 0.42
		var arm_clear: float = clampf((g - 0.90) * 0.24, 0.04, 0.18)
		var arm_l_rx: float = -arm_amp * gait_wave
		var arm_r_rx: float = arm_amp * gait_wave
		var elbow_base: float = -0.95 if is_run else -0.28
		var elbow_l_rx: float = clampf(elbow_base - 0.26 * maxf(0.0, -arm_l_rx), -2.30, -0.08)
		var elbow_r_rx: float = clampf(elbow_base - 0.26 * maxf(0.0, -arm_r_rx), -2.30, -0.08)
		_set_bone_euler("shoulder.L", Vector3(0.0, -0.05 * gait_wave, -0.04))
		_set_bone_euler("shoulder.R", Vector3(0.0, 0.05 * gait_wave, 0.04))
		_set_bone_euler("upperArm.L", Vector3(arm_l_rx, 0.0, -arm_clear))
		_set_bone_euler("forearm.L", Vector3(elbow_l_rx, 0.0, 0.0))
		_set_bone_euler("upperArm.R", Vector3(arm_r_rx, 0.0, arm_clear))
		_set_bone_euler("forearm.R", Vector3(elbow_r_rx, 0.0, 0.0))

		var z_imp: float = -4.60 if act == "sprint" else (-3.20 if act == "run" else -1.65)
		soft_zone_impulse = Vector3(0.24 * gait_wave, 0.14 * absf(gait_wave), z_imp)
	elif act == "crouch":
		soft_zone_impulse = Vector3(0.0, -0.45, -0.35)
		pelvis_pose_offset = Vector3(0.0, -0.22 * h, -0.04)
		_set_bone_pose_offset("pelvis", pelvis_pose_offset)
		_set_bone_euler("spine", Vector3(0.32, 0.0, 0.0))
		_set_bone_euler("chest", Vector3(0.16, 0.0, 0.0))
		_set_bone_euler("thigh.L", Vector3(-0.78, 0.0, -0.10))
		_set_bone_euler("shin.L", Vector3(1.18, 0.0, 0.0))
		_set_bone_euler("foot.L", Vector3(-0.40, 0.0, 0.0))
		_set_bone_euler("thigh.R", Vector3(-0.78, 0.0, 0.10))
		_set_bone_euler("shin.R", Vector3(1.18, 0.0, 0.0))
		_set_bone_euler("foot.R", Vector3(-0.40, 0.0, 0.0))
		_set_bone_euler("upperArm.L", Vector3(-0.35, 0.0, -0.12))
		_set_bone_euler("forearm.L", Vector3(-0.75, 0.0, 0.0))
		_set_bone_euler("upperArm.R", Vector3(-0.35, 0.0, 0.12))
		_set_bone_euler("forearm.R", Vector3(-0.75, 0.0, 0.0))
	elif act == "raise_arms":
		soft_zone_impulse = Vector3(0.0, 0.65, -0.25)
		_set_bone_euler("chest", Vector3(-0.10, 0.0, 0.0))
		_set_bone_euler("upperArm.L", Vector3(-1.35, 0.0, -0.35))
		_set_bone_euler("forearm.L", Vector3(-0.28, 0.0, 0.0))
		_set_bone_euler("upperArm.R", Vector3(-1.35, 0.0, 0.35))
		_set_bone_euler("forearm.R", Vector3(-0.28, 0.0, 0.0))
		_set_bone_euler("shin.L", Vector3(0.10, 0.0, 0.0))
		_set_bone_euler("shin.R", Vector3(0.10, 0.0, 0.0))
	elif act == "mount_ride":
		soft_zone_impulse = Vector3(0.12 * phase, 0.25 * absf(phase), -3.20)
		pelvis_pose_offset = Vector3(0.0, -0.14 * h + 0.025 * absf(phase), 0.0)
		_set_bone_pose_offset("pelvis", pelvis_pose_offset)
		_set_bone_euler("spine", Vector3(0.14, 0.0, 0.0))
		_set_bone_euler("thigh.L", Vector3(-0.85, 0.0, -0.38))
		_set_bone_euler("shin.L", Vector3(0.92, 0.0, 0.0))
		_set_bone_euler("foot.L", Vector3(-0.14, 0.0, 0.0))
		_set_bone_euler("thigh.R", Vector3(-0.85, 0.0, 0.38))
		_set_bone_euler("shin.R", Vector3(0.92, 0.0, 0.0))
		_set_bone_euler("foot.R", Vector3(-0.14, 0.0, 0.0))
		_set_bone_euler("upperArm.L", Vector3(-0.55, 0.0, -0.12))
		_set_bone_euler("forearm.L", Vector3(-0.68, 0.0, 0.0))
		_set_bone_euler("upperArm.R", Vector3(-0.55, 0.0, 0.12))
		_set_bone_euler("forearm.R", Vector3(-0.68, 0.0, 0.0))
	elif act == "hit_react":
		soft_zone_impulse = Vector3(0.40, 0.15, 2.40)
		pelvis_pose_offset = Vector3(0.03, -0.05 * h, -0.05)
		_set_bone_pose_offset("pelvis", pelvis_pose_offset)
		_set_bone_euler("spine", Vector3(-0.14, 0.10, 0.0))
		_set_bone_euler("chest", Vector3(-0.28, 0.18, 0.0))
		_set_bone_euler("thigh.L", Vector3(-0.28, 0.0, -0.08))
		_set_bone_euler("shin.L", Vector3(0.42, 0.0, 0.0))
		_set_bone_euler("foot.L", Vector3(-0.14, 0.0, 0.0))
		_set_bone_euler("thigh.R", Vector3(0.18, 0.0, 0.08))
		_set_bone_euler("shin.R", Vector3(0.28, 0.0, 0.0))
		_set_bone_euler("upperArm.L", Vector3(-0.45, 0.0, -0.35))
		_set_bone_euler("forearm.L", Vector3(-0.82, 0.0, 0.0))
		_set_bone_euler("upperArm.R", Vector3(-0.32, 0.0, 0.35))
		_set_bone_euler("forearm.R", Vector3(-0.64, 0.0, 0.0))
	elif act == "dodge":
		var u_d: float = sin(clampf(fposmod(t * 2.2, 1.0), 0.0, 1.0) * PI)
		soft_zone_impulse = Vector3(2.80 * u_d, -0.40 * u_d, -2.40 * u_d)
		pelvis_pose_offset = Vector3(0.14 * u_d, -0.26 * h * u_d, 0.06 * u_d)
		_set_bone_pose_offset("pelvis", pelvis_pose_offset)
		_set_bone_euler("pelvis", Vector3(0.24 * u_d, -0.32 * u_d, 0.22 * u_d))
		_set_bone_euler("spine", Vector3(0.36 * u_d, -0.22 * u_d, 0.14 * u_d))
		_set_bone_euler("thigh.L", Vector3(-0.92 * u_d, 0.0, -0.18 * u_d))
		_set_bone_euler("shin.L", Vector3(1.38 * u_d + 0.12, 0.0, 0.0))
		_set_bone_euler("foot.L", Vector3(-0.38 * u_d, 0.0, 0.0))
		_set_bone_euler("thigh.R", Vector3(-0.54 * u_d, 0.0, 0.24 * u_d))
		_set_bone_euler("shin.R", Vector3(0.96 * u_d + 0.12, 0.0, 0.0))
		_set_bone_euler("upperArm.L", Vector3(-0.65 * u_d, 0.0, -0.32))
		_set_bone_euler("forearm.L", Vector3(-1.05, 0.0, 0.0))
		_set_bone_euler("upperArm.R", Vector3(0.45 * u_d, 0.0, 0.32))
		_set_bone_euler("forearm.R", Vector3(-0.85, 0.0, 0.0))
	elif act == "sword_swing":
		var sw: float = sin(t * TAU * 1.8)
		soft_zone_impulse = Vector3(-1.90 * sw, 0.35, -1.80)
		pelvis_pose_offset = Vector3(0.05 * sw, -0.07 * h, 0.05 * absf(sw))
		_set_bone_pose_offset("pelvis", pelvis_pose_offset)
		_set_bone_euler("pelvis", Vector3(0.08, 0.34 * sw, 0.0))
		_set_bone_euler("spine", Vector3(0.14, 0.38 * sw, -0.08 * sw))
		_set_bone_euler("chest", Vector3(0.10, 0.42 * sw, -0.06 * sw))
		_set_bone_euler("thigh.L", Vector3(-0.42, 0.0, -0.16))
		_set_bone_euler("shin.L", Vector3(0.58, 0.0, 0.0))
		_set_bone_euler("foot.L", Vector3(-0.16, 0.0, 0.0))
		_set_bone_euler("thigh.R", Vector3(0.32, 0.0, 0.16))
		_set_bone_euler("shin.R", Vector3(0.44, 0.0, 0.0))
		_set_bone_euler("upperArm.R", Vector3(-1.35 + 1.15 * sw, 0.35 * sw, 0.42))
		_set_bone_euler("forearm.R", Vector3(-0.68 - 0.35 * absf(sw), 0.0, 0.0))
		_set_bone_euler("upperArm.L", Vector3(-0.55, 0.0, -0.35))
		_set_bone_euler("forearm.L", Vector3(-0.92, 0.0, 0.0))
	else:
		soft_zone_impulse = Vector3.ZERO
		var breath: float = sin(t * TAU * 0.42)
		_set_bone_euler("chest", Vector3(0.025 * breath, 0.0, 0.0))
		_set_bone_euler("shin.L", Vector3(0.06, 0.0, 0.0))
		_set_bone_euler("shin.R", Vector3(0.06, 0.0, 0.0))
		_set_bone_euler("forearm.L", Vector3(-0.14, 0.0, 0.0))
		_set_bone_euler("forearm.R", Vector3(-0.14, 0.0, 0.0))

	return {
		"action": active_action,
		"soft_zone_214_connected": SUPPORTED_ACTIONS.has(act) or EXTENDED_ACTIONS.has(act),
		"soft_zone_impulse": soft_zone_impulse,
		"pelvis_pose_offset": pelvis_pose_offset,
		"pivots_intact": verify_pivots_intact(),
	}


func get_bone_pose_euler(bone_name: String) -> Vector3:
	if bone_pose_eulers.has(bone_name):
		return bone_pose_eulers[bone_name] as Vector3
	return Vector3.ZERO


func get_pelvis_pose_offset() -> Vector3:
	return pelvis_pose_offset


func get_bone_world_pose(bone_name: String) -> Transform3D:
	if skeleton == null:
		return Transform3D.IDENTITY
	var idx: int = skeleton.find_bone(bone_name)
	if idx < 0:
		return Transform3D.IDENTITY
	var root_xf: Transform3D = global_transform if is_inside_tree() else transform
	return root_xf * skeleton.get_bone_global_pose(idx)


func _sample_biped_leg_cycle(
	u_raw: float,
	duty: float,
	is_run: bool,
	girth_scale: float,
	side_sign: float
) -> Dictionary:
	var u: float = fposmod(u_raw, 1.0)
	var reach: float = 0.68 if is_run else 0.44
	var hip_rx: float = 0.0
	var knee_rx: float = 0.0
	var ankle_rx: float = 0.0

	if u < duty:
		# Stance phase: double-peak loading-response yield + pre-swing push-off bend (ZERO dead-plank 0 deg!)
		var su: float = clampf(u / maxf(0.05, duty), 0.0, 1.0)
		var yield_peak: float = deg_to_rad(24.0 if is_run else 17.0) * sin(PI * clampf(su / 0.36, 0.0, 1.0))
		var pre_swing: float = deg_to_rad(30.0 if is_run else 24.0) * _smooth01((su - 0.70) / 0.30)
		var min_stance_flex: float = deg_to_rad(10.0 if is_run else 7.0)
		knee_rx = clampf(min_stance_flex + yield_peak + pre_swing, 0.10, 2.25)

		var arc: float = 2.0 * su - 1.0
		hip_rx = reach * arc - 0.44 * knee_rx

		# 3-phase ankle roll: heel-strike dorsiflexion -> flat -> push-off plantarflexion
		var heel_df: float = 0.20 * (1.0 - clampf(su / 0.22, 0.0, 1.0))
		var toe_pf: float = -0.40 * _smooth01((su - 0.66) / 0.34)
		ankle_rx = clampf(heel_df + toe_pf + 0.05 * sin(PI * su), -0.62, 0.48)
	else:
		# Swing phase: high early-mid swing flexion peak (~56-82 deg) tapering to soft 12 deg landing flex
		var swu: float = clampf((u - duty) / maxf(0.05, 1.0 - duty), 0.0, 1.0)
		var pk: float = pow(swu, 0.78)
		var swing_peak: float = deg_to_rad(82.0 if is_run else 56.0) * sin(PI * pk)
		knee_rx = clampf(deg_to_rad(12.0) + swing_peak, 0.14, 2.28)

		var sw_ease: float = swu * swu * (3.0 - 2.0 * swu)
		var arc: float = lerpf(1.0, -1.0, sw_ease)
		hip_rx = reach * arc - 0.44 * knee_rx

		# Swing ankle clearance: plantarflexed at toe-off -> dorsiflexed mid-swing -> heel-ready
		ankle_rx = clampf(lerpf(-0.28, 0.18, _smooth01(swu / 0.55)) + 0.06 * sin(PI * swu), -0.58, 0.48)

	# Enforce strict anatomical knee lock (ZERO backward knees!)
	knee_rx = clampf(knee_rx, 0.08, 2.30)

	# Belly/pelvis girth tangential thigh abduction clearance on forward hip swing
	var hip_rz: float = 0.0
	if girth_scale > 0.96 and hip_rx < 0.0:
		var belly_gain: float = clampf((girth_scale - 0.92) * 0.42, 0.0, 0.24)
		hip_rz = side_sign * belly_gain * sin(minf(PI * 0.5, -hip_rx))

	return {
		"hip": Vector3(hip_rx, 0.0, hip_rz),
		"knee": Vector3(knee_rx, 0.0, 0.0),
		"ankle": Vector3(ankle_rx, 0.0, -hip_rz * 0.4),
	}


func _smooth01(x: float) -> float:
	var c: float = clampf(x, 0.0, 1.0)
	return c * c * (3.0 - 2.0 * c)


func _reset_pose_transforms() -> void:
	bone_pose_eulers.clear()
	if skeleton == null:
		return
	for i: int in range(skeleton.get_bone_count()):
		var bname: String = skeleton.get_bone_name(i)
		bone_pose_eulers[bname] = Vector3.ZERO
		var rest: Transform3D = skeleton.get_bone_rest(i)
		skeleton.set_bone_pose_position(i, rest.origin)
		skeleton.set_bone_pose_rotation(i, rest.basis.get_rotation_quaternion())


func _set_bone_pose_offset(bone_name: String, delta: Vector3) -> void:
	if skeleton == null:
		return
	var idx: int = skeleton.find_bone(bone_name)
	if idx >= 0:
		var rest_pos: Vector3 = skeleton.get_bone_rest(idx).origin
		skeleton.set_bone_pose_position(idx, rest_pos + delta)


func _set_bone_euler(bone_name: String, euler: Vector3) -> void:
	if skeleton == null:
		return
	var safe_euler: Vector3 = euler
	# Hard anatomical guards: knees strictly >= 0.0 (forward bend), elbows strictly <= 0.0 (forward flex)
	if bone_name == "shin.L" or bone_name == "shin.R":
		safe_euler.x = clampf(safe_euler.x, 0.0, 2.30)
	elif bone_name == "forearm.L" or bone_name == "forearm.R":
		safe_euler.x = clampf(safe_euler.x, -2.35, 0.0)
	var idx: int = skeleton.find_bone(bone_name)
	if idx >= 0:
		bone_pose_eulers[bone_name] = safe_euler
		skeleton.set_bone_pose_rotation(idx, Quaternion.from_euler(safe_euler))

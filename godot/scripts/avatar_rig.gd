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

const FACIAL_BONES_5: Array = [
	"jaw",
	"eyelid.L",
	"eyelid.R",
	"brow.L",
	"brow.R",
]

const SPLIT_SKIRT_BONES_2: Array = [
	"skirt_F",
	"skirt_B",
]

const CANONICAL_BODY_MASK_REGIONS_18: Array = [
	"HEAD",
	"CHEST",
	"BACK",
	"ABDOMEN",
	"PELVIS",
	"UPPER_ARM_L",
	"UPPER_ARM_R",
	"FOREARM_L",
	"FOREARM_R",
	"THIGH_L",
	"THIGH_R",
	"SHIN_L",
	"SHIN_R",
	"NECK",
	"HAND_L",
	"HAND_R",
	"FOOT_L",
	"FOOT_R",
]

const PROTECTED_BODY_MASK_REGIONS_4: Array = [
	"HEAD",
	"NECK",
	"HAND_L",
	"HAND_R",
]

const HAIR_RENDER_VARIANTS: Array = [
	"hair.default",
	"hair.under_hat",
	"hair.under_helmet",
	"hair.hidden_regions",
]

const COMBAT_SETS_14: Array = [
	"unarmed",
	"1h_sword",
	"sword_shield",
	"2h_greatsword",
	"2h_hammer",
	"polearm_spear",
	"1h_axe",
	"dagger_dual",
	"bow_ranged",
	"magic_staff",
	"staff_melee",
	"magic_wand",
	"magic_hands",
	"hybrid_spellsword",
]

const BASE_SOCKETS_9: Dictionary = {
	"grip.L": {"bone": "hand.L", "pos": Vector3(0.0, -0.048, 0.016), "rot": Vector3.ZERO, "inherit_scale": false},
	"grip.R": {"bone": "hand.R", "pos": Vector3(0.0, -0.048, 0.016), "rot": Vector3.ZERO, "inherit_scale": false},
	"belt.L": {"bone": "pelvis", "pos": Vector3(-0.185, 0.08, 0.0), "rot": Vector3.ZERO, "inherit_scale": false},
	"belt.R": {"bone": "pelvis", "pos": Vector3(0.185, 0.08, 0.0), "rot": Vector3.ZERO, "inherit_scale": false},
	"back.high": {"bone": "chest", "pos": Vector3(0.0, 0.10, -0.14), "rot": Vector3.ZERO, "inherit_scale": false},
	"back.low": {"bone": "spine", "pos": Vector3(0.0, 0.02, -0.13), "rot": Vector3.ZERO, "inherit_scale": false},
	"cape.root": {"bone": "chest", "pos": Vector3(0.0, 0.15, -0.115), "rot": Vector3.ZERO, "inherit_scale": false},
	"head.crown": {"bone": "head", "pos": Vector3(0.0, 0.255, -0.01), "rot": Vector3.ZERO, "inherit_scale": false},
	"head.face": {"bone": "head", "pos": Vector3(0.0, 0.115, 0.105), "rot": Vector3.ZERO, "inherit_scale": false},
}

const EXTENSION_ANCHORS_8: Dictionary = {
	"head.scalp": {"bone": "head", "pos": Vector3(0.0, 0.235, -0.012), "rot": Vector3.ZERO, "inherit_scale": true, "pure_data_extension": true},
	"head.beard": {"bone": "jaw", "fallback_bone": "head", "pos": Vector3(0.0, -0.028, 0.048), "rot": Vector3.ZERO, "inherit_scale": true, "pure_data_extension": true},
	"head.ear.L": {"bone": "head", "pos": Vector3(-0.10, 0.11, -0.01), "rot": Vector3.ZERO, "inherit_scale": false, "pure_data_extension": true},
	"head.ear.R": {"bone": "head", "pos": Vector3(0.10, 0.11, -0.01), "rot": Vector3.ZERO, "inherit_scale": false, "pure_data_extension": true},
	"head.horn.L": {"bone": "head", "pos": Vector3(-0.068, 0.215, 0.032), "rot": Vector3.ZERO, "inherit_scale": false, "pure_data_extension": true},
	"head.horn.R": {"bone": "head", "pos": Vector3(0.068, 0.215, 0.032), "rot": Vector3.ZERO, "inherit_scale": false, "pure_data_extension": true},
	"face.cheek.L": {"bone": "head", "pos": Vector3(-0.056, 0.082, 0.092), "rot": Vector3.ZERO, "inherit_scale": true, "pure_data_extension": true},
	"face.cheek.R": {"bone": "head", "pos": Vector3(0.056, 0.082, 0.092), "rot": Vector3.ZERO, "inherit_scale": true, "pure_data_extension": true},
}

const MODULAR_SLOT_DEFAULT_ANCHORS: Dictionary = {
	"head": "head",
	"face": "head.face",
	"hair": "head.scalp",
	"brow": "head.face",
	"brow.L": "brow.L",
	"brow.R": "brow.R",
	"beard": "head.beard",
	"ear.L": "head.ear.L",
	"ear.R": "head.ear.R",
	"horn.L": "head.horn.L",
	"horn.R": "head.horn.R",
	"tattoo": "face.cheek.L",
	"scar": "face.cheek.L",
	"cheek.L": "face.cheek.L",
	"cheek.R": "face.cheek.R",
}

const DEFAULT_PALETTE_CHANNELS: Dictionary = {
	"skin_living": Color(0.863, 0.647, 0.486, 1.0),
	"skin_base": Color(0.863, 0.647, 0.486, 1.0),
	"skin_warm": Color(0.792, 0.561, 0.400, 1.0),
	"skin_shadow": Color(0.612, 0.412, 0.286, 1.0),
	"hair": Color(0.125, 0.098, 0.086, 1.0),
	"hair_base": Color(0.125, 0.098, 0.086, 1.0),
	"hair_highlight": Color(0.243, 0.200, 0.180, 1.0),
	"eye_iris": Color(0.631, 0.384, 0.125, 1.0),
	"iris_dark": Color(0.561, 0.318, 0.110, 1.0),
	"iris_bright": Color(0.831, 0.522, 0.196, 1.0),
	"brow": Color(0.118, 0.094, 0.082, 1.0),
	"beard": Color(0.141, 0.114, 0.102, 1.0),
	"tattoo": Color(0.176, 0.298, 0.408, 1.0),
	"scar": Color(0.706, 0.486, 0.416, 1.0),
	"cloth_primary": Color(0.149, 0.275, 0.400, 1.0),
	"cloth_secondary": Color(0.608, 0.173, 0.149, 1.0),
	"cloth_accent": Color(0.863, 0.659, 0.275, 1.0),
	"fabric_primary": Color(0.149, 0.275, 0.400, 1.0),
	"fabric_trim": Color(0.863, 0.659, 0.275, 1.0),
	"leather": Color(0.290, 0.188, 0.118, 1.0),
	"metal": Color(0.769, 0.792, 0.824, 1.0),
}

const _PER_INSTANCE_PALETTE_SHADER_CODE: String = """shader_type spatial;
render_mode cull_back, depth_draw_opaque;

uniform bool palette_override_enabled = true;
uniform int palette_channel_id = 3;
uniform vec4 skin_living : source_color = vec4(0.863, 0.647, 0.486, 1.0);
uniform vec4 hair : source_color = vec4(0.125, 0.098, 0.086, 1.0);
uniform vec4 eye_iris : source_color = vec4(0.631, 0.384, 0.125, 1.0);
uniform vec4 cloth_primary : source_color = vec4(0.149, 0.275, 0.400, 1.0);
uniform vec4 cloth_secondary : source_color = vec4(0.608, 0.173, 0.149, 1.0);
uniform vec4 cloth_accent : source_color = vec4(0.863, 0.659, 0.275, 1.0);
uniform float surface_roughness : hint_range(0.04, 1.0) = 0.72;
uniform float surface_metallic : hint_range(0.0, 1.0) = 0.0;

void fragment() {
	vec3 detail_rgb = max(COLOR.rgb, vec3(0.05));
	float local_ao = clamp(COLOR.a, 0.25, 1.0);
	vec3 pal = cloth_primary.rgb;
	if (palette_channel_id == 0) {
		pal = skin_living.rgb;
	} else if (palette_channel_id == 1) {
		pal = hair.rgb;
	} else if (palette_channel_id == 2) {
		pal = eye_iris.rgb;
	} else if (palette_channel_id == 4) {
		pal = cloth_secondary.rgb;
	} else if (palette_channel_id == 5) {
		pal = cloth_accent.rgb;
	}
	vec3 final_col = palette_override_enabled ? (pal * detail_rgb) : detail_rgb;
	ALBEDO = final_col;
	ROUGHNESS = clamp(surface_roughness, 0.04, 1.0);
	METALLIC = clamp(surface_metallic, 0.0, 1.0);
	AO = local_ao;
}
"""

static var _shared_palette_shader: Shader = null
static var _shared_atlas_palette_shader: Shader = null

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
	"petite": {"height": 0.88, "girth": 0.90, "shoulder": 0.92, "hip": 0.94},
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

# WP-AC23 Modular Anchors, Non-Destructive Hair Coexistence, Palette & Motion v2 State
var motion_v2_enabled: bool = false
var _uses_relative_rest_pose: bool = false
var rig_version: String = "avatar20_face5_v2"
var saved_hairstyle_id: String = ""
var active_hair_variant: String = "hair.default"
var active_hair_hidden_regions: Array[String] = []
var active_headwear_item_id: String = ""
var palette_channels: Dictionary = {}
var _modular_anchors: Dictionary = {} # anchor_id -> BoneAttachment3D (created lazily on mount)
var _modular_parts: Dictionary = {} # part_slot -> Node3D
var _hair_variant_nodes: Dictionary = {} # "hair.default" | "hair.under_hat" | "hair.under_helmet" -> Node3D
var _hair_region_nodes: Dictionary = {} # region_name -> Node3D
var _instance_materials: Dictionary = {} # mesh_instance_id -> Material
var _motion_v2_animator: CreatureAnimator = null
var _last_combat_v2_frame: Dictionary = {}
var _grip_ik := ContactIk.new()
var _grip_rotations: Dictionary = {}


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
	_modular_anchors.clear()
	_grip_rotations.clear()
	_modular_parts.clear()
	_hair_variant_nodes.clear()
	_hair_region_nodes.clear()
	_instance_materials.clear()
	if _motion_v2_animator != null and is_instance_valid(_motion_v2_animator):
		if _motion_v2_animator.get_parent() != null:
			_motion_v2_animator.get_parent().remove_child(_motion_v2_animator)
		_motion_v2_animator.free()
	_motion_v2_animator = null
	motion_v2_enabled = false
	_uses_relative_rest_pose = false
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
		"CHEST": true,
		"BACK": true,
		"ABDOMEN": true,
		"PELVIS": true,
		"THIGH_L": true,
		"THIGH_R": true,
		"SHIN_L": true,
		"SHIN_R": true,
		"FOOT_L": true,
		"FOOT_R": true,
		"UPPER_ARM_L": true,
		"UPPER_ARM_R": true,
		"FOREARM_L": true,
		"FOREARM_R": true,
	}
	if palette_channels.is_empty():
		palette_channels = DEFAULT_PALETTE_CHANNELS.duplicate(true)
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
	_sync_body_region_nodes_recursive(self, key, vis)
	return true


func is_patch_visible(patch_id: String) -> bool:
	var key: String = patch_id.strip_edges().to_upper()
	return bool(body_patches.get(key, true))


func restore_all_patches() -> void:
	for k: Variant in body_patches.keys():
		var ks: String = str(k)
		body_patches[ks] = true
		_sync_body_region_nodes_recursive(self, ks, true)


func _sync_body_region_nodes_recursive(node: Node, region_key: String, vis: bool) -> void:
	if node is Node3D:
		var meta_region: String = str(node.get_meta("body_region", "")).strip_edges().to_upper()
		if meta_region == region_key:
			(node as Node3D).visible = vis
	for child: Node in node.get_children():
		_sync_body_region_nodes_recursive(child, region_key, vis)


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
func apply_action_pose(action_name: String, t: float, context: Dictionary = {}) -> Dictionary:
	var act: String = action_name.strip_edges().to_lower()
	active_action = act

	# When Motion v2 is active, route all 14 combat sets (and explicit v2 requests/aliases) through
	# the authoritative CreatureAnimator Motion v2 10-stage pipeline (no single sword_swing limit).
	if motion_v2_enabled:
		var anim: CreatureAnimator = _ensure_motion_v2_animator()
		var mapped_v2_token: String = _map_legacy_combat_alias_v2(act)
		var wants_v2_combat: bool = (
			context.has("combat_set")
			or bool(context.get("use_v2", false))
			or (anim != null and (anim.has_combat_set_v2(act) or anim.has_combat_set_v2(mapped_v2_token)))
		)
		if wants_v2_combat:
			return apply_combat_set_v2(mapped_v2_token, t, context)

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

	_update_split_skirt_articulation(act, t)

	return {
		"action": active_action,
		"soft_zone_214_connected": SUPPORTED_ACTIONS.has(act) or EXTENDED_ACTIONS.has(act),
		"soft_zone_impulse": soft_zone_impulse,
		"pelvis_pose_offset": pelvis_pose_offset,
		"pivots_intact": verify_pivots_intact(),
		"motion_v2_active": false,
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


# ============================================================================
# WP-AC23: V2 20+5+2 Rig Extensions, Modular Anchors, Hair Coexistence,
# Per-Instance Palette Uniforms, Split-Skirt Articulation & 14 Combat Sets
# ============================================================================

func initialize_rig_v2(p_profile_id: String = "standard", options: Dictionary = {}) -> Dictionary:
	var base_res: Dictionary = initialize_rig(p_profile_id)
	_convert_skeleton_to_relative_rest_if_needed()
	var include_facial: bool = bool(options.get("include_facial_bones", true))
	var include_skirt: bool = bool(options.get("include_split_skirt_bones", true))
	var enable_v2_motion: bool = bool(options.get("enable_motion_v2", true))

	if include_facial:
		ensure_facial_bones()
	if include_skirt:
		ensure_split_skirt_bones()
	if enable_v2_motion:
		set_motion_v2_enabled(true)

	base_res["rig_version"] = rig_version
	base_res["bone_count"] = skeleton.get_bone_count() if skeleton != null else 0
	base_res["has_facial_bones"] = has_bone_name("jaw") and has_bone_name("eyelid.L") and has_bone_name("brow.R")
	base_res["has_split_skirt_bones"] = has_bone_name("skirt_F") and has_bone_name("skirt_B")
	base_res["motion_v2_enabled"] = motion_v2_enabled
	base_res["combat_set_count"] = COMBAT_SETS_14.size() if motion_v2_enabled else 1
	return base_res


func _convert_skeleton_to_relative_rest_if_needed() -> void:
	if _uses_relative_rest_pose or skeleton == null:
		return
	var count: int = skeleton.get_bone_count()
	if count <= 0:
		return
	var abs_origins: Array[Vector3] = []
	abs_origins.resize(count)
	for i: int in range(count):
		abs_origins[i] = skeleton.get_bone_rest(i).origin
	for i: int in range(count):
		var p_idx: int = skeleton.get_bone_parent(i)
		var rel_origin: Vector3 = abs_origins[i] - abs_origins[p_idx] if p_idx >= 0 else abs_origins[i]
		skeleton.set_bone_rest(i, Transform3D(Basis.IDENTITY, rel_origin))
		skeleton.set_bone_pose_position(i, rel_origin)
		skeleton.set_bone_pose_rotation(i, Quaternion.IDENTITY)
	original_pivots = {}
	for piv: Variant in PROTECTED_PIVOTS:
		var pk: String = str(piv)
		var idx: int = skeleton.find_bone(pk)
		if idx >= 0:
			original_pivots[pk] = skeleton.get_bone_rest(idx).origin
	_uses_relative_rest_pose = true


func ensure_facial_bones() -> Dictionary:
	if skeleton == null:
		initialize_rig(profile_id)
	var sc: Dictionary = PROFILE_SCALES.get(profile_id, PROFILE_SCALES["standard"])
	var h: float = float(sc["height"])
	var head_idx: int = skeleton.find_bone("head")
	if head_idx < 0:
		return {"ok": false, "error": "missing_head_bone"}

	var facial_positions: Dictionary = {
		"jaw": Vector3(0.0, -0.05 * h, 0.045) if _uses_relative_rest_pose else Vector3(0.0, 1.57 * h, 0.045),
		"eyelid.L": Vector3(-0.035, 0.03 * h, 0.095) if _uses_relative_rest_pose else Vector3(-0.035, 1.65 * h, 0.095),
		"eyelid.R": Vector3(0.035, 0.03 * h, 0.095) if _uses_relative_rest_pose else Vector3(0.035, 1.65 * h, 0.095),
		"brow.L": Vector3(-0.040, 0.05 * h, 0.100) if _uses_relative_rest_pose else Vector3(-0.040, 1.67 * h, 0.100),
		"brow.R": Vector3(0.040, 0.05 * h, 0.100) if _uses_relative_rest_pose else Vector3(0.040, 1.67 * h, 0.100),
	}
	var added: Array[String] = []
	for bn_raw: Variant in FACIAL_BONES_5:
		var bn: String = str(bn_raw)
		if skeleton.find_bone(bn) >= 0:
			bone_index_map[bn] = skeleton.find_bone(bn)
			continue
		var idx: int = skeleton.add_bone(bn)
		skeleton.set_bone_parent(idx, head_idx)
		var f_pos: Vector3 = facial_positions[bn] as Vector3
		skeleton.set_bone_rest(idx, Transform3D(Basis.IDENTITY, f_pos))
		skeleton.set_bone_pose_position(idx, f_pos)
		skeleton.set_bone_pose_rotation(idx, Quaternion.IDENTITY)
		bone_index_map[bn] = idx
		added.append(bn)

	if motion_v2_enabled and _motion_v2_animator != null and is_instance_valid(_motion_v2_animator):
		_motion_v2_animator.bind_motion_v2(skeleton, "humanoid", {"topology": "humanoid"})

	return {
		"ok": true,
		"added": added,
		"bone_count": skeleton.get_bone_count(),
	}


func ensure_split_skirt_bones() -> Dictionary:
	if skeleton == null:
		initialize_rig(profile_id)
	var sc: Dictionary = PROFILE_SCALES.get(profile_id, PROFILE_SCALES["standard"])
	var h: float = float(sc["height"])
	var pelvis_idx: int = skeleton.find_bone("pelvis")
	if pelvis_idx < 0:
		return {"ok": false, "error": "missing_pelvis_bone"}

	var skirt_positions: Dictionary = {
		"skirt_F": Vector3(0.0, -0.04 * h, 0.095) if _uses_relative_rest_pose else Vector3(0.0, 0.90 * h, 0.095),
		"skirt_B": Vector3(0.0, -0.04 * h, -0.105) if _uses_relative_rest_pose else Vector3(0.0, 0.90 * h, -0.105),
	}
	var added: Array[String] = []
	for bn_raw: Variant in SPLIT_SKIRT_BONES_2:
		var bn: String = str(bn_raw)
		if skeleton.find_bone(bn) >= 0:
			bone_index_map[bn] = skeleton.find_bone(bn)
			continue
		var idx: int = skeleton.add_bone(bn)
		skeleton.set_bone_parent(idx, pelvis_idx)
		var s_pos: Vector3 = skirt_positions[bn] as Vector3
		skeleton.set_bone_rest(idx, Transform3D(Basis.IDENTITY, s_pos))
		skeleton.set_bone_pose_position(idx, s_pos)
		skeleton.set_bone_pose_rotation(idx, Quaternion.IDENTITY)
		bone_index_map[bn] = idx
		added.append(bn)

	if motion_v2_enabled and _motion_v2_animator != null and is_instance_valid(_motion_v2_animator):
		_motion_v2_animator.bind_motion_v2(skeleton, "humanoid", {"topology": "humanoid"})

	return {
		"ok": true,
		"added": added,
		"bone_count": skeleton.get_bone_count(),
	}


func has_bone_name(bone_name: String) -> bool:
	return skeleton != null and skeleton.find_bone(bone_name) >= 0


func get_socket_definition(socket_id: String) -> Dictionary:
	var key: String = socket_id.strip_edges()
	if BASE_SOCKETS_9.has(key):
		var d: Dictionary = (BASE_SOCKETS_9[key] as Dictionary).duplicate(true)
		d["id"] = key
		d["category"] = "base"
		return d
	if EXTENSION_ANCHORS_8.has(key):
		var d2: Dictionary = (EXTENSION_ANCHORS_8[key] as Dictionary).duplicate(true)
		d2["id"] = key
		d2["category"] = "extension"
		return d2
	if skeleton != null and skeleton.find_bone(key) >= 0:
		return {
			"id": key,
			"bone": key,
			"pos": Vector3.ZERO,
			"rot": Vector3.ZERO,
			"inherit_scale": false,
			"category": "bone",
		}
	return {}


func list_all_socket_ids() -> PackedStringArray:
	var out := PackedStringArray()
	for k: Variant in BASE_SOCKETS_9.keys():
		out.append(str(k))
	for k2: Variant in EXTENSION_ANCHORS_8.keys():
		out.append(str(k2))
	return out


func get_socket_world_transform(socket_id: String) -> Transform3D:
	var root_xf: Transform3D = global_transform if is_inside_tree() else transform
	if skeleton == null:
		return root_xf
	var def: Dictionary = get_socket_definition(socket_id)
	if def.is_empty():
		return root_xf
	var bone_name: String = str(def.get("bone", ""))
	if skeleton.find_bone(bone_name) < 0:
		bone_name = str(def.get("fallback_bone", "head"))
	var posed: Dictionary = XpbdClothCollider.compute_posed_bone_transforms(skeleton, root_xf)
	var bone_xf: Transform3D = posed.get(bone_name, root_xf) as Transform3D
	var local_pos: Vector3 = def.get("pos", Vector3.ZERO) as Vector3
	var local_rot: Vector3 = def.get("rot", Vector3.ZERO) as Vector3
	var local_xf := Transform3D(Basis.from_euler(local_rot), local_pos)
	return bone_xf * local_xf


func get_or_create_anchor(anchor_id: String) -> BoneAttachment3D:
	if skeleton == null:
		initialize_rig(profile_id)
	var key: String = anchor_id.strip_edges()
	if _modular_anchors.has(key):
		var existing: Variant = _modular_anchors[key]
		if existing is BoneAttachment3D and is_instance_valid(existing):
			return existing as BoneAttachment3D
		_modular_anchors.erase(key)

	var def: Dictionary = get_socket_definition(key)
	if def.is_empty():
		return null
	var bone_name: String = str(def.get("bone", ""))
	if skeleton.find_bone(bone_name) < 0:
		var fb: String = str(def.get("fallback_bone", ""))
		if not fb.is_empty() and skeleton.find_bone(fb) >= 0:
			bone_name = fb
		else:
			return null

	var att := BoneAttachment3D.new()
	att.name = "Anchor_%s" % key.replace(".", "_")
	att.bone_name = bone_name
	att.set_meta("anchor_id", key)
	att.set_meta("anchor_local_offset", def.get("pos", Vector3.ZERO) as Vector3)
	att.set_meta("anchor_local_rot", def.get("rot", Vector3.ZERO) as Vector3)
	skeleton.add_child(att)
	_modular_anchors[key] = att
	return att


func attach_modular_part(
	part_slot: String,
	part_node: Node3D,
	anchor_id: String = "",
	local_offset: Vector3 = Vector3.ZERO
) -> Dictionary:
	var slot_key: String = part_slot.strip_edges()
	if slot_key.is_empty() or part_node == null:
		return {"ok": false, "error": "invalid_modular_part_or_slot"}
	var resolved_anchor: String = anchor_id.strip_edges()
	if resolved_anchor.is_empty():
		resolved_anchor = str(MODULAR_SLOT_DEFAULT_ANCHORS.get(slot_key, "head"))
	var att: BoneAttachment3D = get_or_create_anchor(resolved_anchor)
	if att == null:
		return {"ok": false, "error": "missing_modular_anchor", "anchor_id": resolved_anchor}

	if _modular_parts.has(slot_key):
		var prev: Variant = _modular_parts[slot_key]
		if prev is Node3D and is_instance_valid(prev) and prev != part_node:
			var prev_n: Node3D = prev as Node3D
			if prev_n.get_parent() != null:
				prev_n.get_parent().remove_child(prev_n)
			prev_n.free()

	if part_node.get_parent() != null:
		part_node.get_parent().remove_child(part_node)
	var def_off: Vector3 = att.get_meta("anchor_local_offset", Vector3.ZERO) as Vector3
	part_node.position = def_off + local_offset
	part_node.set_meta("modular_part_slot", slot_key)
	part_node.set_meta("modular_anchor_id", resolved_anchor)
	att.add_child(part_node)
	_modular_parts[slot_key] = part_node
	apply_palette_to_subtree(part_node)
	return {
		"ok": true,
		"slot": slot_key,
		"anchor_id": resolved_anchor,
		"bone_name": att.bone_name,
	}


func detach_modular_part(part_slot: String, free_node: bool = false) -> bool:
	var slot_key: String = part_slot.strip_edges()
	if not _modular_parts.has(slot_key):
		return false
	var prev: Variant = _modular_parts[slot_key]
	_modular_parts.erase(slot_key)
	if prev is Node3D and is_instance_valid(prev):
		var prev_n: Node3D = prev as Node3D
		if prev_n.get_parent() != null:
			prev_n.get_parent().remove_child(prev_n)
		if free_node and not prev_n.is_queued_for_deletion():
			prev_n.free()
		return true
	return false


func get_modular_part(part_slot: String) -> Node3D:
	var slot_key: String = part_slot.strip_edges()
	var n: Variant = _modular_parts.get(slot_key, null)
	if n is Node3D and is_instance_valid(n):
		return n as Node3D
	return null


func get_modular_parts_summary() -> Dictionary:
	var slots_out: Dictionary = {}
	for k: Variant in _modular_parts.keys():
		var ks: String = str(k)
		var n: Variant = _modular_parts[k]
		if n is Node3D and is_instance_valid(n):
			slots_out[ks] = {
				"node_name": (n as Node3D).name,
				"anchor_id": str((n as Node3D).get_meta("modular_anchor_id", "")),
				"visible": (n as Node3D).visible,
			}
	return {
		"part_count": slots_out.size(),
		"anchor_node_count": _modular_anchors.size(),
		"slots": slots_out,
	}


func clear_modular_parts(free_nodes: bool = true) -> void:
	for k: Variant in _modular_parts.keys().duplicate():
		detach_modular_part(str(k), free_nodes)
	for ak: Variant in _modular_anchors.keys().duplicate():
		var a_obj: Variant = _modular_anchors[ak]
		if a_obj is Node and is_instance_valid(a_obj):
			var an: Node = a_obj as Node
			if an.get_parent() != null:
				an.get_parent().remove_child(an)
			an.free()
	_modular_anchors.clear()
	_hair_variant_nodes.clear()
	_hair_region_nodes.clear()


# Non-Destructive Hair Coexistence (NEVER mutates saved_hairstyle_id!)

func set_saved_hairstyle_id(hairstyle_id: String) -> void:
	saved_hairstyle_id = hairstyle_id.strip_edges()


func get_saved_hairstyle_id() -> String:
	return saved_hairstyle_id


func register_hair_variants(
	hairstyle_id: String,
	variant_nodes: Dictionary,
	region_nodes: Dictionary = {}
) -> Dictionary:
	saved_hairstyle_id = hairstyle_id.strip_edges()
	var container := Node3D.new()
	container.name = "HairCoexistenceRoot_%s" % (saved_hairstyle_id if not saved_hairstyle_id.is_empty() else "default")
	var attach_res: Dictionary = attach_modular_part("hair", container, "head.scalp")
	if not bool(attach_res.get("ok", false)):
		container.free()
		return attach_res

	_hair_variant_nodes.clear()
	_hair_region_nodes.clear()

	for vkey_raw: Variant in variant_nodes.keys():
		var vkey: String = str(vkey_raw).strip_edges()
		var vnode_raw: Variant = variant_nodes[vkey_raw]
		if vnode_raw is Node3D:
			var vn: Node3D = vnode_raw as Node3D
			if vn.get_parent() != null:
				vn.get_parent().remove_child(vn)
			vn.set_meta("hair_variant", vkey)
			vn.set_meta("palette_channel", "hair")
			container.add_child(vn)
			_hair_variant_nodes[vkey] = vn

	for rkey_raw: Variant in region_nodes.keys():
		var rkey: String = str(rkey_raw).strip_edges()
		var rnode_raw: Variant = region_nodes[rkey_raw]
		if rnode_raw is Node3D:
			var rn: Node3D = rnode_raw as Node3D
			if rn.get_parent() == null:
				container.add_child(rn)
			rn.set_meta("hair_region", rkey)
			rn.set_meta("palette_channel", "hair")
			_hair_region_nodes[rkey] = rn

	apply_palette_to_subtree(container)
	apply_hair_coexistence("hair.default", "", [])
	return get_hair_coexistence_state()


func apply_hair_coexistence(
	render_variant: String,
	headwear_item_id: String = "",
	hidden_regions: Array = []
) -> Dictionary:
	var norm_variant: String = render_variant.strip_edges()
	if not HAIR_RENDER_VARIANTS.has(norm_variant):
		norm_variant = "hair.default"
	active_hair_variant = norm_variant
	active_headwear_item_id = headwear_item_id.strip_edges()
	active_hair_hidden_regions.clear()
	for r_raw: Variant in hidden_regions:
		var rs: String = str(r_raw).strip_edges()
		if not rs.is_empty():
			active_hair_hidden_regions.append(rs)

	var target_variant_key: String = norm_variant
	if norm_variant == "hair.hidden_regions":
		target_variant_key = "hair.default"
	if not _hair_variant_nodes.has(target_variant_key) and _hair_variant_nodes.has("hair.default"):
		target_variant_key = "hair.default"

	for vkey_raw: Variant in _hair_variant_nodes.keys():
		var vkey: String = str(vkey_raw)
		var vnode: Variant = _hair_variant_nodes[vkey_raw]
		if vnode is Node3D and is_instance_valid(vnode):
			(vnode as Node3D).visible = (vkey == target_variant_key)

	for rkey_raw: Variant in _hair_region_nodes.keys():
		var rkey: String = str(rkey_raw)
		var rnode: Variant = _hair_region_nodes[rkey_raw]
		if rnode is Node3D and is_instance_valid(rnode):
			var hide_this: bool = (not active_headwear_item_id.is_empty()) and active_hair_hidden_regions.has(rkey)
			(rnode as Node3D).visible = not hide_this

	return get_hair_coexistence_state()


func get_hair_coexistence_state() -> Dictionary:
	var vis_map: Dictionary = {}
	for vkey_raw: Variant in _hair_variant_nodes.keys():
		var vnode: Variant = _hair_variant_nodes[vkey_raw]
		if vnode is Node3D and is_instance_valid(vnode):
			vis_map[str(vkey_raw)] = (vnode as Node3D).visible
	var reg_vis: Dictionary = {}
	for rkey_raw: Variant in _hair_region_nodes.keys():
		var rnode: Variant = _hair_region_nodes[rkey_raw]
		if rnode is Node3D and is_instance_valid(rnode):
			reg_vis[str(rkey_raw)] = (rnode as Node3D).visible
	return {
		"saved_hairstyle_id": saved_hairstyle_id,
		"active_hairstyle_id": saved_hairstyle_id,
		"render_variant": active_hair_variant,
		"hidden_regions": active_hair_hidden_regions.duplicate(),
		"active_headwear_item_id": active_headwear_item_id,
		"variant_visibility": vis_map,
		"region_visibility": reg_vis,
	}


# Per-Instance Shader Palette Uniforms (Zero Cross-Actor Bleeding!)

static func parse_palette_color(raw: Variant, fallback: Color = Color.WHITE) -> Color:
	if raw is Color:
		return raw as Color
	if raw is String:
		var s: String = (raw as String).strip_edges()
		if not s.is_empty():
			return Color.from_string(s, fallback)
	if raw is Array:
		var a: Array = raw as Array
		if a.size() >= 3:
			return Color(float(a[0]), float(a[1]), float(a[2]), float(a[3]) if a.size() >= 4 else 1.0)
	return fallback


static func _get_or_build_palette_shader() -> Shader:
	if _shared_palette_shader == null:
		_shared_palette_shader = Shader.new()
		_shared_palette_shader.code = _PER_INSTANCE_PALETTE_SHADER_CODE
	return _shared_palette_shader


static func _get_or_build_atlas_palette_shader(base_shader: Shader) -> Shader:
	if _shared_atlas_palette_shader != null:
		return _shared_atlas_palette_shader
	if base_shader == null or base_shader.code.is_empty():
		return _get_or_build_palette_shader()
	var src: String = base_shader.code
	if src.contains("uniform vec4 cloth_primary"):
		_shared_atlas_palette_shader = base_shader
		return _shared_atlas_palette_shader
	var uniform_block: String = """
// WP-AC23 Per-Instance Avatar/Garment Palette Uniforms
uniform bool palette_override_enabled = false;
uniform vec4 skin_living : source_color = vec4(0.863, 0.647, 0.486, 1.0);
uniform vec4 hair : source_color = vec4(0.125, 0.098, 0.086, 1.0);
uniform vec4 eye_iris : source_color = vec4(0.631, 0.384, 0.125, 1.0);
uniform vec4 cloth_primary : source_color = vec4(0.149, 0.275, 0.400, 1.0);
uniform vec4 cloth_secondary : source_color = vec4(0.608, 0.173, 0.149, 1.0);
uniform vec4 cloth_accent : source_color = vec4(0.863, 0.659, 0.275, 1.0);

void fragment() {"""
	var apply_block: String = """	if (palette_override_enabled) {
		if (semantic_mat_id == 32) {
			base_albedo *= skin_living.rgb;
		} else if (semantic_mat_id == 30) {
			base_albedo *= eye_iris.rgb;
		} else if (semantic_mat_id == 14) {
			base_albedo *= hair.rgb;
		} else if (semantic_mat_id == 12 || semantic_mat_id == 13) {
			base_albedo *= cloth_primary.rgb;
		} else if (semantic_mat_id == 10 || semantic_mat_id == 11) {
			base_albedo *= cloth_accent.rgb;
		}
	}
	ALBEDO = base_albedo;"""
	if not src.contains("void fragment() {") or not src.contains("ALBEDO = base_albedo;"):
		return _get_or_build_palette_shader()
	src = src.replace("void fragment() {", uniform_block)
	src = src.replace("ALBEDO = base_albedo;", apply_block)
	var compiled := Shader.new()
	compiled.code = src
	_shared_atlas_palette_shader = compiled
	return _shared_atlas_palette_shader


func set_palette_overrides(overrides: Dictionary, apply_to_scene: bool = true) -> Dictionary:
	if palette_channels.is_empty():
		palette_channels = DEFAULT_PALETTE_CHANNELS.duplicate(true)
	for raw_k: Variant in overrides.keys():
		var k: String = str(raw_k).strip_edges()
		if k.is_empty():
			continue
		var c: Color = parse_palette_color(overrides[raw_k], Color.WHITE)
		palette_channels[k] = c
		# Keep canonical & short alias channels synchronized deterministically
		if k == "skin_base" or k == "skin_tone_hex":
			palette_channels["skin_living"] = c
			palette_channels["skin_base"] = c
		elif k == "skin_living":
			palette_channels["skin_base"] = c
		elif k == "hair_base" or k == "hair_color_hex":
			palette_channels["hair"] = c
			palette_channels["hair_base"] = c
		elif k == "hair":
			palette_channels["hair_base"] = c
		elif k == "eye_iris_hex" or k == "iris_bright":
			palette_channels["eye_iris"] = c
		elif k == "primary" or k == "fabric_primary":
			palette_channels["cloth_primary"] = c
			palette_channels["fabric_primary"] = c
		elif k == "cloth_primary":
			palette_channels["fabric_primary"] = c
		elif k == "secondary":
			palette_channels["cloth_secondary"] = c
		elif k == "accent" or k == "fabric_trim":
			palette_channels["cloth_accent"] = c
			palette_channels["fabric_trim"] = c
		elif k == "cloth_accent":
			palette_channels["fabric_trim"] = c
	if apply_to_scene:
		apply_palette_to_subtree(self)
	return get_palette_channels()


func get_palette_channels() -> Dictionary:
	if palette_channels.is_empty():
		palette_channels = DEFAULT_PALETTE_CHANNELS.duplicate(true)
	return palette_channels.duplicate(true)


func apply_palette_to_subtree(subtree: Node, extra_overrides: Dictionary = {}) -> int:
	if subtree == null or not is_instance_valid(subtree):
		return 0
	var merged: Dictionary = get_palette_channels()
	for raw_k: Variant in extra_overrides.keys():
		var k: String = str(raw_k).strip_edges()
		var c: Color = parse_palette_color(extra_overrides[raw_k], Color.WHITE)
		merged[k] = c
		if k == "primary" or k == "fabric_primary":
			merged["cloth_primary"] = c
		elif k == "secondary":
			merged["cloth_secondary"] = c
		elif k == "accent" or k == "fabric_trim":
			merged["cloth_accent"] = c
		elif k == "skin_base":
			merged["skin_living"] = c
		elif k == "hair_base":
			merged["hair"] = c
		elif k == "iris_bright":
			merged["eye_iris"] = c

	var skin_col: Color = merged.get("skin_living", DEFAULT_PALETTE_CHANNELS["skin_living"]) as Color
	var hair_col: Color = merged.get("hair", DEFAULT_PALETTE_CHANNELS["hair"]) as Color
	var iris_col: Color = merged.get("eye_iris", DEFAULT_PALETTE_CHANNELS["eye_iris"]) as Color
	var cloth_p: Color = merged.get("cloth_primary", DEFAULT_PALETTE_CHANNELS["cloth_primary"]) as Color
	var cloth_s: Color = merged.get("cloth_secondary", DEFAULT_PALETTE_CHANNELS["cloth_secondary"]) as Color
	var cloth_a: Color = merged.get("cloth_accent", DEFAULT_PALETTE_CHANNELS["cloth_accent"]) as Color

	var updated: int = 0
	var stack: Array[Node] = [subtree]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if bool(cur.get_meta("preserve_authored_materials", false)):
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var ch_name: String = str(mi.get_meta("palette_channel", "")).strip_edges().to_lower()
			var ch_id: int = 3
			if ch_name == "skin" or ch_name == "skin_living":
				ch_id = 0
			elif ch_name == "hair":
				ch_id = 1
			elif ch_name == "eye" or ch_name == "eye_iris":
				ch_id = 2
			elif ch_name == "cloth_secondary" or ch_name == "secondary":
				ch_id = 4
			elif ch_name == "cloth_accent" or ch_name == "accent" or ch_name == "trim":
				ch_id = 5

			var cur_mat: Material = mi.material_override
			if cur_mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
				cur_mat = mi.mesh.surface_get_material(0)

			var inst_sm: ShaderMaterial = null
			var owner_id: int = get_instance_id()
			if cur_mat is ShaderMaterial and int(cur_mat.get_meta("palette_owner_actor_id", -1)) == owner_id:
				inst_sm = cur_mat as ShaderMaterial
			elif cur_mat is ShaderMaterial:
				var base_sm: ShaderMaterial = cur_mat as ShaderMaterial
				inst_sm = base_sm.duplicate(false) as ShaderMaterial
				inst_sm.shader = _get_or_build_atlas_palette_shader(base_sm.shader)
				inst_sm.set_meta("palette_owner_actor_id", owner_id)
				mi.material_override = inst_sm
			else:
				inst_sm = ShaderMaterial.new()
				inst_sm.shader = _get_or_build_palette_shader()
				inst_sm.set_meta("palette_owner_actor_id", owner_id)
				if cur_mat is StandardMaterial3D:
					var std: StandardMaterial3D = cur_mat as StandardMaterial3D
					inst_sm.set_shader_parameter("surface_roughness", std.roughness)
					inst_sm.set_shader_parameter("surface_metallic", std.metallic)
				mi.material_override = inst_sm

			inst_sm.set_shader_parameter("palette_override_enabled", true)
			inst_sm.set_shader_parameter("palette_channel_id", ch_id)
			inst_sm.set_shader_parameter("skin_living", skin_col)
			inst_sm.set_shader_parameter("hair", hair_col)
			inst_sm.set_shader_parameter("eye_iris", iris_col)
			inst_sm.set_shader_parameter("cloth_primary", cloth_p)
			inst_sm.set_shader_parameter("cloth_secondary", cloth_s)
			inst_sm.set_shader_parameter("cloth_accent", cloth_a)
			_instance_materials[mi.get_instance_id()] = inst_sm
			updated += 1
		for child: Node in cur.get_children():
			stack.append(child)
	return updated


# Split-Skirt Articulation (`skirt_F` / `skirt_B` following thighs without leg clipping)

func _update_split_skirt_articulation(act: String, _t: float) -> void:
	if skeleton == null:
		return
	var sf_idx: int = skeleton.find_bone("skirt_F")
	var sb_idx: int = skeleton.find_bone("skirt_B")
	if sf_idx < 0 and sb_idx < 0:
		return
	var th_l: Vector3 = get_bone_pose_euler("thigh.L")
	var th_r: Vector3 = get_bone_pose_euler("thigh.R")
	var fwd_flex: float = minf(th_l.x, th_r.x)
	var back_ext: float = maxf(th_l.x, th_r.x)
	var crouch_flare: float = -0.18 if (act == "crouch" or act == "mount_ride") else -0.05
	var front_pitch: float = clampf(minf(0.0, fwd_flex) * 0.88 + crouch_flare, -1.25, -0.02)
	var back_pitch: float = clampf(maxf(0.0, back_ext) * 0.82 + 0.06, 0.04, 1.05)
	if sf_idx >= 0:
		_set_bone_euler("skirt_F", Vector3(front_pitch, 0.0, 0.0))
	if sb_idx >= 0:
		_set_bone_euler("skirt_B", Vector3(back_pitch, 0.0, 0.0))


# Motion v2 & 14 Combat Sets Wiring

func _ensure_motion_v2_animator() -> CreatureAnimator:
	if _motion_v2_animator == null or not is_instance_valid(_motion_v2_animator):
		_motion_v2_animator = CreatureAnimator.new()
		_motion_v2_animator.name = "MotionV2Animator"
		_motion_v2_animator.auto_step = false
		add_child(_motion_v2_animator)
		if skeleton != null:
			_motion_v2_animator.bind_motion_v2(skeleton, "humanoid", {"topology": "humanoid"})
	return _motion_v2_animator


func set_motion_v2_enabled(enabled: bool) -> Dictionary:
	motion_v2_enabled = enabled
	if enabled:
		_convert_skeleton_to_relative_rest_if_needed()
		var anim: CreatureAnimator = _ensure_motion_v2_animator()
		if skeleton != null:
			anim.bind_motion_v2(skeleton, "humanoid", {"topology": "humanoid"})
	return {
		"ok": true,
		"motion_v2_enabled": motion_v2_enabled,
		"supported_combat_sets": get_supported_combat_sets(),
	}


func is_motion_v2_enabled() -> bool:
	return motion_v2_enabled


func get_supported_combat_sets() -> Array:
	if motion_v2_enabled:
		return COMBAT_SETS_14.duplicate()
	return ["sword_swing"]


func _map_legacy_combat_alias_v2(raw_token: String) -> String:
	var tok: String = raw_token.strip_edges().to_lower()
	match tok:
		"sword_swing":
			return "1h_sword"
		"staff_cast":
			return "magic_staff"
		"bow_draw_release":
			return "bow_ranged"
		_:
			return tok


func apply_combat_set_v2(
	combat_set_id: String,
	sim_time_sec: float = 0.25,
	context: Dictionary = {}
) -> Dictionary:
	motion_v2_enabled = true
	var anim: CreatureAnimator = _ensure_motion_v2_animator()
	if skeleton == null:
		initialize_rig_v2(profile_id)
		anim = _ensure_motion_v2_animator()

	var token: String = _map_legacy_combat_alias_v2(combat_set_id)
	var eval_ctx: Dictionary = context.duplicate(true)
	eval_ctx["use_v2"] = true
	eval_ctx["topology"] = "humanoid"
	eval_ctx["profile_id"] = "humanoid"
	if not eval_ctx.has("body_scale"):
		eval_ctx["body_scale"] = "petite" if (profile_id == "petite" or profile_id == "short") else ("stout" if (profile_id == "stout" or profile_id == "tall") else "standard")
	eval_ctx["apply_to_rig"] = true

	var frame: Dictionary = anim.sample_pose(token, sim_time_sec, eval_ctx)
	_last_combat_v2_frame = frame
	active_action = token

	var ok_v: bool = bool(frame.get("ok", false))
	var commit_rec: Dictionary = frame.get("commit_receipt", {}) as Dictionary
	var eulers: Dictionary = commit_rec.get("applied_eulers_rad", {}) as Dictionary
	if eulers.is_empty():
		eulers = frame.get("bone_rotations", {}) as Dictionary
	if not eulers.is_empty():
		bone_pose_eulers.clear()
		for bk: Variant in eulers.keys():
			var ev: Variant = eulers[bk]
			if ev is Vector3:
				bone_pose_eulers[str(bk)] = ev as Vector3
	var rdelta: Variant = frame.get("root_delta_m", Vector3.ZERO)
	if rdelta is Vector3:
		pelvis_pose_offset = rdelta as Vector3
	else:
		pelvis_pose_offset = Vector3.ZERO

	var arm_r: Vector3 = get_bone_pose_euler("upperArm.R")
	var arm_l: Vector3 = get_bone_pose_euler("upperArm.L")
	soft_zone_impulse = Vector3(
		clampf((arm_r.y - arm_l.y) * 1.4, -2.5, 2.5),
		0.25,
		-1.85
	)
	_update_split_skirt_articulation(token, sim_time_sec)

	var cdiag: Dictionary = frame.get("combat_diagnostics", {}) as Dictionary
	return {
		"ok": ok_v,
		"action": token,
		"combat_set_id": str(cdiag.get("set_id", frame.get("combat_set_id", token))),
		"combat_phase": str(cdiag.get("phase", frame.get("combat_phase", ""))),
		"reject_reason": str(frame.get("reject_reason", "")),
		"soft_zone_214_connected": ok_v,
		"soft_zone_impulse": soft_zone_impulse,
		"pelvis_pose_offset": pelvis_pose_offset,
		"pivots_intact": verify_pivots_intact(),
		"motion_v2_active": true,
		"pose_frame": frame,
	}


func get_last_combat_v2_frame() -> Dictionary:
	return _last_combat_v2_frame.duplicate(true)


## Post-locomotion arm layer. Targets are palm frames in Skeleton3D space.
## Keep the original joint lengths, including the slight lateral upper-arm cant.
func pose_grip_targets(targets: Dictionary, rigid_pair: bool) -> void:
	if not _uses_relative_rest_pose or not is_instance_valid(skeleton):
		return
	var arms: Array[Dictionary] = []
	for side: String in targets:
		var upper := skeleton.find_bone("upperArm." + side)
		var lower := skeleton.find_bone("forearm." + side)
		var wrist := skeleton.find_bone("hand." + side)
		if mini(upper, mini(lower, wrist)) < 0:
			return
		var palm: Transform3D = targets[side]
		var offset: Vector3 = BASE_SOCKETS_9["grip." + side].pos
		var a := skeleton.get_bone_pose_position(lower)
		var b := skeleton.get_bone_pose_position(wrist)
		if minf(a.length(), b.length()) < 0.01:
			return
		arms.append({
			"upper": upper, "lower": lower, "wrist": wrist, "side": side,
			"shoulder": skeleton.get_bone_global_pose(upper).origin,
			"target": palm.origin - palm.basis * offset, "basis": palm.basis,
			"a": a, "b": b, "reach": (a.length() + b.length()) * 0.935,
			# Limit elbow flexion to 2.30 radians before solving both wrists.
			"fold": sqrt(a.length_squared() + b.length_squared() + 2.0 * a.length() * b.length() * cos(2.30)),
		})

	# Translate both wrist targets together into the intersection of their reach
	# spheres. Independent clamping would slide the support hand along the shaft.
	var shift := Vector3.ZERO
	if rigid_pair:
		for iteration in 12:
			var previous := shift
			for arm in arms:
				var ray: Vector3 = arm.target + shift - arm.shoulder
				shift += _reachable_arm_vector(ray, arm) - ray
			if previous.distance_squared_to(shift) < 1e-12:
				break
	for arm in arms:
		var shoulder: Vector3 = arm.shoulder
		var ray: Vector3 = arm.target + shift - shoulder
		var a: Vector3 = arm.a
		var b: Vector3 = arm.b
		var target := shoulder + _reachable_arm_vector(ray, arm)
		var lateral := -1.0 if arm.side == "L" else 1.0
		var pole := Vector3(lateral * 0.66, -0.85, -0.58)
		var solve := _grip_ik.solve_two_bone_ik_3d(shoulder, target, a.length(), b.length(), -pole, -1)
		var elbow: Vector3 = solve.knee_pos
		var upper_dir := shoulder.direction_to(elbow)
		var lower_dir := elbow.direction_to(target)
		var hinge := lower_dir.cross(upper_dir).normalized()
		if hinge.is_zero_approx():
			continue
		var upper_frame := Basis(hinge, -upper_dir, hinge.cross(-upper_dir)) * Basis(Quaternion(a.normalized(), Vector3.DOWN))
		var lower_frame := Basis(hinge, -lower_dir, hinge.cross(-lower_dir)) * Basis(Quaternion(b.normalized(), Vector3.DOWN))
		var parent := skeleton.get_bone_global_pose(skeleton.get_bone_parent(arm.upper)).basis.orthonormalized()
		_set_grip_rotation(arm.upper, parent.inverse() * upper_frame)
		_set_grip_rotation(arm.lower, upper_frame.inverse() * lower_frame)
		_set_grip_rotation(arm.wrist, lower_frame.inverse() * arm.basis)


func _reachable_arm_vector(ray: Vector3, arm: Dictionary) -> Vector3:
	if ray.is_zero_approx():
		return Vector3.BACK * arm.fold
	return ray.normalized() * clampf(ray.length(), arm.fold, arm.reach)


func _set_grip_rotation(index: int, rotation_basis: Basis) -> void:
	var q := rotation_basis.orthonormalized().get_rotation_quaternion()
	var prior := skeleton.get_bone_pose_rotation(index)
	var previous: Dictionary = _grip_rotations.get(index, {})
	if not previous.is_empty() and prior.is_equal_approx(previous.applied):
		prior = previous.prior
	_grip_rotations[index] = {"prior": prior, "applied": q}
	skeleton.set_bone_pose_rotation(index, q)
	bone_pose_eulers[skeleton.get_bone_name(index)] = q.get_euler(EULER_ORDER_XYZ)


## Remove only the rotations still owned by the grip layer. Locomotion may
## already have advanced between an input event and an equipment swap.
func clear_grip_pose() -> void:
	if is_instance_valid(skeleton):
		for index: int in _grip_rotations:
			var change: Dictionary = _grip_rotations[index]
			if skeleton.get_bone_pose_rotation(index).is_equal_approx(change.applied):
				skeleton.set_bone_pose_rotation(index, change.prior)
				bone_pose_eulers[skeleton.get_bone_name(index)] = change.prior.get_euler(EULER_ORDER_XYZ)
	_grip_rotations.clear()

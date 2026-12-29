class_name WearableFitter
extends Node

## Wearable attachment and secondary cloth/cloak motion fitter.
## Attaches garments and equipment to BoneAttachment3D on a target Skeleton3D
## (or procedural fallback anchors) and integrates damped velocity/wind swing
## with capsule anti-clipping constraints.
##
## Compatible with AvatarRig (20-bone dot-camelCase), hero_body_* (25-bone
## snake_case), Race16 (16-bone), and fp_first_person_arms_hands (11-bone
## bilateral foreground arm/hand rig in dot-case or snake_case) with 0 root
## bone fallbacks.

signal on_outfit_changed(summary: Dictionary)

const SLOT_BONE_CANDIDATES: Dictionary = {
	"head": ["head", "Head", "mixamorig:Head", "neck", "neck_0"],
	"head_crown": ["head", "Head", "mixamorig:Head", "neck", "neck_0"],
	"head_face": ["head", "Head", "mixamorig:Head", "jaw", "neck", "neck_0"],
	"helmet": ["head", "Head", "mixamorig:Head", "neck", "neck_0"],
	"jaw": ["jaw", "Jaw", "head", "Head"],
	"neck": ["neck", "Neck", "neck_0", "mixamorig:Neck", "chest", "torso", "spine"],
	"scarf": ["neck", "Neck", "neck_0", "mixamorig:Neck", "chest", "torso", "spine"],
	"cape": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine", "neck", "neck_0"],
	"cloak": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine", "neck", "neck_0"],
	"mantle": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine", "neck", "neck_0"],
	"back": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine"],
	"banner": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine", "neck", "neck_0"],
	"torso": ["torso", "Torso", "chest", "Chest", "Spine2", "spine", "Spine", "Spine1"],
	"chest": ["chest", "Chest", "Spine2", "torso", "Torso", "spine", "Spine"],
	"coat": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"surcoat": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"tunic": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"vest": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"armor": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"chestplate": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"spine": ["spine", "Spine", "Spine1", "torso", "Torso", "chest", "Chest", "pelvis"],
	"pelvis": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"skirt": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"skirt_f": ["skirt_F", "pelvis"],
	"skirt_b": ["skirt_B", "pelvis"],
	"cape_curtain": ["capeCurtain", "chest", "torso"],
	"gloves": ["hand.L", "hand_L", "hand.R", "hand_R"],
	"waist": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"belt": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"sash": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"shoulder_l": ["shoulder_L", "shoulder.L", "LeftShoulder", "mixamorig:LeftShoulder", "upper_arm_L", "upperArm.L", "arm_L_upper", "LeftArm", "chest", "torso", "spine", "forearm_L", "forearm.L"],
	"shoulder_r": ["shoulder_R", "shoulder.R", "RightShoulder", "mixamorig:RightShoulder", "upper_arm_R", "upperArm.R", "arm_R_upper", "RightArm", "chest", "torso", "spine", "forearm_R", "forearm.R"],
	"upper_arm_l": ["upper_arm_L", "upperArm.L", "arm_L_upper", "LeftArm", "mixamorig:LeftArm", "shoulder_L", "shoulder.L", "chest", "torso", "spine", "forearm_L", "forearm.L"],
	"upper_arm_r": ["upper_arm_R", "upperArm.R", "arm_R_upper", "RightArm", "mixamorig:RightArm", "shoulder_R", "shoulder.R", "chest", "torso", "spine", "forearm_R", "forearm.R"],
	"arm_l_upper": ["upper_arm_L", "arm_L_upper", "upperArm.L", "LeftArm", "mixamorig:LeftArm", "shoulder_L", "shoulder.L", "chest", "torso", "spine", "forearm_L", "forearm.L"],
	"arm_r_upper": ["upper_arm_R", "arm_R_upper", "upperArm.R", "RightArm", "mixamorig:RightArm", "shoulder_R", "shoulder.R", "chest", "torso", "spine", "forearm_R", "forearm.R"],
	"forearm_l": ["forearm_L", "forearm.L", "arm_L_lower", "LeftForeArm", "mixamorig:LeftForeArm", "wrist_L", "wrist.L", "upper_arm_L", "upperArm.L", "arm_L_upper", "chest", "torso"],
	"forearm_r": ["forearm_R", "forearm.R", "arm_R_lower", "RightForeArm", "mixamorig:RightForeArm", "wrist_R", "wrist.R", "upper_arm_R", "upperArm.R", "arm_R_upper", "chest", "torso"],
	"arm_l_lower": ["forearm_L", "arm_L_lower", "forearm.L", "LeftForeArm", "mixamorig:LeftForeArm", "wrist_L", "wrist.L", "upper_arm_L", "arm_L_upper", "chest", "torso"],
	"arm_r_lower": ["forearm_R", "arm_R_lower", "forearm.R", "RightForeArm", "mixamorig:RightForeArm", "wrist_R", "wrist.R", "upper_arm_R", "arm_R_upper", "chest", "torso"],
	"bracer_l": ["forearm_L", "forearm.L", "arm_L_lower", "LeftForeArm", "mixamorig:LeftForeArm", "wrist_L", "wrist.L", "hand_L", "hand.L"],
	"bracer_r": ["forearm_R", "forearm.R", "arm_R_lower", "RightForeArm", "mixamorig:RightForeArm", "wrist_R", "wrist.R", "hand_R", "hand.R"],
	"bracer": ["forearm_R", "forearm.R", "arm_R_lower", "forearm_L", "forearm.L", "arm_L_lower", "wrist_R", "wrist.R"],
	"vambrace_l": ["forearm_L", "forearm.L", "arm_L_lower", "LeftForeArm", "mixamorig:LeftForeArm", "wrist_L", "wrist.L", "hand_L", "hand.L"],
	"vambrace_r": ["forearm_R", "forearm.R", "arm_R_lower", "RightForeArm", "mixamorig:RightForeArm", "wrist_R", "wrist.R", "hand_R", "hand.R"],
	"vambrace": ["forearm_R", "forearm.R", "arm_R_lower", "forearm_L", "forearm.L", "arm_L_lower", "wrist_R", "wrist.R"],
	"sleeve_l": ["forearm_L", "forearm.L", "arm_L_lower", "upper_arm_L", "upperArm.L", "arm_L_upper", "wrist_L", "wrist.L"],
	"sleeve_r": ["forearm_R", "forearm.R", "arm_R_lower", "upper_arm_R", "upperArm.R", "arm_R_upper", "wrist_R", "wrist.R"],
	"sleeve": ["forearm_R", "forearm.R", "arm_R_lower", "forearm_L", "forearm.L", "arm_L_lower"],
	"cuff_l": ["wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower", "hand_L", "hand.L"],
	"cuff_r": ["wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower", "hand_R", "hand.R"],
	"wrist_l": ["wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower", "hand_L", "hand.L"],
	"wrist_r": ["wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower", "hand_R", "hand.R"],
	"hand_l": ["hand_L", "hand.L", "LeftHand", "mixamorig:LeftHand", "paw_FL", "wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower", "upper_arm_L", "arm_L_upper", "chest", "torso"],
	"hand_r": ["hand_R", "hand.R", "RightHand", "mixamorig:RightHand", "paw_FR", "wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower", "upper_arm_R", "arm_R_upper", "chest", "torso"],
	"glove_l": ["hand_L", "hand.L", "wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower"],
	"glove_r": ["hand_R", "hand.R", "wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower"],
	"gauntlet_l": ["hand_L", "hand.L", "forearm_L", "forearm.L", "arm_L_lower", "wrist_L", "wrist.L"],
	"gauntlet_r": ["hand_R", "hand.R", "forearm_R", "forearm.R", "arm_R_lower", "wrist_R", "wrist.R"],
	"thumb_l": ["thumb_L", "thumb.L", "hand_L", "hand.L", "wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower"],
	"thumb_r": ["thumb_R", "thumb.R", "hand_R", "hand.R", "wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower"],
	"fingers_l": ["fingers_L", "fingers.L", "hand_L", "hand.L", "wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower"],
	"fingers_r": ["fingers_R", "fingers.R", "hand_R", "hand.R", "wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower"],
	"thigh_l": ["thigh_L", "thigh.L", "leg_L_upper", "LeftUpLeg", "mixamorig:LeftUpLeg", "leg_BL_upper", "pelvis", "hips"],
	"thigh_r": ["thigh_R", "thigh.R", "leg_R_upper", "RightUpLeg", "mixamorig:RightUpLeg", "leg_BR_upper", "pelvis", "hips"],
	"leg_l_upper": ["thigh_L", "leg_L_upper", "thigh.L", "LeftUpLeg", "mixamorig:LeftUpLeg", "leg_BL_upper", "pelvis", "hips"],
	"leg_r_upper": ["thigh_R", "leg_R_upper", "thigh.R", "RightUpLeg", "mixamorig:RightUpLeg", "leg_BR_upper", "pelvis", "hips"],
	"pants_l": ["thigh_L", "thigh.L", "leg_L_upper", "pelvis", "hips"],
	"pants_r": ["thigh_R", "thigh.R", "leg_R_upper", "pelvis", "hips"],
	"trousers_l": ["thigh_L", "thigh.L", "leg_L_upper", "pelvis", "hips"],
	"trousers_r": ["thigh_R", "thigh.R", "leg_R_upper", "pelvis", "hips"],
	"shin_l": ["shin_L", "shin.L", "leg_L_lower", "LeftLeg", "mixamorig:LeftLeg", "leg_BL_lower", "thigh_L", "thigh.L", "leg_L_upper", "pelvis"],
	"shin_r": ["shin_R", "shin.R", "leg_R_lower", "RightLeg", "mixamorig:RightLeg", "leg_BR_lower", "thigh_R", "thigh.R", "leg_R_upper", "pelvis"],
	"leg_l_lower": ["shin_L", "leg_L_lower", "shin.L", "LeftLeg", "mixamorig:LeftLeg", "leg_BL_lower", "thigh_L", "leg_L_upper", "pelvis"],
	"leg_r_lower": ["shin_R", "leg_R_lower", "shin.R", "RightLeg", "mixamorig:RightLeg", "leg_BR_lower", "thigh_R", "leg_R_upper", "pelvis"],
	"greaves_l": ["shin_L", "shin.L", "leg_L_lower", "thigh_L", "thigh.L", "pelvis"],
	"greaves_r": ["shin_R", "shin.R", "leg_R_lower", "thigh_R", "thigh.R", "pelvis"],
	"foot_l": ["foot_L", "foot.L", "LeftFoot", "mixamorig:LeftFoot", "shin_L", "shin.L", "leg_L_lower", "pelvis"],
	"foot_r": ["foot_R", "foot.R", "RightFoot", "mixamorig:RightFoot", "shin_R", "shin.R", "leg_R_lower", "pelvis"],
	"boots_l": ["foot_L", "foot.L", "shin_L", "shin.L", "leg_L_lower", "pelvis"],
	"boots_r": ["foot_R", "foot.R", "shin_R", "shin.R", "leg_R_lower", "pelvis"],
}

const BODY_ARCHETYPE_SCALES: Dictionary = {
	"petite": Vector3(0.90, 0.88, 0.90),
	"standard": Vector3(1.00, 1.00, 1.00),
	"stout": Vector3(1.16, 1.14, 1.16),
}

const PROTECTED_BODY_REGIONS: Array = ["HEAD", "NECK", "HAND_L", "HAND_R"]

const V7_STYLE_ID: String = "teardown_v7_option3"
const V7_BODY_PITCH_M: float = 0.03125
const V7_GARMENT_PITCH_M: float = 0.015625
const V7_HEADWEAR_PITCH_M: float = 0.0125
const V7_HAIR_COEXISTENCE_TIERS: Array[String] = ["OPEN_CROWN", "BRIMMED_HAT", "HOOD_COWL", "FULL_HELM"]
const V7_HAIR_VARIANT_BY_TIER: Dictionary = {
	"OPEN_CROWN": "hair.default",
	"BRIMMED_HAT": "hair.under_hat",
	"HOOD_COWL": "hair.under_hood",
	"FULL_HELM": "hair.under_helmet",
}
const V7_HAIR_TIER_PRIORITY: Dictionary = {
	"OPEN_CROWN": 0,
	"BRIMMED_HAT": 1,
	"HOOD_COWL": 2,
	"FULL_HELM": 3,
}

const V2_ERROR_MISSING_RESOURCE: String = "missing_garment_resource"
const V2_ERROR_PROTECTED_MASK: String = "forbidden_protected_body_mask"
const V2_ERROR_MISSING_BONES: String = "missing_required_bones"
const V2_ERROR_MISSING_SOCKETS: String = "missing_required_sockets"
const V2_ERROR_INVALID_SKIRT: String = "invalid_split_skirt"
const V2_ERROR_INVALID_CLOTH: String = "invalid_cloth_panel"
const V2_ERROR_RIGID_SHEAR: String = "rigid_socket_shear_detected"

const V2_SOCKET_SPECS: Dictionary = {
	"grip.L": {"bone": "hand.L", "pos": Vector3(0.0, -0.048, 0.016), "rot": Vector3.ZERO},
	"grip.R": {"bone": "hand.R", "pos": Vector3(0.0, -0.048, 0.016), "rot": Vector3.ZERO},
	"belt.L": {"bone": "pelvis", "pos": Vector3(-0.185, 0.08, 0.0), "rot": Vector3.ZERO},
	"belt.R": {"bone": "pelvis", "pos": Vector3(0.185, 0.08, 0.0), "rot": Vector3.ZERO},
	"back.high": {"bone": "chest", "pos": Vector3(0.0, 0.10, -0.14), "rot": Vector3.ZERO},
	"back.low": {"bone": "spine", "pos": Vector3(0.0, 0.02, -0.13), "rot": Vector3.ZERO},
	"cape.root": {"bone": "chest", "pos": Vector3(0.0, 0.15, -0.115), "rot": Vector3.ZERO},
	"head.crown": {"bone": "head", "pos": Vector3(0.0, 0.255, -0.01), "rot": Vector3.ZERO},
	"head.face": {"bone": "head", "pos": Vector3(0.0, 0.115, 0.105), "rot": Vector3.ZERO},
	"head.scalp": {"bone": "head", "pos": Vector3(0.0, 0.235, -0.012), "rot": Vector3.ZERO},
	"head.beard": {"bone": "jaw", "fallback_bone": "head", "pos": Vector3(0.0, -0.028, 0.048), "rot": Vector3.ZERO},
	"head.ear.L": {"bone": "head", "pos": Vector3(-0.10, 0.11, -0.01), "rot": Vector3.ZERO},
	"head.ear.R": {"bone": "head", "pos": Vector3(0.10, 0.11, -0.01), "rot": Vector3.ZERO},
	"head.horn.L": {"bone": "head", "pos": Vector3(-0.068, 0.215, 0.032), "rot": Vector3.ZERO},
	"head.horn.R": {"bone": "head", "pos": Vector3(0.068, 0.215, 0.032), "rot": Vector3.ZERO},
	"face.cheek.L": {"bone": "head", "pos": Vector3(-0.056, 0.082, 0.092), "rot": Vector3.ZERO},
	"face.cheek.R": {"bone": "head", "pos": Vector3(0.056, 0.082, 0.092), "rot": Vector3.ZERO},
	"pelvis": {"bone": "pelvis", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
	"neck": {"bone": "neck", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
	"chest": {"bone": "chest", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
	"spine": {"bone": "spine", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
	"shoulder.L": {"bone": "shoulder.L", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
	"shoulder.R": {"bone": "shoulder.R", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
	"forearm.L": {"bone": "forearm.L", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
	"forearm.R": {"bone": "forearm.R", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
	"hand.L": {"bone": "hand.L", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
	"hand.R": {"bone": "hand.R", "pos": Vector3.ZERO, "rot": Vector3.ZERO},
}

const V2_MOUNT_SLOT_DEFAULT_BONES: Dictionary = {
	"hair": ["head"],
	"hat": ["head"],
	"helmet": ["head"],
	"crown": ["head"],
	"eyes": ["head"],
	"mask": ["head"],
	"ear.L": ["head"],
	"ear.R": ["head"],
	"horn.L": ["head"],
	"horn.R": ["head"],
	"under_top": ["chest"],
	"outer_top": ["chest"],
	"armor_chest": ["chest"],
	"under_bottom": ["pelvis"],
	"outer_bottom": ["pelvis"],
	"skirt": ["pelvis"],
	"greaves": ["shin.L", "shin.R"],
	"belt": ["pelvis"],
	"belt.L": ["pelvis"],
	"belt.R": ["pelvis"],
	"apron": ["pelvis"],
	"cape": ["chest"],
	"shawl": ["chest"],
	"back_accessory": ["chest"],
	"foot.L": ["foot.L"],
	"foot.R": ["foot.R"],
	"footwear": ["foot.L", "foot.R"],
	"bracer.L": ["forearm.L"],
	"bracer.R": ["forearm.R"],
	"glove.L": ["hand.L"],
	"glove.R": ["hand.R"],
	"gloves": ["hand.L", "hand.R"],
	"skirt_F": ["skirt_F"],
	"skirt_B": ["skirt_B"],
}

const SLOT_FALLBACK_OFFSETS: Dictionary = {
	"head": Vector3(0.0, 1.55, 0.0),
	"helmet": Vector3(0.0, 1.55, 0.0),
	"cape": Vector3(0.0, 1.32, -0.14),
	"cloak": Vector3(0.0, 1.32, -0.14),
	"back": Vector3(0.0, 1.18, -0.16),
	"torso": Vector3(0.0, 1.10, 0.0),
	"chest": Vector3(0.0, 1.18, 0.0),
	"skirt": Vector3(0.0, 0.85, 0.0),
	"waist": Vector3(0.0, 0.90, 0.0),
	"belt": Vector3(0.0, 0.90, 0.0),
	"shoulder_l": Vector3(-0.26, 1.34, 0.0),
	"shoulder_r": Vector3(0.26, 1.34, 0.0),
	"upper_arm_l": Vector3(-0.30, 1.22, 0.0),
	"upper_arm_r": Vector3(0.30, 1.22, 0.0),
	"forearm_l": Vector3(-0.34, 1.02, 0.06),
	"forearm_r": Vector3(0.34, 1.02, 0.06),
	"bracer_l": Vector3(-0.34, 1.00, 0.06),
	"bracer_r": Vector3(0.34, 1.00, 0.06),
	"vambrace_l": Vector3(-0.34, 1.00, 0.06),
	"vambrace_r": Vector3(0.34, 1.00, 0.06),
	"sleeve_l": Vector3(-0.32, 1.12, 0.02),
	"sleeve_r": Vector3(0.32, 1.12, 0.02),
	"wrist_l": Vector3(-0.36, 0.96, 0.10),
	"wrist_r": Vector3(0.36, 0.96, 0.10),
	"hand_l": Vector3(-0.38, 0.92, 0.14),
	"hand_r": Vector3(0.38, 0.92, 0.14),
	"thumb_l": Vector3(-0.38, 0.91, 0.16),
	"thumb_r": Vector3(0.38, 0.91, 0.16),
	"fingers_l": Vector3(-0.39, 0.89, 0.18),
	"fingers_r": Vector3(0.39, 0.89, 0.18),
	"pelvis": Vector3(0.0, 0.90, 0.0),
	"spine": Vector3(0.0, 1.04, 0.0),
	"neck": Vector3(0.0, 1.44, 0.0),
	"head_crown": Vector3(0.0, 1.66, 0.0),
	"head_face": Vector3(0.0, 1.56, 0.12),
	"thigh_l": Vector3(-0.11, 0.68, 0.0),
	"thigh_r": Vector3(0.11, 0.68, 0.0),
	"shin_l": Vector3(-0.11, 0.34, 0.0),
	"shin_r": Vector3(0.11, 0.34, 0.0),
	"foot_l": Vector3(-0.11, 0.06, 0.04),
	"foot_r": Vector3(0.11, 0.06, 0.04),
	"skirt_f": Vector3(0.0, 0.85, 0.09375),
	"skirt_b": Vector3(0.0, 0.85, -0.09375),
	"cape_curtain": Vector3(0.0, 1.32, -0.14),
	"gloves": Vector3(-0.38, 0.92, 0.14),
}

const CLOTH_SLOTS: Array = [
	"cape",
	"cloak",
	"mantle",
	"skirt",
	"sash",
	"scarf",
	"banner",
]

var _fitted_entries: Array[Dictionary] = []
var _suppress_outfit_signal: bool = false

# WP-AC23 V2 Mounted Garment Registry & Bounded LRU Mesh/Material Cache
var _v2_mounted_garments: Dictionary = {} # mount_key -> mounted_record
var _v2_mount_seq: int = 0
var _v2_cache_capacity: int = 48
var _v2_resource_cache: Dictionary = {} # key -> Resource (Mesh or PackedScene)
var _v2_resource_lru: Array[String] = []
var _v2_material_cache: Dictionary = {} # key -> Material
var _v2_material_lru: Array[String] = []
var _v2_cache_hits: int = 0
var _v2_cache_misses: int = 0
var _v2_cache_evictions: int = 0


func _exit_tree() -> void:
	_fitted_entries.clear()
	_active_mount_leases.clear()
	_v2_mounted_garments.clear()
	clear_cache()


func fit_wearable(
	target_root: Node3D,
	slot: String,
	wearable_node: Node3D,
	body_radius: float = 0.28,
	garment_id: String = ""
) -> Node3D:
	if target_root == null or wearable_node == null:
		return null

	_unfit_wearable_internal(wearable_node, false)

	var norm_slot: String = _normalize_slot_key(slot)
	if norm_slot.is_empty():
		norm_slot = "torso"
	var clamped_radius: float = clampf(body_radius, 0.08, 1.50)

	var skeleton: Skeleton3D = _find_skeleton(target_root)
	var anchor: Node3D = null
	var used_bone: String = ""
	var used_root_fallback: bool = false

	if skeleton != null:
		var bone_idx: int = _resolve_bone_index(skeleton, norm_slot)
		if bone_idx >= 0:
			used_bone = skeleton.get_bone_name(bone_idx)
			used_root_fallback = (bone_idx == 0 and used_bone.to_lower() == "root" and norm_slot != "root")
			var bone_att: BoneAttachment3D = BoneAttachment3D.new()
			bone_att.name = "WearableBone_%s" % norm_slot
			bone_att.bone_name = used_bone
			skeleton.add_child(bone_att)
			anchor = bone_att

	if anchor == null:
		var proc_anchor: Node3D = Node3D.new()
		proc_anchor.name = "WearableAnchor_%s" % norm_slot
		var offset_raw: Variant = SLOT_FALLBACK_OFFSETS.get(norm_slot, Vector3(0.0, 1.0, 0.0))
		var offset_vec: Vector3 = offset_raw as Vector3 if offset_raw is Vector3 else Vector3(0.0, 1.0, 0.0)
		proc_anchor.position = offset_vec
		target_root.add_child(proc_anchor)
		anchor = proc_anchor

	if wearable_node.get_parent() != null:
		wearable_node.get_parent().remove_child(wearable_node)
	anchor.add_child(wearable_node)

	var resolved_gid: String = garment_id.strip_edges()
	if resolved_gid.is_empty():
		resolved_gid = str(wearable_node.get_meta("garment_id", wearable_node.get_meta("entry_id", wearable_node.name))).strip_edges()
	if not resolved_gid.is_empty():
		wearable_node.set_meta("garment_id", resolved_gid)
	wearable_node.set_meta("wearable_slot", norm_slot)
	wearable_node.set_meta("attached_bone_name", used_bone)

	var is_cloth: bool = CLOTH_SLOTS.has(norm_slot)
	var rest_pos: Vector3 = wearable_node.position
	if is_cloth and (norm_slot == "cape" or norm_slot == "cloak" or norm_slot == "mantle"):
		var min_back_z: float = -maxf(clamped_radius * 0.55, 0.10)
		if rest_pos.z > min_back_z:
			rest_pos.z = min_back_z
			wearable_node.position = rest_pos

	var entry: Dictionary = {
		"target_root": target_root,
		"anchor": anchor,
		"wearable": wearable_node,
		"slot": norm_slot,
		"garment_id": resolved_gid,
		"bone_name": used_bone,
		"attached_to_skeleton": anchor is BoneAttachment3D,
		"used_root_fallback": used_root_fallback,
		"body_radius": clamped_radius,
		"is_cloth": is_cloth,
		"rest_position": rest_pos,
		"rest_rotation": wearable_node.rotation,
		"swing_angles": Vector2.ZERO,
		"swing_velocity": Vector2.ZERO,
		"stiffness": 22.0 if is_cloth else 48.0,
		"damping": 5.5 if is_cloth else 9.0,
		"clearance_offset": 0.0,
	}
	_fitted_entries.append(entry)
	_emit_outfit_changed_if_enabled()
	return anchor


## Hero cage bundles have already been sized in metres. Keep this path separate
## from the legacy archetype scaler below or the shell clearance is applied twice.
## The native fit resolves the actual grid before any scene nodes are created.
static func fit_hero_bundle(path: String, omitted_ids := PackedStringArray()) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {"ok": false, "error": "missing_hero_bundle"}
	if not ClassDB.can_instantiate(&"SeedHeroFit"):
		return {"ok": false, "error": "missing_seed_hero_fit"}
	var solver := ClassDB.instantiate(&"SeedHeroFit") as RefCounted
	var fit: Dictionary
	if omitted_ids.is_empty():
		fit = solver.call("fit_bundle", path)
	else:
		fit = solver.call("fit_bundle_excluding", path, omitted_ids)
	if not fit.get("ok", false):
		return fit
	if omitted_ids.is_empty() and not fit.get("fit_matches_reference", false):
		return {"ok": false, "error": "hero_fit_reference_mismatch"}
	if not fit.report.passed:
		return {"ok": false, "error": "hero_bind_conflict", "report": fit.report, "garments": fit.garments}
	for pose_name: String in fit.pose_audits:
		var audit: Dictionary = fit.pose_audits[pose_name]
		if not audit.passed or float(audit.get("maxPenetrationM", INF)) > 1e-9:
			return {"ok": false, "error": "unsafe_hero_pose_" + pose_name, "audit": audit,
				"garments": fit.garments}
	for garment: Dictionary in fit.garments:
		for region: String in garment.get("occludesBodyRegions", []):
			if region in PROTECTED_BODY_REGIONS:
				return {"ok": false, "error": V2_ERROR_PROTECTED_MASK, "region": region}
	return fit


## Mounts a multi-part rigid/semi-rigid segmented voxel garment directly onto the host
## skeleton's canonical body bones (zero separate garment skeleton; pants/tunics/boots
## directly inherit the character's exact limb animations at archetype-scaled clearance).
func fit_segmented_voxel_garment(
	target_root: Node3D,
	archetype: String,
	segment_nodes: Dictionary,
	coverage_mask: Array = [],
	clearance_m: float = 0.020
) -> Dictionary:
	var result: Dictionary = {
		"ok": false,
		"archetype": archetype.strip_edges().to_lower(),
		"attached_segments": 0,
		"hidden_regions": [],
		"error": "",
	}
	if target_root == null or segment_nodes.is_empty():
		result["error"] = "empty_target_or_segments"
		return result

	var norm_arch: String = str(result["archetype"])
	if not BODY_ARCHETYPE_SCALES.has(norm_arch):
		result["error"] = "unknown_body_archetype"
		return result

	for region_raw: Variant in coverage_mask:
		var region_key: String = str(region_raw).strip_edges().to_upper()
		if PROTECTED_BODY_REGIONS.has(region_key):
			result["error"] = "forbidden_preserve_mask_cull:%s" % region_key
			return result

	var arch_scale: Vector3 = BODY_ARCHETYPE_SCALES[norm_arch] as Vector3
	var radial_boost: float = clampf(1.0 + clearance_m * 2.5, 1.01, 1.25)
	var attached: Array[Node3D] = []

	var prev_suppress: bool = _suppress_outfit_signal
	_suppress_outfit_signal = true
	for slot_raw: Variant in segment_nodes.keys():
		var slot_key: String = _normalize_slot_key(str(slot_raw))
		var node_raw: Variant = segment_nodes[slot_raw]
		if not (node_raw is Node3D):
			continue
		var seg_node: Node3D = node_raw as Node3D
		seg_node.scale = Vector3(arch_scale.x * radial_boost, arch_scale.y, arch_scale.z * radial_boost)
		var anchor: Node3D = fit_wearable(target_root, slot_key, seg_node, 0.22 * arch_scale.x)
		if anchor != null:
			attached.append(seg_node)
	_suppress_outfit_signal = prev_suppress

	var hidden_regions: Array[String] = []
	for region_raw: Variant in coverage_mask:
		var region_key: String = str(region_raw).strip_edges().to_upper()
		if region_key.is_empty():
			continue
		_set_body_region_visible(target_root, region_key, false)
		hidden_regions.append(region_key)

	result["ok"] = attached.size() > 0
	result["attached_segments"] = attached.size()
	result["hidden_regions"] = hidden_regions
	if attached.size() > 0:
		_emit_outfit_changed_if_enabled()
	return result


func _set_body_region_visible(node: Node, region_key: String, vis: bool) -> void:
	if node is Node3D:
		var meta_region: String = str(node.get_meta("body_region", "")).strip_edges().to_upper()
		if meta_region == region_key:
			(node as Node3D).visible = vis
	for child: Node in node.get_children():
		_set_body_region_visible(child, region_key, vis)


func unfit_wearable(wearable_node: Node3D) -> void:
	_unfit_wearable_internal(wearable_node, true)


func _unfit_wearable_internal(wearable_node: Node3D, emit_change: bool) -> bool:
	if wearable_node == null:
		return false
	var kept: Array[Dictionary] = []
	var removed: bool = false
	for entry: Dictionary in _fitted_entries:
		var w_obj: Variant = entry["wearable"]
		if w_obj == wearable_node:
			removed = true
			var anchor_obj: Variant = entry["anchor"]
			if is_instance_valid(wearable_node) and wearable_node.get_parent() == anchor_obj:
				wearable_node.get_parent().remove_child(wearable_node)
			if anchor_obj != null and is_instance_valid(anchor_obj):
				var anchor_node: Node = anchor_obj as Node
				if anchor_node.get_parent() != null:
					anchor_node.get_parent().remove_child(anchor_node)
				if not anchor_node.is_queued_for_deletion():
					anchor_node.free()
		else:
			kept.append(entry)
	_fitted_entries = kept
	if removed and emit_change:
		_emit_outfit_changed_if_enabled()
	return removed


func unfit_slot(slot: String, free_wearables: bool = false) -> int:
	var norm_slot: String = _normalize_slot_key(slot)
	if norm_slot.is_empty():
		return 0
	var to_remove: Array[Node3D] = []
	for entry: Dictionary in _fitted_entries:
		if str(entry.get("slot", "")) == norm_slot:
			var w_obj: Variant = entry.get("wearable", null)
			if w_obj is Node3D and is_instance_valid(w_obj):
				to_remove.append(w_obj as Node3D)
	var removed_count: int = 0
	for w_node: Node3D in to_remove:
		if _unfit_wearable_internal(w_node, false):
			removed_count += 1
		if free_wearables and is_instance_valid(w_node) and not w_node.is_queued_for_deletion():
			w_node.free()
	if removed_count > 0:
		_emit_outfit_changed_if_enabled()
	return removed_count


func unfit_all(free_wearables: bool = false) -> int:
	var to_remove: Array[Node3D] = []
	for entry: Dictionary in _fitted_entries:
		var w_obj: Variant = entry.get("wearable", null)
		if w_obj is Node3D and is_instance_valid(w_obj):
			to_remove.append(w_obj as Node3D)
	var removed_count: int = 0
	for w_node: Node3D in to_remove:
		if _unfit_wearable_internal(w_node, false):
			removed_count += 1
		if free_wearables and is_instance_valid(w_node) and not w_node.is_queued_for_deletion():
			w_node.free()
	_fitted_entries.clear()
	if removed_count > 0:
		_emit_outfit_changed_if_enabled()
	return removed_count


func get_slot_wearables(slot: String) -> Array[Node3D]:
	var norm_slot: String = _normalize_slot_key(slot)
	var out: Array[Node3D] = []
	for entry: Dictionary in _fitted_entries:
		if str(entry.get("slot", "")) == norm_slot:
			var w_obj: Variant = entry.get("wearable", null)
			if w_obj is Node3D and is_instance_valid(w_obj):
				out.append(w_obj as Node3D)
	return out


func resolve_slot_bone_name(target_root: Node3D, slot: String) -> String:
	if target_root == null:
		return ""
	var skel: Skeleton3D = _find_skeleton(target_root)
	if skel == null:
		return ""
	var norm_slot: String = _normalize_slot_key(slot)
	if norm_slot.is_empty():
		norm_slot = "torso"
	var idx: int = _resolve_bone_index(skel, norm_slot)
	if idx >= 0 and idx < skel.get_bone_count():
		return skel.get_bone_name(idx)
	return ""


func get_root_fallback_count() -> int:
	var count: int = 0
	for entry: Dictionary in _fitted_entries:
		if bool(entry.get("used_root_fallback", false)):
			count += 1
	return count


func get_equipped_summary() -> Dictionary:
	var slots_map: Dictionary = {}
	var entries_list: Array[Dictionary] = []
	var root_fallbacks: int = 0
	var cloth_count: int = 0
	var valid_count: int = 0

	for entry: Dictionary in _fitted_entries:
		var w_obj: Variant = entry.get("wearable", null)
		if w_obj == null or not is_instance_valid(w_obj):
			continue
		valid_count += 1
		var w_node: Node3D = w_obj as Node3D
		var slot_key: String = str(entry.get("slot", ""))
		var bname: String = str(entry.get("bone_name", ""))
		var used_root_fb: bool = bool(entry.get("used_root_fallback", false))
		var is_cl: bool = bool(entry.get("is_cloth", false))
		if used_root_fb:
			root_fallbacks += 1
		if is_cl:
			cloth_count += 1
		var rec: Dictionary = {
			"slot": slot_key,
			"garment_id": str(entry.get("garment_id", "")),
			"node_name": w_node.name if w_node != null else "",
			"bone_name": bname,
			"attached_to_skeleton": bool(entry.get("attached_to_skeleton", false)),
			"used_root_fallback": used_root_fb,
			"is_cloth": is_cl,
			"body_radius": float(entry.get("body_radius", 0.24)),
			"clearance_offset": float(entry.get("clearance_offset", 0.0)),
		}
		entries_list.append(rec)
		slots_map[slot_key] = rec

	var leases_summary: Dictionary = {}
	for lid_raw: Variant in _active_mount_leases.keys():
		var lid: String = str(lid_raw)
		var ldict: Dictionary = _active_mount_leases[lid_raw] as Dictionary
		leases_summary[lid] = {
			"garment_id": str(ldict.get("garment_id", "")),
			"layer": str(ldict.get("layer", "")),
			"slot": str(ldict.get("slot", "")),
			"active": bool(ldict.get("active", false)),
			"soft_zone_214_active": bool(ldict.get("soft_zone_214_active", false)),
		}

	return {
		"fitted_count": valid_count,
		"active_lease_count": _active_mount_leases.size(),
		"root_fallback_count": root_fallbacks,
		"cloth_count": cloth_count,
		"slots": slots_map,
		"entries": entries_list,
		"leases": leases_summary,
	}


func _emit_outfit_changed_if_enabled() -> void:
	if _suppress_outfit_signal:
		return
	on_outfit_changed.emit(get_equipped_summary())


func step_secondary_motion(delta: float, velocity: Vector3, wind: Vector3) -> void:
	var dt: float = clampf(delta, 0.0, 0.05)
	if dt <= 0.0 or _fitted_entries.is_empty():
		return

	var valid_entries: Array[Dictionary] = []
	var relative_air: Vector3 = wind - velocity

	for entry: Dictionary in _fitted_entries:
		var w_obj: Variant = entry["wearable"]
		var root_obj: Variant = entry["target_root"]
		if w_obj == null or not is_instance_valid(w_obj):
			continue
		var wearable: Node3D = w_obj as Node3D
		if wearable == null:
			continue

		var local_air: Vector3 = relative_air
		if root_obj != null and is_instance_valid(root_obj) and root_obj is Node3D:
			var t_root: Node3D = root_obj as Node3D
			var basis_inv: Basis = t_root.global_transform.basis.inverse() if t_root.is_inside_tree() else t_root.transform.basis.inverse()
			local_air = basis_inv * relative_air

		var is_cloth: bool = bool(entry["is_cloth"])
		var gain: float = 0.095 if is_cloth else 0.025
		var target_pitch: float = clampf(-local_air.z * gain, -0.35, 1.05)
		var target_roll: float = clampf(local_air.x * gain * 0.85, -0.65, 0.65)

		var angles: Vector2 = entry["swing_angles"] as Vector2
		var ang_vel: Vector2 = entry["swing_velocity"] as Vector2
		var stiffness: float = float(entry["stiffness"])
		var damping: float = float(entry["damping"])

		var accel_x: float = (target_pitch - angles.x) * stiffness - ang_vel.x * damping
		var accel_y: float = (target_roll - angles.y) * stiffness - ang_vel.y * damping
		ang_vel.x += accel_x * dt
		ang_vel.y += accel_y * dt
		angles.x += ang_vel.x * dt
		angles.y += ang_vel.y * dt

		# Built-in capsule anti-clipping clamp against body_radius
		var radius: float = float(entry["body_radius"])
		var slot_name: String = str(entry["slot"])
		var min_pitch: float = 0.04 + radius * 0.22
		if slot_name == "cape" or slot_name == "cloak" or slot_name == "mantle":
			if angles.x < min_pitch:
				angles.x = min_pitch
				if ang_vel.x < 0.0:
					ang_vel.x = 0.0
			angles.x = minf(angles.x, 1.15)
			angles.y = clampf(angles.y, -0.58, 0.58)
		elif slot_name == "skirt":
			var skirt_flare: float = radius * 0.18
			angles.x = clampf(angles.x, -0.32 + skirt_flare, 0.65)
			angles.y = clampf(angles.y, -0.45, 0.45)
		else:
			angles.x = clampf(angles.x, -0.25, 0.25)
			angles.y = clampf(angles.y, -0.25, 0.25)

		entry["swing_angles"] = angles
		entry["swing_velocity"] = ang_vel

		var rest_rot: Vector3 = entry["rest_rotation"] as Vector3
		var rest_pos: Vector3 = entry["rest_position"] as Vector3
		wearable.rotation = rest_rot + Vector3(angles.x, 0.0, angles.y)

		var radial_clearance: float = 0.0
		if is_cloth:
			radial_clearance = maxf(0.0, (radius * 0.16) * (1.0 - clampf(angles.x, 0.0, 1.0)))
			wearable.position = rest_pos + Vector3(0.0, 0.0, -radial_clearance)
		entry["clearance_offset"] = radial_clearance

		valid_entries.append(entry)

	_fitted_entries = valid_entries


func get_fitted_count() -> int:
	return _fitted_entries.size()


func get_wearable_state(wearable_node: Node3D) -> Dictionary:
	for entry: Dictionary in _fitted_entries:
		if entry["wearable"] == wearable_node:
			var angles: Vector2 = entry["swing_angles"] as Vector2
			return {
				"slot": str(entry["slot"]),
				"garment_id": str(entry.get("garment_id", "")),
				"bone_name": str(entry["bone_name"]),
				"attached_to_skeleton": bool(entry.get("attached_to_skeleton", false)),
				"used_root_fallback": bool(entry.get("used_root_fallback", false)),
				"body_radius": float(entry["body_radius"]),
				"is_cloth": bool(entry["is_cloth"]),
				"swing_pitch": angles.x,
				"swing_roll": angles.y,
				"clearance_offset": float(entry["clearance_offset"]),
			}
	return {}


func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node as Skeleton3D
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null


func _normalize_slot_key(raw: String) -> String:
	var trimmed: String = raw.strip_edges()
	if trimmed.is_empty():
		return ""
	# Insert underscore on camelCase boundaries (e.g. upperArm.L -> upper_Arm.L)
	var snake: String = ""
	for i: int in range(trimmed.length()):
		var ch: String = trimmed.substr(i, 1)
		var is_upper: bool = ch != ch.to_lower() and ch == ch.to_upper()
		if is_upper and i > 0:
			var prev: String = trimmed.substr(i - 1, 1)
			var prev_is_lower_or_digit: bool = (prev != prev.to_upper()) or (prev >= "0" and prev <= "9")
			if prev_is_lower_or_digit:
				snake += "_"
		snake += ch
	var key: String = snake.to_lower()
	if key.begins_with("mixamorig:"):
		key = key.substr(10)
	elif key.begins_with("mixamorig_"):
		key = key.substr(10)
	key = key.replace(".", "_").replace("-", "_").replace(" ", "_").replace(":", "_")
	while key.contains("__"):
		key = key.replace("__", "_")
	return key.strip_edges()


func _normalize_bone_key(raw: String) -> String:
	return _normalize_slot_key(raw)


func _compact_bone_key(raw: String) -> String:
	return _normalize_slot_key(raw).replace("_", "")


func _resolve_bone_index(skeleton: Skeleton3D, norm_slot: String) -> int:
	var bone_count: int = skeleton.get_bone_count()
	if bone_count <= 0:
		return -1

	var norm_lookup: Dictionary = {}
	var compact_lookup: Dictionary = {}
	for idx: int in range(bone_count):
		var bname: String = skeleton.get_bone_name(idx)
		var nkey: String = _normalize_bone_key(bname)
		if not norm_lookup.has(nkey):
			norm_lookup[nkey] = idx
		var ckey: String = _compact_bone_key(bname)
		if not compact_lookup.has(ckey):
			compact_lookup[ckey] = idx

	var has_slot_candidates: bool = SLOT_BONE_CANDIDATES.has(norm_slot)
	if has_slot_candidates:
		var candidates: Array = SLOT_BONE_CANDIDATES[norm_slot] as Array
		# Pass 1: exact case-sensitive match in candidate priority order.
		for cand_raw: Variant in candidates:
			var cand: String = str(cand_raw)
			var exact_idx: int = skeleton.find_bone(cand)
			if exact_idx >= 0:
				return exact_idx
		# Pass 2: case-insensitive and separator-normalized match in candidate priority order.
		for cand_raw: Variant in candidates:
			var cand: String = str(cand_raw)
			var ncand: String = _normalize_bone_key(cand)
			if norm_lookup.has(ncand):
				return int(norm_lookup[ncand])
			var ccand: String = _compact_bone_key(cand)
			if compact_lookup.has(ccand):
				return int(compact_lookup[ccand])

	# Pass 3: direct match of the slot key itself (exact, normalized, compact).
	var direct_idx: int = skeleton.find_bone(norm_slot)
	if direct_idx >= 0:
		return direct_idx
	var nslot: String = _normalize_bone_key(norm_slot)
	if norm_lookup.has(nslot):
		return int(norm_lookup[nslot])
	var cslot: String = _compact_bone_key(norm_slot)
	if compact_lookup.has(cslot):
		return int(compact_lookup[cslot])

	# Pass 4: structural non-root fallback (body core first, then bilateral foreground arm bones
	# for 1P arm-only rigs such as fp_first_person_arms_hands -> strictly 0 root fallbacks!).
	var structural_fallbacks: Array[String] = [
		"chest", "torso", "spine", "pelvis",
		"forearm_R", "forearm.R", "forearm_L", "forearm.L",
		"wrist_R", "wrist.R", "wrist_L", "wrist.L",
		"hand_R", "hand.R", "hand_L", "hand.L",
	]
	for fb: String in structural_fallbacks:
		var fb_idx: int = skeleton.find_bone(fb)
		if fb_idx >= 0:
			return fb_idx
		var nfb: String = _normalize_bone_key(fb)
		if norm_lookup.has(nfb):
			return int(norm_lookup[nfb])

	# Pass 5: prefer any non-root bone if skeleton has > 1 bones.
	if bone_count > 1:
		for idx: int in range(bone_count):
			if skeleton.get_bone_name(idx).to_lower() != "root":
				return idx

	return 0


# ============================================================================
# Ticket 314A: Skeleton-Local Equip / Unequip MountLease & 214 Soft-Zone Bridge
# ============================================================================

const PRESERVED_SHELL_PATCHES_314A: Array = [
	"HEAD",
	"NECK",
	"HAND_L",
	"HAND_R",
	"INNER_SHELL",
	"NECKLINE",
	"SEAM_SHOULDER",
	"SEAM_WAIST",
]

var _mount_lease_seq: int = 0
var _active_mount_leases: Dictionary = {}


## Exact Blueprint §3.4 314A signature: `equip(actor, fit, layer) -> MountLease`.
## Mounts in original skeleton local coordinates, verifies pivot preservation,
## hides ONLY completely occluded body-surface patches (coverage_ratio >= 1.0) while
## preserving inner shell, neckline, seams, and protected regions.
func equip(actor: Node, fit: Dictionary, layer: String = "OuterGarment") -> Dictionary:
	if actor == null or fit.is_empty():
		return {"ok": false, "reason": "InvalidActorOrFit"}

	var bind_space: String = str(fit.get("bindSpace", fit.get("bind_space", "skeleton_local")))
	if bind_space != "skeleton_local":
		return {"ok": false, "reason": "UnsupportedBindSpace"}

	if bool(fit.get("shifted_pivot", false)):
		return {"ok": false, "reason": "PivotMismatch"}
	if actor.has_method("verify_pivots_intact") and not bool(actor.call("verify_pivots_intact")):
		return {"ok": false, "reason": "PivotMismatch"}

	_mount_lease_seq += 1
	var lease_id: String = "lease_314a_%d" % _mount_lease_seq
	var garment_id: String = str(fit.get("garment_id", fit.get("id", "garment_%d" % _mount_lease_seq)))

	var mount_node: Node3D = null
	if fit.has("node") and fit["node"] is Node3D:
		mount_node = fit["node"]
	else:
		mount_node = Node3D.new()
		mount_node.name = "Equipped_%s_%d" % [garment_id, _mount_lease_seq]

	var slot_name: String = str(fit.get("slot", "cloak" if layer == "OverDrape" else "torso"))
	var anchor: Node3D = null
	var prev_suppress: bool = _suppress_outfit_signal
	_suppress_outfit_signal = true
	if actor is Node3D:
		anchor = fit_wearable(actor as Node3D, slot_name, mount_node, float(fit.get("body_radius", 0.24)), garment_id)
	_suppress_outfit_signal = prev_suppress

	# Coverage measurement: ONLY hide completely occluded patches (coverage >= 1.0)
	# Never hide INNER_SHELL, NECKLINE, SEAM_*, or PROTECTED_BODY_REGIONS
	var hidden_patches: Array = []
	var preserved_patches: Array = []
	var coverage_raw: Variant = fit.get("coverage_mask", fit.get("coverageMask", {}))
	if coverage_raw is Dictionary:
		for raw_key: Variant in coverage_raw.keys():
			var pkey: String = str(raw_key).strip_edges().to_upper()
			var cov: float = float(coverage_raw[raw_key])
			if PRESERVED_SHELL_PATCHES_314A.has(pkey) or pkey.begins_with("SEAM_"):
				preserved_patches.append(pkey)
				continue
			if cov >= 1.0:
				if actor.has_method("set_patch_visible"):
					if bool(actor.call("set_patch_visible", pkey, false)):
						hidden_patches.append(pkey)
				else:
					hidden_patches.append(pkey)
			else:
				preserved_patches.append(pkey)

	var lease: Dictionary = {
		"ok": true,
		"lease_id": lease_id,
		"garment_id": garment_id,
		"layer": layer,
		"bind_space": bind_space,
		"slot": slot_name,
		"mount_node": mount_node,
		"anchor": anchor,
		"hidden_patches": hidden_patches,
		"preserved_patches": preserved_patches,
		"fit": fit.duplicate(true),
		"soft_zone_214_active": CLOTH_SLOTS.has(slot_name) or layer == "OverDrape",
		"active": true,
	}
	_active_mount_leases[lease_id] = lease
	_emit_outfit_changed_if_enabled()
	return lease


## Unequips a MountLease, restores 100% of hidden body-surface patches, and verifies pivots intact.
func unequip(actor: Node, lease: Dictionary) -> Dictionary:
	if lease.is_empty() or not bool(lease.get("active", false)):
		return {"ok": false, "reason": "InactiveLease"}

	var lease_id: String = str(lease.get("lease_id", ""))
	var mount_node: Variant = lease.get("mount_node", null)
	if mount_node is Node3D and is_instance_valid(mount_node):
		_unfit_wearable_internal(mount_node as Node3D, false)
		(mount_node as Node3D).free()

	var restored: Array = []
	for raw_p: Variant in lease.get("hidden_patches", []):
		var pkey: String = str(raw_p)
		if actor != null and actor.has_method("set_patch_visible"):
			actor.call("set_patch_visible", pkey, true)
		restored.append(pkey)

	lease["active"] = false
	_active_mount_leases.erase(lease_id)
	_emit_outfit_changed_if_enabled()
	var pivots_ok: bool = true
	if actor != null and actor.has_method("verify_pivots_intact"):
		pivots_ok = bool(actor.call("verify_pivots_intact"))

	return {
		"ok": true,
		"lease_id": lease_id,
		"restored_patches": restored,
		"pivots_intact": pivots_ok,
	}


## Steps 214 soft-zone secondary cloth dynamics for an active MountLease under walk/crouch/raise_arms/mount_ride/hit_react.
func step_lease_soft_zones(
	actor: Node,
	lease: Dictionary,
	action_name: String,
	t: float,
	dt: float = 0.016,
	wind: Vector3 = Vector3(0.0, 0.0, -0.5)
) -> Dictionary:
	var pose_info: Dictionary = {}
	var vel: Vector3 = Vector3.ZERO
	if actor != null and actor.has_method("apply_action_pose"):
		pose_info = actor.call("apply_action_pose", action_name, t)
		var imp: Variant = pose_info.get("soft_zone_impulse", Vector3.ZERO)
		if imp is Vector3:
			vel = imp
	step_secondary_motion(dt, vel, wind)
	var state: Dictionary = {}
	var mn: Variant = lease.get("mount_node", null)
	if mn is Node3D and is_instance_valid(mn):
		state = get_wearable_state(mn as Node3D)
	return {
		"action": action_name,
		"soft_zone_214_connected": bool(pose_info.get("soft_zone_214_connected", true)),
		"wearable_state": state,
		"pivots_intact": bool(pose_info.get("pivots_intact", true)),
	}


# ============================================================================
# WP-AC23: Real FittedGarmentPlan V2 Staging, Mounting, Topologies & LRU Cache
# ============================================================================

func set_cache_capacity(capacity: int) -> void:
	_v2_cache_capacity = maxi(1, capacity)
	_evict_lru_if_needed(_v2_resource_cache, _v2_resource_lru)
	_evict_lru_if_needed(_v2_material_cache, _v2_material_lru)


func get_cache_stats() -> Dictionary:
	return {
		"hits": _v2_cache_hits,
		"misses": _v2_cache_misses,
		"evictions": _v2_cache_evictions,
		"mesh_cache_size": _v2_resource_cache.size(),
		"material_cache_size": _v2_material_cache.size(),
		"capacity": _v2_cache_capacity,
	}


func clear_cache() -> Dictionary:
	var cleared_res: int = _v2_resource_cache.size()
	var cleared_mat: int = _v2_material_cache.size()
	_v2_resource_cache.clear()
	_v2_resource_lru.clear()
	_v2_material_cache.clear()
	_v2_material_lru.clear()
	return {
		"cleared_resources": cleared_res,
		"cleared_materials": cleared_mat,
	}


func _lru_get(cache: Dictionary, order: Array[String], key: String) -> Variant:
	if not cache.has(key):
		return null
	var idx: int = order.find(key)
	if idx >= 0:
		order.remove_at(idx)
	order.append(key)
	_v2_cache_hits += 1
	return cache[key]


func _lru_put(cache: Dictionary, order: Array[String], key: String, value: Variant) -> void:
	var idx: int = order.find(key)
	if idx >= 0:
		order.remove_at(idx)
	cache[key] = value
	order.append(key)
	_v2_cache_misses += 1
	_evict_lru_if_needed(cache, order)


func _evict_lru_if_needed(cache: Dictionary, order: Array[String]) -> void:
	while order.size() > _v2_cache_capacity:
		var victim: String = order[0]
		order.remove_at(0)
		cache.erase(victim)
		_v2_cache_evictions += 1


func get_or_cache_material(cache_key: String, builder: Callable) -> Material:
	var cached: Variant = _lru_get(_v2_material_cache, _v2_material_lru, cache_key)
	if cached is Material:
		return cached as Material
	var built: Variant = builder.call()
	if built is Material:
		_lru_put(_v2_material_cache, _v2_material_lru, cache_key, built)
		return built as Material
	return null


static func extract_plan_item_id(plan: Dictionary) -> String:
	return str(plan.get("item_id", plan.get("itemId", plan.get("garment_id", plan.get("garmentId", plan.get("id", "")))))).strip_edges()


static func extract_plan_instance_id(plan: Dictionary) -> String:
	var inst_id: String = str(plan.get("item_instance_id", plan.get("itemInstanceId", ""))).strip_edges()
	if not inst_id.is_empty():
		return inst_id
	return extract_plan_item_id(plan)


static func extract_plan_layer(plan: Dictionary) -> int:
	var raw_layer: Variant = plan.get("layer", 2)
	if raw_layer is int or raw_layer is float:
		return clampi(int(raw_layer), 1, 4)
	var s: String = str(raw_layer).strip_edges().to_upper()
	if s == "L1" or s == "1" or s == "UNDERLAYER":
		return 1
	if s == "L2" or s == "2" or s == "OUTERWEAR" or s == "OUTERGARMENT":
		return 2
	if s == "L3" or s == "3" or s == "HEAVYARMOR" or s == "ARMOR":
		return 3
	if s == "L4" or s == "4" or s == "OVERDRAPE" or s == "CLOAK":
		return 4
	return 2


static func extract_plan_body_mask(plan: Dictionary) -> Array[String]:
	var out: Array[String] = []
	var seen: Dictionary = {}
	var raw: Variant = plan.get("body_mask", plan.get("bodyMask", plan.get("coverage_mask", plan.get("coverageMask", plan.get("hidden_body_regions", plan.get("hiddenBodyRegions", []))))))
	var list_src: Variant = raw
	if raw is Dictionary:
		var rd: Dictionary = raw as Dictionary
		if rd.has("coverageMask"):
			list_src = rd["coverageMask"]
		elif rd.has("coverage_mask"):
			list_src = rd["coverage_mask"]
		else:
			for k_v: Variant in rd.keys():
				var cov: float = float(rd[k_v])
				if cov >= 1.0:
					var rk: String = str(k_v).strip_edges().to_upper()
					if not rk.is_empty() and not seen.has(rk):
						seen[rk] = true
						out.append(rk)
			return out
	if list_src is Array or list_src is PackedStringArray:
		for item: Variant in list_src:
			var rk2: String = str(item).strip_edges().to_upper()
			if not rk2.is_empty() and not seen.has(rk2):
				seen[rk2] = true
				out.append(rk2)
	return out


## Validates a `FittedGarmentPlan` / `PreparedLoadout` garment dictionary fail-closed WITHOUT
## mutating the scene tree. Never fabricates success on missing/empty/BoxMesh resources.
func validate_garment_plan(plan: Dictionary, target_root: Node3D = null) -> Dictionary:
	if plan.is_empty():
		return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "FittedGarmentPlan is empty"}

	var item_id: String = extract_plan_item_id(plan)
	if item_id.is_empty():
		return {"ok": false, "error": "invalid_garment_id", "detail": "Missing item_id / garment_id"}

	var body_mask: Array[String] = extract_plan_body_mask(plan)
	for reg: String in body_mask:
		if PROTECTED_BODY_REGIONS.has(reg):
			return {
				"ok": false,
				"error": V2_ERROR_PROTECTED_MASK,
				"garment_id": item_id,
				"region": reg,
				"detail": "Garment '%s' illegally masks protected body region '%s'" % [item_id, reg],
			}

	var skel: Skeleton3D = _find_skeleton(target_root) if target_root != null else null
	var can_ensure_skirt: bool = target_root != null and target_root.has_method("ensure_split_skirt_bones")
	var can_ensure_facial: bool = target_root != null and target_root.has_method("ensure_facial_bones")

	var req_bones_raw: Variant = plan.get("required_bones", plan.get("requiredBones", []))
	var missing_bones: Array[String] = []
	if skel != null and (req_bones_raw is Array or req_bones_raw is PackedStringArray):
		for b_raw: Variant in req_bones_raw:
			var bn: String = str(b_raw).strip_edges()
			if bn.is_empty():
				continue
			if _find_exact_or_alias_bone(skel, bn) < 0:
				if (bn == "skirt_F" or bn == "skirt_B") and can_ensure_skirt:
					continue
				if (bn in ["jaw", "eyelid.L", "eyelid.R", "brow.L", "brow.R"]) and can_ensure_facial:
					continue
				missing_bones.append(bn)
	if not missing_bones.is_empty():
		return {
			"ok": false,
			"error": V2_ERROR_MISSING_BONES,
			"garment_id": item_id,
			"missing_bones": missing_bones,
			"detail": "Missing required skeleton bones: %s" % str(missing_bones),
		}

	var req_sockets_raw: Variant = plan.get("required_sockets", plan.get("requiredSockets", []))
	var missing_sockets: Array[String] = []
	if req_sockets_raw is Array or req_sockets_raw is PackedStringArray:
		for s_raw: Variant in req_sockets_raw:
			var sn: String = str(s_raw).strip_edges()
			if sn.is_empty():
				continue
			if not _is_known_socket_or_bone(sn, target_root, skel):
				missing_sockets.append(sn)
	if not missing_sockets.is_empty():
		return {
			"ok": false,
			"error": V2_ERROR_MISSING_SOCKETS,
			"garment_id": item_id,
			"missing_sockets": missing_sockets,
			"detail": "Missing required sockets: %s" % str(missing_sockets),
		}

	# Check formal resource presence fail-closed
	var has_explicit_res_key: bool = (
		plan.has("mesh_resource_or_glb")
		or plan.has("meshResourceOrGlb")
		or plan.has("glb_path")
		or plan.has("glbPath")
		or plan.has("mesh_resource")
		or plan.has("meshResource")
	)
	var raw_res: Variant = plan.get(
		"mesh_resource_or_glb",
		plan.get(
			"meshResourceOrGlb",
			plan.get("glb_path", plan.get("glbPath", plan.get("mesh_resource", plan.get("meshResource", null))))
		)
	)
	var bone_parts: Array = plan.get("bone_parts", plan.get("fitted_parts", plan.get("fittedParts", []))) as Array
	var rigid_sockets: Array = plan.get("rigid_sockets", plan.get("rigidSockets", [])) as Array
	var split_skirts: Array = plan.get("split_skirt_panels", plan.get("splitSkirtPanels", [])) as Array
	var cloth_parts: Array = plan.get("cloth_parts", plan.get("clothParts", plan.get("cloth_anchors", plan.get("clothAnchors", [])))) as Array

	if has_explicit_res_key and raw_res != null:
		var res_probe: Dictionary = _validate_resource_reference_only(raw_res)
		if not bool(res_probe.get("ok", false)):
			return {
				"ok": false,
				"error": V2_ERROR_MISSING_RESOURCE,
				"garment_id": item_id,
				"detail": str(res_probe.get("detail", "Invalid mesh_resource_or_glb")),
			}
	elif has_explicit_res_key and raw_res == null and bone_parts.is_empty() and rigid_sockets.is_empty() and split_skirts.is_empty() and cloth_parts.is_empty():
		return {
			"ok": false,
			"error": V2_ERROR_MISSING_RESOURCE,
			"garment_id": item_id,
			"detail": "Formal mesh_resource_or_glb is null and no part meshes/cloth parts provided",
		}

	if raw_res == null and bone_parts.is_empty() and rigid_sockets.is_empty() and split_skirts.is_empty() and cloth_parts.is_empty():
		return {
			"ok": false,
			"error": V2_ERROR_MISSING_RESOURCE,
			"garment_id": item_id,
			"detail": "Garment '%s' has no formal mesh resource, part geometry, rigid socket mesh, split-skirt panel, or cloth panel" % item_id,
		}

	return {
		"ok": true,
		"garment_id": item_id,
		"item_instance_id": extract_plan_instance_id(plan),
		"layer": extract_plan_layer(plan),
		"body_mask": body_mask,
	}


## Stages ALL garment nodes (multi-bone shells, rigid sockets, split-skirt panels, XPBD ClothRig)
## strictly OFF-TREE with zero mutation to `target_root`. Caller must either call
## `commit_staged_mount(staged)` or `discard_staged_mount(staged)`.
func stage_fitted_garment_plan(
	target_root: Node3D,
	plan: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	if target_root == null or not is_instance_valid(target_root):
		return {"ok": false, "error": "invalid_target_root", "detail": "Target root is null or freed"}

	var validation: Dictionary = validate_garment_plan(plan, target_root)
	if not bool(validation.get("ok", false)):
		return validation

	var skel: Skeleton3D = _find_skeleton(target_root)
	if skel == null:
		return {"ok": false, "error": V2_ERROR_MISSING_BONES, "detail": "Target root has no Skeleton3D"}

	var item_id: String = str(validation["garment_id"])
	var inst_id: String = str(validation["item_instance_id"])
	var layer: int = int(validation["layer"])
	var body_mask: Array[String] = validation["body_mask"] as Array[String]
	var host_slot: String = str(plan.get("host_slot", plan.get("hostSlot", "upper_outfit"))).strip_edges()
	var opt_tier: String = str(plan.get("opt_tier", plan.get("optTier", "G-OPT1"))).strip_edges()
	var mount_slots: Array[String] = []
	var ms_raw: Variant = plan.get("mount_slots", plan.get("mountSlots", []))
	if ms_raw is Array or ms_raw is PackedStringArray:
		for m_v: Variant in ms_raw:
			var ms_s: String = str(m_v).strip_edges()
			if not ms_s.is_empty():
				mount_slots.append(ms_s)
	var palette_overrides: Dictionary = plan.get("palette_overrides", plan.get("paletteOverrides", plan.get("dye_channels", plan.get("dyeChannels", {})))) as Dictionary
	var hair_coex: Dictionary = plan.get("hair_coexistence", plan.get("hairCoexistence", plan.get("hair_interaction", plan.get("hairInteraction", {})))) as Dictionary
	var split_skirts_preview: Array = plan.get("split_skirt_panels", plan.get("splitSkirtPanels", [])) as Array
	var v7_adapt: Dictionary = build_v7_adaptation_metadata(plan, host_slot, mount_slots, split_skirts_preview)

	var staged: Dictionary = {
		"ok": false,
		"staged": true,
		"committed": false,
		"target_root": target_root,
		"skeleton": skel,
		"item_id": item_id,
		"garment_id": item_id,
		"item_instance_id": inst_id,
		"mount_key": str(options.get("mount_key", inst_id)),
		"host_slot": host_slot,
		"mount_slots": mount_slots,
		"layer": layer,
		"opt_tier": opt_tier,
		"body_mask": body_mask,
		"hair_coexistence": hair_coex.duplicate(true),
		"v7_adaptation": v7_adapt,
		"palette_overrides": palette_overrides.duplicate(true),
		"preserve_authored_materials": plan.has("r6_wardrobe"),
		"needs_facial_bones": false,
		"needs_split_skirt_bones": false,
		"skeleton_children": [], # Array[Dictionary] -> {"node": Node3D, "bone_name": String, "kind": String}
		"root_children": [], # Array[Node3D] (e.g., ClothRig instances)
		"cloth_rigs": [], # Array[ClothRig]
		"attached_bones": [], # Array[String]
		"attached_sockets": [], # Array[String]
		"split_skirt_bones": [], # Array[String]
		"mesh_count": 0,
		"root_fallback_count": 0,
	}

	var bone_parts: Array = plan.get("bone_parts", plan.get("fitted_parts", plan.get("fittedParts", []))) as Array
	var rigid_sockets: Array = plan.get("rigid_sockets", plan.get("rigidSockets", [])) as Array
	var split_skirts: Array = plan.get("split_skirt_panels", plan.get("splitSkirtPanels", [])) as Array
	var cloth_parts: Array = plan.get("cloth_parts", plan.get("clothParts", plan.get("cloth_anchors", plan.get("clothAnchors", [])))) as Array
	var raw_top_res: Variant = plan.get(
		"mesh_resource_or_glb",
		plan.get("meshResourceOrGlb", plan.get("glb_path", plan.get("glbPath", plan.get("mesh_resource", plan.get("meshResource", null)))))
	)

	# 1. Stage Multi-Bone Skinned / Segmented Shell Parts
	for part_raw: Variant in bone_parts:
		if not (part_raw is Dictionary):
			discard_staged_mount(staged)
			return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "garment_id": item_id, "detail": "Invalid bone_part entry"}
		var part: Dictionary = part_raw as Dictionary
		var p_err: Dictionary = _stage_bone_part(staged, part, skel, target_root, item_id)
		if not bool(p_err.get("ok", false)):
			discard_staged_mount(staged)
			return p_err

	# 2. Stage Multi-Socket Rigid Hardware Attachments (strictly SE(3), zero rubbery shear)
	for sock_raw: Variant in rigid_sockets:
		if not (sock_raw is Dictionary):
			discard_staged_mount(staged)
			return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "garment_id": item_id, "detail": "Invalid rigid_socket entry"}
		var sdict: Dictionary = sock_raw as Dictionary
		var s_err: Dictionary = _stage_rigid_socket_part(staged, sdict, skel, target_root, item_id)
		if not bool(s_err.get("ok", false)):
			discard_staged_mount(staged)
			return s_err

	# 3. Stage Opt 2 Split-Skirt Panels (`skirt_F` and `skirt_B` separate articulation)
	if not split_skirts.is_empty():
		var sk_err: Dictionary = _stage_split_skirt_panels(staged, split_skirts, skel, target_root, item_id)
		if not bool(sk_err.get("ok", false)):
			discard_staged_mount(staged)
			return sk_err
	elif opt_tier == "G-OPT12" or opt_tier == "G-OPT123":
		# If opt_tier requires split-skirt and bone_parts didn't bind skirt_F/skirt_B, verify skirt parts exist
		var has_sf: bool = (staged["split_skirt_bones"] as Array).has("skirt_F") or (staged["attached_bones"] as Array).has("skirt_F")
		var has_sb: bool = (staged["split_skirt_bones"] as Array).has("skirt_B") or (staged["attached_bones"] as Array).has("skirt_B")
		if raw_top_res != null and not (has_sf and has_sb):
			# Split top resource mount across torso + skirt_F/skirt_B if explicit panels omitted
			pass

	# 4. Stage Opt 3 XPBD Wind Cloth Panels (`ClothRig`)
	for cloth_raw: Variant in cloth_parts:
		if not (cloth_raw is Dictionary):
			discard_staged_mount(staged)
			return {"ok": false, "error": V2_ERROR_INVALID_CLOTH, "garment_id": item_id, "detail": "Invalid cloth_part entry"}
		var cdict: Dictionary = cloth_raw as Dictionary
		var c_rig := ClothRig.new()
		var c_panel_id: String = str(cdict.get("panel_id", cdict.get("id", "panel")))
		c_rig.name = "ClothRig_%s_%s" % [item_id, c_panel_id]
		var c_res: Dictionary = c_rig.setup_from_cloth_plan(cdict, target_root)
		if not bool(c_res.get("ok", false)):
			c_rig.unequip_and_release()
			c_rig.free()
			discard_staged_mount(staged)
			return {
				"ok": false,
				"error": str(c_res.get("error", V2_ERROR_INVALID_CLOTH)),
				"garment_id": item_id,
				"detail": str(c_res.get("detail", "ClothRig setup_from_cloth_plan failed")),
			}
		c_rig.set_meta("garment_id", item_id)
		c_rig.set_meta("item_instance_id", inst_id)
		c_rig.set_meta("mount_key", str(staged["mount_key"]))
		(staged["cloth_rigs"] as Array).append(c_rig)
		(staged["root_children"] as Array).append(c_rig)
		var csock: String = str(c_res.get("socket_id", "cape.root"))
		if not (staged["attached_sockets"] as Array).has(csock):
			(staged["attached_sockets"] as Array).append(csock)
		staged["mesh_count"] = int(staged["mesh_count"]) + 1

	# 5. Stage Root `mesh_resource_or_glb` when provided (either as primary shell or companion rigid yoke)
	if raw_top_res != null:
		var has_non_cloth_visuals: bool = not bone_parts.is_empty() or not rigid_sockets.is_empty() or not split_skirts.is_empty()
		if not has_non_cloth_visuals:
			var top_err: Dictionary = _stage_top_level_resource(staged, raw_top_res, plan, skel, target_root, item_id)
			if not bool(top_err.get("ok", false)):
				discard_staged_mount(staged)
				return top_err

	# Fail-closed final check: MUST have produced at least one real mesh or ClothRig panel!
	if int(staged["mesh_count"]) <= 0 and (staged["cloth_rigs"] as Array).is_empty():
		discard_staged_mount(staged)
		return {
			"ok": false,
			"error": V2_ERROR_MISSING_RESOURCE,
			"garment_id": item_id,
			"detail": "Staging produced zero real meshes and zero valid cloth panels (empty Node3D placeholder forbidden)",
		}

	var v7_meta: Dictionary = staged.get("v7_adaptation", {}) as Dictionary
	if not (staged["split_skirt_bones"] as Array).is_empty():
		v7_meta["split_skirt"] = true
	if host_slot == "gloves" or mount_slots.has("glove.L") or mount_slots.has("glove.R"):
		v7_meta["gloves_native"] = true
	staged["v7_adaptation"] = v7_meta
	staged["ok"] = true
	return staged


func commit_staged_mount(staged: Dictionary) -> Dictionary:
	if not bool(staged.get("ok", false)) or not bool(staged.get("staged", false)):
		return {"ok": false, "error": "invalid_staged_mount"}
	if bool(staged.get("committed", false)):
		return {"ok": true, "mount_key": str(staged.get("mount_key", "")), "already_committed": true}

	var target_root: Node3D = staged.get("target_root", null) as Node3D
	var skel: Skeleton3D = staged.get("skeleton", null) as Skeleton3D
	if target_root == null or not is_instance_valid(target_root) or skel == null or not is_instance_valid(skel):
		discard_staged_mount(staged)
		return {"ok": false, "error": "invalid_target_root"}

	if bool(staged.get("needs_facial_bones", false)) and target_root.has_method("ensure_facial_bones"):
		target_root.call("ensure_facial_bones")
	if bool(staged.get("needs_split_skirt_bones", false)) and target_root.has_method("ensure_split_skirt_bones"):
		target_root.call("ensure_split_skirt_bones")

	var mount_key: String = str(staged.get("mount_key", ""))
	if mount_key.is_empty():
		_v2_mount_seq += 1
		mount_key = "%s_%d" % [str(staged.get("item_id", "garment")), _v2_mount_seq]
		staged["mount_key"] = mount_key

	if _v2_mounted_garments.has(mount_key):
		unmount_garment_v2(mount_key)

	var pal_ovr: Dictionary = staged.get("palette_overrides", {}) as Dictionary
	var mounted_nodes: Array[Node] = []

	for rec_v: Variant in staged.get("skeleton_children", []) as Array:
		var rec: Dictionary = rec_v as Dictionary
		var node: Node3D = rec.get("node", null) as Node3D
		if node == null or not is_instance_valid(node):
			continue
		if bool(staged["preserve_authored_materials"]):
			node.set_meta("preserve_authored_materials", true)
			node.set_meta("wardrobe_sync_managed", true)
		skel.add_child(node)
		if node is MeshInstance3D and bool(rec.get("is_skinned", false)):
			(node as MeshInstance3D).skeleton = NodePath("..")
		if target_root.has_method("apply_palette_to_subtree"):
			target_root.call("apply_palette_to_subtree", node, pal_ovr)
		mounted_nodes.append(node)

	for rc_v: Variant in staged.get("root_children", []) as Array:
		if rc_v is Node3D and is_instance_valid(rc_v):
			var rnode: Node3D = rc_v as Node3D
			target_root.add_child(rnode)
			if target_root.has_method("apply_palette_to_subtree"):
				target_root.call("apply_palette_to_subtree", rnode, pal_ovr)
			mounted_nodes.append(rnode)

	staged["committed"] = true
	staged["mounted_nodes"] = mounted_nodes
	_v2_mounted_garments[mount_key] = staged
	var v7_meta_c: Dictionary = staged.get("v7_adaptation", {}) as Dictionary
	var is_footwear_c: bool = (
		str(staged.get("host_slot", "")) == "footwear_shoes"
		or bool(v7_meta_c.get("footwear_l1", false))
		or (staged.get("mount_slots", []) as Array).has("foot.L")
		or (staged.get("mount_slots", []) as Array).has("foot.R")
	)
	if is_footwear_c:
		sync_l1_footwear_boot_visibility(target_root)
	_emit_outfit_changed_if_enabled()

	return {
		"ok": true,
		"mount_key": mount_key,
		"item_id": str(staged["item_id"]),
		"item_instance_id": str(staged["item_instance_id"]),
		"layer": int(staged["layer"]),
		"mesh_count": int(staged["mesh_count"]),
		"cloth_count": (staged["cloth_rigs"] as Array).size(),
		"attached_bones": (staged["attached_bones"] as Array).duplicate(),
		"attached_sockets": (staged["attached_sockets"] as Array).duplicate(),
		"split_skirt_bones": (staged["split_skirt_bones"] as Array).duplicate(),
		"root_fallback_count": int(staged["root_fallback_count"]),
		"v7_adaptation": v7_meta_c.duplicate(true),
	}


func discard_staged_mount(staged: Dictionary) -> int:
	if staged.is_empty():
		return 0
	var freed: int = 0
	for cr_v: Variant in staged.get("cloth_rigs", []) as Array:
		if cr_v is ClothRig and is_instance_valid(cr_v):
			(cr_v as ClothRig).unequip_and_release()
	for rec_v: Variant in staged.get("skeleton_children", []) as Array:
		if rec_v is Dictionary:
			var n: Variant = (rec_v as Dictionary).get("node", null)
			if n is Node and is_instance_valid(n):
				var nn: Node = n as Node
				if nn.get_parent() != null:
					nn.get_parent().remove_child(nn)
				if not nn.is_queued_for_deletion():
					nn.free()
					freed += 1
	for rc_v: Variant in staged.get("root_children", []) as Array:
		if rc_v is Node and is_instance_valid(rc_v):
			var rn: Node = rc_v as Node
			if rn.get_parent() != null:
				rn.get_parent().remove_child(rn)
			if not rn.is_queued_for_deletion():
				rn.free()
				freed += 1
	staged["skeleton_children"] = []
	staged["root_children"] = []
	staged["cloth_rigs"] = []
	staged["mounted_nodes"] = []
	staged["staged"] = false
	staged["committed"] = false
	return freed


func fit_garment_plan(
	target_root: Node3D,
	plan: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	var staged: Dictionary = stage_fitted_garment_plan(target_root, plan, options)
	if not bool(staged.get("ok", false)):
		return staged
	return commit_staged_mount(staged)


func unmount_garment_v2(
	mount_key: String,
	rd: RenderingDevice = null,
	lifetime: RdLifetime = null
) -> Dictionary:
	if not _v2_mounted_garments.has(mount_key):
		return {"ok": false, "error": "mount_not_found", "mount_key": mount_key}
	var rec: Dictionary = _v2_mounted_garments[mount_key] as Dictionary
	var rec_target_root: Node3D = rec.get("target_root", null) as Node3D
	var rec_v7_meta: Dictionary = rec.get("v7_adaptation", {}) as Dictionary
	var rec_was_footwear: bool = (
		str(rec.get("host_slot", "")) == "footwear_shoes"
		or bool(rec_v7_meta.get("footwear_l1", false))
		or (rec.get("mount_slots", []) as Array).has("foot.L")
		or (rec.get("mount_slots", []) as Array).has("foot.R")
	)
	_v2_mounted_garments.erase(mount_key)

	var freed_rids: int = 0
	for cr_v: Variant in rec.get("cloth_rigs", []) as Array:
		if cr_v is ClothRig and is_instance_valid(cr_v):
			var crep: Dictionary = (cr_v as ClothRig).unequip_and_release(rd, lifetime)
			freed_rids += int(crep.get("freed_rids", 0))

	var freed_nodes: int = 0
	for mn_v: Variant in rec.get("mounted_nodes", []) as Array:
		if mn_v is Node and is_instance_valid(mn_v):
			var mn: Node = mn_v as Node
			if bool(rec.get("preserve_authored_materials", false)):
				# Drop per-instance overrides while the renderer can still use
				# the authored surface materials during mesh teardown.
				var meshes := mn.find_children("*", "MeshInstance3D", true, false)
				if mn is MeshInstance3D:
					meshes.append(mn)
				for mesh: MeshInstance3D in meshes:
					for surface: int in range(mesh.get_surface_override_material_count()):
						if mesh.get_surface_override_material(surface) != null:
							mesh.set_surface_override_material(surface, null)
			if mn.get_parent() != null:
				mn.get_parent().remove_child(mn)
			if not mn.is_queued_for_deletion():
				mn.free()
				freed_nodes += 1

	rec["mounted_nodes"] = []
	rec["skeleton_children"] = []
	rec["root_children"] = []
	rec["cloth_rigs"] = []
	rec["committed"] = false
	if rec_was_footwear and rec_target_root != null and is_instance_valid(rec_target_root):
		sync_l1_footwear_boot_visibility(rec_target_root)
	_emit_outfit_changed_if_enabled()
	return {
		"ok": true,
		"mount_key": mount_key,
		"item_id": str(rec.get("item_id", "")),
		"freed_nodes": freed_nodes,
		"freed_rids": freed_rids,
	}


func unmount_all_v2(rd: RenderingDevice = null, lifetime: RdLifetime = null) -> Dictionary:
	var total_unmounted: int = 0
	var total_nodes: int = 0
	var total_rids: int = 0
	for mk: Variant in _v2_mounted_garments.keys().duplicate():
		var ures: Dictionary = unmount_garment_v2(str(mk), rd, lifetime)
		if bool(ures.get("ok", false)):
			total_unmounted += 1
			total_nodes += int(ures.get("freed_nodes", 0))
			total_rids += int(ures.get("freed_rids", 0))
	return {
		"ok": true,
		"unmounted_count": total_unmounted,
		"freed_nodes": total_nodes,
		"freed_rids": total_rids,
	}


func get_v2_mount_record(mount_key: String) -> Dictionary:
	if not _v2_mounted_garments.has(mount_key):
		return {}
	return _v2_mounted_garments[mount_key] as Dictionary


func get_v2_mounted_summary() -> Dictionary:
	var items_out: Dictionary = {}
	var total_meshes: int = 0
	var total_cloth: int = 0
	var total_root_fb: int = 0
	for mk: Variant in _v2_mounted_garments.keys():
		var rec: Dictionary = _v2_mounted_garments[mk] as Dictionary
		var mc: int = int(rec.get("mesh_count", 0))
		var cc: int = (rec.get("cloth_rigs", []) as Array).size()
		var rfb: int = int(rec.get("root_fallback_count", 0))
		total_meshes += mc
		total_cloth += cc
		total_root_fb += rfb
		items_out[str(mk)] = {
			"item_id": str(rec.get("item_id", "")),
			"item_instance_id": str(rec.get("item_instance_id", "")),
			"layer": int(rec.get("layer", 2)),
			"host_slot": str(rec.get("host_slot", "")),
			"mount_slots": (rec.get("mount_slots", []) as Array).duplicate(),
			"mesh_count": mc,
			"cloth_count": cc,
			"attached_bones": (rec.get("attached_bones", []) as Array).duplicate(),
			"attached_sockets": (rec.get("attached_sockets", []) as Array).duplicate(),
			"split_skirt_bones": (rec.get("split_skirt_bones", []) as Array).duplicate(),
			"v7_adaptation": (rec.get("v7_adaptation", {}) as Dictionary).duplicate(true),
		}
	return {
		"mounted_count": items_out.size(),
		"total_meshes": total_meshes,
		"total_cloth_rigs": total_cloth,
		"root_fallback_count": total_root_fb,
		"items": items_out,
		"cache": get_cache_stats(),
	}


func step_v2_mounts(
	target_root: Node3D,
	delta: float,
	velocity: Vector3 = Vector3.ZERO,
	wind: Vector3 = Vector3.ZERO
) -> Dictionary:
	step_secondary_motion(delta, velocity, wind)
	var rel_wind: Vector3 = wind - velocity * 0.45
	var cloth_reports: Array[Dictionary] = []
	var max_pin_drift: float = 0.0
	var total_wall_pens: int = 0
	var total_leg_pens: int = 0
	var max_stretch: float = 1.0

	for mk: Variant in _v2_mounted_garments.keys():
		var rec: Dictionary = _v2_mounted_garments[mk] as Dictionary
		for cr_v: Variant in rec.get("cloth_rigs", []) as Array:
			if cr_v is ClothRig and is_instance_valid(cr_v):
				var diag: Dictionary = (cr_v as ClothRig).step_on_actor(target_root, rel_wind, delta)
				diag["mount_key"] = str(mk)
				cloth_reports.append(diag)
				max_pin_drift = maxf(max_pin_drift, float(diag.get("pin_drift_m", 0.0)))
				total_wall_pens += int(diag.get("wall_penetrations", 0))
				total_leg_pens += int(diag.get("leg_penetrations", 0))
				max_stretch = maxf(max_stretch, float(diag.get("max_stretch_ratio", 1.0)))

	return {
		"cloth_stepped": cloth_reports.size(),
		"max_pin_drift_m": max_pin_drift,
		"total_wall_penetrations": total_wall_pens,
		"total_leg_penetrations": total_leg_pens,
		"max_stretch_ratio": max_stretch,
		"cloth_reports": cloth_reports,
	}


# Internal V2 Resource Resolution & Topology Staging Helpers

func _find_exact_or_alias_bone(skel: Skeleton3D, bone_name: String) -> int:
	if skel == null or bone_name.is_empty():
		return -1
	var exact: int = skel.find_bone(bone_name)
	if exact >= 0:
		return exact
	var norm_req: String = _normalize_bone_key(bone_name)
	var comp_req: String = _compact_bone_key(bone_name)
	for i: int in range(skel.get_bone_count()):
		var bn: String = skel.get_bone_name(i)
		if _normalize_bone_key(bn) == norm_req or _compact_bone_key(bn) == comp_req:
			return i
	return -1


func _is_known_socket_or_bone(socket_id: String, target_root: Node3D, skel: Skeleton3D) -> bool:
	if V2_SOCKET_SPECS.has(socket_id):
		return true
	if target_root != null and target_root.has_method("get_socket_definition"):
		var def: Variant = target_root.call("get_socket_definition", socket_id)
		if def is Dictionary and not (def as Dictionary).is_empty():
			return true
	if skel != null and _find_exact_or_alias_bone(skel, socket_id) >= 0:
		return true
	return false


func _validate_resource_reference_only(raw_res: Variant) -> Dictionary:
	if raw_res == null:
		return {"ok": false, "detail": "Resource is null"}
	if raw_res is Mesh:
		var m: Mesh = raw_res as Mesh
		if m is BoxMesh:
			return {"ok": false, "detail": "BoxMesh placeholder rejected for formal garment"}
		if m.get_surface_count() <= 0:
			return {"ok": false, "detail": "Mesh has 0 surfaces"}
		return {"ok": true}
	if raw_res is PackedScene:
		return {"ok": true}
	if raw_res is Node3D:
		var audit: Dictionary = _audit_node3d_real_meshes(raw_res as Node3D)
		if int(audit["real_mesh_count"]) <= 0 or int(audit["box_mesh_count"]) > 0:
			return {"ok": false, "detail": "Node3D lacks real non-BoxMesh geometry (real=%d box=%d)" % [int(audit["real_mesh_count"]), int(audit["box_mesh_count"])]}
		return {"ok": true}
	if raw_res is String:
		var path_s: String = (raw_res as String).strip_edges()
		if path_s.is_empty():
			return {"ok": false, "detail": "Empty resource path"}
		var abs_p: String = ProjectSettings.globalize_path(path_s)
		if FileAccess.file_exists(path_s) or FileAccess.file_exists(abs_p) or ResourceLoader.exists(path_s):
			return {"ok": true}
		return {"ok": false, "detail": "Formal garment resource does not exist: %s" % path_s}
	if raw_res is Dictionary:
		var rd: Dictionary = raw_res as Dictionary
		var verts: Variant = rd.get("vertices", [])
		var tris: Variant = rd.get("triangles", [])
		if (verts is Array or verts is PackedVector3Array) and (tris is Array or tris is PackedInt32Array):
			if verts.size() >= 3 and tris.size() >= 1:
				return {"ok": true}
		return {"ok": false, "detail": "Geometry dict lacks valid vertices/triangles"}
	return {"ok": false, "detail": "Unsupported formal resource type"}


func _audit_node3d_real_meshes(node: Node) -> Dictionary:
	var real_count: int = 0
	var box_count: int = 0
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var m: Mesh = (cur as MeshInstance3D).mesh
			if m != null:
				if m is BoxMesh:
					box_count += 1
				elif m.get_surface_count() > 0:
					real_count += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return {"real_mesh_count": real_count, "box_mesh_count": box_count}


func _instantiate_formal_resource(raw_res: Variant, cache_tag: String = "") -> Dictionary:
	if raw_res == null:
		return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "Null formal garment resource"}

	if raw_res is Mesh:
		var m: Mesh = raw_res as Mesh
		if m is BoxMesh or m.get_surface_count() <= 0:
			return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "Invalid or BoxMesh garment resource"}
		if not cache_tag.is_empty():
			var c_hit: Variant = _lru_get(_v2_resource_cache, _v2_resource_lru, cache_tag)
			if c_hit is Mesh:
				m = c_hit as Mesh
			else:
				_lru_put(_v2_resource_cache, _v2_resource_lru, cache_tag, m)
		var mi := MeshInstance3D.new()
		mi.name = "GarmentMesh_%s" % (cache_tag.replace("/", "_").replace(":", "_") if not cache_tag.is_empty() else "part")
		mi.mesh = m
		return {"ok": true, "node": mi, "mesh_count": 1}

	if raw_res is PackedScene:
		var ps: PackedScene = raw_res as PackedScene
		var inst: Node = ps.instantiate()
		if not (inst is Node3D):
			if inst != null:
				inst.free()
			return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "PackedScene root is not Node3D"}
		var audit: Dictionary = _audit_node3d_real_meshes(inst)
		if int(audit["real_mesh_count"]) <= 0 or int(audit["box_mesh_count"]) > 0:
			inst.free()
			return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "PackedScene contains no real non-BoxMesh geometry"}
		return {"ok": true, "node": inst as Node3D, "mesh_count": int(audit["real_mesh_count"])}

	if raw_res is Node3D:
		var n3: Node3D = raw_res as Node3D
		var audit_n: Dictionary = _audit_node3d_real_meshes(n3)
		if int(audit_n["real_mesh_count"]) <= 0 or int(audit_n["box_mesh_count"]) > 0:
			return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "Empty Node3D or BoxMesh placeholder strictly rejected"}
		var dup_node: Node = n3.duplicate()
		if dup_node is Node3D:
			return {"ok": true, "node": dup_node as Node3D, "mesh_count": int(audit_n["real_mesh_count"])}
		if dup_node != null:
			dup_node.free()
		return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "Failed to duplicate Node3D garment"}

	if raw_res is String:
		var path_s: String = (raw_res as String).strip_edges()
		if path_s.is_empty():
			return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "Empty garment resource path"}
		var cached_res: Variant = _lru_get(_v2_resource_cache, _v2_resource_lru, path_s)
		if cached_res is PackedScene:
			return _instantiate_formal_resource(cached_res, "")
		if cached_res is Mesh:
			var mi_c := MeshInstance3D.new()
			mi_c.name = "GarmentMesh_" + path_s.get_file().get_basename()
			mi_c.mesh = cached_res as Mesh
			return {"ok": true, "node": mi_c, "mesh_count": 1}

		var abs_p: String = ProjectSettings.globalize_path(path_s)
		var exists_file: bool = FileAccess.file_exists(path_s) or FileAccess.file_exists(abs_p)
		if not exists_file and not ResourceLoader.exists(path_s):
			return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "Formal garment file not found: %s" % path_s}

		# GLB / GLTF runtime-safe loader via GLTFDocument + PackedScene cache
		if path_s.to_lower().ends_with(".glb") or path_s.to_lower().ends_with(".gltf"):
			var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(abs_p if FileAccess.file_exists(abs_p) else path_s)
			if not raw_bytes.is_empty():
				var gltf_doc := GLTFDocument.new()
				var gltf_state := GLTFState.new()
				var err: Error = gltf_doc.append_from_buffer(raw_bytes, abs_p.get_base_dir(), gltf_state)
				if err == OK:
					var gen_node: Node = gltf_doc.generate_scene(gltf_state)
					if gen_node is Node3D:
						var glb_audit: Dictionary = _audit_node3d_real_meshes(gen_node)
						if int(glb_audit["real_mesh_count"]) > 0 and int(glb_audit["box_mesh_count"]) == 0:
							# Pack template into cache for zero-reparse LRU hits!
							var packed := PackedScene.new()
							_set_owner_recursive(gen_node, gen_node)
							if packed.pack(gen_node) == OK:
								_lru_put(_v2_resource_cache, _v2_resource_lru, path_s, packed)
							return {"ok": true, "node": gen_node as Node3D, "mesh_count": int(glb_audit["real_mesh_count"])}
					if gen_node != null:
						gen_node.free()
					return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "GLB contained no valid meshes: %s" % path_s}

		if ResourceLoader.exists(path_s):
			var loaded: Resource = ResourceLoader.load(path_s)
			if loaded is PackedScene or loaded is Mesh:
				_lru_put(_v2_resource_cache, _v2_resource_lru, path_s, loaded)
				return _instantiate_formal_resource(loaded, "")

		return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "Failed to load formal garment resource: %s" % path_s}

	if raw_res is Dictionary:
		var built: Dictionary = _build_array_mesh_from_part_dict(raw_res as Dictionary, null, cache_tag)
		if not bool(built.get("ok", false)):
			return built
		var mi_d := MeshInstance3D.new()
		mi_d.name = "GarmentPart_" + str((raw_res as Dictionary).get("part_id", "mesh"))
		mi_d.mesh = built["mesh"] as Mesh
		return {"ok": true, "node": mi_d, "mesh_count": 1}

	return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "Unsupported garment resource type"}


static func _set_owner_recursive(node: Node, owner_root: Node) -> void:
	for ch: Node in node.get_children():
		ch.owner = owner_root
		_set_owner_recursive(ch, owner_root)


func _build_array_mesh_from_part_dict(
	part: Dictionary,
	skel: Skeleton3D = null,
	cache_key: String = ""
) -> Dictionary:
	if not cache_key.is_empty():
		var cached: Variant = _lru_get(_v2_resource_cache, _v2_resource_lru, cache_key)
		if cached is Mesh:
			return {"ok": true, "mesh": cached as Mesh, "is_skinned": bool(part.get("skinned", false))}

	var raw_verts: Variant = part.get("vertices", [])
	var raw_tris: Variant = part.get("triangles", [])
	var verts := PackedVector3Array()
	if raw_verts is PackedVector3Array:
		verts = raw_verts as PackedVector3Array
	elif raw_verts is Array:
		for v_raw: Variant in raw_verts as Array:
			if v_raw is Vector3:
				verts.append(v_raw as Vector3)
			elif v_raw is Array and (v_raw as Array).size() >= 3:
				var va: Array = v_raw as Array
				verts.append(Vector3(float(va[0]), float(va[1]), float(va[2])))

	var indices := PackedInt32Array()
	if raw_tris is PackedInt32Array:
		indices = raw_tris as PackedInt32Array
	elif raw_tris is Array:
		for t_raw: Variant in raw_tris as Array:
			if t_raw is Array and (t_raw as Array).size() >= 3:
				var ta: Array = t_raw as Array
				indices.append(int(ta[0]))
				indices.append(int(ta[1]))
				indices.append(int(ta[2]))
			elif t_raw is int or t_raw is float:
				indices.append(int(t_raw))

	if verts.size() < 3 or indices.size() < 3:
		return {"ok": false, "error": V2_ERROR_MISSING_RESOURCE, "detail": "Part mesh requires >= 3 vertices and >= 1 triangle"}

	var normals := PackedVector3Array()
	normals.resize(verts.size())
	var raw_norms: Variant = part.get("normals", null)
	if raw_norms is PackedVector3Array and (raw_norms as PackedVector3Array).size() == verts.size():
		normals = raw_norms as PackedVector3Array
	elif raw_norms is Array and (raw_norms as Array).size() == verts.size():
		for i: int in range(verts.size()):
			var nv: Variant = (raw_norms as Array)[i]
			if nv is Vector3:
				normals[i] = nv as Vector3
			elif nv is Array and (nv as Array).size() >= 3:
				normals[i] = Vector3(float(nv[0]), float(nv[1]), float(nv[2])).normalized()
	else:
		for t: int in range(indices.size() / 3):
			var ia: int = indices[t * 3 + 0]
			var ib: int = indices[t * 3 + 1]
			var ic: int = indices[t * 3 + 2]
			if ia < verts.size() and ib < verts.size() and ic < verts.size():
				var fn: Vector3 = (verts[ib] - verts[ia]).cross(verts[ic] - verts[ia])
				if fn.length_squared() > 1e-10:
					normals[ia] += fn
					normals[ib] += fn
					normals[ic] += fn
		for i: int in range(normals.size()):
			normals[i] = normals[i].normalized() if normals[i].length_squared() > 1e-10 else Vector3.UP

	var colors := PackedColorArray()
	colors.resize(verts.size())
	for i: int in range(verts.size()):
		colors[i] = Color(0.92, 0.92, 0.92, 1.0)

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_INDEX] = indices

	var is_skinned: bool = false
	var raw_weights: Variant = part.get("weights", null)
	if skel != null and bool(part.get("skinned", false)) and raw_weights is Array and (raw_weights as Array).size() == verts.size():
		var bone_arr := PackedInt32Array()
		var weight_arr := PackedFloat32Array()
		bone_arr.resize(verts.size() * 4)
		weight_arr.resize(verts.size() * 4)
		for vi: int in range(verts.size()):
			var wlist: Variant = (raw_weights as Array)[vi]
			var slots_written: int = 0
			var wsum: float = 0.0
			if wlist is Array:
				for inf_v: Variant in wlist as Array:
					if slots_written >= 4:
						break
					if inf_v is Dictionary:
						var bn: String = str((inf_v as Dictionary).get("bone", ""))
						var wv: float = float((inf_v as Dictionary).get("weight", 0.0))
						var bidx: int = _find_exact_or_alias_bone(skel, bn)
						if bidx >= 0 and wv > 0.0:
							bone_arr[vi * 4 + slots_written] = bidx
							weight_arr[vi * 4 + slots_written] = wv
							wsum += wv
							slots_written += 1
			if wsum > 1e-6:
				for s: int in range(slots_written):
					weight_arr[vi * 4 + s] /= wsum
			else:
				var p_idx: int = maxi(0, _find_exact_or_alias_bone(skel, str(part.get("primary_bone", "chest"))))
				bone_arr[vi * 4 + 0] = p_idx
				weight_arr[vi * 4 + 0] = 1.0
		arrays[Mesh.ARRAY_BONES] = bone_arr
		arrays[Mesh.ARRAY_WEIGHTS] = weight_arr
		is_skinned = true

	var arr_mesh := ArrayMesh.new()
	arr_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	if not cache_key.is_empty():
		_lru_put(_v2_resource_cache, _v2_resource_lru, cache_key, arr_mesh)
	return {"ok": true, "mesh": arr_mesh, "is_skinned": is_skinned}


func _resolve_v2_target_bone_name(skel: Skeleton3D, requested_bone: String, target_root: Node3D, staged: Dictionary) -> String:
	var clean: String = requested_bone.strip_edges()
	if clean.is_empty():
		return ""
	var exact: int = _find_exact_or_alias_bone(skel, clean)
	if exact >= 0:
		return skel.get_bone_name(exact)
	if (clean == "skirt_F" or clean == "skirt_B") and target_root != null and target_root.has_method("ensure_split_skirt_bones"):
		staged["needs_split_skirt_bones"] = true
		return clean
	if (clean in ["jaw", "eyelid.L", "eyelid.R", "brow.L", "brow.R"]) and target_root != null and target_root.has_method("ensure_facial_bones"):
		staged["needs_facial_bones"] = true
		return clean
	var slot_idx: int = _resolve_bone_index(skel, _normalize_slot_key(clean))
	if slot_idx >= 0 and slot_idx < skel.get_bone_count():
		var resolved: String = skel.get_bone_name(slot_idx)
		if resolved.to_lower() == "root" and clean.to_lower() != "root":
			return ""
		return resolved
	return ""


func _stage_bone_part(
	staged: Dictionary,
	part: Dictionary,
	skel: Skeleton3D,
	target_root: Node3D,
	item_id: String
) -> Dictionary:
	var part_id: String = str(part.get("part_id", part.get("partId", "part"))).strip_edges()
	var req_bone: String = str(part.get("primary_bone", part.get("primaryBone", part.get("bone", "")))).strip_edges()
	var resolved_bone: String = _resolve_v2_target_bone_name(skel, req_bone, target_root, staged)
	if resolved_bone.is_empty():
		return {
			"ok": false,
			"error": V2_ERROR_MISSING_BONES,
			"garment_id": item_id,
			"missing_bones": [req_bone],
			"detail": "Bone part '%s' could not resolve bone '%s'" % [part_id, req_bone],
		}

	var part_res: Variant = part.get("mesh_resource_or_glb", part.get("mesh", part.get("node", null)))
	var inst_res: Dictionary = {}
	var is_skinned: bool = false
	var cache_key: String = "%s::%s" % [item_id, part_id]

	if part_res != null:
		inst_res = _instantiate_formal_resource(part_res, cache_key if part_res is Mesh else "")
	elif part.has("vertices") and part.has("triangles"):
		var built: Dictionary = _build_array_mesh_from_part_dict(part, skel, cache_key)
		if not bool(built.get("ok", false)):
			return built
		is_skinned = bool(built.get("is_skinned", false))
		var mi := MeshInstance3D.new()
		mi.name = "Part_%s_%s" % [item_id, part_id]
		mi.mesh = built["mesh"] as Mesh
		inst_res = {"ok": true, "node": mi, "mesh_count": 1}
	else:
		return {
			"ok": false,
			"error": V2_ERROR_MISSING_RESOURCE,
			"garment_id": item_id,
			"detail": "Bone part '%s' has no valid mesh or vertices/triangles" % part_id,
		}

	if not bool(inst_res.get("ok", false)):
		return inst_res

	var part_node: Node3D = inst_res["node"] as Node3D
	var ch_hint: String = str(part.get("palette_channel", part.get("paletteChannel", "cloth_primary")))
	part_node.set_meta("palette_channel", ch_hint)
	part_node.set_meta("garment_id", item_id)
	part_node.set_meta("part_id", part_id)

	if is_skinned and part_node is MeshInstance3D:
		(staged["skeleton_children"] as Array).append({
			"node": part_node,
			"bone_name": resolved_bone,
			"kind": "skinned_shell",
			"is_skinned": true,
		})
	else:
		var att := BoneAttachment3D.new()
		att.name = "V2Bone_%s_%s" % [item_id, part_id]
		att.bone_name = resolved_bone
		var off_raw: Variant = part.get("local_offset", part.get("localOffset", Vector3.ZERO))
		part_node.position = _vec3_from_variant_v2(off_raw, Vector3.ZERO)
		att.add_child(part_node)
		(staged["skeleton_children"] as Array).append({
			"node": att,
			"bone_name": resolved_bone,
			"kind": "segmented_shell",
			"is_skinned": false,
		})

	if not (staged["attached_bones"] as Array).has(resolved_bone):
		(staged["attached_bones"] as Array).append(resolved_bone)
	if resolved_bone == "skirt_F" or resolved_bone == "skirt_B":
		if not (staged["split_skirt_bones"] as Array).has(resolved_bone):
			(staged["split_skirt_bones"] as Array).append(resolved_bone)
	staged["mesh_count"] = int(staged["mesh_count"]) + int(inst_res.get("mesh_count", 1))
	return {"ok": true}


func _stage_rigid_socket_part(
	staged: Dictionary,
	sdict: Dictionary,
	skel: Skeleton3D,
	target_root: Node3D,
	item_id: String
) -> Dictionary:
	var socket_id: String = str(sdict.get("socket_id", sdict.get("socketId", sdict.get("anchor_id", "")))).strip_edges()
	if socket_id.is_empty() or not _is_known_socket_or_bone(socket_id, target_root, skel):
		return {
			"ok": false,
			"error": V2_ERROR_MISSING_SOCKETS,
			"garment_id": item_id,
			"missing_sockets": [socket_id],
			"detail": "Unknown rigid attachment socket '%s'" % socket_id,
		}

	# Enforce pure rigid SE(3) + uniform scale only (zero rubbery shear!)
	var scale_raw: Variant = sdict.get("scale", sdict.get("uniform_scale", sdict.get("uniformScale", 1.0)))
	var uniform_s: float = 1.0
	if scale_raw is Vector3:
		var sv: Vector3 = scale_raw as Vector3
		if absf(sv.x - sv.y) > 1e-4 or absf(sv.y - sv.z) > 1e-4 or sv.x <= 0.0:
			return {
				"ok": false,
				"error": V2_ERROR_RIGID_SHEAR,
				"garment_id": item_id,
				"detail": "Rigid socket '%s' forbids non-uniform scale/shear (%s)" % [socket_id, str(sv)],
			}
		uniform_s = sv.x
	elif scale_raw is float or scale_raw is int:
		uniform_s = float(scale_raw)
		if not is_finite(uniform_s) or uniform_s <= 0.0:
			return {"ok": false, "error": V2_ERROR_RIGID_SHEAR, "garment_id": item_id, "detail": "Invalid uniform scale"}

	var part_res: Variant = sdict.get("mesh_resource_or_glb", sdict.get("mesh", sdict.get("node", null)))
	var part_id: String = str(sdict.get("part_id", sdict.get("id", socket_id))).strip_edges()
	var cache_key: String = "%s::socket::%s" % [item_id, part_id]
	var inst_res: Dictionary = {}
	if part_res != null:
		inst_res = _instantiate_formal_resource(part_res, cache_key if part_res is Mesh else "")
	elif sdict.has("vertices") and sdict.has("triangles"):
		var built: Dictionary = _build_array_mesh_from_part_dict(sdict, null, cache_key)
		if not bool(built.get("ok", false)):
			return built
		var mi := MeshInstance3D.new()
		mi.name = "SocketMesh_%s_%s" % [item_id, part_id]
		mi.mesh = built["mesh"] as Mesh
		inst_res = {"ok": true, "node": mi, "mesh_count": 1}
	else:
		return {
			"ok": false,
			"error": V2_ERROR_MISSING_RESOURCE,
			"garment_id": item_id,
			"detail": "Rigid socket '%s' has no valid formal resource" % socket_id,
		}

	if not bool(inst_res.get("ok", false)):
		return inst_res

	var sock_def: Dictionary = V2_SOCKET_SPECS.get(socket_id, {}) as Dictionary
	if sock_def.is_empty() and target_root != null and target_root.has_method("get_socket_definition"):
		sock_def = target_root.call("get_socket_definition", socket_id) as Dictionary
	var bone_req: String = str(sock_def.get("bone", socket_id))
	var resolved_bone: String = _resolve_v2_target_bone_name(skel, bone_req, target_root, staged)
	if resolved_bone.is_empty() and sock_def.has("fallback_bone"):
		resolved_bone = _resolve_v2_target_bone_name(skel, str(sock_def["fallback_bone"]), target_root, staged)
	if resolved_bone.is_empty():
		var dead_n: Node = inst_res["node"] as Node
		if dead_n != null and is_instance_valid(dead_n):
			dead_n.free()
		return {"ok": false, "error": V2_ERROR_MISSING_BONES, "garment_id": item_id, "missing_bones": [bone_req]}

	var sock_node: Node3D = inst_res["node"] as Node3D
	var base_off: Vector3 = sock_def.get("pos", Vector3.ZERO) as Vector3
	var extra_off: Vector3 = _vec3_from_variant_v2(sdict.get("offset", sdict.get("translation_m", sdict.get("translationM", Vector3.ZERO))), Vector3.ZERO)
	var q_rot: Quaternion = Quaternion.IDENTITY
	if sdict.has("rotation_quat") or sdict.has("rotationQuat"):
		q_rot = _quat_from_variant_v2(sdict.get("rotation_quat", sdict.get("rotationQuat")))
	elif sdict.has("rotation_euler") or sdict.has("rotationEuler"):
		var eul: Vector3 = _vec3_from_variant_v2(sdict.get("rotation_euler", sdict.get("rotationEuler")), Vector3.ZERO)
		q_rot = Quaternion.from_euler(eul)

	# Strictly orthonormal rotation * uniform scale (zero rubbery shear)
	sock_node.transform = Transform3D(Basis(q_rot.normalized()).scaled(Vector3.ONE * uniform_s), base_off + extra_off)
	sock_node.set_meta("rigid_socket_id", socket_id)
	sock_node.set_meta("rigid_uniform_scale", uniform_s)
	sock_node.set_meta("garment_id", item_id)
	sock_node.set_meta("palette_channel", str(sdict.get("palette_channel", "cloth_accent")))

	var att := BoneAttachment3D.new()
	att.name = "V2Socket_%s_%s" % [item_id, socket_id.replace(".", "_")]
	att.bone_name = resolved_bone
	att.set_meta("socket_id", socket_id)
	att.add_child(sock_node)
	(staged["skeleton_children"] as Array).append({
		"node": att,
		"bone_name": resolved_bone,
		"kind": "rigid_socket",
		"is_skinned": false,
	})
	if not (staged["attached_bones"] as Array).has(resolved_bone):
		(staged["attached_bones"] as Array).append(resolved_bone)
	if not (staged["attached_sockets"] as Array).has(socket_id):
		(staged["attached_sockets"] as Array).append(socket_id)
	staged["mesh_count"] = int(staged["mesh_count"]) + int(inst_res.get("mesh_count", 1))
	return {"ok": true}


func _stage_split_skirt_panels(
	staged: Dictionary,
	split_skirts: Array,
	skel: Skeleton3D,
	target_root: Node3D,
	item_id: String
) -> Dictionary:
	var seen_front: bool = false
	var seen_back: bool = false
	for panel_raw: Variant in split_skirts:
		if not (panel_raw is Dictionary):
			return {"ok": false, "error": V2_ERROR_INVALID_SKIRT, "garment_id": item_id, "detail": "Invalid split_skirt panel"}
		var panel: Dictionary = panel_raw as Dictionary
		if bool(panel.get("welded_cylinder", false)):
			return {"ok": false, "error": V2_ERROR_INVALID_SKIRT, "garment_id": item_id, "detail": "Welded rigid cylinder skirt is forbidden; use separate skirt_F and skirt_B panels"}
		var side: String = str(panel.get("side", panel.get("split_skirt_side", panel.get("splitSkirtSide", "")))).strip_edges().to_lower()
		var target_bone: String = str(panel.get("bone", panel.get("primary_bone", ""))).strip_edges()
		if target_bone.is_empty():
			if side == "front" or side == "f" or side == "skirt_f":
				target_bone = "skirt_F"
			elif side == "back" or side == "b" or side == "skirt_b":
				target_bone = "skirt_B"
		if target_bone == "skirt_F":
			seen_front = true
		elif target_bone == "skirt_B":
			seen_back = true
		else:
			return {"ok": false, "error": V2_ERROR_INVALID_SKIRT, "garment_id": item_id, "detail": "Split skirt panel must target 'skirt_F' or 'skirt_B' (got '%s')" % target_bone}

		var part_copy: Dictionary = panel.duplicate(true)
		part_copy["primary_bone"] = target_bone
		if not part_copy.has("part_id"):
			part_copy["part_id"] = "panel_%s" % target_bone
		var perr: Dictionary = _stage_bone_part(staged, part_copy, skel, target_root, item_id)
		if not bool(perr.get("ok", false)):
			return perr

	if not (seen_front and seen_back):
		return {
			"ok": false,
			"error": V2_ERROR_INVALID_SKIRT,
			"garment_id": item_id,
			"detail": "Split skirt requires BOTH front (skirt_F) and back (skirt_B) articulated panels",
		}
	return {"ok": true}


func _stage_top_level_resource(
	staged: Dictionary,
	raw_res: Variant,
	plan: Dictionary,
	skel: Skeleton3D,
	target_root: Node3D,
	item_id: String
) -> Dictionary:
	var mount_slots: Array = staged.get("mount_slots", []) as Array
	var target_bones: Array[String] = []
	for ms_v: Variant in mount_slots:
		var ms: String = str(ms_v)
		if V2_MOUNT_SLOT_DEFAULT_BONES.has(ms):
			for b_v: Variant in V2_MOUNT_SLOT_DEFAULT_BONES[ms] as Array:
				var bn: String = str(b_v)
				if not target_bones.has(bn):
					target_bones.append(bn)
	if target_bones.is_empty():
		var req_b: Variant = plan.get("required_bones", plan.get("requiredBones", []))
		if req_b is Array and not (req_b as Array).is_empty():
			for rb_v: Variant in req_b as Array:
				var rb_s: String = str(rb_v).strip_edges()
				if not rb_s.is_empty() and not target_bones.has(rb_s):
					target_bones.append(rb_s)
		else:
			var hslot_l: String = str(staged.get("host_slot", "")).strip_edges().to_lower()
			if hslot_l == "gloves":
				target_bones.append("hand.L")
				target_bones.append("hand.R")
			elif hslot_l == "footwear_shoes":
				target_bones.append("foot.L")
				target_bones.append("foot.R")
			elif hslot_l == "headwear_hat" or hslot_l == "face_accessory":
				target_bones.append("head")
			elif hslot_l == "lower_outfit" or hslot_l == "waist_ornament":
				target_bones.append("pelvis")
			else:
				target_bones.append("chest")

	for idx: int in range(target_bones.size()):
		var b_req: String = target_bones[idx]
		var resolved_bone: String = _resolve_v2_target_bone_name(skel, b_req, target_root, staged)
		if resolved_bone.is_empty():
			return {"ok": false, "error": V2_ERROR_MISSING_BONES, "garment_id": item_id, "missing_bones": [b_req]}
		var c_tag: String = "%s::top" % item_id if raw_res is Mesh else ""
		var inst_res: Dictionary = _instantiate_formal_resource(raw_res, c_tag)
		if not bool(inst_res.get("ok", false)):
			return inst_res
		var g_node: Node3D = inst_res["node"] as Node3D
		g_node.set_meta("garment_id", item_id)
		g_node.set_meta("palette_channel", str(plan.get("palette_channel", "cloth_primary")))
		var att := BoneAttachment3D.new()
		att.name = "V2Garment_%s_%s" % [item_id, resolved_bone.replace(".", "_")]
		att.bone_name = resolved_bone
		att.add_child(g_node)
		(staged["skeleton_children"] as Array).append({
			"node": att,
			"bone_name": resolved_bone,
			"kind": "garment_shell",
			"is_skinned": false,
		})
		if not (staged["attached_bones"] as Array).has(resolved_bone):
			(staged["attached_bones"] as Array).append(resolved_bone)
		staged["mesh_count"] = int(staged["mesh_count"]) + int(inst_res.get("mesh_count", 1))
	return {"ok": true}


static func _vec3_from_variant_v2(raw: Variant, fallback: Vector3 = Vector3.ZERO) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	if raw is PackedFloat32Array and (raw as PackedFloat32Array).size() >= 3:
		var pf: PackedFloat32Array = raw as PackedFloat32Array
		return Vector3(pf[0], pf[1], pf[2])
	return fallback


static func _quat_from_variant_v2(raw: Variant) -> Quaternion:
	if raw is Quaternion:
		return (raw as Quaternion).normalized()
	if raw is Array and (raw as Array).size() >= 4:
		var a: Array = raw as Array
		return Quaternion(float(a[0]), float(a[1]), float(a[2]), float(a[3])).normalized()
	return Quaternion.IDENTITY


# ============================================================================
# Track #16: V7 Option-3 Multi-Pitch Fitting, 4-Tier Hair Coexistence,
# L1 Footwear Replacement & Split-Skirt / Cape Articulation
# ============================================================================

static func _normalize_v7_tier(raw: Variant) -> String:
	var s: String = str(raw).strip_edges().to_upper()
	if V7_HAIR_COEXISTENCE_TIERS.has(s):
		return s
	return ""


static func _tier_from_hair_variant(raw_variant: String) -> String:
	var v: String = raw_variant.strip_edges().to_lower()
	if v == "hair.under_helmet" or v == "under_helmet" or v == "full_helm":
		return "FULL_HELM"
	if v == "hair.under_hood" or v == "under_hood" or v == "hood_cowl":
		return "HOOD_COWL"
	if v == "hair.under_hat" or v == "under_hat" or v == "brimmed_hat":
		return "BRIMMED_HAT"
	if v == "hair.default" or v == "open_crown" or v == "default":
		return "OPEN_CROWN"
	return ""


static func classify_v7_hair_coexistence_tier(item_id: String, plan: Dictionary = {}) -> String:
	# 1. Explicit tier metadata always takes precedence.
	var explicit_top: String = _normalize_v7_tier(plan.get("hair_coexistence_tier", plan.get("hairCoexistenceTier", "")))
	if not explicit_top.is_empty():
		return explicit_top

	var v7a_raw: Variant = plan.get("v7_adaptation", plan.get("v7Adaptation", plan.get("v7Meta", {})))
	if v7a_raw is Dictionary:
		var v7a: Dictionary = v7a_raw as Dictionary
		var explicit_v7: String = _normalize_v7_tier(v7a.get("hair_coexistence_tier", v7a.get("hairCoexistenceTier", "")))
		if not explicit_v7.is_empty():
			return explicit_v7

	var hc_raw: Variant = plan.get("hair_coexistence", plan.get("hairCoexistence", plan.get("hair_interaction", plan.get("hairInteraction", {}))))
	if hc_raw is Dictionary:
		var hc: Dictionary = hc_raw as Dictionary
		var explicit_hc: String = _normalize_v7_tier(hc.get("tier", hc.get("hair_coexistence_tier", hc.get("hairCoexistenceTier", ""))))
		if not explicit_hc.is_empty():
			return explicit_hc
		var hc_var: String = str(hc.get("render_variant", hc.get("renderVariant", hc.get("mode", "")))).strip_edges()
		var mapped_var: String = _tier_from_hair_variant(hc_var)
		if not mapped_var.is_empty():
			return mapped_var

	var host_slot: String = str(plan.get("host_slot", plan.get("hostSlot", ""))).strip_edges().to_lower()
	if host_slot == "face_accessory":
		return "OPEN_CROWN"

	var clean_id: String = item_id.strip_edges().to_lower()
	if clean_id.is_empty():
		return "OPEN_CROWN"

	var mount_slots: Array = []
	var ms_raw: Variant = plan.get("mount_slots", plan.get("mountSlots", []))
	if ms_raw is Array or ms_raw is PackedStringArray:
		for m_v: Variant in ms_raw:
			mount_slots.append(str(m_v).strip_edges().to_lower())

	var combined: String = ("%s %s" % [clean_id, str(plan.get("name", ""))]).strip_edges().to_lower()
	var is_heavy_crown_helm: bool = (
		combined.contains("warcrown")
		or combined.contains("magmacrown")
		or combined.contains("prismdrake")
	)

	# 2. OPEN_CROWN (circlets, coronets, diadems, crowns, headbands, crests — excluding heavy warcrowns/magmacrowns)
	if not is_heavy_crown_helm:
		for tok: String in ["circlet", "coronet", "diadem", "crown", "headband", "crest"]:
			if combined.contains(tok):
				return "OPEN_CROWN"

	# 3. HOOD_COWL (soft enclosures: hoods, cowls, headscarves)
	for tok: String in ["hood", "cowl", "headscarf"]:
		if combined.contains(tok):
			return "HOOD_COWL"

	# 4. FULL_HELM (full enclosures: helms, warcrowns, magmacrowns, ushankas, prismdrake)
	for tok: String in ["helm", "warcrown", "magmacrown", "ushanka", "prismdrake"]:
		if combined.contains(tok):
			return "FULL_HELM"
	if mount_slots.has("helmet"):
		return "FULL_HELM"
	if mount_slots.has("crown"):
		return "OPEN_CROWN"

	# 5. BRIMMED_HAT (default for remaining headwear_hat items & direct headwear IDs)
	if host_slot.is_empty() or host_slot == "headwear_hat" or mount_slots.has("hat"):
		return "BRIMMED_HAT"

	return "OPEN_CROWN"


static func resolve_v7_garment_pitch(host_slot: String, plan: Dictionary = {}) -> float:
	var v7a_raw: Variant = plan.get("v7_adaptation", plan.get("v7Adaptation", {}))
	if v7a_raw is Dictionary:
		var v7a: Dictionary = v7a_raw as Dictionary
		var raw_p: Variant = v7a.get("target_pitch_m", v7a.get("targetPitchM", null))
		if raw_p is float or raw_p is int:
			var pf: float = float(raw_p)
			if is_finite(pf) and pf > 0.0:
				return pf
	var direct_p: Variant = plan.get("target_pitch_m", plan.get("v7_pitch_m", null))
	if direct_p is float or direct_p is int:
		var dpf: float = float(direct_p)
		if is_finite(dpf) and dpf > 0.0:
			return dpf
	var norm_slot: String = host_slot.strip_edges().to_lower()
	if norm_slot.is_empty():
		norm_slot = str(plan.get("host_slot", plan.get("hostSlot", ""))).strip_edges().to_lower()
	if norm_slot in ["headwear_hat", "face_accessory", "head", "hat", "helmet", "crown", "mask", "eyes", "hair"]:
		return V7_HEADWEAR_PITCH_M
	return V7_GARMENT_PITCH_M


static func is_v7_rigid_backpiece(
	item_id: String,
	plan: Dictionary = {},
	host_slot: String = "",
	mount_slots: Array = []
) -> bool:
	var v7a_raw: Variant = plan.get("v7_adaptation", plan.get("v7Adaptation", plan.get("v7Meta", {})))
	if v7a_raw is Dictionary and (v7a_raw as Dictionary).has("rigid_backpiece"):
		return bool((v7a_raw as Dictionary)["rigid_backpiece"])
	if v7a_raw is Dictionary and (v7a_raw as Dictionary).has("rigidBackpiece"):
		return bool((v7a_raw as Dictionary)["rigidBackpiece"])
	if plan.has("rigid_backpiece"):
		return bool(plan["rigid_backpiece"])
	if plan.has("rigidBackpiece"):
		return bool(plan["rigidBackpiece"])

	var norm_slot: String = host_slot.strip_edges().to_lower()
	if norm_slot.is_empty():
		norm_slot = str(plan.get("host_slot", plan.get("hostSlot", ""))).strip_edges().to_lower()
	var id_l: String = item_id.strip_edges().to_lower()
	if mount_slots.has("back_accessory"):
		return true
	if id_l.contains("pack_march_bedroll") or id_l.contains("pack_oxhide_rucksack"):
		return true
	if norm_slot == "cloak_backpiece" or norm_slot == "back":
		for tok: String in ["_pack_", "backpack", "bedroll", "quiver", "satchel", "rucksack", "lantern_pack", "keg", "cask", "tank", "barrel", "scabbard", "pack_"]:
			if id_l.contains(tok):
				return true
	return false


static func is_v7_split_skirt_garment(
	item_id: String,
	plan: Dictionary = {},
	host_slot: String = "",
	mount_slots: Array = [],
	split_skirts: Array = []
) -> bool:
	var v7a_raw: Variant = plan.get("v7_adaptation", plan.get("v7Adaptation", plan.get("v7Meta", {})))
	if v7a_raw is Dictionary and (v7a_raw as Dictionary).has("split_skirt"):
		return bool((v7a_raw as Dictionary)["split_skirt"])
	if v7a_raw is Dictionary and (v7a_raw as Dictionary).has("splitSkirt"):
		return bool((v7a_raw as Dictionary)["splitSkirt"])
	if plan.has("split_skirt"):
		return bool(plan["split_skirt"])
	if plan.has("splitSkirt"):
		return bool(plan["splitSkirt"])
	if not split_skirts.is_empty():
		return true
	var opt_tier: String = str(plan.get("opt_tier", plan.get("optTier", ""))).strip_edges().to_upper()
	if opt_tier == "G-OPT12" or opt_tier == "G-OPT123":
		return true
	for key_b: String in ["required_bones", "requiredBones", "bind_bones", "bindBones", "split_skirt_bones"]:
		var b_raw: Variant = plan.get(key_b, [])
		if b_raw is Array or b_raw is PackedStringArray:
			for bv: Variant in b_raw:
				var bs: String = str(bv)
				if bs == "skirt_F" or bs == "skirt_B":
					return true
	if mount_slots.has("skirt") or mount_slots.has("skirt_F") or mount_slots.has("skirt_B"):
		return true
	var norm_slot: String = host_slot.strip_edges().to_lower()
	if norm_slot.is_empty():
		norm_slot = str(plan.get("host_slot", plan.get("hostSlot", ""))).strip_edges().to_lower()
	var id_l: String = ("%s %s" % [item_id, str(plan.get("name", ""))]).strip_edges().to_lower()
	if norm_slot == "lower_outfit" or norm_slot == "upper_outfit" or norm_slot == "skirt":
		for tok: String in ["skirt", "dress", "kilt", "sarong", "gown", "train", "ritualskirt", "apron", "tasset", "kirtle", "robe", "deel_coat"]:
			if id_l.contains(tok):
				return true
		for neg: String in ["greave", "trouser", "pant", "breech", "bloomer", "overall"]:
			if id_l.contains(neg):
				return false
	return false


static func build_v7_adaptation_metadata(
	plan: Dictionary,
	host_slot: String = "",
	mount_slots: Array = [],
	split_skirts: Array = []
) -> Dictionary:
	var item_id: String = extract_plan_item_id(plan)
	var eff_slot: String = host_slot.strip_edges()
	if eff_slot.is_empty():
		eff_slot = str(plan.get("host_slot", plan.get("hostSlot", ""))).strip_edges()
	var eff_ms: Array = mount_slots
	if eff_ms.is_empty():
		var ms_raw: Variant = plan.get("mount_slots", plan.get("mountSlots", []))
		if ms_raw is Array:
			eff_ms = ms_raw as Array

	var raw_v7: Dictionary = {}
	var v7a_in: Variant = plan.get("v7_adaptation", plan.get("v7Adaptation", {}))
	if v7a_in is Dictionary:
		raw_v7 = (v7a_in as Dictionary).duplicate(true)

	var cage_id: String = str(raw_v7.get("cage_id", raw_v7.get("cageId", plan.get("cage_id", plan.get("cageId", "v7_option3_standard"))))).strip_edges()
	if cage_id.is_empty():
		cage_id = "v7_option3_standard"
	var target_pitch_m: float = resolve_v7_garment_pitch(eff_slot, plan)
	var is_headwear: bool = (
		eff_slot.to_lower() == "headwear_hat"
		or eff_ms.has("hat")
		or eff_ms.has("helmet")
		or eff_ms.has("crown")
		or raw_v7.has("hair_coexistence_tier")
		or raw_v7.has("hairCoexistenceTier")
		or plan.has("hair_coexistence_tier")
	)
	var hair_tier: String = classify_v7_hair_coexistence_tier(item_id, plan) if is_headwear else "OPEN_CROWN"
	var hair_variant: String = str(V7_HAIR_VARIANT_BY_TIER.get(hair_tier, "hair.default"))
	var split_skirt: bool = is_v7_split_skirt_garment(item_id, plan, eff_slot, eff_ms, split_skirts)

	var footwear_l1: bool = false
	if raw_v7.has("footwear_l1"):
		footwear_l1 = bool(raw_v7["footwear_l1"])
	elif raw_v7.has("footwearL1"):
		footwear_l1 = bool(raw_v7["footwearL1"])
	elif plan.has("footwear_l1"):
		footwear_l1 = bool(plan["footwear_l1"])
	else:
		footwear_l1 = (
			eff_slot.to_lower() == "footwear_shoes"
			or eff_ms.has("foot.L")
			or eff_ms.has("foot.R")
			or eff_ms.has("footwear")
		)

	var rigid_backpiece: bool = is_v7_rigid_backpiece(item_id, plan, eff_slot, eff_ms)

	var gloves_native: bool = false
	if raw_v7.has("gloves_native"):
		gloves_native = bool(raw_v7["gloves_native"])
	elif raw_v7.has("glovesNative"):
		gloves_native = bool(raw_v7["glovesNative"])
	elif plan.has("gloves_native"):
		gloves_native = bool(plan["gloves_native"])
	else:
		gloves_native = (
			eff_slot.to_lower() == "gloves"
			or eff_ms.has("glove.L")
			or eff_ms.has("glove.R")
			or eff_ms.has("gloves")
			or item_id.to_lower().begins_with("glove_")
		)

	return {
		"style_id": V7_STYLE_ID,
		"cage_id": cage_id,
		"target_pitch_m": target_pitch_m,
		"hair_coexistence_tier": hair_tier,
		"hair_render_variant": hair_variant,
		"split_skirt": split_skirt,
		"footwear_l1": footwear_l1,
		"rigid_backpiece": rigid_backpiece,
		"gloves_native": gloves_native,
	}


func compute_v7_hair_coexistence_state(saved_hairstyle_id: String) -> Dictionary:
	var best_tier: String = "OPEN_CROWN"
	var best_prio: int = int(V7_HAIR_TIER_PRIORITY["OPEN_CROWN"])
	var source_hw_id: String = ""

	for mk_v: Variant in _v2_mounted_garments.keys():
		var rec: Dictionary = _v2_mounted_garments[mk_v] as Dictionary
		var hslot: String = str(rec.get("host_slot", "")).strip_edges().to_lower()
		var ms_list: Array = rec.get("mount_slots", []) as Array
		var is_hw: bool = (
			hslot == "headwear_hat"
			or ms_list.has("hat")
			or ms_list.has("helmet")
			or ms_list.has("crown")
		)
		if not is_hw:
			continue
		var item_id: String = str(rec.get("item_id", mk_v))
		var tier: String = classify_v7_hair_coexistence_tier(item_id, rec)
		var prio: int = int(V7_HAIR_TIER_PRIORITY.get(tier, 0))
		if prio > best_prio or (prio == best_prio and source_hw_id.is_empty()):
			best_tier = tier
			best_prio = prio
			source_hw_id = item_id

	return {
		"saved_hairstyle_id": saved_hairstyle_id,
		"hairstyle_mutated": false,
		"active_tier": best_tier,
		"hair_render_variant": str(V7_HAIR_VARIANT_BY_TIER.get(best_tier, "hair.default")),
		"preserve_beard": true,
		"preserve_bangs": best_tier != "FULL_HELM",
		"source_headwear_id": source_hw_id,
	}


func is_l1_footwear_active() -> bool:
	for mk_v: Variant in _v2_mounted_garments.keys():
		var rec: Dictionary = _v2_mounted_garments[mk_v] as Dictionary
		var hslot: String = str(rec.get("host_slot", "")).strip_edges().to_lower()
		var ms_list: Array = rec.get("mount_slots", []) as Array
		var v7a: Dictionary = rec.get("v7_adaptation", {}) as Dictionary
		if v7a.has("footwear_l1") and bool(v7a["footwear_l1"]):
			return true
		if hslot == "footwear_shoes" or ms_list.has("foot.L") or ms_list.has("foot.R") or ms_list.has("footwear"):
			if not (v7a.has("footwear_l1") and not bool(v7a["footwear_l1"])):
				return true
	return false


func sync_l1_footwear_boot_visibility(target_root: Node3D) -> Dictionary:
	var l1_active: bool = is_l1_footwear_active()
	var show_default_boots: bool = not l1_active
	var toggled_nodes: Array[String] = []
	var method_called: bool = false

	if target_root == null or not is_instance_valid(target_root):
		return {
			"ok": false,
			"footwear_l1_active": l1_active,
			"default_boots_visible": show_default_boots,
			"method_called": false,
			"toggled_nodes": toggled_nodes,
			"toggled_count": 0,
		}

	if target_root.has_method("set_default_boots_visible"):
		target_root.call("set_default_boots_visible", show_default_boots)
		method_called = true

	# Collect mounted garment roots so we NEVER toggle a mounted stock boot itself.
	var mounted_root_ids: Dictionary = {}
	for mk_v: Variant in _v2_mounted_garments.keys():
		var rec: Dictionary = _v2_mounted_garments[mk_v] as Dictionary
		for mn_v: Variant in rec.get("mounted_nodes", []) as Array:
			if mn_v is Node and is_instance_valid(mn_v):
				mounted_root_ids[(mn_v as Node).get_instance_id()] = true
	for fe: Dictionary in _fitted_entries:
		var wn_v: Variant = fe.get("wearable", null)
		if wn_v is Node and is_instance_valid(wn_v):
			mounted_root_ids[(wn_v as Node).get_instance_id()] = true
		var an_v: Variant = fe.get("anchor", null)
		if an_v is Node and is_instance_valid(an_v):
			mounted_root_ids[(an_v as Node).get_instance_id()] = true

	var stack: Array[Node] = [target_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur != target_root:
			if mounted_root_ids.has(cur.get_instance_id()):
				continue
			if bool(cur.get_meta("wardrobe_sync_managed", false)):
				continue
			if not str(cur.get_meta("garment_id", "")).strip_edges().is_empty():
				continue
			if cur is Node3D and _is_default_base_boot_node(cur as Node3D):
				(cur as Node3D).visible = show_default_boots
				toggled_nodes.append(cur.name)
				continue
		for ch: Node in cur.get_children():
			stack.append(ch)

	return {
		"ok": true,
		"footwear_l1_active": l1_active,
		"default_boots_visible": show_default_boots,
		"method_called": method_called,
		"toggled_nodes": toggled_nodes,
		"toggled_count": toggled_nodes.size(),
	}


static func _is_default_base_boot_node(node: Node3D) -> bool:
	if bool(node.get_meta("is_default_boot", false)):
		return true
	if str(node.get_meta("body_part", "")).strip_edges().to_lower().contains("boot"):
		return true
	var n: String = str(node.name)
	var nl: String = n.to_lower()
	if nl.begins_with("v2bone_") or nl.begins_with("v2garment_") or nl.begins_with("v2socket_"):
		return false
	if n.contains("Boot") or nl.contains("boot_l") or nl.contains("boot_r") or nl.contains("boot.l") or nl.contains("boot.r") or nl.begins_with("default_boot") or nl.begins_with("base_boot"):
		return true
	return false


func update_v7_split_skirt_and_cape_articulation(
	skeleton: Skeleton3D,
	leg_l_rx_deg: float,
	leg_r_rx_deg: float,
	arm_swing_deg: float = 0.0
) -> Dictionary:
	var min_leg: float = minf(0.0, minf(leg_l_rx_deg, leg_r_rx_deg))
	var max_leg: float = maxf(0.0, maxf(leg_l_rx_deg, leg_r_rx_deg))
	var skirt_f_deg: float = clampf(min_leg - 5.0, -72.0, 0.0) if min_leg < -0.01 else 0.0
	var skirt_b_deg: float = clampf(max_leg + 5.0, 0.0, 68.0) if max_leg > 0.01 else 0.0

	var stride_mag: float = maxf(absf(leg_l_rx_deg), absf(leg_r_rx_deg))
	var walk_tilt_deg: float = 16.0 * clampf(stride_mag / 25.0, 0.0, 1.0)
	var swing_tilt_deg: float = 20.0 * clampf(absf(arm_swing_deg) / 90.0, 0.0, 1.0)
	var cape_tilt_deg: float = clampf(maxf(walk_tilt_deg, swing_tilt_deg), 0.0, 36.0)

	var skirt_f_rad: float = deg_to_rad(skirt_f_deg)
	var skirt_b_rad: float = deg_to_rad(skirt_b_deg)
	var cape_tilt_rad: float = deg_to_rad(cape_tilt_deg)

	var sf_idx: int = -1
	var sb_idx: int = -1
	var cape_idx: int = -1
	var skel_valid: bool = skeleton != null and is_instance_valid(skeleton)
	if skel_valid:
		sf_idx = skeleton.find_bone("skirt_F")
		if sf_idx >= 0:
			skeleton.set_bone_pose_rotation(sf_idx, Quaternion.from_euler(Vector3(skirt_f_rad, 0.0, 0.0)))
		sb_idx = skeleton.find_bone("skirt_B")
		if sb_idx >= 0:
			skeleton.set_bone_pose_rotation(sb_idx, Quaternion.from_euler(Vector3(skirt_b_rad, 0.0, 0.0)))
		cape_idx = skeleton.find_bone("capeCurtain")
		if cape_idx >= 0:
			skeleton.set_bone_pose_rotation(cape_idx, Quaternion.from_euler(Vector3(cape_tilt_rad, 0.0, 0.0)))

	var tilted_cape_nodes: int = 0
	var rigid_backpieces_skipped: int = 0
	for mk_v: Variant in _v2_mounted_garments.keys():
		var rec: Dictionary = _v2_mounted_garments[mk_v] as Dictionary
		var hslot: String = str(rec.get("host_slot", "")).strip_edges().to_lower()
		var ms_list: Array = rec.get("mount_slots", []) as Array
		var v7a: Dictionary = rec.get("v7_adaptation", {}) as Dictionary
		var is_backpiece: bool = hslot == "cloak_backpiece" or ms_list.has("cape") or ms_list.has("shawl") or ms_list.has("back_accessory")
		if not is_backpiece:
			continue
		if bool(v7a.get("rigid_backpiece", false)):
			rigid_backpieces_skipped += 1
			continue
		for mn_v: Variant in rec.get("mounted_nodes", []) as Array:
			if mn_v is BoneAttachment3D and is_instance_valid(mn_v):
				var ba: BoneAttachment3D = mn_v as BoneAttachment3D
				for ch: Node in ba.get_children():
					if ch is Node3D and is_instance_valid(ch):
						var cn: Node3D = ch as Node3D
						if not cn.has_meta("v7_cape_rest_rot"):
							cn.set_meta("v7_cape_rest_rot", cn.rotation)
						var base_rot: Vector3 = cn.get_meta("v7_cape_rest_rot", Vector3.ZERO) as Vector3
						cn.rotation = base_rot + Vector3(cape_tilt_rad, 0.0, 0.0)
						tilted_cape_nodes += 1

	return {
		"ok": skel_valid,
		"skirt_f_deg": skirt_f_deg,
		"skirt_b_deg": skirt_b_deg,
		"skirt_f_rad": skirt_f_rad,
		"skirt_b_rad": skirt_b_rad,
		"skirt_f_applied": sf_idx >= 0,
		"skirt_b_applied": sb_idx >= 0,
		"cape_tilt_deg": cape_tilt_deg,
		"cape_tilt_rad": cape_tilt_rad,
		"cape_bone_applied": cape_idx >= 0,
		"tilted_cape_nodes": tilted_cape_nodes,
		"rigid_backpieces_skipped": rigid_backpieces_skipped,
	}

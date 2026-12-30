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

const CANONICAL_STYLE_ID: String = "teardown_v7_option3"
const CANONICAL_FACE_STYLE: String = "v7_option3"
const V7_BODY_PITCH_M: float = 0.03125
const V7_HAND_PITCH_M: float = 0.015625
const V7_HEAD_OPTION3_PITCH_M: float = 0.0125
const V7_REFERENCE_STATURE_M: float = 1.714

const V7_LANDMARK_RATIOS: Dictionary = {
	"sole": 0.0,
	"ankle": 0.060,
	"knee": 0.264,
	"hip": 0.465,
	"pelvis": 0.540,
	"spine": 0.620,
	"chest": 0.720,
	"upperArm": 0.808,
	"shoulder": 0.825,
	"neck": 0.840,
	"head": 0.870,
	"crown": 1.000,
}

const RACE_STATURE_PROFILES_17: Dictionary = {
	"c2_rc_race_rivervale_lightfoot_halfling": {"stature_m": 1.02, "girth": 0.94, "shoulder": 0.92, "hip": 0.96, "profile": "petite"},
	"c2_rc_race_clockwork_rock_gnome": {"stature_m": 1.06, "girth": 0.96, "shoulder": 0.94, "hip": 0.95, "profile": "petite"},
	"c2_rc_race_deepforge_gold_dwarf": {"stature_m": 1.36, "girth": 1.24, "shoulder": 1.18, "hip": 1.16, "profile": "stout"},
	"c2_rc_race_copperanvil_shield_dwarf": {"stature_m": 1.38, "girth": 1.22, "shoulder": 1.16, "hip": 1.15, "profile": "stout"},
	"c2_rc_race_underdark_drow": {"stature_m": 1.72, "girth": 0.90, "shoulder": 0.95, "hip": 0.93, "profile": "lean"},
	"c2_rc_race_wood_elf": {"stature_m": 1.74, "girth": 0.89, "shoulder": 0.94, "hip": 0.92, "profile": "lean"},
	"c2_rc_race_sporelight_myconid_kin": {"stature_m": 1.75, "girth": 1.06, "shoulder": 1.02, "hip": 1.04, "profile": "standard"},
	"c2_rc_race_steppe_nomad_human": {"stature_m": 1.76, "girth": 1.02, "shoulder": 1.03, "hip": 1.00, "profile": "standard"},
	"c2_rc_race_diplomat_half_elf": {"stature_m": 1.77, "girth": 0.96, "shoulder": 0.98, "hip": 0.97, "profile": "standard"},
	"c2_rc_race_morningstar_human": {"stature_m": 1.78, "girth": 1.00, "shoulder": 1.00, "hip": 1.00, "profile": "standard"},
	"c2_rc_race_cinder_tiefling": {"stature_m": 1.79, "girth": 0.95, "shoulder": 0.99, "hip": 0.96, "profile": "lean"},
	"c2_rc_race_astral_high_elf": {"stature_m": 1.80, "girth": 0.88, "shoulder": 0.94, "hip": 0.92, "profile": "lean"},
	"c2_rc_race_dawn_aasimar": {"stature_m": 1.84, "girth": 0.98, "shoulder": 1.02, "hip": 0.98, "profile": "tall"},
	"c2_rc_race_astral_bladekin": {"stature_m": 1.85, "girth": 0.92, "shoulder": 1.00, "hip": 0.94, "profile": "tall"},
	"c2_rc_race_ancient_dragonborn": {"stature_m": 1.96, "girth": 1.16, "shoulder": 1.15, "hip": 1.10, "profile": "tall"},
	"c2_rc_race_ironthorn_half_orc": {"stature_m": 1.98, "girth": 1.18, "shoulder": 1.16, "hip": 1.12, "profile": "tall"},
	"c2_rc_race_frostspine_goliath": {"stature_m": 2.08, "girth": 1.24, "shoulder": 1.22, "hip": 1.16, "profile": "tall"},
}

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
	"hair.under_hood",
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

# Calibrated to v7 Teardown 1.5625cm C-grip palm pocket & 1.25cm Option-3 16x20x17 head
const BASE_SOCKETS_9: Dictionary = {
	"grip.L": {"bone": "hand.L", "pos": Vector3(0.015625, -0.0625, 0.015625), "rot": Vector3.ZERO, "inherit_scale": false},
	"grip.R": {"bone": "hand.R", "pos": Vector3(-0.015625, -0.0625, 0.015625), "rot": Vector3.ZERO, "inherit_scale": false},
	"belt.L": {"bone": "pelvis", "pos": Vector3(-0.15625, 0.0, 0.0), "rot": Vector3.ZERO, "inherit_scale": false},
	"belt.R": {"bone": "pelvis", "pos": Vector3(0.15625, 0.0, 0.0), "rot": Vector3.ZERO, "inherit_scale": false},
	"back.high": {"bone": "chest", "pos": Vector3(0.0, 0.09375, -0.109375), "rot": Vector3.ZERO, "inherit_scale": false},
	"back.low": {"bone": "spine", "pos": Vector3(0.0, 0.015625, -0.109375), "rot": Vector3.ZERO, "inherit_scale": false},
	"cape.root": {"bone": "chest", "pos": Vector3(0.0, 0.15625, -0.09375), "rot": Vector3.ZERO, "inherit_scale": false},
	"head.crown": {"bone": "head", "pos": Vector3(0.0, 0.250, -0.00875), "rot": Vector3.ZERO, "inherit_scale": false},
	"head.face": {"bone": "head", "pos": Vector3(0.0, 0.1125, 0.0975), "rot": Vector3.ZERO, "inherit_scale": false},
}

const EXTENSION_ANCHORS_8: Dictionary = {
	"head.scalp": {"bone": "head", "pos": Vector3(0.0, 0.2375, -0.00875), "rot": Vector3.ZERO, "inherit_scale": true, "pure_data_extension": true},
	"head.beard": {"bone": "jaw", "fallback_bone": "head", "pos": Vector3(0.0, -0.0375, 0.055), "rot": Vector3.ZERO, "inherit_scale": true, "pure_data_extension": true},
	"head.ear.L": {"bone": "head", "pos": Vector3(-0.09375, 0.10625, -0.0025), "rot": Vector3.ZERO, "inherit_scale": false, "pure_data_extension": true},
	"head.ear.R": {"bone": "head", "pos": Vector3(0.09375, 0.10625, -0.0025), "rot": Vector3.ZERO, "inherit_scale": false, "pure_data_extension": true},
	"head.horn.L": {"bone": "head", "pos": Vector3(-0.06875, 0.2125, 0.04125), "rot": Vector3.ZERO, "inherit_scale": false, "pure_data_extension": true},
	"head.horn.R": {"bone": "head", "pos": Vector3(0.06875, 0.2125, 0.04125), "rot": Vector3.ZERO, "inherit_scale": false, "pure_data_extension": true},
	"face.cheek.L": {"bone": "head", "pos": Vector3(-0.06875, 0.075, 0.0975), "rot": Vector3.ZERO, "inherit_scale": true, "pure_data_extension": true},
	"face.cheek.R": {"bone": "head", "pos": Vector3(0.06875, 0.075, 0.0975), "rot": Vector3.ZERO, "inherit_scale": true, "pure_data_extension": true},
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


static func clear_static_cache() -> void:
	_shared_palette_shader = null
	_shared_atlas_palette_shader = null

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

const REFINED_LOCOMOTION_ACTIONS: Array = [
	"idle",
	"walk",
	"jog",
	"run",
	"sprint",
	"backstep",
	"crouch",
	"crouch_walk",
	"jump",
	"fall",
	"land",
	"climb",
	"swim",
]

const REFINED_COMBAT_ACTIONS: Array = [
	"weapon_draw",
	"weapon_sheathe",
	"combo_slash_1",
	"combo_slash_2",
	"combo_slash_3",
	"heavy_cleave",
	"shield_block",
	"guard",
	"parry",
	"bow_draw",
	"bow_release",
	"cast",
	"cast_channel",
	"dual_flurry",
	"potion_drink",
	"hit_flinch",
	"stagger",
	"knockdown",
	"get_up",
	"death",
]

const LIFE_AND_SOCIAL_ACTIONS: Array = [
	# Everyday Life, Craft & World Interaction
	"sit_chair",
	"sit_ground",
	"eat_seated",
	"drink_mug",
	"read_book",
	"sleep_bed",
	"lean_wall",
	"smith_hammer",
	"cook_stir",
	"chop_wood",
	"mine_pickaxe",
	"fish_cast",
	"harvest_gather",
	"sweep_broom",
	"carry_crate",
	"inspect_clue",
	"pick_lock",
	"play_lute",
	"open_chest",
	"pour_bucket",
	"pull_lever",
	# Social & Expressive Emotes
	"wave_greet",
	"bow_courtesy",
	"salute_guard",
	"talk_gesture",
	"talk_emphatic",
	"laugh_hearty",
	"nod_agree",
	"shake_head",
	"point_direction",
	"beckon_follow",
	"cheer_celebrate",
	"shrug",
	"cower_rain",
	"warm_hands_fire",
]

const UPPER_BODY_OVERLAY_BONES: Array = [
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
]

const COMBAT_REACTION_ACTIONS: Array = [
	"hit_react",
	"hit_flinch",
	"stagger",
	"knockdown",
	"parry",
	"dodge",
	"backstep",
	"shield_block",
]

const DEFAULT_BLEND_DURATION_S: float = 0.18
const COMBAT_REACTION_BLEND_S: float = 0.08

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
var style_id: String = CANONICAL_STYLE_ID
var proportion_spec_version: String = "v7_teardown_27b"
var active_race_id: String = "c2_rc_race_morningstar_human"
var active_stature_m: float = V7_REFERENCE_STATURE_M
var _custom_scale_override: Dictionary = {}
var _v7_seam_state: Dictionary = {}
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

# Smooth pose crossfade blending state
var _blend_active_action: String = ""
var _blend_prev_eulers: Dictionary = {}
var _blend_prev_pelvis_offset: Vector3 = Vector3.ZERO
var _blend_prev_impulse: Vector3 = Vector3.ZERO
var _blend_last_eulers: Dictionary = {}
var _blend_last_pelvis_offset: Vector3 = Vector3.ZERO
var _blend_last_impulse: Vector3 = Vector3.ZERO
var _blend_elapsed_s: float = 0.0
var _blend_duration_s: float = 0.0


func _ready() -> void:
	if skeleton == null:
		initialize_rig_v2(profile_id, {
			"include_facial_bones": true,
			"include_split_skirt_bones": true,
			"enable_motion_v2": true,
		})


func _get_active_scale_factors() -> Dictionary:
	if not _custom_scale_override.is_empty():
		return _custom_scale_override
	return PROFILE_SCALES.get(profile_id, PROFILE_SCALES["standard"]) as Dictionary


func initialize_rig(p_profile_id: String = "standard") -> Dictionary:
	profile_id = p_profile_id.strip_edges().to_lower()
	if not PROFILE_SCALES.has(profile_id):
		profile_id = "standard"
	var sc: Dictionary = _get_active_scale_factors()
	var h: float = float(sc["height"])
	var g: float = float(sc["girth"])
	var sw: float = float(sc["shoulder"])
	var hw: float = float(sc["hip"])
	active_stature_m = V7_REFERENCE_STATURE_M * h
	var H: float = active_stature_m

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
	reset_blend_state()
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

	# Exact Prototype v7 Teardown landmark ratios (sole 0% .. crown 100%, H_ref = 1.714m)
	var joint_positions: Dictionary = {
		"root": Vector3(0.0, 0.0, 0.0),
		"pelvis": Vector3(0.0, float(V7_LANDMARK_RATIOS["pelvis"]) * H, 0.0),
		"spine": Vector3(0.0, float(V7_LANDMARK_RATIOS["spine"]) * H, 0.0),
		"chest": Vector3(0.0, float(V7_LANDMARK_RATIOS["chest"]) * H, 0.0),
		"neck": Vector3(0.0, float(V7_LANDMARK_RATIOS["neck"]) * H, 0.0),
		"head": Vector3(0.0, float(V7_LANDMARK_RATIOS["head"]) * H, 0.008 * h),
		"shoulder.L": Vector3(-0.140 * sw, float(V7_LANDMARK_RATIOS["shoulder"]) * H, 0.0),
		"upperArm.L": Vector3(-0.178 * sw, float(V7_LANDMARK_RATIOS["upperArm"]) * H, 0.0),
		"forearm.L": Vector3(-0.184 * sw, 0.658 * H, 0.0),
		"hand.L": Vector3(-0.184 * sw, 0.525 * H, 0.016 * h),
		"shoulder.R": Vector3(0.140 * sw, float(V7_LANDMARK_RATIOS["shoulder"]) * H, 0.0),
		"upperArm.R": Vector3(0.178 * sw, float(V7_LANDMARK_RATIOS["upperArm"]) * H, 0.0),
		"forearm.R": Vector3(0.184 * sw, 0.658 * H, 0.0),
		"hand.R": Vector3(0.184 * sw, 0.525 * H, 0.016 * h),
		"thigh.L": Vector3(-0.080 * hw, float(V7_LANDMARK_RATIOS["hip"]) * H, 0.0),
		"shin.L": Vector3(-0.080 * hw, float(V7_LANDMARK_RATIOS["knee"]) * H, 0.0),
		"foot.L": Vector3(-0.080 * hw, float(V7_LANDMARK_RATIOS["ankle"]) * H, V7_HAND_PITCH_M * h),
		"thigh.R": Vector3(0.080 * hw, float(V7_LANDMARK_RATIOS["hip"]) * H, 0.0),
		"shin.R": Vector3(0.080 * hw, float(V7_LANDMARK_RATIOS["knee"]) * H, 0.0),
		"foot.R": Vector3(0.080 * hw, float(V7_LANDMARK_RATIOS["ankle"]) * H, V7_HAND_PITCH_M * h),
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
		"CHEST_FRONT": 0.145 * g,
		"CHEST_BACK": 0.145 * g,
		"TORSO_UPPER": 0.145 * g,
		"TORSO_LOWER": 0.132 * g,
		"PELVIS": 0.136 * g,
		"THIGH_L": 0.065 * g,
		"THIGH_R": 0.065 * g,
		"UPPER_ARM_L": 0.048 * g,
		"UPPER_ARM_R": 0.048 * g,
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
## run/sprint/dodge/sword_swing and all refined locomotion, combat, life/craft, and social
## actions) with full biomechanical hip+knee+ankle chains, lateral pelvis weight shift,
## counter-rotating spine/arms, strict anatomical bend-direction locks (zero backward knees
## or elbows), optional upper-body overlay blending, and soft-zone velocity impulses.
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
			var v2_res: Dictionary = apply_combat_set_v2(mapped_v2_token, t, context)
			_apply_upper_body_overlay_from_context(context, t)
			v2_res["soft_zone_impulse"] = soft_zone_impulse
			return v2_res

	var sc: Dictionary = _get_active_scale_factors()
	var h: float = float(sc["height"])
	var g: float = float(sc["girth"])
	var hw: float = float(sc["hip"])

	_reset_pose_transforms()
	var evaluated: Dictionary = _eval_procedural_action_pose(act, t, h, g, hw)
	var target_eulers: Dictionary = evaluated["eulers"] as Dictionary
	pelvis_pose_offset = _sanitize_vec3(evaluated["pelvis_offset"] as Vector3)
	soft_zone_impulse = _sanitize_vec3(evaluated["impulse"] as Vector3)
	var connected: bool = bool(evaluated["connected"])

	_set_bone_pose_offset("pelvis", pelvis_pose_offset)
	for bname_v: Variant in target_eulers.keys():
		_set_bone_euler(str(bname_v), target_eulers[bname_v] as Vector3)

	var upper_applied: bool = _apply_upper_body_overlay_from_context(context, t)
	_update_split_skirt_articulation(act, t)

	return {
		"action": active_action,
		"upper_action": str(context.get("upper_action", "")).strip_edges().to_lower() if upper_applied else "",
		"upper_weight": clampf(float(context.get("upper_weight", 0.0)), 0.0, 1.0) if upper_applied else 0.0,
		"soft_zone_214_connected": connected,
		"soft_zone_impulse": soft_zone_impulse,
		"pelvis_pose_offset": pelvis_pose_offset,
		"pivots_intact": verify_pivots_intact(),
		"motion_v2_active": false,
	}


## Smoothly crossfades between actions over `blend_duration_s` (default 0.18s, or 0.08s
## for combat reactions) so action switches never snap bone rotations or pelvis offsets.
func blend_action_pose(
	action_name: String,
	t: float,
	dt: float,
	context: Dictionary = {}
) -> Dictionary:
	var act: String = action_name.strip_edges().to_lower()
	var upper_key: String = str(context.get("upper_action", "")).strip_edges().to_lower()
	var blend_key: String = act if upper_key.is_empty() else "%s+%s" % [act, upper_key]
	if not _blend_active_action.is_empty() and blend_key != _blend_active_action and not _blend_last_eulers.is_empty():
		_blend_prev_eulers = _blend_last_eulers.duplicate()
		_blend_prev_pelvis_offset = _blend_last_pelvis_offset
		_blend_prev_impulse = _blend_last_impulse
		var req_dur: float = float(context.get("blend_s", context.get("blend_duration_s", -1.0)))
		if req_dur < 0.0:
			req_dur = COMBAT_REACTION_BLEND_S if COMBAT_REACTION_ACTIONS.has(act) else DEFAULT_BLEND_DURATION_S
		_blend_duration_s = clampf(req_dur, 0.0, 1.5)
		_blend_elapsed_s = 0.0
		if _blend_duration_s <= 0.0001:
			_blend_prev_eulers.clear()

	var res: Dictionary = apply_action_pose(act, t, context)
	var blend_alpha: float = 1.0
	var is_blending: bool = false

	if _blend_duration_s > 0.0001 and not _blend_prev_eulers.is_empty():
		_blend_elapsed_s = minf(_blend_elapsed_s + maxf(0.0, dt), _blend_duration_s)
		var raw_alpha: float = clampf(_blend_elapsed_s / _blend_duration_s, 0.0, 1.0)
		blend_alpha = _smooth01(raw_alpha)
		is_blending = raw_alpha < 1.0

		var tgt_eulers: Dictionary = bone_pose_eulers.duplicate()
		var all_bones: Dictionary = {}
		for bk_p: Variant in _blend_prev_eulers.keys():
			all_bones[str(bk_p)] = true
		for bk_t: Variant in tgt_eulers.keys():
			all_bones[str(bk_t)] = true
		for bk_v: Variant in all_bones.keys():
			var bk: String = str(bk_v)
			if bk in FACIAL_BONES_5:
				continue
			var prev_e: Vector3 = _blend_prev_eulers.get(bk, Vector3.ZERO) as Vector3
			var tgt_e: Vector3 = tgt_eulers.get(bk, Vector3.ZERO) as Vector3
			var q0: Quaternion = Quaternion.from_euler(_sanitize_euler(bk, prev_e))
			var q1: Quaternion = Quaternion.from_euler(_sanitize_euler(bk, tgt_e))
			if q0.dot(q1) < 0.0:
				q1 = -q1
			var blended_e: Vector3 = _sanitize_euler(bk, q0.slerp(q1, blend_alpha).get_euler())
			_set_bone_euler(bk, blended_e)

		pelvis_pose_offset = _sanitize_vec3(_blend_prev_pelvis_offset.lerp(pelvis_pose_offset, blend_alpha))
		_set_bone_pose_offset("pelvis", pelvis_pose_offset)
		soft_zone_impulse = _sanitize_vec3(_blend_prev_impulse.lerp(soft_zone_impulse, blend_alpha))
		_update_split_skirt_articulation(act, t)

		if raw_alpha >= 1.0:
			_blend_duration_s = 0.0
			_blend_prev_eulers.clear()

	_blend_active_action = blend_key
	_blend_last_eulers = {}
	for k_e: Variant in bone_pose_eulers.keys():
		var ks_e: String = str(k_e)
		if not (ks_e in FACIAL_BONES_5):
			_blend_last_eulers[ks_e] = bone_pose_eulers[k_e]
	_blend_last_pelvis_offset = pelvis_pose_offset
	_blend_last_impulse = soft_zone_impulse

	res["blend_alpha"] = blend_alpha
	res["blending"] = is_blending
	res["blend_duration_s"] = _blend_duration_s
	res["pelvis_pose_offset"] = pelvis_pose_offset
	res["soft_zone_impulse"] = soft_zone_impulse
	return res


func reset_blend_state() -> void:
	_blend_active_action = ""
	_blend_prev_eulers.clear()
	_blend_prev_pelvis_offset = Vector3.ZERO
	_blend_prev_impulse = Vector3.ZERO
	_blend_last_eulers.clear()
	_blend_last_pelvis_offset = Vector3.ZERO
	_blend_last_impulse = Vector3.ZERO
	_blend_elapsed_s = 0.0
	_blend_duration_s = 0.0


static func list_all_actions() -> Array:
	var seen: Dictionary = {}
	var out: Array = []
	for grp: Array in [
		SUPPORTED_ACTIONS,
		EXTENDED_ACTIONS,
		REFINED_LOCOMOTION_ACTIONS,
		REFINED_COMBAT_ACTIONS,
		LIFE_AND_SOCIAL_ACTIONS,
	]:
		for item_v: Variant in grp:
			var s: String = str(item_v)
			if not seen.has(s):
				seen[s] = true
				out.append(s)
	return out


func is_known_action(action_name: String) -> bool:
	var act: String = action_name.strip_edges().to_lower()
	return (
		SUPPORTED_ACTIONS.has(act)
		or EXTENDED_ACTIONS.has(act)
		or REFINED_LOCOMOTION_ACTIONS.has(act)
		or REFINED_COMBAT_ACTIONS.has(act)
		or LIFE_AND_SOCIAL_ACTIONS.has(act)
	)


func _apply_upper_body_overlay_from_context(context: Dictionary, t: float) -> bool:
	var upper_act: String = str(context.get("upper_action", "")).strip_edges().to_lower()
	var upper_w: float = clampf(float(context.get("upper_weight", 0.0)), 0.0, 1.0)
	if upper_act.is_empty() or upper_w <= 0.001:
		return false
	if not is_known_action(upper_act):
		return false
	var sc: Dictionary = _get_active_scale_factors()
	var h: float = float(sc["height"])
	var g: float = float(sc["girth"])
	var hw: float = float(sc["hip"])
	var upper_eval: Dictionary = _eval_procedural_action_pose(upper_act, t, h, g, hw)
	var upper_eulers: Dictionary = upper_eval["eulers"] as Dictionary
	for ub_v: Variant in UPPER_BODY_OVERLAY_BONES:
		var ub: String = str(ub_v)
		var base_e: Vector3 = get_bone_pose_euler(ub)
		var tgt_e: Vector3 = upper_eulers.get(ub, Vector3.ZERO) as Vector3
		var q0: Quaternion = Quaternion.from_euler(_sanitize_euler(ub, base_e))
		var q1: Quaternion = Quaternion.from_euler(_sanitize_euler(ub, tgt_e))
		if q0.dot(q1) < 0.0:
			q1 = -q1
		_set_bone_euler(ub, q0.slerp(q1, upper_w).get_euler())
	var upper_imp: Vector3 = upper_eval["impulse"] as Vector3
	soft_zone_impulse = _sanitize_vec3(soft_zone_impulse.lerp(upper_imp, upper_w * 0.45))
	return true


func _put_pose_eul(eulers: Dictionary, bone_name: String, euler: Vector3) -> void:
	eulers[bone_name] = _sanitize_euler(bone_name, euler)


func _eval_procedural_action_pose(
	act: String,
	t: float,
	h: float,
	g: float,
	hw: float
) -> Dictionary:
	var e: Dictionary = {}
	var pelv_off: Vector3 = Vector3.ZERO
	var imp: Vector3 = Vector3.ZERO
	var connected: bool = is_known_action(act)
	var phase: float = sin(t * TAU * 1.5)
	var cphase: float = cos(t * TAU * 1.5)
	var breath: float = sin(t * TAU * 0.42)
	var arm_clear: float = clampf((g - 0.90) * 0.24, 0.04, 0.18)

	if act == "walk" or act == "jog" or act == "run" or act == "sprint":
		var is_jog: bool = (act == "jog")
		var is_run: bool = (act == "run" or act == "sprint")
		var is_sprint: bool = (act == "sprint")
		var freq: float = 2.60 if is_sprint else (2.15 if is_run else (1.85 if is_jog else 1.48))
		var duty: float = 0.36 if is_sprint else (0.42 if is_run else (0.50 if is_jog else 0.60))
		var u_l: float = fposmod(t * freq, 1.0)
		var u_r: float = fposmod(u_l + 0.5, 1.0)
		var gait_wave: float = sin(u_l * TAU)
		var double_wave: float = cos(u_l * TAU * 2.0)

		var leg_l: Dictionary = _sample_biped_leg_cycle(u_l, duty, is_run, g, -1.0, is_sprint)
		var leg_r: Dictionary = _sample_biped_leg_cycle(u_r, duty, is_run, g, 1.0, is_sprint)

		# Grounded FK COM height + lateral weight transfer toward stance leg (zero foot slide/sink)
		var lat_amp: float = (0.032 if g > 1.05 else 0.024) * hw
		var stride_drop: float = (0.052 if is_sprint else (0.044 if is_run else (0.030 if is_jog else 0.020))) * h
		var vault_lift: float = (0.032 if is_sprint else (0.024 if is_run else 0.006)) * h * maxf(0.0, -double_wave)
		pelv_off = Vector3(lat_amp * gait_wave, -stride_drop * (0.5 + 0.5 * double_wave) + vault_lift, 0.0)
		_put_pose_eul(e, "pelvis", Vector3(0.07 if is_sprint else (0.05 if is_run else 0.03), 0.11 * gait_wave, -0.052 * gait_wave))

		# Athletic counter-rotating torso + level-gaze neck/head stabilization
		var lean_fwd: float = 0.24 if is_sprint else (0.16 if is_run else (0.09 if is_jog else 0.05))
		_put_pose_eul(e, "spine", Vector3(lean_fwd, -0.13 * gait_wave, 0.036 * gait_wave))
		_put_pose_eul(e, "chest", Vector3(lean_fwd * 0.58, -0.12 * gait_wave, 0.028 * gait_wave))
		_put_pose_eul(e, "neck", Vector3(-lean_fwd * 0.48, 0.08 * gait_wave, 0.0))
		_put_pose_eul(e, "head", Vector3(-lean_fwd * 0.40, 0.07 * gait_wave, 0.0))

		# Full 3-segment leg chains (hip + double-peak stance/swing knee + heel-to-toe ankle roll)
		_put_pose_eul(e, "thigh.L", leg_l["hip"] as Vector3)
		_put_pose_eul(e, "shin.L", leg_l["knee"] as Vector3)
		_put_pose_eul(e, "foot.L", leg_l["ankle"] as Vector3)
		_put_pose_eul(e, "thigh.R", leg_r["hip"] as Vector3)
		_put_pose_eul(e, "shin.R", leg_r["knee"] as Vector3)
		_put_pose_eul(e, "foot.R", leg_r["ankle"] as Vector3)

		# Teardown-articulated counter-swinging arms with clavicle follow-through & pumping elbows
		var arm_amp: float = 0.94 if is_sprint else (0.82 if is_run else (0.62 if is_jog else 0.46))
		var arm_l_rx: float = -arm_amp * gait_wave - (0.08 if is_run else 0.02)
		var arm_r_rx: float = arm_amp * gait_wave - (0.08 if is_run else 0.02)
		var elbow_base: float = -1.32 if is_sprint else (-1.08 if is_run else (-0.68 if is_jog else -0.26))
		var elbow_l_rx: float = clampf(elbow_base - 0.34 * maxf(0.0, -arm_l_rx), -2.30, -0.12)
		var elbow_r_rx: float = clampf(elbow_base - 0.34 * maxf(0.0, -arm_r_rx), -2.30, -0.12)
		var gait_clear: float = arm_clear + (0.06 if is_run else 0.04)
		_put_pose_eul(e, "shoulder.L", Vector3(0.0, -0.08 * gait_wave, -0.04))
		_put_pose_eul(e, "shoulder.R", Vector3(0.0, 0.08 * gait_wave, 0.04))
		_put_pose_eul(e, "upperArm.L", Vector3(arm_l_rx, 0.06 * maxf(0.0, -arm_l_rx), -gait_clear))
		_put_pose_eul(e, "forearm.L", Vector3(elbow_l_rx, 0.0, 0.0))
		_put_pose_eul(e, "hand.L", Vector3(0.0, 0.14, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(arm_r_rx, -0.06 * maxf(0.0, -arm_r_rx), gait_clear))
		_put_pose_eul(e, "forearm.R", Vector3(elbow_r_rx, 0.0, 0.0))
		_put_pose_eul(e, "hand.R", Vector3(0.0, -0.14, 0.0))

		var z_imp: float = -4.60 if is_sprint else (-3.20 if is_run else (-2.35 if is_jog else -1.65))
		imp = Vector3(0.24 * gait_wave, 0.14 * absf(gait_wave), z_imp)
	elif act == "backstep":
		var bs: float = sin(fposmod(t * 2.4, 1.0) * PI)
		pelv_off = Vector3(0.0, -0.10 * h * bs, 0.08 * bs)
		_put_pose_eul(e, "pelvis", Vector3(0.14 * bs, -0.10, 0.0))
		_put_pose_eul(e, "spine", Vector3(0.18 * bs, 0.08, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.10 * bs, 0.06, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.46 * bs, 0.0, -0.10))
		_put_pose_eul(e, "shin.L", Vector3(0.62 * bs + 0.12, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.18 * bs, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.32 * bs, 0.0, 0.12))
		_put_pose_eul(e, "shin.R", Vector3(0.42 * bs + 0.10, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.22 * bs, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.55, 0.0, -0.22))
		_put_pose_eul(e, "forearm.L", Vector3(-1.05, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.42, 0.0, 0.24))
		_put_pose_eul(e, "forearm.R", Vector3(-0.92, 0.0, 0.0))
		imp = Vector3(0.0, -0.20 * bs, 2.60 * bs + 0.20)
	elif act == "crouch":
		# Grounded FK crouch: thigh=-0.92, shin=1.42, foot=-0.50 keeps both soles flush on y=0
		imp = Vector3(0.0, -0.45, -0.35)
		pelv_off = Vector3(0.0, -0.178 * h + 0.004 * h * breath, -0.03)
		_put_pose_eul(e, "pelvis", Vector3(0.06, 0.0, 0.0))
		_put_pose_eul(e, "spine", Vector3(0.32 + 0.015 * breath, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.14 + 0.015 * breath, 0.0, 0.0))
		_put_pose_eul(e, "neck", Vector3(-0.24, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.18, 0.03 * sin(t * 0.9), 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.92, 0.0, -0.12))
		_put_pose_eul(e, "shin.L", Vector3(1.42, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.50, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.92, 0.0, 0.12))
		_put_pose_eul(e, "shin.R", Vector3(1.42, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.50, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.38, 0.08, -0.16))
		_put_pose_eul(e, "forearm.L", Vector3(-0.82, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.38, -0.08, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-0.82, 0.0, 0.0))
	elif act == "crouch_walk":
		var cw: float = sin(t * TAU * 1.15)
		pelv_off = Vector3(0.022 * cw, -0.184 * h + 0.014 * absf(cw), -0.03)
		_put_pose_eul(e, "pelvis", Vector3(0.08, 0.10 * cw, -0.04 * cw))
		_put_pose_eul(e, "spine", Vector3(0.36, -0.12 * cw, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.16, -0.08 * cw, 0.0))
		_put_pose_eul(e, "neck", Vector3(-0.24, 0.06 * cw, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.18, 0.05 * cw, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.88 - 0.28 * cw, 0.0, -0.12))
		_put_pose_eul(e, "shin.L", Vector3(clampf(1.36 + 0.26 * maxf(0.0, cw), 0.50, 2.05), 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.46 + 0.12 * cw, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.88 + 0.28 * cw, 0.0, 0.12))
		_put_pose_eul(e, "shin.R", Vector3(clampf(1.36 + 0.26 * maxf(0.0, -cw), 0.50, 2.05), 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.46 - 0.12 * cw, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.36 - 0.22 * cw, 0.0, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-0.90, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.36 + 0.22 * cw, 0.0, 0.18))
		_put_pose_eul(e, "forearm.R", Vector3(-0.90, 0.0, 0.0))
		imp = Vector3(0.14 * cw, -0.42, -0.85)
	elif act == "jump":
		# 3-phase jump arc: takeoff crouch -> airborne knee tuck -> landing prep
		var ju: float = fposmod(t * 1.4, 1.0)
		var takeoff: float = 1.0 - _smooth01(ju / 0.22) if ju < 0.22 else 0.0
		var air: float = sin(clampf((ju - 0.14) / 0.86, 0.0, 1.0) * PI)
		pelv_off = Vector3(0.0, -0.14 * h * takeoff + 0.24 * h * air, 0.0)
		_put_pose_eul(e, "spine", Vector3(0.24 * takeoff + 0.14 * air, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.08 * takeoff - 0.10 * air, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.14 * takeoff - 0.06 * air, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.76 * takeoff - 0.88 * air - 0.10, 0.0, -0.10))
		_put_pose_eul(e, "shin.L", Vector3(1.18 * takeoff + 1.38 * air + 0.16, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.42 * takeoff - 0.32 * air, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.72 * takeoff - 0.24 * air + 0.14 * air, 0.0, 0.10))
		_put_pose_eul(e, "shin.R", Vector3(1.12 * takeoff + 0.68 * air + 0.14, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.40 * takeoff - 0.44 * air, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(0.45 * takeoff - 1.32 * air - 0.12, 0.0, -0.22 - 0.24 * air))
		_put_pose_eul(e, "forearm.L", Vector3(-0.42 - 0.44 * air, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(0.45 * takeoff - 1.05 * air - 0.10, 0.0, 0.22 + 0.28 * air))
		_put_pose_eul(e, "forearm.R", Vector3(-0.42 - 0.56 * air, 0.0, 0.0))
		imp = Vector3(0.0, 2.25 * air - 0.65 * takeoff + 0.15, -0.95)
	elif act == "fall":
		var fl: float = sin(t * TAU * 3.0)
		pelv_off = Vector3(0.0, 0.06 * h, 0.0)
		_put_pose_eul(e, "spine", Vector3(0.20, 0.06 * fl, 0.04 * fl))
		_put_pose_eul(e, "chest", Vector3(-0.12, -0.05 * fl, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.36 + 0.08 * fl, 0.0, -0.18))
		_put_pose_eul(e, "shin.L", Vector3(0.54, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.22 - 0.08 * fl, 0.0, 0.18))
		_put_pose_eul(e, "shin.R", Vector3(0.42, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.85, 0.0, -0.82 - 0.10 * fl))
		_put_pose_eul(e, "forearm.L", Vector3(-0.42, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.85, 0.0, 0.82 + 0.10 * fl))
		_put_pose_eul(e, "forearm.R", Vector3(-0.42, 0.0, 0.0))
		imp = Vector3(0.25 * fl, 3.10, -0.45)
	elif act == "land":
		var ld: float = exp(-fposmod(t, 0.45) * 6.0)
		pelv_off = Vector3(0.0, -0.24 * h * ld - 0.04 * h, -0.04 * ld)
		_put_pose_eul(e, "spine", Vector3(0.38 * ld + 0.08, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.18 * ld, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.82 * ld - 0.16, 0.0, -0.14))
		_put_pose_eul(e, "shin.L", Vector3(1.16 * ld + 0.24, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.32 * ld, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.74 * ld - 0.14, 0.0, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(1.08 * ld + 0.22, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.30 * ld, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.45 * ld, 0.0, -0.35))
		_put_pose_eul(e, "forearm.L", Vector3(-0.62, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.45 * ld, 0.0, 0.35))
		_put_pose_eul(e, "forearm.R", Vector3(-0.62, 0.0, 0.0))
		imp = Vector3(0.0, -2.40 * ld - 0.25, -0.45)
	elif act == "climb":
		var cl: float = sin(t * TAU * 1.2)
		pelv_off = Vector3(0.025 * cl, 0.02 * h * absf(cl), -0.05)
		_put_pose_eul(e, "spine", Vector3(0.14, -0.08 * cl, 0.04 * cl))
		_put_pose_eul(e, "head", Vector3(-0.36, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.58 - 0.34 * cl, 0.0, -0.14))
		_put_pose_eul(e, "shin.L", Vector3(clampf(0.92 + 0.42 * maxf(0.0, -cl), 0.25, 2.0), 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.58 + 0.34 * cl, 0.0, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(clampf(0.92 + 0.42 * maxf(0.0, cl), 0.25, 2.0), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.82 + 0.62 * cl, 0.0, -0.22))
		_put_pose_eul(e, "forearm.L", Vector3(-0.48 - 0.42 * maxf(0.0, -cl), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.82 - 0.62 * cl, 0.0, 0.22))
		_put_pose_eul(e, "forearm.R", Vector3(-0.48 - 0.42 * maxf(0.0, cl), 0.0, 0.0))
		imp = Vector3(0.18 * cl, -0.55, 0.35)
	elif act == "swim":
		var swm: float = sin(t * TAU * 1.1)
		pelv_off = Vector3(0.0, -0.12 * h + 0.03 * absf(swm), 0.0)
		_put_pose_eul(e, "pelvis", Vector3(1.18, 0.10 * swm, 0.0))
		_put_pose_eul(e, "spine", Vector3(-0.18, -0.12 * swm, 0.0))
		_put_pose_eul(e, "neck", Vector3(-0.52, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.40, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(0.24 * sin(t * TAU * 2.2), 0.0, -0.08))
		_put_pose_eul(e, "shin.L", Vector3(0.32 + 0.22 * maxf(0.0, sin(t * TAU * 2.2)), 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.24 * sin(t * TAU * 2.2), 0.0, 0.08))
		_put_pose_eul(e, "shin.R", Vector3(0.32 + 0.22 * maxf(0.0, -sin(t * TAU * 2.2)), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.55 + 0.85 * swm, 0.0, -0.45 - 0.35 * maxf(0.0, -swm)))
		_put_pose_eul(e, "forearm.L", Vector3(-0.48 - 0.35 * absf(swm), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.55 - 0.85 * swm, 0.0, 0.45 + 0.35 * maxf(0.0, swm)))
		_put_pose_eul(e, "forearm.R", Vector3(-0.48 - 0.35 * absf(swm), 0.0, 0.0))
		imp = Vector3(0.32 * swm, 0.22, -1.80)
	elif act == "raise_arms":
		imp = Vector3(0.0, 0.65, -0.25)
		_put_pose_eul(e, "chest", Vector3(-0.10, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.35, 0.0, -0.35))
		_put_pose_eul(e, "forearm.L", Vector3(-0.28, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.35, 0.0, 0.35))
		_put_pose_eul(e, "forearm.R", Vector3(-0.28, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.10, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.10, 0.0, 0.0))
	elif act == "mount_ride":
		# Saddle posture: knees hugging mount flanks, feet level in stirrups, both hands holding reins
		var bounce: float = absf(sin(t * TAU * 1.85))
		var sway: float = sin(t * TAU * 1.85)
		imp = Vector3(0.14 * sway, 0.28 * bounce + 0.06, -3.20)
		pelv_off = Vector3(0.0, -0.18 * h + 0.022 * h * bounce, 0.0)
		_put_pose_eul(e, "pelvis", Vector3(0.06 + 0.03 * bounce, 0.0, 0.025 * sway))
		_put_pose_eul(e, "spine", Vector3(0.16 - 0.04 * bounce, 0.0, -0.02 * sway))
		_put_pose_eul(e, "chest", Vector3(0.06, 0.0, 0.0))
		_put_pose_eul(e, "neck", Vector3(-0.12, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.08, 0.04 * sin(t * 0.8), 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.92, 0.08, -0.36))
		_put_pose_eul(e, "shin.L", Vector3(1.12, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.20, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.92, -0.08, 0.36))
		_put_pose_eul(e, "shin.R", Vector3(1.12, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.20, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.68 + 0.06 * bounce, 0.16, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-0.92 - 0.08 * bounce, 0.0, 0.0))
		_put_pose_eul(e, "hand.L", Vector3(0.08, 0.24, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.68 + 0.06 * bounce, -0.16, 0.18))
		_put_pose_eul(e, "forearm.R", Vector3(-0.92 - 0.08 * bounce, 0.0, 0.0))
		_put_pose_eul(e, "hand.R", Vector3(0.08, -0.24, 0.0))
	elif act == "hit_react" or act == "hit_flinch":
		var hf: float = 0.85 if act == "hit_flinch" else 1.0
		imp = Vector3(0.40 * hf, 0.15, 2.40 * hf)
		pelv_off = Vector3(0.03 * hf, -0.05 * h * hf, -0.05 * hf)
		_put_pose_eul(e, "spine", Vector3(-0.14 * hf, 0.10 * hf, 0.0))
		_put_pose_eul(e, "chest", Vector3(-0.28 * hf, 0.18 * hf, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.22 * hf, -0.16 * hf, 0.10 * hf))
		_put_pose_eul(e, "thigh.L", Vector3(-0.28 * hf, 0.0, -0.08))
		_put_pose_eul(e, "shin.L", Vector3(0.42 * hf, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.14 * hf, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.18 * hf, 0.0, 0.08))
		_put_pose_eul(e, "shin.R", Vector3(0.28 * hf, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.45, 0.0, -0.35))
		_put_pose_eul(e, "forearm.L", Vector3(-0.82, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.32, 0.0, 0.35))
		_put_pose_eul(e, "forearm.R", Vector3(-0.64, 0.0, 0.0))
	elif act == "dodge":
		var u_d: float = sin(clampf(fposmod(t * 2.2, 1.0), 0.0, 1.0) * PI)
		var imp_d: float = 0.25 + 0.75 * u_d
		imp = Vector3(2.80 * imp_d, -0.40 * imp_d, -2.40 * imp_d)
		pelv_off = Vector3(0.14 * u_d, -0.26 * h * u_d, 0.06 * u_d)
		_put_pose_eul(e, "pelvis", Vector3(0.24 * u_d, -0.32 * u_d, 0.22 * u_d))
		_put_pose_eul(e, "spine", Vector3(0.36 * u_d, -0.22 * u_d, 0.14 * u_d))
		_put_pose_eul(e, "thigh.L", Vector3(-0.92 * u_d, 0.0, -0.18 * u_d))
		_put_pose_eul(e, "shin.L", Vector3(1.38 * u_d + 0.12, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.38 * u_d, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.54 * u_d, 0.0, 0.24 * u_d))
		_put_pose_eul(e, "shin.R", Vector3(0.96 * u_d + 0.12, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.65 * u_d, 0.0, -0.32))
		_put_pose_eul(e, "forearm.L", Vector3(-1.05, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(0.45 * u_d, 0.0, 0.32))
		_put_pose_eul(e, "forearm.R", Vector3(-0.85, 0.0, 0.0))
	elif act == "sword_swing":
		var sw: float = sin(t * TAU * 1.8)
		imp = Vector3(-1.90 * sw, 0.35, -1.80)
		pelv_off = Vector3(0.05 * sw, -0.07 * h, 0.05 * absf(sw))
		_put_pose_eul(e, "pelvis", Vector3(0.08, 0.34 * sw, 0.0))
		_put_pose_eul(e, "spine", Vector3(0.14, 0.38 * sw, -0.08 * sw))
		_put_pose_eul(e, "chest", Vector3(0.10, 0.42 * sw, -0.06 * sw))
		_put_pose_eul(e, "thigh.L", Vector3(-0.42, 0.0, -0.16))
		_put_pose_eul(e, "shin.L", Vector3(0.58, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.16, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.32, 0.0, 0.16))
		_put_pose_eul(e, "shin.R", Vector3(0.44, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.35 + 1.15 * sw, 0.35 * sw, 0.42))
		_put_pose_eul(e, "forearm.R", Vector3(-0.68 - 0.35 * absf(sw), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.55, 0.0, -0.35))
		_put_pose_eul(e, "forearm.L", Vector3(-0.92, 0.0, 0.0))
	elif act == "weapon_draw" or act == "weapon_sheathe":
		var u_wd: float = _smooth01(fposmod(t * 1.4, 1.0))
		var lift: float = u_wd if act == "weapon_draw" else (1.0 - u_wd)
		pelv_off = Vector3(0.0, -0.03 * h, 0.0)
		_put_pose_eul(e, "spine", Vector3(0.06, -0.22 + 0.30 * lift, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.04, -0.24 + 0.34 * lift, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(lerpf(-0.55, -1.05, lift), lerpf(-0.58, 0.25, lift), lerpf(0.08, 0.32, lift)))
		_put_pose_eul(e, "forearm.R", Vector3(lerpf(-1.25, -0.68, lift), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.32, 0.14, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-0.85, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.16, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.16, 0.0, 0.0))
		imp = Vector3(0.45 * (lift - 0.5), 0.18, -0.55)
	elif act == "combo_slash_1" or act == "combo_slash_2" or act == "combo_slash_3":
		# Crisp windup -> explosive snap -> follow-through with planted lunge weight transfer
		var u_c: float = fposmod(t * (1.75 if act != "combo_slash_3" else 1.45), 1.0)
		var cs: float = sin(pow(u_c, 0.72) * TAU)
		var dir_sign: float = -1.0 if act == "combo_slash_2" else 1.0
		var power: float = 1.25 if act == "combo_slash_3" else (1.08 if act == "combo_slash_2" else 0.96)
		pelv_off = Vector3(0.055 * cs * dir_sign, -0.068 * h * power, -0.05 * power)
		_put_pose_eul(e, "pelvis", Vector3(0.09, 0.42 * cs * dir_sign, 0.0))
		_put_pose_eul(e, "spine", Vector3(0.15 * power, 0.48 * cs * dir_sign, -0.09 * dir_sign))
		_put_pose_eul(e, "chest", Vector3(0.11 * power, 0.52 * cs * dir_sign, -0.07 * dir_sign))
		_put_pose_eul(e, "neck", Vector3(-0.10, -0.34 * cs * dir_sign, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.08, -0.36 * cs * dir_sign, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.46, 0.0, -0.16))
		_put_pose_eul(e, "shin.L", Vector3(0.62, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.16, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.28, 0.0, 0.16))
		_put_pose_eul(e, "shin.R", Vector3(0.40, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.22, 0.0, 0.0))
		if act == "combo_slash_3":
			_put_pose_eul(e, "shoulder.R", Vector3(-0.14, 0.22 * cs, 0.14))
			_put_pose_eul(e, "upperArm.R", Vector3(-1.82 + 1.48 * cs, 0.16, 0.38))
			_put_pose_eul(e, "forearm.R", Vector3(-0.46 - 0.30 * absf(cs), 0.0, 0.0))
			_put_pose_eul(e, "hand.R", Vector3(0.24 * cs, 0.0, 0.0))
			_put_pose_eul(e, "upperArm.L", Vector3(-0.92 + 0.46 * cs, 0.18, -0.34))
			_put_pose_eul(e, "forearm.L", Vector3(-0.88, 0.0, 0.0))
		else:
			_put_pose_eul(e, "shoulder.R", Vector3(0.0, 0.26 * cs * dir_sign, 0.12))
			_put_pose_eul(e, "upperArm.R", Vector3(-1.24 + 0.96 * cs * dir_sign, 0.52 * cs * dir_sign, 0.54))
			_put_pose_eul(e, "forearm.R", Vector3(-0.54 - 0.38 * absf(cs), 0.0, 0.0))
			_put_pose_eul(e, "hand.R", Vector3(0.18 * cs * dir_sign, 0.14 * cs, 0.0))
			_put_pose_eul(e, "upperArm.L", Vector3(-0.56, 0.14, -0.38))
			_put_pose_eul(e, "forearm.L", Vector3(-0.98, 0.0, 0.0))
		imp = Vector3(-2.10 * cs * dir_sign, 0.40 * power, -2.05 * power)
	elif act == "heavy_cleave":
		var hc: float = sin(clampf(fposmod(t * 1.1, 1.0), 0.0, 1.0) * PI * 1.4 - 0.6)
		pelv_off = Vector3(0.0, -0.115 * h * maxf(0.0, hc) - 0.03 * h, -0.07 * hc)
		_put_pose_eul(e, "pelvis", Vector3(0.16 * maxf(0.0, hc), 0.18 * hc, 0.0))
		_put_pose_eul(e, "spine", Vector3(0.32 * hc + 0.08, -0.22 * hc, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.24 * hc, -0.20 * hc, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.14 * hc, 0.16 * hc, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.58, 0.0, -0.18))
		_put_pose_eul(e, "shin.L", Vector3(0.82, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.24, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.24, 0.0, 0.18))
		_put_pose_eul(e, "shin.R", Vector3(0.44, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.20, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-2.18 + 1.98 * (0.5 + 0.5 * hc), 0.24, 0.20))
		_put_pose_eul(e, "forearm.R", Vector3(-0.34 - 0.28 * maxf(0.0, -hc), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-2.06 + 1.88 * (0.5 + 0.5 * hc), -0.26, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-0.42, 0.0, 0.0))
		imp = Vector3(0.65, -1.65 * hc, -2.85)
	elif act == "shield_block" or act == "guard":
		# Braced left-front shield wall + open right sword counter-guard (zero weapon/shield overlap)
		var is_sh: bool = (act == "shield_block")
		pelv_off = Vector3(0.0, -0.072 * h, 0.02)
		_put_pose_eul(e, "pelvis", Vector3(0.04, 0.16 if is_sh else 0.10, 0.0))
		_put_pose_eul(e, "spine", Vector3(0.14, 0.26 if is_sh else 0.18, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.08, 0.22 if is_sh else 0.14, 0.0))
		_put_pose_eul(e, "neck", Vector3(-0.08, -0.20 if is_sh else -0.14, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.06, -0.28 if is_sh else -0.18, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.38, 0.0, -0.14))
		_put_pose_eul(e, "shin.L", Vector3(0.54, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.16, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.24, 0.0, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(0.38, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.18, 0.0, 0.0))
		_put_pose_eul(e, "shoulder.L", Vector3(0.0, 0.12 if is_sh else 0.06, -0.04))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.98 if is_sh else -0.72, 0.24, -0.22))
		_put_pose_eul(e, "forearm.L", Vector3(-1.18 if is_sh else -0.96, 0.0, 0.0))
		_put_pose_eul(e, "hand.L", Vector3(0.0, 0.22 if is_sh else 0.12, 0.0))
		_put_pose_eul(e, "shoulder.R", Vector3(0.0, 0.08, 0.08))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.46, 0.28, 0.44))
		_put_pose_eul(e, "forearm.R", Vector3(-0.96, 0.0, 0.0))
		imp = Vector3(-0.32, -0.25, 0.65)
	elif act == "parry":
		var pr: float = sin(clampf(fposmod(t * 2.4, 1.0), 0.0, 1.0) * PI)
		pelv_off = Vector3(-0.04 * pr, -0.056 * h, -0.02)
		_put_pose_eul(e, "spine", Vector3(0.06, -0.36 * pr, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.04, -0.30 * pr, 0.0))
		_put_pose_eul(e, "head", Vector3(0.0, 0.28 * pr, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.12, 0.12, -0.38))
		_put_pose_eul(e, "forearm.L", Vector3(-1.02, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.32, 0.36 * pr, 0.48))
		_put_pose_eul(e, "forearm.R", Vector3(-0.62, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.24, 0.0, -0.12))
		_put_pose_eul(e, "shin.L", Vector3(0.36, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.12, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.18, 0.0, 0.12))
		_put_pose_eul(e, "shin.R", Vector3(0.30, 0.0, 0.0))
		imp = Vector3(1.85 * pr + 0.20, 0.42, -0.85)
	elif act == "bow_draw" or act == "bow_release":
		# Authentic side-stance archery: smooth nock -> cheek-anchor full draw -> crisp release recoil
		var rel: float = 1.0 if act == "bow_release" else 0.0
		var draw_u: float = _smooth01(fposmod(t * 1.25, 1.0)) if rel == 0.0 else 1.0
		pelv_off = Vector3(0.0, -0.036 * h, 0.0)
		_put_pose_eul(e, "pelvis", Vector3(0.02, -0.22, 0.0))
		_put_pose_eul(e, "spine", Vector3(0.04, -0.48, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.02, -0.42, 0.0))
		_put_pose_eul(e, "neck", Vector3(0.0, 0.50, 0.0))
		_put_pose_eul(e, "head", Vector3(0.02, 0.58, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.20, 0.0, -0.16))
		_put_pose_eul(e, "shin.L", Vector3(0.28, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.08, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.18, 0.0, 0.16))
		_put_pose_eul(e, "shin.R", Vector3(0.26, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.10, 0.0, 0.0))
		_put_pose_eul(e, "shoulder.L", Vector3(0.0, 0.18, -0.04))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.48, 0.42, -0.16))
		_put_pose_eul(e, "forearm.L", Vector3(-0.08, 0.0, 0.0))
		_put_pose_eul(e, "shoulder.R", Vector3(0.0, -0.26 * draw_u, 0.12 * draw_u))
		if rel > 0.5:
			_put_pose_eul(e, "upperArm.R", Vector3(-0.36, -0.66, 1.48))
			_put_pose_eul(e, "forearm.R", Vector3(-1.32, 0.0, 0.0))
		else:
			_put_pose_eul(e, "upperArm.R", Vector3(lerpf(-1.28, -0.48, draw_u), lerpf(0.24, -0.50, draw_u), lerpf(0.28, 1.32, draw_u)))
			_put_pose_eul(e, "forearm.R", Vector3(lerpf(-0.78, -2.02, draw_u), 0.0, 0.0))
		imp = Vector3(-0.40 if rel > 0.5 else 0.15, 0.12, 0.95 if rel > 0.5 else -0.32)
	elif act == "cast" or act == "cast_channel":
		var ch: float = sin(t * TAU * (2.6 if act == "cast_channel" else 1.3))
		pelv_off = Vector3(0.0, -0.042 * h, -0.01)
		_put_pose_eul(e, "spine", Vector3(-0.08 + 0.05 * ch, 0.10 * ch, 0.0))
		_put_pose_eul(e, "chest", Vector3(-0.10, -0.10 * ch, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.14, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.18, 0.0, -0.12))
		_put_pose_eul(e, "shin.L", Vector3(0.28, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.10, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.14, 0.0, 0.12))
		_put_pose_eul(e, "shin.R", Vector3(0.24, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.10, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.28 + 0.22 * ch, 0.24, -0.42))
		_put_pose_eul(e, "forearm.L", Vector3(-0.74 - 0.22 * absf(ch), 0.0, 0.0))
		_put_pose_eul(e, "shoulder.R", Vector3(0.0, 0.0, 0.08))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.32 - 0.16 * ch, -0.22, 0.44))
		_put_pose_eul(e, "forearm.R", Vector3(-0.56 - 0.16 * absf(ch), 0.0, 0.0))
		imp = Vector3(0.28 * ch, 0.92, -1.25)
	elif act == "dual_flurry":
		var df: float = sin(t * TAU * 3.4)
		pelv_off = Vector3(0.04 * df, -0.10 * h, -0.05)
		_put_pose_eul(e, "pelvis", Vector3(0.14, 0.28 * df, 0.0))
		_put_pose_eul(e, "spine", Vector3(0.22, 0.36 * df, -0.06 * df))
		_put_pose_eul(e, "chest", Vector3(0.16, 0.34 * df, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.48, 0.0, -0.16))
		_put_pose_eul(e, "shin.L", Vector3(0.68, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.30, 0.0, 0.16))
		_put_pose_eul(e, "shin.R", Vector3(0.46, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.05 - 0.85 * df, -0.30 * df, -0.34))
		_put_pose_eul(e, "forearm.L", Vector3(-0.78 - 0.42 * maxf(0.0, -df), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.05 + 0.85 * df, 0.30 * df, 0.34))
		_put_pose_eul(e, "forearm.R", Vector3(-0.78 - 0.42 * maxf(0.0, df), 0.0, 0.0))
		imp = Vector3(-1.95 * df, 0.35, -2.40)
	elif act == "potion_drink":
		var pd: float = sin(t * TAU * 0.8)
		_put_pose_eul(e, "chest", Vector3(-0.10 - 0.05 * absf(pd), 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.34 - 0.12 * absf(pd), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.12, -0.22, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-1.72, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.18, 0.0, -0.10))
		_put_pose_eul(e, "forearm.L", Vector3(-0.42, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.08, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.08, 0.0, 0.0))
		imp = Vector3(0.08, 0.14, -0.12)
	elif act == "stagger":
		var stg: float = sin(t * TAU * 1.6)
		pelv_off = Vector3(0.09 * stg, -0.10 * h, 0.08)
		_put_pose_eul(e, "pelvis", Vector3(-0.12, 0.20 * stg, 0.10 * stg))
		_put_pose_eul(e, "spine", Vector3(0.24, -0.24 * stg, -0.12 * stg))
		_put_pose_eul(e, "head", Vector3(0.26, 0.14 * stg, 0.10 * stg))
		_put_pose_eul(e, "thigh.L", Vector3(-0.44, 0.0, -0.18))
		_put_pose_eul(e, "shin.L", Vector3(0.64, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.22, 0.0, 0.18))
		_put_pose_eul(e, "shin.R", Vector3(0.42, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.34, 0.0, -0.52))
		_put_pose_eul(e, "forearm.L", Vector3(-0.68, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.26, 0.0, 0.56))
		_put_pose_eul(e, "forearm.R", Vector3(-0.56, 0.0, 0.0))
		imp = Vector3(1.15 * stg, -0.28, 1.45)
	elif act == "knockdown":
		var kd: float = _smooth01(t / 0.42)
		pelv_off = Vector3(0.0, -0.74 * h * kd, 0.16 * kd)
		_put_pose_eul(e, "pelvis", Vector3(-1.38 * kd, 0.0, 0.18 * kd))
		_put_pose_eul(e, "spine", Vector3(0.20 * kd, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.28 * kd, -0.15 * kd, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.22 * kd, 0.0, -0.22 * kd))
		_put_pose_eul(e, "shin.L", Vector3(0.36 * kd, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.14 * kd, 0.0, 0.26 * kd))
		_put_pose_eul(e, "shin.R", Vector3(0.26 * kd, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.40 * kd, 0.0, -0.78 * kd))
		_put_pose_eul(e, "forearm.L", Vector3(-0.46 * kd, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.34 * kd, 0.0, 0.85 * kd))
		_put_pose_eul(e, "forearm.R", Vector3(-0.38 * kd, 0.0, 0.0))
		imp = Vector3(0.25, -1.80 * kd - 0.15, 1.95 * kd)
	elif act == "get_up":
		var gu: float = _smooth01(fposmod(t, 0.85) / 0.85)
		var inv: float = 1.0 - gu
		pelv_off = Vector3(0.0, -0.62 * h * inv, 0.0)
		_put_pose_eul(e, "pelvis", Vector3(-0.92 * inv, 0.0, 0.0))
		_put_pose_eul(e, "spine", Vector3(0.45 * sin(gu * PI), 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-1.12 * inv - 0.10, 0.0, -0.14))
		_put_pose_eul(e, "shin.L", Vector3(1.52 * inv + 0.12, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.62 * inv - 0.08, 0.0, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(0.95 * inv + 0.12, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.88 * sin(gu * PI), 0.0, -0.24))
		_put_pose_eul(e, "forearm.L", Vector3(-0.58, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.76 * sin(gu * PI), 0.0, 0.24))
		_put_pose_eul(e, "forearm.R", Vector3(-0.64, 0.0, 0.0))
		imp = Vector3(0.0, 1.15 * sin(gu * PI) + 0.10, -0.35)
	elif act == "death":
		# Strictly settles and freezes with zero post-settle breathing/oscillation
		var du: float = _smooth01(t / 0.65)
		pelv_off = Vector3(0.0, -0.78 * h * du, 0.12 * du)
		_put_pose_eul(e, "pelvis", Vector3(-1.50 * du, 0.0, 0.26 * du))
		_put_pose_eul(e, "spine", Vector3(0.08 * du, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.18 * du, 0.34 * du, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.08 * du, 0.0, -0.20 * du))
		_put_pose_eul(e, "shin.L", Vector3(0.14 * du, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.04 * du, 0.0, 0.24 * du))
		_put_pose_eul(e, "shin.R", Vector3(0.08 * du, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.18 * du, 0.0, -0.92 * du))
		_put_pose_eul(e, "forearm.L", Vector3(-0.22 * du, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.12 * du, 0.0, 0.96 * du))
		_put_pose_eul(e, "forearm.R", Vector3(-0.18 * du, 0.0, 0.0))
		imp = Vector3(0.0, -0.25 * du - 0.05, 0.15 * du)
	# ========================================================================
	# Everyday Life, Craft & World Interaction
	# ========================================================================
	elif act == "sit_chair":
		# Exact FK-grounded seat drop (-0.33 * h keeps boots flush on floor y=0)
		pelv_off = Vector3(0.0, -0.33 * h, -0.05)
		_put_pose_eul(e, "spine", Vector3(0.04 + 0.02 * breath, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.025 * breath, 0.02 * sin(t * 0.6), 0.0))
		_put_pose_eul(e, "head", Vector3(0.03, 0.06 * sin(t * 0.5), 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-1.52, 0.0, -0.10))
		_put_pose_eul(e, "shin.L", Vector3(1.54, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.02, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-1.52, 0.0, 0.10))
		_put_pose_eul(e, "shin.R", Vector3(1.54, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.02, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.36, 0.14, -0.12))
		_put_pose_eul(e, "forearm.L", Vector3(-0.98, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.36, -0.14, 0.12))
		_put_pose_eul(e, "forearm.R", Vector3(-0.98, 0.0, 0.0))
		imp = Vector3(0.0, -0.18, -0.06)
	elif act == "sit_ground":
		pelv_off = Vector3(0.0, -0.74 * h, 0.0)
		_put_pose_eul(e, "spine", Vector3(0.10 + 0.025 * breath, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.04 * breath, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-1.48, -0.35, -0.48))
		_put_pose_eul(e, "shin.L", Vector3(2.05, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-1.42, 0.35, 0.48))
		_put_pose_eul(e, "shin.R", Vector3(1.98, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.46, 0.12, -0.16))
		_put_pose_eul(e, "forearm.L", Vector3(-0.88, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.46, -0.12, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-0.88, 0.0, 0.0))
		imp = Vector3(0.0, -0.22, -0.04)
	elif act == "eat_seated":
		var es: float = 0.5 + 0.5 * sin(t * TAU * 0.72)
		pelv_off = Vector3(0.0, -0.33 * h, -0.05)
		_put_pose_eul(e, "spine", Vector3(0.12 + 0.05 * es, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.20 - 0.12 * es, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-1.52, 0.0, -0.10))
		_put_pose_eul(e, "shin.L", Vector3(1.54, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.02, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-1.52, 0.0, 0.10))
		_put_pose_eul(e, "shin.R", Vector3(1.54, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.02, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.62, 0.22, -0.14))
		_put_pose_eul(e, "forearm.L", Vector3(-1.08, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.76 - 0.34 * es, -0.24, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-1.26 - 0.44 * es, 0.0, 0.0))
		imp = Vector3(0.04 * es, -0.14, -0.08)
	elif act == "drink_mug":
		var dm: float = _smooth01(0.5 + 0.5 * sin(t * TAU * 0.55))
		_put_pose_eul(e, "chest", Vector3(-0.08 * dm, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.28 * dm, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.56 - 0.58 * dm, -0.22, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-1.12 - 0.62 * dm, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.18, 0.0, -0.10))
		_put_pose_eul(e, "forearm.L", Vector3(-0.34, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.08, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.08, 0.0, 0.0))
		imp = Vector3(0.06, 0.12 * dm + 0.04, -0.10)
	elif act == "read_book":
		_put_pose_eul(e, "spine", Vector3(0.08, 0.0, 0.0))
		_put_pose_eul(e, "neck", Vector3(0.24, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.28 + 0.03 * sin(t * 1.2), 0.06 * sin(t * 0.7), 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.78, 0.24, -0.14))
		_put_pose_eul(e, "forearm.L", Vector3(-1.26, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.78, -0.24, 0.14))
		_put_pose_eul(e, "forearm.R", Vector3(-1.26, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.08, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.08, 0.0, 0.0))
		imp = Vector3(0.03 * sin(t * 0.7), -0.05, -0.08)
	elif act == "sleep_bed":
		var sb: float = sin(t * TAU * 0.24)
		pelv_off = Vector3(0.0, -0.72 * h, 0.0)
		_put_pose_eul(e, "pelvis", Vector3(-1.52, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.035 * sb, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.08, 0.18, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.08, 0.0, -0.08))
		_put_pose_eul(e, "shin.L", Vector3(0.16, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.06, 0.0, 0.08))
		_put_pose_eul(e, "shin.R", Vector3(0.12, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.18, 0.14, -0.22))
		_put_pose_eul(e, "forearm.L", Vector3(-0.42, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.18, -0.14, 0.22))
		_put_pose_eul(e, "forearm.R", Vector3(-0.42, 0.0, 0.0))
		imp = Vector3(0.0, 0.04 * sb + 0.02, 0.06)
	elif act == "lean_wall":
		pelv_off = Vector3(0.04, -0.04 * h, 0.08)
		_put_pose_eul(e, "pelvis", Vector3(-0.08, 0.12, -0.04))
		_put_pose_eul(e, "spine", Vector3(-0.12 + 0.02 * breath, -0.08, 0.04))
		_put_pose_eul(e, "head", Vector3(0.06, 0.12 * sin(t * 0.45), 0.04))
		_put_pose_eul(e, "thigh.L", Vector3(-0.14, 0.0, -0.06))
		_put_pose_eul(e, "shin.L", Vector3(0.22, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.26, -0.18, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(0.42, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.34, 0.26, -0.14))
		_put_pose_eul(e, "forearm.L", Vector3(-1.38, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.34, -0.26, 0.14))
		_put_pose_eul(e, "forearm.R", Vector3(-1.38, 0.0, 0.0))
		imp = Vector3(0.05, -0.06, 0.12)
	elif act == "smith_hammer":
		var sm: float = sin(t * TAU * 1.35)
		pelv_off = Vector3(0.02, -0.08 * h, -0.02)
		_put_pose_eul(e, "spine", Vector3(0.22 + 0.12 * sm, -0.18 + 0.14 * sm, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.14 + 0.10 * sm, -0.14 + 0.14 * sm, 0.0))
		_put_pose_eul(e, "head", Vector3(0.24, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.30, 0.0, -0.12))
		_put_pose_eul(e, "shin.L", Vector3(0.44, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.18, 0.0, 0.12))
		_put_pose_eul(e, "shin.R", Vector3(0.32, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.74, 0.18, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-1.02, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.62 + 1.05 * sm, -0.10, 0.24))
		_put_pose_eul(e, "forearm.R", Vector3(-0.76 - 0.36 * maxf(0.0, -sm), 0.0, 0.0))
		imp = Vector3(-0.32 * sm, -0.85 * sm - 0.20, -0.75)
	elif act == "cook_stir":
		var st_s: float = sin(t * TAU * 0.95)
		var st_c: float = cos(t * TAU * 0.95)
		_put_pose_eul(e, "spine", Vector3(0.16, 0.06 * st_s, 0.0))
		_put_pose_eul(e, "head", Vector3(0.28, 0.05 * st_c, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.16, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.16, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.56, 0.16, -0.14))
		_put_pose_eul(e, "forearm.L", Vector3(-0.98, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.84 + 0.14 * st_c, -0.14 + 0.18 * st_s, 0.20))
		_put_pose_eul(e, "forearm.R", Vector3(-0.92 - 0.18 * st_s, 0.0, 0.0))
		imp = Vector3(0.18 * st_s, -0.12, -0.30)
	elif act == "chop_wood":
		var chp: float = sin(t * TAU * 1.1)
		pelv_off = Vector3(0.0, -0.11 * h, 0.0)
		_put_pose_eul(e, "spine", Vector3(0.26 + 0.22 * chp, 0.18 * chp, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.18 + 0.16 * chp, 0.20 * chp, 0.0))
		_put_pose_eul(e, "head", Vector3(0.20, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.38, 0.0, -0.14))
		_put_pose_eul(e, "shin.L", Vector3(0.56, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.18, 0.0, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(0.36, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.82 + 1.38 * chp, 0.16, 0.20))
		_put_pose_eul(e, "forearm.R", Vector3(-0.56 - 0.24 * maxf(0.0, -chp), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.68 + 1.24 * chp, -0.22, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-0.62, 0.0, 0.0))
		imp = Vector3(0.24 * chp, -1.10 * chp - 0.25, -1.20)
	elif act == "mine_pickaxe":
		var mp: float = sin(t * TAU * 0.95)
		pelv_off = Vector3(0.0, -0.14 * h, -0.02)
		_put_pose_eul(e, "spine", Vector3(0.28 + 0.26 * mp, -0.14, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.20 + 0.18 * mp, -0.12, 0.0))
		_put_pose_eul(e, "head", Vector3(0.26, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.46, 0.0, -0.16))
		_put_pose_eul(e, "shin.L", Vector3(0.68, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.22, 0.0, 0.16))
		_put_pose_eul(e, "shin.R", Vector3(0.44, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-2.05 + 1.65 * mp, 0.12, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-0.44 - 0.22 * maxf(0.0, -mp), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.90 + 1.50 * mp, -0.18, -0.16))
		_put_pose_eul(e, "forearm.L", Vector3(-0.52, 0.0, 0.0))
		imp = Vector3(-0.18, -1.35 * mp - 0.30, -1.45)
	elif act == "fish_cast":
		var fc: float = sin(t * TAU * 0.65)
		pelv_off = Vector3(0.0, -0.05 * h, 0.0)
		_put_pose_eul(e, "spine", Vector3(0.06 + 0.10 * fc, -0.16 * fc, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.08, 0.06 * fc, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.22, 0.0, -0.10))
		_put_pose_eul(e, "shin.L", Vector3(0.32, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.16, 0.0, 0.10))
		_put_pose_eul(e, "shin.R", Vector3(0.24, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.42 + 0.65 * fc, -0.12, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-0.62 - 0.28 * maxf(0.0, -fc), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.92 + 0.42 * fc, 0.20, -0.14))
		_put_pose_eul(e, "forearm.L", Vector3(-0.88, 0.0, 0.0))
		imp = Vector3(0.14 * fc, 0.48 * fc + 0.12, -0.65)
	elif act == "harvest_gather":
		var hg: float = sin(t * TAU * 1.1)
		pelv_off = Vector3(0.0, -0.34 * h, -0.06)
		_put_pose_eul(e, "spine", Vector3(0.56 + 0.08 * absf(hg), 0.06 * hg, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.24, 0.08 * hg, 0.0))
		_put_pose_eul(e, "head", Vector3(0.18, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-1.12, 0.0, -0.14))
		_put_pose_eul(e, "shin.L", Vector3(1.62, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.46, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.96, 0.0, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(1.42, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.42, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.86 - 0.18 * hg, 0.12, -0.14))
		_put_pose_eul(e, "forearm.L", Vector3(-0.62, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.86 + 0.18 * hg, -0.12, 0.14))
		_put_pose_eul(e, "forearm.R", Vector3(-0.62, 0.0, 0.0))
		imp = Vector3(0.14 * hg, -0.52, -0.36)
	elif act == "sweep_broom":
		var swb: float = sin(t * TAU * 0.92)
		_put_pose_eul(e, "spine", Vector3(0.18, 0.24 * swb, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.10, 0.26 * swb, 0.0))
		_put_pose_eul(e, "head", Vector3(0.28, -0.14 * swb, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.22, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.22, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.74, 0.22 + 0.18 * swb, -0.16))
		_put_pose_eul(e, "forearm.L", Vector3(-0.82, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.56, -0.18 + 0.24 * swb, 0.20))
		_put_pose_eul(e, "forearm.R", Vector3(-0.96, 0.0, 0.0))
		imp = Vector3(0.44 * swb, -0.14, -0.28)
	elif act == "carry_crate":
		_put_pose_eul(e, "spine", Vector3(-0.08, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(-0.06, 0.0, 0.0))
		_put_pose_eul(e, "shoulder.L", Vector3(0.08, 0.0, -0.04))
		_put_pose_eul(e, "shoulder.R", Vector3(0.08, 0.0, 0.04))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.68, 0.12, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-1.32, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.68, -0.12, 0.18))
		_put_pose_eul(e, "forearm.R", Vector3(-1.32, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.18, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.18, 0.0, 0.0))
		imp = Vector3(0.04 * phase, -0.24, -0.28)
	elif act == "inspect_clue":
		pelv_off = Vector3(0.0, -0.26 * h, -0.03)
		_put_pose_eul(e, "spine", Vector3(0.34, 0.10, 0.0))
		_put_pose_eul(e, "head", Vector3(0.30, 0.14 * sin(t * 0.9), 0.10))
		_put_pose_eul(e, "thigh.L", Vector3(-0.92, 0.0, -0.12))
		_put_pose_eul(e, "shin.L", Vector3(1.36, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.42, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.76, 0.0, 0.12))
		_put_pose_eul(e, "shin.R", Vector3(1.14, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.88, -0.24, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-1.46, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.42, 0.12, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-0.78, 0.0, 0.0))
		imp = Vector3(0.06, -0.34, -0.22)
	elif act == "pick_lock":
		var pk: float = sin(t * TAU * 2.4)
		pelv_off = Vector3(0.0, -0.30 * h, -0.04)
		_put_pose_eul(e, "spine", Vector3(0.42, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.26, 0.04 * pk, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-1.02, 0.0, -0.14))
		_put_pose_eul(e, "shin.L", Vector3(1.48, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.86, 0.0, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(1.26, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.78, 0.18, -0.14))
		_put_pose_eul(e, "forearm.L", Vector3(-1.12, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.78, -0.18 + 0.05 * pk, 0.14))
		_put_pose_eul(e, "forearm.R", Vector3(-1.18 - 0.12 * pk, 0.0, 0.0))
		imp = Vector3(0.04 * pk, -0.38, -0.18)
	elif act == "play_lute":
		var str_w: float = sin(t * TAU * 2.1)
		_put_pose_eul(e, "spine", Vector3(0.06, -0.08, 0.03 * sin(t * 1.4)))
		_put_pose_eul(e, "head", Vector3(0.18, -0.14, 0.08 * sin(t * 1.4)))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.82, 0.42, -0.24))
		_put_pose_eul(e, "forearm.L", Vector3(-1.18, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.56 + 0.08 * str_w, -0.22, 0.24))
		_put_pose_eul(e, "forearm.R", Vector3(-1.26 - 0.16 * absf(str_w), 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.12, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.12, 0.0, 0.0))
		imp = Vector3(0.10 * str_w, 0.08 * absf(str_w), -0.14)
	elif act == "open_chest":
		var oc: float = _smooth01(fposmod(t * 0.9, 1.0))
		pelv_off = Vector3(0.0, -0.28 * h * (1.0 - 0.4 * oc), -0.04)
		_put_pose_eul(e, "spine", Vector3(0.42 - 0.20 * oc, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.96, 0.0, -0.14))
		_put_pose_eul(e, "shin.L", Vector3(1.42, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.84, 0.0, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(1.24, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.92 - 0.34 * oc, 0.16, -0.16))
		_put_pose_eul(e, "forearm.L", Vector3(-0.52, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.92 - 0.34 * oc, -0.16, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-0.52, 0.0, 0.0))
		imp = Vector3(0.0, 0.28 * oc - 0.12, -0.34)
	elif act == "pour_bucket":
		var pb: float = sin(clampf(fposmod(t * 0.75, 1.0), 0.0, 1.0) * PI)
		_put_pose_eul(e, "spine", Vector3(0.24 * pb + 0.10, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.24, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.86 - 0.26 * pb, 0.18, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-0.86 + 0.26 * pb, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.76 - 0.42 * pb, -0.18, 0.18))
		_put_pose_eul(e, "forearm.R", Vector3(-0.96 + 0.24 * pb, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.24, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.24, 0.0, 0.0))
		imp = Vector3(0.0, -0.32 * pb - 0.08, -0.45)
	elif act == "pull_lever":
		var pl: float = _smooth01(fposmod(t * 1.1, 1.0))
		pelv_off = Vector3(0.0, -0.10 * h, 0.08 * pl)
		_put_pose_eul(e, "spine", Vector3(0.22 - 0.34 * pl, 0.08, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.42, 0.0, -0.12))
		_put_pose_eul(e, "shin.L", Vector3(0.58, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(0.26, 0.0, 0.12))
		_put_pose_eul(e, "shin.R", Vector3(0.42, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.38 + 0.92 * pl, -0.12, 0.14))
		_put_pose_eul(e, "forearm.R", Vector3(-0.34 - 0.72 * pl, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.26 + 0.80 * pl, 0.12, -0.14))
		_put_pose_eul(e, "forearm.L", Vector3(-0.42 - 0.62 * pl, 0.0, 0.0))
		imp = Vector3(0.0, -0.44, 0.82 * pl + 0.18)
	# ========================================================================
	# Social & Expressive Emotes
	# ========================================================================
	elif act == "wave_greet":
		# Iconic Teardown Sven upbeat high-arm wave + 7-deg torso tilt + lively forearm wag
		var wv: float = sin(t * TAU * 2.2)
		pelv_off = Vector3(0.012, -0.014 * h, 0.0)
		_put_pose_eul(e, "pelvis", Vector3(0.0, -0.08, 0.04))
		_put_pose_eul(e, "spine", Vector3(0.02, -0.05, -0.06))
		_put_pose_eul(e, "chest", Vector3(-0.04, -0.04, -0.07 - 0.03 * wv))
		_put_pose_eul(e, "neck", Vector3(0.0, 0.05, 0.07))
		_put_pose_eul(e, "head", Vector3(-0.03, 0.08, 0.06))
		_put_pose_eul(e, "shoulder.R", Vector3(0.0, 0.0, 0.14))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.22, 0.08, 2.24 + 0.14 * wv))
		_put_pose_eul(e, "forearm.R", Vector3(-0.32 - 0.14 * absf(wv), 0.0, 0.42 + 0.34 * wv))
		_put_pose_eul(e, "hand.R", Vector3(0.0, -0.18, 0.26 * wv))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.08, 0.0, -(arm_clear + 0.12)))
		_put_pose_eul(e, "forearm.L", Vector3(-0.18, 0.0, 0.0))
		_put_pose_eul(e, "hand.L", Vector3(0.0, 0.22, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.12, 0.06, -0.06))
		_put_pose_eul(e, "shin.L", Vector3(0.16, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.04, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.18, -0.08, 0.14))
		_put_pose_eul(e, "shin.R", Vector3(0.22, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.04, 0.0, 0.0))
		imp = Vector3(0.32 * wv, 0.28, -0.18)
	elif act == "bow_courtesy":
		var bw: float = sin(clampf(fposmod(t * 0.6, 1.0), 0.0, 1.0) * PI)
		pelv_off = Vector3(0.0, -0.06 * h * bw, -0.04 * bw)
		_put_pose_eul(e, "spine", Vector3(0.42 * bw + 0.14, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.28 * bw + 0.08, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.22 * bw + 0.08, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.14, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.14, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.56 * bw - 0.18, -0.44, 0.12))
		_put_pose_eul(e, "forearm.R", Vector3(-1.38, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(0.18 * bw, 0.0, -0.22))
		_put_pose_eul(e, "forearm.L", Vector3(-0.42, 0.0, 0.0))
		imp = Vector3(0.0, -0.22 * bw - 0.08, -0.30)
	elif act == "salute_guard":
		_put_pose_eul(e, "chest", Vector3(-0.08, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.04, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.18, -0.44, 0.24))
		_put_pose_eul(e, "forearm.R", Vector3(-1.76, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(0.0, 0.0, -arm_clear))
		_put_pose_eul(e, "forearm.L", Vector3(-0.18, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.06, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.06, 0.0, 0.0))
		imp = Vector3(0.04, 0.14, -0.10)
	elif act == "talk_gesture" or act == "talk_emphatic":
		var emph: float = 1.45 if act == "talk_emphatic" else 1.0
		var tg: float = sin(t * TAU * (1.65 if act == "talk_emphatic" else 1.05))
		_put_pose_eul(e, "spine", Vector3(0.05 * emph, 0.08 * tg * emph, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.04 * emph, 0.08 * tg * emph, 0.0))
		_put_pose_eul(e, "head", Vector3(0.08 * cphase, 0.10 * tg, 0.05 * tg))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.48 * emph + 0.16 * tg, 0.16, -0.20 * emph))
		_put_pose_eul(e, "forearm.L", Vector3(-0.92 - 0.26 * maxf(0.0, tg), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.56 * emph - 0.18 * tg, -0.16, 0.20 * emph))
		_put_pose_eul(e, "forearm.R", Vector3(-0.96 - 0.28 * maxf(0.0, -tg), 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.08, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.08, 0.0, 0.0))
		imp = Vector3(0.16 * tg * emph, 0.10 * emph, -0.14 * emph)
	elif act == "laugh_hearty":
		var lh: float = sin(t * TAU * 3.2)
		pelv_off = Vector3(0.0, -0.04 * h * absf(lh), 0.02)
		_put_pose_eul(e, "spine", Vector3(-0.18 + 0.10 * lh, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(-0.16 + 0.08 * lh, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.24 + 0.10 * lh, 0.0, 0.06 * lh))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.46, 0.28, -0.18))
		_put_pose_eul(e, "forearm.L", Vector3(-1.32, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.46, -0.28, 0.18))
		_put_pose_eul(e, "forearm.R", Vector3(-1.32, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.14, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.14, 0.0, 0.0))
		imp = Vector3(0.08 * lh, 0.24 * absf(lh) + 0.10, 0.20)
	elif act == "nod_agree":
		var nd: float = sin(t * TAU * 1.8)
		_put_pose_eul(e, "neck", Vector3(0.16 * nd, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.24 * nd, 0.0, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.04 * nd, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.06, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.06, 0.0, 0.0))
		_put_pose_eul(e, "forearm.L", Vector3(-0.22, 0.0, 0.0))
		_put_pose_eul(e, "forearm.R", Vector3(-0.22, 0.0, 0.0))
		imp = Vector3(0.0, 0.08 * nd + 0.04, -0.10)
	elif act == "shake_head":
		var sh: float = sin(t * TAU * 2.1)
		_put_pose_eul(e, "neck", Vector3(0.0, 0.18 * sh, 0.0))
		_put_pose_eul(e, "head", Vector3(0.04, 0.34 * sh, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.06, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.06, 0.0, 0.0))
		_put_pose_eul(e, "forearm.L", Vector3(-0.28, 0.0, 0.0))
		_put_pose_eul(e, "forearm.R", Vector3(-0.28, 0.0, 0.0))
		imp = Vector3(0.12 * sh, 0.02, -0.06)
	elif act == "point_direction":
		_put_pose_eul(e, "spine", Vector3(0.06, -0.18, 0.0))
		_put_pose_eul(e, "chest", Vector3(0.04, -0.16, 0.0))
		_put_pose_eul(e, "head", Vector3(0.0, 0.14, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.46, 0.08, 0.12))
		_put_pose_eul(e, "forearm.R", Vector3(-0.10, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.12, 0.0, -arm_clear))
		_put_pose_eul(e, "forearm.L", Vector3(-0.34, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.10, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.10, 0.0, 0.0))
		imp = Vector3(-0.16, 0.14, -0.30)
	elif act == "beckon_follow":
		var bk: float = 0.5 + 0.5 * sin(t * TAU * 1.9)
		_put_pose_eul(e, "chest", Vector3(-0.04, 0.08, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.12, -0.12, 0.18))
		_put_pose_eul(e, "forearm.R", Vector3(-0.46 - 0.88 * bk, 0.0, 0.0))
		_put_pose_eul(e, "hand.R", Vector3(0.28 * bk, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.08, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.08, 0.0, 0.0))
		imp = Vector3(0.08, 0.14, 0.22 * bk + 0.06)
	elif act == "cheer_celebrate":
		var cc: float = sin(t * TAU * 2.3)
		pelv_off = Vector3(0.0, 0.06 * h * absf(cc), 0.0)
		_put_pose_eul(e, "chest", Vector3(-0.14, 0.0, 0.06 * cc))
		_put_pose_eul(e, "head", Vector3(-0.20, 0.0, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.16 * absf(cc), 0.0, -0.10))
		_put_pose_eul(e, "shin.L", Vector3(0.24 * absf(cc) + 0.08, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.16 * absf(cc), 0.0, 0.10))
		_put_pose_eul(e, "shin.R", Vector3(0.24 * absf(cc) + 0.08, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-2.12 + 0.34 * cc, 0.0, -0.44))
		_put_pose_eul(e, "forearm.L", Vector3(-0.28 - 0.18 * absf(cc), 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-2.12 - 0.34 * cc, 0.0, 0.44))
		_put_pose_eul(e, "forearm.R", Vector3(-0.28 - 0.18 * absf(cc), 0.0, 0.0))
		imp = Vector3(0.18 * cc, 1.35 * absf(cc) + 0.35, -0.24)
	elif act == "shrug":
		var sr: float = _smooth01(0.5 + 0.5 * sin(t * TAU * 0.9))
		_put_pose_eul(e, "head", Vector3(0.0, 0.0, 0.14 * sr))
		_put_pose_eul(e, "shoulder.L", Vector3(0.0, 0.0, 0.22 * sr))
		_put_pose_eul(e, "shoulder.R", Vector3(0.0, 0.0, -0.22 * sr))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.34 * sr, 0.0, -0.42 * sr - arm_clear))
		_put_pose_eul(e, "forearm.L", Vector3(-1.08 * sr - 0.18, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.34 * sr, 0.0, 0.42 * sr + arm_clear))
		_put_pose_eul(e, "forearm.R", Vector3(-1.08 * sr - 0.18, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.08, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.08, 0.0, 0.0))
		imp = Vector3(0.0, 0.18 * sr + 0.06, -0.06)
	elif act == "cower_rain":
		var shv: float = sin(t * TAU * 4.5) * 0.03
		pelv_off = Vector3(0.0, -0.10 * h, -0.02)
		_put_pose_eul(e, "spine", Vector3(0.28, 0.0, shv))
		_put_pose_eul(e, "chest", Vector3(0.20, 0.0, -shv))
		_put_pose_eul(e, "head", Vector3(0.32, 0.0, 0.0))
		_put_pose_eul(e, "shoulder.L", Vector3(0.0, 0.0, 0.16))
		_put_pose_eul(e, "shoulder.R", Vector3(0.0, 0.0, -0.16))
		_put_pose_eul(e, "upperArm.L", Vector3(-1.42, 0.34, -0.22))
		_put_pose_eul(e, "forearm.L", Vector3(-1.58, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-1.42, -0.34, 0.22))
		_put_pose_eul(e, "forearm.R", Vector3(-1.58, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.30, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.30, 0.0, 0.0))
		imp = Vector3(0.18 * shv, -0.28, -0.24)
	elif act == "warm_hands_fire":
		var wf: float = sin(t * TAU * 1.8)
		pelv_off = Vector3(0.0, -0.12 * h, -0.02)
		_put_pose_eul(e, "spine", Vector3(0.22, 0.0, 0.0))
		_put_pose_eul(e, "head", Vector3(0.18, 0.04 * sin(t * 0.7), 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.34, 0.0, -0.10))
		_put_pose_eul(e, "shin.L", Vector3(0.48, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.34, 0.0, 0.10))
		_put_pose_eul(e, "shin.R", Vector3(0.48, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.88 + 0.06 * wf, 0.24, -0.16))
		_put_pose_eul(e, "forearm.L", Vector3(-1.04 - 0.12 * wf, 0.0, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.88 - 0.06 * wf, -0.24, 0.16))
		_put_pose_eul(e, "forearm.R", Vector3(-1.04 + 0.12 * wf, 0.0, 0.0))
		imp = Vector3(0.06 * wf, -0.14, -0.16)
	elif act == "idle":
		# Living grounded v7 idle: crisp chest breathing, subtle weight shift, relaxed C-grip arms, calm scan
		var shift: float = sin(t * TAU * 0.18)
		var scan: float = sin(t * TAU * 0.12)
		pelv_off = Vector3(0.012 * shift * hw, -0.002 * h * (0.5 - 0.5 * breath), 0.0)
		_put_pose_eul(e, "pelvis", Vector3(0.01, 0.022 * shift, -0.018 * shift))
		_put_pose_eul(e, "spine", Vector3(0.018 * breath, -0.022 * shift, 0.014 * shift))
		_put_pose_eul(e, "chest", Vector3(0.036 * breath, -0.016 * shift, 0.0))
		_put_pose_eul(e, "neck", Vector3(-0.012 * breath, 0.042 * scan, 0.0))
		_put_pose_eul(e, "head", Vector3(-0.015 * breath, 0.078 * scan, 0.012 * shift))
		_put_pose_eul(e, "shoulder.L", Vector3(0.0, 0.0, -0.022 * breath))
		_put_pose_eul(e, "shoulder.R", Vector3(0.0, 0.0, 0.022 * breath))
		_put_pose_eul(e, "upperArm.L", Vector3(-0.06, 0.0, -(arm_clear + 0.05)))
		_put_pose_eul(e, "forearm.L", Vector3(-0.20 - 0.03 * breath, 0.0, 0.0))
		_put_pose_eul(e, "hand.L", Vector3(0.0, 0.12, 0.0))
		_put_pose_eul(e, "upperArm.R", Vector3(-0.06, 0.0, arm_clear + 0.05))
		_put_pose_eul(e, "forearm.R", Vector3(-0.20 - 0.03 * breath, 0.0, 0.0))
		_put_pose_eul(e, "hand.R", Vector3(0.0, -0.12, 0.0))
		_put_pose_eul(e, "thigh.L", Vector3(-0.04, 0.0, -0.03))
		_put_pose_eul(e, "shin.L", Vector3(0.08, 0.0, 0.0))
		_put_pose_eul(e, "foot.L", Vector3(-0.04, 0.0, 0.0))
		_put_pose_eul(e, "thigh.R", Vector3(-0.04, 0.0, 0.03))
		_put_pose_eul(e, "shin.R", Vector3(0.08, 0.0, 0.0))
		_put_pose_eul(e, "foot.R", Vector3(-0.04, 0.0, 0.0))
		imp = Vector3(0.015 * shift, 0.025 * breath, -0.04)
	else:
		# Unknown-action legacy fallback (keeps upperArm.R == Vector3.ZERO and soft_zone_214_connected == false)
		imp = Vector3.ZERO
		_put_pose_eul(e, "chest", Vector3(0.025 * breath, 0.0, 0.0))
		_put_pose_eul(e, "shin.L", Vector3(0.06, 0.0, 0.0))
		_put_pose_eul(e, "shin.R", Vector3(0.06, 0.0, 0.0))
		_put_pose_eul(e, "forearm.L", Vector3(-0.14, 0.0, 0.0))
		_put_pose_eul(e, "forearm.R", Vector3(-0.14, 0.0, 0.0))

	return {
		"eulers": e,
		"pelvis_offset": pelv_off,
		"impulse": imp,
		"connected": connected,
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
	side_sign: float,
	is_sprint: bool = false
) -> Dictionary:
	var u: float = fposmod(u_raw, 1.0)
	var reach: float = 0.78 if is_sprint else (0.68 if is_run else 0.46)
	var hip_rx: float = 0.0
	var knee_rx: float = 0.0
	var ankle_rx: float = 0.0

	if u < duty:
		# Stance phase: double-peak loading-response yield + pre-swing push-off bend (ZERO dead-plank 0 deg!)
		var su: float = clampf(u / maxf(0.05, duty), 0.0, 1.0)
		var yield_peak: float = deg_to_rad(26.0 if is_sprint else (24.0 if is_run else 17.0)) * sin(PI * clampf(su / 0.36, 0.0, 1.0))
		var pre_swing: float = deg_to_rad(32.0 if is_run else 24.0) * _smooth01((su - 0.70) / 0.30)
		var min_stance_flex: float = deg_to_rad(10.0 if is_run else 7.0)
		knee_rx = clampf(min_stance_flex + yield_peak + pre_swing, 0.10, 2.25)

		var arc: float = 2.0 * su - 1.0
		hip_rx = reach * arc - 0.44 * knee_rx

		# 3-phase ankle roll: heel-strike dorsiflexion -> flat -> push-off plantarflexion
		var heel_df: float = 0.22 * (1.0 - clampf(su / 0.22, 0.0, 1.0))
		var toe_pf: float = -0.44 * _smooth01((su - 0.66) / 0.34)
		ankle_rx = clampf(heel_df + toe_pf + 0.05 * sin(PI * su), -0.62, 0.48)
	else:
		# Swing phase: high knee drive (~56-96 deg) tapering to soft 12 deg landing flex
		var swu: float = clampf((u - duty) / maxf(0.05, 1.0 - duty), 0.0, 1.0)
		var pk: float = pow(swu, 0.78)
		var swing_peak: float = deg_to_rad(96.0 if is_sprint else (86.0 if is_run else 56.0)) * sin(PI * pk)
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


func _sanitize_vec3(v: Vector3) -> Vector3:
	return Vector3(
		v.x if is_finite(v.x) else 0.0,
		v.y if is_finite(v.y) else 0.0,
		v.z if is_finite(v.z) else 0.0
	)


func _sanitize_euler(bone_name: String, euler: Vector3) -> Vector3:
	var safe_euler: Vector3 = _sanitize_vec3(euler)
	# Hard anatomical guards: knees strictly >= 0.0 (forward bend), elbows strictly <= 0.0 (forward flex)
	if bone_name == "shin.L" or bone_name == "shin.R":
		safe_euler.x = clampf(safe_euler.x, 0.0, 2.30)
	elif bone_name == "forearm.L" or bone_name == "forearm.R":
		safe_euler.x = clampf(safe_euler.x, -2.35, 0.0)
	return safe_euler


func _set_bone_pose_offset(bone_name: String, delta: Vector3) -> void:
	if skeleton == null:
		return
	var idx: int = skeleton.find_bone(bone_name)
	if idx >= 0:
		var rest_pos: Vector3 = skeleton.get_bone_rest(idx).origin
		skeleton.set_bone_pose_position(idx, rest_pos + _sanitize_vec3(delta))


func _set_bone_euler(bone_name: String, euler: Vector3) -> void:
	if skeleton == null:
		return
	var safe_euler: Vector3 = _sanitize_euler(bone_name, euler)
	var idx: int = skeleton.find_bone(bone_name)
	if idx >= 0:
		bone_pose_eulers[bone_name] = safe_euler
		skeleton.set_bone_pose_rotation(idx, Quaternion.from_euler(safe_euler))


# ============================================================================
# WP-AC23: V2 20+5+2 Rig Extensions, Modular Anchors, Hair Coexistence,
# Per-Instance Palette Uniforms, Split-Skirt Articulation & 14 Combat Sets
# ============================================================================

func initialize_rig_v2(p_profile_id: String = "standard", options: Dictionary = {}) -> Dictionary:
	if not options.has("preserve_custom_scale"):
		_custom_scale_override.clear()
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

	sync_v7_seam_guards(active_race_id, active_stature_m)
	style_id = CANONICAL_STYLE_ID
	set_meta("canonical_character_style", CANONICAL_STYLE_ID)
	set_meta("canonical_face_style", CANONICAL_FACE_STYLE)
	set_meta("v7_single_standard", true)
	base_res["rig_version"] = rig_version
	base_res["style_id"] = CANONICAL_STYLE_ID
	base_res["canonical_v7"] = true
	base_res["legacy_fallback_active"] = false
	base_res["proportion_spec_version"] = proportion_spec_version
	base_res["stature_m"] = active_stature_m
	base_res["bone_count"] = skeleton.get_bone_count() if skeleton != null else 0
	base_res["has_facial_bones"] = has_bone_name("jaw") and has_bone_name("eyelid.L") and has_bone_name("brow.R")
	base_res["has_split_skirt_bones"] = has_bone_name("skirt_F") and has_bone_name("skirt_B")
	base_res["motion_v2_enabled"] = motion_v2_enabled
	base_res["combat_set_count"] = COMBAT_SETS_14.size() if motion_v2_enabled else 1
	return base_res


func is_canonical_v7() -> bool:
	return style_id == CANONICAL_STYLE_ID and proportion_spec_version == "v7_teardown_27b" and skeleton != null and skeleton.get_bone_count() >= 27


func get_v7_unification_status() -> Dictionary:
	var bc: int = skeleton.get_bone_count() if skeleton != null else 0
	var has_facial: bool = has_bone_name("jaw") and has_bone_name("eyelid.L") and has_bone_name("eyelid.R") and has_bone_name("brow.L") and has_bone_name("brow.R")
	var has_skirt: bool = has_bone_name("skirt_F") and has_bone_name("skirt_B")
	return {
		"canonical_v7": style_id == CANONICAL_STYLE_ID and proportion_spec_version == "v7_teardown_27b" and bc >= 27 and has_facial and has_skirt,
		"style_id": style_id,
		"face_style": CANONICAL_FACE_STYLE,
		"proportion_spec_version": proportion_spec_version,
		"bone_count": bc,
		"has_facial_bones": has_facial,
		"has_split_skirt_bones": has_skirt,
		"hair_coexistence_variants": HAIR_RENDER_VARIANTS.duplicate(),
		"legacy_fallback_active": false,
		"pivots_intact": verify_pivots_intact(),
	}


func initialize_rig_for_race(race_id: String, options: Dictionary = {}) -> Dictionary:
	var key: String = race_id.strip_edges()
	var spec: Dictionary = RACE_STATURE_PROFILES_17.get(key, RACE_STATURE_PROFILES_17["c2_rc_race_morningstar_human"]) as Dictionary
	active_race_id = key if RACE_STATURE_PROFILES_17.has(key) else "c2_rc_race_morningstar_human"
	var stature_m: float = clampf(float(options.get("stature_m", spec["stature_m"])), 0.90, 2.40)
	var h_scale: float = stature_m / V7_REFERENCE_STATURE_M
	_custom_scale_override = {
		"height": h_scale,
		"girth": float(options.get("girth", spec["girth"])),
		"shoulder": float(options.get("shoulder", spec["shoulder"])) * lerpf(1.0, h_scale, 0.45),
		"hip": float(options.get("hip", spec["hip"])) * lerpf(1.0, h_scale, 0.45),
	}
	var opts: Dictionary = options.duplicate(true)
	opts["preserve_custom_scale"] = true
	var res: Dictionary = initialize_rig_v2(str(spec.get("profile", "standard")), opts)
	res["race_id"] = active_race_id
	res["stature_m"] = active_stature_m
	return res


func sync_v7_seam_guards(race_id: String = "", stature_m: float = 0.0, body_profile: Dictionary = {}) -> Dictionary:
	if not race_id.strip_edges().is_empty():
		active_race_id = race_id.strip_edges()
	if stature_m > 0.5:
		active_stature_m = stature_m
	var pivots_ok: bool = verify_pivots_intact()
	var bone_count: int = skeleton.get_bone_count() if skeleton != null else 0
	var has_all_27: bool = bone_count >= 27 and has_bone_name("jaw") and has_bone_name("skirt_F") and has_bone_name("skirt_B")
	_v7_seam_state = {
		"ok": pivots_ok and bone_count >= 20,
		"proportion_spec_version": proportion_spec_version,
		"race_id": active_race_id,
		"stature_m": active_stature_m,
		"body_pitch_m": V7_BODY_PITCH_M,
		"hand_pitch_m": V7_HAND_PITCH_M,
		"head_pitch_m": V7_HEAD_OPTION3_PITCH_M,
		"bone_count": bone_count,
		"has_all_27_bones": has_all_27,
		"pivots_intact": pivots_ok,
		"socket_count": BASE_SOCKETS_9.size() + EXTENSION_ANCHORS_8.size(),
		"shoulder_permille": int(body_profile.get("shoulderPermille", 1000)),
		"hip_permille": int(body_profile.get("hipPermille", 1000)),
	}
	return _v7_seam_state.duplicate(true)


func get_v7_seam_status() -> Dictionary:
	if _v7_seam_state.is_empty():
		return sync_v7_seam_guards()
	var out: Dictionary = _v7_seam_state.duplicate(true)
	out["pivots_intact"] = verify_pivots_intact()
	out["ok"] = bool(out["pivots_intact"]) and skeleton != null and skeleton.get_bone_count() >= 20
	return out


func get_v7_rig_metrics() -> Dictionary:
	var landmarks_y: Dictionary = {}
	if skeleton != null:
		for bn: String in ["root", "foot.L", "shin.L", "thigh.L", "pelvis", "spine", "chest", "shoulder.L", "upperArm.L", "neck", "head"]:
			var idx: int = skeleton.find_bone(bn)
			if idx >= 0:
				landmarks_y[bn] = skeleton.get_bone_global_rest(idx).origin.y
	return {
		"proportion_spec_version": proportion_spec_version,
		"race_id": active_race_id,
		"stature_m": active_stature_m,
		"body_pitch_m": V7_BODY_PITCH_M,
		"hand_pitch_m": V7_HAND_PITCH_M,
		"head_pitch_m": V7_HEAD_OPTION3_PITCH_M,
		"bone_count": skeleton.get_bone_count() if skeleton != null else 0,
		"base_socket_count": BASE_SOCKETS_9.size(),
		"extension_anchor_count": EXTENSION_ANCHORS_8.size(),
		"combat_set_count": COMBAT_SETS_14.size(),
		"landmarks_y_m": landmarks_y,
		"pivots_intact": verify_pivots_intact(),
	}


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
	var sc: Dictionary = _get_active_scale_factors()
	var h: float = float(sc["height"])
	var head_idx: int = skeleton.find_bone("head")
	if head_idx < 0:
		return {"ok": false, "error": "missing_head_bone"}
	var head_y: float = float(V7_LANDMARK_RATIOS["head"]) * V7_REFERENCE_STATURE_M * h

	# Option-3 1.25cm head (16x20x17 skull): jaw/eyelid/brow aligned to skull eye & chin planes
	var facial_positions: Dictionary = {
		"jaw": Vector3(0.0, 0.04375 * h, 0.0375 * h) if _uses_relative_rest_pose else Vector3(0.0, head_y + 0.04375 * h, 0.0375 * h),
		"eyelid.L": Vector3(-0.050 * h, 0.125 * h, 0.0975 * h) if _uses_relative_rest_pose else Vector3(-0.050 * h, head_y + 0.125 * h, 0.0975 * h),
		"eyelid.R": Vector3(0.050 * h, 0.125 * h, 0.0975 * h) if _uses_relative_rest_pose else Vector3(0.050 * h, head_y + 0.125 * h, 0.0975 * h),
		"brow.L": Vector3(-0.050 * h, 0.15625 * h, 0.0975 * h) if _uses_relative_rest_pose else Vector3(-0.050 * h, head_y + 0.15625 * h, 0.0975 * h),
		"brow.R": Vector3(0.050 * h, 0.15625 * h, 0.0975 * h) if _uses_relative_rest_pose else Vector3(0.050 * h, head_y + 0.15625 * h, 0.0975 * h),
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
	var sc: Dictionary = _get_active_scale_factors()
	var h: float = float(sc["height"])
	var g: float = float(sc["girth"])
	var pelvis_idx: int = skeleton.find_bone("pelvis")
	if pelvis_idx < 0:
		return {"ok": false, "error": "missing_pelvis_bone"}
	var pelvis_y: float = float(V7_LANDMARK_RATIOS["pelvis"]) * V7_REFERENCE_STATURE_M * h

	var skirt_positions: Dictionary = {
		"skirt_F": Vector3(0.0, -0.047 * h, 0.09375 * g) if _uses_relative_rest_pose else Vector3(0.0, pelvis_y - 0.047 * h, 0.09375 * g),
		"skirt_B": Vector3(0.0, -0.047 * h, -0.09375 * g) if _uses_relative_rest_pose else Vector3(0.0, pelvis_y - 0.047 * h, -0.09375 * g),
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
	elif norm_variant == "hair.under_hood" and not _hair_variant_nodes.has("hair.under_hood"):
		if _hair_variant_nodes.has("hair.under_hat"):
			target_variant_key = "hair.under_hat"
		elif _hair_variant_nodes.has("hair.under_helmet"):
			target_variant_key = "hair.under_helmet"
	if not _hair_variant_nodes.has(target_variant_key) and _hair_variant_nodes.has("hair.default"):
		target_variant_key = "hair.default"

	for vkey_raw: Variant in _hair_variant_nodes.keys():
		var vkey: String = str(vkey_raw)
		var vnode: Variant = _hair_variant_nodes[vkey_raw]
		if is_instance_valid(vnode) and vnode is Node3D:
			(vnode as Node3D).visible = (vkey == target_variant_key)

	for rkey_raw: Variant in _hair_region_nodes.keys():
		var rkey: String = str(rkey_raw)
		var rnode: Variant = _hair_region_nodes[rkey_raw]
		if is_instance_valid(rnode) and rnode is Node3D:
			var hide_this: bool = (not active_headwear_item_id.is_empty()) and active_hair_hidden_regions.has(rkey)
			(rnode as Node3D).visible = not hide_this

	return get_hair_coexistence_state()


func get_hair_coexistence_state() -> Dictionary:
	var vis_map: Dictionary = {}
	for vkey_raw: Variant in _hair_variant_nodes.keys():
		var vnode: Variant = _hair_variant_nodes[vkey_raw]
		if is_instance_valid(vnode) and vnode is Node3D:
			vis_map[str(vkey_raw)] = (vnode as Node3D).visible
	var reg_vis: Dictionary = {}
	for rkey_raw: Variant in _hair_region_nodes.keys():
		var rnode: Variant = _hair_region_nodes[rkey_raw]
		if is_instance_valid(rnode) and rnode is Node3D:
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
	var crouch_flare: float = -0.18 if act in ["crouch", "crouch_walk", "mount_ride", "harvest_gather", "inspect_clue", "pick_lock", "open_chest"] else (-0.28 if act in ["sit_chair", "sit_ground", "eat_seated", "sleep_bed", "knockdown"] else -0.05)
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
		for iteration in 24:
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

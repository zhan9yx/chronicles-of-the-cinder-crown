class_name PlayerController
extends CharacterBody3D

## Playable character controller with AAA instant-feel responsiveness:
## - Zero-lag 0.14s input buffering (Jump, Roll/Dodge, Primary Attack/Cast, Interact)
## - Crisp 0.12s coyote time on terrace ledges/stairways
## - Instant ground acceleration impulse, snappy deceleration (zero ice-skating),
##   responsive air steering, automatic 0.55m stair step-up helper, and dodge-cancel
##   out of attack recovery frames
## - 0.045s tactile impact hitstop, directional camera micro-shake, dynamic FOV kick
##   (sprint/dodge/heavy hit), SpringArm3D wall collision, and soft combat target lock-on
## - M3-08 dual-mode combat: weapon-class intents (slash / thrust / heavy smash, bow draw /
##   release, crossbow reload / fire, shield block / parry / bash, staff spellcast, dodge)
##   with stamina pacing and buffering, soft lock-on target cycling, and a RealTime <->
##   TacticalTurns toggle that drives a bound SeedCombatEcologyLoop and the tactical camera.
## - Preserves 100% of M1/M2/310A public signals, enums, properties, and methods.

signal combat_mode_toggled(is_turn_based: bool)
signal interact_requested()
signal skill_cast_requested(slot_index: int, skill_name: String)
signal camera_distance_changed(preset_name: String, arm_length: float)
signal perspective_changed(is_first_person: bool, preset_name: String, fov_deg: float)
signal viewmodel_changed(slot_index: int, item_id: String, item_name_zh: String)
signal player_status_changed(hp: float, max_hp: float, stamina: float, max_stamina: float)
signal locomotion_state_changed(prev_state: int, next_state: int)
signal attack_rejected(reason: String, details: Dictionary)
signal buffered_attack_executed()
signal buffered_interact_executed()
signal dodge_cancelled_attack()
signal lock_on_target_changed(locked: bool, target_id: String, target_pos: Vector3)
signal equipment_instance_changed(hand_slot: String, instance_id: String, item_id: String, hand_pose: String)
signal motion_v2_combat_hint(hint: Dictionary)
signal catalog_weapon_changed(asset_id: String)
signal catalog_action_played(action: String, amount: float)
signal combat_intent_issued(intent: Dictionary)
signal combat_clock_changed(clock: String, report: Dictionary)
signal mount_state_changed(mounted: bool, mount_id: String, saddle_id: String)
signal mount_saddle_changed(mount_id: String, prev_saddle_id: String, next_saddle_id: String)
signal mount_gait_changed(prev_gait: int, next_gait: int, speed_mps: float)

enum LocomotionState {
	GROUNDED = 0,
	SLOPE = 1,
	STEP_UP = 2,
	CLIMBING = 3,
	SWIMMING = 4,
	DIVING = 5,
	ROLLING = 6,
	AIRBORNE = 7,
	MOUNTED = 8,
}

enum MountGait {
	IDLE = 0,
	WALK = 1,
	TROT = 2,
	GALLOP = 3,
	AIRBORNE = 4,
}

@export var walk_speed: float = 5.6
@export var sprint_speed: float = 8.8
@export var jump_velocity: float = 6.2
@export var gravity_accel: float = 17.5
@export var mouse_sensitivity: float = 0.0026
@export var min_pitch_deg: float = -78.0
@export var max_pitch_deg: float = 72.0

@export var capsule_radius: float = 0.34
@export var standing_capsule_height: float = 1.76
@export var crouch_roll_capsule_height: float = 1.05
@export var max_slope_angle_deg: float = 45.0
@export var max_step_height: float = 0.55
@export var climb_speed: float = 3.1
@export var swim_speed: float = 3.6
@export var dive_speed: float = 2.8
@export var roll_speed: float = 9.8
@export var roll_duration_sec: float = 0.38
@export var roll_invuln_sec: float = 0.28
@export var roll_stamina_cost: float = 15.0
@export var max_breath_sec: float = 25.0

# Track B3 + WP-V02-D First-Person POV & instant-feel tuning
@export var input_buffer_window_sec: float = 0.14
@export var coyote_time_sec: float = 0.12
@export var default_hit_stop_sec: float = 0.045
@export var ground_stop_decel: float = 140.0
@export var air_steer_accel: float = 34.0
@export var first_person_eye_height: float = 1.62
@export var first_person_fov: float = 72.0
@export var base_camera_fov: float = 72.0
@export var sprint_fov_bonus: float = 5.5
@export var walk_bob_frequency: float = 9.2
@export var walk_bob_amplitude_y: float = 0.032
@export var walk_bob_amplitude_x: float = 0.014
@export var soft_lock_max_distance: float = 28.0
## Engage the tactical overhead camera on TacticalTurns even without a bound combat loop.
@export var auto_tactical_camera: bool = false

const FP_GRIP_PROFILES_PATH: String = "res://data/fp_grip_profiles.json"
const FpGrip := preload("res://scripts/seed_fp_grip.gd")
const FpArmory := preload("res://scripts/seed_fp_armory.gd")
const Armory := preload("res://scripts/seed_armory.gd")
const MountSaddleRuntime := preload("res://scripts/seed_mount_saddle_runtime.gd")
const DEFAULT_CATALOG_SHIELD_ID := "c9_wpn_holycrest_gilt_towershield"

const FP_HAND_POSES_8: Array[String] = [
	"weapon_grip",
	"bucket_carry",
	"staff_channel",
	"pickaxe_grip",
	"lantern_hold",
	"bow_draw",
	"item_hold",
	"open_idle",
]

const FP_GLOVE_TIERS_3: Array[String] = [
	"none",
	"half_finger",
	"full_leather",
]

# Motion v2 canonical 14 combat sets aligned with data/motion_library/v2/combat_sets.json
const MOTION_V2_COMBAT_SETS: Dictionary = {
	"unarmed": {
		"set_id": "unarmed",
		"weapon_class": "unarmed",
		"grip": "unarmed",
		"delivery": "physical",
		"fp_hand_pose": "open_idle",
		"default_technique": "jab",
		"techniques": ["jab", "hook", "roundhouse", "palm_strike"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["unarmed", "none", "caestus", "knuckle", "fist", "empty"],
	},
	"1h_sword": {
		"set_id": "1h_sword",
		"weapon_class": "sword",
		"grip": "one_hand",
		"delivery": "physical",
		"fp_hand_pose": "weapon_grip",
		"default_technique": "slash_horizontal",
		"techniques": ["slash_horizontal", "thrust", "backhand_slash", "recovery"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["sword", "1h_sword", "shortsword", "longsword_1h", "longsword", "scimitar", "rapier", "sabre", "katana_1h"],
	},
	"sword_shield": {
		"set_id": "sword_shield",
		"weapon_class": "shield",
		"grip": "one_hand",
		"delivery": "physical",
		"fp_hand_pose": "weapon_grip",
		"default_technique": "counter_slash",
		"techniques": ["shield_bash", "raised_guard", "counter_slash", "parry"],
		"requires_offhand_shield": true,
		"accepted_weapon_classes": ["shield", "sword_shield", "buckler", "kite_shield", "tower_shield", "round_shield"],
	},
	"2h_greatsword": {
		"set_id": "2h_greatsword",
		"weapon_class": "greatsword",
		"grip": "two_hand",
		"delivery": "physical",
		"fp_hand_pose": "weapon_grip",
		"default_technique": "2h_cleave",
		"techniques": ["2h_cleave", "overhead_cleave", "charged_sweep", "side_cleave"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["greatsword", "greatsword_or_axe", "2h_sword", "greataxe", "battleaxe", "claymore", "zweihander"],
	},
	"2h_hammer": {
		"set_id": "2h_hammer",
		"weapon_class": "hammer",
		"grip": "two_hand",
		"delivery": "physical",
		"fp_hand_pose": "pickaxe_grip",
		"default_technique": "overhead_smash",
		"techniques": ["overhead_smash", "ground_impact_smash", "charged_smash"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["hammer", "warhammer", "maul", "mace", "greatclub", "pickaxe", "2h_hammer"],
	},
	"polearm_spear": {
		"set_id": "polearm_spear",
		"weapon_class": "spear",
		"grip": "two_hand",
		"delivery": "physical",
		"fp_hand_pose": "weapon_grip",
		"default_technique": "braced_forward_thrust",
		"techniques": ["braced_forward_thrust", "thrust", "brace", "sweep"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["spear", "polearm", "halberd", "lance", "pike", "glaive", "trident"],
	},
	"1h_axe": {
		"set_id": "1h_axe",
		"weapon_class": "axe_1h",
		"grip": "one_hand",
		"delivery": "physical",
		"fp_hand_pose": "weapon_grip",
		"default_technique": "heavy_downward_chop",
		"techniques": ["heavy_downward_chop", "side_cleave", "club_bash"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["axe_1h", "1h_axe", "axe", "handaxe", "hatchet", "club", "1h_club", "cudgel", "mace_1h", "flail"],
	},
	"dagger_dual": {
		"set_id": "dagger_dual",
		"weapon_class": "dagger",
		"grip": "dual",
		"delivery": "physical",
		"fp_hand_pose": "weapon_grip",
		"default_technique": "dual_flurry",
		"techniques": ["dual_flurry", "alternating_slash", "double_stab", "cross_flurry"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["dagger", "dagger_dual", "knife", "dirk", "stiletto", "short_blade", "kukri"],
	},
	"bow_ranged": {
		"set_id": "bow_ranged",
		"weapon_class": "bow",
		"grip": "bow",
		"delivery": "physical",
		"fp_hand_pose": "bow_draw",
		"default_technique": "bow_draw",
		"techniques": ["bow_draw", "draw_anchor_aim_release", "aim_hold", "charged_arrow"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["bow", "shortbow", "longbow", "recurve_bow", "crossbow", "bow_ranged"],
	},
	"magic_staff": {
		"set_id": "magic_staff",
		"weapon_class": "staff",
		"grip": "two_hand",
		"delivery": "magic",
		"fp_hand_pose": "staff_channel",
		"default_technique": "magic_staff_channel",
		"techniques": ["magic_staff_channel", "point_bolt", "channel_beam", "aoe_raise"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["staff", "magic_staff", "water_staff", "fire_staff", "arcane_staff", "frost_staff"],
	},
	"staff_melee": {
		"set_id": "staff_melee",
		"weapon_class": "staff",
		"grip": "two_hand",
		"delivery": "physical",
		"fp_hand_pose": "staff_channel",
		"default_technique": "staff_bonk",
		"techniques": ["staff_bonk", "quarterstaff_sweep", "staff_parry"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["quarterstaff", "bo_staff", "staff_melee"],
	},
	"magic_wand": {
		"set_id": "magic_wand",
		"weapon_class": "wand",
		"grip": "one_hand",
		"delivery": "magic",
		"fp_hand_pose": "staff_channel",
		"default_technique": "magic_wand_flick",
		"techniques": ["magic_wand_flick", "wrist_sigil_cast", "flick_bolt", "snap_ward"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["wand", "magic_wand", "rod", "scepter", "baton"],
	},
	"magic_hands": {
		"set_id": "magic_hands",
		"weapon_class": "unarmed",
		"grip": "unarmed",
		"delivery": "magic",
		"fp_hand_pose": "open_idle",
		"default_technique": "magic_hands_chant",
		"techniques": ["magic_hands_chant", "dual_palm_gather", "single_palm_channel", "burst_release"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["magic_hands", "tome", "focus_orb"],
	},
	"hybrid_spellsword": {
		"set_id": "hybrid_spellsword",
		"weapon_class": "sword",
		"grip": "one_hand",
		"delivery": "hybrid",
		"fp_hand_pose": "weapon_grip",
		"default_technique": "spellsword_slash_bolt",
		"techniques": ["spellsword_slash_bolt", "enchanted_slash", "offhand_spell_weave", "sword_tip_release"],
		"requires_offhand_shield": false,
		"accepted_weapon_classes": ["spellsword", "runeblade", "hybrid_spellsword"],
	},
}

const TACTICAL_CAMERA_PRESET_INDEX: int = 3

## Weapon combat intents shared with SeedCombatEcologyLoop.PLAYER_INTENT_BRIDGE and
## CombatFeedback.WEAPON_INTENT_CUES. `motion` feeds the Motion v2 hint, `catalog` the
## first-person catalog weapon action.
const COMBAT_INTENT_SPECS: Dictionary = {
	"melee_slash": {"stamina": 10.0, "recovery_s": 0.22, "hitstop_s": 0.045, "shake": 0.22, "motion": "swing", "catalog": "light"},
	"melee_thrust": {"stamina": 9.0, "recovery_s": 0.20, "hitstop_s": 0.040, "shake": 0.16, "motion": "thrust", "catalog": "thrust"},
	"melee_heavy_smash": {"stamina": 22.0, "recovery_s": 0.42, "hitstop_s": 0.085, "shake": 0.48, "motion": "heavy", "catalog": "heavy"},
	"bow_draw": {"stamina": 4.0, "recovery_s": 0.0, "hitstop_s": 0.0, "shake": 0.0, "motion": "bow_draw", "catalog": "draw"},
	"bow_release": {"stamina": 6.0, "recovery_s": 0.18, "hitstop_s": 0.036, "shake": 0.10, "motion": "release", "catalog": "release"},
	"crossbow_reload": {"stamina": 0.0, "recovery_s": 0.60, "hitstop_s": 0.0, "shake": 0.0, "motion": "aim_hold", "catalog": "reload"},
	"crossbow_fire": {"stamina": 4.0, "recovery_s": 0.25, "hitstop_s": 0.042, "shake": 0.20, "motion": "release", "catalog": "fire"},
	"shield_block": {"stamina": 0.0, "recovery_s": 0.0, "hitstop_s": 0.050, "shake": 0.26, "motion": "raised_guard", "catalog": "guard"},
	"shield_parry": {"stamina": 8.0, "recovery_s": 0.18, "hitstop_s": 0.070, "shake": 0.34, "motion": "parry", "catalog": "parry"},
	"shield_bash": {"stamina": 14.0, "recovery_s": 0.30, "hitstop_s": 0.060, "shake": 0.30, "motion": "shield_bash", "catalog": "bash"},
	"staff_spellcast": {"stamina": 0.0, "recovery_s": 0.30, "hitstop_s": 0.038, "shake": 0.18, "motion": "cast", "catalog": "cast"},
	"dodge_roll": {"stamina": 0.0, "recovery_s": 0.0, "hitstop_s": 0.0, "shake": 0.10, "motion": "dodge", "catalog": ""},
}

const PLAYER_MOVEMENT_ACTIONS: Array[String] = [
	"idle",
	"walk",
	"jog",
	"run",
	"sprint",
	"crouch",
	"crouch_walk",
	"jump",
	"fall",
	"land",
	"climb",
	"swim",
	"dodge",
	"backstep",
]

const PLAYER_COMBAT_ACTIONS: Array[String] = [
	"weapon_draw",
	"weapon_sheathe",
	"combo_slash_1",
	"combo_slash_2",
	"combo_slash_3",
	"heavy_cleave",
	"shield_block",
	"parry",
	"bow_draw",
	"bow_release",
	"cast_channel",
	"dual_flurry",
	"potion_drink",
	"hit_react",
	"stagger",
	"knockdown",
	"get_up",
]

const PLAYER_INTERACTION_ACTIONS: Array[String] = [
	"open_chest",
	"pour_bucket",
	"pull_lever",
	"sit_chair",
	"eat_seated",
	"drink_mug",
	"smith_hammer",
	"cook_stir",
	"chop_wood",
	"mine_pickaxe",
	"fish_cast",
	"harvest_gather",
	"inspect_clue",
	"pick_lock",
]

const PLAYER_EMOTE_ACTIONS: Array[String] = [
	"wave_greet",
	"bow_courtesy",
	"salute_guard",
	"cheer_celebrate",
	"sit_ground",
	"play_lute",
	"warm_hands_fire",
]

const PLAYER_UPPER_OVERLAY_SAFE_ACTIONS: Array[String] = [
	"potion_drink",
	"drink_mug",
	"wave_greet",
	"salute_guard",
	"cheer_celebrate",
	"point_direction",
	"beckon_follow",
	"nod_agree",
	"shake_head",
	"shrug",
	"talk_gesture",
	"talk_emphatic",
	"shield_block",
	"guard",
]

const PLAYER_ACTION_DURATIONS_S: Dictionary = {
	"weapon_draw": 0.45,
	"weapon_sheathe": 0.45,
	"combo_slash_1": 0.42,
	"combo_slash_2": 0.42,
	"combo_slash_3": 0.56,
	"heavy_cleave": 0.68,
	"shield_block": 0.45,
	"parry": 0.36,
	"bow_draw": 0.65,
	"bow_release": 0.35,
	"cast_channel": 0.72,
	"dual_flurry": 0.52,
	"potion_drink": 1.10,
	"hit_react": 0.28,
	"hit_flinch": 0.24,
	"stagger": 0.62,
	"knockdown": 0.95,
	"get_up": 0.85,
	"open_chest": 0.90,
	"pour_bucket": 1.05,
	"pull_lever": 0.75,
	"wave_greet": 1.40,
	"bow_courtesy": 1.50,
	"salute_guard": 1.25,
	"cheer_celebrate": 1.60,
}

const VIEWMODEL_SLOT_ITEMS: Dictionary = {
	0: {"id": "empty", "name_zh": "空手"},
	1: {"id": "sword", "name_zh": "晨曦长剑"},
	2: {"id": "bucket", "name_zh": "橡木水桶"},
	3: {"id": "water_staff", "name_zh": "涌泉水法杖"},
	4: {"id": "fire_staff", "name_zh": "烬焰火法杖"},
	5: {"id": "pickaxe", "name_zh": "精铁矿镐"},
	6: {"id": "ration", "name_zh": "热麦饼干粮"},
	7: {"id": "lantern", "name_zh": "烬火提灯"},
	8: {"id": "map", "name_zh": "王城舆图"},
	9: {"id": "bow", "name_zh": "灰帆长弓"},
}

@onready var spring_arm: SpringArm3D = get_node_or_null("SpringArm3D") as SpringArm3D
@onready var camera: Camera3D = get_node_or_null("SpringArm3D/Camera3D") as Camera3D
@onready var interaction_ray: InteractionRay = _find_interaction_ray()

var _yaw_rad: float = 0.0
var _pitch_rad: float = deg_to_rad(-6.0)
var _mouse_captured: bool = false
var _is_headless: bool = false

var _arm_presets: Array[Dictionary] = [
	{"name": "第一人称", "id": "first_person", "length": 0.0, "height": 1.62, "fov": 72.0, "mode": 0},
	{"name": "越肩", "id": "over_shoulder", "length": 2.6, "height": 1.65, "fov": 64.0, "mode": 1},
	{"name": "标准", "id": "third_person", "length": 4.5, "height": 1.85, "fov": 60.0, "mode": 1},
	{"name": "战术", "id": "tactical", "length": 7.2, "height": 2.35, "fov": 56.0, "mode": 2},
]
var _arm_preset_index: int = 0
var _last_third_person_preset_index: int = 2

var _is_turn_based: bool = false
var _hp: float = 100.0
var _max_hp: float = 100.0
var _stamina: float = 100.0
var _max_stamina: float = 100.0
var _breath_sec: float = 25.0

var _skills: Array[Dictionary] = [
	{"slot": 1, "name": "烬焰斩", "cost": 18.0, "cooldown": 2.0, "remaining": 0.0},
	{"slot": 2, "name": "灰盾格挡", "cost": 14.0, "cooldown": 3.5, "remaining": 0.0},
	{"slot": 3, "name": "余烬疾步", "cost": 22.0, "cooldown": 4.0, "remaining": 0.0},
]

var _avatar_root: Node3D = null
var _avatar_flash_timer: float = 0.0
var _avatar_body_mat: StandardMaterial3D = null
var _avatar_eye_height_scale: float = 1.0

var _locomotion_state: int = LocomotionState.GROUNDED
var _active_capsule_height: float = 1.76
var _roll_timer: float = 0.0
var _invuln_timer: float = 0.0
var _roll_dir: Vector3 = Vector3.ZERO
var _hit_stop_timer: float = 0.0
var _visual_hitstop_timer: float = 0.0
var _climb_wall_normal: Vector3 = Vector3.ZERO
var _ui_focused: bool = false
var _sim_clock_sec: float = 0.0

# Track B3 instant-feel state
var _input_buffers: Dictionary = {}
var _coyote_timer: float = 0.0
var _was_on_floor: bool = false
var _attack_recovery_timer: float = 0.0
var _dodge_cancel_count: int = 0
var _step_up_count: int = 0
var _camera_step_offset_y: float = 0.0

# Tactile camera juice state (micro-shake, dynamic FOV, walk bob, spring-arm wall collision)
var _shake_intensity: float = 0.0
var _shake_dir: Vector2 = Vector2.ZERO
var _shake_phase: float = 0.0
var _fov_kick_deg: float = 0.0
var _current_fov_deg: float = 72.0
var _spring_arm_collision_ready: bool = false
var _walk_bob_phase: float = 0.0
var _walk_bob_offset_y: float = 0.0
var _walk_bob_offset_x: float = 0.0
var _bow_draw_fov_offset: float = 0.0
var _bow_tremor_strength: float = 0.0
var _bow_tremor_phase: float = 0.0
var _combat_recoil_offset: Vector3 = Vector3.ZERO

# First-Person Real-Asset Held Viewmodel Rig state (V03-JO + V06-FP-HANDS-FULL-POSES)
var _fp_viewmodel_root: Node3D = null
var _fp_viewmodel_rig: Node3D = null
var _fp_hands_root: Node3D = null
var _fp_hands_bones: Dictionary = {}
var _fp_pose_nodes: Dictionary = {} # pose_key -> Node3D
var _fp_pose_bones: Dictionary = {} # pose_key -> Dictionary(bone_name -> Node3D)
var _fp_pose_meta: Dictionary = {}
var _fp_active_pose_node: Node3D = null
var _fp_active_pose_is_baked: bool = false
var _fp_modular_layers: Dictionary = {} # layer_key -> Array[MeshInstance3D]
var _fp_hands_is_v2_modular: bool = false
var _fp_glove_style: String = "none" # "none" | "half_finger" | "full_leather"
var _fp_hands_source: String = ""
var _fp_hands_asset_id: String = "fp_first_person_arms_hands"
var _fp_hands_glb_path: String = ""
var _fp_hands_mount_offset: Vector3 = Vector3.ZERO
var _fp_right_grip_anchor: Node3D = null
var _fp_left_grip_anchor: Node3D = null
var _fp_viewmodel_nodes: Dictionary = {}
var _fp_slot_resolved_assets: Dictionary = {}
var _fp_grip_binding: Dictionary = {}
var _fp_focal_lights: Dictionary = {}
var _fp_focal_orbs: Dictionary = {}
var _fp_grip_profiles: Dictionary = {}
var _fp_hydrator: SeedAssetHydrator = null
var _fp_armory: FpArmory
var _fp_bucket_water_mesh: MeshInstance3D = null
var _fp_bucket_water_mat: StandardMaterial3D = null
var _fp_bucket_water_bottom_y: float = 0.036
var _fp_bucket_water_top_y: float = 0.162
var _fp_bucket_water_bottom_r: float = 0.070
var _fp_bucket_water_top_r: float = 0.077
var _fp_active_slot: int = 1
var _fp_active_item_id: String = "sword"
var _fp_active_item_name_zh: String = "晨曦长剑"
var _fp_active_hand_pose: String = "weapon_grip"
var _fp_mainhand_instance_id: String = ""
var _fp_mainhand_weapon_class: String = "sword"
var _fp_offhand_item_id: String = ""
var _fp_offhand_instance_id: String = ""
var _fp_offhand_weapon_class: String = ""
var _last_motion_v2_combat_hint: Dictionary = {}
var _fp_bucket_liters: float = 0.0
var _fp_bucket_max_liters: float = 28.0
var _fp_action_kind: String = ""
var _fp_action_timer: float = 0.0
var _fp_action_duration: float = 0.24
var _fp_action_elapsed: float = 0.0
var _fp_action_phase: String = "idle"
var _fp_action_timeline: Dictionary = {}
var _fp_action_kick_pos: Vector3 = Vector3.ZERO
var _fp_action_kick_rot: Vector3 = Vector3.ZERO
var _fp_look_sway: Vector2 = Vector2.ZERO
var _fp_rest_pos: Vector3 = Vector3.ZERO
var _fp_idle_breath_phase: float = 0.0
var _fp_is_sprinting: bool = false
var _fp_sprint_blend: float = 0.0
var _fp_viewmodel_bob_enabled: bool = true

# Soft combat target lock-on state
var _lock_target_id: String = ""
var _lock_target_node: Node3D = null
var _lock_target_pos: Vector3 = Vector3.ZERO

var _player_input: Node = null
var _combat_camera: Node = null

# M3-08 dual-mode combat state
var _combat_loop: Node = null
var _combat_feedback: Node = null
var _tactical_cam_restore: Dictionary = {}
var _combat_intent_seq: int = 0
var _buffered_combat_action: String = ""
var _buffered_combat_target: String = ""
var _crossbow_loaded: bool = false
var _last_combat_intent: Dictionary = {}

# Player humanoid action state machine (movement, combat combos, interactions, emotes, upper overlay)
var _player_action_name: String = "idle"
var _player_action_timer: float = 0.0
var _player_action_duration: float = 0.0
var _player_upper_action: String = ""
var _player_upper_weight: float = 0.0
var _player_upper_timer: float = 0.0
var _player_combo_step: int = 0
var _player_combo_reset_timer: float = 0.0
var _player_is_crouching: bool = false
var _player_land_timer: float = 0.0
var _player_was_airborne: bool = false
var _player_action_elapsed: float = 0.0
var _player_is_backstepping: bool = false
var _player_blend_s: float = 0.18

# Live Decoupled Mount & Saddle Runtime State (SeedMountSaddleRuntime)
var _mount_saddle_runtime: MountSaddleRuntime = null
var _mounted_node: Node3D = null
var _mounted_id: String = ""
var _mounted_class: String = ""
var _mounted_saddle_id: String = ""
var _mounted_socket_override: Dictionary = {}
var _mounted_profile: Dictionary = {}
var _mounted_gait: int = MountGait.IDLE
var _mounted_speed_mps: float = 0.0
var _mounted_heading_yaw: float = 0.0
var _mounted_node_scale: Vector3 = Vector3.ONE
var _mounted_slope_basis: Basis = Basis.IDENTITY
var _mounted_slope_pitch_rad: float = 0.0
var _mounted_slope_roll_rad: float = 0.0
var _mounted_slope_angle_deg: float = 0.0
var _mount_stamina: float = 100.0
var _max_mount_stamina: float = 100.0
var _mount_gallop_exhausted: bool = false
var _mount_walk_toggle: bool = false
var _mounted_camera_height_bonus: float = 0.0
var _mount_saved_avatar_transform: Transform3D = Transform3D.IDENTITY
var _mount_last_seat_world: Vector3 = Vector3.ZERO
var _mount_last_pelvis_world: Vector3 = Vector3.ZERO
var _mount_last_dorsal_world: Vector3 = Vector3.ZERO
var _mount_seat_alignment_error_m: float = 0.0
var _dismount_probe_shape: CapsuleShape3D = null


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	floor_max_angle = deg_to_rad(max_slope_angle_deg)
	floor_snap_length = 0.35
	_arm_presets[0]["height"] = first_person_eye_height
	_arm_presets[0]["fov"] = first_person_fov
	_ensure_avatar_visual()
	_ensure_310a_helpers()
	_configure_spring_arm_wall_collision()
	_ensure_fp_viewmodel_rig()
	_apply_camera_preset(_arm_preset_index, false)
	_apply_camera_angles()
	set_viewmodel_slot(_fp_active_slot)
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


func _exit_tree() -> void:
	_clear_mount_state_internal(false)
	_mount_saddle_runtime = null
	_dismount_probe_shape = null
	clear_lock_on_target()
	_input_buffers.clear()
	_combat_loop = null
	_combat_feedback = null
	_tactical_cam_restore.clear()
	_last_combat_intent.clear()
	_buffered_combat_action = ""
	_clear_fp_catalog_weapon()
	if _avatar_root != null and is_instance_valid(_avatar_root):
		if _avatar_root.child_entered_tree.is_connected(_on_avatar_child_entered):
			_avatar_root.child_entered_tree.disconnect(_on_avatar_child_entered)
	_fp_viewmodel_nodes.clear()
	_fp_slot_resolved_assets.clear()
	_fp_focal_lights.clear()
	_fp_focal_orbs.clear()
	_fp_hands_bones.clear()
	_fp_pose_nodes.clear()
	_fp_pose_bones.clear()
	_fp_pose_meta.clear()
	_fp_active_pose_node = null
	_fp_grip_binding.clear()
	_fp_modular_layers.clear()
	_fp_hands_is_v2_modular = false
	_fp_glove_style = "none"
	_fp_grip_profiles.clear()
	_fp_action_timeline.clear()
	_fp_mainhand_instance_id = ""
	_fp_mainhand_weapon_class = "sword"
	_fp_offhand_item_id = ""
	_fp_offhand_instance_id = ""
	_fp_offhand_weapon_class = ""
	_last_motion_v2_combat_hint.clear()
	if _fp_hydrator != null:
		_fp_hydrator.clear_cache()
		_fp_hydrator = null
	_fp_bucket_water_mesh = null
	_fp_bucket_water_mat = null
	_fp_hands_root = null
	_fp_right_grip_anchor = null
	_fp_left_grip_anchor = null
	_fp_viewmodel_rig = null
	_fp_viewmodel_root = null
	if not _is_headless and _mouse_captured:
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
		_mouse_captured = false


func _configure_spring_arm_wall_collision() -> void:
	if spring_arm == null:
		return
	if spring_arm.shape == null:
		var sphere := SphereShape3D.new()
		sphere.radius = 0.24
		spring_arm.shape = sphere
	spring_arm.margin = 0.18
	spring_arm.collision_mask = 1
	if get_rid().is_valid():
		spring_arm.add_excluded_object(get_rid())
	_spring_arm_collision_ready = true


func _ensure_310a_helpers() -> void:
	if _player_input == null:
		var existing_in: Node = get_node_or_null("PlayerInput")
		if existing_in != null:
			_player_input = existing_in
		else:
			var in_res: Resource = ResourceLoader.load("res://scripts/player_input.gd")
			if in_res is GDScript:
				var inst: Object = (in_res as GDScript).new()
				if inst is Node:
					_player_input = inst as Node
					_player_input.name = "PlayerInput"
					add_child(_player_input)

	if _combat_camera == null:
		var existing_cam: Node = get_node_or_null("CombatCamera")
		if existing_cam != null:
			_combat_camera = existing_cam
		else:
			var cam_res: Resource = ResourceLoader.load("res://scripts/combat_camera.gd")
			if cam_res is GDScript:
				var inst_cam: Object = (cam_res as GDScript).new()
				if inst_cam is Node:
					_combat_camera = inst_cam as Node
					_combat_camera.name = "CombatCamera"
					add_child(_combat_camera)


func bind_310a_components(input_node: Node, camera_node: Node) -> void:
	if input_node != null:
		_player_input = input_node
	if camera_node != null:
		_combat_camera = camera_node


func get_locomotion_state() -> int:
	return _locomotion_state


func get_active_capsule_height() -> float:
	return _active_capsule_height


func get_breath_sec() -> float:
	return _breath_sec


func set_avatar_eye_height_scale(scale_val: float) -> void:
	_avatar_eye_height_scale = clampf(scale_val, 0.72, 1.18)
	_apply_camera_preset(_arm_preset_index, false)


func set_ui_focused(focused: bool) -> void:
	_ui_focused = focused
	if focused:
		_input_buffers.clear()
	if interaction_ray != null and interaction_ray.has_method("set_ui_focused"):
		interaction_ray.call("set_ui_focused", focused)


func is_ui_focused() -> bool:
	return _ui_focused


## ============================================================================
## Track B3 Zero-Lag Input Buffer (0.14s) + Coyote Time (0.12s) + Recovery
## ============================================================================

func buffer_input_action(action_name: String, ttl_sec: float = -1.0) -> void:
	var key: String = action_name.strip_edges().to_lower()
	if key.is_empty():
		return
	var win: float = input_buffer_window_sec if ttl_sec <= 0.0 else maxf(0.01, ttl_sec)
	_input_buffers[key] = win
	if _player_input != null and _player_input.has_method("buffer_action"):
		_player_input.call("buffer_action", key, _sim_clock_sec, win)


func has_buffered_input(action_name: String) -> bool:
	var key: String = action_name.strip_edges().to_lower()
	return float(_input_buffers.get(key, 0.0)) > 0.0


func consume_buffered_input(action_name: String) -> bool:
	var key: String = action_name.strip_edges().to_lower()
	if float(_input_buffers.get(key, 0.0)) > 0.0:
		_input_buffers.erase(key)
		if _player_input != null and _player_input.has_method("consume_buffered_action"):
			_player_input.call("consume_buffered_action", key, _sim_clock_sec)
		return true
	return false


func get_input_buffer_state() -> Dictionary:
	return _input_buffers.duplicate(true)


func get_coyote_timer() -> float:
	return _coyote_timer


func can_coyote_jump() -> bool:
	return _coyote_timer > 0.0 and _stamina >= 8.0 and not _ui_focused


func start_attack_recovery(duration_sec: float = 0.22) -> void:
	_attack_recovery_timer = maxf(_attack_recovery_timer, clampf(duration_sec, 0.0, 0.8))
	if _fp_armory == null and is_first_person() and _fp_action_timer <= 0.02:
		var act: String = "swing"
		if _fp_active_item_id == "bucket":
			act = "scoop"
		elif _fp_active_item_id == "water_staff" or _fp_active_item_id == "fire_staff":
			act = "cast"
		elif _fp_active_item_id == "pickaxe":
			act = "mine"
		elif _fp_active_item_id == "ration":
			act = "eat"
		elif _fp_active_item_id == "lantern":
			act = "raise"
		elif _fp_active_item_id == "map":
			act = "inspect"
		trigger_viewmodel_action(act)


func is_in_attack_recovery() -> bool:
	return _attack_recovery_timer > 0.0


func get_attack_recovery_timer() -> float:
	return _attack_recovery_timer


## Deterministic step helper for coyote time + input buffering (used in live loop and headless E2E).
## `grounded_override`: -1 uses `is_on_floor()`, 1 forces grounded, 0 forces airborne.
func step_coyote_and_buffer(delta: float, grounded_override: int = -1) -> Dictionary:
	var dt: float = maxf(0.0, delta)
	_sim_clock_sec += dt

	# Decay all active input buffers
	var expired_keys: Array[String] = []
	for k_raw: Variant in _input_buffers.keys():
		var k: String = str(k_raw)
		var rem: float = float(_input_buffers[k]) - dt
		if rem <= 0.0:
			expired_keys.append(k)
		else:
			_input_buffers[k] = rem
	for ek: String in expired_keys:
		_input_buffers.erase(ek)

	if _attack_recovery_timer > 0.0:
		_attack_recovery_timer = maxf(0.0, _attack_recovery_timer - dt)

	var grounded: bool = is_on_floor() if grounded_override < 0 else (grounded_override == 1)
	if grounded:
		_coyote_timer = coyote_time_sec
		_was_on_floor = true
	else:
		_coyote_timer = maxf(0.0, _coyote_timer - dt)
		_was_on_floor = false

	var executed: Array[String] = []

	# 1. Buffered Dodge/Roll (highest priority: dodge-cancels attack recovery!)
	if has_buffered_input("roll") and _locomotion_state != LocomotionState.ROLLING and _stamina >= roll_stamina_cost and not _ui_focused:
		if consume_buffered_input("roll"):
			if trigger_roll(_get_forward_xz()):
				executed.append("roll")

	# 2. Buffered Jump (fires on first grounded OR coyote frame!)
	if has_buffered_input("jump") and (grounded or _coyote_timer > 0.0) and _stamina >= 8.0 and not _ui_focused:
		if consume_buffered_input("jump"):
			velocity.y = jump_velocity
			_stamina = maxf(0.0, _stamina - 8.0)
			_coyote_timer = 0.0
			_set_locomotion_state(LocomotionState.AIRBORNE)
			player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)
			executed.append("jump")

	# 3. Buffered Primary Attack (fires on first frame after attack recovery/hitstop!)
	if has_buffered_input("attack") and _attack_recovery_timer <= 0.0 and _hit_stop_timer <= 0.0 and _locomotion_state != LocomotionState.ROLLING and not _ui_focused:
		if consume_buffered_input("attack"):
			buffered_attack_executed.emit()
			executed.append("attack")

	# 4. Buffered Interact
	if has_buffered_input("interact") and _hit_stop_timer <= 0.0 and not _ui_focused:
		if consume_buffered_input("interact"):
			buffered_interact_executed.emit()
			executed.append("interact")

	# 5. Buffered weapon combat intent (fires on the first frame out of recovery / hit-stop / roll)
	if not _buffered_combat_action.is_empty() and has_buffered_input("combat_action") and _attack_recovery_timer <= 0.0 and _hit_stop_timer <= 0.0 and _locomotion_state != LocomotionState.ROLLING and not _ui_focused:
		if consume_buffered_input("combat_action"):
			var queued_action: String = _buffered_combat_action
			var queued_target: String = _buffered_combat_target
			_buffered_combat_action = ""
			_buffered_combat_target = ""
			if bool(request_combat_action(queued_action, queued_target).get("ok", false)):
				executed.append("combat_action")
	elif not _buffered_combat_action.is_empty() and not has_buffered_input("combat_action"):
		_buffered_combat_action = ""
		_buffered_combat_target = ""

	return {
		"grounded": grounded,
		"coyote_timer": _coyote_timer,
		"attack_recovery_timer": _attack_recovery_timer,
		"executed": executed,
		"buffers": _input_buffers.duplicate(true),
	}


## ============================================================================
## Tactile Camera Juice (Hitstop, Micro-Shake, Dynamic FOV, Soft Lock-On)
## ============================================================================

func trigger_impact_hitstop(
	duration_sec: float = -1.0,
	shake_strength: float = 0.22,
	fov_kick_deg: float = 3.6,
	impact_dir: Vector3 = Vector3.ZERO
) -> void:
	var dur: float = default_hit_stop_sec if duration_sec <= 0.0 else clampf(duration_sec, 0.01, 0.12)
	_visual_hitstop_timer = maxf(_visual_hitstop_timer, dur)
	# Keep real-time tiny hitstop non-blocking in headless mode while still exposing active state
	_hit_stop_timer = maxf(_hit_stop_timer, dur)
	add_camera_shake(shake_strength, impact_dir)
	add_fov_kick(fov_kick_deg)
	_trigger_avatar_flash()


func add_camera_shake(intensity: float, world_dir: Vector3 = Vector3.ZERO) -> void:
	_shake_intensity = maxf(_shake_intensity, clampf(intensity, 0.0, 1.0))
	if world_dir.length_squared() > 1e-4:
		var local_d: Vector3 = Basis(Vector3.UP, -_yaw_rad) * world_dir.normalized()
		_shake_dir = Vector2(local_d.x, local_d.y).normalized()
	else:
		_shake_dir = Vector2(0.8, 0.6).normalized()


func add_fov_kick(delta_fov: float) -> void:
	_fov_kick_deg = clampf(_fov_kick_deg + delta_fov, -6.0, 14.0)


func set_bow_draw_feel(draw_fraction_01: float, full_draw_hold_s: float = 0.0) -> void:
	var f: float = clampf(draw_fraction_01, 0.0, 1.0)
	_bow_draw_fov_offset = lerpf(0.0, -6.0, f)
	if f >= 0.92:
		_bow_tremor_strength = clampf((f - 0.92) / 0.08 * 0.55 + clampf(full_draw_hold_s * 0.25, 0.0, 0.45), 0.0, 1.0)
	else:
		_bow_tremor_strength = 0.0
	if _combat_camera != null and _combat_camera.has_method("set_draw_zoom"):
		_combat_camera.call("set_draw_zoom", f, -6.0, _bow_tremor_strength)


func apply_combat_recoil_offset(recoil_world: Vector3) -> void:
	if recoil_world.length_squared() <= 1e-8:
		_combat_recoil_offset = Vector3.ZERO
		return
	var local_r: Vector3 = Basis(Vector3.UP, -_yaw_rad) * recoil_world
	_combat_recoil_offset = Vector3(
		clampf(local_r.x * 0.025, -0.04, 0.04),
		clampf(local_r.y * 0.020, -0.03, 0.03),
		clampf(local_r.z * 0.045, -0.06, 0.06)
	)
	if _combat_camera != null and _combat_camera.has_method("apply_recoil_impulse"):
		_combat_camera.call("apply_recoil_impulse", recoil_world)


func get_bow_draw_feel_state() -> Dictionary:
	return {
		"fov_offset_deg": _bow_draw_fov_offset,
		"tremor_strength": _bow_tremor_strength,
		"recoil_offset": _combat_recoil_offset,
	}


func set_lock_on_target(target_id: String, target_node: Node3D) -> bool:
	if target_id.strip_edges().is_empty() or target_node == null or not is_instance_valid(target_node):
		clear_lock_on_target()
		return false
	var tpos: Vector3 = target_node.global_position + Vector3(0.0, 0.9, 0.0)
	if global_position.distance_to(tpos) > soft_lock_max_distance:
		return false
	_lock_target_id = target_id
	_lock_target_node = target_node
	_lock_target_pos = tpos
	if _combat_camera != null and _combat_camera.has_method("acquire_lock"):
		_combat_camera.call("acquire_lock", target_id, tpos, global_position, true)
	lock_on_target_changed.emit(true, _lock_target_id, _lock_target_pos)
	return true


func clear_lock_on_target() -> void:
	var had_lock: bool = not _lock_target_id.is_empty()
	_lock_target_id = ""
	_lock_target_node = null
	_lock_target_pos = Vector3.ZERO
	if _combat_camera != null and _combat_camera.has_method("release_lock"):
		_combat_camera.call("release_lock")
	if had_lock:
		lock_on_target_changed.emit(false, "", Vector3.ZERO)


func is_locked_on() -> bool:
	return not _lock_target_id.is_empty() and _lock_target_node != null and is_instance_valid(_lock_target_node)


func get_locked_target_id() -> String:
	return _lock_target_id if is_locked_on() else ""


func get_locked_target_node() -> Node3D:
	return _lock_target_node if is_locked_on() else null


func get_feel_telemetry() -> Dictionary:
	return {
		"input_buffer_window_sec": input_buffer_window_sec,
		"coyote_time_sec": coyote_time_sec,
		"coyote_timer": _coyote_timer,
		"default_hit_stop_sec": default_hit_stop_sec,
		"hit_stop_timer": _hit_stop_timer,
		"visual_hitstop_timer": _visual_hitstop_timer,
		"attack_recovery_timer": _attack_recovery_timer,
		"dodge_cancel_count": _dodge_cancel_count,
		"step_up_count": _step_up_count,
		"max_step_height": max_step_height,
		"shake_intensity": _shake_intensity,
		"current_fov": _current_fov_deg,
		"fov_kick_deg": _fov_kick_deg,
		"bow_draw_fov_offset": _bow_draw_fov_offset,
		"bow_tremor_strength": _bow_tremor_strength,
		"is_first_person": is_first_person(),
		"eye_height_m": get_eye_height(),
		"walk_bob_offset_y": _walk_bob_offset_y,
		"spring_arm_wall_collision": _spring_arm_collision_ready,
		"locked_on": is_locked_on(),
		"locked_target_id": get_locked_target_id(),
		"active_buffers": _input_buffers.duplicate(true),
		"viewmodel": get_viewmodel_state(),
		"mounted": is_mounted(),
		"mount_id": _mounted_id,
		"mount_saddle_id": _mounted_saddle_id,
		"mount_gait": get_mount_gait_name(),
	}


## ============================================================================
## WP-V02-D First-Person POV, Shadow-Only Body & Held Viewmodel Rig API
## ============================================================================

func is_first_person() -> bool:
	if _arm_preset_index < 0 or _arm_preset_index >= _arm_presets.size():
		return true
	return int(_arm_presets[_arm_preset_index].get("mode", 0)) == 0


func set_first_person(enabled: bool, emit_signal_flag: bool = true) -> void:
	if enabled:
		_arm_preset_index = 0
	else:
		_arm_preset_index = clampi(_last_third_person_preset_index, 1, _arm_presets.size() - 1)
	_apply_camera_preset(_arm_preset_index, emit_signal_flag)


func toggle_camera_perspective() -> bool:
	if is_first_person():
		set_first_person(false, true)
	else:
		_last_third_person_preset_index = clampi(_arm_preset_index, 1, _arm_presets.size() - 1)
		set_first_person(true, true)
	return is_first_person()


func cycle_camera_preset() -> int:
	_arm_preset_index = (_arm_preset_index + 1) % _arm_presets.size()
	if _arm_preset_index > 0:
		_last_third_person_preset_index = _arm_preset_index
	_apply_camera_preset(_arm_preset_index, true)
	return _arm_preset_index


func get_eye_height() -> float:
	var preset: Dictionary = _arm_presets[clampi(_arm_preset_index, 0, _arm_presets.size() - 1)]
	return float(preset.get("height", first_person_eye_height)) * _avatar_eye_height_scale + _mounted_camera_height_bonus


func get_camera_fov() -> float:
	return camera.fov if camera != null else _current_fov_deg


func get_heading_degrees() -> float:
	# Convert Godot yaw (0 = -Z North, +yaw CCW) into compass bearing [0, 360) where 0=N, 90=E, 180=S, 270=W.
	return fposmod(-rad_to_deg(_yaw_rad), 360.0)


func get_camera_mode_info() -> Dictionary:
	var preset: Dictionary = _arm_presets[clampi(_arm_preset_index, 0, _arm_presets.size() - 1)]
	return {
		"preset_index": _arm_preset_index,
		"preset_id": str(preset.get("id", "first_person")),
		"preset_name": str(preset.get("name", "第一人称")),
		"is_first_person": is_first_person(),
		"eye_height_m": get_eye_height(),
		"arm_length_m": spring_arm.spring_length if spring_arm != null else float(preset.get("length", 0.0)),
		"fov_deg": get_camera_fov(),
		"heading_deg": get_heading_degrees(),
		"pitch_deg": rad_to_deg(_pitch_rad),
		"avatar_shadow_summary": get_avatar_shadow_mode_summary(),
	}


func get_avatar_shadow_mode_summary() -> Dictionary:
	var total: int = 0
	var shadows_only: int = 0
	var normal_on: int = 0
	if _avatar_root != null and is_instance_valid(_avatar_root):
		var stack: Array[Node] = [_avatar_root]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is GeometryInstance3D:
				total += 1
				var cs: int = (cur as GeometryInstance3D).cast_shadow
				if cs == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
					shadows_only += 1
				elif cs == GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
					normal_on += 1
			for child: Node in cur.get_children():
				stack.append(child)
	return {
		"avatar_visible": _avatar_root.visible if _avatar_root != null else false,
		"total_meshes": total,
		"shadows_only_meshes": shadows_only,
		"normal_meshes": normal_on,
	}


func set_viewmodel_bob_enabled(enabled: bool) -> void:
	_fp_viewmodel_bob_enabled = enabled
	if not enabled:
		_walk_bob_offset_x = 0.0
		_walk_bob_offset_y = 0.0
		_fp_look_sway = Vector2.ZERO
	_apply_viewmodel_transform_now()


func get_fp_grip_profiles() -> Dictionary:
	_ensure_fp_grip_profiles_loaded()
	return _fp_grip_profiles.duplicate(true)


func catalog_weapon_id() -> String:
	return _fp_armory.id if _fp_armory != null else ""


func equip_catalog_weapon(asset_id: String) -> bool:
	var id := asset_id.strip_edges()
	if id.is_empty():
		set_viewmodel_item("empty")
		return true
	return _equip_fp_catalog_loadout(id)


func _equip_fp_catalog_loadout(id: String, shield_id: String = "") -> bool:
	if _fp_armory != null and id == _fp_armory.id and shield_id == str(_fp_armory.shield_profile.get("id", "")):
		return true
	var profile := Armory.profile(id)
	if profile.is_empty():
		return false
	var shield := Armory.profile(shield_id)
	if not shield_id.is_empty() and (str(profile.get("hand")) != "one" or str(shield.get("kind")) != "shield"):
		return false
	_ensure_fp_viewmodel_rig()
	var instance := _hydrate_fp_catalog_model(profile)
	if instance.is_empty():
		return false
	var model: Node3D = instance["node"]
	var shield_instance: Dictionary = {}
	if not shield.is_empty():
		shield_instance = _hydrate_fp_catalog_model(shield)
		if shield_instance.is_empty():
			model.free()
			return false
	var armory := FpArmory.new()
	var poses: Dictionary = _fp_grip_profiles.get("catalog_poses", {})
	var pose := FpArmory.pose_for(profile, poses)
	armory.mount_weapon(model, profile, pose, instance["bounds"])
	if not shield_instance.is_empty():
		armory.mount_shield(shield_instance["node"], shield, FpArmory.pose_for(shield, poses), shield_instance["bounds"])
	# Reject an unusable model before replacing the running loadout.
	if _count_mesh_instances(armory.weapon, true) == 0 or armory.paired_weapon != null and _count_mesh_instances(armory.paired_weapon, true) == 0:
		armory.mount.free()
		return false
	_clear_fp_catalog_weapon()
	_fp_armory = armory
	_fp_viewmodel_rig.add_child(armory.mount)
	for legacy_mount: Node3D in _fp_viewmodel_nodes.values():
		legacy_mount.hide()
	_fp_viewmodel_nodes[id] = armory.mount
	_fp_slot_resolved_assets[id] = {
		"asset_id": id, "glb_path": instance["glb_path"], "source": instance["source"],
		"used_fallback": false, "grip": {"point": armory.grip, "source": "catalog_profile"},
	}
	_fp_active_item_id = id
	var meta: Dictionary = instance.get("meta", {})
	_fp_active_item_name_zh = str(profile.get("label", meta.get("nameZh", id)))
	_fp_active_slot = -1
	_fp_active_hand_pose = str(pose.get("hand_pose", "weapon_grip"))
	_fp_rest_pos = Vector3.ZERO
	_fp_mainhand_instance_id = ""
	var combat_set := str(profile["combat_set"])
	var set_spec: Dictionary = MOTION_V2_COMBAT_SETS.get(combat_set, {})
	_fp_mainhand_weapon_class = str(set_spec.get("weapon_class", profile["kind"]))
	_fp_offhand_instance_id = ""
	_fp_offhand_item_id = id if armory.kind in ["shield", "dual_blades"] else shield_id
	_fp_offhand_weapon_class = _fp_mainhand_weapon_class if armory.kind == "dual_blades" else ("shield" if not _fp_offhand_item_id.is_empty() else "")
	_fp_grip_binding = {
		"anchor": _fp_left_grip_anchor if armory.primary_side == "L" else _fp_right_grip_anchor,
		"source": "catalog_hand_contact",
	}
	_apply_fp_hand_pose(_fp_active_hand_pose, 0.0)
	_bind_fp_catalog_hands()
	_sync_fp_focal_lights()
	_fp_viewmodel_root.visible = is_first_person()
	_sync_fp_viewmodel_metadata()
	_start_fp_action("equip", armory.action("equip", 1.0))
	catalog_weapon_changed.emit(id)
	viewmodel_changed.emit(_fp_active_slot, id, _fp_active_item_name_zh)
	var hand_slot := "off_hand" if armory.kind == "shield" else "main_hand"
	equipment_instance_changed.emit(hand_slot, "", id, _fp_active_hand_pose)
	return true


func _hydrate_fp_catalog_model(profile: Dictionary) -> Dictionary:
	var id := str(profile["id"])
	var path := str(profile["glb_path"])
	if not FileAccess.file_exists(path) and not ResourceLoader.exists(path):
		return {}
	var instance := _instantiate_real_fp_glb({
		"asset_id": id, "glb_path": path, "meta_path": path.get_basename() + ".meta.json", "source": "catalog",
	}, "CatalogGLB_%s" % id)
	var model: Node3D = instance.get("node")
	if _count_mesh_instances(model, true) == 0:
		if model != null:
			model.free()
		return {}
	return instance


func _catalog_shield_id(item_id: String) -> String:
	var id := item_id.strip_edges()
	if id in ["shield", "shield_kite", "kite_shield"]:
		return DEFAULT_CATALOG_SHIELD_ID
	return id if str(Armory.profile(id).get("kind", "")) == "shield" else ""


func play_catalog_action(action: String, amount: float = 1.0) -> void:
	if _fp_armory == null:
		return
	var kind := action.strip_edges().to_lower()
	match kind:
		"attack", "swing":
			kind = "light"
		"block", "raised_guard":
			kind = "guard"
		"channel":
			kind = "cast"
	if not kind in [
		"draw", "aim", "guard", "reload", "unload", "release", "fire", "cancel",
		"light", "heavy", "thrust", "bash", "parry", "riposte", "cast", "mine",
		"slash_1", "slash_2", "slash_3", "cleave", "slam", "flurry", "whip_lash", "staff_sweep",
	]:
		return
	var strength := clampf(amount, 0.0, 1.0) if is_finite(amount) else 0.0
	var timeline := _fp_armory.action(kind, strength)
	if not timeline.is_empty():
		_start_fp_action(kind, timeline)
	else:
		if kind == "cancel":
			_fp_action_timer = 0.0
			_fp_action_kind = ""
		_apply_viewmodel_transform_now()
		if str(_last_motion_v2_combat_hint.get("action_kind", "")) != kind:
			_emit_motion_v2_combat_hint(kind)
	catalog_action_played.emit(kind, strength)


func get_catalog_weapon_visual_state() -> Dictionary:
	if _fp_armory == null:
		return {}
	var state := _fp_armory.snapshot()
	var aabb := _compute_fp_camera_space_aabb(_fp_armory.mount)
	state["near_plane_clearance_m"] = -aabb.end.z - (camera.near if camera != null else 0.05)
	state["visible"] = _fp_armory.mount.is_visible_in_tree()
	state["mesh_count"] = _count_mesh_instances(_fp_armory.mount, true)
	return state


func _clear_fp_catalog_weapon() -> void:
	if _fp_armory == null:
		return
	_fp_armory.restore_hands()
	var mount: Node3D = _fp_armory.mount
	_fp_viewmodel_nodes.erase(_fp_armory.id)
	_fp_slot_resolved_assets.erase(_fp_armory.id)
	_fp_armory = null
	if is_instance_valid(mount):
		var parent := mount.get_parent()
		if parent != null:
			parent.remove_child(mount)
		mount.queue_free()
	_fp_mainhand_instance_id = ""
	_fp_offhand_instance_id = ""
	_fp_offhand_item_id = ""
	_fp_offhand_weapon_class = ""


func _bind_fp_catalog_hands() -> void:
	_fp_armory.hand_bindings.clear()
	var metadata: Dictionary = _fp_pose_meta.get(_fp_active_hand_pose, {})
	for side: String in ["R", "L"]:
		var forearm: Node3D = _fp_hands_bones.get("forearm." + side)
		var wrist: Node3D = _fp_hands_bones.get("wrist." + side)
		var hand: Node3D = _fp_hands_bones.get("hand." + side)
		if forearm == null or wrist == null or hand == null:
			continue
		var point := FpGrip.relative_transform(hand, _fp_viewmodel_rig).origin
		var palm := _fp_hand_surface(hand)
		var pinching := side == "R" and _fp_armory.kind == "bow"
		var contact := _fp_hand_surface(_fp_hands_bones.get(("thumb." if pinching else "fingers.") + side))
		if palm != null and contact != null:
			var palm_center := FpGrip.relative_transform(palm, _fp_viewmodel_rig) * palm.mesh.get_aabb().get_center()
			var finger_center := FpGrip.relative_transform(contact, _fp_viewmodel_rig) * contact.mesh.get_aabb().get_center()
			point = palm_center.lerp(finger_center, 0.5)
			if pinching:
				var fingers := _fp_hand_surface(_fp_hands_bones.get("fingers.R"))
				if fingers != null:
					var finger_tip := FpGrip.relative_transform(fingers, _fp_viewmodel_rig) * fingers.mesh.get_aabb().get_center()
					point = finger_center.lerp(finger_tip, 0.5)
		if side == _fp_armory.primary_side:
			var socket := _fp_armory.grip_socket()
			var binding := FpGrip.socket_binding(_fp_active_pose_node, metadata, [socket])
			var calibration := FpGrip.weapon_calibration(metadata, socket)
			if not binding.is_empty():
				var socket_frame: Transform3D = binding["frame"]
				point = (FpGrip.relative_transform(binding["node"], _fp_viewmodel_rig) * socket_frame).origin
			elif not calibration.is_empty():
				var calibrated := FpGrip.calibration_frame(calibration, point)
				point = FpGrip.relative_transform(_fp_active_pose_node, _fp_viewmodel_rig) * calibrated.origin
		_fp_armory.hand_bindings[side] = FpGrip.bind_arm(forearm, wrist, point, _fp_viewmodel_rig)


func set_viewmodel_slot(slot_index: int) -> Dictionary:
	var clamped: int = clampi(slot_index, 0, 9)
	_fp_active_slot = clamped
	var spec: Dictionary = VIEWMODEL_SLOT_ITEMS.get(clamped, VIEWMODEL_SLOT_ITEMS[0]) as Dictionary
	return set_viewmodel_item(str(spec.get("id", "empty")))


func set_viewmodel_item(item_id: String) -> Dictionary:
	_ensure_fp_viewmodel_rig()
	var had_catalog := _fp_armory != null
	_clear_fp_catalog_weapon()
	var norm: String = _normalize_viewmodel_item_id(item_id)
	_fp_active_item_id = norm
	_fp_active_item_name_zh = _viewmodel_name_for_id(norm)
	_fp_active_slot = _slot_index_for_viewmodel_item(norm)
	_fp_mainhand_weapon_class = _infer_weapon_class_for_item(item_id, norm)

	var slot_cfg: Dictionary = _get_slot_grip_profile(norm)
	_fp_rest_pos = _parse_fp_vec3(slot_cfg.get("rig_rest_offset", null), Vector3.ZERO)
	_fp_active_hand_pose = str(slot_cfg.get("hand_pose", "open_idle"))
	_select_fp_slot_asset(norm, item_id.strip_edges().to_lower())

	for key_raw: Variant in _fp_viewmodel_nodes.keys():
		var key: String = str(key_raw)
		var nd: Variant = _fp_viewmodel_nodes[key]
		if nd is Node3D and is_instance_valid(nd):
			(nd as Node3D).visible = (key == norm)

	_sync_fp_focal_lights()
	_apply_fp_hand_pose(_fp_active_hand_pose, 0.0)
	_bind_fp_active_grip()

	if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
		_fp_viewmodel_root.visible = is_first_person()
		_sync_fp_viewmodel_metadata()

	# Crisp draw-in micro-kick when switching held items
	_fp_action_kind = "equip"
	_fp_action_duration = 0.16
	_fp_action_timer = 0.16
	_fp_action_elapsed = 0.0
	_fp_action_phase = "equip"
	_fp_action_timeline = {
		"total_duration_sec": 0.16,
		"windup_sec": 0.02,
		"strike_sec": 0.05,
		"follow_through_sec": 0.03,
		"recovery_sec": 0.06,
		"frame0_pos": [0.0, -0.072, 0.042],
		"frame0_rot_deg": [-14.0, 0.0, 0.0],
		"windup_pos": [0.0, -0.065, 0.036],
		"windup_rot_deg": [-12.0, 0.0, 0.0],
		"strike_pos": [0.0, -0.018, 0.008],
		"strike_rot_deg": [-3.0, 0.0, 0.0],
		"follow_through_pos": [0.0, 0.006, -0.004],
		"follow_through_rot_deg": [1.5, 0.0, 0.0],
		"hand_curl_delta": 0.0,
	}
	_fp_action_kick_pos = Vector3(0.0, -0.072, 0.042)
	_fp_action_kick_rot = Vector3(deg_to_rad(-14.0), 0.0, 0.0)
	_apply_viewmodel_transform_now()
	_emit_motion_v2_combat_hint("equip")
	if had_catalog:
		catalog_weapon_changed.emit("")
	viewmodel_changed.emit(_fp_active_slot, _fp_active_item_id, _fp_active_item_name_zh)
	return get_viewmodel_state()


func _sync_fp_viewmodel_metadata() -> void:
	var active_res: Dictionary = _fp_slot_resolved_assets.get(_fp_active_item_id, {})
	_fp_viewmodel_root.set_meta("held_weapon_glb", str(active_res.get("glb_path", "")))
	_fp_viewmodel_root.set_meta("held_weapon_asset_id", str(active_res.get("asset_id", "")))
	_fp_viewmodel_root.set_meta("mainhand_instance_id", _fp_mainhand_instance_id)
	_fp_viewmodel_root.set_meta("mainhand_weapon_class", _fp_mainhand_weapon_class)
	_fp_viewmodel_root.set_meta("offhand_item_id", _fp_offhand_item_id)
	_fp_viewmodel_root.set_meta("offhand_instance_id", _fp_offhand_instance_id)
	_fp_viewmodel_root.set_meta("offhand_weapon_class", _fp_offhand_weapon_class)
	_fp_viewmodel_root.set_meta("active_hand_pose", _fp_active_hand_pose)
	if not _fp_hands_glb_path.is_empty():
		_fp_viewmodel_root.set_meta("fp_hands_glb", _fp_hands_glb_path)
		_fp_viewmodel_root.set_meta("fp_hands_asset_id", _fp_hands_asset_id)


## WP-AC24: Equips a concrete mainhand (and optional offhand) weapon/item instance ID
## onto the 1P viewmodel rig, updates grip pose & Motion v2 combat hint, and emits
## `equipment_instance_changed` so SeedWardrobe1pSync keeps 3P grip sockets 1:1 in sync.
func set_held_equipment_instance(
	item_id: String,
	instance_id: String = "",
	weapon_class: String = "",
	offhand_item_id: String = "",
	offhand_instance_id: String = "",
	offhand_weapon_class: String = ""
) -> Dictionary:
	_ensure_fp_viewmodel_rig()
	var catalog_id := item_id.strip_edges()
	var has_explicit_offhand := not offhand_item_id.is_empty() or not offhand_instance_id.is_empty() or not offhand_weapon_class.is_empty()
	var shield_id := _catalog_shield_id(offhand_item_id)
	if not shield_id.is_empty() and Armory.profile(catalog_id).is_empty():
		var legacy_slot := _get_slot_grip_profile(_normalize_viewmodel_item_id(item_id))
		catalog_id = str(legacy_slot.get("primary_asset_id", ""))
	if not Armory.profile(catalog_id).is_empty() and (not has_explicit_offhand or not shield_id.is_empty()):
		if _equip_fp_catalog_loadout(catalog_id, shield_id):
			if _fp_armory.primary_side == "L" and _fp_armory.kind == "shield":
				_fp_offhand_instance_id = instance_id.strip_edges()
			else:
				_fp_mainhand_instance_id = instance_id.strip_edges()
				_fp_offhand_instance_id = offhand_instance_id.strip_edges()
			_sync_fp_viewmodel_metadata()
			_emit_motion_v2_combat_hint("equip")
			var hand_slot := "off_hand" if _fp_armory.kind == "shield" else "main_hand"
			equipment_instance_changed.emit(hand_slot, instance_id.strip_edges(), catalog_id, _fp_active_hand_pose)
			if not shield_id.is_empty():
				equipment_instance_changed.emit("off_hand", _fp_offhand_instance_id, shield_id, _fp_active_hand_pose)
		var catalog_state := get_viewmodel_state()
		catalog_state["held_equipment"] = get_held_equipment_state()
		return catalog_state
	var had_catalog := _fp_armory != null
	_clear_fp_catalog_weapon()
	var norm_item: String = _normalize_viewmodel_item_id(item_id)
	_fp_mainhand_instance_id = instance_id.strip_edges()
	var explicit_wc: String = weapon_class.strip_edges().to_lower()
	_fp_mainhand_weapon_class = explicit_wc if not explicit_wc.is_empty() else _infer_weapon_class_for_item(item_id, norm_item)

	var offhand_updated: bool = false
	if has_explicit_offhand:
		_fp_offhand_item_id = offhand_item_id.strip_edges()
		_fp_offhand_instance_id = offhand_instance_id.strip_edges()
		var explicit_off_wc: String = offhand_weapon_class.strip_edges().to_lower()
		_fp_offhand_weapon_class = explicit_off_wc if not explicit_off_wc.is_empty() else _infer_offhand_weapon_class(_fp_offhand_item_id)
		offhand_updated = true

	var st: Dictionary = set_viewmodel_item(item_id)
	# Preserve explicit weapon_class override after set_viewmodel_item normalized slot
	if not explicit_wc.is_empty():
		_fp_mainhand_weapon_class = explicit_wc
		if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
			_fp_viewmodel_root.set_meta("mainhand_weapon_class", _fp_mainhand_weapon_class)
	_emit_motion_v2_combat_hint("equip")
	if had_catalog:
		catalog_weapon_changed.emit("")
	equipment_instance_changed.emit("main_hand", _fp_mainhand_instance_id, _fp_active_item_id, _fp_active_hand_pose)
	if offhand_updated:
		equipment_instance_changed.emit("off_hand", _fp_offhand_instance_id, _fp_offhand_item_id, _fp_active_hand_pose)
	st = get_viewmodel_state()
	st["held_equipment"] = get_held_equipment_state()
	return st


func set_offhand_equipment_instance(
	offhand_item_id: String,
	offhand_instance_id: String = "",
	offhand_weapon_class: String = ""
) -> Dictionary:
	_ensure_fp_viewmodel_rig()
	if _fp_armory != null and _fp_armory.kind in ["shield", "dual_blades"] and offhand_item_id.is_empty() and offhand_instance_id.is_empty() and offhand_weapon_class.is_empty():
		return get_held_equipment_state()
	if _fp_armory != null and (_fp_armory.offhand_shield != null or not _catalog_shield_id(offhand_item_id).is_empty()):
		var main_instance := _fp_mainhand_instance_id
		var shield_id := _catalog_shield_id(offhand_item_id)
		if (offhand_item_id.is_empty() or not shield_id.is_empty()) and _equip_fp_catalog_loadout(catalog_weapon_id(), shield_id):
			_fp_mainhand_instance_id = main_instance
			_fp_offhand_instance_id = offhand_instance_id.strip_edges()
			_sync_fp_viewmodel_metadata()
			_emit_motion_v2_combat_hint("equip")
			equipment_instance_changed.emit("off_hand", _fp_offhand_instance_id, shield_id, _fp_active_hand_pose)
		return get_held_equipment_state()
	_fp_offhand_item_id = offhand_item_id.strip_edges()
	_fp_offhand_instance_id = offhand_instance_id.strip_edges()
	var explicit_off_wc: String = offhand_weapon_class.strip_edges().to_lower()
	_fp_offhand_weapon_class = explicit_off_wc if not explicit_off_wc.is_empty() else _infer_offhand_weapon_class(_fp_offhand_item_id)
	if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
		_fp_viewmodel_root.set_meta("offhand_item_id", _fp_offhand_item_id)
		_fp_viewmodel_root.set_meta("offhand_instance_id", _fp_offhand_instance_id)
		_fp_viewmodel_root.set_meta("offhand_weapon_class", _fp_offhand_weapon_class)
	_emit_motion_v2_combat_hint("equip")
	equipment_instance_changed.emit("off_hand", _fp_offhand_instance_id, _fp_offhand_item_id, _fp_active_hand_pose)
	return get_held_equipment_state()


func get_held_equipment_state() -> Dictionary:
	var slot_cfg: Dictionary = _get_slot_grip_profile(_fp_active_item_id)
	var socket_name: String = str(slot_cfg.get("grip_socket", "weapon_grip_R"))
	var resolved: Dictionary = _fp_slot_resolved_assets.get(_fp_active_item_id, {}) as Dictionary
	var hint: Dictionary = _last_motion_v2_combat_hint if not _last_motion_v2_combat_hint.is_empty() else resolve_motion_v2_combat_hint("swing")
	return {
		"slot": _fp_active_slot,
		"item_id": _fp_active_item_id,
		"item_name_zh": _fp_active_item_name_zh,
		"asset_id": str(resolved.get("asset_id", "")),
		"glb_path": str(resolved.get("glb_path", "")),
		"mainhand_instance_id": _fp_mainhand_instance_id,
		"mainhand_weapon_class": _fp_mainhand_weapon_class,
		"offhand_item_id": _fp_offhand_item_id,
		"offhand_instance_id": _fp_offhand_instance_id,
		"offhand_weapon_class": _fp_offhand_weapon_class,
		"hand_pose": _fp_active_hand_pose,
		"grip_socket": socket_name,
		"grip_side": _get_grip_socket_side(socket_name),
		"glove_style": _fp_glove_style,
		"combat_set_id": str(hint.get("set_id", "unarmed")),
	}


## Directly activates any of the 8 canonical 0.004m 1P hand poses cleanly (0 rebuilds).
func set_fp_hand_pose(pose_name: String) -> Dictionary:
	_ensure_fp_viewmodel_rig()
	var clean: String = pose_name.strip_edges().to_lower()
	if not FP_HAND_POSES_8.has(clean):
		return {
			"ok": false,
			"reason": "invalid_hand_pose",
			"requested": pose_name,
			"hand_pose": _fp_active_hand_pose,
		}
	_fp_active_hand_pose = clean
	_apply_fp_hand_pose(_fp_active_hand_pose, 0.0)
	if _fp_armory == null:
		_bind_fp_active_grip()
	else:
		_bind_fp_catalog_hands()
		_apply_viewmodel_transform_now()
	_apply_fp_glove_visibility()
	if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
		_fp_viewmodel_root.set_meta("active_hand_pose", _fp_active_hand_pose)
	return {
		"ok": true,
		"hand_pose": _fp_active_hand_pose,
		"glove_style": _fp_glove_style,
		"v2_modular": _fp_hands_is_v2_modular,
	}


func get_fp_hand_pose() -> String:
	return _fp_active_hand_pose


static func get_supported_fp_hand_poses() -> Array[String]:
	return FP_HAND_POSES_8.duplicate()


static func get_supported_fp_glove_tiers() -> Array[String]:
	return FP_GLOVE_TIERS_3.duplicate()


static func get_motion_v2_combat_set_ids() -> Array[String]:
	var ids: Array[String] = []
	for k_raw: Variant in MOTION_V2_COMBAT_SETS.keys():
		ids.append(str(k_raw))
	return ids


## Resolves the authoritative Motion v2 combat set (all 14 sets) from held weapon class,
## offhand class, and action delivery without breaking any legacy PlayerController API.
func resolve_motion_v2_combat_hint(
	action_kind: String = "",
	weapon_class_override: String = "",
	offhand_class_override: String = "",
	delivery_override: String = ""
) -> Dictionary:
	var act: String = action_kind.strip_edges().to_lower()
	if act.is_empty():
		act = _fp_action_kind if not _fp_action_kind.is_empty() else "swing"
	var wc: String = weapon_class_override.strip_edges().to_lower()
	if wc.is_empty():
		wc = _fp_mainhand_weapon_class if not _fp_mainhand_weapon_class.is_empty() else _infer_weapon_class_for_item(_fp_active_item_id, _fp_active_item_id)
	var off_wc: String = offhand_class_override.strip_edges().to_lower()
	if off_wc.is_empty():
		off_wc = _fp_offhand_weapon_class.strip_edges().to_lower()
	var deliv: String = delivery_override.strip_edges().to_lower()

	var is_magic_action: bool = (
		deliv == "magic"
		or act in ["cast", "channel", "chant", "spell", "magic_cast", "bolt", "beam", "aoe_raise"]
	)
	var is_hybrid_action: bool = (
		deliv == "hybrid"
		or act in ["spellsword", "enchanted_slash", "spellsword_slash_bolt", "offhand_spell_weave"]
	)
	var has_shield_offhand: bool = off_wc in ["shield", "buckler", "kite_shield", "tower_shield", "round_shield", "sword_shield"]
	var has_magic_offhand: bool = off_wc in ["focus_orb", "tome", "spell_focus", "wand", "magic_focus"]
	var has_dagger_offhand: bool = off_wc in ["dagger", "knife", "dirk", "stiletto", "short_blade", "kukri"]

	var chosen_id: String = "unarmed"
	if _fp_armory != null and weapon_class_override.is_empty() and offhand_class_override.is_empty() and deliv.is_empty():
		chosen_id = "sword_shield" if _fp_armory.offhand_shield != null else str(_fp_armory.profile.get("combat_set", "unarmed"))
	elif MOTION_V2_COMBAT_SETS.has(wc) and deliv.is_empty() and not is_magic_action and not is_hybrid_action and not has_shield_offhand:
		chosen_id = wc
	elif wc in ["bow", "shortbow", "longbow", "recurve_bow", "crossbow", "bow_ranged"]:
		chosen_id = "bow_ranged"
	elif wc in ["wand", "magic_wand", "rod", "scepter", "baton"]:
		chosen_id = "magic_wand"
	elif wc in ["staff", "magic_staff", "water_staff", "fire_staff", "arcane_staff", "frost_staff", "quarterstaff", "bo_staff", "staff_melee"]:
		if deliv == "physical" or wc in ["quarterstaff", "bo_staff", "staff_melee"] or act in ["bonk", "staff_bonk", "melee", "sweep", "parry", "quarterstaff_sweep"]:
			chosen_id = "staff_melee"
		else:
			chosen_id = "magic_staff"
	elif wc in ["greatsword", "greatsword_or_axe", "2h_sword", "greataxe", "battleaxe", "claymore", "zweihander", "2h_greatsword"]:
		chosen_id = "2h_greatsword"
	elif wc in ["hammer", "warhammer", "maul", "mace", "greatclub", "pickaxe", "2h_hammer"]:
		chosen_id = "2h_hammer"
	elif wc in ["spear", "polearm", "halberd", "lance", "pike", "glaive", "trident", "polearm_spear"]:
		chosen_id = "polearm_spear"
	elif wc in ["axe_1h", "1h_axe", "axe", "handaxe", "hatchet", "club", "1h_club", "cudgel", "mace_1h", "flail"]:
		chosen_id = "1h_axe"
	elif wc in ["dagger", "dagger_dual", "knife", "dirk", "stiletto", "short_blade", "kukri"] or has_dagger_offhand:
		chosen_id = "dagger_dual"
	elif wc in ["spellsword", "runeblade", "hybrid_spellsword"]:
		chosen_id = "hybrid_spellsword"
	elif wc in ["shield", "sword_shield", "buckler", "kite_shield", "tower_shield", "round_shield"]:
		chosen_id = "sword_shield"
	elif wc in ["sword", "1h_sword", "shortsword", "longsword_1h", "longsword", "scimitar", "rapier", "sabre", "katana_1h"]:
		if is_hybrid_action or (is_magic_action and not has_shield_offhand) or has_magic_offhand:
			chosen_id = "hybrid_spellsword"
		elif has_shield_offhand or act in ["shield_bash", "guard", "raised_guard", "parry"]:
			chosen_id = "sword_shield"
		else:
			chosen_id = "1h_sword"
	elif wc in ["magic_hands", "tome", "focus_orb"]:
		chosen_id = "magic_hands"
	elif wc in ["unarmed", "none", "empty", "caestus", "knuckle", "fist", "bucket", "lantern", "ration", "map"]:
		if is_magic_action or has_magic_offhand:
			chosen_id = "magic_hands"
		else:
			chosen_id = "unarmed"

	var set_spec: Dictionary = MOTION_V2_COMBAT_SETS.get(chosen_id, MOTION_V2_COMBAT_SETS["unarmed"]) as Dictionary
	var techniques: Array = set_spec.get("techniques", []) as Array
	var chosen_tech: String = str(set_spec.get("default_technique", "jab"))
	if techniques.has(act):
		chosen_tech = act
	elif act == "guard" and techniques.has("raised_guard"):
		chosen_tech = "raised_guard"
	elif act == "release" and techniques.has("draw_anchor_aim_release"):
		chosen_tech = "draw_anchor_aim_release"
	elif act == "cast" and techniques.has("magic_staff_channel"):
		chosen_tech = "magic_staff_channel"

	return {
		"schema": "motion_v2_combat_hint_v1",
		"set_id": str(set_spec.get("set_id", chosen_id)),
		"combat_set_id": str(set_spec.get("set_id", chosen_id)),
		"weapon_class": str(set_spec.get("weapon_class", wc)),
		"input_weapon_class": wc,
		"offhand_class": off_wc,
		"grip": str(set_spec.get("grip", "unarmed")),
		"delivery": str(set_spec.get("delivery", "physical")),
		"technique": chosen_tech,
		"fp_hand_pose": _fp_active_hand_pose,
		"recommended_fp_pose": str(set_spec.get("fp_hand_pose", _fp_active_hand_pose)),
		"action_kind": act,
		"dominant_hand": _fp_armory.primary_side if _fp_armory != null else "R",
		"mainhand_instance_id": _fp_mainhand_instance_id,
		"offhand_instance_id": _fp_offhand_instance_id,
		"valid": MOTION_V2_COMBAT_SETS.has(chosen_id),
	}


func get_last_motion_v2_combat_hint() -> Dictionary:
	return _last_motion_v2_combat_hint.duplicate(true)


func _emit_motion_v2_combat_hint(action_kind: String, delivery_override: String = "") -> Dictionary:
	var hint: Dictionary = resolve_motion_v2_combat_hint(action_kind, "", "", delivery_override)
	_last_motion_v2_combat_hint = hint
	motion_v2_combat_hint.emit(hint.duplicate(true))
	return hint


func update_viewmodel_bucket_water(liters: float, max_liters: float = 28.0) -> Dictionary:
	_fp_bucket_max_liters = maxf(1.0, max_liters)
	_fp_bucket_liters = clampf(liters, 0.0, _fp_bucket_max_liters)
	_apply_fp_bucket_water_level()
	return get_viewmodel_state()


func _apply_fp_bucket_water_level() -> void:
	var ratio: float = _fp_bucket_liters / _fp_bucket_max_liters
	if _fp_bucket_water_mesh != null and is_instance_valid(_fp_bucket_water_mesh):
		_fp_bucket_water_mesh.visible = (ratio > 0.01)
		_fp_bucket_water_mesh.position.y = lerpf(_fp_bucket_water_bottom_y, _fp_bucket_water_top_y, ratio)
		var min_rad_ratio: float = clampf(_fp_bucket_water_bottom_r / maxf(0.001, _fp_bucket_water_top_r), 0.75, 1.0)
		var rad_scale: float = lerpf(min_rad_ratio, 1.0, ratio)
		_fp_bucket_water_mesh.scale = Vector3(rad_scale, 1.0, rad_scale)
	if _fp_bucket_water_mat != null:
		_fp_bucket_water_mat.albedo_color = Color(
			lerpf(0.16, 0.11, ratio),
			lerpf(0.62, 0.54, ratio),
			lerpf(0.92, 0.88, ratio),
			lerpf(0.74, 0.90, ratio)
		)


func trigger_viewmodel_action(action_kind: String = "swing") -> Dictionary:
	_ensure_fp_viewmodel_rig()
	var kind: String = action_kind.strip_edges().to_lower()
	if kind.is_empty():
		kind = "swing"
	if _fp_armory != null:
		play_catalog_action(kind)
	else:
		_start_fp_action(kind, _resolve_slot_action_timeline(_fp_active_item_id, kind))
	return get_viewmodel_state()


func _start_fp_action(kind: String, timeline: Dictionary) -> void:
	_fp_action_kind = kind
	_fp_action_timeline = timeline
	_fp_action_duration = maxf(0.12, float(timeline.get("total_duration_sec", 0.28)))
	_fp_action_timer = _fp_action_duration
	_fp_action_elapsed = 0.0
	_fp_action_phase = "frame0"
	_fp_action_kick_pos = _parse_fp_vec3(timeline.get("frame0_pos", null), Vector3(-0.08, -0.04, -0.08))
	var f0_rot_deg: Vector3 = _parse_fp_vec3(timeline.get("frame0_rot_deg", null), Vector3(-24.0, 20.0, 24.0))
	_fp_action_kick_rot = Vector3(deg_to_rad(f0_rot_deg.x), deg_to_rad(f0_rot_deg.y), deg_to_rad(f0_rot_deg.z))
	# Apply frame-0 kick synchronously right now (<1-frame latency!)
	_apply_viewmodel_transform_now()
	_sync_fp_focal_lights()
	_emit_motion_v2_combat_hint(kind)


func get_viewmodel_state() -> Dictionary:
	var active_node: Variant = _fp_viewmodel_nodes.get(_fp_active_item_id, null)
	var item_mesh_count: int = _count_mesh_instances(active_node as Node, true)
	var hands_mesh_count: int = _count_mesh_instances(_fp_hands_root, true)
	var resolved: Dictionary = _fp_slot_resolved_assets.get(_fp_active_item_id, {}) as Dictionary
	var box_count: int = _count_box_meshes(_fp_viewmodel_root)
	return {
		"mounted": _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root),
		"visible": _fp_viewmodel_root.visible if (_fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root)) else false,
		"slot": _fp_active_slot,
		"item_id": _fp_active_item_id,
		"item_name_zh": _fp_active_item_name_zh,
		"asset_id": str(resolved.get("asset_id", "")),
		"glb_path": str(resolved.get("glb_path", "")),
		"asset_source": str(resolved.get("source", "hands_only")),
		"used_fallback_asset": bool(resolved.get("used_fallback", false)),
		"hand_pose": _fp_active_hand_pose,
		"glove_style": _fp_glove_style,
		"mainhand_instance_id": _fp_mainhand_instance_id,
		"mainhand_weapon_class": _fp_mainhand_weapon_class,
		"offhand_item_id": _fp_offhand_item_id,
		"offhand_instance_id": _fp_offhand_instance_id,
		"offhand_weapon_class": _fp_offhand_weapon_class,
		"motion_v2_combat_set": str(_last_motion_v2_combat_hint.get("set_id", "")),
		"hands_v2_modular": _fp_hands_is_v2_modular,
		"hands_source": _fp_hands_source,
		"hands_asset_id": _fp_hands_asset_id,
		"bucket_liters": _fp_bucket_liters,
		"bucket_max_liters": _fp_bucket_max_liters,
		"bucket_fill_ratio": _fp_bucket_liters / maxf(1.0, _fp_bucket_max_liters),
		"bucket_water_visible": _fp_bucket_water_mesh.visible if (_fp_bucket_water_mesh != null and is_instance_valid(_fp_bucket_water_mesh)) else false,
		"action_kind": _fp_action_kind,
		"action_phase": _fp_action_phase,
		"action_timer": _fp_action_timer,
		"action_active": _fp_action_timer > 0.0,
		"mesh_count": item_mesh_count + hands_mesh_count,
		"item_mesh_count": item_mesh_count,
		"hands_mesh_count": hands_mesh_count,
		"box_mesh_count": box_count,
		"rig_position": _fp_viewmodel_rig.position if (_fp_viewmodel_rig != null and is_instance_valid(_fp_viewmodel_rig)) else Vector3.ZERO,
	}


func get_fp_viewmodel_snapshot() -> Dictionary:
	_ensure_fp_viewmodel_rig()
	var slot_cfg: Dictionary = _get_slot_grip_profile(_fp_active_item_id)
	var resolved: Dictionary = _fp_slot_resolved_assets.get(_fp_active_item_id, {}) as Dictionary
	var active_mount: Node3D = _fp_viewmodel_nodes.get(_fp_active_item_id, null) as Node3D
	var active_model := active_mount.get_child(0) as Node3D if active_mount != null and active_mount.get_child_count() > 0 else null
	var cam_near: float = camera.near if camera != null else 0.05
	var cam_fov: float = get_camera_fov()

	var hands_cam_xf: Transform3D = _fp_camera_space_transform(_fp_hands_root)
	var hands_aabb: AABB = _compute_fp_camera_space_aabb(_fp_hands_root)

	var item_cam_xf: Transform3D = _fp_camera_space_transform(active_mount)
	var item_world_xf: Transform3D = active_mount.global_transform if (active_mount != null and is_instance_valid(active_mount) and active_mount.is_inside_tree()) else item_cam_xf
	var item_aabb: AABB = _compute_fp_camera_space_aabb(active_mount)
	if _fp_active_item_id == "empty" or item_aabb.size.length_squared() <= 1e-8:
		item_aabb = hands_aabb
	var item_max_z: float = item_aabb.position.z + item_aabb.size.z
	var near_clearance: float = (-item_max_z) - cam_near

	var focal_light: OmniLight3D = _fp_focal_lights.get(_fp_active_item_id, null) as OmniLight3D
	var focal_cfg: Dictionary = slot_cfg.get("focal_vfx", {}) as Dictionary if (slot_cfg.get("focal_vfx", null) is Dictionary) else {}

	var rig_pos: Vector3 = _fp_viewmodel_rig.position if (_fp_viewmodel_rig != null and is_instance_valid(_fp_viewmodel_rig)) else Vector3.ZERO
	var rig_rot_deg: Vector3 = _fp_viewmodel_rig.rotation_degrees if (_fp_viewmodel_rig != null and is_instance_valid(_fp_viewmodel_rig)) else Vector3.ZERO
	var anchor: Node3D = _fp_grip_binding.get("anchor")
	var side := _get_grip_socket_side(str(slot_cfg.get("grip_socket", "weapon_grip_R")))

	return {
		"schema": "seed_fp_viewmodel_snapshot_v1",
		"mounted": _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root),
		"visible": _fp_viewmodel_root.visible if (_fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root)) else false,
		"is_first_person": is_first_person(),
		"camera_near_m": cam_near,
		"camera_fov_deg": cam_fov,
		"active_slot": _fp_active_slot,
		"active_item_id": _fp_active_item_id,
		"active_item_name_zh": _fp_active_item_name_zh,
		"asset_id": str(resolved.get("asset_id", "")),
		"primary_asset_id": str(slot_cfg.get("primary_asset_id", "")),
		"glb_path": str(resolved.get("glb_path", "")),
		"asset_source": str(resolved.get("source", "hands_only")),
		"used_fallback_asset": bool(resolved.get("used_fallback", false)),
		"hand_pose": _fp_active_hand_pose,
		"grip_socket": str(slot_cfg.get("grip_socket", "weapon_grip_R")),
		"hands_rig": {
			"asset_id": _fp_hands_asset_id,
			"glb_path": _fp_hands_glb_path,
			"source": _fp_hands_source,
			"v2_modular": _fp_hands_is_v2_modular,
			"glove_style": _fp_glove_style,
			"loaded_poses": _fp_pose_nodes.keys(),
			"active_pose_glb_path": str(_fp_active_pose_node.get_meta("glb_path", "")) if _fp_active_pose_node != null else "",
			"active_pose_camera_space_transform_12": _transform_to_arr12(_fp_camera_space_transform(_fp_active_pose_node)),
			"mount_offset": _vec3_to_arr(_fp_hands_mount_offset),
			"camera_space_transform_12": _transform_to_arr12(hands_cam_xf),
			"camera_space_aabb": _aabb_to_dict(hands_aabb),
			"near_plane_clearance_m": (-(hands_aabb.position.z + hands_aabb.size.z)) - cam_near,
		},
		"item_transform": {
			"local_position": _vec3_to_arr(active_mount.position if active_mount != null else Vector3.ZERO),
			"local_rotation_deg": _vec3_to_arr(active_mount.rotation_degrees if active_mount != null else Vector3.ZERO),
			"local_scale": _vec3_to_arr(active_mount.scale if active_mount != null else Vector3.ONE),
			"grip_anchor_pos": _vec3_to_arr(anchor.position if anchor != null else Vector3.ZERO),
			"rig_rest_offset": _vec3_to_arr(_fp_rest_pos),
			"camera_space_transform_12": _transform_to_arr12(item_cam_xf),
			"model_camera_space_transform_12": _transform_to_arr12(_fp_camera_space_transform(active_model)),
			"world_transform_12": _transform_to_arr12(item_world_xf),
			"camera_space_aabb": _aabb_to_dict(item_aabb),
			"near_plane_clearance_m": near_clearance,
		},
		"grip_contact": _fp_grip_contact_snapshot(active_model, anchor, resolved.get("grip", {}), side),
		"action": {
			"kind": _fp_action_kind,
			"active": _fp_action_timer > 0.0,
			"phase": _fp_action_phase,
			"elapsed_sec": _fp_action_elapsed,
			"duration_sec": _fp_action_duration,
			"rig_position": _vec3_to_arr(rig_pos),
			"rig_rotation_deg": _vec3_to_arr(rig_rot_deg),
		},
		"bucket_water": {
			"liters": _fp_bucket_liters,
			"max_liters": _fp_bucket_max_liters,
			"fill_ratio": _fp_bucket_liters / maxf(1.0, _fp_bucket_max_liters),
			"visible": _fp_bucket_water_mesh.visible if (_fp_bucket_water_mesh != null and is_instance_valid(_fp_bucket_water_mesh)) else false,
			"surface_local_y": _fp_bucket_water_mesh.position.y if (_fp_bucket_water_mesh != null and is_instance_valid(_fp_bucket_water_mesh)) else _fp_bucket_water_bottom_y,
		},
		"focal_vfx": {
			"enabled": focal_light != null and is_instance_valid(focal_light) and focal_light.visible,
			"kind": str(focal_cfg.get("kind", "")),
			"light_energy": focal_light.light_energy if (focal_light != null and is_instance_valid(focal_light)) else 0.0,
			"color": focal_cfg.get("color", [0.0, 0.0, 0.0, 0.0]),
		},
		"geometry_audit": {
			"box_mesh_count": _count_box_meshes(_fp_viewmodel_root),
			"total_mesh_instances": _count_mesh_instances(_fp_viewmodel_root, false),
			"active_mesh_instances": _count_mesh_instances(active_mount, true) + _count_mesh_instances(_fp_hands_root, true),
			"collider_count": _count_colliders(_fp_viewmodel_root),
		},
		"held_equipment": get_held_equipment_state(),
		"motion_v2_hint": _last_motion_v2_combat_hint.duplicate(true),
	}


func _fp_grip_contact_snapshot(model: Node3D, anchor: Node3D, grip: Dictionary, side: String) -> Dictionary:
	if model == null or anchor == null or grip.is_empty():
		return {}
	var local_point: Vector3 = grip["point"]
	var item_point := _fp_camera_space_transform(model) * local_point
	var hand_point := _fp_camera_space_transform(anchor).origin
	var result := {
		"hand_source": str(_fp_grip_binding["source"]),
		"item_source": str(grip["source"]),
		"side": side,
		"item_local": _vec3_to_arr(local_point),
		"item_camera_space": _vec3_to_arr(item_point),
		"hand_camera_space": _vec3_to_arr(hand_point),
		"alignment_error_m": item_point.distance_to(hand_point),
	}
	if camera != null and model.is_inside_tree() and item_point.z < -camera.near:
		var rect := camera.get_viewport().get_visible_rect()
		if rect.has_area():
			var pixel := camera.unproject_position(model.global_transform * local_point)
			var uv := (pixel - rect.position) / rect.size
			result["item_viewport_uv"] = [uv.x, uv.y]
	for joint: String in ["hand", "fingers"]:
		var mesh := _fp_hand_surface(_fp_hands_bones.get(joint + "." + side))
		if mesh != null:
			var center := _fp_camera_space_transform(mesh) * mesh.mesh.get_aabb().get_center()
			var label := "palm" if joint == "hand" else joint
			result[label + "_camera_space"] = _vec3_to_arr(center)
	return result


func get_viewmodel_root() -> Node3D:
	return _fp_viewmodel_root


## Instant zero-rebuild modular glove layer toggle ("none" | "half_finger" | "full_leather").
## Driven cleanly by SeedWardrobe1pSync when equipping/unequipping hand garments.
func set_fp_glove_style(style: String) -> Dictionary:
	_ensure_fp_viewmodel_rig()
	var norm: String = _normalize_fp_glove_style(style)
	if norm.is_empty():
		return {
			"ok": false,
			"reason": "invalid_glove_style",
			"requested": style,
			"glove_style": _fp_glove_style,
		}
	_fp_glove_style = norm
	var vis_summary: Dictionary = _apply_fp_glove_visibility()
	if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
		_fp_viewmodel_root.set_meta("fp_glove_style", _fp_glove_style)
	return {
		"ok": true,
		"glove_style": _fp_glove_style,
		"v2_modular": _fp_hands_is_v2_modular,
		"layers": vis_summary,
	}


func get_fp_glove_style() -> String:
	return _fp_glove_style


func get_fp_modular_layer_summary() -> Dictionary:
	_ensure_fp_viewmodel_rig()
	var layer_counts: Dictionary = {}
	var visible_counts: Dictionary = {}
	for layer_key_raw: Variant in _fp_modular_layers.keys():
		var lk: String = str(layer_key_raw)
		var arr: Array = _fp_modular_layers[lk] as Array
		var total_c: int = 0
		var vis_c: int = 0
		for n_raw: Variant in arr:
			if n_raw is MeshInstance3D and is_instance_valid(n_raw):
				total_c += 1
				if (n_raw as MeshInstance3D).is_visible_in_tree() or (n_raw as MeshInstance3D).visible:
					vis_c += 1
		layer_counts[lk] = total_c
		visible_counts[lk] = vis_c
	return {
		"v2_modular": _fp_hands_is_v2_modular,
		"glove_style": _fp_glove_style,
		"active_pose": _fp_active_hand_pose,
		"loaded_poses": _fp_pose_nodes.keys(),
		"layer_mesh_counts": layer_counts,
		"layer_visible_counts": visible_counts,
	}


static func _normalize_fp_glove_style(raw_style: String) -> String:
	var k: String = raw_style.strip_edges().to_lower()
	match k:
		"", "none", "bare", "off", "naked", "unequipped":
			return "none"
		"half_finger", "half-finger", "half", "fingerless", "on_a", "on-a":
			return "half_finger"
		"full_leather", "full-leather", "full", "leather", "gauntlet", "on_b", "on-b":
			return "full_leather"
		_:
			return ""


## Character weapon/hand muzzle origin in world space (used for second-pass LOS check).
func get_muzzle_origin() -> Vector3:
	var forward: Vector3 = (Basis(Vector3.UP, _yaw_rad) * Vector3(0.0, 0.0, -1.0)).normalized()
	var height: float = _active_capsule_height * 0.72
	return global_position + Vector3(0.0, height, 0.0) + forward * 0.35


## Low-beam overhead clearance check: refuses standing up into a low beam.
func low_beam_clearance_check(overhead_clearance: float) -> Dictionary:
	var can_stand: bool = overhead_clearance >= standing_capsule_height
	if not can_stand:
		_active_capsule_height = minf(_active_capsule_height, crouch_roll_capsule_height)
	elif _locomotion_state != LocomotionState.ROLLING:
		_active_capsule_height = standing_capsule_height
	return {
		"can_stand": can_stand,
		"overhead_clearance": overhead_clearance,
		"active_capsule_height": _active_capsule_height,
		"requires_crouch": not can_stand,
	}


## Evaluate slope traversal and stair step-up limits.
func evaluate_slope_and_step(
	slope_angle_deg: float,
	step_height: float,
	forward_blocked: bool = false
) -> Dictionary:
	if slope_angle_deg > max_slope_angle_deg:
		_set_locomotion_state(LocomotionState.AIRBORNE)
		return {
			"traversable": false,
			"sliding": true,
			"stepped_up": false,
			"reason": "slope_too_steep",
		}

	if forward_blocked and step_height > 0.0:
		if step_height <= max_step_height:
			_set_locomotion_state(LocomotionState.STEP_UP)
			return {
				"traversable": true,
				"sliding": false,
				"stepped_up": true,
				"step_delta_y": step_height,
				"reason": "step_up_ok",
			}
		return {
			"traversable": false,
			"sliding": false,
			"stepped_up": false,
			"reason": "step_too_high",
		}

	if slope_angle_deg > 1.0:
		_set_locomotion_state(LocomotionState.SLOPE)
	else:
		_set_locomotion_state(LocomotionState.GROUNDED)
	return {
		"traversable": true,
		"sliding": false,
		"stepped_up": false,
		"reason": "walkable",
	}


## Enter wall climbing state.
func enter_climb(wall_normal: Vector3) -> bool:
	if _stamina < 6.0 or wall_normal.length_squared() <= 0.001:
		return false
	_climb_wall_normal = wall_normal.normalized()
	_set_locomotion_state(LocomotionState.CLIMBING)
	return true


func step_climb(vertical_input: float, delta: float) -> Dictionary:
	if _locomotion_state != LocomotionState.CLIMBING:
		return {"climbing": false, "velocity": Vector3.ZERO}
	if _stamina <= 0.5:
		exit_climb()
		return {"climbing": false, "velocity": Vector3.ZERO, "reason": "stamina_depleted"}

	var vy: float = clampf(vertical_input, -1.0, 1.0) * climb_speed
	velocity = Vector3(0.0, vy, 0.0)
	_stamina = maxf(0.0, _stamina - 8.5 * maxf(0.0, delta))
	return {
		"climbing": true,
		"velocity": velocity,
		"stamina": _stamina,
	}


func exit_climb() -> void:
	if _locomotion_state == LocomotionState.CLIMBING:
		_climb_wall_normal = Vector3.ZERO
		_set_locomotion_state(LocomotionState.GROUNDED)


## Swimming & diving state machine driven by water submersion depth.
func update_water_submersion(
	submersion_depth: float,
	dive_pressed: bool,
	surface_pressed: bool,
	delta: float
) -> Dictionary:
	var dt: float = maxf(0.0, delta)
	if submersion_depth < 0.85:
		_breath_sec = minf(max_breath_sec, _breath_sec + 6.0 * dt)
		if _locomotion_state == LocomotionState.SWIMMING or _locomotion_state == LocomotionState.DIVING:
			_set_locomotion_state(LocomotionState.GROUNDED)
		return {
			"in_water": false,
			"state": _locomotion_state,
			"breath_sec": _breath_sec,
		}

	if submersion_depth >= 1.35 and dive_pressed and not surface_pressed:
		_set_locomotion_state(LocomotionState.DIVING)
		_breath_sec = maxf(0.0, _breath_sec - dt)
		velocity.y = -dive_speed
	else:
		_set_locomotion_state(LocomotionState.SWIMMING)
		_breath_sec = minf(max_breath_sec, _breath_sec + 4.0 * dt)
		velocity.y = swim_speed * 0.5 if surface_pressed else 0.0

	return {
		"in_water": true,
		"state": _locomotion_state,
		"breath_sec": _breath_sec,
		"buoyant_vy": velocity.y,
	}


## Trigger directional evade roll with compressed capsule, invulnerability window,
## FOV punch, and instant dodge-cancel out of attack recovery frames.
func trigger_roll(move_dir: Vector3) -> bool:
	if is_mounted():
		return false
	if _ui_focused or _stamina < roll_stamina_cost or _locomotion_state == LocomotionState.ROLLING:
		if not _ui_focused and _locomotion_state == LocomotionState.ROLLING:
			buffer_input_action("roll")
		return false

	# Dodge-cancel out of attack recovery or visual hitstop immediately!
	if _attack_recovery_timer > 0.0:
		_attack_recovery_timer = 0.0
		_hit_stop_timer = 0.0
		_visual_hitstop_timer = 0.0
		_dodge_cancel_count += 1
		dodge_cancelled_attack.emit()

	var dir: Vector3 = move_dir
	dir.y = 0.0
	if dir.length_squared() <= 0.001:
		dir = _get_forward_xz()
	else:
		dir = dir.normalized()

	_stamina = maxf(0.0, _stamina - roll_stamina_cost)
	_roll_dir = dir
	_roll_timer = roll_duration_sec
	_invuln_timer = roll_invuln_sec
	_active_capsule_height = crouch_roll_capsule_height
	velocity.x = _roll_dir.x * roll_speed
	velocity.z = _roll_dir.z * roll_speed
	add_fov_kick(7.5)
	add_camera_shake(0.10, _roll_dir)
	_set_locomotion_state(LocomotionState.ROLLING)
	clear_player_action()
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)
	return true


func is_invulnerable() -> bool:
	return _invuln_timer > 0.0


## Trigger hit-stop freeze window (freezes locomotion & cooldown drift cleanly).
func trigger_hit_stop(duration_sec: float) -> void:
	_hit_stop_timer = maxf(_hit_stop_timer, clampf(duration_sec, 0.0, 0.35))


func is_in_hit_stop() -> bool:
	return _hit_stop_timer > 0.0


func tick_hit_stop(delta: float) -> bool:
	if _hit_stop_timer <= 0.0:
		return false
	_hit_stop_timer = maxf(0.0, _hit_stop_timer - maxf(0.0, delta))
	return _hit_stop_timer > 0.0


## Sample multi-domain intent through PlayerInput and apply movement / roll / camera / attack gates.
func sample_and_apply_intent(
	input_state: Dictionary,
	focus_state: Dictionary,
	camera_state: Dictionary,
	delta: float
) -> Dictionary:
	_ensure_310a_helpers()
	_sim_clock_sec += maxf(0.0, delta)
	set_ui_focused(bool(focus_state.get("ui_focused", false)) or bool(focus_state.get("modal_open", false)))

	var intent: Dictionary = {}
	if _player_input != null and _player_input.has_method("sample_intent"):
		intent = _player_input.call("sample_intent", input_state, focus_state, camera_state)

	if tick_hit_stop(delta):
		if bool(intent.get("roll", false)) and _player_input != null and _player_input.has_method("buffer_action"):
			_player_input.call("buffer_action", "roll", _sim_clock_sec)
		return {
			"intent": intent,
			"hit_stopped": true,
			"velocity": Vector3.ZERO,
			"locomotion_state": _locomotion_state,
		}

	if _roll_timer > 0.0:
		_roll_timer = maxf(0.0, _roll_timer - delta)
		_invuln_timer = maxf(0.0, _invuln_timer - delta)
		if _roll_timer <= 0.0:
			_set_locomotion_state(LocomotionState.GROUNDED)
			_active_capsule_height = standing_capsule_height

	var move_world: Vector3 = intent.get("move_world", Vector3.ZERO) as Vector3
	var buffered_roll: bool = false
	if _player_input != null and _player_input.has_method("consume_buffered_action"):
		buffered_roll = bool(_player_input.call("consume_buffered_action", "roll", _sim_clock_sec))

	if (bool(intent.get("roll", false)) or buffered_roll) and not bool(intent.get("blocked_by_ui_focus", false)):
		trigger_roll(move_world)
	elif _locomotion_state != LocomotionState.ROLLING:
		var speed: float = sprint_speed if bool(intent.get("sprint", false)) else walk_speed
		if _is_turn_based:
			speed *= 0.65
		velocity.x = move_world.x * speed
		velocity.z = move_world.z * speed

	return {
		"intent": intent,
		"hit_stopped": false,
		"velocity": velocity,
		"locomotion_state": _locomotion_state,
	}


## Attempt an aimed attack: rejects when UI is focused OR when muzzle-origin LOS is blocked
## even if the over-the-shoulder camera can see `camera_hit_point`.
func attempt_aimed_attack(
	camera_origin: Vector3,
	camera_hit_point: Vector3,
	focus_state: Dictionary,
	synthetic_blockers: Array = [],
	world_space_state: Variant = null
) -> Dictionary:
	_ensure_310a_helpers()
	if bool(focus_state.get("ui_focused", false)) or bool(focus_state.get("modal_open", false)) or _ui_focused:
		var ui_res: Dictionary = {"hit": false, "reason": "ui_focus_active", "camera_visible": false}
		attack_rejected.emit("ui_focus_active", ui_res)
		return ui_res

	var muzzle: Vector3 = get_muzzle_origin()
	var los: Dictionary = {"can_hit": true, "blocked": false, "camera_visible": true, "reason": "clear"}
	if _combat_camera != null and _combat_camera.has_method("verify_aim_line_of_sight"):
		los = _combat_camera.call(
			"verify_aim_line_of_sight",
			camera_origin,
			camera_hit_point,
			muzzle,
			world_space_state,
			synthetic_blockers
		)

	if not bool(los.get("can_hit", false)):
		var res_blocked: Dictionary = {
			"hit": false,
			"reason": str(los.get("reason", "muzzle_los_blocked")),
			"camera_visible": bool(los.get("camera_visible", false)),
			"blocker_id": str(los.get("blocker_id", "wall")),
		}
		attack_rejected.emit(str(res_blocked["reason"]), res_blocked)
		return res_blocked

	trigger_hit_stop(0.06)
	return {
		"hit": true,
		"reason": "clear",
		"camera_visible": bool(los.get("camera_visible", true)),
		"aim_point": camera_hit_point,
		"muzzle_origin": muzzle,
	}


func _set_locomotion_state(next_state: int) -> void:
	if next_state == _locomotion_state:
		return
	var prev: int = _locomotion_state
	_locomotion_state = next_state
	locomotion_state_changed.emit(prev, next_state)


func _find_interaction_ray() -> InteractionRay:
	var candidate: Node = get_node_or_null("SpringArm3D/Camera3D/InteractionRay")
	if candidate is InteractionRay:
		return candidate as InteractionRay
	var fallback: Node = get_node_or_null("InteractionRay")
	if fallback is InteractionRay:
		return fallback as InteractionRay
	return null


func _ensure_avatar_visual() -> void:
	var existing: Node = get_node_or_null("AvatarVisual")
	if existing is Node3D:
		_avatar_root = existing as Node3D
		if not _avatar_root.child_entered_tree.is_connected(_on_avatar_child_entered):
			_avatar_root.child_entered_tree.connect(_on_avatar_child_entered)
		return

	_avatar_root = Node3D.new()
	_avatar_root.name = "AvatarVisual"

	var body_mesh := MeshInstance3D.new()
	body_mesh.name = "TorsoMesh"
	var capsule := CapsuleMesh.new()
	capsule.radius = capsule_radius
	capsule.height = 1.32
	body_mesh.mesh = capsule
	body_mesh.position = Vector3(0.0, 0.92, 0.0)

	_avatar_body_mat = StandardMaterial3D.new()
	_avatar_body_mat.albedo_color = Color(0.26, 0.33, 0.42, 1.0)
	_avatar_body_mat.roughness = 0.72
	body_mesh.material_override = _avatar_body_mat
	_avatar_root.add_child(body_mesh)

	var cloak_mesh := MeshInstance3D.new()
	cloak_mesh.name = "CloakMantle"
	var box := BoxMesh.new()
	box.size = Vector3(0.76, 0.42, 0.44)
	cloak_mesh.mesh = box
	cloak_mesh.position = Vector3(0.0, 1.24, 0.06)
	var cloak_mat := StandardMaterial3D.new()
	cloak_mat.albedo_color = Color(0.62, 0.24, 0.16, 1.0)
	cloak_mat.roughness = 0.85
	cloak_mesh.material_override = cloak_mat
	_avatar_root.add_child(cloak_mesh)

	add_child(_avatar_root)
	if not _avatar_root.child_entered_tree.is_connected(_on_avatar_child_entered):
		_avatar_root.child_entered_tree.connect(_on_avatar_child_entered)


func _on_avatar_child_entered(_child: Node) -> void:
	_sync_avatar_shadow_mode()


func _sync_avatar_shadow_mode() -> void:
	if _avatar_root == null or not is_instance_valid(_avatar_root):
		return
	# Keep full voxel body active in 1P so the hero casts real dynamic world shadows
	# without clipping into the first-person eye camera.
	_avatar_root.visible = true
	var desired_shadow: int = (
		GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
		if is_first_person()
		else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	)
	var stack: Array[Node] = [_avatar_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is GeometryInstance3D:
			(cur as GeometryInstance3D).cast_shadow = desired_shadow
		for child: Node in cur.get_children():
			stack.append(child)


func _ensure_fp_grip_profiles_loaded() -> void:
	if not _fp_grip_profiles.is_empty():
		return
	var raw_text: String = ""
	if FileAccess.file_exists(FP_GRIP_PROFILES_PATH):
		raw_text = FileAccess.get_file_as_string(FP_GRIP_PROFILES_PATH)
	else:
		var abs_path: String = ProjectSettings.globalize_path(FP_GRIP_PROFILES_PATH)
		if FileAccess.file_exists(abs_path):
			raw_text = FileAccess.get_file_as_string(abs_path)
	if not raw_text.strip_edges().is_empty():
		var parsed: Variant = JSON.parse_string(raw_text)
		if parsed is Dictionary:
			_fp_grip_profiles = parsed as Dictionary
			return
	_fp_grip_profiles = {"schema": "seed_fp_grip_profiles_v1", "slots": {}, "hands_rig": {}, "hand_poses": {}}


func _get_slot_grip_profile(slot_key: String) -> Dictionary:
	_ensure_fp_grip_profiles_loaded()
	if _fp_armory != null and slot_key == _fp_armory.id:
		return {
			"primary_asset_id": _fp_armory.id,
			"grip_socket": _fp_armory.grip_socket(),
			"hand_pose": _fp_active_hand_pose,
		}
	var slots: Dictionary = _fp_grip_profiles.get("slots", {}) as Dictionary
	if slots.has(slot_key) and slots[slot_key] is Dictionary:
		return slots[slot_key] as Dictionary
	var ext_slots: Dictionary = _fp_grip_profiles.get("extended_slots", {}) as Dictionary
	if ext_slots.has(slot_key) and ext_slots[slot_key] is Dictionary:
		return ext_slots[slot_key] as Dictionary
	return {}


func _get_grip_socket_profile(socket_name: String) -> Dictionary:
	_ensure_fp_grip_profiles_loaded()
	var hands_cfg: Dictionary = _fp_grip_profiles.get("hands_rig", {}) as Dictionary
	var sockets: Dictionary = hands_cfg.get("sockets", {}) as Dictionary
	return sockets.get(socket_name, {}) as Dictionary


func _get_grip_socket_side(socket_name: String) -> String:
	var socket_profile := _get_grip_socket_profile(socket_name)
	if socket_profile.has("side"):
		return str(socket_profile["side"]).to_upper()
	if socket_name.ends_with("_L") or socket_name.ends_with(".L"):
		return "L"
	return "R"


func _resolve_slot_action_timeline(slot_key: String, action_kind: String) -> Dictionary:
	var slot_cfg: Dictionary = _get_slot_grip_profile(slot_key)
	var st_cfg: Dictionary = slot_cfg.get("swing_timeline", {}) as Dictionary if (slot_cfg.get("swing_timeline", null) is Dictionary) else {}
	var actions: Dictionary = st_cfg.get("actions", {}) as Dictionary if (st_cfg.get("actions", null) is Dictionary) else {}
	if actions.has(action_kind) and actions[action_kind] is Dictionary:
		return actions[action_kind] as Dictionary
	var def_act: String = str(st_cfg.get("default_action", "swing"))
	if actions.has(def_act) and actions[def_act] is Dictionary:
		return actions[def_act] as Dictionary
	# Fallback action timelines for cross-slot verbs (e.g., triggering pour/cast on any slot)
	match action_kind:
		"pour":
			return {
				"total_duration_sec": 0.36, "windup_sec": 0.06, "strike_sec": 0.14, "follow_through_sec": 0.08, "recovery_sec": 0.08,
				"frame0_pos": [-0.068, 0.020, -0.078], "frame0_rot_deg": [-22.0, 10.0, 22.0],
				"windup_pos": [-0.082, 0.032, -0.098], "windup_rot_deg": [-34.0, 14.0, 32.0],
				"strike_pos": [-0.115, -0.036, -0.142], "strike_rot_deg": [-56.0, 22.0, 48.0],
				"follow_through_pos": [-0.105, -0.048, -0.125], "follow_through_rot_deg": [-62.0, 24.0, 52.0],
				"hand_curl_delta": 0.06,
			}
		"scoop":
			return {
				"total_duration_sec": 0.32, "windup_sec": 0.07, "strike_sec": 0.10, "follow_through_sec": 0.07, "recovery_sec": 0.08,
				"frame0_pos": [-0.042, -0.068, -0.072], "frame0_rot_deg": [18.0, 6.0, -10.0],
				"windup_pos": [-0.038, -0.115, -0.135], "windup_rot_deg": [32.0, 10.0, -16.0],
				"strike_pos": [-0.052, -0.088, -0.170], "strike_rot_deg": [22.0, 12.0, -12.0],
				"follow_through_pos": [-0.028, 0.022, -0.115], "follow_through_rot_deg": [-14.0, 6.0, 6.0],
				"hand_curl_delta": 0.04,
			}
		"cast":
			return {
				"total_duration_sec": 0.34, "windup_sec": 0.06, "strike_sec": 0.10, "follow_through_sec": 0.08, "recovery_sec": 0.10,
				"frame0_pos": [-0.034, 0.050, -0.078], "frame0_rot_deg": [-12.0, 8.0, -6.0],
				"windup_pos": [0.018, 0.072, 0.034], "windup_rot_deg": [16.0, -8.0, -14.0],
				"strike_pos": [-0.070, 0.034, -0.182], "strike_rot_deg": [-28.0, 16.0, -10.0],
				"follow_through_pos": [-0.058, 0.016, -0.148], "follow_through_rot_deg": [-20.0, 14.0, -6.0],
				"hand_curl_delta": 0.06,
			}
		"mine":
			return {
				"total_duration_sec": 0.36, "windup_sec": 0.09, "strike_sec": 0.09, "follow_through_sec": 0.07, "recovery_sec": 0.11,
				"frame0_pos": [0.022, 0.076, 0.036], "frame0_rot_deg": [32.0, -8.0, -12.0],
				"windup_pos": [0.045, 0.145, 0.062], "windup_rot_deg": [52.0, -12.0, -16.0],
				"strike_pos": [-0.088, -0.115, -0.165], "strike_rot_deg": [-68.0, 16.0, 20.0],
				"follow_through_pos": [-0.098, -0.138, -0.140], "follow_through_rot_deg": [-74.0, 18.0, 24.0],
				"hand_curl_delta": 0.10,
			}
		"eat":
			return {
				"total_duration_sec": 0.42, "windup_sec": 0.10, "strike_sec": 0.12, "follow_through_sec": 0.08, "recovery_sec": 0.12,
				"frame0_pos": [-0.068, 0.048, 0.036], "frame0_rot_deg": [14.0, 18.0, 8.0],
				"windup_pos": [-0.120, 0.095, 0.072], "windup_rot_deg": [24.0, 28.0, 12.0],
				"strike_pos": [-0.148, 0.112, 0.092], "strike_rot_deg": [32.0, 32.0, 14.0],
				"follow_through_pos": [-0.115, 0.082, 0.066], "follow_through_rot_deg": [18.0, 22.0, 10.0],
				"hand_curl_delta": 0.08,
			}
		_:
			return {
				"total_duration_sec": 0.30, "windup_sec": 0.06, "strike_sec": 0.09, "follow_through_sec": 0.06, "recovery_sec": 0.09,
				"frame0_pos": [-0.075, 0.042, -0.055], "frame0_rot_deg": [14.0, -16.0, -26.0],
				"windup_pos": [0.055, 0.085, 0.035], "windup_rot_deg": [26.0, -22.0, -34.0],
				"strike_pos": [-0.210, -0.075, -0.155], "strike_rot_deg": [-52.0, 44.0, 56.0],
				"follow_through_pos": [-0.245, -0.115, -0.110], "follow_through_rot_deg": [-62.0, 54.0, 68.0],
				"hand_curl_delta": 0.08,
			}


func _ensure_fp_viewmodel_rig() -> void:
	if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
		return
	_ensure_fp_grip_profiles_loaded()
	if _fp_hydrator == null:
		_fp_hydrator = SeedAssetHydrator.new()

	var host: Node3D = camera if camera != null else (spring_arm if spring_arm != null else self)
	var existing: Node = host.get_node_or_null("FirstPersonViewmodelRoot")
	if existing is Node3D:
		_fp_viewmodel_root = existing as Node3D
		_fp_viewmodel_rig = _fp_viewmodel_root.get_node_or_null("ViewmodelRig") as Node3D
		_fp_hands_root = _fp_viewmodel_rig.get_node_or_null("SculptedHandsRig") as Node3D if _fp_viewmodel_rig != null else null
		_fp_right_grip_anchor = _fp_viewmodel_rig.get_node_or_null("RightGripAnchor") as Node3D if _fp_viewmodel_rig != null else null
		_fp_left_grip_anchor = _fp_viewmodel_rig.get_node_or_null("LeftGripAnchor") as Node3D if _fp_viewmodel_rig != null else null
		return

	_fp_viewmodel_root = Node3D.new()
	_fp_viewmodel_root.name = "FirstPersonViewmodelRoot"
	host.add_child(_fp_viewmodel_root)

	_fp_viewmodel_rig = Node3D.new()
	_fp_viewmodel_rig.name = "ViewmodelRig"
	_fp_viewmodel_rig.position = _fp_rest_pos
	_fp_viewmodel_root.add_child(_fp_viewmodel_rig)

	# 1. Mount Sculpted 1P Arms & Hands Rig (hydrates fp_first_person_arms_hands.glb if on disk,
	#    otherwise builds an articulated multi-segment ArrayMesh bilateral rig -- ZERO BoxMesh!)
	_build_fp_sculpted_hands_rig()

	# 2. Calibrated right & left palm grip anchors aligned directly to the curled hand cavities
	_fp_right_grip_anchor = Node3D.new()
	_fp_right_grip_anchor.name = "RightGripAnchor"
	_fp_viewmodel_rig.add_child(_fp_right_grip_anchor)

	_fp_left_grip_anchor = Node3D.new()
	_fp_left_grip_anchor.name = "LeftGripAnchor"
	_fp_viewmodel_rig.add_child(_fp_left_grip_anchor)

	# 3. Hydrate REAL catalog .glb gear for every hotbar slot via fp_grip_profiles.json
	_fp_viewmodel_nodes.clear()
	_fp_slot_resolved_assets.clear()
	_fp_focal_lights.clear()
	_fp_focal_orbs.clear()

	var slot_order: Array[String] = [
		"sword",
		"bucket",
		"water_staff",
		"fire_staff",
		"pickaxe",
		"ration",
		"lantern",
		"map",
		"empty",
	]
	for slot_key: String in slot_order:
		_mount_fp_slot(slot_key)

	# Mount extended weapon slots (e.g. bow) onto their matching R/L grip anchor
	var ext_slots: Dictionary = _fp_grip_profiles.get("extended_slots", {}) as Dictionary
	for ext_key_raw: Variant in ext_slots.keys():
		var ext_key: String = str(ext_key_raw)
		if _fp_viewmodel_nodes.has(ext_key):
			continue
		_mount_fp_slot(ext_key)

	_sync_fp_focal_lights()
	_apply_fp_hand_pose(_fp_active_hand_pose, 0.0)
	_bind_fp_active_grip()
	_apply_fp_glove_visibility()
	_fp_viewmodel_root.visible = is_first_person()


func _resolve_existing_catalog_glbs(asset_id: String) -> Array[Dictionary]:
	var clean_id: String = asset_id.strip_edges()
	var variants: Array[Dictionary] = []
	if clean_id.is_empty():
		return variants
	var search_dirs: Array[Array] = [
		["catalog", "res://assets/catalog"],
		["m1_samples", "res://assets/m1_samples"],
		["spike", "res://assets/spike"],
	]
	for pair: Array in search_dirs:
		var src_name: String = str(pair[0])
		var dir_path: String = str(pair[1])
		var cand_glb: String = dir_path.path_join("%s.glb" % clean_id)
		var abs_glb: String = ProjectSettings.globalize_path(cand_glb)
		if FileAccess.file_exists(cand_glb) or FileAccess.file_exists(abs_glb) or ResourceLoader.exists(cand_glb):
			var cand_meta: String = dir_path.path_join("%s.meta.json" % clean_id)
			var abs_meta: String = ProjectSettings.globalize_path(cand_meta)
			var has_meta: bool = FileAccess.file_exists(cand_meta) or FileAccess.file_exists(abs_meta)
			variants.append({
				"asset_id": clean_id,
				"source": src_name,
				"glb_path": cand_glb,
				"meta_path": cand_meta if has_meta else "",
			})
	return variants


func _hydrate_fp_asset(asset_id: String, node_name: String) -> Dictionary:
	for variant: Dictionary in _resolve_existing_catalog_glbs(asset_id):
		var item := _instantiate_real_fp_glb(variant, node_name)
		if bool(item.get("ok", false)):
			return item
	return {"ok": false}


func _instantiate_real_fp_glb(resolved: Dictionary, node_name: String) -> Dictionary:
	var asset_id: String = str(resolved.get("asset_id", ""))
	var glb_path: String = str(resolved.get("glb_path", ""))
	var meta_path: String = str(resolved.get("meta_path", ""))

	if _fp_hydrator == null:
		_fp_hydrator = SeedAssetHydrator.new()

	var hyd: Dictionary = _fp_hydrator.hydrate_asset(asset_id, null, Transform3D.IDENTITY, {
		"glb_path": glb_path,
		"meta_path": meta_path,
		"collision": false,
		"dynamic_body": true,
		"forbid_temp_fallback": true,
		"node_name": node_name,
	})
	var hyd_node: Variant = hyd.get("node", null)
	var hyd_from: String = str(hyd.get("hydrated_from", "fallback"))
	if bool(hyd.get("ok", false)) and hyd_node is Node3D and hyd_from != "fallback":
		var real_root: Node3D = hyd_node as Node3D
		real_root.set_meta("glb_path", glb_path)
		real_root.set_meta("entry_id", asset_id)
		real_root.set_meta("asset_id", asset_id)
		real_root.set_meta("hydrated_from", str(resolved.get("source", hyd_from)))
		_strip_fp_shadows_and_colliders(real_root)
		return {
			"ok": true,
			"node": real_root,
			"asset_id": asset_id,
			"glb_path": glb_path,
			"source": str(resolved.get("source", hyd_from)),
			"meta": hyd.get("meta", {}) as Dictionary,
			"bounds": hyd.get("bounds", AABB()) as AABB,
		}
	if hyd_node is Node and is_instance_valid(hyd_node):
		(hyd_node as Node).free()

	# Secondary direct ResourceLoader path for imported PackedScene GLBs
	if ResourceLoader.exists(glb_path):
		var loaded: Resource = ResourceLoader.load(glb_path)
		if loaded is PackedScene:
			var inst: Node = (loaded as PackedScene).instantiate()
			if inst is Node3D:
				var inst3d: Node3D = inst as Node3D
				inst3d.name = node_name
				inst3d.set_meta("glb_path", glb_path)
				inst3d.set_meta("entry_id", asset_id)
				inst3d.set_meta("asset_id", asset_id)
				inst3d.set_meta("hydrated_from", str(resolved.get("source", "catalog")))
				_strip_fp_shadows_and_colliders(inst3d)
				return {
					"ok": true,
					"node": inst3d,
					"asset_id": asset_id,
					"glb_path": glb_path,
					"source": str(resolved.get("source", "catalog")),
					"meta": hyd.get("meta", {}) as Dictionary,
					"bounds": _compute_local_aabb(inst3d),
				}
			if inst != null:
				inst.free()

	return {"ok": false}


func _strip_fp_shadows_and_colliders(root_node: Node) -> void:
	if root_node == null:
		return
	var to_remove: Array[Node] = []
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is CollisionObject3D or cur is CollisionShape3D:
			to_remove.append(cur)
			continue
		if cur is GeometryInstance3D:
			(cur as GeometryInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for child: Node in cur.get_children():
			stack.append(child)
	for rm: Node in to_remove:
		if is_instance_valid(rm):
			if rm.get_parent() != null:
				rm.get_parent().remove_child(rm)
			rm.free()


func _build_fp_sculpted_hands_rig() -> void:
	_fp_hands_bones.clear()
	_fp_pose_nodes.clear()
	_fp_pose_bones.clear()
	_fp_pose_meta.clear()
	_fp_modular_layers = {
		"bare_hands": [],
		"bare_wrist_strap": [],
		"sleeve_cuff": [],
		"glove_half_finger": [],
		"glove_full_leather": [],
	}
	_fp_hands_is_v2_modular = false

	var hands_cfg: Dictionary = _fp_grip_profiles.get("hands_rig", {}) as Dictionary
	_fp_hands_asset_id = str(hands_cfg.get("asset_id", "fp_first_person_arms_hands"))
	_fp_hands_mount_offset = _parse_fp_vec3(hands_cfg.get("mount_offset", null), Vector3.ZERO)

	_fp_hands_root = Node3D.new()
	_fp_hands_root.name = "SculptedHandsRig"
	_fp_viewmodel_rig.add_child(_fp_hands_root)

	# 1. Prefer real 0.004m sculpted modular GLB (`fp_first_person_arms_hands.glb`) + companion pose GLBs
	var inst_res := _hydrate_fp_asset(_fp_hands_asset_id, "FirstPersonSculptedArmsGLB")
	if bool(inst_res.get("ok", false)):
		var arms_glb := _mount_fp_hand_pose("weapon_grip", inst_res)
		_fp_hands_mount_offset = arms_glb.position
		_fp_hands_source = "%s_glb" % str(inst_res.get("source", "catalog"))
		_fp_hands_glb_path = str(inst_res.get("glb_path", ""))
		_fp_hands_root.set_meta("glb_path", _fp_hands_glb_path)
		_fp_hands_root.set_meta("entry_id", _fp_hands_asset_id)
		_fp_viewmodel_root.set_meta("fp_hands_glb", _fp_hands_glb_path)
		_fp_viewmodel_root.set_meta("fp_hands_asset_id", _fp_hands_asset_id)
		_fp_hands_bones = _fp_pose_bones["weapon_grip"] as Dictionary

		# Hydrate companion pose GLBs once for zero-rebuild pose switching.
		var pose_assets: Dictionary = hands_cfg.get("pose_assets", {})
		for pose_key: String in pose_assets:
			if _fp_pose_nodes.has(pose_key):
				continue
			var pose_asset_id: String = str(pose_assets[pose_key]).strip_edges()
			if pose_asset_id.is_empty() or pose_asset_id == _fp_hands_asset_id:
				continue
			var pose_inst := _hydrate_fp_asset(pose_asset_id, "PoseRig_%s" % pose_key)
			if bool(pose_inst.get("ok", false)):
				_mount_fp_hand_pose(pose_key, pose_inst).visible = false
		_apply_fp_glove_visibility()
		return

	# 2. Clean articulated sculpted multi-segment bilateral ArrayMesh fallback (ZERO BoxMesh!)
	_fp_hands_source = "sculpted_procedural_arraymesh"
	_fp_hands_glb_path = ""
	var style_cfg: Dictionary = hands_cfg.get("fallback_style", {}) as Dictionary
	var col_sleeve: Color = _parse_fp_color(style_cfg.get("sleeve_color", null), Color(0.165, 0.263, 0.400, 1.0))
	var col_gold: Color = _parse_fp_color(style_cfg.get("sleeve_gold_trim", null), Color(0.898, 0.733, 0.322, 1.0))
	var col_linen: Color = _parse_fp_color(style_cfg.get("linen_cuff_color", null), Color(0.894, 0.855, 0.776, 1.0))
	var col_leather: Color = _parse_fp_color(style_cfg.get("vambrace_leather_color", null), Color(0.424, 0.243, 0.137, 1.0))
	var col_strap: Color = _parse_fp_color(style_cfg.get("vambrace_strap_color", null), Color(0.216, 0.114, 0.063, 1.0))
	var col_stitch: Color = _parse_fp_color(style_cfg.get("vambrace_stitch_color", null), Color(0.843, 0.765, 0.616, 1.0))
	var col_brass: Color = _parse_fp_color(style_cfg.get("brass_buckle_color", null), Color(0.831, 0.643, 0.243, 1.0))
	var col_skin: Color = _parse_fp_color(style_cfg.get("skin_color", null), Color(0.890, 0.706, 0.565, 1.0))
	var col_knuckle: Color = _parse_fp_color(style_cfg.get("skin_knuckle_color", null), Color(0.863, 0.604, 0.482, 1.0))

	var mat_fabric := StandardMaterial3D.new()
	mat_fabric.vertex_color_use_as_albedo = true
	mat_fabric.roughness = 0.86
	mat_fabric.metallic = 0.02

	var mat_leather := StandardMaterial3D.new()
	mat_leather.vertex_color_use_as_albedo = true
	mat_leather.roughness = 0.72
	mat_leather.metallic = 0.04

	var mat_metal := StandardMaterial3D.new()
	mat_metal.vertex_color_use_as_albedo = true
	mat_metal.roughness = 0.28
	mat_metal.metallic = 0.86

	var mat_skin := StandardMaterial3D.new()
	mat_skin.vertex_color_use_as_albedo = true
	mat_skin.roughness = 0.60
	mat_skin.metallic = 0.0

	for side: String in ["R", "L"]:
		var sgn: float = 1.0 if side == "R" else -1.0
		var elbow_pos: Vector3 = Vector3(0.270 * sgn, -0.258 if side == "R" else -0.270, -0.228 if side == "R" else -0.216)
		var wrist_pos: Vector3 = Vector3(0.180 * sgn, -0.186 if side == "R" else -0.198, -0.456 if side == "R" else -0.444)
		var hand_pos: Vector3 = Vector3(0.168 * sgn, -0.180 if side == "R" else -0.192, -0.480 if side == "R" else -0.468)

		var forearm_bone := Node3D.new()
		forearm_bone.name = "forearm.%s" % side
		forearm_bone.position = elbow_pos
		_fp_hands_root.add_child(forearm_bone)
		_fp_hands_bones["forearm.%s" % side] = forearm_bone
		_fp_hands_bones["forearm.%s_base_pos" % side] = elbow_pos

		var arm_rel: Vector3 = wrist_pos - elbow_pos
		var arm_dir: Vector3 = arm_rel.normalized()
		var arm_len: float = arm_rel.length()

		# Tailored royal-blue sleeve + gold cuff embroidery + folded cream linen liner
		var st_sleeve := SurfaceTool.new()
		st_sleeve.begin(Mesh.PRIMITIVE_TRIANGLES)
		_append_sculpted_tube_segment(st_sleeve, -arm_dir * 0.020, arm_dir * (arm_len * 0.42), 0.046, 0.042, 10, col_sleeve, col_sleeve.darkened(0.12))
		_append_sculpted_tube_segment(st_sleeve, arm_dir * (arm_len * 0.41), arm_dir * (arm_len * 0.48), 0.045, 0.043, 10, col_linen, col_linen.darkened(0.08))
		st_sleeve.generate_normals()
		var mi_sleeve := _make_fp_array_mesh_instance("Sleeve_%s" % side, st_sleeve.commit(), mat_fabric)
		forearm_bone.add_child(mi_sleeve)

		# Stitched boiled-leather vambrace + rolled welt rims + twin dark straps
		var st_bracer := SurfaceTool.new()
		st_bracer.begin(Mesh.PRIMITIVE_TRIANGLES)
		_append_sculpted_tube_segment(st_bracer, arm_dir * (arm_len * 0.47), arm_dir * (arm_len * 0.92), 0.042, 0.036, 10, col_leather, col_leather.darkened(0.16))
		_append_sculpted_tube_segment(st_bracer, arm_dir * (arm_len * 0.47), arm_dir * (arm_len * 0.51), 0.0445, 0.044, 10, col_strap, col_strap)
		_append_sculpted_tube_segment(st_bracer, arm_dir * (arm_len * 0.62), arm_dir * (arm_len * 0.68), 0.0435, 0.0425, 10, col_strap, col_strap)
		_append_sculpted_tube_segment(st_bracer, arm_dir * (arm_len * 0.79), arm_dir * (arm_len * 0.85), 0.0405, 0.0395, 10, col_strap, col_strap)
		_append_sculpted_tube_segment(st_bracer, arm_dir * (arm_len * 0.89), arm_dir * (arm_len * 0.93), 0.0385, 0.0380, 10, col_stitch, col_strap)
		st_bracer.generate_normals()
		var mi_bracer := _make_fp_array_mesh_instance("LeatherVambrace_%s" % side, st_bracer.commit(), mat_leather)
		forearm_bone.add_child(mi_bracer)

		# Gold cuff trim ring + twin sculpted brass strap buckles
		var st_brass := SurfaceTool.new()
		st_brass.begin(Mesh.PRIMITIVE_TRIANGLES)
		_append_sculpted_tube_segment(st_brass, arm_dir * (arm_len * 0.395), arm_dir * (arm_len * 0.422), 0.0448, 0.0444, 10, col_gold, col_brass)
		var dorsal_off: Vector3 = Vector3(0.022 * sgn, 0.036, 0.004)
		_append_faceted_octahedron(st_brass, arm_dir * (arm_len * 0.65) + dorsal_off, Vector3(0.011, 0.007, 0.013), col_brass)
		_append_faceted_octahedron(st_brass, arm_dir * (arm_len * 0.82) + dorsal_off * 0.92, Vector3(0.010, 0.007, 0.012), col_brass)
		st_brass.generate_normals()
		var mi_brass := _make_fp_array_mesh_instance("BrassBuckles_%s" % side, st_brass.commit(), mat_metal)
		forearm_bone.add_child(mi_brass)

		# Anatomical wrist -> cupped palm -> articulated thumb + 4 individually sculpted 3-phalanx fingers
		var wrist_bone := Node3D.new()
		wrist_bone.name = "wrist.%s" % side
		wrist_bone.position = arm_rel
		forearm_bone.add_child(wrist_bone)
		_fp_hands_bones["wrist.%s" % side] = wrist_bone

		var hand_bone := Node3D.new()
		hand_bone.name = "hand.%s" % side
		hand_bone.position = hand_pos - wrist_pos
		wrist_bone.add_child(hand_bone)
		_fp_hands_bones["hand.%s" % side] = hand_bone

		var st_palm := SurfaceTool.new()
		st_palm.begin(Mesh.PRIMITIVE_TRIANGLES)
		# Wrist transition & sculpted cupped palm body
		_append_sculpted_tube_segment(st_palm, Vector3(0.0, 0.0, 0.024), Vector3(-0.012 * sgn, 0.004, -0.006), 0.028, 0.031, 10, col_skin.darkened(0.05), col_skin)
		_append_sculpted_oval_limb(st_palm, Vector3(-0.010 * sgn, 0.002, -0.004), Vector3(-0.026 * sgn, 0.008, -0.068), Vector2(0.034, 0.021), Vector2(0.037, 0.018), 10, col_skin, col_knuckle)
		st_palm.generate_normals()
		var mi_palm := _make_fp_array_mesh_instance("SculptedPalm_%s" % side, st_palm.commit(), mat_skin)
		hand_bone.add_child(mi_palm)

		# Opposable 2-segment thumb
		var thumb_bone := Node3D.new()
		thumb_bone.name = "thumb.%s" % side
		thumb_bone.position = Vector3(-0.030 * sgn, 0.014, -0.016)
		hand_bone.add_child(thumb_bone)
		_fp_hands_bones["thumb.%s" % side] = thumb_bone

		var st_thumb := SurfaceTool.new()
		st_thumb.begin(Mesh.PRIMITIVE_TRIANGLES)
		var th_j1 := Vector3(-0.018 * sgn, 0.012, -0.032)
		var th_tip := Vector3(-0.008 * sgn, 0.002, -0.062)
		_append_sculpted_tube_segment(st_thumb, Vector3.ZERO, th_j1, 0.0115, 0.0095, 8, col_skin, col_knuckle)
		_append_sculpted_tube_segment(st_thumb, th_j1, th_tip, 0.0095, 0.0072, 8, col_knuckle, col_skin.lightened(0.06))
		st_thumb.generate_normals()
		var mi_thumb := _make_fp_array_mesh_instance("SculptedThumb_%s" % side, st_thumb.commit(), mat_skin)
		thumb_bone.add_child(mi_thumb)

		# 4 individually separated 3-phalanx curled fingers (Index, Middle, Ring, Pinky)
		var fingers_bone := Node3D.new()
		fingers_bone.name = "fingers.%s" % side
		fingers_bone.position = Vector3(-0.024 * sgn, 0.010, -0.068)
		hand_bone.add_child(fingers_bone)
		_fp_hands_bones["fingers.%s" % side] = fingers_bone

		var st_fingers := SurfaceTool.new()
		st_fingers.begin(Mesh.PRIMITIVE_TRIANGLES)
		var finger_specs: Array[Array] = [
			# [lateral_offset_y, radius_m, len_prox, len_mid, len_dist]
			[0.024, 0.0086, 0.032, 0.024, 0.018], # Index
			[0.008, 0.0088, 0.035, 0.026, 0.019], # Middle
			[-0.008, 0.0084, 0.032, 0.024, 0.018], # Ring
			[-0.023, 0.0074, 0.026, 0.019, 0.015], # Pinky
		]
		for f_idx: int in range(finger_specs.size()):
			var fspec: Array = finger_specs[f_idx]
			var fy: float = float(fspec[0])
			var fr: float = float(fspec[1])
			var l1: float = float(fspec[2])
			var l2: float = float(fspec[3])
			var l3: float = float(fspec[4])
			var p0 := Vector3(0.004 * sgn * float(f_idx - 1), fy, 0.0)
			var p1 := p0 + Vector3(-0.012 * sgn, -0.003, -l1)
			var p2 := p1 + Vector3(-0.018 * sgn, -0.012, -l2 * 0.55)
			var p3 := p2 + Vector3(0.004 * sgn, -0.014, l3 * 0.45)
			_append_sculpted_tube_segment(st_fingers, p0, p1, fr, fr * 0.90, 7, col_knuckle, col_skin)
			_append_sculpted_tube_segment(st_fingers, p1, p2, fr * 0.90, fr * 0.80, 7, col_skin, col_knuckle)
			_append_sculpted_tube_segment(st_fingers, p2, p3, fr * 0.80, fr * 0.66, 7, col_knuckle, col_skin.lightened(0.07))
		st_fingers.generate_normals()
		var mi_fingers := _make_fp_array_mesh_instance("SculptedFingers_%s" % side, st_fingers.commit(), mat_skin)
		fingers_bone.add_child(mi_fingers)


func _mount_fp_hand_pose(pose_key: String, instance: Dictionary) -> Node3D:
	var node: Node3D = instance["node"]
	var metadata: Dictionary = instance.get("meta", {})
	var view_config: Dictionary = metadata.get("viewConfig", {})
	node.position = _parse_fp_vec3(view_config.get("cameraMountOffset"), _fp_hands_mount_offset)
	_fp_hands_root.add_child(node)
	_fp_pose_nodes[pose_key] = node
	_fp_pose_bones[pose_key] = _collect_fp_hand_bones(node)
	_fp_pose_meta[pose_key] = metadata
	_index_fp_modular_layers(node)
	_fp_hands_is_v2_modular = _fp_hands_is_v2_modular or str(metadata.get("exportStrategy", "")) == "modular_fp_hands_v2"
	return node


func _collect_fp_hand_bones(root_node: Node) -> Dictionary:
	var out: Dictionary = {}
	if root_node == null:
		return out
	var canonical_map: Dictionary = {
		"forearm.R": "forearm.R", "forearm_R": "forearm.R",
		"wrist.R": "wrist.R", "wrist_R": "wrist.R",
		"hand.R": "hand.R", "hand_R": "hand.R",
		"thumb.R": "thumb.R", "thumb_R": "thumb.R",
		"fingers.R": "fingers.R", "fingers_R": "fingers.R",
		"forearm.L": "forearm.L", "forearm_L": "forearm.L",
		"wrist.L": "wrist.L", "wrist_L": "wrist.L",
		"hand.L": "hand.L", "hand_L": "hand.L",
		"thumb.L": "thumb.L", "thumb_L": "thumb.L",
		"fingers.L": "fingers.L", "fingers_L": "fingers.L",
	}
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and canonical_map.has(cur.name):
			var ckey: String = str(canonical_map[cur.name])
			out[ckey] = cur
			out[ckey + "_base_pos"] = (cur as Node3D).position
			out[ckey + "_base_rotation_deg"] = (cur as Node3D).rotation_degrees
		for child: Node in cur.get_children():
			stack.append(child)
	return out


func _index_fp_hand_bones(root_node: Node) -> void:
	_fp_hands_bones = _collect_fp_hand_bones(root_node)


func _index_fp_modular_layers(root_node: Node) -> void:
	if root_node == null:
		return
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var nlow: String = mi.name.to_lower()
			if nlow.begins_with("barehands"):
				(_fp_modular_layers["bare_hands"] as Array).append(mi)
				_fp_hands_is_v2_modular = true
			elif nlow.begins_with("barewriststrap") or nlow.begins_with("barewristbuckle"):
				(_fp_modular_layers["bare_wrist_strap"] as Array).append(mi)
				_fp_hands_is_v2_modular = true
			elif nlow.begins_with("sleevecuff") or nlow.begins_with("linencuff") or nlow.begins_with("sleevetrim"):
				(_fp_modular_layers["sleeve_cuff"] as Array).append(mi)
				_fp_hands_is_v2_modular = true
			elif nlow.begins_with("glovehalffinger"):
				(_fp_modular_layers["glove_half_finger"] as Array).append(mi)
				_fp_hands_is_v2_modular = true
			elif nlow.begins_with("glovefullleather"):
				(_fp_modular_layers["glove_full_leather"] as Array).append(mi)
				_fp_hands_is_v2_modular = true
		for child: Node in cur.get_children():
			stack.append(child)


func _apply_fp_glove_visibility() -> Dictionary:
	var vis_counts: Dictionary = {
		"bare_hands": 0,
		"bare_wrist_strap": 0,
		"sleeve_cuff": 0,
		"glove_half_finger": 0,
		"glove_full_leather": 0,
	}
	var want_bare_strap: bool = (_fp_glove_style == "none")
	var want_half: bool = (_fp_glove_style == "half_finger")
	var want_full: bool = (_fp_glove_style == "full_leather")

	for layer_key: String in vis_counts.keys():
		var arr: Array = _fp_modular_layers.get(layer_key, []) as Array
		var show_flag: bool = true
		match layer_key:
			"bare_hands", "sleeve_cuff":
				show_flag = true
			"bare_wrist_strap":
				show_flag = want_bare_strap
			"glove_half_finger":
				show_flag = want_half
			"glove_full_leather":
				show_flag = want_full
		for n_raw: Variant in arr:
			if n_raw is MeshInstance3D and is_instance_valid(n_raw):
				var mi: MeshInstance3D = n_raw as MeshInstance3D
				mi.visible = show_flag
				if show_flag:
					vis_counts[layer_key] = int(vis_counts[layer_key]) + 1
	return vis_counts


func _apply_fp_hand_pose(pose_name: String, curl_delta: float = 0.0) -> void:
	if _fp_armory != null:
		_fp_armory.restore_hands()
	var poses: Dictionary = _fp_grip_profiles.get("hand_poses", {}) as Dictionary
	var pose: Dictionary = poses.get(pose_name, poses.get("open_idle", {})) as Dictionary
	if pose.is_empty():
		return

	# Activate pre-sculpted 0.004m modular pose GLB when loaded (O(1) visibility switch, 0 rebuilds!)
	_fp_active_pose_node = null
	_fp_active_pose_is_baked = false
	if not _fp_pose_nodes.is_empty():
		var active_key: String = pose_name if _fp_pose_nodes.has(pose_name) else ("weapon_grip" if _fp_pose_nodes.has("weapon_grip") else str(_fp_pose_nodes.keys()[0]))
		var active_node: Node3D = _fp_pose_nodes.get(active_key, null) as Node3D
		for pk_raw: Variant in _fp_pose_nodes.keys():
			var pk: String = str(pk_raw)
			var pn: Node3D = _fp_pose_nodes[pk] as Node3D
			if pn != null and is_instance_valid(pn):
				pn.visible = (pk == active_key)
		if active_node != null and is_instance_valid(active_node) and _fp_hands_root != null:
			_fp_active_pose_node = active_node
			# Keep active visible pose at child index 0 so find_child("LOD0") always resolves active pose!
			if active_node.get_index() != 0:
				_fp_hands_root.move_child(active_node, 0)
			if _fp_pose_bones.has(active_key):
				_fp_hands_bones = _fp_pose_bones[active_key] as Dictionary
			_fp_active_pose_is_baked = bool(pose.get("baked_in_camera_space", false)) and active_key == pose_name

	if _fp_active_pose_is_baked:
		# Keep the GLB's bind transforms and layer action curl on the gripping hand.
		var slot := _get_slot_grip_profile(_fp_active_item_id)
		var grip_side := _get_grip_socket_side(str(slot.get("grip_socket", "weapon_grip_R")))
		for side: String in ["R", "L"]:
			var forearm_key := "forearm." + side
			var forearm: Node3D = _fp_hands_bones.get(forearm_key)
			if forearm != null:
				forearm.position = _fp_hands_bones[forearm_key + "_base_pos"]
				forearm.visible = side == "R" or _fp_armory != null or bool(pose.get("show_left_hand", true))
			var curl: float = curl_delta if side == grip_side else 0.0
			var curl_sign: float = 1.0 if side == "R" else -1.0
			var rotations := {
				"wrist": Vector3.ZERO,
				"fingers": Vector3(-18.0, 8.0 * curl_sign, 0.0) * curl,
				"thumb": Vector3(0.0, 10.0 * curl_sign, -6.0 * curl_sign) * curl,
			}
			for joint: String in rotations:
				var key := joint + "." + side
				var bone: Node3D = _fp_hands_bones.get(key)
				if bone != null:
					bone.rotation_degrees = (_fp_hands_bones[key + "_base_rotation_deg"] as Vector3) + (rotations[joint] as Vector3)
		return

	var r_off: Vector3 = _parse_fp_vec3(pose.get("right_arm_offset", null), Vector3.ZERO)
	var l_off: Vector3 = _parse_fp_vec3(pose.get("left_arm_offset", null), Vector3.ZERO)
	var r_wrist_deg: Vector3 = _parse_fp_vec3(pose.get("right_wrist_rot_deg", null), Vector3.ZERO)
	var l_wrist_deg: Vector3 = _parse_fp_vec3(pose.get("left_wrist_rot_deg", null), Vector3.ZERO)
	var r_curl: float = clampf(float(pose.get("right_finger_curl", 0.5)) + curl_delta, 0.0, 1.2)
	var l_curl: float = clampf(float(pose.get("left_finger_curl", 0.35)), 0.0, 1.2)
	var r_thumb: float = clampf(float(pose.get("right_thumb_oppose", 0.5)) + curl_delta * 0.4, 0.0, 1.2)
	var l_thumb: float = clampf(float(pose.get("left_thumb_oppose", 0.35)), 0.0, 1.2)

	var fa_r2: Node3D = _fp_hands_bones.get("forearm.R", null) as Node3D
	if fa_r2 != null and is_instance_valid(fa_r2):
		var base_r: Vector3 = _fp_hands_bones.get("forearm.R_base_pos", fa_r2.position) as Vector3
		fa_r2.position = base_r + r_off
	var fa_l2: Node3D = _fp_hands_bones.get("forearm.L", null) as Node3D
	if fa_l2 != null and is_instance_valid(fa_l2):
		var base_l: Vector3 = _fp_hands_bones.get("forearm.L_base_pos", fa_l2.position) as Vector3
		fa_l2.position = base_l + l_off
		fa_l2.visible = _fp_armory != null or bool(pose.get("show_left_hand", true))

	var wr_r2: Node3D = _fp_hands_bones.get("wrist.R", null) as Node3D
	if wr_r2 != null and is_instance_valid(wr_r2):
		wr_r2.rotation_degrees = r_wrist_deg
	var wr_l2: Node3D = _fp_hands_bones.get("wrist.L", null) as Node3D
	if wr_l2 != null and is_instance_valid(wr_l2):
		wr_l2.rotation_degrees = l_wrist_deg

	var fi_r2: Node3D = _fp_hands_bones.get("fingers.R", null) as Node3D
	if fi_r2 != null and is_instance_valid(fi_r2):
		fi_r2.rotation_degrees = Vector3((r_curl - 0.5) * -32.0, (r_curl - 0.5) * 18.0, 0.0)
	var fi_l2: Node3D = _fp_hands_bones.get("fingers.L", null) as Node3D
	if fi_l2 != null and is_instance_valid(fi_l2):
		fi_l2.rotation_degrees = Vector3((l_curl - 0.5) * -32.0, (l_curl - 0.5) * -18.0, 0.0)

	var th_r2: Node3D = _fp_hands_bones.get("thumb.R", null) as Node3D
	if th_r2 != null and is_instance_valid(th_r2):
		th_r2.rotation_degrees = Vector3(0.0, (r_thumb - 0.5) * 26.0, (r_thumb - 0.5) * -16.0)
	var th_l2: Node3D = _fp_hands_bones.get("thumb.L", null) as Node3D
	if th_l2 != null and is_instance_valid(th_l2):
		th_l2.rotation_degrees = Vector3(0.0, (l_thumb - 0.5) * -26.0, (l_thumb - 0.5) * 16.0)


func _select_fp_slot_asset(slot_key: String, item_id: String) -> void:
	if slot_key == "empty":
		return
	var slot := _get_slot_grip_profile(slot_key)
	var primary_id := str(slot.get("primary_asset_id", ""))
	var fallback_ids: Array = slot.get("fallback_asset_ids", [])
	var selected_id: String = item_id if fallback_ids.has(item_id) else primary_id
	var resolved: Dictionary = _fp_slot_resolved_assets.get(slot_key, {})
	if selected_id != str(resolved.get("requested_id", "")):
		_mount_fp_slot(slot_key, selected_id)


func _mount_fp_slot(slot_key: String, requested_id: String = "") -> void:
	var old_mount: Node3D = _fp_viewmodel_nodes.get(slot_key)
	if old_mount != null:
		old_mount.get_parent().remove_child(old_mount)
		old_mount.queue_free()
	var slot := _get_slot_grip_profile(slot_key)
	var side := _get_grip_socket_side(str(slot.get("grip_socket", "weapon_grip_R")))
	var grip_anchor: Node3D = _fp_left_grip_anchor if side == "L" else _fp_right_grip_anchor
	var mount := _build_fp_slot_mount(slot_key, requested_id)
	mount.visible = slot_key == _fp_active_item_id
	grip_anchor.add_child(mount)
	_fp_viewmodel_nodes[slot_key] = mount


func _build_fp_slot_mount(slot_key: String, requested_id: String) -> Node3D:
	var mount := Node3D.new()
	mount.name = "SlotMount_%s" % slot_key
	var slot_cfg: Dictionary = _get_slot_grip_profile(slot_key)

	if slot_key == "empty":
		_fp_slot_resolved_assets[slot_key] = {
			"asset_id": _fp_hands_asset_id,
			"glb_path": _fp_hands_glb_path,
			"source": _fp_hands_source,
			"used_fallback": false,
		}
		return mount

	var primary_id: String = str(slot_cfg.get("primary_asset_id", "")).strip_edges()
	var selected_id: String = primary_id if requested_id.is_empty() else requested_id
	var candidates: Array[String] = [selected_id]
	if primary_id != selected_id:
		candidates.append(primary_id)
	var fb_raw: Variant = slot_cfg.get("fallback_asset_ids", [])
	if fb_raw is Array:
		for fb: Variant in (fb_raw as Array):
			var fb_id: String = str(fb).strip_edges()
			if not fb_id.is_empty() and not candidates.has(fb_id):
				candidates.append(fb_id)

	var resolved: Dictionary = {}
	var model: Node3D = null
	for cand_id: String in candidates:
		var inst := _hydrate_fp_asset(cand_id, "RealGLB_%s" % cand_id)
		if bool(inst.get("ok", false)):
			model = inst["node"]
			var source := str(inst["source"])
			resolved = {
				"asset_id": inst["asset_id"], "glb_path": inst["glb_path"], "source": source,
				"used_fallback": cand_id != primary_id or source != "catalog", "meta": inst["meta"],
			}
			mount.set_meta("glb_path", inst["glb_path"])
			mount.set_meta("asset_id", inst["asset_id"])
			mount.set_meta("entry_id", inst["asset_id"])
			mount.set_meta("hydrated_from", source)
			break

	if model == null:
		# Sculpted non-BoxMesh ArrayMesh emergency fallback (only if running without baked catalog)
		model = _build_fp_sculpted_arraymesh_fallback(slot_key)
		resolved = {
			"asset_id": primary_id,
			"glb_path": "",
			"source": "sculpted_procedural_arraymesh",
			"used_fallback": true,
			"meta": {},
		}
	mount.add_child(model)
	var pose_meta: Dictionary = _fp_pose_meta.get(str(slot_cfg.get("hand_pose", "")), {})
	var socket_name := str(slot_cfg.get("grip_socket", "weapon_grip_R"))
	var calibration := FpGrip.weapon_calibration(pose_meta, socket_name)
	if str(calibration.get("slotKey", "")) != slot_key:
		calibration = {}
	var side := _get_grip_socket_side(socket_name)
	var effective := FpGrip.effective_item(slot_cfg, resolved, model, calibration, side, _fp_grip_profiles.get("asset_variant_overrides", {}))
	resolved["grip"] = effective
	resolved["requested_id"] = selected_id
	_fp_slot_resolved_assets[slot_key] = resolved

	# Attach live runtime water meniscus strictly inside the wooden bucket's hollow cavity
	if slot_key == "bucket":
		_attach_fp_bucket_water_meniscus(model, slot_cfg, resolved["meta"])

	# Attach subtle staff focal crystal orb + colored OmniLight3D (and lantern amber OmniLight3D)
	if slot_cfg.has("focal_vfx") and slot_cfg["focal_vfx"] is Dictionary:
		_attach_fp_focal_vfx(model, slot_key, slot_cfg["focal_vfx"] as Dictionary, effective["focal_socket_local"] as Vector3)

	return mount


func _bind_fp_active_grip() -> void:
	_fp_grip_binding.clear()
	var mount: Node3D = _fp_viewmodel_nodes.get(_fp_active_item_id)
	var resolved: Dictionary = _fp_slot_resolved_assets.get(_fp_active_item_id, {})
	var item_grip: Dictionary = resolved.get("grip", {})
	if item_grip.is_empty() or mount == null:
		return

	var slot := _get_slot_grip_profile(_fp_active_item_id)
	var socket_name := str(slot.get("grip_socket", "weapon_grip_R"))
	var side := _get_grip_socket_side(socket_name)
	var hand: Node3D = _fp_hands_bones.get("hand." + side)
	var pose_meta: Dictionary = _fp_pose_meta.get(_fp_active_hand_pose, {})
	var binding := FpGrip.socket_binding(_fp_active_pose_node, pose_meta, [socket_name])
	if binding.is_empty():
		var grip_profile := _get_grip_socket_profile(socket_name)
		var profile_pos := _parse_fp_vec3(grip_profile.get("anchor_pos"), Vector3.ZERO)
		var grip_in_rig := Transform3D(item_grip["basis"], profile_pos)
		var source := "slot_profile"
		var calibration := FpGrip.weapon_calibration(pose_meta, socket_name)
		if _fp_active_pose_is_baked and (not calibration.is_empty() or _fp_active_hand_pose == str(slot.get("hand_pose"))):
			if not calibration.is_empty():
				grip_in_rig = FpGrip.calibration_frame(calibration, profile_pos)
				source = "weapon_calibration"
			grip_in_rig = FpGrip.relative_transform(_fp_active_pose_node, _fp_viewmodel_rig) * grip_in_rig
		elif hand != null:
			# A missing baked pose uses the actual posed hand as its fallback anchor.
			var palm := _fp_hand_surface(hand)
			var fingers: Node3D = _fp_hands_bones.get("fingers." + side)
			var finger_surface := _fp_hand_surface(fingers)
			if palm != null and finger_surface != null:
				var palm_center := FpGrip.relative_transform(palm, _fp_viewmodel_rig) * palm.mesh.get_aabb().get_center()
				var finger_center := FpGrip.relative_transform(finger_surface, _fp_viewmodel_rig) * finger_surface.mesh.get_aabb().get_center()
				grip_in_rig.origin = palm_center.lerp(finger_center, 0.5)
				source = "hand_geometry"
		var driver := hand if hand != null else _fp_viewmodel_rig
		binding = {
			"node": driver,
			"frame": FpGrip.relative_transform(driver, _fp_viewmodel_rig).affine_inverse() * grip_in_rig,
			"source": source,
		}

	var anchor := mount.get_parent() as Node3D
	_fp_grip_binding = binding
	_fp_grip_binding["anchor"] = anchor
	_update_fp_grip_anchor()
	var pose_basis := FpGrip.relative_transform(_fp_active_pose_node, _fp_viewmodel_rig).basis
	var basis: Basis = anchor.basis.inverse() * pose_basis * (item_grip["basis"] as Basis)
	var scale_basis := Basis.from_scale(item_grip["scale"])
	if bool(item_grip["uses_item_socket"]):
		basis = scale_basis * (item_grip["orientation"] as Basis).inverse()
	else:
		basis = basis * scale_basis
	var model := mount.get_child(0) as Node3D
	var point: Vector3 = item_grip["point"]
	# Solve once in the hand frame. Animating that frame keeps the actual model
	# contact locked while the rig swings, bobs and changes orientation.
	var model_in_anchor := Transform3D(basis, -(basis * point))
	mount.transform = model_in_anchor * model.transform.affine_inverse()


func _update_fp_grip_anchor() -> void:
	if _fp_grip_binding.is_empty():
		return
	var driver: Node3D = _fp_grip_binding["node"]
	var anchor: Node3D = _fp_grip_binding["anchor"]
	var frame: Transform3D = _fp_grip_binding["frame"]
	anchor.transform = FpGrip.relative_transform(driver, _fp_viewmodel_rig) * frame


func _fp_hand_surface(joint: Node3D) -> MeshInstance3D:
	if joint != null:
		for child: Node in joint.get_children():
			if child is MeshInstance3D and child.visible and child.mesh != null:
				return child
	return null


func _attach_fp_bucket_water_meniscus(mount: Node3D, slot_cfg: Dictionary, meta: Dictionary) -> void:
	var bw_cfg: Dictionary = slot_cfg.get("bucket_water", {}) as Dictionary if (slot_cfg.get("bucket_water", null) is Dictionary) else {}
	_fp_bucket_water_bottom_y = float(bw_cfg.get("bottom_y", 0.036))
	_fp_bucket_water_top_y = float(bw_cfg.get("top_y", 0.162))
	_fp_bucket_water_bottom_r = float(bw_cfg.get("bottom_radius_m", 0.070))
	_fp_bucket_water_top_r = float(bw_cfg.get("top_radius_m", 0.077))
	var segs: int = maxi(12, int(bw_cfg.get("segments", 20)))

	# If pi_item_wooden_bucket.meta.json exposes live fluidContainers cavity rim/radius, respect it!
	var fc_raw: Variant = meta.get("fluidContainers", null)
	if fc_raw is Array and not (fc_raw as Array).is_empty():
		var fc0: Variant = (fc_raw as Array)[0]
		if fc0 is Dictionary:
			var fc_dict: Dictionary = fc0 as Dictionary
			var rim_y: float = float(fc_dict.get("rimY", _fp_bucket_water_top_y + 0.008))
			_fp_bucket_water_top_y = clampf(rim_y - 0.008, 0.08, 0.22)
			var ports_raw: Variant = fc_dict.get("ports", null)
			if ports_raw is Array:
				for p_raw: Variant in (ports_raw as Array):
					if p_raw is Dictionary and str((p_raw as Dictionary).get("kind", "")) == "rim":
						var rim_r: float = float((p_raw as Dictionary).get("radiusM", _fp_bucket_water_top_r + 0.003))
						_fp_bucket_water_top_r = clampf(rim_r - 0.003, 0.055, 0.090)
						_fp_bucket_water_bottom_r = _fp_bucket_water_top_r * 0.90

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var r_outer: float = _fp_bucket_water_top_r
	var r_inner: float = r_outer * 0.56
	var col_center := Color(0.14, 0.62, 0.94, 0.86)
	var col_mid := Color(0.20, 0.72, 0.98, 0.84)
	var col_rim := Color(0.76, 0.93, 1.0, 0.88)
	var c_pt := Vector3(0.0, 0.002, 0.0)
	for i: int in range(segs):
		var a0: float = TAU * float(i) / float(segs)
		var a1: float = TAU * float(i + 1) / float(segs)
		var m0 := Vector3(cos(a0) * r_inner, 0.0005, sin(a0) * r_inner)
		var m1 := Vector3(cos(a1) * r_inner, 0.0005, sin(a1) * r_inner)
		var o0 := Vector3(cos(a0) * r_outer, 0.0035, sin(a0) * r_outer)
		var o1 := Vector3(cos(a1) * r_outer, 0.0035, sin(a1) * r_outer)
		# Inner disc fan
		st.set_color(col_center); st.add_vertex(c_pt)
		st.set_color(col_mid); st.add_vertex(m1)
		st.set_color(col_mid); st.add_vertex(m0)
		# Outer meniscus bevel ring
		st.set_color(col_mid); st.add_vertex(m0)
		st.set_color(col_mid); st.add_vertex(m1)
		st.set_color(col_rim); st.add_vertex(o1)
		st.set_color(col_mid); st.add_vertex(m0)
		st.set_color(col_rim); st.add_vertex(o1)
		st.set_color(col_rim); st.add_vertex(o0)
	st.generate_normals()

	_fp_bucket_water_mat = StandardMaterial3D.new()
	_fp_bucket_water_mat.vertex_color_use_as_albedo = true
	_fp_bucket_water_mat.albedo_color = Color(0.16, 0.62, 0.92, 0.84)
	_fp_bucket_water_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_fp_bucket_water_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_fp_bucket_water_mat.roughness = float(SeedWorldgenConfig.get_value("water", "profiles.trough.base_roughness", 0.052))
	_fp_bucket_water_mat.metallic = 0.05
	_fp_bucket_water_mat.emission_enabled = true
	_fp_bucket_water_mat.emission = Color(0.10, 0.44, 0.72)
	_fp_bucket_water_mat.emission_energy_multiplier = 0.42

	_fp_bucket_water_mesh = _make_fp_array_mesh_instance("BucketWaterMeniscus", st.commit(), _fp_bucket_water_mat)
	mount.add_child(_fp_bucket_water_mesh)
	_apply_fp_bucket_water_level()


func _attach_fp_focal_vfx(mount: Node3D, slot_key: String, focal_cfg: Dictionary, socket_local: Vector3) -> void:
	var light_col: Color = _parse_fp_color(focal_cfg.get("color", null), Color(0.4, 0.8, 1.0, 1.0))
	var em_col: Color = _parse_fp_color(focal_cfg.get("emission_color", null), light_col)
	var base_light_energy: float = float(focal_cfg.get("light_energy", 0.8))
	var light_range: float = float(focal_cfg.get("light_range_m", 3.0))
	var orb_radius: float = float(focal_cfg.get("orb_radius_m", 0.0))

	var omni := OmniLight3D.new()
	omni.name = "FocalOmniLight_%s" % slot_key
	omni.position = socket_local
	omni.light_color = Color(light_col.r, light_col.g, light_col.b, 1.0)
	omni.light_energy = base_light_energy
	omni.omni_range = light_range
	omni.shadow_enabled = false
	omni.set_meta("base_light_energy", base_light_energy)
	omni.set_meta("cast_boost_energy", float(focal_cfg.get("cast_boost_energy", base_light_energy * 2.0)))
	mount.add_child(omni)
	_fp_focal_lights[slot_key] = omni

	if orb_radius > 0.005:
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		_append_faceted_octahedron(st, Vector3.ZERO, Vector3(orb_radius, orb_radius * 1.38, orb_radius), light_col)
		st.generate_normals()
		var orb_mat := StandardMaterial3D.new()
		orb_mat.vertex_color_use_as_albedo = true
		orb_mat.albedo_color = light_col
		orb_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		orb_mat.roughness = 0.12
		orb_mat.metallic = 0.10
		orb_mat.emission_enabled = true
		orb_mat.emission = Color(em_col.r, em_col.g, em_col.b, 1.0)
		orb_mat.emission_energy_multiplier = float(focal_cfg.get("emission_energy", 2.2))
		var orb_mi := _make_fp_array_mesh_instance("FocalCrystalOrb_%s" % slot_key, st.commit(), orb_mat)
		orb_mi.position = socket_local
		mount.add_child(orb_mi)
		_fp_focal_orbs[slot_key] = orb_mi


func _sync_fp_focal_lights() -> void:
	var show_1p: bool = is_first_person()
	var cast_boost: float = 0.0
	if _fp_action_timer > 0.0 and (_fp_action_kind == "cast" or _fp_action_kind == "raise"):
		cast_boost = clampf(_fp_action_timer / maxf(0.05, _fp_action_duration), 0.0, 1.0)
	for key_raw: Variant in _fp_focal_lights.keys():
		var key: String = str(key_raw)
		var omni: OmniLight3D = _fp_focal_lights[key] as OmniLight3D
		if omni == null or not is_instance_valid(omni):
			continue
		var active: bool = show_1p and (key == _fp_active_item_id)
		omni.visible = active
		if active:
			var base_e: float = float(omni.get_meta("base_light_energy", 0.8))
			var boost_e: float = float(omni.get_meta("cast_boost_energy", 2.0))
			var pulse: float = 1.0 + 0.08 * sin(_fp_idle_breath_phase * 2.6)
			omni.light_energy = lerpf(base_e * pulse, boost_e, cast_boost)
	for okey_raw: Variant in _fp_focal_orbs.keys():
		var okey: String = str(okey_raw)
		var orb: MeshInstance3D = _fp_focal_orbs[okey] as MeshInstance3D
		if orb != null and is_instance_valid(orb):
			orb.visible = show_1p and (okey == _fp_active_item_id)
			if orb.visible:
				var s: float = 1.0 + 0.06 * sin(_fp_idle_breath_phase * 3.1) + cast_boost * 0.28
				orb.scale = Vector3(s, s, s)


func _build_fp_sculpted_arraymesh_fallback(slot_key: String) -> Node3D:
	# Pure SurfaceTool ArrayMesh fallback (ZERO BoxMesh!) used ONLY if catalog GLBs are absent on disk
	var root_n := Node3D.new()
	root_n.name = "SculptedArrayFallback_%s" % slot_key
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	match slot_key:
		"bucket":
			_append_sculpted_tube_segment(st, Vector3(0.0, 0.0, 0.0), Vector3(0.0, 0.19, 0.0), 0.084, 0.098, 12, Color(0.46, 0.30, 0.16), Color(0.52, 0.34, 0.19))
			_append_sculpted_tube_segment(st, Vector3(0.0, 0.04, 0.0), Vector3(0.0, 0.06, 0.0), 0.092, 0.094, 12, Color(0.24, 0.26, 0.30), Color(0.24, 0.26, 0.30))
			_append_sculpted_tube_segment(st, Vector3(0.0, 0.14, 0.0), Vector3(0.0, 0.16, 0.0), 0.100, 0.102, 12, Color(0.24, 0.26, 0.30), Color(0.24, 0.26, 0.30))
		"lantern":
			_append_sculpted_tube_segment(st, Vector3(0.0, 0.0, 0.0), Vector3(0.0, 0.04, 0.0), 0.052, 0.048, 8, Color(0.22, 0.24, 0.28), Color(0.26, 0.28, 0.32))
			_append_sculpted_tube_segment(st, Vector3(0.0, 0.04, 0.0), Vector3(0.0, 0.17, 0.0), 0.042, 0.044, 8, Color(0.96, 0.74, 0.28), Color(1.0, 0.82, 0.38))
			_append_sculpted_tube_segment(st, Vector3(0.0, 0.17, 0.0), Vector3(0.0, 0.23, 0.0), 0.054, 0.018, 8, Color(0.22, 0.24, 0.28), Color(0.68, 0.54, 0.24))
		"ration":
			_append_faceted_octahedron(st, Vector3(0.0, 0.055, 0.0), Vector3(0.135, 0.058, 0.120), Color(0.78, 0.52, 0.24))
		"map":
			_append_sculpted_tube_segment(st, Vector3(-0.14, 0.04, 0.0), Vector3(0.14, 0.04, 0.0), 0.032, 0.032, 10, Color(0.86, 0.78, 0.60), Color(0.82, 0.72, 0.52))
		_:
			_append_sculpted_tube_segment(st, Vector3(0.0, 0.0, 0.0), Vector3(0.0, 0.85, 0.0), 0.018, 0.014, 8, Color(0.42, 0.28, 0.16), Color(0.78, 0.82, 0.88))
	st.generate_normals()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.72
	root_n.add_child(_make_fp_array_mesh_instance("SculptedFallbackMesh_%s" % slot_key, st.commit(), mat))
	return root_n


func _make_fp_array_mesh_instance(node_name: String, mesh: ArrayMesh, mat: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = node_name
	mi.mesh = mesh
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mi


func _append_sculpted_tube_segment(
	st: SurfaceTool,
	p0: Vector3,
	p1: Vector3,
	r0: float,
	r1: float,
	sides: int,
	col0: Color,
	col1: Color
) -> void:
	_append_sculpted_oval_limb(st, p0, p1, Vector2(r0, r0), Vector2(r1, r1), sides, col0, col1)


func _append_sculpted_oval_limb(
	st: SurfaceTool,
	p0: Vector3,
	p1: Vector3,
	rad0: Vector2,
	rad1: Vector2,
	sides: int,
	col0: Color,
	col1: Color
) -> void:
	var axis: Vector3 = p1 - p0
	if axis.length_squared() < 1e-9:
		return
	var fwd: Vector3 = axis.normalized()
	var ref_up: Vector3 = Vector3.UP if absf(fwd.dot(Vector3.UP)) < 0.92 else Vector3.RIGHT
	var right: Vector3 = fwd.cross(ref_up).normalized()
	var up: Vector3 = right.cross(fwd).normalized()
	var segs: int = maxi(5, sides)
	var ring0: Array[Vector3] = []
	var ring1: Array[Vector3] = []
	for i: int in range(segs):
		var a: float = TAU * float(i) / float(segs)
		var ca: float = cos(a)
		var sa: float = sin(a)
		ring0.append(p0 + right * (ca * rad0.x) + up * (sa * rad0.y))
		ring1.append(p1 + right * (ca * rad1.x) + up * (sa * rad1.y))
	for i: int in range(segs):
		var nxt: int = (i + 1) % segs
		var shade: float = 0.90 + 0.10 * sin(TAU * float(i) / float(segs))
		var c0 := Color(col0.r * shade, col0.g * shade, col0.b * shade, col0.a)
		var c1 := Color(col1.r * shade, col1.g * shade, col1.b * shade, col1.a)
		# Side quad (2 tris)
		st.set_color(c0); st.add_vertex(ring0[i])
		st.set_color(c0); st.add_vertex(ring0[nxt])
		st.set_color(c1); st.add_vertex(ring1[nxt])
		st.set_color(c0); st.add_vertex(ring0[i])
		st.set_color(c1); st.add_vertex(ring1[nxt])
		st.set_color(c1); st.add_vertex(ring1[i])
		# Start cap
		st.set_color(col0.darkened(0.08)); st.add_vertex(p0)
		st.set_color(c0); st.add_vertex(ring0[nxt])
		st.set_color(c0); st.add_vertex(ring0[i])
		# End cap
		st.set_color(col1.lightened(0.04)); st.add_vertex(p1)
		st.set_color(c1); st.add_vertex(ring1[i])
		st.set_color(c1); st.add_vertex(ring1[nxt])


func _append_faceted_octahedron(st: SurfaceTool, center: Vector3, radii: Vector3, col: Color) -> void:
	var top := center + Vector3(0.0, radii.y, 0.0)
	var bot := center + Vector3(0.0, -radii.y, 0.0)
	var eq: Array[Vector3] = [
		center + Vector3(radii.x, 0.0, 0.0),
		center + Vector3(0.0, 0.0, radii.z),
		center + Vector3(-radii.x, 0.0, 0.0),
		center + Vector3(0.0, 0.0, -radii.z),
	]
	var col_hi: Color = col.lightened(0.14)
	var col_lo: Color = col.darkened(0.14)
	for i: int in range(4):
		var nxt: int = (i + 1) % 4
		st.set_color(col_hi); st.add_vertex(top)
		st.set_color(col); st.add_vertex(eq[nxt])
		st.set_color(col); st.add_vertex(eq[i])
		st.set_color(col_lo); st.add_vertex(bot)
		st.set_color(col); st.add_vertex(eq[i])
		st.set_color(col); st.add_vertex(eq[nxt])


func _parse_fp_vec3(raw: Variant, fallback: Vector3) -> Vector3:
	return FpGrip.vec3(raw, fallback)


func _parse_fp_color(raw: Variant, fallback: Color) -> Color:
	if raw is Color:
		return raw as Color
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		var alpha: float = float(a[3]) if a.size() >= 4 else 1.0
		return Color(float(a[0]), float(a[1]), float(a[2]), alpha)
	return fallback


func _vec3_to_arr(v: Vector3) -> Array[float]:
	return [snappedf(v.x, 0.0001), snappedf(v.y, 0.0001), snappedf(v.z, 0.0001)]


func _transform_to_arr12(xf: Transform3D) -> Array[float]:
	return [
		snappedf(xf.basis.x.x, 0.0001), snappedf(xf.basis.x.y, 0.0001), snappedf(xf.basis.x.z, 0.0001),
		snappedf(xf.basis.y.x, 0.0001), snappedf(xf.basis.y.y, 0.0001), snappedf(xf.basis.y.z, 0.0001),
		snappedf(xf.basis.z.x, 0.0001), snappedf(xf.basis.z.y, 0.0001), snappedf(xf.basis.z.z, 0.0001),
		snappedf(xf.origin.x, 0.0001), snappedf(xf.origin.y, 0.0001), snappedf(xf.origin.z, 0.0001),
	]


func _aabb_to_dict(b: AABB) -> Dictionary:
	return {
		"min": _vec3_to_arr(b.position),
		"max": _vec3_to_arr(b.position + b.size),
		"size": _vec3_to_arr(b.size),
	}


func _fp_camera_space_transform(target: Node3D) -> Transform3D:
	if target != null and camera != null and target.is_inside_tree():
		return camera.get_camera_transform().affine_inverse() * target.global_transform
	return FpGrip.relative_transform(target, _fp_viewmodel_root)


func _compute_local_aabb(root_node: Node3D) -> AABB:
	var state: Dictionary = {"has_any": false, "aabb": AABB()}
	_accumulate_fp_aabb(root_node, Transform3D.IDENTITY, state, false)
	return state["aabb"] as AABB if bool(state["has_any"]) else AABB()


func _compute_fp_camera_space_aabb(target: Node3D) -> AABB:
	if target == null or not is_instance_valid(target):
		return AABB()
	var base_xf: Transform3D = _fp_camera_space_transform(target)
	var state: Dictionary = {"has_any": false, "aabb": AABB()}
	_accumulate_fp_aabb(target, base_xf, state, true)
	return state["aabb"] as AABB if bool(state["has_any"]) else AABB()


func _accumulate_fp_aabb(node: Node, cur_xf: Transform3D, state: Dictionary, skip_hidden: bool) -> void:
	if node == null or not is_instance_valid(node):
		return
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if (not skip_hidden or mi.visible) and mi.mesh != null:
			var lb: AABB = mi.mesh.get_aabb()
			if lb.size.length_squared() > 1e-9:
				var wb: AABB = cur_xf * lb
				if not bool(state["has_any"]):
					state["aabb"] = wb
					state["has_any"] = true
				else:
					state["aabb"] = (state["aabb"] as AABB).merge(wb)
	for child: Node in node.get_children():
		if child is Node3D:
			var c3: Node3D = child as Node3D
			if skip_hidden and not c3.visible:
				continue
			_accumulate_fp_aabb(c3, cur_xf * c3.transform, state, skip_hidden)
		else:
			_accumulate_fp_aabb(child, cur_xf, state, skip_hidden)


func _count_mesh_instances(root_node: Node, visible_only: bool) -> int:
	if root_node == null or not is_instance_valid(root_node):
		return 0
	var count: int = 0
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if visible_only and cur is Node3D and not (cur as Node3D).visible:
			continue
		if cur is MeshInstance3D:
			count += 1
		for child: Node in cur.get_children():
			stack.append(child)
	return count


func _count_box_meshes(root_node: Node) -> int:
	if root_node == null or not is_instance_valid(root_node):
		return 0
	var count: int = 0
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh is BoxMesh:
				count += 1
		for child: Node in cur.get_children():
			stack.append(child)
	return count


func _count_colliders(root_node: Node) -> int:
	if root_node == null or not is_instance_valid(root_node):
		return 0
	var count: int = 0
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is CollisionObject3D or cur is CollisionShape3D:
			count += 1
		for child: Node in cur.get_children():
			stack.append(child)
	return count


func _normalize_viewmodel_item_id(raw_id: String) -> String:
	var k: String = raw_id.strip_edges().to_lower()
	match k:
		"sword", "longsword", "1h_sword", "shortsword", "longsword_1h", "scimitar", "rapier", "sabre", "katana_1h", "greatsword", "2h_sword", "2h_greatsword", "greataxe", "battleaxe", "claymore", "zweihander", "spear", "polearm", "polearm_spear", "halberd", "lance", "pike", "glaive", "trident", "axe", "1h_axe", "axe_1h", "handaxe", "hatchet", "club", "1h_club", "dagger", "dagger_dual", "knife", "dirk", "stiletto", "spellsword", "runeblade", "hybrid_spellsword", "sword_shield", "c9_wpn_dawn_giltridge_longsword", "c2_wep_morningstar_fluted_longsword", "长剑", "晨曦长剑", "1":
			return "sword"
		"bucket", "pi_item_wooden_bucket", "c10_urb_tinbucket_yoke_set", "木桶", "橡木水桶", "2":
			return "bucket"
		"water_staff", "water", "staff", "magic_staff", "staff_melee", "quarterstaff", "bo_staff", "arcane_staff", "frost_staff", "wand", "magic_wand", "rod", "scepter", "c9_wpn_tidalshell_nautilus_staff", "c9_wpn_azurecluster_geode_staff", "水法杖", "涌泉水术", "涌泉水法杖", "3":
			return "water_staff"
		"fire_staff", "fire", "c6_mhg_wep_magmacore_staff", "c9_wpn_astrolabe_brasshoop_staff", "火法杖", "烬焰火术", "烬焰火法杖", "4":
			return "fire_staff"
		"pickaxe", "pick", "hammer", "warhammer", "2h_hammer", "maul", "greatclub", "c2_wep_tool_mithril_tip_mining_pickaxe", "c5_wt_tool_prospector_compass_geode_pick", "c2_wep_copperanvil_runic_warhammer", "镐", "矿镐", "精铁矿镐", "5":
			return "pickaxe"
		"ration", "bread", "potion", "item", "c6_feast_wheat_ear_round_boule", "c11_snk_honey_oat_trailcake", "干粮", "热麦饼", "6":
			return "ration"
		"lantern", "lamp", "pi_item_lantern_small", "c10_urb_brass_windproof_lamp", "提灯", "烬火提灯", "7":
			return "lantern"
		"map", "scroll", "book", "c11_col_parchment_map_scrollcase", "pi_item_parchment_sheet", "pi_item_ledger_book", "舆图", "王城舆图", "8":
			return "map"
		"bow", "longbow", "shortbow", "recurve_bow", "crossbow", "bow_ranged", "c2_wep_emeraldbough_heartwood_longbow", "弓", "长弓", "翠枝长弓", "9":
			return "bow"
		_:
			if k.contains("bow"):
				return "bow"
			if k.contains("fire") and k.contains("staff"):
				return "fire_staff"
			if k.contains("staff") or k.contains("wand") or k.contains("scepter"):
				return "water_staff"
			if k.contains("bucket") or k.contains("pail"):
				return "bucket"
			if k.contains("pick") or k.contains("hammer") or k.contains("maul"):
				return "pickaxe"
			if k.contains("lantern") or k.contains("lamp"):
				return "lantern"
			if k.contains("sword") or k.contains("blade") or k.contains("axe") or k.contains("spear") or k.contains("dagger") or k.contains("halberd") or k.contains("lance"):
				return "sword"
			if k.contains("map") or k.contains("scroll") or k.contains("ledger"):
				return "map"
			if k.contains("ration") or k.contains("bread") or k.contains("boule") or k.contains("potion") or k.contains("cake"):
				return "ration"
			return "empty"


func _slot_index_for_viewmodel_item(norm_id: String) -> int:
	if norm_id == "bow":
		return 9
	for k_raw: Variant in VIEWMODEL_SLOT_ITEMS.keys():
		var spec: Dictionary = VIEWMODEL_SLOT_ITEMS[k_raw] as Dictionary
		if str(spec.get("id", "")) == norm_id:
			return int(k_raw)
	return 0


func _infer_weapon_class_for_item(raw_id: String, norm_id: String) -> String:
	var k: String = raw_id.strip_edges().to_lower()
	if MOTION_V2_COMBAT_SETS.has(k):
		return str((MOTION_V2_COMBAT_SETS[k] as Dictionary).get("weapon_class", k))
	for set_raw: Variant in MOTION_V2_COMBAT_SETS.values():
		var set_d: Dictionary = set_raw as Dictionary
		var acc: Array = set_d.get("accepted_weapon_classes", []) as Array
		if acc.has(k):
			return k
	if k.contains("greatsword") or k.contains("claymore") or k.contains("zweihander") or k.contains("greataxe"):
		return "greatsword"
	if k.contains("hammer") or k.contains("maul") or k.contains("pickaxe") or k.contains("pick"):
		return "hammer"
	if k.contains("spear") or k.contains("polearm") or k.contains("halberd") or k.contains("lance") or k.contains("glaive"):
		return "spear"
	if k.contains("axe") or k.contains("hatchet"):
		return "axe_1h"
	if k.contains("dagger") or k.contains("knife") or k.contains("dirk") or k.contains("stiletto"):
		return "dagger"
	if k.contains("bow"):
		return "bow"
	if k.contains("wand") or k.contains("scepter") or k.contains("rod"):
		return "wand"
	if k.contains("quarterstaff") or k.contains("bo_staff"):
		return "quarterstaff"
	if k.contains("staff"):
		return "staff"
	if k.contains("spellsword") or k.contains("runeblade"):
		return "spellsword"
	if k.contains("sword") or k.contains("blade") or k.contains("scimitar") or k.contains("rapier"):
		return "sword"
	match norm_id:
		"sword":
			return "sword"
		"pickaxe":
			return "pickaxe"
		"water_staff", "fire_staff":
			return "staff"
		"bow":
			return "bow"
		_:
			return "unarmed"


func _infer_offhand_weapon_class(raw_id: String) -> String:
	var k: String = raw_id.strip_edges().to_lower()
	if k.is_empty() or k == "none" or k == "empty":
		return ""
	if k.contains("shield") or k.contains("buckler"):
		return "shield"
	if k.contains("dagger") or k.contains("knife") or k.contains("dirk"):
		return "dagger"
	if k.contains("tome") or k.contains("focus") or k.contains("orb") or k.contains("wand"):
		return "focus_orb"
	return k


func _viewmodel_name_for_id(norm_id: String) -> String:
	if norm_id == "bow":
		return "翠枝长弓"
	for k_raw: Variant in VIEWMODEL_SLOT_ITEMS.keys():
		var spec: Dictionary = VIEWMODEL_SLOT_ITEMS[k_raw] as Dictionary
		if str(spec.get("id", "")) == norm_id:
			return str(spec.get("name_zh", "空手"))
	return "空手"


func _sample_fp_action_timeline() -> Dictionary:
	if _fp_action_timer <= 0.0 or _fp_action_duration <= 0.001 or _fp_action_timeline.is_empty():
		_fp_action_phase = "idle"
		return {"pos": Vector3.ZERO, "rot": Vector3.ZERO, "curl_delta": 0.0, "phase": "idle"}

	var elapsed: float = clampf(_fp_action_duration - _fp_action_timer, 0.0, _fp_action_duration)
	_fp_action_elapsed = elapsed

	var t_wind: float = maxf(0.01, float(_fp_action_timeline.get("windup_sec", 0.06)))
	var t_strike: float = maxf(0.01, float(_fp_action_timeline.get("strike_sec", 0.09)))
	var t_follow: float = maxf(0.01, float(_fp_action_timeline.get("follow_through_sec", 0.06)))
	var t_rec: float = maxf(0.01, float(_fp_action_timeline.get("recovery_sec", 0.09)))

	var f0_p: Vector3 = _parse_fp_vec3(_fp_action_timeline.get("frame0_pos", null), _fp_action_kick_pos)
	var f0_r: Vector3 = _parse_fp_vec3(_fp_action_timeline.get("frame0_rot_deg", null), Vector3.ZERO)
	var w_p: Vector3 = _parse_fp_vec3(_fp_action_timeline.get("windup_pos", null), f0_p)
	var w_r: Vector3 = _parse_fp_vec3(_fp_action_timeline.get("windup_rot_deg", null), f0_r)
	var s_p: Vector3 = _parse_fp_vec3(_fp_action_timeline.get("strike_pos", null), w_p)
	var s_r: Vector3 = _parse_fp_vec3(_fp_action_timeline.get("strike_rot_deg", null), w_r)
	var ft_p: Vector3 = _parse_fp_vec3(_fp_action_timeline.get("follow_through_pos", null), s_p)
	var ft_r: Vector3 = _parse_fp_vec3(_fp_action_timeline.get("follow_through_rot_deg", null), s_r)
	var curl_max: float = float(_fp_action_timeline.get("hand_curl_delta", 0.0))

	var out_p := Vector3.ZERO
	var out_r_deg := Vector3.ZERO
	var out_curl: float = 0.0

	if elapsed <= 0.0005:
		_fp_action_phase = "frame0"
		out_p = f0_p
		out_r_deg = f0_r
		out_curl = curl_max * 0.45
	elif elapsed <= t_wind:
		_fp_action_phase = "windup"
		var u: float = smoothstep(0.0, 1.0, elapsed / t_wind)
		out_p = f0_p.lerp(w_p, u)
		out_r_deg = f0_r.lerp(w_r, u)
		out_curl = lerpf(curl_max * 0.45, curl_max * 0.70, u)
	elif elapsed <= t_wind + t_strike:
		_fp_action_phase = "strike"
		var u: float = clampf((elapsed - t_wind) / t_strike, 0.0, 1.0)
		var snap_u: float = 1.0 - pow(1.0 - u, 2.4)
		out_p = w_p.lerp(s_p, snap_u)
		out_r_deg = w_r.lerp(s_r, snap_u)
		out_curl = lerpf(curl_max * 0.70, curl_max, snap_u)
	elif elapsed <= t_wind + t_strike + t_follow:
		_fp_action_phase = "follow_through"
		var u: float = smoothstep(0.0, 1.0, (elapsed - t_wind - t_strike) / t_follow)
		out_p = s_p.lerp(ft_p, u)
		out_r_deg = s_r.lerp(ft_r, u)
		out_curl = lerpf(curl_max, curl_max * 0.75, u)
	else:
		_fp_action_phase = "recovery"
		var rem_t: float = clampf((elapsed - t_wind - t_strike - t_follow) / t_rec, 0.0, 1.0)
		var u: float = smoothstep(0.0, 1.0, rem_t)
		out_p = ft_p.lerp(Vector3.ZERO, u)
		out_r_deg = ft_r.lerp(Vector3.ZERO, u)
		out_curl = lerpf(curl_max * 0.75, 0.0, u)

	return {
		"pos": out_p,
		"rot": Vector3(deg_to_rad(out_r_deg.x), deg_to_rad(out_r_deg.y), deg_to_rad(out_r_deg.z)),
		"curl_delta": out_curl,
		"phase": _fp_action_phase,
	}


func _apply_viewmodel_transform_now() -> void:
	if _fp_viewmodel_rig == null or not is_instance_valid(_fp_viewmodel_rig):
		return
	var sampled: Dictionary = _sample_fp_action_timeline()
	var act_pos: Vector3 = sampled["pos"] as Vector3
	var act_rot: Vector3 = sampled["rot"] as Vector3
	var curl_delta: float = float(sampled.get("curl_delta", 0.0))

	var bob_pos := Vector3.ZERO
	var sway_pos := Vector3.ZERO
	var breath_pos := Vector3.ZERO
	if _fp_viewmodel_bob_enabled:
		bob_pos = Vector3(_walk_bob_offset_x * 0.75, _walk_bob_offset_y * 0.58, 0.0)
		sway_pos = Vector3(_fp_look_sway.x, _fp_look_sway.y, 0.0)
		breath_pos = Vector3(
			cos(_fp_idle_breath_phase * 0.85) * 0.0022,
			sin(_fp_idle_breath_phase * 1.7) * 0.0032,
			0.0
		)

	# Gently lower held weapon while sprinting without obscuring center sightline
	var sprint_pos := Vector3(-0.022, -0.052, 0.018) * _fp_sprint_blend
	var sprint_rot := Vector3(deg_to_rad(-10.0), deg_to_rad(14.0), deg_to_rad(10.0)) * _fp_sprint_blend

	var sway_rot := Vector3(_fp_look_sway.y * 2.0, _fp_look_sway.x * 2.4, -_walk_bob_offset_x * 1.2) if _fp_viewmodel_bob_enabled else Vector3.ZERO
	var tremor_pos := Vector3.ZERO
	if _bow_tremor_strength > 0.01:
		var ta: float = _bow_tremor_strength * 0.0024
		tremor_pos = Vector3(sin(_bow_tremor_phase) * ta, cos(_bow_tremor_phase * 1.37) * ta, 0.0)
	_fp_viewmodel_rig.position = _fp_rest_pos + bob_pos + sway_pos + breath_pos + sprint_pos + tremor_pos + _combat_recoil_offset
	_fp_viewmodel_rig.rotation = sprint_rot + sway_rot
	if _fp_armory == null:
		_fp_viewmodel_rig.position += act_pos
		_fp_viewmodel_rig.rotation += act_rot
	_apply_fp_hand_pose(_fp_active_hand_pose, curl_delta)
	if _fp_armory == null:
		_update_fp_grip_anchor()
	else:
		var near := camera.near if camera != null else 0.05
		_fp_armory.apply_pose(act_pos, act_rot, _fp_action_kind, _fp_action_elapsed, _fp_camera_space_transform(_fp_viewmodel_rig), near)
		var hand_contact := FpGrip.arm_contact(_fp_armory.hand_bindings.get(_fp_armory.primary_side, {}))
		var anchor: Node3D = _fp_grip_binding["anchor"]
		if hand_contact.is_finite():
			anchor.position = hand_contact


func _unhandled_input(event: InputEvent) -> void:
	if _ui_focused:
		return

	if event is InputEventMouseButton:
		var mb: InputEventMouseButton = event as InputEventMouseButton
		if not _is_headless and mb.pressed and mb.button_index == MOUSE_BUTTON_RIGHT:
			_mouse_captured = true
			Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED)
		elif not _is_headless and not mb.pressed and mb.button_index == MOUSE_BUTTON_RIGHT:
			_mouse_captured = false
			Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
		return

	if event is InputEventMouseMotion:
		var mm: InputEventMouseMotion = event as InputEventMouseMotion
		if _mouse_captured or Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT):
			_yaw_rad -= mm.relative.x * mouse_sensitivity
			var min_p: float = deg_to_rad(min_pitch_deg)
			var max_p: float = deg_to_rad(max_pitch_deg)
			_pitch_rad = clampf(_pitch_rad - mm.relative.y * mouse_sensitivity, min_p, max_p)
			_fp_look_sway.x = clampf(_fp_look_sway.x - mm.relative.x * 0.00028, -0.032, 0.032)
			_fp_look_sway.y = clampf(_fp_look_sway.y + mm.relative.y * 0.00022, -0.024, 0.024)
			_apply_camera_angles()
		return

	if event is InputEventKey:
		var key_ev: InputEventKey = event as InputEventKey
		if not key_ev.pressed or key_ev.echo:
			return
		match key_ev.physical_keycode:
			KEY_ESCAPE:
				if not _is_headless and _mouse_captured:
					_mouse_captured = false
					Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
			KEY_SPACE:
				buffer_input_action("jump")
			KEY_V:
				if key_ev.shift_pressed:
					cycle_camera_preset()
				else:
					toggle_camera_perspective()
			KEY_TAB:
				toggle_combat_mode()
			KEY_E:
				trigger_interact()
			KEY_1:
				cast_skill(1)
			KEY_2:
				cast_skill(2)
			KEY_3:
				cast_skill(3)


func _physics_process(delta: float) -> void:
	_tick_camera_juice(delta)
	_tick_avatar_flash(delta)

	if _visual_hitstop_timer > 0.0:
		_visual_hitstop_timer = maxf(0.0, _visual_hitstop_timer - delta)

	if tick_hit_stop(delta):
		# Keep input buffers alive during tiny 0.045s impact hitstop without blocking timers
		if not _ui_focused and Input.is_physical_key_pressed(KEY_SPACE):
			buffer_input_action("jump")
		return

	_tick_skill_cooldowns(delta)

	if _ui_focused:
		velocity.x = move_toward(velocity.x, 0.0, ground_stop_decel * delta)
		velocity.z = move_toward(velocity.z, 0.0, ground_stop_decel * delta)
		move_and_slide()
		if is_mounted():
			sync_mounted_rider_seat()
		return

	if is_mounted():
		_physics_process_mounted(delta)
		return

	var grounded_now: bool = is_on_floor()
	var buf_res: Dictionary = step_coyote_and_buffer(delta, 1 if grounded_now else 0)

	# Tick roll duration cleanly
	if _roll_timer > 0.0:
		_roll_timer = maxf(0.0, _roll_timer - delta)
		_invuln_timer = maxf(0.0, _invuln_timer - delta)
		var roll_t: float = clampf(_roll_timer / maxf(roll_duration_sec, 0.05), 0.0, 1.0)
		var roll_spd: float = lerpf(walk_speed * 0.85, roll_speed, clampf(roll_t * 1.35, 0.0, 1.0))
		velocity.x = _roll_dir.x * roll_spd
		velocity.z = _roll_dir.z * roll_spd
		if _roll_timer <= 0.0:
			_active_capsule_height = standing_capsule_height
			_set_locomotion_state(LocomotionState.GROUNDED if grounded_now else LocomotionState.AIRBORNE)

	if not grounded_now and _locomotion_state != LocomotionState.SWIMMING and _locomotion_state != LocomotionState.DIVING and _locomotion_state != LocomotionState.CLIMBING:
		velocity.y -= gravity_accel * delta

	var input_vec := Vector2.ZERO
	if Input.is_physical_key_pressed(KEY_W):
		input_vec.y -= 1.0
	if Input.is_physical_key_pressed(KEY_S):
		input_vec.y += 1.0
	if Input.is_physical_key_pressed(KEY_A):
		input_vec.x -= 1.0
	if Input.is_physical_key_pressed(KEY_D):
		input_vec.x += 1.0

	var is_moving: bool = input_vec.length_squared() > 0.001
	var wants_sprint: bool = Input.is_physical_key_pressed(KEY_SHIFT) and is_moving and _stamina > 2.0 and _locomotion_state != LocomotionState.ROLLING
	_fp_is_sprinting = wants_sprint
	var move_speed: float = sprint_speed if wants_sprint else walk_speed
	if _is_turn_based:
		move_speed *= 0.65

	var move_dir: Vector3 = Vector3.ZERO
	if _locomotion_state != LocomotionState.ROLLING:
		if is_moving:
			var dir_norm: Vector2 = input_vec.normalized()
			var yaw_basis := Basis(Vector3.UP, _yaw_rad)
			move_dir = (yaw_basis * Vector3(dir_norm.x, 0.0, dir_norm.y)).normalized()
			if grounded_now or _coyote_timer > 0.0:
				# Instant ground acceleration impulse (0 mushy ramp-up!)
				velocity.x = move_dir.x * move_speed
				velocity.z = move_dir.z * move_speed
			else:
				# Responsive air steering without snapping away momentum
				velocity.x = move_toward(velocity.x, move_dir.x * move_speed, air_steer_accel * delta)
				velocity.z = move_toward(velocity.z, move_dir.z * move_speed, air_steer_accel * delta)
			if _avatar_root != null:
				var target_angle: float = atan2(move_dir.x, move_dir.z)
				_avatar_root.rotation.y = lerp_angle(_avatar_root.rotation.y, target_angle, clampf(delta * 16.0, 0.0, 1.0))
		else:
			if grounded_now or _coyote_timer > 0.0:
				# Crisp deceleration (0 ice-skating slide!)
				velocity.x = move_toward(velocity.x, 0.0, ground_stop_decel * delta)
				velocity.z = move_toward(velocity.z, 0.0, ground_stop_decel * delta)
			else:
				velocity.x = move_toward(velocity.x, 0.0, air_steer_accel * 0.25 * delta)
				velocity.z = move_toward(velocity.z, 0.0, air_steer_accel * 0.25 * delta)

	# Direct Space hold + coyote jump support (if not already fired via buffer above)
	var already_jumped: bool = (buf_res.get("executed", []) as Array).has("jump")
	if not already_jumped and Input.is_physical_key_pressed(KEY_SPACE) and (grounded_now or _coyote_timer > 0.0) and _stamina >= 8.0:
		velocity.y = jump_velocity
		_stamina = maxf(0.0, _stamina - 8.0)
		_coyote_timer = 0.0
		_set_locomotion_state(LocomotionState.AIRBORNE)

	# Automatic 0.55m stair step-up helper for smooth capital stairways
	if (grounded_now or _coyote_timer > 0.0) and Vector2(velocity.x, velocity.z).length() > 0.25 and velocity.y <= 0.1:
		_try_auto_step_up(delta)

	# Dynamic sprint + bow draw FOV target (72 deg base in 1P, 60 deg base in 3P chase cam)
	var desired_fov: float = base_camera_fov + (sprint_fov_bonus if wants_sprint else 0.0) + _fov_kick_deg + _bow_draw_fov_offset
	_current_fov_deg = lerpf(_current_fov_deg, clampf(desired_fov, 48.0, 92.0), clampf(delta * 12.0, 0.0, 1.0))
	if camera != null:
		camera.fov = _current_fov_deg

	# Subtle 1P walk/sprint head & viewmodel bob
	var horiz_spd: float = Vector2(velocity.x, velocity.z).length()
	if is_first_person() and grounded_now and horiz_spd > 0.35 and _locomotion_state != LocomotionState.ROLLING:
		var spd_ratio: float = clampf(horiz_spd / maxf(walk_speed, 0.1), 0.0, 1.6)
		_walk_bob_phase += delta * walk_bob_frequency * lerpf(0.85, 1.32, clampf(spd_ratio - 0.3, 0.0, 1.0))
		var bob_scale: float = minf(1.5, spd_ratio)
		_walk_bob_offset_y = sin(_walk_bob_phase * 2.0) * walk_bob_amplitude_y * bob_scale
		_walk_bob_offset_x = cos(_walk_bob_phase) * walk_bob_amplitude_x * bob_scale
	else:
		_walk_bob_offset_y = lerpf(_walk_bob_offset_y, 0.0, clampf(delta * 12.0, 0.0, 1.0))
		_walk_bob_offset_x = lerpf(_walk_bob_offset_x, 0.0, clampf(delta * 12.0, 0.0, 1.0))

	# Soft combat target lock-on camera bias
	_step_soft_lock_camera(delta)

	var prev_stamina: float = _stamina
	if wants_sprint:
		_stamina = maxf(0.0, _stamina - 16.0 * delta)
	else:
		_stamina = minf(_max_stamina, _stamina + 18.0 * delta)

	if absf(_stamina - prev_stamina) > 0.05:
		player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)

	move_and_slide()

	if _locomotion_state != LocomotionState.ROLLING and _locomotion_state != LocomotionState.CLIMBING and _locomotion_state != LocomotionState.SWIMMING and _locomotion_state != LocomotionState.DIVING:
		if is_on_floor():
			if _player_was_airborne:
				_player_land_timer = 0.22
				_player_was_airborne = false
			var f_angle: float = rad_to_deg(get_floor_angle())
			_set_locomotion_state(LocomotionState.SLOPE if f_angle > 2.5 else LocomotionState.GROUNDED)
		else:
			_player_was_airborne = true
			_set_locomotion_state(LocomotionState.AIRBORNE)
	_player_is_backstepping = (input_vec.y > 0.25 and absf(input_vec.x) < 0.35 and is_on_floor())
	step_player_action_state(delta)


func _try_auto_step_up(delta: float) -> bool:
	var horiz_motion := Vector3(velocity.x * delta, 0.0, velocity.z * delta)
	if horiz_motion.length_squared() < 1e-6:
		return false
	# Only attempt step-up if horizontal forward motion actually hits an obstacle
	var fwd_col := KinematicCollision3D.new()
	if not test_move(global_transform, horiz_motion, fwd_col):
		return false
	# Ignore gentle ramps (already walked smoothly by CharacterBody3D)
	if fwd_col.get_normal().y > 0.65:
		return false

	# Lift up by max_step_height (0.55m)
	var up_vec := Vector3(0.0, max_step_height, 0.0)
	if test_move(global_transform, up_vec):
		return false
	var lifted_xf: Transform3D = global_transform.translated(up_vec)
	var step_probe: Vector3 = horiz_motion.normalized() * maxf(horiz_motion.length(), 0.14)
	if test_move(lifted_xf, step_probe):
		return false

	# Sweep downward to settle cleanly on the stair tread
	var down_col := KinematicCollision3D.new()
	var after_fwd_xf: Transform3D = lifted_xf.translated(step_probe)
	if not test_move(after_fwd_xf, -up_vec, down_col):
		return false
	if down_col.get_normal().y < cos(deg_to_rad(max_slope_angle_deg)):
		return false

	var step_rise: float = max_step_height - down_col.get_travel().length()
	if step_rise <= 0.02 or step_rise > max_step_height + 0.01:
		return false

	global_position.y += step_rise
	_camera_step_offset_y = clampf(_camera_step_offset_y - step_rise, -max_step_height, 0.0)
	_step_up_count += 1
	_set_locomotion_state(LocomotionState.STEP_UP)
	return true


func _step_soft_lock_camera(delta: float) -> void:
	if not is_locked_on():
		if not _lock_target_id.is_empty():
			clear_lock_on_target()
		return
	var tpos: Vector3 = _lock_target_node.global_position + Vector3(0.0, 0.9, 0.0)
	var delta_v: Vector3 = tpos - global_position
	var dist: float = delta_v.length()
	if dist > soft_lock_max_distance or dist < 0.2:
		clear_lock_on_target()
		return
	_lock_target_pos = tpos
	var desired_yaw: float = atan2(-delta_v.x, -delta_v.z)
	var horiz_d: float = maxf(Vector2(delta_v.x, delta_v.z).length(), 0.25)
	var desired_pitch: float = clampf(atan2(delta_v.y - 1.5, horiz_d), deg_to_rad(-32.0), deg_to_rad(18.0))
	# Soft bias (gentle magnetic framing without fighting player look)
	_yaw_rad = lerp_angle(_yaw_rad, desired_yaw, clampf(delta * 5.2, 0.0, 1.0))
	_pitch_rad = lerpf(_pitch_rad, desired_pitch, clampf(delta * 3.8, 0.0, 1.0))
	if _combat_camera != null and _combat_camera.has_method("set_orbit_angles"):
		_combat_camera.call("set_orbit_angles", _yaw_rad, _pitch_rad)
	_apply_camera_angles()


func _tick_camera_juice(delta: float) -> void:
	if _fov_kick_deg != 0.0:
		_fov_kick_deg = lerpf(_fov_kick_deg, 0.0, clampf(delta * 10.0, 0.0, 1.0))
		if absf(_fov_kick_deg) < 0.04:
			_fov_kick_deg = 0.0

	if _camera_step_offset_y != 0.0:
		_camera_step_offset_y = lerpf(_camera_step_offset_y, 0.0, clampf(delta * 14.0, 0.0, 1.0))
		if absf(_camera_step_offset_y) < 0.005:
			_camera_step_offset_y = 0.0

	if spring_arm != null:
		var base_h: float = float(_arm_presets[_arm_preset_index].get("height", first_person_eye_height)) * _avatar_eye_height_scale + _mounted_camera_height_bonus
		var bob_y: float = _walk_bob_offset_y if is_first_person() else 0.0
		var bob_x: float = _walk_bob_offset_x if is_first_person() else 0.0
		spring_arm.position = Vector3(bob_x, base_h + _camera_step_offset_y + bob_y, 0.0)

	_fp_idle_breath_phase += maxf(0.0, delta) * 1.4
	var target_sprint: float = 1.0 if (_fp_is_sprinting and is_first_person()) else 0.0
	_fp_sprint_blend = lerpf(_fp_sprint_blend, target_sprint, clampf(delta * 8.0, 0.0, 1.0))

	if _fp_action_timer > 0.0:
		_fp_action_timer = maxf(0.0, _fp_action_timer - delta)
		if _fp_action_timer <= 0.0:
			_fp_action_kind = ""
			_fp_action_phase = "idle"
			_fp_action_elapsed = 0.0
	if _fp_look_sway.length_squared() > 1e-6:
		_fp_look_sway = _fp_look_sway.lerp(Vector2.ZERO, clampf(delta * 10.0, 0.0, 1.0))
	_apply_viewmodel_transform_now()
	_sync_fp_focal_lights()

	if _bow_tremor_strength > 0.01:
		_bow_tremor_phase += maxf(0.0, delta) * 44.0
	if _combat_recoil_offset != Vector3.ZERO:
		_combat_recoil_offset = _combat_recoil_offset.lerp(Vector3.ZERO, clampf(delta * 14.0, 0.0, 1.0))
		if _combat_recoil_offset.length_squared() < 1e-6:
			_combat_recoil_offset = Vector3.ZERO
	var cam_h: float = 0.0
	var cam_v: float = 0.0
	if _shake_intensity > 0.0:
		_shake_phase += delta * 58.0
		_shake_intensity = maxf(0.0, _shake_intensity - delta * 1.9)
		var amp: float = _shake_intensity * 0.085
		cam_h += (sin(_shake_phase) * 0.65 + _shake_dir.x * 0.35) * amp
		cam_v += (cos(_shake_phase * 1.3) * 0.65 + _shake_dir.y * 0.35) * amp
	if _bow_tremor_strength > 0.01:
		var t_amp: float = _bow_tremor_strength * 0.006
		cam_h += sin(_bow_tremor_phase) * t_amp
		cam_v += cos(_bow_tremor_phase * 1.37) * t_amp
	if camera != null:
		if absf(cam_h) > 1e-5 or absf(cam_v) > 1e-5 or absf(camera.h_offset) > 1e-4 or absf(camera.v_offset) > 1e-4:
			camera.h_offset = cam_h
			camera.v_offset = cam_v


func _get_forward_xz() -> Vector3:
	return (Basis(Vector3.UP, _yaw_rad) * Vector3(0.0, 0.0, -1.0)).normalized()


func toggle_combat_mode() -> void:
	set_turn_based_mode(not _is_turn_based)


## Switch RealTime <-> TacticalTurns. With a bound combat loop the shared SeedCombatNode clock
## is switched losslessly; with a bound loop (or `auto_tactical_camera`) the camera moves to the
## tactical overhead orbit and is restored exactly on return. The player is never moved.
func set_turn_based_mode(enabled: bool) -> Dictionary:
	var clock: String = "tactical_turns" if enabled else "real_time"
	if enabled == _is_turn_based:
		return {"ok": true, "changed": false, "clock": clock}
	var bridge: Dictionary = {}
	if _combat_loop != null and is_instance_valid(_combat_loop) and _combat_loop.has_method("set_combat_clock"):
		if bool(_combat_loop.call("has_dual_mode_backend")):
			bridge = _combat_loop.call("set_combat_clock", clock)
	_is_turn_based = enabled
	if _dual_mode_engaged():
		_input_buffers.clear()
		_buffered_combat_action = ""
		_buffered_combat_target = ""
		if enabled:
			velocity.x = 0.0
			velocity.z = 0.0
			_enter_tactical_camera()
		else:
			_exit_tactical_camera()
	combat_mode_toggled.emit(_is_turn_based)
	combat_clock_changed.emit(clock, bridge)
	return {"ok": true, "changed": true, "clock": clock, "bridge": bridge, "camera": get_camera_mode_info()}


func bind_combat_loop(loop: Node) -> void:
	_combat_loop = loop if loop != null and is_instance_valid(loop) else null


func bind_combat_feedback(feedback: Node) -> void:
	_combat_feedback = feedback if feedback != null and is_instance_valid(feedback) else null


func is_tactical_camera_active() -> bool:
	return not _tactical_cam_restore.is_empty()


## Orbit / zoom the tactical overhead camera (no-op outside tactical framing).
func orbit_tactical_camera(yaw_delta: float, zoom_delta: float = 0.0) -> void:
	if not is_tactical_camera_active():
		return
	if _combat_camera != null and _combat_camera.has_method("orbit_tactical"):
		_combat_camera.call("orbit_tactical", yaw_delta, 0.0, zoom_delta)
		var cs: Dictionary = _combat_camera.call("get_camera_state")
		_yaw_rad = float(cs.get("yaw_rad", _yaw_rad))
		if spring_arm != null:
			spring_arm.spring_length = float(cs.get("tactical_arm_length", spring_arm.spring_length))
	else:
		_yaw_rad = wrapf(_yaw_rad + yaw_delta, -PI, PI)
	_apply_camera_angles()


func get_dual_mode_state() -> Dictionary:
	return {
		"turn_based": _is_turn_based,
		"clock": "tactical_turns" if _is_turn_based else "real_time",
		"loop_bound": _combat_loop != null and is_instance_valid(_combat_loop),
		"tactical_camera": is_tactical_camera_active(),
		"crossbow_loaded": _crossbow_loaded,
		"buffered_combat_action": _buffered_combat_action,
		"last_intent": _last_combat_intent.duplicate(true),
	}


## Map a raw combat action (`attack`, `heavy`, `thrust`, `release`, `reload`, `block`, `parry`,
## `bash`, `cast`, `dodge`) onto the held weapon class and return the intent spec.
func resolve_weapon_combat_intent(action: String) -> Dictionary:
	var act: String = action.strip_edges().to_lower()
	var hint: Dictionary = resolve_motion_v2_combat_hint("guard" if act == "block" else act)
	var set_id: String = str(hint.get("set_id", "unarmed"))
	var family: String = "melee"
	if set_id == "bow_ranged":
		family = "crossbow" if _is_crossbow_held(hint) else "bow"
	elif set_id in ["magic_staff", "magic_wand", "magic_hands"]:
		family = "staff"
	elif set_id == "sword_shield":
		family = "shield"
	var intent_id: String = ""
	if act in ["dodge", "roll"]:
		intent_id = "dodge_roll"
	else:
		match family:
			"bow":
				intent_id = "bow_release" if act in ["release", "fire"] else "bow_draw"
			"crossbow":
				if act == "reload" or not _crossbow_loaded:
					intent_id = "crossbow_reload"
				else:
					intent_id = "crossbow_fire"
			"staff":
				intent_id = "staff_spellcast"
			"shield":
				match act:
					"block", "guard":
						intent_id = "shield_block"
					"parry":
						intent_id = "shield_parry"
					"bash":
						intent_id = "shield_bash"
					"heavy":
						intent_id = "melee_heavy_smash"
					_:
						intent_id = "melee_slash"
			_:
				match act:
					"heavy", "smash":
						intent_id = "melee_heavy_smash"
					"thrust", "stab":
						intent_id = "melee_thrust"
					_:
						intent_id = "melee_thrust" if set_id in ["polearm_spear", "dagger_dual"] and act == "attack" else "melee_slash"
	var spec: Dictionary = (COMBAT_INTENT_SPECS[intent_id] as Dictionary).duplicate()
	spec["intent_id"] = intent_id
	spec["family"] = family
	spec["set_id"] = set_id
	spec["action"] = act
	return spec


## Real-time / tactical weapon action entry point. Buffers for `input_buffer_window_sec` while
## in recovery, hit-stop or a roll; rejects on UI focus or insufficient stamina; otherwise
## spends stamina, starts recovery, drives the viewmodel and forwards to the bound loop.
func request_combat_action(action: String, target_id: String = "") -> Dictionary:
	if _ui_focused:
		var ui_res: Dictionary = {"ok": false, "reason": "ui_focus_active", "action": action}
		attack_rejected.emit("ui_focus_active", ui_res)
		return ui_res
	var spec: Dictionary = resolve_weapon_combat_intent(action)
	var intent_id: String = str(spec["intent_id"])
	if intent_id == "dodge_roll":
		if not trigger_roll(_get_forward_xz()):
			return {"ok": false, "reason": "roll_unavailable", "intent_id": intent_id, "buffered": has_buffered_input("roll")}
		return _issue_combat_intent(spec, target_id)
	if _attack_recovery_timer > 0.0 or _hit_stop_timer > 0.0 or _locomotion_state == LocomotionState.ROLLING:
		_buffered_combat_action = action
		_buffered_combat_target = target_id
		buffer_input_action("combat_action")
		return {"ok": true, "buffered": true, "intent_id": intent_id}
	var cost: float = float(spec["stamina"])
	if _stamina < cost:
		var st_res: Dictionary = {"ok": false, "reason": "insufficient_stamina", "intent_id": intent_id, "stamina": _stamina, "cost": cost}
		attack_rejected.emit("insufficient_stamina", st_res)
		return st_res
	_stamina = maxf(0.0, _stamina - cost)
	if float(spec["recovery_s"]) > 0.0:
		start_attack_recovery(float(spec["recovery_s"]))
	if intent_id == "crossbow_reload":
		_crossbow_loaded = true
	elif intent_id == "crossbow_fire":
		_crossbow_loaded = false
	var catalog_action: String = str(spec["catalog"])
	if not catalog_action.is_empty():
		play_catalog_action(catalog_action)
	_sync_action_state_from_combat_intent(spec)
	_emit_motion_v2_combat_hint(str(spec["motion"]))
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)
	return _issue_combat_intent(spec, target_id)


## Impact feedback for a resolved hit of `intent_id` (hit-stop micro-freeze, shake, recoil).
func on_combat_impact(intent_id: String, impact_dir: Vector3 = Vector3.ZERO) -> float:
	var spec: Dictionary = COMBAT_INTENT_SPECS.get(intent_id, COMBAT_INTENT_SPECS["melee_slash"])
	var dur: float = float(spec["hitstop_s"])
	if dur <= 0.0:
		return 0.0
	trigger_impact_hitstop(dur, float(spec["shake"]), 3.6, impact_dir)
	if _combat_feedback != null and is_instance_valid(_combat_feedback) and _combat_feedback.has_method("schedule_hit_stop"):
		_combat_feedback.call("schedule_hit_stop", dur, intent_id)
		_combat_feedback.call("push_recoil", impact_dir, float(spec["shake"]))
	return dur


## Cycle soft lock-on across `candidates` (Node3D, or {"id", "node"} dictionaries), ordered
## left-to-right by bearing from the camera forward. `direction` +1 steps right, -1 left.
## With no current lock the candidate nearest the crosshair is chosen.
func cycle_lock_on_target(candidates: Array, direction: int = 1) -> String:
	var fwd: Vector3 = _get_forward_xz()
	var ranked: Array[Dictionary] = []
	for raw: Variant in candidates:
		var node: Node3D = null
		var id: String = ""
		if raw is Node3D:
			node = raw as Node3D
			id = str(node.name)
		elif raw is Dictionary:
			var n_var: Variant = (raw as Dictionary).get("node")
			if n_var is Node3D:
				node = n_var as Node3D
			id = str((raw as Dictionary).get("id", node.name if node != null else ""))
		if node == null or not is_instance_valid(node) or id.is_empty():
			continue
		var to_t: Vector3 = node.global_position - global_position
		if to_t.length() > soft_lock_max_distance:
			continue
		to_t.y = 0.0
		var bearing: float = 0.0
		if to_t.length_squared() > 1e-6:
			bearing = atan2(fwd.cross(to_t.normalized()).y, fwd.dot(to_t.normalized()))
		ranked.append({"id": id, "node": node, "bearing": -bearing})
	if ranked.is_empty():
		clear_lock_on_target()
		return ""
	ranked.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		if is_equal_approx(float(a["bearing"]), float(b["bearing"])):
			return str(a["id"]) < str(b["id"])
		return float(a["bearing"]) < float(b["bearing"]))
	var pick: int = -1
	var current: String = get_locked_target_id()
	for i: int in ranked.size():
		if str(ranked[i]["id"]) == current:
			pick = posmod(i + (1 if direction >= 0 else -1), ranked.size())
			break
	if pick < 0:
		var best: float = INF
		for i: int in ranked.size():
			if absf(float(ranked[i]["bearing"])) < best:
				best = absf(float(ranked[i]["bearing"]))
				pick = i
	var chosen: Dictionary = ranked[pick]
	if not set_lock_on_target(str(chosen["id"]), chosen["node"] as Node3D):
		return ""
	return str(chosen["id"])


func _issue_combat_intent(spec: Dictionary, target_id: String) -> Dictionary:
	_combat_intent_seq += 1
	var intent: Dictionary = spec.duplicate()
	intent["ok"] = true
	intent["seq"] = _combat_intent_seq
	intent["clock"] = "tactical_turns" if _is_turn_based else "real_time"
	intent["target_id"] = target_id if not target_id.is_empty() else get_locked_target_id()
	intent["buffered"] = false
	if _combat_loop != null and is_instance_valid(_combat_loop) and _combat_loop.has_method("submit_player_intent") and bool(_combat_loop.call("has_dual_mode_backend")):
		intent["receipt"] = _combat_loop.call("submit_player_intent", str(spec["intent_id"]), str(intent["target_id"]))
	_last_combat_intent = intent.duplicate(true)
	combat_intent_issued.emit(intent)
	return intent


func _is_crossbow_held(hint: Dictionary) -> bool:
	if _fp_armory != null and str(_fp_armory.profile.get("kind", "")) == "crossbow":
		return true
	return str(hint.get("input_weapon_class", "")).contains("crossbow") or _fp_active_item_id.contains("crossbow")


func _dual_mode_engaged() -> bool:
	return auto_tactical_camera or (_combat_loop != null and is_instance_valid(_combat_loop))


func _enter_tactical_camera() -> void:
	if is_tactical_camera_active():
		return
	_tactical_cam_restore = {
		"preset_index": _arm_preset_index,
		"last_tp": _last_third_person_preset_index,
		"yaw": _yaw_rad,
		"pitch": _pitch_rad,
	}
	var pitch_deg: float = -56.0
	if _combat_camera != null and _combat_camera.has_method("enter_tactical_overhead"):
		var cs: Dictionary = _combat_camera.call("enter_tactical_overhead", global_position)
		pitch_deg = rad_to_deg(float(cs.get("pitch_rad", deg_to_rad(pitch_deg))))
	_apply_camera_preset(TACTICAL_CAMERA_PRESET_INDEX, true)
	_pitch_rad = deg_to_rad(clampf(pitch_deg, min_pitch_deg, max_pitch_deg))
	_apply_camera_angles()


func _exit_tactical_camera() -> void:
	if not is_tactical_camera_active():
		return
	var restore: Dictionary = _tactical_cam_restore.duplicate()
	_tactical_cam_restore.clear()
	if _combat_camera != null and _combat_camera.has_method("exit_tactical_overhead"):
		_combat_camera.call("exit_tactical_overhead")
	_apply_camera_preset(int(restore["preset_index"]), true)
	_last_third_person_preset_index = int(restore["last_tp"])
	_yaw_rad = float(restore["yaw"])
	_pitch_rad = float(restore["pitch"])
	if _combat_camera != null and _combat_camera.has_method("set_orbit_angles"):
		_combat_camera.call("set_orbit_angles", _yaw_rad, _pitch_rad)
	_apply_camera_angles()


func is_turn_based_mode() -> bool:
	return _is_turn_based


func trigger_interact() -> void:
	if _ui_focused:
		return
	interact_requested.emit()
	if interaction_ray != null:
		interaction_ray.try_interact()


func cast_skill(slot_index: int) -> bool:
	if _ui_focused:
		attack_rejected.emit("ui_focus_active", {"slot_index": slot_index})
		return false
	var idx: int = slot_index - 1
	if idx < 0 or idx >= _skills.size():
		return false
	var skill: Dictionary = _skills[idx]
	var remaining: float = float(skill.get("remaining", 0.0))
	var cost: float = float(skill.get("cost", 0.0))
	if remaining > 0.05 or _stamina < cost:
		return false

	_stamina = maxf(0.0, _stamina - cost)
	skill["remaining"] = float(skill.get("cooldown", 2.0))
	_skills[idx] = skill

	if slot_index == 3:
		var dash_dir: Vector3 = (Basis(Vector3.UP, _yaw_rad) * Vector3(0.0, 0.0, -1.0)).normalized()
		velocity.x += dash_dir.x * 9.5
		velocity.z += dash_dir.z * 9.5
		add_fov_kick(6.5)
	elif slot_index == 2:
		_hp = minf(_max_hp, _hp + 6.0)

	_trigger_avatar_flash()
	if is_first_person():
		trigger_viewmodel_action("cast" if slot_index == 3 else "swing")
	else:
		_emit_motion_v2_combat_hint("cast" if slot_index == 3 else "swing")
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)
	skill_cast_requested.emit(slot_index, str(skill.get("name", "技能")))
	return true


func get_skill_states() -> Array[Dictionary]:
	var copy_list: Array[Dictionary] = []
	for item in _skills:
		copy_list.append(item.duplicate(true))
	return copy_list


func get_vitals() -> Dictionary:
	return {
		"hp": _hp,
		"max_hp": _max_hp,
		"stamina": _stamina,
		"max_stamina": _max_stamina,
		"breath_sec": _breath_sec,
	}


func apply_damage(amount: float) -> void:
	if is_invulnerable():
		return
	_hp = clampf(_hp - maxf(0.0, amount), 0.0, _max_hp)
	add_camera_shake(0.28)
	if amount > 0.0:
		trigger_player_action("hit_react", 0.28, false)
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


## ============================================================================
## Humanoid Player Action State Machine (Movement, Combat, Life, Emotes)
## ============================================================================

func set_crouching(crouching: bool) -> void:
	_player_is_crouching = crouching
	_active_capsule_height = crouch_roll_capsule_height if crouching else standing_capsule_height


func is_crouching() -> bool:
	return _player_is_crouching


func _is_known_player_action(action_name: String) -> bool:
	var a: String = action_name.strip_edges().to_lower()
	return (
		PLAYER_MOVEMENT_ACTIONS.has(a)
		or PLAYER_COMBAT_ACTIONS.has(a)
		or PLAYER_INTERACTION_ACTIONS.has(a)
		or PLAYER_EMOTE_ACTIONS.has(a)
		or a in ["mount_ride", "guard", "cast", "hit_flinch", "death", "sword_swing", "raise_arms", "talk_gesture", "talk_emphatic", "laugh_hearty", "nod_agree", "shake_head", "point_direction", "beckon_follow", "shrug", "cower_rain", "read_book", "sleep_bed", "lean_wall", "sweep_broom", "carry_crate"]
	)


func trigger_player_action(
	action_name: String,
	duration_sec: float = -1.0,
	upper_overlay: bool = false
) -> Dictionary:
	var act: String = action_name.strip_edges().to_lower()
	if not _is_known_player_action(act):
		return {"ok": false, "reason": "unknown_player_action", "action": act}
	var dur: float = duration_sec if duration_sec >= 0.0 else float(PLAYER_ACTION_DURATIONS_S.get(act, 1.8))
	var blend_s: float = 0.08 if act in ["hit_react", "hit_flinch", "stagger", "knockdown", "parry", "dodge", "backstep", "shield_block"] else 0.18
	if upper_overlay:
		_player_upper_action = act
		_player_upper_weight = 0.92
		_player_upper_timer = dur
	else:
		_player_action_name = act
		_player_action_duration = dur
		_player_action_timer = dur
		_player_action_elapsed = 0.0
		_player_blend_s = blend_s
	return {
		"ok": true,
		"action": act,
		"upper_overlay": upper_overlay,
		"duration_s": dur,
		"blend_s": blend_s,
	}


func trigger_player_emote(emote_name: String, duration_sec: float = -1.0) -> Dictionary:
	var em: String = emote_name.strip_edges().to_lower()
	if not PLAYER_EMOTE_ACTIONS.has(em) and not _is_known_player_action(em):
		return {"ok": false, "reason": "unknown_emote", "emote": em}
	var horiz_spd: float = Vector2(velocity.x, velocity.z).length()
	var can_overlay: bool = horiz_spd > 0.35 and PLAYER_UPPER_OVERLAY_SAFE_ACTIONS.has(em)
	return trigger_player_action(em, duration_sec, can_overlay)


func clear_player_action() -> void:
	_player_action_name = "idle"
	_player_action_timer = 0.0
	_player_action_duration = 0.0
	_player_upper_action = ""
	_player_upper_weight = 0.0
	_player_upper_timer = 0.0


func _sync_action_state_from_combat_intent(spec: Dictionary) -> void:
	var intent_id: String = str(spec.get("intent_id", ""))
	var set_id: String = str(spec.get("set_id", ""))
	match intent_id:
		"melee_slash":
			if set_id == "dagger_dual":
				trigger_player_action("dual_flurry", 0.52, false)
			else:
				_player_combo_step = (_player_combo_step % 3) + 1
				_player_combo_reset_timer = 1.15
				trigger_player_action("combo_slash_%d" % _player_combo_step, 0.44 if _player_combo_step < 3 else 0.58, false)
		"melee_thrust":
			if set_id == "dagger_dual":
				trigger_player_action("dual_flurry", 0.52, false)
			else:
				trigger_player_action("combo_slash_1", 0.42, false)
		"melee_heavy_smash":
			trigger_player_action("heavy_cleave", 0.68, false)
		"shield_block":
			trigger_player_action("shield_block", 0.45, Vector2(velocity.x, velocity.z).length() > 0.35)
		"shield_parry":
			trigger_player_action("parry", 0.36, false)
		"shield_bash":
			trigger_player_action("shield_block", 0.40, false)
		"bow_draw":
			trigger_player_action("bow_draw", 0.65, false)
		"bow_release", "crossbow_fire":
			trigger_player_action("bow_release", 0.35, false)
		"staff_spellcast":
			trigger_player_action("cast_channel", 0.72, false)


func _resolve_base_locomotion_action() -> String:
	if is_mounted() or _locomotion_state == LocomotionState.MOUNTED:
		return "mount_ride"
	match _locomotion_state:
		LocomotionState.ROLLING:
			return "dodge"
		LocomotionState.CLIMBING:
			return "climb"
		LocomotionState.SWIMMING, LocomotionState.DIVING:
			return "swim"
		LocomotionState.AIRBORNE:
			return "jump" if velocity.y > 0.35 else "fall"
	if _player_land_timer > 0.0:
		return "land"
	var horiz_spd: float = Vector2(velocity.x, velocity.z).length()
	if _player_is_crouching:
		return "crouch_walk" if horiz_spd > 0.25 else "crouch"
	if _player_is_backstepping and horiz_spd > 0.35 and horiz_spd <= walk_speed * 1.05:
		return "backstep"
	if horiz_spd > 7.2:
		return "sprint"
	if horiz_spd > 5.0:
		return "run"
	if horiz_spd > 3.2:
		return "jog"
	if horiz_spd > 0.35:
		return "walk"
	return "idle"


func step_player_action_state(delta: float) -> Dictionary:
	var dt: float = maxf(0.0, delta)
	_player_action_elapsed += dt
	if _attack_recovery_timer > 0.0:
		_attack_recovery_timer = maxf(0.0, _attack_recovery_timer - dt)
	if _hit_stop_timer > 0.0:
		_hit_stop_timer = maxf(0.0, _hit_stop_timer - dt)
	if _player_land_timer > 0.0:
		_player_land_timer = maxf(0.0, _player_land_timer - dt)
	if _player_combo_reset_timer > 0.0:
		_player_combo_reset_timer = maxf(0.0, _player_combo_reset_timer - dt)
		if _player_combo_reset_timer <= 0.0:
			_player_combo_step = 0
	if _player_action_timer > 0.0:
		_player_action_timer = maxf(0.0, _player_action_timer - dt)
		if _player_action_timer <= 0.0:
			_player_action_name = "idle"
	if _player_upper_timer > 0.0:
		_player_upper_timer = maxf(0.0, _player_upper_timer - dt)
		if _player_upper_timer <= 0.0:
			_player_upper_action = ""
			_player_upper_weight = 0.0
	return resolve_player_action_state()


func resolve_player_action_state() -> Dictionary:
	var base_loco: String = _resolve_base_locomotion_action()
	var active_act: String = base_loco
	var eff_blend: float = 0.18
	if _player_action_timer > 0.0 and _player_action_name != "idle":
		var is_emote_or_sit: bool = PLAYER_EMOTE_ACTIONS.has(_player_action_name) or _player_action_name in ["sit_chair", "eat_seated", "drink_mug", "read_book", "sleep_bed"]
		var moving_fast: bool = Vector2(velocity.x, velocity.z).length() > 1.2 or _locomotion_state == LocomotionState.ROLLING
		if is_emote_or_sit and moving_fast:
			if PLAYER_UPPER_OVERLAY_SAFE_ACTIONS.has(_player_action_name):
				_player_upper_action = _player_action_name
				_player_upper_weight = 0.88
				_player_upper_timer = _player_action_timer
			_player_action_timer = 0.0
			_player_action_name = "idle"
		else:
			active_act = _player_action_name
			eff_blend = _player_blend_s
	elif base_loco in ["dodge", "backstep", "land"]:
		eff_blend = 0.08
	return {
		"action": active_act,
		"base_locomotion": base_loco,
		"upper_action": _player_upper_action if _player_upper_timer > 0.0 else "",
		"upper_weight": _player_upper_weight if _player_upper_timer > 0.0 else 0.0,
		"combo_step": _player_combo_step,
		"blend_s": eff_blend,
		"is_crouching": _player_is_crouching,
		"locomotion_state": _locomotion_state,
	}


func restore_vitals(hp_delta: float, stamina_delta: float) -> void:
	_hp = clampf(_hp + hp_delta, 0.0, _max_hp)
	_stamina = clampf(_stamina + stamina_delta, 0.0, _max_stamina)
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


func set_camera_orbit(yaw_deg: float, pitch_deg: float, arm_length: float) -> void:
	var prev_yaw: float = _yaw_rad
	var prev_pitch: float = _pitch_rad
	_yaw_rad = deg_to_rad(yaw_deg)
	_pitch_rad = deg_to_rad(clampf(pitch_deg, min_pitch_deg, max_pitch_deg))
	if is_first_person():
		var dyaw: float = wrapf(_yaw_rad - prev_yaw, -PI, PI)
		var dpitch: float = _pitch_rad - prev_pitch
		_fp_look_sway.x = clampf(_fp_look_sway.x + dyaw * 0.08, -0.032, 0.032)
		_fp_look_sway.y = clampf(_fp_look_sway.y - dpitch * 0.06, -0.024, 0.024)
	if spring_arm != null:
		spring_arm.spring_length = maxf(0.0, arm_length)
	if _combat_camera != null and _combat_camera.has_method("set_orbit_angles"):
		_combat_camera.call("set_orbit_angles", _yaw_rad, _pitch_rad)
	_apply_camera_angles()


func _apply_camera_preset(index: int, emit_signal: bool) -> void:
	var idx: int = clampi(index, 0, _arm_presets.size() - 1)
	_arm_preset_index = idx
	var preset: Dictionary = _arm_presets[idx]
	var length_val: float = float(preset.get("length", 0.0))
	var height_val: float = float(preset.get("height", first_person_eye_height)) * _avatar_eye_height_scale + _mounted_camera_height_bonus
	var fov_val: float = float(preset.get("fov", first_person_fov))
	var mode_val: int = int(preset.get("mode", 0))
	base_camera_fov = fov_val
	_current_fov_deg = fov_val
	if spring_arm != null:
		spring_arm.spring_length = length_val
		spring_arm.position = Vector3(0.0, height_val + _camera_step_offset_y, 0.0)
	if camera != null:
		camera.fov = fov_val
		camera.near = 0.05 if mode_val == 0 else 0.08
	if _combat_camera != null and _combat_camera.has_method("set_mode"):
		_combat_camera.call("set_mode", mode_val)
	_sync_avatar_shadow_mode()
	if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
		_fp_viewmodel_root.visible = (mode_val == 0)
	_sync_fp_focal_lights()
	if emit_signal:
		var pname: String = str(preset.get("name", "第一人称"))
		camera_distance_changed.emit(pname, length_val)
		perspective_changed.emit(mode_val == 0, pname, fov_val)


func _apply_camera_angles() -> void:
	if spring_arm != null:
		spring_arm.rotation = Vector3(_pitch_rad, _yaw_rad, 0.0)


func _tick_skill_cooldowns(delta: float) -> void:
	for i in range(_skills.size()):
		var rem: float = float(_skills[i].get("remaining", 0.0))
		if rem > 0.0:
			_skills[i]["remaining"] = maxf(0.0, rem - delta)


func _trigger_avatar_flash() -> void:
	_avatar_flash_timer = 0.18
	if _avatar_body_mat != null:
		_avatar_body_mat.emission_enabled = true
		_avatar_body_mat.emission = Color(0.95, 0.48, 0.18, 1.0)
		_avatar_body_mat.emission_energy_multiplier = 1.4


func _tick_avatar_flash(delta: float) -> void:
	if _avatar_flash_timer <= 0.0:
		return
	_avatar_flash_timer = maxf(0.0, _avatar_flash_timer - delta)
	if _avatar_flash_timer <= 0.0 and _avatar_body_mat != null:
		_avatar_body_mat.emission_enabled = false


## ============================================================================
## Live Decoupled Mount Saddle & Mounted Traversal Runtime
## ============================================================================

func get_mount_saddle_runtime() -> MountSaddleRuntime:
	if _mount_saddle_runtime == null:
		_mount_saddle_runtime = MountSaddleRuntime.new()
	return _mount_saddle_runtime


func list_available_mounts() -> Array[String]:
	return get_mount_saddle_runtime().list_mount_ids()


func list_available_saddles() -> Array[String]:
	return get_mount_saddle_runtime().list_saddle_ids()


func is_mounted() -> bool:
	if _mounted_node == null:
		return false
	if not is_instance_valid(_mounted_node):
		_clear_mount_state_internal(true)
		return false
	return true


func get_mounted_creature() -> Node3D:
	return _mounted_node if is_mounted() else null


func get_mounted_id() -> String:
	return _mounted_id if is_mounted() else ""


func get_mounted_saddle_id() -> String:
	if not is_mounted():
		return ""
	return get_mount_saddle_runtime().get_attached_saddle_id(_mounted_node)


func get_mount_gait() -> int:
	return _mounted_gait if is_mounted() else MountGait.IDLE


func get_mount_gait_name() -> String:
	match get_mount_gait():
		MountGait.WALK:
			return "walk"
		MountGait.TROT:
			return "trot"
		MountGait.GALLOP:
			return "gallop"
		MountGait.AIRBORNE:
			return "airborne"
		_:
			return "idle"


func set_mount_walk_mode(enabled: bool) -> void:
	_mount_walk_toggle = enabled


## Mounts a decoupled animal mount from `mount_saddle_catalog.v1.json`.
## Preserves bareback state if `saddle_id` is empty and the mount has no saddle,
## or attaches/strips a saddle immediately if `saddle_id` is provided (`"none"` strips).
## Strictly rejects V7 humanoid rigs per species/demihuman policy.
func mount_creature(
	mount_node: Node3D,
	mount_id: String = "",
	saddle_id: String = "",
	socket_override: Dictionary = {}
) -> Dictionary:
	var runtime: MountSaddleRuntime = get_mount_saddle_runtime()
	var validation: Dictionary = runtime.validate_mount_target(mount_node, mount_id, socket_override)
	if not bool(validation.get("ok", false)):
		return validation

	var resolved_id: String = str(validation["mount_id"])
	var resolved_class: String = str(validation.get("mount_class", "equine"))

	# Validate requested saddle_id before mutating state
	if not saddle_id.is_empty() and not runtime.is_valid_saddle_id(saddle_id):
		return {"ok": false, "reason": "unknown_saddle_id:" + saddle_id, "mount_id": resolved_id}

	if is_mounted() and _mounted_node != mount_node:
		dismount_creature(true)

	_ensure_avatar_visual()
	if not is_mounted():
		_mount_saved_avatar_transform = _avatar_root.transform if (_avatar_root != null and is_instance_valid(_avatar_root)) else Transform3D.IDENTITY

	_mounted_node = mount_node
	_mounted_id = resolved_id
	_mounted_class = resolved_class
	_mounted_socket_override = socket_override.duplicate(true)
	_mounted_socket_override["mountId"] = resolved_id
	_mounted_speed_mps = 0.0
	_mounted_gait = MountGait.IDLE
	_mount_gallop_exhausted = false
	_roll_timer = 0.0
	_invuln_timer = 0.0
	_player_is_crouching = false
	_active_capsule_height = standing_capsule_height
	velocity = Vector3.ZERO

	# Align player CharacterBody3D origin to mount's ground origin and inherit mount heading & scale
	var mount_world_xf: Transform3D = mount_node.global_transform if mount_node.is_inside_tree() else mount_node.transform
	var raw_scale: Vector3 = mount_world_xf.basis.get_scale()
	_mounted_node_scale = Vector3(
		raw_scale.x if absf(raw_scale.x) > 1e-4 else 1.0,
		raw_scale.y if absf(raw_scale.y) > 1e-4 else 1.0,
		raw_scale.z if absf(raw_scale.z) > 1e-4 else 1.0
	)
	if is_inside_tree():
		global_position = mount_world_xf.origin
	else:
		position = mount_world_xf.origin
	var mount_fwd: Vector3 = mount_world_xf.basis.z
	mount_fwd.y = 0.0
	if mount_fwd.length_squared() > 1e-5:
		mount_fwd = mount_fwd.normalized()
		_mounted_heading_yaw = atan2(mount_fwd.x, mount_fwd.z)
	else:
		var player_fwd: Vector3 = _get_forward_xz()
		_mounted_heading_yaw = atan2(player_fwd.x, player_fwd.z)
	_mounted_slope_basis = Basis(Vector3.UP, _mounted_heading_yaw)
	_mounted_slope_pitch_rad = 0.0
	_mounted_slope_roll_rad = 0.0
	_mounted_slope_angle_deg = 0.0

	# Apply requested saddle or preserve current mount saddle state (bareback or pre-saddled)
	var saddle_receipt: Dictionary = {}
	if not saddle_id.is_empty():
		if saddle_id == MountSaddleRuntime.BARE_SADDLE_ID:
			saddle_receipt = runtime.strip_saddle(_mounted_node)
		else:
			saddle_receipt = runtime.swap_saddle(_mounted_node, saddle_id, _mounted_socket_override)
			if not bool(saddle_receipt.get("ok", false)):
				_clear_mount_state_internal(false)
				return saddle_receipt

	_mounted_saddle_id = runtime.get_attached_saddle_id(_mounted_node)
	_mounted_profile = runtime.get_mount_locomotion_profile(_mounted_id, _mounted_saddle_id)
	floor_max_angle = deg_to_rad(float(_mounted_profile.get("max_slope_deg", max_slope_angle_deg)))
	_set_locomotion_state(LocomotionState.MOUNTED)

	var align_info: Dictionary = sync_mounted_rider_seat()
	mount_state_changed.emit(true, _mounted_id, _mounted_saddle_id)
	return {
		"ok": true,
		"mounted": true,
		"mount_id": _mounted_id,
		"mount_class": _mounted_class,
		"saddle_id": _mounted_saddle_id,
		"is_bareback": _mounted_saddle_id.is_empty(),
		"saddle_receipt": saddle_receipt,
		"seat_alignment": align_info,
		"profile": _mounted_profile.duplicate(true),
	}


## Hot-swaps or equips a decoupled saddle onto the active mount (or an explicit `target_mount`).
## Passing `""` or `"none"` cleanly strips back to wild bareback state with 0 leaks.
func equip_mount_saddle(
	saddle_id: String,
	target_mount: Node3D = null,
	socket_override: Dictionary = {}
) -> Dictionary:
	var runtime: MountSaddleRuntime = get_mount_saddle_runtime()
	var mount_ref: Node3D = target_mount if target_mount != null else (_mounted_node if is_mounted() else null)
	if mount_ref == null or not is_instance_valid(mount_ref):
		return {"ok": false, "reason": "no_active_mount"}

	var eff_override: Dictionary = _mounted_socket_override.duplicate(true) if mount_ref == _mounted_node else {}
	for k: Variant in socket_override.keys():
		eff_override[k] = socket_override[k]

	var target_id: String = str(eff_override.get("mountId", _mounted_id if mount_ref == _mounted_node else mount_ref.get_meta("asset_id", mount_ref.name)))
	var validation: Dictionary = runtime.validate_mount_target(mount_ref, target_id, eff_override)
	if not bool(validation.get("ok", false)):
		return validation

	if saddle_id.is_empty() or saddle_id == MountSaddleRuntime.BARE_SADDLE_ID:
		return remove_mount_saddle(mount_ref)

	var prev_saddle: String = runtime.get_attached_saddle_id(mount_ref)
	eff_override["mountId"] = str(validation["mount_id"])
	var res: Dictionary = runtime.swap_saddle(mount_ref, saddle_id, eff_override)
	if not bool(res.get("ok", false)):
		return res

	var next_saddle: String = runtime.get_attached_saddle_id(mount_ref)
	var seat_info: Dictionary = {}
	if mount_ref == _mounted_node and is_mounted():
		_mounted_saddle_id = next_saddle
		_mounted_profile = runtime.get_mount_locomotion_profile(_mounted_id, _mounted_saddle_id)
		seat_info = sync_mounted_rider_seat()
		mount_state_changed.emit(true, _mounted_id, _mounted_saddle_id)

	mount_saddle_changed.emit(str(validation["mount_id"]), prev_saddle, next_saddle)
	res["previous_saddle_id"] = prev_saddle
	res["is_bareback"] = next_saddle.is_empty()
	if not seat_info.is_empty():
		res["seat_alignment"] = seat_info
	return res


func swap_mount_saddle(
	saddle_id: String,
	target_mount: Node3D = null,
	socket_override: Dictionary = {}
) -> Dictionary:
	return equip_mount_saddle(saddle_id, target_mount, socket_override)


## Strips any decoupled saddle from the active mount (or `target_mount`) back to bareback.
func remove_mount_saddle(target_mount: Node3D = null) -> Dictionary:
	var runtime: MountSaddleRuntime = get_mount_saddle_runtime()
	var mount_ref: Node3D = target_mount if target_mount != null else (_mounted_node if is_mounted() else null)
	if mount_ref == null or not is_instance_valid(mount_ref):
		return {"ok": false, "reason": "no_active_mount"}

	var prev_saddle: String = runtime.get_attached_saddle_id(mount_ref)
	var mount_id_str: String = _mounted_id if mount_ref == _mounted_node else str(mount_ref.get_meta("asset_id", mount_ref.name))
	var res: Dictionary = runtime.strip_saddle(mount_ref)
	if not bool(res.get("ok", false)):
		return res

	var seat_info: Dictionary = {}
	if mount_ref == _mounted_node and is_mounted():
		_mounted_saddle_id = ""
		_mounted_profile = runtime.get_mount_locomotion_profile(_mounted_id, "")
		seat_info = sync_mounted_rider_seat()
		mount_state_changed.emit(true, _mounted_id, "")

	mount_saddle_changed.emit(mount_id_str, prev_saddle, "")
	res["previous_saddle_id"] = prev_saddle
	res["is_bareback"] = true
	if not seat_info.is_empty():
		res["seat_alignment"] = seat_info
	return res


## Safely dismounts the active mount with wall, capsule, and terrain-ground clearance checks
## so the player never dismounts inside a wall or underneath terrain.
func dismount_creature(force: bool = false, terrain_height_sampler: Callable = Callable()) -> Dictionary:
	if not is_mounted():
		return {"ok": false, "reason": "not_mounted"}

	var runtime: MountSaddleRuntime = get_mount_saddle_runtime()
	var resolved_sock: Dictionary = runtime.resolve_mount_socket(_mounted_node, _mounted_socket_override)
	var torso_w: float = float(resolved_sock.get("torso_w", 0.52))
	var back_len: float = float(resolved_sock.get("back_len", 0.72))
	var back_y: float = float(resolved_sock.get("back_y", 1.20))

	var base_pos: Vector3 = global_position if is_inside_tree() else position
	var mount_fwd: Vector3 = Vector3(sin(_mounted_heading_yaw), 0.0, cos(_mounted_heading_yaw)).normalized()
	var mount_left: Vector3 = Vector3(cos(_mounted_heading_yaw), 0.0, -sin(_mounted_heading_yaw)).normalized()
	var side_dist: float = maxf(0.88, torso_w * 0.5 + capsule_radius + 0.34)
	var rear_dist: float = maxf(1.15, back_len * 0.5 + capsule_radius + 0.55)

	var candidate_specs: Array[Dictionary] = [
		{"label": "left", "offset": mount_left * side_dist},
		{"label": "right", "offset": -mount_left * side_dist},
		{"label": "rear_left", "offset": mount_left * (side_dist * 0.88) - mount_fwd * 0.82},
		{"label": "rear_right", "offset": -mount_left * (side_dist * 0.88) - mount_fwd * 0.82},
		{"label": "rear", "offset": -mount_fwd * rear_dist},
		{"label": "front_left", "offset": mount_left * (side_dist * 0.88) + mount_fwd * 0.78},
		{"label": "front_right", "offset": -mount_left * (side_dist * 0.88) + mount_fwd * 0.78},
	]

	var exclude_rids: Array[RID] = _collect_dismount_exclude_rids(_mounted_node)
	var chosen_pos: Vector3 = Vector3.ZERO
	var chosen_label: String = ""
	var found_clear: bool = false
	var checked_count: int = 0

	for spec: Dictionary in candidate_specs:
		checked_count += 1
		var probe: Dictionary = _probe_safe_dismount_position(
			base_pos,
			spec["offset"] as Vector3,
			exclude_rids,
			terrain_height_sampler
		)
		if bool(probe.get("ok", false)):
			chosen_pos = probe["position"] as Vector3
			chosen_label = str(spec["label"])
			found_clear = true
			break

	if not found_clear:
		if not force:
			return {
				"ok": false,
				"reason": "dismount_blocked_no_clearance",
				"checked_candidates": checked_count,
				"mounted": true,
			}
		# Force-dismount fallback: place cleanly above ground/mount clearance without sinking below terrain
		var fallback_y: float = base_pos.y + 0.04
		if terrain_height_sampler.is_valid():
			fallback_y = maxf(fallback_y, float(terrain_height_sampler.call(base_pos.x, base_pos.z)) + 0.04)
		var overhead_probe: Dictionary = _probe_safe_dismount_position(
			base_pos + Vector3(0.0, back_y + 0.12, 0.0),
			Vector3.ZERO,
			exclude_rids,
			terrain_height_sampler
		)
		chosen_pos = (overhead_probe["position"] as Vector3) if bool(overhead_probe.get("ok", false)) else Vector3(base_pos.x, fallback_y, base_pos.z)
		chosen_label = "forced_fallback"

	var prev_mount_id: String = _mounted_id
	var prev_saddle_id: String = _mounted_saddle_id
	var mount_rest_pos: Vector3 = base_pos
	var mount_ref: Node3D = _mounted_node

	# Leave the mount resting cleanly on the ground at its dismount spot
	if mount_ref != null and is_instance_valid(mount_ref):
		if mount_ref.is_inside_tree():
			mount_ref.global_position = mount_rest_pos
		else:
			mount_ref.position = mount_rest_pos

	_clear_mount_state_internal(false)

	if is_inside_tree():
		global_position = chosen_pos
	else:
		position = chosen_pos
	velocity = Vector3.ZERO
	_set_locomotion_state(LocomotionState.GROUNDED)
	mount_state_changed.emit(false, prev_mount_id, prev_saddle_id)

	return {
		"ok": true,
		"mounted": false,
		"previous_mount_id": prev_mount_id,
		"previous_saddle_id": prev_saddle_id,
		"dismount_position": chosen_pos,
		"dismount_side": chosen_label,
		"mount_position": mount_rest_pos,
		"checked_candidates": checked_count,
	}


## Deterministic mounted locomotion step (walk/trot/gallop/jump, turn inertia, slope pitch/roll, stamina).
## Callable both from `_physics_process` and deterministically from headless verification suites.
func step_mounted_locomotion(
	input_vec: Vector2,
	gait_intent: String,
	jump_pressed: bool,
	delta: float,
	ground_normal_override: Vector3 = Vector3.ZERO,
	grounded_override: int = -1
) -> Dictionary:
	if not is_mounted():
		return {"ok": false, "reason": "not_mounted"}

	var dt: float = maxf(0.0, delta)
	_sim_clock_sec += dt
	_decay_mounted_input_buffers(dt)
	var grounded_now: bool = is_on_floor() if grounded_override < 0 else (grounded_override == 1)
	if grounded_now:
		_coyote_timer = coyote_time_sec
		_was_on_floor = true
	else:
		_coyote_timer = maxf(0.0, _coyote_timer - dt)
		_was_on_floor = false

	var profile: Dictionary = _mounted_profile
	if profile.is_empty():
		profile = get_mount_saddle_runtime().get_mount_locomotion_profile(_mounted_id, _mounted_saddle_id)
		_mounted_profile = profile

	var walk_spd: float = float(profile.get("walk_speed", 4.4))
	var trot_spd: float = float(profile.get("trot_speed", 8.2))
	var gallop_spd: float = float(profile.get("gallop_speed", 13.8))
	var mount_jump_v: float = float(profile.get("jump_velocity", 7.4))
	var base_turn_rate: float = float(profile.get("turn_rate_rad_s", 4.8))
	var accel_rate: float = float(profile.get("accel", 15.0))
	var decel_rate: float = float(profile.get("decel", 20.0))
	var stamina_drain_rate: float = float(profile.get("stamina_drain", 11.0))
	var max_mount_slope_deg: float = float(profile.get("max_slope_deg", 45.0))

	var is_moving: bool = input_vec.length_squared() > 0.001
	var intent_norm: String = gait_intent.strip_edges().to_lower()
	if _mount_gallop_exhausted and _mount_stamina >= 16.0:
		_mount_gallop_exhausted = false

	var target_gait: int = MountGait.IDLE
	var target_speed: float = 0.0
	if is_moving:
		if intent_norm == "walk":
			target_gait = MountGait.WALK
			target_speed = walk_spd
		elif intent_norm == "gallop" and not _mount_gallop_exhausted and _mount_stamina > 2.0:
			target_gait = MountGait.GALLOP
			target_speed = gallop_spd
		else:
			target_gait = MountGait.TROT
			target_speed = trot_spd
		if _is_turn_based:
			target_speed *= 0.65

	# Momentum-scaled turn inertia: agile at walk, sweeping arc at gallop
	var speed_ratio_01: float = clampf(_mounted_speed_mps / maxf(gallop_spd, 0.1), 0.0, 1.0)
	var inertia_scale: float = lerpf(1.25, 0.56, speed_ratio_01)
	var effective_turn_rate: float = base_turn_rate * inertia_scale

	if is_moving:
		var dir_norm: Vector2 = input_vec.normalized()
		var yaw_basis := Basis(Vector3.UP, _yaw_rad)
		var desired_dir: Vector3 = (yaw_basis * Vector3(dir_norm.x, 0.0, dir_norm.y)).normalized()
		var desired_heading: float = atan2(desired_dir.x, desired_dir.z)
		var yaw_diff: float = wrapf(desired_heading - _mounted_heading_yaw, -PI, PI)
		var max_step: float = effective_turn_rate * dt
		if dt > 0.0:
			_mounted_heading_yaw = wrapf(_mounted_heading_yaw + clampf(yaw_diff, -max_step, max_step), -PI, PI)
		# Gentle speed scrub during sharp cornering so turning feels weighted
		var turn_scrub: float = lerpf(1.0, 0.78, clampf(absf(yaw_diff) / PI, 0.0, 1.0))
		_mounted_speed_mps = move_toward(_mounted_speed_mps, target_speed * turn_scrub, (accel_rate if target_speed >= _mounted_speed_mps else decel_rate) * dt)
	else:
		_mounted_speed_mps = move_toward(_mounted_speed_mps, 0.0, decel_rate * dt)

	var heading_fwd: Vector3 = Vector3(sin(_mounted_heading_yaw), 0.0, cos(_mounted_heading_yaw)).normalized()
	velocity.x = heading_fwd.x * _mounted_speed_mps
	velocity.z = heading_fwd.z * _mounted_speed_mps

	# Mounted jump (supports direct press + buffered jump + coyote time)
	var jumped: bool = false
	var wants_jump: bool = jump_pressed or has_buffered_input("jump")
	if wants_jump and (grounded_now or _coyote_timer > 0.0) and _mount_stamina >= 12.0 and not _ui_focused:
		consume_buffered_input("jump")
		velocity.y = mount_jump_v
		_mount_stamina = maxf(0.0, _mount_stamina - 12.0)
		_coyote_timer = 0.0
		grounded_now = false
		jumped = true
		add_fov_kick(2.4)

	if not grounded_now:
		velocity.y -= gravity_accel * dt

	# Mount stamina drain at gallop, tiered recovery at idle/walk/trot
	if target_gait == MountGait.GALLOP and _mounted_speed_mps > trot_spd * 1.05:
		_mount_stamina = maxf(0.0, _mount_stamina - stamina_drain_rate * dt)
		if _mount_stamina <= 0.5:
			_mount_gallop_exhausted = true
			target_gait = MountGait.TROT
	elif target_gait == MountGait.IDLE:
		_mount_stamina = minf(_max_mount_stamina, _mount_stamina + 22.0 * dt)
	elif target_gait == MountGait.WALK:
		_mount_stamina = minf(_max_mount_stamina, _mount_stamina + 14.0 * dt)
	else:
		_mount_stamina = minf(_max_mount_stamina, _mount_stamina + 6.0 * dt)

	# Resolve observed gait state
	var next_gait: int = MountGait.IDLE
	if not grounded_now:
		next_gait = MountGait.AIRBORNE
	elif _mounted_speed_mps > trot_spd * 1.08:
		next_gait = MountGait.GALLOP
	elif _mounted_speed_mps > walk_spd * 1.12:
		next_gait = MountGait.TROT
	elif _mounted_speed_mps > 0.30:
		next_gait = MountGait.WALK
	if next_gait != _mounted_gait:
		var prev_g: int = _mounted_gait
		_mounted_gait = next_gait
		mount_gait_changed.emit(prev_g, next_gait, _mounted_speed_mps)

	# Apply physics motion when in tree and no synthetic override bypass
	if is_inside_tree() and grounded_override < 0:
		move_and_slide()
		grounded_now = is_on_floor()
	elif dt > 0.0:
		var step_pos: Vector3 = (global_position if is_inside_tree() else position) + velocity * dt
		if grounded_now and step_pos.y < (global_position.y if is_inside_tree() else position.y) and velocity.y <= 0.0:
			velocity.y = 0.0
		if is_inside_tree():
			global_position = step_pos
		else:
			position = step_pos

	# Resolve ground normal for slope pitch/roll alignment
	var ground_n: Vector3 = Vector3.UP
	if ground_normal_override.length_squared() > 0.001:
		ground_n = ground_normal_override.normalized()
	elif is_inside_tree() and is_on_floor():
		ground_n = get_floor_normal().normalized()
	elif is_inside_tree() and grounded_now:
		ground_n = _sample_ground_normal_below(global_position)

	_update_mounted_slope_orientation(ground_n, grounded_now, max_mount_slope_deg, dt)

	# Dynamic gallop FOV feel
	var gallop_ratio: float = clampf((_mounted_speed_mps - trot_spd) / maxf(gallop_spd - trot_spd, 0.1), 0.0, 1.0)
	var desired_fov: float = base_camera_fov + gallop_ratio * (sprint_fov_bonus + 2.5) + _fov_kick_deg + _bow_draw_fov_offset
	_current_fov_deg = lerpf(_current_fov_deg, clampf(desired_fov, 48.0, 96.0), clampf(dt * 10.0, 0.0, 1.0))
	if camera != null:
		camera.fov = _current_fov_deg

	var target_action_elapsed: float = _player_action_elapsed + dt * lerpf(0.6, 1.75, speed_ratio_01)
	_player_action_elapsed = target_action_elapsed
	var seat_align: Dictionary = sync_mounted_rider_seat()
	step_player_action_state(dt)
	# Preserve exact mounted gait-scaled elapsed time without double-adding `dt`
	_player_action_elapsed = target_action_elapsed

	return {
		"ok": true,
		"gait": _mounted_gait,
		"gait_name": get_mount_gait_name(),
		"speed_mps": _mounted_speed_mps,
		"effective_turn_rate_rad_s": effective_turn_rate,
		"heading_yaw_rad": _mounted_heading_yaw,
		"slope_pitch_rad": _mounted_slope_pitch_rad,
		"slope_roll_rad": _mounted_slope_roll_rad,
		"slope_angle_deg": _mounted_slope_angle_deg,
		"mount_stamina": _mount_stamina,
		"jumped": jumped,
		"grounded": grounded_now,
		"seat_alignment": seat_align,
	}


## Synchronizes the mount world transform, drives V7 AvatarRig `"mount_ride"` posture if present,
## and locks the rider pelvis onto the exact bareback or saddled `rider_seat` socket.
func sync_mounted_rider_seat() -> Dictionary:
	if not is_mounted():
		return {"ok": false, "reason": "not_mounted"}

	var runtime: MountSaddleRuntime = get_mount_saddle_runtime()
	var mount_origin: Vector3 = global_position if is_inside_tree() else position
	var mount_basis: Basis = _mounted_slope_basis.orthonormalized()
	var mount_scaled_basis: Basis = mount_basis.scaled_local(_mounted_node_scale)

	if _mounted_node.is_inside_tree():
		_mounted_node.global_transform = Transform3D(mount_scaled_basis, mount_origin)
	else:
		_mounted_node.transform = Transform3D(mount_scaled_basis, mount_origin)

	var seat_xf: Transform3D = runtime.get_rider_seat_transform(_mounted_node, _mounted_socket_override)
	var dorsal_xf: Transform3D = runtime.get_dorsal_back_transform(_mounted_node, _mounted_socket_override)
	_mount_last_seat_world = seat_xf.origin
	_mount_last_dorsal_world = dorsal_xf.origin

	if _avatar_root != null and is_instance_valid(_avatar_root):
		var rig: Node3D = _find_rider_avatar_rig()
		if rig != null and rig.has_method("apply_action_pose"):
			rig.call("apply_action_pose", "mount_ride", _player_action_elapsed)

		# Rider faces mount forward with gentle 35% slope lean so torso stays naturally balanced
		var upright_basis := Basis(Vector3.UP, _mounted_heading_yaw)
		var rider_basis: Basis = upright_basis.slerp(mount_basis, 0.35).orthonormalized()
		if is_inside_tree() and _avatar_root.is_inside_tree():
			_avatar_root.global_basis = rider_basis
		else:
			_avatar_root.basis = rider_basis

		var pelvis_local: Vector3 = _resolve_rider_pelvis_local_pos(rig)
		var avatar_world_pos: Vector3 = seat_xf.origin - (rider_basis * pelvis_local)
		if is_inside_tree() and _avatar_root.is_inside_tree():
			_avatar_root.global_position = avatar_world_pos
		else:
			_avatar_root.position = avatar_world_pos - mount_origin

		var actual_pelvis_world: Vector3 = _measure_rider_pelvis_world_pos(rig, pelvis_local)
		_mount_last_pelvis_world = actual_pelvis_world
		_mount_seat_alignment_error_m = actual_pelvis_world.distance_to(seat_xf.origin)
		_mounted_camera_height_bonus = clampf((seat_xf.origin.y - mount_origin.y) - pelvis_local.y, 0.0, 2.8)
	else:
		_mount_last_pelvis_world = seat_xf.origin
		_mount_seat_alignment_error_m = 0.0
		_mounted_camera_height_bonus = 0.0

	if spring_arm != null:
		var base_h: float = float(_arm_presets[clampi(_arm_preset_index, 0, _arm_presets.size() - 1)].get("height", first_person_eye_height)) * _avatar_eye_height_scale + _mounted_camera_height_bonus
		spring_arm.position.y = base_h + _camera_step_offset_y

	return get_rider_seat_alignment()


func get_rider_seat_alignment() -> Dictionary:
	if not is_mounted():
		return {"ok": false, "mounted": false}
	var saddle_id: String = get_mounted_saddle_id()
	var runtime: MountSaddleRuntime = get_mount_saddle_runtime()
	var resolved: Dictionary = runtime.resolve_mount_socket(_mounted_node, _mounted_socket_override)
	var clipping: bool = _mount_last_pelvis_world.y < (_mount_last_dorsal_world.y - 0.005)
	var floating: bool = absf(_mount_last_pelvis_world.y - _mount_last_seat_world.y) > 0.015
	return {
		"ok": true,
		"mounted": true,
		"mount_id": _mounted_id,
		"saddle_id": saddle_id,
		"is_bareback": saddle_id.is_empty(),
		"attached_bone": str(resolved.get("attached_bone", "")),
		"dorsal_back_world": _mount_last_dorsal_world,
		"seat_world": _mount_last_seat_world,
		"rider_pelvis_world": _mount_last_pelvis_world,
		"alignment_error_m": _mount_seat_alignment_error_m,
		"clipping_into_back": clipping,
		"floating_above_seat": floating,
		"camera_height_bonus_m": _mounted_camera_height_bonus,
	}


func get_mount_state() -> Dictionary:
	if not is_mounted():
		return {
			"mounted": false,
			"mount_id": "",
			"mount_class": "",
			"saddle_id": "",
			"is_bareback": true,
			"gait": MountGait.IDLE,
			"gait_name": "idle",
			"speed_mps": 0.0,
			"mount_stamina": _mount_stamina,
			"max_mount_stamina": _max_mount_stamina,
		}
	var saddle_id: String = get_mounted_saddle_id()
	var align: Dictionary = get_rider_seat_alignment()
	return {
		"mounted": true,
		"mount_id": _mounted_id,
		"mount_class": _mounted_class,
		"saddle_id": saddle_id,
		"is_bareback": saddle_id.is_empty(),
		"attached_bone": str(align.get("attached_bone", "")),
		"gait": _mounted_gait,
		"gait_name": get_mount_gait_name(),
		"speed_mps": _mounted_speed_mps,
		"heading_yaw_rad": _mounted_heading_yaw,
		"slope_pitch_rad": _mounted_slope_pitch_rad,
		"slope_roll_rad": _mounted_slope_roll_rad,
		"slope_angle_deg": _mounted_slope_angle_deg,
		"mount_stamina": _mount_stamina,
		"max_mount_stamina": _max_mount_stamina,
		"rider_seat_world": _mount_last_seat_world,
		"rider_pelvis_world": _mount_last_pelvis_world,
		"seat_alignment_error_m": _mount_seat_alignment_error_m,
		"profile": _mounted_profile.duplicate(true),
	}


func _decay_mounted_input_buffers(dt: float) -> void:
	if dt <= 0.0:
		return
	var expired_keys: Array[String] = []
	for k_raw: Variant in _input_buffers.keys():
		var k: String = str(k_raw)
		var rem: float = float(_input_buffers[k]) - dt
		if rem <= 0.0:
			expired_keys.append(k)
		else:
			_input_buffers[k] = rem
	for ek: String in expired_keys:
		_input_buffers.erase(ek)
	if not _buffered_combat_action.is_empty() and not has_buffered_input("combat_action"):
		_buffered_combat_action = ""
		_buffered_combat_target = ""


func _physics_process_mounted(delta: float) -> void:
	var input_vec := Vector2.ZERO
	if Input.is_physical_key_pressed(KEY_W):
		input_vec.y -= 1.0
	if Input.is_physical_key_pressed(KEY_S):
		input_vec.y += 1.0
	if Input.is_physical_key_pressed(KEY_A):
		input_vec.x -= 1.0
	if Input.is_physical_key_pressed(KEY_D):
		input_vec.x += 1.0

	var gait_intent: String = "trot"
	if Input.is_physical_key_pressed(KEY_SHIFT):
		gait_intent = "gallop"
	elif _mount_walk_toggle or Input.is_physical_key_pressed(KEY_ALT):
		gait_intent = "walk"

	var jump_pressed: bool = Input.is_physical_key_pressed(KEY_SPACE)
	step_mounted_locomotion(input_vec, gait_intent, jump_pressed, delta)
	_step_soft_lock_camera(delta)


func _update_mounted_slope_orientation(ground_n: Vector3, grounded: bool, max_slope_deg: float, delta: float) -> void:
	var clamped_n: Vector3 = ground_n.normalized() if ground_n.length_squared() > 0.001 else Vector3.UP
	var raw_angle: float = clamped_n.angle_to(Vector3.UP)
	var max_rad: float = deg_to_rad(clampf(max_slope_deg, 10.0, 62.0))
	if raw_angle > max_rad and raw_angle > 1e-4:
		var axis: Vector3 = Vector3.UP.cross(clamped_n)
		if axis.length_squared() > 1e-6:
			clamped_n = Vector3.UP.rotated(axis.normalized(), max_rad).normalized()
	if not grounded:
		clamped_n = Vector3.UP

	var fwd_flat: Vector3 = Vector3(sin(_mounted_heading_yaw), 0.0, cos(_mounted_heading_yaw)).normalized()
	var slope_z: Vector3 = (fwd_flat - clamped_n * fwd_flat.dot(clamped_n))
	if slope_z.length_squared() < 1e-5:
		slope_z = fwd_flat
	else:
		slope_z = slope_z.normalized()
	var slope_x: Vector3 = clamped_n.cross(slope_z)
	if slope_x.length_squared() < 1e-5:
		slope_x = Vector3(cos(_mounted_heading_yaw), 0.0, -sin(_mounted_heading_yaw)).normalized()
	else:
		slope_x = slope_x.normalized()
	var slope_y: Vector3 = slope_z.cross(slope_x).normalized()
	var target_basis := Basis(slope_x, slope_y, slope_z).orthonormalized()

	var blend_t: float = 1.0 if delta <= 0.0 else clampf(delta * (11.0 if grounded else 4.5), 0.0, 1.0)
	_mounted_slope_basis = _mounted_slope_basis.orthonormalized().slerp(target_basis, blend_t).orthonormalized()
	_mounted_slope_pitch_rad = asin(clampf(_mounted_slope_basis.z.y, -0.95, 0.95))
	_mounted_slope_roll_rad = asin(clampf(_mounted_slope_basis.x.y, -0.95, 0.95))
	_mounted_slope_angle_deg = rad_to_deg(_mounted_slope_basis.y.angle_to(Vector3.UP))


func _sample_ground_normal_below(origin: Vector3) -> Vector3:
	if not is_inside_tree() or get_world_3d() == null:
		return Vector3.UP
	var space: PhysicsDirectSpaceState3D = get_world_3d().direct_space_state
	if space == null:
		return Vector3.UP
	var q := PhysicsRayQueryParameters3D.create(origin + Vector3(0.0, 0.85, 0.0), origin + Vector3(0.0, -1.8, 0.0))
	q.exclude = _collect_dismount_exclude_rids(_mounted_node)
	var hit: Dictionary = space.intersect_ray(q)
	if not hit.is_empty() and hit.has("normal"):
		return (hit["normal"] as Vector3).normalized()
	return Vector3.UP


func _find_rider_avatar_rig() -> Node3D:
	if _avatar_root == null or not is_instance_valid(_avatar_root):
		return null
	if _avatar_root.has_method("get_bone_world_pose") and _avatar_root.has_method("has_bone_name"):
		return _avatar_root
	var stack: Array[Node] = []
	for ch: Node in _avatar_root.get_children():
		stack.append(ch)
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and cur.has_method("get_bone_world_pose") and cur.has_method("has_bone_name"):
			return cur as Node3D
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _resolve_rider_pelvis_local_pos(rig: Node3D) -> Vector3:
	if rig != null and is_instance_valid(rig) and rig.has_method("has_bone_name") and bool(rig.call("has_bone_name", "pelvis")):
		var skel_v: Variant = rig.get("skeleton")
		if skel_v is Skeleton3D:
			var skel := skel_v as Skeleton3D
			var pidx: int = skel.find_bone("pelvis")
			if pidx >= 0:
				var bone_in_rig: Vector3 = skel.get_bone_global_pose(pidx).origin
				var rel_xf: Transform3D = _relative_transform_to_ancestor(rig, _avatar_root)
				return rel_xf * bone_in_rig
	if _avatar_root != null and is_instance_valid(_avatar_root):
		var stack: Array[Node] = []
		for ch: Node in _avatar_root.get_children():
			stack.append(ch)
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is Node3D and str(cur.name).to_lower() == "pelvis":
				return _relative_transform_to_ancestor(cur as Node3D, _avatar_root).origin
			for ch: Node in cur.get_children():
				stack.append(ch)
	return Vector3(0.0, 0.540 * 1.714 * _avatar_eye_height_scale, 0.0)


func _measure_rider_pelvis_world_pos(rig: Node3D, pelvis_local: Vector3) -> Vector3:
	if rig != null and is_instance_valid(rig) and rig.has_method("has_bone_name") and bool(rig.call("has_bone_name", "pelvis")):
		var world_xf: Transform3D = rig.call("get_bone_world_pose", "pelvis") as Transform3D
		return world_xf.origin
	if _avatar_root != null and is_instance_valid(_avatar_root):
		if _avatar_root.is_inside_tree():
			return _avatar_root.global_transform * pelvis_local
		return (transform * _avatar_root.transform) * pelvis_local
	return _mount_last_seat_world


func _relative_transform_to_ancestor(node: Node3D, ancestor: Node3D) -> Transform3D:
	var xf := Transform3D.IDENTITY
	var cur: Node = node
	while cur != null and cur != ancestor and cur is Node3D:
		xf = (cur as Node3D).transform * xf
		cur = cur.get_parent()
	return xf


func _collect_dismount_exclude_rids(mount_node: Node3D) -> Array[RID]:
	var rids: Array[RID] = []
	if get_rid().is_valid():
		rids.append(get_rid())
	if mount_node != null and is_instance_valid(mount_node):
		var stack: Array[Node] = [mount_node]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is CollisionObject3D:
				var r: RID = (cur as CollisionObject3D).get_rid()
				if r.is_valid():
					rids.append(r)
			for ch: Node in cur.get_children():
				stack.append(ch)
	return rids


func _probe_safe_dismount_position(
	base_pos: Vector3,
	horiz_offset: Vector3,
	exclude_rids: Array[RID],
	terrain_height_sampler: Callable
) -> Dictionary:
	var cand_pos: Vector3 = base_pos + horiz_offset
	var has_sampler: bool = terrain_height_sampler.is_valid()
	var sampled_ground_y: float = base_pos.y
	if has_sampler:
		sampled_ground_y = float(terrain_height_sampler.call(cand_pos.x, cand_pos.z))
		if absf(sampled_ground_y - base_pos.y) > 2.2:
			return {"ok": false, "reason": "terrain_dropoff_too_steep"}
		cand_pos.y = maxf(sampled_ground_y + 0.02, base_pos.y - 1.5)

	if is_inside_tree() and get_world_3d() != null and get_world_3d().direct_space_state != null:
		var space: PhysicsDirectSpaceState3D = get_world_3d().direct_space_state

		# 1. Lateral sweep from rider torso height to candidate so we never step through a wall
		if horiz_offset.length_squared() > 0.01:
			var lat_from: Vector3 = base_pos + Vector3(0.0, 0.92, 0.0)
			var lat_to: Vector3 = Vector3(cand_pos.x, base_pos.y + 0.92, cand_pos.z)
			var lat_q := PhysicsRayQueryParameters3D.create(lat_from, lat_to)
			lat_q.exclude = exclude_rids
			var lat_hit: Dictionary = space.intersect_ray(lat_q)
			if not lat_hit.is_empty():
				return {"ok": false, "reason": "lateral_wall_blocked"}

		# 2. Downward ground snap so player lands cleanly ON terrain (never underneath!)
		var down_from := Vector3(cand_pos.x, maxf(base_pos.y, sampled_ground_y) + 1.85, cand_pos.z)
		var down_to := Vector3(cand_pos.x, minf(base_pos.y, sampled_ground_y) - 2.6, cand_pos.z)
		var down_q := PhysicsRayQueryParameters3D.create(down_from, down_to)
		down_q.exclude = exclude_rids
		var down_hit: Dictionary = space.intersect_ray(down_q)
		if not down_hit.is_empty():
			var hit_n: Vector3 = (down_hit.get("normal", Vector3.UP) as Vector3).normalized()
			if hit_n.y < cos(deg_to_rad(max_slope_angle_deg + 10.0)):
				return {"ok": false, "reason": "dismount_slope_too_steep"}
			var hit_pos: Vector3 = down_hit["position"] as Vector3
			cand_pos.y = hit_pos.y + 0.02
			if has_sampler:
				cand_pos.y = maxf(cand_pos.y, sampled_ground_y + 0.02)
		elif has_sampler:
			cand_pos.y = sampled_ground_y + 0.02

		# 3. Full standing capsule volume clearance check (rejects walls, pillars, and low ceilings)
		if _dismount_probe_shape == null:
			_dismount_probe_shape = CapsuleShape3D.new()
			_dismount_probe_shape.radius = capsule_radius * 0.94
			_dismount_probe_shape.height = standing_capsule_height * 0.94
		var shape_q := PhysicsShapeQueryParameters3D.new()
		shape_q.shape = _dismount_probe_shape
		shape_q.transform = Transform3D(Basis.IDENTITY, cand_pos + Vector3(0.0, standing_capsule_height * 0.5 + 0.05, 0.0))
		shape_q.exclude = exclude_rids
		var overlaps: Array[Dictionary] = space.intersect_shape(shape_q, 4)
		if not overlaps.is_empty():
			return {"ok": false, "reason": "capsule_volume_blocked"}

	return {"ok": true, "position": cand_pos}


func _clear_mount_state_internal(emit_signals: bool) -> void:
	var was_mounted: bool = _mounted_node != null or not _mounted_id.is_empty()
	var prev_id: String = _mounted_id
	var prev_sid: String = _mounted_saddle_id
	_mounted_node = null
	_mounted_id = ""
	_mounted_class = ""
	_mounted_saddle_id = ""
	_mounted_socket_override.clear()
	_mounted_profile.clear()
	_mounted_gait = MountGait.IDLE
	_mounted_speed_mps = 0.0
	_mounted_node_scale = Vector3.ONE
	_mounted_slope_basis = Basis.IDENTITY
	_mounted_slope_pitch_rad = 0.0
	_mounted_slope_roll_rad = 0.0
	_mounted_slope_angle_deg = 0.0
	_mount_gallop_exhausted = false
	_mounted_camera_height_bonus = 0.0
	_mount_last_seat_world = Vector3.ZERO
	_mount_last_pelvis_world = Vector3.ZERO
	_mount_last_dorsal_world = Vector3.ZERO
	_mount_seat_alignment_error_m = 0.0
	if was_mounted:
		floor_max_angle = deg_to_rad(max_slope_angle_deg)
	if was_mounted and _avatar_root != null and is_instance_valid(_avatar_root):
		_avatar_root.transform = _mount_saved_avatar_transform
	if was_mounted and spring_arm != null and is_instance_valid(spring_arm):
		var base_h: float = float(_arm_presets[clampi(_arm_preset_index, 0, _arm_presets.size() - 1)].get("height", first_person_eye_height)) * _avatar_eye_height_scale
		spring_arm.position.y = base_h + _camera_step_offset_y
	if was_mounted and emit_signals:
		_set_locomotion_state(LocomotionState.GROUNDED)
		mount_state_changed.emit(false, prev_id, prev_sid)

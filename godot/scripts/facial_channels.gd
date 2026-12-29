class_name FacialChannels
extends RefCounted

## Ticket 312B / WP-V02-F: Approved Distance-Adaptive Option 2 (Near LOD0 Rev C3) +
## Option 1 (Far LOD1 Micro-Iris) Creature Eye Runtime + 17 Facial Expressions + Ear/Mouth Channels.
## Guarantees:
## - Recessed Orbital Socket (orbital_socket_depth_vox >= 1, flush recessed, ZERO protruding slab)
## - Layered Micro-Voxel Eyeball (sclera / iris / bounded pupil <= 60% / catchlight; ZERO SphereMesh)
## - Distance-Adaptive LOD: Near (LOD0 < 4.5m) Option 2 Rev C3 + Far (LOD1 >= 4.5m) Option 1 (NO Option 3)
## - Bright Cat Night-Eye Fix: vivid glowing nocturnal amber-gold/emerald iris rim + bright catchlight
## - Full `Compound` arthropod pupil shape support (zero silent drops)
## - Clean upper-down integer-stepped flush sliding voxel eyelid shutter (0..shutter_steps)
## - Three mandatory live states: blink, nocturnal, hostile (mood_tint).

const OPTION_B_MODE: String = "option2_near_option1_far"
const EYE_LOD_OPTION2_NEAR: int = 0
const EYE_LOD_OPTION1_FAR: int = 1
const EYE_SCHEME_OPTION2_NEAR: String = "option2_near_rev_c3"
const EYE_SCHEME_OPTION1_FAR: String = "option1_far_micro_iris"
const EYE_LOD_SWITCH_DISTANCE_M: float = 4.5
const MAX_BOUNDED_PUPIL_RATIO: float = 0.60
const SHUTTER_STEPS: int = 4
const JAW_CLOSED_EPSILON: float = 0.001

const PUPIL_SHAPES: Array = [
	"Round",
	"VerticalSlit",
	"HorizontalRect",
	"GlowingCore",
	"Compound",
]

const PUPIL_SHAPE_IDS: Dictionary = {
	"Round": 0,
	"VerticalSlit": 1,
	"HorizontalRect": 2,
	"GlowingCore": 3,
	"Compound": 4,
}

const EXPRESSIONS_17: Array = [
	"neutral",
	"alert",
	"happy",
	"angry",
	"hostile",
	"fear",
	"sad",
	"curious",
	"sleepy",
	"sleeping",
	"pain",
	"roar",
	"snarl",
	"eat",
	"speak",
	"parley",
	"victory",
]

const HUMANOID_ACTION_EXPRESSIONS: Dictionary = {
	# Locomotion & Traversal
	"idle": {"expression": "neutral", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.8, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "scan", "brow_pitch_rad": 0.0, "lid_bias": 0.0},
	"walk": {"expression": "neutral", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.8, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": 0.0, "lid_bias": 0.0},
	"jog": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.2, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": 0.08, "lid_bias": 0.0},
	"run": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.4, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": 0.10, "lid_bias": 0.0},
	"sprint": {"expression": "angry", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 5.0, "jaw_mode": "exert", "jaw_amp_rad": 0.12, "gaze_mode": "forward", "brow_pitch_rad": 0.18, "lid_bias": 0.0},
	"backstep": {"expression": "alert", "mood_tag": "alert", "eye_state": "normal", "blink_cadence_s": 4.6, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "target_lock", "brow_pitch_rad": 0.12, "lid_bias": 0.0},
	"crouch": {"expression": "alert", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 4.8, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "scan", "brow_pitch_rad": 0.10, "lid_bias": 0.08},
	"crouch_walk": {"expression": "alert", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 4.8, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "scan", "brow_pitch_rad": 0.12, "lid_bias": 0.08},
	"jump": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 5.2, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": -0.06, "lid_bias": 0.0},
	"fall": {"expression": "fear", "mood_tag": "fear", "eye_state": "normal", "blink_cadence_s": 0.0, "jaw_mode": "gasp", "jaw_amp_rad": 0.22, "gaze_mode": "down_work", "brow_pitch_rad": -0.18, "lid_bias": 0.0},
	"land": {"expression": "pain", "mood_tag": "exert", "eye_state": "normal", "blink_cadence_s": 2.4, "jaw_mode": "exert", "jaw_amp_rad": 0.10, "gaze_mode": "forward", "brow_pitch_rad": 0.16, "lid_bias": 0.20},
	"climb": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.6, "jaw_mode": "exert", "jaw_amp_rad": 0.08, "gaze_mode": "up_sky", "brow_pitch_rad": 0.14, "lid_bias": 0.0},
	"swim": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 3.4, "jaw_mode": "exert", "jaw_amp_rad": 0.10, "gaze_mode": "forward", "brow_pitch_rad": 0.10, "lid_bias": 0.08},
	"raise_arms": {"expression": "victory", "mood_tag": "happy", "eye_state": "normal", "blink_cadence_s": 3.4, "jaw_mode": "laugh", "jaw_amp_rad": 0.14, "gaze_mode": "up_sky", "brow_pitch_rad": -0.16, "lid_bias": 0.10},
	"mount_ride": {"expression": "alert", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 4.0, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": 0.06, "lid_bias": 0.0},
	# Combat & Recovery
	"dodge": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 5.0, "jaw_mode": "exert", "jaw_amp_rad": 0.08, "gaze_mode": "target_lock", "brow_pitch_rad": 0.16, "lid_bias": 0.08},
	"sword_swing": {"expression": "angry", "mood_tag": "determined", "eye_state": "hostile", "blink_cadence_s": 5.5, "jaw_mode": "exert", "jaw_amp_rad": 0.16, "gaze_mode": "target_lock", "brow_pitch_rad": 0.24, "lid_bias": 0.0},
	"weapon_draw": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.6, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "target_lock", "brow_pitch_rad": 0.14, "lid_bias": 0.0},
	"weapon_sheathe": {"expression": "neutral", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.8, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": 0.0, "lid_bias": 0.0},
	"combo_slash_1": {"expression": "alert", "mood_tag": "determined", "eye_state": "hostile", "blink_cadence_s": 5.5, "jaw_mode": "exert", "jaw_amp_rad": 0.12, "gaze_mode": "target_lock", "brow_pitch_rad": 0.20, "lid_bias": 0.0},
	"combo_slash_2": {"expression": "angry", "mood_tag": "determined", "eye_state": "hostile", "blink_cadence_s": 5.5, "jaw_mode": "exert", "jaw_amp_rad": 0.16, "gaze_mode": "target_lock", "brow_pitch_rad": 0.24, "lid_bias": 0.0},
	"combo_slash_3": {"expression": "roar", "mood_tag": "angry", "eye_state": "hostile", "blink_cadence_s": 6.0, "jaw_mode": "exert", "jaw_amp_rad": 0.26, "gaze_mode": "target_lock", "brow_pitch_rad": 0.28, "lid_bias": 0.0},
	"heavy_cleave": {"expression": "roar", "mood_tag": "angry", "eye_state": "hostile", "blink_cadence_s": 6.0, "jaw_mode": "exert", "jaw_amp_rad": 0.28, "gaze_mode": "target_lock", "brow_pitch_rad": 0.30, "lid_bias": 0.0},
	"shield_block": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 5.2, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "target_lock", "brow_pitch_rad": 0.18, "lid_bias": 0.05},
	"guard": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 5.0, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "target_lock", "brow_pitch_rad": 0.16, "lid_bias": 0.05},
	"parry": {"expression": "victory", "mood_tag": "determined", "eye_state": "hostile", "blink_cadence_s": 5.5, "jaw_mode": "exert", "jaw_amp_rad": 0.10, "gaze_mode": "target_lock", "brow_pitch_rad": 0.20, "lid_bias": 0.0},
	"bow_draw": {"expression": "alert", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 6.0, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "target_lock", "brow_pitch_rad": 0.14, "lid_bias": 0.12},
	"bow_release": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.4, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "target_lock", "brow_pitch_rad": 0.12, "lid_bias": 0.0},
	"cast": {"expression": "curious", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 5.2, "jaw_mode": "speak", "jaw_amp_rad": 0.14, "gaze_mode": "target_lock", "brow_pitch_rad": -0.08, "lid_bias": 0.0},
	"cast_channel": {"expression": "alert", "mood_tag": "focused", "eye_state": "nocturnal", "blink_cadence_s": 5.8, "jaw_mode": "speak", "jaw_amp_rad": 0.16, "gaze_mode": "target_lock", "brow_pitch_rad": 0.10, "lid_bias": 0.0},
	"dual_flurry": {"expression": "hostile", "mood_tag": "angry", "eye_state": "hostile", "blink_cadence_s": 6.0, "jaw_mode": "exert", "jaw_amp_rad": 0.18, "gaze_mode": "target_lock", "brow_pitch_rad": 0.26, "lid_bias": 0.0},
	"potion_drink": {"expression": "eat", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.0, "jaw_mode": "chew", "jaw_amp_rad": 0.14, "gaze_mode": "up_sky", "brow_pitch_rad": -0.06, "lid_bias": 0.15},
	"hit_react": {"expression": "pain", "mood_tag": "hurt", "eye_state": "normal", "blink_cadence_s": 1.8, "jaw_mode": "gasp", "jaw_amp_rad": 0.24, "gaze_mode": "averted", "brow_pitch_rad": -0.14, "lid_bias": 0.35},
	"hit_flinch": {"expression": "pain", "mood_tag": "hurt", "eye_state": "normal", "blink_cadence_s": 1.8, "jaw_mode": "gasp", "jaw_amp_rad": 0.20, "gaze_mode": "averted", "brow_pitch_rad": -0.14, "lid_bias": 0.35},
	"stagger": {"expression": "pain", "mood_tag": "hurt", "eye_state": "normal", "blink_cadence_s": 2.0, "jaw_mode": "gasp", "jaw_amp_rad": 0.18, "gaze_mode": "down_work", "brow_pitch_rad": -0.12, "lid_bias": 0.30},
	"knockdown": {"expression": "pain", "mood_tag": "hurt", "eye_state": "normal", "blink_cadence_s": 1.6, "jaw_mode": "gasp", "jaw_amp_rad": 0.22, "gaze_mode": "averted", "brow_pitch_rad": -0.18, "lid_bias": 0.45},
	"get_up": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 3.6, "jaw_mode": "exert", "jaw_amp_rad": 0.10, "gaze_mode": "forward", "brow_pitch_rad": 0.16, "lid_bias": 0.10},
	"death": {"expression": "sleeping", "mood_tag": "hurt", "eye_state": "normal", "blink_cadence_s": 0.0, "jaw_mode": "relaxed", "jaw_amp_rad": 0.0, "gaze_mode": "closed", "brow_pitch_rad": -0.08, "lid_bias": 1.0},
	# Everyday Life, Craft & World Interaction
	"sit_chair": {"expression": "neutral", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.6, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "scan", "brow_pitch_rad": 0.0, "lid_bias": 0.0},
	"sit_ground": {"expression": "sleepy", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.2, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": -0.04, "lid_bias": 0.20},
	"eat_seated": {"expression": "eat", "mood_tag": "happy", "eye_state": "normal", "blink_cadence_s": 3.2, "jaw_mode": "chew", "jaw_amp_rad": 0.18, "gaze_mode": "down_work", "brow_pitch_rad": -0.10, "lid_bias": 0.08},
	"drink_mug": {"expression": "eat", "mood_tag": "happy", "eye_state": "normal", "blink_cadence_s": 3.0, "jaw_mode": "chew", "jaw_amp_rad": 0.14, "gaze_mode": "up_sky", "brow_pitch_rad": -0.08, "lid_bias": 0.12},
	"read_book": {"expression": "curious", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 4.8, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": -0.06, "lid_bias": 0.08},
	"sleep_bed": {"expression": "sleeping", "mood_tag": "sleepy", "eye_state": "normal", "blink_cadence_s": 0.0, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "closed", "brow_pitch_rad": -0.04, "lid_bias": 1.0},
	"lean_wall": {"expression": "sleepy", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.4, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "scan", "brow_pitch_rad": -0.02, "lid_bias": 0.18},
	"smith_hammer": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.8, "jaw_mode": "exert", "jaw_amp_rad": 0.10, "gaze_mode": "down_work", "brow_pitch_rad": 0.18, "lid_bias": 0.0},
	"cook_stir": {"expression": "happy", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 3.8, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": -0.08, "lid_bias": 0.0},
	"chop_wood": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.8, "jaw_mode": "exert", "jaw_amp_rad": 0.12, "gaze_mode": "down_work", "brow_pitch_rad": 0.18, "lid_bias": 0.0},
	"mine_pickaxe": {"expression": "angry", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 5.0, "jaw_mode": "exert", "jaw_amp_rad": 0.14, "gaze_mode": "down_work", "brow_pitch_rad": 0.22, "lid_bias": 0.0},
	"fish_cast": {"expression": "curious", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 4.6, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": -0.06, "lid_bias": 0.0},
	"harvest_gather": {"expression": "curious", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 4.0, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": -0.06, "lid_bias": 0.0},
	"sweep_broom": {"expression": "neutral", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.8, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": 0.0, "lid_bias": 0.0},
	"carry_crate": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.6, "jaw_mode": "exert", "jaw_amp_rad": 0.08, "gaze_mode": "forward", "brow_pitch_rad": 0.14, "lid_bias": 0.0},
	"inspect_clue": {"expression": "curious", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 5.4, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": 0.12, "lid_bias": 0.08},
	"pick_lock": {"expression": "curious", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 5.6, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": 0.10, "lid_bias": 0.10},
	"play_lute": {"expression": "happy", "mood_tag": "happy", "eye_state": "normal", "blink_cadence_s": 3.4, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": -0.14, "lid_bias": 0.10},
	"open_chest": {"expression": "curious", "mood_tag": "happy", "eye_state": "normal", "blink_cadence_s": 3.6, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": -0.14, "lid_bias": 0.0},
	"pour_bucket": {"expression": "alert", "mood_tag": "focused", "eye_state": "normal", "blink_cadence_s": 4.2, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": 0.08, "lid_bias": 0.0},
	"pull_lever": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.4, "jaw_mode": "exert", "jaw_amp_rad": 0.10, "gaze_mode": "down_work", "brow_pitch_rad": 0.16, "lid_bias": 0.0},
	# Social & Expressive Emotes
	"wave_greet": {"expression": "happy", "mood_tag": "happy", "eye_state": "normal", "blink_cadence_s": 2.8, "jaw_mode": "speak", "jaw_amp_rad": 0.12, "gaze_mode": "forward", "brow_pitch_rad": -0.16, "lid_bias": 0.08},
	"bow_courtesy": {"expression": "parley", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.4, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": -0.06, "lid_bias": 0.15},
	"salute_guard": {"expression": "alert", "mood_tag": "determined", "eye_state": "normal", "blink_cadence_s": 4.6, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": 0.10, "lid_bias": 0.0},
	"talk_gesture": {"expression": "speak", "mood_tag": "talking", "eye_state": "normal", "blink_cadence_s": 2.4, "jaw_mode": "speak", "jaw_amp_rad": 0.18, "gaze_mode": "forward", "brow_pitch_rad": -0.04, "lid_bias": 0.0},
	"talk_emphatic": {"expression": "speak", "mood_tag": "talking", "eye_state": "normal", "blink_cadence_s": 2.2, "jaw_mode": "speak", "jaw_amp_rad": 0.24, "gaze_mode": "forward", "brow_pitch_rad": 0.10, "lid_bias": 0.0},
	"laugh_hearty": {"expression": "happy", "mood_tag": "happy", "eye_state": "normal", "blink_cadence_s": 2.2, "jaw_mode": "laugh", "jaw_amp_rad": 0.28, "gaze_mode": "up_sky", "brow_pitch_rad": -0.18, "lid_bias": 0.22},
	"nod_agree": {"expression": "happy", "mood_tag": "talking", "eye_state": "normal", "blink_cadence_s": 3.0, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": -0.10, "lid_bias": 0.05},
	"shake_head": {"expression": "sad", "mood_tag": "talking", "eye_state": "normal", "blink_cadence_s": 3.2, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "averted", "brow_pitch_rad": -0.10, "lid_bias": 0.10},
	"point_direction": {"expression": "alert", "mood_tag": "talking", "eye_state": "normal", "blink_cadence_s": 3.0, "jaw_mode": "speak", "jaw_amp_rad": 0.14, "gaze_mode": "target_lock", "brow_pitch_rad": 0.06, "lid_bias": 0.0},
	"beckon_follow": {"expression": "parley", "mood_tag": "talking", "eye_state": "normal", "blink_cadence_s": 2.8, "jaw_mode": "speak", "jaw_amp_rad": 0.14, "gaze_mode": "forward", "brow_pitch_rad": -0.08, "lid_bias": 0.0},
	"cheer_celebrate": {"expression": "victory", "mood_tag": "happy", "eye_state": "normal", "blink_cadence_s": 2.6, "jaw_mode": "laugh", "jaw_amp_rad": 0.26, "gaze_mode": "up_sky", "brow_pitch_rad": -0.20, "lid_bias": 0.16},
	"shrug": {"expression": "curious", "mood_tag": "talking", "eye_state": "normal", "blink_cadence_s": 2.8, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "forward", "brow_pitch_rad": -0.14, "lid_bias": 0.0},
	"cower_rain": {"expression": "sad", "mood_tag": "sad", "eye_state": "normal", "blink_cadence_s": 2.6, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": -0.16, "lid_bias": 0.26},
	"warm_hands_fire": {"expression": "happy", "mood_tag": "calm", "eye_state": "normal", "blink_cadence_s": 3.6, "jaw_mode": "closed", "jaw_amp_rad": 0.0, "gaze_mode": "down_work", "brow_pitch_rad": -0.10, "lid_bias": 0.12},
}

var eye_pipeline_mode: String = OPTION_B_MODE
var uses_sphere_mesh: bool = false
var orbital_socket_depth_vox: int = 1
var micro_voxel_layers: Array = ["sclera", "iris", "nocturnal_iris_rim", "pupil", "cornea_catchlight"]
var pupil_shape: String = "Round"
var pupil_shape_id: int = 0
var iris_color: Color = Color(0.92, 0.72, 0.24, 1.0)
var nocturnal_species: bool = false
var eye_lod: int = EYE_LOD_OPTION2_NEAR
var eye_scheme: String = EYE_SCHEME_OPTION2_NEAR
var shutter_steps: int = SHUTTER_STEPS
var shutter_step: int = 0
var blink_closed: float = 0.0
var pupil_dilation: float = 0.45
var pupil_span_ratio: float = 0.38
var night_glow: float = 0.0
var nocturnal_rim_color: Color = Color(0.98, 0.78, 0.28, 1.0)
var nocturnal_rim_gain: float = 0.0
var catchlight_gain: float = 0.94
var mood_tint: Color = Color(1.0, 1.0, 1.0, 1.0)
var active_expression: String = "neutral"
var jaw_open_rad: float = 0.0
var mouth_closed: bool = true
var has_ears: bool = true
var ear_droop_rad: float = 0.0
var ear_l_rot: Vector3 = Vector3.ZERO
var ear_r_rot: Vector3 = Vector3.ZERO


static func normalize_pupil_shape(raw_shape: String) -> String:
	var cleaned: String = raw_shape.strip_edges()
	if PUPIL_SHAPE_IDS.has(cleaned):
		return cleaned
	var low: String = cleaned.to_lower()
	if low == "verticalslit" or low == "vertical_slit":
		return "VerticalSlit"
	if low == "horizontalrect" or low == "horizontal_rect":
		return "HorizontalRect"
	if low == "glowingcore" or low == "glowing_core":
		return "GlowingCore"
	if low == "compound" or low == "ommatidia":
		return "Compound"
	return "Round"


static func resolve_eye_lod(distance_m: float) -> Dictionary:
	var lod: int = EYE_LOD_OPTION1_FAR if distance_m >= EYE_LOD_SWITCH_DISTANCE_M else EYE_LOD_OPTION2_NEAR
	return {
		"lod": lod,
		"scheme": EYE_SCHEME_OPTION1_FAR if lod == EYE_LOD_OPTION1_FAR else EYE_SCHEME_OPTION2_NEAR,
		"max_pupil_ratio": MAX_BOUNDED_PUPIL_RATIO,
		"switch_distance_m": EYE_LOD_SWITCH_DISTANCE_M,
	}


func configure_species(
	p_has_ears: bool,
	p_ear_droop_rad: float = 0.0,
	p_socket_depth_vox: int = 1,
	p_pupil_shape: String = "Round",
	p_iris_color: Color = Color(0.92, 0.72, 0.24, 1.0),
	p_nocturnal: bool = false
) -> void:
	has_ears = p_has_ears
	ear_droop_rad = p_ear_droop_rad
	orbital_socket_depth_vox = maxi(1, p_socket_depth_vox)
	pupil_shape = normalize_pupil_shape(p_pupil_shape)
	pupil_shape_id = int(PUPIL_SHAPE_IDS.get(pupil_shape, 0))
	iris_color = p_iris_color
	nocturnal_species = p_nocturnal
	# Emerald nocturnal rim if green-dominant iris, otherwise rich nocturnal amber-gold
	if iris_color.g > iris_color.r * 1.15 and iris_color.g > iris_color.b * 1.05:
		nocturnal_rim_color = Color(0.28, 0.93, 0.55, 1.0)
	else:
		nocturnal_rim_color = Color(0.98, 0.78, 0.28, 1.0)
	uses_sphere_mesh = false
	eye_pipeline_mode = OPTION_B_MODE


func sample(
	expression: String,
	t: float,
	eye_state: String = "normal",
	cue_primitive: String = "idle",
	distance_m: float = 1.5
) -> Dictionary:
	var expr: String = expression.strip_edges().to_lower()
	if not EXPRESSIONS_17.has(expr):
		expr = "neutral"
	active_expression = expr

	var lod_info: Dictionary = resolve_eye_lod(distance_m)
	eye_lod = int(lod_info["lod"])
	eye_scheme = str(lod_info["scheme"])

	var mode: String = eye_state.strip_edges().to_lower()
	shutter_step = 0
	pupil_dilation = 0.45
	night_glow = 0.0
	nocturnal_rim_gain = 0.0
	mood_tint = Color(1.0, 1.0, 1.0, 1.0)

	var is_compound: bool = (pupil_shape == "Compound")

	# 1. Option 2 (Near) + Option 1 (Far) Eye States: flush shutter blink, luminous nocturnal rim, hostile tint
	if not is_compound and (mode == "blink" or expr == "sleeping"):
		if expr == "sleeping":
			shutter_step = shutter_steps
		else:
			# Hard-edged integer-stepped flush upper-down sliding voxel eyelid shutter (0..4)
			var cycle: float = fmod(maxf(0.0, t), 1.0)
			var tri: float = (cycle * 2.0) if cycle <= 0.5 else ((1.0 - cycle) * 2.0)
			shutter_step = clampi(int(round(tri * float(shutter_steps))), 0, shutter_steps)
	elif mode == "nocturnal":
		shutter_step = 0
		pupil_dilation = 0.92
		night_glow = 0.88
		# Bright Cat Night-Eye Fix: keep vivid luminous glowing amber-gold/emerald iris rim in Option 2 night mode!
		nocturnal_rim_gain = 1.15 if (nocturnal_species or pupil_shape == "VerticalSlit") else 0.85
		mood_tint = Color(0.98, 0.94, 0.80, 1.0)
	elif mode == "hostile" or expr == "hostile" or expr == "angry" or expr == "snarl" or expr == "roar":
		shutter_step = 0
		pupil_dilation = 0.32
		night_glow = 0.42
		nocturnal_rim_gain = 0.65
		mood_tint = Color(0.96, 0.20, 0.14, 1.0)
	elif not is_compound and expr == "sleepy":
		shutter_step = 2
		pupil_dilation = 0.38
	elif expr == "fear":
		shutter_step = 0
		pupil_dilation = 0.22
		mood_tint = Color(0.84, 0.90, 1.0, 1.0)
	elif expr == "happy" or expr == "victory":
		shutter_step = 0 if is_compound else 1
		pupil_dilation = 0.55
		mood_tint = Color(1.0, 0.96, 0.86, 1.0)

	blink_closed = float(shutter_step) / float(maxi(shutter_steps, 1))
	var open_factor: float = clampf(1.0 - blink_closed, 0.0, 1.0)
	# Strictly bounded pupil span ratio (NEVER exceeds 60% of socket height/width!)
	pupil_span_ratio = clampf(lerpf(0.24, MAX_BOUNDED_PUPIL_RATIO, pupil_dilation), 0.18, MAX_BOUNDED_PUPIL_RATIO)
	nocturnal_rim_gain *= open_factor
	catchlight_gain = 0.95 * open_factor

	# 2. Mouth / Oral Closure Channel (strictly closed during idle/rest/sleep)
	var prim: String = cue_primitive.strip_edges().to_lower()
	if prim in ["speak", "roar", "chew", "ruminate", "attack_bite", "rooster_crow", "pack_howl", "throat_sac_croak", "smoke_exhale"] or expr in ["roar", "speak", "eat", "snarl"]:
		jaw_open_rad = 0.24 + 0.18 * absf(sin(t * TAU * 2.2))
		mouth_closed = false
	else:
		jaw_open_rad = 0.0
		mouth_closed = absf(jaw_open_rad) <= JAW_CLOSED_EPSILON

	# 3. Ear Articulation Channel (safe no-op for earless species; lop-eared droop honored)
	if has_ears:
		var perk: float = 0.0
		if expr in ["alert", "curious", "hostile"]:
			perk = 0.22
		elif expr in ["fear", "sad", "sleepy", "sleeping"]:
			perk = -0.26
		var flutter: float = 0.05 * sin(t * TAU * 1.5)
		ear_l_rot = Vector3(perk + ear_droop_rad, 0.0, flutter)
		ear_r_rot = Vector3(perk + ear_droop_rad, 0.0, -flutter)
	else:
		ear_l_rot = Vector3.ZERO
		ear_r_rot = Vector3.ZERO

	return {
		"eye_pipeline_mode": eye_pipeline_mode,
		"eye_lod": eye_lod,
		"eye_scheme": eye_scheme,
		"pupil_shape": pupil_shape,
		"pupil_shape_id": pupil_shape_id,
		"max_pupil_span_ratio": pupil_span_ratio,
		"flush_recessed_shutter": true,
		"uses_sphere_mesh": uses_sphere_mesh,
		"orbital_socket_depth_vox": orbital_socket_depth_vox,
		"micro_voxel_layers": micro_voxel_layers.duplicate(),
		"shutter_steps": shutter_steps,
		"shutter_step": shutter_step,
		"blink_closed": blink_closed,
		"pupil_dilation": pupil_dilation,
		"night_glow": night_glow * open_factor,
		"nocturnal_rim_color": nocturnal_rim_color,
		"nocturnal_rim_gain": nocturnal_rim_gain,
		"catchlight_gain": catchlight_gain,
		"mood_tint": mood_tint,
		"expression": active_expression,
		"jaw_open_rad": jaw_open_rad,
		"mouth_closed": mouth_closed,
		"has_ears": has_ears,
		"ear_l_rot": ear_l_rot,
		"ear_r_rot": ear_r_rot,
	}


func apply_to_shader_material(mat: ShaderMaterial) -> bool:
	if mat == null:
		return false
	mat.set_shader_parameter("eye_shutter_steps", shutter_steps)
	mat.set_shader_parameter("eye_shutter_step", shutter_step)
	mat.set_shader_parameter("eye_recess_depth_vox", float(orbital_socket_depth_vox))
	mat.set_shader_parameter("eye_mood_tint", mood_tint)
	mat.set_shader_parameter("eye_blink_closed", blink_closed)
	mat.set_shader_parameter("eye_pupil_dilation", pupil_dilation)
	mat.set_shader_parameter("eye_night_glow", night_glow)
	mat.set_shader_parameter("eye_lod_mode", eye_lod)
	mat.set_shader_parameter("eye_pupil_shape", pupil_shape_id)
	mat.set_shader_parameter("eye_nocturnal_rim_color", nocturnal_rim_color)
	mat.set_shader_parameter("eye_nocturnal_rim_gain", nocturnal_rim_gain)
	mat.set_shader_parameter("eye_catchlight_gain", catchlight_gain)
	return true


## Maps every humanoid locomotion, combat, life, craft, and social action onto a canonical
## EXPRESSIONS_17 preset paired with blink cadence, jaw animation mode, gaze target, and brow bias.
static func resolve_expression_for_humanoid_action(action_name: String) -> Dictionary:
	var key: String = action_name.strip_edges().to_lower()
	if HUMANOID_ACTION_EXPRESSIONS.has(key):
		var out: Dictionary = (HUMANOID_ACTION_EXPRESSIONS[key] as Dictionary).duplicate(true)
		out["action"] = key
		return out
	var fallback: Dictionary = (HUMANOID_ACTION_EXPRESSIONS["idle"] as Dictionary).duplicate(true)
	fallback["action"] = key
	return fallback


## Converts a sampled FacialChannels frame + optional action expression metadata into
## safe Euler rotations for the 5 canonical humanoid facial bones (`jaw`, `eyelid.L/R`, `brow.L/R`).
static func compute_facial_bone_rotations(
	sampled: Dictionary,
	expr_meta: Dictionary = {},
	t: float = 0.0
) -> Dictionary:
	var expr: String = str(sampled.get("expression", expr_meta.get("expression", "neutral"))).strip_edges().to_lower()
	var jaw_rad: float = float(sampled.get("jaw_open_rad", 0.0))
	var jaw_mode: String = str(expr_meta.get("jaw_mode", ""))
	var jaw_amp: float = float(expr_meta.get("jaw_amp_rad", 0.0))
	if jaw_amp > 0.0:
		match jaw_mode:
			"laugh":
				jaw_rad = maxf(jaw_rad, jaw_amp * (0.45 + 0.55 * absf(sin(t * TAU * 3.1))))
			"chew":
				jaw_rad = maxf(jaw_rad, jaw_amp * (0.25 + 0.75 * absf(sin(t * TAU * 1.4))))
			"speak":
				jaw_rad = maxf(jaw_rad, jaw_amp * (0.20 + 0.80 * absf(sin(t * TAU * 2.6))))
			"exert", "gasp":
				jaw_rad = maxf(jaw_rad, jaw_amp)
	var lid_bias: float = clampf(float(expr_meta.get("lid_bias", 0.0)), 0.0, 1.0)
	var blink_val: float = maxf(clampf(float(sampled.get("blink_closed", 0.0)), 0.0, 1.0), lid_bias)
	var lid_pitch: float = clampf(blink_val * 0.42, 0.0, 0.42)
	var brow_pitch: float = 0.0
	if expr_meta.has("brow_pitch_rad"):
		brow_pitch = float(expr_meta["brow_pitch_rad"])
	elif expr in ["angry", "hostile", "snarl", "roar"]:
		brow_pitch = 0.24
	elif expr in ["happy", "victory", "curious", "alert"]:
		brow_pitch = -0.16
	elif expr in ["sad", "fear"]:
		brow_pitch = -0.10
	brow_pitch = clampf(brow_pitch, -0.35, 0.35)
	jaw_rad = clampf(jaw_rad, 0.0, 0.55)
	return {
		"jaw": Vector3(jaw_rad, 0.0, 0.0),
		"eyelid.L": Vector3(lid_pitch, 0.0, 0.0),
		"eyelid.R": Vector3(lid_pitch, 0.0, 0.0),
		"brow.L": Vector3(brow_pitch, 0.0, 0.0),
		"brow.R": Vector3(brow_pitch, 0.0, 0.0),
	}


# ============================================================================
# Prototype v7 + Option 3 (1.25 cm, 16x20 skull, 4x3 recessed Option-B eyes)
# 12 Dynamic Facial Expressions + 4-Stage Natural Blink Shutter
# ============================================================================

const OPTION3_EXPRESSION_IDS: Array = [
	"neutral",
	"happy",
	"laugh",
	"angry",
	"determined",
	"surprised",
	"sad",
	"smirk",
	"fear",
	"sleepy",
	"talking",
	"blink_closed",
]

const OPTION3_EXPRESSION_LABELS_ZH: Dictionary = {
	"neutral": "平静",
	"happy": "微笑",
	"laugh": "大笑",
	"angry": "怒意",
	"determined": "坚定",
	"surprised": "惊讶",
	"sad": "忧伤",
	"smirk": "轻笑",
	"fear": "惊惧",
	"sleepy": "困倦",
	"talking": "交谈",
	"blink_closed": "闭眼",
}

const OPTION3_BLINK_SHUTTER_MAX_ROWS: int = 3

const OPTION3_EXPRESSION_CONFIG_12: Dictionary = {
	"neutral": {
		"brow_offset_l": 0, "brow_offset_r": 0, "brow_tilt_l": 0, "brow_tilt_r": 0,
		"brow_pitch_rad_l": 0.0, "brow_pitch_rad_r": 0.0, "brow_roll_rad_l": 0.0, "brow_roll_rad_r": 0.0,
		"shutter_rows": 0, "lower_lid_lift": 0, "pupil_scale": 1.0,
		"gaze_bias_x": 0.0, "gaze_bias_y": 0.0, "mouth_shape": "neutral",
		"jaw_open_ratio": 0.0, "jaw_open_rad": 0.0, "cheek_blush": 0.08, "blink_cadence_s": 3.8,
	},
	"happy": {
		"brow_offset_l": 1, "brow_offset_r": 1, "brow_tilt_l": 0, "brow_tilt_r": 0,
		"brow_pitch_rad_l": -0.18, "brow_pitch_rad_r": -0.18, "brow_roll_rad_l": 0.06, "brow_roll_rad_r": -0.06,
		"shutter_rows": 0, "lower_lid_lift": 1, "pupil_scale": 1.08,
		"gaze_bias_x": 0.0, "gaze_bias_y": 0.03, "mouth_shape": "smile",
		"jaw_open_ratio": 0.14, "jaw_open_rad": 0.06, "cheek_blush": 0.38, "blink_cadence_s": 3.0,
	},
	"laugh": {
		"brow_offset_l": 1, "brow_offset_r": 1, "brow_tilt_l": 1, "brow_tilt_r": 1,
		"brow_pitch_rad_l": -0.24, "brow_pitch_rad_r": -0.24, "brow_roll_rad_l": 0.08, "brow_roll_rad_r": -0.08,
		"shutter_rows": 1, "lower_lid_lift": 1, "pupil_scale": 1.05,
		"gaze_bias_x": 0.0, "gaze_bias_y": 0.06, "mouth_shape": "laugh_open",
		"jaw_open_ratio": 0.78, "jaw_open_rad": 0.32, "cheek_blush": 0.50, "blink_cadence_s": 2.4,
	},
	"angry": {
		"brow_offset_l": -1, "brow_offset_r": -1, "brow_tilt_l": -2, "brow_tilt_r": -2,
		"brow_pitch_rad_l": 0.32, "brow_pitch_rad_r": 0.32, "brow_roll_rad_l": -0.22, "brow_roll_rad_r": 0.22,
		"shutter_rows": 1, "lower_lid_lift": 0, "pupil_scale": 0.84,
		"gaze_bias_x": 0.0, "gaze_bias_y": -0.05, "mouth_shape": "frown_open",
		"jaw_open_ratio": 0.38, "jaw_open_rad": 0.18, "cheek_blush": 0.20, "blink_cadence_s": 5.2,
	},
	"determined": {
		"brow_offset_l": -1, "brow_offset_r": -1, "brow_tilt_l": -1, "brow_tilt_r": -1,
		"brow_pitch_rad_l": 0.22, "brow_pitch_rad_r": 0.22, "brow_roll_rad_l": -0.14, "brow_roll_rad_r": 0.14,
		"shutter_rows": 0, "lower_lid_lift": 1, "pupil_scale": 0.92,
		"gaze_bias_x": 0.0, "gaze_bias_y": 0.0, "mouth_shape": "firm",
		"jaw_open_ratio": 0.0, "jaw_open_rad": 0.02, "cheek_blush": 0.08, "blink_cadence_s": 4.8,
	},
	"surprised": {
		"brow_offset_l": 2, "brow_offset_r": 2, "brow_tilt_l": 1, "brow_tilt_r": 1,
		"brow_pitch_rad_l": -0.32, "brow_pitch_rad_r": -0.32, "brow_roll_rad_l": 0.10, "brow_roll_rad_r": -0.10,
		"shutter_rows": 0, "lower_lid_lift": 0, "pupil_scale": 0.76,
		"gaze_bias_x": 0.0, "gaze_bias_y": 0.08, "mouth_shape": "o_open",
		"jaw_open_ratio": 0.68, "jaw_open_rad": 0.28, "cheek_blush": 0.16, "blink_cadence_s": 5.8,
	},
	"sad": {
		"brow_offset_l": 0, "brow_offset_r": 0, "brow_tilt_l": 2, "brow_tilt_r": 2,
		"brow_pitch_rad_l": -0.12, "brow_pitch_rad_r": -0.12, "brow_roll_rad_l": 0.22, "brow_roll_rad_r": -0.22,
		"shutter_rows": 1, "lower_lid_lift": 0, "pupil_scale": 1.04,
		"gaze_bias_x": 0.0, "gaze_bias_y": -0.12, "mouth_shape": "sad_down",
		"jaw_open_ratio": 0.0, "jaw_open_rad": 0.0, "cheek_blush": 0.10, "blink_cadence_s": 3.0,
	},
	"smirk": {
		# Clean continuous asymmetric cocked brow (zero staircase break)
		"brow_offset_l": 0, "brow_offset_r": 1, "brow_tilt_l": 0, "brow_tilt_r": 0,
		"brow_pitch_rad_l": 0.06, "brow_pitch_rad_r": -0.20, "brow_roll_rad_l": -0.04, "brow_roll_rad_r": 0.06,
		"shutter_rows": 0, "lower_lid_lift": 1, "pupil_scale": 0.98,
		"gaze_bias_x": 0.16, "gaze_bias_y": 0.02, "mouth_shape": "smirk_asym",
		"jaw_open_ratio": 0.06, "jaw_open_rad": 0.03, "cheek_blush": 0.18, "blink_cadence_s": 3.9,
	},
	"fear": {
		"brow_offset_l": 1, "brow_offset_r": 1, "brow_tilt_l": 2, "brow_tilt_r": 2,
		"brow_pitch_rad_l": -0.28, "brow_pitch_rad_r": -0.28, "brow_roll_rad_l": 0.24, "brow_roll_rad_r": -0.24,
		"shutter_rows": 0, "lower_lid_lift": 0, "pupil_scale": 0.68,
		"gaze_bias_x": -0.10, "gaze_bias_y": 0.05, "mouth_shape": "fear_open",
		"jaw_open_ratio": 0.60, "jaw_open_rad": 0.24, "cheek_blush": 0.0, "blink_cadence_s": 6.2,
	},
	"sleepy": {
		"brow_offset_l": -1, "brow_offset_r": -1, "brow_tilt_l": 1, "brow_tilt_r": 1,
		"brow_pitch_rad_l": -0.06, "brow_pitch_rad_r": -0.06, "brow_roll_rad_l": 0.08, "brow_roll_rad_r": -0.08,
		"shutter_rows": 2, "lower_lid_lift": 0, "pupil_scale": 0.90,
		"gaze_bias_x": 0.0, "gaze_bias_y": -0.10, "mouth_shape": "relaxed_half",
		"jaw_open_ratio": 0.20, "jaw_open_rad": 0.09, "cheek_blush": 0.12, "blink_cadence_s": 2.4,
	},
	"talking": {
		"brow_offset_l": 1, "brow_offset_r": 1, "brow_tilt_l": 0, "brow_tilt_r": 0,
		"brow_pitch_rad_l": -0.10, "brow_pitch_rad_r": -0.10, "brow_roll_rad_l": 0.03, "brow_roll_rad_r": -0.03,
		"shutter_rows": 0, "lower_lid_lift": 0, "pupil_scale": 1.0,
		"gaze_bias_x": 0.03, "gaze_bias_y": 0.0, "mouth_shape": "talk_open",
		"jaw_open_ratio": 0.52, "jaw_open_rad": 0.22, "cheek_blush": 0.16, "blink_cadence_s": 2.6,
	},
	"blink_closed": {
		"brow_offset_l": 0, "brow_offset_r": 0, "brow_tilt_l": 0, "brow_tilt_r": 0,
		"brow_pitch_rad_l": 0.04, "brow_pitch_rad_r": 0.04, "brow_roll_rad_l": 0.0, "brow_roll_rad_r": 0.0,
		"shutter_rows": 3, "lower_lid_lift": 0, "pupil_scale": 1.0,
		"gaze_bias_x": 0.0, "gaze_bias_y": 0.0, "mouth_shape": "neutral_soft",
		"jaw_open_ratio": 0.0, "jaw_open_rad": 0.0, "cheek_blush": 0.10, "blink_cadence_s": 0.0,
	},
}


static func normalize_option3_expression(raw_expr: String) -> String:
	var clean: String = raw_expr.strip_edges().to_lower()
	if OPTION3_EXPRESSION_CONFIG_12.has(clean):
		return clean
	match clean:
		"joy", "smile", "victory":
			return "happy"
		"hostile", "roar", "snarl":
			return "angry"
		"alert", "focused", "stern":
			return "determined"
		"curious", "shock", "gasp":
			return "surprised"
		"speak", "parley":
			return "talking"
		"sleeping", "closed", "blink":
			return "blink_closed"
	return "neutral"


static func compute_natural_blink_progress(t: float, cadence_s: float) -> float:
	if cadence_s <= 0.05:
		return 0.0
	var phase: float = fposmod(maxf(0.0, t), cadence_s)
	var blink_dur: float = 0.18
	if phase >= blink_dur:
		return 0.0
	var u: float = phase / blink_dur
	if u <= 0.35:
		return clampf(u / 0.35, 0.0, 1.0)
	if u <= 0.55:
		return 1.0
	return clampf((1.0 - u) / 0.45, 0.0, 1.0)


static func sample_option3_expression(
	expr_id: String,
	t: float = 0.0,
	blink_progress: float = -1.0,
	gaze_override: Vector2 = Vector2.ZERO
) -> Dictionary:
	var clean: String = normalize_option3_expression(expr_id)
	var cfg: Dictionary = OPTION3_EXPRESSION_CONFIG_12[clean]
	var cadence_s: float = float(cfg["blink_cadence_s"])
	var blink_p: float = clampf(blink_progress, 0.0, 1.0) if blink_progress >= 0.0 else compute_natural_blink_progress(t, cadence_s)
	var base_shutter: int = int(cfg["shutter_rows"])
	var blink_rows: int = clampi(int(round(blink_p * float(OPTION3_BLINK_SHUTTER_MAX_ROWS))), 0, OPTION3_BLINK_SHUTTER_MAX_ROWS)
	var effective_shutter: int = maxi(base_shutter, blink_rows)
	var blink_mode: String = "creature_shutter" if blink_p > 0.001 else ("closed_expression" if clean == "blink_closed" else "open")
	var lower_lid_shutter: int = 1 if (blink_mode == "creature_shutter" and effective_shutter >= 2) else 0
	var catchlight_occluded: bool = effective_shutter >= 1

	var jaw_ratio: float = float(cfg["jaw_open_ratio"])
	var jaw_rad: float = float(cfg["jaw_open_rad"])
	if clean == "talking":
		var wave: float = 0.35 + 0.65 * absf(sin(t * TAU * 2.6))
		jaw_ratio = clampf(jaw_ratio * wave, 0.0, 1.0)
		jaw_rad = clampf(jaw_rad * wave, 0.0, 0.55)
	elif clean == "laugh":
		var laugh_wave: float = 0.58 + 0.42 * absf(sin(t * TAU * 3.1))
		jaw_ratio = clampf(jaw_ratio * laugh_wave, 0.0, 1.0)
		jaw_rad = clampf(jaw_rad * laugh_wave, 0.0, 0.55)

	var saccade_x: float = 0.04 * sin(t * 1.15) if clean != "blink_closed" else 0.0
	var saccade_y: float = 0.02 * cos(t * 0.85) if clean != "blink_closed" else 0.0
	var gaze_x: float = clampf(float(cfg["gaze_bias_x"]) + gaze_override.x + saccade_x, -1.0, 1.0)
	var gaze_y: float = clampf(float(cfg["gaze_bias_y"]) + gaze_override.y + saccade_y, -1.0, 1.0)

	var lid_pitch: float = clampf((float(effective_shutter) / float(OPTION3_BLINK_SHUTTER_MAX_ROWS)) * 0.42, 0.0, 0.42)
	var bone_rots: Dictionary = {
		"jaw": Vector3(jaw_rad, 0.0, 0.0),
		"eyelid.L": Vector3(lid_pitch, 0.0, 0.0),
		"eyelid.R": Vector3(lid_pitch, 0.0, 0.0),
		"brow.L": Vector3(float(cfg["brow_pitch_rad_l"]), 0.0, float(cfg["brow_roll_rad_l"])),
		"brow.R": Vector3(float(cfg["brow_pitch_rad_r"]), 0.0, float(cfg["brow_roll_rad_r"])),
	}

	return {
		"expression": clean,
		"label_zh": str(OPTION3_EXPRESSION_LABELS_ZH.get(clean, "平静")),
		"orbital_socket_depth_vox": 1,
		"uses_sphere_mesh": false,
		"catchlight_rule": "same_side_upper_left",
		"blink_mode": blink_mode,
		"brow_offset_l": int(cfg["brow_offset_l"]),
		"brow_offset_r": int(cfg["brow_offset_r"]),
		"brow_tilt_l": int(cfg["brow_tilt_l"]),
		"brow_tilt_r": int(cfg["brow_tilt_r"]),
		"shutter_rows": effective_shutter,
		"blink_stage": effective_shutter,
		"blink_progress": blink_p,
		"lower_lid_shutter": lower_lid_shutter,
		"lower_lid_lift": int(cfg["lower_lid_lift"]),
		"catchlight_occluded": catchlight_occluded,
		"pupil_scale": float(cfg["pupil_scale"]),
		"gaze_x": gaze_x,
		"gaze_y": gaze_y,
		"mouth_shape": str(cfg["mouth_shape"]),
		"jaw_open_ratio": jaw_ratio,
		"jaw_open_rad": jaw_rad,
		"cheek_blush": float(cfg["cheek_blush"]),
		"blink_cadence_s": cadence_s,
		"bone_rotations": bone_rots,
	}


static func apply_option3_expression_to_skeleton(skeleton: Skeleton3D, sampled: Dictionary) -> int:
	if skeleton == null:
		return 0
	var rots: Dictionary = sampled.get("bone_rotations", {}) as Dictionary
	var updated := 0
	for bone_name_v: Variant in rots.keys():
		var bidx: int = skeleton.find_bone(str(bone_name_v))
		if bidx >= 0:
			skeleton.set_bone_pose_rotation(bidx, Quaternion.from_euler(rots[bone_name_v] as Vector3))
			updated += 1
	return updated



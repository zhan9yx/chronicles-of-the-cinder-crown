class_name NpcToolInstrumentMotion
extends RefCounted

## Decoupled pure-static upper-body pose-overlay solver for Cultural Bard Instruments
## (`ins_*`), Artisan Guild Tools (`tl_*`), and Regional Shields & Off-Hand Grimoire (`shd_*`).
##
## Mirrors `src/motion/ArtisanInstrumentOffhandMotion.js` 1:1 with identical harmonic pose
## profiles, timeline phase splits, anatomical ROM clamps, and intrinsic-XYZ quaternion math
## matching `rust/seed_core/src/motion_v2/combat.rs` and `godot/scripts/skeleton_pose.gd`.
##
## Lower-body bones (`pelvis`, `thigh.L/R`, `shin.L/R`, `foot.L/R`) are never modified,
## preserving foot-planted stability and protected pivots.

const OVERLAY_BONES_10: Array[String] = [
	"shoulder_l",
	"shoulder_r",
	"upper_arm_l",
	"upper_arm_r",
	"forearm_l",
	"forearm_r",
	"hand_l",
	"hand_r",
	"torso",
	"head",
]

const AVATAR_RIG_BONE_MAP: Dictionary = {
	"shoulder_l": "shoulder.L",
	"shoulder_r": "shoulder.R",
	"upper_arm_l": "upperArm.L",
	"upper_arm_r": "upperArm.R",
	"forearm_l": "forearm.L",
	"forearm_r": "forearm.R",
	"hand_l": "hand.L",
	"hand_r": "hand.R",
	"torso": "chest",
	"head": "head",
}

const JOINT_LIMITS: Dictionary = {
	"torso": {"rx": [-0.65, 0.75], "ry": [-1.05, 1.05], "rz": [-0.50, 0.50]},
	"head": {"rx": [-0.70, 0.70], "ry": [-1.10, 1.10], "rz": [-0.45, 0.45]},
	"shoulder_l": {"rx": [-0.65, 0.65], "ry": [-0.65, 0.65], "rz": [-0.65, 0.65]},
	"shoulder_r": {"rx": [-0.65, 0.65], "ry": [-0.65, 0.65], "rz": [-0.65, 0.65]},
	"upper_arm_l": {"rx": [-2.85, 1.15], "ry": [-1.65, 1.65], "rz": [-1.65, 1.65]},
	"upper_arm_r": {"rx": [-2.85, 1.15], "ry": [-1.65, 1.65], "rz": [-1.65, 1.65]},
	"forearm_l": {"rx": [-2.35, 0.0], "ry": [-0.95, 0.95], "rz": [-0.65, 0.65]},
	"forearm_r": {"rx": [-2.35, 0.0], "ry": [-0.95, 0.95], "rz": [-0.65, 0.65]},
	"hand_l": {"rx": [-1.15, 1.15], "ry": [-0.95, 0.95], "rz": [-0.95, 0.95]},
	"hand_r": {"rx": [-1.15, 1.15], "ry": [-0.95, 0.95], "rz": [-0.95, 0.95]},
}

const CLIP_PROFILES: Dictionary = {
	"lute_strum": {
		"clip_id": "lute_strum",
		"category": "instrument",
		"base_action": "play_lute",
		"handedness": "two_handed",
		"grip_socket": "grip.L+grip.R",
		"expression": "happy",
		"duration_s": 1.6,
		"cycles": 2,
		"loop": true,
		"phase_splits": [0.22, 0.56, 0.80],
		"primary_bones": ["forearm_r", "hand_r", "upper_arm_r"],
		"bones": {
			"torso": {"base": [0.08, -0.10, 0.0], "sin1": [0.03, 0.04, 0.04], "cos1": [0.0, 0.02, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"head": {"base": [0.18, -0.14, 0.04], "sin1": [0.04, 0.06, 0.06], "cos1": [0.0, 0.0, 0.02], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [-0.04, 0.06, -0.04], "sin1": [0.0, 0.02, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-0.84, 0.42, -0.24], "sin1": [0.05, 0.06, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-1.22, 0.14, 0.0], "sin1": [-0.08, 0.04, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_l": {"base": [0.08, 0.10, -0.12], "sin1": [0.10, 0.06, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.02, -0.04, 0.04], "sin1": [0.03, 0.0, 0.02], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-0.58, -0.24, 0.24], "sin1": [0.12, -0.06, 0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-1.26, -0.12, 0.0], "sin1": [-0.24, 0.08, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.12, 0.0, 0.0]},
			"hand_r": {"base": [0.04, -0.06, 0.08], "sin1": [0.22, 0.0, -0.14], "cos1": [0.0, 0.0, 0.0], "sin2": [0.10, 0.0, 0.0]},
		},
	},
	"harp_pluck": {
		"clip_id": "harp_pluck",
		"category": "instrument",
		"base_action": "play_lute",
		"handedness": "two_handed",
		"grip_socket": "grip.L+grip.R",
		"expression": "calm",
		"duration_s": 2.0,
		"cycles": 2,
		"loop": true,
		"phase_splits": [0.25, 0.55, 0.78],
		"primary_bones": ["forearm_l", "forearm_r", "hand_l", "hand_r"],
		"bones": {
			"torso": {"base": [0.05, 0.0, 0.0], "sin1": [0.0, 0.0, 0.0], "cos1": [0.025, 0.03, 0.035], "sin2": [0.0, 0.0, 0.0]},
			"head": {"base": [0.20, 0.0, 0.0], "sin1": [0.04, -0.07, 0.05], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [-0.05, 0.08, -0.03], "sin1": [0.02, 0.02, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-0.92, 0.34, -0.18], "sin1": [0.09, 0.05, 0.03], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-1.32, 0.10, 0.0], "sin1": [-0.18, 0.06, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_l": {"base": [0.12, -0.14, 0.06], "sin1": [0.20, 0.08, 0.10], "cos1": [0.08, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.05, -0.08, 0.03], "sin1": [0.0, 0.0, 0.0], "cos1": [0.02, -0.02, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-0.92, -0.34, 0.18], "sin1": [0.0, 0.0, 0.0], "cos1": [0.09, -0.05, -0.03], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-1.32, -0.10, 0.0], "sin1": [0.0, 0.0, 0.0], "cos1": [-0.18, -0.06, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_r": {"base": [0.12, 0.14, -0.06], "sin1": [0.08, 0.0, 0.0], "cos1": [0.20, -0.08, -0.10], "sin2": [0.0, 0.0, 0.0]},
		},
	},
	"warhorn_blow": {
		"clip_id": "warhorn_blow",
		"category": "instrument",
		"base_action": "play_lute",
		"handedness": "one_right",
		"grip_socket": "grip.R",
		"expression": "focused",
		"duration_s": 2.2,
		"cycles": 1,
		"loop": true,
		"phase_splits": [0.26, 0.62, 0.84],
		"primary_bones": ["upper_arm_r", "forearm_r", "head", "torso"],
		"bones": {
			"torso": {"base": [-0.08, 0.06, 0.0], "sin1": [-0.09, 0.05, 0.0], "cos1": [-0.04, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"head": {"base": [-0.22, 0.04, 0.0], "sin1": [-0.14, 0.04, 0.03], "cos1": [-0.05, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [0.0, 0.0, -0.03], "sin1": [-0.03, 0.0, -0.02], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-0.24, 0.10, -0.20], "sin1": [-0.12, 0.04, -0.08], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-0.86, 0.0, 0.0], "sin1": [-0.14, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_l": {"base": [0.0, 0.0, 0.06], "sin1": [0.06, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.14, -0.08, 0.10], "sin1": [-0.08, -0.04, 0.05], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-1.42, -0.46, 0.28], "sin1": [-0.20, -0.10, 0.06], "cos1": [0.12, 0.05, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-1.78, -0.18, 0.0], "sin1": [-0.20, -0.06, 0.0], "cos1": [0.14, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_r": {"base": [-0.18, -0.12, 0.10], "sin1": [-0.14, 0.0, 0.08], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
		},
	},
	"drum_beat": {
		"clip_id": "drum_beat",
		"category": "instrument",
		"base_action": "play_lute",
		"handedness": "one_right",
		"grip_socket": "grip.R",
		"expression": "happy",
		"duration_s": 1.4,
		"cycles": 2,
		"loop": true,
		"phase_splits": [0.20, 0.50, 0.76],
		"primary_bones": ["forearm_r", "forearm_l", "hand_r", "upper_arm_r"],
		"bones": {
			"torso": {"base": [0.06, 0.0, 0.0], "sin1": [0.04, -0.10, 0.06], "cos1": [0.03, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"head": {"base": [0.08, 0.0, 0.0], "sin1": [0.06, 0.08, -0.06], "cos1": [0.04, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [-0.04, 0.06, -0.04], "sin1": [0.04, 0.04, -0.02], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-0.90, 0.36, -0.22], "sin1": [0.18, 0.08, -0.05], "cos1": [0.06, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-1.28, 0.12, 0.0], "sin1": [-0.36, 0.08, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.14, 0.0, 0.0]},
			"hand_l": {"base": [0.06, 0.0, 0.08], "sin1": [0.28, 0.0, 0.14], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.06, -0.06, 0.06], "sin1": [-0.04, -0.03, 0.03], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-0.96, -0.28, 0.28], "sin1": [-0.18, -0.08, 0.08], "cos1": [0.10, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-1.18, -0.16, 0.0], "sin1": [0.28, -0.08, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.14, 0.0, 0.0]},
			"hand_r": {"base": [0.0, 0.10, -0.12], "sin1": [-0.24, 0.18, 0.26], "cos1": [0.0, 0.0, 0.0], "sin2": [0.12, 0.0, 0.10]},
		},
	},
	"smith_hammer_strike": {
		"clip_id": "smith_hammer_strike",
		"category": "artisan_tool",
		"base_action": "smith_hammer",
		"handedness": "one_right",
		"grip_socket": "grip.R",
		"expression": "focused",
		"duration_s": 1.5,
		"cycles": 1,
		"loop": true,
		"phase_splits": [0.34, 0.56, 0.78],
		"primary_bones": ["upper_arm_r", "forearm_r", "torso", "hand_r"],
		"bones": {
			"torso": {"base": [0.22, -0.06, 0.0], "sin1": [0.16, 0.18, 0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.06, -0.06, 0.0]},
			"head": {"base": [0.26, 0.04, 0.0], "sin1": [0.08, -0.10, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [0.02, 0.04, -0.04], "sin1": [0.02, 0.02, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-0.76, 0.20, -0.18], "sin1": [0.05, 0.02, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-1.04, 0.08, 0.0], "sin1": [-0.06, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_l": {"base": [0.06, 0.12, -0.06], "sin1": [0.04, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.08, -0.06, 0.10], "sin1": [0.14, -0.10, 0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.05, 0.0, 0.0]},
			"upper_arm_r": {"base": [-1.24, -0.12, 0.26], "sin1": [0.82, 0.16, -0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.28, 0.0, 0.0]},
			"forearm_r": {"base": [-0.86, -0.08, 0.0], "sin1": [0.38, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.20, 0.0, 0.0]},
			"hand_r": {"base": [0.08, 0.0, -0.08], "sin1": [0.34, 0.0, -0.08], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.12, 0.0, 0.0]},
		},
	},
	"alchemist_stir": {
		"clip_id": "alchemist_stir",
		"category": "artisan_tool",
		"base_action": "cook_stir",
		"handedness": "one_right",
		"grip_socket": "grip.R",
		"expression": "focused",
		"duration_s": 1.8,
		"cycles": 1,
		"loop": true,
		"phase_splits": [0.25, 0.50, 0.75],
		"primary_bones": ["upper_arm_r", "forearm_r", "hand_r"],
		"bones": {
			"torso": {"base": [0.18, 0.0, 0.0], "sin1": [0.03, 0.08, 0.03], "cos1": [0.03, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"head": {"base": [0.30, 0.0, 0.0], "sin1": [0.03, -0.06, 0.04], "cos1": [0.03, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [0.0, 0.04, -0.04], "sin1": [0.02, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-0.64, 0.22, -0.16], "sin1": [0.04, 0.04, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-1.08, 0.08, 0.0], "sin1": [-0.06, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_l": {"base": [0.08, -0.06, 0.06], "sin1": [0.04, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.02, -0.04, 0.04], "sin1": [0.0, -0.05, 0.04], "cos1": [0.04, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-0.86, -0.18, 0.22], "sin1": [0.02, 0.24, 0.10], "cos1": [0.18, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-1.04, -0.10, 0.0], "sin1": [-0.22, 0.14, 0.0], "cos1": [-0.10, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_r": {"base": [0.06, 0.0, 0.0], "sin1": [0.14, 0.18, 0.14], "cos1": [0.16, 0.0, -0.10], "sin2": [0.0, 0.0, 0.0]},
		},
	},
	"woodcutter_chop": {
		"clip_id": "woodcutter_chop",
		"category": "artisan_tool",
		"base_action": "chop_wood",
		"handedness": "two_handed",
		"grip_socket": "grip.L+grip.R",
		"expression": "focused",
		"duration_s": 1.6,
		"cycles": 1,
		"loop": true,
		"phase_splits": [0.36, 0.56, 0.80],
		"primary_bones": ["upper_arm_r", "upper_arm_l", "forearm_r", "torso"],
		"bones": {
			"torso": {"base": [0.24, 0.0, 0.0], "sin1": [0.22, 0.22, 0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.08, -0.06, 0.0]},
			"head": {"base": [0.20, 0.0, 0.0], "sin1": [0.08, -0.10, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [-0.06, 0.08, -0.06], "sin1": [0.12, 0.08, -0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-1.12, 0.28, -0.18], "sin1": [0.84, -0.18, 0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.24, 0.0, 0.0]},
			"forearm_l": {"base": [-0.74, 0.08, 0.0], "sin1": [0.28, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.14, 0.0, 0.0]},
			"hand_l": {"base": [0.06, -0.06, 0.06], "sin1": [0.22, 0.0, 0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.08, -0.08, 0.08], "sin1": [0.14, -0.10, 0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-1.22, -0.20, 0.20], "sin1": [0.92, -0.22, -0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.28, 0.0, 0.0]},
			"forearm_r": {"base": [-0.68, -0.08, 0.0], "sin1": [0.32, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.16, 0.0, 0.0]},
			"hand_r": {"base": [0.08, 0.06, -0.06], "sin1": [0.26, 0.0, -0.08], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
		},
	},
	"miner_swing": {
		"clip_id": "miner_swing",
		"category": "artisan_tool",
		"base_action": "mine_pickaxe",
		"handedness": "two_handed",
		"grip_socket": "grip.L+grip.R",
		"expression": "focused",
		"duration_s": 1.75,
		"cycles": 1,
		"loop": true,
		"phase_splits": [0.38, 0.58, 0.80],
		"primary_bones": ["upper_arm_r", "upper_arm_l", "torso", "forearm_r"],
		"bones": {
			"torso": {"base": [0.28, -0.10, 0.0], "sin1": [0.28, 0.12, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.10, 0.0, 0.0]},
			"head": {"base": [0.24, 0.04, 0.0], "sin1": [0.10, -0.06, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [-0.08, 0.06, -0.06], "sin1": [0.16, 0.06, -0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-1.24, 0.22, -0.16], "sin1": [0.98, -0.08, 0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.30, 0.0, 0.0]},
			"forearm_l": {"base": [-0.66, 0.06, 0.0], "sin1": [0.30, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.16, 0.0, 0.0]},
			"hand_l": {"base": [0.08, 0.0, 0.04], "sin1": [0.26, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.10, -0.06, 0.08], "sin1": [0.18, -0.06, 0.05], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-1.32, -0.16, 0.18], "sin1": [1.04, -0.10, -0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.32, 0.0, 0.0]},
			"forearm_r": {"base": [-0.60, -0.06, 0.0], "sin1": [0.32, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.18, 0.0, 0.0]},
			"hand_r": {"base": [0.10, 0.0, -0.04], "sin1": [0.30, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
		},
	},
	"scholar_write": {
		"clip_id": "scholar_write",
		"category": "artisan_tool",
		"base_action": "read_book",
		"handedness": "one_right",
		"grip_socket": "grip.R",
		"expression": "focused",
		"duration_s": 2.4,
		"cycles": 2,
		"loop": true,
		"phase_splits": [0.20, 0.52, 0.78],
		"primary_bones": ["forearm_r", "hand_r", "upper_arm_r", "head"],
		"bones": {
			"torso": {"base": [0.20, 0.04, 0.0], "sin1": [0.025, 0.03, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"head": {"base": [0.34, 0.04, 0.03], "sin1": [0.04, -0.08, 0.04], "cos1": [0.02, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [0.0, 0.06, -0.03], "sin1": [0.015, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-0.72, 0.28, -0.14], "sin1": [0.02, 0.02, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-1.24, 0.12, 0.0], "sin1": [-0.03, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_l": {"base": [0.14, -0.18, 0.08], "sin1": [0.03, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.02, -0.06, 0.03], "sin1": [0.02, -0.03, 0.02], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-0.78, -0.24, 0.18], "sin1": [0.06, -0.10, 0.04], "cos1": [0.05, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-1.34, -0.10, 0.0], "sin1": [-0.12, 0.08, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.08, 0.0, 0.0]},
			"hand_r": {"base": [0.12, 0.08, -0.08], "sin1": [0.14, -0.12, 0.10], "cos1": [0.0, 0.0, 0.0], "sin2": [0.08, 0.0, -0.06]},
		},
	},
	"cook_ladle": {
		"clip_id": "cook_ladle",
		"category": "artisan_tool",
		"base_action": "cook_stir",
		"handedness": "one_right",
		"grip_socket": "grip.R",
		"expression": "calm",
		"duration_s": 2.0,
		"cycles": 1,
		"loop": true,
		"phase_splits": [0.25, 0.50, 0.75],
		"primary_bones": ["upper_arm_r", "forearm_r", "hand_r", "torso"],
		"bones": {
			"torso": {"base": [0.16, 0.0, 0.0], "sin1": [0.05, 0.10, 0.04], "cos1": [0.04, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"head": {"base": [0.24, 0.0, 0.0], "sin1": [0.05, 0.08, 0.0], "cos1": [0.04, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [0.0, 0.04, -0.04], "sin1": [0.02, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-0.58, 0.16, -0.16], "sin1": [0.04, 0.04, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-0.98, 0.06, 0.0], "sin1": [-0.06, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_l": {"base": [0.06, 0.0, 0.0], "sin1": [0.04, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.04, -0.04, 0.06], "sin1": [0.05, -0.05, 0.04], "cos1": [0.04, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-0.92, -0.18, 0.22], "sin1": [0.22, 0.26, 0.10], "cos1": [0.24, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-0.96, -0.10, 0.0], "sin1": [-0.26, 0.14, 0.0], "cos1": [-0.14, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_r": {"base": [0.10, 0.06, -0.06], "sin1": [0.20, 0.14, 0.12], "cos1": [0.14, 0.0, -0.08], "sin2": [0.0, 0.0, 0.0]},
		},
	},
	"shield_guard_brace": {
		"clip_id": "shield_guard_brace",
		"category": "offhand_shield",
		"base_action": "shield_block",
		"handedness": "one_left",
		"grip_socket": "grip.L",
		"expression": "stern",
		"duration_s": 2.0,
		"cycles": 1,
		"loop": true,
		"phase_splits": [0.24, 0.58, 0.82],
		"primary_bones": ["upper_arm_l", "forearm_l", "torso", "shoulder_l"],
		"bones": {
			"torso": {"base": [0.16, 0.28, -0.04], "sin1": [0.05, 0.08, -0.02], "cos1": [0.03, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"head": {"base": [-0.10, -0.30, 0.02], "sin1": [-0.04, -0.06, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [-0.10, 0.16, -0.08], "sin1": [-0.06, 0.06, -0.03], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-0.98, 0.36, -0.24], "sin1": [-0.14, 0.10, 0.04], "cos1": [0.06, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-1.36, 0.18, 0.0], "sin1": [-0.16, 0.06, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_l": {"base": [0.08, 0.12, -0.10], "sin1": [0.08, 0.04, -0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [0.04, -0.08, 0.06], "sin1": [0.03, -0.04, 0.02], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-0.58, -0.18, 0.24], "sin1": [0.08, -0.06, 0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-1.14, -0.08, 0.0], "sin1": [-0.12, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_r": {"base": [0.04, -0.06, 0.0], "sin1": [0.06, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
		},
	},
	"shield_parry_bash": {
		"clip_id": "shield_parry_bash",
		"category": "offhand_shield",
		"base_action": "parry",
		"handedness": "one_left",
		"grip_socket": "grip.L",
		"expression": "hostile",
		"duration_s": 0.9,
		"cycles": 1,
		"loop": true,
		"phase_splits": [0.22, 0.48, 0.72],
		"primary_bones": ["upper_arm_l", "forearm_l", "torso", "shoulder_l"],
		"bones": {
			"torso": {"base": [0.12, 0.10, 0.0], "sin1": [0.10, -0.44, 0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.04, 0.14, 0.0]},
			"head": {"base": [-0.06, -0.12, 0.0], "sin1": [-0.06, 0.34, -0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [-0.08, 0.12, -0.08], "sin1": [-0.16, -0.18, -0.06], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-1.08, 0.18, -0.34], "sin1": [-0.48, -0.46, -0.18], "cos1": [0.0, 0.0, 0.0], "sin2": [0.18, 0.14, 0.0]},
			"forearm_l": {"base": [-1.06, 0.12, 0.0], "sin1": [0.44, -0.16, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [-0.18, 0.0, 0.0]},
			"hand_l": {"base": [0.06, 0.08, -0.10], "sin1": [0.24, -0.18, 0.14], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [0.06, -0.08, 0.08], "sin1": [0.08, 0.14, 0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-0.46, -0.14, 0.28], "sin1": [0.26, 0.12, 0.08], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-1.16, -0.06, 0.0], "sin1": [-0.22, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_r": {"base": [0.0, -0.06, 0.04], "sin1": [0.12, 0.0, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
		},
	},
	"grimoire_astral_channel": {
		"clip_id": "grimoire_astral_channel",
		"category": "offhand_focus",
		"base_action": "cast_channel",
		"handedness": "one_left",
		"grip_socket": "grip.L",
		"expression": "alert",
		"duration_s": 2.2,
		"cycles": 1,
		"loop": true,
		"phase_splits": [0.25, 0.56, 0.80],
		"primary_bones": ["upper_arm_r", "forearm_r", "hand_r", "upper_arm_l"],
		"bones": {
			"torso": {"base": [-0.06, 0.10, 0.0], "sin1": [-0.06, -0.08, 0.03], "cos1": [-0.03, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"head": {"base": [-0.08, -0.12, 0.0], "sin1": [-0.08, 0.10, -0.03], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_l": {"base": [-0.08, 0.10, -0.04], "sin1": [-0.04, 0.02, -0.02], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_l": {"base": [-1.08, 0.30, -0.22], "sin1": [-0.12, 0.06, 0.02], "cos1": [0.06, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_l": {"base": [-1.18, 0.16, 0.0], "sin1": [-0.10, 0.06, 0.0], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_l": {"base": [-0.22, -0.16, 0.14], "sin1": [0.08, 0.04, 0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"shoulder_r": {"base": [-0.10, -0.10, 0.08], "sin1": [-0.06, -0.06, 0.04], "cos1": [0.0, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"upper_arm_r": {"base": [-1.42, -0.24, 0.32], "sin1": [-0.20, 0.26, 0.12], "cos1": [0.18, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"forearm_r": {"base": [-0.68, -0.14, 0.0], "sin1": [-0.26, 0.16, 0.0], "cos1": [-0.14, 0.0, 0.0], "sin2": [0.0, 0.0, 0.0]},
			"hand_r": {"base": [-0.18, 0.08, -0.08], "sin1": [0.24, 0.20, 0.18], "cos1": [0.16, 0.0, -0.12], "sin2": [0.0, 0.0, 0.0]},
		},
	},
}

const ITEM_CLIP_BINDINGS: Dictionary = {
	"ins_des_oasis_carved_oud": "lute_strum",
	"ins_alp_frostgate_curved_bugle": "warhorn_blow",
	"ins_elv_silverwoods_star_lyre": "harp_pluck",
	"ins_dwf_copperanvil_brass_hunt_horn": "warhorn_blow",
	"ins_stp_nomad_frame_tambourine": "drum_beat",
	"ins_udk_myconid_chime_kalimba": "harp_pluck",
	"tl_dwf_copperanvil_runic_tongs": "smith_hammer_strike",
	"tl_mir_mistfen_herbal_sickle": "alchemist_stir",
	"tl_for_emerald_lumber_felling_axe": "woodcutter_chop",
	"tl_udk_deepwell_crystal_pickaxe": "miner_swing",
	"tl_ast_scholar_brass_dividers": "scholar_write",
	"tl_tvn_master_cook_copper_ladle": "cook_ladle",
	"shd_morningstar_suncrest_heater_shield": "shield_parry_bash",
	"shd_copperanvil_riveted_tower_bulwark": "shield_guard_brace",
	"shd_silverwoods_living_oak_kite_shield": "shield_guard_brace",
	"shd_blacksail_studded_buckler_and_hook": "shield_parry_bash",
	"shd_drow_chitin_crescent_targe": "shield_parry_bash",
	"shd_scholar_chained_astral_grimoire": "grimoire_astral_channel",
}

const ACTION_ALIAS_TO_CLIP: Dictionary = {
	"play_bard_instrument_oud": "lute_strum",
	"play_bard_instrument_bugle": "warhorn_blow",
	"play_bard_instrument_lyre": "harp_pluck",
	"play_bard_instrument_hunt_horn": "warhorn_blow",
	"play_bard_instrument_tambourine": "drum_beat",
	"play_bard_instrument_kalimba": "harp_pluck",
	"use_artisan_tool_blacksmith": "smith_hammer_strike",
	"use_artisan_tool_alchemist": "alchemist_stir",
	"use_artisan_tool_woodcutter": "woodcutter_chop",
	"use_artisan_tool_miner": "miner_swing",
	"use_artisan_tool_scholar": "scholar_write",
	"use_artisan_tool_cook": "cook_ladle",
	"regional_shield_parry": "shield_parry_bash",
	"regional_shield_brace": "shield_guard_brace",
	"regional_buckler_hook_parry": "shield_parry_bash",
	"regional_targe_deflect": "shield_parry_bash",
	"arcane_grimoire_channel": "grimoire_astral_channel",
}


static func _finite_or_zero(v: float) -> float:
	return v if is_finite(v) else 0.0


static func _wrap_unit(t: float) -> float:
	var safe: float = _finite_or_zero(t)
	var w: float = fposmod(safe, 1.0)
	return 0.0 if w >= 1.0 else w


static func _smooth01(x: float) -> float:
	var c: float = clampf(_finite_or_zero(x), 0.0, 1.0)
	return c * c * (3.0 - 2.0 * c)


static func clamp_bone_euler(bone_name: String, euler: Vector3) -> Dictionary:
	var rx_raw: float = _finite_or_zero(euler.x)
	var ry_raw: float = _finite_or_zero(euler.y)
	var rz_raw: float = _finite_or_zero(euler.z)
	if not JOINT_LIMITS.has(bone_name):
		return {"euler": Vector3(rx_raw, ry_raw, rz_raw), "clamped": false}
	var lim: Dictionary = JOINT_LIMITS[bone_name] as Dictionary
	var rx_lim: Array = lim["rx"] as Array
	var ry_lim: Array = lim["ry"] as Array
	var rz_lim: Array = lim["rz"] as Array
	var rx: float = clampf(rx_raw, float(rx_lim[0]), float(rx_lim[1]))
	var ry: float = clampf(ry_raw, float(ry_lim[0]), float(ry_lim[1]))
	var rz: float = clampf(rz_raw, float(rz_lim[0]), float(rz_lim[1]))
	var clamped: bool = (absf(rx - rx_raw) > 1e-6 or absf(ry - ry_raw) > 1e-6 or absf(rz - rz_raw) > 1e-6)
	return {"euler": Vector3(rx, ry, rz), "clamped": clamped}


static func euler_xyz_to_quat(euler: Vector3) -> Quaternion:
	var rx: float = _finite_or_zero(euler.x)
	var ry: float = _finite_or_zero(euler.y)
	var rz: float = _finite_or_zero(euler.z)
	var s1: float = sin(rx * 0.5)
	var c1: float = cos(rx * 0.5)
	var s2: float = sin(ry * 0.5)
	var c2: float = cos(ry * 0.5)
	var s3: float = sin(rz * 0.5)
	var c3: float = cos(rz * 0.5)
	var qx: float = s1 * c2 * c3 + c1 * s2 * s3
	var qy: float = c1 * s2 * c3 - s1 * c2 * s3
	var qz: float = c1 * c2 * s3 + s1 * s2 * c3
	var qw: float = c1 * c2 * c3 - s1 * s2 * s3
	var len_sq: float = qx * qx + qy * qy + qz * qz + qw * qw
	if len_sq <= 1e-12 or not is_finite(len_sq):
		return Quaternion.IDENTITY
	var inv: float = 1.0 / sqrt(len_sq)
	qx *= inv
	qy *= inv
	qz *= inv
	qw *= inv
	if qw < 0.0:
		return Quaternion(-qx, -qy, -qz, -qw)
	return Quaternion(qx, qy, qz, qw)


static func quat_to_euler_xyz(q: Quaternion) -> Vector3:
	var qx: float = _finite_or_zero(q.x)
	var qy: float = _finite_or_zero(q.y)
	var qz: float = _finite_or_zero(q.z)
	var qw: float = _finite_or_zero(q.w)
	var m00: float = 1.0 - 2.0 * (qy * qy + qz * qz)
	var m01: float = 2.0 * (qx * qy - qw * qz)
	var m02: float = 2.0 * (qx * qz + qw * qy)
	var m11: float = 1.0 - 2.0 * (qx * qx + qz * qz)
	var m12: float = 2.0 * (qy * qz - qw * qx)
	var m21: float = 2.0 * (qy * qz + qw * qx)
	var m22: float = 1.0 - 2.0 * (qx * qx + qy * qy)
	var ry: float = asin(clampf(m02, -1.0, 1.0))
	if absf(m02) < 0.999999:
		return Vector3(atan2(-m12, m22), ry, atan2(-m01, m00))
	return Vector3(atan2(m21, m11), ry, 0.0)


static func _slerp_shortest(a: Quaternion, b: Quaternion, t: float) -> Quaternion:
	var w: float = clampf(_finite_or_zero(t), 0.0, 1.0)
	var qb: Quaternion = b
	var dot_v: float = a.x * qb.x + a.y * qb.y + a.z * qb.z + a.w * qb.w
	if dot_v < 0.0:
		dot_v = -dot_v
		qb = Quaternion(-qb.x, -qb.y, -qb.z, -qb.w)
	var q: Quaternion
	if dot_v > 0.9995:
		q = Quaternion(
			lerpf(a.x, qb.x, w),
			lerpf(a.y, qb.y, w),
			lerpf(a.z, qb.z, w),
			lerpf(a.w, qb.w, w)
		)
	else:
		var theta0: float = acos(clampf(dot_v, -1.0, 1.0))
		var sin_t0: float = sin(theta0)
		var theta: float = theta0 * w
		var s0: float = sin(theta0 - theta) / sin_t0
		var s1: float = sin(theta) / sin_t0
		q = Quaternion(
			a.x * s0 + qb.x * s1,
			a.y * s0 + qb.y * s1,
			a.z * s0 + qb.z * s1,
			a.w * s0 + qb.w * s1
		)
	var len_sq: float = q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w
	var inv: float = 1.0 / sqrt(maxf(1e-12, len_sq))
	q = Quaternion(q.x * inv, q.y * inv, q.z * inv, q.w * inv)
	if q.w < 0.0:
		return Quaternion(-q.x, -q.y, -q.z, -q.w)
	return q


static func resolve_clip_id_for_item(item_id_or_clip: String) -> String:
	var key: String = item_id_or_clip.strip_edges().to_lower()
	if CLIP_PROFILES.has(key):
		return key
	if ITEM_CLIP_BINDINGS.has(key):
		return str(ITEM_CLIP_BINDINGS[key])
	if ACTION_ALIAS_TO_CLIP.has(key):
		return str(ACTION_ALIAS_TO_CLIP[key])
	return ""


static func resolve_clip_profile(item_id_or_clip: String) -> Dictionary:
	var clip_id: String = resolve_clip_id_for_item(item_id_or_clip)
	if clip_id.is_empty():
		return {}
	return CLIP_PROFILES[clip_id] as Dictionary


static func resolve_phase(u: float, phase_splits: Array) -> String:
	var w: float = _wrap_unit(u)
	if w < float(phase_splits[0]):
		return "windup"
	if w < float(phase_splits[1]):
		return "active"
	if w < float(phase_splits[2]):
		return "release"
	return "recovery"


static func list_clip_ids() -> Array[String]:
	var out: Array[String] = []
	for k: Variant in CLIP_PROFILES.keys():
		out.append(str(k))
	return out


static func sample_clip_pose(item_id_or_clip: String, t: float = 0.0, weight: float = 1.0) -> Dictionary:
	var profile: Dictionary = resolve_clip_profile(item_id_or_clip)
	if profile.is_empty():
		return {}
	var w: float = clampf(_finite_or_zero(weight), 0.0, 1.0)
	var u: float = _wrap_unit(t) if bool(profile.get("loop", true)) else clampf(_finite_or_zero(t), 0.0, 1.0)
	var theta: float = u * TAU * float(profile.get("cycles", 1))
	var s1: float = sin(theta)
	var c1: float = cos(theta)
	var s2: float = sin(theta * 2.0)
	var bones_cfg: Dictionary = profile["bones"] as Dictionary
	var eulers: Dictionary = {}
	var quaternions: Dictionary = {}
	var clamped_bones: Array[String] = []

	for bone_name: String in OVERLAY_BONES_10:
		var tr: Dictionary = bones_cfg[bone_name] as Dictionary
		var base_a: Array = tr["base"] as Array
		var sin1_a: Array = tr["sin1"] as Array
		var cos1_a: Array = tr["cos1"] as Array
		var sin2_a: Array = tr["sin2"] as Array
		var raw := Vector3(
			(float(base_a[0]) + float(sin1_a[0]) * s1 + float(cos1_a[0]) * c1 + float(sin2_a[0]) * s2) * w,
			(float(base_a[1]) + float(sin1_a[1]) * s1 + float(cos1_a[1]) * c1 + float(sin2_a[1]) * s2) * w,
			(float(base_a[2]) + float(sin1_a[2]) * s1 + float(cos1_a[2]) * c1 + float(sin2_a[2]) * s2) * w
		)
		var res: Dictionary = clamp_bone_euler(bone_name, raw)
		if bool(res["clamped"]):
			clamped_bones.append(bone_name)
		var safe_e: Vector3 = res["euler"] as Vector3
		eulers[bone_name] = safe_e
		quaternions[bone_name] = euler_xyz_to_quat(safe_e)

	return {
		"clip_id": str(profile["clip_id"]),
		"category": str(profile["category"]),
		"base_action": str(profile["base_action"]),
		"handedness": str(profile["handedness"]),
		"grip_socket": str(profile["grip_socket"]),
		"expression": str(profile["expression"]),
		"phase": resolve_phase(u, profile["phase_splits"] as Array),
		"u": u,
		"duration_s": float(profile["duration_s"]),
		"lower_body_locked": true,
		"foot_planted_offset_m": Vector3.ZERO,
		"pelvis_offset_m": Vector3.ZERO,
		"eulers": eulers,
		"quaternions": quaternions,
		"clamped_bones": clamped_bones,
	}


static func sample_crossfade_pose(
	from_id: String,
	to_id: String,
	t_from: float,
	t_to: float,
	alpha: float
) -> Dictionary:
	var from_pose: Dictionary = sample_clip_pose(from_id, t_from)
	var to_pose: Dictionary = sample_clip_pose(to_id, t_to)
	if from_pose.is_empty() or to_pose.is_empty():
		return {}
	var w: float = _smooth01(alpha)
	var from_quats: Dictionary = from_pose["quaternions"] as Dictionary
	var to_quats: Dictionary = to_pose["quaternions"] as Dictionary
	var eulers: Dictionary = {}
	var quaternions: Dictionary = {}
	var clamped_bones: Array[String] = []
	for bone_name: String in OVERLAY_BONES_10:
		var q: Quaternion = _slerp_shortest(from_quats[bone_name] as Quaternion, to_quats[bone_name] as Quaternion, w)
		var res: Dictionary = clamp_bone_euler(bone_name, quat_to_euler_xyz(q))
		if bool(res["clamped"]):
			clamped_bones.append(bone_name)
		var safe_e: Vector3 = res["euler"] as Vector3
		eulers[bone_name] = safe_e
		quaternions[bone_name] = euler_xyz_to_quat(safe_e)
	return {
		"clip_id": str(to_pose["clip_id"]) if w >= 0.5 else str(from_pose["clip_id"]),
		"from_clip_id": str(from_pose["clip_id"]),
		"to_clip_id": str(to_pose["clip_id"]),
		"blend_alpha": w,
		"lower_body_locked": true,
		"foot_planted_offset_m": Vector3.ZERO,
		"pelvis_offset_m": Vector3.ZERO,
		"eulers": eulers,
		"quaternions": quaternions,
		"clamped_bones": clamped_bones,
	}


static func to_avatar_rig_bone_map(pose_map: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	for bone_name: String in OVERLAY_BONES_10:
		if pose_map.has(bone_name):
			out[str(AVATAR_RIG_BONE_MAP[bone_name])] = pose_map[bone_name]
	return out


## Canonical entry point for applying an upper-body tool/instrument/off-hand overlay
## directly onto an AvatarRig instance without mutating pelvis, thighs, shins, or feet.
static func apply_to_avatar_rig(
	rig: Node,
	item_id_or_clip: String,
	t: float = 0.0,
	weight: float = 1.0
) -> Dictionary:
	if rig == null or not is_instance_valid(rig):
		return {"ok": false, "reason": "invalid_rig"}
	var sampled: Dictionary = sample_clip_pose(item_id_or_clip, t, 1.0)
	if sampled.is_empty():
		return {"ok": false, "reason": "unknown_clip_or_item", "id": item_id_or_clip}
	var skel: Skeleton3D = rig.get("skeleton") as Skeleton3D
	if skel == null or not is_instance_valid(skel):
		return {"ok": false, "reason": "missing_skeleton"}
	var blend_w: float = clampf(_finite_or_zero(weight), 0.0, 1.0)
	var written: Array[String] = []
	for bone_name: String in OVERLAY_BONES_10:
		var rig_bone: String = str(AVATAR_RIG_BONE_MAP[bone_name])
		var idx: int = skel.find_bone(rig_bone)
		if idx < 0:
			continue
		var base_q: Quaternion = skel.get_bone_pose_rotation(idx)
		var tgt_q: Quaternion = (sampled["quaternions"] as Dictionary)[bone_name] as Quaternion
		var final_q: Quaternion = _slerp_shortest(base_q, tgt_q, blend_w)
		var final_e: Vector3 = (sampled["eulers"] as Dictionary)[bone_name] as Vector3
		if blend_w < 0.9999:
			var clamped_res: Dictionary = clamp_bone_euler(bone_name, quat_to_euler_xyz(final_q))
			final_e = clamped_res["euler"] as Vector3
			final_q = euler_xyz_to_quat(final_e)
		skel.set_bone_pose_rotation(idx, final_q)
		if rig.get("bone_pose_eulers") is Dictionary:
			var eul_dict: Dictionary = rig.get("bone_pose_eulers") as Dictionary
			eul_dict[rig_bone] = final_e
		written.append(rig_bone)
	return {
		"ok": true,
		"clip_id": str(sampled["clip_id"]),
		"base_action": str(sampled["base_action"]),
		"phase": str(sampled["phase"]),
		"bones_written": written,
		"lower_body_locked": true,
		"blend_weight": blend_w,
	}

class_name FacialChannels
extends RefCounted

## Ticket 312B: Option B Eye Pipeline + 17 Facial Expressions + Ear/Mouth Channels.
## Option B Eye Pipeline guarantees:
## - Recessed Orbital Socket (orbital_socket_depth_vox >= 1)
## - Layered Micro-Voxel Eyeball (sclera / iris / pupil / catchlight; ZERO SphereMesh)
## - Hard-Edged Integer-Stepped Sliding Voxel Eyelid Shutter (0..shutter_steps)
## - Three mandatory live states: blink, nocturnal, hostile (mood_tint).

const OPTION_B_MODE: String = "option_b_recessed_micro_voxel"
const SHUTTER_STEPS: int = 4
const JAW_CLOSED_EPSILON: float = 0.001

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

var eye_pipeline_mode: String = OPTION_B_MODE
var uses_sphere_mesh: bool = false
var orbital_socket_depth_vox: int = 1
var micro_voxel_layers: Array = ["sclera", "iris", "pupil", "cornea_catchlight"]
var shutter_steps: int = SHUTTER_STEPS
var shutter_step: int = 0
var blink_closed: float = 0.0
var pupil_dilation: float = 0.45
var night_glow: float = 0.0
var mood_tint: Color = Color(1.0, 1.0, 1.0, 1.0)
var active_expression: String = "neutral"
var jaw_open_rad: float = 0.0
var mouth_closed: bool = true
var has_ears: bool = true
var ear_droop_rad: float = 0.0
var ear_l_rot: Vector3 = Vector3.ZERO
var ear_r_rot: Vector3 = Vector3.ZERO


func configure_species(
	p_has_ears: bool,
	p_ear_droop_rad: float = 0.0,
	p_socket_depth_vox: int = 1
) -> void:
	has_ears = p_has_ears
	ear_droop_rad = p_ear_droop_rad
	orbital_socket_depth_vox = maxi(1, p_socket_depth_vox)
	uses_sphere_mesh = false
	eye_pipeline_mode = OPTION_B_MODE


func sample(
	expression: String,
	t: float,
	eye_state: String = "normal",
	cue_primitive: String = "idle"
) -> Dictionary:
	var expr: String = expression.strip_edges().to_lower()
	if not EXPRESSIONS_17.has(expr):
		expr = "neutral"
	active_expression = expr

	var mode: String = eye_state.strip_edges().to_lower()
	shutter_step = 0
	pupil_dilation = 0.45
	night_glow = 0.0
	mood_tint = Color(1.0, 1.0, 1.0, 1.0)

	# 1. Option B Eye States: blink (integer-stepped shutter), nocturnal, hostile (mood_tint)
	if mode == "blink" or expr == "sleeping":
		if expr == "sleeping":
			shutter_step = shutter_steps
		else:
			# Hard-edged integer-stepped sliding voxel eyelid shutter (0..4)
			var cycle: float = fmod(maxf(0.0, t), 1.0)
			var tri: float = (cycle * 2.0) if cycle <= 0.5 else ((1.0 - cycle) * 2.0)
			shutter_step = clampi(int(round(tri * float(shutter_steps))), 0, shutter_steps)
	elif mode == "nocturnal":
		shutter_step = 0
		pupil_dilation = 0.92
		night_glow = 0.85
		mood_tint = Color(0.92, 0.98, 0.78, 1.0)
	elif mode == "hostile" or expr == "hostile" or expr == "angry" or expr == "snarl" or expr == "roar":
		shutter_step = 0
		pupil_dilation = 0.32
		night_glow = 0.35
		mood_tint = Color(0.96, 0.20, 0.14, 1.0)
	elif expr == "sleepy":
		shutter_step = 2
		pupil_dilation = 0.38
	elif expr == "fear":
		shutter_step = 0
		pupil_dilation = 0.22
		mood_tint = Color(0.84, 0.90, 1.0, 1.0)
	elif expr == "happy" or expr == "victory":
		shutter_step = 1
		pupil_dilation = 0.55
		mood_tint = Color(1.0, 0.96, 0.86, 1.0)

	blink_closed = float(shutter_step) / float(maxi(shutter_steps, 1))

	# 2. Mouth / Oral Closure Channel (strictly closed during idle/rest/sleep)
	var prim: String = cue_primitive.strip_edges().to_lower()
	if prim in ["speak", "roar", "chew", "ruminate", "attack_bite", "rooster_crow", "pack_howl", "throat_sac_croak"] or expr in ["roar", "speak", "eat", "snarl"]:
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
		"uses_sphere_mesh": uses_sphere_mesh,
		"orbital_socket_depth_vox": orbital_socket_depth_vox,
		"micro_voxel_layers": micro_voxel_layers.duplicate(),
		"shutter_steps": shutter_steps,
		"shutter_step": shutter_step,
		"blink_closed": blink_closed,
		"pupil_dilation": pupil_dilation,
		"night_glow": night_glow,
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
	return true

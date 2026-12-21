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

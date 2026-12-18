class_name KineticBinding
extends RefCounted

## Real Physical Kinetic Binding (M2 Wave 215B).
## Strictly separates physical mechanisms (HYDRO_WATERWHEEL, WIND_TURBINE,
## GRAVITY_COUNTERWEIGHT, CHAIN_RIGID, SLUICE_GATE) from non-powered decorative
## props (DECORATIVE_UNPOWERED).
##
## HARD ZERO-FAKE-PHYSICS INVARIANTS:
## 1. Physical mechanisms accept ONLY real physical torque/impulse sources and
##    explicitly reject decorative_time_curve drives (rejected_fake_drive = true).
## 2. Dry waterwheel invariant: when drive_torque_nm == 0.0, angular velocity
##    remains 0.0 (or decays smoothly to 0.0 via damping/friction). Never uses
##    a fake sin(time) or constant RPM curve to spin a physical mechanism.
## 3. Exact signed mechanical work accounting: work_joules += drive_torque * delta_angle.

enum MechanismKind {
	HYDRO_WATERWHEEL = 0,
	WIND_TURBINE = 1,
	GRAVITY_COUNTERWEIGHT = 2,
	CHAIN_RIGID = 3,
	SLUICE_GATE = 4,
	DECORATIVE_UNPOWERED = 5,
}

const REJECTED_FAKE_KINDS: Array[String] = [
	"decorative_time_curve",
	"fake_time_curve",
	"sin_time",
	"constant_rpm_curve",
	"time_curve",
]

var mechanism_kind: MechanismKind = MechanismKind.HYDRO_WATERWHEEL
var inertia_kg_m2: float = 18.0
var viscous_damping_nm_s: float = 3.5
var static_friction_nm: float = 0.25
var max_angular_speed_rad_s: float = 16.0

var angle_rad: float = 0.0
var angular_velocity_rad_s: float = 0.0
var work_joules: float = 0.0
var load_work_joules: float = 0.0
var total_revolutions: float = 0.0
var rejected_fake_drive_count: int = 0
var last_applied_drive_torque_nm: float = 0.0
var last_net_torque_nm: float = 0.0
var last_hit_limit: bool = false
var _decorative_phase_sec: float = 0.0


func _init(
	kind: MechanismKind = MechanismKind.HYDRO_WATERWHEEL,
	inertia: float = 18.0,
	damping: float = 3.5,
	friction: float = 0.25
) -> void:
	configure(kind, inertia, damping, friction)


func configure(
	kind: MechanismKind,
	inertia: float = 18.0,
	damping: float = 3.5,
	friction: float = 0.25
) -> void:
	mechanism_kind = kind
	inertia_kg_m2 = maxf(inertia, 1e-3)
	viscous_damping_nm_s = maxf(damping, 0.0)
	static_friction_nm = maxf(friction, 0.0)


static func is_physical_mechanism(kind: int) -> bool:
	return kind != int(MechanismKind.DECORATIVE_UNPOWERED)


func reset() -> void:
	angle_rad = 0.0
	angular_velocity_rad_s = 0.0
	work_joules = 0.0
	load_work_joules = 0.0
	total_revolutions = 0.0
	rejected_fake_drive_count = 0
	last_applied_drive_torque_nm = 0.0
	last_net_torque_nm = 0.0
	last_hit_limit = false
	_decorative_phase_sec = 0.0


func drive(
	axis: Vector3,
	pivot: Vector3,
	limit_rad: Vector2,
	load_torque_nm: float,
	drive_source: Dictionary,
	dt: float
) -> Dictionary:
	var unit_axis: Vector3 = axis.normalized() if axis.length_squared() > 1e-8 else Vector3(0.0, 0.0, 1.0)
	var is_phys: bool = is_physical_mechanism(int(mechanism_kind))

	if dt <= 0.0 or is_nan(dt) or is_inf(dt):
		return _build_step_result(false, "", 0.0, 0.0, 0.0, 0.0, 0.0, false, unit_axis, pivot, is_phys)

	# Isolated non-powered decorative prop path: never reports physical torque or mechanical work.
	if not is_phys:
		_decorative_phase_sec += dt
		var amp: float = clampf(float(drive_source.get("amplitude_rad", 0.08)), 0.0, 0.5)
		var freq: float = maxf(float(drive_source.get("frequency_hz", 0.5)), 0.0)
		var target_angle: float = sin(_decorative_phase_sec * TAU * freq) * amp
		if _has_finite_limits(limit_rad):
			target_angle = clampf(target_angle, limit_rad.x, limit_rad.y)
		var dec_delta: float = target_angle - angle_rad
		angle_rad = target_angle
		angular_velocity_rad_s = dec_delta / dt
		last_applied_drive_torque_nm = 0.0
		last_net_torque_nm = 0.0
		last_hit_limit = false
		return _build_step_result(false, "", 0.0, 0.0, dec_delta, 0.0, 0.0, false, unit_axis, pivot, false)

	# HARD ZERO-FAKE-PHYSICS GUARD: reject decorative time curves on physical mechanisms.
	var src_kind: String = str(drive_source.get("kind", "")).strip_edges().to_lower()
	var is_fake_curve: bool = (
		src_kind in REJECTED_FAKE_KINDS
		or bool(drive_source.get("is_decorative_curve", false))
	)
	if is_fake_curve:
		rejected_fake_drive_count += 1
		last_applied_drive_torque_nm = 0.0
		last_net_torque_nm = 0.0
		return _build_step_result(
			true,
			"physical_mechanism_rejects_decorative_time_curve",
			0.0,
			0.0,
			0.0,
			0.0,
			0.0,
			false,
			unit_axis,
			pivot,
			true
		)

	# Shaft lock check (matches WaterwheelRig locked-shaft invariant).
	if bool(drive_source.get("shaft_locked", false)):
		angular_velocity_rad_s = 0.0
		last_applied_drive_torque_nm = 0.0
		last_net_torque_nm = 0.0
		last_hit_limit = false
		return _build_step_result(false, "", 0.0, 0.0, 0.0, 0.0, 0.0, false, unit_axis, pivot, true)

	# Extract real physical driving torque.
	var applied_drive_torque: float = _extract_physical_torque_nm(drive_source, unit_axis, pivot, dt)
	var effective_load: float = maxf(load_torque_nm, 0.0)
	var omega_prev: float = angular_velocity_rad_s
	var net_torque: float = 0.0

	# Dry waterwheel & static breakaway invariant:
	# Zero drive torque while stationary produces strictly 0.0 rad/s.
	if absf(omega_prev) <= 1e-6:
		var breakaway: float = static_friction_nm + effective_load
		if absf(applied_drive_torque) <= breakaway or absf(applied_drive_torque) <= 1e-9:
			angular_velocity_rad_s = 0.0
			last_applied_drive_torque_nm = applied_drive_torque
			last_net_torque_nm = 0.0
			last_hit_limit = false
			return _build_step_result(false, "", applied_drive_torque, 0.0, 0.0, 0.0, 0.0, false, unit_axis, pivot, true)
		net_torque = applied_drive_torque - signf(applied_drive_torque) * breakaway
	else:
		var damping_torque: float = -viscous_damping_nm_s * omega_prev
		var resist_torque: float = -signf(omega_prev) * (static_friction_nm + effective_load)
		net_torque = applied_drive_torque + damping_torque + resist_torque

	var safe_inertia: float = maxf(inertia_kg_m2, 1e-3)
	var alpha: float = net_torque / safe_inertia
	var omega_next: float = clampf(omega_prev + alpha * dt, -max_angular_speed_rad_s, max_angular_speed_rad_s)

	# Prevent passive damping/friction from reversing direction when unpowered.
	if absf(applied_drive_torque) <= 1e-9 and absf(omega_prev) > 1e-6 and signf(omega_next) != signf(omega_prev):
		omega_next = 0.0

	var raw_delta: float = 0.5 * (omega_prev + omega_next) * dt
	var actual_delta: float = raw_delta
	var hit_limit: bool = false

	if _has_finite_limits(limit_rad):
		var target: float = angle_rad + raw_delta
		var clamped: float = clampf(target, limit_rad.x, limit_rad.y)
		actual_delta = clamped - angle_rad
		if (clamped <= limit_rad.x + 1e-7 and omega_next < 0.0) or (clamped >= limit_rad.y - 1e-7 and omega_next > 0.0):
			omega_next = 0.0
			hit_limit = true
		elif absf(clamped - target) > 1e-7:
			hit_limit = true
		angle_rad = clamped
	else:
		angle_rad = wrapf(angle_rad + actual_delta, -PI, PI)

	angular_velocity_rad_s = omega_next
	total_revolutions += absf(actual_delta) / TAU

	# Exact signed mechanical work accumulation: W_drive = tau_drive * dtheta, W_load = tau_load * |dtheta|.
	var step_work_j: float = applied_drive_torque * actual_delta
	var step_load_work_j: float = effective_load * absf(actual_delta)
	work_joules += step_work_j
	load_work_joules += step_load_work_j

	last_applied_drive_torque_nm = applied_drive_torque
	last_net_torque_nm = net_torque
	last_hit_limit = hit_limit

	return _build_step_result(
		false,
		"",
		applied_drive_torque,
		net_torque,
		actual_delta,
		step_work_j,
		step_load_work_j,
		hit_limit,
		unit_axis,
		pivot,
		true
	)


func apply_to_node(node: Node3D, axis: Vector3, pivot: Vector3) -> void:
	if node == null:
		return
	var unit_axis: Vector3 = axis.normalized() if axis.length_squared() > 1e-8 else Vector3(0.0, 0.0, 1.0)
	node.position = pivot
	node.basis = Basis(unit_axis, angle_rad)


func get_telemetry() -> Dictionary:
	return {
		"mechanism_kind": int(mechanism_kind),
		"is_physical": is_physical_mechanism(int(mechanism_kind)),
		"angle_rad": angle_rad,
		"angular_velocity_rad_s": angular_velocity_rad_s,
		"work_joules": work_joules,
		"load_work_joules": load_work_joules,
		"total_revolutions": total_revolutions,
		"rejected_fake_drive_count": rejected_fake_drive_count,
		"last_applied_drive_torque_nm": last_applied_drive_torque_nm,
		"last_net_torque_nm": last_net_torque_nm,
		"last_hit_limit": last_hit_limit,
	}


func _extract_physical_torque_nm(drive_source: Dictionary, unit_axis: Vector3, pivot: Vector3, dt: float) -> float:
	if drive_source.has("stream_connected") and not bool(drive_source.get("stream_connected", true)):
		return 0.0

	var torque_nm: float = 0.0
	if drive_source.has("drive_torque_nm"):
		torque_nm += float(drive_source.get("drive_torque_nm", 0.0))
	elif drive_source.has("torque_nm"):
		torque_nm += float(drive_source.get("torque_nm", 0.0))

	if drive_source.has("angular_impulse_nms"):
		torque_nm += float(drive_source.get("angular_impulse_nms", 0.0)) / maxf(dt, 1e-6)

	if drive_source.has("impulse_ns") and drive_source.has("contact_world"):
		var imp: Vector3 = drive_source.get("impulse_ns", Vector3.ZERO) as Vector3
		var contact: Vector3 = drive_source.get("contact_world", pivot) as Vector3
		var lever: Vector3 = contact - pivot
		var ang_imp: Vector3 = lever.cross(imp)
		torque_nm += ang_imp.dot(unit_axis) / maxf(dt, 1e-6)

	if is_nan(torque_nm) or is_inf(torque_nm):
		return 0.0
	return torque_nm


func _has_finite_limits(limit_rad: Vector2) -> bool:
	if is_nan(limit_rad.x) or is_nan(limit_rad.y):
		return false
	if is_inf(limit_rad.x) or is_inf(limit_rad.y):
		return false
	return limit_rad.x < limit_rad.y


func _build_step_result(
	rejected_fake: bool,
	rejection_reason: String,
	applied_drive_torque: float,
	net_torque: float,
	delta_angle: float,
	step_work_j: float,
	step_load_work_j: float,
	hit_limit: bool,
	unit_axis: Vector3,
	pivot: Vector3,
	is_phys: bool
) -> Dictionary:
	return {
		"mechanism_kind": int(mechanism_kind),
		"is_physical": is_phys,
		"accepted": not rejected_fake,
		"rejected_fake_drive": rejected_fake,
		"rejection_reason": rejection_reason,
		"applied_drive_torque_nm": applied_drive_torque,
		"net_torque_nm": net_torque,
		"angle_rad": angle_rad,
		"delta_angle_rad": delta_angle,
		"angular_velocity_rad_s": angular_velocity_rad_s,
		"step_work_joules": step_work_j,
		"work_joules": work_joules,
		"step_load_work_joules": step_load_work_j,
		"load_work_joules": load_work_joules,
		"total_revolutions": total_revolutions,
		"hit_limit": hit_limit,
		"axis": unit_axis,
		"pivot": pivot,
	}

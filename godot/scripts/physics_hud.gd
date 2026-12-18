class_name PhysicsHud
extends Control

## Playable Physics Yard Telemetry HUD (M2 Wave 216, Seat 216A).
## Displays strictly separated water ledger vs solver estimate, exact signed
## conservation residual (solver - ledger, NEVER clamped or masked with max()),
## waterwheel angular velocity and signed mechanical work, RTX 30 quality tier,
## streaming pending jobs, active VFX particles, active spatial audio voices,
## and save revision.

var _measured_ledger_water_mg: int = 0
var _solver_estimated_water_mg: int = 0
var _conservation_residual_mg: int = 0
var _waterwheel_omega_rad_s: float = 0.0
var _waterwheel_signed_work_j: float = 0.0
var _quality_tier: String = "High"
var _pending_jobs: int = 0
var _active_particles: int = 0
var _active_voices: int = 0
var _save_revision: int = 0

var _panel: PanelContainer = null
var _title_label: Label = null
var _water_label: Label = null
var _residual_label: Label = null
var _wheel_label: Label = null
var _quality_label: Label = null
var _runtime_label: Label = null
var _controls_label: Label = null
var _ui_built: bool = false


func _ready() -> void:
	_ensure_ui()
	_refresh_labels()


func update_telemetry(snapshot: Dictionary) -> void:
	_measured_ledger_water_mg = int(snapshot.get("measured_ledger_water_mg", _measured_ledger_water_mg))
	_solver_estimated_water_mg = int(snapshot.get("solver_estimated_water_mg", _solver_estimated_water_mg))
	# Exact signed residual: solver - ledger. Never mask negative or positive drift.
	if snapshot.has("conservation_residual_mg"):
		_conservation_residual_mg = int(snapshot.get("conservation_residual_mg", 0))
	else:
		_conservation_residual_mg = _solver_estimated_water_mg - _measured_ledger_water_mg

	_waterwheel_omega_rad_s = float(snapshot.get("waterwheel_omega_rad_s", _waterwheel_omega_rad_s))
	_waterwheel_signed_work_j = float(snapshot.get("waterwheel_signed_work_j", _waterwheel_signed_work_j))
	_quality_tier = _format_quality_tier(str(snapshot.get("quality_tier", _quality_tier)))
	_pending_jobs = int(snapshot.get("pending_jobs", _pending_jobs))
	_active_particles = int(snapshot.get("active_particles", _active_particles))
	_active_voices = int(snapshot.get("active_voices", _active_voices))
	_save_revision = int(snapshot.get("save_revision", _save_revision))

	if _ui_built:
		_refresh_labels()


func get_displayed_metrics() -> Dictionary:
	return {
		"measured_ledger_water_mg": _measured_ledger_water_mg,
		"solver_estimated_water_mg": _solver_estimated_water_mg,
		"conservation_residual_mg": _conservation_residual_mg,
		"waterwheel_omega_rad_s": _waterwheel_omega_rad_s,
		"waterwheel_signed_work_j": _waterwheel_signed_work_j,
		"quality_tier": _quality_tier,
		"pending_jobs": _pending_jobs,
		"active_particles": _active_particles,
		"active_voices": _active_voices,
		"save_revision": _save_revision,
	}


func get_residual_label_text() -> String:
	if _residual_label != null and is_instance_valid(_residual_label):
		return _residual_label.text
	return _format_residual_text()


func _ensure_ui() -> void:
	if _ui_built:
		return
	_ui_built = true
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	set_anchors_preset(Control.PRESET_TOP_LEFT)
	position = Vector2(12.0, 12.0)

	_panel = PanelContainer.new()
	_panel.name = "TelemetryPanel"
	_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_panel)

	var vbox := VBoxContainer.new()
	vbox.name = "TelemetryRows"
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_panel.add_child(vbox)

	_title_label = _make_label("TitleLabel", "PHYSICS YARD TELEMETRY")
	_water_label = _make_label("WaterLabel", "")
	_residual_label = _make_label("ResidualLabel", "")
	_wheel_label = _make_label("WheelLabel", "")
	_quality_label = _make_label("QualityLabel", "")
	_runtime_label = _make_label("RuntimeLabel", "")
	_controls_label = _make_label(
		"ControlsLabel",
		"[1] Sluice | [2] Bucket | [3] Fire | [4] Ice | [5] Breach | [6] Mill | [7] Seal | [F2] Quality | [F5] Save | [F9] Reload"
	)

	vbox.add_child(_title_label)
	vbox.add_child(_water_label)
	vbox.add_child(_residual_label)
	vbox.add_child(_wheel_label)
	vbox.add_child(_quality_label)
	vbox.add_child(_runtime_label)
	vbox.add_child(_controls_label)


func _make_label(node_name: String, initial_text: String) -> Label:
	var lbl := Label.new()
	lbl.name = node_name
	lbl.text = initial_text
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return lbl


func _refresh_labels() -> void:
	if _water_label != null and is_instance_valid(_water_label):
		_water_label.text = "Ledger Water: %d mg | Solver Est: %d mg" % [
			_measured_ledger_water_mg,
			_solver_estimated_water_mg,
		]
	if _residual_label != null and is_instance_valid(_residual_label):
		_residual_label.text = _format_residual_text()
	if _wheel_label != null and is_instance_valid(_wheel_label):
		_wheel_label.text = "Waterwheel: %.3f rad/s | Signed Work: %.2f J" % [
			_waterwheel_omega_rad_s,
			_waterwheel_signed_work_j,
		]
	if _quality_label != null and is_instance_valid(_quality_label):
		_quality_label.text = "RTX 30 Quality Tier: %s | Save Rev: %d" % [
			_quality_tier,
			_save_revision,
		]
	if _runtime_label != null and is_instance_valid(_runtime_label):
		_runtime_label.text = "Pending Jobs: %d | Active Particles: %d | Active Voices: %d" % [
			_pending_jobs,
			_active_particles,
			_active_voices,
		]


func _format_residual_text() -> String:
	var sign_prefix: String = "+" if _conservation_residual_mg > 0 else ""
	return "Conservation Residual (solver - ledger): %s%d mg" % [
		sign_prefix,
		_conservation_residual_mg,
	]


func _format_quality_tier(raw: String) -> String:
	match raw.strip_edges().to_lower():
		"low":
			return "Low"
		"medium":
			return "Medium"
		"ultra":
			return "Ultra"
		_:
			return "High"

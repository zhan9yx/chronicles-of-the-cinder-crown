class_name PhysicsHud
extends Control

## Playable Physics Yard Telemetry HUD (M2 Wave 216, Seat 216A).
## Displays strictly separated water ledger vs solver estimate, exact signed
## conservation residual (solver - ledger, NEVER clamped or masked with max()),
## waterwheel angular velocity and signed mechanical work, quality tier,
## streaming pending jobs, active VFX particles, active spatial audio voices,
## and save revision — styled through FreeportPlayerTheme with crisp metric
## hierarchy and zero pipe-separated metadata soup.

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")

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
var _ledger_value: Label = null
var _solver_value: Label = null
var _residual_label: Label = null
var _wheel_value: Label = null
var _quality_value: Label = null
var _runtime_value: Label = null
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
	position = Vector2(float(PlayerTheme.SPACE_LG), float(PlayerTheme.SPACE_LG))
	PlayerTheme.apply_to_control(self)

	_panel = PanelContainer.new()
	_panel.name = "TelemetryPanel"
	_panel.custom_minimum_size = Vector2(352.0, 0.0)
	_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_panel.add_theme_stylebox_override(&"panel", PlayerTheme.glass_plate(Vector2(14.0, 12.0), PlayerTheme.VERDIGRIS, PlayerTheme.RADIUS_MD, true))
	add_child(_panel)

	var vbox := VBoxContainer.new()
	vbox.name = "TelemetryRows"
	vbox.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_panel.add_child(vbox)

	_title_label = PlayerTheme.make_label("水力物理观测", PlayerTheme.FONT_H3, PlayerTheme.OCHRE, true)
	_title_label.name = "TitleLabel"
	_title_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(_title_label)
	vbox.add_child(PlayerTheme.make_divider())

	var grid := GridContainer.new()
	grid.name = "MetricsGrid"
	grid.columns = 2
	grid.add_theme_constant_override(&"h_separation", PlayerTheme.SPACE_MD)
	grid.add_theme_constant_override(&"v_separation", PlayerTheme.SPACE_XS)
	grid.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(grid)

	_ledger_value = _add_metric_row(grid, "台账水量", "LedgerValue")
	_solver_value = _add_metric_row(grid, "求解估算", "SolverValue")
	_residual_label = _add_metric_row(grid, "守恒残差", "ResidualLabel")
	_wheel_value = _add_metric_row(grid, "水轮运转", "WheelValue")
	_quality_value = _add_metric_row(grid, "画质与版本", "QualityValue")
	_runtime_value = _add_metric_row(grid, "实时负载", "RuntimeValue")

	vbox.add_child(PlayerTheme.make_divider())

	var keys_flow := HFlowContainer.new()
	keys_flow.name = "KeyHintsFlow"
	keys_flow.add_theme_constant_override(&"h_separation", PlayerTheme.SPACE_SM)
	keys_flow.add_theme_constant_override(&"v_separation", PlayerTheme.SPACE_XS)
	keys_flow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(keys_flow)

	for pair: Array in [
		["1", "闸门"], ["2", "水桶"], ["3", "火"], ["4", "冰"],
		["5", "溃口"], ["6", "磨坊"], ["7", "封堵"],
		["F2", "画质"], ["F5", "存档"], ["F9", "读档"],
	]:
		var chip_row := HBoxContainer.new()
		chip_row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_XS)
		chip_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
		chip_row.add_child(PlayerTheme.make_keycap(str(pair[0]), true))
		var action_lbl := PlayerTheme.make_label(str(pair[1]), 11, PlayerTheme.MIST, false)
		action_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		chip_row.add_child(action_lbl)
		keys_flow.add_child(chip_row)


func _add_metric_row(grid: GridContainer, caption: String, value_name: String) -> Label:
	var key_lbl := PlayerTheme.make_label(caption, PlayerTheme.FONT_CAPTION, PlayerTheme.MIST, false)
	key_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	grid.add_child(key_lbl)
	var val_lbl := PlayerTheme.make_label("", PlayerTheme.FONT_CAPTION, PlayerTheme.SALT, false, HORIZONTAL_ALIGNMENT_RIGHT)
	val_lbl.name = value_name
	val_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	val_lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	grid.add_child(val_lbl)
	return val_lbl


func _refresh_labels() -> void:
	if _ledger_value != null and is_instance_valid(_ledger_value):
		_ledger_value.text = "%d mg" % _measured_ledger_water_mg
	if _solver_value != null and is_instance_valid(_solver_value):
		_solver_value.text = "%d mg" % _solver_estimated_water_mg
	if _residual_label != null and is_instance_valid(_residual_label):
		_residual_label.text = _format_residual_text()
		var residual_col: Color = PlayerTheme.STATUS_OK if _conservation_residual_mg == 0 else PlayerTheme.STATUS_WARN
		_residual_label.add_theme_color_override(&"font_color", residual_col)
	if _wheel_value != null and is_instance_valid(_wheel_value):
		_wheel_value.text = "%.3f rad/s  %.2f J" % [_waterwheel_omega_rad_s, _waterwheel_signed_work_j]
	if _quality_value != null and is_instance_valid(_quality_value):
		_quality_value.text = "%s  版本 %d" % [_quality_tier, _save_revision]
	if _runtime_value != null and is_instance_valid(_runtime_value):
		_runtime_value.text = "任务 %d  粒子 %d  声道 %d" % [_pending_jobs, _active_particles, _active_voices]


func _format_residual_text() -> String:
	var sign_prefix: String = "+" if _conservation_residual_mg > 0 else ""
	return "%s%d mg" % [sign_prefix, _conservation_residual_mg]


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

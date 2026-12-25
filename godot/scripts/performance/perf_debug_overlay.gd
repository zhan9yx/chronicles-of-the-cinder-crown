class_name SeedPerfDebugOverlay
extends CanvasLayer

## M4-02: Opt-in Developer-Only Performance Telemetry Overlay.
##
## Strict UI Discipline (AGENTS.md Section 5):
## - Hidden by default (`visible = false`, `opt_in_enabled = false`, `_process` disabled).
## - Avoids unnecessary secondary labels and descriptions; tabular columns convey meaning.
## - Never uses mono font (`monospace` / mono font overrides strictly excluded).
## - Zero spaced middots and zero Unicode emoji.
## - Cleanly frees all UI resources with 0 orphan nodes on teardown.

@export var opt_in_enabled: bool = false

var _panel: PanelContainer = null
var _grid: GridContainer = null
var _cells: Dictionary = {}
var _uses_mono_font: bool = false


func _init() -> void:
	layer = 120
	visible = false
	set_process(false)


func _ready() -> void:
	_build_compact_grid()
	set_dev_overlay_enabled(opt_in_enabled)


func _exit_tree() -> void:
	cleanup()


func set_dev_overlay_enabled(enabled: bool) -> void:
	opt_in_enabled = enabled
	visible = enabled
	set_process(false)


func is_dev_overlay_enabled() -> bool:
	return opt_in_enabled and visible


func uses_mono_font() -> bool:
	return _uses_mono_font


func update_from_receipt(receipt: Dictionary) -> void:
	if not is_dev_overlay_enabled() or _cells.is_empty():
		return
	var tier: String = str(receipt.get("quality_tier", "High"))
	var cpu_d: Dictionary = (receipt.get("cpu", {}) as Dictionary).get("frame_ms", {}) as Dictionary
	var gpu_d: Dictionary = (receipt.get("gpu", {}) as Dictionary).get("frame_ms", {}) as Dictionary
	var spikes_d: Dictionary = receipt.get("spikes", {}) as Dictionary
	var verdict: String = str(receipt.get("pass_verdict", "unknown"))

	var cpu_p95: String = "%.2f ms" % float(cpu_d["p95"]) if cpu_d.get("p95", null) != null else "--"
	var gpu_p95: String = "%.2f ms" % float(gpu_d["p95"]) if gpu_d.get("p95", null) != null else "unknown"
	var spk_txt: String = "%d / %d" % [int(spikes_d.get("count_over_33ms", 0)), int(spikes_d.get("count_over_50ms", 0))]

	_set_cell("tier", tier)
	_set_cell("cpu", cpu_p95)
	_set_cell("gpu", gpu_p95)
	_set_cell("spikes", spk_txt)
	_set_cell("verdict", verdict)


func cleanup() -> void:
	_cells.clear()
	if _panel != null and is_instance_valid(_panel):
		if _panel.get_parent() == self:
			remove_child(_panel)
		_panel.free()
	_panel = null
	_grid = null
	opt_in_enabled = false
	visible = false


func _build_compact_grid() -> void:
	if _panel != null and is_instance_valid(_panel):
		return
	_panel = PanelContainer.new()
	_panel.name = "PerfDevPanel"
	_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_panel.position = Vector2(16.0, 16.0)

	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.035, 0.110, 0.145, 0.90)
	style.border_color = Color(0.706, 0.871, 0.831, 0.25)
	style.set_border_width_all(1)
	style.set_corner_radius_all(4)
	style.set_content_margin_all(10)
	_panel.add_theme_stylebox_override("panel", style)

	_grid = GridContainer.new()
	_grid.name = "PerfValueGrid"
	_grid.columns = 2
	_grid.add_theme_constant_override("h_separation", 16)
	_grid.add_theme_constant_override("v_separation", 4)
	_panel.add_child(_grid)

	var rows: Array[Array] = [
		["tier", "Tier"],
		["cpu", "CPU P95"],
		["gpu", "GPU P95"],
		["spikes", "33 / 50 ms"],
		["verdict", "Verdict"],
	]
	for pair: Array in rows:
		var k_lbl := Label.new()
		k_lbl.text = str(pair[1])
		k_lbl.add_theme_color_override("font_color", Color(0.698, 0.788, 0.792, 1.0))
		k_lbl.add_theme_font_size_override("font_size", 12)
		_grid.add_child(k_lbl)

		var v_lbl := Label.new()
		v_lbl.text = "--"
		v_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		v_lbl.add_theme_color_override("font_color", Color(1.0, 0.957, 0.851, 1.0))
		v_lbl.add_theme_font_size_override("font_size", 12)
		_grid.add_child(v_lbl)
		_cells[str(pair[0])] = v_lbl

	add_child(_panel)


func _set_cell(key: String, text_val: String) -> void:
	if _cells.has(key):
		var lbl: Label = _cells[key] as Label
		if lbl != null and is_instance_valid(lbl):
			lbl.text = text_val

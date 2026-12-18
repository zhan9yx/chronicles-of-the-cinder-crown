extends SceneTree

## M-level live verification harness for ticket 205B.
## Supports `-- --case 205b`.
## Exercises SpikeMain + FluidCompositorEffect across live frames:
## - Records rendering backend, viewport size, color format, samples, usage_bits, and capability path.
## - Runs 3x toggle_fluid_effect re-entry cycles and resolution change retire/re-acquire.
## - Verifies project-owned RID counts return to baseline (0) after unbind and exit cleanup.

var _has_started: bool = false
var _frame_count: int = 0
var _case_name: String = "205b"
var _spike: SpikeMain = null
var _reentry_cycles_completed: int = 0
var _resolution_changes_completed: int = 0
var _peak_allocated_total: int = 0
var _peak_freed_total: int = 0
var _telemetry: Dictionary = {}


func _process(_delta: float) -> bool:
	if not _has_started:
		_has_started = true
		_case_name = _parse_case_arg()
		if not _setup_live_scene():
			_cleanup_scene()
			quit(1)
			return false
		return false

	_frame_count += 1

	if _frame_count == 2:
		_capture_initial_capability()
	elif _frame_count == 3:
		_spike.toggle_fluid_effect(false)
		if not _verify_zero_counts("toggle_off_cycle_1"):
			return false
	elif _frame_count == 4:
		_spike.toggle_fluid_effect(true)
		_reentry_cycles_completed += 1
	elif _frame_count == 5:
		_spike.toggle_fluid_effect(false)
		if not _verify_zero_counts("toggle_off_cycle_2"):
			return false
	elif _frame_count == 6:
		_spike.toggle_fluid_effect(true)
		_reentry_cycles_completed += 1
	elif _frame_count == 7:
		_spike.toggle_fluid_effect(false)
		if not _verify_zero_counts("toggle_off_cycle_3"):
			return false
	elif _frame_count == 8:
		_spike.toggle_fluid_effect(true)
		_reentry_cycles_completed += 1
	elif _frame_count == 9:
		_update_peak_counts()
		_spike.notify_resolution_changed(Vector2i(960, 540))
		_resolution_changes_completed += 1
	elif _frame_count == 10:
		_spike.notify_resolution_changed(Vector2i(1280, 720))
		_resolution_changes_completed += 1
	elif _frame_count >= 11:
		_update_peak_counts()
		_capture_capability_if_updated()
		_spike.toggle_fluid_effect(false)
		var final_counts: Dictionary = _spike.get_rd_lifetime_counts()
		_cleanup_scene()

		if int(final_counts.get("total", -1)) != 0:
			printerr("FAIL live_205b final_rid_counts_not_baseline_zero: " + JSON.stringify(final_counts))
			quit(1)
			return false

		_telemetry["frames_rendered"] = _frame_count
		_telemetry["reentry_cycles"] = _reentry_cycles_completed
		_telemetry["resolution_changes"] = _resolution_changes_completed
		_telemetry["allocated_total"] = _peak_allocated_total
		_telemetry["freed_total"] = _peak_freed_total
		_telemetry["final_active_counts"] = final_counts
		_telemetry["baseline_zero_verified"] = (int(final_counts.get("total", -1)) == 0)

		print("LIVE_205B_TELEMETRY " + JSON.stringify(_telemetry))
		print("PASS live_205b case=" + _case_name)
		quit(0)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "205b"


func _setup_live_scene() -> bool:
	var packed: Resource = load("res://scenes/spike_main.tscn")
	if packed == null or not (packed is PackedScene):
		printerr("FAIL live_205b load_spike_main_failed")
		return false

	var inst_node: Node = (packed as PackedScene).instantiate()
	if inst_node == null or not (inst_node is SpikeMain):
		if inst_node != null:
			inst_node.queue_free()
		printerr("FAIL live_205b instantiate_spike_main_failed")
		return false

	_spike = inst_node as SpikeMain
	root.add_child(_spike)

	var adapter_name: String = RenderingServer.get_video_adapter_name()
	if adapter_name.is_empty():
		adapter_name = "headless_or_software"
	var render_method: String = str(ProjectSettings.get_setting("rendering/renderer/rendering_method", "forward_plus"))
	var vp_size: Vector2i = Vector2i(root.get_visible_rect().size)

	_telemetry = {
		"case": _case_name,
		"backend_adapter": adapter_name,
		"rendering_method": render_method,
		"width": vp_size.x,
		"height": vp_size.y,
		"color_format": -1,
		"samples": -1,
		"usage_bits": 0,
		"capability_status": "uninitialized",
		"capability_path": "none",
		"capability_reason": "",
		"allocated_total": 0,
		"freed_total": 0,
		"reentry_cycles": 0,
		"resolution_changes": 0,
		"baseline_zero_verified": false,
	}
	return true


func _capture_initial_capability() -> void:
	_update_peak_counts()
	_capture_capability_if_updated()


func _capture_capability_if_updated() -> void:
	if _spike == null:
		return
	var eff: FluidCompositorEffect = _spike.get_compositor_effect()
	if eff == null:
		return
	var cap: Dictionary = eff.get_last_capability_info()
	if int(cap.get("width", 0)) > 0:
		_telemetry["width"] = int(cap.get("width", 0))
	if int(cap.get("height", 0)) > 0:
		_telemetry["height"] = int(cap.get("height", 0))
	_telemetry["color_format"] = int(cap.get("format", -1))
	_telemetry["samples"] = int(cap.get("samples", -1))
	_telemetry["usage_bits"] = int(cap.get("usage_bits", 0))
	_telemetry["capability_status"] = str(cap.get("status", "uninitialized"))
	_telemetry["capability_path"] = str(cap.get("path", "none"))
	_telemetry["capability_reason"] = str(cap.get("reason", ""))


func _update_peak_counts() -> void:
	if _spike == null:
		return
	var counts: Dictionary = _spike.get_rd_lifetime_counts()
	var alloc_now: int = int(counts.get("allocated_total", 0))
	var freed_now: int = int(counts.get("freed_total", 0))
	if alloc_now > _peak_allocated_total:
		_peak_allocated_total = alloc_now
	if freed_now > _peak_freed_total:
		_peak_freed_total = freed_now


func _verify_zero_counts(stage: String) -> bool:
	if _spike == null:
		return true
	var counts: Dictionary = _spike.get_rd_lifetime_counts()
	if int(counts.get("total", -1)) != 0:
		printerr("FAIL live_205b non_zero_rid_counts_at_" + stage + ": " + JSON.stringify(counts))
		_cleanup_scene()
		quit(1)
		return false
	return true


func _cleanup_scene() -> void:
	if _spike != null and is_instance_valid(_spike):
		if _spike.get_parent() != null:
			_spike.get_parent().remove_child(_spike)
		_spike.free()
	_spike = null

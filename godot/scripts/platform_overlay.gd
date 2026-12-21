class_name PlatformOverlay
extends Node

## Ticket R01B: Platform overlay focus pause/resume hook.
## Degrades cleanly to a local no-op when Steam overlay is unavailable,
## never blocking or trapping single-player input.

signal overlay_focus_changed(active: bool)

var _overlay_available: bool = false
var _overlay_active: bool = false
var _input_blocked: bool = false
var _pause_count: int = 0
var _resume_count: int = 0


func bind_platform_caps(caps: Dictionary) -> Dictionary:
	var overlay_cap: Dictionary = caps.get("overlay", {})
	_overlay_available = bool(overlay_cap.get("available", false)) and not bool(overlay_cap.get("blocked", true))
	if not _overlay_available:
		_overlay_active = false
		_input_blocked = false
	return get_overlay_state()


func on_overlay_toggled(active: bool) -> Dictionary:
	# Clean local no-op when overlay is unavailable: never block single-player input.
	if not _overlay_available:
		_overlay_active = false
		_input_blocked = false
		return {
			"handled": false,
			"noop": true,
			"overlay_active": false,
			"input_blocked": false,
		}

	# Deduplicate repeated identical callbacks safely.
	if active == _overlay_active:
		return {
			"handled": false,
			"noop": true,
			"overlay_active": _overlay_active,
			"input_blocked": _input_blocked,
		}

	_overlay_active = active
	_input_blocked = active
	if active:
		_pause_count += 1
	else:
		_resume_count += 1
	overlay_focus_changed.emit(_overlay_active)

	return {
		"handled": true,
		"noop": false,
		"overlay_active": _overlay_active,
		"input_blocked": _input_blocked,
	}


func get_overlay_state() -> Dictionary:
	return {
		"overlay_available": _overlay_available,
		"overlay_active": _overlay_active,
		"input_blocked": _input_blocked,
		"pause_count": _pause_count,
		"resume_count": _resume_count,
	}

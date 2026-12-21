extends SceneTree

## Ticket R01B Live Acceptance Test (`M`).
## Verifies DesktopServices -> SteamBootstrap integration, overlay focus pause/resume
## deduplication when simulated available, and offline fallback when Steam is absent.

var _failed: bool = false
var _ran: bool = false
var _case_name: String = "r01b"


func _initialize() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i: int in range(args.size()):
		if args[i] == "--case" and i + 1 < args.size():
			_case_name = args[i + 1]


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_live_suite()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("LIVE ASSERT FAILED [r01b]: " + msg)
		_failed = true


func _run_live_suite() -> void:
	var services: Node = (load("res://scripts/desktop_services.gd") as Script).new()
	var probe: Dictionary = services.call("probe_steam_platform")
	_assert(not bool(probe["available"]), "DesktopServices sees Steam unavailable without real library")

	var overlay: Node = (load("res://scripts/platform_overlay.gd") as Script).new()
	# Simulate active overlay capability to verify focus toggle + duplicate callback safety
	overlay.call("bind_platform_caps", {"overlay": {"available": true, "blocked": false}})
	var r1: Dictionary = overlay.call("on_overlay_toggled", true)
	var r1_dup: Dictionary = overlay.call("on_overlay_toggled", true)
	var r2: Dictionary = overlay.call("on_overlay_toggled", false)
	var st: Dictionary = overlay.call("get_overlay_state")

	_assert(bool(r1["handled"]) and bool(r1["input_blocked"]), "overlay open pauses input")
	_assert(bool(r1_dup["noop"]), "duplicate overlay open callback ignored")
	_assert(bool(r2["handled"]) and not bool(r2["input_blocked"]), "overlay close resumes input")
	_assert(int(st["pause_count"]) == 1 and int(st["resume_count"]) == 1, "exact 1 pause and 1 resume")

	overlay.free()
	services.free()
	if not _failed:
		print("PASS live_r01b 4")

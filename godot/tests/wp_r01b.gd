extends SceneTree

## Ticket R01B Headless Acceptance Test (`H`).
## Verifies SteamBootstrap.probe_platform() honest offline degradation when Steam
## singleton is absent, strict multiplayer_tbd_unavailable on invites, ephemeral
## memory-only ticket lifecycle, and PlatformOverlay no-op fallback.

var _failed: bool = false
var _ran: bool = false


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_suite()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("ASSERT FAILED [r01b]: " + msg)
		_failed = true


func _run_suite() -> void:
	var boot: Node = (load("res://scripts/steam_bootstrap.gd") as Script).new()
	var overlay: Node = (load("res://scripts/platform_overlay.gd") as Script).new()

	var caps: Dictionary = boot.call("probe_platform")
	_assert(not bool(caps["available"]), "Steam unavailable without real library")
	_assert(bool(caps["offline_degradation"]), "offline_degradation enabled")
	_assert(str((caps["launch"] as Dictionary)["reason"]) == "steam_library_absent", "launch reports steam_library_absent")
	_assert(str((caps["overlay"] as Dictionary)["reason"]) == "steam_library_absent", "overlay reports steam_library_absent")
	_assert(str((caps["achievements"] as Dictionary)["reason"]) == "steam_library_absent", "achievements reports steam_library_absent")
	_assert(str((caps["cloud_saves"] as Dictionary)["reason"]) == "steam_library_absent", "cloud_saves reports steam_library_absent")
	_assert(str((caps["invites"] as Dictionary)["status"]) == "multiplayer_tbd_unavailable", "invites strictly unavailable")
	_assert(str(caps["ticket_storage_policy"]) == "memory_only_ephemeral", "ticket policy memory_only_ephemeral")

	# Ephemeral ticket lifecycle
	var sample_ticket: PackedByteArray = PackedByteArray([1, 2, 3, 4])
	_assert(bool(boot.call("store_ephemeral_ticket", sample_ticket)), "store_ephemeral_ticket ok")
	_assert(bool(boot.call("has_ephemeral_ticket")), "has_ephemeral_ticket true")
	boot.call("clear_ephemeral_ticket")
	_assert(not bool(boot.call("has_ephemeral_ticket")), "ticket cleared cleanly")

	# Overlay degrades to local no-op without blocking input
	overlay.call("bind_platform_caps", caps)
	var ov_res: Dictionary = overlay.call("on_overlay_toggled", true)
	_assert(bool(ov_res["noop"]), "unavailable overlay toggle is clean no-op")
	_assert(not bool(ov_res["input_blocked"]), "unavailable overlay never blocks single-player input")

	overlay.free()
	boot.free()
	if not _failed:
		print("PASS r01b 4")

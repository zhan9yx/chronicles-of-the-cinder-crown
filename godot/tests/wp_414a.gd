extends SceneTree

## Headless verification for Seat 414A (Official Desktop Entry Point & Services).
## Covers:
## - project.godot run/main_scene == "res://scenes/desktop_main.tscn" (never spike_main.tscn)
## - desktop_main.tscn instantiation + GDExtension preflight graceful fallback
## - Ordered boot_sequence composing 318/410/412/413 and DesktopServices
## - Optional lazy steam_bootstrap.gd probe NEVER claiming available when absent
## - PII-scrubbed local diagnostic logger (zero external upload)
## - Multiplayer entry strictly refusing with "multiplayer_tbd"
## - Clean shutdown & teardown

const DESKTOP_MAIN_SCENE = preload("res://scenes/desktop_main.tscn")

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _initialize() -> void:
	# 1. Verify project.godot main_scene points strictly to desktop_main.tscn
	var main_scene: String = str(ProjectSettings.get_setting("application/run/main_scene", ""))
	_check(
		main_scene == "res://scenes/desktop_main.tscn",
		"project.godot main_scene must be res://scenes/desktop_main.tscn (got: %s)" % main_scene
	)

	# 2. Instantiate official desktop_main.tscn
	var main_node: Node = DESKTOP_MAIN_SCENE.instantiate()
	_check(main_node != null, "desktop_main.tscn failed to instantiate")
	get_root().add_child(main_node)

	# 3. Verify preflight_extensions returns structured result without crashing
	var preflight: Dictionary = main_node.call("preflight_extensions")
	_check(preflight.has("boot_mode"), "preflight missing boot_mode")
	_check(preflight.has("present_classes") and preflight.has("missing_classes"), "preflight missing class lists")

	# 4. Run ordered boot_sequence composing 412/413/DesktopServices
	var boot: Dictionary = main_node.call("boot_sequence", "user://wp_414a_saves")
	_check(bool(boot.get("ok", false)), "boot_sequence failed")
	_check(str(boot.get("entry_scene", "")) == "res://scenes/desktop_main.tscn", "entry_scene mismatch")

	var qp: Dictionary = boot.get("quality_plan", {})
	_check(bool(qp.get("ok", false)), "QualityPolicy missing in boot_sequence")
	var sb: Dictionary = boot.get("stream_budget", {})
	_check(bool(sb.get("ok", false)), "StreamBudget missing in boot_sequence")
	var av: Dictionary = boot.get("accessibility_video", {})
	_check(bool(av.get("affects_gameplay_determinism", true)) == false, "AccessibilityVideo determinism flag failed")
	var cloud: Dictionary = boot.get("cloud_status", {})
	_check(bool(cloud.get("available", true)) == false, "CloudSync must report unavailable offline")

	# 5. Verify DesktopServices honest Steam probe and PII scrubbing
	var services: Node = main_node.get_node_or_null("DesktopServices")
	_check(services != null, "DesktopServices child missing")
	var steam: Dictionary = services.call("probe_steam_platform")
	_check(bool(steam.get("available", true)) == false, "Steam probe must not claim available when uninstalled")
	_check(str(steam.get("status", "")) == "steam_not_installed", "expected steam_not_installed status")

	var diag: Dictionary = services.call(
		"record_diagnostic_event",
		"crash_test",
		"User alice@example.com at /Users/alice/saves",
		{"email": "alice@example.com", "auth_token": "secret123", "zone": "Zone A"}
	)
	_check(bool(diag.get("pii_scrubbed", false)), "diagnostic entry must flag pii_scrubbed")
	_check(bool(diag.get("external_upload", true)) == false, "diagnostic entry must never upload externally")
	_check(not str(diag.get("message", "")).contains("alice@example.com"), "email leaked in diagnostic message")
	var meta: Dictionary = diag.get("metadata", {})
	_check(str(meta.get("email", "")) == "[REDACTED]", "email metadata must be redacted")
	_check(str(meta.get("auth_token", "")) == "[REDACTED]", "auth_token metadata must be redacted")
	_check(str(meta.get("zone", "")) == "Zone A", "non-PII zone metadata should be preserved")

	# 6. Multiplayer entry must strictly return multiplayer_tbd
	var mp: Dictionary = main_node.call("request_multiplayer_entry")
	_check(not bool(mp.get("ok", true)), "multiplayer entry must be refused")
	_check(bool(mp.get("available", true)) == false, "multiplayer available must be false")
	_check(str(mp.get("status", "")) == "multiplayer_tbd", "multiplayer status must be multiplayer_tbd")

	# 7. Clean shutdown and teardown
	var sd: Dictionary = main_node.call("shutdown_clean")
	_check(bool(sd.get("ok", false)), "shutdown_clean failed")
	get_root().remove_child(main_node)
	main_node.free()

	if _failures.is_empty():
		print("PASS 414a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL 414a: " + f)
		quit(1)

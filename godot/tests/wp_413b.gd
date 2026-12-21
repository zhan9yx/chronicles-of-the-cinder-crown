extends SceneTree

## Ticket 413B Headless Acceptance Test (`H`).
## Verifies seed_gdext.gdextension and export_presets.cfg structure using Godot's
## ConfigFile parser without requiring static Seed*Node annotations.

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
		push_error("ASSERT FAILED [413b]: " + msg)
		_failed = true


func _run_suite() -> void:
	# 1. Validate seed_gdext.gdextension
	var gdext: ConfigFile = ConfigFile.new()
	var err_gdext: int = gdext.load("res://seed_gdext.gdextension")
	_assert(err_gdext == OK, "seed_gdext.gdextension must load via ConfigFile")
	_assert(str(gdext.get_value("configuration", "entry_symbol", "")) == "gdext_rust_init", "entry_symbol must be gdext_rust_init")
	_assert(str(gdext.get_value("configuration", "compatibility_minimum", "")) == "4.7", "compatibility_minimum must be 4.7")

	for lib_key: String in [
		"windows.debug.x86_64",
		"windows.release.x86_64",
		"linux.debug.x86_64",
		"linux.release.x86_64",
		"macos.debug",
		"macos.release",
	]:
		_assert(gdext.has_section_key("libraries", lib_key), "missing library key: " + lib_key)

	# 2. Validate export_presets.cfg
	var presets: ConfigFile = ConfigFile.new()
	var err_presets: int = presets.load("res://export_presets.cfg")
	_assert(err_presets == OK, "export_presets.cfg must load via ConfigFile")

	var expected_presets: Dictionary = {
		"preset.0": {"name": "Windows Desktop", "arch": "x86_64"},
		"preset.1": {"name": "Linux/X11", "arch": "x86_64"},
		"preset.2": {"name": "macOS", "arch": "arm64"},
	}
	for sec: String in expected_presets.keys():
		var spec: Dictionary = expected_presets[sec]
		var opt_sec: String = sec + ".options"
		_assert(str(presets.get_value(sec, "name", "")) == str(spec["name"]), "preset name match for " + sec)
		_assert(bool(presets.get_value(sec, "runnable", false)), "preset runnable for " + sec)
		_assert(str(presets.get_value(opt_sec, "binary_format/architecture", "")) == str(spec["arch"]), "arch match for " + sec)
		_assert(str(presets.get_value(opt_sec, "application/run/main_scene", "")) == "res://scenes/desktop_main.tscn", "main_scene match for " + sec)
		_assert(not bool(presets.get_value(opt_sec, "codesign/enable", true)), "codesign disabled for " + sec)

	if not _failed:
		print("PASS 413b 4")

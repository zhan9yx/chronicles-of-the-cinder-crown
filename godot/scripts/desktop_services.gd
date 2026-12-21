class_name DesktopServices
extends Node

## Desktop platform services: optional lazy Steam probe and PII-scrubbed local
## diagnostic logger (Blueprint section 3.5 Seat 414A).
##
## Invariants:
## - Lazily checks ResourceLoader.exists("res://scripts/steam_bootstrap.gd").
##   When absent or uninitialized, NEVER claims Steam is available.
## - Diagnostic logger scrubs emails, tokens, and home paths locally with ZERO
##   external network upload.

const STEAM_BOOTSTRAP_PATH: String = "res://scripts/steam_bootstrap.gd"
const MAX_DIAGNOSTIC_ENTRIES: int = 256
const SENSITIVE_KEYS: Array[String] = [
	"email",
	"player_email",
	"token",
	"auth_token",
	"password",
	"secret",
	"api_key",
	"home_path",
	"local_path",
]

var _diagnostic_log: Array = []


func probe_steam_platform() -> Dictionary:
	if not ResourceLoader.exists(STEAM_BOOTSTRAP_PATH):
		return {
			"available": false,
			"status": "steam_not_installed",
			"reason": "steam_bootstrap_absent",
			"sdk_loaded": false,
			"online": false,
		}

	var script_res = ResourceLoader.load(STEAM_BOOTSTRAP_PATH)
	if script_res == null or not (script_res is Script):
		return {
			"available": false,
			"status": "steam_not_installed",
			"reason": "steam_bootstrap_unreadable",
			"sdk_loaded": false,
			"online": false,
		}

	var inst = (script_res as Script).new()
	if inst == null:
		return {
			"available": false,
			"status": "steam_not_installed",
			"reason": "steam_bootstrap_init_failed",
			"sdk_loaded": false,
			"online": false,
		}

	var report: Dictionary = {
		"available": false,
		"status": "steam_not_installed",
		"reason": "probe_method_missing",
		"sdk_loaded": false,
		"online": false,
	}
	if inst.has_method("probe_platform"):
		var raw = inst.call("probe_platform")
		if raw is Dictionary:
			var d: Dictionary = raw
			var is_avail: bool = bool(d.get("available", false)) and bool(d.get("sdk_loaded", false))
			report = {
				"available": is_avail,
				"status": str(d.get("status", "steam_not_installed")) if is_avail else "steam_not_installed",
				"reason": str(d.get("reason", "sdk_not_initialized")),
				"sdk_loaded": bool(d.get("sdk_loaded", false)),
				"online": is_avail and bool(d.get("online", false)),
			}

	if inst is Node:
		(inst as Node).free()
	return report


func _scrub_string(raw: String) -> String:
	var out: String = raw
	if out.contains("@") and out.contains("."):
		out = "[REDACTED_EMAIL_TEXT]"
	if out.contains("/Users/") or out.contains("/home/") or out.contains("C:\\Users\\"):
		out = "[REDACTED_HOME_PATH]"
	return out


func _scrub_dict(src: Dictionary) -> Dictionary:
	var clean: Dictionary = {}
	var keys: Array = src.keys()
	keys.sort()
	for k_any in keys:
		var k: String = str(k_any)
		var kl: String = k.to_lower()
		if SENSITIVE_KEYS.has(kl):
			clean[k] = "[REDACTED]"
		else:
			var v: Variant = src[k_any]
			if v is String:
				clean[k] = _scrub_string(v)
			elif v is Dictionary:
				clean[k] = _scrub_dict(v)
			else:
				clean[k] = v
	return clean


func record_diagnostic_event(
	category: String,
	message: String,
	metadata: Dictionary = {}
) -> Dictionary:
	var entry: Dictionary = {
		"seq": _diagnostic_log.size() + 1,
		"category": category.strip_edges(),
		"message": _scrub_string(message),
		"metadata": _scrub_dict(metadata),
		"pii_scrubbed": true,
		"external_upload": false,
	}
	if _diagnostic_log.size() >= MAX_DIAGNOSTIC_ENTRIES:
		_diagnostic_log.pop_front()
	_diagnostic_log.append(entry)
	return entry.duplicate(true)


func get_diagnostic_log() -> Array:
	return _diagnostic_log.duplicate(true)


func get_platform_summary() -> Dictionary:
	var steam: Dictionary = probe_steam_platform()
	return {
		"ok": true,
		"os_name": OS.get_name(),
		"audio_bus_count": AudioServer.get_bus_count(),
		"connected_joypads": Input.get_connected_joypads().size(),
		"steam": steam,
		"external_telemetry_upload": false,
	}

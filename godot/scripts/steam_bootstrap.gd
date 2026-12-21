class_name SteamBootstrap
extends Node

## Ticket R01B: Authorized GodotSteam capability probe and offline degradation.
##
## Invariants:
## - Driven by AUTHORIZED_GODOTSTEAM_VERSIONS table.
## - When real GodotSteam / Steamworks runtime is absent, ALL Steam capabilities
##   report {available: false, blocked: true, reason: "steam_library_absent"} and
##   offline_degradation = true.
## - Invites and multiplayer ALWAYS report {available: false, status: "multiplayer_tbd_unavailable"}.
## - Ephemeral SDK session tickets live strictly in memory (never written to disk or logs).
## - Zero bundled test App ID, zero private keys, zero developer machine absolute paths.

const AUTHORIZED_GODOTSTEAM_VERSIONS: Array[Dictionary] = [
	{
		"godot_version": "4.7.2",
		"godotsteam_tag": "v4.14-godot47",
		"steamworks_sdk": "1.61",
		"abi": "gdext-4.7",
		"status": "authorized",
	},
	{
		"godot_version": "4.7.1",
		"godotsteam_tag": "v4.13-godot47",
		"steamworks_sdk": "1.61",
		"abi": "gdext-4.7",
		"status": "authorized",
	},
]

const REASON_LIBRARY_ABSENT: String = "steam_library_absent"
const STATUS_MULTIPLAYER_TBD: String = "multiplayer_tbd_unavailable"

# Strictly ephemeral in-memory ticket buffer; cleared on exit and never logged.
var _ephemeral_ticket_bytes: PackedByteArray = PackedByteArray()
var _last_caps: Dictionary = {}


static func is_authorized_godotsteam_version(tag: String, sdk: String) -> bool:
	for entry: Dictionary in AUTHORIZED_GODOTSTEAM_VERSIONS:
		if str(entry.get("godotsteam_tag", "")) == tag and str(entry.get("steamworks_sdk", "")) == sdk:
			return str(entry.get("status", "")) == "authorized"
	return false


func _has_real_steam_singleton() -> bool:
	return Engine.has_singleton("Steam")


func store_ephemeral_ticket(raw_bytes: PackedByteArray) -> bool:
	if raw_bytes.is_empty():
		return false
	_ephemeral_ticket_bytes = raw_bytes.duplicate()
	return true


func has_ephemeral_ticket() -> bool:
	return not _ephemeral_ticket_bytes.is_empty()


func clear_ephemeral_ticket() -> void:
	_ephemeral_ticket_bytes = PackedByteArray()


func _exit_tree() -> void:
	clear_ephemeral_ticket()


func probe_platform() -> Dictionary:
	var has_sdk: bool = _has_real_steam_singleton()
	var invites_cap: Dictionary = {
		"available": false,
		"blocked": true,
		"status": STATUS_MULTIPLAYER_TBD,
		"reason": STATUS_MULTIPLAYER_TBD,
	}
	var multiplayer_cap: Dictionary = {
		"available": false,
		"blocked": true,
		"status": STATUS_MULTIPLAYER_TBD,
		"reason": STATUS_MULTIPLAYER_TBD,
	}

	if not has_sdk:
		var absent_cap: Dictionary = {
			"available": false,
			"blocked": true,
			"reason": REASON_LIBRARY_ABSENT,
		}
		var offline_caps: Dictionary = {
			"available": false,
			"sdk_loaded": false,
			"online": false,
			"status": "offline_degraded",
			"reason": REASON_LIBRARY_ABSENT,
			"authorized_godotsteam_versions": AUTHORIZED_GODOTSTEAM_VERSIONS.duplicate(true),
			"launch": absent_cap.duplicate(true),
			"overlay": absent_cap.duplicate(true),
			"invites": invites_cap,
			"multiplayer": multiplayer_cap,
			"achievements": absent_cap.duplicate(true),
			"cloud_saves": absent_cap.duplicate(true),
			"offline_degradation": true,
			"ticket_storage_policy": "memory_only_ephemeral",
		}
		_last_caps = offline_caps
		return offline_caps

	# Real Steam singleton present on host desktop: probe runtime initialization conservatively.
	var steam_singleton: Object = Engine.get_singleton("Steam")
	var is_running: bool = false
	if steam_singleton != null and steam_singleton.has_method("isSteamRunning"):
		is_running = bool(steam_singleton.call("isSteamRunning"))

	var feature_cap: Dictionary = {
		"available": is_running,
		"blocked": not is_running,
		"reason": "ok" if is_running else "steam_client_not_running",
	}

	var caps: Dictionary = {
		"available": is_running,
		"sdk_loaded": true,
		"online": is_running,
		"status": "steam_ready" if is_running else "offline_degraded",
		"reason": "ok" if is_running else "steam_client_not_running",
		"authorized_godotsteam_versions": AUTHORIZED_GODOTSTEAM_VERSIONS.duplicate(true),
		"launch": feature_cap.duplicate(true),
		"overlay": feature_cap.duplicate(true),
		"invites": invites_cap,
		"multiplayer": multiplayer_cap,
		"achievements": feature_cap.duplicate(true),
		"cloud_saves": feature_cap.duplicate(true),
		"offline_degradation": not is_running,
		"ticket_storage_policy": "memory_only_ephemeral",
	}
	_last_caps = caps
	return caps


func get_last_caps() -> Dictionary:
	return _last_caps.duplicate(true)

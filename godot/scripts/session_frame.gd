class_name SessionFrame
extends Node

## Authoritative Godot session frame controller (M3 Wave 301, Seat 301A).
## Mirrors rust/seed_core/src/launch.rs:
## - LaunchMode transition gating
## - Default-off feature flags (multiplayer, local_model, experimental)
## - Read-only prepare_launch() preflight leaving live session untouched on failure
## - bind() cancelling prior pending inputs before issuing a scoped lease
## - One-shot finish(frame_id, epoch) commit rejecting stale/double commits
## - Visual-only RTX 30 quality tier switching (Low/Medium/High/Ultra)

signal frame_bound(lease: Dictionary)
signal frame_finished(snapshot: Dictionary)
signal launch_rejected(reason: String, detail: Dictionary)
signal quality_tier_changed(tier: String)
signal pending_inputs_cancelled(count: int)

const SUPPORTED_SAVE_SCHEMA_VERSION: int = 1
const QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]

const LAUNCH_MODES: Array[String] = [
	"Title",
	"Settings",
	"CharacterSelect",
	"NewGame",
	"LoadGame",
	"Multiplayer",
	"Pause",
	"EnterDungeon",
	"ExitToTitle",
]

var mode: String = "Title"
var frame_id: int = 0
var epoch: int = 1
var active_scope_id: String = ""
var quality_tier: String = "High"
var active_character_id: String = ""
var active_world_id: String = ""
var active_save_id: String = ""

# Default-off optional feature flags
var multiplayer_enabled: bool = false
var local_model_enabled: bool = false
var experimental_enabled: bool = false

var last_input_seq: int = 0
var pending_inputs: Array[int] = []
var pending_candidate: Dictionary = {}
var active_lease: Dictionary = {}
var finished: bool = false


func reset_state() -> void:
	mode = "Title"
	frame_id = 0
	epoch = 1
	active_scope_id = ""
	quality_tier = "High"
	active_character_id = ""
	active_world_id = ""
	active_save_id = ""
	multiplayer_enabled = false
	local_model_enabled = false
	experimental_enabled = false
	last_input_seq = 0
	pending_inputs.clear()
	pending_candidate.clear()
	active_lease.clear()
	finished = false


func get_default_options() -> Dictionary:
	return {
		"multiplayer_enabled": false,
		"local_model_enabled": false,
		"experimental_enabled": false,
		"quality_tier": quality_tier,
		"selected_character_id": active_character_id,
		"world_seed": 0,
	}


func get_state_snapshot() -> Dictionary:
	return {
		"mode": mode,
		"frame_id": frame_id,
		"epoch": epoch,
		"active_scope_id": active_scope_id,
		"quality_tier": quality_tier,
		"active_character_id": active_character_id,
		"active_world_id": active_world_id,
		"active_save_id": active_save_id,
		"multiplayer_enabled": multiplayer_enabled,
		"local_model_enabled": local_model_enabled,
		"experimental_enabled": experimental_enabled,
		"last_input_seq": last_input_seq,
		"pending_input_count": pending_inputs.size(),
		"has_pending_candidate": not pending_candidate.is_empty(),
		"finished": finished,
	}


## Switch RTX 30 quality tier (Low/Medium/High/Ultra).
## Strictly visual: never mutates epoch, mode, world, character, or simulation state.
func set_quality_tier(tier: String) -> String:
	var normalized: String = _normalize_quality_tier(tier)
	if normalized != quality_tier:
		quality_tier = normalized
		quality_tier_changed.emit(quality_tier)
	return quality_tier


func get_quality_tier() -> String:
	return quality_tier


func enqueue_pending_input(input_seq: int) -> Dictionary:
	if input_seq <= 0 or input_seq <= last_input_seq or pending_inputs.has(input_seq):
		var err: Dictionary = {"ok": false, "reason": "DuplicateInput", "input_seq": input_seq}
		launch_rejected.emit("DuplicateInput", err)
		return err
	pending_inputs.append(input_seq)
	return {"ok": true, "input_seq": input_seq, "pending_count": pending_inputs.size()}


func cancel_pending_inputs() -> int:
	var count: int = pending_inputs.size()
	pending_inputs.clear()
	if count > 0:
		pending_inputs_cancelled.emit(count)
	return count


func can_transition_to(from_mode: String, target_mode: String) -> bool:
	match from_mode:
		"Title":
			return target_mode in ["Settings", "CharacterSelect", "NewGame", "LoadGame", "Multiplayer", "ExitToTitle"]
		"Settings":
			return target_mode in ["Title", "Pause", "CharacterSelect", "ExitToTitle"]
		"CharacterSelect":
			return target_mode in ["Title", "Settings", "NewGame", "LoadGame", "Multiplayer", "ExitToTitle"]
		"NewGame":
			return target_mode in ["Pause", "Settings", "EnterDungeon", "ExitToTitle", "LoadGame", "Multiplayer"]
		"LoadGame":
			return target_mode in ["Pause", "Settings", "EnterDungeon", "ExitToTitle", "NewGame", "Multiplayer"]
		"Multiplayer":
			return target_mode in ["Pause", "Settings", "EnterDungeon", "ExitToTitle", "LoadGame"]
		"Pause":
			return target_mode in ["NewGame", "LoadGame", "Multiplayer", "Settings", "EnterDungeon", "ExitToTitle", "Title"]
		"EnterDungeon":
			return target_mode in ["Pause", "Settings", "NewGame", "LoadGame", "ExitToTitle"]
		"ExitToTitle":
			return target_mode in ["Title", "Settings", "CharacterSelect", "NewGame", "LoadGame", "Multiplayer"]
		_:
			return false


## Read-only launch gate preflight. Never mutates live session state on success or failure.
func prepare_launch(
	target_mode: String,
	options: Dictionary,
	save_header: Dictionary,
	available_capabilities: Array,
	input_seq: int
) -> Dictionary:
	if input_seq <= 0 or input_seq <= last_input_seq:
		return _reject("DuplicateInput", {"input_seq": input_seq})

	if not can_transition_to(mode, target_mode):
		return _reject("InvalidTransition", {"from": mode, "to": target_mode})

	var opt_mp: bool = bool(options.get("multiplayer_enabled", false))
	var opt_local_model: bool = bool(options.get("local_model_enabled", false))
	var opt_experimental: bool = bool(options.get("experimental_enabled", false))
	var opt_tier: String = _normalize_quality_tier(str(options.get("quality_tier", quality_tier)))
	var opt_seed: int = int(options.get("world_seed", 0))
	var opt_char: String = str(options.get("selected_character_id", "")).strip_edges()

	var required_caps: Array[String] = []

	if target_mode == "Multiplayer" and not opt_mp:
		return _reject("DisabledFeature", {"feature": "multiplayer"})

	if opt_mp:
		if not _has_capability(available_capabilities, "multiplayer"):
			return _reject("MissingCapability", {"capability": "multiplayer"})
		required_caps.append("multiplayer")

	if opt_local_model:
		if not _has_capability(available_capabilities, "local_model"):
			return _reject("MissingCapability", {"capability": "local_model"})
		required_caps.append("local_model")

	if opt_experimental:
		if not _has_capability(available_capabilities, "experimental"):
			return _reject("MissingCapability", {"capability": "experimental"})
		required_caps.append("experimental")

	var has_save: bool = not save_header.is_empty()
	if target_mode == "LoadGame" and not has_save:
		return _reject("PreflightFailed", {"detail": "missing_save_header"})

	var resolved_save_id: String = ""
	var resolved_world_id: String = active_world_id if not active_world_id.is_empty() else ("world_%016x" % opt_seed)
	var save_char_id: String = ""

	if has_save:
		var save_id: String = str(save_header.get("save_id", "")).strip_edges()
		var world_id: String = str(save_header.get("world_id", "")).strip_edges()
		var digest: String = str(save_header.get("content_digest", "")).strip_edges()
		var schema_version: int = int(save_header.get("schema_version", 0))
		var hdr_epoch: int = int(save_header.get("epoch", 0))
		if save_id.is_empty() or world_id.is_empty() or digest.is_empty() or schema_version <= 0 or schema_version > SUPPORTED_SAVE_SCHEMA_VERSION or hdr_epoch <= 0:
			return _reject("PreflightFailed", {"detail": "invalid_save_header"})

		var hdr_caps: Array = save_header.get("required_capabilities", [])
		for cap_val: Variant in hdr_caps:
			var cap_str: String = str(cap_val).strip_edges()
			var gate: String = _feature_gate_for_cap(cap_str)
			if gate == "multiplayer" and not opt_mp:
				return _reject("DisabledFeature", {"feature": "multiplayer"})
			if gate == "local_model" and not opt_local_model:
				return _reject("DisabledFeature", {"feature": "local_model"})
			if gate == "experimental" and not opt_experimental:
				return _reject("DisabledFeature", {"feature": "experimental"})
			if not _has_capability(available_capabilities, cap_str):
				return _reject("MissingCapability", {"capability": cap_str})
			if not required_caps.has(cap_str):
				required_caps.append(cap_str)

		resolved_save_id = save_id
		resolved_world_id = world_id
		save_char_id = str(save_header.get("character_id", "")).strip_edges()
	elif target_mode == "NewGame":
		resolved_world_id = "world_%016x" % opt_seed

	var resolved_character: String = opt_char
	if resolved_character.is_empty():
		resolved_character = save_char_id
	if resolved_character.is_empty():
		resolved_character = active_character_id

	if target_mode in ["NewGame", "EnterDungeon", "Multiplayer"] and resolved_character.is_empty():
		return _reject("MissingCharacter", {"mode": target_mode})

	var candidate: Dictionary = {
		"frame_id": frame_id + 1,
		"epoch": epoch + 1,
		"target_mode": target_mode,
		"options": {
			"multiplayer_enabled": opt_mp,
			"local_model_enabled": opt_local_model,
			"experimental_enabled": opt_experimental,
			"quality_tier": opt_tier,
			"selected_character_id": resolved_character,
			"world_seed": opt_seed,
		},
		"character_id": resolved_character,
		"world_id": resolved_world_id,
		"save_id": resolved_save_id,
		"input_seq": input_seq,
		"required_capabilities": required_caps,
	}
	return {"ok": true, "candidate": candidate}


## Bind a validated candidate to a scoped lease, cancelling all prior pending inputs first.
func bind(candidate: Dictionary, scope_id: String) -> Dictionary:
	var trimmed_scope: String = scope_id.strip_edges()
	if trimmed_scope.is_empty():
		return _reject("PreflightFailed", {"detail": "empty_scope_id"})

	var cand_frame: int = int(candidate.get("frame_id", -1))
	var cand_epoch: int = int(candidate.get("epoch", -1))
	if cand_frame != frame_id + 1 or cand_epoch != epoch + 1:
		return _reject("StaleFrame", {"expected_frame": frame_id + 1, "got_frame": cand_frame})

	var cand_seq: int = int(candidate.get("input_seq", 0))
	if cand_seq <= 0 or cand_seq <= last_input_seq:
		return _reject("DuplicateInput", {"input_seq": cand_seq})

	var cancelled: int = cancel_pending_inputs()
	var lease: Dictionary = {
		"scope_id": trimmed_scope,
		"world_id": str(candidate.get("world_id", "")),
		"frame_id": cand_frame,
		"epoch": cand_epoch,
		"mode": str(candidate.get("target_mode", "Title")),
		"cancelled_pending_inputs": cancelled,
	}

	last_input_seq = cand_seq
	pending_candidate = candidate.duplicate(true)
	active_lease = lease.duplicate(true)
	finished = false
	frame_bound.emit(lease)
	return {"ok": true, "lease": lease}


## One-shot commit for a bound transition. Preserves old session on any failure.
func finish(target_frame_id: int, target_epoch: int) -> Dictionary:
	if pending_candidate.is_empty():
		if finished and frame_id == target_frame_id and epoch == target_epoch:
			return _reject("AlreadyFinished", {"frame_id": target_frame_id, "epoch": target_epoch})
		return _reject("StaleFrame", {"frame_id": target_frame_id, "epoch": target_epoch})

	var cand_frame: int = int(pending_candidate.get("frame_id", -1))
	var cand_epoch: int = int(pending_candidate.get("epoch", -1))
	if cand_frame != target_frame_id or cand_epoch != target_epoch:
		return _reject("StaleFrame", {"expected_frame": cand_frame, "got_frame": target_frame_id})

	var cand: Dictionary = pending_candidate.duplicate(true)
	pending_candidate.clear()

	var opts: Dictionary = cand.get("options", {})
	mode = str(cand.get("target_mode", mode))
	frame_id = cand_frame
	epoch = cand_epoch
	quality_tier = _normalize_quality_tier(str(opts.get("quality_tier", quality_tier)))
	multiplayer_enabled = bool(opts.get("multiplayer_enabled", false))
	local_model_enabled = bool(opts.get("local_model_enabled", false))
	experimental_enabled = bool(opts.get("experimental_enabled", false))
	active_scope_id = str(active_lease.get("scope_id", active_scope_id))

	if mode == "ExitToTitle" or mode == "Title":
		active_world_id = ""
		active_save_id = ""
	else:
		active_world_id = str(cand.get("world_id", ""))
		active_save_id = str(cand.get("save_id", ""))
		var next_char: String = str(cand.get("character_id", "")).strip_edges()
		if not next_char.is_empty():
			active_character_id = next_char

	finished = true
	var snap: Dictionary = get_state_snapshot()
	frame_finished.emit(snap)
	return {"ok": true, "state": snap}


func _reject(reason: String, detail: Dictionary) -> Dictionary:
	var out: Dictionary = {"ok": false, "reason": reason, "detail": detail}
	launch_rejected.emit(reason, detail)
	return out


func _normalize_quality_tier(raw: String) -> String:
	match raw.strip_edges().to_lower():
		"low":
			return "Low"
		"medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return "High"


func _has_capability(available: Array, required: String) -> bool:
	var req_lc: String = required.strip_edges().to_lower()
	if req_lc.is_empty():
		return true
	for cap_val: Variant in available:
		var cap_lc: String = str(cap_val).strip_edges().to_lower()
		if cap_lc == "*" or cap_lc == req_lc:
			return true
		if req_lc == "multiplayer" and cap_lc == "seed.multiplayer":
			return true
		if req_lc == "seed.multiplayer" and cap_lc == "multiplayer":
			return true
		if req_lc == "local_model" and cap_lc == "seed.local_model":
			return true
		if req_lc == "seed.local_model" and cap_lc == "local_model":
			return true
		if req_lc == "experimental" and cap_lc == "seed.experimental":
			return true
		if req_lc == "seed.experimental" and cap_lc == "experimental":
			return true
	return false


func _feature_gate_for_cap(cap: String) -> String:
	match cap.strip_edges().to_lower():
		"multiplayer", "seed.multiplayer":
			return "multiplayer"
		"local_model", "seed.local_model":
			return "local_model"
		"experimental", "seed.experimental":
			return "experimental"
		_:
			return ""

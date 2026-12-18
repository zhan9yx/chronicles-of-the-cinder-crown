class_name PlayControls
extends Node

## Input permission gate and frame-scoped command queue (M3 Wave 301, Seat 301A).
## Enforces:
## - Per-LaunchMode action allow-lists
## - Duplicate input sequence deduplication
## - Stale-frame / wrong-epoch rejection
## - Immediate input queue cancellation on frame switch

signal input_accepted(entry: Dictionary)
signal input_rejected(reason: String, entry: Dictionary)
signal queue_cancelled(cancelled_count: int, new_frame_id: int, new_epoch: int)

const MODE_ALLOWED_ACTIONS: Dictionary = {
	"Title": [
		"menu_navigate",
		"open_settings",
		"open_character_select",
		"start_new_game",
		"start_load_game",
		"start_multiplayer",
		"quit_app",
	],
	"Settings": [
		"menu_navigate",
		"set_quality_tier",
		"toggle_feature_flag",
		"back_to_previous",
		"exit_to_title",
	],
	"CharacterSelect": [
		"menu_navigate",
		"select_character",
		"confirm_character",
		"open_settings",
		"back_to_title",
	],
	"NewGame": [
		"move",
		"interact",
		"attack",
		"use_item",
		"open_pause",
		"open_settings",
		"enter_dungeon",
		"save_game",
		"exit_to_title",
	],
	"LoadGame": [
		"move",
		"interact",
		"attack",
		"use_item",
		"open_pause",
		"open_settings",
		"enter_dungeon",
		"save_game",
		"exit_to_title",
	],
	"Multiplayer": [
		"move",
		"interact",
		"attack",
		"use_item",
		"open_pause",
		"open_settings",
		"enter_dungeon",
		"exit_to_title",
	],
	"Pause": [
		"menu_navigate",
		"resume_game",
		"open_settings",
		"save_game",
		"exit_to_title",
	],
	"EnterDungeon": [
		"confirm_dungeon_entry",
		"cancel_dungeon_entry",
		"open_pause",
		"open_settings",
		"exit_to_title",
	],
	"ExitToTitle": [
		"menu_navigate",
		"return_to_title",
	],
}

var current_mode: String = "Title"
var bound_frame_id: int = 0
var bound_epoch: int = 1
var last_accepted_seq: int = 0
var pending_queue: Array[Dictionary] = []
var total_cancelled_count: int = 0


func bind_to_session_frame(session_frame: Node) -> void:
	if session_frame == null:
		return
	if session_frame.has_signal("frame_bound") and not session_frame.is_connected("frame_bound", _on_session_frame_bound):
		session_frame.connect("frame_bound", _on_session_frame_bound)
	if session_frame.has_signal("frame_finished") and not session_frame.is_connected("frame_finished", _on_session_frame_finished):
		session_frame.connect("frame_finished", _on_session_frame_finished)
	if session_frame.has_method("get_state_snapshot"):
		var snap: Dictionary = session_frame.call("get_state_snapshot")
		current_mode = str(snap.get("mode", "Title"))
		bound_frame_id = int(snap.get("frame_id", 0))
		bound_epoch = int(snap.get("epoch", 1))


func is_action_permitted(action_name: String, mode_override: String = "") -> bool:
	var active_mode: String = current_mode if mode_override.is_empty() else mode_override
	var allowed: Array = MODE_ALLOWED_ACTIONS.get(active_mode, [])
	return allowed.has(action_name)


func submit_input(
	action_name: String,
	input_seq: int,
	target_frame_id: int,
	target_epoch: int,
	payload: Dictionary = {}
) -> Dictionary:
	var entry: Dictionary = {
		"action": action_name,
		"input_seq": input_seq,
		"frame_id": target_frame_id,
		"epoch": target_epoch,
		"mode": current_mode,
		"payload": payload.duplicate(true),
	}

	# 1. Stale frame / epoch check
	if target_frame_id != bound_frame_id or target_epoch != bound_epoch:
		input_rejected.emit("StaleFrame", entry)
		return {"ok": false, "reason": "StaleFrame", "entry": entry}

	# 2. Duplicate / non-monotonic input sequence deduplication
	if input_seq <= 0 or input_seq <= last_accepted_seq:
		input_rejected.emit("DuplicateInput", entry)
		return {"ok": false, "reason": "DuplicateInput", "entry": entry}

	# 3. Mode-based input permission gate
	if not is_action_permitted(action_name):
		input_rejected.emit("InvalidTransition", entry)
		return {"ok": false, "reason": "InvalidTransition", "entry": entry}

	last_accepted_seq = input_seq
	pending_queue.append(entry)
	input_accepted.emit(entry)
	return {"ok": true, "entry": entry, "queued": pending_queue.size()}


## Immediately cancel all queued inputs and advance the active frame fence.
func on_frame_transition(new_frame_id: int, new_epoch: int, new_mode: String) -> int:
	var cancelled: int = cancel_pending_inputs()
	bound_frame_id = new_frame_id
	bound_epoch = new_epoch
	current_mode = new_mode
	queue_cancelled.emit(cancelled, new_frame_id, new_epoch)
	return cancelled


func cancel_pending_inputs() -> int:
	var count: int = pending_queue.size()
	pending_queue.clear()
	total_cancelled_count += count
	return count


func get_pending_count() -> int:
	return pending_queue.size()


func drain_pending_inputs() -> Array[Dictionary]:
	var drained: Array[Dictionary] = pending_queue.duplicate(true)
	pending_queue.clear()
	return drained


func _on_session_frame_bound(lease: Dictionary) -> void:
	# Cancel in-flight inputs immediately when a new frame lease is bound.
	var next_frame: int = int(lease.get("frame_id", bound_frame_id))
	var next_epoch: int = int(lease.get("epoch", bound_epoch))
	var cancelled: int = cancel_pending_inputs()
	queue_cancelled.emit(cancelled, next_frame, next_epoch)


func _on_session_frame_finished(snapshot: Dictionary) -> void:
	var next_frame: int = int(snapshot.get("frame_id", bound_frame_id))
	var next_epoch: int = int(snapshot.get("epoch", bound_epoch))
	var next_mode: String = str(snapshot.get("mode", current_mode))
	on_frame_transition(next_frame, next_epoch, next_mode)

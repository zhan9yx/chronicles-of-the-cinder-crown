class_name SceneTransition
extends Node

## Deterministic single-session scene & stage transition coordinator (Wave W318 Seat 318A).
## Guarantees:
## - Single active scene/stage at any time (never embeds a second session).
## - Monotonic transition_epoch invalidates stale callbacks after teardown.
## - Clean rollback on failed transition without corrupting live region/room state.

signal transition_started(from_zone: String, to_zone: String, epoch: int)
signal transition_completed(zone: String, stage: String, epoch: int)
signal transition_failed(reason: String, zone: String)
signal scene_released(zone: String, epoch: int)

const LIFECYCLE_STAGES: Array[String] = [
	"Title",
	"CreateOrLoad",
	"Authorize",
	"Region",
	"Character",
	"Interact",
	"Combat",
	"Settle",
	"Save",
	"Exit",
]

var current_stage: String = "Title"
var current_zone: String = "title_screen"
var current_room_id: String = ""
var transition_epoch: int = 1
var in_progress: bool = false
var history: Array[Dictionary] = []
var _zone_callbacks: Array[Dictionary] = []


func reset() -> void:
	current_stage = "Title"
	current_zone = "title_screen"
	current_room_id = ""
	transition_epoch += 1
	in_progress = false
	history.clear()
	_zone_callbacks.clear()


func register_zone_callback(tag: String, cb: Callable) -> int:
	var epoch_id: int = transition_epoch
	_zone_callbacks.append({
		"tag": tag,
		"callable": cb,
		"epoch": epoch_id,
	})
	return epoch_id


func active_callback_count() -> int:
	return _zone_callbacks.size()


func is_epoch_current(epoch_id: int) -> bool:
	return epoch_id == transition_epoch


func dispatch_zone_event(event_name: String, payload: Dictionary = {}, expected_epoch: int = -1) -> int:
	var target_epoch: int = transition_epoch if expected_epoch < 0 else expected_epoch
	if target_epoch != transition_epoch:
		return 0
	var delivered: int = 0
	for entry: Dictionary in _zone_callbacks:
		if int(entry.get("epoch", -1)) != transition_epoch:
			continue
		var cb: Variant = entry.get("callable", Callable())
		if cb is Callable and (cb as Callable).is_valid():
			(cb as Callable).call(event_name, payload)
			delivered += 1
	return delivered


func advance_stage(next_stage: String, zone_id: String = "", room_id: String = "") -> Dictionary:
	if not LIFECYCLE_STAGES.has(next_stage):
		transition_failed.emit("invalid_stage", current_zone)
		return {"ok": false, "reason": "invalid_stage", "stage": current_stage}
	if in_progress:
		transition_failed.emit("transition_already_active", current_zone)
		return {"ok": false, "reason": "transition_already_active", "stage": current_stage}

	in_progress = true
	var prev_zone: String = current_zone
	var target_zone: String = zone_id if not zone_id.is_empty() else current_zone
	transition_epoch += 1
	_zone_callbacks.clear()
	transition_started.emit(prev_zone, target_zone, transition_epoch)

	current_stage = next_stage
	current_zone = target_zone
	current_room_id = room_id
	in_progress = false
	history.append({
		"stage": current_stage,
		"zone": current_zone,
		"room_id": current_room_id,
		"epoch": transition_epoch,
	})
	transition_completed.emit(current_zone, current_stage, transition_epoch)
	return {
		"ok": true,
		"stage": current_stage,
		"zone": current_zone,
		"room_id": current_room_id,
		"epoch": transition_epoch,
	}


func transition_region_room(to_zone: String, to_room_id: String) -> Dictionary:
	if to_zone.strip_edges().is_empty():
		transition_failed.emit("empty_zone_id", current_zone)
		return {"ok": false, "reason": "empty_zone_id", "zone": current_zone}
	if in_progress:
		transition_failed.emit("transition_already_active", current_zone)
		return {"ok": false, "reason": "transition_already_active", "zone": current_zone}

	in_progress = true
	var prev_zone: String = current_zone
	transition_epoch += 1
	_zone_callbacks.clear()
	transition_started.emit(prev_zone, to_zone, transition_epoch)

	current_zone = to_zone
	current_room_id = to_room_id
	in_progress = false
	history.append({
		"stage": current_stage,
		"zone": current_zone,
		"room_id": current_room_id,
		"epoch": transition_epoch,
	})
	transition_completed.emit(current_zone, current_stage, transition_epoch)
	return {
		"ok": true,
		"zone": current_zone,
		"room_id": current_room_id,
		"epoch": transition_epoch,
	}


func teardown_active_scene() -> Dictionary:
	var released_zone: String = current_zone
	var cleared_callbacks: int = _zone_callbacks.size()
	_zone_callbacks.clear()
	transition_epoch += 1
	current_stage = "Exit"
	current_zone = "released"
	current_room_id = ""
	in_progress = false
	scene_released.emit(released_zone, transition_epoch)
	return {
		"ok": true,
		"released_zone": released_zone,
		"cleared_callbacks": cleared_callbacks,
		"remaining_callbacks": _zone_callbacks.size(),
		"epoch": transition_epoch,
	}

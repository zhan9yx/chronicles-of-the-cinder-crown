class_name CombatFeedback
extends Node

## Authoritative combat feedback dispatcher (Blueprint §3.4 310B).
##
## Guarantees:
## - SFX, camera shake, and skill trails ONLY consume published action sequence numbers.
## - Unpublished or non-positive action_seq calls fail closed with "UnpublishedActionSeq".
## - Deduplicates duplicate triggers for the same (action_seq, channel).
## - Tracks input-to-feedback latency in milliseconds for live telemetry.

var _published_actions: Dictionary = {}
var _consumed_channels: Dictionary = {}
var _feedback_log: Array[Dictionary] = []
var last_input_to_feedback_ms: int = 0
var rejected_count: int = 0

signal feedback_dispatched(event: Dictionary)
signal feedback_rejected(action_seq: int, channel: String, reason: String)


func publish_action(action_seq: int, meta: Dictionary = {}) -> bool:
	if action_seq <= 0:
		return false
	_published_actions[action_seq] = meta.duplicate(true)
	return true


func is_action_published(action_seq: int) -> bool:
	return action_seq > 0 and _published_actions.has(action_seq)


func trigger_sfx(
	action_seq: int,
	cue_id: String,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	return _dispatch(action_seq, "sfx", {"cue_id": cue_id}, input_timestamp_ms, feedback_timestamp_ms)


func trigger_shake(
	action_seq: int,
	intensity: float,
	duration_ms: int,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	return _dispatch(
		action_seq,
		"shake",
		{
			"intensity": clampf(intensity, 0.0, 2.0),
			"duration_ms": maxi(0, duration_ms),
		},
		input_timestamp_ms,
		feedback_timestamp_ms
	)


func trigger_skill_trail(
	action_seq: int,
	skill_id: String,
	origin: Vector3,
	target: Vector3,
	input_timestamp_ms: int = 0,
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	return _dispatch(
		action_seq,
		"skill_trail",
		{
			"skill_id": skill_id,
			"origin": origin,
			"target": target,
		},
		input_timestamp_ms,
		feedback_timestamp_ms
	)


func _dispatch(
	action_seq: int,
	channel: String,
	payload: Dictionary,
	input_timestamp_ms: int,
	feedback_timestamp_ms: int
) -> Dictionary:
	if not is_action_published(action_seq):
		rejected_count += 1
		feedback_rejected.emit(action_seq, channel, "UnpublishedActionSeq")
		return {
			"ok": false,
			"reason": "UnpublishedActionSeq",
			"action_seq": action_seq,
			"channel": channel,
		}

	var dedup_key: String = "%d:%s" % [action_seq, channel]
	if _consumed_channels.has(dedup_key):
		return {
			"ok": false,
			"reason": "DuplicateFeedbackForActionSeq",
			"action_seq": action_seq,
			"channel": channel,
		}

	_consumed_channels[dedup_key] = true
	var latency_ms: int = maxi(0, feedback_timestamp_ms - input_timestamp_ms) if feedback_timestamp_ms >= input_timestamp_ms else 0
	last_input_to_feedback_ms = latency_ms

	var record: Dictionary = {
		"ok": true,
		"action_seq": action_seq,
		"channel": channel,
		"payload": payload,
		"latency_ms": latency_ms,
	}
	_feedback_log.append(record)
	feedback_dispatched.emit(record)
	return record


func get_feedback_log() -> Array[Dictionary]:
	return _feedback_log.duplicate(true)


func clear_state() -> void:
	_published_actions.clear()
	_consumed_channels.clear()
	_feedback_log.clear()
	last_input_to_feedback_ms = 0
	rejected_count = 0

class_name SpatialAudioController
extends RefCounted

## Seat 214B: Spatial Audio Voice Pool Controller with Priority Voice-Stealing & AI Decoupling.
## - Manages a bounded AudioStreamPlayer3D voice pool (`max_voices`) where higher-priority
##   sounds cleanly preempt lower-priority ambient voices.
## - Applies smoothed occlusion, low-pass cutoff, reverb wet, and stereo left/right panning.
## - HARD AI DECOUPLING INVARIANT: `set_muted(true)` only silences audio playback devices
##   and NEVER alters AI `Heard` or `alert_triggered` outputs.
## - `shutdown()` stops and frees every AudioStreamPlayer3D cleanly with 0 leaked voices.

const DEFAULT_MAX_VOICES: int = 16
const DEFAULT_VOICE_DURATION_SEC: float = 1.5
const MUTED_VOLUME_DB: float = -80.0
const REFERENCE_LEVEL_DB: float = 70.0

var _parent_node: Node = null
var _portals: AcousticPortals = null
var _max_voices: int = DEFAULT_MAX_VOICES
var _muted: bool = false
var _player_listener_id: int = 1

var _voices: Array[Dictionary] = []
var _spawn_seq: int = 0
var _steal_count: int = 0
var _initialized: bool = false


func initialize(
	parent_node: Node = null,
	max_voices: int = DEFAULT_MAX_VOICES,
	portals: AcousticPortals = null
) -> void:
	if _initialized:
		shutdown()

	_parent_node = parent_node
	_max_voices = maxi(max_voices, 1)
	_portals = portals if portals != null else AcousticPortals.new()
	_voices.clear()
	_spawn_seq = 0
	_steal_count = 0

	for i: int in range(_max_voices):
		var player := AudioStreamPlayer3D.new()
		player.name = "SpatialVoice_%d" % i
		player.unit_size = 4.0
		player.max_db = 6.0
		player.volume_db = MUTED_VOLUME_DB if _muted else 0.0
		if _parent_node != null and is_instance_valid(_parent_node):
			_parent_node.add_child(player)
		_voices.append({
			"slot": i,
			"player": player,
			"active": false,
			"event_id": 0,
			"priority": 0,
			"perceived_db": -80.0,
			"spawn_seq": 0,
			"remaining_sec": 0.0,
			"lowpass_hz": AcousticPortals.OPEN_AIR_LOWPASS_HZ,
			"reverb_wet_01": 0.15,
			"occlusion_01": 0.0,
			"pan_lr": 0.0,
			"intelligibility_01": 1.0,
		})

	_initialized = true


func set_portals(portals: AcousticPortals) -> void:
	_portals = portals if portals != null else AcousticPortals.new()


func get_portals() -> AcousticPortals:
	if _portals == null:
		_portals = AcousticPortals.new()
	return _portals


func set_player_listener_id(listener_id: int) -> void:
	_player_listener_id = listener_id


func set_muted(muted: bool) -> void:
	_muted = muted
	if _muted:
		for i: int in range(_voices.size()):
			var v: Dictionary = _voices[i]
			var player: AudioStreamPlayer3D = v["player"] as AudioStreamPlayer3D
			if player != null and is_instance_valid(player):
				player.stop()
				player.volume_db = MUTED_VOLUME_DB


func is_muted() -> bool:
	return _muted


func get_max_voices() -> int:
	return _max_voices


func get_pool_size() -> int:
	return _voices.size()


func get_active_voice_count() -> int:
	var count: int = 0
	for v: Dictionary in _voices:
		if bool(v["active"]):
			count += 1
	return count


func get_steal_count() -> int:
	return _steal_count


func get_active_voices_snapshot() -> Array[Dictionary]:
	var snap: Array[Dictionary] = []
	for v: Dictionary in _voices:
		if bool(v["active"]):
			snap.append({
				"slot": int(v["slot"]),
				"event_id": int(v["event_id"]),
				"priority": int(v["priority"]),
				"perceived_db": float(v["perceived_db"]),
				"lowpass_hz": float(v["lowpass_hz"]),
				"reverb_wet_01": float(v["reverb_wet_01"]),
				"occlusion_01": float(v["occlusion_01"]),
				"pan_lr": float(v["pan_lr"]),
				"intelligibility_01": float(v["intelligibility_01"]),
			})
	return snap


## Pure acoustic evaluation for all listeners (player + AI).
## Strictly invariant to `_muted` and audio hardware state.
func evaluate_listeners(sound_event: Dictionary, listeners: Array) -> Array:
	return get_portals().propagate(sound_event, listeners)


## Dispatches a sound event:
## 1) Always evaluates pure propagation for every listener (100% mute-invariant for AI).
## 2) Allocates or priority-steals a bounded AudioStreamPlayer3D voice for audible playback
##    when unmuted.
func dispatch_sound(
	sound_event: Dictionary,
	listeners: Array,
	stream: AudioStream = null,
	duration_sec: float = DEFAULT_VOICE_DURATION_SEC,
	delta: float = 0.0
) -> Dictionary:
	var all_heard: Array = evaluate_listeners(sound_event, listeners)
	var ai_heard: Array = []
	var player_heard: Dictionary = {}

	for item in all_heard:
		var h: Dictionary = item as Dictionary
		if bool(h.get("is_ai", false)):
			ai_heard.append(h)
		elif int(h.get("listener_id", -1)) == _player_listener_id or player_heard.is_empty():
			player_heard = h

	var voice_slot: int = -1
	var voice_stolen: bool = false

	if not _muted and _initialized and not player_heard.is_empty():
		var priority: int = int(sound_event.get("priority", 0))
		var perceived_db: float = float(player_heard["perceived_db"])
		var alloc: Dictionary = _acquire_voice_slot(priority, perceived_db)
		voice_slot = int(alloc["slot"])
		voice_stolen = bool(alloc["stolen"])

		if voice_slot >= 0:
			_apply_voice_slot(
				voice_slot,
				sound_event,
				player_heard,
				stream,
				maxf(duration_sec, 0.05),
				delta
			)

	return {
		"heard": all_heard,
		"ai_heard": ai_heard,
		"player_heard": player_heard,
		"voice_slot": voice_slot,
		"voice_stolen": voice_stolen,
		"muted": _muted,
	}


func update(delta: float) -> void:
	var dt: float = maxf(delta, 0.0)
	for i: int in range(_voices.size()):
		var v: Dictionary = _voices[i]
		if not bool(v["active"]):
			continue
		var rem: float = float(v["remaining_sec"]) - dt
		v["remaining_sec"] = rem
		if rem <= 0.0:
			var player: AudioStreamPlayer3D = v["player"] as AudioStreamPlayer3D
			if player != null and is_instance_valid(player):
				player.stop()
			v["active"] = false
			v["remaining_sec"] = 0.0
		_voices[i] = v


func shutdown() -> void:
	for v: Dictionary in _voices:
		var player: AudioStreamPlayer3D = v["player"] as AudioStreamPlayer3D
		if player != null and is_instance_valid(player):
			player.stop()
			if player.get_parent() != null:
				player.get_parent().remove_child(player)
			player.free()
	_voices.clear()
	if _portals != null:
		_portals.reset_smoothing()
	_parent_node = null
	_spawn_seq = 0
	_steal_count = 0
	_initialized = false


func _acquire_voice_slot(priority: int, perceived_db: float) -> Dictionary:
	# 1) Reuse first inactive slot.
	for i: int in range(_voices.size()):
		if not bool(_voices[i]["active"]):
			return {"slot": i, "stolen": false}

	if _voices.is_empty():
		return {"slot": -1, "stolen": false}

	# 2) Priority voice-stealing: pick lowest priority, then lowest perceived_db, then oldest spawn_seq.
	var victim_idx: int = 0
	var victim_prio: int = int(_voices[0]["priority"])
	var victim_db: float = float(_voices[0]["perceived_db"])
	var victim_seq: int = int(_voices[0]["spawn_seq"])

	for i: int in range(1, _voices.size()):
		var p: int = int(_voices[i]["priority"])
		var db: float = float(_voices[i]["perceived_db"])
		var seq: int = int(_voices[i]["spawn_seq"])
		var worse: bool = false
		if p < victim_prio:
			worse = true
		elif p == victim_prio and db < victim_db - 1e-6:
			worse = true
		elif p == victim_prio and absf(db - victim_db) <= 1e-6 and seq < victim_seq:
			worse = true
		if worse:
			victim_idx = i
			victim_prio = p
			victim_db = db
			victim_seq = seq

	var can_steal: bool = (priority > victim_prio) or (priority == victim_prio and perceived_db > victim_db + 0.5)
	if not can_steal:
		return {"slot": -1, "stolen": false}

	var victim_player: AudioStreamPlayer3D = _voices[victim_idx]["player"] as AudioStreamPlayer3D
	if victim_player != null and is_instance_valid(victim_player):
		victim_player.stop()
	_steal_count += 1
	return {"slot": victim_idx, "stolen": true}


func _apply_voice_slot(
	slot_idx: int,
	sound_event: Dictionary,
	heard: Dictionary,
	stream: AudioStream,
	duration_sec: float,
	delta: float
) -> void:
	_spawn_seq += 1
	var v: Dictionary = _voices[slot_idx]
	var smoothed: Dictionary = get_portals().smooth_acoustic_params(
		slot_idx,
		float(heard["lowpass_hz"]),
		float(heard["reverb_wet_01"]),
		float(heard["occlusion_01"]),
		delta
	)

	var perceived_db: float = float(heard["perceived_db"])
	var playback_vol_db: float = clampf(perceived_db - REFERENCE_LEVEL_DB, MUTED_VOLUME_DB, 6.0)
	var apparent_pos: Vector3 = heard.get("apparent_position", Vector3.ZERO) as Vector3

	var player: AudioStreamPlayer3D = v["player"] as AudioStreamPlayer3D
	if player != null and is_instance_valid(player):
		player.position = apparent_pos
		player.volume_db = MUTED_VOLUME_DB if _muted else playback_vol_db
		player.attenuation_filter_cutoff_hz = float(smoothed["lowpass_hz"])
		if stream != null:
			player.stream = stream
			if not _muted:
				player.play()

	v["active"] = true
	v["event_id"] = int(sound_event.get("event_id", 0))
	v["priority"] = int(sound_event.get("priority", 0))
	v["perceived_db"] = perceived_db
	v["spawn_seq"] = _spawn_seq
	v["remaining_sec"] = duration_sec
	v["lowpass_hz"] = float(smoothed["lowpass_hz"])
	v["reverb_wet_01"] = float(smoothed["reverb_wet_01"])
	v["occlusion_01"] = float(smoothed["occlusion_01"])
	v["pan_lr"] = float(heard["pan_lr"])
	v["intelligibility_01"] = float(heard["intelligibility_01"])
	_voices[slot_idx] = v

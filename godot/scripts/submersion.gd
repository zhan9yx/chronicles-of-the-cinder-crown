class_name SubmersionController
extends RefCounted

## Seat 210B: Camera/Player Submersion State, Hysteresis, Underwater Audio & Breath Controller.
## - Manages ABOVE_WATER / WATERLINE / SUBMERGED transitions with 0.06m cross-surface hysteresis
##   deadband so surface wave ripples never chatter audio or breath state.
## - Drives underwater audio low-pass bus filter state, breath/oxygen timer & recovery rate,
##   and waterline meniscus blend.
## - Strictly read-only consumer of water surface height/domain: toggling optics or audio
##   never modifies water volume, ledger, or physics state.

enum SubmersionState {
	ABOVE_WATER = 0,
	WATERLINE = 1,
	SUBMERGED = 2,
}

const DEFAULT_HYSTERESIS_DEADBAND_M: float = 0.06
const DEFAULT_WATERLINE_BAND_M: float = 0.12
const DEFAULT_MAX_BREATH_SEC: float = 45.0
const DEFAULT_BREATH_DRAIN_RATE: float = 1.0
const DEFAULT_BREATH_RECOVERY_RATE: float = 6.0

const ABOVE_WATER_LOWPASS_HZ: float = 20500.0
const WATERLINE_LOWPASS_HZ: float = 4200.0
const SUBMERGED_LOWPASS_HZ: float = 650.0
const AUDIO_SMOOTH_RATE: float = 14.0

var _state: SubmersionState = SubmersionState.ABOVE_WATER
var _hysteresis_deadband_m: float = DEFAULT_HYSTERESIS_DEADBAND_M
var _waterline_band_m: float = DEFAULT_WATERLINE_BAND_M

var _max_breath_sec: float = DEFAULT_MAX_BREATH_SEC
var _breath_sec: float = DEFAULT_MAX_BREATH_SEC
var _breath_drain_rate: float = DEFAULT_BREATH_DRAIN_RATE
var _breath_recovery_rate: float = DEFAULT_BREATH_RECOVERY_RATE

var _audio_bus_name: String = "Master"
var _audio_filter_enabled: bool = true
var _audio_lowpass_active: bool = false
var _audio_cutoff_hz: float = ABOVE_WATER_LOWPASS_HZ

var _optics_enabled: bool = true
var _meniscus_blend: float = 0.0
var _signed_height_m: float = 1.0
var _transition_count: int = 0


func configure(params: Dictionary) -> void:
	if params.has("hysteresis_deadband_m"):
		_hysteresis_deadband_m = maxf(float(params["hysteresis_deadband_m"]), 0.005)
	if params.has("waterline_band_m"):
		_waterline_band_m = maxf(float(params["waterline_band_m"]), _hysteresis_deadband_m)
	if params.has("max_breath_sec"):
		_max_breath_sec = maxf(float(params["max_breath_sec"]), 1.0)
		_breath_sec = minf(_breath_sec, _max_breath_sec)
	if params.has("breath_drain_rate"):
		_breath_drain_rate = maxf(float(params["breath_drain_rate"]), 0.0)
	if params.has("breath_recovery_rate"):
		_breath_recovery_rate = maxf(float(params["breath_recovery_rate"]), 0.0)
	if params.has("audio_bus_name"):
		_audio_bus_name = str(params["audio_bus_name"])


func reset() -> void:
	_state = SubmersionState.ABOVE_WATER
	_breath_sec = _max_breath_sec
	_audio_lowpass_active = false
	_audio_cutoff_hz = ABOVE_WATER_LOWPASS_HZ
	_meniscus_blend = 0.0
	_signed_height_m = 1.0
	_transition_count = 0


func set_audio_filter_enabled(enabled: bool) -> void:
	_audio_filter_enabled = enabled
	if not _audio_filter_enabled:
		_audio_lowpass_active = false
		_audio_cutoff_hz = ABOVE_WATER_LOWPASS_HZ


func is_audio_filter_enabled() -> bool:
	return _audio_filter_enabled


func set_optics_enabled(enabled: bool) -> void:
	_optics_enabled = enabled
	if not _optics_enabled:
		_meniscus_blend = 0.0


func is_optics_enabled() -> bool:
	return _optics_enabled


func get_state() -> SubmersionState:
	return _state


func get_state_name() -> String:
	match _state:
		SubmersionState.ABOVE_WATER:
			return "ABOVE_WATER"
		SubmersionState.WATERLINE:
			return "WATERLINE"
		SubmersionState.SUBMERGED:
			return "SUBMERGED"
	return "ABOVE_WATER"


func get_hysteresis_deadband_m() -> float:
	return _hysteresis_deadband_m


func get_breath_seconds() -> float:
	return _breath_sec


func get_breath_ratio() -> float:
	return clampf(_breath_sec / maxf(_max_breath_sec, 1e-4), 0.0, 1.0)


func is_drowning() -> bool:
	return _state == SubmersionState.SUBMERGED and _breath_sec <= 1e-4


func get_meniscus_blend() -> float:
	return _meniscus_blend


func get_transition_count() -> int:
	return _transition_count


func get_audio_filter_state() -> Dictionary:
	return {
		"bus_name": _audio_bus_name,
		"filter_enabled": _audio_filter_enabled,
		"lowpass_active": _audio_lowpass_active,
		"cutoff_hz": _audio_cutoff_hz,
	}


func update(camera_y: float, water_surface_y: float, delta: float, water_domain_readonly: Dictionary = {}) -> Dictionary:
	# Strictly read-only: only reads optional surface height override if provided; never mutates water_domain_readonly.
	var effective_water_y: float = water_surface_y
	if water_domain_readonly.has("surface_height_y"):
		effective_water_y = float(water_domain_readonly["surface_height_y"])
	var has_water: bool = true
	if water_domain_readonly.has("water_depth"):
		has_water = float(water_domain_readonly["water_depth"]) > 1e-4

	var dt: float = maxf(delta, 0.0)
	_signed_height_m = (camera_y - effective_water_y) if has_water else 100.0

	var prev_state: SubmersionState = _state
	_state = _evaluate_hysteresis_state(_state, _signed_height_m)
	if _state != prev_state:
		_transition_count += 1

	# Breath / oxygen drain when submerged, recovery when above water or at waterline.
	if _state == SubmersionState.SUBMERGED:
		_breath_sec = maxf(0.0, _breath_sec - dt * _breath_drain_rate)
	else:
		_breath_sec = minf(_max_breath_sec, _breath_sec + dt * _breath_recovery_rate)

	# Underwater audio low-pass filter state.
	var target_cutoff: float = ABOVE_WATER_LOWPASS_HZ
	if _audio_filter_enabled:
		if _state == SubmersionState.SUBMERGED:
			target_cutoff = SUBMERGED_LOWPASS_HZ
			_audio_lowpass_active = true
		elif _state == SubmersionState.WATERLINE:
			target_cutoff = WATERLINE_LOWPASS_HZ
			_audio_lowpass_active = true
		else:
			target_cutoff = ABOVE_WATER_LOWPASS_HZ
			_audio_lowpass_active = false
	else:
		_audio_lowpass_active = false

	if dt <= 0.0:
		_audio_cutoff_hz = target_cutoff
	else:
		var blend: float = clampf(1.0 - exp(-AUDIO_SMOOTH_RATE * dt), 0.0, 1.0)
		_audio_cutoff_hz = lerpf(_audio_cutoff_hz, target_cutoff, blend)

	# Waterline meniscus visual blend (read-only; zeroed when optics disabled).
	if _optics_enabled and has_water:
		var band: float = maxf(_waterline_band_m, 0.01)
		_meniscus_blend = clampf(1.0 - absf(_signed_height_m) / band, 0.0, 1.0)
	else:
		_meniscus_blend = 0.0

	return {
		"state": _state,
		"state_name": get_state_name(),
		"signed_height_m": _signed_height_m,
		"breath_sec": _breath_sec,
		"breath_ratio": get_breath_ratio(),
		"drowning": is_drowning(),
		"audio_lowpass_active": _audio_lowpass_active,
		"audio_cutoff_hz": _audio_cutoff_hz,
		"meniscus_blend": _meniscus_blend,
		"transition_count": _transition_count,
	}


func apply_to_audio_bus(bus_name: String = "") -> bool:
	var target_bus: String = _audio_bus_name if bus_name.is_empty() else bus_name
	var bus_idx: int = AudioServer.get_bus_index(target_bus)
	if bus_idx < 0:
		return false

	var effect_count: int = AudioServer.get_bus_effect_count(bus_idx)
	for i: int in range(effect_count):
		var eff: AudioEffect = AudioServer.get_bus_effect(bus_idx, i)
		if eff is AudioEffectLowPassFilter:
			var lpf: AudioEffectLowPassFilter = eff as AudioEffectLowPassFilter
			lpf.cutoff_hz = _audio_cutoff_hz
			AudioServer.set_bus_effect_enabled(bus_idx, i, _audio_lowpass_active)
			return true
	return false


func _evaluate_hysteresis_state(current: SubmersionState, signed_h: float) -> SubmersionState:
	var d: float = _hysteresis_deadband_m
	var w: float = _waterline_band_m
	var enter_waterline_from_above: float = maxf(w - d, 0.0)
	var exit_waterline_to_above: float = w + d
	var enter_submerged_from_waterline: float = -(w + d)
	var exit_submerged_to_waterline: float = -maxf(w - d, 0.0)

	match current:
		SubmersionState.ABOVE_WATER:
			if signed_h < enter_submerged_from_waterline:
				return SubmersionState.SUBMERGED
			if signed_h < enter_waterline_from_above:
				return SubmersionState.WATERLINE
			return SubmersionState.ABOVE_WATER
		SubmersionState.WATERLINE:
			if signed_h > exit_waterline_to_above:
				return SubmersionState.ABOVE_WATER
			if signed_h < enter_submerged_from_waterline:
				return SubmersionState.SUBMERGED
			return SubmersionState.WATERLINE
		SubmersionState.SUBMERGED:
			if signed_h > exit_waterline_to_above:
				return SubmersionState.ABOVE_WATER
			if signed_h > exit_submerged_to_waterline:
				return SubmersionState.WATERLINE
			return SubmersionState.SUBMERGED
	return current

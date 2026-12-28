class_name SeedAudioDirector
extends Node3D

## Track B6: Spatial Audio, Acoustics & Instant Game-Juice Soundscapes Director.
##
## 100% self-contained procedural PCM AudioStreamWAV synthesis (ZERO external audio files)
## with sub-millisecond playback latency, deterministic acoustics aligned 1:1 with
## `rust/seed_core/src/acoustics.rs`, clean integration/delegation with `SpatialAudioController`
## (`godot/scripts/spatial_audio.gd`) and `AcousticPortals`, dynamic spatial ambience
## (hydro waterfall/canal rush, waterwheel wood-creak, weather wind/rain/snow/ash, night
## crickets) with indoor/gorge acoustic dampening, and strict headless / Dummy-audio
## safety with 0 orphan or RID leaks on `clear_audio()`.

const SAMPLE_RATE: int = 22050
const DEFAULT_SFX_3D_VOICES: int = 16
const DEFAULT_SFX_BURST_VOICES: int = 4
const DEFAULT_SFX_2D_VOICES: int = 8

const MUTED_VOLUME_DB: float = -80.0
const SILENCE_THRESHOLD_DB: float = -72.0
const REFERENCE_LEVEL_DB: float = 70.0

# Acoustic constants mirrored 1:1 from rust/seed_core/src/acoustics.rs
const OPEN_AIR_LOWPASS_HZ: float = 20500.0
const GORGE_LOWPASS_HZ: float = 11200.0
const INDOOR_LOWPASS_HZ: float = 1950.0
const WATERLINE_LOWPASS_HZ: float = 650.0
const UNDERWATER_LOWPASS_HZ: float = 1800.0
const MIN_LOWPASS_HZ: float = 250.0

const DEFAULT_WATERLINE_LOSS_DB: float = 18.0
const DEFAULT_FLOOR_SLAB_LOSS_DB: float = 14.0
const INDOOR_PORTAL_LOSS_DB: float = 20.0
const INDOOR_WALL_THICKNESS_M: float = 0.40
const INDOOR_WALL_LOSS_DB_PER_M: float = 48.0
const AIR_ABSORPTION_DB_PER_M: float = 0.08
const WATER_ABSORPTION_DB_PER_M: float = 0.02
const GORGE_RADIUS_M: float = 26.0
const INDOOR_LOCAL_RADIUS_M: float = 7.5
const AMBIENCE_SMOOTH_RATE: float = 10.0

# Internal AcousticPortals room & portal topology
const ROOM_OUTDOOR: int = 1
const ROOM_GORGE: int = 2
const ROOM_INDOOR: int = 3
const ROOM_UNDERWATER: int = 4

const PORTAL_OUTDOOR_GORGE: int = 101
const PORTAL_OUTDOOR_INDOOR: int = 102
const PORTAL_GORGE_INDOOR: int = 103

const BUS_SFX_NAME: String = "SeedSFX"
const BUS_AMBIENCE_NAME: String = "SeedAmbience"

const CUE_IDS: Array[String] = [
	"footstep_stone",
	"footstep_grass",
	"footstep_water",
	"jump",
	"land",
	"dodge_roll",
	"sword_swing",
	"hit_impact",
	"hit_crit",
	"guard_clang",
	"spell_water",
	"spell_fire",
	"spell_ice",
	"steam_hiss",
	"ice_shatter",
	"bucket_scoop",
	"bucket_pour",
	"sluice_gate",
	"door_open",
	"chest_open",
	"craft_anvil",
	"coin_clink",
	"quest_chime",
	"ui_click",
	"ui_error",
	"evolution_fanfare",
]

const COMBAT_SPELL_CUE_IDS: Array[String] = [
	"heavy_swing",
	"hit_crush",
	"thrust_whoosh",
	"hit_pierce",
	"bow_creak",
	"bow_release",
	"arrow_thunk",
	"crossbow_crank",
	"crossbow_snap",
	"bolt_thunk",
	"shield_raise",
	"shield_block",
	"parry_ring",
	"dagger_slash",
	"dodge_whoosh",
	"splash",
	"spell_charge",
	"spell_burst",
	"zap_crackle",
	"fire_whoomp",
	"ice_crack",
	"spell_lightning",
	"spell_arcane",
	"spell_earth",
	"spell_nature",
	"heal_chime",
	"spell_shadow",
	"spell_holy",
]

const AMBIENCE_IDS: Array[String] = [
	"amb_waterfall_canal",
	"amb_waterwheel_creak",
	"amb_wind_breeze",
	"amb_rain",
	"amb_snow_ash",
	"amb_night_crickets",
]

const UI_2D_CUES: Dictionary = {
	"ui_click": true,
	"ui_error": true,
	"quest_chime": true,
	"evolution_fanfare": true,
}

# Cue metadata: base acoustic SPL (dB at 1m), priority (1..10), duration (sec)
const CUE_SPECS: Dictionary = {
	"footstep_stone": {"level_db": 63.0, "priority": 2, "duration": 0.095},
	"footstep_grass": {"level_db": 59.0, "priority": 2, "duration": 0.115},
	"footstep_water": {"level_db": 65.0, "priority": 3, "duration": 0.175},
	"jump": {"level_db": 64.0, "priority": 4, "duration": 0.145},
	"land": {"level_db": 68.0, "priority": 4, "duration": 0.155},
	"dodge_roll": {"level_db": 66.0, "priority": 5, "duration": 0.230},
	"sword_swing": {"level_db": 71.0, "priority": 6, "duration": 0.190},
	"hit_impact": {"level_db": 75.0, "priority": 8, "duration": 0.175},
	"hit_crit": {"level_db": 80.0, "priority": 9, "duration": 0.290},
	"guard_clang": {"level_db": 77.0, "priority": 8, "duration": 0.360},
	"spell_water": {"level_db": 74.0, "priority": 7, "duration": 0.380},
	"spell_fire": {"level_db": 76.0, "priority": 7, "duration": 0.410},
	"spell_ice": {"level_db": 74.0, "priority": 7, "duration": 0.380},
	"steam_hiss": {"level_db": 72.0, "priority": 6, "duration": 0.460},
	"ice_shatter": {"level_db": 76.0, "priority": 7, "duration": 0.360},
	"bucket_scoop": {"level_db": 67.0, "priority": 5, "duration": 0.290},
	"bucket_pour": {"level_db": 69.0, "priority": 5, "duration": 0.440},
	"sluice_gate": {"level_db": 76.0, "priority": 7, "duration": 0.480},
	"door_open": {"level_db": 68.0, "priority": 5, "duration": 0.360},
	"chest_open": {"level_db": 71.0, "priority": 6, "duration": 0.460},
	"craft_anvil": {"level_db": 78.0, "priority": 7, "duration": 0.440},
	"coin_clink": {"level_db": 70.0, "priority": 6, "duration": 0.260},
	"quest_chime": {"level_db": 72.0, "priority": 9, "duration": 0.680},
	"ui_click": {"level_db": 66.0, "priority": 8, "duration": 0.045},
	"ui_error": {"level_db": 68.0, "priority": 8, "duration": 0.195},
	"evolution_fanfare": {"level_db": 75.0, "priority": 10, "duration": 0.960},
	# Wave C3 Extended Combat & 9-School Spell SFX Cues (28 cues)
	"heavy_swing": {"level_db": 74.0, "priority": 7, "duration": 0.300},
	"hit_crush": {"level_db": 79.0, "priority": 9, "duration": 0.240},
	"thrust_whoosh": {"level_db": 70.0, "priority": 6, "duration": 0.145},
	"hit_pierce": {"level_db": 76.0, "priority": 8, "duration": 0.160},
	"bow_creak": {"level_db": 63.0, "priority": 4, "duration": 0.260},
	"bow_release": {"level_db": 72.0, "priority": 6, "duration": 0.200},
	"arrow_thunk": {"level_db": 73.0, "priority": 7, "duration": 0.170},
	"crossbow_crank": {"level_db": 68.0, "priority": 5, "duration": 0.340},
	"crossbow_snap": {"level_db": 76.0, "priority": 7, "duration": 0.180},
	"bolt_thunk": {"level_db": 76.0, "priority": 8, "duration": 0.185},
	"shield_raise": {"level_db": 66.0, "priority": 5, "duration": 0.165},
	"shield_block": {"level_db": 76.0, "priority": 8, "duration": 0.230},
	"parry_ring": {"level_db": 81.0, "priority": 9, "duration": 0.440},
	"dagger_slash": {"level_db": 69.0, "priority": 6, "duration": 0.120},
	"dodge_whoosh": {"level_db": 66.0, "priority": 5, "duration": 0.200},
	"splash": {"level_db": 71.0, "priority": 6, "duration": 0.260},
	"spell_charge": {"level_db": 70.0, "priority": 6, "duration": 0.320},
	"spell_burst": {"level_db": 78.0, "priority": 8, "duration": 0.340},
	"zap_crackle": {"level_db": 75.0, "priority": 7, "duration": 0.250},
	"fire_whoomp": {"level_db": 78.0, "priority": 8, "duration": 0.360},
	"ice_crack": {"level_db": 75.0, "priority": 7, "duration": 0.260},
	"spell_lightning": {"level_db": 79.0, "priority": 8, "duration": 0.400},
	"spell_arcane": {"level_db": 75.0, "priority": 7, "duration": 0.390},
	"spell_earth": {"level_db": 77.0, "priority": 7, "duration": 0.440},
	"spell_nature": {"level_db": 73.0, "priority": 7, "duration": 0.400},
	"heal_chime": {"level_db": 74.0, "priority": 8, "duration": 0.560},
	"spell_shadow": {"level_db": 75.0, "priority": 7, "duration": 0.420},
	"spell_holy": {"level_db": 77.0, "priority": 8, "duration": 0.480},
}

var _initialized: bool = false
var _is_headless: bool = false
var _is_dummy_audio: bool = false
var _audio_driver: String = ""
var _muted: bool = false

var _master_volume_db: float = 0.0
var _sfx_volume_db: float = 0.0
var _ambience_volume_db: float = -3.0

# Bus management (strictly reversible in clear_audio)
var _sfx_bus_name: StringName = &"Master"
var _ambience_bus_name: StringName = &"Master"
var _created_bus_names: Array[String] = []
var _ambience_lpf_effect: AudioEffectLowPassFilter = null
var _ambience_reverb_effect: AudioEffectReverb = null
var _sfx_reverb_effect: AudioEffectReverb = null

# Synthesized PCM AudioStreamWAV libraries
var _sfx_streams: Dictionary = {}
var _ambience_streams: Dictionary = {}
var _synth_time_msec: float = 0.0

# Acoustics & SpatialAudioController integration
var _portals: AcousticPortals = null
var _spatial_audio: SpatialAudioController = null
var _owns_spatial_audio: bool = false
var _spatial_host: Node3D = null
var _ai_listeners: Array = []
var _indoor_portal_open_01: float = 0.12

# Voice pools
var _sfx_2d_voices: Array[Dictionary] = []
var _sfx_burst_3d_voices: Array[Dictionary] = []
var _ambience_channels: Dictionary = {}
var _burst_cursor: int = 0
var _sfx_event_seq: int = 0
var _local_steal_count: int = 0
var _rng_state: int = 0x5EEDB601

# Live listener, environment & acoustic telemetry
var _listener_pos: Vector3 = Vector3.ZERO
var _listener_forward: Vector3 = Vector3(0.0, 0.0, -1.0)
var _listener_right: Vector3 = Vector3(1.0, 0.0, 0.0)
var _listener_room_id: int = ROOM_OUTDOOR
var _listener_medium: int = AcousticPortals.MEDIUM_AIR
var _submerged: bool = false

var _current_weather: String = "clear"
var _current_hour: float = 12.0
var _hydro_pos: Vector3 = Vector3(0.0, 0.0, -12.0)
var _wheel_omega: float = 0.0
var _indoors: bool = false
var _acoustic_zone: String = "outdoor"

var _zone_lowpass_hz: float = OPEN_AIR_LOWPASS_HZ
var _zone_occlusion_01: float = 0.0
var _zone_reverb_wet_01: float = 0.14
var _indoor_dampening_db: float = 0.0
var _hydro_distance_m: float = 12.0
var _ambience_db: Dictionary = {}

# SFX playback telemetry
var _total_sfx_played: int = 0
var _last_cue_id: String = ""
var _last_cue_pos: Vector3 = Vector3.ZERO
var _last_cue_volume_db: float = MUTED_VOLUME_DB
var _last_cue_lowpass_hz: float = OPEN_AIR_LOWPASS_HZ
var _last_cue_distance_m: float = 0.0
var _last_cue_pitch: float = 1.0
var _last_play_latency_usec: int = 0
var _cue_play_counts: Dictionary = {}


func _ready() -> void:
	if not _initialized:
		initialize()


func _process(delta: float) -> void:
	if not _initialized:
		return
	step_audio(delta)


func _exit_tree() -> void:
	clear_audio()


## Explicitly initializes procedural WAV synthesis, acoustic portal graph,
## audio buses, SpatialAudioController bridge, and voice pools.
func initialize(
	sfx_3d_voices: int = DEFAULT_SFX_3D_VOICES,
	sfx_2d_voices: int = DEFAULT_SFX_2D_VOICES,
	external_spatial_audio: SpatialAudioController = null
) -> Dictionary:
	if _initialized:
		clear_audio()

	_detect_runtime_environment()
	_setup_audio_buses()
	_setup_acoustic_portals()

	var t0_usec: int = Time.get_ticks_usec()
	_synthesize_all_sfx()
	_synthesize_all_ambience()
	_synth_time_msec = float(Time.get_ticks_usec() - t0_usec) / 1000.0

	_setup_spatial_audio_bridge(maxi(sfx_3d_voices, 1), external_spatial_audio)
	_setup_sfx_pools(maxi(sfx_2d_voices, 1), DEFAULT_SFX_BURST_VOICES)
	_setup_ambience_channels()

	_initialized = true
	return {
		"ok": true,
		"cue_count": CUE_IDS.size(),
		"total_cue_count": _sfx_streams.size(),
		"combat_spell_cue_count": COMBAT_SPELL_CUE_IDS.size(),
		"ambience_bed_count": _ambience_streams.size(),
		"synth_time_msec": _synth_time_msec,
		"headless": _is_headless,
		"dummy_audio": _is_dummy_audio,
		"audio_driver": _audio_driver,
	}


## Plays any synthesized SFX cue with sub-millisecond lookup, pitch jitter,
## acoustic attenuation, and SpatialAudioController integration.
func play_sfx(
	cue_id: String,
	world_pos: Vector3 = Vector3.ZERO,
	pitch_jitter: float = 0.08
) -> Dictionary:
	if not _initialized:
		initialize()

	var t0_usec: int = Time.get_ticks_usec()
	var normalized_id: String = cue_id.strip_edges().to_lower()
	if not _sfx_streams.has(normalized_id):
		return {
			"ok": false,
			"error": "unknown_cue",
			"cue_id": cue_id,
		}

	var stream: AudioStreamWAV = _sfx_streams[normalized_id] as AudioStreamWAV
	var spec: Dictionary = CUE_SPECS.get(normalized_id, {"level_db": 70.0, "priority": 5, "duration": 0.25}) as Dictionary
	var base_level_db: float = float(spec.get("level_db", 70.0))
	var priority: int = int(spec.get("priority", 5))
	var duration_sec: float = maxf(float(spec.get("duration", 0.25)), 0.04)

	var safe_pos: Vector3 = _sanitize_vec3(world_pos, _listener_pos)
	var jitter: float = clampf(absf(pitch_jitter), 0.0, 0.5)
	var pitch_scale: float = clampf(1.0 + _next_signed_random() * jitter, 0.5, 2.0)

	var is_ui_2d: bool = UI_2D_CUES.has(normalized_id) or (
		normalized_id == "coin_clink" and safe_pos.length_squared() <= 1e-8
	)

	var voice_slot: int = -1
	var voice_stolen: bool = false
	var distance_m: float = 0.0
	var perceived_db: float = base_level_db
	var playback_vol_db: float = clampf(
		base_level_db - REFERENCE_LEVEL_DB + _sfx_volume_db + _master_volume_db,
		MUTED_VOLUME_DB,
		6.0
	)
	var lowpass_hz: float = OPEN_AIR_LOWPASS_HZ
	var occlusion_01: float = 0.0
	var reverb_wet_01: float = 0.0
	var pan_lr: float = 0.0
	var delegated_spatial: bool = false
	var ai_heard: Array = []

	_sfx_event_seq += 1

	if is_ui_2d:
		var alloc2d: Dictionary = _acquire_local_voice(_sfx_2d_voices, priority, perceived_db)
		voice_slot = int(alloc2d["slot"])
		voice_stolen = bool(alloc2d["stolen"])
		if voice_slot >= 0:
			var v2d: Dictionary = _sfx_2d_voices[voice_slot]
			var p2d: AudioStreamPlayer = v2d["player"] as AudioStreamPlayer
			if p2d != null and is_instance_valid(p2d):
				p2d.bus = _sfx_bus_name
				p2d.pitch_scale = pitch_scale
				p2d.volume_db = MUTED_VOLUME_DB if _muted else playback_vol_db
				p2d.stream = stream
				if not _muted and not _is_dummy_audio:
					p2d.play()
			v2d["active"] = not _muted
			v2d["cue_id"] = normalized_id
			v2d["priority"] = priority
			v2d["perceived_db"] = perceived_db
			v2d["spawn_seq"] = _sfx_event_seq
			v2d["remaining_sec"] = duration_sec if not _muted else 0.0
			_sfx_2d_voices[voice_slot] = v2d
	else:
		distance_m = safe_pos.distance_to(_listener_pos)
		var src_room: int = _resolve_source_room(safe_pos)
		var src_medium: int = AcousticPortals.MEDIUM_WATER if (
			_submerged and distance_m <= 2.5
		) else AcousticPortals.MEDIUM_AIR
		var sound_event: Dictionary = _build_sound_event(
			_sfx_event_seq,
			safe_pos,
			src_room,
			src_medium,
			base_level_db,
			priority
		)
		var listeners: Array = _build_listener_list()

		if _spatial_audio != null:
			delegated_spatial = true
			var dispatch_stream: AudioStream = null if _is_dummy_audio else stream
			var dispatch_res: Dictionary = _spatial_audio.dispatch_sound(
				sound_event,
				listeners,
				dispatch_stream,
				duration_sec,
				0.0
			)
			ai_heard = dispatch_res.get("ai_heard", []) as Array
			var player_heard: Dictionary = dispatch_res.get("player_heard", {}) as Dictionary
			if not player_heard.is_empty():
				perceived_db = float(player_heard.get("perceived_db", base_level_db))
				lowpass_hz = float(player_heard.get("lowpass_hz", OPEN_AIR_LOWPASS_HZ))
				occlusion_01 = float(player_heard.get("occlusion_01", 0.0))
				reverb_wet_01 = float(player_heard.get("reverb_wet_01", _zone_reverb_wet_01))
				pan_lr = float(player_heard.get("pan_lr", 0.0))
			playback_vol_db = clampf(
				perceived_db - REFERENCE_LEVEL_DB + _sfx_volume_db + _master_volume_db,
				MUTED_VOLUME_DB,
				6.0
			)
			voice_slot = int(dispatch_res.get("voice_slot", -1))
			voice_stolen = bool(dispatch_res.get("voice_stolen", false))

			if voice_slot >= 0:
				var sp3d: AudioStreamPlayer3D = _get_spatial_voice_player(voice_slot)
				if sp3d != null and is_instance_valid(sp3d):
					sp3d.bus = _sfx_bus_name
					sp3d.attenuation_model = AudioStreamPlayer3D.ATTENUATION_DISABLED
					sp3d.pitch_scale = pitch_scale
					sp3d.volume_db = MUTED_VOLUME_DB if _muted else playback_vol_db
					sp3d.attenuation_filter_cutoff_hz = lowpass_hz
					if _is_dummy_audio:
						sp3d.stream = stream
					if is_inside_tree():
						sp3d.global_position = safe_pos
					else:
						sp3d.position = safe_pos
			elif not _muted:
				# Rapid equal-priority burst fallback: cycle bounded 3D burst ring so newest SFX stays snappy.
				var burst_res: Dictionary = _play_burst_3d(
					normalized_id,
					stream,
					safe_pos,
					playback_vol_db,
					lowpass_hz,
					pitch_scale,
					priority,
					perceived_db,
					duration_sec
				)
				voice_slot = int(burst_res["slot"])
				voice_stolen = bool(burst_res["stolen"])
		else:
			var eval_list: Array = _portals.propagate(sound_event, listeners)
			if not eval_list.is_empty():
				var ph: Dictionary = eval_list[0] as Dictionary
				perceived_db = float(ph.get("perceived_db", base_level_db))
				lowpass_hz = float(ph.get("lowpass_hz", OPEN_AIR_LOWPASS_HZ))
				occlusion_01 = float(ph.get("occlusion_01", 0.0))
				reverb_wet_01 = float(ph.get("reverb_wet_01", _zone_reverb_wet_01))
				pan_lr = float(ph.get("pan_lr", 0.0))
			playback_vol_db = clampf(
				perceived_db - REFERENCE_LEVEL_DB + _sfx_volume_db + _master_volume_db,
				MUTED_VOLUME_DB,
				6.0
			)
			if not _muted:
				var burst_res2: Dictionary = _play_burst_3d(
					normalized_id,
					stream,
					safe_pos,
					playback_vol_db,
					lowpass_hz,
					pitch_scale,
					priority,
					perceived_db,
					duration_sec
				)
				voice_slot = int(burst_res2["slot"])
				voice_stolen = bool(burst_res2["stolen"])

	var latency_usec: int = maxi(Time.get_ticks_usec() - t0_usec, 0)
	_total_sfx_played += 1
	_last_cue_id = normalized_id
	_last_cue_pos = safe_pos
	_last_cue_volume_db = MUTED_VOLUME_DB if _muted else playback_vol_db
	_last_cue_lowpass_hz = lowpass_hz
	_last_cue_distance_m = distance_m
	_last_cue_pitch = pitch_scale
	_last_play_latency_usec = latency_usec
	_cue_play_counts[normalized_id] = int(_cue_play_counts.get(normalized_id, 0)) + 1

	return {
		"ok": true,
		"cue_id": normalized_id,
		"spatial": not is_ui_2d,
		"voice_slot": voice_slot,
		"voice_stolen": voice_stolen,
		"distance_m": distance_m,
		"perceived_db": perceived_db,
		"volume_db": MUTED_VOLUME_DB if _muted else playback_vol_db,
		"lowpass_hz": lowpass_hz,
		"occlusion_01": occlusion_01,
		"reverb_wet_01": reverb_wet_01,
		"pan_lr": pan_lr,
		"pitch_scale": pitch_scale,
		"latency_usec": latency_usec,
		"muted": _muted,
		"headless": _is_headless,
		"dummy_audio": _is_dummy_audio,
		"delegated_spatial": delegated_spatial,
		"ai_heard": ai_heard,
	}


## Convenience wrapper for player-local cues (plays at current listener position).
func play_local_sfx(cue_id: String, pitch_jitter: float = 0.08) -> Dictionary:
	return play_sfx(cue_id, _listener_pos, pitch_jitter)


## Updates dynamic spatial ambience beds (waterfall/canal rush, waterwheel creak,
## weather wind/rain/snow/ash, night crickets) and indoor/gorge acoustic dampening
## aligned with `rust/seed_core/src/acoustics.rs`.
func update_ambience(
	player_pos: Vector3,
	weather: String,
	hour: float,
	hydro_pos: Vector3,
	wheel_omega: float,
	indoors: bool
) -> Dictionary:
	if not _initialized:
		initialize()

	var safe_player: Vector3 = _sanitize_vec3(player_pos, Vector3.ZERO)
	var safe_hydro: Vector3 = _sanitize_vec3(hydro_pos, Vector3(0.0, 0.0, -12.0))
	var safe_hour: float = fposmod(hour if is_finite(hour) else 12.0, 24.0)
	var safe_omega: float = wheel_omega if is_finite(wheel_omega) else 0.0
	var norm_weather: String = _normalize_weather(weather)

	_listener_pos = safe_player
	_hydro_pos = safe_hydro
	_current_weather = norm_weather
	_current_hour = safe_hour
	_wheel_omega = safe_omega
	_indoors = indoors
	_hydro_distance_m = safe_player.distance_to(safe_hydro)

	# Determine active acoustic zone & room matching rust/seed_core/src/acoustics.rs
	if _submerged:
		_acoustic_zone = "underwater"
		_listener_room_id = ROOM_UNDERWATER
		_listener_medium = AcousticPortals.MEDIUM_WATER
	elif indoors:
		_acoustic_zone = "indoor"
		_listener_room_id = ROOM_INDOOR
		_listener_medium = AcousticPortals.MEDIUM_AIR
	elif _hydro_distance_m <= GORGE_RADIUS_M:
		_acoustic_zone = "gorge"
		_listener_room_id = ROOM_GORGE
		_listener_medium = AcousticPortals.MEDIUM_AIR
	else:
		_acoustic_zone = "outdoor"
		_listener_room_id = ROOM_OUTDOOR
		_listener_medium = AcousticPortals.MEDIUM_AIR

	# Update portal coordinates dynamically relative to player & hydro anchor
	_update_portal_anchors(safe_player, safe_hydro)

	var player_listener: Dictionary = _build_player_listener()

	# 1. Evaluate outdoor sky weather acoustic transfer to player room via AcousticPortals.
	# Open-sky gorge shares unobstructed sky overhead; indoor/underwater traverse portal/waterline.
	var weather_src_room: int = ROOM_GORGE if _listener_room_id == ROOM_GORGE else ROOM_OUTDOOR
	var weather_src_pos: Vector3 = safe_player
	var weather_ev: Dictionary = _build_sound_event(
		900001,
		weather_src_pos,
		weather_src_room,
		AcousticPortals.MEDIUM_AIR,
		70.0,
		1
	)
	var weather_heard_arr: Array = _portals.propagate(weather_ev, [player_listener])
	var weather_heard: Dictionary = weather_heard_arr[0] as Dictionary if not weather_heard_arr.is_empty() else {}
	var weather_transfer_db: float = clampf(float(weather_heard.get("perceived_db", 70.0)) - 70.0, -48.0, 0.0)
	var env_lowpass_hz: float = float(weather_heard.get("lowpass_hz", OPEN_AIR_LOWPASS_HZ))
	var env_occlusion_01: float = float(weather_heard.get("occlusion_01", 0.0))
	var env_reverb_wet_01: float = float(weather_heard.get("reverb_wet_01", 0.14))

	if _acoustic_zone == "gorge":
		env_lowpass_hz = minf(env_lowpass_hz, GORGE_LOWPASS_HZ)
		env_reverb_wet_01 = maxf(env_reverb_wet_01, 0.42)
	elif _acoustic_zone == "indoor":
		env_reverb_wet_01 = clampf(maxf(env_reverb_wet_01, 0.36), 0.0, 1.0)

	_zone_lowpass_hz = clampf(env_lowpass_hz, MIN_LOWPASS_HZ, OPEN_AIR_LOWPASS_HZ)
	_zone_occlusion_01 = clampf(env_occlusion_01, 0.0, 1.0)
	_zone_reverb_wet_01 = clampf(env_reverb_wet_01, 0.0, 1.0)
	_indoor_dampening_db = maxf(-weather_transfer_db, 0.0)

	# 2. Evaluate spatial hydro waterfall/canal & waterwheel propagation from hydro_pos
	var hydro_ev: Dictionary = _build_sound_event(
		900002,
		safe_hydro,
		ROOM_GORGE,
		AcousticPortals.MEDIUM_AIR,
		82.0,
		2
	)
	var hydro_heard_arr: Array = _portals.propagate(hydro_ev, [player_listener])
	var hydro_heard: Dictionary = hydro_heard_arr[0] as Dictionary if not hydro_heard_arr.is_empty() else {}
	var hydro_perceived_db: float = float(hydro_heard.get("perceived_db", 40.0))
	var hydro_lowpass_hz: float = clampf(
		float(hydro_heard.get("lowpass_hz", _zone_lowpass_hz)),
		MIN_LOWPASS_HZ,
		OPEN_AIR_LOWPASS_HZ
	)
	var gorge_resonance_db: float = 2.0 if _acoustic_zone == "gorge" else 0.0
	var hydro_flow_boost_db: float = clampf(absf(safe_omega) * 1.1, 0.0, 4.5)
	var waterfall_target_db: float = clampf(
		hydro_perceived_db - REFERENCE_LEVEL_DB - 6.0 + gorge_resonance_db + hydro_flow_boost_db + _ambience_volume_db + _master_volume_db,
		MUTED_VOLUME_DB,
		3.0
	)
	if waterfall_target_db < -58.0:
		waterfall_target_db = MUTED_VOLUME_DB

	# Waterwheel timber creak: driven by distance to hydro_pos AND live wheel_omega
	var abs_omega: float = absf(safe_omega)
	var wheel_target_db: float = MUTED_VOLUME_DB
	var wheel_pitch: float = 1.0
	if abs_omega >= 0.05:
		var omega_norm: float = clampf(abs_omega / 4.0, 0.0, 1.6)
		var wheel_spl_boost_db: float = lerpf(-16.0, 3.0, clampf(omega_norm, 0.0, 1.0)) + maxf(omega_norm - 1.0, 0.0) * 3.5
		wheel_target_db = clampf(
			hydro_perceived_db - REFERENCE_LEVEL_DB - 8.0 + wheel_spl_boost_db + _ambience_volume_db + _master_volume_db,
			MUTED_VOLUME_DB,
			2.0
		)
		if wheel_target_db < -62.0:
			wheel_target_db = MUTED_VOLUME_DB
		wheel_pitch = clampf(0.68 + omega_norm * 0.52, 0.62, 1.68)

	# 3. Compute weather & diurnal ambient targets (wind, rain, snow/ash, night crickets)
	var night_factor: float = _compute_night_factor(safe_hour)
	var day_factor: float = 1.0 - night_factor

	var wind_base_db: float = -22.0 + day_factor * 4.5
	var wind_pitch: float = 0.96 + day_factor * 0.08
	var rain_base_db: float = MUTED_VOLUME_DB
	var snow_ash_base_db: float = MUTED_VOLUME_DB
	var cricket_weather_gate: float = 1.0

	match norm_weather:
		"clear":
			wind_base_db = -21.0 + day_factor * 4.0
			wind_pitch = 0.95 + day_factor * 0.08
		"overcast":
			wind_base_db = -17.5 + day_factor * 3.0
			wind_pitch = 1.02
			cricket_weather_gate = 0.65
		"rain":
			wind_base_db = -14.5
			wind_pitch = 1.08
			rain_base_db = -10.5
			cricket_weather_gate = 0.0
		"storm":
			wind_base_db = -8.5
			wind_pitch = 1.24
			rain_base_db = -6.5
			cricket_weather_gate = 0.0
		"snow":
			wind_base_db = -13.0
			wind_pitch = 0.88
			snow_ash_base_db = -12.0
			cricket_weather_gate = 0.0
		"ash_storm":
			wind_base_db = -9.5
			wind_pitch = 0.82
			snow_ash_base_db = -8.5
			cricket_weather_gate = 0.0

	var wind_target_db: float = _compose_env_bed_db(wind_base_db, weather_transfer_db)
	var rain_target_db: float = _compose_env_bed_db(rain_base_db, weather_transfer_db)
	var snow_ash_target_db: float = _compose_env_bed_db(snow_ash_base_db, weather_transfer_db)

	var crickets_target_db: float = MUTED_VOLUME_DB
	var cricket_strength: float = night_factor * cricket_weather_gate
	if cricket_strength > 0.02:
		var cricket_base_db: float = lerpf(-34.0, -13.5, cricket_strength)
		crickets_target_db = _compose_env_bed_db(cricket_base_db, weather_transfer_db)

	# 4. Apply spatial positions, volumes, pitch, and acoustic filters to ambience beds
	_apply_ambience_3d("amb_waterfall_canal", safe_hydro, waterfall_target_db, 1.0, hydro_lowpass_hz)
	_apply_ambience_3d("amb_waterwheel_creak", safe_hydro, wheel_target_db, wheel_pitch, hydro_lowpass_hz)
	_apply_ambience_2d("amb_wind_breeze", wind_target_db, wind_pitch)
	_apply_ambience_2d("amb_rain", rain_target_db, 1.0 if norm_weather == "rain" else 1.12)
	_apply_ambience_2d("amb_snow_ash", snow_ash_target_db, 1.06 if norm_weather == "snow" else 0.86)
	_apply_ambience_2d("amb_night_crickets", crickets_target_db, 1.0)

	# 5. Apply indoor/gorge acoustic lowpass & reverb onto AudioServer buses
	_apply_acoustic_bus_effects(_zone_lowpass_hz, _zone_reverb_wet_01)

	_ambience_db = {
		"amb_waterfall_canal": MUTED_VOLUME_DB if _muted else waterfall_target_db,
		"amb_waterwheel_creak": MUTED_VOLUME_DB if _muted else wheel_target_db,
		"amb_wind_breeze": MUTED_VOLUME_DB if _muted else wind_target_db,
		"amb_rain": MUTED_VOLUME_DB if _muted else rain_target_db,
		"amb_snow_ash": MUTED_VOLUME_DB if _muted else snow_ash_target_db,
		"amb_night_crickets": MUTED_VOLUME_DB if _muted else crickets_target_db,
	}

	return {
		"ok": true,
		"zone": _acoustic_zone,
		"weather": _current_weather,
		"hour": _current_hour,
		"indoors": _indoors,
		"hydro_distance_m": _hydro_distance_m,
		"wheel_omega": _wheel_omega,
		"occlusion_01": _zone_occlusion_01,
		"lowpass_hz": _zone_lowpass_hz,
		"reverb_wet_01": _zone_reverb_wet_01,
		"indoor_dampening_db": _indoor_dampening_db,
		"night_factor": night_factor,
		"beds": _ambience_db.duplicate(),
		"active_ambience_count": _count_active_ambience(),
	}


## Deterministic frame/tick advancement for voice expiration & SpatialAudioController.
func step_audio(delta: float) -> void:
	if not _initialized:
		return
	var dt: float = maxf(delta, 0.0)
	if _spatial_audio != null:
		_spatial_audio.update(dt)
	_step_local_pool(_sfx_2d_voices, dt)
	_step_local_pool(_sfx_burst_3d_voices, dt)


## Returns full telemetry for gameplay diagnostics, HUD, and headless verification.
func get_audio_stats() -> Dictionary:
	var active_2d: int = _count_active_local(_sfx_2d_voices)
	var active_burst_3d: int = _count_active_local(_sfx_burst_3d_voices)
	var active_spatial_3d: int = _spatial_audio.get_active_voice_count() if _spatial_audio != null else 0
	var active_sfx_3d: int = active_spatial_3d + active_burst_3d
	var active_sfx: int = active_2d + active_sfx_3d
	var active_amb: int = _count_active_ambience()
	var spatial_steals: int = _spatial_audio.get_steal_count() if _spatial_audio != null else 0
	var spatial_cap: int = _spatial_audio.get_pool_size() if _spatial_audio != null else 0

	var managed_players: int = _sfx_2d_voices.size() + _sfx_burst_3d_voices.size() + _ambience_channels.size()
	if _owns_spatial_audio and _spatial_audio != null:
		managed_players += _spatial_audio.get_pool_size()

	return {
		"initialized": _initialized,
		"headless": _is_headless,
		"audio_driver": _audio_driver,
		"dummy_audio": _is_dummy_audio,
		"muted": _muted,
		"cue_count": CUE_IDS.size(),
		"total_cue_count": _sfx_streams.size(),
		"combat_spell_cue_count": COMBAT_SPELL_CUE_IDS.size(),
		"ambience_bed_count": _ambience_streams.size(),
		"active_sfx_2d_count": active_2d,
		"active_sfx_3d_count": active_sfx_3d,
		"active_sfx_count": active_sfx,
		"active_ambience_count": active_amb,
		"active_total_count": active_sfx + active_amb,
		"sfx_pool_capacity": _sfx_2d_voices.size() + _sfx_burst_3d_voices.size() + spatial_cap,
		"voice_steal_count": spatial_steals + _local_steal_count,
		"total_sfx_played": _total_sfx_played,
		"last_cue_id": _last_cue_id,
		"last_cue_pos": _last_cue_pos,
		"last_cue_volume_db": _last_cue_volume_db,
		"last_cue_lowpass_hz": _last_cue_lowpass_hz,
		"last_cue_distance_m": _last_cue_distance_m,
		"last_cue_pitch": _last_cue_pitch,
		"last_play_latency_usec": _last_play_latency_usec,
		"synth_time_msec": _synth_time_msec,
		"acoustic_zone": _acoustic_zone,
		"indoors": _indoors,
		"weather": _current_weather,
		"hour": _current_hour,
		"hydro_distance_m": _hydro_distance_m,
		"wheel_omega": _wheel_omega,
		"lowpass_hz": _zone_lowpass_hz,
		"occlusion_01": _zone_occlusion_01,
		"reverb_wet_01": _zone_reverb_wet_01,
		"indoor_dampening_db": _indoor_dampening_db,
		"ambience_db": _ambience_db.duplicate(),
		"spatial_audio_bound": _spatial_audio != null,
		"spatial_audio_owned": _owns_spatial_audio,
		"spatial_audio_active_voices": active_spatial_3d,
		"managed_player_nodes": managed_players,
		"cue_play_counts": _cue_play_counts.duplicate(),
	}


## Stops and frees every AudioStreamPlayer / AudioStreamPlayer3D node, owned
## SpatialAudioController voices, and dynamically created audio buses with 0 leaks.
func clear_audio() -> void:
	# 1. Free 2D SFX voice pool
	for v: Dictionary in _sfx_2d_voices:
		var p2d: AudioStreamPlayer = v.get("player", null) as AudioStreamPlayer
		if p2d != null and is_instance_valid(p2d):
			p2d.stop()
			p2d.bus = &"Master"
			p2d.stream = null
			if p2d.get_parent() != null:
				p2d.get_parent().remove_child(p2d)
			p2d.free()
	_sfx_2d_voices.clear()

	# 2. Free 3D burst overflow voice pool
	for v3: Dictionary in _sfx_burst_3d_voices:
		var p3d: AudioStreamPlayer3D = v3.get("player", null) as AudioStreamPlayer3D
		if p3d != null and is_instance_valid(p3d):
			p3d.stop()
			p3d.bus = &"Master"
			p3d.stream = null
			if p3d.get_parent() != null:
				p3d.get_parent().remove_child(p3d)
			p3d.free()
	_sfx_burst_3d_voices.clear()

	# 3. Free ambience players (2D and 3D)
	for bed_id: String in _ambience_channels.keys():
		var ch: Dictionary = _ambience_channels[bed_id] as Dictionary
		var node_p: Node = ch.get("player", null) as Node
		if node_p != null and is_instance_valid(node_p):
			if node_p is AudioStreamPlayer3D:
				var a3: AudioStreamPlayer3D = node_p as AudioStreamPlayer3D
				a3.stop()
				a3.bus = &"Master"
				a3.stream = null
			elif node_p is AudioStreamPlayer:
				var a2: AudioStreamPlayer = node_p as AudioStreamPlayer
				a2.stop()
				a2.bus = &"Master"
				a2.stream = null
			if node_p.get_parent() != null:
				node_p.get_parent().remove_child(node_p)
			node_p.free()
	_ambience_channels.clear()

	# 4. Shut down owned SpatialAudioController (never destroy external one)
	if _spatial_audio != null:
		if _owns_spatial_audio:
			for i: int in range(_spatial_audio.get_pool_size()):
				var sp_clean: AudioStreamPlayer3D = _get_spatial_voice_player(i)
				if sp_clean != null and is_instance_valid(sp_clean):
					sp_clean.stop()
					sp_clean.bus = &"Master"
					sp_clean.stream = null
			_spatial_audio.shutdown()
		_spatial_audio = null
	_owns_spatial_audio = false

	if _spatial_host != null and is_instance_valid(_spatial_host):
		for child: Node in _spatial_host.get_children():
			_spatial_host.remove_child(child)
			child.free()
		if _spatial_host.get_parent() != null:
			_spatial_host.get_parent().remove_child(_spatial_host)
		_spatial_host.free()
	_spatial_host = null

	# 5. Clean up any dynamically created AudioServer buses & bus effects
	_teardown_audio_buses()

	# 6. Clear synthesized stream references and state
	_sfx_streams.clear()
	_ambience_streams.clear()
	_ambience_db.clear()
	_cue_play_counts.clear()
	_ai_listeners.clear()
	if _portals != null:
		_portals.clear()
		_portals = null

	_burst_cursor = 0
	_local_steal_count = 0
	_initialized = false


## Binds an external SpatialAudioController (from spatial_audio.gd) for clean delegation.
func bind_spatial_audio(controller: SpatialAudioController) -> void:
	if not _initialized:
		initialize(DEFAULT_SFX_3D_VOICES, DEFAULT_SFX_2D_VOICES, controller)
		return

	if _spatial_audio == controller:
		return

	if _owns_spatial_audio and _spatial_audio != null:
		_spatial_audio.shutdown()
	if _spatial_host != null and is_instance_valid(_spatial_host):
		if _spatial_host.get_parent() != null:
			_spatial_host.get_parent().remove_child(_spatial_host)
		_spatial_host.free()
	_spatial_host = null

	_spatial_audio = controller
	_owns_spatial_audio = false
	if _spatial_audio != null:
		_spatial_audio.set_muted(_muted)
		var ext_portals: AcousticPortals = _spatial_audio.get_portals()
		if ext_portals != null and ext_portals._rooms.is_empty() and ext_portals._portals.is_empty() and ext_portals._walls.is_empty():
			_spatial_audio.set_portals(_portals)
		if _spatial_audio.get_pool_size() == 0:
			_spatial_host = Node3D.new()
			_spatial_host.name = "BoundSpatialAudioHost"
			add_child(_spatial_host)
			_spatial_audio.initialize(_spatial_host, DEFAULT_SFX_3D_VOICES, _spatial_audio.get_portals())


func unbind_spatial_audio() -> void:
	if not _owns_spatial_audio:
		_spatial_audio = null


func get_spatial_audio() -> SpatialAudioController:
	return _spatial_audio


func get_acoustic_portals() -> AcousticPortals:
	return _portals


func get_cue_ids() -> Array[String]:
	return CUE_IDS.duplicate()


func get_all_cue_ids() -> Array[String]:
	var all_ids: Array[String] = CUE_IDS.duplicate()
	all_ids.append_array(COMBAT_SPELL_CUE_IDS)
	return all_ids


func get_ambience_ids() -> Array[String]:
	return AMBIENCE_IDS.duplicate()


func has_cue(cue_id: String) -> bool:
	return _sfx_streams.has(cue_id.strip_edges().to_lower())


func get_cue_stream(cue_id: String) -> AudioStreamWAV:
	var key: String = cue_id.strip_edges().to_lower()
	return _sfx_streams.get(key, null) as AudioStreamWAV


func get_ambience_stream(bed_id: String) -> AudioStreamWAV:
	return _ambience_streams.get(bed_id, null) as AudioStreamWAV


func set_muted(muted: bool) -> void:
	_muted = muted
	if _spatial_audio != null:
		_spatial_audio.set_muted(muted)
	if _muted:
		for i: int in range(_sfx_2d_voices.size()):
			var v: Dictionary = _sfx_2d_voices[i]
			var p2d: AudioStreamPlayer = v["player"] as AudioStreamPlayer
			if p2d != null and is_instance_valid(p2d):
				p2d.stop()
				p2d.volume_db = MUTED_VOLUME_DB
			v["active"] = false
			v["remaining_sec"] = 0.0
			_sfx_2d_voices[i] = v
		for i: int in range(_sfx_burst_3d_voices.size()):
			var v3: Dictionary = _sfx_burst_3d_voices[i]
			var p3d: AudioStreamPlayer3D = v3["player"] as AudioStreamPlayer3D
			if p3d != null and is_instance_valid(p3d):
				p3d.stop()
				p3d.volume_db = MUTED_VOLUME_DB
			v3["active"] = false
			v3["remaining_sec"] = 0.0
			_sfx_burst_3d_voices[i] = v3
		for bed_id: String in _ambience_channels.keys():
			var ch: Dictionary = _ambience_channels[bed_id] as Dictionary
			var node_p: Node = ch["player"] as Node
			if node_p is AudioStreamPlayer3D:
				(node_p as AudioStreamPlayer3D).stop()
				(node_p as AudioStreamPlayer3D).volume_db = MUTED_VOLUME_DB
			elif node_p is AudioStreamPlayer:
				(node_p as AudioStreamPlayer).stop()
				(node_p as AudioStreamPlayer).volume_db = MUTED_VOLUME_DB
			ch["active"] = false
			ch["volume_db"] = MUTED_VOLUME_DB
			_ambience_channels[bed_id] = ch


func is_muted() -> bool:
	return _muted


func set_master_volume_db(db: float) -> void:
	_master_volume_db = clampf(db if is_finite(db) else 0.0, MUTED_VOLUME_DB, 6.0)


func set_sfx_volume_db(db: float) -> void:
	_sfx_volume_db = clampf(db if is_finite(db) else 0.0, MUTED_VOLUME_DB, 6.0)


func set_ambience_volume_db(db: float) -> void:
	_ambience_volume_db = clampf(db if is_finite(db) else -3.0, MUTED_VOLUME_DB, 6.0)


func set_listener_orientation(forward: Vector3, right: Vector3) -> void:
	if forward.length_squared() > 1e-8:
		_listener_forward = forward.normalized()
	if right.length_squared() > 1e-8:
		_listener_right = right.normalized()


func set_indoor_portal_open(open_01: float) -> void:
	_indoor_portal_open_01 = clampf(open_01 if is_finite(open_01) else 0.12, 0.0, 1.0)
	if _portals != null:
		_portals.set_portal_open(PORTAL_OUTDOOR_INDOOR, _indoor_portal_open_01)
		_portals.set_portal_open(PORTAL_GORGE_INDOOR, _indoor_portal_open_01)


func set_submerged(submerged: bool) -> void:
	_submerged = submerged


func set_ai_listeners(listeners: Array) -> void:
	_ai_listeners = listeners.duplicate(true)


# ==============================================================================
# Internal Setup & Bus Lifecycle
# ==============================================================================

func _detect_runtime_environment() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	_audio_driver = AudioServer.get_driver_name()
	_is_dummy_audio = _audio_driver.to_lower() == "dummy" or _is_headless


func _setup_audio_buses() -> void:
	_created_bus_names.clear()
	_ambience_lpf_effect = null
	_ambience_reverb_effect = null
	_sfx_reverb_effect = null
	_sfx_bus_name = &"Master"
	_ambience_bus_name = &"Master"

	# Create dedicated reversible SFX & Ambience buses for real-time indoor/gorge filtering.
	var sfx_idx: int = AudioServer.get_bus_index(BUS_SFX_NAME)
	if sfx_idx < 0:
		sfx_idx = AudioServer.bus_count
		AudioServer.add_bus(sfx_idx)
		AudioServer.set_bus_name(sfx_idx, BUS_SFX_NAME)
		AudioServer.set_bus_send(sfx_idx, &"Master")
		_created_bus_names.append(BUS_SFX_NAME)
		var sfx_rev := AudioEffectReverb.new()
		sfx_rev.room_size = 0.35
		sfx_rev.damping = 0.55
		sfx_rev.wet = 0.08
		sfx_rev.dry = 1.0
		AudioServer.add_bus_effect(sfx_idx, sfx_rev)
		_sfx_reverb_effect = sfx_rev
	_sfx_bus_name = StringName(BUS_SFX_NAME)

	var amb_idx: int = AudioServer.get_bus_index(BUS_AMBIENCE_NAME)
	if amb_idx < 0:
		amb_idx = AudioServer.bus_count
		AudioServer.add_bus(amb_idx)
		AudioServer.set_bus_name(amb_idx, BUS_AMBIENCE_NAME)
		AudioServer.set_bus_send(amb_idx, &"Master")
		_created_bus_names.append(BUS_AMBIENCE_NAME)
		var lpf := AudioEffectLowPassFilter.new()
		lpf.cutoff_hz = OPEN_AIR_LOWPASS_HZ
		lpf.resonance = 0.55
		AudioServer.add_bus_effect(amb_idx, lpf)
		_ambience_lpf_effect = lpf

		var amb_rev := AudioEffectReverb.new()
		amb_rev.room_size = 0.45
		amb_rev.damping = 0.50
		amb_rev.wet = 0.14
		amb_rev.dry = 0.92
		AudioServer.add_bus_effect(amb_idx, amb_rev)
		_ambience_reverb_effect = amb_rev
	_ambience_bus_name = StringName(BUS_AMBIENCE_NAME)


func _teardown_audio_buses() -> void:
	_ambience_lpf_effect = null
	_ambience_reverb_effect = null
	_sfx_reverb_effect = null

	for i: int in range(_created_bus_names.size() - 1, -1, -1):
		var bus_name: String = _created_bus_names[i]
		var idx: int = AudioServer.get_bus_index(bus_name)
		if idx > 0:
			var eff_count: int = AudioServer.get_bus_effect_count(idx)
			for e: int in range(eff_count - 1, -1, -1):
				AudioServer.remove_bus_effect(idx, e)
			AudioServer.remove_bus(idx)
	_created_bus_names.clear()
	_sfx_bus_name = &"Master"
	_ambience_bus_name = &"Master"


func _setup_acoustic_portals() -> void:
	_portals = AcousticPortals.new()
	_portals.floor_slab_loss_db = DEFAULT_FLOOR_SLAB_LOSS_DB
	_portals.waterline_loss_db = DEFAULT_WATERLINE_LOSS_DB

	_portals.add_room(ROOM_OUTDOOR, 0, 0.12, AcousticPortals.MEDIUM_AIR)
	_portals.add_room(ROOM_GORGE, 0, 0.42, AcousticPortals.MEDIUM_AIR)
	_portals.add_room(ROOM_INDOOR, 0, 0.36, AcousticPortals.MEDIUM_AIR)
	_portals.add_room(ROOM_UNDERWATER, -1, 0.45, AcousticPortals.MEDIUM_WATER)

	# Outdoor <-> Gorge open canyon mouth (wide open aperture, slight canyon framing)
	_portals.add_portal(PORTAL_OUTDOOR_GORGE, ROOM_OUTDOOR, ROOM_GORGE, _hydro_pos, 0.96, 8.0, 6.0)
	# Outdoor <-> Indoor doorway/window + stone wall transmission
	_portals.add_portal(PORTAL_OUTDOOR_INDOOR, ROOM_OUTDOOR, ROOM_INDOOR, Vector3.ZERO, _indoor_portal_open_01, INDOOR_PORTAL_LOSS_DB, 1.8)
	_portals.add_wall(ROOM_OUTDOOR, ROOM_INDOOR, INDOOR_WALL_THICKNESS_M, INDOOR_WALL_LOSS_DB_PER_M)
	# Gorge <-> Indoor doorway/window + stone wall transmission
	_portals.add_portal(PORTAL_GORGE_INDOOR, ROOM_GORGE, ROOM_INDOOR, Vector3.ZERO, _indoor_portal_open_01, INDOOR_PORTAL_LOSS_DB, 1.8)
	_portals.add_wall(ROOM_GORGE, ROOM_INDOOR, INDOOR_WALL_THICKNESS_M, INDOOR_WALL_LOSS_DB_PER_M)


func _setup_spatial_audio_bridge(max_voices: int, external_ctrl: SpatialAudioController) -> void:
	if external_ctrl != null:
		_spatial_audio = external_ctrl
		_owns_spatial_audio = false
		_spatial_audio.set_muted(_muted)
		return

	_spatial_host = Node3D.new()
	_spatial_host.name = "SpatialAudioHost"
	add_child(_spatial_host)

	_spatial_audio = SpatialAudioController.new()
	_spatial_audio.initialize(_spatial_host, max_voices, _portals)
	_spatial_audio.set_muted(_muted)
	_owns_spatial_audio = true

	for i: int in range(max_voices):
		var sp: AudioStreamPlayer3D = _get_spatial_voice_player(i)
		if sp != null and is_instance_valid(sp):
			sp.bus = _sfx_bus_name
			sp.attenuation_model = AudioStreamPlayer3D.ATTENUATION_DISABLED
			sp.attenuation_filter_db = -18.0
			sp.max_db = 6.0


func _setup_sfx_pools(count_2d: int, count_burst_3d: int) -> void:
	_sfx_2d_voices.clear()
	for i: int in range(count_2d):
		var p2d := AudioStreamPlayer.new()
		p2d.name = "Sfx2D_%d" % i
		p2d.bus = _sfx_bus_name
		p2d.volume_db = MUTED_VOLUME_DB if _muted else 0.0
		add_child(p2d)
		_sfx_2d_voices.append({
			"slot": i,
			"player": p2d,
			"active": false,
			"cue_id": "",
			"priority": 0,
			"perceived_db": MUTED_VOLUME_DB,
			"spawn_seq": 0,
			"remaining_sec": 0.0,
		})

	_sfx_burst_3d_voices.clear()
	for j: int in range(count_burst_3d):
		var p3d := AudioStreamPlayer3D.new()
		p3d.name = "SfxBurst3D_%d" % j
		p3d.bus = _sfx_bus_name
		p3d.attenuation_model = AudioStreamPlayer3D.ATTENUATION_DISABLED
		p3d.attenuation_filter_db = -18.0
		p3d.max_db = 6.0
		p3d.volume_db = MUTED_VOLUME_DB if _muted else 0.0
		add_child(p3d)
		_sfx_burst_3d_voices.append({
			"slot": 100 + j,
			"player": p3d,
			"active": false,
			"cue_id": "",
			"priority": 0,
			"perceived_db": MUTED_VOLUME_DB,
			"spawn_seq": 0,
			"remaining_sec": 0.0,
		})


func _setup_ambience_channels() -> void:
	_ambience_channels.clear()
	for bed_id: String in AMBIENCE_IDS:
		var stream: AudioStreamWAV = _ambience_streams.get(bed_id, null) as AudioStreamWAV
		var is_3d: bool = (bed_id == "amb_waterfall_canal" or bed_id == "amb_waterwheel_creak")
		if is_3d:
			var p3 := AudioStreamPlayer3D.new()
			p3.name = "Amb3D_" + bed_id
			p3.bus = _ambience_bus_name
			p3.attenuation_model = AudioStreamPlayer3D.ATTENUATION_DISABLED
			p3.attenuation_filter_db = -18.0
			p3.attenuation_filter_cutoff_hz = OPEN_AIR_LOWPASS_HZ
			p3.volume_db = MUTED_VOLUME_DB
			p3.stream = stream
			add_child(p3)
			_ambience_channels[bed_id] = {
				"is_3d": true,
				"player": p3,
				"active": false,
				"volume_db": MUTED_VOLUME_DB,
				"pitch_scale": 1.0,
				"lowpass_hz": OPEN_AIR_LOWPASS_HZ,
			}
		else:
			var p2 := AudioStreamPlayer.new()
			p2.name = "Amb2D_" + bed_id
			p2.bus = _ambience_bus_name
			p2.volume_db = MUTED_VOLUME_DB
			p2.stream = stream
			add_child(p2)
			_ambience_channels[bed_id] = {
				"is_3d": false,
				"player": p2,
				"active": false,
				"volume_db": MUTED_VOLUME_DB,
				"pitch_scale": 1.0,
				"lowpass_hz": OPEN_AIR_LOWPASS_HZ,
			}
		_ambience_db[bed_id] = MUTED_VOLUME_DB


# ==============================================================================
# Internal Voice Pooling, Acoustics Helpers & Ambience Modulation
# ==============================================================================

func _get_spatial_voice_player(slot_idx: int) -> AudioStreamPlayer3D:
	if _spatial_host != null and is_instance_valid(_spatial_host):
		return _spatial_host.get_node_or_null("SpatialVoice_%d" % slot_idx) as AudioStreamPlayer3D
	return null


func _acquire_local_voice(pool: Array[Dictionary], priority: int, perceived_db: float) -> Dictionary:
	for i: int in range(pool.size()):
		if not bool(pool[i]["active"]):
			return {"slot": i, "stolen": false}

	if pool.is_empty():
		return {"slot": -1, "stolen": false}

	# Pick lowest priority, then lowest perceived_db, then oldest spawn_seq (allows newest burst to win).
	var victim_idx: int = 0
	var victim_prio: int = int(pool[0]["priority"])
	var victim_db: float = float(pool[0]["perceived_db"])
	var victim_seq: int = int(pool[0]["spawn_seq"])
	for i: int in range(1, pool.size()):
		var p: int = int(pool[i]["priority"])
		var db: float = float(pool[i]["perceived_db"])
		var seq: int = int(pool[i]["spawn_seq"])
		if p < victim_prio or (p == victim_prio and db < victim_db - 1e-5) or (
			p == victim_prio and absf(db - victim_db) <= 1e-5 and seq < victim_seq
		):
			victim_idx = i
			victim_prio = p
			victim_db = db
			victim_seq = seq

	if priority < victim_prio:
		return {"slot": -1, "stolen": false}

	var victim_node: Node = pool[victim_idx].get("player", null) as Node
	if victim_node is AudioStreamPlayer:
		(victim_node as AudioStreamPlayer).stop()
	elif victim_node is AudioStreamPlayer3D:
		(victim_node as AudioStreamPlayer3D).stop()
	_local_steal_count += 1
	return {"slot": victim_idx, "stolen": true}


func _play_burst_3d(
	cue_id: String,
	stream: AudioStreamWAV,
	world_pos: Vector3,
	playback_vol_db: float,
	lowpass_hz: float,
	pitch_scale: float,
	priority: int,
	perceived_db: float,
	duration_sec: float
) -> Dictionary:
	if _sfx_burst_3d_voices.is_empty():
		return {"slot": -1, "stolen": false}

	var idx: int = -1
	var stolen: bool = false
	for i: int in range(_sfx_burst_3d_voices.size()):
		if not bool(_sfx_burst_3d_voices[i]["active"]):
			idx = i
			break

	if idx < 0:
		idx = _burst_cursor % _sfx_burst_3d_voices.size()
		_burst_cursor += 1
		stolen = true
		_local_steal_count += 1

	var v: Dictionary = _sfx_burst_3d_voices[idx]
	var p3d: AudioStreamPlayer3D = v["player"] as AudioStreamPlayer3D
	if p3d != null and is_instance_valid(p3d):
		p3d.stop()
		p3d.bus = _sfx_bus_name
		p3d.attenuation_model = AudioStreamPlayer3D.ATTENUATION_DISABLED
		p3d.pitch_scale = pitch_scale
		p3d.volume_db = MUTED_VOLUME_DB if _muted else playback_vol_db
		p3d.attenuation_filter_cutoff_hz = lowpass_hz
		if is_inside_tree():
			p3d.global_position = world_pos
		else:
			p3d.position = world_pos
		p3d.stream = stream
		if not _muted and not _is_dummy_audio:
			p3d.play()

	v["active"] = not _muted
	v["cue_id"] = cue_id
	v["priority"] = priority
	v["perceived_db"] = perceived_db
	v["spawn_seq"] = _sfx_event_seq
	v["remaining_sec"] = duration_sec if not _muted else 0.0
	_sfx_burst_3d_voices[idx] = v
	return {"slot": int(v["slot"]), "stolen": stolen}


func _step_local_pool(pool: Array[Dictionary], dt: float) -> void:
	for i: int in range(pool.size()):
		var v: Dictionary = pool[i]
		if not bool(v["active"]):
			continue
		var rem: float = float(v["remaining_sec"]) - dt
		v["remaining_sec"] = rem
		if rem <= 0.0:
			var p: Node = v.get("player", null) as Node
			if p is AudioStreamPlayer:
				(p as AudioStreamPlayer).stop()
			elif p is AudioStreamPlayer3D:
				(p as AudioStreamPlayer3D).stop()
			v["active"] = false
			v["remaining_sec"] = 0.0
		pool[i] = v


func _count_active_local(pool: Array[Dictionary]) -> int:
	var count: int = 0
	for v: Dictionary in pool:
		if bool(v["active"]):
			count += 1
	return count


func _count_active_ambience() -> int:
	var count: int = 0
	for bed_id: String in _ambience_channels.keys():
		var ch: Dictionary = _ambience_channels[bed_id] as Dictionary
		if bool(ch.get("active", false)):
			count += 1
	return count


func _resolve_source_room(source_pos: Vector3) -> int:
	if _indoors and source_pos.distance_to(_listener_pos) <= INDOOR_LOCAL_RADIUS_M:
		return ROOM_INDOOR
	if source_pos.distance_to(_hydro_pos) <= GORGE_RADIUS_M:
		return ROOM_GORGE
	return ROOM_OUTDOOR


func _build_sound_event(
	event_id: int,
	pos: Vector3,
	room_id: int,
	medium: int,
	level_db: float,
	priority: int
) -> Dictionary:
	return {
		"event_id": event_id,
		"source_id": 1000 + event_id,
		"position": pos,
		"room_id": room_id,
		"medium": medium,
		"level_db": level_db,
		"spectrum": {"low_db": level_db, "mid_db": level_db, "high_db": level_db},
		"priority": priority,
		"tick": _sfx_event_seq,
	}


func _build_player_listener() -> Dictionary:
	return {
		"listener_id": 1,
		"position": _listener_pos,
		"forward": _listener_forward,
		"right": _listener_right,
		"room_id": _listener_room_id,
		"medium": _listener_medium,
		"is_ai": false,
		"hearing_threshold_db": 5.0,
	}


func _build_listener_list() -> Array:
	var listeners: Array = [_build_player_listener()]
	for item in _ai_listeners:
		listeners.append(item)
	return listeners


func _update_portal_anchors(player_pos: Vector3, hydro_pos: Vector3) -> void:
	if _portals == null:
		return
	# Rebuild portal anchor coordinates without losing room/wall graph or smoothing state
	var mid_gorge: Vector3 = player_pos.lerp(hydro_pos, 0.5)
	for i: int in range(_portals._portals.size()):
		var p: Dictionary = _portals._portals[i]
		var pid: int = int(p.get("portal_id", 0))
		if pid == PORTAL_OUTDOOR_GORGE:
			p["position"] = mid_gorge
		elif pid == PORTAL_OUTDOOR_INDOOR or pid == PORTAL_GORGE_INDOOR:
			p["position"] = player_pos
			p["open_01"] = _indoor_portal_open_01
		_portals._portals[i] = p


func _apply_ambience_3d(
	bed_id: String,
	world_pos: Vector3,
	target_db: float,
	pitch_scale: float,
	lowpass_hz: float
) -> void:
	if not _ambience_channels.has(bed_id):
		return
	var ch: Dictionary = _ambience_channels[bed_id] as Dictionary
	var p3: AudioStreamPlayer3D = ch.get("player", null) as AudioStreamPlayer3D
	var should_play: bool = (not _muted) and (target_db > SILENCE_THRESHOLD_DB)
	var applied_db: float = target_db if should_play else MUTED_VOLUME_DB

	if p3 != null and is_instance_valid(p3):
		p3.bus = _ambience_bus_name
		p3.volume_db = applied_db
		p3.pitch_scale = clampf(pitch_scale, 0.5, 2.0)
		p3.attenuation_filter_cutoff_hz = clampf(lowpass_hz, MIN_LOWPASS_HZ, OPEN_AIR_LOWPASS_HZ)
		if is_inside_tree():
			p3.global_position = world_pos
		else:
			p3.position = world_pos
		if should_play and not _is_dummy_audio:
			if not p3.playing:
				p3.play()
		else:
			if p3.playing:
				p3.stop()

	ch["active"] = should_play
	ch["volume_db"] = applied_db
	ch["pitch_scale"] = pitch_scale
	ch["lowpass_hz"] = lowpass_hz
	_ambience_channels[bed_id] = ch


func _apply_ambience_2d(bed_id: String, target_db: float, pitch_scale: float) -> void:
	if not _ambience_channels.has(bed_id):
		return
	var ch: Dictionary = _ambience_channels[bed_id] as Dictionary
	var p2: AudioStreamPlayer = ch.get("player", null) as AudioStreamPlayer
	var should_play: bool = (not _muted) and (target_db > SILENCE_THRESHOLD_DB)
	var applied_db: float = target_db if should_play else MUTED_VOLUME_DB

	if p2 != null and is_instance_valid(p2):
		p2.bus = _ambience_bus_name
		p2.volume_db = applied_db
		p2.pitch_scale = clampf(pitch_scale, 0.5, 2.0)
		if should_play and not _is_dummy_audio:
			if not p2.playing:
				p2.play()
		else:
			if p2.playing:
				p2.stop()

	ch["active"] = should_play
	ch["volume_db"] = applied_db
	ch["pitch_scale"] = pitch_scale
	ch["lowpass_hz"] = _zone_lowpass_hz
	_ambience_channels[bed_id] = ch


func _apply_acoustic_bus_effects(lowpass_hz: float, reverb_wet_01: float) -> void:
	if _ambience_lpf_effect != null:
		_ambience_lpf_effect.cutoff_hz = clampf(lowpass_hz, MIN_LOWPASS_HZ, OPEN_AIR_LOWPASS_HZ)
	if _ambience_reverb_effect != null:
		_ambience_reverb_effect.wet = clampf(reverb_wet_01 * 0.65, 0.0, 0.65)
		_ambience_reverb_effect.room_size = 0.72 if _acoustic_zone == "gorge" else (0.48 if _acoustic_zone == "indoor" else 0.28)
	if _sfx_reverb_effect != null:
		_sfx_reverb_effect.wet = clampf(reverb_wet_01 * 0.45, 0.0, 0.45)
		_sfx_reverb_effect.room_size = 0.68 if _acoustic_zone == "gorge" else (0.44 if _acoustic_zone == "indoor" else 0.24)


func _compose_env_bed_db(base_db: float, transfer_db: float) -> float:
	if base_db <= SILENCE_THRESHOLD_DB:
		return MUTED_VOLUME_DB
	var total: float = base_db + transfer_db + _ambience_volume_db + _master_volume_db
	if total <= SILENCE_THRESHOLD_DB:
		return MUTED_VOLUME_DB
	return clampf(total, MUTED_VOLUME_DB, 3.0)


func _compute_night_factor(hour: float) -> float:
	# Full night between 20:00 and 04:30, smooth twilight ramps 18:00..20:00 and 04:30..06:30.
	if hour >= 20.0 or hour <= 4.5:
		return 1.0
	if hour > 4.5 and hour < 6.5:
		return clampf(1.0 - (hour - 4.5) / 2.0, 0.0, 1.0)
	if hour > 18.0 and hour < 20.0:
		return clampf((hour - 18.0) / 2.0, 0.0, 1.0)
	return 0.0


func _normalize_weather(weather: String) -> String:
	var w: String = weather.strip_edges().to_lower()
	match w:
		"clear", "sunny", "fair", "":
			return "clear"
		"overcast", "cloudy", "fog", "mist":
			return "overcast"
		"rain", "drizzle", "shower", "light_rain":
			return "rain"
		"storm", "thunderstorm", "downpour", "heavy_rain":
			return "storm"
		"snow", "blizzard", "sleet", "frost":
			return "snow"
		"ash_storm", "ash", "cinder_storm", "sandstorm":
			return "ash_storm"
		_:
			return "clear"


func _sanitize_vec3(v: Vector3, fallback: Vector3) -> Vector3:
	if is_finite(v.x) and is_finite(v.y) and is_finite(v.z):
		return v
	return fallback


func _next_signed_random() -> float:
	_rng_state = (_rng_state * 1664525 + 1013904223) & 0x7fffffff
	return (float(_rng_state) / 1073741823.5) - 1.0


# ==============================================================================
# Procedural PCM AudioStreamWAV Synthesis Engine (26 SFX + 6 Looping Ambience)
# ==============================================================================

func _synthesize_all_sfx() -> void:
	_sfx_streams.clear()
	_sfx_streams["footstep_stone"] = _synth_footstep_stone()
	_sfx_streams["footstep_grass"] = _synth_footstep_grass()
	_sfx_streams["footstep_water"] = _synth_footstep_water()
	_sfx_streams["jump"] = _synth_jump()
	_sfx_streams["land"] = _synth_land()
	_sfx_streams["dodge_roll"] = _synth_dodge_roll()
	_sfx_streams["sword_swing"] = _synth_sword_swing()
	_sfx_streams["hit_impact"] = _synth_hit_impact()
	_sfx_streams["hit_crit"] = _synth_hit_crit()
	_sfx_streams["guard_clang"] = _synth_guard_clang()
	_sfx_streams["spell_water"] = _synth_spell_water()
	_sfx_streams["spell_fire"] = _synth_spell_fire()
	_sfx_streams["spell_ice"] = _synth_spell_ice()
	_sfx_streams["steam_hiss"] = _synth_steam_hiss()
	_sfx_streams["ice_shatter"] = _synth_ice_shatter()
	_sfx_streams["bucket_scoop"] = _synth_bucket_scoop()
	_sfx_streams["bucket_pour"] = _synth_bucket_pour()
	_sfx_streams["sluice_gate"] = _synth_sluice_gate()
	_sfx_streams["door_open"] = _synth_door_open()
	_sfx_streams["chest_open"] = _synth_chest_open()
	_sfx_streams["craft_anvil"] = _synth_craft_anvil()
	_sfx_streams["coin_clink"] = _synth_coin_clink()
	_sfx_streams["quest_chime"] = _synth_quest_chime()
	_sfx_streams["ui_click"] = _synth_ui_click()
	_sfx_streams["ui_error"] = _synth_ui_error()
	_sfx_streams["evolution_fanfare"] = _synth_evolution_fanfare()
	# Wave C3 Extended Combat & 9-School Spell SFX Cues
	_sfx_streams["heavy_swing"] = _synth_heavy_swing()
	_sfx_streams["hit_crush"] = _synth_hit_crush()
	_sfx_streams["thrust_whoosh"] = _synth_thrust_whoosh()
	_sfx_streams["hit_pierce"] = _synth_hit_pierce()
	_sfx_streams["bow_creak"] = _synth_bow_creak()
	_sfx_streams["bow_release"] = _synth_bow_release()
	_sfx_streams["arrow_thunk"] = _synth_arrow_thunk()
	_sfx_streams["crossbow_crank"] = _synth_crossbow_crank()
	_sfx_streams["crossbow_snap"] = _synth_crossbow_snap()
	_sfx_streams["bolt_thunk"] = _synth_bolt_thunk()
	_sfx_streams["shield_raise"] = _synth_shield_raise()
	_sfx_streams["shield_block"] = _synth_shield_block()
	_sfx_streams["parry_ring"] = _synth_parry_ring()
	_sfx_streams["dagger_slash"] = _synth_dagger_slash()
	_sfx_streams["dodge_whoosh"] = _synth_dodge_whoosh()
	_sfx_streams["splash"] = _synth_splash()
	_sfx_streams["spell_charge"] = _synth_spell_charge()
	_sfx_streams["spell_burst"] = _synth_spell_burst()
	_sfx_streams["zap_crackle"] = _synth_zap_crackle()
	_sfx_streams["fire_whoomp"] = _synth_fire_whoomp()
	_sfx_streams["ice_crack"] = _synth_ice_crack()
	_sfx_streams["spell_lightning"] = _synth_spell_lightning()
	_sfx_streams["spell_arcane"] = _synth_spell_arcane()
	_sfx_streams["spell_earth"] = _synth_spell_earth()
	_sfx_streams["spell_nature"] = _synth_spell_nature()
	_sfx_streams["heal_chime"] = _synth_heal_chime()
	_sfx_streams["spell_shadow"] = _synth_spell_shadow()
	_sfx_streams["spell_holy"] = _synth_spell_holy()


func _synthesize_all_ambience() -> void:
	_ambience_streams.clear()
	_ambience_streams["amb_waterfall_canal"] = _synth_amb_waterfall_canal()
	_ambience_streams["amb_waterwheel_creak"] = _synth_amb_waterwheel_creak()
	_ambience_streams["amb_wind_breeze"] = _synth_amb_wind_breeze()
	_ambience_streams["amb_rain"] = _synth_amb_rain()
	_ambience_streams["amb_snow_ash"] = _synth_amb_snow_ash()
	_ambience_streams["amb_night_crickets"] = _synth_amb_night_crickets()


func _samples_to_wav(samples: PackedFloat32Array, target_peak: float, loop: bool = false) -> AudioStreamWAV:
	var n: int = samples.size()
	var peak: float = 0.0
	for i: int in range(n):
		var a: float = absf(samples[i])
		if a > peak:
			peak = a

	var gain: float = (target_peak / peak) if peak > 1e-6 else 1.0
	var fade_len: int = mini(int(SAMPLE_RATE * 0.0025), n / 8)

	var pcm := PackedByteArray()
	pcm.resize(n * 2)
	for i: int in range(n):
		var s: float = samples[i] * gain
		if not loop and fade_len > 0:
			if i < fade_len:
				s *= float(i) / float(fade_len)
			elif i >= n - fade_len:
				s *= float(n - 1 - i) / float(fade_len)
		var q: int = clampi(int(round(s * 32767.0)), -32768, 32767)
		pcm.encode_s16(i * 2, q)

	var wav := AudioStreamWAV.new()
	wav.format = AudioStreamWAV.FORMAT_16_BITS
	wav.mix_rate = SAMPLE_RATE
	wav.stereo = false
	wav.data = pcm
	if loop:
		wav.loop_mode = AudioStreamWAV.LOOP_FORWARD
		wav.loop_begin = 0
		wav.loop_end = n
	else:
		wav.loop_mode = AudioStreamWAV.LOOP_DISABLED
	return wav


func _crossfade_loop(raw: PackedFloat32Array, loop_samples: int, xfade_samples: int) -> PackedFloat32Array:
	var out := PackedFloat32Array()
	out.resize(loop_samples)
	var xf: int = mini(xfade_samples, loop_samples / 3)
	for i: int in range(loop_samples):
		if i < xf and (loop_samples + i) < raw.size():
			var t: float = float(i) / float(xf)
			out[i] = raw[i] * t + raw[loop_samples + i] * (1.0 - t)
		else:
			out[i] = raw[i]
	return out


func _alpha_from_hz(hz: float) -> float:
	var clamped: float = clampf(hz, 20.0, float(SAMPLE_RATE) * 0.45)
	return clampf((TAU * clamped) / (TAU * clamped + float(SAMPLE_RATE)), 0.001, 0.999)


# --- Locomotion SFX (1..6) ---

func _synth_footstep_stone() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.095)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 10111
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var phase: float = 0.0
	var lp_mid: float = 0.0
	var lp_hi: float = 0.0
	var a_mid: float = _alpha_from_hz(1900.0)
	var a_hi: float = _alpha_from_hz(680.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_mid += a_mid * (white - lp_mid)
		lp_hi += a_hi * (lp_mid - lp_hi)
		var grit: float = (lp_mid - lp_hi) * exp(-t * 58.0)
		var freq: float = lerpf(175.0, 68.0, clampf(t / 0.045, 0.0, 1.0))
		phase += TAU * freq * inv_sr
		var thud: float = sin(phase) * exp(-t * 42.0) * 0.65
		var click: float = (white - lp_mid) * exp(-t * 145.0) * 0.45
		buf[i] = tanh((thud + grit * 0.9 + click) * 1.4)
	return _samples_to_wav(buf, 0.80)


func _synth_footstep_grass() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.115)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 20233
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var phase: float = 0.0
	var lp1: float = 0.0
	var lp2: float = 0.0
	var a1: float = _alpha_from_hz(3400.0)
	var a2: float = _alpha_from_hz(1050.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += a1 * (white - lp1)
		lp2 += a2 * (lp1 - lp2)
		var brush_env: float = sin(clampf(t / 0.115, 0.0, 1.0) * PI) * exp(-t * 14.0)
		var rustle: float = (lp1 - lp2) * brush_env * 1.15
		phase += TAU * lerpf(98.0, 52.0, clampf(t / 0.06, 0.0, 1.0)) * inv_sr
		var turf: float = sin(phase) * exp(-t * 36.0) * 0.42
		buf[i] = turf + rustle
	return _samples_to_wav(buf, 0.72)


func _synth_footstep_water() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.175)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 30347
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p1: float = 0.0
	var p2: float = 0.0
	var lp1: float = 0.0
	var lp2: float = 0.0
	var a1: float = _alpha_from_hz(4200.0)
	var a2: float = _alpha_from_hz(1300.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += a1 * (white - lp1)
		lp2 += a2 * (lp1 - lp2)
		var splash_env: float = (1.0 - exp(-t * 120.0)) * exp(-t * 19.0)
		var spray: float = (lp1 - lp2) * splash_env * (0.75 + 0.35 * sin(t * 95.0))
		p1 += TAU * lerpf(150.0, 390.0, clampf(t / 0.08, 0.0, 1.0)) * inv_sr
		var plop: float = sin(p1) * exp(-t * 32.0) * 0.55
		var drop_t: float = maxf(t - 0.048, 0.0)
		p2 += TAU * lerpf(420.0, 860.0, clampf(drop_t / 0.055, 0.0, 1.0)) * inv_sr
		var drop: float = (sin(p2) * exp(-drop_t * 48.0) * 0.35) if t >= 0.048 else 0.0
		buf[i] = plop + drop + spray
	return _samples_to_wav(buf, 0.80)


func _synth_jump() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.145)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 40459
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var phase: float = 0.0
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(2200.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.145, 0.0, 1.0)
		var freq: float = lerpf(155.0, 460.0, u * u)
		phase += TAU * freq * inv_sr
		var body: float = (sin(phase) * 0.72 + sin(phase * 2.0) * 0.20) * (1.0 - exp(-t * 95.0)) * exp(-t * 17.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var air: float = (white - lp) * sin(u * PI) * 0.28
		buf[i] = body + air
	return _samples_to_wav(buf, 0.78)


func _synth_land() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.155)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 50581
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var phase: float = 0.0
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(950.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var freq: float = lerpf(135.0, 42.0, clampf(t / 0.09, 0.0, 1.0))
		phase += TAU * freq * inv_sr
		var thump: float = sin(phase) * exp(-t * 24.0) * 0.95
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var grit: float = lp * exp(-t * 32.0) * 0.55
		buf[i] = tanh((thump + grit) * 1.45)
	return _samples_to_wav(buf, 0.86)


func _synth_dodge_roll() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.230)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 60689
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	var phase: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.230, 0.0, 1.0)
		var arch: float = sin(u * PI)
		var hi_hz: float = 480.0 + 1650.0 * arch
		var lo_hz: float = 180.0 + 420.0 * arch
		var a1: float = _alpha_from_hz(hi_hz)
		var a2: float = _alpha_from_hz(lo_hz)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += a1 * (white - lp1)
		lp2 += a2 * (lp1 - lp2)
		var whoosh: float = (lp1 - lp2) * arch * 1.25
		var tuck_t: float = maxf(t - 0.075, 0.0)
		phase += TAU * lerpf(115.0, 58.0, clampf(tuck_t / 0.08, 0.0, 1.0)) * inv_sr
		var tuck: float = (sin(phase) * exp(-tuck_t * 34.0) * 0.40) if t >= 0.075 else 0.0
		buf[i] = whoosh + tuck
	return _samples_to_wav(buf, 0.82)


# --- Combat SFX (7..10) ---

func _synth_sword_swing() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.190)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 70793
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	var phase: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.190, 0.0, 1.0)
		var env: float = pow(sin(u * PI), 1.35)
		var hi_hz: float = lerpf(2600.0, 520.0, u)
		var lo_hz: float = lerpf(900.0, 220.0, u)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += _alpha_from_hz(hi_hz) * (white - lp1)
		lp2 += _alpha_from_hz(lo_hz) * (lp1 - lp2)
		var cut_air: float = (lp1 - lp2) * env * 1.4
		phase += TAU * lerpf(1550.0, 620.0, u) * inv_sr
		var blade_sing: float = sin(phase) * env * 0.22
		buf[i] = tanh((cut_air + blade_sing) * 1.25)
	return _samples_to_wav(buf, 0.84)


func _synth_hit_impact() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.175)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 80897
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var phase: float = 0.0
	var lp1: float = 0.0
	var lp2: float = 0.0
	var a1: float = _alpha_from_hz(2800.0)
	var a2: float = _alpha_from_hz(420.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var freq: float = lerpf(185.0, 44.0, clampf(t / 0.075, 0.0, 1.0))
		phase += TAU * freq * inv_sr
		var punch: float = sin(phase) * exp(-t * 25.0) * 1.05
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += a1 * (white - lp1)
		lp2 += a2 * (lp1 - lp2)
		var crunch: float = (lp1 - lp2) * exp(-t * 44.0) * 0.95
		var snap: float = (white - lp1) * exp(-t * 160.0) * 0.55
		buf[i] = tanh((punch + crunch + snap) * 1.75)
	return _samples_to_wav(buf, 0.92)


func _synth_hit_crit() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.290)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 90911
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var sub_p: float = 0.0
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(3600.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		sub_p += TAU * lerpf(210.0, 42.0, clampf(t / 0.085, 0.0, 1.0)) * inv_sr
		var punch: float = sin(sub_p) * exp(-t * 18.0) * 1.15
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var crack: float = lp * exp(-t * 36.0) * 0.85
		var sting_env: float = (1.0 - exp(-t * 220.0)) * exp(-t * 11.0)
		var sting: float = (
			sin(TAU * 987.77 * t) * 0.45 +
			sin(TAU * 1479.98 * t) * 0.35 +
			sin(TAU * 1975.53 * t) * 0.24 +
			sin(TAU * 2959.96 * t) * 0.14
		) * sting_env * 0.65
		buf[i] = tanh((punch + crack + sting) * 1.6)
	return _samples_to_wav(buf, 0.94)


func _synth_guard_clang() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.360)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 110113
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var ratios: Array[float] = [1.0, 1.47, 2.09, 2.84, 3.71, 4.92]
	var amps: Array[float] = [0.52, 0.44, 0.36, 0.28, 0.20, 0.12]
	var decays: Array[float] = [9.5, 11.5, 14.0, 17.5, 22.0, 28.0]
	var base_hz: float = 620.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var strike: float = white * exp(-t * 115.0) * 0.72
		var ring: float = 0.0
		for k: int in range(ratios.size()):
			var f: float = base_hz * ratios[k]
			ring += sin(TAU * f * t + sin(TAU * (f * 0.013) * t) * 0.25) * amps[k] * exp(-t * decays[k])
		buf[i] = tanh((strike + ring) * 1.35)
	return _samples_to_wav(buf, 0.90)


# --- Elemental Magic & Chemistry SFX (11..15) ---

func _synth_spell_water() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.380)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 120221
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	var b1: float = 0.0
	var b2: float = 0.0
	var b3: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.380, 0.0, 1.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var sweep: float = 650.0 + 1350.0 * sin(u * PI)
		lp1 += _alpha_from_hz(sweep + 900.0) * (white - lp1)
		lp2 += _alpha_from_hz(sweep * 0.45) * (lp1 - lp2)
		var surge: float = (lp1 - lp2) * (1.0 - exp(-t * 35.0)) * exp(-t * 5.2) * 1.25

		b1 += TAU * lerpf(280.0, 760.0, clampf(t / 0.14, 0.0, 1.0)) * inv_sr
		var drop1: float = sin(b1) * exp(-t * 22.0) * 0.35
		var t2: float = maxf(t - 0.085, 0.0)
		b2 += TAU * lerpf(420.0, 1080.0, clampf(t2 / 0.12, 0.0, 1.0)) * inv_sr
		var drop2: float = (sin(b2) * exp(-t2 * 24.0) * 0.30) if t >= 0.085 else 0.0
		var t3: float = maxf(t - 0.165, 0.0)
		b3 += TAU * lerpf(560.0, 1340.0, clampf(t3 / 0.11, 0.0, 1.0)) * inv_sr
		var drop3: float = (sin(b3) * exp(-t3 * 26.0) * 0.25) if t >= 0.165 else 0.0
		buf[i] = surge + drop1 + drop2 + drop3
	return _samples_to_wav(buf, 0.85)


func _synth_spell_fire() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.410)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 130331
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp_roar: float = 0.0
	var lp_flame: float = 0.0
	var phase: float = 0.0
	var a_roar: float = _alpha_from_hz(320.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.410, 0.0, 1.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_roar += a_roar * (white - lp_roar)
		var flame_hz: float = 420.0 + 1900.0 * sin(clampf(u * 1.25, 0.0, 1.0) * PI)
		lp_flame += _alpha_from_hz(flame_hz) * (white - lp_flame)
		var env: float = (1.0 - exp(-t * 65.0)) * exp(-t * 5.8)
		phase += TAU * lerpf(110.0, 52.0, u) * inv_sr
		var ignition: float = sin(phase) * exp(-t * 16.0) * 0.65
		var crackle: float = (white if absf(white) > 0.94 else 0.0) * exp(-t * 7.5) * 0.65
		buf[i] = tanh((ignition + lp_roar * env * 1.7 + (lp_flame - lp_roar) * env * 1.15 + crackle) * 1.35)
	return _samples_to_wav(buf, 0.88)


func _synth_spell_ice() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.380)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 140443
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(2600.0)
	var notes: Array[float] = [1567.98, 2093.0, 2637.02, 3135.96, 4186.01]
	var offsets: Array[float] = [0.0, 0.025, 0.055, 0.090, 0.130]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var frost_wind: float = (white - lp) * (1.0 - exp(-t * 40.0)) * exp(-t * 7.5) * 0.45
		var chime: float = 0.0
		for k: int in range(notes.size()):
			var dt: float = t - offsets[k]
			if dt >= 0.0:
				chime += sin(TAU * notes[k] * dt) * exp(-dt * (12.0 + float(k) * 2.2)) * (0.34 - float(k) * 0.04)
		buf[i] = frost_wind + chime
	return _samples_to_wav(buf, 0.82)


func _synth_steam_hiss() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.460)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 150551
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp_cut: float = 0.0
	var lp_low: float = 0.0
	var a_cut: float = _alpha_from_hz(1950.0)
	var a_low: float = _alpha_from_hz(380.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_cut += a_cut * (white - lp_cut)
		lp_low += a_low * (white - lp_low)
		var surge: float = (1.0 - exp(-t * 85.0)) * exp(-t * 4.4)
		var mod: float = 0.82 + 0.18 * sin(TAU * 17.0 * t)
		var hiss: float = (white - lp_cut) * surge * mod * 1.15
		var boil: float = lp_low * surge * 0.30
		buf[i] = hiss + boil
	return _samples_to_wav(buf, 0.80)


func _synth_ice_shatter() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.360)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 160663
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var shard_times: Array[float] = [0.000, 0.012, 0.028, 0.045, 0.068, 0.095, 0.125, 0.162, 0.205]
	var shard_freqs: Array[float] = [2420.0, 3810.0, 2970.0, 4680.0, 3340.0, 5240.0, 2760.0, 4190.0, 5780.0]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var snap: float = white * exp(-t * 95.0) * 0.90
		var shards: float = 0.0
		for k: int in range(shard_times.size()):
			var dt: float = t - shard_times[k]
			if dt >= 0.0 and dt < 0.14:
				var f: float = shard_freqs[k]
				shards += (sin(TAU * f * dt) + 0.45 * sin(TAU * f * 1.38 * dt)) * exp(-dt * 34.0) * 0.24
		buf[i] = tanh((snap + shards) * 1.3)
	return _samples_to_wav(buf, 0.88)


# --- Hydro-Mill & Bucket SFX (16..18) ---

func _synth_bucket_scoop() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.290)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 170773
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p_wood: float = 0.0
	var p_gurgle: float = 0.0
	var lp1: float = 0.0
	var lp2: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.290, 0.0, 1.0)
		p_wood += TAU * lerpf(210.0, 118.0, clampf(t / 0.065, 0.0, 1.0)) * inv_sr
		var rim: float = sin(p_wood) * exp(-t * 38.0) * 0.60
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var cut_hi: float = lerpf(420.0, 1550.0, u)
		lp1 += _alpha_from_hz(cut_hi) * (white - lp1)
		lp2 += _alpha_from_hz(cut_hi * 0.35) * (lp1 - lp2)
		var slosh: float = (lp1 - lp2) * sin(u * PI) * 1.20
		p_gurgle += TAU * (260.0 + 320.0 * u + 45.0 * sin(TAU * 19.0 * t)) * inv_sr
		var gurgle: float = sin(p_gurgle) * sin(u * PI) * 0.32
		buf[i] = rim + slosh + gurgle
	return _samples_to_wav(buf, 0.82)


func _synth_bucket_pour() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.440)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 180881
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	var a1: float = _alpha_from_hz(3200.0)
	var a2: float = _alpha_from_hz(680.0)
	var p_bub: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.440, 0.0, 1.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += a1 * (white - lp1)
		lp2 += a2 * (lp1 - lp2)
		var env: float = (1.0 - exp(-t * 32.0)) * (1.0 - smoothstep(0.75, 1.0, u))
		var stream_s: float = (lp1 - lp2) * env * (0.85 + 0.20 * sin(TAU * 13.0 * t))
		var bub_pulse: float = pow(maxf(sin(TAU * 11.5 * t), 0.0), 4.0)
		var bub_hz: float = lerpf(340.0, 920.0, u) + 180.0 * bub_pulse
		p_bub += TAU * bub_hz * inv_sr
		var bubbles: float = sin(p_bub) * bub_pulse * env * 0.36
		buf[i] = stream_s + bubbles
	return _samples_to_wav(buf, 0.82)


func _synth_sluice_gate() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.480)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 190997
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p_groan: float = 0.0
	var lp_water: float = 0.0
	var a_water: float = _alpha_from_hz(1400.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.480, 0.0, 1.0)
		var stick_slip: float = 0.55 + 0.45 * sin(TAU * 14.0 * t)
		var freq: float = lerpf(82.0, 58.0, u) + 8.0 * sin(TAU * 7.0 * t)
		p_groan += TAU * freq * inv_sr
		var wood_saw: float = (sin(p_groan) + 0.50 * sin(p_groan * 2.0) + 0.30 * sin(p_groan * 3.0)) * stick_slip * sin(u * PI) * 0.55
		# Ratchet iron clunks at t=0.04, 0.19, 0.34
		var clunk: float = 0.0
		for ct: float in [0.04, 0.19, 0.34]:
			var dt: float = t - ct
			if dt >= 0.0 and dt < 0.07:
				clunk += (sin(TAU * 310.0 * dt) + 0.6 * sin(TAU * 527.0 * dt)) * exp(-dt * 42.0) * 0.52
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_water += a_water * (white - lp_water)
		var rush: float = lp_water * smoothstep(0.15, 0.65, u) * exp(-maxf(t - 0.25, 0.0) * 4.5) * 0.68
		buf[i] = tanh((wood_saw + clunk + rush) * 1.25)
	return _samples_to_wav(buf, 0.86)


# --- World Interaction, Economy & UI SFX (19..26) ---

func _synth_door_open() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.360)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 210119
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p_creak: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var latch: float = (sin(TAU * 1240.0 * t) * 0.5 + white * 0.4) * exp(-t * 95.0)
		var ct: float = maxf(t - 0.04, 0.0)
		var cu: float = clampf(ct / 0.28, 0.0, 1.0)
		var creak_hz: float = 215.0 + 105.0 * sin(cu * PI) + 18.0 * sin(TAU * 28.0 * ct)
		p_creak += TAU * creak_hz * inv_sr
		var creak_env: float = sin(cu * PI) * (0.6 + 0.4 * sin(TAU * 18.0 * ct)) if t >= 0.04 and t <= 0.32 else 0.0
		var creak: float = (sin(p_creak) * 0.55 + sin(p_creak * 2.02) * 0.30 + sin(p_creak * 3.05) * 0.16) * creak_env * 0.68
		var settle_t: float = maxf(t - 0.27, 0.0)
		var settle: float = (sin(TAU * 92.0 * settle_t) * exp(-settle_t * 36.0) * 0.32) if t >= 0.27 else 0.0
		buf[i] = latch + creak + settle
	return _samples_to_wav(buf, 0.80)


func _synth_chest_open() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.460)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p_lid: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var clasp: float = (sin(TAU * 1480.0 * t) + 0.55 * sin(TAU * 2310.0 * t)) * exp(-t * 78.0) * 0.58
		var lid_t: float = maxf(t - 0.045, 0.0)
		var lid_u: float = clampf(lid_t / 0.18, 0.0, 1.0)
		p_lid += TAU * lerpf(190.0, 310.0, lid_u) * inv_sr
		var lid: float = (sin(p_lid) + 0.35 * sin(p_lid * 2.0)) * sin(lid_u * PI) * 0.38 if (t >= 0.045 and t <= 0.225) else 0.0
		var st: float = maxf(t - 0.14, 0.0)
		var shimmer: float = 0.0
		if t >= 0.14:
			var s_env: float = (1.0 - exp(-st * 28.0)) * exp(-st * 6.5)
			shimmer = (
				sin(TAU * 523.25 * st) * 0.42 +
				sin(TAU * 659.25 * st) * 0.36 +
				sin(TAU * 783.99 * st) * 0.32 +
				sin(TAU * 1046.50 * st) * 0.20
			) * s_env * 0.65
		buf[i] = clasp + lid + shimmer
	return _samples_to_wav(buf, 0.84)


func _synth_craft_anvil() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.440)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 220229
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var freqs: Array[float] = [523.0, 1086.0, 1692.0, 2410.0, 3240.0]
	var amps: Array[float] = [0.46, 0.42, 0.34, 0.24, 0.15]
	var decays: Array[float] = [5.8, 7.2, 9.5, 13.0, 17.5]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var hammer: float = white * exp(-t * 140.0) * 0.85
		var ring: float = 0.0
		for k: int in range(freqs.size()):
			ring += sin(TAU * freqs[k] * t) * amps[k] * exp(-t * decays[k])
		buf[i] = tanh((hammer + ring) * 1.3)
	return _samples_to_wav(buf, 0.90)


func _synth_coin_clink() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.260)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var hits: Array[float] = [0.0, 0.068]
	var weights: Array[float] = [1.0, 0.62]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var s: float = 0.0
		for h: int in range(hits.size()):
			var dt: float = t - hits[h]
			if dt >= 0.0:
				var w: float = weights[h]
				s += (
					sin(TAU * 2637.0 * dt) * 0.48 +
					sin(TAU * 3951.0 * dt) * 0.36 +
					sin(TAU * 5390.0 * dt) * 0.22 +
					sin(TAU * 6820.0 * dt) * 0.12
				) * exp(-dt * 21.0) * w
		buf[i] = s
	return _samples_to_wav(buf, 0.80)


func _synth_quest_chime() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.680)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var notes: Array[float] = [587.33, 739.99, 880.0, 1174.66]
	var starts: Array[float] = [0.0, 0.095, 0.190, 0.290]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var s: float = 0.0
		for k: int in range(notes.size()):
			var dt: float = t - starts[k]
			if dt >= 0.0:
				var f: float = notes[k]
				var env: float = (1.0 - exp(-dt * 90.0)) * exp(-dt * 5.2)
				s += (sin(TAU * f * dt) * 0.65 + sin(TAU * f * 2.0 * dt) * 0.24 + sin(TAU * f * 3.0 * dt) * 0.08) * env
		buf[i] = s
	return _samples_to_wav(buf, 0.84)


func _synth_ui_click() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.045)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var phase: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.045, 0.0, 1.0)
		phase += TAU * lerpf(880.0, 1420.0, u) * inv_sr
		var tick: float = (sin(phase) * 0.72 + sin(phase * 2.0) * 0.25) * exp(-t * 92.0)
		buf[i] = tick
	return _samples_to_wav(buf, 0.74)


func _synth_ui_error() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.195)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var s: float = 0.0
		if t < 0.085:
			var env1: float = (1.0 - exp(-t * 120.0)) * exp(-t * 24.0)
			s += (sin(TAU * 245.0 * t) * 0.7 + sin(TAU * 490.0 * t) * 0.22) * env1
		if t >= 0.085:
			var dt: float = t - 0.085
			var env2: float = (1.0 - exp(-dt * 120.0)) * exp(-dt * 20.0)
			s += (sin(TAU * 185.0 * dt) * 0.75 + sin(TAU * 370.0 * dt) * 0.24) * env2
		buf[i] = s
	return _samples_to_wav(buf, 0.78)


func _synth_evolution_fanfare() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.960)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	# 3-step heroic progression: C4+G4 -> E4+B4 -> C5+E5+G5+C6
	var chord_freqs: Array[float] = [
		261.63, 392.00,
		329.63, 493.88,
		523.25, 659.25, 783.99, 1046.50,
	]
	var chord_starts: Array[float] = [
		0.00, 0.00,
		0.19, 0.19,
		0.38, 0.40, 0.42, 0.45,
	]
	var chord_decays: Array[float] = [
		5.2, 5.2,
		5.0, 5.0,
		2.8, 3.0, 3.2, 3.6,
	]
	var chord_amps: Array[float] = [
		0.42, 0.36,
		0.44, 0.38,
		0.52, 0.42, 0.38, 0.30,
	]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var s: float = 0.0
		for k: int in range(chord_freqs.size()):
			var dt: float = t - chord_starts[k]
			if dt >= 0.0:
				var f: float = chord_freqs[k]
				var env: float = (1.0 - exp(-dt * 42.0)) * exp(-dt * chord_decays[k])
				var brass: float = sin(TAU * f * dt) * 0.62 + sin(TAU * f * 2.0 * dt) * 0.26 + sin(TAU * f * 3.0 * dt) * 0.12
				s += brass * env * chord_amps[k]
		buf[i] = tanh(s * 1.15)
	return _samples_to_wav(buf, 0.88)


# --- Seamless Looping Spatial Ambience Beds (6 beds) ---

func _synth_amb_waterfall_canal() -> AudioStreamWAV:
	var loop_n: int = int(SAMPLE_RATE * 1.25)
	var xfade_n: int = int(SAMPLE_RATE * 0.16)
	var total_n: int = loop_n + xfade_n
	var raw := PackedFloat32Array()
	raw.resize(total_n)
	var seed_v: int = 310111
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp_rumble: float = 0.0
	var lp_mid: float = 0.0
	var lp_hi: float = 0.0
	var a_rumble: float = _alpha_from_hz(260.0)
	var a_mid: float = _alpha_from_hz(1150.0)
	var a_hi: float = _alpha_from_hz(3400.0)
	for i: int in range(total_n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_rumble += a_rumble * (white - lp_rumble)
		lp_mid += a_mid * (white - lp_mid)
		lp_hi += a_hi * (white - lp_hi)
		var swell: float = 0.88 + 0.12 * sin(TAU * 1.6 * t)
		var torrent: float = (lp_rumble * 1.65 + (lp_mid - lp_rumble) * 1.10 + (lp_hi - lp_mid) * 0.62) * swell
		raw[i] = torrent
	return _samples_to_wav(_crossfade_loop(raw, loop_n, xfade_n), 0.72, true)


func _synth_amb_waterwheel_creak() -> AudioStreamWAV:
	var loop_n: int = int(SAMPLE_RATE * 1.40)
	var xfade_n: int = int(SAMPLE_RATE * 0.16)
	var total_n: int = loop_n + xfade_n
	var raw := PackedFloat32Array()
	raw.resize(total_n)
	var seed_v: int = 320221
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp_splash: float = 0.0
	var a_splash: float = _alpha_from_hz(1200.0)
	var p_axle: float = 0.0
	var cycle_hz: float = 2.0 / 1.40
	for i: int in range(total_n):
		var t: float = float(i) * inv_sr
		var wheel_wave: float = 0.5 + 0.5 * sin(TAU * cycle_hz * t)
		var creak_gate: float = pow(wheel_wave, 3.0)
		var axle_hz: float = 96.0 + 34.0 * wheel_wave + 12.0 * sin(TAU * 16.0 * t)
		p_axle += TAU * axle_hz * inv_sr
		var creak: float = (sin(p_axle) * 0.55 + sin(p_axle * 2.04) * 0.30 + sin(p_axle * 3.12) * 0.15) * creak_gate * 0.65
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_splash += a_splash * (white - lp_splash)
		var paddle: float = lp_splash * pow(0.5 + 0.5 * sin(TAU * cycle_hz * 2.0 * t + 0.8), 2.5) * 0.78
		raw[i] = creak + paddle
	return _samples_to_wav(_crossfade_loop(raw, loop_n, xfade_n), 0.70, true)


func _synth_amb_wind_breeze() -> AudioStreamWAV:
	var loop_n: int = int(SAMPLE_RATE * 1.40)
	var xfade_n: int = int(SAMPLE_RATE * 0.18)
	var total_n: int = loop_n + xfade_n
	var raw := PackedFloat32Array()
	raw.resize(total_n)
	var seed_v: int = 330331
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	for i: int in range(total_n):
		var t: float = float(i) * inv_sr
		var gust: float = 0.5 + 0.5 * sin(TAU * (1.0 / 1.40) * t)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += _alpha_from_hz(340.0 + 380.0 * gust) * (white - lp1)
		lp2 += _alpha_from_hz(110.0 + 90.0 * gust) * (lp1 - lp2)
		raw[i] = (lp1 - lp2) * (0.72 + 0.35 * gust)
	return _samples_to_wav(_crossfade_loop(raw, loop_n, xfade_n), 0.65, true)


func _synth_amb_rain() -> AudioStreamWAV:
	var loop_n: int = int(SAMPLE_RATE * 1.25)
	var xfade_n: int = int(SAMPLE_RATE * 0.15)
	var total_n: int = loop_n + xfade_n
	var raw := PackedFloat32Array()
	raw.resize(total_n)
	var seed_v: int = 340447
	var lp1: float = 0.0
	var lp2: float = 0.0
	var a1: float = _alpha_from_hz(4800.0)
	var a2: float = _alpha_from_hz(920.0)
	for i: int in range(total_n):
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += a1 * (white - lp1)
		lp2 += a2 * (lp1 - lp2)
		var drop: float = (white * 0.65) if absf(white) > 0.965 else 0.0
		raw[i] = (lp1 - lp2) * 0.92 + drop
	return _samples_to_wav(_crossfade_loop(raw, loop_n, xfade_n), 0.68, true)


func _synth_amb_snow_ash() -> AudioStreamWAV:
	var loop_n: int = int(SAMPLE_RATE * 1.35)
	var xfade_n: int = int(SAMPLE_RATE * 0.16)
	var total_n: int = loop_n + xfade_n
	var raw := PackedFloat32Array()
	raw.resize(total_n)
	var seed_v: int = 350557
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp_hi: float = 0.0
	var lp_mid: float = 0.0
	var a_hi: float = _alpha_from_hz(2800.0)
	var a_mid: float = _alpha_from_hz(620.0)
	var p_whistle: float = 0.0
	for i: int in range(total_n):
		var t: float = float(i) * inv_sr
		var drift: float = 0.5 + 0.5 * sin(TAU * (1.0 / 1.35) * t)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_hi += a_hi * (white - lp_hi)
		lp_mid += a_mid * (white - lp_mid)
		p_whistle += TAU * (560.0 + 180.0 * drift) * inv_sr
		var whistle: float = sin(p_whistle) * (0.14 + 0.12 * drift)
		var grit: float = (white - lp_hi) * 0.42 + lp_mid * 0.55
		raw[i] = grit + whistle
	return _samples_to_wav(_crossfade_loop(raw, loop_n, xfade_n), 0.66, true)


func _synth_amb_night_crickets() -> AudioStreamWAV:
	var loop_n: int = int(SAMPLE_RATE * 1.35)
	var xfade_n: int = int(SAMPLE_RATE * 0.14)
	var total_n: int = loop_n + xfade_n
	var raw := PackedFloat32Array()
	raw.resize(total_n)
	var seed_v: int = 360661
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp_air: float = 0.0
	var a_air: float = _alpha_from_hz(540.0)
	for i: int in range(total_n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_air += a_air * (white - lp_air)
		var pulse_a: float = pow(maxf(sin(TAU * 2.222 * t), 0.0), 6.0) * (0.5 + 0.5 * sin(TAU * 34.0 * t))
		var pulse_b: float = pow(maxf(sin(TAU * 2.222 * t + 2.1), 0.0), 8.0) * (0.5 + 0.5 * sin(TAU * 39.0 * t))
		var chirp_a: float = sin(TAU * 4120.0 * t) * pulse_a * 0.42
		var chirp_b: float = sin(TAU * 4490.0 * t) * pulse_b * 0.30
		raw[i] = lp_air * 0.16 + chirp_a + chirp_b
	return _samples_to_wav(_crossfade_loop(raw, loop_n, xfade_n), 0.62, true)


# --- Wave C3 Extended Weapon Feel & 9-School Elemental Spell SFX (28 cues) ---

func _synth_heavy_swing() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.300)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 410101
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	var phase: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.300, 0.0, 1.0)
		var env: float = pow(sin(u * PI), 1.2)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var hi_hz: float = lerpf(1350.0, 260.0, u)
		var lo_hz: float = lerpf(320.0, 85.0, u)
		lp1 += _alpha_from_hz(hi_hz) * (white - lp1)
		lp2 += _alpha_from_hz(lo_hz) * (lp1 - lp2)
		var wind: float = (lp1 - lp2) * env * 1.45
		phase += TAU * lerpf(210.0, 74.0, u) * inv_sr
		var weight: float = (sin(phase) * 0.55 + sin(phase * 2.0) * 0.22) * env
		buf[i] = tanh((wind + weight) * 1.35)
	return _samples_to_wav(buf, 0.88)


func _synth_hit_crush() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.240)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 410203
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var sub_p: float = 0.0
	var lp_mid: float = 0.0
	var lp_low: float = 0.0
	var a_mid: float = _alpha_from_hz(1450.0)
	var a_low: float = _alpha_from_hz(240.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		sub_p += TAU * lerpf(130.0, 32.0, clampf(t / 0.11, 0.0, 1.0)) * inv_sr
		var sub: float = sin(sub_p) * exp(-t * 16.0) * 1.25
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_mid += a_mid * (white - lp_mid)
		lp_low += a_low * (lp_mid - lp_low)
		var crunch: float = (lp_mid - lp_low) * exp(-t * 28.0) * 1.05
		var crack: float = white * exp(-t * 120.0) * 0.65
		buf[i] = tanh((sub + crunch + crack) * 1.8)
	return _samples_to_wav(buf, 0.94)


func _synth_thrust_whoosh() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.145)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 410309
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	var p: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.145, 0.0, 1.0)
		var env: float = pow(sin(u * PI), 1.4)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += _alpha_from_hz(lerpf(3900.0, 1400.0, u)) * (white - lp1)
		lp2 += _alpha_from_hz(lerpf(1900.0, 620.0, u)) * (lp1 - lp2)
		p += TAU * lerpf(2400.0, 960.0, u) * inv_sr
		var whistle: float = sin(p) * env * 0.34
		buf[i] = (lp1 - lp2) * env * 1.35 + whistle
	return _samples_to_wav(buf, 0.82)


func _synth_hit_pierce() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.160)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 410417
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(3600.0)
	var p: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var puncture: float = (white - lp) * exp(-t * 78.0) * 1.05
		p += TAU * lerpf(620.0, 190.0, clampf(t / 0.055, 0.0, 1.0)) * inv_sr
		var body: float = sin(p) * exp(-t * 36.0) * 0.72
		var steel: float = (sin(TAU * 2380.0 * t) * 0.35 + sin(TAU * 3610.0 * t) * 0.22) * exp(-t * 48.0)
		buf[i] = tanh((puncture + body + steel) * 1.45)
	return _samples_to_wav(buf, 0.90)


func _synth_bow_creak() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.260)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 410521
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p_wood: float = 0.0
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(1400.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.260, 0.0, 1.0)
		var slip: float = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(TAU * (18.0 + 14.0 * u) * t), 2.0)
		var hz: float = lerpf(165.0, 295.0, u) + 18.0 * sin(TAU * 24.0 * t)
		p_wood += TAU * hz * inv_sr
		var wood: float = (sin(p_wood) * 0.55 + sin(p_wood * 2.06) * 0.32 + sin(p_wood * 3.14) * 0.18) * slip * sin(u * PI)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var string_rub: float = lp * sin(u * PI) * 0.22
		buf[i] = wood * 0.78 + string_rub
	return _samples_to_wav(buf, 0.74)


func _synth_bow_release() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.200)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 410633
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p_str: float = 0.0
	var lp1: float = 0.0
	var lp2: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.200, 0.0, 1.0)
		var str_hz: float = lerpf(320.0, 185.0, clampf(t / 0.09, 0.0, 1.0))
		p_str += TAU * str_hz * inv_sr
		var twang: float = (sin(p_str) * 0.62 + sin(p_str * 2.0) * 0.34 + sin(p_str * 3.02) * 0.18) * exp(-t * 21.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += _alpha_from_hz(lerpf(4600.0, 1400.0, u)) * (white - lp1)
		lp2 += _alpha_from_hz(1100.0) * (lp1 - lp2)
		var fletch_zip: float = (lp1 - lp2) * exp(-t * 26.0) * 0.95
		buf[i] = tanh((twang + fletch_zip) * 1.25)
	return _samples_to_wav(buf, 0.86)


func _synth_arrow_thunk() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.170)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 410747
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p: float = 0.0
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(1300.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		p += TAU * lerpf(240.0, 92.0, clampf(t / 0.05, 0.0, 1.0)) * inv_sr
		var thud: float = sin(p) * exp(-t * 34.0) * 0.88
		var shaft_vib: float = (sin(TAU * 480.0 * t) * 0.32 + sin(TAU * 790.0 * t) * 0.18) * exp(-t * 24.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var splinters: float = lp * exp(-t * 68.0) * 0.52
		buf[i] = tanh((thud + shaft_vib + splinters) * 1.35)
	return _samples_to_wav(buf, 0.86)


func _synth_crossbow_crank() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.340)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 410859
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var clicks: Array[float] = [0.015, 0.085, 0.155, 0.225, 0.285]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var s: float = 0.0
		for k: int in range(clicks.size()):
			var dt: float = t - clicks[k]
			if dt >= 0.0 and dt < 0.055:
				var f: float = 1120.0 + float(k) * 135.0
				s += (sin(TAU * f * dt) * 0.52 + sin(TAU * f * 1.72 * dt) * 0.34 + white * 0.42) * exp(-dt * 95.0)
		var tension: float = sin(TAU * lerpf(150.0, 260.0, t / 0.340) * t) * 0.14 * sin((t / 0.340) * PI)
		buf[i] = tanh((s + tension) * 1.25)
	return _samples_to_wav(buf, 0.82)


func _synth_crossbow_snap() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.180)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 410971
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p: float = 0.0
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(3200.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var latch_snap: float = (white * 0.85 + sin(TAU * 2240.0 * t) * 0.55) * exp(-t * 140.0)
		p += TAU * lerpf(420.0, 145.0, clampf(t / 0.06, 0.0, 1.0)) * inv_sr
		var prod_kick: float = (sin(p) * 0.72 + sin(p * 2.45) * 0.28) * exp(-t * 30.0)
		var zip: float = (white - lp) * exp(-t * 42.0) * 0.55
		buf[i] = tanh((latch_snap + prod_kick + zip) * 1.55)
	return _samples_to_wav(buf, 0.90)


func _synth_bolt_thunk() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.185)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 411083
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		p += TAU * lerpf(190.0, 56.0, clampf(t / 0.065, 0.0, 1.0)) * inv_sr
		var punch: float = sin(p) * exp(-t * 28.0) * 1.05
		var steel_tip: float = (sin(TAU * 1380.0 * t) * 0.36 + sin(TAU * 2190.0 * t) * 0.24) * exp(-t * 44.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var crack: float = white * exp(-t * 95.0) * 0.65
		buf[i] = tanh((punch + steel_tip + crack) * 1.5)
	return _samples_to_wav(buf, 0.90)


func _synth_shield_raise() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.165)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 411197
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(1150.0)
	var p: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.165, 0.0, 1.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var strap: float = lp * sin(u * PI) * 0.55
		var dt: float = maxf(t - 0.045, 0.0)
		p += TAU * lerpf(185.0, 105.0, clampf(dt / 0.06, 0.0, 1.0)) * inv_sr
		var heft: float = (sin(p) * 0.65 + sin(TAU * 720.0 * dt) * 0.22) * exp(-dt * 38.0) if t >= 0.045 else 0.0
		buf[i] = strap + heft
	return _samples_to_wav(buf, 0.78)


func _synth_shield_block() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.230)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 411311
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		p += TAU * lerpf(165.0, 62.0, clampf(t / 0.08, 0.0, 1.0)) * inv_sr
		var absorb: float = sin(p) * exp(-t * 24.0) * 0.95
		var plate: float = (
			sin(TAU * 412.0 * t) * 0.44 +
			sin(TAU * 684.0 * t) * 0.34 +
			sin(TAU * 1096.0 * t) * 0.22
		) * exp(-t * 22.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var knock: float = white * exp(-t * 110.0) * 0.68
		buf[i] = tanh((absorb + plate + knock) * 1.45)
	return _samples_to_wav(buf, 0.90)


func _synth_parry_ring() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.440)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 411427
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var freqs: Array[float] = [1046.5, 1568.0, 2217.5, 3136.0, 4435.0, 5820.0]
	var amps: Array[float] = [0.54, 0.46, 0.38, 0.28, 0.20, 0.12]
	var decays: Array[float] = [6.2, 7.6, 9.8, 13.0, 17.5, 23.0]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var clash: float = white * exp(-t * 135.0) * 0.85
		var ring: float = 0.0
		for k: int in range(freqs.size()):
			var f: float = freqs[k]
			var shimmer: float = 0.85 + 0.15 * sin(TAU * (8.0 + float(k) * 2.5) * t)
			ring += sin(TAU * f * t) * amps[k] * shimmer * exp(-t * decays[k])
		buf[i] = tanh((clash + ring) * 1.35)
	return _samples_to_wav(buf, 0.94)


func _synth_dagger_slash() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.120)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 411541
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	var p: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.120, 0.0, 1.0)
		var env: float = pow(sin(u * PI), 1.25)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += _alpha_from_hz(lerpf(5600.0, 2100.0, u)) * (white - lp1)
		lp2 += _alpha_from_hz(lerpf(2200.0, 900.0, u)) * (lp1 - lp2)
		p += TAU * lerpf(3200.0, 1450.0, u) * inv_sr
		var snick: float = sin(p) * env * 0.32
		buf[i] = (lp1 - lp2) * env * 1.4 + snick
	return _samples_to_wav(buf, 0.82)


func _synth_dodge_whoosh() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.200)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 411653
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.200, 0.0, 1.0)
		var env: float = sin(u * PI)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += _alpha_from_hz(700.0 + 1850.0 * env) * (white - lp1)
		lp2 += _alpha_from_hz(240.0 + 480.0 * env) * (lp1 - lp2)
		buf[i] = (lp1 - lp2) * env * 1.35
	return _samples_to_wav(buf, 0.80)


func _synth_splash() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.260)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 411767
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	var p1: float = 0.0
	var p2: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.260, 0.0, 1.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += _alpha_from_hz(3800.0 - 1800.0 * u) * (white - lp1)
		lp2 += _alpha_from_hz(780.0) * (lp1 - lp2)
		var spray: float = (lp1 - lp2) * (1.0 - exp(-t * 95.0)) * exp(-t * 11.0) * 1.25
		p1 += TAU * lerpf(210.0, 520.0, clampf(t / 0.09, 0.0, 1.0)) * inv_sr
		var plop: float = sin(p1) * exp(-t * 26.0) * 0.48
		var dt2: float = maxf(t - 0.06, 0.0)
		p2 += TAU * lerpf(480.0, 1020.0, clampf(dt2 / 0.08, 0.0, 1.0)) * inv_sr
		var drop: float = (sin(p2) * exp(-dt2 * 30.0) * 0.30) if t >= 0.06 else 0.0
		buf[i] = spray + plop + drop
	return _samples_to_wav(buf, 0.84)


func _synth_spell_charge() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.320)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 411881
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p1: float = 0.0
	var p2: float = 0.0
	var lp: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.320, 0.0, 1.0)
		var env: float = pow(u, 0.75) * (1.0 - smoothstep(0.84, 1.0, u))
		var hz: float = lerpf(220.0, 660.0, u * u)
		p1 += TAU * hz * inv_sr
		p2 += TAU * (hz * 1.502) * inv_sr
		var hum: float = (sin(p1) * 0.56 + sin(p2) * 0.36 + sin(p1 * 2.0) * 0.22) * env
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += _alpha_from_hz(480.0 + 2600.0 * u) * (white - lp)
		buf[i] = hum + lp * env * 0.35
	return _samples_to_wav(buf, 0.82)


func _synth_spell_burst() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.340)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 411997
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p_sub: float = 0.0
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(2400.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		p_sub += TAU * lerpf(210.0, 48.0, clampf(t / 0.11, 0.0, 1.0)) * inv_sr
		var sub: float = sin(p_sub) * exp(-t * 15.0) * 0.95
		var chord: float = (
			sin(TAU * 523.25 * t) * 0.34 +
			sin(TAU * 783.99 * t) * 0.30 +
			sin(TAU * 1174.66 * t) * 0.22
		) * exp(-t * 10.5)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var air: float = (white - lp) * exp(-t * 19.0) * 0.72
		buf[i] = tanh((sub + chord + air) * 1.45)
	return _samples_to_wav(buf, 0.90)


func _synth_zap_crackle() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.250)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 412109
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp: float = 0.0
	var a_lp: float = _alpha_from_hz(1900.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += a_lp * (white - lp)
		var spark: float = (white * 1.6) if absf(white) > 0.88 else 0.0
		var buzz: float = signf(sin(TAU * 180.0 * t + sin(TAU * 740.0 * t) * 2.2)) * 0.36
		var env: float = (1.0 - exp(-t * 180.0)) * exp(-t * 12.5)
		buf[i] = tanh(((white - lp) * 0.75 + spark + buzz) * env * 1.4)
	return _samples_to_wav(buf, 0.88)


func _synth_fire_whoomp() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.360)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 412223
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp_low: float = 0.0
	var lp_mid: float = 0.0
	var p: float = 0.0
	var a_low: float = _alpha_from_hz(240.0)
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.360, 0.0, 1.0)
		var env: float = (1.0 - exp(-t * 48.0)) * exp(-t * 6.5)
		p += TAU * lerpf(118.0, 44.0, clampf(t / 0.14, 0.0, 1.0)) * inv_sr
		var boom: float = sin(p) * exp(-t * 13.0) * 1.05
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_low += a_low * (white - lp_low)
		lp_mid += _alpha_from_hz(320.0 + 1600.0 * sin(u * PI)) * (white - lp_mid)
		buf[i] = tanh((boom + lp_low * env * 1.9 + (lp_mid - lp_low) * env * 0.95) * 1.45)
	return _samples_to_wav(buf, 0.92)


func _synth_ice_crack() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.260)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 412337
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var pings: Array[float] = [0.0, 0.018, 0.044, 0.079, 0.125]
	var freqs: Array[float] = [2840.0, 3920.0, 5140.0, 3410.0, 4660.0]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		var snap: float = white * exp(-t * 125.0) * 0.92
		var crystal: float = 0.0
		for k: int in range(pings.size()):
			var dt: float = t - pings[k]
			if dt >= 0.0 and dt < 0.12:
				crystal += (sin(TAU * freqs[k] * dt) * 0.42 + sin(TAU * freqs[k] * 1.41 * dt) * 0.22) * exp(-dt * 38.0)
		buf[i] = tanh((snap + crystal) * 1.35)
	return _samples_to_wav(buf, 0.88)


func _synth_spell_lightning() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.400)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 412451
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp_thun: float = 0.0
	var lp_sizz: float = 0.0
	var a_thun: float = _alpha_from_hz(290.0)
	var a_sizz: float = _alpha_from_hz(2400.0)
	var p_crack: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_thun += a_thun * (white - lp_thun)
		lp_sizz += a_sizz * (white - lp_sizz)
		p_crack += TAU * lerpf(1680.0, 95.0, clampf(t / 0.065, 0.0, 1.0)) * inv_sr
		var bolt_snap: float = (sin(p_crack) * 0.85 + white * 0.95) * exp(-t * 48.0)
		var arc_buzz: float = (white - lp_sizz) * (0.65 + 0.35 * sin(TAU * 62.0 * t)) * exp(-t * 8.2) * 0.95
		var thunder: float = lp_thun * (1.0 - exp(-t * 36.0)) * exp(-t * 4.8) * 1.65
		buf[i] = tanh((bolt_snap + arc_buzz + thunder) * 1.45)
	return _samples_to_wav(buf, 0.92)


func _synth_spell_arcane() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.390)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p_mod: float = 0.0
	var p_car: float = 0.0
	var notes: Array[float] = [440.0, 659.25, 987.77, 1318.51]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.390, 0.0, 1.0)
		var env: float = (1.0 - exp(-t * 42.0)) * exp(-t * 5.8)
		var sweep: float = lerpf(320.0, 960.0, sin(u * PI))
		p_mod += TAU * (sweep * 2.01) * inv_sr
		p_car += TAU * (sweep + sin(p_mod) * 140.0) * inv_sr
		var weave: float = sin(p_car) * env * 0.58
		var astral: float = 0.0
		for k: int in range(notes.size()):
			var dt: float = maxf(t - float(k) * 0.025, 0.0)
			if t >= float(k) * 0.025:
				astral += sin(TAU * notes[k] * dt) * exp(-dt * (8.0 + float(k) * 1.8)) * (0.30 - float(k) * 0.04)
		buf[i] = tanh((weave + astral) * 1.2)
	return _samples_to_wav(buf, 0.86)


func _synth_spell_earth() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.440)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 412567
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp_sub: float = 0.0
	var lp_grit: float = 0.0
	var a_sub: float = _alpha_from_hz(190.0)
	var a_grit: float = _alpha_from_hz(1250.0)
	var p_quake: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.440, 0.0, 1.0)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp_sub += a_sub * (white - lp_sub)
		lp_grit += a_grit * (white - lp_grit)
		p_quake += TAU * lerpf(92.0, 36.0, clampf(t / 0.22, 0.0, 1.0)) * inv_sr
		var env: float = (1.0 - exp(-t * 52.0)) * exp(-t * 4.8)
		var quake: float = sin(p_quake) * exp(-t * 8.5) * 0.95
		var rocks: float = (lp_grit - lp_sub) * (0.6 + 0.4 * sin(TAU * (18.0 + 9.0 * u) * t)) * env * 1.05
		var gale: float = lp_sub * env * (1.85 - 0.35 * u)
		buf[i] = tanh((quake + rocks + gale) * 1.4)
	return _samples_to_wav(buf, 0.90)


func _synth_spell_nature() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.400)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 412681
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var lp1: float = 0.0
	var lp2: float = 0.0
	var p_vine: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.400, 0.0, 1.0)
		var env: float = (1.0 - exp(-t * 36.0)) * exp(-t * 5.2)
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp1 += _alpha_from_hz(1400.0 + 2200.0 * sin(u * PI)) * (white - lp1)
		lp2 += _alpha_from_hz(520.0) * (lp1 - lp2)
		var foliage: float = (lp1 - lp2) * env * 1.15
		p_vine += TAU * (lerpf(293.66, 587.33, u) + 22.0 * sin(TAU * 14.0 * t)) * inv_sr
		var wood_flute: float = (sin(p_vine) * 0.52 + sin(p_vine * 2.0) * 0.18) * env
		var bloom: float = sin(TAU * 880.0 * t) * exp(-t * 11.0) * 0.25
		buf[i] = foliage + wood_flute + bloom
	return _samples_to_wav(buf, 0.84)


func _synth_heal_chime() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.560)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	# Warm celestial major-9th arpeggio: C5, E5, G5, B5, D6
	var notes: Array[float] = [523.25, 659.25, 783.99, 987.77, 1174.66]
	var starts: Array[float] = [0.00, 0.055, 0.110, 0.165, 0.225]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var s: float = 0.0
		for k: int in range(notes.size()):
			var dt: float = t - starts[k]
			if dt >= 0.0:
				var f: float = notes[k]
				var env: float = (1.0 - exp(-dt * 85.0)) * exp(-dt * 6.2)
				s += (sin(TAU * f * dt) * 0.62 + sin(TAU * f * 2.0 * dt) * 0.24 + sin(TAU * f * 3.0 * dt) * 0.10) * env * 0.42
		buf[i] = s
	return _samples_to_wav(buf, 0.84)


func _synth_spell_shadow() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.420)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var seed_v: int = 412799
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	var p1: float = 0.0
	var p2: float = 0.0
	var lp: float = 0.0
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var u: float = clampf(t / 0.420, 0.0, 1.0)
		# Swelling reverse-feel envelope for eerie necrotic pull
		var swell: float = pow(sin(u * PI), 1.35) * (0.45 + 0.55 * (1.0 - u))
		var base_hz: float = lerpf(155.0, 82.0, u)
		p1 += TAU * base_hz * inv_sr
		p2 += TAU * (base_hz * 1.4142) * inv_sr # eerie tritone
		var drone: float = (sin(p1) * 0.55 + sin(p2) * 0.44 + sin(p1 * 3.0) * 0.18) * swell
		seed_v = (seed_v * 1664525 + 1013904223) & 0x7fffffff
		var white: float = float(seed_v) * 9.313225746e-10 - 1.0
		lp += _alpha_from_hz(lerpf(1900.0, 340.0, u)) * (white - lp)
		var whisper: float = lp * swell * 0.72
		buf[i] = tanh((drone + whisper) * 1.3)
	return _samples_to_wav(buf, 0.86)


func _synth_spell_holy() -> AudioStreamWAV:
	var n: int = int(SAMPLE_RATE * 0.480)
	var buf := PackedFloat32Array()
	buf.resize(n)
	var inv_sr: float = 1.0 / float(SAMPLE_RATE)
	# Sunlit radiant fifths & octaves: D4, A4, D5, F#5, A5, D6
	var freqs: Array[float] = [293.66, 440.0, 587.33, 739.99, 880.0, 1174.66]
	var amps: Array[float] = [0.36, 0.42, 0.48, 0.34, 0.30, 0.22]
	var decays: Array[float] = [4.6, 5.2, 5.8, 7.2, 8.6, 11.0]
	for i: int in range(n):
		var t: float = float(i) * inv_sr
		var s: float = 0.0
		for k: int in range(freqs.size()):
			var f: float = freqs[k]
			var attack: float = 1.0 - exp(-t * (65.0 - float(k) * 4.0))
			var vibrato: float = 1.0 + 0.004 * sin(TAU * 5.8 * t)
			s += (sin(TAU * f * vibrato * t) * 0.70 + sin(TAU * f * 2.0 * t) * 0.22) * attack * exp(-t * decays[k]) * amps[k]
		buf[i] = tanh(s * 1.18)
	return _samples_to_wav(buf, 0.88)

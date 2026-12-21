extends SceneTree

## Headless verification harness for Track B6 (SeedAudioDirector).
## Verifies:
## 1. All 26 procedural PCM AudioStreamWAV SFX cues + 6 seamless looping ambience beds
##    have valid non-zero 16-bit PCM bytes, non-zero RMS/peak energy, and correct loop flags.
## 2. Sub-millisecond play_sfx() dispatch latency & pitch jitter bounds across all 26 cues.
## 3. Spatial distance attenuation & stereo pan matching rust/seed_core/src/acoustics.rs.
## 4. Dynamic spatial ambience modulation: waterfall/canal distance + live waterwheel omega.
## 5. Weather (clear/overcast/rain/snow/ash_storm), diurnal cycle (day breeze vs night crickets),
##    indoor/gorge/underwater acoustic dampening, and portal openness response.
## 6. Rapid burst pooling stress test (64 cues in one tick) without crash + deterministic expiry.
## 7. External SpatialAudioController delegation & mute-invariant AI hearing decoupling.
## 8. Headless / Dummy-audio safety & 0 orphan node / audio bus / RID leaks after clear_audio().

const EXPECTED_SFX_CUES: Array[String] = [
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

const EXPECTED_AMBIENCE_BEDS: Array[String] = [
	"amb_waterfall_canal",
	"amb_waterwheel_creak",
	"amb_wind_breeze",
	"amb_rain",
	"amb_snow_ash",
	"amb_night_crickets",
]

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_suite()
	if _failures.is_empty():
		print("PASS wp_audio_director_check %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL wp_audio_director_check: " + f)
		quit(1)
	return false


func _measure_wav_energy(wav: AudioStreamWAV) -> Dictionary:
	if wav == null:
		return {"valid": false, "bytes": 0, "peak": 0.0, "rms": 0.0, "nonzero_samples": 0}
	var raw: PackedByteArray = wav.data
	var byte_len: int = raw.size()
	if byte_len < 2 or (byte_len % 2) != 0:
		return {"valid": false, "bytes": byte_len, "peak": 0.0, "rms": 0.0, "nonzero_samples": 0}
	var sample_count: int = byte_len / 2
	var peak: float = 0.0
	var sum_sq: float = 0.0
	var nonzero: int = 0
	for i: int in range(sample_count):
		var s_int: int = raw.decode_s16(i * 2)
		if s_int != 0:
			nonzero += 1
		var s: float = float(s_int) / 32768.0
		var a: float = absf(s)
		if a > peak:
			peak = a
		sum_sq += s * s
	var rms: float = sqrt(sum_sq / float(sample_count))
	return {
		"valid": true,
		"bytes": byte_len,
		"samples": sample_count,
		"peak": peak,
		"rms": rms,
		"nonzero_samples": nonzero,
	}


func _expected_acoustics_loss_db(dist_m: float) -> float:
	var d: float = maxf(dist_m, 0.0)
	var spreading: float = 20.0 * (log(maxf(d, 1.0)) / log(10.0))
	return spreading + d * 0.08


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_buses: int = AudioServer.get_bus_count()

	var director := SeedAudioDirector.new()
	director.name = "SeedAudioDirectorTest"
	root.add_child(director)

	var stats0: Dictionary = director.get_audio_stats()
	_check(bool(stats0.get("initialized", false)), "SeedAudioDirector auto-initializes on _ready")
	_check(int(stats0.get("cue_count", 0)) == EXPECTED_SFX_CUES.size(), "cue_count == %d (got %d)" % [EXPECTED_SFX_CUES.size(), int(stats0.get("cue_count", 0))])
	_check(int(stats0.get("ambience_bed_count", 0)) == EXPECTED_AMBIENCE_BEDS.size(), "ambience_bed_count == %d" % EXPECTED_AMBIENCE_BEDS.size())
	_check(bool(stats0.get("headless", false)), "headless flag detected under godot --headless")
	_check(bool(stats0.get("spatial_audio_bound", false)), "internal SpatialAudioController bound by default")

	# ------------------------------------------------------------------
	# 1. Verify all 26 synthesized PCM WAV SFX cues + 6 looping ambience beds
	# ------------------------------------------------------------------
	for cue_id: String in EXPECTED_SFX_CUES:
		_check(director.has_cue(cue_id), "has_cue('%s')" % cue_id)
		var wav: AudioStreamWAV = director.get_cue_stream(cue_id)
		_check(wav != null, "cue '%s' AudioStreamWAV non-null" % cue_id)
		if wav != null:
			_check(wav.format == AudioStreamWAV.FORMAT_16_BITS, "cue '%s' is 16-bit PCM" % cue_id)
			_check(wav.mix_rate == SeedAudioDirector.SAMPLE_RATE, "cue '%s' mix_rate == %d" % [cue_id, SeedAudioDirector.SAMPLE_RATE])
			_check(wav.loop_mode == AudioStreamWAV.LOOP_DISABLED, "cue '%s' one-shot loop disabled" % cue_id)
			var energy: Dictionary = _measure_wav_energy(wav)
			_check(
				bool(energy["valid"]) and int(energy["bytes"]) >= 1600 and float(energy["peak"]) > 0.25 and float(energy["rms"]) > 0.015,
				"cue '%s' valid non-zero PCM energy (bytes=%d peak=%.3f rms=%.4f)" % [
					cue_id,
					int(energy["bytes"]),
					float(energy["peak"]),
					float(energy["rms"]),
				]
			)

	for bed_id: String in EXPECTED_AMBIENCE_BEDS:
		var amb_wav: AudioStreamWAV = director.get_ambience_stream(bed_id)
		_check(amb_wav != null, "ambience '%s' AudioStreamWAV non-null" % bed_id)
		if amb_wav != null:
			_check(amb_wav.loop_mode == AudioStreamWAV.LOOP_FORWARD and amb_wav.loop_end > 0, "ambience '%s' seamless LOOP_FORWARD" % bed_id)
			var amb_e: Dictionary = _measure_wav_energy(amb_wav)
			_check(
				bool(amb_e["valid"]) and int(amb_e["bytes"]) >= 40000 and float(amb_e["peak"]) > 0.20 and float(amb_e["rms"]) > 0.02,
				"ambience '%s' valid non-zero PCM energy (bytes=%d peak=%.3f rms=%.4f)" % [
					bed_id,
					int(amb_e["bytes"]),
					float(amb_e["peak"]),
					float(amb_e["rms"]),
				]
			)

	# ------------------------------------------------------------------
	# 2. Live playback across all 26 cues, pitch jitter bounds, < 1ms latency
	# ------------------------------------------------------------------
	director.update_ambience(Vector3.ZERO, "clear", 12.0, Vector3(0.0, 0.0, -50.0), 0.0, false)
	var total_latency_usec: int = 0
	for cue_id: String in EXPECTED_SFX_CUES:
		var res: Dictionary = director.play_sfx(cue_id, Vector3(1.5, 0.0, 0.0), 0.08)
		_check(bool(res.get("ok", false)), "play_sfx('%s') returned ok" % cue_id)
		var pitch: float = float(res.get("pitch_scale", 0.0))
		_check(pitch >= 0.919 and pitch <= 1.081, "play_sfx('%s') pitch_scale within jitter bounds (got %.4f)" % [cue_id, pitch])
		total_latency_usec += int(res.get("latency_usec", 0))

	var mean_latency_usec: float = float(total_latency_usec) / float(EXPECTED_SFX_CUES.size())
	_check(mean_latency_usec < 1000.0, "mean play_sfx latency < 1ms (got %.1f usec)" % mean_latency_usec)
	print("TELEMETRY wp_audio_director_check cues=%d beds=%d synth_ms=%.2f mean_play_usec=%.1f driver=%s" % [
		EXPECTED_SFX_CUES.size(),
		EXPECTED_AMBIENCE_BEDS.size(),
		float(stats0.get("synth_time_msec", 0.0)),
		mean_latency_usec,
		str(stats0.get("audio_driver", "")),
	])

	var bad_res: Dictionary = director.play_sfx("nonexistent_cue_xyz", Vector3.ZERO, 0.08)
	_check(not bool(bad_res.get("ok", true)), "unknown cue returns ok=false without crashing")

	var stats_after_26: Dictionary = director.get_audio_stats()
	_check(int(stats_after_26.get("total_sfx_played", 0)) == EXPECTED_SFX_CUES.size(), "total_sfx_played == %d" % EXPECTED_SFX_CUES.size())
	_check(str(stats_after_26.get("last_cue_id", "")) == "evolution_fanfare", "last_cue_id tracks most recent cue")

	# Expire active one-shots cleanly before spatial precision tests
	director.step_audio(2.5)
	_check(int(director.get_audio_stats().get("active_sfx_count", -1)) == 0, "step_audio(2.5) expires all one-shot SFX")

	# ------------------------------------------------------------------
	# 3. Spatial distance attenuation & stereo pan matching acoustics.rs
	# ------------------------------------------------------------------
	director.update_ambience(Vector3.ZERO, "clear", 12.0, Vector3(0.0, 0.0, -80.0), 0.0, false)
	var r_1m: Dictionary = director.play_sfx("craft_anvil", Vector3(1.0, 0.0, 0.0), 0.0)
	var r_6m: Dictionary = director.play_sfx("craft_anvil", Vector3(6.0, 0.0, 0.0), 0.0)
	var r_18m: Dictionary = director.play_sfx("craft_anvil", Vector3(18.0, 0.0, 0.0), 0.0)
	var r_40m: Dictionary = director.play_sfx("craft_anvil", Vector3(40.0, 0.0, 0.0), 0.0)
	var r_left: Dictionary = director.play_sfx("craft_anvil", Vector3(-6.0, 0.0, 0.0), 0.0)

	var db_1m: float = float(r_1m["perceived_db"])
	var db_6m: float = float(r_6m["perceived_db"])
	var db_18m: float = float(r_18m["perceived_db"])
	var db_40m: float = float(r_40m["perceived_db"])

	_check(db_1m > db_6m and db_6m > db_18m and db_18m > db_40m, "spatial perceived_db decreases monotonically with distance")
	_check(float(r_1m["volume_db"]) > float(r_18m["volume_db"]) and float(r_18m["volume_db"]) > float(r_40m["volume_db"]), "spatial volume_db decreases monotonically with distance")

	var expected_delta_1_to_18: float = _expected_acoustics_loss_db(18.0) - _expected_acoustics_loss_db(1.0)
	var actual_delta_1_to_18: float = db_1m - db_18m
	_check(absf(actual_delta_1_to_18 - expected_delta_1_to_18) < 0.25, "1m->18m attenuation matches acoustics.rs (got %.2f vs %.2f)" % [actual_delta_1_to_18, expected_delta_1_to_18])
	_check(float(r_6m["pan_lr"]) > 0.99 and float(r_left["pan_lr"]) < -0.99, "stereo pan_lr sign matches right (+1) and left (-1)")
	_check(absf(float(r_1m["pitch_scale"]) - 1.0) < 1e-5, "pitch_jitter=0.0 yields exact 1.0 pitch_scale")

	# ------------------------------------------------------------------
	# 4. Dynamic Spatial Ambience: hydro distance + wheel_omega modulation
	# ------------------------------------------------------------------
	var hydro_anchor := Vector3(0.0, 0.0, -10.0)
	var amb_near_idle: Dictionary = director.update_ambience(Vector3(0.0, 0.0, -8.0), "clear", 12.0, hydro_anchor, 0.0, false)
	var amb_near_slow: Dictionary = director.update_ambience(Vector3(0.0, 0.0, -8.0), "clear", 12.0, hydro_anchor, 1.0, false)
	var amb_near_fast: Dictionary = director.update_ambience(Vector3(0.0, 0.0, -8.0), "clear", 12.0, hydro_anchor, 4.5, false)
	var amb_mid_fast: Dictionary = director.update_ambience(Vector3(0.0, 0.0, 12.0), "clear", 12.0, hydro_anchor, 4.5, false)
	var amb_far_fast: Dictionary = director.update_ambience(Vector3(0.0, 0.0, 75.0), "clear", 12.0, hydro_anchor, 4.5, false)

	_check(str(amb_near_fast["zone"]) == "gorge", "player near hydro_pos enters gorge acoustic zone")
	_check(str(amb_far_fast["zone"]) == "outdoor", "player far from hydro_pos is in outdoor acoustic zone")
	_check(float(amb_near_fast["reverb_wet_01"]) > float(amb_far_fast["reverb_wet_01"]), "gorge has richer reverb than open outdoor")

	var wf_near: float = float((amb_near_fast["beds"] as Dictionary)["amb_waterfall_canal"])
	var wf_mid: float = float((amb_mid_fast["beds"] as Dictionary)["amb_waterfall_canal"])
	var wf_far: float = float((amb_far_fast["beds"] as Dictionary)["amb_waterfall_canal"])
	_check(wf_near > wf_mid and wf_mid > wf_far, "waterfall/canal rush attenuates with distance (%.1f > %.1f > %.1f)" % [wf_near, wf_mid, wf_far])

	var ww_idle: float = float((amb_near_idle["beds"] as Dictionary)["amb_waterwheel_creak"])
	var ww_slow: float = float((amb_near_slow["beds"] as Dictionary)["amb_waterwheel_creak"])
	var ww_fast: float = float((amb_near_fast["beds"] as Dictionary)["amb_waterwheel_creak"])
	_check(ww_idle <= -79.0, "waterwheel creak silent when wheel_omega == 0")
	_check(ww_slow > -60.0 and ww_fast > ww_slow + 3.0, "waterwheel creak scales louder with wheel_omega (%.1f -> %.1f)" % [ww_slow, ww_fast])

	# ------------------------------------------------------------------
	# 5. Weather, diurnal crickets vs day breeze, indoor & underwater dampening
	# ------------------------------------------------------------------
	var day_clear: Dictionary = director.update_ambience(Vector3(40.0, 0.0, 40.0), "clear", 13.0, hydro_anchor, 2.0, false)
	var night_clear: Dictionary = director.update_ambience(Vector3(40.0, 0.0, 40.0), "clear", 22.5, hydro_anchor, 2.0, false)
	var rain_out: Dictionary = director.update_ambience(Vector3(0.0, 0.0, -5.0), "rain", 22.5, hydro_anchor, 2.5, false)
	var rain_in: Dictionary = director.update_ambience(Vector3(0.0, 0.0, -5.0), "rain", 22.5, hydro_anchor, 2.5, true)
	var snow_out: Dictionary = director.update_ambience(Vector3(40.0, 0.0, 40.0), "snow", 14.0, hydro_anchor, 0.0, false)
	var ash_out: Dictionary = director.update_ambience(Vector3(40.0, 0.0, 40.0), "ash_storm", 14.0, hydro_anchor, 0.0, false)

	var day_beds: Dictionary = day_clear["beds"] as Dictionary
	var night_beds: Dictionary = night_clear["beds"] as Dictionary
	_check(float(day_beds["amb_night_crickets"]) <= -79.0, "night crickets silent during midday")
	_check(float(night_beds["amb_night_crickets"]) > -30.0, "night crickets audible during clear night (got %.1f dB)" % float(night_beds["amb_night_crickets"]))
	_check(float(day_beds["amb_wind_breeze"]) > float(night_beds["amb_wind_breeze"]), "daytime breeze stronger than calm clear night breeze")

	var rain_out_beds: Dictionary = rain_out["beds"] as Dictionary
	var rain_in_beds: Dictionary = rain_in["beds"] as Dictionary
	_check(float(rain_out_beds["amb_rain"]) > -25.0, "rain ambient bed active during rain weather")
	_check(float(rain_out_beds["amb_night_crickets"]) <= -79.0, "night crickets suppressed during rain")
	_check(float((snow_out["beds"] as Dictionary)["amb_snow_ash"]) > -25.0, "snow weather activates snow/ash ambient bed")
	_check(float((ash_out["beds"] as Dictionary)["amb_snow_ash"]) > -20.0, "ash_storm weather activates intense snow/ash bed")

	_check(str(rain_in["zone"]) == "indoor" and bool(rain_in["indoors"]), "indoors=true activates indoor acoustic zone")
	var rain_damp_delta: float = float(rain_out_beds["amb_rain"]) - float(rain_in_beds["amb_rain"])
	var wf_damp_delta: float = float(rain_out_beds["amb_waterfall_canal"]) - float(rain_in_beds["amb_waterfall_canal"])
	_check(rain_damp_delta >= 14.0, "indoors dampens outdoor rain bed by >= 14 dB (got %.2f dB)" % rain_damp_delta)
	_check(wf_damp_delta >= 14.0, "indoors dampens outdoor waterfall bed by >= 14 dB (got %.2f dB)" % wf_damp_delta)
	_check(float(rain_in["lowpass_hz"]) < 3500.0 and float(rain_in["lowpass_hz"]) < float(rain_out["lowpass_hz"]) * 0.4, "indoors lowers lowpass cutoff matching acoustics.rs (got %.1f Hz)" % float(rain_in["lowpass_hz"]))
	_check(float(rain_in["occlusion_01"]) > 0.35, "indoors sets acoustic occlusion_01 > 0.35 (got %.3f)" % float(rain_in["occlusion_01"]))

	# Opening indoor doorway portal reduces acoustic dampening smoothly
	director.set_indoor_portal_open(1.0)
	var rain_in_open: Dictionary = director.update_ambience(Vector3(0.0, 0.0, -5.0), "rain", 22.5, hydro_anchor, 2.5, true)
	_check(float(rain_in_open["lowpass_hz"]) > float(rain_in["lowpass_hz"]) + 5000.0, "opening indoor portal raises lowpass cutoff")
	_check(float((rain_in_open["beds"] as Dictionary)["amb_rain"]) > float(rain_in_beds["amb_rain"]) + 10.0, "opening indoor portal increases outdoor rain audibility")
	director.set_indoor_portal_open(0.12)

	# Underwater submersion alignment with acoustics.rs WATERLINE_LOWPASS_HZ
	director.set_submerged(true)
	var sub_amb: Dictionary = director.update_ambience(Vector3(0.0, -1.5, -10.0), "rain", 12.0, hydro_anchor, 2.5, false)
	_check(str(sub_amb["zone"]) == "underwater", "submerged state engages underwater acoustic zone")
	_check(float(sub_amb["lowpass_hz"]) <= SeedAudioDirector.WATERLINE_LOWPASS_HZ + 1.0, "underwater lowpass <= 650 Hz matching acoustics.rs")
	director.set_submerged(false)

	# ------------------------------------------------------------------
	# 6. Rapid burst pooling stress test (64 cues in 1 frame)
	# ------------------------------------------------------------------
	director.update_ambience(Vector3.ZERO, "clear", 12.0, Vector3(0.0, 0.0, -50.0), 0.0, false)
	director.step_audio(3.0)
	var burst_ok: int = 0
	for i: int in range(64):
		var cue: String = EXPECTED_SFX_CUES[i % EXPECTED_SFX_CUES.size()]
		var pos := Vector3(float((i % 7) - 3) * 2.0, 0.0, -float(i % 5))
		var bres: Dictionary = director.play_sfx(cue, pos, 0.08)
		if bool(bres.get("ok", false)):
			burst_ok += 1
	_check(burst_ok == 64, "rapid burst of 64 cues all succeeded without crash (%d/64)" % burst_ok)

	var burst_stats: Dictionary = director.get_audio_stats()
	_check(int(burst_stats["active_sfx_count"]) <= int(burst_stats["sfx_pool_capacity"]), "active SFX count stays bounded within pool capacity")
	_check(int(burst_stats["voice_steal_count"]) > 0, "rapid burst cleanly exercised priority/overflow voice stealing")
	director.step_audio(2.5)
	_check(int(director.get_audio_stats()["active_sfx_count"]) == 0, "post-burst step_audio(2.5) frees all one-shot slots")

	# ------------------------------------------------------------------
	# 7. External SpatialAudioController delegation & AI mute-invariance
	# ------------------------------------------------------------------
	var ext_host := Node3D.new()
	ext_host.name = "ExternalSpatialHost"
	root.add_child(ext_host)
	var ext_ctrl := SpatialAudioController.new()
	ext_ctrl.initialize(ext_host, 6, AcousticPortals.new())
	director.bind_spatial_audio(ext_ctrl)
	director.set_ai_listeners([
		{
			"listener_id": 501,
			"position": Vector3(6.0, 0.0, 0.0),
			"forward": Vector3(-1.0, 0.0, 0.0),
			"right": Vector3(0.0, 0.0, -1.0),
			"room_id": SeedAudioDirector.ROOM_OUTDOOR,
			"medium": AcousticPortals.MEDIUM_AIR,
			"is_ai": true,
			"hearing_threshold_db": 35.0,
		},
	])

	director.set_muted(false)
	var del_audible: Dictionary = director.play_sfx("guard_clang", Vector3(2.0, 0.0, 0.0), 0.04)
	director.set_muted(true)
	var del_muted: Dictionary = director.play_sfx("guard_clang", Vector3(2.0, 0.0, 0.0), 0.04)

	_check(bool(del_audible.get("delegated_spatial", false)) and bool(del_muted.get("delegated_spatial", false)), "external SpatialAudioController delegation active")
	_check(int(del_audible.get("voice_slot", -1)) >= 0 and int(del_muted.get("voice_slot", 0)) == -1, "muted dispatch does not allocate external SpatialAudioController voice")
	_check(ext_ctrl.is_muted(), "set_muted propagates mute state to external SpatialAudioController")
	var ai_a: Array = del_audible.get("ai_heard", []) as Array
	var ai_m: Array = del_muted.get("ai_heard", []) as Array
	_check(ai_a.size() == 1 and ai_m.size() == 1, "AI listener evaluated on delegated spatial SFX")
	if ai_a.size() == 1 and ai_m.size() == 1:
		var ha: Dictionary = ai_a[0] as Dictionary
		var hm: Dictionary = ai_m[0] as Dictionary
		_check(
			absf(float(ha["perceived_db"]) - float(hm["perceived_db"])) < 1e-6 and bool(ha["alert_triggered"]) == bool(hm["alert_triggered"]) and bool(hm["alert_triggered"]),
			"mute invariance preserved for AI hearing & alert_triggered"
		)

	director.set_muted(false)
	director.unbind_spatial_audio()
	ext_ctrl.shutdown()
	root.remove_child(ext_host)
	ext_host.free()

	# ------------------------------------------------------------------
	# 8. Clean teardown & 0 orphan node / audio bus / RID leaks
	# ------------------------------------------------------------------
	director.clear_audio()
	var stats_cleared: Dictionary = director.get_audio_stats()
	_check(not bool(stats_cleared["initialized"]), "clear_audio marks director uninitialized")
	_check(int(stats_cleared["managed_player_nodes"]) == 0, "clear_audio frees all managed AudioStreamPlayer/3D nodes")
	_check(int(stats_cleared["active_total_count"]) == 0, "clear_audio leaves 0 active audio voices")
	_check(director.get_child_count() == 0, "clear_audio leaves 0 child nodes on SeedAudioDirector")
	_check(AudioServer.get_bus_count() == baseline_buses, "clear_audio restores AudioServer bus count (%d == %d)" % [AudioServer.get_bus_count(), baseline_buses])

	# Verify clean re-init + second clear cycle leaves 0 leaks
	var reinit: Dictionary = director.initialize()
	_check(bool(reinit.get("ok", false)) and int(reinit.get("cue_count", 0)) == EXPECTED_SFX_CUES.size(), "re-initialize after clear_audio succeeds cleanly")
	director.play_sfx("ui_click")
	director.clear_audio()

	root.remove_child(director)
	director.free()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans == baseline_orphans, "Full teardown 0 orphan node leaks (got %d vs baseline %d)" % [final_orphans, baseline_orphans])
	_check(AudioServer.get_bus_count() == baseline_buses, "Final AudioServer bus count matches baseline (%d == %d)" % [AudioServer.get_bus_count(), baseline_buses])

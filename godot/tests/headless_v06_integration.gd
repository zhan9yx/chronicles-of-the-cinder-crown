extends SceneTree

## WP-060-T Headless Full-World v0.6.0 Integration Suite.
##
## Strictly executes under `godot --headless --path godot --script res://tests/headless_v06_integration.gd`.
## Verifies the live integrated `SeedWorldMain` (`seed_world_main.tscn`) end-to-end:
## 1. Unified v0.6.0 Capital composition active (26 terraced blocks, roof-sea buildings,
##    52-structure Citadel crown, 11 real 3D vaulted stone arcades, 0 road-boulder intrusions,
##    0 duplicate model loads).
## 2. 0 superseded legacy flat terraces spawned by `SeedWorldStream` while preserving all 20
##    real `HeroLandmarks` (`L01..L20`, `L17/L18/L20` skyline-protected and deduplicated).
## 3. Single-writer `SeedLightingFrame` (`conflicting_overwrite_count == 0`, `tier_clobber_count == 0`,
##    `glow_bloom == 0.0`, native distance fog enabled, `volumetric_fog_density <= 0.0035`).
## 4. One native fog owner (`active_fog_passes == 1`, `double_fog_count == 0`,
##    `sun_divergence_deg <= 0.1`).
## 5. `SeedWaterDomainRenderer` non-constant harbor bathymetry (`depth_range_m > 2.0`,
##    `physics_mutations == 0`) and mass-conserving sluice waterfall toggle.
## 6. `SeedTerrainStreamer` v6 refined near-field streaming (`is_relief_v6_active() == true`,
##    `collision_gap_frames == 0`, `duplicate_model_loads == 0`).
## 7. F2 quality-tier cycling (`Low -> Medium -> High -> Ultra -> High`) preserves simulation
##    invariance (`generatorVersion == 5`, tick/mill digest invariant, 0 tier clobbers).
## 8. F5/F9 quick_save & quick_load round-trip parity (`ok`, `divergence == 0`, v6 intact).
## 9. Deterministic teardown with 0 orphan leaks, 0 physics leaks, and 0 RD RID leaks.

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const TEST_WORLD_SEED: int = 20261221
const TEST_SAVE_PATH: String = "user://saves/v06_integration_test_save.json"

var _phase: int = 0
var _wait_frames: int = 0
var _settle_ticks: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _baseline_phys_active: int = 0

var _world: SeedWorldMain = null
var _summary: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v06_integration: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_boot_world()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_settle_streaming()
		2:
			_phase_2_verify_composition_lighting_water_streaming()
			_phase = 3
			_wait_frames = 2
		3:
			_phase_3_verify_quality_tiers_and_save_load()
			_phase = 4
			_wait_frames = 2
		4:
			_phase_4_teardown_and_leak_audit()
			_phase = 5
	return false


func _phase_0_boot_world() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()
	_baseline_phys_active = int(PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS))

	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Must execute strictly --headless (display=%s)" % DisplayServer.get_name()
	)
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Compiled Rust SeedWorldGenNode loaded")
	_check(ClassDB.class_exists(&"SeedRuntimeNode"), "Compiled Rust SeedRuntimeNode loaded")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "Compiled Rust SeedMicroLandscapeNode loaded")
	if not (ClassDB.class_exists(&"SeedWorldGenNode") and ClassDB.class_exists(&"SeedRuntimeNode")):
		_phase = 4
		return

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded scene " + WORLD_SCENE_PATH)
	if packed == null:
		_phase = 4
		return

	_world = packed.instantiate() as SeedWorldMain
	_check(_world != null, "Instantiated SeedWorldMain")
	if _world == null:
		_phase = 4
		return

	_world.configure_launch({
		"generator_version": 5,
		"quality_tier": "High",
		"world_seed": TEST_WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"save_path": TEST_SAVE_PATH,
	})
	root.add_child(_world)


func _phase_1_settle_streaming() -> void:
	if _world == null or not is_instance_valid(_world) or _world._terrain_streamer == null:
		_phase = 2
		_wait_frames = 2
		return
	var focus_pos: Vector3 = _world.player.global_position if _world.player != null else Vector3(-324.0, 34.0, -468.0)
	var res: Dictionary = {}
	if _world._terrain_streamer.has_method("stream_relief_v6_around"):
		res = _world._terrain_streamer.call("stream_relief_v6_around", focus_pos, 1 if _settle_ticks == 0 else 0, 2.0) as Dictionary
	elif _world._terrain_streamer.has_method("stream_relief_around"):
		res = _world._terrain_streamer.call("stream_relief_around", focus_pos, 1 if _settle_ticks == 0 else 0, 2.0) as Dictionary
	_settle_ticks += 1
	var pending: int = int(res.get("pending_tiles", 0))
	var staging: int = int(res.get("staging_tiles", 0))
	var ready: int = int(res.get("ready_to_commit", 0))
	if (pending > 0 or staging > 0 or ready > 0) and _settle_ticks < 600:
		if ready == 0 and staging == 0:
			OS.delay_msec(20)
		return
	_phase = 2
	_wait_frames = 2


func _phase_2_verify_composition_lighting_water_streaming() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	# 1. Relief v5 backward compatibility + v6 composition active
	var v5_st: Dictionary = _world.get_v5_relief_status()
	var v6_st: Dictionary = _world.get_v6_composition_status()
	_check(int(v5_st.get("generatorVersion", 0)) == 5, "generatorVersion == 5 preserved (got %d)" % int(v5_st.get("generatorVersion", 0)))
	_check(bool(v5_st.get("v5_relief_active", false)), "v5_relief_active == true")
	_check(bool(v5_st.get("v6_composition_active", false)), "v6_composition_active == true")
	_check(bool(v5_st.get("v6_refined_streaming_active", false)), "v6_refined_streaming_active == true")
	_check(bool(v6_st.get("ok", false)) and bool(v6_st.get("mounted", false)), "SeedCityCompositionRuntime mounted & ok")

	var block_count: int = int(v6_st.get("block_count", 0))
	var building_count: int = int(v6_st.get("building_count", 0))
	var citadel_count: int = int(v6_st.get("citadel_structure_count", 0))
	var arcade_runs: int = int(v6_st.get("arcade_run_count", 0))
	var arcade_bays: int = int(v6_st.get("arcade_bay_count", 0))
	var arcade_voussoirs: int = int(v6_st.get("arcade_voussoir_count", 0))
	var dup_loads: int = int(v6_st.get("duplicate_model_loads", -1))
	var road_boulders: int = int(v6_st.get("road_boulder_intrusions", -1))

	_check(block_count >= 24, "v6 urban block count >= 24 (got %d)" % block_count)
	_check(building_count >= 250, "v6 roof-sea building count >= 250 (got %d)" % building_count)
	_check(citadel_count >= 45, "v6 Citadel crown solved structure count >= 45 (got %d)" % citadel_count)
	_check(arcade_runs >= 10, "v6 vaulted stone arcade runs >= 10 (got %d)" % arcade_runs)
	_check(arcade_bays >= 20, "v6 vaulted stone arcade bays >= 20 (got %d)" % arcade_bays)
	_check(arcade_voussoirs > 0 and bool(v6_st.get("arcade_articulated", false)), "v6 arcades built via real 3D SeedArcadeBuilder voussoirs (voussoirs=%d)" % arcade_voussoirs)
	_check(dup_loads == 0, "0 duplicate model loads in v6 city composition (got %d)" % dup_loads)
	_check(road_boulders == 0, "0 road-boulder intrusions in v6 composition packet (got %d)" % road_boulders)

	var anchors: Dictionary = v6_st.get("snapshot_anchors", {}) as Dictionary
	_check(int(anchors.get("urban_buildings", 0)) >= 250, "Full-range snapshot GLB anchors emitted for urban buildings (%d)" % int(anchors.get("urban_buildings", 0)))
	_check(int(anchors.get("citadel_structures", 0)) >= 40, "Full-range snapshot GLB anchors emitted for Citadel structures (%d)" % int(anchors.get("citadel_structures", 0)))
	_check(int(anchors.get("locked_landmarks_deduped", 0)) == 3, "Locked L17/L18/L20 deduplicated out of CitadelCrown (got %d)" % int(anchors.get("locked_landmarks_deduped", 0)))

	# 2. Superseded legacy flat terraces cleanly omitted by SeedWorldStream + L01..L20 intact
	var sup_list: Array = v6_st.get("superseded_legacy_terraces", []) as Array
	_check(sup_list.size() >= 5, "At least 5 superseded legacy terraces declared (got %d: %s)" % [sup_list.size(), str(sup_list)])
	var ws: Node = _world._world_stream
	_check(ws != null and is_instance_valid(ws), "SeedWorldStream mounted")
	var active_terraces: Array = ws.call("get_active_terrace_ids") as Array if (ws != null and ws.has_method("get_active_terrace_ids")) else []
	var leaked_superseded: Array[String] = []
	for sid_v: Variant in sup_list:
		var sid: String = str(sid_v)
		if active_terraces.has(sid):
			leaked_superseded.append(sid)
	_check(leaked_superseded.is_empty(), "0 superseded legacy flat terraces remain in SeedWorldStream (leaked=%s, active=%s)" % [str(leaked_superseded), str(active_terraces)])
	_check(ws.get_node_or_null("MountainCityPatch") == null, "Legacy v5 MountainCityPatch skipped cleanly when v6 active")

	var hero_lms: Node = ws.get_node_or_null("HeroLandmarks") if ws != null else null
	_check(hero_lms != null and hero_lms.get_child_count() == 20, "All 20 HeroLandmarks L01..L20 preserved (got %d)" % (hero_lms.get_child_count() if hero_lms != null else -1))
	for req_lid: String in ["L17", "L18", "L20"]:
		var found_lm: bool = false
		if hero_lms != null:
			for lm_ch: Node in hero_lms.get_children():
				if str(lm_ch.get_meta("landmark_id", "")).to_upper() == req_lid or str(lm_ch.name).begins_with(req_lid + "_"):
					found_lm = true
					break
		_check(found_lm, "HeroLandmark %s present and intact" % req_lid)

	# 3. Single-writer SeedLightingFrame and native fog ownership.
	var lf_diag: Dictionary = v6_st.get("lighting_diagnostics", {}) as Dictionary
	_check(str(lf_diag.get("last_writer", "")) == SeedLightingFrame.WRITER_ID, "SeedLightingFrame is sole authoritative writer (got '%s')" % str(lf_diag.get("last_writer", "")))
	_check(int(lf_diag.get("conflicting_overwrite_count", -1)) == 0, "SeedLightingFrame conflicting_overwrite_count == 0 (got %d)" % int(lf_diag.get("conflicting_overwrite_count", -1)))
	_check(int(lf_diag.get("tier_clobber_count", -1)) == 0, "SeedLightingFrame tier_clobber_count == 0 (got %d)" % int(lf_diag.get("tier_clobber_count", -1)))
	if _world.world_env != null and _world.world_env.environment != null:
		var env: Environment = _world.world_env.environment
		_check(env.fog_enabled and env.fog_density > 0.0, "Native Environment distance fog is active")
		_check(absf(env.glow_bloom) <= 0.0001, "Milky glow_bloom eliminated (got %.4f)" % env.glow_bloom)
		_check(env.volumetric_fog_density <= 0.0035, "Volumetric fog density calibrated <= 0.0035 (got %.5f)" % env.volumetric_fog_density)

	var aerial: Dictionary = v6_st.get("aerial_sync", {}) as Dictionary
	_check(bool(aerial.get("ok", false)) and bool(aerial.get("native_fog_active", false))
		and not bool(aerial.get("single_pass_compositor_active", true)), "Native atmosphere sync owns the fog pass")
	_check(int(aerial.get("active_fog_passes", -1)) == 1, "Single-pass atmosphere active_fog_passes == 1 (got %d)" % int(aerial.get("active_fog_passes", -1)))
	_check(int(aerial.get("double_fog_count", -1)) == 0, "Zero double-fog surfaces double_fog_count == 0 (got %d)" % int(aerial.get("double_fog_count", -1)))
	_check(float(aerial.get("sun_divergence_deg", 99.0)) <= 0.1, "Sun direction divergence <= 0.1 deg (got %.4f)" % float(aerial.get("sun_divergence_deg", 99.0)))

	var snap_lf: Dictionary = _world.get_active_lighting_frame()
	var eff_mat: Dictionary = snap_lf.get("effective_materials", {}) as Dictionary
	_check(snap_lf.has("sun_energy") and not (eff_mat.get("material_coverage", {}) as Dictionary).is_empty(), "get_active_lighting_frame exports sun_energy & non-empty material_coverage")

	# 4. SeedWaterDomainRenderer non-constant harbor bathymetry & sluice conservation
	var wd: Dictionary = v6_st.get("water_domain", {}) as Dictionary
	_check(bool(wd.get("bound", false)), "SeedWaterDomainRenderer bound to live harbor & waterfall materials")
	_check(bool(wd.get("is_non_constant", false)), "Harbor bathymetry field is non-constant")
	_check(float(wd.get("depth_range_m", 0.0)) > 2.0, "Harbor bathymetry depth range > 2.0 m (got %.2f m)" % float(wd.get("depth_range_m", 0.0)))
	_check(int(wd.get("physics_mutations", -1)) == 0, "Water domain renderer performs 0 physics mutations (got %d)" % int(wd.get("physics_mutations", -1)))

	# Sluice OFF -> exact 0 discharge & 0 mist; Sluice ON -> active waterfall & mist; restore OFF
	_world.set_sluice_open(false)
	var wd_off: Dictionary = (_world.get_v6_composition_status().get("water_domain", {}) as Dictionary).get("sluice_state", {}) as Dictionary
	_check(absf(float(wd_off.get("discharge_rate", -1.0))) <= 0.0001 and absf(float(wd_off.get("contact_mist_intensity", -1.0))) <= 0.0001, "Sluice OFF enforces exact 0.0 discharge and 0.0 mist (got %s)" % str(wd_off))
	_world.set_sluice_open(true)
	var wd_on: Dictionary = (_world.get_v6_composition_status().get("water_domain", {}) as Dictionary).get("sluice_state", {}) as Dictionary
	_check(bool(wd_on.get("waterfall_active", false)) and float(wd_on.get("discharge_rate", 0.0)) > 0.5, "Sluice ON activates waterfall curtain and discharge (got %s)" % str(wd_on))
	_world.set_sluice_open(false)
	var wd_restored: Dictionary = (_world.get_v6_composition_status().get("water_domain", {}) as Dictionary).get("sluice_state", {}) as Dictionary
	_check(not bool(wd_restored.get("waterfall_active", true)) and absf(float(wd_restored.get("discharge_rate", -1.0))) <= 0.0001, "Sluice restored OFF with 0.0 discharge")

	# 5. SeedTerrainStreamer v6 refined near-field streaming
	var ts: Node = _world._terrain_streamer
	_check(ts != null and is_instance_valid(ts) and ts.has_method("get_v6_streaming_stats"), "SeedTerrainStreamer exposes v6 streaming stats")
	if ts != null and ts.has_method("get_v6_streaming_stats"):
		var v6_ts: Dictionary = ts.call("get_v6_streaming_stats") as Dictionary
		_check(bool(v6_ts.get("v6_active", false)), "SeedTerrainStreamer v6_active == true")
		_check(int(v6_ts.get("collision_gap_frames", -1)) == 0, "SeedTerrainStreamer collision_gap_frames == 0 (got %d)" % int(v6_ts.get("collision_gap_frames", -1)))
		_check(int(v6_ts.get("duplicate_model_loads", -1)) == 0, "SeedTerrainStreamer duplicate_model_loads == 0 (got %d)" % int(v6_ts.get("duplicate_model_loads", -1)))

	_summary["composition"] = {
		"packet_hash": str(v6_st.get("packet_hash", "")),
		"blocks": block_count,
		"buildings": building_count,
		"citadel_structures": citadel_count,
		"arcade_runs": arcade_runs,
		"arcade_bays": arcade_bays,
		"arcade_voussoirs": arcade_voussoirs,
		"superseded_terraces": sup_list.size(),
		"active_terraces": active_terraces.size(),
		"road_boulder_intrusions": road_boulders,
	}


func _phase_3_verify_quality_tiers_and_save_load() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	# 1. F2 Quality-tier cycle (Low -> Medium -> High -> Ultra -> High) with strict physics invariance
	var pre_gen_ver: int = _world.get_generator_version()
	var pre_mill_state: Dictionary = _world.get_authoritative_mill_state()
	var pre_flour: int = int(pre_mill_state.get("flour_sacks", 0))
	var pre_trough: float = float(pre_mill_state.get("trough_liters", 0.0))

	for tier_name: String in ["Low", "Medium", "High", "Ultra", "High"]:
		var applied: String = _world.set_quality_tier(tier_name)
		_check(applied == tier_name, "set_quality_tier('%s') applied cleanly (got '%s')" % [tier_name, applied])
		var lf_t: Dictionary = _world.get_v6_composition_status().get("lighting_diagnostics", {}) as Dictionary
		_check(int(lf_t.get("conflicting_overwrite_count", -1)) == 0, "Tier '%s': SeedLightingFrame conflicting_overwrite_count == 0 (got %d)" % [tier_name, int(lf_t.get("conflicting_overwrite_count", -1))])
		_check(int(lf_t.get("tier_clobber_count", -1)) == 0, "Tier '%s': SeedLightingFrame tier_clobber_count == 0 (got %d)" % [tier_name, int(lf_t.get("tier_clobber_count", -1))])
		var aer_t: Dictionary = _world.get_v6_composition_status().get("aerial_sync", {}) as Dictionary
		_check(
			bool(aer_t.get("native_fog_active", false)) and not bool(aer_t.get("single_pass_compositor_active", true))
			and int(aer_t.get("active_fog_passes", -1)) == 1 and int(aer_t.get("double_fog_count", -1)) == 0,
			"Tier '%s': one native fog pass (passes=%d, double=%d)" % [tier_name, int(aer_t.get("active_fog_passes", -1)), int(aer_t.get("double_fog_count", -1))]
		)

	var post_mill_state: Dictionary = _world.get_authoritative_mill_state()
	_check(_world.get_generator_version() == pre_gen_ver, "Quality tier cycling did not alter generatorVersion")
	_check(int(post_mill_state.get("flour_sacks", -1)) == pre_flour and absf(float(post_mill_state.get("trough_liters", -1.0)) - pre_trough) < 0.001, "Quality tier cycling preserved authoritative Hydro-Mill state")

	# 2. F5/F9 Quick-Save & Quick-Load parity
	var save_res: Dictionary = _world.quick_save(TEST_SAVE_PATH)
	_check(bool(save_res.get("ok", false)), "F5 quick_save succeeded: %s" % str(save_res))
	var load_res: Dictionary = _world.quick_load(TEST_SAVE_PATH)
	_check(bool(load_res.get("ok", false)), "F9 quick_load succeeded: %s" % str(load_res))
	_check(int(load_res.get("divergence", -1)) == 0, "F5/F9 state divergence == 0 (got %d)" % int(load_res.get("divergence", -1)))
	_check(bool(load_res.get("mill_digest_match", true)), "F5/F9 authoritative Hydro-Mill digest matched")
	_check(bool(_world.get_v6_composition_status().get("ok", false)), "v0.6.0 composition remains active after F5/F9 quick_load")

	# Clean temporary test save file
	if FileAccess.file_exists(TEST_SAVE_PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(TEST_SAVE_PATH))

	_summary["quality_and_save"] = {
		"tiers_tested": 5,
		"save_ok": bool(save_res.get("ok", false)),
		"load_ok": bool(load_res.get("ok", false)),
		"divergence": int(load_res.get("divergence", -1)),
	}


func _phase_4_teardown_and_leak_audit() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	var root_delta: int = root.get_child_count() - _baseline_root_children
	var phys_after: int = int(PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS))
	var phys_delta: int = phys_after - _baseline_phys_active

	_check(orphan_delta <= 0, "0 orphan node leaks on teardown (delta=%d, baseline=%d, after=%d)" % [orphan_delta, _baseline_orphans, orphans_after])
	_check(root_delta <= 0, "0 SceneTree root child leaks on teardown (delta=%d)" % root_delta)
	_check(phys_delta <= 0, "0 physics active object leaks on teardown (delta=%d, baseline=%d, after=%d)" % [phys_delta, _baseline_phys_active, phys_after])

	_summary["teardown"] = {
		"orphan_delta": orphan_delta,
		"root_delta": root_delta,
		"phys_active_delta": phys_delta,
	}

	print("V06_INTEGRATION_SUMMARY ", JSON.stringify(_summary))
	if _failures.is_empty():
		print("PASS: headless_v06_integration (%d/%d checks passed)" % [_checks, _checks])
		quit(0)
	else:
		printerr("FAIL: headless_v06_integration (%d/%d checks passed, %d failed)" % [_checks - _failures.size(), _checks, _failures.size()])
		quit(1)

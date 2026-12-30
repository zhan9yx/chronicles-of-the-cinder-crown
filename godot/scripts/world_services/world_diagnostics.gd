class_name WorldDiagnostics
extends "res://scripts/world_services/world_service_base.gd"

const V5CapitalMasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")

## Service 11/11: Read-only runtime telemetry, readiness audits, orphan node
## monitoring, performance telemetry handle ownership, and health alert
## aggregation across all sibling services.

# M1-11 canonical state keys
var _sample_count: int = 0
var _last_tick_observed: int = -1
var _health_alerts: Array[Dictionary] = []

# Single-owner v0.4 performance telemetry handle & M4-02 PerfCapture session bridge
var _perf_telemetry_v2: Node = null
var _using_v04_perf_telemetry: bool = false
var _perf_capture: Node = null
var _last_perf_receipt: Dictionary = {}


func get_service_id() -> StringName:
	return &"world_diagnostics"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"diagnostics.sample_count",
		"diagnostics.last_tick_observed",
		"diagnostics.health_alerts",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray([
		"world_bootstrap",
		"world_clock",
		"world_streaming",
		"world_save",
		"world_presentation",
	])


# ------------------------------------------------------------------------------
# M1-11 Service Contract API
# ------------------------------------------------------------------------------

func record_alert(code: String, detail: String) -> void:
	_health_alerts.append({
		"tick": _last_tick_observed,
		"code": code.strip_edges(),
		"detail": detail.strip_edges(),
	})


func get_orphan_node_count() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))


func collect_world_report() -> Dictionary:
	var clock: RefCounted = _context.get_service(&"world_clock") if _context != null else null
	var streaming: RefCounted = _context.get_service(&"world_streaming") if _context != null else null
	return {
		"sample_count": _sample_count,
		"last_tick_observed": _last_tick_observed,
		"alert_count": _health_alerts.size(),
		"orphan_node_count": get_orphan_node_count(),
		"clock_day": int(clock.call("get_world_day")) if clock != null and clock.has_method("get_world_day") else 1,
		"active_district": str(streaming.call("get_active_district_id")) if streaming != null and streaming.has_method("get_active_district_id") else "",
		"event_seq": _context.get_event_seq() if _context != null else 0,
	}


# ------------------------------------------------------------------------------
# Runtime Status, Readiness & Audit Aggregation (Migrated from SeedWorldMain)
# ------------------------------------------------------------------------------

func get_hydro_alignment_diagnostics() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var anchor_pos: Vector3 = w.hydro_anchor.global_position if w.hydro_anchor != null else Vector3.ZERO
	var gate_mesh: Node3D = w.hydro_anchor.get_node_or_null("SluiceGate/GateMesh") as Node3D if w.hydro_anchor != null else null
	var gate_pos: Vector3 = gate_mesh.global_position if gate_mesh != null else (w.sluice_gate.global_position if w.sluice_gate != null else Vector3.ZERO)
	var bucket_mesh: Node3D = w.hydro_anchor.get_node_or_null("BucketController/ProceduralBucket") as Node3D if w.hydro_anchor != null else null
	var bucket_pos: Vector3 = bucket_mesh.global_position if bucket_mesh != null else (w.bucket_controller.global_position if w.bucket_controller != null else Vector3.ZERO)
	var wheel_pos: Vector3 = w.waterwheel_rig.get_wheel_center() if w.waterwheel_rig != null else anchor_pos
	return {
		"hydro_anchor_pos": anchor_pos,
		"sluice_gate_mesh_pos": gate_pos,
		"bucket_mesh_pos": bucket_pos,
		"wheel_center_pos": wheel_pos,
		"sluice_dist_m": snappedf(gate_pos.distance_to(anchor_pos), 0.01),
		"bucket_dist_m": snappedf(bucket_pos.distance_to(anchor_pos), 0.01),
		"wheel_dist_m": snappedf(wheel_pos.distance_to(anchor_pos), 0.01),
	}


func get_runtime_status() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var v02: Dictionary = get_v02_status()
	return {
		"runtime_loaded": w._runtime_node != null and is_instance_valid(w._runtime_node),
		"save_loaded": w._save_node != null and is_instance_valid(w._save_node),
		"backend": str(w._runtime_backend_name),
		"tick": int(w.call("get_sim_tick")),
		"cmd_seq": int(w._cmd_seq),
		"submitted_cmd_count": int(w._submitted_cmd_count),
		"accepted_cmd_count": int(w._accepted_cmd_count),
		"rejected_cmd_count": int(w._rejected_cmd_count),
		"world_seed": int(w._world_seed),
		"selected_character_id": str(w._selected_character_id),
		"wearable_count": int(w._hero_wearable_count),
		"quality_tier": str(w._quality_tier),
		"district": str(w._active_district_id),
		"track_a3_world": bool(w._using_track_a3_world),
		"track_a3_ecology": bool(w._using_track_a3_ecology),
		"track_b4_terrain": bool(w._using_track_b4_terrain),
		"track_b6_audio": bool(w._using_track_b6_audio),
		"track_b7_dungeon": bool(w._using_track_b7_dungeon),
		"track_b8_destruction": bool(w._using_track_b8_destruction),
		"track_b8_economy": bool(w._using_track_b8_economy),
		"track_b9_society": bool(w._using_track_b9_society),
		"hydrator_active": w._hydrator != null,
		"hydrator_lru_capacity": int(w._hydrator.call("get_lru_capacity")) if (w._hydrator != null and w._hydrator.has_method("get_lru_capacity")) else 0,
		"catalog_spawner_active": w._catalog_spawner_registry != null and bool(w._catalog_spawner_summary.get("ok", false)),
		"catalog_registry_total": int(w._catalog_spawner_summary.get("total_count", 0)),
		"v02_horizon_attached": bool(v02.get("horizon_attached", false)),
		"v02_dioramas": int(v02.get("dioramas", 0)),
		"v02_dressed_props": int(v02.get("dressed_props", 0)),
		"v02_default_first_person": bool(v02.get("default_first_person", false)),
		"v02_living_npcs": int(v02.get("living_npcs", 0)),
		"v02_vessel_rig_active": bool(v02.get("vessel_rig_active", false)),
		"v02_atmosphere_active": bool(v02.get("atmosphere_v2_active", false)),
		"v02_world_pack_sdk_active": bool(v02.get("world_pack_sdk_active", false)),
		"v02_xpbd_cloth_active": bool(v02.get("xpbd_cloth_active", false)),
		"v04_vessel_helm_active": bool(w._using_v04_vessel_helm),
		"v04_wardrobe_sync_active": bool(w._using_v04_wardrobe_sync),
		"v04_district_streamer_active": w.call("get_district_streamer_v2") != null,
		"v04_combat_ecology_active": bool(w._using_v04_combat_ecology),
		"v04_perf_telemetry_active": _using_v04_perf_telemetry,
		"generatorVersion": int(w._generator_version),
		"sitePlanVersion": int(w._site_plan_version),
		"terrainPlanDigest": str(w.call("get_terrain_plan_digest")),
		"terrainEditRevision": int(w.call("get_terrain_edit_revision")),
		"cityLayoutRevision": int(w._city_layout_revision),
		"v5_relief_active": bool(w._v5_relief_active),
		"v6_composition_active": bool(w._v6_composition_active),
		"v6_refined_streaming_active": bool(w._v6_refined_streaming_active),
		"v7_visual_site_active": bool(w._v7_visual_site_active),
		"v7_site_revision": int(w._v7_site_revision_id),
		"v7_style_preset": str(w._v7_style_preset_code),
		"v7_shoreline_active": bool(w._v7_shoreline_active),
		"player_input_enabled": bool(w._player_input_enabled),
	}


func get_v6_composition_status() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "prepared": false, "mounted": false, "v6_refined_streaming_active": false}
	if w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime):
		var st: Dictionary = w._city_composition_runtime.get_status()
		st["v6_refined_streaming_active"] = bool(w._v6_refined_streaming_active)
		return st
	return {
		"ok": false,
		"prepared": false,
		"mounted": false,
		"v6_refined_streaming_active": bool(w._v6_refined_streaming_active),
	}


func get_active_lighting_frame() -> Dictionary:
	var w: Variant = _world()
	if w != null and w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime):
		var lf: Dictionary = w._city_composition_runtime.build_snapshot_lighting_frame(w)
		if not lf.is_empty():
			return lf
	return {}


func get_v5_relief_status() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var wg_cfg: bool = (
		w._world_gen_node != null
		and is_instance_valid(w._world_gen_node)
		and w._world_gen_node.has_method("is_relief_v5_configured")
		and bool(w._world_gen_node.call("is_relief_v5_configured"))
	)
	var hab_cfg: bool = (
		w._micro_landscape != null
		and is_instance_valid(w._micro_landscape)
		and w._micro_landscape.has_method("is_habitat_v5_configured")
		and bool(w._micro_landscape.call("is_habitat_v5_configured"))
	)
	var cam_far: float = w.player.camera.far if (w.player != null and w.player.camera != null) else 0.0
	return {
		"generatorVersion": int(w._generator_version),
		"sitePlanVersion": int(w._site_plan_version),
		"terrainPlanDigest": str(w.call("get_terrain_plan_digest")),
		"terrainEditRevision": int(w.call("get_terrain_edit_revision")),
		"cityLayoutRevision": int(w._city_layout_revision),
		"v5_relief_active": bool(w._v5_relief_active),
		"v6_composition_active": bool(w._v6_composition_active),
		"v6_refined_streaming_active": bool(w._v6_refined_streaming_active),
		"world_gen_configured": wg_cfg,
		"habitat_v5_configured": hab_cfg,
		"city_solution_ok": bool(w._v5_city_solution.get("ok", false)),
		"horizon_v5_active": w._v5_horizon != null and is_instance_valid(w._v5_horizon),
		"aerial_sync_ok": bool(w._v5_aerial_sync_report.get("ok", false)),
		"double_fog_eliminated": bool(w._v5_aerial_sync_report.get("double_fog_eliminated", false)),
		"camera_far_m": cam_far,
		"expected_camera_far_m": SeedPerfTelemetryV2.get_camera_far_for_tier(str(w._quality_tier)),
		"quality_tier": str(w._quality_tier),
		"player_input_enabled": bool(w._player_input_enabled),
		"init_order_trace": w._v5_init_order_trace.duplicate(),
	}


func get_lighting_diagnostics_v7() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var single_writer: Dictionary = SeedLightingFrame.audit_single_writer_integrity(w.sun_light, w.world_env)
	var live_diag: Dictionary = SeedLightingFrame.get_diagnostics(w.world_env, w.sun_light)
	var eff_state: Dictionary = w.call("capture_effective_lighting_state") as Dictionary
	var last_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(w.world_env, w.sun_light)
	var grey_card: Dictionary = SeedLightingFrame.evaluate_grey_card_response(last_frame) if not last_frame.is_empty() else {}
	var backend: Dictionary = SeedLightingFrame.probe_rendering_backend()
	return {
		"active_style_preset": str(w._v7_style_preset_code),
		"active_ablation_id": str(w._v7_active_ablation_id),
		"available_presets": SeedLightingFrame.get_calibration_preset_names(),
		"available_ablations": SeedLightingFrame.get_ablation_profile_names(),
		"single_writer_audit": single_writer,
		"diagnostics": live_diag,
		"grey_card_response": grey_card,
		"effective_lighting_state": eff_state,
		"backend": backend,
	}


func get_v07_release_status() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var comp_status: Dictionary = get_v6_composition_status()
	var rev_alignment: Dictionary = w.call("_verify_v7_subsystem_revisions_aligned") as Dictionary
	var norm_report: Dictionary = w._city_composition_runtime.get_last_normalization_report() if (w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime)) else {}
	var cit_audit: Dictionary = w._city_composition_runtime.get_citadel_scale_audit() if (w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime)) else {}
	var arc_audit: Dictionary = w._city_composition_runtime.get_arcade_plinth_audit() if (w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime)) else {}
	var retired_records: Array[Dictionary] = []
	if w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime):
		retired_records.assign(w._city_composition_runtime.get_retired_legacy_records())
	var budget_telemetry: Dictionary = comp_status.get("visual_budget", {}) as Dictionary if (comp_status.get("visual_budget", null) is Dictionary) else {}
	var aerial_sync: Dictionary = comp_status.get("aerial_sync", w._v5_aerial_sync_report) as Dictionary
	var shoreline_rep: Dictionary = comp_status.get("shoreline_report", {}) as Dictionary if (comp_status.get("shoreline_report", null) is Dictionary) else {}
	var lighting_diag: Dictionary = get_lighting_diagnostics_v7()
	var backend: Dictionary = lighting_diag.get("backend", SeedLightingFrame.probe_rendering_backend()) as Dictionary
	var readiness: Dictionary = w.call("get_visual_readiness") as Dictionary

	var retired_ids: Dictionary = {}
	for rec: Dictionary in retired_records:
		retired_ids[str(rec.get("legacy_id", ""))] = true
	var legacy_harbor_planes_retired: bool = (
		(not bool(w.call("_has_legacy_harbor_plane_nodes")))
		and retired_ids.has("HarborChannelWater")
		and retired_ids.has("OuterSeaHorizonWater")
	)

	var double_fog_zero: bool = int(aerial_sync.get("double_fog_count", 1)) == 0 and int(aerial_sync.get("active_fog_passes", 0)) == 1
	var bearing_ok: bool = bool(w._v7_bearing_audit.get("non_rejection_ok", w._v7_bearing_audit.get("ok", false)))
	var geometry_verified: bool = (
		bool(w._v7_visual_site_active)
		and bool(rev_alignment.get("ok", false))
		and bool(norm_report.get("ok", false))
		and bool(cit_audit.get("ok", false))
		and bool(arc_audit.get("ok", false))
		and bearing_ok
		and bool(w._v7_shoreline_active)
		and legacy_harbor_planes_retired
		and double_fog_zero
	)

	var tour_rec: Dictionary = w.call("get_visual_tour_v7_receipt") as Dictionary
	var tour_backend: String = str(tour_rec.get("proof_backend", "dummy_headless"))
	var native_visual_verified: bool = (
		str(tour_rec.get("status", "")) == "completed"
		and bool(tour_rec.get("native_godot_forward_plus", false))
		and (not bool(tour_rec.get("is_mock_test", true)))
		and (tour_backend == "godot_native_forward_plus" or tour_backend == "native_godot_forward_plus")
		and int(tour_rec.get("captures_completed", 0)) >= 4
	)
	var can_claim_60fps: bool = bool(budget_telemetry.get("can_claim_60fps", false))
	var char_v2_preserved: bool = (w._hero_avatar_rig_v2 != null and is_instance_valid(w._hero_avatar_rig_v2) and w._character_save_adapter != null)

	return {
		"schema_version": "seed_v07_release_status_v1",
		"v07_visual_site_active": bool(w._v7_visual_site_active),
		"geometry_verified": geometry_verified,
		"native_visual_verified": native_visual_verified,
		"native_visual_pending": not native_visual_verified,
		"high_60fps_verified": can_claim_60fps,
		"native_gpu_performance_pending": not can_claim_60fps,
		"proof_backend": str(backend.get("proof_backend", "dummy_headless")),
		"native_godot_forward_plus": bool(backend.get("native_godot_forward_plus", false)),
		"site_revision": int(w._v7_site_revision_id),
		"site_revision_detail": w._v7_site_revision_dict.duplicate(true),
		"revisions": w._v7_unified_revisions.duplicate(true),
		"revisions_alignment": rev_alignment,
		"style_preset": str(w._v7_style_preset_code),
		"active_ablation_id": str(w._v7_active_ablation_id),
		"quality_tier": str(w._quality_tier),
		"retired_legacy_count": retired_records.size(),
		"retired_legacy_records": retired_records,
		"legacy_harbor_planes_retired": legacy_harbor_planes_retired,
		"shoreline_active": bool(w._v7_shoreline_active),
		"shoreline_report": shoreline_rep,
		"bearing_audit": w._v7_bearing_audit.duplicate(true),
		"v7_site_summary": (w._v7_site_solution.get("summary", {}) as Dictionary).duplicate(true) if (w._v7_site_solution.get("summary", null) is Dictionary) else {},
		"citadel_scale_audit": cit_audit,
		"arcade_plinth_audit": arc_audit,
		"normalization_ok": bool(norm_report.get("ok", false)),
		"ground_material_binding": w._v7_last_ground_bind_report.duplicate(true),
		"lighting_diagnostics": lighting_diag,
		"aerial_sync": aerial_sync,
		"budget_telemetry": budget_telemetry,
		"visual_readiness": readiness,
		"locked_hero_cameras": w.call("get_locked_hero_cameras_v7"),
		"visual_tour_status": w.call("get_visual_tour_v7_status"),
		"character_v2_preserved": char_v2_preserved,
	}


func get_v04_status() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var helm_hud: Dictionary = {}
	var gangplank_dep: bool = false
	if bool(w._using_v04_vessel_helm) and w._vessel_helm_ctrl != null and is_instance_valid(w._vessel_helm_ctrl):
		if w._vessel_helm_ctrl.has_method("get_sailing_hud_state"):
			helm_hud = w._vessel_helm_ctrl.call("get_sailing_hud_state") as Dictionary
		if w._vessel_helm_ctrl.has_method("is_gangplank_deployed"):
			gangplank_dep = bool(w._vessel_helm_ctrl.call("is_gangplank_deployed"))
	var wardrobe_snap: Dictionary = {}
	if bool(w._using_v04_wardrobe_sync) and w._wardrobe_1p_sync != null and is_instance_valid(w._wardrobe_1p_sync) and w._wardrobe_1p_sync.has_method("get_wardrobe_snapshot"):
		wardrobe_snap = w._wardrobe_1p_sync.call("get_wardrobe_snapshot") as Dictionary
	var ds_metrics: Dictionary = {}
	if w._world_stream != null and is_instance_valid(w._world_stream) and w._world_stream.has_method("get_streaming_metrics"):
		ds_metrics = w._world_stream.call("get_streaming_metrics") as Dictionary
	var ce_diag: Dictionary = {}
	if bool(w._using_v04_combat_ecology) and w._combat_ecology_loop != null and is_instance_valid(w._combat_ecology_loop) and w._combat_ecology_loop.has_method("get_diagnostics"):
		ce_diag = w._combat_ecology_loop.call("get_diagnostics") as Dictionary
	var perf_snap: Dictionary = {}
	if _using_v04_perf_telemetry and _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2) and _perf_telemetry_v2.has_method("sample_telemetry"):
		perf_snap = _perf_telemetry_v2.call("sample_telemetry") as Dictionary
	return {
		"vessel_helm_active": bool(w._using_v04_vessel_helm) and w._vessel_helm_ctrl != null and is_instance_valid(w._vessel_helm_ctrl),
		"gangplank_deployed": gangplank_dep,
		"sailing_mode": str(helm_hud.get("mode", "unboarded")),
		"wardrobe_sync_active": bool(w._using_v04_wardrobe_sync) and w._wardrobe_1p_sync != null and is_instance_valid(w._wardrobe_1p_sync),
		"wardrobe_equipped_slots": (wardrobe_snap.get("equipped_slots", {}) as Dictionary).duplicate(true),
		"wardrobe_fp_synced_meshes": int(wardrobe_snap.get("fp_synced_mesh_count", 0)),
		"district_streamer_active": bool(ds_metrics.get("attached", false)),
		"district_primary_zone": str(ds_metrics.get("primary_zone", "")),
		"district_thrash_count": int(ds_metrics.get("thrash_count", -1)),
		"combat_ecology_active": bool(w._using_v04_combat_ecology) and w._combat_ecology_loop != null and is_instance_valid(w._combat_ecology_loop),
		"combat_tracked_creatures": int(ce_diag.get("tracked_creatures", 0)),
		"combat_dignity_violations": int(ce_diag.get("dignity_violations_blocked", 0)),
		"perf_telemetry_active": _using_v04_perf_telemetry and _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2),
		"perf_quality_tier": str(perf_snap.get("quality_tier", str(w._quality_tier))),
		"perf_sim_invariants": (perf_snap.get("sim_invariants", {}) as Dictionary).duplicate(true),
	}


func get_v02_status() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var horizon_attached: bool = false
	if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("get_horizon"):
		var hz: Variant = w._terrain_streamer.call("get_horizon")
		horizon_attached = (hz != null and is_instance_valid(hz))
	var diorama_count: int = 0
	var scatter_total_count: int = 0
	if w._micro_landscape != null and is_instance_valid(w._micro_landscape):
		if w._micro_landscape.has_method("get_dioramas"):
			diorama_count = (w._micro_landscape.call("get_dioramas") as Array).size()
		if w._micro_landscape.has_method("get_stats"):
			var ml_st: Dictionary = w._micro_landscape.call("get_stats") as Dictionary
			scatter_total_count = int(ml_st.get("scatter_total_count", 0))
	var world_stats: Dictionary = w._world_layout_cache.get("stats", {}) as Dictionary
	var dressed_props: int = int(world_stats.get("dressed_prop_count", 0))
	var cobble_shader_active: bool = bool(world_stats.get("cobble_shader_active", false))
	var hub_diag: Dictionary = {}
	if w._subsystem_hub != null and is_instance_valid(w._subsystem_hub) and w._subsystem_hub.has_method("get_diagnostics"):
		hub_diag = w._subsystem_hub.call("get_diagnostics") as Dictionary
	var vessel_metrics: Dictionary = {}
	if w._vessel_wind_rig != null and is_instance_valid(w._vessel_wind_rig) and w._vessel_wind_rig.has_method("get_vessel_metrics"):
		vessel_metrics = w._vessel_wind_rig.call("get_vessel_metrics") as Dictionary
	var water_style: int = 0
	if w._atmosphere_v2 != null and is_instance_valid(w._atmosphere_v2) and w._atmosphere_v2.has_method("get_water_render_style"):
		water_style = int(w._atmosphere_v2.call("get_water_render_style"))
	return {
		"horizon_attached": horizon_attached,
		"dioramas": diorama_count,
		"scatter_total_count": scatter_total_count,
		"prop_dresser_v7_active": bool(w._prop_dresser_v7_active) and w._prop_dresser != null and is_instance_valid(w._prop_dresser),
		"wilderness_chunks_active": w._wilderness_dressed_chunks.size(),
		"dressed_props": dressed_props,
		"cobble_shader_active": cobble_shader_active,
		"default_first_person": w.player.is_first_person() if (w.player != null and w.player.has_method("is_first_person")) else false,
		"eye_height_m": w.player.get_eye_height() if (w.player != null and w.player.has_method("get_eye_height")) else 0.0,
		"camera_fov_deg": w.player.get_camera_fov() if (w.player != null and w.player.has_method("get_camera_fov")) else 0.0,
		"living_npcs": int(hub_diag.get("living_npc_count", 0)),
		"activated_rust_modules": int(hub_diag.get("activated_rust_module_count", 0)),
		"activated_godot_scripts": int(hub_diag.get("activated_godot_script_count", 0)),
		"vessel_rig_active": bool(w._using_v02_vessel) and w._vessel_wind_rig != null and is_instance_valid(w._vessel_wind_rig),
		"vessel_preset": str(vessel_metrics.get("preset", "")),
		"vessel_length_m": float(vessel_metrics.get("length_m", 0.0)),
		"atmosphere_v2_active": bool(w._using_v02_atmosphere) and w._atmosphere_v2 != null and is_instance_valid(w._atmosphere_v2),
		"water_render_style": water_style,
		"world_pack_sdk_active": bool(w._using_v02_world_pack_sdk) and w._world_pack_sdk != null and is_instance_valid(w._world_pack_sdk),
		"xpbd_cloth_active": bool(w._using_v02_xpbd_cloth),
		"xpbd_penetrations": int(w._hero_xpbd_last_audit.get("penetrating_count", 0)),
	}


func get_convergence_telemetry() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var terrain_stats: Dictionary = w._terrain_streamer.call("get_stats") as Dictionary if (w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("get_stats")) else {}
	var audio_stats: Dictionary = w._audio_director.call("get_audio_stats") as Dictionary if (w._audio_director != null and is_instance_valid(w._audio_director) and w._audio_director.has_method("get_audio_stats")) else {}
	var macro_sum: Dictionary = w._dungeon_delve.call("get_macro_world_summary") as Dictionary if (w._dungeon_delve != null and is_instance_valid(w._dungeon_delve) and w._dungeon_delve.has_method("get_macro_world_summary")) else {}
	var dest_stats: Dictionary = w._destruction_fire.call("get_runtime_stats") as Dictionary if (w._destruction_fire != null and is_instance_valid(w._destruction_fire) and w._destruction_fire.has_method("get_runtime_stats")) else {}
	var econ_stats: Dictionary = w._station_economy.call("get_economy_stats") as Dictionary if (w._station_economy != null and is_instance_valid(w._station_economy) and w._station_economy.has_method("get_economy_stats")) else {}
	var b4_chunk_count: int = int(terrain_stats.get("chunk_count", w._terrain_streamer.call("get_chunk_count") if (w._terrain_streamer != null and w._terrain_streamer.has_method("get_chunk_count")) else 0))
	var b4_edit_count: int = int(w._terrain_streamer.call("get_edit_count")) if (w._terrain_streamer != null and w._terrain_streamer.has_method("get_edit_count")) else 0
	var b4_rust_active: bool = bool(terrain_stats.get("rust_world_gen_active", false))
	if bool(w._v5_relief_active):
		if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("get_relief_streaming_stats"):
			var r_st: Dictionary = w._terrain_streamer.call("get_relief_streaming_stats") as Dictionary
			var active_ring_tiles: int = int(r_st.get("loaded_tiles", 0)) + int(r_st.get("pending_tiles", 0)) + int(r_st.get("staging_tiles", 0))
			b4_chunk_count = maxi(b4_chunk_count, active_ring_tiles)
		b4_edit_count = maxi(b4_edit_count, maxi(w._v5_relief_edits.size(), int(w.call("get_terrain_edit_revision"))))
		b4_rust_active = b4_rust_active or (w._world_gen_node != null and is_instance_valid(w._world_gen_node))
	return {
		"b4_terrain_active": bool(w._using_track_b4_terrain),
		"b4_chunk_count": b4_chunk_count,
		"b4_edit_count": b4_edit_count,
		"b4_rust_world_gen": b4_rust_active,
		"b6_audio_active": bool(w._using_track_b6_audio),
		"b6_cue_count": int(audio_stats.get("cue_count", 0)),
		"b6_ambience_beds": int(audio_stats.get("ambience_bed_count", 0)),
		"b6_total_sfx_played": int(audio_stats.get("total_sfx_played", 0)),
		"b7_dungeon_active": bool(w._using_track_b7_dungeon),
		"b7_in_dungeon": bool(w._dungeon_delve.call("is_in_dungeon")) if (w._dungeon_delve != null and w._dungeon_delve.has_method("is_in_dungeon")) else false,
		"b7_current_floor": int(w._dungeon_delve.call("get_current_floor")) if (w._dungeon_delve != null and w._dungeon_delve.has_method("get_current_floor")) else 0,
		"b7_backend": str(w._dungeon_delve.call("get_backend_name")) if (w._dungeon_delve != null and w._dungeon_delve.has_method("get_backend_name")) else "",
		"b7_chapter_title": str(macro_sum.get("chapter_title_zh", "")),
		"b8_destruction_active": bool(w._using_track_b8_destruction),
		"b8_destructible_count": int(dest_stats.get("prop_total", 0)),
		"b8_banner_count": int(dest_stats.get("cloth_banner_count", dest_stats.get("banner_count", 0))),
		"b8_active_fire_cells": int(dest_stats.get("active_fire_cells", 0)),
		"b8_economy_active": bool(w._using_track_b8_economy),
		"b8_station_count": int(econ_stats.get("station_nodes", 0)),
		"b8_recipe_count": int(econ_stats.get("recipe_count", 0)),
		"b8_estate_tier": int(econ_stats.get("estate_tier", 1)),
		"b9_society_active": bool(w._using_track_b9_society),
		"b9_schedule_npc_count": w._npc_schedule_targets.size(),
		"b9_faction_count": w._last_society_factions.size(),
		"b9_rumor_count": w._last_society_rumors.size(),
	}


func get_hydration_summary() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {}
	var counts: Dictionary = {"catalog": 0, "m1_samples": 0, "spike": 0, "fallback": 0}
	if w._hydrator != null and w._hydrator.has_method("get_hydration_counts"):
		var raw_counts: Variant = w._hydrator.call("get_hydration_counts")
		if raw_counts is Dictionary:
			counts = (raw_counts as Dictionary).duplicate(true)
	var world_stats: Dictionary = w._world_layout_cache.get("stats", {}) as Dictionary
	return {
		"counts": counts,
		"catalog": int(counts.get("catalog", 0)),
		"m1_samples": int(counts.get("m1_samples", 0)),
		"spike": int(counts.get("spike", 0)),
		"fallback": int(counts.get("fallback", 0)),
		"world_sources": (world_stats.get("hydrated_sources", {}) as Dictionary).duplicate(true),
		"ecology_sources": (w._ecology_pop_cache.get("hydrated_sources", w._ecology_pop_cache.get("hydrated_stats", {})) as Dictionary).duplicate(true),
		"landmark_count": int(world_stats.get("landmark_count", 0)),
		"kit_placement_count": int(world_stats.get("kit_placement_count", 0)),
		"v1_building_count": int(world_stats.get("v1_building_count", 0)),
		"prop_count": int(world_stats.get("prop_count", 0)),
		"npc_count": int(w._ecology_pop_cache.get("npc_count", 0)),
		"creature_count": int(w._ecology_pop_cache.get("creature_count", 0)),
	}


func get_rd_lifetime_counts() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"mpm_total": 0, "compositor_total": 0, "atmo_total": 0, "weather_total": 0}
	var mpm_counts: Dictionary = w.mpm_controller.get_rd_lifetime_counts() if (w.mpm_controller != null and is_instance_valid(w.mpm_controller)) else {}
	var comp_counts: Dictionary = w._compositor_effect.get_lifetime_counts() if w._compositor_effect != null else {}
	return {
		"mpm_total": int(mpm_counts.get("total", 0)),
		"compositor_total": int(comp_counts.get("total", 0)),
		"atmo_total": w.atmo_ctrl.get_tracked_rid_count() if (w.atmo_ctrl != null and is_instance_valid(w.atmo_ctrl)) else 0,
		"weather_total": w.weather_vol.get_tracked_rid_count() if (w.weather_vol != null and is_instance_valid(w.weather_vol)) else 0,
	}


func get_city_wilderness_richness_status() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false}
	var ml_stats: Dictionary = w._micro_landscape.call("get_stats") as Dictionary if (w._micro_landscape != null and is_instance_valid(w._micro_landscape) and w._micro_landscape.has_method("get_stats")) else {}
	var dioramas_arr: Array = w._micro_landscape.call("get_dioramas") as Array if (w._micro_landscape != null and is_instance_valid(w._micro_landscape) and w._micro_landscape.has_method("get_dioramas")) else []
	var habitat_cfg: bool = bool(w._micro_landscape.call("is_habitat_v5_configured")) if (w._micro_landscape != null and is_instance_valid(w._micro_landscape) and w._micro_landscape.has_method("is_habitat_v5_configured")) else false
	var pd_stats: Dictionary = w._prop_dresser.get_dresser_stats() if (w._prop_dresser != null and is_instance_valid(w._prop_dresser)) else {}

	var cd_v7_active: bool = false
	if w._world_stream != null and is_instance_valid(w._world_stream) and w._world_stream.has_method("get_city_dresser"):
		var cd_v: Variant = w._world_stream.call("get_city_dresser")
		if cd_v is SeedCityDresser and is_instance_valid(cd_v):
			cd_v7_active = (cd_v as SeedCityDresser).is_prop_placement_v7_active()

	var wild_biomes: Dictionary = {}
	var wild_max_dc: int = 0
	var wild_placements: int = 0
	for ckey_v: Variant in w._wilderness_dressed_chunks.keys():
		var wrec: Dictionary = w._wilderness_dressed_chunks[ckey_v] as Dictionary
		wild_biomes[str(wrec.get("biome_id", "unknown"))] = true
		wild_max_dc = maxi(wild_max_dc, int(wrec.get("static_draw_calls", 0)))
		wild_placements += int(wrec.get("placement_count", 0))

	return {
		"ok": true,
		"diorama_count": dioramas_arr.size(),
		"diorama_archetype_diversity": int(ml_stats.get("archetype_diversity", 0)),
		"scatter_total_count": int(ml_stats.get("scatter_total_count", 0)),
		"habitat_v5_configured": habitat_cfg,
		"prop_dresser_v7_active": bool(w._prop_dresser_v7_active) and w._prop_dresser != null and is_instance_valid(w._prop_dresser),
		"city_dresser_v7_active": cd_v7_active,
		"capital_districts_dressed": int(w._prop_dresser_capital_summary.get("districts_dressed", 0)),
		"capital_v7_placements": int(w._prop_dresser_capital_summary.get("total_placements", 0)),
		"capital_max_static_draw_calls": int(w._prop_dresser_capital_summary.get("max_static_draw_calls", 0)),
		"registered_interior_buildings": int(w._prop_dresser_capital_summary.get("registered_interior_count", 0)),
		"hydrated_interior_buildings": int(pd_stats.get("hydrated_building_count", 0)),
		"surface_loot_chests_count": w._surface_loot_chest_records.size(),
		"prop_dresser_combined_digest": w._prop_dresser.get_combined_digest() if (w._prop_dresser != null and is_instance_valid(w._prop_dresser)) else "",
		"wilderness_active_chunk_count": w._wilderness_dressed_chunks.size(),
		"wilderness_active_biomes": wild_biomes.keys(),
		"wilderness_active_placements": wild_placements,
		"wilderness_max_static_draw_calls": wild_max_dc,
		"wilderness_chunks_hydrated_total": int(w._wilderness_chunks_hydrated_total),
		"wilderness_chunks_dehydrated_total": int(w._wilderness_chunks_dehydrated_total),
		"wilderness_registry_picks_total": int(w._wilderness_registry_picks_total),
		"wilderness_regions": w.call("wilderness_stream_status"),
		"fallback_box_count": int(pd_stats.get("fallback_box_count", 0)),
		"dry_fluid_violations": int(pd_stats.get("dry_fluid_violations", 0)),
	}


func _ensure_perf_capture() -> Node:
	if _perf_capture != null and is_instance_valid(_perf_capture):
		return _perf_capture
	var pc_script: Script = load("res://scripts/perf_capture.gd") as Script
	if pc_script == null:
		return null
	var inst: Node = pc_script.new() as Node
	if inst == null:
		return null
	inst.name = "M4PerfCapture"
	_perf_capture = inst
	var w: Variant = _world()
	if _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
		attach_owned_node(_perf_capture, _context.world_root)
	if w != null and _perf_capture.has_method("bind_capture_targets"):
		var vp: Viewport = w.get_viewport() if w.has_method("get_viewport") else null
		_perf_capture.call("bind_capture_targets", w, vp)
	return _perf_capture


func begin_perf_session(options: Dictionary = {}) -> Dictionary:
	var pc: Node = _ensure_perf_capture()
	if pc == null or not pc.has_method("begin_session"):
		return {"ok": false, "reason": "perf_capture_unavailable"}
	var opts: Dictionary = options.duplicate(true)
	if not opts.has("quality_tier") and _world() != null:
		opts["quality_tier"] = str(_world()._quality_tier)
	return pc.call("begin_session", opts) as Dictionary


func record_perf_frame(cpu_frame_ms: float, gpu_frame_ms: Variant = "unknown", breakdown: Dictionary = {}) -> void:
	if _perf_capture == null or not is_instance_valid(_perf_capture):
		return
	if _perf_capture.has_method("record_frame"):
		_perf_capture.call("record_frame", cpu_frame_ms, gpu_frame_ms, breakdown)


func finish_perf_session() -> Dictionary:
	if _perf_capture == null or not is_instance_valid(_perf_capture) or not _perf_capture.has_method("finish_session"):
		return {}
	_last_perf_receipt = _perf_capture.call("finish_session") as Dictionary
	var pres: RefCounted = _peer(&"world_presentation")
	if pres != null and pres.has_method("update_perf_debug_overlay"):
		pres.call("update_perf_debug_overlay", _last_perf_receipt)
	return _last_perf_receipt.duplicate(true)


func export_perf_receipt_json(out_path: String, receipt: Dictionary = {}) -> Error:
	var pc: Node = _ensure_perf_capture()
	if pc == null or not pc.has_method("export_perf_receipt_json") and not pc.has_method("export_receipt_json"):
		return ERR_UNAVAILABLE
	var payload: Dictionary = receipt if not receipt.is_empty() else _last_perf_receipt
	if pc.has_method("export_receipt_json"):
		return int(pc.call("export_receipt_json", out_path, payload)) as Error
	return ERR_UNAVAILABLE


func get_last_perf_receipt() -> Dictionary:
	return _last_perf_receipt.duplicate(true)


func get_v5_visual_parity_status() -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var horizon_rd: Dictionary = w._svc_streaming.get_v5_horizon_readiness() if (w._svc_streaming != null and w._svc_streaming.has_method("get_v5_horizon_readiness")) else {}
	var ground_bind: Dictionary = w._v7_last_ground_bind_report.duplicate(true)
	var streetwalls: Dictionary = w._city_composition_runtime.get_v5_frontage_report() if (w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime) and w._city_composition_runtime.has_method("get_v5_frontage_report")) else {}

	var plaza_mat: Dictionary = {}
	var retaining_stats: Dictionary = {}
	if w._world_stream != null and is_instance_valid(w._world_stream):
		if w._world_stream.has_method("get_city_dresser"):
			var cd: Variant = w._world_stream.call("get_city_dresser")
			if cd != null and is_instance_valid(cd) and cd.has_method("get_stats"):
				var cd_st: Dictionary = cd.call("get_stats") as Dictionary
				var r6: Dictionary = cd_st.get("round6_city", {}) as Dictionary
				if r6.get("plaza_materialization", null) is Dictionary:
					plaza_mat = (r6["plaza_materialization"] as Dictionary).duplicate(true)
		var cap_mesh: Node = w._world_stream.get_node_or_null("CapitalTerraceMesh")
		if cap_mesh != null and cap_mesh.has_meta("retaining_articulation_stats"):
			retaining_stats = (cap_mesh.get_meta("retaining_articulation_stats", {}) as Dictionary).duplicate(true)

	var surface_ownership: Dictionary = {}
	if w._svc_streaming != null and w._svc_streaming._surface_patches != null and is_instance_valid(w._svc_streaming._surface_patches) and w._svc_streaming._surface_patches.has_method("get_ownership_stats"):
		surface_ownership = (w._svc_streaming._surface_patches.call("get_ownership_stats") as Dictionary).duplicate(true)

	var env_audit: Dictionary = w._svc_presentation.audit_v5_environment() if (w._svc_presentation != null and w._svc_presentation.has_method("audit_v5_environment")) else {}
	var rust_caps: Dictionary = {}
	if w._world_gen_node != null and is_instance_valid(w._world_gen_node) and w._world_gen_node.has_method("get_v5_parity_capabilities"):
		rust_caps = (w._world_gen_node.call("get_v5_parity_capabilities") as Dictionary).duplicate(true)
	var masterplan_status: Dictionary = get_capital_masterplan_status()

	var market_plaza: Dictionary = plaza_mat.get("market_plaza", {}) as Dictionary
	var sw_metrics: Dictionary = streetwalls.get("metrics", {}) as Dictionary
	var ok_all: bool = (
		bool(ground_bind.get("ok", false))
		and int(ground_bind.get("surface_array_layers", 0)) == 24
		and int(ground_bind.get("facade_array_layers", 0)) == 16
		and bool(ground_bind.get("isolated_arrays", false))
		and bool(streetwalls.get("mounted", false))
		and int(streetwalls.get("placement_count", 0)) > 0
		and bool(market_plaza.get("ok", false))
		and bool(env_audit.get("ok", false))
		and bool(masterplan_status.get("ok", false))
	)
	return {
		"ok": ok_all,
		"v5_01_horizon": horizon_rd,
		"v5_02_v5_13_materials": {
			"ok": bool(ground_bind.get("ok", false)),
			"surface_array_verdict": str(ground_bind.get("surface_array_verdict", "")),
			"surface_array_layers": int(ground_bind.get("surface_array_layers", 0)),
			"facade_array_verdict": str(ground_bind.get("facade_array_verdict", "")),
			"facade_array_layers": int(ground_bind.get("facade_array_layers", 0)),
			"isolated_arrays": bool(ground_bind.get("isolated_arrays", false)),
			"total_bound_count": int(ground_bind.get("total_bound_count", 0)),
		},
		"v5_07_streetwalls": {
			"mounted": bool(streetwalls.get("mounted", false)),
			"placement_count": int(streetwalls.get("placement_count", 0)),
			"commercial_coverage_ratio": float(sw_metrics.get("commercial_buildable_coverage_01", sw_metrics.get("commercial_coverage_ratio", 0.0))),
			"urban_coverage_ratio": float(sw_metrics.get("general_urban_buildable_coverage_01", sw_metrics.get("urban_coverage_ratio", 0.0))),
			"overall_coverage_ratio": float(sw_metrics.get("overall_buildable_coverage_01", 0.0)),
			"max_unplanned_gap_m": float(sw_metrics.get("max_unplanned_gap_m", 0.0)),
			"all_hard_gates_passed": bool(sw_metrics.get("all_hard_gates_passed", false)),
			"digest_hex": str(streetwalls.get("digest_hex", "")),
		},
		"v5_08_plaza": plaza_mat,
		"v5_09_retaining": retaining_stats,
		"v5_10_surface_ownership": surface_ownership,
		"v5_14_environment": env_audit,
		"v5_capital_masterplan": masterplan_status,
		"rust_v5_capabilities": rust_caps,
	}


func get_capital_masterplan_status() -> Dictionary:
	var mp: Dictionary = V5CapitalMasterplanLoader.load_masterplan()
	if mp.is_empty():
		return {
			"ok": false,
			"reason": "masterplan_missing_or_invalid",
			"procedural_fallback_allowed": false,
			"random_scatter_allowed": false,
		}
	var report: Dictionary = V5CapitalMasterplanLoader.validate_masterplan(mp)
	return {
		"ok": bool(report.get("ok", false)),
		"city_id": str(mp.get("cityId", "")),
		"blueprint_id": str(mp.get("blueprintId", "")),
		"procedural_fallback_allowed": bool(mp.get("proceduralFallbackAllowed", false)),
		"random_scatter_allowed": bool(mp.get("randomScatterAllowed", false)),
		"district_count": (mp.get("districts", []) as Array).size(),
		"road_count": (mp.get("roads", []) as Array).size(),
		"plaza_count": (mp.get("plazas", []) as Array).size(),
		"building_count": (mp.get("buildings", []) as Array).size(),
		"prop_count": (mp.get("props", []) as Array).size(),
		"camera_count": (mp.get("cameras", []) as Array).size(),
		"error_count": (report.get("errors", []) as Array).size(),
	}


func get_capital_masterplan_cameras() -> Array[Dictionary]:
	var mp: Dictionary = V5CapitalMasterplanLoader.load_masterplan()
	if mp.is_empty():
		return []
	return V5CapitalMasterplanLoader.get_masterplan_cameras(mp)


func cleanup_diagnostics_runtime() -> void:
	if _perf_capture != null and is_instance_valid(_perf_capture):
		if _perf_capture.has_method("cleanup"):
			_perf_capture.call("cleanup")
		if _perf_capture.get_parent() != null:
			_perf_capture.get_parent().remove_child(_perf_capture)
		_perf_capture.free()
	_perf_capture = null
	_last_perf_receipt.clear()
	if _perf_telemetry_v2 != null and is_instance_valid(_perf_telemetry_v2):
		if _perf_telemetry_v2.has_method("detach_and_cleanup"):
			_perf_telemetry_v2.call("detach_and_cleanup")
	_perf_telemetry_v2 = null
	_using_v04_perf_telemetry = false


# ------------------------------------------------------------------------------
# Unified Service Lifecycle
# ------------------------------------------------------------------------------

func _on_configure(_context: WorldContext) -> Error:
	_sample_count = 0
	_last_tick_observed = -1
	_health_alerts.clear()
	return OK


func _on_tick_simulation(tick: int) -> void:
	_last_tick_observed = tick
	_sample_count += 1


func _on_capture_state() -> Dictionary:
	return {
		"sample_count": _sample_count,
		"last_tick_observed": _last_tick_observed,
		"health_alerts": _health_alerts.duplicate(true),
	}


func _on_restore_state(data: Dictionary) -> Error:
	_sample_count = maxi(0, int(data.get("sample_count", 0)))
	_last_tick_observed = int(data.get("last_tick_observed", -1))
	_health_alerts.clear()
	for alert_v: Variant in (data.get("health_alerts", []) as Array):
		if alert_v is Dictionary:
			_health_alerts.append((alert_v as Dictionary).duplicate(true))
	return OK


func _on_shutdown() -> void:
	cleanup_diagnostics_runtime()

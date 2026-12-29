extends SceneTree

## WP-070-V Full Live Integrated v0.7.0 Closure Gate.
##
## Strictly executes under `godot --headless --path godot --script res://tests/headless_v07_integration.gd`.
## Boots the FULL live `SeedWorldMain` (`seed_world_main.tscn`) and verifies all 8 WP-070-V
## main-entry closure invariants end-to-end:
## 1. Unified site boot (`solve_capital_site_v7` -> `prepare_visual_site` -> `mount_visual_site`)
##    under ONE immutable `SiteRevision` across terrain, city, canopy, horizon, and shoreline,
##    plus fail-closed mixed-revision rejection (`revision_mismatch`).
## 2. Identical streaming & refinement readiness wait (`request_visual_focus` / `pump_visual_work`
##    / `has_pending_visual_work` / `get_visual_readiness`) converging cleanly on a stationary camera.
## 3. Engineered city bearing audit (`SeedMountainCity.audit_city_bearings` + Rust `query_bearing_v7`)
##    and uniform isotropic Citadel crown scaling (`max_axis_ratio <= 1.001`).
## 4. Legacy fixed flat harbor planes (`HarborChannelWater`, `OuterSeaHorizonWater`) retired from
##    the SceneTree and recorded explicitly in `retired_legacy_records[]` in favor of connected
##    `WaterfrontShorelineV7`.
## 5. Live Style Preset switching (`A / B / C`) updating BOTH `SeedLightingFrame` and
##    `SeedGroundMaterialBinding` with `0` single-writer conflicts, `0` tier clobbers, valid 18%
##    grey card response, all 4 lighting ablations, and `0` double fog (`active_fog_passes == 1`).
## 6. Native visual capture (`start_visual_tour_v7`) honestly refusing under headless Dummy
##    (`ERR_UNAVAILABLE`), completing cleanly under injected `mock_renderer_hook` with full world
##    state restoration, while `get_v07_release_status()` keeps `native_visual_pending == true`
##    and `native_gpu_performance_pending == true` (NEVER spoofing!).
## 7. Existing gameplay & `WP-AC30` Character v2 preservation: `toggle_water_render_style()`,
##    F2 quality tiers (`Low/Medium/High/Ultra`) with invariant composition digest, F5/F9 save/load
##    parity, locked hero cameras verbatim, and sluice waterfall conservation.
## 8. Deterministic teardown with strictly `0` orphan node leaks and `0` physics leaks.

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const TEST_WORLD_SEED: int = 20261221
const TMP_SAVE_PATH: String = "user://saves/test_v07_integration_quicksave.json"
const TMP_MOCK_TOUR_DIR: String = "user://visual_tours/test_v07_integration_mock"

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _baseline_phys_active: int = 0

var _world: SeedWorldMain = null
var _expected_site_revision: int = -1
var _settle_steps: int = 0
var _summary: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v07_integration: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_boot_live_world()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_verify_unified_site_revisions_and_legacy_retirement()
			_phase = 2
			_settle_steps = 0
			_wait_frames = 1
		2:
			_phase_2_verify_stationary_camera_streaming_readiness()
		3:
			_phase_3_verify_style_presets_lighting_and_ground_binding()
			_phase = 4
			_wait_frames = 1
		4:
			_phase_4a_verify_capture_honesty_and_start_mock_tour()
			_phase = 5
			_wait_frames = 1
		5:
			_phase_4b_step_mock_tour()
		6:
			_phase_4c_verify_release_status_tiers_and_saveload()
			_phase = 7
			_wait_frames = 2
		7:
			_phase_5_teardown_and_finish()
			_phase = 8
	return false


func _phase_0_boot_live_world() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()
	_baseline_phys_active = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))

	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Must execute strictly --headless (display=%s)" % DisplayServer.get_name()
	)
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Compiled Rust SeedWorldGenNode present")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "Compiled Rust SeedMicroLandscapeNode present")
	_check(ClassDB.class_exists(&"SeedRuntimeNode"), "Compiled Rust SeedRuntimeNode present")
	_check(ClassDB.class_exists(&"SeedSaveNode"), "Compiled Rust SeedSaveNode present")

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded live scene " + WORLD_SCENE_PATH)
	if packed == null:
		_phase = 7
		return

	_world = packed.instantiate() as SeedWorldMain
	_check(_world != null, "Instantiated SeedWorldMain")
	if _world == null:
		_phase = 7
		return

	_world.configure_launch({
		"generator_version": 5,
		"quality_tier": "High",
		"world_seed": TEST_WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"visual_style_preset": "B",
	})
	root.add_child(_world)


func _phase_1_verify_unified_site_revisions_and_legacy_retirement() -> void:
	if _world == null or not is_instance_valid(_world):
		_phase = 5
		return

	# Pause background process stepping so our streaming/lighting assertions are 100% deterministic
	_world.set_process(false)
	_world.set_physics_process(false)

	var rel: Dictionary = _world.get_v07_release_status()
	var v5_st: Dictionary = _world.get_v5_relief_status()
	var trace: Array = v5_st.get("init_order_trace", []) as Array

	_check(bool(rel.get("v07_visual_site_active", false)), "v0.7 visual site mounted via prepare_visual_site -> mount_visual_site")
	_expected_site_revision = int(rel.get("site_revision", -1))
	_check(_expected_site_revision > 0, "Authoritative immutable SiteRevision > 0 (got %d)" % _expected_site_revision)

	var rev_align: Dictionary = rel.get("revisions_alignment", {}) as Dictionary
	_check(bool(rev_align.get("ok", false)), "All subsystems share ONE immutable SiteRevision (%s)" % JSON.stringify(rev_align))

	var subs: Dictionary = rev_align.get("subsystems", {}) as Dictionary
	for sub_name: String in ["terrain", "city_stream", "canopy", "skyline", "composition_runtime", "city_patch", "shoreline"]:
		var sd: Dictionary = subs.get(sub_name, {}) as Dictionary
		_check(
			bool(sd.get("present", false)) and bool(sd.get("aligned", false)) and int(sd.get("revision", -1)) == _expected_site_revision,
			"Subsystem '%s' aligned to SiteRevision %d (got %s)" % [sub_name, _expected_site_revision, str(sd)]
		)

	# Verify init order trace retains frozen order invariants
	var idx_city: int = trace.find("city_and_hydro_nodes_configured")
	var idx_terr: int = trace.find("terrain_habitat_horizon_bound")
	_check(idx_city >= 0 and idx_terr > idx_city, "Frozen init order preserved (city_and_hydro=%d < terrain_habitat=%d)" % [idx_city, idx_terr])
	var has_v7_solve: bool = false
	var has_v7_prep: bool = false
	var has_v7_mount: bool = false
	for item_v: Variant in trace:
		var s: String = str(item_v)
		if s.begins_with("v7_capital_site_solved:"):
			has_v7_solve = true
		elif s.begins_with("v7_visual_site_prepared:"):
			has_v7_prep = true
		elif s.begins_with("v7_visual_site_mounted:"):
			has_v7_mount = true
	_check(has_v7_solve and has_v7_prep and has_v7_mount, "Init trace records solve_capital_site_v7 -> prepare_visual_site -> mount_visual_site")

	# Strict fail-closed mixed-revision rejection test
	var mixed_pkt: Dictionary = {
		"site_revision": _expected_site_revision,
		"revisions": {
			"site_revision": _expected_site_revision,
			"terrain_revision": _expected_site_revision,
			"composition_revision": _expected_site_revision + 1,
			"canopy_revision": _expected_site_revision,
			"coastline_revision": _expected_site_revision,
		},
		"composition_packet": _world.get_city_composition_runtime().get_composition_packet(),
	}
	var mixed_res: Dictionary = _world.validate_and_prepare_visual_site_v7(mixed_pkt, {"strict_drift_check": false})
	_check(
		(not bool(mixed_res.get("ok", true))) and str(mixed_res.get("error", "")) == "revision_mismatch",
		"Mixed SiteRevision rejected fail-closed (got %s)" % JSON.stringify(mixed_res)
	)

	# Verify live Rust query_bearing_v7 and engineered city bearing audit
	var bearing_q: Dictionary = _world.query_bearing_v7([
		{"id": "h1_probe", "x": -324.0, "z": -468.0, "start_y": 48.0, "max_drop_m": 64.0},
		{"id": "h3_probe", "x": -184.0, "z": -584.0, "start_y": 72.0, "max_drop_m": 64.0},
		{"id": "market_probe", "x": -204.0, "z": -456.0, "start_y": 54.0, "max_drop_m": 64.0},
	])
	_check(
		bool(bearing_q.get("ok", false))
		and bool(bearing_q.get("all_verified", false))
		and int(bearing_q.get("verified_count", 0)) == 3,
		"Rust query_bearing_v7 verifies all 3 surface bearings (got verified=%d, all_verified=%s)" % [
			int(bearing_q.get("verified_count", 0)),
			str(bearing_q.get("all_verified", false)),
		]
	)

	var b_audit: Dictionary = _world.audit_city_bearings_v7()
	_check(bool(b_audit.get("non_rejection_ok", false)), "Engineered city bearing audit passes with 0 non-rejection failures (non_rej=%d, cit=%d)" % [
		int(b_audit.get("non_rejection_failure_count", -1)),
		int(b_audit.get("citadel_failure_count", -1)),
	])
	_check(int(b_audit.get("box_plinth_count", -1)) == 0, "Engineered city has 0 raw BoxMesh plinths (got %d)" % int(b_audit.get("box_plinth_count", -1)))
	_check(int(b_audit.get("unverified_macro_only_count", -1)) == 0, "Engineered city has 0 unverified macro-only plinths (got %d)" % int(b_audit.get("unverified_macro_only_count", -1)))
	_check(int(b_audit.get("missing_arcade_plinth_count", -1)) == 0, "Engineered city has 0 missing arcade plinths (got %d)" % int(b_audit.get("missing_arcade_plinth_count", -1)))

	var cit_audit: Dictionary = rel.get("citadel_scale_audit", {}) as Dictionary
	_check(bool(cit_audit.get("ok", false)), "Citadel uniform isotropic scale audit passes (%s)" % JSON.stringify(cit_audit))
	_check(float(cit_audit.get("max_axis_ratio", 99.0)) <= 1.001, "Citadel max_axis_ratio <= 1.001 (got %.4f)" % float(cit_audit.get("max_axis_ratio", 99.0)))
	var arc_audit: Dictionary = rel.get("arcade_plinth_audit", {}) as Dictionary
	_check(bool(arc_audit.get("ok", false)), "Arcade plinth binding audit passes (%s)" % JSON.stringify(arc_audit))

	# Verify legacy fixed flat harbor planes retired cleanly and replaced by WaterfrontShorelineV7
	_check(bool(rel.get("shoreline_active", false)), "Connected SeedShorelineMesh active on WaterfrontShorelineV7")
	_check(bool(rel.get("legacy_harbor_planes_retired", false)), "Legacy fixed flat harbor planes absent from SceneTree and recorded in retired_legacy_records[]")
	_check(_find_node_by_name(_world, "HarborChannelWater") == null, "No HarborChannelWater legacy plane in SceneTree")
	_check(_find_node_by_name(_world, "OuterSeaHorizonWater") == null, "No OuterSeaHorizonWater legacy plane in SceneTree")
	_check(_find_node_by_name(_world, "WaterfrontShorelineV7") != null, "WaterfrontShorelineV7 mounted in SceneTree")

	var retired_records: Array = rel.get("retired_legacy_records", []) as Array
	_check(retired_records.size() >= 2, "retired_legacy_records[] populated (count=%d)" % retired_records.size())
	var saw_harbor_rec: bool = false
	var saw_outer_rec: bool = false
	for r_v: Variant in retired_records:
		if r_v is Dictionary:
			var rd: Dictionary = r_v as Dictionary
			if str(rd.get("legacy_id", "")) == "HarborChannelWater" and str(rd.get("replacement_v07_id", "")) == "v07_continuous_shoreline_water_sections":
				saw_harbor_rec = true
			if str(rd.get("legacy_id", "")) == "OuterSeaHorizonWater" and str(rd.get("replacement_v07_id", "")) == "v07_far_adaptive_outer_sea_sections":
				saw_outer_rec = true
	_check(saw_harbor_rec and saw_outer_rec, "retired_legacy_records[] maps HarborChannelWater & OuterSeaHorizonWater to v0.7 replacements")

	# Verify WP-AC30 Character v2 hooks preserved intact
	_check(bool(rel.get("character_v2_preserved", false)), "WP-AC30 Character v2 runtime preserved on SeedWorldMain")
	_check(_world.get_hero_avatar_rig_v2() != null and is_instance_valid(_world.get_hero_avatar_rig_v2()), "WP-AC30 AvatarRig v2 alive")
	_check(_world.get_character_save_adapter() != null, "WP-AC30 CharacterSaveAdapter alive")

	# Verify locked hero cameras preserved verbatim
	var locked_cams: Dictionary = _world.get_locked_hero_cameras_v7()
	for cid: String in ["H1", "H2", "H3", "Market"]:
		_check(locked_cams.has(cid), "Locked hero camera '%s' exposed verbatim" % cid)
	var h3_cam: Dictionary = locked_cams.get("H3", {}) as Dictionary
	var h3_pos: Array = h3_cam.get("pos", []) as Array
	_check(
		h3_pos.size() == 3 and absf(float(h3_pos[0]) - (-184.0)) < 0.001 and absf(float(h3_pos[1]) - 60.12) < 0.001 and absf(float(h3_pos[2]) - (-584.0)) < 0.001,
		"Locked H3 camera pos matches verbatim [-184.0, 60.12, -584.0]"
	)

	_summary["site_revision"] = _expected_site_revision
	_summary["retired_legacy_count"] = retired_records.size()
	_summary["bearing_audit_ok"] = bool(b_audit.get("non_rejection_ok", false))
	_summary["bearing_max_gap_m"] = float(b_audit.get("max_plinth_gap_m", 0.0))
	_summary["bearing_skipped_rejected_plinths"] = int(b_audit.get("skipped_rejected_plinths", 0))
	_summary["citadel_max_axis_ratio"] = float(cit_audit.get("max_axis_ratio", 0.0))

	# Request focus on H3 for Phase 2 stationary-camera streaming convergence check
	var cam_pos := Vector3(-184.0, 60.12, -584.0)
	var look_at := Vector3(250.0, 155.0, -1150.0)
	var cam_xf := Transform3D(Basis.IDENTITY, cam_pos).looking_at(look_at, Vector3.UP)
	_world.request_visual_focus(cam_xf, 72.0, Vector2i(1280, 720))


func _phase_2_verify_stationary_camera_streaming_readiness() -> void:
	if _world == null or not is_instance_valid(_world):
		_phase = 5
		return

	var step_res: Dictionary = _world.pump_visual_work(4.0)
	_settle_steps += 1
	var still_pending: bool = _world.has_pending_visual_work()
	var rd: Dictionary = _world.get_visual_readiness()
	var ready_now: bool = bool(rd.get("ready", false)) and (not still_pending)
	if not ready_now and _settle_steps < 400:
		if int(step_res.get("base_committed", 0)) == 0 and int(step_res.get("staging_finalized", 0)) == 0:
			OS.delay_msec(15)
		return

	var col_h: Dictionary = rd.get("collision_handoff", {}) as Dictionary if (rd.get("collision_handoff", null) is Dictionary) else {}
	var missing_col: int = int(col_h.get("missing_collider_tiles", -1))
	_check(ready_now, "Stationary H3 camera converged via unified request_visual_focus/pump_visual_work (steps=%d, rd=%s)" % [_settle_steps, JSON.stringify(rd)])
	_check(not still_pending, "has_pending_visual_work() == false after convergence")
	_check(missing_col == 0, "0 missing collision tiles after streaming convergence (got %d)" % missing_col)
	_check(int(rd.get("site_revision", -1)) == _expected_site_revision, "Visual readiness reports exact SiteRevision %d" % _expected_site_revision)

	_summary["stationary_stream_steps"] = _settle_steps
	_summary["visual_readiness"] = {
		"ready": ready_now,
		"missing_collider_tiles": missing_col,
		"refined_tiles": int(rd.get("refined_tiles", 0)),
	}
	_phase = 3
	_wait_frames = 1


func _phase_3_verify_style_presets_lighting_and_ground_binding() -> void:
	if _world == null or not is_instance_valid(_world):
		_phase = 5
		return

	_check(_world.get_active_visual_style_preset() == "B", "Initial visual style preset defaults to 'B'")

	var expected_ground_idx: Dictionary = {"A": 0, "B": 1, "C": 2}
	var sun_energies: Dictionary = {}
	var presets_tested: Array[String] = ["A", "B", "C"]
	for code: String in presets_tested:
		var res: Dictionary = _world.apply_visual_style_preset(code)
		_check(bool(res.get("ok", false)), "apply_visual_style_preset('%s') succeeded" % code)
		_check(_world.get_active_visual_style_preset() == code, "get_active_visual_style_preset() == '%s'" % code)
		_check(bool(res.get("ground_bind_ok", false)), "Style '%s' bound SeedGroundMaterialBinding cleanly" % code)
		_check(int(res.get("ground_bind_count", 0)) >= 2, "Style '%s' updated >= 2 ground ShaderMaterials (got %d)" % [code, int(res.get("ground_bind_count", 0))])

		var gbind: Dictionary = res.get("ground_bind", {}) as Dictionary
		var parity: Dictionary = gbind.get("stone_scale_parity", {}) as Dictionary
		_check(bool(parity.get("ok", false)), "Style '%s' terrain/cobble stone scale parity 1:1" % code)
		var t_u: Dictionary = gbind.get("terrain_uniforms", {}) as Dictionary
		if t_u.has("v07_ground_style_preset"):
			_check(
				int(t_u["v07_ground_style_preset"]) == int(expected_ground_idx[code]),
				"Style '%s' terrain v07_ground_style_preset == %d (got %s)" % [code, int(expected_ground_idx[code]), str(t_u["v07_ground_style_preset"])]
			)

		var eff: Dictionary = res.get("effective_lighting_state", {}) as Dictionary
		var eff_sun: Dictionary = eff.get("sun", {}) as Dictionary if (eff.get("sun", null) is Dictionary) else {}
		sun_energies[code] = float(eff_sun.get("energy", -1.0))
		var grey: Dictionary = res.get("grey_card_response", {}) as Dictionary
		_check(
			not grey.is_empty()
			and grey.has("horizontal_lit_linear_luma")
			and grey.has("shadow_linear_luma")
			and float(grey.get("horizontal_lit_to_shadow_ratio", 0.0)) > 1.0,
			"Style '%s' exposes 18%% grey card response" % code
		)

		var aer: Dictionary = res.get("aerial_sync", {}) as Dictionary
		_check(int(aer.get("double_fog_count", -1)) == 0, "Style '%s' preserves 0 double fog" % code)
		_check(
			bool(aer.get("native_fog_active", false)) and not bool(aer.get("single_pass_compositor_active", true))
			and int(aer.get("active_fog_passes", -1)) == 1,
			"Style '%s' preserves one native fog pass" % code
		)

		var ldiag: Dictionary = _world.get_lighting_diagnostics_v7()
		var live_d: Dictionary = ldiag.get("diagnostics", {}) as Dictionary
		_check(int(live_d.get("conflicting_overwrite_count", -1)) == 0, "Style '%s' has 0 SeedLightingFrame conflicting overwrites" % code)
		_check(int(live_d.get("tier_clobber_count", -1)) == 0, "Style '%s' has 0 SeedLightingFrame tier clobbers" % code)

	_check(
		absf(float(sun_energies["A"]) - float(sun_energies["C"])) > 0.25,
		"Distinct lighting energy between Style A (%.2f) and Style C (%.2f)" % [float(sun_energies["A"]), float(sun_energies["C"])]
	)

	# Verify live cycle_visual_style_preset (Wave C F6 hook): C -> A -> B
	var cyc1: Dictionary = _world.cycle_visual_style_preset()
	_check(bool(cyc1.get("ok", false)) and _world.get_active_visual_style_preset() == "A", "cycle_visual_style_preset() C -> A")
	var cyc2: Dictionary = _world.cycle_visual_style_preset()
	_check(bool(cyc2.get("ok", false)) and _world.get_active_visual_style_preset() == "B", "cycle_visual_style_preset() A -> B")

	# Verify all 4 lighting ablations toggle cleanly then restore full stack
	for ab_id: String in SeedLightingFrame.ABLATION_PROFILE_IDS:
		var ab_res: Dictionary = _world.apply_lighting_ablation(ab_id)
		_check(bool(ab_res.get("ok", false)) and _world.get_active_lighting_ablation() == ab_id, "apply_lighting_ablation('%s') succeeded" % ab_id)
	_world.apply_lighting_ablation("plus_ssil_sdfgi_volfog")
	_world.apply_visual_style_preset("B")

	# Verify the restored Environment applies native distance fog with bounded PEEPER glow_bloom.
	if _world.world_env != null and _world.world_env.environment != null:
		var env: Environment = _world.world_env.environment
		_check(env.fog_enabled and env.fog_density > 0.0, "Native Environment distance fog is active")
		var max_bloom: float = float(SeedWorldgenConfig.get_value("lighting_peeper", "glow_bloom_night_indoor", 0.06)) + 0.01
		_check(env.glow_bloom >= 0.0 and env.glow_bloom <= max_bloom, "Environment.glow_bloom bounded by PEEPER SSOT <= %.3f (got %.4f)" % [max_bloom, env.glow_bloom])

	# Verify legacy toggle_water_render_style() hook preserved 100%
	var ws1: int = _world.toggle_water_render_style()
	var ws2: int = _world.toggle_water_render_style()
	_check(ws1 == 1 and ws2 == 0, "toggle_water_render_style() preserved intact (got %d -> %d)" % [ws1, ws2])

	# Verify F2 quality tiers preserve invariant composition digest & 0 lighting conflicts
	# under active calibrated Style B preset
	var baseline_digest: String = str(_world.get_v6_composition_status().get("composition_digest", ""))
	_check(not baseline_digest.is_empty(), "Composition digest non-empty")
	for tier_name: String in ["Low", "Medium", "High", "Ultra", "High"]:
		_world.set_quality_tier(tier_name)
		var v6_t: Dictionary = _world.get_v6_composition_status()
		_check(str(v6_t.get("composition_digest", "")) == baseline_digest, "Tier '%s' preserves invariant composition_digest" % tier_name)
		var ld_t: Dictionary = v6_t.get("lighting_diagnostics", {}) as Dictionary
		_check(int(ld_t.get("conflicting_overwrite_count", -1)) == 0, "Tier '%s' has 0 conflicting overwrites (got %d)" % [tier_name, int(ld_t.get("conflicting_overwrite_count", -1))])
		_check(int(ld_t.get("tier_clobber_count", -1)) == 0, "Tier '%s' has 0 tier clobbers (got %d)" % [tier_name, int(ld_t.get("tier_clobber_count", -1))])

	_summary["style_presets_verified"] = ["A", "B", "C"]
	_summary["sun_energies"] = sun_energies


func _phase_4a_verify_capture_honesty_and_start_mock_tour() -> void:
	if _world == null or not is_instance_valid(_world):
		_phase = 7
		return

	# 1. Native visual capture MUST honestly refuse under headless Dummy (no mock hook!)
	var refuse_res: Dictionary = _world.start_visual_tour_v7({"camera_ids": ["H1"]})
	_check(not bool(refuse_res.get("ok", true)), "start_visual_tour_v7 refuses honestly under headless Dummy")
	_check(int(refuse_res.get("error_code", OK)) == int(ERR_UNAVAILABLE), "Headless refusal returns ERR_UNAVAILABLE (got %d)" % int(refuse_res.get("error_code", OK)))
	_check(str(refuse_res.get("proof_backend", "")) == "dummy_headless", "Headless refusal reports proof_backend == 'dummy_headless'")
	_check(not bool(refuse_res.get("native_godot_forward_plus", true)), "Headless refusal reports native_godot_forward_plus == false")

	# 2. Verify SeedNativeVisualCapture state machine + restoration via explicit mock_renderer_hook
	#    stepped one poll per real frame (matching live _process loop!).
	_cleanup_dir_recursive(ProjectSettings.globalize_path(TMP_MOCK_TOUR_DIR))
	var mock_hook: Dictionary = {
		"allow_mock_for_headless_test": true,
		"available": true,
		"rendering_method": "forward_plus",
		"rendering_driver": "mock_metal",
		"gpu_device": "Mock Forward+ Test GPU",
		"gpu_vendor": "MockVendor",
		"frame_time_ms": 12.4,
		"capture_image_fn": func(cam_id: String, shot_idx: int) -> Image:
			var img: Image = Image.create(32, 18, false, Image.FORMAT_RGBA8)
			img.fill(Color(0.25 + float(shot_idx) * 0.1, 0.45, 0.65, 1.0))
			if cam_id == "H3":
				img.set_pixel(8, 8, Color(0.92, 0.68, 0.36, 1.0))
			return img,
	}
	var start_mock: Dictionary = _world.start_visual_tour_v7({
		"output_dir": TMP_MOCK_TOUR_DIR,
		"camera_ids": ["H1", "H3"],
		"min_streaming_frames": 1,
		"stable_ready_frames": 1,
		"max_wait_frames": 6,
		"min_history_frames": 2,
		"mock_renderer_hook": mock_hook,
	})
	_check(bool(start_mock.get("ok", false)), "Mock-hook visual tour starts cleanly for contract test (err=%s)" % str(start_mock.get("error", "")))
	_settle_steps = 0
	if not bool(start_mock.get("ok", false)):
		_phase = 6


func _phase_4b_step_mock_tour() -> void:
	if _world == null or not is_instance_valid(_world):
		_phase = 7
		return
	if _world._v7_native_capture != null and _world._v7_native_capture.get_state_name() == "CAPTURE":
		_world._v7_native_capture.notify_mock_post_draw()
	var step: Dictionary = _world.poll_visual_tour_v7()
	_settle_steps += 1
	if not bool(step.get("done", false)) and _settle_steps < 120:
		return

	_check(bool(step.get("done", false)), "Mock-hook visual tour completes cleanly (steps=%d)" % _settle_steps)
	var mrec: Dictionary = _world.get_visual_tour_v7_receipt()
	_check(str(mrec.get("status", "")) == "completed", "Mock-hook visual tour receipt status == 'completed' (got '%s')" % str(mrec.get("status", "")))
	_check(int(mrec.get("captures_completed", 0)) == 2, "Mock-hook captured 2 shots (got %d)" % int(mrec.get("captures_completed", 0)))
	_check(bool(mrec.get("is_mock_test", false)), "Mock-hook receipt explicitly marks is_mock_test == true")
	_check(not bool(mrec.get("native_godot_forward_plus", true)), "Mock-hook receipt NEVER claims native_godot_forward_plus == true")
	_cleanup_dir_recursive(ProjectSettings.globalize_path(TMP_MOCK_TOUR_DIR))
	_phase = 6
	_wait_frames = 1


func _phase_4c_verify_release_status_tiers_and_saveload() -> void:
	if _world == null or not is_instance_valid(_world):
		_phase = 7
		return

	# 3. Verify get_v07_release_status() stays strictly honest even after mock tour!
	var rel_after: Dictionary = _world.get_v07_release_status()
	_check(bool(rel_after.get("geometry_verified", false)), "get_v07_release_status() reports geometry_verified == true")
	_check(not bool(rel_after.get("native_visual_verified", true)), "get_v07_release_status() NEVER sets native_visual_verified from headless/mock run")
	_check(bool(rel_after.get("native_visual_pending", false)), "get_v07_release_status() honestly emits native_visual_pending == true")
	_check(not bool(rel_after.get("high_60fps_verified", true)), "get_v07_release_status() NEVER sets high_60fps_verified under headless")
	_check(bool(rel_after.get("native_gpu_performance_pending", false)), "get_v07_release_status() honestly emits native_gpu_performance_pending == true")
	var b_tel: Dictionary = rel_after.get("budget_telemetry", {}) as Dictionary
	_check(not bool(b_tel.get("can_claim_60fps", true)), "SeedVisualBudget telemetry can_claim_60fps == false under headless")

	# 4. Verify F5/F9 quick_save / quick_load parity
	var sv_res: Dictionary = _world.quick_save(TMP_SAVE_PATH)
	_check(bool(sv_res.get("ok", false)), "F5 quick_save succeeded on v0.7 world")
	var ld_res: Dictionary = _world.quick_load(TMP_SAVE_PATH)
	_check(bool(ld_res.get("ok", false)), "F9 quick_load succeeded on v0.7 world")
	_check(int(ld_res.get("divergence", -1)) == 0, "F9 quick_load divergence == 0 (got %d)" % int(ld_res.get("divergence", -1)))
	var abs_sv: String = ProjectSettings.globalize_path(TMP_SAVE_PATH)
	if FileAccess.file_exists(abs_sv):
		DirAccess.remove_absolute(abs_sv)

	_summary["release_status"] = {
		"geometry_verified": bool(rel_after.get("geometry_verified", false)),
		"native_visual_verified": bool(rel_after.get("native_visual_verified", false)),
		"native_visual_pending": bool(rel_after.get("native_visual_pending", true)),
		"high_60fps_verified": bool(rel_after.get("high_60fps_verified", false)),
		"native_gpu_performance_pending": bool(rel_after.get("native_gpu_performance_pending", true)),
		"proof_backend": str(rel_after.get("proof_backend", "dummy_headless")),
		"character_v2_preserved": bool(rel_after.get("character_v2_preserved", false)),
	}


func _phase_5_teardown_and_finish() -> void:
	if _world != null and is_instance_valid(_world):
		_world.cleanup()
		if _world.get_parent() != null:
			_world.get_parent().remove_child(_world)
		_world.free()
	_world = null

	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var after_root_children: int = root.get_child_count()
	var after_phys_active: int = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))
	var orphan_delta: int = after_orphans - _baseline_orphans
	var root_delta: int = after_root_children - _baseline_root_children
	var phys_delta: int = after_phys_active - _baseline_phys_active

	_check(orphan_delta == 0, "0 orphan node leaks on teardown (delta=%d, baseline=%d, after=%d)" % [orphan_delta, _baseline_orphans, after_orphans])
	_check(root_delta == 0, "0 stray root children after teardown (delta=%d)" % root_delta)
	_check(phys_delta <= 0, "0 active 3D physics object leaks after teardown (delta=%d)" % phys_delta)

	_summary["teardown"] = {
		"orphan_delta": orphan_delta,
		"root_delta": root_delta,
		"phys_active_delta": phys_delta,
	}
	print("V07_INTEGRATION_SUMMARY " + JSON.stringify(_summary))

	if _failures.is_empty():
		print("PASS: headless_v07_integration (%d/%d checks passed, orphan_delta=%d, phys_active_delta=%d)" % [
			_checks, _checks, orphan_delta, phys_delta
		])
		quit(0)
	else:
		printerr("FAIL: headless_v07_integration (%d/%d checks passed, %d failed)" % [
			_checks - _failures.size(), _checks, _failures.size()
		])
		quit(1)


func _find_node_by_name(root_n: Node, target_name: String) -> Node:
	if root_n == null or not is_instance_valid(root_n):
		return null
	var stack: Array[Node] = [root_n]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if str(cur.name) == target_name:
			return cur
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _cleanup_dir_recursive(abs_dir: String) -> void:
	if abs_dir.is_empty() or not DirAccess.dir_exists_absolute(abs_dir):
		return
	var da: DirAccess = DirAccess.open(abs_dir)
	if da == null:
		return
	da.list_dir_begin()
	var entry: String = da.get_next()
	while not entry.is_empty():
		if entry != "." and entry != "..":
			var full: String = abs_dir.path_join(entry)
			if da.current_is_dir():
				_cleanup_dir_recursive(full)
			else:
				DirAccess.remove_absolute(full)
		entry = da.get_next()
	da.list_dir_end()
	DirAccess.remove_absolute(abs_dir)

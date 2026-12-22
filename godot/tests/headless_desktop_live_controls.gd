extends SceneTree

## Headless verification suite for Wave C Seat 1:
## - SeedDesktopLiveControls mounted cleanly on DesktopMain alongside SeedWorldMain
## - F6 live visual style A/B/C cycling (SeedLightingFrame + SeedGroundMaterialBinding + toast + pill)
## - F7 instant hero vista teleport cycle reading canonical visual_tour_v07.json &
##   relief_camera_probes.json + safe surface snapping + Restore Play Position
## - F1 clean HUD toggle (hides/restores HUD chrome without hijacking into help panel)
## - F8 instant native screenshot honest headless/Dummy structured no-op (zero fake PNGs)
## - F2 quality tier passthrough + compact Freeport HUD corner status pill DPI scaling check
## - Duck-typed WP-070-V compatibility check on lightweight mock world
## - Strict character hygiene (zero ' \u00b7 ', zero emoji) and orphan_delta == 0.

const DESKTOP_MAIN_SCENE: PackedScene = preload("res://scenes/desktop_main.tscn")
const VISUAL_TOUR_V07_PATH: String = "res://data/visual_tour_v07.json"
const RELIEF_CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"

var _checks: int = 0
var _failures: Array[String] = []
var _phase: int = 0
var _wait_frames: int = 0

var _orphans_baseline: int = 0
var _root_children_baseline: int = 0
var _main: Node = null
var _world: Node = null
var _hud: SeedHud = null
var _ctrl: SeedDesktopLiveControls = null
var _styles_tested: int = 0
var _vistas_tested: int = 0


class MockWp070VWorld extends Node3D:
	var applied_styles: Array[String] = []
	var active_style: String = "B"
	var quality_tier: String = "High"

	func get_quality_tier() -> String:
		return quality_tier

	func get_active_style_preset() -> String:
		return active_style

	func apply_visual_style_preset(style_code: String) -> Dictionary:
		active_style = style_code
		applied_styles.append(style_code)
		return {
			"ok": true,
			"style_code": style_code,
			"lighting_applied": true,
			"ground_applied": true,
		}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL headless_desktop_live_controls] " + msg)


func _push_key(keycode: Key) -> void:
	var ev := InputEventKey.new()
	ev.pressed = true
	ev.echo = false
	ev.keycode = keycode
	ev.physical_keycode = keycode
	root.push_input(ev)


func _load_canonical_cameras() -> Dictionary:
	var by_id: Dictionary = {}
	for path_s: String in [RELIEF_CAMERA_PROBES_PATH, VISUAL_TOUR_V07_PATH]:
		var raw: String = FileAccess.get_file_as_string(path_s)
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			var cams: Variant = (parsed as Dictionary).get("cameras", [])
			if cams is Array:
				for c_v: Variant in (cams as Array):
					if c_v is Dictionary:
						var cd: Dictionary = c_v as Dictionary
						var cid: String = str(cd.get("id", ""))
						if not cid.is_empty():
							by_id[cid] = cd
	return by_id


func _find_first_v07_ground_material(node: Node) -> ShaderMaterial:
	if node == null or not is_instance_valid(node):
		return null
	var ts_v: Variant = node.get("_terrain_streamer")
	if ts_v is Object and is_instance_valid(ts_v) and (ts_v as Object).has_method("get_terrain_material"):
		var tm_v: Variant = (ts_v as Object).call("get_terrain_material")
		if tm_v is ShaderMaterial and (tm_v as ShaderMaterial).shader != null:
			return tm_v as ShaderMaterial
	if node is GeometryInstance3D:
		var gi: GeometryInstance3D = node as GeometryInstance3D
		if gi.material_override is ShaderMaterial and _shader_declares_v07_ground((gi.material_override as ShaderMaterial).shader):
			return gi.material_override as ShaderMaterial
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null:
			for si: int in range(mi.mesh.get_surface_count()):
				var sm: Material = mi.mesh.surface_get_material(si)
				if sm is ShaderMaterial and _shader_declares_v07_ground((sm as ShaderMaterial).shader):
					return sm as ShaderMaterial
	for ch: Node in node.get_children():
		var found: ShaderMaterial = _find_first_v07_ground_material(ch)
		if found != null:
			return found
	return null


func _shader_declares_v07_ground(sh: Shader) -> bool:
	if sh == null or not is_instance_valid(sh):
		return false
	for u_v: Variant in sh.get_shader_uniform_list():
		if u_v is Dictionary and str((u_v as Dictionary).get("name", "")) == "v07_ground_style_preset":
			return true
	return false


func _process(_delta: float) -> bool:
	match _phase:
		0:
			_phase_boot_and_mount()
			_phase = 1
			_wait_frames = 0
		1:
			_wait_frames += 1
			if _wait_frames >= 3:
				_phase_test_live_controls_and_hud()
				_phase = 2
				_wait_frames = 0
		2:
			_wait_frames += 1
			if _wait_frames >= 2:
				_phase_test_wp070v_duck_typing_and_teardown()
				_phase = 3
				_wait_frames = 0
		3:
			_wait_frames += 1
			if _wait_frames >= 3:
				_phase_verify_hygiene_and_zero_leaks()
				_phase = 4
	return false


func _phase_boot_and_mount() -> void:
	_orphans_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_root_children_baseline = root.get_child_count()

	_main = DESKTOP_MAIN_SCENE.instantiate()
	_check(_main != null, "desktop_main.tscn failed to instantiate")
	if _main == null:
		return
	_main.set("force_auto_boot", false)
	root.add_child(_main)

	# Preserve --visual-tour=v07 CLI parsing contract
	var cli: Dictionary = _main.call("parse_launch_args_from", [
		["--visual-tour=v07", "--quality=Ultra"],
	]) as Dictionary
	_check(str(cli.get("visual_tour", "")) == "v07", "DesktopMain must preserve --visual-tour=v07 parsing")
	_check(str(cli.get("quality", "")) == "Ultra", "DesktopMain must preserve --quality parsing")

	# Boot directly into SeedWorldMain via quick_play
	var boot_res: Dictionary = _main.call("boot_interactive", {
		"quick_play": true,
		"quality": "High",
	}) as Dictionary
	_check(bool(boot_res.get("ok", false)), "DesktopMain.boot_interactive(quick_play) failed: " + str(boot_res))
	_check(not _main.is_processing(), "DesktopMain must keep _process disabled during normal gameplay")

	_world = _main.call("get_mounted_seed_world")
	_check(_world != null and is_instance_valid(_world), "SeedWorldMain failed to mount")
	if _world == null:
		return

	_hud = _world.get_node_or_null("SeedHud") as SeedHud
	_check(_hud != null and is_instance_valid(_hud), "SeedHud missing from SeedWorldMain")

	_ctrl = _main.call("get_live_controls") as SeedDesktopLiveControls
	_check(_ctrl != null and is_instance_valid(_ctrl), "DesktopMain did not attach SeedDesktopLiveControls")
	if _ctrl != null:
		_check(_ctrl.get_parent() == _main, "SeedDesktopLiveControls must be a direct child of DesktopMain")
		_check(_ctrl.get_index() == _main.get_child_count() - 1, "SeedDesktopLiveControls must be last child of DesktopMain for reverse-tree _input priority")
		_check(_ctrl.get_bound_world() == _world, "SeedDesktopLiveControls bound world mismatch")
		_check(_ctrl.get_bound_hud() == _hud, "SeedDesktopLiveControls bound HUD mismatch")

	var rep: Dictionary = _main.call("get_boot_report") as Dictionary
	_check(bool(rep.get("live_controls_attached", false)), "DesktopMain.get_boot_report missing live_controls_attached=true")


func _phase_test_live_controls_and_hud() -> void:
	if _ctrl == null or _world == null or _hud == null:
		return

	# ------------------------------------------------------------------
	# 1. Compact Freeport HUD Corner Status Pill + DPI Scaling Bounds
	# ------------------------------------------------------------------
	_check(_hud.is_live_status_pill_visible(), "Freeport HUD live status pill should be visible during desktop gameplay")
	_hud.update_live_status_pill(120, 8.3, "B", "High", "Aldermere Slate")
	var pill_txt0: String = _hud.get_live_status_pill_text()
	_check(
		pill_txt0.contains("120 FPS") and pill_txt0.contains("8.3 ms") and pill_txt0.contains("Style B") and pill_txt0.contains("High"),
		"HUD live status pill text incomplete: '%s'" % pill_txt0
	)

	# Check 1080p / 1440p / Retina DPI scaling without clipping or viewport overflow
	var dpi_cases: Array[Array] = [
		[Vector2(1920.0, 1080.0), 1.0],
		[Vector2(2560.0, 1440.0), 1.0],
		[Vector2(2560.0, 1440.0), 1.25],
		[Vector2(2560.0, 1440.0), 1.5],
		[Vector2(1280.0, 720.0), 1.25],
	]
	for dc: Array in dpi_cases:
		var raw_vp: Vector2 = dc[0] as Vector2
		var sc: float = float(dc[1])
		var logical_vp: Vector2 = raw_vp / sc
		_hud.set_ui_scale(sc, raw_vp)
		_hud.reflow_for_viewport(logical_vp)
		var pr: Rect2 = _hud.get_live_status_pill_rect()
		_check(
			pr.size.x >= 100.0 and pr.size.y >= 14.0 and pr.position.x >= -1.0 and pr.position.y >= -1.0 and pr.end.x <= logical_vp.x + 2.0 and pr.end.y <= logical_vp.y + 2.0,
			"HUD status pill clipped/overflowed at %s@%.2fx: rect=%s logical=%s" % [str(raw_vp), sc, str(pr), str(logical_vp)]
		)
	_hud.set_ui_scale(1.0, Vector2(1920.0, 1080.0))

	# ------------------------------------------------------------------
	# 2. F6 Live Visual Style A/B/C Switcher (InputEventKey + Live State)
	# ------------------------------------------------------------------
	var sun: DirectionalLight3D = _world.get_node_or_null("SunLight") as DirectionalLight3D
	var wenv: WorldEnvironment = _world.get_node_or_null("WorldEnvironment") as WorldEnvironment
	var gmat: ShaderMaterial = _find_first_v07_ground_material(_world)
	_check(sun != null and wenv != null, "SunLight / WorldEnvironment missing for F6 lighting verification")
	_check(gmat != null, "Expected at least one live v0.7 ground/cobble ShaderMaterial in SeedWorldMain")

	# Default starts at B; pressing F6 cycles C -> A -> B
	_check(_ctrl.get_active_style_code() == "B", "Initial style code must default to B (got %s)" % _ctrl.get_active_style_code())

	var expected_cycle: Array[Dictionary] = [
		{"code": "C", "id": "seed_voxel_strata", "lighting": "C_soft_overcast_wet_stone", "ground": "C_rough_stone_earth", "g_idx": 2},
		{"code": "A", "id": "mediterranean_limestone", "lighting": "A_crisp_daylight", "ground": "A_precision_flagstone", "g_idx": 0},
		{"code": "B", "id": "aldermere_slate", "lighting": "B_warm_sun_cool_sky", "ground": "B_weathered_cobble_moss", "g_idx": 1},
	]
	for step: Dictionary in expected_cycle:
		_push_key(KEY_F6)
		var want_code: String = str(step["code"])
		var rep: Dictionary = _ctrl.get_last_style_report()
		_check(_ctrl.get_active_style_code() == want_code, "F6 cycle expected style %s (got %s)" % [want_code, _ctrl.get_active_style_code()])
		_check(str(rep.get("id", "")) == str(step["id"]), "F6 style id mismatch for %s: %s" % [want_code, str(rep)])
		_check(str(rep.get("lighting_preset", "")) == str(step["lighting"]), "F6 lighting preset mismatch for %s" % want_code)
		_check(str(rep.get("ground_preset", "")) == str(step["ground"]), "F6 ground preset mismatch for %s" % want_code)
		_check(bool(rep.get("lighting_applied", false)), "F6 did not apply SeedLightingFrame for %s: %s" % [want_code, str(rep)])
		_check(bool(rep.get("ground_applied", false)) and int(rep.get("ground_materials_bound", 0)) >= 1, "F6 did not bind SeedGroundMaterialBinding for %s: %s" % [want_code, str(rep)])

		var lf: Dictionary = SeedLightingFrame.get_last_applied_frame(wenv, sun)
		var cal_d: Dictionary = lf.get("calibration", {}) as Dictionary
		_check(str(cal_d.get("preset_id", "")) == str(step["lighting"]), "SeedLightingFrame active calibration preset mismatch for %s (got %s)" % [want_code, str(cal_d.get("preset_id", ""))])
		if gmat != null:
			var shader_preset_i: int = int(gmat.get_shader_parameter("v07_ground_style_preset"))
			_check(shader_preset_i == int(step["g_idx"]), "Live ground ShaderMaterial v07_ground_style_preset mismatch for %s (got %d expected %d)" % [want_code, shader_preset_i, int(step["g_idx"])])

		var pill_txt: String = _hud.get_live_status_pill_text()
		_check(pill_txt.contains("Style " + want_code), "HUD status pill did not update to Style %s (got '%s')" % [want_code, pill_txt])
		var snap: Dictionary = _hud.get_hud_snapshot()
		var toast_d: Dictionary = (snap.get("reticle_and_notifications", {}) as Dictionary).get("toast", {}) as Dictionary
		_check(bool(toast_d.get("visible", false)) and str(toast_d.get("text", "")).contains("Style " + want_code), "F6 Freeport toast missing for Style %s: %s" % [want_code, str(toast_d)])
		_styles_tested += 1

	# ------------------------------------------------------------------
	# 3. F7 Instant Hero Vista Teleport Cycle + Restore Play Position
	# ------------------------------------------------------------------
	var canonical_cams: Dictionary = _load_canonical_cameras()
	var vistas: Array[Dictionary] = _ctrl.get_hero_vistas()
	_check(vistas.size() == 5, "Expected 5 canonical hero vistas (got %d)" % vistas.size())

	var expected_vistas: Array[Array] = [
		["H1", "H1", "H1 Hydro-Mill"],
		["H2", "H2", "H2 South Bluff Harbor"],
		["H3", "H3", "H3 Guild Corner Citadel"],
		["Market", "Market", "Market Plaza"],
		["HarborDock", "V2", "Harbor Dock"],
	]
	for vi: int in range(mini(vistas.size(), expected_vistas.size())):
		var v: Dictionary = vistas[vi]
		var exp_id: String = str(expected_vistas[vi][0])
		var exp_cam_id: String = str(expected_vistas[vi][1])
		var exp_lbl: String = str(expected_vistas[vi][2])
		_check(str(v.get("id", "")) == exp_id and str(v.get("label", "")) == exp_lbl, "Vista %d mismatch: %s" % [vi, str(v)])
		_check(canonical_cams.has(exp_cam_id), "Canonical JSON missing camera %s" % exp_cam_id)
		if canonical_cams.has(exp_cam_id):
			var c_arr: Array = (canonical_cams[exp_cam_id] as Dictionary).get("pos", []) as Array
			var c_vec := Vector3(float(c_arr[0]), float(c_arr[1]), float(c_arr[2]))
			var v_vec: Vector3 = v.get("pos", Vector3.ZERO) as Vector3
			_check(v_vec.distance_to(c_vec) < 0.001, "Vista %s drifted from canonical JSON: %s vs %s" % [exp_id, str(v_vec), str(c_vec)])

	var player: Node3D = _world.get_node_or_null("Player") as Node3D
	_check(player != null, "Player node missing from SeedWorldMain")
	var start_play_pos := Vector3(-316.5, 34.25, -472.0)
	if player != null:
		player.global_position = start_play_pos
		if player.has_method("set_camera_orbit"):
			player.call("set_camera_orbit", 25.0, -8.0, 0.0)

	# Press F7 five times -> visit all 5 canonical Hero Vistas
	for vi: int in range(expected_vistas.size()):
		_push_key(KEY_F7)
		var vrep: Dictionary = _ctrl.get_last_vista_report()
		var exp_id: String = str(expected_vistas[vi][0])
		var exp_cam_id: String = str(expected_vistas[vi][1])
		_check(bool(vrep.get("ok", false)) and not bool(vrep.get("restored", true)), "F7 vista %d failed: %s" % [vi, str(vrep)])
		_check(str(vrep.get("vista_id", "")) == exp_id, "F7 vista %d expected %s (got %s)" % [vi, exp_id, str(vrep.get("vista_id", ""))])
		if player != null and canonical_cams.has(exp_cam_id):
			var c_dict: Dictionary = canonical_cams[exp_cam_id] as Dictionary
			var c_arr: Array = c_dict.get("pos", [0.0, 0.0, 0.0]) as Array
			var v_gnd: float = float(c_dict.get("verified_ground_y_m", float(c_arr[1]) - 1.62))
			var pxz := Vector2(player.global_position.x, player.global_position.z)
			var cxz := Vector2(float(c_arr[0]), float(c_arr[2]))
			_check(pxz.distance_to(cxz) < 0.05, "F7 vista %s player XZ mismatch: %s vs %s" % [exp_id, str(pxz), str(cxz)])
			_check(player.global_position.y >= v_gnd + 0.05, "F7 vista %s player Y %.2f sank below verified ground %.2f" % [exp_id, player.global_position.y, v_gnd])
			if player is CharacterBody3D:
				_check((player as CharacterBody3D).velocity.length() < 0.001, "F7 vista %s must zero player velocity" % exp_id)
		_vistas_tested += 1

	# 6th F7 press -> Restore Play Position!
	_push_key(KEY_F7)
	var restore_rep: Dictionary = _ctrl.get_last_vista_report()
	_check(bool(restore_rep.get("ok", false)) and bool(restore_rep.get("restored", false)), "6th F7 press must restore play position: %s" % str(restore_rep))
	_check(_ctrl.get_active_vista_index() == -1, "Vista index must reset to -1 after Restore Play Position")
	if player != null:
		_check(player.global_position.distance_to(start_play_pos) < 0.02, "Restore Play Position mismatch: got %s expected %s" % [str(player.global_position), str(start_play_pos)])

	# ------------------------------------------------------------------
	# 4. F1 Clean HUD Toggle (must NOT open legacy F1 help panel)
	# ------------------------------------------------------------------
	_check(not _ctrl.is_clean_hud_hidden() and not _hud.is_clean_hud_hidden(), "HUD must start visible before F1 toggle")
	_push_key(KEY_F1)
	_check(_ctrl.is_clean_hud_hidden() and _hud.is_clean_hud_hidden(), "F1 must hide HUD chrome")
	_check(_hud.get_hud_island_rects().is_empty(), "Hidden HUD must report 0 visible HUD islands")
	_check(not _hud.is_panel_open(), "F1 Clean HUD must not open legacy help modal panel")
	_push_key(KEY_F1)
	_check(not _ctrl.is_clean_hud_hidden() and not _hud.is_clean_hud_hidden(), "Second F1 must restore HUD chrome")
	_check(_hud.get_hud_island_rects().size() >= 8, "Restored HUD must show exploration HUD islands again")
	_check(_hud.is_live_status_pill_visible(), "Restored HUD must preserve live status pill visibility")

	# ------------------------------------------------------------------
	# 5. F8 Instant Native Screenshot (honest headless/Dummy no-op)
	# ------------------------------------------------------------------
	var dist_before_f8: String = str(_world.call("get_active_district_id"))
	_push_key(KEY_F8)
	var shot_rec: Dictionary = _ctrl.get_last_screenshot_receipt()
	_check(bool(shot_rec.get("ok", true)) == false, "F8 must report ok=false under headless/Dummy")
	_check(bool(shot_rec.get("skipped", false)) == true, "F8 must report skipped=true under headless/Dummy")
	_check(str(shot_rec.get("reason", "")) == "headless_dummy_renderer", "F8 honest skip reason mismatch: %s" % str(shot_rec))
	_check(bool(shot_rec.get("native_gpu", true)) == false, "F8 must report native_gpu=false under headless/Dummy")
	_check(str(shot_rec.get("proof_backend", "")) == "dummy_headless", "F8 proof_backend mismatch: %s" % str(shot_rec))
	var shot_user_path: String = str(shot_rec.get("user_path", ""))
	_check(shot_user_path.begins_with("user://screenshots/seed_live_") and shot_user_path.ends_with(".png"), "F8 filename format mismatch: %s" % shot_user_path)
	_check(not FileAccess.file_exists(shot_user_path), "F8 headless no-op must NOT write a fake PNG to disk")
	_check(str(_world.call("get_active_district_id")) == dist_before_f8, "F8 screenshot must intercept before legacy F8 cycle_district")

	# ------------------------------------------------------------------
	# 6. F2 Quality Tier Passthrough Intact -> Live HUD Pill Updates
	# ------------------------------------------------------------------
	_check(str(_world.call("get_quality_tier")) == "High", "Expected High tier before F2 test")
	_push_key(KEY_F2)
	_check(str(_world.call("get_quality_tier")) == "Ultra", "F2 passthrough must still cycle SeedWorldMain quality tier (High -> Ultra)")
	_check(_hud.get_live_status_pill_text().contains("Ultra"), "HUD live status pill must reflect F2 Ultra tier (got '%s')" % _hud.get_live_status_pill_text())
	_world.call("set_quality_tier", "High")
	_check(_hud.get_live_status_pill_text().contains("High"), "HUD live status pill must sync back to High")


func _phase_test_wp070v_duck_typing_and_teardown() -> void:
	# Verify SeedDesktopLiveControls works via duck-typed hooks on a WP-070-V compatible world
	var mock_world := MockWp070VWorld.new()
	mock_world.name = "MockWp070VWorld"
	root.add_child(mock_world)

	var mock_ctrl := SeedDesktopLiveControls.new()
	mock_ctrl.name = "MockLiveControls"
	root.add_child(mock_ctrl)
	mock_ctrl.attach_world(mock_world)

	var r_a: Dictionary = mock_ctrl.apply_visual_style("A", false)
	_check(bool(r_a.get("ok", false)) and str(r_a.get("lighting_method", "")) == "world.apply_visual_style_preset", "Duck-typed WP-070-V hook failed: " + str(r_a))
	_check(mock_world.applied_styles == ["A"], "Mock WP-070-V world did not receive style A: " + str(mock_world.applied_styles))

	mock_ctrl.cleanup()
	root.remove_child(mock_ctrl)
	mock_ctrl.free()
	root.remove_child(mock_world)
	mock_world.free()

	# Clean teardown of DesktopMain + SeedWorldMain + SeedDesktopLiveControls
	if _main != null and is_instance_valid(_main):
		var sd: Dictionary = _main.call("shutdown_clean") as Dictionary
		_check(bool(sd.get("ok", false)), "DesktopMain.shutdown_clean failed")
		_check(_main.call("get_live_controls") == null, "DesktopMain must free SeedDesktopLiveControls on shutdown_clean")
		_check(_main.call("get_mounted_seed_world") == null, "DesktopMain must unmount SeedWorldMain on shutdown_clean")
		root.remove_child(_main)
		_main.free()
	_main = null
	_world = null
	_hud = null
	_ctrl = null


func _phase_verify_hygiene_and_zero_leaks() -> void:
	# Character hygiene audit across all Seat 1 authored files
	var files: Array[String] = [
		"res://scripts/seed_desktop_live_controls.gd",
		"res://scripts/desktop_main.gd",
		"res://scripts/seed_hud.gd",
		"res://tests/headless_desktop_live_controls.gd",
	]
	var bad_dot: String = " \u00b7 "
	for p: String in files:
		var txt: String = FileAccess.get_file_as_string(p)
		_check(not txt.is_empty(), "Hygiene audit failed to read: " + p)
		var stripped: String = txt.replace('raw.replace(" \\u00b7 ", "\\u00b7")', "").replace('var bad_dot: String = " \\u00b7 "', "").replace("zero ' \\u00b7 '", "")
		_check(not stripped.contains(bad_dot), "Forbidden space-middot-space found in " + p)
		_check(not _contains_emoji(txt), "Forbidden emoji found in " + p)

	var root_children_after: int = root.get_child_count()
	_check(root_children_after == _root_children_baseline, "Root child leak: before=%d after=%d" % [_root_children_baseline, root_children_after])

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _orphans_baseline
	_check(orphan_delta == 0, "Orphan node leak detected: delta=%d (before=%d after=%d)" % [orphan_delta, _orphans_baseline, orphans_after])

	if _failures.is_empty():
		print("PASS headless_desktop_live_controls checks=%d styles=%d vistas=%d orphan_delta=%d" % [
			_checks,
			_styles_tested,
			_vistas_tested,
			orphan_delta,
		])
		quit(0)
	else:
		printerr("FAIL headless_desktop_live_controls failures=%d checks=%d" % [_failures.size(), _checks])
		quit(1)


func _contains_emoji(txt: String) -> bool:
	for i: int in range(txt.length()):
		var cp: int = txt.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x26FF) or (cp >= 0x2700 and cp <= 0x27BF):
			return true
	return false

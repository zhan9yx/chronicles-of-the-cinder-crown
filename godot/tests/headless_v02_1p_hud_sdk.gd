extends SceneTree

## Headless verification suite for WP-V02-D:
## - Default First-Person POV (eye_height = 1.62m, FOV = 72 deg, shadow-only avatar body)
## - Instant [V] toggle 1P <-> 3P chase cam
## - First-Person Held Viewmodel Rig across hotbar slots + live bucket water fill + <1-frame kick
## - Complete Live Chinese SeedHud (all 7 sections populated in get_hud_snapshot())
## - All 5 playable game UI panels [I/C/M/J/K] open/close + UI focus pause/restore
## - SeedWorldPackSdk v0.1 schema validation, sandbox enforcement, hot-mount & hot-unmount
## - Strict 0 orphan node leaks.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v02_1p_hud_sdk.gd

var _failures: Array[String] = []
var _checks_passed: int = 0
var _frame: int = 0
var _host: Node3D = null
var _player: PlayerController = null
var _hud: SeedHud = null
var _sdk: SeedWorldPackSdk = null
var _orphan_baseline: int = 0


func _check(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _process(delta: float) -> bool:
	_frame += 1
	if _frame == 1:
		_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		_setup_test_scene()
		return false
	if _frame == 2:
		_test_default_first_person_and_toggle()
		_test_viewmodel_slots_bucket_and_kick(delta)
		_test_live_hud_and_snapshot()
		_test_all_five_panels_hotkeys_and_focus()
		_test_world_pack_sdk_validation_sandbox_and_mount()
		_cleanup_and_finish()
	return false


func _setup_test_scene() -> void:
	_host = Node3D.new()
	_host.name = "V02TestWorldHost"
	root.add_child(_host)

	# Mirror seed_world_main.tscn legacy 3P node properties to prove PlayerController._ready()
	# enforces default First-Person POV (1.62m, 72 deg, spring_length=0.0).
	_player = PlayerController.new()
	_player.name = "Player"
	var col := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.36
	cap.height = 1.76
	col.shape = cap
	_player.add_child(col)

	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	arm.position = Vector3(0.0, 1.85, 0.0)
	arm.spring_length = 4.5
	_player.add_child(arm)

	var cam := Camera3D.new()
	cam.name = "Camera3D"
	cam.current = true
	cam.fov = 60.0
	arm.add_child(cam)

	var ray := InteractionRay.new()
	ray.name = "InteractionRay"
	cam.add_child(ray)

	_host.add_child(_player)

	_hud = SeedHud.new()
	_hud.name = "SeedHud"
	_host.add_child(_hud)
	_hud.bind_player_controller(_player)

	_sdk = SeedWorldPackSdk.new()
	_sdk.name = "SeedWorldPackSdk"
	_host.add_child(_sdk)


func _test_default_first_person_and_toggle() -> void:
	var cam_info: Dictionary = _player.get_camera_mode_info()
	_check(_player.is_first_person(), "Default camera mode must be First-Person POV")
	_check(is_equal_approx(_player.get_eye_height(), 1.62), "Default 1P eye_height must be 1.62m (got %.3f)" % _player.get_eye_height())
	_check(is_equal_approx(_player.get_camera_fov(), 72.0), "Default 1P FOV must be 72.0 deg (got %.2f)" % _player.get_camera_fov())
	_check(is_equal_approx(float(cam_info.get("arm_length_m", -1.0)), 0.0), "Default 1P spring_arm length must be 0.0m")

	# Player body must stay visible in SHADOWS_ONLY mode in 1P (casts real world shadows!)
	var sh_1p: Dictionary = _player.get_avatar_shadow_mode_summary()
	_check(bool(sh_1p.get("avatar_visible", false)), "AvatarVisual must remain visible in 1P for world shadow casting")
	_check(int(sh_1p.get("shadows_only_meshes", 0)) >= 2, "AvatarVisual meshes must use SHADOWS_ONLY in 1P (got %s)" % str(sh_1p))
	_check(int(sh_1p.get("normal_meshes", -1)) == 0, "AvatarVisual must have 0 normal-visible meshes in 1P")

	# Dynamically added wearable mesh under AvatarVisual must also auto-inherit SHADOWS_ONLY
	var avatar_root: Node3D = _player.get_node_or_null("AvatarVisual") as Node3D
	var extra_cloak := MeshInstance3D.new()
	extra_cloak.name = "DynamicCloakTest"
	extra_cloak.mesh = BoxMesh.new()
	avatar_root.add_child(extra_cloak)
	_check(extra_cloak.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY, "Dynamically added wearable did not auto-inherit SHADOWS_ONLY in 1P")

	# [V] key toggles cleanly 1P -> 3P chase cam
	var ev_v := InputEventKey.new()
	ev_v.physical_keycode = KEY_V
	ev_v.pressed = true
	_player._unhandled_input(ev_v)
	_check(not _player.is_first_person(), "[V] key failed to toggle from 1P to 3P chase cam")
	_check(_player.spring_arm.spring_length >= 4.0, "3P chase cam spring_length expected >= 4.0m (got %.2f)" % _player.spring_arm.spring_length)
	_check(is_equal_approx(_player.get_camera_fov(), 60.0), "3P chase cam FOV expected 60.0 deg")
	var sh_3p: Dictionary = _player.get_avatar_shadow_mode_summary()
	_check(int(sh_3p.get("normal_meshes", 0)) >= 3, "AvatarVisual meshes must restore SHADOW_CASTING_SETTING_ON in 3P")
	_check(not bool(_player.get_viewmodel_state().get("visible", true)), "1P viewmodel must hide in 3P mode")

	# [V] key toggles cleanly back 3P -> 1P
	_player._unhandled_input(ev_v)
	_check(_player.is_first_person(), "Second [V] press failed to toggle back to 1P")
	_check(is_equal_approx(_player.get_camera_fov(), 72.0), "Restored 1P FOV must be 72.0 deg")
	_check(bool(_player.get_viewmodel_state().get("visible", false)), "1P viewmodel must reappear in 1P mode")


func _test_viewmodel_slots_bucket_and_kick(delta: float) -> void:
	var expected_slots: Dictionary = {
		1: "sword",
		2: "bucket",
		3: "water_staff",
		4: "fire_staff",
		5: "pickaxe",
		6: "ration",
		7: "lantern",
		8: "map",
		0: "empty",
	}
	for slot_idx_raw: Variant in expected_slots.keys():
		var slot_idx: int = int(slot_idx_raw)
		var exp_id: String = str(expected_slots[slot_idx])
		var st: Dictionary = _player.set_viewmodel_slot(slot_idx)
		_check(str(st.get("item_id", "")) == exp_id, "Viewmodel slot %d expected %s (got %s)" % [slot_idx, exp_id, str(st.get("item_id", ""))])
		_check(int(st.get("mesh_count", 0)) >= 2, "Viewmodel %s must have multi-part voxel geometry" % exp_id)
		_check(bool(st.get("visible", false)), "Viewmodel %s must be visible in 1P" % exp_id)

	# Live water fill indicator inside Bucket viewmodel
	_player.set_viewmodel_slot(2)
	var b_empty: Dictionary = _player.update_viewmodel_bucket_water(0.0, 28.0)
	_check(not bool(b_empty.get("bucket_water_visible", true)), "Empty bucket (0L) must hide water fill surface")
	var b_half: Dictionary = _player.update_viewmodel_bucket_water(14.5, 28.0)
	_check(bool(b_half.get("bucket_water_visible", false)), "Filled bucket (14.5L) must display live water fill surface")
	_check(float(b_half.get("bucket_fill_ratio", 0.0)) > 0.5, "Bucket fill ratio expected > 0.5 at 14.5/28L")

	# Responsive <1-frame swing / pour / cast kick
	_player.set_viewmodel_slot(1)
	var rest_pos: Vector3 = _player._fp_rest_pos
	var kick_swing: Dictionary = _player.trigger_viewmodel_action("swing")
	_check(bool(kick_swing.get("action_active", false)), "Swing kick must activate immediately on frame 0")
	_check((kick_swing.get("rig_position", Vector3.ZERO) as Vector3).distance_to(rest_pos) > 0.05, "Frame-0 swing kick must displace viewmodel immediately (<1 frame)")

	var kick_pour: Dictionary = _player.trigger_viewmodel_action("pour")
	_check(str(kick_pour.get("action_kind", "")) == "pour" and bool(kick_pour.get("action_active", false)), "Pour kick failed")
	var kick_cast: Dictionary = _player.trigger_viewmodel_action("cast")
	_check(str(kick_cast.get("action_kind", "")) == "cast" and bool(kick_cast.get("action_active", false)), "Cast kick failed")

	# Step camera juice cleanly so walk bob + kick recovery decay without errors
	_player._tick_camera_juice(maxf(delta, 0.016))


func _test_live_hud_and_snapshot() -> void:
	_hud.update_header("水磨坊", "第1日 09:30", "晴朗", false)
	_hud.update_vitals(94.0, 100.0, 86.0, 100.0, 78.0, 100.0)
	_hud.update_environment_and_buffs("水磨坊峡谷", 18.0, "晴朗", [
		{"id": "well_fed", "label": "饱腹", "remaining_s": 118.0, "color": Color(0.28, 0.74, 0.42, 1.0)},
		{"id": "blade_quenched", "label": "淬火 +20%", "remaining_s": -1.0, "color": Color(0.95, 0.72, 0.24, 1.0)},
		{"id": "wet", "label": "水汽", "remaining_s": 8.0, "color": Color(0.24, 0.66, 0.96, 1.0)},
	])
	_hud.update_telemetry(60, "High", "Rust SeedRuntimeNode", "水磨坊 2.8 rad/s", 14.5)
	_hud.set_active_hotbar_slot(1)
	_hud.update_interaction_prompt("水磨坊石槽", {"formatted_prompt": "[E] 提桶接水 - 水磨坊石槽"})
	_hud.show_toast("已进入水磨坊广场", 2.0)
	_hud.spawn_world_popup(Vector3(0.0, 1.8, -3.0), "+14.5L", Color(0.32, 0.84, 1.0, 1.0), 1.1, _player.camera)
	_hud.update_compass(18.0, Vector3(-324.0, 34.0, -468.0))
	_hud.update_minimap(Vector3(-324.0, 34.0, -468.0), 18.0, "hydro_mill")
	_hud.update_journal([
		{"id": "q_hydro_mill", "title": "重启水磨坊水轮", "detail": "用木桶 [2] 接水倒入干石槽", "completed": false},
		{"id": "q_capital_tour", "title": "巡行烬冠王城六大城区", "detail": "按 [M] 开启大地图传送", "completed": true},
		{"id": "q_wilds_hunt", "title": "查探城外深井遗迹", "detail": "装备长剑或水火法术前往荒野", "completed": false},
	], ["tick=420 hydro_work=128J"])

	var snap: Dictionary = _hud.get_hud_snapshot()
	var required_sections: Array[String] = [
		"compass",
		"minimap",
		"quest_tracker",
		"vitals_and_buffs",
		"hotbar",
		"reticle_and_notifications",
		"panels",
	]
	for sec: String in required_sections:
		_check(snap.has(sec) and snap[sec] is Dictionary and not (snap[sec] as Dictionary).is_empty(), "SeedHud snapshot missing populated section: " + sec)

	var compass: Dictionary = snap.get("compass", {}) as Dictionary
	_check(not str(compass.get("cardinal_zh", "")).is_empty(), "Compass cardinal_zh empty")
	_check((compass.get("markers", []) as Array).size() >= 3, "Compass markers must contain >= 3 landmarks/districts")

	var minimap: Dictionary = snap.get("minimap", {}) as Dictionary
	_check(str(minimap.get("district_name_zh", "")) == "水磨坊", "Minimap district_name_zh mismatch")
	_check((minimap.get("blips", []) as Array).size() >= 3, "Minimap blips must contain >= 3 nearby actors/landmarks")

	var qt: Dictionary = snap.get("quest_tracker", {}) as Dictionary
	_check((qt.get("active_quests", []) as Array).size() >= 3, "Quest tracker must list active quests")

	var vb: Dictionary = snap.get("vitals_and_buffs", {}) as Dictionary
	_check(is_equal_approx(float(vb.get("hp", 0.0)), 94.0), "Snapshot HP mismatch")
	_check((vb.get("buffs", []) as Array).size() == 3, "Snapshot must contain all 3 active buffs")
	_check(str(vb.get("character_tag", "")).contains("晨星人类"), "Character tag missing race name")

	var hb: Dictionary = snap.get("hotbar", {}) as Dictionary
	_check((hb.get("slots", []) as Array).size() == 9, "Hotbar must expose exactly 9 interactive slots")
	_check(is_equal_approx(float(hb.get("bucket_liters", 0.0)), 14.5), "Hotbar bucket_liters mismatch")
	var prompt: Dictionary = hb.get("interaction_prompt", {}) as Dictionary
	_check(bool(prompt.get("visible", false)) and str(prompt.get("text", "")).contains("提桶接水"), "Contextual [E] prompt missing from snapshot")

	var rn: Dictionary = snap.get("reticle_and_notifications", {}) as Dictionary
	_check(str(rn.get("reticle_mode", "")) == "interact", "Reticle should morph to interact mode when [E] prompt is visible")
	_check(int(rn.get("active_popup_count", 0)) >= 1, "Floating popup count expected >= 1")

	# Optional live HUD snapshot JSON export for render-desktop-fp-proof.mjs verification
	var export_path: String = OS.get_environment("SEED_HUD_SNAPSHOT_OUT").strip_edges()
	if not export_path.is_empty():
		var f: FileAccess = FileAccess.open(export_path, FileAccess.WRITE)
		if f != null:
			f.store_string(JSON.stringify(snap, "  "))
			f.close()


func _test_all_five_panels_hotkeys_and_focus() -> void:
	var panel_keys: Array[Array] = [
		[KEY_I, "inventory"],
		[KEY_C, "character"],
		[KEY_M, "map"],
		[KEY_J, "journal"],
		[KEY_K, "workshop"],
	]
	for pair: Array in panel_keys:
		var kc: Key = pair[0] as Key
		var expected_id: String = str(pair[1])
		var handled: bool = _hud.handle_hotkey(kc)
		_check(handled, "Hotkey failed for panel: " + expected_id)
		_check(_hud.is_panel_open() and _hud.get_active_panel() == expected_id, "Panel did not open cleanly: " + expected_id)
		_check(_player.is_ui_focused(), "Opening panel %s must set player UI focus lock" % expected_id)

	# Interactive controls inside panels (equipment cycle, main class switch, workshop station tab)
	var panels: SeedGamePanels = _hud.get_game_panels()
	_check(panels != null, "SeedHud must mount SeedGamePanels")
	if panels != null:
		var swapped: String = panels.cycle_equipment_slot("main_hand")
		_check(not swapped.is_empty(), "Inventory equipment slot cycle failed")
		panels.select_main_class("class_hydromancer")
		_check(str(panels.get_character_profile().get("main_class_zh", "")) == "秘法水师", "Character main class selection failed")
		panels.set_workshop_tab("alchemy_bench")
		_check(str(panels.get_panels_snapshot().get("active_workshop_tab", "")) == "alchemy_bench", "Workshop station tab switch failed")

	# Escape closes cleanly and restores player control focus
	_check(_hud.handle_hotkey(KEY_ESCAPE), "Esc must close active game panel")
	_check(not _hud.is_panel_open(), "Panels must be closed after Esc")
	_check(not _player.is_ui_focused(), "Closing panels must release player UI focus lock")


func _test_world_pack_sdk_validation_sandbox_and_mount() -> void:
	# 1. Reject unsafe sandbox capability + path traversal
	var unsafe_manifest: Dictionary = _sdk.create_sample_pack_manifest("unsafe_pack_probe")
	unsafe_manifest["sandbox"]["allow_network"] = true
	unsafe_manifest["assets"][0]["glb_path"] = "../../etc/passwd.glb"
	var bad_val: Dictionary = _sdk.validate_manifest(unsafe_manifest)
	_check(not bool(bad_val.get("ok", true)), "SDK must reject manifest with forbidden sandbox capability or path traversal")
	var bad_errs: Array = bad_val.get("errors", []) as Array
	_check(bad_errs.has("sandbox_forbidden_capability:allow_network"), "SDK did not report forbidden allow_network capability")

	# 2. Validate, register, and hot-mount valid v0.1 World Pack into live world host
	var sample: Dictionary = _sdk.create_sample_pack_manifest("cinder_frontier_demo")
	var reg: Dictionary = _sdk.register_world_pack_dict(sample, "", false)
	_check(bool(reg.get("ok", false)), "Valid v0.1 world pack failed registration: " + str(reg))

	var mount_res: Dictionary = _sdk.mount_into_world("cinder_frontier_demo", _host)
	_check(bool(mount_res.get("ok", false)), "Hot-mounting world pack failed: " + str(mount_res))
	_check(_sdk.is_pack_mounted("cinder_frontier_demo"), "Mounted pack not tracked as mounted")
	_check(_sdk.get_merged_rules("chemistry").size() == 1, "Merged chemistry rule missing after mount")
	_check(_sdk.get_merged_biomes().has("biome_frost_quarry"), "Merged custom biome missing after mount")
	_check(_sdk.get_merged_recipes("forge_anvil").size() == 1, "Merged forge recipe missing after mount")
	_check(_sdk.get_merged_npcs().size() == 1, "Merged custom NPC missing after mount")
	_check(_sdk.get_merged_quests().size() == 1, "Merged custom quest missing after mount")
	_check(_sdk.get_merged_assets().has("wp_frontier_survey_beacon"), "Merged custom GLB asset missing after mount")

	# Verify hot-wired HUD & GamePanels received custom recipe & quest
	var panels: SeedGamePanels = _hud.get_game_panels()
	_check(int(panels.get_panels_snapshot().get("custom_recipe_count", 0)) == 1, "Mounted world pack recipe did not hot-wire into SeedGamePanels")

	# 3. Disk manifest file load round-trip (world_pack.json)
	var tmp_dir: String = "user://v02_sdk_test_pack"
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(tmp_dir))
	var manifest_file: String = tmp_dir + "/world_pack.json"
	var sample2: Dictionary = _sdk.create_sample_pack_manifest("disk_pack_demo")
	var wf: FileAccess = FileAccess.open(manifest_file, FileAccess.WRITE)
	if wf != null:
		wf.store_string(JSON.stringify(sample2, "  "))
		wf.close()
	var disk_res: Dictionary = _sdk.load_world_pack_from_file(manifest_file, false)
	_check(bool(disk_res.get("ok", false)), "load_world_pack_from_file failed: " + str(disk_res))
	DirAccess.remove_absolute(ProjectSettings.globalize_path(manifest_file))
	DirAccess.remove_absolute(ProjectSettings.globalize_path(tmp_dir))

	# 4. Hot-unmount cleans up all registries and HUD hooks cleanly
	var unm: Dictionary = _sdk.unmount_world_pack("cinder_frontier_demo")
	_check(bool(unm.get("ok", false)) and not _sdk.is_pack_mounted("cinder_frontier_demo"), "Hot-unmount failed")
	_check(_sdk.get_merged_rules().is_empty() and _sdk.get_merged_assets().is_empty(), "Merged registries not cleared after unmount")
	_check(int(panels.get_panels_snapshot().get("custom_recipe_count", -1)) == 0, "Custom recipes not removed from SeedGamePanels on unmount")


func _cleanup_and_finish() -> void:
	if _sdk != null and is_instance_valid(_sdk):
		_sdk.cleanup()
	if _host != null and is_instance_valid(_host):
		if _host.get_parent() != null:
			_host.get_parent().remove_child(_host)
		_host.free()
	_host = null
	_player = null
	_hud = null
	_sdk = null

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked: int = maxi(0, orphans_after - _orphan_baseline)
	_check(leaked == 0, "Detected %d leaked orphan nodes after cleanup" % leaked)

	if _failures.is_empty():
		print("PASS headless_v02_1p_hud_sdk checks=%d leaks=%d" % [_checks_passed, leaked])
		quit(0)
	else:
		printerr("FAIL headless_v02_1p_hud_sdk failures=%d passed=%d" % [_failures.size(), _checks_passed])
		quit(1)

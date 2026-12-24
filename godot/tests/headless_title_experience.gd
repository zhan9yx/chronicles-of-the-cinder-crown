extends SceneTree
## godot --headless --path godot --script res://tests/headless_title_experience.gd

const TITLE_SCENE: PackedScene = preload("res://scenes/launch_menu.tscn")
const DESKTOP_SCENE: PackedScene = preload("res://scenes/desktop_main.tscn")
const LAYOUT_PATH: String = "CenterContainer/MenuPanel/RootLayout/"
const ACTION_PATH: String = LAYOUT_PATH + "MainActions/"

var _failures: Array[String] = []
var _viewport: SubViewport
var _menu: LaunchMenu
var _quicksave_path: String
var _new_world_requests: Array[Dictionary] = []
var _load_requests: Array[Dictionary] = []
var _quit_requests: Array[bool] = []


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		push_error("Run this test with godot --headless.")
		quit(1)
		return
	_quicksave_path = "res://.godot/title-experience-%d.json" % OS.get_process_id()
	_viewport = SubViewport.new()
	_viewport.size = Vector2i(1280, 720)
	_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
	root.add_child(_viewport)
	_menu = TITLE_SCENE.instantiate() as LaunchMenu
	_menu.quicksave_path = _quicksave_path
	_viewport.add_child(_menu)
	_menu.new_world_requested.connect(func(options: Dictionary) -> void: _new_world_requests.append(options))
	_menu.continue_save_requested.connect(func(options: Dictionary) -> void: _load_requests.append(options))
	_menu.quit_requested.connect(func() -> void: _quit_requests.append(true))
	await _settle_layout()

	_expect(_menu.get_freeport_ui_metadata().get("key_art_loaded", false), "Title loads the approved Freeport artwork")
	_expect(_menu.load_game_btn.disabled, "Continue is disabled without an actual save")
	_expect(_viewport.gui_get_focus_owner() == _menu.new_game_btn, "First keyboard focus lands on Start when no save exists")
	var focus_mark := _menu.new_game_btn.get_node("FocusMark") as Control
	_expect(focus_mark.is_visible_in_tree(), "The focused action has a visible diamond marker")
	var multiplayer := _menu.get_node(ACTION_PATH + "MultiplayerBladeButton") as Button
	_expect(multiplayer.disabled and multiplayer.focus_mode == Control.FOCUS_NONE, "Unavailable multiplayer cannot be activated or focused")
	_expect(not _menu.race_row.visible and not _menu.world_seed_row.visible, "Title starts with a closed world drawer")

	var title_button := _menu.get_node(ACTION_PATH + "WorldSetupButton") as Button
	var archive_button := _menu.get_node(ACTION_PATH + "LoadArchiveButton") as Button
	var archive_summary := _menu.get_node(LAYOUT_PATH + "ArchivePanel/ArchiveDetails/ArchiveSummary") as Label
	var archive_load := _menu.get_node(LAYOUT_PATH + "ArchivePanel/ArchiveActions/ArchiveLoadButton") as Button
	var start_configured := _menu.get_node(ACTION_PATH + "WorldActions/StartConfiguredButton") as Button
	for size: Vector2i in [Vector2i(1920, 1080), Vector2i(1280, 720), Vector2i(1024, 576), Vector2i(720, 480)]:
		_viewport.size = size
		await _settle_layout()
		_verify_menu_bounds(size)
		title_button.pressed.emit()
		await _settle_layout()
		_verify_menu_bounds(size)
		_expect(_menu.race_row.is_visible_in_tree() and _menu.world_seed_row.is_visible_in_tree(), "World options are reachable at %s" % size)
		_press_action("ui_cancel")
		await _settle_layout()
		_expect(_viewport.gui_get_focus_owner() == title_button, "Escape returns focus to the opening action at %s" % size)

	archive_button.pressed.emit()
	await _settle_layout()
	_expect(archive_summary.is_visible_in_tree() and archive_summary.text.contains("暂无快速存档"), "Archive displays its empty state")
	_expect(not archive_load.is_visible_in_tree(), "Empty archive has no enabled load command")
	_close_archive()

	_write_file("{ malformed json")
	archive_button.pressed.emit()
	await _settle_layout()
	_expect(archive_summary.text.contains("无法读取"), "Archive shows corrupt save state")
	_expect(_menu.trigger_continue_save().get("reason") == "corrupt_quicksave" and _load_requests.is_empty(), "Malformed save never hands off to the world")
	_close_archive()

	_write_file(JSON.stringify({
		"schema_version": 2,
		"world_seed": 772013,
		"world_seed_id": "cinder_crown_772013",
		"selected_character_id": "race_shield_dwarf",
		"sim_tick": 240,
		"player": {"district_label": "水磨坊"},
	}))
	archive_button.pressed.emit()
	await _settle_layout()
	_expect(archive_summary.text.contains("水磨坊") and archive_summary.text.contains("第 240 刻"), "Archive shows actual saved district and tick")
	_expect(archive_summary.text.contains("772013") and archive_summary.text.contains("铜砧盾矮人"), "Archive shows actual saved seed and race")
	_expect(archive_load.is_visible_in_tree() and not archive_load.disabled, "Existing quicksave exposes a real load command")
	archive_load.pressed.emit()
	_expect(_load_requests.size() == 1, "Archive's load command emits one Continue request")
	if not _load_requests.is_empty():
		var saved: Dictionary = _load_requests[0]
		_expect(saved["load_save"] and saved["world_seed"] == 772013 and saved["selected_character_id"] == "race_shield_dwarf", "Continue passes the saved world and character to DesktopMain")
		_expect(saved["save_path"] == _quicksave_path and _menu.session_frame.mode == "LoadGame", "Continue binds the real save path and the session load gate")
	_close_archive()

	title_button.pressed.emit()
	_menu.race_option.item_selected.emit(2)
	_menu.world_seed_input.text = "852793"
	_menu.world_seed_input.text_changed.emit(_menu.world_seed_input.text)
	start_configured.grab_focus()
	_press_action("ui_accept")
	await _settle_layout()
	var studio: CharacterCustomizer = _menu.get_new_game_studio()
	_expect(studio != null and studio.visible and _new_world_requests.is_empty(), "Enter opens Studio before entering the configured world")
	if studio != null:
		var confirmed: Dictionary = studio.confirm_changes("title_test_embark")
		_expect(confirmed.get("ok", false), "Studio accepts the configured starting character")
	await _settle_layout()
	_expect(_new_world_requests.size() == 1, "Embark submits one new-world request from Studio")
	if not _new_world_requests.is_empty():
		var launched: Dictionary = _new_world_requests[0]
		_expect(not launched["load_save"] and launched["world_seed"] == 852793, "New world receives edited seed")
		_expect(launched["selected_character_id"] == "race_clockwork_gnome" and _menu.session_frame.mode == "NewGame", "New world receives selected race and binds the session")
		_expect(launched["appearance_recipe"]["raceId"] == "c2_rc_race_clockwork_rock_gnome", "New world receives the actual appearance recipe")
	_menu.exit_btn.pressed.emit()
	_expect(_quit_requests.size() == 1, "Exit delegates through the desktop quit signal")

	_viewport.free()
	DirAccess.remove_absolute(ProjectSettings.globalize_path(_quicksave_path))
	await _test_desktop_entry()
	if _failures.is_empty():
		print("PASS headless title layout, focus, world options, save archive and DesktopMain quality wiring")
	else:
		for failure: String in _failures:
			printerr("FAIL: " + failure)
	quit(0 if _failures.is_empty() else 1)


func _settle_layout() -> void:
	await process_frame
	await process_frame


func _verify_menu_bounds(viewport_size: Vector2i) -> void:
	var bounds := Rect2(Vector2.ZERO, Vector2(viewport_size)).grow(1.0)
	var menu_bounds: Rect2 = _menu.menu_panel.get_global_rect()
	_expect(bounds.encloses(menu_bounds), "Title column fits viewport at %s: %s" % [viewport_size, menu_bounds])
	var previous_bottom: float = -1.0
	for child: Node in _menu.main_actions.get_children():
		var control := child as Control
		if control != null and control.is_visible_in_tree():
			var rect := control.get_global_rect()
			_expect(bounds.encloses(rect), "%s fits viewport at %s" % [control.name, viewport_size])
			_expect(rect.position.y >= previous_bottom - 1.0, "%s does not overlap previous action at %s" % [control.name, viewport_size])
			previous_bottom = rect.end.y


func _write_file(contents: String) -> void:
	var file := FileAccess.open(_quicksave_path, FileAccess.WRITE)
	_expect(file != null, "Test can write its isolated save fixture")
	if file != null:
		file.store_string(contents)
		file.close()


func _close_archive() -> void:
	var back := _menu.get_node(LAYOUT_PATH + "ArchivePanel/ArchiveActions/ArchiveBackButton") as Button
	back.pressed.emit()


func _press_action(action: StringName) -> void:
	var event := InputEventAction.new()
	event.action = action
	event.pressed = true
	_viewport.push_input(event)
	event.pressed = false
	_viewport.push_input(event)


func _test_desktop_entry() -> void:
	var desktop := DESKTOP_SCENE.instantiate() as DesktopMain
	root.add_child(desktop)
	var save_dir := "res://.godot/title-save-slots-%d" % OS.get_process_id()
	var report := desktop.boot_interactive({"quality": "Medium", "save_dir": save_dir})
	await _settle_layout()
	var live_title := desktop.get_mounted_launch_menu() as LaunchMenu
	_expect(bool(report.get("ok", false)) and live_title != null, "DesktopMain's normal boot mounts the real title")
	if live_title != null:
		_expect(live_title.get_selected_quality_tier() == "Medium", "System settings reflect startup quality")
		live_title.settings_btn.pressed.emit()
		await _settle_layout()
		_expect(live_title.quality_option.is_visible_in_tree(), "Settings opens the actual quality dropdown")
		live_title.quality_option.item_selected.emit(0)
		_expect(desktop.active_quality_tier == "Low" and live_title.session_frame.get_quality_tier() == "Low", "Quality changes reach DesktopMain and SessionFrame")
	desktop.shutdown_clean()
	desktop.free()
	DirAccess.remove_absolute(ProjectSettings.globalize_path(save_dir))


func _expect(condition: bool, message: String) -> void:
	if not condition:
		_failures.append(message)

extends SceneTree

## godot --headless --path godot --script res://tests/headless_round4_event_log.gd

class Host extends Node:
	signal quality_tier_changed(tier: String)
	var _cursor_locked := true

	func _set_cursor_locked(locked: bool) -> void:
		_cursor_locked = locked


var _viewport := SubViewport.new()
var _hud := SeedHud.new()
var _failed: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		quit(1)
		return
	_viewport.size = Vector2i(1280, 720)
	_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
	root.add_child(_viewport)
	var host := Host.new()
	_viewport.add_child(host)
	host.add_child(_hud)
	var director := preload("res://scripts/seed_society_dialogue_director.gd").new()
	director.name = "SeedSocietyDialogueDirector"
	host.add_child(director)
	var combat := preload("res://scripts/seed_combat_ecology_loop.gd").new()
	combat.name = "SeedCombatEcologyLoop"
	host.add_child(combat)
	_hud.bind_event_sources(host)
	_hud.bind_event_sources(host)
	var initial := _hud.get_event_log_snapshot()
	_check(not initial.open and initial.entries.size() == 1, "Collapsed on boot")
	var dialogue := director.open_dialogue("npc_mill_overseer_tomas")
	_check(dialogue.get("ok", false), "Real society director opened dialogue")
	combat.combat_hit_resolved.emit({"hits": [{"name_zh": "灰鬃林狼", "damage": 17.5}]})
	host.quality_tier_changed.emit("High")
	var literal := "[color=red]商旅[/color] [url=x]账册[/url]"
	_hud.push_log(literal, "dialogue")
	_hud.push_log("   ")
	_key(KEY_L)
	await _settle()
	var state := _hud.get_event_log_snapshot()
	_check(state.open and not host._cursor_locked, "L releases captured pointer")
	_check(state.entries.size() == 5 and state.visible_count == 5, "Rebinding is idempotent")
	_check(state.visible_text.contains("托马斯") and state.visible_text.contains("17.5") and state.visible_text.contains("High"), "Three real signal sources")
	_check(state.visible_text.contains(literal) and state.entries.back().time.length() == 8, "Plain text and local timestamp")
	var tabs := _hud.find_child("EventTabs", true, false) as TabContainer
	var drawer := _hud.find_child("DiceLogDrawer", true, false) as PanelContainer
	var chip := _hud.find_child("DiceLogToggleChip", true, false) as Button
	_check(tabs.get_tab_count() == 4 and tabs.get_current_tab_control() is RichTextLabel, "Native tabbed text")
	_check(_hud.is_world_hud_pointer_control(drawer.get_global_rect().get_center()), "Drawer blocks attacks")
	_key(KEY_RIGHT)
	_check(_hud.get_event_log_snapshot().visible_count == 2, "Dialogue only")
	var tab_bar := tabs.get_tab_bar()
	_click(tab_bar.get_global_position() + tab_bar.get_tab_rect(2).get_center())
	state = _hud.get_event_log_snapshot()
	_check(state.category == "action" and state.visible_count == 1 and not state.visible_text.contains(literal), "Mouse selects action filter")
	_key(KEY_RIGHT)
	_check(_hud.get_event_log_snapshot().visible_count == 2, "System only")
	_key(KEY_6)
	_check(_hud.get_active_hotbar_slot() == 6, "Slot bindings stay operational")
	_key(KEY_ESCAPE)
	_check(not _hud.get_event_log_snapshot().open and host._cursor_locked, "Escape restores capture")
	host._cursor_locked = false
	_click(chip.get_global_rect().get_center())
	_hud.select_event_log_category("all")
	for index: int in range(state.capacity + 5):
		_hud.push_log("测试记录 %d" % index, "action")
	await _settle()
	state = _hud.get_event_log_snapshot()
	_check(state.entries.size() == state.capacity and state.entries.front().message == "测试记录 5", "Bounded FIFO retention")
	_check(state.max_scroll > 0 and is_equal_approx(state.scroll, state.max_scroll), "Follows latest")
	_check(not state.visible_rows.is_empty() and state.visible_rows.size() < state.visible_count and state.visible_rows.back().message == state.entries.back().message, "Snapshot clips to actual on-screen rows")
	_key(KEY_PAGEUP)
	state = _hud.get_event_log_snapshot()
	_check(state.scroll < state.max_scroll, "PageUp moves into history")
	_check(not state.visible_rows.is_empty() and state.visible_rows.back().message != state.entries.back().message, "Visible rows track scroll")
	var anchored_message: String = state.visible_rows.front().message
	_hud.push_log("测试记录 205")
	await _settle()
	state = _hud.get_event_log_snapshot()
	_check(state.scroll < state.max_scroll, "Incoming events do not steal scroll")
	_check(state.visible_rows.front().message == anchored_message, "Eviction keeps historical reading position")
	_key(KEY_END)
	state = _hud.get_event_log_snapshot()
	_check(is_equal_approx(state.scroll, state.max_scroll), "End restores following")
	var page := tabs.get_current_tab_control()
	var wheel := InputEventMouseButton.new()
	wheel.position = page.get_global_rect().get_center()
	wheel.global_position = wheel.position
	wheel.button_index = MOUSE_BUTTON_WHEEL_UP
	wheel.pressed = true
	_viewport.push_input(wheel, true)
	wheel.pressed = false
	_viewport.push_input(wheel, true)
	state = _hud.get_event_log_snapshot()
	_check(state.scroll < state.max_scroll, "Wheel moves through active page")
	_click((_hud.find_child("Latest", true, false) as Button).get_global_rect().get_center())
	state = _hud.get_event_log_snapshot()
	_check(is_equal_approx(state.scroll, state.max_scroll), "Mouse returns to newest")
	_hud.select_event_log_category("dialogue")
	state = _hud.get_event_log_snapshot()
	_check(state.visible_count == 0 and state.visible_rows.is_empty() and state.visible_text == "暂无记录", "Empty category after eviction")
	_hud.select_event_log_category("all")
	_hud.push_log("长".repeat(1600))
	_check(_hud.get_event_log_snapshot().entries.back().message.length() == 512, "Single row cap")
	for size: Vector2i in [Vector2i(1920, 1080), Vector2i(1280, 720), Vector2i(900, 500), Vector2i(800, 450), Vector2i(640, 360)]:
		_viewport.size = size
		await _settle()
		var rect := drawer.get_global_rect()
		_check(Rect2(Vector2.ZERO, Vector2(size)).encloses(rect), "Drawer bounds %s at %s" % [rect, size])
		_check(not rect.intersects(_hud.get_hud_island_rects().action_dock), "Drawer clears hotbar at %s" % size)
		_check(not rect.intersects(chip.get_global_rect()), "Drawer clears toggle at %s" % size)
	_click(chip.get_global_rect().get_center())
	_check(not _hud.get_event_log_snapshot().open and not host._cursor_locked, "Mouse collapses, free cursor stays free")
	host._cursor_locked = true
	_key(KEY_L)
	_hud.open_panel("inventory")
	_check(not _hud.get_event_log_snapshot().open and not host._cursor_locked and not _hud.handle_event_log_key(KEY_L), "Modal takes priority over journal and cursor")
	_hud.close_panels()
	_hud.bind_event_sources(null)
	host.quality_tier_changed.emit("Low")
	_check(not _hud.get_event_log_snapshot().entries.back().message.contains("Low"), "Old sources disconnected")
	_viewport.queue_free()
	await process_frame
	for reason: String in _failed:
		push_error(reason)
	if _failed.is_empty():
		print("PASS Round 4 event log: native tabs, source signals, cursor, hotbar, history, scrolling and five layouts.")
	quit(0 if _failed.is_empty() else 1)


func _settle() -> void:
	await process_frame
	await process_frame


func _key(code: Key) -> void:
	for pressed: bool in [true, false]:
		var event := InputEventKey.new()
		event.keycode = code
		event.physical_keycode = code
		event.pressed = pressed
		_viewport.push_input(event, true)


func _click(position: Vector2) -> void:
	var motion := InputEventMouseMotion.new()
	motion.position = position
	motion.global_position = position
	_viewport.push_input(motion, true)
	for pressed: bool in [true, false]:
		var event := InputEventMouseButton.new()
		event.position = position
		event.global_position = position
		event.button_index = MOUSE_BUTTON_LEFT
		event.pressed = pressed
		_viewport.push_input(event, true)


func _check(ok: bool, reason: String) -> void:
	if not ok:
		_failed.append(reason)

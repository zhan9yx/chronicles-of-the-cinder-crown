extends SceneTree

## godot --headless --path godot --script res://tests/headless_vt_hud.gd

class PlayerPort extends Node:
	var in_turn_mode: bool = false
	var ui_focused: bool = false

	func toggle_combat_mode() -> void:
		in_turn_mode = not in_turn_mode

	func is_turn_based_mode() -> bool:
		return in_turn_mode

	func set_ui_focused(focused: bool) -> void:
		ui_focused = focused


var _viewport: SubViewport
var _hud: SeedHud
var _player: PlayerPort
var _failures: Array[String] = []
var _slot_receipts: Array[int] = []
var _dialogue_receipts: Array[String] = []
var _turn_receipts: int = 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		push_error("Run the field HUD test with godot --headless.")
		quit(1)
		return

	_viewport = SubViewport.new()
	_viewport.size = Vector2i(1280, 720)
	_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
	root.add_child(_viewport)
	_hud = SeedHud.new()
	_viewport.add_child(_hud)
	_player = PlayerPort.new()
	_viewport.add_child(_player)
	_hud.bind_player_controller(_player)
	_hud.hotbar_slot_selected.connect(func(slot: int) -> void: _slot_receipts.append(slot))
	_hud.dialogue_choice_selected.connect(func(id: String, _context: Dictionary) -> void: _dialogue_receipts.append(id))
	_hud.end_turn_requested.connect(func() -> void: _turn_receipts += 1)

	await _test_exploration_layouts()
	await _test_pointer_and_keyboard()
	await _test_context_and_dialogue()
	await _test_steady_updates()

	_viewport.queue_free()
	await process_frame
	if _failures.is_empty():
		print("PASS field HUD. Viewport layout, contrast, input, disclosure and steady updates.")
	else:
		for failure: String in _failures:
			push_error(failure)
	quit(0 if _failures.is_empty() else 1)


func _test_exploration_layouts() -> void:
	for resolution: Vector2i in [Vector2i(1920, 1080), Vector2i(2560, 1080), Vector2i(1280, 720), Vector2i(800, 450), Vector2i(640, 360)]:
		_viewport.size = resolution
		await _settle_layout()
		var bounds := Rect2(Vector2.ZERO, Vector2(resolution)).grow(1.0)
		var islands: Dictionary = _hud.get_hud_island_rects()
		_expect(islands.has("action_dock") and islands.has("minimap") and islands.has("top_right_bar"), "Exploration controls at %s" % resolution)
		_expect(
			not _hud._init_ribbon_panel.is_visible_in_tree()
			and not _hud._lock_panel.is_visible_in_tree()
			and not _hud._interact_panel.is_visible_in_tree()
			and not _hud.is_live_status_pill_visible(),
			"Exploration hides turn, target, interaction and performance details"
		)
		var regions: Array = islands.keys()
		for i: int in range(regions.size()):
			var area: Rect2 = islands[regions[i]]
			_expect(bounds.encloses(area) and area.has_area(), "%s fits %s: %s" % [regions[i], resolution, area])
			for j: int in range(i + 1, regions.size()):
				var other: Rect2 = islands[regions[j]]
				_expect(not area.intersects(other), "%s and %s overlap at %s: %s / %s" % [regions[i], regions[j], resolution, area, other])
		var coverage: float = _hud.compute_visible_coverage_ratio(Vector2(resolution))
		_expect(coverage <= 0.20, "Exploration coverage %.3f at %s" % [coverage, resolution])

	var toolbar_icon_count: int = 0
	for button: Button in _hud._quick_icon_buttons:
		var icon: TextureRect = button.get_node_or_null("VoxelIcon") as TextureRect
		if icon != null and icon.texture is AtlasTexture:
			toolbar_icon_count += 1
	_expect(toolbar_icon_count == 5, "Toolbar uses five real atlas sprites")
	_expect(int(_hud.get_freeport_ui_metadata().get("hotbar_atlas_icon_count", 0)) == 9, "Hotbar retains nine real atlas sprites")

	var style: StyleBoxFlat = _hud._hotbar_dock.get_theme_stylebox("panel") as StyleBoxFlat
	_expect(style.border_width_top == 1, "Dock has a fine bronze edge")
	for backdrop: Color in [Color.WHITE, Color.BLACK]:
		var composite: Color = backdrop.blend(style.bg_color)
		var copy_color: Color = _hud._hp_label.get_theme_color("font_color")
		_expect(_contrast_ratio(copy_color, composite) >= 4.5, "Dock text over bright and dark scenes")


func _test_pointer_and_keyboard() -> void:
	var bag: Button = _hud._quick_icon_buttons[0]
	var hotbar: Button = _hud._hotbar_buttons[1]
	var turn: Button = _hud._explore_right_wing.get_node("DockAction_hourglass") as Button
	_expect(_hud.is_world_hud_pointer_control(bag.get_global_rect().get_center()), "Pointer routing recognizes a visible toolbar button")
	_expect(not _hud.is_world_hud_pointer_control(Vector2(_viewport.size) * 0.5), "Pointer routing leaves the world center free")
	bag.disabled = true
	_expect(not _hud.is_world_hud_pointer_control(bag.get_global_rect().get_center()), "A disabled toolbar button yields the pointer")
	bag.disabled = false

	_click(bag)
	_expect(_hud.get_active_panel() == "inventory" and _player.ui_focused, "Real toolbar click opens inventory and focuses the UI")
	_expect(not _hud.is_world_hud_pointer_control(bag.get_global_rect().get_center()), "Modal hides field hit targets")
	_press_key(KEY_ESCAPE)
	_expect(not _hud.is_panel_open() and not _player.ui_focused, "Escape closes inventory and releases UI focus")
	await _settle_layout()

	_click(hotbar)
	_expect(_hud.get_active_hotbar_slot() == 2 and _slot_receipts == [2], "Real hotbar click selects the bucket and emits its slot")
	_expect(_hud._bucket_meter.is_visible_in_tree(), "Selected empty bucket discloses its meter")
	_press_key(KEY_6)
	_expect(_hud.get_active_hotbar_slot() == 6 and _slot_receipts == [2, 6], "Existing slot keyboard event still routes once")
	_expect(not _hud._bucket_meter.is_visible_in_tree(), "Bucket meter follows the active slot")

	_press_key(KEY_F3)
	_expect(_hud.is_live_status_pill_visible(), "F3 reveals telemetry")
	_press_key(KEY_F3)
	_expect(not _hud.is_live_status_pill_visible(), "F3 returns to the field view")
	_click(turn)
	await _settle_layout()
	_expect(_player.in_turn_mode and _hud.is_combat_mode(), "Tactical button drives the bound player mode")
	_expect(_hud._init_ribbon_panel.is_visible_in_tree() and _hud._combat_end_turn_btn.is_visible_in_tree(), "Turn mode discloses initiative and the end-turn action")
	_press_key(KEY_SPACE)
	_expect(_turn_receipts == 0, "HUD keeps Space free for the player input")
	_click(_hud._combat_end_turn_btn)
	_expect(_turn_receipts == 1, "End-turn receipt comes from the real button")
	_hud.configure_world_actions(8, false)
	await _settle_layout()
	_expect(not _hud._combat_end_turn_btn.is_visible_in_tree(), "No local round progress without a world action")
	_expect(not _hud._hotbar_buttons[8].is_visible_in_tree(), "An unavailable bow is not advertised")
	_press_key(KEY_9)
	_expect(_hud.get_active_hotbar_slot() == 6 and _slot_receipts == [2, 6] and not _hud.is_panel_open(), "Unavailable bow cannot silently select the map")
	_hud.configure_world_actions(9, true)
	_press_key(KEY_9)
	_expect(_hud.get_active_hotbar_slot() == 9 and _slot_receipts == [2, 6, 9], "A host can enable the full atlas")
	_player.toggle_combat_mode()
	_hud.update_header("灰帆自由港潮汐码头旁的临时停靠区", "第4日 17:45", "落日晴朗", _player.in_turn_mode)
	await _settle_layout()
	_expect(not _hud._init_ribbon_panel.is_visible_in_tree(), "Returning to realtime hides initiative")


func _test_context_and_dialogue() -> void:
	var size: Vector2 = Vector2(_viewport.size)
	var bounds := Rect2(Vector2.ZERO, size).grow(1.0)
	var prompt: String = "把已经接满清水的橡木水桶倒进蓝石水渠旁边的石槽"
	_hud.update_interaction_prompt("蓝石水渠旁的石槽", {"formatted_prompt": "[E] " + prompt})
	await _settle_layout()
	var prompt_area: Rect2 = _hud._interact_panel.get_global_rect()
	_expect(_hud._interact_panel.is_visible_in_tree() and bounds.encloses(prompt_area), "Long contextual prompt fits the viewport")
	_expect(absf(prompt_area.get_center().x - size.x * 0.5) <= 1.0 and prompt_area.position.y >= size.y * 0.5, "Prompt sits below the aiming point")
	_expect(_hud._interact_label.text == prompt and _hud.get_interaction_prompt_text().begins_with("[E] "), "Prompt separates the real key from action copy")
	_expect(_hud._reticle_mode == "interact", "Interaction selects the contextual reticle")

	_hud.set_quest_tracker_visible(true)
	_hud.update_lock_on_target(true, "遗迹里的苔岩守卫", 35.0, 80.0, "Wet", Vector2(2.0, 2.0))
	await _settle_layout()
	_expect(_hud._lock_panel.is_visible_in_tree() and bounds.encloses(_hud._lock_panel.get_global_rect()), "Lock discloses a bounded target header")
	_expect(not _hud._lock_reticle.is_visible_in_tree(), "Off-edge target marker stays within the safe area")
	_expect(not _hud._quest_tracker_panel.is_visible_in_tree() and _hud._reticle_mode == "combat_lock", "Lock makes the target the primary information")

	var choices: Array[Dictionary] = []
	for n: int in range(7):
		choices.append({"id": "choice_%d" % n, "label_zh": "询问第%d处运河水闸的轮值安排" % n})
	_hud.open_npc_dialogue({
		"name_zh": "灰帆自由港蓝石水磨坊夜间轮值监工托马斯",
		"npc_id": "npc_miller_tomas",
		"faction_zh": "磨坊公会",
		"shift_label_zh": "日落轮班",
		"dialogue_line": "今晚涨潮前，请先检查水闸与轮轴，再把橡木水桶带到蓝石水槽。".repeat(3),
		"choices": choices,
	})
	await _settle_layout()
	_expect(_hud.get_hud_island_rects().keys() == ["dialogue"], "Dialogue withdraws the field islands")
	_expect(not _hud._interact_panel.is_visible_in_tree() and not _hud._lock_panel.is_visible_in_tree(), "Dialogue hides prompts and lock state")
	_expect(bounds.encloses(_hud._dialogue_panel.get_global_rect()), "Long dialogue fits the compact viewport")
	_expect(_hud.get_dialogue_choice_count() == 7, "All supplied replies remain available")
	var first: Button = _hud._dialogue_choices_row.get_child(0) as Button
	var last: Button = _hud._dialogue_choices_row.get_child(6) as Button
	_expect(last.position.y > first.position.y, "Compact dialogue wraps replies into a second row")
	_click(first)
	_expect(_dialogue_receipts == ["choice_0"], "Dialogue button emits the original option ID")
	_press_key(KEY_ESCAPE)
	_expect(not _hud.is_npc_dialogue_open() and _hud._lock_panel.is_visible_in_tree(), "Escape closes dialogue and restores active lock context")

	_hud.update_lock_on_target(false, "", 0.0, 80.0, "", Vector2.ZERO)
	_expect(_hud._reticle_mode == "interact" and _hud._quest_tracker_panel.is_visible_in_tree(), "Unlock restores interaction reticle and disclosed quest")
	_hud.update_interaction_prompt("", {})
	_expect(_hud._reticle_mode == "default" and not _hud._interact_panel.is_visible_in_tree(), "Leaving interaction clears the reticle and prompt")
	_hud.set_quest_tracker_visible(false)


func _test_steady_updates() -> void:
	_hud.set_active_hotbar_slot(2)
	var slot_style: StyleBox = _hud._hotbar_panels[1].get_theme_stylebox("panel")
	var active_id: int = _hud._hotbar_buttons[1].get_instance_id()
	var buff: Array[Dictionary] = [{"id": "wet", "label": "Wet", "remaining_s": 4.0, "color": Color.SKY_BLUE}]
	for i: int in range(16):
		_hud.update_header("灰帆自由港潮汐码头旁的临时停靠区", "第4日 17:45", "落日晴朗", false)
		_hud.update_vitals(77.0, 100.0, 92.0, 100.0, 71.0, 100.0)
		_hud.update_telemetry(60, "High", "runtime", "water", 12.5)
		_hud.update_environment_and_buffs("水磨坊", 18.5, "落日晴朗", buff)
	await _settle_layout()
	_expect(_hud._hotbar_buttons[1].get_instance_id() == active_id and _hud._hotbar_panels[1].get_theme_stylebox("panel") == slot_style, "Steady data and changing bucket content reuse controls and slot styles")
	_expect(_hud._bucket_label.text == "12.5 L" and _hud._buff_summary_label.text == "潮湿", "Bucket and status show live content")
	_hud.update_environment_and_buffs("水磨坊", 18.5, "落日晴朗", [])
	_expect(not _hud._buff_summary_label.is_visible_in_tree(), "Cleared status vacates its row")


func _click(button: Button) -> void:
	var point: Vector2 = button.get_global_transform_with_canvas() * (button.size * 0.5)
	var motion := InputEventMouseMotion.new()
	motion.position = point
	motion.global_position = point
	_viewport.push_input(motion, true)
	for pressed: bool in [true, false]:
		var event := InputEventMouseButton.new()
		event.position = point
		event.global_position = point
		event.button_index = MOUSE_BUTTON_LEFT
		event.pressed = pressed
		_viewport.push_input(event, true)


func _press_key(key: Key) -> void:
	for pressed: bool in [true, false]:
		var event := InputEventKey.new()
		event.keycode = key
		event.physical_keycode = key
		event.pressed = pressed
		_viewport.push_input(event, true)


func _settle_layout() -> void:
	await process_frame
	await process_frame


func _contrast_ratio(a: Color, b: Color) -> float:
	var x: Color = a.srgb_to_linear()
	var y: Color = b.srgb_to_linear()
	var weights := Vector3(0.2126, 0.7152, 0.0722)
	var ax: float = weights.dot(Vector3(x.r, x.g, x.b))
	var by: float = weights.dot(Vector3(y.r, y.g, y.b))
	return (maxf(ax, by) + 0.05) / (minf(ax, by) + 0.05)


func _expect(condition: bool, description: String) -> void:
	if not condition:
		_failures.append(description)

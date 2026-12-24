extends Control

## A session-local view of committed events. No gameplay data or UI nodes are
## retained in a row. Inactive channels are rebuilt on selection, never polled.
## The drawer is a warm-paper ledger: rows carry no timestamps or tags on screen,
## the All page tells channels apart by ink alone.
signal expanded_changed(opened: bool)

const EVENT_THEME := preload("res://themes/freeport_events.tres")
const Tokens := preload("res://scripts/player_ui/freeport_player_theme.gd")
const CAPACITY := 200
const MAX_CHARS := 512
const CAPTION := "事件记录"
# Channel ids stay stable for saved callers; "combat" and "world" are the
# player-facing names of the action and system channels.
const CHANNELS := ["all", "dialogue", "action", "system"]
const FILTERS := ["all", "dialogue", "combat", "world"]
const TITLES := ["全部", "对话", "战斗", "世界"]
const ALIASES := {"combat": "action", "world": "system"}
const INKS := {"dialogue": Tokens.VERDIGRIS_INK, "action": Tokens.RUST, "system": Tokens.INK}

var toggle := Button.new()
var drawer := PanelContainer.new()
var _tabs := TabContainer.new()
var _rows: Array[Dictionary] = []
var _pending := false
var _shown := 0
var _evicted_paragraphs := 0


func setup(copy_font: Font, title_font: Font) -> void:
	name = "BottomRightDiceLog"
	mouse_filter = MOUSE_FILTER_IGNORE
	theme = EVENT_THEME.duplicate() as Theme
	if copy_font:
		theme.default_font = copy_font
	_apply_paper_ledger(theme)
	toggle.name = "DiceLogToggleChip"
	toggle.text = "记录"
	toggle.tooltip_text = "%s [L]" % CAPTION
	toggle.focus_mode = FOCUS_NONE
	toggle.toggle_mode = true
	_style_toggle()
	toggle.pressed.connect(func() -> void: set_open(not drawer.visible))
	add_child(toggle)
	toggle.set_anchors_and_offsets_preset(PRESET_FULL_RECT)

	drawer.name = "DiceLogDrawer"
	drawer.hide()
	drawer.mouse_filter = MOUSE_FILTER_STOP
	drawer.mouse_force_pass_scroll_events = false
	add_child(drawer)
	var column := VBoxContainer.new()
	drawer.add_child(column)
	var header := HBoxContainer.new()
	header.add_theme_constant_override("separation", 10)
	column.add_child(header)
	var title := Label.new()
	title.text = CAPTION
	if title_font:
		title.add_theme_font_override("font", title_font)
	title.add_theme_font_size_override("font_size", 17)
	title.add_theme_color_override("font_color", Tokens.RUST)
	title.size_flags_horizontal = SIZE_EXPAND_FILL
	header.add_child(title)
	var latest := Button.new()
	latest.name = "Latest"
	latest.text = "最新"
	latest.tooltip_text = "End"
	latest.focus_mode = FOCUS_NONE
	latest.pressed.connect(_scroll_to_end)
	header.add_child(latest)

	_tabs.name = "EventTabs"
	_tabs.size_flags_vertical = SIZE_EXPAND_FILL
	column.add_child(_tabs)
	_tabs.get_tab_bar().focus_mode = FOCUS_NONE
	for index: int in CHANNELS.size():
		var page := RichTextLabel.new()
		page.name = CHANNELS[index]
		page.bbcode_enabled = false
		page.scroll_active = true
		page.scroll_following = true
		page.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		page.mouse_force_pass_scroll_events = false
		_tabs.add_child(page)
		_tabs.set_tab_title(index, TITLES[index])
	_tabs.tab_changed.connect(func(_index: int) -> void: _render(true))


func _apply_paper_ledger(ledger: Theme) -> void:
	var paper := Tokens.plate(Tokens.PAPER, Tokens.RUST, Vector2(14.0, 10.0), 3, 0)
	paper.border_width_top = 3
	paper.shadow_color = Tokens.LIFT_SHADOW
	paper.shadow_size = 6
	paper.shadow_offset = Vector2(0.0, 3.0)
	ledger.set_stylebox("panel", "PanelContainer", paper)
	ledger.set_color("font_color", "Label", Tokens.INK)
	ledger.set_color("default_color", "RichTextLabel", Tokens.INK)
	ledger.set_color("font_color", "Button", Tokens.INK)
	ledger.set_color("font_hover_color", "Button", Tokens.RUST)
	ledger.set_color("font_pressed_color", "Button", Tokens.SALT)
	ledger.set_stylebox("normal", "Button", Tokens.plate(Tokens.PAPER_FACING, Tokens.PAPER_RULE, Vector2(9.0, 3.0)))
	ledger.set_stylebox("hover", "Button", Tokens.plate(Tokens.PAPER_FACING, Tokens.RUST, Vector2(9.0, 3.0)))
	ledger.set_stylebox("pressed", "Button", Tokens.plate(Tokens.RUST, Tokens.RUST, Vector2(9.0, 3.0)))
	ledger.set_color("font_unselected_color", "TabContainer", Tokens.INK_MUTED)
	ledger.set_color("font_hovered_color", "TabContainer", Tokens.RUST)
	ledger.set_color("font_selected_color", "TabContainer", Tokens.SALT)
	var selected := Tokens.plate(Tokens.RUST, Color.TRANSPARENT, Vector2(10.0, 4.0), 2, 0)
	var idle := StyleBoxEmpty.new()
	idle.content_margin_left = 10.0
	idle.content_margin_right = 10.0
	idle.content_margin_top = 4.0
	idle.content_margin_bottom = 4.0
	ledger.set_stylebox("tab_selected", "TabContainer", selected)
	ledger.set_stylebox("tab_unselected", "TabContainer", idle)
	ledger.set_stylebox("tab_hovered", "TabContainer", Tokens.plate(Tokens.PAPER_FACING, Color.TRANSPARENT, Vector2(10.0, 4.0), 2, 0))
	var page := Tokens.plate(Color.TRANSPARENT, Tokens.PAPER_RULE, Vector2(4.0, 8.0), 0, 0)
	page.border_width_top = 1
	ledger.set_stylebox("panel", "TabContainer", page)
	ledger.set_stylebox("scroll", "VScrollBar", Tokens.plate(Tokens.PAPER_FACING, Color.TRANSPARENT, Vector2(3.0, 0.0), 2, 0))
	var thumb := Tokens.plate(Tokens.INK_MUTED, Color.TRANSPARENT, Vector2(3.0, 6.0), 2, 0)
	ledger.set_stylebox("grabber", "VScrollBar", thumb)
	ledger.set_stylebox("grabber_highlight", "VScrollBar", thumb)
	ledger.set_stylebox("grabber_pressed", "VScrollBar", thumb)


func _style_toggle() -> void:
	# The chip sits with the dark field islands; only the opened drawer is paper.
	var idle := Tokens.plate(Tokens.HUD_PLATE, Tokens.HAIRLINE, Vector2(9.0, 4.0))
	var lit := Tokens.plate(Tokens.SEA, Tokens.OCHRE, Vector2(9.0, 4.0))
	toggle.add_theme_stylebox_override("normal", idle)
	toggle.add_theme_stylebox_override("hover", lit)
	toggle.add_theme_stylebox_override("pressed", lit)
	toggle.add_theme_stylebox_override("hover_pressed", lit)
	toggle.add_theme_color_override("font_color", Tokens.SALT)
	toggle.add_theme_color_override("font_hover_color", Tokens.OCHRE)
	toggle.add_theme_color_override("font_pressed_color", Tokens.OCHRE)
	toggle.add_theme_color_override("font_hover_pressed_color", Tokens.OCHRE)


func reflow(viewport_size: Vector2, narrow: bool) -> void:
	# The toggle stays in the existing footer. Lift the drawer clear of the
	# center action dock even at 640x360, where it has its own footer line.
	var lift := 6.0 if narrow else 52.0
	var height := clampf(viewport_size.y * 0.39, 156.0, 356.0)
	# Reserve the idle right hand's grip near 69% of frame width at 720p+.
	var width := minf(viewport_size.x - 24.0, clampf(viewport_size.x * 0.27, 350.0, 492.0))
	drawer.size = Vector2(width, height)
	drawer.position = Vector2(size.x - drawer.size.x, -lift - drawer.size.y)


func record(message: String, category: String) -> void:
	if message.is_empty():
		return
	category = ALIASES.get(category, category)
	if not INKS.has(category):
		category = "system"
	if message.length() > MAX_CHARS:
		message = message.left(MAX_CHARS - 1) + "…"
	_rows.append({"time": Time.get_time_string_from_system(), "category": category, "message": message})
	var relevant := _matches(category)
	if _rows.size() > CAPACITY:
		var removed: Dictionary = _rows.pop_front()
		if drawer.visible and _matches(removed.category):
			relevant = true
			_evicted_paragraphs += 1 + str(removed.message).count("\n")
	if drawer.visible and relevant and not _pending:
		_pending = true
		_flush.call_deferred()


func _flush() -> void:
	if _pending and drawer.visible:
		_render(false)
	_pending = false


func recent_messages() -> Array[String]:
	var messages: Array[String] = []
	for row: Dictionary in _rows.slice(-3):
		messages.append(row.message)
	return messages


func _matches(category: String) -> bool:
	return _tabs.current_tab == 0 or CHANNELS[_tabs.current_tab] == category


func _page() -> RichTextLabel:
	return _tabs.get_current_tab_control() as RichTextLabel


func _render(jump: bool) -> void:
	_pending = false
	var page := _page()
	var bar := page.get_v_scroll_bar()
	var old_value := bar.value
	var following := jump or old_value >= bar.max_value - bar.page - 1.0
	if not following and _evicted_paragraphs > 0:
		# Keep the same row under the reader's eye when older history expires.
		if _evicted_paragraphs < page.get_paragraph_count():
			old_value -= page.get_paragraph_offset(_evicted_paragraphs)
		else:
			old_value = 0.0
	_evicted_paragraphs = 0
	page.scroll_following = following
	page.clear()
	_shown = 0
	for row: Dictionary in _rows:
		if not _matches(row.category):
			continue
		if _shown > 0:
			page.newline()
		# Never interpolate player or NPC copy into BBCode.
		page.push_color(INKS[row.category] if _tabs.current_tab == 0 else Tokens.INK)
		page.add_text(row.message)
		page.pop()
		_shown += 1
	if _shown == 0:
		page.push_color(Tokens.INK_MUTED)
		page.add_text("暂无记录")
		page.pop()
	if following:
		_scroll_to_end()
	else:
		# Flush the new wrapping before restoring the previous scroll offset.
		page.get_content_height()
		bar.value = old_value


func _scroll_to_end() -> void:
	var bar := _page().get_v_scroll_bar()
	bar.value = bar.max_value


func set_open(opened: bool) -> void:
	if opened == drawer.visible:
		return
	drawer.visible = opened
	toggle.set_pressed_no_signal(opened)
	if opened:
		_render(true)
	expanded_changed.emit(opened)


func select_category(category: String) -> void:
	var index := CHANNELS.find(ALIASES.get(category, category))
	if index >= 0:
		_tabs.current_tab = index


func handle_key(keycode: Key) -> bool:
	if keycode == KEY_L:
		set_open(not drawer.visible)
		return true
	if not drawer.visible:
		return false
	var bar := _page().get_v_scroll_bar()
	match keycode:
		KEY_ESCAPE:
			set_open(false)
		KEY_LEFT, KEY_RIGHT:
			_tabs.current_tab = posmod(_tabs.current_tab + (1 if keycode == KEY_RIGHT else -1), CHANNELS.size())
		KEY_PAGEUP, KEY_PAGEDOWN:
			bar.value += maxf(18.0, bar.page - 20.0) * (1.0 if keycode == KEY_PAGEDOWN else -1.0)
		KEY_HOME:
			bar.value = 0.0
		KEY_END:
			_scroll_to_end()
		_:
			return false
	return true


func snapshot() -> Dictionary:
	_flush()
	var bar := _page().get_v_scroll_bar()
	var opened := drawer.is_visible_in_tree()
	return {
		"open": opened, "category": CHANNELS[_tabs.current_tab], "filter": FILTERS[_tabs.current_tab], "caption": CAPTION,
		"entries": _rows.duplicate(true), "visible_text": _page().get_parsed_text() if opened else "",
		"visible_rows": _visible_rows() if opened else [],
		"rect": _rect(drawer), "content_rect": _rect(_page()), "toggle_rect": _rect(toggle),
		"tabs": TITLES.duplicate(), "filters": FILTERS.duplicate(), "scroll": bar.value, "max_scroll": maxf(0.0, bar.max_value - bar.page),
		"capacity": CAPACITY, "visible_count": _shown if opened else 0,
	}


func _rect(control: Control) -> Dictionary:
	var rect := control.get_global_rect()
	return {"x": rect.position.x, "y": rect.position.y, "width": rect.size.x, "height": rect.size.y}


func _visible_rows() -> Array[Dictionary]:
	var page := _page()
	var bar := page.get_v_scroll_bar()
	var visible_rows: Array[Dictionary] = []
	var paragraph := 0
	for row: Dictionary in _rows:
		if not _matches(row.category):
			continue
		var top := page.get_paragraph_offset(paragraph) - bar.value
		if top >= page.size.y:
			break
		paragraph += 1 + str(row.message).count("\n")
		var bottom: float = page.get_paragraph_offset(paragraph) if paragraph < page.get_paragraph_count() else page.get_content_height()
		if bottom > bar.value:
			var visible_row := row.duplicate()
			visible_row["y"] = top
			visible_rows.append(visible_row)
	return visible_rows

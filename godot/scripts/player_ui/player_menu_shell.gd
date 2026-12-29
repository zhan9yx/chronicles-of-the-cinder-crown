extends RefCounted

## Character, inventory, workshop, journal and map folios share one entry list
## and one FreeportPlayerTheme tab-bar / row vocabulary so every overlay menu
## opens the same pages with unified height, spacing and contrast.

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")

const TAB_BAR_HEIGHT: float = PlayerTheme.CONTROL_H
const ROW_MIN_HEIGHT: float = 40.0

const ENTRIES: Array[Dictionary] = [
	{"glyph": "bag", "panel": "inventory", "icon": "backpack", "title": "行囊", "key": "I"},
	{"glyph": "wardrobe", "panel": "character", "icon": "wardrobe", "title": "衣柜", "key": "C"},
	{"glyph": "lute", "panel": "workshop", "icon": "anvil", "title": "工坊", "key": "K"},
	{"glyph": "journal", "panel": "journal", "icon": "journal", "title": "日志", "key": "J"},
	{"glyph": "codex", "panel": "map", "icon": "map", "title": "舆图", "key": "M"},
]


## Hover text: the folio name with its key, nothing more.
static func tooltip_for(entry: Dictionary) -> String:
	return "%s [%s]" % [entry.title, entry.key]


static func entry_for_panel(panel_name: String) -> Dictionary:
	for entry: Dictionary in ENTRIES:
		if entry.panel == panel_name:
			return entry
	return {}


static func panel_names() -> PackedStringArray:
	var names := PackedStringArray()
	for entry: Dictionary in ENTRIES:
		names.append(entry.panel)
	return names


## Builds a matched-height (36 px) horizontal tab bar for folio and modal screens.
static func build_tab_bar(tabs: Array[Dictionary], active_id: String, on_select: Callable = Callable()) -> HBoxContainer:
	var bar := HBoxContainer.new()
	bar.name = "ShellTabBar"
	bar.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	for spec: Dictionary in tabs:
		var tab_id := str(spec.get("id", spec.get("panel", "")))
		var title := str(spec.get("title", tab_id))
		var key_hint := str(spec.get("key", ""))
		var btn := Button.new()
		btn.name = "Tab_%s" % tab_id
		btn.text = title
		btn.set_meta(&"tab_id", tab_id)
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if not key_hint.is_empty():
			btn.tooltip_text = "%s [%s]" % [title, key_hint]
		var variant: StringName = &"tab_active" if tab_id == active_id else &"tab"
		PlayerTheme.style_button(btn, variant, TAB_BAR_HEIGHT, PlayerTheme.FONT_UI)
		if on_select.is_valid():
			btn.pressed.connect(func() -> void: on_select.call(tab_id))
		bar.add_child(btn)
	return bar


static func update_tab_bar_active(tab_bar: Node, active_id: String) -> void:
	if tab_bar == null:
		return
	for child: Node in tab_bar.get_children():
		if child is Button and child.has_meta(&"tab_id"):
			var is_active := str(child.get_meta(&"tab_id")) == active_id
			PlayerTheme.style_button(child as Button, &"tab_active" if is_active else &"tab", TAB_BAR_HEIGHT, PlayerTheme.FONT_UI)


## Scannable list row: 1 short title + compact status pill + optional 36 px action.
static func make_scannable_row(
	title: String,
	status_text: String = "",
	status_color: Color = PlayerTheme.VERDIGRIS,
	action_label: String = "",
	on_action: Callable = Callable(),
	selected: bool = false
) -> PanelContainer:
	var row_panel := PanelContainer.new()
	row_panel.custom_minimum_size = Vector2(0.0, ROW_MIN_HEIGHT)
	row_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var bg := PlayerTheme.FIELD_ACTIVE if selected else PlayerTheme.FIELD_INSET
	var border := PlayerTheme.FLAME if selected else PlayerTheme.BRASS_HAIRLINE
	row_panel.add_theme_stylebox_override(&"panel", PlayerTheme.plate(bg, border, Vector2(12.0, 6.0), PlayerTheme.RADIUS_MD, 1))

	var hbox := HBoxContainer.new()
	hbox.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	row_panel.add_child(hbox)

	var title_label := PlayerTheme.make_label(PlayerTheme.sanitize_copy(title), PlayerTheme.FONT_BODY, PlayerTheme.SALT, false)
	title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	PlayerTheme.configure_single_line_label(title_label, true)
	hbox.add_child(title_label)

	if not status_text.strip_edges().is_empty():
		hbox.add_child(PlayerTheme.make_status_pill(status_text, status_color, true))

	if not action_label.strip_edges().is_empty():
		var action_btn := Button.new()
		action_btn.text = action_label
		PlayerTheme.style_button(action_btn, &"secondary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
		if on_action.is_valid():
			action_btn.pressed.connect(on_action)
		hbox.add_child(action_btn)

	return row_panel

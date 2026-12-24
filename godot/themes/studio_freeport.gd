extends RefCounted

## Native Godot 4.7 Theme variations inherit the game's existing Freeport fonts,
## tooltips, focus traversal and scrollbars. No separate UI renderer or addon.
const Freeport = preload("res://themes/freeport_sundown_theme.gd")
const T = preload("res://themes/freeport_sundown_tokens.gd")
const OBSIDIAN := Color("#0b161ce9")
const BRONZE := Color("#a97a4f")
const RULE := Color("#ad855b7a")
const IVORY := Color("#f3e6cd")


static func plate(fill: Color, edge: Color, padding: int = 6, radius: int = 3) -> StyleBoxFlat:
	var box := StyleBoxFlat.new()
	box.bg_color = fill
	box.border_color = edge
	box.set_border_width_all(1)
	box.set_corner_radius_all(radius)
	box.set_content_margin_all(padding)
	return box


static func make_theme() -> Theme:
	var theme := Freeport.get_theme().duplicate() as Theme
	theme.set_stylebox("panel", "PanelContainer", StyleBoxEmpty.new())
	theme.set_stylebox("panel", "ScrollContainer", StyleBoxEmpty.new())
	theme.set_constant("separation", "VBoxContainer", 9)
	theme.set_constant("separation", "HBoxContainer", 6)
	theme.set_constant("h_separation", "GridContainer", 6)
	theme.set_constant("v_separation", "GridContainer", 6)
	theme.set_stylebox("separator", "HSeparator", plate(RULE, Color.TRANSPARENT, 0, 0))
	theme.set_color("font_color", "Label", IVORY)
	theme.set_font_size("font_size", "Label", 14)
	theme.set_font_size("font_size", "Button", 14)
	theme.set_color("font_focus_color", "Button", T.OCHRE)
	theme.set_color("font_disabled_color", "Button", Color("#829191"))
	theme.set_stylebox("focus", "Button", plate(Color.TRANSPARENT, T.OCHRE, 0))
	_button(theme, "StudioChoice", Color("#132329d9"), RULE, IVORY)
	_button(theme, "StudioSelected", Color("#483224ef"), T.OCHRE, T.OCHRE)
	_button(theme, "StudioStep", Color("#08161bc8"), RULE, T.MIST)
	_button(theme, "StudioActiveStep", T.RUST, T.OCHRE, T.SALT)
	_button(theme, "StudioPrimary", T.OCHRE, T.SALT, T.NIGHT)
	theme.set_font_size("font_size", "StudioPrimary", 17)
	var groove := plate(Color("#42382c"), RULE, 0, 2)
	groove.content_margin_top = 2
	groove.content_margin_bottom = 2
	theme.set_stylebox("slider", "HSlider", groove)
	var active := groove.duplicate() as StyleBoxFlat
	active.bg_color = T.OCHRE
	for state in ["grabber_area", "grabber_area_highlight"]:
		theme.set_stylebox(state, "HSlider", active)
	var handle := Image.new()
	handle.load_svg_from_string('<svg xmlns="http://www.w3.org/2000/svg" width="18" height="22"><path fill="#422f24" stroke="#ffcf8c" stroke-width="1.5" d="M9 1L17 11 9 21 1 11Z"/><path fill="#ffcf8c" d="M9 5L13 11 9 17 5 11Z"/></svg>')
	var knob := ImageTexture.create_from_image(handle)
	for state in ["grabber", "grabber_highlight"]:
		theme.set_icon(state, "HSlider", knob)
	return theme


static func _button(theme: Theme, kind: String, fill: Color, edge: Color, ink: Color) -> void:
	theme.set_type_variation(kind, "Button")
	var standard := plate(fill, edge)
	theme.set_stylebox("normal", kind, standard)
	theme.set_stylebox("disabled", kind, plate(Color("#0a171abd"), RULE))
	theme.set_stylebox("hover", kind, plate(fill.lightened(0.15), T.OCHRE))
	theme.set_stylebox("pressed", kind, plate(fill.darkened(0.12), T.SALT))
	for state in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
		theme.set_color(state, kind, ink)

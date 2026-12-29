extends PanelContainer

## The one objective the player is pursuing, set as a single line. The flame
## left edge marks it as a goal; the full chapter lives in the journal.

const Tokens := preload("res://scripts/player_ui/freeport_player_theme.gd")

var title_label := Label.new()
var _title := ""
var _detail := ""


func setup(copy_font: Font = null) -> void:
	name = "ActiveObjectiveCue"
	mouse_filter = MOUSE_FILTER_IGNORE
	var style := Tokens.plate(Tokens.OBSIDIAN_PLATE, Tokens.BRASS_HAIRLINE, Vector2(10.0, 4.0), Tokens.RADIUS_SM, 1)
	style.border_color = Tokens.FLAME
	style.border_width_left = 2
	style.border_width_top = 0
	style.border_width_right = 0
	style.border_width_bottom = 0
	add_theme_stylebox_override(&"panel", style)
	title_label.name = "ObjectiveTitle"
	title_label.mouse_filter = MOUSE_FILTER_IGNORE
	title_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	title_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	var resolved_font: Font = copy_font if copy_font != null else Tokens.get_copy_font()
	title_label.add_theme_font_override(&"font", resolved_font)
	title_label.add_theme_font_size_override(&"font_size", Tokens.FONT_CAPTION)
	title_label.add_theme_color_override(&"font_color", Tokens.SALT)
	add_child(title_label)


## Returns true when the shown objective changed.
func set_objective(title: String, detail: String = "") -> bool:
	var clean := Tokens.sanitize_copy(title)
	var clean_detail := Tokens.sanitize_copy(detail)
	if clean == _title and clean_detail == _detail:
		return false
	_title = clean
	_detail = clean_detail
	title_label.text = _title
	tooltip_text = _detail
	return true


func has_objective() -> bool:
	return not _title.is_empty()


func get_objective() -> Dictionary:
	return {"title": _title, "detail": _detail}


func preferred_width(max_width: float) -> float:
	var font := title_label.get_theme_font(&"font")
	var size := title_label.get_theme_font_size(&"font_size")
	var text_w := font.get_string_size(_title, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x
	return clampf(ceilf(text_w) + 24.0, 96.0, max_width)

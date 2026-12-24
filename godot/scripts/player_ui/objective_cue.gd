extends PanelContainer

## The one objective the player is pursuing, set as a single line. The rust
## edge marks it as a goal; the full chapter lives in the journal.

const Tokens := preload("res://scripts/player_ui/freeport_player_theme.gd")

var title_label := Label.new()
var _title := ""
var _detail := ""


func setup(copy_font: Font) -> void:
	name = "ActiveObjectiveCue"
	mouse_filter = MOUSE_FILTER_IGNORE
	var style := Tokens.plate(Tokens.HUD_PLATE, Color.TRANSPARENT, Vector2(9.0, 4.0), 2, 0)
	style.border_color = Tokens.FLAME
	style.border_width_left = 2
	add_theme_stylebox_override("panel", style)
	title_label.name = "ObjectiveTitle"
	title_label.mouse_filter = MOUSE_FILTER_IGNORE
	title_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	title_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	if copy_font != null:
		title_label.add_theme_font_override("font", copy_font)
	title_label.add_theme_font_size_override("font_size", 12)
	title_label.add_theme_color_override("font_color", Tokens.SALT)
	add_child(title_label)


## Returns true when the shown objective changed.
func set_objective(title: String, detail: String = "") -> bool:
	var clean := title.strip_edges()
	if clean == _title and detail == _detail:
		return false
	_title = clean
	_detail = detail.strip_edges()
	title_label.text = _title
	tooltip_text = _detail
	return true


func has_objective() -> bool:
	return not _title.is_empty()


func get_objective() -> Dictionary:
	return {"title": _title, "detail": _detail}


func preferred_width(max_width: float) -> float:
	var font := title_label.get_theme_font("font")
	var size := title_label.get_theme_font_size("font_size")
	var text_w := font.get_string_size(_title, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x
	return clampf(ceilf(text_w) + 24.0, 96.0, max_width)

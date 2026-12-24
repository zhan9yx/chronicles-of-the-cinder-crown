extends RefCounted

## Freeport at Sundown tokens, proportional typography and the audits that keep
## player-facing UI free of fixed-width faces, prose clutter and weak contrast.

const NIGHT := Color("#091c25")
const SEA := Color("#12303a")
const SHOAL := Color("#21434a")
const PAPER := Color("#f1e6ca")
const PAPER_FACING := Color("#e7d9b8")
const INK := Color("#213338")
const INK_MUTED := Color("#3d5154")
const RUST := Color("#943826")
const RUST_HOVER := Color("#b54a30")
const FLAME := Color("#ff855e")
const OCHRE := Color("#ffcf8c")
const SALT := Color("#fff4d9")
const MIST := Color("#b2c9ca")
const VERDIGRIS := Color("#8de1cf")
const VERDIGRIS_INK := Color("#1d5a50")
const HUD_PLATE := Color("#071c25ed")
const HAIRLINE := Color(0.705882, 0.870588, 0.831373, 0.23)
const PAPER_RULE := Color(0.184314, 0.262745, 0.243137, 0.24)
const LIFT_SHADOW := Color("#03111766")

const DISPLAY_FAMILIES: PackedStringArray = [
	"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", "SimSun", "Georgia", "Times New Roman",
]
const COPY_FAMILIES: PackedStringArray = [
	"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Helvetica Neue", "Arial",
]
const FIXED_WIDTH_MARKERS: PackedStringArray = [
	"mono", "courier", "consolas", "menlo", "monaco", "fixedsys", "fixed", "jetbrains", "fira code",
	"source code", "sf mono", "lucida console", "andale", "inconsolata", "hack",
]


static func make_display_font() -> SystemFont:
	var font := SystemFont.new()
	font.font_names = DISPLAY_FAMILIES
	return font


static func make_copy_font() -> SystemFont:
	var font := SystemFont.new()
	font.font_names = COPY_FAMILIES
	return font


static func is_fixed_width_font(font: Font) -> bool:
	if font == null:
		return false
	if font is FontVariation:
		return is_fixed_width_font((font as FontVariation).base_font)
	var names := PackedStringArray()
	if font is SystemFont:
		names = (font as SystemFont).font_names
	elif font is FontFile:
		names.append((font as FontFile).font_name)
		names.append(font.resource_path.get_file())
	return is_fixed_width_family(names)


static func is_fixed_width_family(names: PackedStringArray) -> bool:
	for raw: String in names:
		var lower := raw.to_lower()
		for marker: String in FIXED_WIDTH_MARKERS:
			if lower.contains(marker):
				return true
	return false


## Every Control's resolved text face under root. RichTextLabel copy is set with
## `normal_font`; BBCode is disabled in player UI so its code face never renders.
static func audit_fixed_width(root: Node) -> Array[String]:
	var issues: Array[String] = []
	_collect_fixed_width(root, issues)
	return issues


static func _collect_fixed_width(node: Node, issues: Array[String]) -> void:
	if node is Control:
		var control := node as Control
		var item := "normal_font" if control is RichTextLabel else "font"
		if is_fixed_width_font(control.get_theme_font(item)):
			issues.append(str(control.get_path()))
		if control is RichTextLabel and (control as RichTextLabel).bbcode_enabled:
			issues.append("%s:bbcode" % control.get_path())
	for child: Node in node.get_children():
		_collect_fixed_width(child, issues)


## Visible text the player can read right now, skipping hidden subtrees.
static func visible_copy(root: Node) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	_collect_copy(root, out)
	return out


static func _collect_copy(node: Node, out: Array[Dictionary]) -> void:
	if node is CanvasItem and not (node as CanvasItem).visible:
		return
	var text := ""
	if node is Label:
		text = (node as Label).text
	elif node is Button:
		text = (node as Button).text
	elif node is RichTextLabel:
		text = (node as RichTextLabel).get_parsed_text()
	text = text.strip_edges()
	if not text.is_empty():
		out.append({"path": str(node.get_path()), "text": text})
	for child: Node in node.get_children():
		_collect_copy(child, out)


static func contrast_ratio(foreground: Color, background: Color) -> float:
	var a := _luminance(foreground)
	var b := _luminance(background)
	return (maxf(a, b) + 0.05) / (minf(a, b) + 0.05)


static func _luminance(color: Color) -> float:
	var linear := color.srgb_to_linear()
	return 0.2126 * linear.r + 0.7152 * linear.g + 0.0722 * linear.b


static func plate(bg: Color, border: Color = Color.TRANSPARENT, pad := Vector2(8.0, 4.0), radius: int = 3, border_width: int = 1) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = bg
	style.border_color = border
	if border.a > 0.0:
		style.set_border_width_all(border_width)
	style.set_corner_radius_all(radius)
	style.content_margin_left = pad.x
	style.content_margin_right = pad.x
	style.content_margin_top = pad.y
	style.content_margin_bottom = pad.y
	return style

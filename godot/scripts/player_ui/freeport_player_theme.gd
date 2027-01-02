class_name FreeportPlayerTheme
extends RefCounted

## Unified Freeport at Sundown desktop RPG design system.
##
## One cohesive palette (warm obsidian-slate glass panels, subtle aged-brass
## hairlines, parchment-cream typography, unified 4/8/12/16/24 px rhythm,
## matched 36 px interactive controls with 6 px radii, proportional serif
## display + clean sans-serif UI body, and zero fixed-width fonts).

# Core Freeport Sundown palette (preserved for historical & HUD parity)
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

# Unified obsidian-slate glass & aged-brass surfaces
const OBSIDIAN_PLATE := Color("#0a1922eb")
const OBSIDIAN_DEEP := Color("#06131bf2")
const OVERLAY_START := Color("#071c25f0")
const FIELD_PLATE := Color("#0a1922e8")
const FIELD_SCRIM := Color("#07161fd6")
const FIELD_INSET := Color("#0f2531eb")
const FIELD_HOVER := Color("#173646f2")
const FIELD_ACTIVE := Color("#1e4456f7")
const OTS_PLATE := Color("#0c222cf7")
const TRACK_BG := Color("#0d222cd9")
const SPENT := Color("#2e4a50")
const SHADOW_TEXT := Color("#031117cc")

# Aged brass & metallic accents
const BRASS := Color("#c89e64")
const BRASS_MUTED := Color("#8a7456")
const BRASS_HAIRLINE := Color(0.784314, 0.619608, 0.392157, 0.34)
const BRASS_BORDER := Color(0.784314, 0.619608, 0.392157, 0.52)
const BRONZE := Color("#6a4a33")
const COPPER := Color("#c88255")
const BEVEL := Color("#4e3425")
const FIELD_OUTLINE := Color(0.784314, 0.619608, 0.392157, 0.30)

# Semantic vitals & status tokens
const HP_FILL := Color("#c94a34")
const HP_BG := Color("#3b1a16")
const STAMINA_FILL := Color("#8de1cf")
const MANA_FILL := Color("#4a9eb8")
const SHIELD_FILL := Color("#b2c9ca")
const POISE_FILL := Color("#d8a65a")
const STATUS_OK := Color("#8de1cf")
const STATUS_WARN := Color("#ffcf8c")
const STATUS_DANGER := Color("#e06850")
const STATUS_INFO := Color("#6cb8d4")

# Unified spacing rhythm (4 / 8 / 12 / 16 / 24 px)
const SPACE_XS: int = 4
const SPACE_SM: int = 8
const SPACE_MD: int = 12
const SPACE_LG: int = 16
const SPACE_XL: int = 24

# Unified interactive geometry
const CONTROL_H: float = 36.0
const CONTROL_H_COMPACT: float = 32.0
const RADIUS_SM: int = 4
const RADIUS_MD: int = 6
const RADIUS_LG: int = 8

# Unified typographic scale
const FONT_DISPLAY_XL: int = 34
const FONT_H1: int = 24
const FONT_H2: int = 18
const FONT_H3: int = 15
const FONT_BODY: int = 14
const FONT_UI: int = 13
const FONT_CAPTION: int = 12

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

const HUMAN_LABELS: Dictionary = {
	"realtime": "实时",
	"tactical": "回合",
	"paused": "暂停",
	"idle": "待机",
	"ready": "就绪",
	"casting": "咏唱",
	"recovering": "回气",
	"staggered": "失衡",
	"wet": "潮湿",
	"damp": "润湿",
	"soaked": "浸透",
	"burning": "灼烧",
	"oiled": "浸油",
	"chilled": "寒颤",
	"frozen": "冻结",
	"shocked": "感电",
	"electrified": "感电",
	"poisoned": "中毒",
	"warm": "暖意",
	"warmed": "暖意",
	"bleeding": "流血",
	"stealth": "潜行",
	"boiling": "沸腾",
	"steaming": "蒸腾",
	"rising_steam": "热气蒸腾",
	"simmering": "温热",
	"scalding": "滚烫",
	"scalded": "烫伤",
	"overheated": "过热",
	"frostbitten": "冻伤",
	"heat_shimmer_embers": "炽热",
	"cool_condensation_mist": "冰凉",
	"luminous_motes": "微光",
	"brimming": "满盈",
	"half_full": "半满",
	"nearly_empty": "将罄",
	"empty": "空置",
	"molten": "熔炽",
	"ember": "余烬",
	"clear_water": "清水",
	"hot_broth": "热汤",
	"spiced_cocoa": "热可可",
	"healing_elixir": "疗愈药剂",
	"chilled_citrus": "冰沁果饮",
	"molten_iron": "熔铁",
	"normal": "晴朗",
	"clear": "晴朗",
	"sunny": "晴朗",
	"overcast": "多云",
	"rain": "阵雨",
	"heavy_rain": "暴雨",
	"storm": "雷雨",
	"fog": "海雾",
	"snow": "飞雪",
	"spring": "春",
	"summer": "夏",
	"autumn": "秋",
	"winter": "冬",
	"head": "头部",
	"torso": "躯干",
	"chest": "胸甲",
	"left_arm": "左臂",
	"right_arm": "右臂",
	"left_leg": "左腿",
	"right_leg": "右腿",
	"weapon": "兵刃",
	"shield": "盾牌",
	"core": "核心",
	"hero_warden": "守望者",
	"ash_raider_01": "灰烬袭掠者",
	"ash_raider_02": "灰烬斥候",
	"harbor_guard": "港卫",
	"town": "城镇",
	"village": "村落",
	"hamlet": "小聚落",
	"port": "港口",
	"harbor": "海港",
	"citadel": "要塞",
	"camp": "营地",
	"ruins": "遗迹",
	"shrine": "神祠",
	"landmark": "地标",
	"coastal": "海岸",
	"forest": "林地",
	"plains": "原野",
	"highlands": "高地",
	"marsh": "湿地",
	"mountain": "山脉",
	"desert": "荒漠",
	"tundra": "苔原",
	"active": "进行中",
	"completed": "已完成",
	"failed": "已失败",
	"available": "可接取",
	"locked": "未解锁",
	"unknown": "未知",
}


static var _display_font_cache: SystemFont = null
static var _copy_font_cache: SystemFont = null


static func clear_static_cache() -> void:
	_display_font_cache = null
	_copy_font_cache = null


static func _filter_freetype_safe_names(preferred: PackedStringArray) -> PackedStringArray:
	var safe := PackedStringArray()
	for font_name: String in preferred:
		var font_path: String = OS.get_system_font_path(font_name)
		# macOS private-framework PingFangUI.ttc fails FreeType loading in Godot 4.x.
		if not font_path.is_empty() and font_path.contains("FontServices.framework/Resources/Reserved/"):
			continue
		safe.append(font_name)
	return safe if not safe.is_empty() else preferred


static func make_display_font() -> SystemFont:
	var font := SystemFont.new()
	font.font_names = _filter_freetype_safe_names(DISPLAY_FAMILIES)
	font.allow_system_fallback = true
	return font


static func make_copy_font() -> SystemFont:
	var font := SystemFont.new()
	font.font_names = _filter_freetype_safe_names(COPY_FAMILIES)
	font.allow_system_fallback = true
	return font


static func get_display_font() -> SystemFont:
	if _display_font_cache == null:
		_display_font_cache = make_display_font()
	return _display_font_cache


static func get_copy_font() -> SystemFont:
	if _copy_font_cache == null:
		_copy_font_cache = make_copy_font()
	return _copy_font_cache


static func clear_font_caches() -> void:
	_display_font_cache = null
	_copy_font_cache = null


static func make_display_variation(glyph_spacing: int = 2) -> FontVariation:
	var variation := FontVariation.new()
	variation.base_font = get_display_font()
	variation.spacing_glyph = glyph_spacing
	return variation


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
	style.anti_aliasing = true
	if border.a > 0.0 and border_width > 0:
		style.set_border_width_all(border_width)
	style.set_corner_radius_all(radius)
	style.content_margin_left = pad.x
	style.content_margin_right = pad.x
	style.content_margin_top = pad.y
	style.content_margin_bottom = pad.y
	return style


static func glass_plate(pad := Vector2(16.0, 12.0), accent_left: Color = Color.TRANSPARENT, radius: int = RADIUS_MD, with_shadow: bool = true) -> StyleBoxFlat:
	var style := plate(OBSIDIAN_PLATE, BRASS_HAIRLINE, pad, radius, 1)
	if accent_left.a > 0.0:
		style.border_color = accent_left
		style.border_width_left = 3
		style.border_width_top = 1
		style.border_width_right = 1
		style.border_width_bottom = 1
	if with_shadow:
		style.shadow_color = LIFT_SHADOW
		style.shadow_size = 10
		style.shadow_offset = Vector2(0.0, 4.0)
	return style


static func paper_plate(pad := Vector2(16.0, 12.0), radius: int = RADIUS_MD, with_shadow: bool = true) -> StyleBoxFlat:
	var style := plate(PAPER, PAPER_RULE, pad, radius, 1)
	if with_shadow:
		style.shadow_color = LIFT_SHADOW
		style.shadow_size = 10
		style.shadow_offset = Vector2(0.0, 4.0)
	return style


static func ots_plate(pad := Vector2(16.0, 12.0)) -> StyleBoxFlat:
	var style := plate(OTS_PLATE, FLAME, pad, RADIUS_MD, 0)
	style.border_width_left = 3
	style.shadow_color = LIFT_SHADOW
	style.shadow_size = 10
	style.shadow_offset = Vector2(0.0, 4.0)
	return style


static func button_style(variant: StringName = &"secondary", state: StringName = &"normal", radius: int = RADIUS_MD) -> StyleBoxFlat:
	var bg := FIELD_INSET
	var border := BRASS_HAIRLINE
	var bw := 1
	var pad := Vector2(14.0, 6.0)
	match variant:
		&"primary":
			bg = RUST
			border = FLAME
			if state == &"hover":
				bg = RUST_HOVER
				border = OCHRE
			elif state == &"pressed":
				bg = RUST.darkened(0.16)
				border = FLAME
			elif state == &"focus":
				bg = RUST_HOVER
				border = OCHRE
				bw = 2
			elif state == &"disabled":
				bg = Color(RUST, 0.36)
				border = Color(BRASS_HAIRLINE, 0.20)
		&"danger":
			bg = Color("#6f281f")
			border = STATUS_DANGER
			if state == &"hover":
				bg = Color("#8c3327")
				border = FLAME
			elif state == &"pressed":
				bg = Color("#561e17")
			elif state == &"focus":
				border = OCHRE
				bw = 2
			elif state == &"disabled":
				bg = Color("#4a221d80")
				border = Color(BRASS_HAIRLINE, 0.20)
		&"tab":
			bg = FIELD_SCRIM
			border = Color(BRASS_HAIRLINE, 0.24)
			pad = Vector2(14.0, 6.0)
			if state == &"hover":
				bg = FIELD_HOVER
				border = BRASS_BORDER
			elif state == &"pressed":
				bg = FIELD_ACTIVE
				border = FLAME
			elif state == &"focus":
				bg = FIELD_HOVER
				border = OCHRE
		&"tab_active":
			bg = FIELD_ACTIVE
			border = FLAME
			pad = Vector2(14.0, 6.0)
			if state == &"hover":
				bg = FIELD_ACTIVE.lightened(0.06)
				border = OCHRE
			elif state == &"focus":
				border = OCHRE
		&"ghost":
			bg = Color(0.0, 0.0, 0.0, 0.0)
			border = Color.TRANSPARENT
			bw = 0
			pad = Vector2(10.0, 6.0)
			if state == &"hover":
				bg = Color(FIELD_HOVER, 0.72)
				border = BRASS_HAIRLINE
				bw = 1
			elif state == &"pressed":
				bg = FIELD_ACTIVE
				border = FLAME
				bw = 1
			elif state == &"focus":
				bg = Color(FIELD_HOVER, 0.72)
				border = OCHRE
				bw = 1
		&"paper":
			bg = PAPER_FACING
			border = PAPER_RULE
			if state == &"hover":
				bg = SALT
				border = RUST
			elif state == &"pressed":
				bg = PAPER.darkened(0.08)
				border = RUST
			elif state == &"focus":
				bg = SALT
				border = RUST
				bw = 2
			elif state == &"disabled":
				bg = Color(PAPER_FACING, 0.50)
				border = Color(PAPER_RULE, 0.35)
		_:
			if state == &"hover":
				bg = FIELD_HOVER
				border = BRASS_BORDER
			elif state == &"pressed":
				bg = FIELD_ACTIVE
				border = FLAME
			elif state == &"focus":
				bg = FIELD_HOVER
				border = OCHRE
				bw = 2
			elif state == &"disabled":
				bg = Color(FIELD_INSET, 0.45)
				border = Color(BRASS_HAIRLINE, 0.16)
	var sb := plate(bg, border, pad, radius, bw)
	if variant == &"tab_active":
		sb.border_width_bottom = 2
	return sb


static func build_theme() -> Theme:
	var theme := Theme.new()
	var copy_font := get_copy_font()
	theme.default_font = copy_font
	theme.default_font_size = FONT_BODY

	theme.set_font(&"font", &"Label", copy_font)
	theme.set_font_size(&"font_size", &"Label", FONT_BODY)
	theme.set_color(&"font_color", &"Label", SALT)

	theme.set_font(&"normal_font", &"RichTextLabel", copy_font)
	theme.set_font(&"bold_font", &"RichTextLabel", copy_font)
	theme.set_font(&"italics_font", &"RichTextLabel", copy_font)
	theme.set_font(&"bold_italics_font", &"RichTextLabel", copy_font)
	theme.set_font_size(&"normal_font_size", &"RichTextLabel", FONT_BODY)
	theme.set_color(&"default_color", &"RichTextLabel", SALT)

	var panel_sb := glass_plate(Vector2(16.0, 12.0), Color.TRANSPARENT, RADIUS_MD, true)
	theme.set_stylebox(&"panel", &"PanelContainer", panel_sb)
	theme.set_stylebox(&"panel", &"Panel", panel_sb.duplicate())

	for cls_name: StringName in [&"Button", &"OptionButton", &"MenuButton", &"CheckButton", &"CheckBox"]:
		theme.set_font(&"font", cls_name, copy_font)
		theme.set_font_size(&"font_size", cls_name, FONT_UI)
		theme.set_color(&"font_color", cls_name, SALT)
		theme.set_color(&"font_hover_color", cls_name, SALT)
		theme.set_color(&"font_pressed_color", cls_name, OCHRE)
		theme.set_color(&"font_focus_color", cls_name, SALT)
		theme.set_color(&"font_disabled_color", cls_name, Color(MIST, 0.52))
		theme.set_stylebox(&"normal", cls_name, button_style(&"secondary", &"normal"))
		theme.set_stylebox(&"hover", cls_name, button_style(&"secondary", &"hover"))
		theme.set_stylebox(&"pressed", cls_name, button_style(&"secondary", &"pressed"))
		theme.set_stylebox(&"focus", cls_name, button_style(&"secondary", &"focus"))
		theme.set_stylebox(&"disabled", cls_name, button_style(&"secondary", &"disabled"))

	var input_normal := plate(OBSIDIAN_DEEP, BRASS_HAIRLINE, Vector2(12.0, 6.0), RADIUS_MD, 1)
	var input_focus := plate(OBSIDIAN_DEEP, OCHRE, Vector2(12.0, 6.0), RADIUS_MD, 2)
	var input_ro := plate(FIELD_SCRIM, Color(BRASS_HAIRLINE, 0.2), Vector2(12.0, 6.0), RADIUS_MD, 1)
	for cls_name: StringName in [&"LineEdit", &"TextEdit"]:
		theme.set_font(&"font", cls_name, copy_font)
		theme.set_font_size(&"font_size", cls_name, FONT_UI)
		theme.set_color(&"font_color", cls_name, SALT)
		theme.set_color(&"font_placeholder_color", cls_name, Color(MIST, 0.72))
		theme.set_color(&"caret_color", cls_name, OCHRE)
		theme.set_color(&"selection_color", cls_name, Color(FLAME, 0.35))
		theme.set_stylebox(&"normal", cls_name, input_normal)
		theme.set_stylebox(&"focus", cls_name, input_focus)
		theme.set_stylebox(&"read_only", cls_name, input_ro)

	var bar_bg := plate(TRACK_BG, BRASS_HAIRLINE, Vector2.ZERO, RADIUS_SM, 1)
	var bar_fill := plate(VERDIGRIS, Color.TRANSPARENT, Vector2.ZERO, RADIUS_SM, 0)
	theme.set_stylebox(&"background", &"ProgressBar", bar_bg)
	theme.set_stylebox(&"fill", &"ProgressBar", bar_fill)
	theme.set_font(&"font", &"ProgressBar", copy_font)
	theme.set_font_size(&"font_size", &"ProgressBar", FONT_CAPTION)
	theme.set_color(&"font_color", &"ProgressBar", SALT)

	var popup_sb := plate(OBSIDIAN_DEEP, BRASS_BORDER, Vector2(6.0, 6.0), RADIUS_MD, 1)
	popup_sb.shadow_color = LIFT_SHADOW
	popup_sb.shadow_size = 12
	popup_sb.shadow_offset = Vector2(0.0, 6.0)
	theme.set_stylebox(&"panel", &"PopupMenu", popup_sb)
	theme.set_stylebox(&"hover", &"PopupMenu", plate(FIELD_HOVER, BRASS_HAIRLINE, Vector2(8.0, 4.0), RADIUS_SM, 1))
	theme.set_font(&"font", &"PopupMenu", copy_font)
	theme.set_font_size(&"font_size", &"PopupMenu", FONT_UI)
	theme.set_color(&"font_color", &"PopupMenu", SALT)
	theme.set_color(&"font_hover_color", &"PopupMenu", OCHRE)

	theme.set_stylebox(&"panel", &"TooltipPanel", plate(OBSIDIAN_DEEP, BRASS_HAIRLINE, Vector2(10.0, 6.0), RADIUS_SM, 1))
	theme.set_font(&"font", &"TooltipLabel", copy_font)
	theme.set_font_size(&"font_size", &"TooltipLabel", FONT_CAPTION)
	theme.set_color(&"font_color", &"TooltipLabel", SALT)

	var sep_sb := StyleBoxFlat.new()
	sep_sb.bg_color = BRASS_HAIRLINE
	sep_sb.content_margin_top = 1.0
	theme.set_stylebox(&"separator", &"HSeparator", sep_sb)
	theme.set_stylebox(&"separator", &"VSeparator", sep_sb.duplicate())

	return theme


static func apply_to_control(root: Control) -> Theme:
	var theme := build_theme()
	if root != null:
		root.theme = theme
	return theme


static func style_button(btn: Button, variant: StringName = &"secondary", height: float = CONTROL_H, font_size: int = FONT_UI) -> void:
	if btn == null:
		return
	btn.custom_minimum_size.y = height
	btn.add_theme_font_override(&"font", get_copy_font())
	btn.add_theme_font_size_override(&"font_size", font_size)
	var fg := INK if variant == &"paper" else SALT
	var hover_fg := RUST if variant == &"paper" else SALT
	btn.add_theme_color_override(&"font_color", fg)
	btn.add_theme_color_override(&"font_hover_color", hover_fg)
	btn.add_theme_color_override(&"font_focus_color", hover_fg)
	btn.add_theme_color_override(&"font_pressed_color", OCHRE if variant != &"paper" else RUST)
	btn.add_theme_color_override(&"font_disabled_color", Color(INK_MUTED if variant == &"paper" else MIST, 0.52))
	btn.add_theme_stylebox_override(&"normal", button_style(variant, &"normal"))
	btn.add_theme_stylebox_override(&"hover", button_style(variant, &"hover"))
	btn.add_theme_stylebox_override(&"pressed", button_style(variant, &"pressed"))
	btn.add_theme_stylebox_override(&"focus", button_style(variant, &"focus"))
	btn.add_theme_stylebox_override(&"disabled", button_style(variant, &"disabled"))


static func style_option_button(opt: OptionButton, height: float = CONTROL_H, font_size: int = FONT_UI, variant: StringName = &"secondary") -> void:
	if opt == null:
		return
	style_button(opt, variant, height, font_size)
	opt.add_theme_constant_override(&"arrow_margin", 10)
	opt.add_theme_constant_override(&"h_separation", 8)
	var popup := opt.get_popup()
	if popup != null:
		popup.add_theme_font_override(&"font", get_copy_font())
		popup.add_theme_font_size_override(&"font_size", font_size)
		popup.add_theme_color_override(&"font_color", SALT)
		popup.add_theme_color_override(&"font_hover_color", OCHRE)


static func style_line_edit(input: LineEdit, height: float = CONTROL_H, font_size: int = FONT_UI) -> void:
	if input == null:
		return
	input.custom_minimum_size.y = height
	input.add_theme_font_override(&"font", get_copy_font())
	input.add_theme_font_size_override(&"font_size", font_size)
	input.add_theme_color_override(&"font_color", SALT)
	input.add_theme_color_override(&"font_placeholder_color", Color(MIST, 0.72))
	input.add_theme_color_override(&"caret_color", OCHRE)
	input.add_theme_stylebox_override(&"normal", plate(OBSIDIAN_DEEP, BRASS_HAIRLINE, Vector2(12.0, 6.0), RADIUS_MD, 1))
	input.add_theme_stylebox_override(&"focus", plate(OBSIDIAN_DEEP, OCHRE, Vector2(12.0, 6.0), RADIUS_MD, 2))
	input.add_theme_stylebox_override(&"read_only", plate(FIELD_SCRIM, Color(BRASS_HAIRLINE, 0.2), Vector2(12.0, 6.0), RADIUS_MD, 1))


static func style_meter_bar(bar: ProgressBar, fill_color: Color, bg_color: Color = TRACK_BG, height: float = 8.0, radius: int = RADIUS_SM) -> void:
	if bar == null:
		return
	bar.show_percentage = false
	bar.custom_minimum_size.y = height
	bar.add_theme_stylebox_override(&"background", plate(bg_color, BRASS_HAIRLINE, Vector2.ZERO, radius, 1))
	bar.add_theme_stylebox_override(&"fill", plate(fill_color, Color.TRANSPARENT, Vector2.ZERO, radius, 0))


static func configure_single_line_label(label: Label, trim_ellipsis: bool = false) -> void:
	if label == null:
		return
	label.autowrap_mode = TextServer.AUTOWRAP_OFF
	label.clip_text = trim_ellipsis
	label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS if trim_ellipsis else TextServer.OVERRUN_NO_TRIMMING


static func make_label(text: String, font_size: int = FONT_BODY, color: Color = SALT, display: bool = false, align: HorizontalAlignment = HORIZONTAL_ALIGNMENT_LEFT) -> Label:
	var label := Label.new()
	label.text = text
	label.horizontal_alignment = align
	label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	label.add_theme_font_override(&"font", get_display_font() if display else get_copy_font())
	label.add_theme_font_size_override(&"font_size", font_size)
	label.add_theme_color_override(&"font_color", color)
	return label


static func make_keycap(key_text: String, compact: bool = false) -> PanelContainer:
	var chip := PanelContainer.new()
	chip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var pad := Vector2(6.0, 2.0) if compact else Vector2(8.0, 3.0)
	chip.add_theme_stylebox_override(&"panel", plate(OBSIDIAN_DEEP, BRASS_BORDER, pad, RADIUS_SM, 1))
	var label := make_label(key_text.strip_edges(), 11 if compact else FONT_CAPTION, OCHRE, false, HORIZONTAL_ALIGNMENT_CENTER)
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	configure_single_line_label(label, false)
	chip.add_child(label)
	return chip


static func make_status_pill(text: String, accent: Color = VERDIGRIS, dark_surface: bool = true, trim_ellipsis: bool = false) -> PanelContainer:
	var pill := PanelContainer.new()
	pill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var label := make_label(text.strip_edges(), FONT_CAPTION, SALT, false, HORIZONTAL_ALIGNMENT_CENTER)
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	configure_single_line_label(label, trim_ellipsis)
	pill.add_child(label)
	style_status_pill(pill, label, text, accent, dark_surface)
	return pill


static func style_status_pill(pill: PanelContainer, label: Label, text: String, accent: Color = VERDIGRIS, dark_surface: bool = true) -> void:
	if pill != null:
		var bg := Color(accent, 0.16) if dark_surface else Color(accent, 0.18)
		var border := Color(accent, 0.62)
		pill.add_theme_stylebox_override(&"panel", plate(bg, border, Vector2(8.0, 3.0), RADIUS_SM, 1))
	if label != null:
		var fg := accent.lerp(SALT, 0.35) if dark_surface else INK
		label.text = text.strip_edges()
		label.add_theme_color_override(&"font_color", fg)


## Single-source-of-truth resolver for vessel thermal / fill HUD cues.
## Consumes either a `SeedVesselFillSpine.get_thermal_vfx_signal()` payload or
## a compact explicit state dictionary (`state` / `vfx_kind` / `fill_ratio`).
static func resolve_vessel_thermal_cue(payload: Dictionary) -> Dictionary:
	var empty_cue: Dictionary = {
		"active": false,
		"cue_key": "",
		"label": "",
		"state_label": "",
		"matter_label": "",
		"fill_label": "",
		"accent": VERDIGRIS,
		"glyph": "drop",
		"vfx_kind": "none",
		"matter_temp_c": 20.0,
		"fill_ratio": 0.0,
		"intensity_01": 0.0,
	}
	if payload.is_empty():
		return empty_cue

	if payload.has("active") and not bool(payload.get("active", false)):
		return empty_cue

	var active_in: bool = bool(payload.get("active", false))
	var vfx_kind: String = str(payload.get("vfx_kind", "none")).strip_edges().to_lower()
	var explicit_state: String = str(payload.get("state", payload.get("thermal_state", ""))).strip_edges().to_lower()
	var fill_ratio: float = clampf(float(payload.get("fill_ratio", 0.0)), 0.0, 1.0)
	var has_temp: bool = payload.has("matter_temp_c") or payload.has("temperature_c")
	var matter_temp_c: float = float(payload.get("matter_temp_c", payload.get("temperature_c", 20.0)))
	var delta_t_c: float = float(payload.get("delta_t_c", 0.0))
	var intensity_01: float = clampf(float(payload.get("intensity_01", 1.0 if active_in else 0.0)), 0.0, 1.0)
	var matter_id: String = str(payload.get("matter_id", "")).strip_edges().to_lower()
	var show_fill_cue: bool = bool(payload.get("show_fill_cue", false))

	var cue_key: String = ""
	var is_inactive_state: bool = explicit_state in ["", "none", "idle", "normal", "dry", "empty"]
	if not is_inactive_state:
		cue_key = explicit_state
	elif active_in or (not vfx_kind.is_empty() and vfx_kind != "none"):
		if vfx_kind == "heat_shimmer_embers" or (has_temp and matter_temp_c >= 400.0):
			cue_key = "heat_shimmer_embers"
		elif vfx_kind == "rising_steam" or delta_t_c >= 20.0:
			cue_key = "boiling" if (has_temp and matter_temp_c >= 92.0) else "steaming"
		elif vfx_kind == "cool_condensation_mist" or delta_t_c <= -10.0:
			cue_key = "cool_condensation_mist"
		elif vfx_kind == "luminous_motes":
			cue_key = "luminous_motes"
		elif active_in and fill_ratio >= 0.90:
			cue_key = "brimming"
	elif show_fill_cue and fill_ratio >= 0.90:
		cue_key = "brimming"

	if cue_key.is_empty():
		return empty_cue

	var state_label: String = humanize_identifier(cue_key)
	var matter_label: String = str(HUMAN_LABELS[matter_id]) if (not matter_id.is_empty() and HUMAN_LABELS.has(matter_id)) else ""
	var fill_label: String = str(HUMAN_LABELS["brimming"]) if (fill_ratio >= 0.90 and cue_key != "brimming") else ""
	var display_label: String = state_label
	if not matter_label.is_empty():
		display_label = "%s  %s" % [matter_label, state_label]
	elif not fill_label.is_empty():
		display_label = "%s  %s" % [state_label, fill_label]

	var accent: Color = VERDIGRIS
	var glyph: String = "drop"
	match cue_key:
		"boiling", "scalding", "heat_shimmer_embers", "overheated", "molten", "ember":
			accent = FLAME
			glyph = "flame"
		"steaming", "rising_steam", "simmering", "warmed", "warm":
			accent = OCHRE
			glyph = "sun"
		"chilled", "cool_condensation_mist", "frozen", "frostbitten":
			accent = STATUS_INFO
			glyph = "flake"
		"luminous_motes":
			accent = VERDIGRIS
			glyph = "sun"
		"brimming", "wet", "soaked":
			accent = MANA_FILL
			glyph = "drop"

	return {
		"active": true,
		"cue_key": cue_key,
		"label": display_label,
		"state_label": state_label,
		"matter_label": matter_label,
		"fill_label": fill_label,
		"accent": accent,
		"glyph": glyph,
		"vfx_kind": vfx_kind,
		"matter_temp_c": matter_temp_c,
		"fill_ratio": fill_ratio,
		"intensity_01": maxf(intensity_01, 0.25),
	}


static func make_divider(color: Color = BRASS_HAIRLINE) -> ColorRect:
	var rule := ColorRect.new()
	rule.custom_minimum_size = Vector2(0.0, 1.0)
	rule.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	rule.color = color
	rule.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return rule


static func sanitize_copy(raw: String) -> String:
	var spaced_middot := " " + char(0x00B7) + " "
	var spaced_bullet := " " + char(0x2022) + " "
	var text := raw.replace(spaced_middot, "  ").replace(spaced_bullet, "  ").replace(" | ", "  ")
	while text.contains("   "):
		text = text.replace("   ", "  ")
	return text.strip_edges()


static func has_spaced_middot(text: String) -> bool:
	var spaced_middot := " " + char(0x00B7) + " "
	var spaced_bullet := " " + char(0x2022) + " "
	return text.contains(spaced_middot) or text.contains(spaced_bullet)


static func has_pipe_soup(text: String) -> bool:
	return text.contains(" | ")


static func has_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF) or cp == 0xFE0F:
			return true
	return false


static func find_raw_snake_case_ids(text: String) -> PackedStringArray:
	var regex := RegEx.new()
	regex.compile("\\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\\b")
	var matches := PackedStringArray()
	for m: RegExMatch in regex.search_all(text):
		var token := m.get_string()
		if not matches.has(token):
			matches.append(token)
	return matches


static func is_helper_prose_block(text: String) -> bool:
	var clean := text.strip_edges()
	if clean.is_empty():
		return false
	var sentence_breaks := clean.count("。") + clean.count(". ") + clean.count("；")
	if sentence_breaks >= 2 and clean.length() >= 36:
		return true
	if clean.begins_with("按 ") or clean.contains("按 E ") or clean.contains("滚轮缩放"):
		return true
	return false


static func humanize_identifier(raw: String) -> String:
	var clean := raw.strip_edges()
	if clean.is_empty():
		return ""
	var key := clean.to_lower()
	if HUMAN_LABELS.has(key):
		return str(HUMAN_LABELS[key])
	if key.begins_with("slot_"):
		var suffix := key.trim_prefix("slot_").to_int()
		if suffix > 0:
			return "档案 %d" % suffix
	if key.begins_with("town_") or key.begins_with("village_") or key.begins_with("camp_"):
		var stripped := key
		for prefix: String in ["town_", "village_", "camp_"]:
			if stripped.begins_with(prefix):
				stripped = stripped.trim_prefix(prefix)
				break
		return _titleize_slug(stripped)
	if clean.contains("_"):
		return _titleize_slug(clean)
	return clean


static func _titleize_slug(slug: String) -> String:
	var parts := slug.split("_", false)
	var out: Array[String] = []
	for part: String in parts:
		if part.is_empty():
			continue
		if HUMAN_LABELS.has(part.to_lower()):
			out.append(str(HUMAN_LABELS[part.to_lower()]))
		else:
			out.append(part.substr(0, 1).to_upper() + part.substr(1))
	return " ".join(out)

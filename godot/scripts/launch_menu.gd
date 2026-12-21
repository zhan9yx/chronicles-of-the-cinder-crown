class_name LaunchMenu
extends Control

## Official interactive desktop LaunchMenu controller (Freeport at Sundown a8125030).
## 1:1 Historical Parity with astra_ui_showcase/01_title.png & src/ui/design/opening.css:
## - Full-bleed res://assets/ui/freeport.webp key art (zero blur / zero glass haze)
## - Directional #00121ce6 -> #0016239c 25% -> transparent 56% left scrim + bottom vignette
## - FRAMELESS left editorial column (ZERO bordered card box!)
## - Exact CrownMark emblem + bold Songti serif "烬冠之门" + ochre "CHRONICLES OF THE CINDER CROWN"
##   + heraldic diamond hairline rule
## - 5 frameless horizontal serif menu blades: 继续旅途, 新的开始, 读取存档, 多人联机, 设置
##   (active/focused terracotta-to-transparent gradient + 3px ochre left accent bar + chevron '>')
## - Race / World Seed live inside collapsible "新的开始" drawer; Quality / toggles live in "设置"
## - Clean hex-seal footer ("已登记3名角色" + diamond + "2个世界" + hairline + "v0.5.0")
## - Preserves 100% compatibility with wp_301a.gd, live_desktop_playable_e2e.gd, SessionFrame & PlayControls.

signal new_world_requested(options: Dictionary)
signal continue_save_requested(options: Dictionary)
signal quality_tier_changed(tier: String)
signal character_race_changed(race_id: String, race_info: Dictionary)
signal world_seed_changed(world_seed: int)
signal quit_requested()

const DEFAULT_WORLD_SEED: int = 20261221
const QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]
const QUALITY_TIER_ZH: Dictionary = {
	"Low": "低",
	"Medium": "中",
	"High": "高",
	"Ultra": "极高",
}

const FREEPORT_KEY_ART_PATH: String = "res://assets/ui/freeport.webp"
const VERSION_TAG: String = "v0.5.0"

# Verbatim Freeport at Sundown (src/ui/design/tokens.css & opening.css) color tokens
const CC_NIGHT: Color = Color("#091c25")
const CC_SEA: Color = Color("#12303a")
const CC_SHOAL: Color = Color("#21434a")
const CC_HUD_PLATE: Color = Color("#071c25ed")
const CC_HAIRLINE: Color = Color(0.705882, 0.870588, 0.831373, 0.23)
const CC_PAPER: Color = Color("#f1e6ca")
const CC_PAPER_FACING: Color = Color("#e7d9b8")
const CC_INK: Color = Color("#213338")
const CC_RULE: Color = Color(0.184314, 0.262745, 0.243137, 0.24)
const CC_RUST: Color = Color("#943826")
const CC_RUST_BLADE_START: Color = Color("#b63e27f7")
const CC_RUST_BLADE_MID: Color = Color("#ac462bb8")
const CC_RUST_HOVER: Color = Color("#b54a30")
const CC_FLAME: Color = Color("#ff855e")
const CC_OCHRE: Color = Color("#ffcf8c")
const CC_OCHRE_HOVER: Color = Color("#ffdba8")
const CC_OCHRE_PRESSED: Color = Color("#e6b775")
const CC_SALT: Color = Color("#fff4d9")
const CC_BLADE_TEXT: Color = Color("#e4e8db")
const CC_MIST: Color = Color("#b2c9ca")
const CC_VERDIGRIS: Color = Color("#8de1cf")
const CC_SCRIM_LEFT: Color = Color("#00121ce6")
const CC_SCRIM_MID: Color = Color("#0016239c")
const CC_BOTTOM_SCRIM: Color = Color("#02101780")
const CC_LIFT_SHADOW: Color = Color("#03111766")

const PLAYABLE_RACES: Array[Dictionary] = [
	{
		"id": "race_morningstar_human",
		"name_en": "Morningstar Human",
		"name_zh": "晨星人类",
		"label": "晨星人类",
		"entry_id": "c2_rc_race_morningstar_human",
		"archetype": "standard",
	},
	{
		"id": "race_shield_dwarf",
		"name_en": "Shield Dwarf",
		"name_zh": "铜砧盾矮人",
		"label": "铜砧盾矮人",
		"entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"archetype": "stout",
	},
	{
		"id": "race_clockwork_gnome",
		"name_en": "Clockwork Gnome",
		"name_zh": "发条岩侏儒",
		"label": "发条岩侏儒",
		"entry_id": "c2_rc_race_clockwork_rock_gnome",
		"archetype": "petite",
	},
	{
		"id": "race_rivervale_halfling",
		"name_en": "Rivervale Halfling",
		"name_zh": "河谷轻足半身人",
		"label": "河谷轻足半身人",
		"entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"archetype": "petite",
	},
	{
		"id": "race_ironthorn_half_orc",
		"name_en": "Ironthorn Half-Orc",
		"name_zh": "铁棘半兽人",
		"label": "铁棘半兽人",
		"entry_id": "c2_rc_race_ironthorn_half_orc",
		"archetype": "stout",
	},
	{
		"id": "race_dawn_aasimar",
		"name_en": "Dawn Aasimar",
		"name_zh": "晨曦阿斯莫",
		"label": "晨曦阿斯莫",
		"entry_id": "c2_rc_race_dawn_aasimar",
		"archetype": "standard",
	},
]

const CHARACTER_PRESETS: Array[Dictionary] = PLAYABLE_RACES


class CrownMarkEmblem extends Control:
	## Exact geometric port of src/ui/design/CrownMark.js (viewBox 0 0 100 84).
	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 16.0 or sz.y < 14.0:
			return
		var scale_f: float = minf(sz.x / 100.0, sz.y / 84.0)
		var ox: float = (sz.x - 100.0 * scale_f) * 0.5
		var oy: float = (sz.y - 84.0 * scale_f) * 0.5
		var pt := func(x: float, y: float) -> Vector2:
			return Vector2(ox + x * scale_f, oy + y * scale_f)

		var arc_col := Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.55)
		var stroke_w: float = maxf(1.0, 1.25 * scale_f)
		var arc_center: Vector2 = pt.call(50.0, 44.0)
		draw_arc(arc_center, 31.0 * scale_f, deg_to_rad(150.0), deg_to_rad(390.0), 32, arc_col, stroke_w, true)
		draw_arc(arc_center, 35.0 * scale_f, deg_to_rad(148.0), deg_to_rad(392.0), 36, arc_col, stroke_w, true)

		var wing_pts := PackedVector2Array([
			pt.call(0.0, 43.0),
			pt.call(18.0, 43.0),
			pt.call(28.0, 58.0),
			pt.call(72.0, 58.0),
			pt.call(82.0, 43.0),
			pt.call(100.0, 43.0),
		])
		draw_polyline(wing_pts, CC_OCHRE, stroke_w, true)
		draw_line(pt.call(10.0, 48.0), pt.call(18.0, 48.0), CC_OCHRE, stroke_w, true)
		draw_line(pt.call(82.0, 48.0), pt.call(90.0, 48.0), CC_OCHRE, stroke_w, true)
		draw_line(pt.call(31.0, 63.0), pt.call(69.0, 63.0), CC_OCHRE, stroke_w, true)
		draw_line(pt.call(36.0, 68.0), pt.call(44.0, 68.0), CC_OCHRE, stroke_w, true)
		draw_line(pt.call(56.0, 68.0), pt.call(64.0, 68.0), CC_OCHRE, stroke_w, true)

		var crown_pts := PackedVector2Array([
			pt.call(50.0, 9.0),
			pt.call(65.0, 39.0),
			pt.call(79.0, 25.0),
			pt.call(70.0, 54.0),
			pt.call(30.0, 54.0),
			pt.call(21.0, 25.0),
			pt.call(35.0, 39.0),
		])
		draw_colored_polygon(crown_pts, CC_OCHRE)
		var cutout_pts := PackedVector2Array([
			pt.call(50.0, 26.0),
			pt.call(39.0, 49.0),
			pt.call(61.0, 49.0),
		])
		draw_colored_polygon(cutout_pts, CC_NIGHT)

		var ember_top := PackedVector2Array([
			pt.call(50.0, 34.0),
			pt.call(55.0, 45.0),
			pt.call(45.0, 45.0),
		])
		draw_colored_polygon(ember_top, CC_FLAME)
		var coal_drop := PackedVector2Array([
			pt.call(50.0, 61.0),
			pt.call(54.0, 69.0),
			pt.call(50.0, 82.0),
			pt.call(46.0, 69.0),
		])
		draw_colored_polygon(coal_drop, CC_FLAME)


class HeraldicDivider extends Control:
	## Horizontal hairline rule with centered ochre diamond crest (matching 01_title.png).
	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 40.0 or sz.y < 6.0:
			return
		var cy: float = sz.y * 0.5
		var cx: float = sz.x * 0.5
		var rule_col := Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.45)
		draw_line(Vector2(14.0, cy), Vector2(cx - 14.0, cy), rule_col, 1.0, true)
		draw_line(Vector2(cx + 14.0, cy), Vector2(sz.x - 14.0, cy), rule_col, 1.0, true)
		var d_pts := PackedVector2Array([
			Vector2(cx, cy - 5.0),
			Vector2(cx + 6.0, cy),
			Vector2(cx, cy + 5.0),
			Vector2(cx - 6.0, cy),
		])
		draw_polyline(PackedVector2Array([d_pts[0], d_pts[1], d_pts[2], d_pts[3], d_pts[0]]), CC_OCHRE, 1.2, true)
		draw_circle(Vector2(cx, cy), 1.8, CC_FLAME)
		draw_circle(Vector2(cx - 10.0, cy), 1.4, CC_OCHRE)
		draw_circle(Vector2(cx + 10.0, cy), 1.4, CC_OCHRE)


class BladeGlyphIcon extends Control:
	## Crisp vector icon for each of the 5 frameless title menu blades (zero emoji).
	var kind: String = "continue"
	var tint: Color = CC_MIST

	func _draw() -> void:
		var c: Vector2 = size * 0.5
		var r: float = minf(size.x, size.y) * 0.38
		match kind:
			"continue":
				draw_arc(c, r, 0.0, TAU, 24, tint, 1.5, true)
				var needle := PackedVector2Array([
					c + Vector2(r * 0.45, -r * 0.45),
					c + Vector2(r * 0.14, r * 0.14),
					c + Vector2(-r * 0.45, r * 0.45),
					c + Vector2(-r * 0.14, -r * 0.14),
				])
				draw_colored_polygon(needle, tint)
			"new":
				draw_line(c + Vector2(-r * 0.72, r * 0.72), c + Vector2(r * 0.72, -r * 0.72), tint, 1.8, true)
				draw_line(c + Vector2(-r * 0.50, r * 0.18), c + Vector2(-r * 0.18, r * 0.50), tint, 1.5, true)
			"load":
				var rect := Rect2(c + Vector2(-r * 0.65, -r * 0.78), Vector2(r * 1.30, r * 1.56))
				draw_rect(rect, tint, false, 1.4)
				draw_line(c + Vector2(-r * 0.20, -r * 0.78), c + Vector2(-r * 0.20, r * 0.78), tint, 1.1)
				draw_line(c + Vector2(r * 0.05, -r * 0.25), c + Vector2(r * 0.45, -r * 0.25), tint, 1.1)
				draw_line(c + Vector2(r * 0.05, r * 0.18), c + Vector2(r * 0.45, r * 0.18), tint, 1.1)
			"coop":
				var boat := PackedVector2Array([
					c + Vector2(-r * 0.85, r * 0.10),
					c + Vector2(r * 0.85, r * 0.10),
					c + Vector2(r * 0.60, r * 0.68),
					c + Vector2(-r * 0.60, r * 0.68),
				])
				draw_polyline(PackedVector2Array([boat[0], boat[1], boat[2], boat[3], boat[0]]), tint, 1.4, true)
				draw_line(c + Vector2(0.0, r * 0.10), c + Vector2(0.0, -r * 0.78), tint, 1.3)
				draw_polyline(PackedVector2Array([c + Vector2(0.0, -r * 0.72), c + Vector2(r * 0.62, -r * 0.12), c + Vector2(0.0, -r * 0.12)]), tint, 1.2, true)
			"settings":
				draw_arc(c, r * 0.42, 0.0, TAU, 16, tint, 1.4, true)
				for k: int in range(8):
					var a: float = float(k) * (TAU / 8.0)
					var dir := Vector2(cos(a), sin(a))
					draw_line(c + dir * (r * 0.58), c + dir * (r * 0.94), tint, 1.5, true)


class WaxHexBadge extends Control:
	## Hexagonal vermilion wax-seal mark for the title footer (matching 01_title.png bottom-left).
	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 10.0 or sz.y < 10.0:
			return
		var pts := PackedVector2Array([
			Vector2(sz.x * 0.50, 0.0),
			Vector2(sz.x, sz.y * 0.18),
			Vector2(sz.x * 0.94, sz.y * 0.78),
			Vector2(sz.x * 0.50, sz.y),
			Vector2(sz.x * 0.06, sz.y * 0.78),
			Vector2(0.0, sz.y * 0.18),
		])
		draw_colored_polygon(pts, CC_RUST)
		var inner := Rect2(sz * 0.30, sz * 0.40)
		draw_rect(inner, CC_SALT, false, 1.2)
		draw_line(Vector2(sz.x * 0.40, sz.y * 0.45), Vector2(sz.x * 0.60, sz.y * 0.45), CC_SALT, 1.1)
		draw_line(Vector2(sz.x * 0.40, sz.y * 0.58), Vector2(sz.x * 0.56, sz.y * 0.58), CC_SALT, 1.1)


class FlameDiamondSep extends Control:
	func _draw() -> void:
		var c: Vector2 = size * 0.5
		var pts := PackedVector2Array([
			c + Vector2(0.0, -3.0),
			c + Vector2(3.0, 0.0),
			c + Vector2(0.0, 3.0),
			c + Vector2(-3.0, 0.0),
		])
		draw_colored_polygon(pts, CC_FLAME)


@onready var session_frame: SessionFrame = get_node_or_null("SessionFrame") as SessionFrame
@onready var play_controls: PlayControls = get_node_or_null("PlayControls") as PlayControls

@onready var background_rect: ColorRect = get_node_or_null("BackgroundRect") as ColorRect
@onready var center_container: CenterContainer = get_node_or_null("CenterContainer") as CenterContainer
@onready var menu_panel: PanelContainer = get_node_or_null("CenterContainer/MenuPanel") as PanelContainer
@onready var root_layout: VBoxContainer = get_node_or_null("CenterContainer/MenuPanel/RootLayout") as VBoxContainer
@onready var title_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/TitleLabel") as Label
@onready var subtitle_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SubtitleLabel") as Label
@onready var diagnostics_panel: PanelContainer = get_node_or_null("CenterContainer/MenuPanel/RootLayout/DiagnosticsPanel") as PanelContainer
@onready var diagnostics_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/DiagnosticsPanel/DiagnosticsLabel") as Label

@onready var main_actions: VBoxContainer = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions") as VBoxContainer
@onready var new_game_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/NewGameButton") as Button
@onready var load_game_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/LoadGameButton") as Button
@onready var race_row: HBoxContainer = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/RaceSelectRow") as HBoxContainer
@onready var race_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/RaceSelectRow/RaceLabel") as Label
@onready var race_option: OptionButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/RaceSelectRow/RaceOption") as OptionButton
@onready var character_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/CharacterSelectButton") as Button
@onready var world_seed_row: HBoxContainer = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/WorldSeedRow") as HBoxContainer
@onready var world_seed_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/WorldSeedRow/WorldSeedLabel") as Label
@onready var world_seed_input: LineEdit = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/WorldSeedRow/WorldSeedInput") as LineEdit
@onready var random_seed_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/WorldSeedRow/RandomSeedButton") as Button
@onready var quality_cycle_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/QualityCycleButton") as Button
@onready var settings_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/SettingsButton") as Button
@onready var exit_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/ExitButton") as Button

@onready var settings_panel: VBoxContainer = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel") as VBoxContainer
@onready var settings_header: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/SettingsHeader") as Label
@onready var quality_tier_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/QualityTierRow/QualityTierLabel") as Label
@onready var quality_option: OptionButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/QualityTierRow/QualityTierOption") as OptionButton
@onready var multiplayer_toggle: CheckButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/MultiplayerToggle") as CheckButton
@onready var local_model_toggle: CheckButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/LocalModelToggle") as CheckButton
@onready var experimental_toggle: CheckButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/ExperimentalToggle") as CheckButton
@onready var status_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/StatusLabel") as Label

var _key_art_rect: TextureRect = null
var _editorial_scrim_rect: TextureRect = null
var _bottom_vignette_rect: TextureRect = null
var _crown_emblem: CrownMarkEmblem = null
var _heraldic_divider: HeraldicDivider = null
var _load_archive_btn: Button = null
var _multiplayer_blade_btn: Button = null
var _footer_row: HBoxContainer = null
var _footer_roster_label: Label = null
var _footer_worlds_label: Label = null
var _footer_version_label: Label = null
var _blade_buttons: Array[Button] = []
var _blade_icons: Dictionary = {}
var _blade_chevrons: Dictionary = {}
var _focused_blade_index: int = 0
var _new_game_drawer_open: bool = false
var _blade_active_style: StyleBoxTexture = null
var _blade_transparent_style: StyleBoxEmpty = null

var _font_display: SystemFont = null
var _font_copy: SystemFont = null

var _selected_quality_tier: String = "High"
var _character_index: int = 0
var _world_seed: int = DEFAULT_WORLD_SEED
var _input_seq: int = 0
var _diagnostics: Dictionary = {}
var _has_quicksave: bool = false
var _quicksave_summary: String = ""
var _ui_scale_hint: float = 1.0


func _ready() -> void:
	if session_frame != null and play_controls != null:
		play_controls.bind_to_session_frame(session_frame)
		_selected_quality_tier = session_frame.get_quality_tier()

	_init_freeport_fonts()
	_try_delegate_external_freeport_theme()
	_mount_freeport_stage_backdrop()
	_apply_visual_theme()
	_populate_race_options()
	_wire_controls()
	_sync_quality_controls(_selected_quality_tier)
	_sync_character_controls()
	_sync_seed_input()
	_refresh_local_diagnostics_defaults()
	_render_diagnostics()
	_set_focused_blade(0)
	_reflow_layout()

	if not (OS.has_feature("headless") or DisplayServer.get_name() == "headless"):
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)


func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED:
		_reflow_layout()


func _exit_tree() -> void:
	_disconnect_controls()
	_blade_buttons.clear()
	_blade_icons.clear()
	_blade_chevrons.clear()


func set_ui_scale(scale_val: float) -> void:
	_ui_scale_hint = clampf(scale_val, 0.75, 1.75)
	_reflow_layout()


func get_title_blade_labels() -> PackedStringArray:
	var out: PackedStringArray = PackedStringArray()
	for btn: Button in _blade_buttons:
		if btn != null and is_instance_valid(btn):
			out.append(btn.text.strip_edges())
	return out


func set_new_game_drawer_open(is_open: bool) -> void:
	_new_game_drawer_open = is_open
	if race_row != null:
		race_row.visible = is_open
	if world_seed_row != null:
		world_seed_row.visible = is_open
	_reflow_layout()


func toggle_new_game_drawer() -> bool:
	set_new_game_drawer_open(not _new_game_drawer_open)
	return _new_game_drawer_open


func get_freeport_ui_metadata() -> Dictionary:
	var menu_sb: StyleBox = menu_panel.get_theme_stylebox("panel") if menu_panel != null else null
	var is_frameless: bool = (menu_sb is StyleBoxEmpty)
	return {
		"theme_id": "freeport_at_sundown_a8125030",
		"key_art_path": FREEPORT_KEY_ART_PATH,
		"key_art_loaded": (_key_art_rect != null and _key_art_rect.texture != null),
		"crown_emblem_mounted": (_crown_emblem != null and is_instance_valid(_crown_emblem)),
		"frameless_title": is_frameless,
		"has_border_card": not is_frameless,
		"menu_blade_count": _blade_buttons.size(),
		"title_menu_blades": Array(get_title_blade_labels()),
		"version_tag": VERSION_TAG,
		"diagnostics_hidden_by_default": (diagnostics_panel != null and not diagnostics_panel.visible),
		"new_game_drawer_open": _new_game_drawer_open,
		"blur_shader_count": 0,
	}


func _init_freeport_fonts() -> void:
	if OS.has_feature("headless") or DisplayServer.get_name() == "headless":
		_font_display = null
		_font_copy = null
		return
	_font_display = SystemFont.new()
	_font_display.font_names = PackedStringArray([
		"Songti SC",
		"STSong",
		"Noto Serif CJK SC",
		"Source Han Serif SC",
		"SimSun",
		"Georgia",
		"Times New Roman",
	])
	_font_copy = SystemFont.new()
	_font_copy.font_names = PackedStringArray([
		"PingFang SC",
		"Hiragino Sans GB",
		"Microsoft YaHei",
		"Noto Sans CJK SC",
		"Helvetica Neue",
		"Arial",
	])


func _apply_font(ctrl: Control, use_display: bool) -> void:
	var fnt: SystemFont = _font_display if use_display else _font_copy
	if ctrl != null and fnt != null:
		ctrl.add_theme_font_override("font", fnt)


func _try_delegate_external_freeport_theme() -> void:
	set_meta("freeport_theme", true)
	for candidate_path: String in ["res://themes/freeport_sundown_theme.gd", "res://scripts/freeport_sundown_theme.gd", "res://scripts/freeport_theme.gd"]:
		if ResourceLoader.exists(candidate_path):
			var theme_script: Resource = ResourceLoader.load(candidate_path)
			if theme_script != null:
				if theme_script.has_method("apply_to_root"):
					theme_script.call("apply_to_root", self)
					return
				if theme_script.has_method("apply"):
					theme_script.call("apply", self)
					return


func _load_key_art_texture() -> Texture2D:
	if ResourceLoader.exists(FREEPORT_KEY_ART_PATH):
		var loaded: Resource = ResourceLoader.load(FREEPORT_KEY_ART_PATH)
		if loaded is Texture2D:
			return loaded as Texture2D

	if FileAccess.file_exists(FREEPORT_KEY_ART_PATH):
		var bytes: PackedByteArray = FileAccess.get_file_as_bytes(FREEPORT_KEY_ART_PATH)
		if not bytes.is_empty():
			var img := Image.new()
			if img.load_webp_from_buffer(bytes) == OK and not img.is_empty():
				return ImageTexture.create_from_image(img)
	var abs_path: String = ProjectSettings.globalize_path(FREEPORT_KEY_ART_PATH)
	if FileAccess.file_exists(abs_path):
		var img_fs := Image.load_from_file(abs_path)
		if img_fs != null and not img_fs.is_empty():
			return ImageTexture.create_from_image(img_fs)
	return null


func _mount_freeport_stage_backdrop() -> void:
	if background_rect != null:
		background_rect.color = CC_NIGHT

	var insert_idx: int = background_rect.get_index() + 1 if background_rect != null else 0

	if _key_art_rect == null:
		_key_art_rect = TextureRect.new()
		_key_art_rect.name = "FreeportKeyArtBackdrop"
		_key_art_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
		_key_art_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		_key_art_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		_key_art_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_key_art_rect.texture = _load_key_art_texture()
		add_child(_key_art_rect)
		move_child(_key_art_rect, insert_idx)
		insert_idx += 1

	# Exact opening.css directional left scrim: linear-gradient(90deg, #00121ce6, #0016239c 25%, transparent 56%)
	if _editorial_scrim_rect == null:
		var grad := Gradient.new()
		grad.offsets = PackedFloat32Array([0.0, 0.25, 0.56, 1.0])
		grad.colors = PackedColorArray([
			CC_SCRIM_LEFT,
			CC_SCRIM_MID,
			Color(0.0, 0.086, 0.137, 0.0),
			Color(0.0, 0.086, 0.137, 0.0),
		])
		var grad_tex := GradientTexture2D.new()
		grad_tex.gradient = grad
		grad_tex.width = 512
		grad_tex.height = 16
		grad_tex.fill = GradientTexture2D.FILL_LINEAR
		grad_tex.fill_from = Vector2(0.0, 0.5)
		grad_tex.fill_to = Vector2(1.0, 0.5)

		_editorial_scrim_rect = TextureRect.new()
		_editorial_scrim_rect.name = "EditorialGradientOverlay"
		_editorial_scrim_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
		_editorial_scrim_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		_editorial_scrim_rect.stretch_mode = TextureRect.STRETCH_SCALE
		_editorial_scrim_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_editorial_scrim_rect.texture = grad_tex
		add_child(_editorial_scrim_rect)
		move_child(_editorial_scrim_rect, insert_idx)
		insert_idx += 1

	# Exact opening.css bottom gradient: linear-gradient(0deg, #02101780, transparent 20%)
	if _bottom_vignette_rect == null:
		var vgrad := Gradient.new()
		vgrad.offsets = PackedFloat32Array([0.0, 0.80, 1.0])
		vgrad.colors = PackedColorArray([
			Color(0.008, 0.063, 0.09, 0.0),
			Color(0.008, 0.063, 0.09, 0.0),
			CC_BOTTOM_SCRIM,
		])
		var vtex := GradientTexture2D.new()
		vtex.gradient = vgrad
		vtex.width = 16
		vtex.height = 256
		vtex.fill = GradientTexture2D.FILL_LINEAR
		vtex.fill_from = Vector2(0.5, 0.0)
		vtex.fill_to = Vector2(0.5, 1.0)

		_bottom_vignette_rect = TextureRect.new()
		_bottom_vignette_rect.name = "BottomHorizonVignette"
		_bottom_vignette_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
		_bottom_vignette_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		_bottom_vignette_rect.stretch_mode = TextureRect.STRETCH_SCALE
		_bottom_vignette_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_bottom_vignette_rect.texture = vtex
		add_child(_bottom_vignette_rect)
		move_child(_bottom_vignette_rect, insert_idx)


func _build_blade_active_style() -> StyleBoxTexture:
	## Exact opening.css active/hovered blade:
	## linear-gradient(96deg, #b63e27f7, #ac462bb8 61%, transparent) + 3px ochre left bar.
	var img := Image.create(256, 4, false, Image.FORMAT_RGBA8)
	for x: int in range(256):
		var col: Color
		if x < 3:
			col = CC_OCHRE
		else:
			var t: float = float(x - 3) / 252.0
			if t <= 0.61:
				var k: float = t / 0.61
				col = CC_RUST_BLADE_START.lerp(CC_RUST_BLADE_MID, k)
			else:
				var k2: float = (t - 0.61) / 0.39
				col = CC_RUST_BLADE_MID.lerp(Color(CC_RUST_BLADE_MID.r, CC_RUST_BLADE_MID.g, CC_RUST_BLADE_MID.b, 0.0), k2)
		for y: int in range(4):
			img.set_pixel(x, y, col)
	var tex := ImageTexture.create_from_image(img)
	var st := StyleBoxTexture.new()
	st.texture = tex
	st.content_margin_left = 42.0
	st.content_margin_right = 28.0
	st.content_margin_top = 8.0
	st.content_margin_bottom = 8.0
	return st


func _build_blade_transparent_style() -> StyleBoxEmpty:
	var st := StyleBoxEmpty.new()
	st.content_margin_left = 42.0
	st.content_margin_right = 28.0
	st.content_margin_top = 8.0
	st.content_margin_bottom = 8.0
	return st


func _make_plate_style(bg: Color, border: Color, pad_x: float, pad_y: float, radius: int = 4, left_accent_w: int = 1, shadow_sz: int = 8) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.border_color = border
	s.border_width_left = left_accent_w
	s.border_width_top = 1 if left_accent_w > 0 else 0
	s.border_width_right = 1 if left_accent_w > 0 else 0
	s.border_width_bottom = 1 if left_accent_w > 0 else 0
	s.corner_radius_top_left = radius
	s.corner_radius_top_right = radius
	s.corner_radius_bottom_left = radius
	s.corner_radius_bottom_right = radius
	if shadow_sz > 0:
		s.shadow_size = shadow_sz
		s.shadow_color = CC_LIFT_SHADOW
		s.shadow_offset = Vector2(0.0, 4.0)
	s.content_margin_left = pad_x
	s.content_margin_right = pad_x
	s.content_margin_top = pad_y
	s.content_margin_bottom = pad_y
	return s


func _style_selector_field(ctrl: Control) -> void:
	if ctrl == null:
		return
	_apply_font(ctrl, false)
	ctrl.add_theme_font_size_override("font_size", 13)
	ctrl.add_theme_color_override("font_color", CC_SALT)
	var normal_s: StyleBoxFlat = _make_plate_style(CC_NIGHT, CC_HAIRLINE, 10.0, 5.0, 3, 1, 0)
	var focus_s: StyleBoxFlat = _make_plate_style(CC_SEA, CC_FLAME, 10.0, 5.0, 3, 1, 0)
	var hover_s: StyleBoxFlat = _make_plate_style(CC_SHOAL, CC_OCHRE, 10.0, 5.0, 3, 1, 0)
	if ctrl is LineEdit:
		var le: LineEdit = ctrl as LineEdit
		le.add_theme_color_override("font_placeholder_color", CC_MIST)
		le.add_theme_color_override("caret_color", CC_OCHRE)
		le.add_theme_stylebox_override("normal", normal_s)
		le.add_theme_stylebox_override("focus", focus_s)
	elif ctrl is Button:
		var b: Button = ctrl as Button
		b.add_theme_color_override("font_hover_color", CC_SALT)
		b.add_theme_color_override("font_pressed_color", CC_SALT)
		b.add_theme_stylebox_override("normal", normal_s)
		b.add_theme_stylebox_override("hover", hover_s)
		b.add_theme_stylebox_override("pressed", focus_s)
		b.add_theme_stylebox_override("focus", focus_s)


func _configure_frameless_blade(btn: Button, label_zh: String, glyph_kind: String, blade_idx: int) -> void:
	if btn == null:
		return
	btn.text = label_zh
	btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
	btn.flat = false
	btn.custom_minimum_size = Vector2(0.0, 46.0)
	btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_apply_font(btn, true)
	btn.add_theme_font_size_override("font_size", 21)
	btn.add_theme_color_override("font_color", CC_BLADE_TEXT)
	btn.add_theme_color_override("font_hover_color", CC_SALT)
	btn.add_theme_color_override("font_pressed_color", CC_SALT)
	btn.add_theme_color_override("font_focus_color", CC_SALT)
	btn.add_theme_color_override("font_disabled_color", Color(CC_MIST.r, CC_MIST.g, CC_MIST.b, 0.50))
	btn.add_theme_stylebox_override("normal", _blade_transparent_style)
	btn.add_theme_stylebox_override("hover", _blade_active_style)
	btn.add_theme_stylebox_override("pressed", _blade_active_style)
	btn.add_theme_stylebox_override("focus", _blade_active_style)
	btn.add_theme_stylebox_override("disabled", _blade_transparent_style)

	# Left vector glyph emblem
	var icon_node: BladeGlyphIcon = btn.get_node_or_null("BladeGlyph") as BladeGlyphIcon
	if icon_node == null:
		icon_node = BladeGlyphIcon.new()
		icon_node.name = "BladeGlyph"
		icon_node.mouse_filter = Control.MOUSE_FILTER_IGNORE
		icon_node.anchor_left = 0.0
		icon_node.anchor_top = 0.5
		icon_node.anchor_bottom = 0.5
		icon_node.offset_left = 16.0
		icon_node.offset_top = -9.0
		icon_node.offset_right = 34.0
		icon_node.offset_bottom = 9.0
		btn.add_child(icon_node)
	icon_node.kind = glyph_kind
	icon_node.tint = CC_MIST
	icon_node.queue_redraw()
	_blade_icons[blade_idx] = icon_node

	# Right chevron '>'
	var chev: Label = btn.get_node_or_null("BladeChevron") as Label
	if chev == null:
		chev = Label.new()
		chev.name = "BladeChevron"
		chev.text = ">"
		chev.mouse_filter = Control.MOUSE_FILTER_IGNORE
		chev.anchor_left = 1.0
		chev.anchor_right = 1.0
		chev.anchor_top = 0.5
		chev.anchor_bottom = 0.5
		chev.offset_left = -26.0
		chev.offset_top = -12.0
		chev.offset_right = -10.0
		chev.offset_bottom = 12.0
		chev.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		chev.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		_apply_font(chev, true)
		chev.add_theme_font_size_override("font_size", 18)
		chev.add_theme_color_override("font_color", CC_OCHRE)
		btn.add_child(chev)
	chev.visible = false
	_blade_chevrons[blade_idx] = chev

	if not btn.mouse_entered.is_connected(_set_focused_blade.bind(blade_idx)):
		btn.mouse_entered.connect(_set_focused_blade.bind(blade_idx))
	if not btn.focus_entered.is_connected(_set_focused_blade.bind(blade_idx)):
		btn.focus_entered.connect(_set_focused_blade.bind(blade_idx))


func _set_focused_blade(idx: int) -> void:
	if _blade_buttons.is_empty():
		return
	_focused_blade_index = clampi(idx, 0, _blade_buttons.size() - 1)
	for i: int in range(_blade_buttons.size()):
		var btn: Button = _blade_buttons[i]
		if btn == null or not is_instance_valid(btn):
			continue
		var is_active: bool = (i == _focused_blade_index)
		btn.add_theme_stylebox_override("normal", _blade_active_style if is_active else _blade_transparent_style)
		btn.add_theme_color_override("font_color", CC_SALT if is_active else CC_BLADE_TEXT)
		var icon_var: Variant = _blade_icons.get(i, null)
		if icon_var is BladeGlyphIcon and is_instance_valid(icon_var):
			(icon_var as BladeGlyphIcon).tint = CC_OCHRE if is_active else CC_MIST
			(icon_var as BladeGlyphIcon).queue_redraw()
		var chev_var: Variant = _blade_chevrons.get(i, null)
		if chev_var is Label and is_instance_valid(chev_var):
			(chev_var as Label).visible = is_active


func _apply_visual_theme() -> void:
	_blade_active_style = _build_blade_active_style()
	_blade_transparent_style = _build_blade_transparent_style()

	# Position left editorial column matching opening.css (padding: 5vh 63% 5vh 4%)
	if center_container != null:
		center_container.anchor_left = 0.04
		center_container.anchor_top = 0.04
		center_container.anchor_right = 0.37
		center_container.anchor_bottom = 0.96
		center_container.offset_left = 0.0
		center_container.offset_top = 0.0
		center_container.offset_right = 0.0
		center_container.offset_bottom = 0.0

	# FRAMELESS MenuPanel: zero card border, zero background box, zero card shadow!
	if menu_panel != null:
		menu_panel.custom_minimum_size = Vector2(340.0, 0.0)
		menu_panel.add_theme_stylebox_override("panel", StyleBoxEmpty.new())

	if root_layout != null:
		root_layout.add_theme_constant_override("separation", 6)
		if _crown_emblem == null:
			_crown_emblem = CrownMarkEmblem.new()
			_crown_emblem.name = "CrownMarkEmblem"
			_crown_emblem.custom_minimum_size = Vector2(82.0, 68.0)
			_crown_emblem.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
			_crown_emblem.mouse_filter = Control.MOUSE_FILTER_IGNORE
			root_layout.add_child(_crown_emblem)
			root_layout.move_child(_crown_emblem, 0)

		if _heraldic_divider == null and subtitle_label != null:
			_heraldic_divider = HeraldicDivider.new()
			_heraldic_divider.name = "HeraldicDivider"
			_heraldic_divider.custom_minimum_size = Vector2(0.0, 18.0)
			_heraldic_divider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			_heraldic_divider.mouse_filter = Control.MOUSE_FILTER_IGNORE
			root_layout.add_child(_heraldic_divider)
			root_layout.move_child(_heraldic_divider, subtitle_label.get_index() + 1)

	if title_label != null:
		title_label.text = "烬冠之门"
		title_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		_apply_font(title_label, true)
		title_label.add_theme_font_size_override("font_size", 64)
		title_label.add_theme_color_override("font_color", CC_SALT)
		title_label.add_theme_color_override("font_shadow_color", Color(0.008, 0.055, 0.071, 0.90))
		title_label.add_theme_constant_override("shadow_offset_y", 4)

	if subtitle_label != null:
		subtitle_label.text = "CHRONICLES OF THE CINDER CROWN"
		subtitle_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		_apply_font(subtitle_label, true)
		subtitle_label.add_theme_font_size_override("font_size", 12)
		subtitle_label.add_theme_color_override("font_color", CC_OCHRE)

	# Hide developer/hardware diagnostics strictly by default (API preserved via get_diagnostics_text())
	if diagnostics_panel != null:
		diagnostics_panel.visible = false
		diagnostics_panel.add_theme_stylebox_override("panel", _make_plate_style(CC_NIGHT, CC_HAIRLINE, 10.0, 6.0, 3, 1, 0))
	if diagnostics_label != null:
		_apply_font(diagnostics_label, false)
		diagnostics_label.add_theme_font_size_override("font_size", 11)
		diagnostics_label.add_theme_color_override("font_color", CC_MIST)

	if main_actions != null:
		main_actions.add_theme_constant_override("separation", 5)

		if _load_archive_btn == null:
			_load_archive_btn = Button.new()
			_load_archive_btn.name = "LoadArchiveButton"
			main_actions.add_child(_load_archive_btn)
		if _multiplayer_blade_btn == null:
			_multiplayer_blade_btn = Button.new()
			_multiplayer_blade_btn.name = "MultiplayerBladeButton"
			main_actions.add_child(_multiplayer_blade_btn)

		# Arrange exact 5 historical frameless horizontal serif menu blades in visual order:
		# 1. 继续旅途  2. 新的开始  3. 读取存档  4. 多人联机  5. 设置
		var ordered_blades: Array[Button] = [
			load_game_btn,
			new_game_btn,
			_load_archive_btn,
			_multiplayer_blade_btn,
			settings_btn,
		]
		var blade_specs: Array[Array] = [
			["继续旅途", "continue"],
			["新的开始", "new"],
			["读取存档", "load"],
			["多人联机", "coop"],
			["设置", "settings"],
		]
		_blade_buttons.clear()
		var child_pos: int = 0
		for i: int in range(ordered_blades.size()):
			var b: Button = ordered_blades[i]
			if b != null:
				b.visible = true
				main_actions.move_child(b, child_pos)
				child_pos += 1
				_configure_frameless_blade(b, str(blade_specs[i][0]), str(blade_specs[i][1]), _blade_buttons.size())
				_blade_buttons.append(b)

	# Keep race/seed inside collapsible "新的开始" drawer (hidden on default Title screen, node paths 100% preserved!)
	if race_row != null:
		race_row.visible = false
	if race_label != null:
		race_label.text = "初始种族"
		race_label.custom_minimum_size = Vector2(78.0, 0.0)
		_apply_font(race_label, false)
		race_label.add_theme_font_size_override("font_size", 13)
		race_label.add_theme_color_override("font_color", CC_MIST)
	if race_option != null:
		race_option.custom_minimum_size = Vector2(0.0, 32.0)
		_style_selector_field(race_option)

	if character_btn != null:
		character_btn.visible = false

	if world_seed_row != null:
		world_seed_row.visible = false
	if world_seed_label != null:
		world_seed_label.text = "世界种子"
		world_seed_label.custom_minimum_size = Vector2(78.0, 0.0)
		_apply_font(world_seed_label, false)
		world_seed_label.add_theme_font_size_override("font_size", 13)
		world_seed_label.add_theme_color_override("font_color", CC_MIST)
	if world_seed_input != null:
		world_seed_input.custom_minimum_size = Vector2(0.0, 32.0)
		world_seed_input.placeholder_text = "输入种子编号"
		_style_selector_field(world_seed_input)
	if random_seed_btn != null:
		random_seed_btn.text = "随机"
		random_seed_btn.custom_minimum_size = Vector2(56.0, 32.0)
		_style_selector_field(random_seed_btn)

	if quality_cycle_btn != null:
		quality_cycle_btn.visible = false
		_style_selector_field(quality_cycle_btn)

	if exit_btn != null:
		exit_btn.text = "退出桌面"
		exit_btn.visible = false
		exit_btn.custom_minimum_size = Vector2(0.0, 32.0)
		_style_selector_field(exit_btn)

	# Settings collapsible panel (opens on clicking "设置" blade; hosts 画质档位 & toggles)
	if settings_panel != null:
		settings_panel.visible = false
		settings_panel.add_theme_constant_override("separation", 5)
	if settings_header != null:
		settings_header.text = "画面与运行选项"
		_apply_font(settings_header, true)
		settings_header.add_theme_font_size_override("font_size", 13)
		settings_header.add_theme_color_override("font_color", CC_OCHRE)
	if quality_tier_label != null:
		quality_tier_label.text = "画质档位"
		_apply_font(quality_tier_label, false)
		quality_tier_label.add_theme_font_size_override("font_size", 12)
		quality_tier_label.add_theme_color_override("font_color", CC_MIST)
	if quality_option != null:
		_style_selector_field(quality_option)
	for toggle: CheckButton in [multiplayer_toggle, local_model_toggle, experimental_toggle]:
		if toggle != null:
			_apply_font(toggle, false)
			toggle.add_theme_font_size_override("font_size", 12)
			toggle.add_theme_color_override("font_color", CC_MIST)
			toggle.add_theme_color_override("font_hover_color", CC_SALT)
			toggle.add_theme_color_override("font_pressed_color", CC_VERDIGRIS)
	if multiplayer_toggle != null:
		multiplayer_toggle.text = "多人联机 (默认关闭)"
	if local_model_toggle != null:
		local_model_toggle.text = "本地模型推理 (默认关闭)"
	if experimental_toggle != null:
		experimental_toggle.text = "实验特性 (默认关闭)"

	if status_label != null:
		status_label.text = ""
		status_label.visible = false
		status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_apply_font(status_label, false)
		status_label.add_theme_font_size_override("font_size", 12)
		status_label.add_theme_color_override("font_color", CC_OCHRE)

	# Clean historical footer row (01_title.png bottom-left): hex mark + 已登记3名角色 + diamond + 2个世界 + hairline + v0.5.0
	if root_layout != null and _footer_row == null:
		var spacer := Control.new()
		spacer.name = "FooterSpacer"
		spacer.custom_minimum_size = Vector2(0.0, 22.0)
		spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
		root_layout.add_child(spacer)

		_footer_row = HBoxContainer.new()
		_footer_row.name = "TitleFooterRow"
		_footer_row.add_theme_constant_override("separation", 10)
		_footer_row.alignment = BoxContainer.ALIGNMENT_CENTER
		_footer_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		root_layout.add_child(_footer_row)

		var hex := WaxHexBadge.new()
		hex.name = "RosterHexMark"
		hex.custom_minimum_size = Vector2(24.0, 26.0)
		hex.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_footer_row.add_child(hex)

		_footer_roster_label = Label.new()
		_footer_roster_label.name = "RosterCountLabel"
		_footer_roster_label.text = "已登记3名角色"
		_apply_font(_footer_roster_label, false)
		_footer_roster_label.add_theme_font_size_override("font_size", 12)
		_footer_roster_label.add_theme_color_override("font_color", CC_MIST)
		_footer_row.add_child(_footer_roster_label)

		var diam := FlameDiamondSep.new()
		diam.custom_minimum_size = Vector2(8.0, 12.0)
		diam.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_footer_row.add_child(diam)

		_footer_worlds_label = Label.new()
		_footer_worlds_label.name = "WorldsCountLabel"
		_footer_worlds_label.text = "2个世界"
		_apply_font(_footer_worlds_label, false)
		_footer_worlds_label.add_theme_font_size_override("font_size", 12)
		_footer_worlds_label.add_theme_color_override("font_color", CC_MIST)
		_footer_row.add_child(_footer_worlds_label)

		var rule := ColorRect.new()
		rule.name = "FooterHairline"
		rule.custom_minimum_size = Vector2(24.0, 1.0)
		rule.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		rule.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		rule.color = CC_HAIRLINE
		rule.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_footer_row.add_child(rule)

		_footer_version_label = Label.new()
		_footer_version_label.name = "VersionLabel"
		_footer_version_label.text = VERSION_TAG
		_apply_font(_footer_version_label, false)
		_footer_version_label.add_theme_font_size_override("font_size", 12)
		_footer_version_label.add_theme_color_override("font_color", CC_MIST)
		_footer_row.add_child(_footer_version_label)


func _populate_race_options() -> void:
	if race_option == null:
		return
	race_option.clear()
	for i: int in range(PLAYABLE_RACES.size()):
		race_option.add_item(str(PLAYABLE_RACES[i]["name_zh"]), i)


func _wire_controls() -> void:
	if new_game_btn != null and not new_game_btn.pressed.is_connected(_on_new_game_pressed):
		new_game_btn.pressed.connect(_on_new_game_pressed)
	if load_game_btn != null and not load_game_btn.pressed.is_connected(_on_load_game_pressed):
		load_game_btn.pressed.connect(_on_load_game_pressed)
	if _load_archive_btn != null and not _load_archive_btn.pressed.is_connected(_on_load_game_pressed):
		_load_archive_btn.pressed.connect(_on_load_game_pressed)
	if _multiplayer_blade_btn != null and not _multiplayer_blade_btn.pressed.is_connected(_on_multiplayer_blade_pressed):
		_multiplayer_blade_btn.pressed.connect(_on_multiplayer_blade_pressed)
	if race_option != null and not race_option.item_selected.is_connected(_on_race_option_selected):
		race_option.item_selected.connect(_on_race_option_selected)
	if character_btn != null and not character_btn.pressed.is_connected(_on_character_pressed):
		character_btn.pressed.connect(_on_character_pressed)
	if world_seed_input != null and not world_seed_input.text_changed.is_connected(_on_world_seed_text_changed):
		world_seed_input.text_changed.connect(_on_world_seed_text_changed)
	if random_seed_btn != null and not random_seed_btn.pressed.is_connected(_on_random_seed_pressed):
		random_seed_btn.pressed.connect(_on_random_seed_pressed)
	if quality_cycle_btn != null and not quality_cycle_btn.pressed.is_connected(_on_quality_cycle_pressed):
		quality_cycle_btn.pressed.connect(_on_quality_cycle_pressed)
	if settings_btn != null and not settings_btn.pressed.is_connected(_on_settings_pressed):
		settings_btn.pressed.connect(_on_settings_pressed)
	if exit_btn != null and not exit_btn.pressed.is_connected(_on_exit_pressed):
		exit_btn.pressed.connect(_on_exit_pressed)

	if quality_option != null and not quality_option.item_selected.is_connected(_on_quality_option_selected):
		quality_option.item_selected.connect(_on_quality_option_selected)
	if multiplayer_toggle != null and not multiplayer_toggle.toggled.is_connected(_on_multiplayer_toggled):
		multiplayer_toggle.toggled.connect(_on_multiplayer_toggled)
	if local_model_toggle != null and not local_model_toggle.toggled.is_connected(_on_local_model_toggled):
		local_model_toggle.toggled.connect(_on_local_model_toggled)
	if experimental_toggle != null and not experimental_toggle.toggled.is_connected(_on_experimental_toggled):
		experimental_toggle.toggled.connect(_on_experimental_toggled)


func _disconnect_controls() -> void:
	if new_game_btn != null and is_instance_valid(new_game_btn) and new_game_btn.pressed.is_connected(_on_new_game_pressed):
		new_game_btn.pressed.disconnect(_on_new_game_pressed)
	if load_game_btn != null and is_instance_valid(load_game_btn) and load_game_btn.pressed.is_connected(_on_load_game_pressed):
		load_game_btn.pressed.disconnect(_on_load_game_pressed)
	if _load_archive_btn != null and is_instance_valid(_load_archive_btn) and _load_archive_btn.pressed.is_connected(_on_load_game_pressed):
		_load_archive_btn.pressed.disconnect(_on_load_game_pressed)
	if _multiplayer_blade_btn != null and is_instance_valid(_multiplayer_blade_btn) and _multiplayer_blade_btn.pressed.is_connected(_on_multiplayer_blade_pressed):
		_multiplayer_blade_btn.pressed.disconnect(_on_multiplayer_blade_pressed)
	if race_option != null and is_instance_valid(race_option) and race_option.item_selected.is_connected(_on_race_option_selected):
		race_option.item_selected.disconnect(_on_race_option_selected)
	if character_btn != null and is_instance_valid(character_btn) and character_btn.pressed.is_connected(_on_character_pressed):
		character_btn.pressed.disconnect(_on_character_pressed)
	if world_seed_input != null and is_instance_valid(world_seed_input) and world_seed_input.text_changed.is_connected(_on_world_seed_text_changed):
		world_seed_input.text_changed.disconnect(_on_world_seed_text_changed)
	if random_seed_btn != null and is_instance_valid(random_seed_btn) and random_seed_btn.pressed.is_connected(_on_random_seed_pressed):
		random_seed_btn.pressed.disconnect(_on_random_seed_pressed)
	if quality_cycle_btn != null and is_instance_valid(quality_cycle_btn) and quality_cycle_btn.pressed.is_connected(_on_quality_cycle_pressed):
		quality_cycle_btn.pressed.disconnect(_on_quality_cycle_pressed)
	if settings_btn != null and is_instance_valid(settings_btn) and settings_btn.pressed.is_connected(_on_settings_pressed):
		settings_btn.pressed.disconnect(_on_settings_pressed)
	if exit_btn != null and is_instance_valid(exit_btn) and exit_btn.pressed.is_connected(_on_exit_pressed):
		exit_btn.pressed.disconnect(_on_exit_pressed)

	if quality_option != null and is_instance_valid(quality_option) and quality_option.item_selected.is_connected(_on_quality_option_selected):
		quality_option.item_selected.disconnect(_on_quality_option_selected)
	if multiplayer_toggle != null and is_instance_valid(multiplayer_toggle) and multiplayer_toggle.toggled.is_connected(_on_multiplayer_toggled):
		multiplayer_toggle.toggled.disconnect(_on_multiplayer_toggled)
	if local_model_toggle != null and is_instance_valid(local_model_toggle) and local_model_toggle.toggled.is_connected(_on_local_model_toggled):
		local_model_toggle.toggled.disconnect(_on_local_model_toggled)
	if experimental_toggle != null and is_instance_valid(experimental_toggle) and experimental_toggle.toggled.is_connected(_on_experimental_toggled):
		experimental_toggle.toggled.disconnect(_on_experimental_toggled)


func _reflow_layout() -> void:
	var vp: Viewport = get_viewport()
	var vp_size: Vector2 = size
	if vp_size.x < 100.0 or vp_size.y < 100.0:
		if vp != null:
			vp_size = vp.get_visible_rect().size
	if vp_size.x < 100.0 or vp_size.y < 100.0:
		vp_size = Vector2(1280.0, 720.0)

	var compact_h: bool = vp_size.y < 640.0
	var settings_open: bool = (settings_panel != null and settings_panel.visible)
	var col_right: float = 0.43 if vp_size.x < 1120.0 else 0.37

	if center_container != null:
		center_container.anchor_left = 0.04
		center_container.anchor_top = 0.03 if compact_h else 0.05
		center_container.anchor_right = col_right
		center_container.anchor_bottom = 0.97 if compact_h else 0.95
		center_container.offset_left = 0.0
		center_container.offset_top = 0.0
		center_container.offset_right = 0.0
		center_container.offset_bottom = 0.0

	var col_w: float = clampf(vp_size.x * (col_right - 0.04), 280.0, 384.0)
	if menu_panel != null:
		menu_panel.custom_minimum_size = Vector2(col_w, 0.0)

	if _crown_emblem != null:
		_crown_emblem.visible = not (compact_h and (settings_open or _new_game_drawer_open))
		_crown_emblem.custom_minimum_size = Vector2(62.0, 52.0) if compact_h else Vector2(82.0, 68.0)

	if title_label != null:
		var title_sz: int = clampi(int(round(vp_size.x * 0.052)), 46, 82)
		if compact_h:
			title_sz = mini(title_sz, 48)
		title_label.add_theme_font_size_override("font_size", title_sz)

	var blade_h: float = 36.0 if (compact_h or settings_open or _new_game_drawer_open) else clampf(vp_size.y * 0.062, 42.0, 56.0)
	var blade_font: int = 17 if compact_h else clampi(int(round(vp_size.x * 0.0155)), 18, 24)
	for b: Button in _blade_buttons:
		if b != null and is_instance_valid(b):
			b.custom_minimum_size = Vector2(0.0, blade_h)
			b.add_theme_font_size_override("font_size", blade_font)

	if root_layout != null:
		root_layout.add_theme_constant_override("separation", 4 if (compact_h or settings_open) else 7)
	if main_actions != null:
		main_actions.add_theme_constant_override("separation", 3 if (compact_h or settings_open) else 5)


func _refresh_local_diagnostics_defaults() -> void:
	var ver: Dictionary = Engine.get_version_info()
	var ver_str: String = "Godot %d.%d.%d Forward+" % [
		int(ver.get("major", 4)),
		int(ver.get("minor", 7)),
		int(ver.get("patch", 0)),
	]
	var gpu_name: String = "Headless"
	if DisplayServer.get_name() != "headless":
		var adapter: String = RenderingServer.get_video_adapter_name()
		if not adapter.is_empty():
			gpu_name = adapter

	var runtime_loaded: bool = ClassDB.class_exists("SeedRuntimeNode")
	var save_loaded: bool = ClassDB.class_exists("SeedSaveNode")
	var catalog_info: Dictionary = _probe_catalog_count()
	var save_info: Dictionary = _probe_quicksave()

	_has_quicksave = bool(save_info.get("exists", false))
	_quicksave_summary = str(save_info.get("summary", "暂无快速存档"))

	_diagnostics = {
		"engine": ver_str,
		"gpu": gpu_name,
		"runtime_loaded": runtime_loaded,
		"save_loaded": save_loaded,
		"catalog_count": int(catalog_info.get("count", 0)),
		"catalog_source": str(catalog_info.get("source", "fallback")),
		"has_quicksave": _has_quicksave,
		"quicksave_summary": _quicksave_summary,
	}


func _probe_catalog_count() -> Dictionary:
	var primary_path: String = "res://assets/catalog/catalog_manifest.json"
	if FileAccess.file_exists(primary_path):
		var raw: String = FileAccess.get_file_as_string(primary_path)
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			var d: Dictionary = parsed as Dictionary
			if d.has("entries") and d["entries"] is Array:
				return {"count": (d["entries"] as Array).size(), "source": "catalog_manifest"}
			if d.has("assets") and d["assets"] is Dictionary:
				return {"count": (d["assets"] as Dictionary).size(), "source": "catalog_manifest"}
			if d.has("assets") and d["assets"] is Array:
				return {"count": (d["assets"] as Array).size(), "source": "catalog_manifest"}
			if d.has("count"):
				return {"count": int(d["count"]), "source": "catalog_manifest"}

	var sample_path: String = "res://assets/m1_samples/manifest.json"
	if FileAccess.file_exists(sample_path):
		var raw_s: String = FileAccess.get_file_as_string(sample_path)
		var parsed_s: Variant = JSON.parse_string(raw_s)
		if parsed_s is Dictionary:
			var ds: Dictionary = parsed_s as Dictionary
			if ds.has("assets") and ds["assets"] is Array:
				return {"count": (ds["assets"] as Array).size(), "source": "m1_samples"}
			if ds.has("entries") and ds["entries"] is Array:
				return {"count": (ds["entries"] as Array).size(), "source": "m1_samples"}
			if ds.has("items") and ds["items"] is Array:
				return {"count": (ds["items"] as Array).size(), "source": "m1_samples"}
		elif parsed_s is Array:
			return {"count": (parsed_s as Array).size(), "source": "m1_samples"}

	return {"count": 0, "source": "procedural_fallback"}


func _probe_quicksave() -> Dictionary:
	var save_path: String = "user://saves/quicksave.json"
	if not FileAccess.file_exists(save_path):
		return {"exists": false, "summary": "未发现快速存档"}
	var raw: String = FileAccess.get_file_as_string(save_path)
	var parsed: Variant = JSON.parse_string(raw)
	if not (parsed is Dictionary):
		return {"exists": false, "summary": "存档损坏"}
	var d: Dictionary = parsed as Dictionary
	var tick_val: int = int(d.get("sim_tick", 0))
	var player_d: Dictionary = d.get("player", {}) as Dictionary
	var dist_label: String = str(player_d.get("district_label", "水磨坊"))
	return {
		"exists": true,
		"path": save_path,
		"sim_tick": tick_val,
		"summary": "已就绪 (第 %d 刻 | %s)" % [tick_val, dist_label],
	}


func set_diagnostics(diag: Dictionary) -> void:
	for k: Variant in diag.keys():
		_diagnostics[k] = diag[k]
	if diag.has("has_quicksave"):
		_has_quicksave = bool(diag["has_quicksave"])
	if diag.has("quicksave_summary"):
		_quicksave_summary = str(diag["quicksave_summary"])
	_render_diagnostics()


func get_diagnostics_text() -> String:
	if diagnostics_label != null:
		return diagnostics_label.text
	return ""


func _render_diagnostics() -> void:
	var engine_str: String = str(_diagnostics.get("engine", "Godot 4.7 Forward+"))
	var gpu_str: String = str(_diagnostics.get("gpu", "Unknown GPU"))
	var rt_ok: bool = bool(_diagnostics.get("runtime_loaded", false))
	var save_ok: bool = bool(_diagnostics.get("save_loaded", false))
	var rt_text: String = "SeedRuntimeNode 已加载" if rt_ok else "GDScript 离线回退"
	var save_text: String = "SeedSaveNode 已加载" if save_ok else "本地存档就绪"
	var cat_count: int = int(_diagnostics.get("catalog_count", 0))
	var cat_src: String = str(_diagnostics.get("catalog_source", "fallback"))

	if diagnostics_label != null:
		diagnostics_label.text = (
			"引擎: %s | GPU: %s\n" % [engine_str, gpu_str] +
			"仿真内核: %s | 存档内核: %s\n" % [rt_text, save_text] +
			"资产目录: %d 件 (%s) | 快速存档: %s" % [cat_count, cat_src, _quicksave_summary]
		)

	if load_game_btn != null:
		load_game_btn.text = "继续旅途"


func set_quality_tier(tier: String) -> String:
	var norm: String = _normalize_tier(tier)
	_selected_quality_tier = norm
	if session_frame != null:
		session_frame.set_quality_tier(norm)
	_sync_quality_controls(norm)
	return norm


func cycle_quality_tier() -> String:
	var idx: int = QUALITY_TIERS.find(_selected_quality_tier)
	if idx < 0:
		idx = 2
	var next_tier: String = QUALITY_TIERS[(idx + 1) % QUALITY_TIERS.size()]
	set_quality_tier(next_tier)
	quality_tier_changed.emit(next_tier)
	var zh: String = str(QUALITY_TIER_ZH.get(next_tier, next_tier))
	_set_status("画质档位已切换为: %s" % zh)
	return next_tier


func get_selected_quality_tier() -> String:
	return _selected_quality_tier


func get_playable_races() -> Array[Dictionary]:
	return PLAYABLE_RACES.duplicate(true)


func get_selected_race() -> Dictionary:
	return (PLAYABLE_RACES[_character_index % PLAYABLE_RACES.size()] as Dictionary).duplicate(true)


func select_race_by_index(index: int) -> Dictionary:
	_character_index = posmod(index, PLAYABLE_RACES.size())
	_sync_character_controls()
	var race: Dictionary = get_selected_race()
	character_race_changed.emit(str(race["id"]), race)
	_set_status("已择定行者血脉: %s" % str(race["name_zh"]))
	return race


func select_race_by_id(race_id: String) -> Dictionary:
	var target: String = race_id.strip_edges().to_lower()
	for i: int in range(PLAYABLE_RACES.size()):
		var r: Dictionary = PLAYABLE_RACES[i]
		if str(r["id"]).to_lower() == target or str(r["entry_id"]).to_lower() == target or str(r["name_en"]).to_lower() == target:
			return select_race_by_index(i)
	return get_selected_race()


func cycle_character_race() -> Dictionary:
	return select_race_by_index(_character_index + 1)


func get_world_seed() -> int:
	if world_seed_input != null:
		_world_seed = _parse_seed_text(world_seed_input.text)
	return _world_seed


func set_world_seed(seed_value: Variant) -> int:
	var text_val: String = str(seed_value).strip_edges()
	_world_seed = _parse_seed_text(text_val)
	if world_seed_input != null:
		world_seed_input.text = str(_world_seed)
	world_seed_changed.emit(_world_seed)
	return _world_seed


func _parse_seed_text(raw: String) -> int:
	var cleaned: String = raw.strip_edges()
	if cleaned.is_empty():
		return DEFAULT_WORLD_SEED
	if cleaned.is_valid_int():
		var parsed_i: int = cleaned.to_int()
		return parsed_i if parsed_i > 0 else absi(parsed_i) + 1
	return maxi(1, abs(cleaned.hash()))


func _normalize_tier(raw: String) -> String:
	match raw.strip_edges().to_lower():
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return "High"


func _sync_quality_controls(tier: String) -> void:
	var idx: int = QUALITY_TIERS.find(tier)
	if idx < 0:
		idx = 2
	if quality_option != null and quality_option.selected != idx:
		quality_option.select(idx)
	if quality_cycle_btn != null:
		var zh: String = str(QUALITY_TIER_ZH.get(tier, tier))
		quality_cycle_btn.text = "画质档位: %s" % zh


func _sync_character_controls() -> void:
	var idx: int = _character_index % PLAYABLE_RACES.size()
	var preset: Dictionary = PLAYABLE_RACES[idx]
	if race_option != null and race_option.selected != idx:
		race_option.select(idx)
	if character_btn != null:
		character_btn.text = "行者血脉: %s" % str(preset["name_zh"])


func _sync_seed_input() -> void:
	if world_seed_input != null:
		world_seed_input.text = str(_world_seed)


func _set_status(msg: String) -> void:
	if status_label != null:
		status_label.text = msg
		status_label.visible = not msg.strip_edges().is_empty()


func _build_launch_options(load_save: bool) -> Dictionary:
	var preset: Dictionary = get_selected_race()
	var seed_val: int = get_world_seed()
	return {
		"world_seed": seed_val,
		"world_seed_id": "cinder_crown_%d" % seed_val,
		"selected_character_id": str(preset["id"]),
		"character_race_id": str(preset["id"]),
		"character_entry_id": str(preset["entry_id"]),
		"character_label": str(preset["label"]),
		"quality_tier": _selected_quality_tier,
		"load_save": load_save,
		"save_path": "user://saves/quicksave.json",
		"multiplayer_enabled": false,
		"local_model_enabled": local_model_toggle.button_pressed if local_model_toggle != null else false,
		"experimental_enabled": experimental_toggle.button_pressed if experimental_toggle != null else false,
	}


func trigger_new_world() -> Dictionary:
	var opts: Dictionary = _build_launch_options(false)
	_commit_session_transition("NewGame", opts)
	_set_status("正在启程进入灰帆港水磨坊...")
	new_world_requested.emit(opts)
	return {"ok": true, "mode": "NewGame", "options": opts}


func trigger_continue_save() -> Dictionary:
	var save_info: Dictionary = _probe_quicksave()
	_has_quicksave = bool(save_info.get("exists", false))
	_quicksave_summary = str(save_info.get("summary", "未发现快速存档"))
	_render_diagnostics()

	if not _has_quicksave:
		_set_status("尚未留存行旅档案，请选择新的开始启程。")
		return {"ok": false, "reason": "no_quicksave"}

	var opts: Dictionary = _build_launch_options(true)
	_commit_session_transition("LoadGame", opts)
	_set_status("正在载入行旅档案...")
	continue_save_requested.emit(opts)
	return {"ok": true, "mode": "LoadGame", "options": opts}


func trigger_quit() -> void:
	_set_status("正在离开灰帆港...")
	if quit_requested.get_connections().size() > 0:
		quit_requested.emit()
	elif get_tree() != null:
		get_tree().quit(0)


func _commit_session_transition(target_mode: String, opts: Dictionary) -> void:
	if session_frame == null:
		return
	_input_seq += 1
	var save_header: Dictionary = {}
	if target_mode == "LoadGame":
		save_header = {
			"save_id": "quicksave",
			"world_id": str(opts.get("world_seed_id", "cinder_crown_20261221")),
			"content_digest": "local_quicksave",
			"schema_version": SessionFrame.SUPPORTED_SAVE_SCHEMA_VERSION,
			"epoch": maxi(1, session_frame.epoch),
			"character_id": str(opts.get("selected_character_id", "race_morningstar_human")),
			"required_capabilities": [],
		}
	var prep: Dictionary = session_frame.prepare_launch(target_mode, opts, save_header, [], _input_seq)
	if bool(prep.get("ok", false)):
		var cand: Dictionary = prep.get("candidate", {}) as Dictionary
		var bound: Dictionary = session_frame.bind(cand, "desktop_world")
		if bool(bound.get("ok", false)):
			session_frame.finish(int(cand.get("frame_id", 0)), int(cand.get("epoch", 0)))


func _on_new_game_pressed() -> void:
	_set_focused_blade(1)
	trigger_new_world()


func _on_load_game_pressed() -> void:
	_set_focused_blade(0)
	trigger_continue_save()


func _on_multiplayer_blade_pressed() -> void:
	_set_focused_blade(3)
	_set_status("单人桌面端离线模式：共享核心与邀友同行大厅暂未联机。")


func _on_quality_cycle_pressed() -> void:
	cycle_quality_tier()


func _on_race_option_selected(index: int) -> void:
	select_race_by_index(index)


func _on_character_pressed() -> void:
	cycle_character_race()


func _on_world_seed_text_changed(new_text: String) -> void:
	_world_seed = _parse_seed_text(new_text)
	world_seed_changed.emit(_world_seed)
	_set_status("世界种子已更新为: %d" % _world_seed)


func _on_random_seed_pressed() -> void:
	var rng := RandomNumberGenerator.new()
	rng.randomize()
	var next_seed: int = rng.randi_range(10000000, 99999999)
	set_world_seed(next_seed)
	_set_status("已生成随机世界种子: %d" % next_seed)


func _on_settings_pressed() -> void:
	_set_focused_blade(4)
	if settings_panel != null:
		settings_panel.visible = not settings_panel.visible
		if exit_btn != null:
			exit_btn.visible = settings_panel.visible
		if race_row != null:
			race_row.visible = settings_panel.visible or _new_game_drawer_open
		if world_seed_row != null:
			world_seed_row.visible = settings_panel.visible or _new_game_drawer_open
		_reflow_layout()


func _on_exit_pressed() -> void:
	trigger_quit()


func _on_quality_option_selected(index: int) -> void:
	if index < 0 or index >= QUALITY_TIERS.size():
		return
	var tier: String = QUALITY_TIERS[index]
	set_quality_tier(tier)
	quality_tier_changed.emit(tier)
	var zh: String = str(QUALITY_TIER_ZH.get(tier, tier))
	_set_status("画质档位已设为: %s" % zh)


func _on_multiplayer_toggled(pressed: bool) -> void:
	if pressed and multiplayer_toggle != null:
		multiplayer_toggle.set_pressed_no_signal(false)
		_set_status("单人桌面版: 多人联机暂未开放")


func _on_local_model_toggled(pressed: bool) -> void:
	_set_status("本地模型推理: %s" % ("已开启" if pressed else "默认关闭"))


func _on_experimental_toggled(pressed: bool) -> void:
	_set_status("实验特性: %s" % ("已开启" if pressed else "默认关闭"))

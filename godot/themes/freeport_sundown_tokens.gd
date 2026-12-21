class_name FreeportSundownTokens
extends RefCounted

## Authoritative "Freeport at Sundown (a8125030)" Design Token & StyleBox Library for Godot 4.7.
##
## Source of truth:
## - src/ui/design/tokens.css
## - src/ui/design/crpg-tactile-craft.css
## - src/ui/SvgIconsAndTheme.css
## - docs/ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md
##
## Strict engineering invariants:
## 1. Four-tier visual semantic hierarchy:
##    - Deep-teal navigation & HUD plates (NIGHT, SEA, SHOAL, HUD_PLATE, HAIRLINE)
##    - Warm-paper reading folios (PAPER, PAPER_SPREAD, INK, PAPER_RULE)
##    - Vermilion focus / active tab / wax-seal accents (RUST, FLAME)
##    - Ochre / Salt / Mist / Verdigris highlights & primary confirmations
## 2. Single crisp elevation shadow (--cc-lift: #03111766, offset (0, 12), size 34).
##    STRICTLY ZERO frosted-glass shaders, ZERO screen-space Gaussian haze, ZERO backdrop blur.
## 3. WCAG 2.1 AA contrast >= 4.5:1 across all canonical foreground/background pairings.
## 4. Pure icon close medallion (40x40px circular 'x', tooltip "关闭") with zero "[Esc]" text clutter.

# ============================================================================
# 1. Deep-Teal Navigation & HUD Plate Layer
# ============================================================================
const NIGHT: Color = Color("#091c25")
const SEA: Color = Color("#12303a")
const SHOAL: Color = Color("#21434a")
const HUD_PLATE: Color = Color("#071c25ed")
const HUD_EDGE: Color = Color("#b4ded44f")
const HAIRLINE: Color = Color(180.0 / 255.0, 222.0 / 255.0, 212.0 / 255.0, 0.23)

const OVERLAY_START: Color = Color("#061820ef")
const OVERLAY_END: Color = Color("#11252cd6")
const MODAL_SCRIM: Color = Color("#031419ac")
const SPINE_TOP: Color = Color("#0a222b")
const SPINE_BOTTOM: Color = Color("#09181f")
const INPUT_BG: Color = Color("#04171d")
const TRACK_BG: Color = Color("#020c12")
const HP_TRACK_BG: Color = Color("#321b26")
const SCROLL_THUMB: Color = Color("#508885")
const PILL_BG: Color = Color("#63bcba20")
const CARD_SHEEN: Color = Color("#8ccfc40c")
const CARD_ACTIVE_BG: Color = Color("#17323a")
const CARD_ACTIVE_HI: Color = Color("#205056")
const HOTBAR_SLOT_BG: Color = Color("#18363e")

# ============================================================================
# 2. Warm-Paper Reading Folio Layer (journal / codex / quest details / crafting ledger)
# ============================================================================
const PAPER: Color = Color("#f1e6ca")
const PAPER_SPREAD: Color = Color("#e7d9b8")
const INK: Color = Color("#213338")
const PAPER_RULE: Color = Color(47.0 / 255.0, 67.0 / 255.0, 62.0 / 255.0, 0.24)
const PAPER_CHIP_BG: Color = Color("#3c514812")

# ============================================================================
# 3. Vermilion Focus / Action / Wax-Seal Layer
# ============================================================================
const RUST: Color = Color("#943826")
const RUST_ACTIVE_START: Color = Color("#983622")
const RUST_ACTIVE_END: Color = Color("#b54a30")
const BLADE_FOCUS_START: Color = Color("#b63e27f7")
const BLADE_FOCUS_END: Color = Color("#ac462bb8")
const FLAME: Color = Color("#ff855e")
const WAX_AMBER_TEAL: Color = Color("#246361")

# ============================================================================
# 4. Ochre / Salt / Mist / Verdigris Accent & Typography Color Layer
# ============================================================================
const OCHRE: Color = Color("#ffcf8c")
const SALT: Color = Color("#fff4d9")
const MIST: Color = Color("#b2c9ca")
const VERDIGRIS: Color = Color("#8de1cf")

# ============================================================================
# 5. Vital Meter & Dual-Realm Semantic Tokens
# ============================================================================
const METER_HP_START: Color = Color("#a73236")
const METER_HP_END: Color = Color("#f66948")
const METER_HP_FILL: Color = Color("#cf4d3f")
const METER_MP_START: Color = Color("#279394")
const METER_MP_FILL: Color = Color("#279394")
const METER_STAMINA_FILL: Color = Color("#b38a34")
const METER_STAMINA_BRIGHT: Color = Color("#ddb762")
const METER_XP_FILL: Color = Color("#ffcf8c")
const METER_HEAT_FILL: Color = Color("#ff855e")

const REALM_HUB_BG: Color = Color("#352324")
const REALM_WILD_BG: Color = Color("#073333")

const STATUS_SUCCESS: Color = Color("#93bd8c")
const STATUS_WARNING: Color = Color("#e5b45b")
const STATUS_DANGER: Color = Color("#e68576")

# ============================================================================
# 6. Single Elevation Shadow (--cc-lift: 0 12px 34px #03111766, zero blur shaders)
# ============================================================================
const SHADOW_COLOR: Color = Color("#03111766")
const SHADOW_OFFSET: Vector2 = Vector2(0.0, 12.0)
const SHADOW_SIZE: int = 34

# ============================================================================
# 7. Spatial Rhythm, Control Metrics, Motion Timing & Z-Index Ladder (0..800)
# ============================================================================
const SPACE_0: int = 0
const SPACE_1: int = 4
const SPACE_2: int = 8
const SPACE_3: int = 12
const SPACE_4: int = 16
const SPACE_5: int = 20
const SPACE_6: int = 24
const SPACE_8: int = 32
const SPACE_10: int = 40
const SPACE_12: int = 48

const RADIUS_SHARP: int = 0
const RADIUS_SM: int = 2
const RADIUS_MD: int = 4
const RADIUS_LG: int = 6

const CONTROL_HEIGHT: int = 40
const CONTROL_HEIGHT_PRIMARY: int = 44
const CLOSE_MEDALLION_SIZE: int = 40

const EASE_DURATION_SEC: float = 0.17

const Z_CANVAS: int = 0
const Z_WORLD_MARKERS: int = 100
const Z_HUD: int = 200
const Z_PANEL: int = 300
const Z_MODAL_BACKDROP: int = 400
const Z_MODAL: int = 500
const Z_POPOVER: int = 600
const Z_TOAST: int = 700
const Z_SYSTEM_OVERLAY: int = 800

# ============================================================================
# 8. Typography Scale & Preferred Font Stacks (tokens.css)
# ============================================================================
const FONT_SIZE_LABEL: int = 12
const FONT_SIZE_UI: int = 14
const FONT_SIZE_READING: int = 15
const FONT_SIZE_BODY: int = 16
const FONT_SIZE_H3: int = 17
const FONT_SIZE_H2: int = 21
const FONT_SIZE_HEADING: int = 24
const FONT_SIZE_H1: int = 28
const FONT_SIZE_DISPLAY: int = 40

const DISPLAY_FONT_NAMES: Array[String] = [
	"Songti SC",
	"STSong",
	"Noto Serif CJK SC",
	"Source Han Serif SC",
	"Georgia",
	"Times New Roman",
]

const COPY_FONT_NAMES: Array[String] = [
	"PingFang SC",
	"Hiragino Sans GB",
	"Microsoft YaHei",
	"Noto Sans CJK SC",
	"Heiti SC",
	"STHeiti",
]

const NUMERAL_FONT_NAMES: Array[String] = [
	"Palatino Linotype",
	"Book Antiqua",
	"Georgia",
	"Songti SC",
]

const CROWN_MARK_SVG_PATH: String = "res://themes/freeport_crown_mark.svg"

static var _display_font_cache: SystemFont = null
static var _copy_font_cache: SystemFont = null
static var _numeral_font_cache: SystemFont = null
static var _crown_texture_cache: Texture2D = null


# ============================================================================
# Canonical Token Registry & WCAG 2.1 AA Contrast Utilities
# ============================================================================
static func get_token_hex_map() -> Dictionary:
	return {
		"night": "#091c25",
		"sea": "#12303a",
		"shoal": "#21434a",
		"hud_plate": "#071c25ed",
		"hud_edge": "#b4ded44f",
		"hairline": "rgba(180,222,212,0.23)",
		"paper": "#f1e6ca",
		"paper_spread": "#e7d9b8",
		"ink": "#213338",
		"paper_rule": "rgba(47,67,62,0.24)",
		"rust": "#943826",
		"flame": "#ff855e",
		"ochre": "#ffcf8c",
		"salt": "#fff4d9",
		"mist": "#b2c9ca",
		"verdigris": "#8de1cf",
		"shadow": "#03111766",
	}


static func _linearize_channel(c: float) -> float:
	if c <= 0.03928:
		return c / 12.92
	return pow((c + 0.055) / 1.055, 2.4)


static func relative_luminance(c: Color) -> float:
	var r: float = _linearize_channel(clampf(c.r, 0.0, 1.0))
	var g: float = _linearize_channel(clampf(c.g, 0.0, 1.0))
	var b: float = _linearize_channel(clampf(c.b, 0.0, 1.0))
	return 0.2126 * r + 0.7152 * g + 0.0722 * b


static func contrast_ratio(fg: Color, bg: Color) -> float:
	var l1: float = relative_luminance(fg)
	var l2: float = relative_luminance(bg)
	var hi: float = maxf(l1, l2)
	var lo: float = minf(l1, l2)
	return (hi + 0.05) / (lo + 0.05)


# ============================================================================
# Internal StyleBoxFlat Configuration Helpers
# ============================================================================
static func _set_corners(sb: StyleBoxFlat, radius: int) -> void:
	sb.corner_radius_top_left = radius
	sb.corner_radius_top_right = radius
	sb.corner_radius_bottom_right = radius
	sb.corner_radius_bottom_left = radius


static func _set_borders(sb: StyleBoxFlat, width: int, color: Color) -> void:
	sb.border_width_left = width
	sb.border_width_top = width
	sb.border_width_right = width
	sb.border_width_bottom = width
	sb.border_color = color


static func _set_margins(sb: StyleBoxFlat, left: int, top: int, right: int, bottom: int) -> void:
	sb.content_margin_left = float(left)
	sb.content_margin_top = float(top)
	sb.content_margin_right = float(right)
	sb.content_margin_bottom = float(bottom)


static func _apply_lift_shadow(sb: StyleBoxFlat, enabled: bool) -> void:
	if enabled:
		sb.shadow_color = SHADOW_COLOR
		sb.shadow_offset = SHADOW_OFFSET
		sb.shadow_size = SHADOW_SIZE
	else:
		sb.shadow_color = Color(0.0, 0.0, 0.0, 0.0)
		sb.shadow_offset = Vector2.ZERO
		sb.shadow_size = 0


# ============================================================================
# Reusable StyleBoxFlat Factory Builders
# ============================================================================

## Solid high-opacity deep-teal HUD island plate (--hud-plate: #071c25ed).
## Optional left_accent overrides the left border with a 2px accent bar (e.g. FLAME/OCHRE/VERDIGRIS).
static func make_hud_plate(
	with_lift: bool = true,
	left_accent: Color = Color(0.0, 0.0, 0.0, 0.0),
	pad_h: int = SPACE_3,
	pad_v: int = SPACE_2
) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = HUD_PLATE
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	if left_accent.a > 0.01:
		sb.border_width_left = 2
		sb.border_width_top = 0
		sb.border_width_right = 0
		sb.border_width_bottom = 0
		sb.border_color = left_accent
	else:
		_set_borders(sb, 1, HUD_EDGE)
	_set_margins(sb, pad_h, pad_v, pad_h, pad_v)
	_apply_lift_shadow(sb, with_lift)
	return sb


## Warm-paper reading folio strictly for journal, codex, quest details, and crafting ledger.
## Set is_spread=true for the facing imprint page (#e7d9b8) paired beside the primary folio (#f1e6ca).
static func make_paper_folio(
	is_spread: bool = false,
	pad_h: int = SPACE_6,
	pad_v: int = SPACE_5
) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = PAPER_SPREAD if is_spread else PAPER
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	_set_borders(sb, 1, PAPER_RULE)
	_set_margins(sb, pad_h, pad_v, pad_h, pad_v)
	_apply_lift_shadow(sb, false)
	return sb


## Vermilion active chapter tab (.w8-tab-btn.is-active) with 3px OCHRE spine bar (or top bar if horizontal).
static func make_active_tab_vermilion(vertical_spine: bool = true) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = RUST
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	sb.border_color = OCHRE
	if vertical_spine:
		sb.border_width_left = 3
		sb.border_width_top = 0
		sb.border_width_right = 0
		sb.border_width_bottom = 0
		_set_margins(sb, SPACE_4, SPACE_4, SPACE_4, SPACE_4)
	else:
		sb.border_width_left = 0
		sb.border_width_top = 2
		sb.border_width_right = 0
		sb.border_width_bottom = 0
		_set_margins(sb, SPACE_4, SPACE_2, SPACE_4, SPACE_2)
	_apply_lift_shadow(sb, false)
	return sb


## Resting or hovered deep-teal tab paired with make_active_tab_vermilion().
static func make_inactive_tab_teal(hovered: bool = false, vertical_spine: bool = true) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = SEA if hovered else NIGHT
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	if hovered:
		sb.border_color = FLAME
		if vertical_spine:
			sb.border_width_left = 2
			sb.border_width_top = 0
			sb.border_width_right = 0
			sb.border_width_bottom = 0
		else:
			sb.border_width_left = 0
			sb.border_width_top = 0
			sb.border_width_right = 0
			sb.border_width_bottom = 2
	else:
		_set_borders(sb, 0, Color(0.0, 0.0, 0.0, 0.0))
	if vertical_spine:
		_set_margins(sb, SPACE_4, SPACE_4, SPACE_4, SPACE_4)
	else:
		_set_margins(sb, SPACE_4, SPACE_2, SPACE_4, SPACE_2)
	_apply_lift_shadow(sb, false)
	return sb


## Primary confirmation button in warm apricot-ochre (#ffcf8c) paired with NIGHT (#091c25) text (12.09:1 AAA).
## States: "normal", "hover", "pressed", "focus", "disabled".
static func make_primary_ochre_button(state: String = "normal") -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	_set_margins(sb, SPACE_5, SPACE_2, SPACE_5, SPACE_2)
	_apply_lift_shadow(sb, false)
	match state:
		"hover":
			sb.bg_color = OCHRE.lerp(SALT, 0.35)
			sb.border_width_bottom = 2
			sb.border_color = FLAME
		"pressed":
			sb.bg_color = OCHRE.darkened(0.08)
			sb.border_width_bottom = 2
			sb.border_color = RUST
		"focus":
			sb.bg_color = OCHRE
			_set_borders(sb, 2, FLAME)
		"disabled":
			sb.bg_color = Color(OCHRE.r, OCHRE.g, OCHRE.b, 0.45)
			_set_borders(sb, 0, Color(0.0, 0.0, 0.0, 0.0))
		_:
			sb.bg_color = OCHRE
			_set_borders(sb, 0, Color(0.0, 0.0, 0.0, 0.0))
	return sb


## Secondary action button in shoal teal (#21434a) paired with SALT (#fff4d9) text and crisp hairline edge.
## States: "normal", "hover", "pressed", "focus", "disabled".
static func make_secondary_teal_button(state: String = "normal") -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	_set_margins(sb, SPACE_4, SPACE_2, SPACE_4, SPACE_2)
	_apply_lift_shadow(sb, false)
	match state:
		"hover":
			sb.bg_color = SHOAL.lightened(0.08)
			sb.border_width_left = 1
			sb.border_width_top = 1
			sb.border_width_right = 1
			sb.border_width_bottom = 2
			sb.border_color = FLAME
		"pressed":
			sb.bg_color = SEA
			_set_borders(sb, 1, OCHRE)
		"focus":
			sb.bg_color = SHOAL
			_set_borders(sb, 2, OCHRE)
		"disabled":
			sb.bg_color = Color(SEA.r, SEA.g, SEA.b, 0.58)
			_set_borders(sb, 1, Color(HAIRLINE.r, HAIRLINE.g, HAIRLINE.b, 0.14))
		_:
			sb.bg_color = SHOAL
			_set_borders(sb, 1, HAIRLINE)
	return sb


## Vermilion focal action button (title blade focus, end-turn seal, destructive confirm) with OCHRE accent bar.
static func make_vermilion_action_button(state: String = "normal") -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	_set_margins(sb, SPACE_5, SPACE_2, SPACE_5, SPACE_2)
	_apply_lift_shadow(sb, false)
	match state:
		"hover":
			sb.bg_color = RUST_ACTIVE_END
			sb.border_width_left = 3
			sb.border_color = OCHRE
		"pressed":
			sb.bg_color = RUST.darkened(0.12)
			sb.border_width_left = 3
			sb.border_color = FLAME
		"focus":
			sb.bg_color = RUST
			_set_borders(sb, 2, OCHRE)
		"disabled":
			sb.bg_color = Color(RUST.r, RUST.g, RUST.b, 0.45)
			_set_borders(sb, 0, Color(0.0, 0.0, 0.0, 0.0))
		_:
			sb.bg_color = RUST
			sb.border_width_left = 3
			sb.border_color = OCHRE
	return sb


## 40x40px circular pure-icon close medallion (button.crpg-close-medallion).
## Resting: SEA + 1px HAIRLINE; Hover: RUST + 1px OCHRE; Pressed: deep RUST. Zero "[Esc]" text.
static func make_circular_close_button_40px(state: String = "normal") -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = true
	_set_corners(sb, CLOSE_MEDALLION_SIZE / 2)
	_set_margins(sb, 0, 0, 0, 0)
	_apply_lift_shadow(sb, false)
	match state:
		"hover":
			sb.bg_color = RUST
			_set_borders(sb, 1, OCHRE)
		"pressed":
			sb.bg_color = RUST.darkened(0.14)
			_set_borders(sb, 1, FLAME)
		"focus":
			sb.bg_color = SEA
			_set_borders(sb, 2, OCHRE)
		"disabled":
			sb.bg_color = Color(SEA.r, SEA.g, SEA.b, 0.45)
			_set_borders(sb, 1, Color(HAIRLINE.r, HAIRLINE.g, HAIRLINE.b, 0.14))
		_:
			sb.bg_color = SEA
			_set_borders(sb, 1, HAIRLINE)
	return sb


## Action deck / hotbar slot (.bg3-action-deck .bg3-slot).
## Active / armed slot highlights with a 2px FLAME (#ff855e) frame; hover shows a 2px OCHRE bottom edge.
static func make_hotbar_slot(
	active: bool = false,
	hovered: bool = false,
	disabled: bool = false
) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	_set_margins(sb, SPACE_1, SPACE_1, SPACE_1, SPACE_1)
	_apply_lift_shadow(sb, false)
	if disabled:
		sb.bg_color = Color(NIGHT.r, NIGHT.g, NIGHT.b, 0.55)
		_set_borders(sb, 1, Color(HAIRLINE.r, HAIRLINE.g, HAIRLINE.b, 0.15))
	elif active:
		sb.bg_color = SHOAL
		_set_borders(sb, 2, FLAME)
	elif hovered:
		sb.bg_color = SHOAL
		sb.border_width_left = 1
		sb.border_width_top = 1
		sb.border_width_right = 1
		sb.border_width_bottom = 2
		sb.border_color = OCHRE
	else:
		sb.bg_color = HOTBAR_SLOT_BG
		_set_borders(sb, 1, HUD_EDGE)
	return sb


## Top-center directional compass ribbon housing on solid HUD_PLATE with fine edge & --cc-lift shadow.
static func make_compass_ribbon() -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = HUD_PLATE
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	sb.border_width_left = 2
	sb.border_width_top = 1
	sb.border_width_right = 2
	sb.border_width_bottom = 1
	sb.border_color = HUD_EDGE
	_set_margins(sb, SPACE_4, SPACE_1, SPACE_4, SPACE_1)
	_apply_lift_shadow(sb, true)
	return sb


## Live minimap bezel (.crpg-live-minimap .minimap-compass-bezel): NIGHT fill, 1px OCHRE gold rim, --cc-lift.
static func make_minimap_frame(circular: bool = true, diameter_px: int = 140) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = NIGHT
	sb.anti_aliasing = true
	var radius: int = maxi(1, diameter_px / 2) if circular else RADIUS_SM
	_set_corners(sb, radius)
	_set_borders(sb, 1, OCHRE)
	_set_margins(sb, SPACE_2, SPACE_2, SPACE_2, SPACE_2)
	_apply_lift_shadow(sb, true)
	return sb


## Vital & progress meter StyleBoxFlat for ProgressBar background tracks and semantic fills.
## Kinds: "hp", "mp" / "mana" / "hydro", "stamina" / "move", "xp" / "progress", "heat" / "ember", "verdigris", "default".
static func make_meter_bar(kind: String = "hp", is_background: bool = false) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	_set_margins(sb, 0, 0, 0, 0)
	_apply_lift_shadow(sb, false)
	var normalized: String = kind.strip_edges().to_lower()
	if is_background:
		sb.bg_color = HP_TRACK_BG if normalized == "hp" else TRACK_BG
		_set_borders(sb, 1, HAIRLINE)
		return sb

	match normalized:
		"hp", "health", "vital":
			sb.bg_color = METER_HP_FILL
			sb.border_width_top = 1
			sb.border_color = METER_HP_END
		"mp", "mana", "hydro", "water", "arcane":
			sb.bg_color = METER_MP_FILL
			sb.border_width_top = 1
			sb.border_color = VERDIGRIS
		"stamina", "move", "energy":
			sb.bg_color = METER_STAMINA_FILL
			sb.border_width_top = 1
			sb.border_color = METER_STAMINA_BRIGHT
		"xp", "progress", "ochre":
			sb.bg_color = METER_XP_FILL
			sb.border_width_top = 1
			sb.border_color = SALT
		"heat", "ember", "thermal", "rust":
			sb.bg_color = RUST
			sb.border_width_top = 1
			sb.border_color = METER_HEAT_FILL
		"verdigris", "buff", "wild":
			sb.bg_color = VERDIGRIS
			sb.border_width_top = 1
			sb.border_color = SALT
		_:
			sb.bg_color = OCHRE
			sb.border_width_top = 1
			sb.border_color = SALT
	return sb


## Modal outer shell (.w8-modal-shell): NIGHT frame, 1px HAIRLINE, single --cc-lift shadow, crisp 0px corners.
static func make_modal_shell(with_lift: bool = true) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = NIGHT
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	_set_borders(sb, 1, HAIRLINE)
	_set_margins(sb, 0, 0, 0, 0)
	_apply_lift_shadow(sb, with_lift)
	return sb


## Modal vertical chapter spine (.w8-modal-topbar): SPINE_TOP with 1px right HAIRLINE divider.
static func make_modal_spine() -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = SPINE_TOP
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	sb.border_width_right = 1
	sb.border_color = HAIRLINE
	_set_margins(sb, 0, SPACE_6, 0, SPACE_6)
	_apply_lift_shadow(sb, false)
	return sb


## Modal main content body (.w8-modal-body): SEA deep teal interior with generous spacing.
static func make_modal_body(pad_h: int = SPACE_6, pad_v: int = SPACE_5) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = SEA
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	_set_borders(sb, 0, Color(0.0, 0.0, 0.0, 0.0))
	_set_margins(sb, pad_h, pad_v, pad_h, pad_v)
	_apply_lift_shadow(sb, false)
	return sb


## Roster / equipment / world-mode card (.w8-roster-card): 1px top HAIRLINE resting, 2px top FLAME active.
static func make_card_surface(
	active: bool = false,
	pad_h: int = SPACE_4,
	pad_v: int = SPACE_3
) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = CARD_ACTIVE_BG if active else SEA
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	if active:
		sb.border_width_top = 2
		sb.border_color = FLAME
	else:
		sb.border_width_top = 1
		sb.border_color = HAIRLINE
	_set_margins(sb, pad_h, pad_v, pad_h, pad_v)
	_apply_lift_shadow(sb, false)
	return sb


## Bottom-left location ribbon plaque (.crpg-location-ribbon-plaque): HUD_PLATE + 2px left FLAME accent.
static func make_location_ribbon() -> StyleBoxFlat:
	return make_hud_plate(false, FLAME, SPACE_4, SPACE_2)


## Dual-realm indicator chip: shared core hub (OCHRE + warm umber) vs personal wilds (VERDIGRIS + deep pine-teal).
static func make_realm_chip(is_shared_hub: bool = true) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = REALM_HUB_BG if is_shared_hub else REALM_WILD_BG
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	sb.border_width_left = 2
	sb.border_color = OCHRE if is_shared_hub else VERDIGRIS
	_set_margins(sb, SPACE_4, SPACE_3, SPACE_4, SPACE_3)
	_apply_lift_shadow(sb, false)
	return sb


## Wax-seal pill badge (.w8-pill-badge.is-wax / .crpg-wax-seal--amber).
static func make_wax_badge(teal_variant: bool = false) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = WAX_AMBER_TEAL if teal_variant else RUST
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	_set_borders(sb, 0, Color(0.0, 0.0, 0.0, 0.0))
	_set_margins(sb, SPACE_2, 2, SPACE_2, 2)
	_apply_lift_shadow(sb, false)
	return sb


## Subtab / filter pill rendered inside a warm-paper reading folio (.crpg-parchment-folio .w8-subtab-btn).
static func make_paper_subtab_button(active: bool = false, hovered: bool = false) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SHARP)
	_set_margins(sb, SPACE_3, SPACE_1, SPACE_3, SPACE_1)
	_apply_lift_shadow(sb, false)
	if active:
		sb.bg_color = RUST
		_set_borders(sb, 0, Color(0.0, 0.0, 0.0, 0.0))
	elif hovered:
		sb.bg_color = Color(RUST.r, RUST.g, RUST.b, 0.16)
		sb.border_width_bottom = 2
		sb.border_color = RUST
	else:
		sb.bg_color = PAPER_CHIP_BG
		_set_borders(sb, 1, PAPER_RULE)
	return sb


## Text input field (.v19-wiz-name-input): INPUT_BG (#04171d) with hairline resting / OCHRE focus edge.
static func make_line_edit_box(focused: bool = false, read_only: bool = false) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = NIGHT if read_only else INPUT_BG
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	if focused:
		sb.border_width_left = 1
		sb.border_width_top = 1
		sb.border_width_right = 1
		sb.border_width_bottom = 2
		sb.border_color = OCHRE
	else:
		_set_borders(sb, 1, HAIRLINE)
	_set_margins(sb, SPACE_3, SPACE_2, SPACE_3, SPACE_2)
	_apply_lift_shadow(sb, false)
	return sb


## Floating tooltip panel on solid NIGHT with 1px OCHRE border and single --cc-lift shadow.
static func make_tooltip_box() -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = NIGHT
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	_set_borders(sb, 1, OCHRE)
	_set_margins(sb, SPACE_3, SPACE_2, SPACE_3, SPACE_2)
	_apply_lift_shadow(sb, true)
	return sb


## Thin dark-teal scrollbar track (crpg-tactile-craft.css: scrollbar-color #508885 var(--cc-night)).
static func make_scrollbar_track() -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = NIGHT
	sb.anti_aliasing = false
	_set_corners(sb, RADIUS_SHARP)
	_set_margins(sb, 2, 2, 2, 2)
	_apply_lift_shadow(sb, false)
	return sb


## Thin scrollbar grabber handle in #508885 (VERDIGRIS on hover, OCHRE while dragged).
static func make_scrollbar_grabber(state: String = "normal") -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.anti_aliasing = true
	_set_corners(sb, RADIUS_SM)
	_set_margins(sb, 3, 3, 3, 3)
	_apply_lift_shadow(sb, false)
	match state:
		"hover":
			sb.bg_color = VERDIGRIS
		"pressed":
			sb.bg_color = OCHRE
		_:
			sb.bg_color = SCROLL_THUMB
	return sb


## 1px structural divider line for deep-teal panels (HAIRLINE) or warm-paper folios (PAPER_RULE).
static func make_hairline_separator(on_paper: bool = false, vertical: bool = false) -> StyleBoxLine:
	var sb := StyleBoxLine.new()
	sb.color = PAPER_RULE if on_paper else HAIRLINE
	sb.thickness = 1
	sb.vertical = vertical
	return sb


# ============================================================================
# Typography, CrownMark Asset & Anti-Overflow Helpers
# ============================================================================
static func _filter_freetype_safe_font_names(preferred: Array[String]) -> PackedStringArray:
	var safe: PackedStringArray = PackedStringArray()
	for font_name: String in preferred:
		var font_path: String = OS.get_system_font_path(font_name)
		# macOS private-framework PingFangUI.ttc fails FreeType loading in Godot 4.7 and shapes zero-width text.
		if not font_path.is_empty() and font_path.contains("FontServices.framework/Resources/Reserved/"):
			continue
		safe.append(font_name)
	if safe.is_empty():
		return PackedStringArray(preferred)
	return safe


static func get_display_font() -> Font:
	if _display_font_cache == null:
		var font := SystemFont.new()
		font.font_names = _filter_freetype_safe_font_names(DISPLAY_FONT_NAMES)
		font.allow_system_fallback = true
		font.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_AUTO
		_display_font_cache = font
	return _display_font_cache


static func get_copy_font() -> Font:
	if _copy_font_cache == null:
		var font := SystemFont.new()
		font.font_names = _filter_freetype_safe_font_names(COPY_FONT_NAMES)
		font.allow_system_fallback = true
		font.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_AUTO
		_copy_font_cache = font
	return _copy_font_cache


static func get_numeral_font() -> Font:
	if _numeral_font_cache == null:
		var font := SystemFont.new()
		font.font_names = _filter_freetype_safe_font_names(NUMERAL_FONT_NAMES)
		font.allow_system_fallback = true
		font.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_AUTO
		_numeral_font_cache = font
	return _numeral_font_cache


static func clear_caches() -> void:
	_display_font_cache = null
	_copy_font_cache = null
	_numeral_font_cache = null
	_crown_texture_cache = null


## Loads res://themes/freeport_crown_mark.svg as a crisp Texture2D.
## Works seamlessly both when imported into Godot and in cold headless runs via SVG buffer rasterization.
static func load_crown_mark_texture(scale: float = 2.0) -> Texture2D:
	if _crown_texture_cache != null:
		return _crown_texture_cache
	if FileAccess.file_exists(CROWN_MARK_SVG_PATH):
		var bytes: PackedByteArray = FileAccess.get_file_as_bytes(CROWN_MARK_SVG_PATH)
		if not bytes.is_empty():
			var img := Image.new()
			var err: Error = img.load_svg_from_buffer(bytes, maxf(scale, 1.0))
			if err == OK and img.get_width() > 0 and img.get_height() > 0:
				_crown_texture_cache = ImageTexture.create_from_image(img)
				return _crown_texture_cache
	if ResourceLoader.exists(CROWN_MARK_SVG_PATH):
		var res: Resource = ResourceLoader.load(CROWN_MARK_SVG_PATH)
		if res is Texture2D:
			_crown_texture_cache = res as Texture2D
			return _crown_texture_cache
	return null


static func make_crown_mark_rect(width_px: float = 62.0) -> TextureRect:
	var tr := TextureRect.new()
	tr.name = "FreeportCrownMark"
	tr.texture = load_crown_mark_texture()
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	var h_px: float = round(width_px * 0.84)
	tr.custom_minimum_size = Vector2(width_px, h_px)
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return tr


static func apply_display_typography(
	control: Control,
	font_size: int = FONT_SIZE_HEADING,
	color: Color = SALT
) -> void:
	if control == null:
		return
	var display_font: Font = get_display_font()
	if control is RichTextLabel:
		control.add_theme_font_override(&"normal_font", display_font)
		control.add_theme_font_override(&"bold_font", display_font)
		control.add_theme_font_size_override(&"normal_font_size", font_size)
		control.add_theme_color_override(&"default_color", color)
	else:
		control.add_theme_font_override(&"font", display_font)
		control.add_theme_font_size_override(&"font_size", font_size)
		control.add_theme_color_override(&"font_color", color)


static func apply_copy_typography(
	control: Control,
	font_size: int = FONT_SIZE_UI,
	color: Color = SALT
) -> void:
	if control == null:
		return
	var copy_font: Font = get_copy_font()
	if control is RichTextLabel:
		control.add_theme_font_override(&"normal_font", copy_font)
		control.add_theme_font_size_override(&"normal_font_size", font_size)
		control.add_theme_color_override(&"default_color", color)
	else:
		control.add_theme_font_override(&"font", copy_font)
		control.add_theme_font_size_override(&"font_size", font_size)
		control.add_theme_color_override(&"font_color", color)


static func apply_paper_typography(
	control: Control,
	font_size: int = FONT_SIZE_READING,
	is_rubric: bool = false
) -> void:
	if control == null:
		return
	var target_color: Color = RUST if is_rubric else INK
	if is_rubric:
		apply_display_typography(control, font_size, target_color)
	else:
		apply_copy_typography(control, font_size, target_color)
	control.add_theme_color_override(&"font_shadow_color", Color(0.0, 0.0, 0.0, 0.0))


## Enforces strict multi-line wrapping + container clipping so Label text NEVER overflows bounds.
static func configure_wrapped_label(
	label: Label,
	max_lines: int = 0,
	use_ellipsis: bool = true
) -> void:
	if label == null:
		return
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	label.clip_text = true
	label.text_overrun_behavior = (
		TextServer.OVERRUN_TRIM_ELLIPSIS if use_ellipsis else TextServer.OVERRUN_TRIM_CHAR
	)
	label.size_flags_horizontal |= Control.SIZE_EXPAND_FILL
	if max_lines > 0:
		label.max_lines_visible = max_lines


## Enforces strict single-line clipping + ellipsis so titles, chips, and badges never escape containers.
static func configure_single_line_label(label: Label, use_ellipsis: bool = true) -> void:
	if label == null:
		return
	label.autowrap_mode = TextServer.AUTOWRAP_OFF
	label.clip_text = true
	label.text_overrun_behavior = (
		TextServer.OVERRUN_TRIM_ELLIPSIS if use_ellipsis else TextServer.OVERRUN_TRIM_CHAR
	)


## Enforces word-smart wrapping and content clipping on RichTextLabel reading surfaces.
static func configure_wrapped_rich_text(
	rtl: RichTextLabel,
	fit_content_height: bool = true
) -> void:
	if rtl == null:
		return
	rtl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	rtl.clip_contents = true
	rtl.fit_content = fit_content_height
	rtl.scroll_active = not fit_content_height
	rtl.size_flags_horizontal |= Control.SIZE_EXPAND_FILL


## Enforces button clipping, horizontal stability, and >= 40px interactive target floor.
static func configure_safe_button(
	button: Button,
	allow_wrap: bool = false,
	min_height: int = CONTROL_HEIGHT
) -> void:
	if button == null:
		return
	button.clip_text = true
	button.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	button.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if allow_wrap else TextServer.AUTOWRAP_OFF
	if button.custom_minimum_size.y < float(min_height):
		button.custom_minimum_size.y = float(min_height)


## Configures a canonical 40x40px circular pure-icon close medallion ('×', tooltip "关闭", zero "[Esc]").
static func configure_circular_close_button_40px(button: Button) -> void:
	if button == null:
		return
	button.text = "×"
	button.tooltip_text = "关闭"
	button.custom_minimum_size = Vector2(float(CLOSE_MEDALLION_SIZE), float(CLOSE_MEDALLION_SIZE))
	button.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	button.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	button.clip_text = true
	button.focus_mode = Control.FOCUS_ALL
	button.add_theme_stylebox_override(&"normal", make_circular_close_button_40px("normal"))
	button.add_theme_stylebox_override(&"hover", make_circular_close_button_40px("hover"))
	button.add_theme_stylebox_override(&"pressed", make_circular_close_button_40px("pressed"))
	button.add_theme_stylebox_override(&"focus", make_circular_close_button_40px("focus"))
	button.add_theme_stylebox_override(&"disabled", make_circular_close_button_40px("disabled"))
	button.add_theme_font_override(&"font", get_copy_font())
	button.add_theme_font_size_override(&"font_size", 18)
	button.add_theme_color_override(&"font_color", SALT)
	button.add_theme_color_override(&"font_hover_color", SALT)
	button.add_theme_color_override(&"font_pressed_color", OCHRE)
	button.add_theme_color_override(&"font_focus_color", SALT)


## Walks a Control tree and ensures every Label, RichTextLabel, and Button clips/wraps safely inside bounds.
static func enforce_no_text_overflow_recursive(root_control: Control) -> int:
	if root_control == null:
		return 0
	var count: int = 0
	var stack: Array[Node] = [root_control]
	while not stack.is_empty():
		var node: Node = stack.pop_back()
		if node is Label:
			var lbl := node as Label
			if lbl.autowrap_mode != TextServer.AUTOWRAP_OFF:
				configure_wrapped_label(lbl)
			else:
				configure_single_line_label(lbl)
			count += 1
		elif node is RichTextLabel:
			var rtl := node as RichTextLabel
			configure_wrapped_rich_text(rtl, rtl.fit_content)
			count += 1
		elif node is Button:
			var btn := node as Button
			btn.clip_text = true
			if btn.text_overrun_behavior == TextServer.OVERRUN_NO_TRIMMING:
				btn.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
			count += 1
		for child: Node in node.get_children():
			stack.append(child)
	return count

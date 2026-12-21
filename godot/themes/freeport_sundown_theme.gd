class_name FreeportSundownTheme
extends RefCounted

## Complete Godot 4.7 Theme builder & cache for "Freeport at Sundown (a8125030)".
##
## Applies Freeport at Sundown visual identity consistently across:
## - PanelContainer / Panel (+ semantic variations: PaperFolio, PaperFolioSpread, ModalShell,
##   ModalSpine, ModalBody, CardSurface, CardSurfaceActive, CompassRibbon, MinimapFrame,
##   LocationRibbon, RealmHubChip, RealmWildChip, HotbarSlot, HotbarSlotActive, WaxBadge)
## - Button (+ PrimaryOchreButton, VermilionActionButton, CloseMedallionButton,
##   HotbarSlotButton, HotbarSlotActiveButton, PaperSubtabButton, PaperPrimaryButton)
## - TabContainer / TabBar (vermilion active tab with ochre accent, deep-teal inactive tabs)
## - Label (+ DisplayTitle, HeadingTitle, SectionTitle, SecondaryLabel, CaptionLabel,
##   OchreAccentLabel, VerdigrisAccentLabel, FlameAccentLabel, NumeralLabel,
##   PaperHeadingLabel, PaperBodyLabel, PaperRubricLabel)
## - RichTextLabel (+ PaperRichText)
## - ProgressBar (+ HpMeter, MpMeter, StaminaMeter, XpMeter, HeatMeter)
## - ScrollContainer / VScrollBar / HScrollBar
## - LineEdit
## - TooltipPanel / TooltipLabel
## - HSeparator / VSeparator / OptionButton / PopupMenu / CheckButton / CheckBox
##
## STRICTLY ZERO blur shaders, ZERO frosted glass, ZERO backdrop-filter.

const Tokens = preload("res://themes/freeport_sundown_tokens.gd")

const SUPPORTED_CONTROL_TYPES: Array[String] = [
	"PanelContainer",
	"Panel",
	"Button",
	"TabContainer",
	"TabBar",
	"Label",
	"RichTextLabel",
	"ProgressBar",
	"ScrollContainer",
	"VScrollBar",
	"HScrollBar",
	"LineEdit",
	"TooltipPanel",
	"TooltipLabel",
	"HSeparator",
	"VSeparator",
	"OptionButton",
	"PopupMenu",
	"CheckButton",
	"CheckBox",
]

const THEME_VARIATIONS: Array[String] = [
	"ModalShell",
	"ModalSpine",
	"ModalBody",
	"PaperFolio",
	"PaperFolioSpread",
	"CardSurface",
	"CardSurfaceActive",
	"CompassRibbon",
	"MinimapFrame",
	"LocationRibbon",
	"RealmHubChip",
	"RealmWildChip",
	"HotbarSlot",
	"HotbarSlotActive",
	"WaxBadge",
	"WaxBadgeTeal",
	"PrimaryOchreButton",
	"VermilionActionButton",
	"CloseMedallionButton",
	"HotbarSlotButton",
	"HotbarSlotActiveButton",
	"PaperSubtabButton",
	"PaperPrimaryButton",
	"DisplayTitle",
	"HeadingTitle",
	"SectionTitle",
	"SecondaryLabel",
	"CaptionLabel",
	"OchreAccentLabel",
	"VerdigrisAccentLabel",
	"FlameAccentLabel",
	"NumeralLabel",
	"PaperHeadingLabel",
	"PaperBodyLabel",
	"PaperRubricLabel",
	"PaperRichText",
	"HpMeter",
	"MpMeter",
	"StaminaMeter",
	"XpMeter",
	"HeatMeter",
	"PaperRuleSeparator",
]

static var _cached_theme: Theme = null


static func get_supported_control_types() -> PackedStringArray:
	return PackedStringArray(SUPPORTED_CONTROL_TYPES)


static func get_theme_variations() -> PackedStringArray:
	return PackedStringArray(THEME_VARIATIONS)


static func get_theme() -> Theme:
	if _cached_theme == null:
		_cached_theme = build_theme()
	return _cached_theme


static func clear_cache() -> void:
	_cached_theme = null


## Applies the cached Freeport at Sundown Theme to a root Control (and optionally hardens text clipping).
static func apply_to_root(control: Control, enforce_text_safety: bool = false) -> Theme:
	var theme: Theme = get_theme()
	if control == null:
		return theme
	control.theme = theme
	control.set_meta(&"freeport_sundown_theme", true)
	if enforce_text_safety:
		Tokens.enforce_no_text_overflow_recursive(control)
	return theme


## Constructs a complete, self-contained Freeport at Sundown Theme resource.
static func build_theme() -> Theme:
	var theme := Theme.new()
	var display_font: Font = Tokens.get_display_font()
	var copy_font: Font = Tokens.get_copy_font()
	var numeral_font: Font = Tokens.get_numeral_font()

	theme.default_font = copy_font
	theme.default_font_size = Tokens.FONT_SIZE_UI

	_configure_panels(theme)
	_configure_buttons(theme, display_font, copy_font)
	_configure_tabs(theme, display_font)
	_configure_labels(theme, display_font, copy_font, numeral_font)
	_configure_rich_text(theme, display_font, copy_font, numeral_font)
	_configure_progress_bars(theme, numeral_font)
	_configure_scroll_controls(theme)
	_configure_line_edit(theme, copy_font)
	_configure_tooltips(theme, copy_font)
	_configure_separators_and_inputs(theme, copy_font)

	return theme


static func _configure_panels(theme: Theme) -> void:
	var hud_plate: StyleBoxFlat = Tokens.make_hud_plate(true)
	theme.set_stylebox("panel", "PanelContainer", hud_plate)
	theme.set_stylebox("panel", "Panel", hud_plate)

	var panel_variations: Dictionary = {
		"ModalShell": Tokens.make_modal_shell(true),
		"ModalSpine": Tokens.make_modal_spine(),
		"ModalBody": Tokens.make_modal_body(),
		"PaperFolio": Tokens.make_paper_folio(false),
		"PaperFolioSpread": Tokens.make_paper_folio(true),
		"CardSurface": Tokens.make_card_surface(false),
		"CardSurfaceActive": Tokens.make_card_surface(true),
		"CompassRibbon": Tokens.make_compass_ribbon(),
		"MinimapFrame": Tokens.make_minimap_frame(true, 140),
		"LocationRibbon": Tokens.make_location_ribbon(),
		"RealmHubChip": Tokens.make_realm_chip(true),
		"RealmWildChip": Tokens.make_realm_chip(false),
		"HotbarSlot": Tokens.make_hotbar_slot(false),
		"HotbarSlotActive": Tokens.make_hotbar_slot(true),
		"WaxBadge": Tokens.make_wax_badge(false),
		"WaxBadgeTeal": Tokens.make_wax_badge(true),
	}
	for var_name_raw: Variant in panel_variations.keys():
		var var_name: String = str(var_name_raw)
		theme.set_type_variation(var_name, "PanelContainer")
		theme.set_stylebox("panel", var_name, panel_variations[var_name] as StyleBox)


static func _configure_buttons(theme: Theme, display_font: Font, copy_font: Font) -> void:
	# Default Button: Secondary deep-teal button (SHOAL + SALT text + FLAME hover bottom edge)
	theme.set_stylebox("normal", "Button", Tokens.make_secondary_teal_button("normal"))
	theme.set_stylebox("hover", "Button", Tokens.make_secondary_teal_button("hover"))
	theme.set_stylebox("pressed", "Button", Tokens.make_secondary_teal_button("pressed"))
	theme.set_stylebox("focus", "Button", Tokens.make_secondary_teal_button("focus"))
	theme.set_stylebox("disabled", "Button", Tokens.make_secondary_teal_button("disabled"))
	theme.set_font("font", "Button", copy_font)
	theme.set_font_size("font_size", "Button", Tokens.FONT_SIZE_UI)
	theme.set_color("font_color", "Button", Tokens.SALT)
	theme.set_color("font_hover_color", "Button", Tokens.OCHRE)
	theme.set_color("font_pressed_color", "Button", Tokens.SALT)
	theme.set_color("font_focus_color", "Button", Tokens.SALT)
	theme.set_color("font_hover_pressed_color", "Button", Tokens.OCHRE)
	theme.set_color("font_disabled_color", "Button", Color(Tokens.MIST.r, Tokens.MIST.g, Tokens.MIST.b, 0.55))
	theme.set_color("icon_normal_color", "Button", Tokens.SALT)
	theme.set_color("icon_hover_color", "Button", Tokens.OCHRE)
	theme.set_color("icon_pressed_color", "Button", Tokens.SALT)
	theme.set_color("icon_focus_color", "Button", Tokens.OCHRE)
	theme.set_color("icon_disabled_color", "Button", Color(Tokens.MIST.r, Tokens.MIST.g, Tokens.MIST.b, 0.50))
	theme.set_constant("h_separation", "Button", Tokens.SPACE_2)

	# PrimaryOchreButton: High-contrast confirmation button (#ffcf8c fill + #091c25 text, 12.09:1 AAA)
	theme.set_type_variation("PrimaryOchreButton", "Button")
	theme.set_stylebox("normal", "PrimaryOchreButton", Tokens.make_primary_ochre_button("normal"))
	theme.set_stylebox("hover", "PrimaryOchreButton", Tokens.make_primary_ochre_button("hover"))
	theme.set_stylebox("pressed", "PrimaryOchreButton", Tokens.make_primary_ochre_button("pressed"))
	theme.set_stylebox("focus", "PrimaryOchreButton", Tokens.make_primary_ochre_button("focus"))
	theme.set_stylebox("disabled", "PrimaryOchreButton", Tokens.make_primary_ochre_button("disabled"))
	theme.set_font("font", "PrimaryOchreButton", display_font)
	theme.set_font_size("font_size", "PrimaryOchreButton", Tokens.FONT_SIZE_UI)
	theme.set_color("font_color", "PrimaryOchreButton", Tokens.NIGHT)
	theme.set_color("font_hover_color", "PrimaryOchreButton", Tokens.NIGHT)
	theme.set_color("font_pressed_color", "PrimaryOchreButton", Tokens.NIGHT)
	theme.set_color("font_focus_color", "PrimaryOchreButton", Tokens.NIGHT)
	theme.set_color("font_hover_pressed_color", "PrimaryOchreButton", Tokens.NIGHT)
	theme.set_color("font_disabled_color", "PrimaryOchreButton", Color(Tokens.NIGHT.r, Tokens.NIGHT.g, Tokens.NIGHT.b, 0.55))

	# VermilionActionButton: Focus menu blade / wax-seal action (#943826 fill + #fff4d9 text)
	theme.set_type_variation("VermilionActionButton", "Button")
	theme.set_stylebox("normal", "VermilionActionButton", Tokens.make_vermilion_action_button("normal"))
	theme.set_stylebox("hover", "VermilionActionButton", Tokens.make_vermilion_action_button("hover"))
	theme.set_stylebox("pressed", "VermilionActionButton", Tokens.make_vermilion_action_button("pressed"))
	theme.set_stylebox("focus", "VermilionActionButton", Tokens.make_vermilion_action_button("focus"))
	theme.set_stylebox("disabled", "VermilionActionButton", Tokens.make_vermilion_action_button("disabled"))
	theme.set_font("font", "VermilionActionButton", display_font)
	theme.set_font_size("font_size", "VermilionActionButton", Tokens.FONT_SIZE_READING)
	theme.set_color("font_color", "VermilionActionButton", Tokens.SALT)
	theme.set_color("font_hover_color", "VermilionActionButton", Tokens.OCHRE)
	theme.set_color("font_pressed_color", "VermilionActionButton", Tokens.SALT)
	theme.set_color("font_focus_color", "VermilionActionButton", Tokens.SALT)

	# CloseMedallionButton: 40x40px circular pure-icon close medallion
	theme.set_type_variation("CloseMedallionButton", "Button")
	theme.set_stylebox("normal", "CloseMedallionButton", Tokens.make_circular_close_button_40px("normal"))
	theme.set_stylebox("hover", "CloseMedallionButton", Tokens.make_circular_close_button_40px("hover"))
	theme.set_stylebox("pressed", "CloseMedallionButton", Tokens.make_circular_close_button_40px("pressed"))
	theme.set_stylebox("focus", "CloseMedallionButton", Tokens.make_circular_close_button_40px("focus"))
	theme.set_stylebox("disabled", "CloseMedallionButton", Tokens.make_circular_close_button_40px("disabled"))
	theme.set_font("font", "CloseMedallionButton", copy_font)
	theme.set_font_size("font_size", "CloseMedallionButton", 18)
	theme.set_color("font_color", "CloseMedallionButton", Tokens.SALT)
	theme.set_color("font_hover_color", "CloseMedallionButton", Tokens.SALT)
	theme.set_color("font_pressed_color", "CloseMedallionButton", Tokens.OCHRE)
	theme.set_color("font_focus_color", "CloseMedallionButton", Tokens.SALT)

	# HotbarSlotButton / HotbarSlotActiveButton
	theme.set_type_variation("HotbarSlotButton", "Button")
	theme.set_stylebox("normal", "HotbarSlotButton", Tokens.make_hotbar_slot(false, false, false))
	theme.set_stylebox("hover", "HotbarSlotButton", Tokens.make_hotbar_slot(false, true, false))
	theme.set_stylebox("pressed", "HotbarSlotButton", Tokens.make_hotbar_slot(true, false, false))
	theme.set_stylebox("focus", "HotbarSlotButton", Tokens.make_hotbar_slot(false, true, false))
	theme.set_stylebox("disabled", "HotbarSlotButton", Tokens.make_hotbar_slot(false, false, true))
	theme.set_font_size("font_size", "HotbarSlotButton", Tokens.FONT_SIZE_LABEL)
	theme.set_color("font_color", "HotbarSlotButton", Tokens.SALT)

	theme.set_type_variation("HotbarSlotActiveButton", "Button")
	theme.set_stylebox("normal", "HotbarSlotActiveButton", Tokens.make_hotbar_slot(true, false, false))
	theme.set_stylebox("hover", "HotbarSlotActiveButton", Tokens.make_hotbar_slot(true, true, false))
	theme.set_stylebox("pressed", "HotbarSlotActiveButton", Tokens.make_hotbar_slot(true, false, false))
	theme.set_stylebox("focus", "HotbarSlotActiveButton", Tokens.make_hotbar_slot(true, false, false))
	theme.set_stylebox("disabled", "HotbarSlotActiveButton", Tokens.make_hotbar_slot(false, false, true))
	theme.set_font_size("font_size", "HotbarSlotActiveButton", Tokens.FONT_SIZE_LABEL)
	theme.set_color("font_color", "HotbarSlotActiveButton", Tokens.OCHRE)

	# Paper folio filter subtabs & rubric buttons (warm-paper layer)
	theme.set_type_variation("PaperSubtabButton", "Button")
	theme.set_stylebox("normal", "PaperSubtabButton", Tokens.make_paper_subtab_button(false, false))
	theme.set_stylebox("hover", "PaperSubtabButton", Tokens.make_paper_subtab_button(false, true))
	theme.set_stylebox("pressed", "PaperSubtabButton", Tokens.make_paper_subtab_button(true, false))
	theme.set_stylebox("focus", "PaperSubtabButton", Tokens.make_paper_subtab_button(false, true))
	theme.set_font_size("font_size", "PaperSubtabButton", 13)
	theme.set_color("font_color", "PaperSubtabButton", Tokens.INK)
	theme.set_color("font_hover_color", "PaperSubtabButton", Tokens.RUST)
	theme.set_color("font_pressed_color", "PaperSubtabButton", Tokens.SALT)
	theme.set_color("font_focus_color", "PaperSubtabButton", Tokens.INK)

	theme.set_type_variation("PaperPrimaryButton", "Button")
	theme.set_stylebox("normal", "PaperPrimaryButton", Tokens.make_paper_subtab_button(true, false))
	theme.set_stylebox("hover", "PaperPrimaryButton", Tokens.make_vermilion_action_button("hover"))
	theme.set_stylebox("pressed", "PaperPrimaryButton", Tokens.make_vermilion_action_button("pressed"))
	theme.set_stylebox("focus", "PaperPrimaryButton", Tokens.make_vermilion_action_button("focus"))
	theme.set_font_size("font_size", "PaperPrimaryButton", 13)
	theme.set_color("font_color", "PaperPrimaryButton", Tokens.SALT)
	theme.set_color("font_hover_color", "PaperPrimaryButton", Tokens.OCHRE)
	theme.set_color("font_pressed_color", "PaperPrimaryButton", Tokens.SALT)


static func _configure_tabs(theme: Theme, display_font: Font) -> void:
	var tab_selected: StyleBoxFlat = Tokens.make_active_tab_vermilion(false)
	var tab_unselected: StyleBoxFlat = Tokens.make_inactive_tab_teal(false, false)
	var tab_hovered: StyleBoxFlat = Tokens.make_inactive_tab_teal(true, false)
	var tab_disabled: StyleBoxFlat = Tokens.make_inactive_tab_teal(false, false)
	tab_disabled.bg_color = Color(Tokens.NIGHT.r, Tokens.NIGHT.g, Tokens.NIGHT.b, 0.72)
	var tab_focus: StyleBoxFlat = Tokens.make_active_tab_vermilion(false)
	tab_focus.border_width_left = 1
	tab_focus.border_width_right = 1
	tab_focus.border_width_bottom = 1
	tab_focus.border_color = Tokens.OCHRE

	var tabbar_bg := StyleBoxFlat.new()
	tabbar_bg.bg_color = Tokens.NIGHT
	tabbar_bg.border_width_bottom = 1
	tabbar_bg.border_color = Tokens.HAIRLINE

	var tab_panel: StyleBoxFlat = Tokens.make_modal_body(Tokens.SPACE_5, Tokens.SPACE_4)
	tab_panel.border_width_left = 1
	tab_panel.border_width_right = 1
	tab_panel.border_width_bottom = 1
	tab_panel.border_color = Tokens.HAIRLINE

	for type_name: String in ["TabContainer", "TabBar"]:
		theme.set_stylebox("tab_selected", type_name, tab_selected)
		theme.set_stylebox("tab_unselected", type_name, tab_unselected)
		theme.set_stylebox("tab_hovered", type_name, tab_hovered)
		theme.set_stylebox("tab_disabled", type_name, tab_disabled)
		theme.set_stylebox("tab_focus", type_name, tab_focus)
		theme.set_font("font", type_name, display_font)
		theme.set_font_size("font_size", type_name, Tokens.FONT_SIZE_READING)
		theme.set_color("font_selected_color", type_name, Tokens.SALT)
		theme.set_color("font_unselected_color", type_name, Tokens.MIST)
		theme.set_color("font_hovered_color", type_name, Tokens.OCHRE)
		theme.set_color("font_disabled_color", type_name, Color(Tokens.MIST.r, Tokens.MIST.g, Tokens.MIST.b, 0.45))
		theme.set_color("font_outline_color", type_name, Color(0.0, 0.0, 0.0, 0.0))

	theme.set_stylebox("panel", "TabContainer", tab_panel)
	theme.set_stylebox("tabbar_background", "TabContainer", tabbar_bg)
	theme.set_constant("side_margin", "TabContainer", 0)
	theme.set_constant("h_separation", "TabBar", Tokens.SPACE_2)


static func _configure_labels(
	theme: Theme,
	display_font: Font,
	copy_font: Font,
	numeral_font: Font
) -> void:
	var subtle_shadow := Color(Tokens.NIGHT.r, Tokens.NIGHT.g, Tokens.NIGHT.b, 0.55)
	var no_shadow := Color(0.0, 0.0, 0.0, 0.0)

	theme.set_font("font", "Label", copy_font)
	theme.set_font_size("font_size", "Label", Tokens.FONT_SIZE_UI)
	theme.set_color("font_color", "Label", Tokens.SALT)
	theme.set_color("font_shadow_color", "Label", subtle_shadow)
	theme.set_constant("shadow_offset_x", "Label", 0)
	theme.set_constant("shadow_offset_y", "Label", 1)
	theme.set_constant("line_spacing", "Label", 4)

	var label_specs: Array[Dictionary] = [
		{"name": "DisplayTitle", "font": display_font, "size": Tokens.FONT_SIZE_DISPLAY, "color": Tokens.SALT, "shadow": subtle_shadow},
		{"name": "HeadingTitle", "font": display_font, "size": Tokens.FONT_SIZE_HEADING, "color": Tokens.SALT, "shadow": subtle_shadow},
		{"name": "SectionTitle", "font": display_font, "size": Tokens.FONT_SIZE_H2, "color": Tokens.OCHRE, "shadow": subtle_shadow},
		{"name": "SecondaryLabel", "font": copy_font, "size": 13, "color": Tokens.MIST, "shadow": no_shadow},
		{"name": "CaptionLabel", "font": copy_font, "size": Tokens.FONT_SIZE_LABEL, "color": Tokens.MIST, "shadow": no_shadow},
		{"name": "OchreAccentLabel", "font": display_font, "size": Tokens.FONT_SIZE_READING, "color": Tokens.OCHRE, "shadow": no_shadow},
		{"name": "VerdigrisAccentLabel", "font": copy_font, "size": 13, "color": Tokens.VERDIGRIS, "shadow": no_shadow},
		{"name": "FlameAccentLabel", "font": copy_font, "size": 13, "color": Tokens.FLAME, "shadow": no_shadow},
		{"name": "NumeralLabel", "font": numeral_font, "size": Tokens.FONT_SIZE_UI, "color": Tokens.SALT, "shadow": subtle_shadow},
		{"name": "PaperHeadingLabel", "font": display_font, "size": Tokens.FONT_SIZE_H2, "color": Tokens.INK, "shadow": no_shadow},
		{"name": "PaperBodyLabel", "font": copy_font, "size": Tokens.FONT_SIZE_READING, "color": Tokens.INK, "shadow": no_shadow},
		{"name": "PaperRubricLabel", "font": display_font, "size": Tokens.FONT_SIZE_UI, "color": Tokens.RUST, "shadow": no_shadow},
	]
	for spec: Dictionary in label_specs:
		var var_name: String = str(spec["name"])
		theme.set_type_variation(var_name, "Label")
		theme.set_font("font", var_name, spec["font"] as Font)
		theme.set_font_size("font_size", var_name, int(spec["size"]))
		theme.set_color("font_color", var_name, spec["color"] as Color)
		theme.set_color("font_shadow_color", var_name, spec["shadow"] as Color)


static func _configure_rich_text(
	theme: Theme,
	display_font: Font,
	copy_font: Font,
	numeral_font: Font
) -> void:
	var empty_sb := StyleBoxEmpty.new()
	var focus_sb := StyleBoxFlat.new()
	focus_sb.bg_color = Color(0.0, 0.0, 0.0, 0.0)
	focus_sb.border_width_left = 1
	focus_sb.border_width_top = 1
	focus_sb.border_width_right = 1
	focus_sb.border_width_bottom = 1
	focus_sb.border_color = Tokens.OCHRE

	theme.set_stylebox("normal", "RichTextLabel", empty_sb)
	theme.set_stylebox("focus", "RichTextLabel", focus_sb)
	theme.set_font("normal_font", "RichTextLabel", copy_font)
	theme.set_font("bold_font", "RichTextLabel", display_font)
	theme.set_font("italics_font", "RichTextLabel", copy_font)
	theme.set_font("bold_italics_font", "RichTextLabel", display_font)
	theme.set_font("mono_font", "RichTextLabel", numeral_font)
	theme.set_font_size("normal_font_size", "RichTextLabel", Tokens.FONT_SIZE_READING)
	theme.set_font_size("bold_font_size", "RichTextLabel", Tokens.FONT_SIZE_READING)
	theme.set_font_size("italics_font_size", "RichTextLabel", Tokens.FONT_SIZE_READING)
	theme.set_font_size("mono_font_size", "RichTextLabel", Tokens.FONT_SIZE_UI)
	theme.set_color("default_color", "RichTextLabel", Tokens.SALT)
	theme.set_color("font_selected_color", "RichTextLabel", Tokens.NIGHT)
	theme.set_color("selection_color", "RichTextLabel", Tokens.OCHRE)
	theme.set_color("font_shadow_color", "RichTextLabel", Color(0.0, 0.0, 0.0, 0.0))
	theme.set_constant("line_separation", "RichTextLabel", 5)

	# Warm-paper RichTextLabel variation for codex / journal / quest folios
	theme.set_type_variation("PaperRichText", "RichTextLabel")
	theme.set_stylebox("normal", "PaperRichText", Tokens.make_paper_folio(false, Tokens.SPACE_4, Tokens.SPACE_3))
	theme.set_color("default_color", "PaperRichText", Tokens.INK)
	theme.set_color("font_selected_color", "PaperRichText", Tokens.SALT)
	theme.set_color("selection_color", "PaperRichText", Tokens.RUST)


static func _configure_progress_bars(theme: Theme, numeral_font: Font) -> void:
	theme.set_stylebox("background", "ProgressBar", Tokens.make_meter_bar("default", true))
	theme.set_stylebox("fill", "ProgressBar", Tokens.make_meter_bar("hp", false))
	theme.set_font("font", "ProgressBar", numeral_font)
	theme.set_font_size("font_size", "ProgressBar", Tokens.FONT_SIZE_LABEL)
	theme.set_color("font_color", "ProgressBar", Tokens.SALT)
	theme.set_color("font_outline_color", "ProgressBar", Tokens.NIGHT)
	theme.set_constant("outline_size", "ProgressBar", 2)

	var meter_variations: Dictionary = {
		"HpMeter": "hp",
		"MpMeter": "mp",
		"StaminaMeter": "stamina",
		"XpMeter": "xp",
		"HeatMeter": "heat",
	}
	for var_name_raw: Variant in meter_variations.keys():
		var var_name: String = str(var_name_raw)
		var kind: String = str(meter_variations[var_name])
		theme.set_type_variation(var_name, "ProgressBar")
		theme.set_stylebox("background", var_name, Tokens.make_meter_bar(kind, true))
		theme.set_stylebox("fill", var_name, Tokens.make_meter_bar(kind, false))
		theme.set_font("font", var_name, numeral_font)
		theme.set_color("font_color", var_name, Tokens.SALT)


static func _configure_scroll_controls(theme: Theme) -> void:
	theme.set_stylebox("panel", "ScrollContainer", StyleBoxEmpty.new())
	var track: StyleBoxFlat = Tokens.make_scrollbar_track()
	var grabber_normal: StyleBoxFlat = Tokens.make_scrollbar_grabber("normal")
	var grabber_hover: StyleBoxFlat = Tokens.make_scrollbar_grabber("hover")
	var grabber_pressed: StyleBoxFlat = Tokens.make_scrollbar_grabber("pressed")

	for bar_type: String in ["VScrollBar", "HScrollBar"]:
		theme.set_stylebox("scroll", bar_type, track)
		theme.set_stylebox("scroll_focus", bar_type, track)
		theme.set_stylebox("grabber", bar_type, grabber_normal)
		theme.set_stylebox("grabber_highlight", bar_type, grabber_hover)
		theme.set_stylebox("grabber_pressed", bar_type, grabber_pressed)


static func _configure_line_edit(theme: Theme, copy_font: Font) -> void:
	theme.set_stylebox("normal", "LineEdit", Tokens.make_line_edit_box(false, false))
	theme.set_stylebox("focus", "LineEdit", Tokens.make_line_edit_box(true, false))
	theme.set_stylebox("read_only", "LineEdit", Tokens.make_line_edit_box(false, true))
	theme.set_font("font", "LineEdit", copy_font)
	theme.set_font_size("font_size", "LineEdit", Tokens.FONT_SIZE_UI)
	theme.set_color("font_color", "LineEdit", Tokens.SALT)
	theme.set_color("font_placeholder_color", "LineEdit", Tokens.MIST)
	theme.set_color("font_uneditable_color", "LineEdit", Color(Tokens.MIST.r, Tokens.MIST.g, Tokens.MIST.b, 0.65))
	theme.set_color("font_selected_color", "LineEdit", Tokens.SALT)
	theme.set_color("selection_color", "LineEdit", Tokens.RUST)
	theme.set_color("caret_color", "LineEdit", Tokens.OCHRE)


static func _configure_tooltips(theme: Theme, copy_font: Font) -> void:
	theme.set_stylebox("panel", "TooltipPanel", Tokens.make_tooltip_box())
	theme.set_font("font", "TooltipLabel", copy_font)
	theme.set_font_size("font_size", "TooltipLabel", 13)
	theme.set_color("font_color", "TooltipLabel", Tokens.SALT)
	theme.set_color("font_shadow_color", "TooltipLabel", Color(0.0, 0.0, 0.0, 0.0))


static func _configure_separators_and_inputs(theme: Theme, copy_font: Font) -> void:
	theme.set_stylebox("separator", "HSeparator", Tokens.make_hairline_separator(false, false))
	theme.set_stylebox("separator", "VSeparator", Tokens.make_hairline_separator(false, true))
	theme.set_constant("separation", "HSeparator", Tokens.SPACE_2)
	theme.set_constant("separation", "VSeparator", Tokens.SPACE_2)

	theme.set_type_variation("PaperRuleSeparator", "HSeparator")
	theme.set_stylebox("separator", "PaperRuleSeparator", Tokens.make_hairline_separator(true, false))

	# OptionButton & PopupMenu inherit Freeport deep-teal palette with vermilion hover selection
	theme.set_stylebox("normal", "OptionButton", Tokens.make_secondary_teal_button("normal"))
	theme.set_stylebox("hover", "OptionButton", Tokens.make_secondary_teal_button("hover"))
	theme.set_stylebox("pressed", "OptionButton", Tokens.make_secondary_teal_button("pressed"))
	theme.set_stylebox("focus", "OptionButton", Tokens.make_secondary_teal_button("focus"))
	theme.set_stylebox("disabled", "OptionButton", Tokens.make_secondary_teal_button("disabled"))
	theme.set_font("font", "OptionButton", copy_font)
	theme.set_color("font_color", "OptionButton", Tokens.SALT)
	theme.set_color("font_hover_color", "OptionButton", Tokens.OCHRE)

	var popup_panel: StyleBoxFlat = Tokens.make_modal_shell(true)
	popup_panel.content_margin_left = float(Tokens.SPACE_2)
	popup_panel.content_margin_right = float(Tokens.SPACE_2)
	popup_panel.content_margin_top = float(Tokens.SPACE_2)
	popup_panel.content_margin_bottom = float(Tokens.SPACE_2)
	var popup_hover: StyleBoxFlat = Tokens.make_active_tab_vermilion(true)
	popup_hover.content_margin_top = float(Tokens.SPACE_1)
	popup_hover.content_margin_bottom = float(Tokens.SPACE_1)
	theme.set_stylebox("panel", "PopupMenu", popup_panel)
	theme.set_stylebox("hover", "PopupMenu", popup_hover)
	theme.set_stylebox("separator", "PopupMenu", Tokens.make_hairline_separator(false, false))
	theme.set_font("font", "PopupMenu", copy_font)
	theme.set_color("font_color", "PopupMenu", Tokens.SALT)
	theme.set_color("font_hover_color", "PopupMenu", Tokens.SALT)
	theme.set_color("font_disabled_color", "PopupMenu", Color(Tokens.MIST.r, Tokens.MIST.g, Tokens.MIST.b, 0.50))

	for check_type: String in ["CheckButton", "CheckBox"]:
		theme.set_font("font", check_type, copy_font)
		theme.set_color("font_color", check_type, Tokens.SALT)
		theme.set_color("font_hover_color", check_type, Tokens.OCHRE)
		theme.set_color("font_pressed_color", check_type, Tokens.VERDIGRIS)
		theme.set_color("font_focus_color", check_type, Tokens.SALT)
		theme.set_color("font_disabled_color", check_type, Color(Tokens.MIST.r, Tokens.MIST.g, Tokens.MIST.b, 0.50))

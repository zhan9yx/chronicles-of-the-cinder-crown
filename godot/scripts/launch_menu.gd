class_name LaunchMenu
extends Control
## Desktop title and launch flows shared with DesktopMain and SessionFrame.

signal new_world_requested(options: Dictionary)
signal continue_save_requested(options: Dictionary)
signal quality_tier_changed(tier: String)
signal character_race_changed(race_id: String, race_info: Dictionary)
signal world_seed_changed(world_seed: int)
signal starting_origin_changed(origin_id: String, origin_info: Dictionary)
signal quit_requested()

const PlayerTheme = preload("res://scripts/player_ui/freeport_player_theme.gd")
const TitleArt = preload("res://scripts/seed_title_art.gd")
const CHARACTER_STUDIO_SCENE = preload("res://scenes/character_customizer.tscn")
const StudioFlow = preload("res://scripts/seed_studio_flow.gd")
const StudioSites = preload("res://scripts/seed_studio_sites.gd")

const DEFAULT_WORLD_SEED: int = 20261221
const QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]
const QUALITY_TIER_ZH: Dictionary = {"Low": "低", "Medium": "中", "High": "高", "Ultra": "极高"}
const FREEPORT_KEY_ART_PATH: String = "res://assets/ui/freeport.webp"
const QUICKSAVE_PATH: String = "user://saves/quicksave.json"
const VERSION_TAG: String = "v0.7.0"

const BLADE_TEXT: Color = Color("#e4e8db")
const BRONZE: Color = PlayerTheme.BRASS
const DIM_TEXT: Color = PlayerTheme.MIST
const SCRIM: Color = PlayerTheme.NIGHT

enum Page { TITLE, WORLD, ARCHIVE, SETTINGS }

const PLAYABLE_RACES: Array[Dictionary] = [
	# Original 6 legacy playable races preserved first for save & index compatibility
	{
		"id": "race_morningstar_human",
		"name_en": "Morningstar Human",
		"name_zh": "晨星人类",
		"label": "晨星人类",
		"entry_id": "c2_rc_race_morningstar_human",
		"archetype": "standard",
		"default_polity_id": "kingdom_morningstar",
		"homeland_site_id": "capital_morningstar_dawncrest",
		"homeland_capital_id": "capital_morningstar_dawncrest",
	},
	{
		"id": "race_shield_dwarf",
		"name_en": "Shield Dwarf",
		"name_zh": "铜砧盾矮人",
		"label": "铜砧盾矮人",
		"entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"archetype": "stout",
		"default_polity_id": "commonwealth_copperanvil",
		"homeland_site_id": "capital_copperanvil_ironvein",
		"homeland_capital_id": "capital_copperanvil_ironvein",
	},
	{
		"id": "race_clockwork_gnome",
		"name_en": "Clockwork Gnome",
		"name_zh": "发条岩侏儒",
		"label": "发条岩侏儒",
		"entry_id": "c2_rc_race_clockwork_rock_gnome",
		"archetype": "petite",
		"default_polity_id": "neutral_clockwork_relic_expedition",
		"homeland_site_id": "town_silver_claim",
		"homeland_capital_id": "capital_copperanvil_ironvein",
	},
	{
		"id": "race_rivervale_halfling",
		"name_en": "Rivervale Halfling",
		"name_zh": "河谷轻足半身人",
		"label": "河谷轻足半身人",
		"entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"archetype": "petite",
		"default_polity_id": "kingdom_morningstar",
		"homeland_site_id": "town_caravan_crossing",
		"homeland_capital_id": "capital_morningstar_dawncrest",
	},
	{
		"id": "race_ironthorn_half_orc",
		"name_en": "Ironthorn Half-Orc",
		"name_zh": "铁棘半兽人",
		"label": "铁棘半兽人",
		"entry_id": "c2_rc_race_ironthorn_half_orc",
		"archetype": "stout",
		"default_polity_id": "marches_ironthorn",
		"homeland_site_id": "capital_ironthorn_frostgate",
		"homeland_capital_id": "capital_ironthorn_frostgate",
	},
	{
		"id": "race_dawn_aasimar",
		"name_en": "Dawn Aasimar",
		"name_zh": "晨曦阿斯莫",
		"label": "晨曦阿斯莫",
		"entry_id": "c2_rc_race_dawn_aasimar",
		"archetype": "standard",
		"default_polity_id": "kingdom_morningstar",
		"homeland_site_id": "capital_morningstar_dawncrest",
		"homeland_capital_id": "capital_morningstar_dawncrest",
	},
	# Additional 11 canonical races from data/characters/race_appearance_profiles.json
	{
		"id": "race_steppe_nomad_human",
		"name_en": "Golden Tent Steppe Nomad Human",
		"name_zh": "草原游牧人类",
		"label": "草原游牧人类",
		"entry_id": "c2_rc_race_steppe_nomad_human",
		"archetype": "standard",
		"default_polity_id": "neutral_steppe_nomad_khanate",
		"homeland_site_id": "town_steppe",
		"homeland_capital_id": "capital_copperanvil_ironvein",
	},
	{
		"id": "race_wood_elf",
		"name_en": "Emerald Bough Wood Elf",
		"name_zh": "林地精灵",
		"label": "林地精灵",
		"entry_id": "c2_rc_race_wood_elf",
		"archetype": "petite",
		"default_polity_id": "concord_emerald_bough",
		"homeland_site_id": "capital_emeraldbough_whitebirch",
		"homeland_capital_id": "capital_emeraldbough_whitebirch",
	},
	{
		"id": "race_astral_high_elf",
		"name_en": "Astral Observatory High Elf",
		"name_zh": "星穹高精灵",
		"label": "星穹高精灵",
		"entry_id": "c2_rc_race_astral_high_elf",
		"archetype": "standard",
		"default_polity_id": "neutral_astral_monastic_order",
		"homeland_site_id": "town_observatory",
		"homeland_capital_id": "capital_ironthorn_frostgate",
	},
	{
		"id": "race_underdark_drow",
		"name_en": "Underdark Obsidian Drow",
		"name_zh": "幽暗卓尔",
		"label": "幽暗卓尔",
		"entry_id": "c2_rc_race_underdark_drow",
		"archetype": "petite",
		"default_polity_id": "neutral_mistfen_apothecary_coven",
		"homeland_site_id": "town_mistfen",
		"homeland_capital_id": "pilot_port_hydro_megacity",
	},
	{
		"id": "race_deepforge_gold_dwarf",
		"name_en": "Deepforge Geothermal Gold Dwarf",
		"name_zh": "深炉金矮人",
		"label": "深炉金矮人",
		"entry_id": "c2_rc_race_deepforge_gold_dwarf",
		"archetype": "stout",
		"default_polity_id": "commonwealth_copperanvil",
		"homeland_site_id": "capital_copperanvil_ironvein",
		"homeland_capital_id": "capital_copperanvil_ironvein",
	},
	{
		"id": "race_diplomat_half_elf",
		"name_en": "Free Concord Diplomat Half-Elf",
		"name_zh": "使节半精灵",
		"label": "使节半精灵",
		"entry_id": "c2_rc_race_diplomat_half_elf",
		"archetype": "standard",
		"default_polity_id": "kingdom_greyharbor_south",
		"homeland_site_id": "pilot_port_hydro_megacity",
		"homeland_capital_id": "pilot_port_hydro_megacity",
	},
	{
		"id": "race_cinder_tiefling",
		"name_en": "Cinder Crown Flameblood Tiefling",
		"name_zh": "余烬提夫林",
		"label": "余烬提夫林",
		"entry_id": "c2_rc_race_cinder_tiefling",
		"archetype": "standard",
		"default_polity_id": "kingdom_greyharbor_south",
		"homeland_site_id": "pilot_port_hydro_megacity",
		"homeland_capital_id": "pilot_port_hydro_megacity",
	},
	{
		"id": "race_ancient_dragonborn",
		"name_en": "Ancient Bronze and Frost-Silver Dragonborn",
		"name_zh": "古裔龙人",
		"label": "古裔龙人",
		"entry_id": "c2_rc_race_ancient_dragonborn",
		"archetype": "stout",
		"default_polity_id": "marches_ironthorn",
		"homeland_site_id": "capital_ironthorn_frostgate",
		"homeland_capital_id": "capital_ironthorn_frostgate",
	},
	{
		"id": "race_frostspine_goliath",
		"name_en": "Frostspine Peak Goliath",
		"name_zh": "霜脊歌利亚",
		"label": "霜脊歌利亚",
		"entry_id": "c2_rc_race_frostspine_goliath",
		"archetype": "stout",
		"default_polity_id": "marches_ironthorn",
		"homeland_site_id": "town_white_horn",
		"homeland_capital_id": "capital_ironthorn_frostgate",
	},
	{
		"id": "race_astral_bladekin",
		"name_en": "Astral Silver-Blade Kin",
		"name_zh": "星刃眷族",
		"label": "星刃眷族",
		"entry_id": "c2_rc_race_astral_bladekin",
		"archetype": "standard",
		"default_polity_id": "neutral_astral_monastic_order",
		"homeland_site_id": "town_observatory",
		"homeland_capital_id": "capital_ironthorn_frostgate",
	},
	{
		"id": "race_sporelight_myconid_kin",
		"name_en": "Sporelight Under-River Myconid Kin",
		"name_zh": "孢光菌裔",
		"label": "孢光菌裔",
		"entry_id": "c2_rc_race_sporelight_myconid_kin",
		"archetype": "standard",
		"default_polity_id": "neutral_mistfen_apothecary_coven",
		"homeland_site_id": "town_mistfen",
		"homeland_capital_id": "pilot_port_hydro_megacity",
	},
]

const LEGACY_RACE_ALIASES: Dictionary = {
	"char_cinder": "race_morningstar_human",
	"char_artisan": "race_shield_dwarf",
	"char_ranger": "race_rivervale_halfling",
	"human": "race_morningstar_human",
	"dwarf": "race_shield_dwarf",
	"gnome": "race_clockwork_gnome",
	"halfling": "race_rivervale_halfling",
	"half_orc": "race_ironthorn_half_orc",
	"aasimar": "race_dawn_aasimar",
	"elf": "race_wood_elf",
	"drow": "race_underdark_drow",
	"tiefling": "race_cinder_tiefling",
	"dragonborn": "race_ancient_dragonborn",
	"goliath": "race_frostspine_goliath",
}

const CHARACTER_PRESETS: Array[Dictionary] = PLAYABLE_RACES

@export var quicksave_path: String = QUICKSAVE_PATH

@onready var session_frame: SessionFrame = $SessionFrame
@onready var play_controls: PlayControls = $PlayControls
@onready var background_rect: ColorRect = $BackgroundRect
@onready var center_container: ScrollContainer = $CenterContainer
@onready var menu_panel: PanelContainer = $CenterContainer/MenuPanel
@onready var root_layout: VBoxContainer = $CenterContainer/MenuPanel/RootLayout
@onready var title_label: Label = root_layout.get_node("TitleLabel")
@onready var subtitle_label: Label = root_layout.get_node("SubtitleLabel")
@onready var diagnostics_panel: PanelContainer = root_layout.get_node("DiagnosticsPanel")
@onready var diagnostics_label: Label = diagnostics_panel.get_node("DiagnosticsLabel")
@onready var main_actions: VBoxContainer = root_layout.get_node("MainActions")
@onready var new_game_btn: Button = main_actions.get_node("NewGameButton")
@onready var load_game_btn: Button = main_actions.get_node("LoadGameButton")
@onready var race_row: HBoxContainer = main_actions.get_node("RaceSelectRow")
@onready var race_label: Label = race_row.get_node("RaceLabel")
@onready var race_option: OptionButton = race_row.get_node("RaceOption")
@onready var character_btn: Button = main_actions.get_node("CharacterSelectButton")
@onready var world_seed_row: HBoxContainer = main_actions.get_node("WorldSeedRow")
@onready var world_seed_label: Label = world_seed_row.get_node("WorldSeedLabel")
@onready var world_seed_input: LineEdit = world_seed_row.get_node("WorldSeedInput")
@onready var random_seed_btn: Button = world_seed_row.get_node("RandomSeedButton")
@onready var quality_cycle_btn: Button = main_actions.get_node("QualityCycleButton")
@onready var settings_btn: Button = main_actions.get_node("SettingsButton")
@onready var exit_btn: Button = main_actions.get_node("ExitButton")
@onready var settings_panel: VBoxContainer = root_layout.get_node("SettingsPanel")
@onready var settings_header: Label = settings_panel.get_node("SettingsHeader")
@onready var quality_tier_label: Label = settings_panel.get_node("QualityTierRow/QualityTierLabel")
@onready var quality_option: OptionButton = settings_panel.get_node("QualityTierRow/QualityTierOption")
@onready var status_label: Label = root_layout.get_node("StatusLabel")

@onready var _crown_emblem: Control = root_layout.get_node("CrownMarkEmblem")
@onready var _heraldic_divider: Control = root_layout.get_node("HeraldicDivider")
@onready var _title_gap: Control = root_layout.get_node("TitleGap")
@onready var _save_preview: Label = load_game_btn.get_node("SavePreview")
@onready var _load_archive_btn: Button = main_actions.get_node("LoadArchiveButton")
@onready var _multiplayer_blade_btn: Button = main_actions.get_node("MultiplayerBladeButton")
@onready var _multiplayer_availability: Label = _multiplayer_blade_btn.get_node("Availability")
@onready var _world_setup_btn: Button = main_actions.get_node("WorldSetupButton")
@onready var _world_header: Label = main_actions.get_node("WorldHeader")
@onready var _world_actions: HBoxContainer = main_actions.get_node("WorldActions")
@onready var _start_configured_btn: Button = _world_actions.get_node("StartConfiguredButton")
@onready var _world_back_btn: Button = _world_actions.get_node("WorldBackButton")
@onready var _archive_panel: VBoxContainer = root_layout.get_node("ArchivePanel")
@onready var _archive_header: Label = _archive_panel.get_node("ArchiveHeader")
@onready var _archive_details: PanelContainer = _archive_panel.get_node("ArchiveDetails")
@onready var _archive_summary: Label = _archive_details.get_node("ArchiveSummary")
@onready var _archive_load_btn: Button = _archive_panel.get_node("ArchiveActions/ArchiveLoadButton")
@onready var _archive_back_btn: Button = _archive_panel.get_node("ArchiveActions/ArchiveBackButton")
@onready var _settings_back_btn: Button = settings_panel.get_node("SettingsBackButton")
@onready var _edition_plaque: PanelContainer = $EditionPlaque
@onready var _edition_label: Label = $EditionPlaque/EditionLabel

var _key_art_rect: TextureRect
var _left_scrim: Gradient
var _blade_buttons: Array[Button] = []
var _title_actions: Array[Button] = []
var _opened_from: Button
var _page: Page = Page.TITLE
var _ui_scale_hint: float = 1.0
var _selected_quality_tier: String = "High"
var _character_index: int = 0
var _origin_index: int = 0
var _starting_origins: Array[Dictionary] = []
var _origin_row: HBoxContainer
var _origin_label: Label
var _origin_option: OptionButton
var _world_seed: int = DEFAULT_WORLD_SEED
var _input_seq: int = 0
var _diagnostics: Dictionary = {}
var _save_preview_data: Dictionary = {}
var _character_studio: CharacterCustomizer
var _pending_embark: Dictionary = {}


func _ready() -> void:
	play_controls.bind_to_session_frame(session_frame)
	_selected_quality_tier = session_frame.get_quality_tier()
	_mount_backdrop()
	_configure_theme()
	_populate_launch_options()
	_wire_controls()
	_refresh_local_diagnostics_defaults()
	_refresh_save_preview()
	_reflow_layout()
	_focus_for_page.call_deferred()
	if DisplayServer.get_name() != "headless":
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)


func _notification(what: int) -> void:
	if not is_node_ready():
		return
	if what == NOTIFICATION_RESIZED:
		_reflow_layout()
		if is_instance_valid(_character_studio):
			_character_studio.set_viewport_bounds(size)
	elif what == NOTIFICATION_APPLICATION_FOCUS_IN:
		_refresh_save_preview()


func _unhandled_input(event: InputEvent) -> void:
	if is_instance_valid(_character_studio) and _character_studio.visible:
		if event.is_action_pressed("ui_cancel"):
			_character_studio.cancel_changes()
			get_viewport().set_input_as_handled()
		return
	if _page != Page.TITLE and event.is_action_pressed("ui_cancel"):
		_close_page()
		get_viewport().set_input_as_handled()


func set_ui_scale(scale_val: float) -> void:
	_ui_scale_hint = clampf(scale_val, 0.75, 1.75)
	if is_node_ready():
		_reflow_layout()


func get_title_blade_labels() -> PackedStringArray:
	var labels := PackedStringArray()
	for button: Button in _blade_buttons:
		labels.append(button.text)
	return labels


func set_new_game_drawer_open(is_open: bool) -> void:
	if is_open:
		_open_page(Page.WORLD, _world_setup_btn)
	elif _page == Page.WORLD:
		_close_page()


func toggle_new_game_drawer() -> bool:
	set_new_game_drawer_open(_page != Page.WORLD)
	return _page == Page.WORLD


func get_freeport_ui_metadata() -> Dictionary:
	var frameless: bool = menu_panel.get_theme_stylebox("panel") is StyleBoxEmpty
	return {
		"theme_id": "freeport_at_sundown_a8125030",
		"key_art_path": FREEPORT_KEY_ART_PATH,
		"key_art_loaded": _key_art_rect.texture != null,
		"crown_emblem_mounted": is_instance_valid(_crown_emblem),
		"frameless_title": frameless,
		"has_border_card": not frameless,
		"menu_blade_count": _blade_buttons.size(),
		"title_menu_blades": Array(get_title_blade_labels()),
		"version_tag": VERSION_TAG,
		"diagnostics_hidden_by_default": not diagnostics_panel.visible,
		"new_game_drawer_open": _page == Page.WORLD,
		"blur_shader_count": 0,
	}


func _mount_backdrop() -> void:
	background_rect.color = PlayerTheme.NIGHT
	_key_art_rect = TextureRect.new()
	_key_art_rect.name = "FreeportKeyArtBackdrop"
	_key_art_rect.mouse_filter = MOUSE_FILTER_IGNORE
	_key_art_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_key_art_rect.texture = _load_key_art_texture()
	add_child(_key_art_rect)
	move_child(_key_art_rect, background_rect.get_index() + 1)

	_left_scrim = Gradient.new()
	_left_scrim.offsets = PackedFloat32Array([0.0, 0.22, 0.40, 0.56])
	_left_scrim.colors = PackedColorArray([
		Color(SCRIM, 0.86), Color(SCRIM, 0.62), Color(SCRIM, 0.21), Color(SCRIM, 0.0),
	])
	_add_backdrop_gradient("EditorialGradientOverlay", _left_scrim, false, _key_art_rect.get_index() + 1)

	var bottom := Gradient.new()
	bottom.offsets = PackedFloat32Array([0.0, 0.73, 1.0])
	bottom.colors = PackedColorArray([Color(SCRIM, 0.0), Color(SCRIM, 0.0), Color(SCRIM, 0.63)])
	_add_backdrop_gradient("BottomHorizonVignette", bottom, true, _key_art_rect.get_index() + 2)


func _load_key_art_texture() -> Texture2D:
	if ResourceLoader.exists(FREEPORT_KEY_ART_PATH):
		var texture := ResourceLoader.load(FREEPORT_KEY_ART_PATH) as Texture2D
		if texture != null:
			return texture
	if FileAccess.file_exists(FREEPORT_KEY_ART_PATH):
		var image := Image.new()
		if image.load_webp_from_buffer(FileAccess.get_file_as_bytes(FREEPORT_KEY_ART_PATH)) == OK:
			return ImageTexture.create_from_image(image)
	return null


func _add_backdrop_gradient(node_name: String, gradient: Gradient, vertical: bool, index: int) -> void:
	var texture := GradientTexture2D.new()
	texture.gradient = gradient
	texture.width = 8 if vertical else 512
	texture.height = 256 if vertical else 8
	texture.fill_to = Vector2(0.0, 1.0) if vertical else Vector2(1.0, 0.0)
	var overlay := TextureRect.new()
	overlay.name = node_name
	overlay.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	overlay.mouse_filter = MOUSE_FILTER_IGNORE
	overlay.texture = texture
	add_child(overlay)
	move_child(overlay, index)
	overlay.set_anchors_and_offsets_preset(PRESET_FULL_RECT)


func _configure_theme() -> void:
	PlayerTheme.apply_to_control(self)
	set_meta("freeport_theme", true)
	menu_panel.add_theme_stylebox_override("panel", StyleBoxEmpty.new())

	# The title strokes, crown and rules each sit on their own transparent layer.
	var title_face := FontVariation.new()
	title_face.base_font = PlayerTheme.get_display_font()
	title_face.variation_embolden = 0.55
	title_face.spacing_glyph = 3
	title_label.add_theme_font_override("font", title_face)
	title_label.add_theme_color_override("font_color", PlayerTheme.OCHRE.lerp(PlayerTheme.SALT, 0.35))
	title_label.add_theme_color_override("font_outline_color", PlayerTheme.BRONZE)
	title_label.add_theme_color_override("font_shadow_color", PlayerTheme.SHADOW_TEXT)
	title_label.add_theme_constant_override("outline_size", 2)
	title_label.add_theme_constant_override("shadow_offset_y", 4)
	title_label.add_theme_constant_override("shadow_outline_size", 4)
	var subtitle_face := PlayerTheme.make_display_variation(1)
	subtitle_label.add_theme_font_override("font", subtitle_face)
	subtitle_label.add_theme_color_override("font_color", PlayerTheme.PAPER)

	_blade_buttons = [load_game_btn, new_game_btn, _load_archive_btn, _multiplayer_blade_btn, settings_btn]
	_title_actions = [load_game_btn, new_game_btn, _load_archive_btn, _multiplayer_blade_btn, _world_setup_btn, settings_btn, exit_btn]
	var bronze_texture := _make_blade_texture(PlayerTheme.BEVEL.lightened(0.08))
	var vermilion_texture := _make_blade_texture(PlayerTheme.RUST)
	for button: Button in _title_actions:
		var is_resume: bool = button == load_game_btn
		var is_primary: bool = button == new_game_btn
		var selected: StyleBoxTexture = _blade_style(bronze_texture, is_resume)
		var action: StyleBoxTexture = _blade_style(vermilion_texture, is_resume)
		var quiet := StyleBoxEmpty.new()
		quiet.content_margin_left = 40.0
		quiet.content_margin_right = 18.0
		quiet.content_margin_bottom = 15.0 if is_resume else 0.0
		button.alignment = HORIZONTAL_ALIGNMENT_LEFT
		button.add_theme_font_override("font", PlayerTheme.get_display_font())
		button.add_theme_color_override("font_color", PlayerTheme.SALT if is_resume else BLADE_TEXT)
		button.add_theme_color_override("font_disabled_color", DIM_TEXT)
		button.add_theme_stylebox_override("normal", selected if is_resume else quiet)
		button.add_theme_stylebox_override("hover", action if is_primary else selected)
		button.add_theme_stylebox_override("pressed", action)
		button.add_theme_stylebox_override("focus", _blade_focus())
		button.add_theme_stylebox_override("disabled", quiet)
		_attach_focus_mark(button, is_resume, selected if is_resume else quiet, action if is_primary else selected)

	_multiplayer_availability.add_theme_color_override("font_color", DIM_TEXT)
	_save_preview.add_theme_color_override("font_color", PlayerTheme.PAPER)
	for header: Label in [_world_header, _archive_header, settings_header]:
		header.add_theme_font_override("font", PlayerTheme.get_display_font())
		header.add_theme_color_override("font_color", PlayerTheme.OCHRE)
	for label: Label in [race_label, world_seed_label, quality_tier_label, _archive_summary]:
		label.add_theme_color_override("font_color", PlayerTheme.PAPER)
	PlayerTheme.style_option_button(race_option, PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	PlayerTheme.style_option_button(quality_option, PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	PlayerTheme.style_line_edit(world_seed_input, PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	PlayerTheme.style_button(random_seed_btn, &"secondary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	PlayerTheme.style_button(_start_configured_btn, &"primary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	PlayerTheme.style_button(_archive_load_btn, &"primary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	for back_btn: Button in [_world_back_btn, _archive_back_btn, _settings_back_btn]:
		PlayerTheme.style_button(back_btn, &"secondary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	_archive_details.add_theme_stylebox_override("panel", _make_plate(float(PlayerTheme.SPACE_LG), float(PlayerTheme.SPACE_MD)))
	_edition_plaque.add_theme_stylebox_override("panel", _make_plate(float(PlayerTheme.SPACE_MD), float(PlayerTheme.SPACE_XS + 1)))
	_edition_label.add_theme_color_override("font_color", PlayerTheme.PAPER)
	status_label.add_theme_color_override("font_color", PlayerTheme.OCHRE)


func _make_blade_texture(fill: Color) -> Texture2D:
	const WIDTH: int = 192
	const HEIGHT: int = 12
	var image := Image.create_empty(WIDTH, HEIGHT, false, Image.FORMAT_RGBA8)
	for x: int in range(WIDTH):
		var fade := 1.0 - smoothstep(0.40, 0.98, float(x) / float(WIDTH - 1))
		for y: int in range(HEIGHT):
			var edge: bool = y == 0 or y == HEIGHT - 1
			var color := BRONZE if edge else fill.darkened(float(y) / float(HEIGHT) * 0.24)
			color.a = fade * (0.85 if edge else 0.83)
			image.set_pixel(x, y, color)
	return ImageTexture.create_from_image(image)


func _blade_style(texture: Texture2D, is_resume: bool) -> StyleBoxTexture:
	var style := StyleBoxTexture.new()
	style.texture = texture
	style.texture_margin_top = 1.0
	style.texture_margin_bottom = 1.0
	style.content_margin_left = 40.0
	style.content_margin_right = 18.0
	style.content_margin_top = 0.0
	style.content_margin_bottom = 15.0 if is_resume else 0.0
	return style


func _blade_focus() -> StyleBoxFlat:
	var style := PlayerTheme.plate(Color.TRANSPARENT, PlayerTheme.OCHRE, Vector2.ZERO, 0, 0)
	style.draw_center = false
	style.border_width_left = 2
	return style


func _make_plate(pad_x: float, pad_y: float) -> StyleBoxFlat:
	return PlayerTheme.plate(PlayerTheme.OBSIDIAN_DEEP, PlayerTheme.BRASS_BORDER, Vector2(pad_x, pad_y), PlayerTheme.RADIUS_MD, 1)


func _attach_focus_mark(button: Button, is_resume: bool, rest: StyleBox, active: StyleBoxTexture) -> void:
	var mark := TitleArt.new()
	mark.name = "FocusMark"
	mark.ornament = TitleArt.Ornament.FOCUS
	mark.set_anchor(SIDE_TOP, 0.5)
	mark.set_anchor(SIDE_BOTTOM, 0.5)
	mark.offset_left = 10.0
	mark.offset_right = 32.0
	mark.offset_top = -17.0 if is_resume else -10.0
	mark.offset_bottom = 3.0 if is_resume else 10.0
	mark.hide()
	button.add_child(mark)
	var sync_mark := func() -> void:
		var focused: bool = not button.disabled and button.has_focus()
		mark.visible = not button.disabled and (focused or button.is_hovered())
		button.add_theme_stylebox_override("normal", active if focused else rest)
	button.focus_entered.connect(sync_mark)
	button.focus_exited.connect(sync_mark)
	button.mouse_entered.connect(sync_mark)
	button.mouse_exited.connect(sync_mark)


func _populate_launch_options() -> void:
	for preset: Dictionary in PLAYABLE_RACES:
		race_option.add_item(str(preset["name_zh"]))
	_starting_origins = StudioSites.get_starting_origins()
	_mount_origin_selector()
	for tier: String in QUALITY_TIERS:
		quality_option.add_item(str(QUALITY_TIER_ZH[tier]))
	_sync_quality_controls(_selected_quality_tier)
	_sync_character_controls()
	_sync_origin_controls()
	world_seed_input.text = str(_world_seed)


func _mount_origin_selector() -> void:
	if _origin_row != null and is_instance_valid(_origin_row):
		return
	_origin_row = HBoxContainer.new()
	_origin_row.name = "OriginSelectRow"
	_origin_row.visible = false
	_origin_row.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
	_origin_label = Label.new()
	_origin_label.name = "OriginLabel"
	_origin_label.text = "启程据点"
	_origin_label.add_theme_color_override("font_color", PlayerTheme.PAPER)
	_origin_row.add_child(_origin_label)
	_origin_option = OptionButton.new()
	_origin_option.name = "OriginOption"
	_origin_option.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	PlayerTheme.style_option_button(_origin_option, PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	for orig: Dictionary in _starting_origins:
		_origin_option.add_item(str(orig.get("name_zh", orig.get("id", ""))))
	_origin_row.add_child(_origin_option)
	main_actions.add_child(_origin_row)
	main_actions.move_child(_origin_row, race_row.get_index() + 1)


func _wire_controls() -> void:
	new_game_btn.pressed.connect(trigger_new_world)
	_start_configured_btn.pressed.connect(trigger_new_world)
	load_game_btn.pressed.connect(trigger_continue_save)
	_archive_load_btn.pressed.connect(trigger_continue_save)
	_load_archive_btn.pressed.connect(_open_page.bind(Page.ARCHIVE, _load_archive_btn))
	_world_setup_btn.pressed.connect(_open_page.bind(Page.WORLD, _world_setup_btn))
	settings_btn.pressed.connect(_open_page.bind(Page.SETTINGS, settings_btn))
	for button: Button in [_world_back_btn, _archive_back_btn, _settings_back_btn]:
		button.pressed.connect(_close_page)
	exit_btn.pressed.connect(trigger_quit)
	race_option.item_selected.connect(select_race_by_index)
	if _origin_option != null:
		_origin_option.item_selected.connect(select_starting_origin_by_index)
	character_btn.pressed.connect(cycle_character_race)
	quality_option.item_selected.connect(_on_quality_option_selected)
	quality_cycle_btn.pressed.connect(cycle_quality_tier)
	world_seed_input.text_changed.connect(_on_world_seed_text_changed)
	random_seed_btn.pressed.connect(_on_random_seed_pressed)


func _open_page(page: Page, opened_from: Button) -> void:
	_page = page
	_opened_from = opened_from
	if page == Page.ARCHIVE:
		_refresh_save_preview()
	_update_page()


func _close_page() -> void:
	_page = Page.TITLE
	_update_page()


func _update_page() -> void:
	var is_title: bool = _page == Page.TITLE
	var is_world: bool = _page == Page.WORLD
	for button: Button in _title_actions:
		button.visible = is_title
	for control: Control in [_world_header, race_row, _origin_row, world_seed_row, _world_actions]:
		if control != null:
			control.visible = is_world
	main_actions.visible = is_title or is_world
	_archive_panel.visible = _page == Page.ARCHIVE
	settings_panel.visible = _page == Page.SETTINGS
	_set_status("")
	center_container.scroll_vertical = 0
	_reflow_layout()
	_focus_for_page.call_deferred()


func _focus_for_page() -> void:
	if not is_inside_tree():
		return
	if is_instance_valid(_character_studio) and _character_studio.visible:
		return
	match _page:
		Page.TITLE:
			if _opened_from != null and not _opened_from.disabled:
				_opened_from.grab_focus()
			elif not load_game_btn.disabled:
				load_game_btn.grab_focus()
			else:
				new_game_btn.grab_focus()
			_opened_from = null
		Page.WORLD:
			race_option.grab_focus()
		Page.ARCHIVE:
			(_archive_back_btn if _archive_load_btn.disabled else _archive_load_btn).grab_focus()
		Page.SETTINGS:
			quality_option.grab_focus()


func _reflow_layout() -> void:
	var viewport_size: Vector2 = size
	if viewport_size.x < 1.0 or viewport_size.y < 1.0:
		return
	var width := viewport_size.x
	var height := viewport_size.y
	var left := clampf(width * 0.055, 16.0, 112.0)
	var top := clampf(height * 0.04, 12.0, 54.0)
	var column_height := height - top * 2.0
	var unit := clampf(minf(width / 1280.0, height / 720.0) * _ui_scale_hint, 0.63, 1.35)
	unit = minf(unit, maxf(0.63, minf(width / 850.0, column_height / 610.0)))
	var column_width := minf(roundf(366.0 * unit), width - left * 2.0)
	center_container.position = Vector2(left, top)
	center_container.size = Vector2(column_width, column_height)

	if _key_art_rect.texture != null:
		var art_size := _key_art_rect.texture.get_size()
		var fitted := art_size * maxf(width / art_size.x, height / art_size.y)
		_key_art_rect.size = fitted
		# Bias the crop toward the spire and water on narrower screens.
		_key_art_rect.position = (viewport_size - fitted) * Vector2(0.74, 0.34)
	var shadow_edge := minf((left + column_width) / width, 0.77)
	_left_scrim.offsets = PackedFloat32Array([0.0, shadow_edge * 0.65, shadow_edge + 0.04, minf(shadow_edge + 0.23, 1.0)])

	var compact: bool = height < 495.0
	root_layout.add_theme_constant_override("separation", roundi(4.0 * unit))
	main_actions.add_theme_constant_override("separation", roundi((6.0 if _page == Page.WORLD else 3.0) * unit))
	_crown_emblem.custom_minimum_size.y = roundf((48.0 if compact else 76.0) * unit)
	_heraldic_divider.custom_minimum_size.y = roundf(15.0 * unit)
	_title_gap.custom_minimum_size.y = roundf((12.0 if compact else 26.0) * unit)
	title_label.add_theme_font_size_override("font_size", mini(roundi((65.0 if compact else 77.0) * unit), maxi(12, floori((column_width - 28.0) / 4.2))))
	subtitle_label.add_theme_font_size_override("font_size", maxi(9, roundi(15.0 * unit)))

	var blade_height := maxf(28.0, roundf(41.0 * unit))
	for button: Button in _title_actions:
		button.custom_minimum_size.y = blade_height
		button.add_theme_font_size_override("font_size", roundi(22.0 * unit))
	load_game_btn.custom_minimum_size.y = blade_height + 16.0
	_save_preview.offset_left = 40.0
	_save_preview.offset_right = -18.0
	_save_preview.offset_top = -22.0
	_save_preview.offset_bottom = -3.0
	_save_preview.add_theme_font_size_override("font_size", maxi(11, roundi(13.0 * unit)))
	_multiplayer_availability.offset_right = -18.0
	_multiplayer_availability.add_theme_font_size_override("font_size", maxi(10, roundi(12.0 * unit)))
	for header: Label in [_world_header, _archive_header, settings_header]:
		header.add_theme_font_size_override("font_size", maxi(16, roundi(22.0 * unit)))
	var control_height := maxf(PlayerTheme.CONTROL_H, blade_height) if not compact else blade_height
	for field: Control in [race_option, _origin_option, world_seed_input, random_seed_btn, quality_option, _start_configured_btn, _world_back_btn, _archive_load_btn, _archive_back_btn, _settings_back_btn]:
		if field != null:
			field.custom_minimum_size.y = control_height
			field.add_theme_font_size_override("font_size", maxi(11, roundi(15.0 * unit)))
	for label: Label in [race_label, _origin_label, world_seed_label, quality_tier_label, status_label, _archive_summary]:
		if label != null:
			label.add_theme_font_size_override("font_size", maxi(11, roundi(15.0 * unit)))

	_edition_plaque.visible = width >= 720.0 and height >= 440.0
	_edition_label.add_theme_font_size_override("font_size", maxi(12, roundi(14.0 * unit)))
	_edition_plaque.size = _edition_plaque.get_combined_minimum_size()
	var edition_margin := roundf(25.0 * unit)
	_edition_plaque.position = viewport_size - _edition_plaque.size - Vector2(edition_margin, edition_margin)


func _refresh_local_diagnostics_defaults() -> void:
	var version: Dictionary = Engine.get_version_info()
	_diagnostics["engine"] = "Godot %d.%d.%d" % [version["major"], version["minor"], version["patch"]]
	_diagnostics["gpu"] = "Headless" if DisplayServer.get_name() == "headless" else RenderingServer.get_video_adapter_name()
	_diagnostics["runtime_loaded"] = ClassDB.class_exists("SeedRuntimeNode")
	_diagnostics["save_loaded"] = ClassDB.class_exists("SeedSaveNode")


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

func set_diagnostics(diag: Dictionary) -> void:
	_diagnostics.merge(diag, true)
	_render_diagnostics()


func get_diagnostics_text() -> String:
	if not _diagnostics.has("catalog_count"):
		var catalog: Dictionary = _probe_catalog_count()
		_diagnostics["catalog_count"] = int(catalog["count"])
		_diagnostics["catalog_source"] = str(catalog["source"])
	_render_diagnostics()
	return diagnostics_label.text


func _render_diagnostics() -> void:
	var runtime_text := "SeedRuntimeNode 已加载" if bool(_diagnostics.get("runtime_loaded", false)) else "GDScript 离线回退"
	var save_text := "SeedSaveNode 已加载" if bool(_diagnostics.get("save_loaded", false)) else "本地文件存档"
	var catalog_count: int = int(_diagnostics.get("catalog_count", 0))
	var save_status: String = str(_diagnostics.get("quicksave_summary", _save_preview_data.get("summary", "未发现快速存档")))
	diagnostics_label.text = "引擎 %s  GPU %s\n仿真内核 %s  存档内核 %s\n资产目录 %d 件  快速存档 %s" % [
		_diagnostics.get("engine", "Godot"), _diagnostics.get("gpu", ""), runtime_text, save_text,
		catalog_count, save_status,
	]


func _probe_quicksave() -> Dictionary:
	if not FileAccess.file_exists(quicksave_path):
		return {"exists": false, "reason": "no_quicksave", "summary": "暂无存档"}
	var parser := JSON.new()
	if parser.parse(FileAccess.get_file_as_string(quicksave_path)) != OK or not (parser.data is Dictionary):
		return {"exists": false, "reason": "corrupt_quicksave", "summary": "存档无法读取"}
	var save: Dictionary = parser.data
	var tick := _save_integer(save.get("sim_tick"), -1)
	var seed := _save_integer(save.get("world_seed"), 0)
	var player: Variant = save.get("player")
	if tick < 0 or not (player is Dictionary) or (save.has("world_seed") and seed <= 0):
		return {"exists": false, "reason": "corrupt_quicksave", "summary": "存档无法读取"}
	var district := _save_string((player as Dictionary).get("district_label"))
	var tick_summary := "第 %d 刻" % tick
	var summary := "  /  ".join([district, tick_summary]) if not district.is_empty() else tick_summary
	var race_id := _save_string(save.get("selected_character_id"))
	var race_index := _find_race_index(race_id)
	var race_name := str(PLAYABLE_RACES[race_index]["name_zh"]) if race_index >= 0 else ""
	return {
		"exists": true,
		"summary": summary,
		"world_seed": seed,
		"world_seed_id": _save_string(save.get("world_seed_id")),
		"race_id": race_id,
		"race_name": race_name,
		"content_digest": _save_string(save.get("payload_sha256")),
		"saved_at_unix": _save_integer(save.get("saved_at_unix"), 0),
	}


func _save_integer(value: Variant, fallback: int) -> int:
	if value is int:
		return value
	if value is float and is_finite(value) and value == floorf(value) and absf(value) < 9223372036854775808.0:
		return int(value)
	return fallback


func _save_string(value: Variant) -> String:
	return value.strip_edges().replace("\n", " ").replace("\r", " ") if value is String else ""


func _refresh_save_preview() -> void:
	_save_preview_data = _probe_quicksave()
	var available: bool = _save_preview_data["exists"]
	load_game_btn.disabled = not available
	load_game_btn.focus_mode = FOCUS_ALL if available else FOCUS_NONE
	_archive_load_btn.disabled = not available
	_archive_load_btn.visible = available
	_save_preview.text = str(_save_preview_data["summary"])
	if available:
		_save_preview.add_theme_color_override("font_color", PlayerTheme.PAPER)
		_archive_summary.text = _format_archive_summary(_save_preview_data)
	else:
		_save_preview.add_theme_color_override("font_color", DIM_TEXT)
		_archive_summary.text = (
			"快速存档无法读取" if _save_preview_data["reason"] == "corrupt_quicksave"
			else "暂无快速存档"
		)
	_render_diagnostics()


func _format_archive_summary(save: Dictionary) -> String:
	var lines := PackedStringArray(["快速存档", str(save["summary"])])
	if not str(save["race_name"]).is_empty():
		lines.append(str(save["race_name"]))
	var seed: int = save["world_seed"]
	if seed > 0:
		lines.append("世界种子 %d" % seed)
	var timestamp: int = save["saved_at_unix"]
	# Ignore dates outside the calendar range accepted by the UI.
	if timestamp > 0 and timestamp < 253402300800:
		var local_offset := int(Time.get_time_zone_from_system().get("bias", 0)) * 60
		var stamp := Time.get_datetime_string_from_unix_time(timestamp + local_offset, true).left(16)
		lines.append("保存于 %s" % stamp)
	return "\n".join(lines)


func set_quality_tier(tier: String) -> String:
	var normalized: String = tier.strip_edges().capitalize()
	if normalized == "Med":
		normalized = "Medium"
	if not normalized in QUALITY_TIERS:
		normalized = "High"
	_selected_quality_tier = normalized
	if session_frame != null:
		session_frame.set_quality_tier(normalized)
	_sync_quality_controls(normalized)
	return normalized


func cycle_quality_tier() -> String:
	var index := QUALITY_TIERS.find(_selected_quality_tier)
	var next_index := (index + 1) % QUALITY_TIERS.size()
	_on_quality_option_selected(next_index)
	return _selected_quality_tier


func get_selected_quality_tier() -> String:
	return _selected_quality_tier


func _sync_quality_controls(tier: String) -> void:
	if quality_option != null:
		quality_option.select(QUALITY_TIERS.find(tier))
	if quality_cycle_btn != null:
		quality_cycle_btn.text = "画质档位: %s" % str(QUALITY_TIER_ZH[tier])


func _on_quality_option_selected(index: int) -> void:
	if index >= 0 and index < QUALITY_TIERS.size():
		var tier := set_quality_tier(QUALITY_TIERS[index])
		quality_tier_changed.emit(tier)


func get_playable_races() -> Array[Dictionary]:
	return PLAYABLE_RACES.duplicate(true)


func get_selected_race() -> Dictionary:
	return PLAYABLE_RACES[_character_index].duplicate(true)


func select_race_by_index(index: int) -> Dictionary:
	_character_index = posmod(index, PLAYABLE_RACES.size())
	_sync_character_controls()
	var race := get_selected_race()
	character_race_changed.emit(str(race["id"]), race)
	return race


func select_race_by_id(race_id: String) -> Dictionary:
	var index := _find_race_index(race_id)
	return select_race_by_index(index) if index >= 0 else get_selected_race()


func _find_race_index(race_id: String) -> int:
	var target := race_id.strip_edges().to_lower()
	if LEGACY_RACE_ALIASES.has(target):
		target = str(LEGACY_RACE_ALIASES[target]).to_lower()
	for index: int in range(PLAYABLE_RACES.size()):
		var race: Dictionary = PLAYABLE_RACES[index]
		for key: String in ["id", "entry_id", "name_en", "name_zh"]:
			if str(race.get(key, "")).to_lower() == target:
				return index
	return -1


func _sync_character_controls() -> void:
	if race_option != null:
		race_option.select(_character_index)
	if character_btn != null:
		character_btn.text = "初始种族: %s" % str(PLAYABLE_RACES[_character_index]["name_zh"])


func cycle_character_race() -> Dictionary:
	return select_race_by_index(_character_index + 1)


func get_starting_origins() -> Array[Dictionary]:
	if _starting_origins.is_empty():
		_starting_origins = StudioSites.get_starting_origins()
	return _starting_origins.duplicate(true)


func get_selected_starting_origin() -> Dictionary:
	var origins: Array[Dictionary] = get_starting_origins()
	if origins.is_empty():
		return {"id": "greyharbor_hydro_mill", "use_homeland_spawn": false}
	return origins[posmod(_origin_index, origins.size())].duplicate(true)


func select_starting_origin_by_index(index: int) -> Dictionary:
	var origins: Array[Dictionary] = get_starting_origins()
	if origins.is_empty():
		return {}
	_origin_index = posmod(index, origins.size())
	_sync_origin_controls()
	var selected: Dictionary = get_selected_starting_origin()
	starting_origin_changed.emit(str(selected.get("id", "greyharbor_hydro_mill")), selected)
	return selected


func select_starting_origin(origin_id: String) -> Dictionary:
	var target: String = origin_id.strip_edges().to_lower()
	var origins: Array[Dictionary] = get_starting_origins()
	for idx: int in range(origins.size()):
		var orig: Dictionary = origins[idx]
		if str(orig.get("id", "")).to_lower() == target or str(orig.get("site_id", "")).to_lower() == target:
			return select_starting_origin_by_index(idx)
	return get_selected_starting_origin()


func resolve_homeland_for_race(race_id: String) -> Dictionary:
	return StudioSites.resolve_race_homeland(race_id)


func _sync_origin_controls() -> void:
	if _origin_option != null and _origin_option.item_count > 0:
		_origin_option.select(posmod(_origin_index, _origin_option.item_count))


func get_world_seed() -> int:
	if world_seed_input != null:
		_world_seed = _parse_seed_text(world_seed_input.text)
	return _world_seed


func set_world_seed(seed_value: Variant) -> int:
	_world_seed = _parse_seed_text(str(seed_value))
	if world_seed_input != null:
		world_seed_input.text = str(_world_seed)
	world_seed_changed.emit(_world_seed)
	return _world_seed


func _parse_seed_text(raw: String) -> int:
	var cleaned := raw.strip_edges()
	if cleaned.is_empty():
		return DEFAULT_WORLD_SEED
	if cleaned.is_valid_int():
		var number := cleaned.to_int()
		if number > 0:
			return number
		if number <= -9223372036854775807:
			return 9223372036854775807
		return absi(number) + 1
	return maxi(1, absi(cleaned.hash()))


func _on_world_seed_text_changed(new_text: String) -> void:
	_world_seed = _parse_seed_text(new_text)
	world_seed_changed.emit(_world_seed)


func _on_random_seed_pressed() -> void:
	set_world_seed(randi_range(10000000, 99999999))


func _set_status(message: String) -> void:
	status_label.text = message
	status_label.visible = not message.is_empty()


func _build_launch_options(load_save: bool) -> Dictionary:
	var preset := get_selected_race()
	var seed := get_world_seed()
	var saved_world_id := ""
	var saved_race_id := ""
	var known_race := true
	if load_save:
		var saved_seed: int = _save_preview_data["world_seed"]
		if saved_seed > 0:
			seed = saved_seed
		saved_world_id = str(_save_preview_data["world_seed_id"])
		saved_race_id = str(_save_preview_data["race_id"])
		var index := _find_race_index(saved_race_id)
		if index >= 0:
			preset = PLAYABLE_RACES[index]
			saved_race_id = str(preset["id"])
		elif not saved_race_id.is_empty():
			known_race = false
	var race_id: String = saved_race_id if not saved_race_id.is_empty() else str(preset["id"])
	var origin_sel: Dictionary = get_selected_starting_origin()
	var origin_id: String = str(origin_sel.get("id", "greyharbor_hydro_mill"))
	var use_homeland: bool = (not load_save) and bool(origin_sel.get("use_homeland_spawn", false))
	var resolved_spawn: Dictionary = StudioSites.resolve_origin_spawn(
		str(preset.get("entry_id", race_id)) if known_race else race_id,
		origin_id,
		use_homeland
	)
	return {
		"world_seed": seed,
		"world_seed_id": saved_world_id if not saved_world_id.is_empty() else "cinder_crown_%d" % seed,
		"selected_character_id": race_id,
		"character_race_id": race_id,
		"character_entry_id": str(preset["entry_id"]) if known_race else "",
		"character_label": str(preset["label"]) if known_race else "",
		"starting_origin_id": str(resolved_spawn.get("origin_id", "greyharbor_hydro_mill")),
		"use_homeland_spawn": bool(resolved_spawn.get("use_homeland_spawn", false)),
		"homeland_site_id": str(resolved_spawn.get("site_id", StudioSites.DEFAULT_START_SITE_ID)),
		"homeland_capital_id": str(resolved_spawn.get("homeland_capital_id", StudioSites.DEFAULT_START_SITE_ID)),
		"spawn_district_id": str(resolved_spawn.get("district_id", StudioSites.DEFAULT_START_DISTRICT_ID)),
		"spawn_pos": resolved_spawn.get("spawn_pos", StudioSites.DEFAULT_HYDRO_MILL_SPAWN),
		"quality_tier": _selected_quality_tier,
		"load_save": load_save,
		"save_path": quicksave_path,
		"progressive_boot": true,
		"multiplayer_enabled": false,
		"local_model_enabled": false,
		"experimental_enabled": false,
	}


func trigger_new_world() -> Dictionary:
	if not _pending_embark.is_empty():
		return {"ok": false, "reason": "launch_pending"}
	if not is_instance_valid(_character_studio):
		_character_studio = CHARACTER_STUDIO_SCENE.instantiate() as CharacterCustomizer
		_character_studio.hide()
		add_child(_character_studio)
		_character_studio.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
		_character_studio.closed.connect(_on_new_game_studio_closed)
	elif _character_studio.visible:
		return {"ok": false, "reason": "studio_already_open"}
	var draft := AppearanceDraftController.new()
	var initial_recipe: Dictionary = draft.build_default_recipe_for_race(str(get_selected_race()["entry_id"]))
	_character_studio.set_viewport_bounds(size)
	var result: Dictionary = _character_studio.open_customizer(
		null, "player_hero", null, initial_recipe, "creation", _commit_studio_embark
	)
	if bool(result.get("ok", false)):
		center_container.hide()
		_edition_plaque.hide()
	elif _character_studio.visible:
		_character_studio.close_customizer(true)
	return result


func get_new_game_studio() -> CharacterCustomizer:
	return _character_studio


func _commit_studio_embark(draft: AppearanceDraftController, _cmd_id: String) -> Dictionary:
	var receipt: Dictionary = StudioFlow.prepare_embark(draft)
	if not bool(receipt.get("ok", false)):
		return receipt
	var recipe: Dictionary = receipt["recipe"]
	var options: Dictionary = _build_launch_options(false)
	var race_id: String = str(recipe["raceId"])
	var index: int = _find_race_index(race_id)
	options["selected_character_id"] = str(PLAYABLE_RACES[index]["id"]) if index >= 0 else race_id
	options["character_race_id"] = options["selected_character_id"]
	options["character_entry_id"] = race_id
	options["character_label"] = str(AppearanceDraftController.RACE_LABELS_ZH.get(race_id, race_id))
	var origin_sel: Dictionary = get_selected_starting_origin()
	var prefer_homeland: bool = bool(origin_sel.get("use_homeland_spawn", false))
	var chosen_origin_id: String = str(origin_sel.get("id", "greyharbor_hydro_mill")) if prefer_homeland else str(recipe.get("originId", "harbor"))
	var resolved_spawn: Dictionary = StudioSites.resolve_origin_spawn(race_id, chosen_origin_id, prefer_homeland)
	options["starting_origin_id"] = str(resolved_spawn.get("origin_id", chosen_origin_id))
	options["use_homeland_spawn"] = bool(resolved_spawn.get("use_homeland_spawn", false))
	options["homeland_site_id"] = str(resolved_spawn.get("site_id", StudioSites.DEFAULT_START_SITE_ID))
	options["homeland_capital_id"] = str(resolved_spawn.get("homeland_capital_id", StudioSites.DEFAULT_START_SITE_ID))
	options["spawn_district_id"] = str(resolved_spawn.get("district_id", StudioSites.DEFAULT_START_DISTRICT_ID))
	options["spawn_pos"] = resolved_spawn.get("spawn_pos", StudioSites.DEFAULT_HYDRO_MILL_SPAWN)
	options["appearance_recipe"] = recipe
	options["studio_embark"] = true
	var transition: Dictionary = _commit_session_transition("NewGame", options)
	if not bool(transition.get("ok", false)):
		return transition
	_pending_embark = options
	return receipt


func _on_new_game_studio_closed(committed: bool) -> void:
	center_container.show()
	_edition_plaque.show()
	if committed and not _pending_embark.is_empty():
		_set_status("正在开启新世界…")
		_emit_studio_embark.call_deferred()
	else:
		_pending_embark.clear()
		var back_to: Button = _start_configured_btn if _page == Page.WORLD else new_game_btn
		back_to.grab_focus.call_deferred()


func _emit_studio_embark() -> void:
	var options: Dictionary = _pending_embark
	_pending_embark = {}
	new_world_requested.emit(options)


func trigger_continue_save() -> Dictionary:
	if (is_instance_valid(_character_studio) and _character_studio.visible) or not _pending_embark.is_empty():
		return {"ok": false, "reason": "studio_active"}
	_refresh_save_preview()
	if not bool(_save_preview_data["exists"]):
		_set_status(str(_save_preview_data["summary"]))
		return {"ok": false, "reason": _save_preview_data["reason"]}
	var options := _build_launch_options(true)
	var transition := _commit_session_transition("LoadGame", options)
	if not bool(transition.get("ok", false)):
		_set_status("当前无法载入存档。")
		return transition
	_set_status("正在载入存档…")
	continue_save_requested.emit(options)
	return {"ok": true, "mode": "LoadGame", "options": options}


func trigger_quit() -> void:
	if quit_requested.get_connections().size() > 0:
		quit_requested.emit()
	elif is_inside_tree():
		get_tree().quit(0)


func _commit_session_transition(target_mode: String, options: Dictionary) -> Dictionary:
	_input_seq = maxi(_input_seq, session_frame.last_input_seq) + 1
	var save_header: Dictionary = {}
	if target_mode == "LoadGame":
		var digest := str(_save_preview_data["content_digest"])
		if digest.is_empty():
			digest = FileAccess.get_sha256(quicksave_path)
		save_header = {
			"save_id": "quicksave",
			"world_id": options["world_seed_id"],
			"content_digest": digest,
			"schema_version": SessionFrame.SUPPORTED_SAVE_SCHEMA_VERSION,
			"epoch": maxi(1, session_frame.epoch),
			"character_id": options["selected_character_id"],
			"required_capabilities": [],
		}
	var ready: Dictionary = session_frame.prepare_launch(target_mode, options, save_header, [], _input_seq)
	if not bool(ready.get("ok", false)):
		return ready
	var candidate: Dictionary = ready["candidate"]
	var binding: Dictionary = session_frame.bind(candidate, "desktop_world")
	if not bool(binding.get("ok", false)):
		return binding
	return session_frame.finish(int(candidate["frame_id"]), int(candidate["epoch"]))

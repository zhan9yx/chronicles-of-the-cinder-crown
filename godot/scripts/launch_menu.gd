class_name LaunchMenu
extends Control

## Official interactive desktop LaunchMenu controller (Track A4 + Track B3).
## Preserves 100% compatibility with wp_301a.gd (SessionFrame, PlayControls,
## default-off feature toggles, 4 RTX 30 quality tiers) while providing:
## - 6-Race Playable Character Selector (Morningstar Human, Shield Dwarf,
##   Clockwork Gnome, Rivervale Halfling, Ironthorn Half-Orc, Dawn Aasimar)
## - Editable World Seed input (default 20261221) passed straight to
##   SeedRuntimeNode.open_world() and SeedTerrainStreamer
## - Live desktop diagnostics and clickable New World / Continue Save /
##   Quality Tier / Quit flows into SeedWorldMain.

signal new_world_requested(options: Dictionary)
signal continue_save_requested(options: Dictionary)
signal quality_tier_changed(tier: String)
signal character_race_changed(race_id: String, race_info: Dictionary)
signal world_seed_changed(world_seed: int)
signal quit_requested()

const DEFAULT_WORLD_SEED: int = 20261221
const QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]

const PLAYABLE_RACES: Array[Dictionary] = [
	{
		"id": "race_morningstar_human",
		"name_en": "Morningstar Human",
		"name_zh": "晨星人类",
		"label": "晨星人类 (Morningstar Human)",
		"entry_id": "c2_rc_race_morningstar_human",
		"archetype": "standard",
	},
	{
		"id": "race_shield_dwarf",
		"name_en": "Shield Dwarf",
		"name_zh": "铜砧盾矮人",
		"label": "铜砧盾矮人 (Shield Dwarf)",
		"entry_id": "c2_rc_race_copperanvil_shield_dwarf",
		"archetype": "stout",
	},
	{
		"id": "race_clockwork_gnome",
		"name_en": "Clockwork Gnome",
		"name_zh": "发条岩侏儒",
		"label": "发条岩侏儒 (Clockwork Gnome)",
		"entry_id": "c2_rc_race_clockwork_rock_gnome",
		"archetype": "petite",
	},
	{
		"id": "race_rivervale_halfling",
		"name_en": "Rivervale Halfling",
		"name_zh": "河谷轻足半身人",
		"label": "河谷轻足半身人 (Rivervale Halfling)",
		"entry_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"archetype": "petite",
	},
	{
		"id": "race_ironthorn_half_orc",
		"name_en": "Ironthorn Half-Orc",
		"name_zh": "铁棘半兽人",
		"label": "铁棘半兽人 (Ironthorn Half-Orc)",
		"entry_id": "c2_rc_race_ironthorn_half_orc",
		"archetype": "stout",
	},
	{
		"id": "race_dawn_aasimar",
		"name_en": "Dawn Aasimar",
		"name_zh": "晨曦阿斯莫",
		"label": "晨曦阿斯莫 (Dawn Aasimar)",
		"entry_id": "c2_rc_race_dawn_aasimar",
		"archetype": "standard",
	},
]

# Backward-compatible alias
const CHARACTER_PRESETS: Array[Dictionary] = PLAYABLE_RACES

@onready var session_frame: SessionFrame = get_node_or_null("SessionFrame") as SessionFrame
@onready var play_controls: PlayControls = get_node_or_null("PlayControls") as PlayControls

@onready var menu_panel: PanelContainer = get_node_or_null("CenterContainer/MenuPanel") as PanelContainer
@onready var title_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/TitleLabel") as Label
@onready var subtitle_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SubtitleLabel") as Label
@onready var diagnostics_panel: PanelContainer = get_node_or_null("CenterContainer/MenuPanel/RootLayout/DiagnosticsPanel") as PanelContainer
@onready var diagnostics_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/DiagnosticsPanel/DiagnosticsLabel") as Label

@onready var new_game_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/NewGameButton") as Button
@onready var load_game_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/LoadGameButton") as Button
@onready var race_option: OptionButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/RaceSelectRow/RaceOption") as OptionButton
@onready var character_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/CharacterSelectButton") as Button
@onready var world_seed_input: LineEdit = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/WorldSeedRow/WorldSeedInput") as LineEdit
@onready var random_seed_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/WorldSeedRow/RandomSeedButton") as Button
@onready var quality_cycle_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/QualityCycleButton") as Button
@onready var settings_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/SettingsButton") as Button
@onready var exit_btn: Button = get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/ExitButton") as Button

@onready var settings_panel: VBoxContainer = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel") as VBoxContainer
@onready var quality_option: OptionButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/QualityTierRow/QualityTierOption") as OptionButton
@onready var multiplayer_toggle: CheckButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/MultiplayerToggle") as CheckButton
@onready var local_model_toggle: CheckButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/LocalModelToggle") as CheckButton
@onready var experimental_toggle: CheckButton = get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/ExperimentalToggle") as CheckButton
@onready var status_label: Label = get_node_or_null("CenterContainer/MenuPanel/RootLayout/StatusLabel") as Label

var _selected_quality_tier: String = "High"
var _character_index: int = 0
var _world_seed: int = DEFAULT_WORLD_SEED
var _input_seq: int = 0
var _diagnostics: Dictionary = {}
var _has_quicksave: bool = false
var _quicksave_summary: String = ""


func _ready() -> void:
	if session_frame != null and play_controls != null:
		play_controls.bind_to_session_frame(session_frame)
		_selected_quality_tier = session_frame.get_quality_tier()

	_apply_visual_theme()
	_populate_race_options()
	_wire_controls()
	_sync_quality_controls(_selected_quality_tier)
	_sync_character_controls()
	_sync_seed_input()
	_refresh_local_diagnostics_defaults()
	_render_diagnostics()

	if not (OS.has_feature("headless") or DisplayServer.get_name() == "headless"):
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)


func _exit_tree() -> void:
	_disconnect_controls()


func _populate_race_options() -> void:
	if race_option == null:
		return
	if race_option.item_count != PLAYABLE_RACES.size():
		race_option.clear()
		for i: int in range(PLAYABLE_RACES.size()):
			race_option.add_item(str(PLAYABLE_RACES[i]["label"]), i)


func _wire_controls() -> void:
	if new_game_btn != null and not new_game_btn.pressed.is_connected(_on_new_game_pressed):
		new_game_btn.pressed.connect(_on_new_game_pressed)
	if load_game_btn != null and not load_game_btn.pressed.is_connected(_on_load_game_pressed):
		load_game_btn.pressed.connect(_on_load_game_pressed)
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


func _apply_visual_theme() -> void:
	if menu_panel != null:
		var panel_style := StyleBoxFlat.new()
		panel_style.bg_color = Color(0.08, 0.09, 0.11, 0.94)
		panel_style.border_color = Color(0.70, 0.54, 0.30, 0.92)
		panel_style.border_width_left = 2
		panel_style.border_width_top = 2
		panel_style.border_width_right = 2
		panel_style.border_width_bottom = 2
		panel_style.corner_radius_top_left = 8
		panel_style.corner_radius_top_right = 8
		panel_style.corner_radius_bottom_left = 8
		panel_style.corner_radius_bottom_right = 8
		panel_style.content_margin_left = 24.0
		panel_style.content_margin_right = 24.0
		panel_style.content_margin_top = 20.0
		panel_style.content_margin_bottom = 20.0
		menu_panel.add_theme_stylebox_override("panel", panel_style)

	if diagnostics_panel != null:
		var diag_style := StyleBoxFlat.new()
		diag_style.bg_color = Color(0.05, 0.06, 0.08, 0.90)
		diag_style.border_color = Color(0.34, 0.38, 0.44, 0.80)
		diag_style.border_width_left = 1
		diag_style.border_width_top = 1
		diag_style.border_width_right = 1
		diag_style.border_width_bottom = 1
		diag_style.corner_radius_top_left = 4
		diag_style.corner_radius_top_right = 4
		diag_style.corner_radius_bottom_left = 4
		diag_style.corner_radius_bottom_right = 4
		diag_style.content_margin_left = 12.0
		diag_style.content_margin_right = 12.0
		diag_style.content_margin_top = 8.0
		diag_style.content_margin_bottom = 8.0
		diagnostics_panel.add_theme_stylebox_override("panel", diag_style)

	if title_label != null:
		title_label.add_theme_font_size_override("font_size", 24)
		title_label.add_theme_color_override("font_color", Color(0.96, 0.84, 0.56, 1.0))
	if subtitle_label != null:
		subtitle_label.add_theme_font_size_override("font_size", 13)
		subtitle_label.add_theme_color_override("font_color", Color(0.76, 0.80, 0.86, 1.0))
	if diagnostics_label != null:
		diagnostics_label.add_theme_font_size_override("font_size", 12)
		diagnostics_label.add_theme_color_override("font_color", Color(0.74, 0.88, 0.92, 1.0))
	if status_label != null:
		status_label.add_theme_font_size_override("font_size", 13)
		status_label.add_theme_color_override("font_color", Color(0.92, 0.86, 0.72, 1.0))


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
		return {"exists": false, "summary": "未发现 F5 快速存档"}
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
		"summary": "已就绪 (Tick %d | 区域: %s)" % [tick_val, dist_label],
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
	var rt_text: String = "SeedRuntimeNode 已加载" if rt_ok else "GDScript 离线回退 (未编译 libseed_gdext)"
	var save_text: String = "SeedSaveNode 已加载" if save_ok else "本地 JSON+SHA256 存档"
	var cat_count: int = int(_diagnostics.get("catalog_count", 0))
	var cat_src: String = str(_diagnostics.get("catalog_source", "fallback"))

	if diagnostics_label != null:
		diagnostics_label.text = (
			"引擎: %s | GPU: %s\n" % [engine_str, gpu_str] +
			"仿真内核: %s | 存档内核: %s\n" % [rt_text, save_text] +
			"资产目录: %d 件 (%s) | 快速存档: %s" % [cat_count, cat_src, _quicksave_summary]
		)

	if load_game_btn != null:
		load_game_btn.text = "继续存档 (Continue Save)" if _has_quicksave else "继续存档 (暂无存档)"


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
	_set_status("画质档位已切换为: %s (RTX 30 视觉预算, 仿真确定性不变)" % next_tier)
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
	_set_status("已选择出征种族: %s" % str(race["label"]))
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
		quality_cycle_btn.text = "画质档位循环: %s (RTX 30)" % tier


func _sync_character_controls() -> void:
	var idx: int = _character_index % PLAYABLE_RACES.size()
	var preset: Dictionary = PLAYABLE_RACES[idx]
	if race_option != null and race_option.selected != idx:
		race_option.select(idx)
	if character_btn != null:
		character_btn.text = "切换角色种族: %s" % str(preset["label"])


func _sync_seed_input() -> void:
	if world_seed_input != null:
		world_seed_input.text = str(_world_seed)


func _set_status(msg: String) -> void:
	if status_label != null:
		status_label.text = msg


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
	_set_status("正在启动新世界 (种子 %d | %s)..." % [int(opts["world_seed"]), str(opts["character_label"])])
	new_world_requested.emit(opts)
	return {"ok": true, "mode": "NewGame", "options": opts}


func trigger_continue_save() -> Dictionary:
	var save_info: Dictionary = _probe_quicksave()
	_has_quicksave = bool(save_info.get("exists", false))
	_quicksave_summary = str(save_info.get("summary", "未发现快速存档"))
	_render_diagnostics()

	if not _has_quicksave:
		_set_status("未找到快速存档 (user://saves/quicksave.json), 请先开始新世界并按 F5 保存。")
		return {"ok": false, "reason": "no_quicksave"}

	var opts: Dictionary = _build_launch_options(true)
	_commit_session_transition("LoadGame", opts)
	_set_status("正在载入快速存档并恢复仿真快照...")
	continue_save_requested.emit(opts)
	return {"ok": true, "mode": "LoadGame", "options": opts}


func trigger_quit() -> void:
	_set_status("正在安全关闭桌面客户端...")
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
	trigger_new_world()


func _on_load_game_pressed() -> void:
	trigger_continue_save()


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
	if settings_panel != null:
		settings_panel.visible = not settings_panel.visible
		_set_status("高级设置已%s" % ("展开" if settings_panel.visible else "折叠"))


func _on_exit_pressed() -> void:
	trigger_quit()


func _on_quality_option_selected(index: int) -> void:
	if index < 0 or index >= QUALITY_TIERS.size():
		return
	var tier: String = QUALITY_TIERS[index]
	set_quality_tier(tier)
	quality_tier_changed.emit(tier)
	_set_status("画质档位已设为: %s" % tier)


func _on_multiplayer_toggled(pressed: bool) -> void:
	if pressed and multiplayer_toggle != null:
		multiplayer_toggle.set_pressed_no_signal(false)
		_set_status("单人桌面版: 联机入口暂未开放 (multiplayer_tbd)")


func _on_local_model_toggled(pressed: bool) -> void:
	_set_status("本地模型推理开关: %s (未检测到本地权重时自动使用规则回退)" % ("已开启" if pressed else "默认关闭"))


func _on_experimental_toggled(pressed: bool) -> void:
	_set_status("实验特性开关: %s" % ("已开启" if pressed else "默认关闭"))

class_name HudController
extends CanvasLayer

## Unified field HUD controller routed through FreeportPlayerTheme.
## Clean diegetic vitals, separated time/weather/mode indicators, compact
## keycap affordances, and EncounterHud bridge (Blueprint §3.4 310B).

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")

const MAX_LOG_LINES: int = 6

var _root_control: Control = null
var _clock_label: Label = null
var _weather_label: Label = null
var _mode_badge_label: Label = null
var _hp_bar: ProgressBar = null
var _hp_value_label: Label = null
var _stamina_bar: ProgressBar = null
var _stamina_value_label: Label = null

var _quest_title_label: Label = null
var _quest_body_label: Label = null

var _interact_panel: PanelContainer = null
var _interact_label: Label = null
var _skill_slot_panels: Array[PanelContainer] = []
var _skill_slot_names: Array[Label] = []
var _skill_slot_states: Array[Label] = []
var _skill_slot_keys: Array[Label] = []
var _skill_flash_timers: Array[float] = [0.0, 0.0, 0.0]

var _log_panel: PanelContainer = null
var _log_label: Label = null
var _engine_status_label: Label = null
var _log_entries: Array[String] = []


func _ready() -> void:
	_build_hud_tree()
	update_world_status("第1日 09:00", "晴朗", false)
	update_vitals(100.0, 100.0, 100.0, 100.0)
	update_quest(
		"铁匠淬火石槽水样",
		[
			"与西侧铁匠交谈并接取委托",
			"在玄武岩淬火石槽采集水样",
			"交付铁匠或前往掌柜台结算",
		],
		[false, false, false]
	)
	update_interaction_prompt("", {})
	set_engine_status("")
	push_log("已进入灰帆港营地")


func _process(delta: float) -> void:
	for i: int in range(_skill_flash_timers.size()):
		if _skill_flash_timers[i] > 0.0:
			_skill_flash_timers[i] = maxf(0.0, _skill_flash_timers[i] - delta)
			if _skill_flash_timers[i] <= 0.0 and i < _skill_slot_panels.size():
				_skill_slot_panels[i].add_theme_stylebox_override(&"panel", _make_skill_plate(false))


func _exit_tree() -> void:
	_skill_slot_panels.clear()
	_skill_slot_names.clear()
	_skill_slot_states.clear()
	_skill_slot_keys.clear()
	_log_entries.clear()


func update_world_status(clock_text: String, weather_text: String, is_turn_based: bool) -> void:
	if _clock_label != null:
		_clock_label.text = PlayerTheme.sanitize_copy(clock_text)
	if _weather_label != null:
		_weather_label.text = PlayerTheme.humanize_identifier(PlayerTheme.sanitize_copy(weather_text))
	_update_mode_badge(is_turn_based)


func _update_mode_badge(is_turn_based: bool) -> void:
	if _mode_badge_label == null:
		return
	if is_turn_based:
		_mode_badge_label.text = "回合"
		_mode_badge_label.add_theme_color_override(&"font_color", PlayerTheme.OCHRE)
	else:
		_mode_badge_label.text = "实时"
		_mode_badge_label.add_theme_color_override(&"font_color", PlayerTheme.VERDIGRIS)


func update_vitals(hp: float, max_hp: float, stamina: float, max_stamina: float) -> void:
	var safe_max_hp: float = maxf(1.0, max_hp)
	var safe_max_stamina: float = maxf(1.0, max_stamina)
	if _hp_bar != null:
		_hp_bar.max_value = safe_max_hp
		_hp_bar.value = clampf(hp, 0.0, safe_max_hp)
	if _hp_value_label != null:
		_hp_value_label.text = "%d / %d" % [int(round(hp)), int(round(safe_max_hp))]
	if _stamina_bar != null:
		_stamina_bar.max_value = safe_max_stamina
		_stamina_bar.value = clampf(stamina, 0.0, safe_max_stamina)
	if _stamina_value_label != null:
		_stamina_value_label.text = "%d / %d" % [int(round(stamina)), int(round(safe_max_stamina))]


func update_quest(title: String, objectives: Array[String], completed_flags: Array[bool]) -> void:
	if _quest_title_label != null:
		_quest_title_label.text = PlayerTheme.sanitize_copy(title)
	if _quest_body_label != null:
		var lines: PackedStringArray = PackedStringArray()
		for i: int in range(objectives.size()):
			var done: bool = i < completed_flags.size() and completed_flags[i]
			var prefix: String = "已完成  " if done else ""
			lines.append(prefix + PlayerTheme.sanitize_copy(objectives[i]))
		_quest_body_label.text = "\n".join(lines)


func update_interaction_prompt(label: String, meta: Dictionary) -> void:
	if _interact_panel == null or _interact_label == null:
		return
	var trimmed: String = PlayerTheme.sanitize_copy(label)
	if trimmed.is_empty():
		_interact_panel.visible = false
		return
	var hint: String = PlayerTheme.sanitize_copy(str(meta.get("interactable_hint", "")))
	if hint.begins_with("按 E") or hint.begins_with("按E"):
		hint = ""
	_interact_label.text = trimmed if hint.is_empty() else "%s  %s" % [trimmed, hint]
	_interact_panel.visible = true


func update_skill_bar(skill_states: Array[Dictionary]) -> void:
	var count: int = mini(skill_states.size(), _skill_slot_names.size())
	for i: int in range(count):
		var st: Dictionary = skill_states[i]
		var slot_num: int = int(st.get("slot", i + 1))
		var skill_name: String = PlayerTheme.sanitize_copy(str(st.get("name", "技能")))
		var rem: float = float(st.get("remaining", 0.0))
		if i < _skill_slot_keys.size():
			_skill_slot_keys[i].text = str(slot_num)
		_skill_slot_names[i].text = skill_name
		if rem > 0.05:
			_skill_slot_states[i].text = "%.1fs" % rem
			_skill_slot_states[i].add_theme_color_override(&"font_color", PlayerTheme.MIST)
			_skill_slot_names[i].add_theme_color_override(&"font_color", Color(PlayerTheme.MIST, 0.72))
		else:
			_skill_slot_states[i].text = "就绪"
			_skill_slot_states[i].add_theme_color_override(&"font_color", PlayerTheme.VERDIGRIS)
			_skill_slot_names[i].add_theme_color_override(&"font_color", PlayerTheme.SALT)


func highlight_skill(slot_index: int) -> void:
	var idx: int = slot_index - 1
	if idx < 0 or idx >= _skill_slot_panels.size():
		return
	_skill_flash_timers[idx] = 0.35
	_skill_slot_panels[idx].add_theme_stylebox_override(&"panel", _make_skill_plate(true))


func push_log(message: String) -> void:
	var clean_msg: String = PlayerTheme.sanitize_copy(message)
	if clean_msg.is_empty():
		return
	_log_entries.append(clean_msg)
	while _log_entries.size() > MAX_LOG_LINES:
		_log_entries.remove_at(0)
	if _log_label != null:
		_log_label.text = "\n".join(_log_entries)


func set_engine_status(status_text: String) -> void:
	if _engine_status_label != null:
		_engine_status_label.text = PlayerTheme.sanitize_copy(status_text)
		# Keep engineering status telemetry hidden from default player HUD.
		_engine_status_label.visible = false


func _build_hud_tree() -> void:
	_root_control = Control.new()
	_root_control.name = "HudRoot"
	_root_control.set_anchors_preset(Control.PRESET_FULL_RECT)
	_root_control.mouse_filter = Control.MOUSE_FILTER_IGNORE
	PlayerTheme.apply_to_control(_root_control)
	add_child(_root_control)

	_build_top_left_panel()
	_build_top_right_quest_panel()
	_build_bottom_center_action_bar()
	_build_bottom_left_log_panel()


func _build_top_left_panel() -> void:
	var panel := PanelContainer.new()
	panel.name = "TopLeftStatusPanel"
	panel.offset_left = float(PlayerTheme.SPACE_LG)
	panel.offset_top = float(PlayerTheme.SPACE_LG)
	panel.offset_right = 336.0
	panel.offset_bottom = 148.0
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_theme_stylebox_override(&"panel", PlayerTheme.glass_plate(Vector2(14.0, 12.0), Color.TRANSPARENT, PlayerTheme.RADIUS_MD, true))
	_root_control.add_child(panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(vbox)

	var meta_row := HBoxContainer.new()
	meta_row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	meta_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(meta_row)

	_clock_label = _make_label("第1日 09:00", PlayerTheme.FONT_UI, PlayerTheme.SALT)
	PlayerTheme.configure_single_line_label(_clock_label, true)
	meta_row.add_child(_clock_label)

	_weather_label = _make_label("晴朗", PlayerTheme.FONT_CAPTION, PlayerTheme.MIST)
	_weather_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	PlayerTheme.configure_single_line_label(_weather_label, true)
	meta_row.add_child(_weather_label)

	var mode_row := HBoxContainer.new()
	mode_row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_XS)
	mode_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	meta_row.add_child(mode_row)
	_mode_badge_label = _make_label("实时", PlayerTheme.FONT_CAPTION, PlayerTheme.VERDIGRIS)
	PlayerTheme.configure_single_line_label(_mode_badge_label, false)
	mode_row.add_child(_mode_badge_label)
	mode_row.add_child(PlayerTheme.make_keycap("Tab", true))

	vbox.add_child(PlayerTheme.make_divider())

	var hp_row := HBoxContainer.new()
	hp_row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	hp_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(hp_row)
	var hp_name := _make_label("生命", PlayerTheme.FONT_CAPTION, PlayerTheme.MIST)
	hp_name.custom_minimum_size.x = 34.0
	hp_row.add_child(hp_name)
	_hp_bar = _make_bar(PlayerTheme.HP_FILL, PlayerTheme.HP_BG)
	_hp_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_hp_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	hp_row.add_child(_hp_bar)
	_hp_value_label = _make_label("100 / 100", PlayerTheme.FONT_CAPTION, PlayerTheme.SALT)
	_hp_value_label.custom_minimum_size.x = 64.0
	_hp_value_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	hp_row.add_child(_hp_value_label)

	var sta_row := HBoxContainer.new()
	sta_row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	sta_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(sta_row)
	var sta_name := _make_label("精力", PlayerTheme.FONT_CAPTION, PlayerTheme.MIST)
	sta_name.custom_minimum_size.x = 34.0
	sta_row.add_child(sta_name)
	_stamina_bar = _make_bar(PlayerTheme.STAMINA_FILL, PlayerTheme.TRACK_BG)
	_stamina_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_stamina_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	sta_row.add_child(_stamina_bar)
	_stamina_value_label = _make_label("100 / 100", PlayerTheme.FONT_CAPTION, PlayerTheme.SALT)
	_stamina_value_label.custom_minimum_size.x = 64.0
	_stamina_value_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	sta_row.add_child(_stamina_value_label)


func _build_top_right_quest_panel() -> void:
	var panel := PanelContainer.new()
	panel.name = "TopRightQuestPanel"
	panel.anchor_left = 1.0
	panel.anchor_right = 1.0
	panel.offset_left = -336.0
	panel.offset_top = float(PlayerTheme.SPACE_LG)
	panel.offset_right = -float(PlayerTheme.SPACE_LG)
	panel.offset_bottom = 148.0
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_theme_stylebox_override(&"panel", PlayerTheme.glass_plate(Vector2(14.0, 12.0), PlayerTheme.FLAME, PlayerTheme.RADIUS_MD, true))
	_root_control.add_child(panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(vbox)

	_quest_title_label = PlayerTheme.make_label("铁匠淬火石槽水样", PlayerTheme.FONT_H3, PlayerTheme.OCHRE, true)
	_quest_title_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	PlayerTheme.configure_single_line_label(_quest_title_label, true)
	vbox.add_child(_quest_title_label)

	_quest_body_label = _make_label("", PlayerTheme.FONT_CAPTION, PlayerTheme.PAPER)
	_quest_body_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vbox.add_child(_quest_body_label)


func _build_bottom_center_action_bar() -> void:
	var holder := VBoxContainer.new()
	holder.name = "BottomCenterHolder"
	holder.anchor_left = 0.5
	holder.anchor_right = 0.5
	holder.anchor_top = 1.0
	holder.anchor_bottom = 1.0
	holder.offset_left = -220.0
	holder.offset_top = -124.0
	holder.offset_right = 220.0
	holder.offset_bottom = -float(PlayerTheme.SPACE_LG)
	holder.alignment = BoxContainer.ALIGNMENT_END
	holder.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root_control.add_child(holder)

	_interact_panel = PanelContainer.new()
	_interact_panel.name = "InteractPromptPanel"
	_interact_panel.visible = false
	_interact_panel.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_interact_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_interact_panel.add_theme_stylebox_override(&"panel", PlayerTheme.glass_plate(Vector2(12.0, 6.0), Color.TRANSPARENT, PlayerTheme.RADIUS_MD, true))
	holder.add_child(_interact_panel)

	var interact_row := HBoxContainer.new()
	interact_row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	interact_row.alignment = BoxContainer.ALIGNMENT_CENTER
	interact_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_interact_panel.add_child(interact_row)
	interact_row.add_child(PlayerTheme.make_keycap("E", true))

	_interact_label = _make_label("交互", PlayerTheme.FONT_UI, PlayerTheme.SALT)
	PlayerTheme.configure_single_line_label(_interact_label, true)
	interact_row.add_child(_interact_label)

	var skill_row := HBoxContainer.new()
	skill_row.name = "SkillBarRow"
	skill_row.alignment = BoxContainer.ALIGNMENT_CENTER
	skill_row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	skill_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	holder.add_child(skill_row)

	var default_skills: PackedStringArray = PackedStringArray(["烬焰斩", "灰盾格挡", "余烬疾步"])
	for i: int in range(3):
		var slot_panel := PanelContainer.new()
		slot_panel.name = "SkillSlot_%d" % (i + 1)
		slot_panel.custom_minimum_size = Vector2(132.0, 56.0)
		slot_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_panel.add_theme_stylebox_override(&"panel", _make_skill_plate(false))
		skill_row.add_child(slot_panel)

		var slot_box := VBoxContainer.new()
		slot_box.add_theme_constant_override(&"separation", PlayerTheme.SPACE_XS)
		slot_box.alignment = BoxContainer.ALIGNMENT_CENTER
		slot_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_panel.add_child(slot_box)

		var top_row := HBoxContainer.new()
		top_row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_XS)
		top_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_box.add_child(top_row)

		var keycap := PlayerTheme.make_keycap(str(i + 1), true)
		var key_lbl := keycap.get_child(0) as Label
		top_row.add_child(keycap)

		var name_lbl := _make_label(default_skills[i], PlayerTheme.FONT_UI, PlayerTheme.SALT)
		name_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		PlayerTheme.configure_single_line_label(name_lbl, true)
		top_row.add_child(name_lbl)

		var state_lbl := _make_label("就绪", PlayerTheme.FONT_CAPTION, PlayerTheme.VERDIGRIS)
		state_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		PlayerTheme.configure_single_line_label(state_lbl, true)
		slot_box.add_child(state_lbl)

		_skill_slot_panels.append(slot_panel)
		_skill_slot_names.append(name_lbl)
		_skill_slot_states.append(state_lbl)
		_skill_slot_keys.append(key_lbl)


func _build_bottom_left_log_panel() -> void:
	_log_panel = PanelContainer.new()
	_log_panel.name = "BottomLeftLogPanel"
	_log_panel.anchor_top = 1.0
	_log_panel.anchor_bottom = 1.0
	_log_panel.offset_left = float(PlayerTheme.SPACE_LG)
	_log_panel.offset_top = -148.0
	_log_panel.offset_right = 340.0
	_log_panel.offset_bottom = -float(PlayerTheme.SPACE_LG)
	_log_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_log_panel.add_theme_stylebox_override(&"panel", PlayerTheme.glass_plate(Vector2(12.0, 10.0), Color.TRANSPARENT, PlayerTheme.RADIUS_MD, true))
	_root_control.add_child(_log_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override(&"separation", PlayerTheme.SPACE_XS)
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_log_panel.add_child(vbox)

	_engine_status_label = _make_label("", PlayerTheme.FONT_CAPTION, PlayerTheme.MIST)
	_engine_status_label.visible = false
	vbox.add_child(_engine_status_label)

	_log_label = _make_label("", PlayerTheme.FONT_CAPTION, PlayerTheme.PAPER)
	_log_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_log_label.size_flags_vertical = Control.SIZE_EXPAND_FILL
	vbox.add_child(_log_label)


func _make_label(text_val: String, font_size: int, color_val: Color) -> Label:
	var lbl := PlayerTheme.make_label(text_val, font_size, color_val, false)
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return lbl


func _make_bar(fill_color: Color, bg_color: Color) -> ProgressBar:
	var bar := ProgressBar.new()
	bar.min_value = 0.0
	bar.max_value = 100.0
	bar.value = 100.0
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	PlayerTheme.style_meter_bar(bar, fill_color, bg_color, 10.0, PlayerTheme.RADIUS_SM)
	return bar


func _make_skill_plate(highlighted: bool) -> StyleBoxFlat:
	var bg := PlayerTheme.RUST if highlighted else PlayerTheme.OBSIDIAN_PLATE
	var border := PlayerTheme.OCHRE if highlighted else PlayerTheme.BRASS_HAIRLINE
	return PlayerTheme.plate(bg, border, Vector2(10.0, 6.0), PlayerTheme.RADIUS_MD, 1)


# ============================================================================
# M3 Wave 310 Seat 310B: EncounterHud Bridge & Accessibility Scale
# ============================================================================

var _bound_encounter_hud: Node = null


func bind_encounter_hud(p_encounter_hud: Node) -> void:
	_bound_encounter_hud = p_encounter_hud


func present_encounter(encounter_view: Dictionary, selection: Dictionary) -> Dictionary:
	var player: Dictionary = encounter_view.get("player", {})
	var hp: float = float(player.get("hp", 100.0))
	var max_hp: float = float(player.get("max_hp", 100.0))
	var stamina: float = float(player.get("stamina", 100.0))
	var max_stamina: float = float(player.get("max_stamina", 100.0))
	update_vitals(hp, max_hp, stamina, max_stamina)

	var mode_str: String = str(encounter_view.get("mode", "realtime"))
	_update_mode_badge(mode_str == "turn_based")

	if _bound_encounter_hud != null and _bound_encounter_hud.has_method(&"present"):
		var res: Variant = _bound_encounter_hud.call(&"present", encounter_view, selection)
		if res is Dictionary:
			return res as Dictionary
	return {
		"mode": mode_str,
		"hp": hp,
		"max_hp": max_hp,
		"stamina": stamina,
		"rng_calls": 0,
	}


func apply_accessibility_scale(high_contrast: bool, scale_val: float) -> Dictionary:
	var clamped: float = clampf(scale_val, 1.0, 1.5)
	var font_px: int = int(round(14.0 * clamped))
	var fg: Color = Color.WHITE if high_contrast else PlayerTheme.SALT
	for lbl in [_clock_label, _weather_label, _mode_badge_label, _hp_value_label, _stamina_value_label, _quest_title_label]:
		if lbl != null:
			lbl.add_theme_font_size_override(&"font_size", font_px)
			lbl.add_theme_color_override(&"font_color", fg)
	if _bound_encounter_hud != null and _bound_encounter_hud.has_method(&"set_accessibility_options"):
		_bound_encounter_hud.call(&"set_accessibility_options", high_contrast, clamped)
	return {
		"high_contrast": high_contrast,
		"font_scale": clamped,
		"font_size_px": font_px,
	}

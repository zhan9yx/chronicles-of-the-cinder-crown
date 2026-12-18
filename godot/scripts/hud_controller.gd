class_name HudController
extends CanvasLayer

const MAX_LOG_LINES: int = 6

var _root_control: Control = null
var _clock_weather_label: Label = null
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
var _skill_slot_labels: Array[Label] = []
var _skill_flash_timers: Array[float] = [0.0, 0.0, 0.0]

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
			"交付铁匠或前往掌柜台结算"
		],
		[false, false, false]
	)
	update_interaction_prompt("", {})
	set_engine_status("Rust引擎: 正在探测...")
	push_log("垂直切片场景已就绪。WASD移动, 右键视角, V切视距, Tab切模式, E交互, 1/2/3技能。")


func _process(delta: float) -> void:
	for i in range(_skill_flash_timers.size()):
		if _skill_flash_timers[i] > 0.0:
			_skill_flash_timers[i] = maxf(0.0, _skill_flash_timers[i] - delta)
			if _skill_flash_timers[i] <= 0.0 and i < _skill_slot_panels.size():
				_skill_slot_panels[i].add_theme_stylebox_override("panel", _make_panel_style(Color(0.11, 0.12, 0.14, 0.88), Color(0.56, 0.45, 0.28, 0.9)))


func _exit_tree() -> void:
	_skill_slot_panels.clear()
	_skill_slot_labels.clear()
	_log_entries.clear()


func update_world_status(clock_text: String, weather_text: String, is_turn_based: bool) -> void:
	if _clock_weather_label != null:
		_clock_weather_label.text = "世界时钟: %s | 天气: %s" % [clock_text, weather_text]
	if _mode_badge_label != null:
		if is_turn_based:
			_mode_badge_label.text = "战斗模式: 回合制 [Tab切换]"
			_mode_badge_label.add_theme_color_override("font_color", Color(0.96, 0.78, 0.34, 1.0))
		else:
			_mode_badge_label.text = "战斗模式: 实时制 [Tab切换]"
			_mode_badge_label.add_theme_color_override("font_color", Color(0.58, 0.88, 0.68, 1.0))


func update_vitals(hp: float, max_hp: float, stamina: float, max_stamina: float) -> void:
	var safe_max_hp: float = maxf(1.0, max_hp)
	var safe_max_stamina: float = maxf(1.0, max_stamina)
	if _hp_bar != null:
		_hp_bar.max_value = safe_max_hp
		_hp_bar.value = clampf(hp, 0.0, safe_max_hp)
	if _hp_value_label != null:
		_hp_value_label.text = "生命: %d / %d" % [int(round(hp)), int(round(safe_max_hp))]
	if _stamina_bar != null:
		_stamina_bar.max_value = safe_max_stamina
		_stamina_bar.value = clampf(stamina, 0.0, safe_max_stamina)
	if _stamina_value_label != null:
		_stamina_value_label.text = "精力: %d / %d" % [int(round(stamina)), int(round(safe_max_stamina))]


func update_quest(title: String, objectives: Array[String], completed_flags: Array[bool]) -> void:
	if _quest_title_label != null:
		_quest_title_label.text = "活跃任务: " + title
	if _quest_body_label != null:
		var lines: PackedStringArray = PackedStringArray()
		for i in range(objectives.size()):
			var done: bool = i < completed_flags.size() and completed_flags[i]
			var prefix: String = "[完成] " if done else "[进行] "
			lines.append(prefix + objectives[i])
		_quest_body_label.text = "\n".join(lines)


func update_interaction_prompt(label: String, meta: Dictionary) -> void:
	if _interact_panel == null or _interact_label == null:
		return
	var trimmed: String = label.strip_edges()
	if trimmed.is_empty():
		_interact_panel.visible = false
		return
	var hint: String = str(meta.get("interactable_hint", "按 E 交互"))
	_interact_label.text = "[E] %s - %s" % [trimmed, hint]
	_interact_panel.visible = true


func update_skill_bar(skill_states: Array[Dictionary]) -> void:
	var count: int = mini(skill_states.size(), _skill_slot_labels.size())
	for i in range(count):
		var st: Dictionary = skill_states[i]
		var slot_num: int = int(st.get("slot", i + 1))
		var skill_name: String = str(st.get("name", "技能"))
		var rem: float = float(st.get("remaining", 0.0))
		if rem > 0.05:
			_skill_slot_labels[i].text = "[%d] %s\n冷却 %.1fs" % [slot_num, skill_name, rem]
			_skill_slot_labels[i].add_theme_color_override("font_color", Color(0.62, 0.64, 0.68, 1.0))
		else:
			_skill_slot_labels[i].text = "[%d] %s\n就绪" % [slot_num, skill_name]
			_skill_slot_labels[i].add_theme_color_override("font_color", Color(0.95, 0.92, 0.84, 1.0))


func highlight_skill(slot_index: int) -> void:
	var idx: int = slot_index - 1
	if idx < 0 or idx >= _skill_slot_panels.size():
		return
	_skill_flash_timers[idx] = 0.35
	_skill_slot_panels[idx].add_theme_stylebox_override("panel", _make_panel_style(Color(0.38, 0.22, 0.10, 0.94), Color(0.98, 0.66, 0.24, 1.0)))


func push_log(message: String) -> void:
	var clean_msg: String = message.strip_edges()
	if clean_msg.is_empty():
		return
	_log_entries.append("> " + clean_msg)
	while _log_entries.size() > MAX_LOG_LINES:
		_log_entries.remove_at(0)
	if _log_label != null:
		_log_label.text = "\n".join(_log_entries)


func set_engine_status(status_text: String) -> void:
	if _engine_status_label != null:
		_engine_status_label.text = status_text


func _build_hud_tree() -> void:
	_root_control = Control.new()
	_root_control.name = "HudRoot"
	_root_control.set_anchors_preset(Control.PRESET_FULL_RECT)
	_root_control.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_root_control)

	_build_top_left_panel()
	_build_top_right_quest_panel()
	_build_bottom_center_action_bar()
	_build_bottom_left_log_panel()


func _build_top_left_panel() -> void:
	var panel := PanelContainer.new()
	panel.name = "TopLeftStatusPanel"
	panel.offset_left = 16.0
	panel.offset_top = 16.0
	panel.offset_right = 368.0
	panel.offset_bottom = 148.0
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.09, 0.10, 0.12, 0.84), Color(0.56, 0.45, 0.28, 0.85)))
	_root_control.add_child(panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 4)
	panel.add_child(vbox)

	_clock_weather_label = _make_label("世界时钟: 第1日 09:00 | 天气: 晴朗", 14, Color(0.94, 0.90, 0.82, 1.0))
	vbox.add_child(_clock_weather_label)

	_mode_badge_label = _make_label("战斗模式: 实时制 [Tab切换]", 13, Color(0.58, 0.88, 0.68, 1.0))
	vbox.add_child(_mode_badge_label)

	_hp_value_label = _make_label("生命: 100 / 100", 12, Color(0.96, 0.76, 0.72, 1.0))
	vbox.add_child(_hp_value_label)

	_hp_bar = _make_bar(Color(0.76, 0.22, 0.18, 1.0))
	vbox.add_child(_hp_bar)

	_stamina_value_label = _make_label("精力: 100 / 100", 12, Color(0.74, 0.88, 0.96, 1.0))
	vbox.add_child(_stamina_value_label)

	_stamina_bar = _make_bar(Color(0.24, 0.62, 0.56, 1.0))
	vbox.add_child(_stamina_bar)


func _build_top_right_quest_panel() -> void:
	var panel := PanelContainer.new()
	panel.name = "TopRightQuestPanel"
	panel.anchor_left = 1.0
	panel.anchor_right = 1.0
	panel.offset_left = -350.0
	panel.offset_top = 16.0
	panel.offset_right = -16.0
	panel.offset_bottom = 136.0
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.09, 0.10, 0.12, 0.84), Color(0.56, 0.45, 0.28, 0.85)))
	_root_control.add_child(panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 5)
	panel.add_child(vbox)

	_quest_title_label = _make_label("活跃任务: 铁匠淬火石槽水样", 14, Color(0.96, 0.82, 0.46, 1.0))
	vbox.add_child(_quest_title_label)

	_quest_body_label = _make_label("", 12, Color(0.88, 0.86, 0.82, 1.0))
	_quest_body_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vbox.add_child(_quest_body_label)


func _build_bottom_center_action_bar() -> void:
	var holder := VBoxContainer.new()
	holder.name = "BottomCenterHolder"
	holder.anchor_left = 0.5
	holder.anchor_right = 0.5
	holder.anchor_top = 1.0
	holder.anchor_bottom = 1.0
	holder.offset_left = -210.0
	holder.offset_top = -126.0
	holder.offset_right = 210.0
	holder.offset_bottom = -16.0
	holder.alignment = BoxContainer.ALIGNMENT_END
	holder.add_theme_constant_override("separation", 8)
	holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root_control.add_child(holder)

	_interact_panel = PanelContainer.new()
	_interact_panel.name = "InteractPromptPanel"
	_interact_panel.visible = false
	_interact_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_interact_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.14, 0.12, 0.09, 0.92), Color(0.92, 0.72, 0.34, 0.95)))
	holder.add_child(_interact_panel)

	_interact_label = _make_label("[E] 交互", 14, Color(0.98, 0.92, 0.76, 1.0))
	_interact_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_interact_panel.add_child(_interact_label)

	var skill_row := HBoxContainer.new()
	skill_row.name = "SkillBarRow"
	skill_row.alignment = BoxContainer.ALIGNMENT_CENTER
	skill_row.add_theme_constant_override("separation", 10)
	skill_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	holder.add_child(skill_row)

	var default_labels: PackedStringArray = PackedStringArray([
		"[1] 烬焰斩\n就绪",
		"[2] 灰盾格挡\n就绪",
		"[3] 余烬疾步\n就绪"
	])
	for i in range(3):
		var slot_panel := PanelContainer.new()
		slot_panel.name = "SkillSlot_%d" % (i + 1)
		slot_panel.custom_minimum_size = Vector2(126.0, 56.0)
		slot_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.11, 0.12, 0.14, 0.88), Color(0.56, 0.45, 0.28, 0.9)))
		skill_row.add_child(slot_panel)

		var slot_label := _make_label(default_labels[i], 12, Color(0.95, 0.92, 0.84, 1.0))
		slot_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		slot_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		slot_panel.add_child(slot_label)

		_skill_slot_panels.append(slot_panel)
		_skill_slot_labels.append(slot_label)


func _build_bottom_left_log_panel() -> void:
	var panel := PanelContainer.new()
	panel.name = "BottomLeftLogPanel"
	panel.anchor_top = 1.0
	panel.anchor_bottom = 1.0
	panel.offset_left = 16.0
	panel.offset_top = -172.0
	panel.offset_right = 430.0
	panel.offset_bottom = -16.0
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.08, 0.09, 0.11, 0.82), Color(0.42, 0.36, 0.26, 0.8)))
	_root_control.add_child(panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 4)
	panel.add_child(vbox)

	_engine_status_label = _make_label("Rust引擎: 初始化中", 12, Color(0.68, 0.86, 0.92, 1.0))
	vbox.add_child(_engine_status_label)

	_log_label = _make_label("", 12, Color(0.86, 0.85, 0.80, 1.0))
	_log_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_log_label.size_flags_vertical = Control.SIZE_EXPAND_FILL
	vbox.add_child(_log_label)


func _make_label(text_val: String, font_size: int, color_val: Color) -> Label:
	var lbl := Label.new()
	lbl.text = text_val
	lbl.add_theme_font_size_override("font_size", font_size)
	lbl.add_theme_color_override("font_color", color_val)
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return lbl


func _make_bar(fill_color: Color) -> ProgressBar:
	var bar := ProgressBar.new()
	bar.min_value = 0.0
	bar.max_value = 100.0
	bar.value = 100.0
	bar.show_percentage = false
	bar.custom_minimum_size = Vector2(0.0, 12.0)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE

	var bg := StyleBoxFlat.new()
	bg.bg_color = Color(0.16, 0.17, 0.19, 0.95)
	bg.corner_radius_top_left = 2
	bg.corner_radius_top_right = 2
	bg.corner_radius_bottom_left = 2
	bg.corner_radius_bottom_right = 2
	bar.add_theme_stylebox_override("background", bg)

	var fill := StyleBoxFlat.new()
	fill.bg_color = fill_color
	fill.corner_radius_top_left = 2
	fill.corner_radius_top_right = 2
	fill.corner_radius_bottom_left = 2
	fill.corner_radius_bottom_right = 2
	bar.add_theme_stylebox_override("fill", fill)
	return bar


func _make_panel_style(bg_color: Color, border_color: Color) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = bg_color
	style.border_color = border_color
	style.border_width_left = 2
	style.border_width_top = 2
	style.border_width_right = 2
	style.border_width_bottom = 2
	style.corner_radius_top_left = 4
	style.corner_radius_top_right = 4
	style.corner_radius_bottom_left = 4
	style.corner_radius_bottom_right = 4
	style.content_margin_left = 10.0
	style.content_margin_right = 10.0
	style.content_margin_top = 7.0
	style.content_margin_bottom = 7.0
	return style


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
	if _mode_badge_label != null:
		if mode_str == "turn_based":
			_mode_badge_label.text = "战斗模式: 回合制 [Tab切换]"
		else:
			_mode_badge_label.text = "战斗模式: 实时制 [Tab切换]"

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
	var fg: Color = Color(1.0, 1.0, 1.0, 1.0) if high_contrast else Color(0.94, 0.90, 0.82, 1.0)
	for lbl in [_clock_weather_label, _mode_badge_label, _hp_value_label, _stamina_value_label, _quest_title_label]:
		if lbl != null:
			lbl.add_theme_font_size_override("font_size", font_px)
			lbl.add_theme_color_override("font_color", fg)
	if _bound_encounter_hud != null and _bound_encounter_hud.has_method(&"set_accessibility_options"):
		_bound_encounter_hud.call(&"set_accessibility_options", high_contrast, clamped)
	return {
		"high_contrast": high_contrast,
		"font_scale": clamped,
		"font_size_px": font_px,
	}

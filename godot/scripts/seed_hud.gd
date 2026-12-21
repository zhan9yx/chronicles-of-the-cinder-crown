class_name SeedHud
extends CanvasLayer

## Unified compact desktop HUD for SeedWorldMain (Track A4).
## Exposes vitals, 5-slot hotbar, district/clock/weather header, hydro-mill &
## Rust runtime telemetry, contextual interaction prompt, toast feedback, and
## 4 clean toggleable modal panels:
## - J: Journal / Quests & Rust runtime explainability
## - I: Inventory & Crafting
## - M: 6-District Fast-Travel Map & World Controls
## - F1: Controls Help Reference

signal modal_visibility_changed(is_open: bool, panel_name: String)
signal district_fast_travel_requested(district_id: String)
signal craft_recipe_requested(recipe_id: String)
signal weather_cycle_requested()
signal day_night_jump_requested()
signal quality_cycle_requested()
signal quick_save_requested()
signal quick_load_requested()
signal return_to_menu_requested()

const MAX_LOG_LINES: int = 4

const HOTBAR_DEFS: Array[Dictionary] = [
	{"slot": 1, "name": "晨曦长剑", "tag": "左键斩击"},
	{"slot": 2, "name": "橡木水桶", "tag": "左接/右倒"},
	{"slot": 3, "name": "涌泉水术", "tag": "水压/灭火"},
	{"slot": 4, "name": "烬焰火术", "tag": "点燃/蒸发"},
	{"slot": 5, "name": "霜晶冰术", "tag": "冻结/减速"},
]

const CRAFT_RECIPES: Array[Dictionary] = [
	{"id": "hearth_bread", "label": "烘烤麦饼 (面粉x1 + 水样x1 -> 回复生命+35)"},
	{"id": "quenched_blade", "label": "淬火锻刃 (铁锭x1 + 水样x1 -> 剑击威力+20%)"},
	{"id": "ember_lantern", "label": "制作烬火提灯 (余烬结晶x1 + 铁锭x1 -> 铜币+30)"},
]

var _root: Control = null

# Top-left status
var _district_label: Label = null
var _clock_weather_label: Label = null
var _mode_label: Label = null
var _hp_bar: ProgressBar = null
var _hp_label: Label = null
var _stamina_bar: ProgressBar = null
var _stamina_label: Label = null
var _mana_bar: ProgressBar = null
var _mana_label: Label = null

# Top-right telemetry
var _perf_quality_label: Label = null
var _runtime_label: Label = null
var _hydro_label: Label = null
var _shortcut_label: Label = null

# Center crosshair, prompt, toast
var _crosshair: ColorRect = null
var _interact_panel: PanelContainer = null
var _interact_label: Label = null
var _toast_panel: PanelContainer = null
var _toast_label: Label = null
var _toast_timer: float = 0.0

# Bottom-center 5-slot hotbar
var _hotbar_panels: Array[PanelContainer] = []
var _hotbar_labels: Array[Label] = []
var _active_slot: int = 1
var _bucket_liters_hint: float = 0.0

# Bottom-left compact log
var _log_label: Label = null
var _log_entries: Array[String] = []

# Modal overlay & 4 panels
var _modal_backdrop: PanelContainer = null
var _modal_title_label: Label = null
var _modal_body_stack: VBoxContainer = null
var _journal_box: VBoxContainer = null
var _journal_text: Label = null
var _explain_text: Label = null
var _inventory_box: VBoxContainer = null
var _inventory_text: Label = null
var _map_box: VBoxContainer = null
var _map_buttons_box: GridContainer = null
var _help_box: VBoxContainer = null
var _active_panel: String = ""

var _district_entries: Array[Dictionary] = []


func _ready() -> void:
	layer = 5
	_build_ui()
	set_active_hotbar_slot(1)
	update_interaction_prompt("", {})
	push_log("已进入 The Seed 桌面世界。按 F1 查看完整按键, 按 F6 或 M 传送 6 大城区。")


func _process(delta: float) -> void:
	if _toast_timer > 0.0:
		_toast_timer = maxf(0.0, _toast_timer - delta)
		if _toast_timer <= 0.0 and _toast_panel != null:
			_toast_panel.visible = false


func _exit_tree() -> void:
	_hotbar_panels.clear()
	_hotbar_labels.clear()
	_log_entries.clear()
	_district_entries.clear()


func configure_districts(districts: Array[Dictionary]) -> void:
	_district_entries = districts.duplicate(true)
	if _map_buttons_box == null:
		return
	for child: Node in _map_buttons_box.get_children():
		_map_buttons_box.remove_child(child)
		child.free()
	for d: Dictionary in _district_entries:
		var dist_id: String = str(d.get("id", ""))
		var dist_name: String = str(d.get("name", dist_id))
		var subtitle: String = str(d.get("subtitle", ""))
		var btn := Button.new()
		btn.custom_minimum_size = Vector2(220.0, 40.0)
		btn.text = "%s (%s)" % [dist_name, subtitle] if not subtitle.is_empty() else dist_name
		btn.pressed.connect(_on_district_btn_pressed.bind(dist_id))
		_map_buttons_box.add_child(btn)


func update_header(district_name: String, clock_text: String, weather_text: String, is_turn_based: bool) -> void:
	if _district_label != null:
		_district_label.text = "当前城区: %s [F6/M切换]" % district_name
	if _clock_weather_label != null:
		_clock_weather_label.text = "%s | 天气: %s" % [clock_text, weather_text]
	if _mode_label != null:
		if is_turn_based:
			_mode_label.text = "战斗模式: 回合战术 [T切换]"
			_mode_label.add_theme_color_override("font_color", Color(0.96, 0.78, 0.34, 1.0))
		else:
			_mode_label.text = "战斗模式: 实时动作 [T切换]"
			_mode_label.add_theme_color_override("font_color", Color(0.56, 0.90, 0.68, 1.0))


func update_vitals(hp: float, max_hp: float, stamina: float, max_stamina: float, mana: float, max_mana: float) -> void:
	var s_hp: float = maxf(1.0, max_hp)
	var s_st: float = maxf(1.0, max_stamina)
	var s_mp: float = maxf(1.0, max_mana)
	if _hp_bar != null:
		_hp_bar.max_value = s_hp
		_hp_bar.value = clampf(hp, 0.0, s_hp)
	if _hp_label != null:
		_hp_label.text = "生命 %d/%d" % [int(round(hp)), int(round(s_hp))]
	if _stamina_bar != null:
		_stamina_bar.max_value = s_st
		_stamina_bar.value = clampf(stamina, 0.0, s_st)
	if _stamina_label != null:
		_stamina_label.text = "精力 %d/%d" % [int(round(stamina)), int(round(s_st))]
	if _mana_bar != null:
		_mana_bar.max_value = s_mp
		_mana_bar.value = clampf(mana, 0.0, s_mp)
	if _mana_label != null:
		_mana_label.text = "魔力 %d/%d" % [int(round(mana)), int(round(s_mp))]


func update_telemetry(
	fps: int,
	quality_tier: String,
	runtime_text: String,
	hydro_text: String,
	bucket_liters: float
) -> void:
	if _perf_quality_label != null:
		_perf_quality_label.text = "FPS: %d | 画质: %s [F2]" % [fps, quality_tier]
	if _runtime_label != null:
		_runtime_label.text = runtime_text
	if _hydro_label != null:
		_hydro_label.text = hydro_text
	if absf(bucket_liters - _bucket_liters_hint) > 0.02:
		_bucket_liters_hint = bucket_liters
		_refresh_hotbar_visuals()


func set_active_hotbar_slot(slot_index: int) -> void:
	_active_slot = clampi(slot_index, 1, HOTBAR_DEFS.size())
	_refresh_hotbar_visuals()


func get_active_hotbar_slot() -> int:
	return _active_slot


func update_interaction_prompt(label: String, meta: Dictionary) -> void:
	if _interact_panel == null or _interact_label == null:
		return
	var clean: String = label.strip_edges()
	if clean.is_empty():
		_interact_panel.visible = false
		return
	var hint: String = str(meta.get("interactable_hint", "按 E 交互"))
	_interact_label.text = "[E] %s - %s" % [clean, hint]
	_interact_panel.visible = true


func show_toast(message: String, duration_s: float = 2.6) -> void:
	var clean: String = message.strip_edges()
	if clean.is_empty() or _toast_panel == null or _toast_label == null:
		return
	_toast_label.text = clean
	_toast_panel.visible = true
	_toast_timer = maxf(0.4, duration_s)


func push_log(message: String) -> void:
	var clean: String = message.strip_edges()
	if clean.is_empty():
		return
	_log_entries.append("> " + clean)
	while _log_entries.size() > MAX_LOG_LINES:
		_log_entries.remove_at(0)
	if _log_label != null:
		_log_label.text = "\n".join(_log_entries)


func update_journal(quests: Array[Dictionary], explain_lines: Array[String]) -> void:
	if _journal_text != null:
		var lines: PackedStringArray = PackedStringArray()
		for q: Dictionary in quests:
			var done: bool = bool(q.get("completed", false))
			var tag: String = "[已完成]" if done else "[进行中]"
			lines.append("%s %s - %s" % [tag, str(q.get("title", "任务")), str(q.get("detail", ""))])
		_journal_text.text = "\n".join(lines) if not lines.is_empty() else "暂无任务记录"

	if _explain_text != null:
		if explain_lines.is_empty():
			_explain_text.text = "权威仿真最近轨迹: 等待动作提交..."
		else:
			_explain_text.text = "权威仿真最近轨迹:\n" + "\n".join(explain_lines)


func update_inventory(inv: Dictionary, weapon_bonus_pct: int = 0) -> void:
	if _inventory_text == null:
		return
	_inventory_text.text = (
		"铜币: %d | 精磨面粉: %d 袋 | 净水瓶: %d\n" % [
			int(inv.get("copper", 0)),
			int(inv.get("flour_sacks", 0)),
			int(inv.get("water_vials", 0)),
		] +
		"铁锭: %d | 余烬结晶: %d | 霜晶碎片: %d | 麦饼: %d\n" % [
			int(inv.get("iron_ingots", 0)),
			int(inv.get("ember_shards", 0)),
			int(inv.get("frost_crystals", 0)),
			int(inv.get("hearth_bread", 0)),
		] +
		"当前武器淬火强化: +%d%%" % weapon_bonus_pct
	)


func toggle_panel(panel_name: String) -> bool:
	if _active_panel == panel_name:
		close_panels()
		return false
	open_panel(panel_name)
	return true


func open_panel(panel_name: String) -> void:
	_active_panel = panel_name
	if _modal_backdrop != null:
		_modal_backdrop.visible = true
	if _crosshair != null:
		_crosshair.visible = false

	if _journal_box != null:
		_journal_box.visible = (panel_name == "journal")
	if _inventory_box != null:
		_inventory_box.visible = (panel_name == "inventory")
	if _map_box != null:
		_map_box.visible = (panel_name == "map")
	if _help_box != null:
		_help_box.visible = (panel_name == "help")

	if _modal_title_label != null:
		match panel_name:
			"journal":
				_modal_title_label.text = "冒险日志与仿真轨迹 [J / Esc 关闭]"
			"inventory":
				_modal_title_label.text = "行囊与简易工坊 [I / Esc 关闭]"
			"map":
				_modal_title_label.text = "烬冠王城 6 大城区快速传送 [M / Esc 关闭]"
			"help":
				_modal_title_label.text = "操作说明与快捷键 [F1 / Esc 关闭]"
			_:
				_modal_title_label.text = "面板"

	modal_visibility_changed.emit(true, panel_name)


func close_panels() -> void:
	if _active_panel.is_empty():
		return
	var prev: String = _active_panel
	_active_panel = ""
	if _modal_backdrop != null:
		_modal_backdrop.visible = false
	if _crosshair != null:
		_crosshair.visible = true
	modal_visibility_changed.emit(false, prev)


func is_panel_open() -> bool:
	return not _active_panel.is_empty()


func get_active_panel() -> String:
	return _active_panel


func _refresh_hotbar_visuals() -> void:
	for i: int in range(_hotbar_panels.size()):
		var slot_num: int = i + 1
		var is_sel: bool = (slot_num == _active_slot)
		var bg: Color = Color(0.24, 0.18, 0.10, 0.94) if is_sel else Color(0.08, 0.09, 0.11, 0.86)
		var border: Color = Color(0.96, 0.74, 0.34, 1.0) if is_sel else Color(0.42, 0.36, 0.26, 0.84)
		_hotbar_panels[i].add_theme_stylebox_override("panel", _make_panel_style(bg, border, 8.0, 5.0))

		var def: Dictionary = HOTBAR_DEFS[i]
		var tag_str: String = str(def["tag"])
		if slot_num == 2 and _bucket_liters_hint > 0.01:
			tag_str = "%.1f L" % _bucket_liters_hint
		_hotbar_labels[i].text = "[%d] %s\n%s" % [slot_num, str(def["name"]), tag_str]
		var fg: Color = Color(1.0, 0.94, 0.78, 1.0) if is_sel else Color(0.84, 0.84, 0.82, 1.0)
		_hotbar_labels[i].add_theme_color_override("font_color", fg)


func _build_ui() -> void:
	_root = Control.new()
	_root.name = "SeedHudRoot"
	_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_root)

	_build_top_left_bar()
	_build_top_right_telemetry()
	_build_center_elements()
	_build_bottom_hotbar()
	_build_bottom_left_log()
	_build_modal_panels()


func _build_top_left_bar() -> void:
	var panel := PanelContainer.new()
	panel.name = "TopLeftBar"
	panel.offset_left = 14.0
	panel.offset_top = 14.0
	panel.offset_right = 338.0
	panel.offset_bottom = 166.0
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.08, 0.10, 0.84), Color(0.58, 0.46, 0.28, 0.86)))
	_root.add_child(panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 3)
	panel.add_child(vbox)

	_district_label = _make_label("当前城区: 水磨坊 [F6/M切换]", 13, Color(0.96, 0.84, 0.52, 1.0))
	vbox.add_child(_district_label)

	_clock_weather_label = _make_label("第1日 09:30 | 天气: 晴朗", 12, Color(0.88, 0.88, 0.84, 1.0))
	vbox.add_child(_clock_weather_label)

	_mode_label = _make_label("战斗模式: 实时动作 [T切换]", 12, Color(0.56, 0.90, 0.68, 1.0))
	vbox.add_child(_mode_label)

	var hp_row := HBoxContainer.new()
	hp_row.add_theme_constant_override("separation", 8)
	vbox.add_child(hp_row)
	_hp_label = _make_label("生命 100/100", 11, Color(0.96, 0.74, 0.70, 1.0))
	_hp_label.custom_minimum_size = Vector2(86.0, 0.0)
	hp_row.add_child(_hp_label)
	_hp_bar = _make_bar(Color(0.78, 0.22, 0.18, 1.0))
	hp_row.add_child(_hp_bar)

	var st_row := HBoxContainer.new()
	st_row.add_theme_constant_override("separation", 8)
	vbox.add_child(st_row)
	_stamina_label = _make_label("精力 100/100", 11, Color(0.72, 0.92, 0.80, 1.0))
	_stamina_label.custom_minimum_size = Vector2(86.0, 0.0)
	st_row.add_child(_stamina_label)
	_stamina_bar = _make_bar(Color(0.24, 0.66, 0.48, 1.0))
	st_row.add_child(_stamina_bar)

	var mp_row := HBoxContainer.new()
	mp_row.add_theme_constant_override("separation", 8)
	vbox.add_child(mp_row)
	_mana_label = _make_label("魔力 100/100", 11, Color(0.70, 0.84, 0.98, 1.0))
	_mana_label.custom_minimum_size = Vector2(86.0, 0.0)
	mp_row.add_child(_mana_label)
	_mana_bar = _make_bar(Color(0.22, 0.48, 0.84, 1.0))
	mp_row.add_child(_mana_bar)


func _build_top_right_telemetry() -> void:
	var panel := PanelContainer.new()
	panel.name = "TopRightTelemetry"
	panel.anchor_left = 1.0
	panel.anchor_right = 1.0
	panel.offset_left = -430.0
	panel.offset_top = 14.0
	panel.offset_right = -14.0
	panel.offset_bottom = 132.0
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.08, 0.10, 0.82), Color(0.42, 0.48, 0.54, 0.82)))
	_root.add_child(panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 3)
	panel.add_child(vbox)

	_perf_quality_label = _make_label("FPS: 60 | 画质: High [F2]", 12, Color(0.95, 0.88, 0.64, 1.0))
	vbox.add_child(_perf_quality_label)

	_runtime_label = _make_label("仿真内核: 正在初始化...", 11, Color(0.72, 0.88, 0.94, 1.0))
	vbox.add_child(_runtime_label)

	_hydro_label = _make_label("水磨坊: 水车 0.0 rad/s | 桶 0.0L | 槽 0.0L", 11, Color(0.76, 0.90, 0.96, 1.0))
	vbox.add_child(_hydro_label)

	_shortcut_label = _make_label("[F1]帮助 [J]日志 [I]背包 [M]传送 [F5]存 [F9]读 [Tab]鼠标", 11, Color(0.74, 0.76, 0.78, 1.0))
	vbox.add_child(_shortcut_label)


func _build_center_elements() -> void:
	_crosshair = ColorRect.new()
	_crosshair.name = "CenterCrosshair"
	_crosshair.anchor_left = 0.5
	_crosshair.anchor_right = 0.5
	_crosshair.anchor_top = 0.5
	_crosshair.anchor_bottom = 0.5
	_crosshair.offset_left = -2.0
	_crosshair.offset_top = -2.0
	_crosshair.offset_right = 2.0
	_crosshair.offset_bottom = 2.0
	_crosshair.color = Color(0.96, 0.92, 0.82, 0.82)
	_crosshair.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_crosshair)

	_toast_panel = PanelContainer.new()
	_toast_panel.name = "ToastPanel"
	_toast_panel.anchor_left = 0.5
	_toast_panel.anchor_right = 0.5
	_toast_panel.offset_left = -240.0
	_toast_panel.offset_top = 20.0
	_toast_panel.offset_right = 240.0
	_toast_panel.offset_bottom = 58.0
	_toast_panel.visible = false
	_toast_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_toast_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.14, 0.11, 0.08, 0.94), Color(0.95, 0.74, 0.34, 0.96)))
	_root.add_child(_toast_panel)

	_toast_label = _make_label("", 13, Color(1.0, 0.94, 0.78, 1.0))
	_toast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_toast_panel.add_child(_toast_label)


func _build_bottom_hotbar() -> void:
	var holder := VBoxContainer.new()
	holder.name = "BottomCenterHotbar"
	holder.anchor_left = 0.5
	holder.anchor_right = 0.5
	holder.anchor_top = 1.0
	holder.anchor_bottom = 1.0
	holder.offset_left = -310.0
	holder.offset_top = -114.0
	holder.offset_right = 310.0
	holder.offset_bottom = -14.0
	holder.alignment = BoxContainer.ALIGNMENT_END
	holder.add_theme_constant_override("separation", 6)
	holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(holder)

	_interact_panel = PanelContainer.new()
	_interact_panel.name = "InteractPromptPanel"
	_interact_panel.visible = false
	_interact_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_interact_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.14, 0.12, 0.08, 0.92), Color(0.94, 0.72, 0.34, 0.95)))
	holder.add_child(_interact_panel)

	_interact_label = _make_label("[E] 交互", 13, Color(0.98, 0.92, 0.76, 1.0))
	_interact_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_interact_panel.add_child(_interact_label)

	var row := HBoxContainer.new()
	row.name = "HotbarRow"
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 8)
	row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	holder.add_child(row)

	for i: int in range(HOTBAR_DEFS.size()):
		var slot_panel := PanelContainer.new()
		slot_panel.name = "HotbarSlot_%d" % (i + 1)
		slot_panel.custom_minimum_size = Vector2(114.0, 50.0)
		slot_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
		row.add_child(slot_panel)

		var lbl := _make_label("", 11, Color(0.92, 0.90, 0.84, 1.0))
		lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		slot_panel.add_child(lbl)

		_hotbar_panels.append(slot_panel)
		_hotbar_labels.append(lbl)


func _build_bottom_left_log() -> void:
	var panel := PanelContainer.new()
	panel.name = "BottomLeftEventLog"
	panel.anchor_top = 1.0
	panel.anchor_bottom = 1.0
	panel.offset_left = 14.0
	panel.offset_top = -124.0
	panel.offset_right = 380.0
	panel.offset_bottom = -14.0
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.06, 0.07, 0.09, 0.78), Color(0.36, 0.32, 0.24, 0.76)))
	_root.add_child(panel)

	_log_label = _make_label("", 11, Color(0.86, 0.86, 0.82, 1.0))
	_log_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	panel.add_child(_log_label)


func _build_modal_panels() -> void:
	_modal_backdrop = PanelContainer.new()
	_modal_backdrop.name = "ModalPanel"
	_modal_backdrop.anchor_left = 0.5
	_modal_backdrop.anchor_right = 0.5
	_modal_backdrop.anchor_top = 0.5
	_modal_backdrop.anchor_bottom = 0.5
	_modal_backdrop.offset_left = -310.0
	_modal_backdrop.offset_top = -220.0
	_modal_backdrop.offset_right = 310.0
	_modal_backdrop.offset_bottom = 220.0
	_modal_backdrop.visible = false
	_modal_backdrop.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.08, 0.11, 0.95), Color(0.76, 0.60, 0.32, 0.95), 18.0, 14.0))
	_root.add_child(_modal_backdrop)

	_modal_body_stack = VBoxContainer.new()
	_modal_body_stack.add_theme_constant_override("separation", 10)
	_modal_backdrop.add_child(_modal_body_stack)

	var header_row := HBoxContainer.new()
	_modal_body_stack.add_child(header_row)
	_modal_title_label = _make_label("面板", 16, Color(0.98, 0.84, 0.52, 1.0))
	_modal_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header_row.add_child(_modal_title_label)
	var close_btn := Button.new()
	close_btn.text = "关闭 [Esc]"
	close_btn.pressed.connect(close_panels)
	header_row.add_child(close_btn)

	# 1. Journal Panel
	_journal_box = VBoxContainer.new()
	_journal_box.add_theme_constant_override("separation", 8)
	_journal_box.visible = false
	_modal_body_stack.add_child(_journal_box)
	_journal_text = _make_label("暂无任务", 13, Color(0.92, 0.90, 0.84, 1.0))
	_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_journal_box.add_child(_journal_text)
	_explain_text = _make_label("权威仿真轨迹: 就绪", 12, Color(0.72, 0.86, 0.94, 1.0))
	_explain_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_journal_box.add_child(_explain_text)

	# 2. Inventory / Crafting Panel
	_inventory_box = VBoxContainer.new()
	_inventory_box.add_theme_constant_override("separation", 8)
	_inventory_box.visible = false
	_modal_body_stack.add_child(_inventory_box)
	_inventory_text = _make_label("铜币: 25", 13, Color(0.94, 0.90, 0.82, 1.0))
	_inventory_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_inventory_box.add_child(_inventory_text)
	var craft_hdr := _make_label("快速合成与淬火:", 13, Color(0.96, 0.82, 0.48, 1.0))
	_inventory_box.add_child(craft_hdr)
	for rec: Dictionary in CRAFT_RECIPES:
		var cbtn := Button.new()
		cbtn.text = str(rec["label"])
		cbtn.pressed.connect(_on_craft_btn_pressed.bind(str(rec["id"])))
		_inventory_box.add_child(cbtn)

	# 3. District Fast-Travel Map Panel
	_map_box = VBoxContainer.new()
	_map_box.add_theme_constant_override("separation", 10)
	_map_box.visible = false
	_modal_body_stack.add_child(_map_box)
	_map_buttons_box = GridContainer.new()
	_map_buttons_box.columns = 2
	_map_buttons_box.add_theme_constant_override("h_separation", 10)
	_map_buttons_box.add_theme_constant_override("v_separation", 8)
	_map_box.add_child(_map_buttons_box)

	var util_row := HBoxContainer.new()
	util_row.add_theme_constant_override("separation", 8)
	_map_box.add_child(util_row)
	var weather_btn := Button.new()
	weather_btn.text = "切换天气"
	weather_btn.pressed.connect(func() -> void: weather_cycle_requested.emit())
	util_row.add_child(weather_btn)
	var dn_btn := Button.new()
	dn_btn.text = "切换昼夜"
	dn_btn.pressed.connect(func() -> void: day_night_jump_requested.emit())
	util_row.add_child(dn_btn)
	var q_btn := Button.new()
	q_btn.text = "画质 [F2]"
	q_btn.pressed.connect(func() -> void: quality_cycle_requested.emit())
	util_row.add_child(q_btn)

	var save_row := HBoxContainer.new()
	save_row.add_theme_constant_override("separation", 8)
	_map_box.add_child(save_row)
	var f5_btn := Button.new()
	f5_btn.text = "快速保存 [F5]"
	f5_btn.pressed.connect(func() -> void: quick_save_requested.emit())
	save_row.add_child(f5_btn)
	var f9_btn := Button.new()
	f9_btn.text = "读取存档 [F9]"
	f9_btn.pressed.connect(func() -> void: quick_load_requested.emit())
	save_row.add_child(f9_btn)
	var menu_btn := Button.new()
	menu_btn.text = "返回主菜单"
	menu_btn.pressed.connect(func() -> void: return_to_menu_requested.emit())
	save_row.add_child(menu_btn)

	# 4. Controls Help Panel
	_help_box = VBoxContainer.new()
	_help_box.add_theme_constant_override("separation", 6)
	_help_box.visible = false
	_modal_body_stack.add_child(_help_box)
	var help_lbl := _make_label(
		"移动与视角:\n" +
		"  WASD 移动 | Shift 冲刺 | Space 跳跃 | Ctrl / C 翻滚闪避\n" +
		"  V 切换镜头 (第一人称/越肩/标准/战术) | Tab 锁定或释放鼠标视角\n\n" +
		"动作、魔法与水力交互:\n" +
		"  1 晨曦长剑 | 2 橡木水桶 | 3 涌泉水术 | 4 烬焰火术 | 5 霜晶冰术\n" +
		"  左键 主动作/攻击/接水/施法 | 右键 副动作/倒水/格挡 (非锁定态拖拽视角)\n" +
		"  E 交互对话 | Q 提桶接水 | R 倾倒水桶 | G 开关水磨坊水闸 | T 切换实时/回合战斗\n\n" +
		"世界、画质与存档:\n" +
		"  F6 轮巡传送 6 大城区 | M 城区地图与昼夜天气 | J 日志 | I 背包工坊\n" +
		"  F2 循环画质档位 (Low/Medium/High/Ultra) | F5 快速保存 | F9 读取存档",
		12,
		Color(0.90, 0.90, 0.86, 1.0)
	)
	help_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_help_box.add_child(help_lbl)


func _on_district_btn_pressed(district_id: String) -> void:
	close_panels()
	district_fast_travel_requested.emit(district_id)


func _on_craft_btn_pressed(recipe_id: String) -> void:
	craft_recipe_requested.emit(recipe_id)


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
	bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bar.custom_minimum_size = Vector2(0.0, 11.0)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE

	var bg := StyleBoxFlat.new()
	bg.bg_color = Color(0.14, 0.15, 0.18, 0.95)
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


func _make_panel_style(bg_color: Color, border_color: Color, pad_x: float = 10.0, pad_y: float = 7.0) -> StyleBoxFlat:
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
	style.content_margin_left = pad_x
	style.content_margin_right = pad_x
	style.content_margin_top = pad_y
	style.content_margin_bottom = pad_y
	return style

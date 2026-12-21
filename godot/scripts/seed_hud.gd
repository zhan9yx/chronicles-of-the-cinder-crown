class_name SeedHud
extends CanvasLayer

## Unified compact desktop HUD for SeedWorldMain (Track A4 + Track B3).
## Exposes:
## - Vitals, 5-slot hotbar with live bucket liters gauge, district/clock/weather header
## - Universal Buff & Environment Status Bar (biome, temperature, weather, active buffs)
## - Soft Combat Target Lock-On reticle + Target HP & Element Status Bar
## - Animated floating world-to-screen damage, chemistry reaction, & loot popups
## - Contextual "[E] <Verb> <Target>" interaction prompt + fast NPC dialogue choice bar
##   with 1/2/3/4 quick-reply hotkeys and Esc instant close
## - 4 clean toggleable modal panels (J Journal, I Inventory, M Map + 6-Race Selector, F1 Help).

signal modal_visibility_changed(is_open: bool, panel_name: String)
signal district_fast_travel_requested(district_id: String)
signal craft_recipe_requested(recipe_id: String)
signal weather_cycle_requested()
signal day_night_jump_requested()
signal quality_cycle_requested()
signal quick_save_requested()
signal quick_load_requested()
signal return_to_menu_requested()
signal race_selected(race_id: String)
signal dialogue_choice_selected(choice_id: String, npc_context: Dictionary)

const MAX_LOG_LINES: int = 4
const MAX_ACTIVE_POPUPS: int = 24

const HOTBAR_DEFS: Array[Dictionary] = [
	{"slot": 1, "name": "晨曦长剑", "tag": "左键斩击"},
	{"slot": 2, "name": "橡木水桶", "tag": "左接/右倒"},
	{"slot": 3, "name": "涌泉水术", "tag": "水压/灭火"},
	{"slot": 4, "name": "烬焰火术", "tag": "点燃/蒸发"},
	{"slot": 5, "name": "霜晶冰术", "tag": "冻结/减速"},
]

const CRAFT_RECIPES: Array[Dictionary] = [
	{"id": "hearth_bread", "label": "烘烤麦饼 (面粉x1 + 水样x1 -> 回复生命+35 & Well-Fed)"},
	{"id": "quenched_blade", "label": "淬火锻刃 (铁锭x1 + 水样x1 -> 剑击威力+20% & Blade Quenched)"},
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

# Universal Buff & Environment Status Bar
var _env_status_panel: PanelContainer = null
var _env_status_label: Label = null
var _buff_row: HBoxContainer = null
var _active_buff_ids: Array[String] = []
var _last_env_sig: String = ""

# Top-right telemetry
var _perf_quality_label: Label = null
var _runtime_label: Label = null
var _hydro_label: Label = null
var _shortcut_label: Label = null

# Target Lock-On HUD (top-center bar + screen reticle)
var _lock_panel: PanelContainer = null
var _lock_name_label: Label = null
var _lock_status_label: Label = null
var _lock_hp_bar: ProgressBar = null
var _lock_reticle: PanelContainer = null
var _lock_reticle_visible: bool = false

# Center crosshair, prompt, toast
var _crosshair: ColorRect = null
var _interact_panel: PanelContainer = null
var _interact_label: Label = null
var _toast_panel: PanelContainer = null
var _toast_label: Label = null
var _toast_timer: float = 0.0

# Floating World-to-Screen Popups
var _popup_layer: Control = null
var _active_popups: Array[Dictionary] = []
var _recent_popup_records: Array[Dictionary] = []

# Fast NPC Dialogue Choice Bar
var _dialogue_panel: PanelContainer = null
var _dialogue_speaker_label: Label = null
var _dialogue_line_label: Label = null
var _dialogue_choices_row: HBoxContainer = null
var _dialogue_open: bool = false
var _dialogue_context: Dictionary = {}
var _dialogue_choices: Array[Dictionary] = []

# Bottom-center 5-slot hotbar + live bucket liters gauge
var _hotbar_panels: Array[PanelContainer] = []
var _hotbar_labels: Array[Label] = []
var _bucket_liters_bar: ProgressBar = null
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
var _macro_journal_text: Label = null
var _society_journal_text: Label = null
var _explain_text: Label = null
var _inventory_box: VBoxContainer = null
var _inventory_text: Label = null
var _station_info_label: Label = null
var _station_recipes_box: VBoxContainer = null
var _map_box: VBoxContainer = null
var _map_buttons_box: GridContainer = null
var _race_buttons_box: GridContainer = null
var _race_buttons: Dictionary = {}
var _active_race_id: String = "race_morningstar_human"
var _help_box: VBoxContainer = null
var _active_panel: String = ""

var _district_entries: Array[Dictionary] = []
var _race_entries: Array[Dictionary] = []


func _ready() -> void:
	layer = 5
	_build_ui()
	set_active_hotbar_slot(1)
	update_interaction_prompt("", {})
	push_log("已进入 The Seed 桌面世界。按 F1 查看按键, F6/M 传送 6 大城区, F7 切换 6 族角色。")


func _process(delta: float) -> void:
	if _toast_timer > 0.0:
		_toast_timer = maxf(0.0, _toast_timer - delta)
		if _toast_timer <= 0.0 and _toast_panel != null:
			_toast_panel.visible = false

	_step_floating_popups(delta)


func _exit_tree() -> void:
	_clear_floating_popups()
	_hotbar_panels.clear()
	_hotbar_labels.clear()
	_log_entries.clear()
	_district_entries.clear()
	_race_entries.clear()
	_race_buttons.clear()
	_dialogue_choices.clear()
	_active_buff_ids.clear()
	_recent_popup_records.clear()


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
		btn.custom_minimum_size = Vector2(220.0, 34.0)
		btn.text = "%s (%s)" % [dist_name, subtitle] if not subtitle.is_empty() else dist_name
		btn.pressed.connect(_on_district_btn_pressed.bind(dist_id))
		_map_buttons_box.add_child(btn)


func configure_playable_races(races: Array[Dictionary], active_race_id: String) -> void:
	_race_entries = races.duplicate(true)
	_active_race_id = active_race_id
	_race_buttons.clear()
	if _race_buttons_box == null:
		return
	for child: Node in _race_buttons_box.get_children():
		_race_buttons_box.remove_child(child)
		child.free()
	for r: Dictionary in _race_entries:
		var rid: String = str(r.get("id", ""))
		var btn := Button.new()
		btn.custom_minimum_size = Vector2(180.0, 30.0)
		btn.text = str(r.get("name_zh", rid))
		btn.pressed.connect(_on_race_btn_pressed.bind(rid))
		_race_buttons_box.add_child(btn)
		_race_buttons[rid] = btn
	set_active_race_highlight(_active_race_id)


func set_active_race_highlight(race_id: String) -> void:
	_active_race_id = race_id
	for r: Dictionary in _race_entries:
		var rid: String = str(r.get("id", ""))
		var btn_var: Variant = _race_buttons.get(rid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var btn: Button = btn_var as Button
			var zh: String = str(r.get("name_zh", rid))
			btn.text = ("[*] " + zh) if rid == _active_race_id else zh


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


func update_environment_and_buffs(
	biome_name: String,
	temperature_c: float,
	weather_label: String,
	active_buffs: Array[Dictionary]
) -> void:
	var env_text: String = "生态: %s | %.1f C | %s" % [biome_name, temperature_c, weather_label]
	if _env_status_label != null and _env_status_label.text != env_text:
		_env_status_label.text = env_text

	var ids: Array[String] = []
	var sig_parts: PackedStringArray = PackedStringArray()
	for b: Dictionary in active_buffs:
		var bid: String = str(b.get("id", ""))
		var lbl: String = str(b.get("label", bid))
		var rem: float = float(b.get("remaining_s", -1.0))
		ids.append(bid)
		sig_parts.append("%s:%d" % [lbl, int(round(rem))])
	_active_buff_ids = ids

	var next_sig: String = "|".join(sig_parts)
	if next_sig == _last_env_sig or _buff_row == null:
		return
	_last_env_sig = next_sig

	for child: Node in _buff_row.get_children():
		_buff_row.remove_child(child)
		child.free()

	if active_buffs.is_empty():
		var none_lbl := _make_label("状态: 平稳", 10, Color(0.66, 0.72, 0.76, 1.0))
		_buff_row.add_child(none_lbl)
		return

	for b: Dictionary in active_buffs:
		var chip := PanelContainer.new()
		chip.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var chip_col: Color = b.get("color", Color(0.32, 0.62, 0.44, 1.0)) as Color
		chip.add_theme_stylebox_override("panel", _make_panel_style(chip_col.darkened(0.62), chip_col, 6.0, 2.0))
		var lbl_txt: String = str(b.get("label", b.get("id", "Buff")))
		var rem: float = float(b.get("remaining_s", -1.0))
		if rem > 0.0:
			lbl_txt = "%s %ds" % [lbl_txt, int(ceil(rem))]
		var clbl := _make_label(lbl_txt, 10, Color(0.98, 0.96, 0.90, 1.0))
		chip.add_child(clbl)
		_buff_row.add_child(chip)


func get_env_status_text() -> String:
	return _env_status_label.text if _env_status_label != null else ""


func get_active_buff_ids() -> Array[String]:
	return _active_buff_ids.duplicate()


func update_lock_on_target(
	active: bool,
	target_name: String,
	hp: float,
	max_hp: float,
	element_status: String,
	screen_pos: Vector2,
	on_screen: bool = true
) -> void:
	_lock_reticle_visible = active
	if _lock_panel != null:
		_lock_panel.visible = active
	if _lock_reticle != null:
		_lock_reticle.visible = active and on_screen
		if active and on_screen:
			_lock_reticle.position = screen_pos - Vector2(18.0, 18.0)

	if not active:
		return
	if _lock_name_label != null:
		_lock_name_label.text = "[锁定] %s" % target_name
	if _lock_hp_bar != null:
		_lock_hp_bar.max_value = maxf(1.0, max_hp)
		_lock_hp_bar.value = clampf(hp, 0.0, maxf(1.0, max_hp))
	if _lock_status_label != null:
		var st_clean: String = element_status.strip_edges().to_upper()
		var hp_txt: String = "%d / %d" % [int(round(hp)), int(round(maxf(1.0, max_hp)))]
		_lock_status_label.text = ("%s | [%s]" % [hp_txt, st_clean]) if not st_clean.is_empty() and st_clean != "NORMAL" else hp_txt


func is_lock_on_visible() -> bool:
	return _lock_reticle_visible


func spawn_world_popup(
	world_pos: Vector3,
	text_val: String,
	color_val: Color = Color(1.0, 0.92, 0.48, 1.0),
	scale_mult: float = 1.0,
	camera: Camera3D = null
) -> Dictionary:
	var clean: String = text_val.strip_edges()
	if clean.is_empty():
		return {"ok": false}

	while _active_popups.size() >= MAX_ACTIVE_POPUPS:
		var oldest: Dictionary = _active_popups.pop_front() as Dictionary
		var old_lbl: Variant = oldest.get("label", null)
		if old_lbl is Node and is_instance_valid(old_lbl):
			if (old_lbl as Node).get_parent() != null:
				(old_lbl as Node).get_parent().remove_child(old_lbl as Node)
			(old_lbl as Node).free()

	var lbl := Label.new()
	lbl.text = clean
	lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var fsize: int = clampi(int(round(16.0 * clampf(scale_mult, 0.8, 1.8))), 13, 28)
	lbl.add_theme_font_size_override("font_size", fsize)
	lbl.add_theme_color_override("font_color", color_val)
	lbl.add_theme_color_override("font_outline_color", Color(0.04, 0.04, 0.06, 0.95))
	lbl.add_theme_constant_override("outline_size", 3)

	var screen_pt: Vector2 = _project_world_to_screen(world_pos, camera)
	var jitter_x: float = float((_recent_popup_records.size() % 5) - 2) * 14.0
	lbl.position = screen_pt + Vector2(jitter_x - 40.0, -18.0)

	if _popup_layer != null:
		_popup_layer.add_child(lbl)

	var rec: Dictionary = {
		"label": lbl,
		"world_pos": world_pos,
		"text": clean,
		"age": 0.0,
		"duration": 1.05,
		"camera": camera,
		"jitter_x": jitter_x,
		"color": color_val,
	}
	_active_popups.append(rec)

	_recent_popup_records.append({
		"text": clean,
		"world_pos": world_pos,
		"color": color_val,
	})
	while _recent_popup_records.size() > 24:
		_recent_popup_records.remove_at(0)

	return {"ok": true, "text": clean, "active_count": _active_popups.size()}


func get_active_popup_count() -> int:
	return _active_popups.size()


func get_recent_popups() -> Array[Dictionary]:
	return _recent_popup_records.duplicate(true)


func _project_world_to_screen(world_pos: Vector3, camera: Camera3D) -> Vector2:
	var vp: Viewport = get_viewport()
	var vp_size: Vector2 = vp.get_visible_rect().size if vp != null else Vector2(1280.0, 720.0)
	if vp_size.x <= 1.0 or vp_size.y <= 1.0:
		vp_size = Vector2(1280.0, 720.0)
	if camera != null and is_instance_valid(camera) and not camera.is_position_behind(world_pos):
		return camera.unproject_position(world_pos)
	return Vector2(vp_size.x * 0.5, vp_size.y * 0.42)


func _step_floating_popups(delta: float) -> void:
	if _active_popups.is_empty():
		return
	var kept: Array[Dictionary] = []
	for rec: Dictionary in _active_popups:
		var lbl_var: Variant = rec.get("label", null)
		if not (lbl_var is Label) or not is_instance_valid(lbl_var):
			continue
		var lbl: Label = lbl_var as Label
		var age: float = float(rec["age"]) + delta
		var dur: float = float(rec["duration"])
		if age >= dur:
			if lbl.get_parent() != null:
				lbl.get_parent().remove_child(lbl)
			lbl.free()
			continue
		rec["age"] = age
		var t: float = clampf(age / maxf(dur, 0.1), 0.0, 1.0)
		var cam_var: Variant = rec.get("camera", null)
		var cam: Camera3D = cam_var as Camera3D if (cam_var is Camera3D and is_instance_valid(cam_var)) else null
		var wpos: Vector3 = (rec["world_pos"] as Vector3) + Vector3(0.0, t * 0.95, 0.0)
		var sp: Vector2 = _project_world_to_screen(wpos, cam)
		lbl.position = sp + Vector2(float(rec["jitter_x"]) - 40.0, -18.0 - t * 44.0)
		var alpha: float = 1.0 if t < 0.65 else clampf(1.0 - (t - 0.65) / 0.35, 0.0, 1.0)
		lbl.modulate.a = alpha
		kept.append(rec)
	_active_popups = kept


func _clear_floating_popups() -> void:
	for rec: Dictionary in _active_popups:
		var lbl_var: Variant = rec.get("label", null)
		if lbl_var is Node and is_instance_valid(lbl_var):
			if (lbl_var as Node).get_parent() != null:
				(lbl_var as Node).get_parent().remove_child(lbl_var as Node)
			(lbl_var as Node).free()
	_active_popups.clear()


func open_npc_dialogue(npc_data: Dictionary) -> void:
	_dialogue_context = npc_data.duplicate(true)
	_dialogue_open = true
	if _dialogue_panel != null:
		_dialogue_panel.visible = true
	if _dialogue_speaker_label != null:
		var speaker: String = str(npc_data.get("name_zh", npc_data.get("label", "城镇居民")))
		var role_str: String = str(npc_data.get("role", "npc"))
		var fac_zh: String = str(npc_data.get("faction_zh", "")).strip_edges()
		var fac_tier: String = str(npc_data.get("faction_tier_zh", "")).strip_edges()
		var shift_zh: String = str(npc_data.get("shift_label_zh", "")).strip_edges()
		var meta_parts: PackedStringArray = PackedStringArray()
		if not fac_zh.is_empty():
			meta_parts.append("%s/%s" % [fac_zh, fac_tier] if not fac_tier.is_empty() else fac_zh)
		if not shift_zh.is_empty():
			meta_parts.append(shift_zh)
		var extra_tag: String = (" | " + " | ".join(meta_parts)) if not meta_parts.is_empty() else ""
		_dialogue_speaker_label.text = "%s (%s)%s  [1/2/3/4 快捷回应 | Esc 关闭]" % [speaker, role_str, extra_tag]
	if _dialogue_line_label != null:
		_dialogue_line_label.text = str(npc_data.get("dialogue_line", npc_data.get("greeting_zh", "...")))

	var raw_choices: Variant = npc_data.get("choices", null)
	if raw_choices is Array and not (raw_choices as Array).is_empty():
		var norm_choices: Array[Dictionary] = []
		for ch_raw: Variant in (raw_choices as Array):
			if ch_raw is Dictionary:
				var chd: Dictionary = ch_raw as Dictionary
				var cid: String = str(chd.get("option_id", chd.get("id", "talk")))
				var lbl: String = str(chd.get("label_zh", chd.get("label", cid)))
				norm_choices.append({"id": cid, "option_id": cid, "label": lbl})
		_rebuild_dialogue_choice_buttons(norm_choices)
		return

	var choices: Array[Dictionary] = [
		{"id": "talk", "label": "继续交谈"},
	]
	var quest: Dictionary = npc_data.get("quest", {}) as Dictionary
	if not quest.is_empty():
		var q_done: bool = bool(npc_data.get("quest_completed", false))
		var q_label: String = "交付委托" if q_done else "接取/推进委托"
		choices.append({"id": "quest", "label": q_label})
	var trades: Array = npc_data.get("trade_offers", []) as Array
	if not trades.is_empty():
		choices.append({"id": "trade", "label": "交易补给"})
	var crafts: Array = npc_data.get("craft_recipes", []) as Array
	if not crafts.is_empty():
		choices.append({"id": "craft", "label": "铁砧锻造"})
	_rebuild_dialogue_choice_buttons(choices)


func update_npc_dialogue_response(response_text: String, next_choices: Array = []) -> void:
	if not _dialogue_open:
		return
	if _dialogue_line_label != null and not response_text.strip_edges().is_empty():
		_dialogue_line_label.text = response_text
	if not next_choices.is_empty():
		var norm_choices: Array[Dictionary] = []
		for ch_raw: Variant in next_choices:
			if ch_raw is Dictionary:
				var chd: Dictionary = ch_raw as Dictionary
				var cid: String = str(chd.get("option_id", chd.get("id", "talk")))
				var lbl: String = str(chd.get("label_zh", chd.get("label", cid)))
				norm_choices.append({"id": cid, "option_id": cid, "label": lbl})
		if not norm_choices.is_empty():
			_rebuild_dialogue_choice_buttons(norm_choices)


func _rebuild_dialogue_choice_buttons(choices: Array[Dictionary]) -> void:
	_dialogue_choices.clear()
	if _dialogue_choices_row != null:
		for child: Node in _dialogue_choices_row.get_children():
			_dialogue_choices_row.remove_child(child)
			child.free()

	for i: int in range(choices.size()):
		var ch: Dictionary = choices[i].duplicate(true)
		ch["hotkey"] = i + 1
		_dialogue_choices.append(ch)
		if _dialogue_choices_row != null:
			var btn := Button.new()
			btn.text = "[%d] %s" % [i + 1, str(ch["label"])]
			btn.pressed.connect(_on_dialogue_choice_pressed.bind(str(ch["id"])))
			_dialogue_choices_row.add_child(btn)

	if _dialogue_choices_row != null:
		var esc_btn := Button.new()
		esc_btn.text = "[Esc] 离开"
		esc_btn.pressed.connect(close_npc_dialogue)
		_dialogue_choices_row.add_child(esc_btn)


func close_npc_dialogue() -> void:
	_dialogue_open = false
	_dialogue_context.clear()
	_dialogue_choices.clear()
	if _dialogue_panel != null:
		_dialogue_panel.visible = false


func is_npc_dialogue_open() -> bool:
	return _dialogue_open


func get_dialogue_choice_count() -> int:
	return _dialogue_choices.size()


func trigger_dialogue_choice_index(idx_1_based: int) -> bool:
	if not _dialogue_open:
		return false
	var idx: int = idx_1_based - 1
	if idx < 0 or idx >= _dialogue_choices.size():
		return false
	var choice_id: String = str(_dialogue_choices[idx].get("id", "talk"))
	_on_dialogue_choice_pressed(choice_id)
	return true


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
	if _bucket_liters_bar != null:
		_bucket_liters_bar.max_value = 28.0
		_bucket_liters_bar.value = clampf(bucket_liters, 0.0, 28.0)
		_bucket_liters_bar.visible = (_active_slot == 2 or bucket_liters > 0.05)
	if absf(bucket_liters - _bucket_liters_hint) > 0.02:
		_bucket_liters_hint = bucket_liters
		_refresh_hotbar_visuals()


func set_active_hotbar_slot(slot_index: int) -> void:
	_active_slot = clampi(slot_index, 1, HOTBAR_DEFS.size())
	_refresh_hotbar_visuals()
	if _bucket_liters_bar != null:
		_bucket_liters_bar.visible = (_active_slot == 2 or _bucket_liters_hint > 0.05)


func get_active_hotbar_slot() -> int:
	return _active_slot


func update_interaction_prompt(label: String, meta: Dictionary) -> void:
	if _interact_panel == null or _interact_label == null:
		return
	var clean: String = label.strip_edges()
	var formatted: String = str(meta.get("formatted_prompt", "")).strip_edges()
	if clean.is_empty() and formatted.is_empty():
		_interact_panel.visible = false
		return
	if not formatted.is_empty():
		_interact_label.text = formatted
	else:
		var hint: String = str(meta.get("interactable_hint", "按 E 交互"))
		_interact_label.text = "[E] %s - %s" % [clean, hint]
	_interact_panel.visible = true


func get_interaction_prompt_text() -> String:
	if _interact_panel != null and _interact_panel.visible and _interact_label != null:
		return _interact_label.text
	return ""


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


func update_macro_and_society_journal(
	macro_summary: Dictionary,
	factions: Dictionary,
	rumors: Array
) -> void:
	if _macro_journal_text != null:
		if macro_summary.is_empty():
			_macro_journal_text.text = "战役与深井: 就绪"
		else:
			var lines: PackedStringArray = PackedStringArray()
			var explain_var: Variant = macro_summary.get("explain_lines", [])
			if explain_var is Array and not (explain_var as Array).is_empty():
				for item: Variant in (explain_var as Array):
					lines.append(str(item))
			else:
				var ch_title: String = str(macro_summary.get("chapter_title_zh", "第一章"))
				var wf: Dictionary = macro_summary.get("warfront_status", {}) as Dictionary
				var cp: Dictionary = macro_summary.get("companion_party", {}) as Dictionary
				var dw: Dictionary = macro_summary.get("deepwell_status", {}) as Dictionary
				lines.append("战役章节: %s (第 %d 日)" % [ch_title, int(macro_summary.get("day", 0))])
				lines.append("前线态势: %s | 压力 %d | 补给 %d" % [
					str(wf.get("stance", "hostile")),
					int(wf.get("frontier_pressure_pm", 0)),
					int(wf.get("supply_stock", 0)),
				])
				lines.append("同伴编队: %d 人 | 阵型 %s | 战术 %s | 深井第 %d 层" % [
					int(cp.get("party_size", 1)),
					str(cp.get("formation", "vanguard")),
					str(cp.get("tactic_order", "follow")),
					int(dw.get("current_floor", 0)),
				])
			_macro_journal_text.text = "战役/战线/深井:\n" + "\n".join(lines)

	if _society_journal_text != null:
		var f_parts: PackedStringArray = PackedStringArray()
		var fkeys: Array = factions.keys()
		fkeys.sort()
		for fk: Variant in fkeys:
			var fd_raw: Variant = factions.get(fk, null)
			if fd_raw is Dictionary:
				var fd: Dictionary = fd_raw as Dictionary
				f_parts.append("%s:%d(%s)" % [
					str(fd.get("name_zh", str(fk))),
					int(fd.get("standing", 0)),
					str(fd.get("tier_zh", "中立")),
				])
		var f_line: String = "城邦势力声望: " + (" | ".join(f_parts) if not f_parts.is_empty() else "初始化中")
		var r_lines: PackedStringArray = PackedStringArray()
		for i: int in range(mini(2, rumors.size())):
			var r_raw: Variant = rumors[i]
			if r_raw is Dictionary:
				var rd: Dictionary = r_raw as Dictionary
				r_lines.append("  - %s (可信度 %.0f%%)" % [
					str(rd.get("headline_zh", "")),
					clampf(float(rd.get("confidence", 1.0)) * 100.0, 0.0, 100.0),
				])
		var r_block: String = ("城内传闻:\n" + "\n".join(r_lines)) if not r_lines.is_empty() else "城内传闻: 暂无新动向"
		_society_journal_text.text = f_line + "\n" + r_block


func get_macro_journal_text() -> String:
	return _macro_journal_text.text if _macro_journal_text != null else ""


func get_society_journal_text() -> String:
	return _society_journal_text.text if _society_journal_text != null else ""


func update_station_panel(station_data: Dictionary, estate_status: Dictionary = {}) -> void:
	if _station_info_label == null:
		return
	if station_data.is_empty():
		var est_name: String = str(estate_status.get("name_zh", "学徒工棚"))
		var est_tier: int = int(estate_status.get("tier", 1))
		var tax_pct: float = float(estate_status.get("effective_tax_bps", 500)) / 100.0
		_station_info_label.text = "工坊产业: T%d %s (有效税率 %.1f%%) | 靠近四类专业工位按 E 切换专属配方与行情" % [est_tier, est_name, tax_pct]
		return

	var st_name: String = str(station_data.get("name_zh", station_data.get("station_type", "工坊")))
	var prof_lvl: int = int(station_data.get("profession_level", 1))
	var tool_st: Dictionary = station_data.get("tool_state", {}) as Dictionary
	var est: Dictionary = station_data.get("estate", estate_status) as Dictionary
	var info_lines: PackedStringArray = PackedStringArray([
		"当前工位: %s | 副职 Lv.%d | 工具耐久 %d/%d | 产业 T%d %s" % [
			st_name,
			prof_lvl,
			int(tool_st.get("durability", 100)),
			int(tool_st.get("max_durability", 100)),
			int(est.get("tier", 1)),
			str(est.get("name_zh", "学徒工棚")),
		],
	])

	var m_board: Array = station_data.get("market_board", []) as Array
	if not m_board.is_empty():
		var m_parts: PackedStringArray = PackedStringArray()
		for i: int in range(mini(4, m_board.size())):
			var entry: Dictionary = m_board[i] as Dictionary
			m_parts.append("%s 买%d/卖%d" % [
				str(entry.get("name_zh", entry.get("item_id", ""))),
				int(entry.get("buy_price", 0)),
				int(entry.get("sell_price", 0)),
			])
		info_lines.append("四区行情: " + " | ".join(m_parts))

	_station_info_label.text = "\n".join(info_lines)

	if _station_recipes_box != null:
		for child: Node in _station_recipes_box.get_children():
			_station_recipes_box.remove_child(child)
			child.free()
		var recipes: Array = station_data.get("recipes", []) as Array
		for r_raw: Variant in recipes:
			if r_raw is Dictionary:
				var r: Dictionary = r_raw as Dictionary
				var rbtn := Button.new()
				var rid: String = str(r.get("recipe_id", ""))
				var can_c: bool = bool(r.get("can_craft", false))
				rbtn.text = "[%s] %s -> %s x%d (费 %d铜)" % [
					"可制" if can_c else "缺料",
					str(r.get("name_zh", rid)),
					str(r.get("output_item", "")),
					int(r.get("output_qty", 1)),
					int(r.get("coin_fee", 0)),
				]
				rbtn.pressed.connect(_on_craft_btn_pressed.bind(rid))
				_station_recipes_box.add_child(rbtn)


func get_station_info_text() -> String:
	return _station_info_label.text if _station_info_label != null else ""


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
	if _dialogue_open:
		close_npc_dialogue()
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
				_modal_title_label.text = "王城 6 大城区传送 & 6 族角色切换 [M / Esc 关闭]"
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

	_popup_layer = Control.new()
	_popup_layer.name = "FloatingPopupLayer"
	_popup_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	_popup_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_popup_layer)

	_build_top_left_bar()
	_build_env_and_buff_bar()
	_build_top_right_telemetry()
	_build_lock_on_hud()
	_build_center_elements()
	_build_npc_dialogue_bar()
	_build_bottom_hotbar()
	_build_bottom_left_log()
	_build_modal_panels()


func _build_top_left_bar() -> void:
	var panel := PanelContainer.new()
	panel.name = "TopLeftBar"
	panel.offset_left = 14.0
	panel.offset_top = 14.0
	panel.offset_right = 342.0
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


func _build_env_and_buff_bar() -> void:
	_env_status_panel = PanelContainer.new()
	_env_status_panel.name = "EnvAndBuffBar"
	_env_status_panel.offset_left = 14.0
	_env_status_panel.offset_top = 172.0
	_env_status_panel.offset_right = 376.0
	_env_status_panel.offset_bottom = 228.0
	_env_status_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_env_status_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.06, 0.08, 0.11, 0.82), Color(0.36, 0.52, 0.58, 0.82), 8.0, 5.0))
	_root.add_child(_env_status_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 4)
	_env_status_panel.add_child(vbox)

	_env_status_label = _make_label("生态: 港湾峡谷 | 18.0 C | 晴朗", 11, Color(0.78, 0.92, 0.94, 1.0))
	vbox.add_child(_env_status_label)

	_buff_row = HBoxContainer.new()
	_buff_row.add_theme_constant_override("separation", 5)
	_buff_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(_buff_row)
	_buff_row.add_child(_make_label("状态: 平稳", 10, Color(0.66, 0.72, 0.76, 1.0)))


func _build_top_right_telemetry() -> void:
	var panel := PanelContainer.new()
	panel.name = "TopRightTelemetry"
	panel.anchor_left = 1.0
	panel.anchor_right = 1.0
	panel.offset_left = -444.0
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

	_shortcut_label = _make_label("[F1]帮助 [J]日志 [I]背包 [M]传送 [F7]换族 [中键/R]锁敌 [F5/F9]存取", 10, Color(0.74, 0.76, 0.78, 1.0))
	vbox.add_child(_shortcut_label)


func _build_lock_on_hud() -> void:
	_lock_panel = PanelContainer.new()
	_lock_panel.name = "TargetLockPanel"
	_lock_panel.anchor_left = 0.5
	_lock_panel.anchor_right = 0.5
	_lock_panel.offset_left = -165.0
	_lock_panel.offset_top = 64.0
	_lock_panel.offset_right = 165.0
	_lock_panel.offset_bottom = 120.0
	_lock_panel.visible = false
	_lock_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_lock_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.14, 0.07, 0.07, 0.90), Color(0.96, 0.42, 0.28, 0.94), 10.0, 6.0))
	_root.add_child(_lock_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 3)
	_lock_panel.add_child(vbox)

	var hdr := HBoxContainer.new()
	vbox.add_child(hdr)
	_lock_name_label = _make_label("[锁定] 目标", 12, Color(1.0, 0.88, 0.74, 1.0))
	_lock_name_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr.add_child(_lock_name_label)
	_lock_status_label = _make_label("100 / 100", 11, Color(0.94, 0.76, 0.52, 1.0))
	hdr.add_child(_lock_status_label)

	_lock_hp_bar = _make_bar(Color(0.88, 0.24, 0.18, 1.0))
	vbox.add_child(_lock_hp_bar)

	_lock_reticle = PanelContainer.new()
	_lock_reticle.name = "TargetReticle"
	_lock_reticle.custom_minimum_size = Vector2(36.0, 36.0)
	_lock_reticle.visible = false
	_lock_reticle.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_lock_reticle.add_theme_stylebox_override("panel", _make_panel_style(Color(0.0, 0.0, 0.0, 0.0), Color(1.0, 0.78, 0.26, 0.96), 2.0, 2.0))
	var rlbl := _make_label("+", 16, Color(1.0, 0.84, 0.34, 1.0))
	rlbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rlbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_lock_reticle.add_child(rlbl)
	_root.add_child(_lock_reticle)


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
	_toast_panel.offset_left = -260.0
	_toast_panel.offset_top = 18.0
	_toast_panel.offset_right = 260.0
	_toast_panel.offset_bottom = 56.0
	_toast_panel.visible = false
	_toast_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_toast_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.14, 0.11, 0.08, 0.94), Color(0.95, 0.74, 0.34, 0.96)))
	_root.add_child(_toast_panel)

	_toast_label = _make_label("", 13, Color(1.0, 0.94, 0.78, 1.0))
	_toast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_toast_panel.add_child(_toast_label)


func _build_npc_dialogue_bar() -> void:
	_dialogue_panel = PanelContainer.new()
	_dialogue_panel.name = "NpcDialogueBar"
	_dialogue_panel.anchor_left = 0.5
	_dialogue_panel.anchor_right = 0.5
	_dialogue_panel.anchor_top = 1.0
	_dialogue_panel.anchor_bottom = 1.0
	_dialogue_panel.offset_left = -330.0
	_dialogue_panel.offset_top = -248.0
	_dialogue_panel.offset_right = 330.0
	_dialogue_panel.offset_bottom = -126.0
	_dialogue_panel.visible = false
	_dialogue_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.08, 0.09, 0.12, 0.94), Color(0.92, 0.74, 0.36, 0.96), 14.0, 10.0))
	_root.add_child(_dialogue_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 6)
	_dialogue_panel.add_child(vbox)

	_dialogue_speaker_label = _make_label("NPC 对话", 13, Color(0.98, 0.84, 0.50, 1.0))
	vbox.add_child(_dialogue_speaker_label)

	_dialogue_line_label = _make_label("", 13, Color(0.94, 0.92, 0.86, 1.0))
	_dialogue_line_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vbox.add_child(_dialogue_line_label)

	_dialogue_choices_row = HBoxContainer.new()
	_dialogue_choices_row.add_theme_constant_override("separation", 8)
	vbox.add_child(_dialogue_choices_row)


func _build_bottom_hotbar() -> void:
	var holder := VBoxContainer.new()
	holder.name = "BottomCenterHotbar"
	holder.anchor_left = 0.5
	holder.anchor_right = 0.5
	holder.anchor_top = 1.0
	holder.anchor_bottom = 1.0
	holder.offset_left = -316.0
	holder.offset_top = -124.0
	holder.offset_right = 316.0
	holder.offset_bottom = -14.0
	holder.alignment = BoxContainer.ALIGNMENT_END
	holder.add_theme_constant_override("separation", 5)
	holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(holder)

	_interact_panel = PanelContainer.new()
	_interact_panel.name = "InteractPromptPanel"
	_interact_panel.visible = false
	_interact_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_interact_panel.add_theme_stylebox_override("panel", _make_panel_style(Color(0.14, 0.12, 0.08, 0.94), Color(0.98, 0.78, 0.36, 0.98)))
	holder.add_child(_interact_panel)

	_interact_label = _make_label("[E] 交互", 13, Color(1.0, 0.94, 0.78, 1.0))
	_interact_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_interact_panel.add_child(_interact_label)

	_bucket_liters_bar = _make_bar(Color(0.24, 0.68, 0.96, 1.0))
	_bucket_liters_bar.max_value = 28.0
	_bucket_liters_bar.value = 0.0
	_bucket_liters_bar.custom_minimum_size = Vector2(220.0, 7.0)
	_bucket_liters_bar.visible = false
	holder.add_child(_bucket_liters_bar)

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
	_modal_backdrop.offset_left = -330.0
	_modal_backdrop.offset_top = -255.0
	_modal_backdrop.offset_right = 330.0
	_modal_backdrop.offset_bottom = 255.0
	_modal_backdrop.visible = false
	_modal_backdrop.add_theme_stylebox_override("panel", _make_panel_style(Color(0.07, 0.08, 0.11, 0.95), Color(0.76, 0.60, 0.32, 0.95), 18.0, 14.0))
	_root.add_child(_modal_backdrop)

	_modal_body_stack = VBoxContainer.new()
	_modal_body_stack.add_theme_constant_override("separation", 8)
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
	_journal_box.add_theme_constant_override("separation", 6)
	_journal_box.visible = false
	_modal_body_stack.add_child(_journal_box)
	_journal_text = _make_label("暂无任务", 12, Color(0.92, 0.90, 0.84, 1.0))
	_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_journal_box.add_child(_journal_text)
	_macro_journal_text = _make_label("战役与深井: 就绪", 11, Color(0.96, 0.86, 0.62, 1.0))
	_macro_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_journal_box.add_child(_macro_journal_text)
	_society_journal_text = _make_label("城邦势力与传闻: 就绪", 11, Color(0.76, 0.92, 0.78, 1.0))
	_society_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_journal_box.add_child(_society_journal_text)
	_explain_text = _make_label("权威仿真轨迹: 就绪", 11, Color(0.72, 0.86, 0.94, 1.0))
	_explain_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_journal_box.add_child(_explain_text)

	# 2. Inventory / Crafting Panel
	_inventory_box = VBoxContainer.new()
	_inventory_box.add_theme_constant_override("separation", 6)
	_inventory_box.visible = false
	_modal_body_stack.add_child(_inventory_box)
	_inventory_text = _make_label("铜币: 25", 12, Color(0.94, 0.90, 0.82, 1.0))
	_inventory_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_inventory_box.add_child(_inventory_text)
	_station_info_label = _make_label("工坊产业: T1 学徒工棚", 11, Color(0.78, 0.92, 0.96, 1.0))
	_station_info_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_inventory_box.add_child(_station_info_label)
	var craft_hdr := _make_label("快速合成与淬火:", 12, Color(0.96, 0.82, 0.48, 1.0))
	_inventory_box.add_child(craft_hdr)
	for rec: Dictionary in CRAFT_RECIPES:
		var cbtn := Button.new()
		cbtn.text = str(rec["label"])
		cbtn.pressed.connect(_on_craft_btn_pressed.bind(str(rec["id"])))
		_inventory_box.add_child(cbtn)
	_station_recipes_box = VBoxContainer.new()
	_station_recipes_box.add_theme_constant_override("separation", 4)
	_inventory_box.add_child(_station_recipes_box)

	# 3. District Fast-Travel Map + 6-Race Character Switcher Panel
	_map_box = VBoxContainer.new()
	_map_box.add_theme_constant_override("separation", 8)
	_map_box.visible = false
	_modal_body_stack.add_child(_map_box)
	_map_buttons_box = GridContainer.new()
	_map_buttons_box.columns = 2
	_map_buttons_box.add_theme_constant_override("h_separation", 8)
	_map_buttons_box.add_theme_constant_override("v_separation", 6)
	_map_box.add_child(_map_buttons_box)

	var race_hdr := _make_label("即时切换 6 族主角外观与起始着装 [F7 快捷轮换]:", 12, Color(0.96, 0.82, 0.48, 1.0))
	_map_box.add_child(race_hdr)
	_race_buttons_box = GridContainer.new()
	_race_buttons_box.columns = 3
	_race_buttons_box.add_theme_constant_override("h_separation", 6)
	_race_buttons_box.add_theme_constant_override("v_separation", 5)
	_map_box.add_child(_race_buttons_box)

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
		"移动与视角 (零延迟输入缓冲 / 0.12s土狼跳 / 0.55m自动登梯):\n" +
		"  WASD 移动 | Shift 冲刺 | Space 跳跃 | Ctrl / C 翻滚闪避 (可取消攻击后摇)\n" +
		"  V 切换镜头 (第一人称/越肩/标准/战术) | Tab 锁定或释放鼠标视角\n\n" +
		"动作、魔法与水力交互:\n" +
		"  1 晨曦长剑 | 2 橡木水桶 | 3 涌泉水术 | 4 烬焰火术 | 5 霜晶冰术\n" +
		"  左键 主动作/斩击/接水/施法 | 右键 格挡/倒水 | 鼠标中键 或 R/Q 软锁定敌对目标\n" +
		"  E 磁吸交互 (NPC/水桶/木门/宝箱/工坊/水闸) | 对话框内 1/2/3/4 快捷回应 | G 开关水闸 | T 切换实时/回合\n\n" +
		"世界、种族、画质与存档:\n" +
		"  F6 轮巡传送 6 大城区 | M 地图传送与 6 族切换 | F7 即时切换 6 族角色\n" +
		"  J 日志 | I 背包工坊 | F2 切换画质 (Low/Medium/High/Ultra) | F5 快速保存 | F9 读取存档",
		12,
		Color(0.90, 0.90, 0.86, 1.0)
	)
	help_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_help_box.add_child(help_lbl)


func _on_district_btn_pressed(district_id: String) -> void:
	close_panels()
	district_fast_travel_requested.emit(district_id)


func _on_race_btn_pressed(race_id: String) -> void:
	race_selected.emit(race_id)


func _on_craft_btn_pressed(recipe_id: String) -> void:
	craft_recipe_requested.emit(recipe_id)


func _on_dialogue_choice_pressed(choice_id: String) -> void:
	var ctx: Dictionary = _dialogue_context.duplicate(true)
	dialogue_choice_selected.emit(choice_id, ctx)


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

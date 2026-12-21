class_name SeedGamePanels
extends Control

## Playable modal game UI panels for The Seed (WP-V02-D / seed_ui_and_sdk).
## Provides 5 full-featured translucent-glass game panels + Help tab:
## - [I] 背包与换装 (inventory)
## - [C] 角色属性 / 主职业 / 副职业 / 进化 (character)
## - [M] 世界大地图与 6 区传送 & 6 族换装 (map)
## - [J] 任务与阵营声望日志 (journal)
## - [K] 锻造 / 炼金 / 烹饪工坊 (workshop)
## - [F1] 操作说明与快捷键 (help)
## Handles clean keyboard/mouse navigation and mouse-capture pause/restore.

signal panel_visibility_changed(is_open: bool, panel_name: String)
signal district_fast_travel_requested(district_id: String)
signal craft_recipe_requested(recipe_id: String)
signal weather_cycle_requested()
signal day_night_jump_requested()
signal quality_cycle_requested()
signal quick_save_requested()
signal quick_load_requested()
signal return_to_menu_requested()
signal race_selected(race_id: String)
signal equipment_changed(slot_name: String, item_id: String)
signal profession_changed(kind: String, prof_id: String)
signal quest_tracked_changed(quest_id: String)

const PANEL_TABS: Array[Dictionary] = [
	{"id": "inventory", "hotkey": "I", "label_zh": "背包换装"},
	{"id": "character", "hotkey": "C", "label_zh": "角色进化"},
	{"id": "map", "hotkey": "M", "label_zh": "世界地图"},
	{"id": "journal", "hotkey": "J", "label_zh": "任务声望"},
	{"id": "workshop", "hotkey": "K", "label_zh": "工坊制作"},
	{"id": "help", "hotkey": "F1", "label_zh": "操作指南"},
]

const MAIN_CLASSES: Array[Dictionary] = [
	{"id": "class_bladesinger", "name_zh": "剑咏者", "tag": "近战/元素剑技", "bonus": "力量+2 智力+2"},
	{"id": "class_hydromancer", "name_zh": "秘法水师", "tag": "流体操控/冰蒸汽", "bonus": "智力+3 感知+1"},
	{"id": "class_cinder_warden", "name_zh": "烬冠铁卫", "tag": "重盾/壁炉战吼", "bonus": "体质+3 力量+1"},
	{"id": "class_wilds_ranger", "name_zh": "荒野游侠", "tag": "追踪/弓术陷阱", "bonus": "敏捷+3 感知+1"},
]

const SUB_PROFESSIONS: Array[Dictionary] = [
	{"id": "prof_smithing", "name_zh": "锻造工匠", "level": 2, "xp": 140, "next_xp": 250},
	{"id": "prof_alchemy", "name_zh": "炼金术士", "level": 1, "xp": 65, "next_xp": 180},
	{"id": "prof_cooking", "name_zh": "旅店大厨", "level": 2, "xp": 110, "next_xp": 220},
	{"id": "prof_mining", "name_zh": "采矿勘探", "level": 1, "xp": 90, "next_xp": 180},
]

const EQUIP_SLOTS: Array[Dictionary] = [
	{"slot": "main_hand", "label_zh": "主手武器", "options": ["晨曦长剑", "淬火阔剑", "精铁矿镐"]},
	{"slot": "off_hand", "label_zh": "副手器物", "options": ["橡木水桶", "烬火提灯", "铜纹圆盾"]},
	{"slot": "head", "label_zh": "头部装束", "options": ["旅人兜帽", "铜砧护目镜", "晨星头环"]},
	{"slot": "torso", "label_zh": "上装服饰", "options": ["日冠执政礼服", "铜砧铆钉锻袍", "轻足游侠短衫"]},
	{"slot": "cloak", "label_zh": "披风斗篷", "options": ["晨星纹章半披风", "荒野防雨斗篷", "卸下"]},
	{"slot": "legs", "label_zh": "下装长裤", "options": ["行者粗呢长裤", "锻炉防火护腿"]},
	{"slot": "boots", "label_zh": "足部战靴", "options": ["加固皮靴", "涉水防滑靴"]},
	{"slot": "amulet", "label_zh": "饰品护符", "options": ["初火徽记", "水脉琉璃坠"]},
]

const WORKSHOP_RECIPES: Dictionary = {
	"forge_anvil": [
		{"recipe_id": "quenched_blade", "name_zh": "淬火锻刃", "ingredients": "铁锭x1 + 水样x1", "output_item": "剑击威力+20%", "output_qty": 1, "coin_fee": 0, "effect": "Blade Quenched"},
		{"recipe_id": "ember_lantern", "name_zh": "烬火提灯", "ingredients": "余烬结晶x1 + 铁锭x1", "output_item": "烬火提灯 / 铜币+30", "output_qty": 1, "coin_fee": 0, "effect": "照明驱寒"},
		{"recipe_id": "iron_pickaxe_reinforce", "name_zh": "精铁矿镐加固", "ingredients": "铁矿x2 + 木材x1", "output_item": "精铁矿镐", "output_qty": 1, "coin_fee": 8, "effect": "采矿效率+25%"},
	],
	"alchemy_bench": [
		{"recipe_id": "hydro_tonic", "name_zh": "涌泉魔力药剂", "ingredients": "草药x2 + 水样x1", "output_item": "魔力药剂", "output_qty": 2, "coin_fee": 5, "effect": "魔力+55"},
		{"recipe_id": "frost_ward_salve", "name_zh": "霜晶抗寒膏", "ingredients": "霜晶碎片x1 + 草药x1", "output_item": "抗寒药膏", "output_qty": 1, "coin_fee": 6, "effect": "耐寒+180s"},
		{"recipe_id": "ember_oil", "name_zh": "余烬附魔火油", "ingredients": "余烬结晶x1 + 草药x1", "output_item": "附魔火油", "output_qty": 1, "coin_fee": 10, "effect": "火伤+15%"},
	],
	"cooking_hearth": [
		{"recipe_id": "hearth_bread", "name_zh": "烘烤麦饼", "ingredients": "面粉x1 + 水样x1", "output_item": "热麦饼", "output_qty": 1, "coin_fee": 0, "effect": "生命+35 & 饱腹"},
		{"recipe_id": "venison_stew", "name_zh": "荒野鹿肉炖汤", "ingredients": "鹿肉x1 + 草药x1 + 水样x1", "output_item": "鹿肉炖汤", "output_qty": 1, "coin_fee": 4, "effect": "生命上限+20 & 暖意"},
		{"recipe_id": "spiced_flatbread", "name_zh": "香料行军饼", "ingredients": "面粉x1 + 草药x1", "output_item": "行军干粮", "output_qty": 2, "coin_fee": 2, "effect": "精力恢复+30%"},
	],
}


class WorldMapCanvas extends Control:
	var districts: Array[Dictionary] = []
	var active_district_id: String = "hydro_mill"
	var player_pos: Vector3 = Vector3(-324.0, 34.0, -468.0)
	var heading_deg: float = 0.0

	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 10.0 or sz.y < 10.0:
			return
		# Deep maritime parchment/glass terrain backdrop
		draw_rect(Rect2(Vector2.ZERO, sz), Color(0.055, 0.085, 0.125, 0.94), true)
		# Southern bay water band
		draw_rect(Rect2(Vector2(0.0, sz.y * 0.72), Vector2(sz.x, sz.y * 0.28)), Color(0.08, 0.22, 0.34, 0.88), true)
		# Stepped capital terrace rings
		var cx: float = sz.x * 0.52
		var cy: float = sz.y * 0.44
		draw_arc(Vector2(cx, cy), sz.y * 0.40, 0.0, TAU, 48, Color(0.32, 0.42, 0.50, 0.42), 1.5, true)
		draw_arc(Vector2(cx, cy), sz.y * 0.27, 0.0, TAU, 48, Color(0.48, 0.56, 0.62, 0.50), 1.5, true)
		draw_arc(Vector2(cx, cy), sz.y * 0.15, 0.0, TAU, 36, Color(0.82, 0.68, 0.38, 0.62), 2.0, true)
		# Hydro-mill canal line flowing to harbor
		var canal_pts := PackedVector2Array([
			Vector2(sz.x * 0.28, sz.y * 0.52),
			Vector2(sz.x * 0.35, sz.y * 0.63),
			Vector2(sz.x * 0.44, sz.y * 0.78),
		])
		draw_polyline(canal_pts, Color(0.24, 0.70, 0.96, 0.86), 3.0, true)
		# Royal road connecting harbor -> market -> guild -> citadel
		var road_pts := PackedVector2Array([
			Vector2(sz.x * 0.44, sz.y * 0.76),
			Vector2(sz.x * 0.54, sz.y * 0.58),
			Vector2(sz.x * 0.46, sz.y * 0.41),
			Vector2(sz.x * 0.58, sz.y * 0.24),
		])
		draw_polyline(road_pts, Color(0.84, 0.76, 0.56, 0.55), 2.0, true)

		# District pins
		var pin_coords: Dictionary = {
			"hydro_mill": Vector2(0.28, 0.52),
			"harbor_quay": Vector2(0.44, 0.76),
			"market_plaza": Vector2(0.55, 0.57),
			"guild_terrace": Vector2(0.45, 0.40),
			"citadel_crown": Vector2(0.58, 0.23),
			"wilds_camp": Vector2(0.16, 0.34),
		}
		for d: Dictionary in districts:
			var did: String = str(d.get("id", ""))
			var uv: Vector2 = pin_coords.get(did, Vector2(0.5, 0.5)) as Vector2
			var pt := Vector2(uv.x * sz.x, uv.y * sz.y)
			var is_cur: bool = (did == active_district_id)
			if is_cur:
				draw_circle(pt, 9.0, Color(0.98, 0.78, 0.32, 0.28))
				draw_circle(pt, 5.2, Color(0.98, 0.84, 0.38, 1.0))
			else:
				draw_circle(pt, 4.2, Color(0.68, 0.82, 0.94, 0.92))
		# Frame border
		draw_rect(Rect2(Vector2.ZERO, sz), Color(0.62, 0.54, 0.36, 0.65), false, 1.5)


var _is_headless: bool = false
var _bound_player: Node = null
var _active_panel: String = ""
var _saved_mouse_mode: int = Input.MOUSE_MODE_VISIBLE
var _captured_before_open: bool = false

var _backdrop: ColorRect = null
var _modal_card: PanelContainer = null
var _tab_buttons: Dictionary = {}
var _panel_title_label: Label = null
var _panel_containers: Dictionary = {}

# Inventory / Equipment widgets
var _inventory_text: Label = null
var _equip_buttons: Dictionary = {}
var _equipment_state: Dictionary = {
	"main_hand": "晨曦长剑",
	"off_hand": "橡木水桶",
	"head": "旅人兜帽",
	"torso": "日冠执政礼服",
	"cloak": "晨星纹章半披风",
	"legs": "行者粗呢长裤",
	"boots": "加固皮靴",
	"amulet": "初火徽记",
}
var _inventory_cache: Dictionary = {}
var _weapon_bonus_pct: int = 0

# Character / Class / Sub-Profession / Evolution widgets
var _char_header_label: Label = null
var _char_stats_label: Label = null
var _char_evolution_label: Label = null
var _class_buttons: Dictionary = {}
var _subprof_buttons: Dictionary = {}
var _character_profile: Dictionary = {
	"race_id": "race_morningstar_human",
	"race_name_zh": "晨星人类",
	"true_name_zh": "未授真名",
	"level": 5,
	"xp": 620,
	"next_xp": 1000,
	"main_class_id": "class_bladesinger",
	"main_class_zh": "剑咏者",
	"sub_prof_id": "prof_smithing",
	"sub_prof_zh": "锻造工匠",
	"sub_prof_level": 2,
	"evolution_stage": 1,
	"evolution_title_zh": "初火行者",
	"attributes": {"STR": 14, "DEX": 13, "CON": 14, "INT": 15, "WIS": 12, "CHA": 11},
}

# Map widgets
var _map_canvas: WorldMapCanvas = null
var _map_buttons_box: GridContainer = null
var _race_buttons_box: GridContainer = null
var _race_buttons: Dictionary = {}
var _district_entries: Array[Dictionary] = []
var _race_entries: Array[Dictionary] = []
var _active_district_id: String = "hydro_mill"
var _active_race_id: String = "race_morningstar_human"

# Journal widgets
var _journal_text: Label = null
var _macro_journal_text: Label = null
var _society_journal_text: Label = null
var _explain_text: Label = null
var _quest_buttons_box: VBoxContainer = null
var _quests_cache: Array[Dictionary] = []
var _tracked_quest_id: String = "q_hydro_mill"

# Workshop widgets
var _workshop_tab_buttons: Dictionary = {}
var _active_workshop_tab: String = "forge_anvil"
var _station_info_label: Label = null
var _workshop_recipes_box: VBoxContainer = null
var _station_dynamic_recipes: Array[Dictionary] = []
var _custom_pack_recipes: Array[Dictionary] = []


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	visible = false
	_build_panels_ui()
	_refresh_character_panel()
	_refresh_workshop_recipes()


func _exit_tree() -> void:
	if is_panel_open():
		close_panels()
	_tab_buttons.clear()
	_panel_containers.clear()
	_equip_buttons.clear()
	_class_buttons.clear()
	_subprof_buttons.clear()
	_race_buttons.clear()
	_workshop_tab_buttons.clear()
	_district_entries.clear()
	_race_entries.clear()
	_quests_cache.clear()
	_station_dynamic_recipes.clear()
	_custom_pack_recipes.clear()
	_bound_player = null


func bind_player_controller(player_ctrl: Node) -> void:
	_bound_player = player_ctrl


func handle_hotkey(keycode: Key) -> bool:
	match keycode:
		KEY_I:
			toggle_panel("inventory")
			return true
		KEY_C:
			toggle_panel("character")
			return true
		KEY_M:
			toggle_panel("map")
			return true
		KEY_J:
			toggle_panel("journal")
			return true
		KEY_K:
			toggle_panel("workshop")
			return true
		KEY_F1:
			toggle_panel("help")
			return true
		KEY_ESCAPE:
			if is_panel_open():
				close_panels()
				return true
	return false


func toggle_panel(panel_name: String) -> bool:
	var norm: String = _normalize_panel_name(panel_name)
	if _active_panel == norm:
		close_panels()
		return false
	open_panel(norm)
	return true


func open_panel(panel_name: String) -> void:
	var norm: String = _normalize_panel_name(panel_name)
	var was_open: bool = not _active_panel.is_empty()
	if not was_open:
		_pause_mouse_capture_for_modal()

	_active_panel = norm
	visible = true
	mouse_filter = Control.MOUSE_FILTER_STOP
	if _backdrop != null:
		_backdrop.visible = true
	if _modal_card != null:
		_modal_card.visible = true

	for pid_raw: Variant in _panel_containers.keys():
		var pid: String = str(pid_raw)
		var box: Control = _panel_containers[pid] as Control
		if box != null:
			box.visible = (pid == norm)

	_update_tab_highlights()
	_update_panel_title(norm)

	if norm == "character":
		_refresh_character_panel()
	elif norm == "workshop":
		_refresh_workshop_recipes()
	elif norm == "map" and _map_canvas != null:
		_map_canvas.queue_redraw()

	panel_visibility_changed.emit(true, norm)


func close_panels() -> void:
	if _active_panel.is_empty():
		return
	var prev: String = _active_panel
	_active_panel = ""
	visible = false
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	if _backdrop != null:
		_backdrop.visible = false
	if _modal_card != null:
		_modal_card.visible = false
	_restore_mouse_capture_after_modal()
	panel_visibility_changed.emit(false, prev)


func is_panel_open() -> bool:
	return not _active_panel.is_empty()


func get_active_panel() -> String:
	return _active_panel


func get_available_panel_ids() -> Array[String]:
	return ["inventory", "character", "map", "journal", "workshop", "help"]


func configure_districts(districts: Array[Dictionary]) -> void:
	_district_entries = districts.duplicate(true)
	if _map_canvas != null:
		_map_canvas.districts = _district_entries.duplicate(true)
		_map_canvas.queue_redraw()
	if _map_buttons_box == null:
		return
	for child: Node in _map_buttons_box.get_children():
		_map_buttons_box.remove_child(child)
		child.free()
	for d: Dictionary in _district_entries:
		var did: String = str(d.get("id", ""))
		var dname: String = str(d.get("name", did))
		var sub: String = str(d.get("subtitle", ""))
		var btn := Button.new()
		btn.custom_minimum_size = Vector2(210.0, 34.0)
		btn.text = "%s (%s)" % [dname, sub] if not sub.is_empty() else dname
		btn.pressed.connect(_on_district_btn_pressed.bind(did))
		_map_buttons_box.add_child(btn)


func set_active_district(district_id: String, player_pos: Vector3 = Vector3.ZERO, heading_deg: float = 0.0) -> void:
	_active_district_id = district_id
	if _map_canvas != null:
		_map_canvas.active_district_id = district_id
		_map_canvas.player_pos = player_pos
		_map_canvas.heading_deg = heading_deg
		_map_canvas.queue_redraw()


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
		btn.custom_minimum_size = Vector2(168.0, 30.0)
		btn.text = str(r.get("name_zh", rid))
		btn.pressed.connect(_on_race_btn_pressed.bind(rid))
		_race_buttons_box.add_child(btn)
		_race_buttons[rid] = btn
	set_active_race_highlight(_active_race_id)


func set_active_race_highlight(race_id: String) -> void:
	_active_race_id = race_id
	for r: Dictionary in _race_entries:
		var rid: String = str(r.get("id", ""))
		var zh: String = str(r.get("name_zh", rid))
		if rid == _active_race_id:
			_character_profile["race_id"] = rid
			_character_profile["race_name_zh"] = zh
		var btn_var: Variant = _race_buttons.get(rid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			(btn_var as Button).text = ("[*] " + zh) if rid == _active_race_id else zh
	_refresh_character_panel()


func update_inventory(inv: Dictionary, weapon_bonus_pct: int = 0) -> void:
	_inventory_cache = inv.duplicate(true)
	_weapon_bonus_pct = weapon_bonus_pct
	if _inventory_text == null:
		return
	_inventory_text.text = (
		"铜币余额: %d | 精磨面粉: %d 袋 | 净水瓶: %d | 热麦饼: %d\n" % [
			int(inv.get("copper", 0)),
			int(inv.get("flour_sacks", 0)),
			int(inv.get("water_vials", 0)),
			int(inv.get("hearth_bread", 0)),
		] +
		"铁锭: %d | 铁矿: %d | 木材: %d | 草药: %d | 鹿肉: %d\n" % [
			int(inv.get("iron_ingots", 0)),
			int(inv.get("iron_ore", 0)),
			int(inv.get("timber", 0)),
			int(inv.get("herbs", 0)),
			int(inv.get("venison", 0)),
		] +
		"余烬结晶: %d | 霜晶碎片: %d | 当前武器淬火强化: +%d%%" % [
			int(inv.get("ember_shards", 0)),
			int(inv.get("frost_crystals", 0)),
			weapon_bonus_pct,
		]
	)


func update_character_profile(profile: Dictionary) -> void:
	for k: Variant in profile.keys():
		_character_profile[k] = profile[k]
	_refresh_character_panel()


func get_character_profile() -> Dictionary:
	return _character_profile.duplicate(true)


func cycle_equipment_slot(slot_name: String) -> String:
	for slot_def: Dictionary in EQUIP_SLOTS:
		if str(slot_def["slot"]) == slot_name:
			var opts: Array = slot_def["options"] as Array
			if opts.is_empty():
				return ""
			var cur: String = str(_equipment_state.get(slot_name, opts[0]))
			var idx: int = opts.find(cur)
			var next_item: String = str(opts[(idx + 1) % opts.size()])
			_equipment_state[slot_name] = next_item
			var btn_var: Variant = _equip_buttons.get(slot_name, null)
			if btn_var is Button and is_instance_valid(btn_var):
				(btn_var as Button).text = "%s: %s" % [str(slot_def["label_zh"]), next_item]
			equipment_changed.emit(slot_name, next_item)
			return next_item
	return ""


func select_main_class(class_id: String) -> void:
	for c: Dictionary in MAIN_CLASSES:
		if str(c["id"]) == class_id:
			_character_profile["main_class_id"] = class_id
			_character_profile["main_class_zh"] = str(c["name_zh"])
			_refresh_character_panel()
			profession_changed.emit("main_class", class_id)
			return


func select_sub_profession(prof_id: String) -> void:
	for p: Dictionary in SUB_PROFESSIONS:
		if str(p["id"]) == prof_id:
			_character_profile["sub_prof_id"] = prof_id
			_character_profile["sub_prof_zh"] = str(p["name_zh"])
			_character_profile["sub_prof_level"] = int(p["level"])
			_refresh_character_panel()
			profession_changed.emit("sub_profession", prof_id)
			return


func update_journal(quests: Array[Dictionary], explain_lines: Array[String]) -> void:
	_quests_cache = quests.duplicate(true)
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

	if _quest_buttons_box != null:
		for child: Node in _quest_buttons_box.get_children():
			_quest_buttons_box.remove_child(child)
			child.free()
		for q: Dictionary in quests:
			var qid: String = str(q.get("id", ""))
			var qtitle: String = str(q.get("title", qid))
			var done: bool = bool(q.get("completed", false))
			var qbtn := Button.new()
			var marker: String = "[已达成]" if done else ("[追踪中]" if qid == _tracked_quest_id else "[追踪]")
			qbtn.text = "%s %s" % [marker, qtitle]
			qbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
			qbtn.pressed.connect(_on_track_quest_pressed.bind(qid))
			_quest_buttons_box.add_child(qbtn)


func update_macro_and_society_journal(macro_summary: Dictionary, factions: Dictionary, rumors: Array) -> void:
	if _macro_journal_text != null:
		if macro_summary.is_empty():
			_macro_journal_text.text = "战役章节: 第一章 烬冠水脉 | 前线态势: 稳固 | 深井第 0 层"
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
				lines.append("战役章节: %s (第 %d 日)" % [ch_title, int(macro_summary.get("day", 1))])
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
		var f_line: String = "城邦势力声望: " + (" | ".join(f_parts) if not f_parts.is_empty() else "磨坊公会:25(友善) | 铜砧铁匠会:15(中立)")
		var r_lines: PackedStringArray = PackedStringArray()
		for i: int in range(mini(3, rumors.size())):
			var r_raw: Variant = rumors[i]
			if r_raw is Dictionary:
				var rd: Dictionary = r_raw as Dictionary
				r_lines.append("  - %s (可信度 %.0f%%)" % [
					str(rd.get("headline_zh", "")),
					clampf(float(rd.get("confidence", 1.0)) * 100.0, 0.0, 100.0),
				])
		var r_block: String = ("城内传闻:\n" + "\n".join(r_lines)) if not r_lines.is_empty() else "城内传闻: 水磨坊今日重启供水, 下城集市面粉行情看涨。"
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
		_station_info_label.text = "工坊产业: T%d %s (有效税率 %.1f%%) | 切换锻造/炼金/烹饪页签制作装备与增益食物" % [est_tier, est_name, tax_pct]
		_station_dynamic_recipes.clear()
		_refresh_workshop_recipes()
		return

	var st_type: String = str(station_data.get("station_type", _active_workshop_tab))
	if WORKSHOP_RECIPES.has(st_type):
		_active_workshop_tab = st_type
	var st_name: String = str(station_data.get("name_zh", st_type))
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
	_station_dynamic_recipes.clear()
	var recipes: Array = station_data.get("recipes", []) as Array
	for r_raw: Variant in recipes:
		if r_raw is Dictionary:
			_station_dynamic_recipes.append((r_raw as Dictionary).duplicate(true))
	_refresh_workshop_recipes()


func get_station_info_text() -> String:
	return _station_info_label.text if _station_info_label != null else ""


func add_custom_recipes(pack_id: String, recipes: Array[Dictionary]) -> void:
	remove_custom_recipes(pack_id)
	for r: Dictionary in recipes:
		var rec: Dictionary = r.duplicate(true)
		rec["_pack_id"] = pack_id
		_custom_pack_recipes.append(rec)
	_refresh_workshop_recipes()


func remove_custom_recipes(pack_id: String) -> void:
	var kept: Array[Dictionary] = []
	for r: Dictionary in _custom_pack_recipes:
		if str(r.get("_pack_id", "")) != pack_id:
			kept.append(r)
	_custom_pack_recipes = kept
	_refresh_workshop_recipes()


func set_workshop_tab(station_id: String) -> void:
	if WORKSHOP_RECIPES.has(station_id):
		_active_workshop_tab = station_id
		_refresh_workshop_recipes()


func get_panels_snapshot() -> Dictionary:
	return {
		"is_open": is_panel_open(),
		"active_panel": _active_panel,
		"available_panels": get_available_panel_ids(),
		"active_workshop_tab": _active_workshop_tab,
		"equipment": _equipment_state.duplicate(true),
		"character_profile": _character_profile.duplicate(true),
		"custom_recipe_count": _custom_pack_recipes.size(),
		"tracked_quest_id": _tracked_quest_id,
		"captured_before_open": _captured_before_open,
	}


func _normalize_panel_name(raw_name: String) -> String:
	var k: String = raw_name.strip_edges().to_lower()
	match k:
		"inventory", "bag", "equip", "i":
			return "inventory"
		"character", "char", "stats", "evolution", "c":
			return "character"
		"map", "world_map", "travel", "m":
			return "map"
		"journal", "quests", "factions", "j":
			return "journal"
		"workshop", "craft", "crafting", "forge", "alchemy", "cooking", "k":
			return "workshop"
		"help", "controls", "f1":
			return "help"
		_:
			return "inventory"


func _pause_mouse_capture_for_modal() -> void:
	if not _is_headless:
		_saved_mouse_mode = Input.get_mouse_mode()
		_captured_before_open = (_saved_mouse_mode == Input.MOUSE_MODE_CAPTURED)
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
	else:
		_captured_before_open = false
	if _bound_player != null and is_instance_valid(_bound_player) and _bound_player.has_method("set_ui_focused"):
		_bound_player.call("set_ui_focused", true)


func _restore_mouse_capture_after_modal() -> void:
	if _bound_player != null and is_instance_valid(_bound_player) and _bound_player.has_method("set_ui_focused"):
		_bound_player.call("set_ui_focused", false)
	if not _is_headless and _captured_before_open:
		Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED)
	_captured_before_open = false


func _build_panels_ui() -> void:
	_backdrop = ColorRect.new()
	_backdrop.name = "ModalDimBackdrop"
	_backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	_backdrop.color = Color(0.02, 0.03, 0.05, 0.56)
	_backdrop.visible = false
	add_child(_backdrop)

	_modal_card = PanelContainer.new()
	_modal_card.name = "SeedGamePanelsCard"
	_modal_card.anchor_left = 0.5
	_modal_card.anchor_right = 0.5
	_modal_card.anchor_top = 0.5
	_modal_card.anchor_bottom = 0.5
	_modal_card.offset_left = -390.0
	_modal_card.offset_top = -280.0
	_modal_card.offset_right = 390.0
	_modal_card.offset_bottom = 280.0
	_modal_card.visible = false
	_modal_card.add_theme_stylebox_override("panel", _make_glass_style(Color(0.055, 0.072, 0.105, 0.90), Color(0.84, 0.68, 0.36, 0.78), 16.0, 14.0, 14))
	add_child(_modal_card)

	var main_vbox := VBoxContainer.new()
	main_vbox.add_theme_constant_override("separation", 10)
	_modal_card.add_child(main_vbox)

	# Top navigation bar across all 5 panels + Help + Close
	var nav_row := HBoxContainer.new()
	nav_row.add_theme_constant_override("separation", 6)
	main_vbox.add_child(nav_row)
	for tab: Dictionary in PANEL_TABS:
		var tid: String = str(tab["id"])
		var tbtn := Button.new()
		tbtn.text = "[%s] %s" % [str(tab["hotkey"]), str(tab["label_zh"])]
		tbtn.custom_minimum_size = Vector2(96.0, 30.0)
		tbtn.pressed.connect(open_panel.bind(tid))
		nav_row.add_child(tbtn)
		_tab_buttons[tid] = tbtn

	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	nav_row.add_child(spacer)

	var close_btn := Button.new()
	close_btn.text = "关闭 [Esc]"
	close_btn.pressed.connect(close_panels)
	nav_row.add_child(close_btn)

	_panel_title_label = _make_label("冒险面板", 16, Color(0.98, 0.86, 0.56, 1.0))
	main_vbox.add_child(_panel_title_label)

	# 1. [I] Inventory & Equipment Panel
	var inv_box := VBoxContainer.new()
	inv_box.name = "Panel_Inventory"
	inv_box.add_theme_constant_override("separation", 8)
	inv_box.visible = false
	main_vbox.add_child(inv_box)
	_panel_containers["inventory"] = inv_box

	_inventory_text = _make_label("铜币余额: 35 | 行囊加载中...", 12, Color(0.93, 0.92, 0.88, 1.0))
	_inventory_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	inv_box.add_child(_inventory_text)

	inv_box.add_child(_make_label("穿戴槽位与即时换装 (点击切换装备):", 12, Color(0.96, 0.82, 0.48, 1.0)))
	var equip_grid := GridContainer.new()
	equip_grid.columns = 2
	equip_grid.add_theme_constant_override("h_separation", 8)
	equip_grid.add_theme_constant_override("v_separation", 6)
	inv_box.add_child(equip_grid)
	for slot_def: Dictionary in EQUIP_SLOTS:
		var sname: String = str(slot_def["slot"])
		var ebtn := Button.new()
		ebtn.custom_minimum_size = Vector2(340.0, 30.0)
		ebtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		ebtn.text = "%s: %s" % [str(slot_def["label_zh"]), str(_equipment_state.get(sname, ""))]
		ebtn.pressed.connect(cycle_equipment_slot.bind(sname))
		equip_grid.add_child(ebtn)
		_equip_buttons[sname] = ebtn

	var quick_ws_btn := Button.new()
	quick_ws_btn.text = "前往 [K] 锻造/炼金/烹饪工坊进行制作 ->"
	quick_ws_btn.pressed.connect(open_panel.bind("workshop"))
	inv_box.add_child(quick_ws_btn)

	# 2. [C] Character Attributes / Main Class / Sub-Profession / Evolution Panel
	var char_box := VBoxContainer.new()
	char_box.name = "Panel_Character"
	char_box.add_theme_constant_override("separation", 8)
	char_box.visible = false
	main_vbox.add_child(char_box)
	_panel_containers["character"] = char_box

	_char_header_label = _make_label("晨星人类 | 剑咏者 Lv.5", 14, Color(0.98, 0.90, 0.66, 1.0))
	char_box.add_child(_char_header_label)

	_char_stats_label = _make_label("力量 14 | 敏捷 13 | 体质 14 | 智力 15 | 感知 12 | 魅力 11", 12, Color(0.86, 0.92, 0.96, 1.0))
	_char_stats_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	char_box.add_child(_char_stats_label)

	char_box.add_child(_make_label("主职业专精 (点击切换战斗流派):", 12, Color(0.96, 0.82, 0.48, 1.0)))
	var cls_grid := GridContainer.new()
	cls_grid.columns = 2
	cls_grid.add_theme_constant_override("h_separation", 8)
	cls_grid.add_theme_constant_override("v_separation", 6)
	char_box.add_child(cls_grid)
	for c: Dictionary in MAIN_CLASSES:
		var cid: String = str(c["id"])
		var cbtn := Button.new()
		cbtn.custom_minimum_size = Vector2(340.0, 32.0)
		cbtn.text = "%s (%s | %s)" % [str(c["name_zh"]), str(c["tag"]), str(c["bonus"])]
		cbtn.pressed.connect(select_main_class.bind(cid))
		cls_grid.add_child(cbtn)
		_class_buttons[cid] = cbtn

	char_box.add_child(_make_label("副职业生活技能:", 12, Color(0.96, 0.82, 0.48, 1.0)))
	var prof_grid := GridContainer.new()
	prof_grid.columns = 2
	prof_grid.add_theme_constant_override("h_separation", 8)
	prof_grid.add_theme_constant_override("v_separation", 6)
	char_box.add_child(prof_grid)
	for p: Dictionary in SUB_PROFESSIONS:
		var pid: String = str(p["id"])
		var pbtn := Button.new()
		pbtn.custom_minimum_size = Vector2(340.0, 30.0)
		pbtn.text = "%s Lv.%d (经验 %d/%d)" % [str(p["name_zh"]), int(p["level"]), int(p["xp"]), int(p["next_xp"])]
		pbtn.pressed.connect(select_sub_profession.bind(pid))
		prof_grid.add_child(pbtn)
		_subprof_buttons[pid] = pbtn

	_char_evolution_label = _make_label("真名与血脉进化: 阶段 I 初火行者 -> 下一阶: 真名觉醒 (向长老授名或通深井3层)", 12, Color(0.76, 0.94, 0.84, 1.0))
	_char_evolution_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	char_box.add_child(_char_evolution_label)

	# 3. [M] World Map & 6-District Fast Travel + 6-Race Switcher Panel
	var map_box := VBoxContainer.new()
	map_box.name = "Panel_Map"
	map_box.add_theme_constant_override("separation", 8)
	map_box.visible = false
	main_vbox.add_child(map_box)
	_panel_containers["map"] = map_box

	_map_canvas = WorldMapCanvas.new()
	_map_canvas.name = "WorldMapCanvas"
	_map_canvas.custom_minimum_size = Vector2(720.0, 152.0)
	map_box.add_child(_map_canvas)

	_map_buttons_box = GridContainer.new()
	_map_buttons_box.columns = 3
	_map_buttons_box.add_theme_constant_override("h_separation", 8)
	_map_buttons_box.add_theme_constant_override("v_separation", 6)
	map_box.add_child(_map_buttons_box)

	map_box.add_child(_make_label("即时切换 6 族主角外观与起始着装 [F7 快捷轮换]:", 12, Color(0.96, 0.82, 0.48, 1.0)))
	_race_buttons_box = GridContainer.new()
	_race_buttons_box.columns = 3
	_race_buttons_box.add_theme_constant_override("h_separation", 6)
	_race_buttons_box.add_theme_constant_override("v_separation", 5)
	map_box.add_child(_race_buttons_box)

	var util_row := HBoxContainer.new()
	util_row.add_theme_constant_override("separation", 8)
	map_box.add_child(util_row)
	var w_btn := Button.new()
	w_btn.text = "切换天气"
	w_btn.pressed.connect(func() -> void: weather_cycle_requested.emit())
	util_row.add_child(w_btn)
	var dn_btn := Button.new()
	dn_btn.text = "切换昼夜"
	dn_btn.pressed.connect(func() -> void: day_night_jump_requested.emit())
	util_row.add_child(dn_btn)
	var q_btn := Button.new()
	q_btn.text = "画质 [F2]"
	q_btn.pressed.connect(func() -> void: quality_cycle_requested.emit())
	util_row.add_child(q_btn)
	var f5_btn := Button.new()
	f5_btn.text = "保存 [F5]"
	f5_btn.pressed.connect(func() -> void: quick_save_requested.emit())
	util_row.add_child(f5_btn)
	var f9_btn := Button.new()
	f9_btn.text = "读档 [F9]"
	f9_btn.pressed.connect(func() -> void: quick_load_requested.emit())
	util_row.add_child(f9_btn)
	var menu_btn := Button.new()
	menu_btn.text = "主菜单"
	menu_btn.pressed.connect(func() -> void: return_to_menu_requested.emit())
	util_row.add_child(menu_btn)

	# 4. [J] Quests & Faction Reputation Journal Panel
	var jrn_box := VBoxContainer.new()
	jrn_box.name = "Panel_Journal"
	jrn_box.add_theme_constant_override("separation", 6)
	jrn_box.visible = false
	main_vbox.add_child(jrn_box)
	_panel_containers["journal"] = jrn_box

	_quest_buttons_box = VBoxContainer.new()
	_quest_buttons_box.add_theme_constant_override("separation", 4)
	jrn_box.add_child(_quest_buttons_box)

	_journal_text = _make_label("暂无任务", 12, Color(0.92, 0.91, 0.86, 1.0))
	_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	jrn_box.add_child(_journal_text)

	_macro_journal_text = _make_label("战役与深井: 就绪", 11, Color(0.96, 0.86, 0.62, 1.0))
	_macro_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	jrn_box.add_child(_macro_journal_text)

	_society_journal_text = _make_label("城邦势力声望: 就绪\n城内传闻: 暂无", 11, Color(0.76, 0.92, 0.80, 1.0))
	_society_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	jrn_box.add_child(_society_journal_text)

	_explain_text = _make_label("权威仿真轨迹: 就绪", 11, Color(0.72, 0.86, 0.94, 1.0))
	_explain_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	jrn_box.add_child(_explain_text)

	# 5. [K] Workshop (Forge / Alchemy / Cooking) Panel
	var ws_box := VBoxContainer.new()
	ws_box.name = "Panel_Workshop"
	ws_box.add_theme_constant_override("separation", 8)
	ws_box.visible = false
	main_vbox.add_child(ws_box)
	_panel_containers["workshop"] = ws_box

	var ws_tabs := HBoxContainer.new()
	ws_tabs.add_theme_constant_override("separation", 8)
	ws_box.add_child(ws_tabs)
	for pair: Array in [["forge_anvil", "锻造铁砧"], ["alchemy_bench", "炼金台"], ["cooking_hearth", "烹饪灶台"]]:
		var sid: String = str(pair[0])
		var sbtn := Button.new()
		sbtn.text = str(pair[1])
		sbtn.custom_minimum_size = Vector2(126.0, 30.0)
		sbtn.pressed.connect(set_workshop_tab.bind(sid))
		ws_tabs.add_child(sbtn)
		_workshop_tab_buttons[sid] = sbtn

	_station_info_label = _make_label("工坊产业: T1 学徒工棚 | 选择工位页签开始锻造、炼金或烹饪", 12, Color(0.80, 0.92, 0.96, 1.0))
	_station_info_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	ws_box.add_child(_station_info_label)

	_workshop_recipes_box = VBoxContainer.new()
	_workshop_recipes_box.add_theme_constant_override("separation", 6)
	ws_box.add_child(_workshop_recipes_box)

	# 6. [F1] Help Panel
	var help_box := VBoxContainer.new()
	help_box.name = "Panel_Help"
	help_box.add_theme_constant_override("separation", 6)
	help_box.visible = false
	main_vbox.add_child(help_box)
	_panel_containers["help"] = help_box
	var help_lbl := _make_label(
		"第一人称默认视角与移动 (眼高 1.62m / FOV 72度 / 零延迟缓冲):\n" +
		"  WASD 移动 | Shift 冲刺 | Space 跳跃 | Ctrl 翻滚闪避 (可取消攻击后摇)\n" +
		"  V 一键切换第一人称/第三人称追随镜头 | Shift+V 轮换全部镜头 | Tab 锁定/释放鼠标\n\n" +
		"快捷栏 [1]-[8] 与手持交互:\n" +
		"  1 长剑 | 2 木桶 (实时水位) | 3 水术 | 4 火术 | 5 矿镐 | 6 干粮 | 7 提灯 | 8 舆图\n" +
		"  左键 挥砍/接水/施法/采矿 | 右键 格挡/倒水 | 中键/R 软锁敌 | E 磁吸交互 | G 开关水闸\n\n" +
		"完整游戏面板与系统:\n" +
		"  I 背包与换装 | C 角色属性与进化 | M 世界大地图与6区传送 | J 任务与阵营声望 | K 锻造炼金烹饪工坊\n" +
		"  F2 画质档位 | F5 快速保存 | F6 轮巡城区 | F7 切换6族角色 | F9 读取存档 | Esc 关闭面板",
		12,
		Color(0.92, 0.93, 0.90, 1.0)
	)
	help_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	help_box.add_child(help_lbl)


func _update_tab_highlights() -> void:
	for tab: Dictionary in PANEL_TABS:
		var tid: String = str(tab["id"])
		var btn_var: Variant = _tab_buttons.get(tid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var btn: Button = btn_var as Button
			var base_txt: String = "[%s] %s" % [str(tab["hotkey"]), str(tab["label_zh"])]
			btn.text = ("> " + base_txt) if tid == _active_panel else base_txt


func _update_panel_title(panel_name: String) -> void:
	if _panel_title_label == null:
		return
	match panel_name:
		"inventory":
			_panel_title_label.text = "背包与角色换装 [I / Esc 关闭]"
		"character":
			_panel_title_label.text = "角色属性 / 主职业 / 副职业 / 血脉进化 [C / Esc 关闭]"
		"map":
			_panel_title_label.text = "烬冠王城世界大地图与 6 大城区传送 [M / Esc 关闭]"
		"journal":
			_panel_title_label.text = "任务委托 / 阵营声望 / 战役态势 [J / Esc 关闭]"
		"workshop":
			_panel_title_label.text = "锻造 / 炼金 / 烹饪工坊 [K / Esc 关闭]"
		"help":
			_panel_title_label.text = "操作说明与快捷键 [F1 / Esc 关闭]"
		_:
			_panel_title_label.text = "游戏面板"


func _refresh_character_panel() -> void:
	if _char_header_label != null:
		_char_header_label.text = "%s | 主职: %s Lv.%d (经验 %d/%d) | 副职: %s Lv.%d | 真名: %s" % [
			str(_character_profile.get("race_name_zh", "晨星人类")),
			str(_character_profile.get("main_class_zh", "剑咏者")),
			int(_character_profile.get("level", 5)),
			int(_character_profile.get("xp", 620)),
			int(_character_profile.get("next_xp", 1000)),
			str(_character_profile.get("sub_prof_zh", "锻造工匠")),
			int(_character_profile.get("sub_prof_level", 2)),
			str(_character_profile.get("true_name_zh", "未授真名")),
		]
	if _char_stats_label != null:
		var attrs: Dictionary = _character_profile.get("attributes", {}) as Dictionary
		_char_stats_label.text = (
			"核心六维: 力量 %d | 敏捷 %d | 体质 %d | 智力 %d | 感知 %d | 魅力 %d\n" % [
				int(attrs.get("STR", 14)),
				int(attrs.get("DEX", 13)),
				int(attrs.get("CON", 14)),
				int(attrs.get("INT", 15)),
				int(attrs.get("WIS", 12)),
				int(attrs.get("CHA", 11)),
			] +
			"衍生战力: 攻击 +%d%% | 护甲 18 | 暴击 14%% | 元素亲和 水/火 +12%%" % _weapon_bonus_pct
		)
	if _char_evolution_label != null:
		_char_evolution_label.text = "血脉进化阶位: 阶段 %d (%s) -> 下一阶: 真名觉醒 [解锁: 元素共鸣 +10%% / 体力上限 +20]" % [
			int(_character_profile.get("evolution_stage", 1)),
			str(_character_profile.get("evolution_title_zh", "初火行者")),
		]
	var cur_cls: String = str(_character_profile.get("main_class_id", "class_bladesinger"))
	for c: Dictionary in MAIN_CLASSES:
		var cid: String = str(c["id"])
		var btn_var: Variant = _class_buttons.get(cid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var prefix: String = "[*] " if cid == cur_cls else ""
			(btn_var as Button).text = "%s%s (%s | %s)" % [prefix, str(c["name_zh"]), str(c["tag"]), str(c["bonus"])]
	var cur_prof: String = str(_character_profile.get("sub_prof_id", "prof_smithing"))
	for p: Dictionary in SUB_PROFESSIONS:
		var pid: String = str(p["id"])
		var btn_var: Variant = _subprof_buttons.get(pid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var prefix: String = "[*] " if pid == cur_prof else ""
			(btn_var as Button).text = "%s%s Lv.%d (%d/%d)" % [prefix, str(p["name_zh"]), int(p["level"]), int(p["xp"]), int(p["next_xp"])]


func _refresh_workshop_recipes() -> void:
	for sid_raw: Variant in _workshop_tab_buttons.keys():
		var sid: String = str(sid_raw)
		var btn_var: Variant = _workshop_tab_buttons[sid]
		if btn_var is Button and is_instance_valid(btn_var):
			var title_zh: String = "锻造铁砧" if sid == "forge_anvil" else ("炼金台" if sid == "alchemy_bench" else "烹饪灶台")
			(btn_var as Button).text = ("[*] " + title_zh) if sid == _active_workshop_tab else title_zh

	if _workshop_recipes_box == null:
		return
	for child: Node in _workshop_recipes_box.get_children():
		_workshop_recipes_box.remove_child(child)
		child.free()

	var shown_ids: Dictionary = {}
	# 1. Dynamic station recipes if bound to a live world station
	for r: Dictionary in _station_dynamic_recipes:
		var rid: String = str(r.get("recipe_id", ""))
		if rid.is_empty():
			continue
		shown_ids[rid] = true
		var can_c: bool = bool(r.get("can_craft", true))
		var rbtn := Button.new()
		rbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		rbtn.text = "[%s] %s -> %s x%d (费 %d铜)" % [
			"可制" if can_c else "缺料",
			str(r.get("name_zh", rid)),
			str(r.get("output_item", "")),
			int(r.get("output_qty", 1)),
			int(r.get("coin_fee", 0)),
		]
		rbtn.pressed.connect(_on_craft_btn_pressed.bind(rid))
		_workshop_recipes_box.add_child(rbtn)

	# 2. Built-in tab recipes
	var base_list: Array = WORKSHOP_RECIPES.get(_active_workshop_tab, []) as Array
	for r_raw: Variant in base_list:
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var rid: String = str(r.get("recipe_id", ""))
		if shown_ids.has(rid):
			continue
		shown_ids[rid] = true
		var rbtn := Button.new()
		rbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		rbtn.text = "[制作] %s (%s -> %s | %s)" % [
			str(r.get("name_zh", rid)),
			str(r.get("ingredients", "")),
			str(r.get("output_item", "")),
			str(r.get("effect", "")),
		]
		rbtn.pressed.connect(_on_craft_btn_pressed.bind(rid))
		_workshop_recipes_box.add_child(rbtn)

	# 3. Custom recipes registered via SeedWorldPackSdk
	for cr: Dictionary in _custom_pack_recipes:
		var st: String = str(cr.get("station", "forge_anvil"))
		if st != _active_workshop_tab:
			continue
		var rid: String = str(cr.get("recipe_id", ""))
		if rid.is_empty() or shown_ids.has(rid):
			continue
		shown_ids[rid] = true
		var rbtn := Button.new()
		rbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		rbtn.text = "[模组配方] %s -> %s x%d (包: %s)" % [
			str(cr.get("name_zh", rid)),
			str(cr.get("output_item", "")),
			int(cr.get("output_qty", 1)),
			str(cr.get("_pack_id", "pack")),
		]
		rbtn.pressed.connect(_on_craft_btn_pressed.bind(rid))
		_workshop_recipes_box.add_child(rbtn)


func _on_district_btn_pressed(district_id: String) -> void:
	close_panels()
	district_fast_travel_requested.emit(district_id)


func _on_race_btn_pressed(race_id: String) -> void:
	race_selected.emit(race_id)


func _on_craft_btn_pressed(recipe_id: String) -> void:
	craft_recipe_requested.emit(recipe_id)


func _on_track_quest_pressed(quest_id: String) -> void:
	_tracked_quest_id = quest_id
	quest_tracked_changed.emit(quest_id)
	update_journal(_quests_cache, [])


func _make_label(text_val: String, font_size: int, color_val: Color) -> Label:
	var lbl := Label.new()
	lbl.text = text_val
	lbl.add_theme_font_size_override("font_size", font_size)
	lbl.add_theme_color_override("font_color", color_val)
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return lbl


func _make_glass_style(bg_color: Color, border_color: Color, pad_x: float = 12.0, pad_y: float = 9.0, radius: int = 10) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = bg_color
	style.border_color = border_color
	style.border_width_left = 1
	style.border_width_top = 1
	style.border_width_right = 1
	style.border_width_bottom = 1
	style.corner_radius_top_left = radius
	style.corner_radius_top_right = radius
	style.corner_radius_bottom_left = radius
	style.corner_radius_bottom_right = radius
	style.shadow_size = 10
	style.shadow_color = Color(0.0, 0.0, 0.0, 0.40)
	style.content_margin_left = pad_x
	style.content_margin_right = pad_x
	style.content_margin_top = pad_y
	style.content_margin_bottom = pad_y
	return style

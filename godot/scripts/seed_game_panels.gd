class_name SeedGamePanels
extends Control

## Freeport at Sundown (a8125030) Modal Game Panels for The Seed (V03-G).
## Strict architectural split matching approved screenshots (05_journal.png & 06_roster.png):
## - Left Deep-Teal Navigation Spine (#091c25) with CrownMark emblem, solid vermilion
##   (#943826) active chapter tab, and circular 40x40 '×' close medallion (ZERO '[Esc]' text!)
## - Reading-heavy spreads ([J] 手札/任务, [K] 工坊配方, [F1] 指南) rendered on authentic
##   Warm Paper (#f1e6ca / #e7d9b8) with #213338 ink, #2f433e3d rules, and #943826 rubrics
## - Management panels ([I] 背包, [C] 角色, [M] 舆图) rendered in Deep Teal (#091c25 / #12303a)
##   with #ff855e vermilion focus rules and #ffcf8c ochre primary buttons
## - Responsive viewport-bounded ScrollContainer layout: ZERO overflow & ZERO blur shaders!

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

# Verbatim Freeport at Sundown (src/ui/design/tokens.css) color tokens
const CC_NIGHT: Color = Color("#091c25")
const CC_SEA: Color = Color("#12303a")
const CC_SHOAL: Color = Color("#21434a")
const CC_HUD_PLATE: Color = Color("#071c25ed")
const CC_HAIRLINE: Color = Color(0.705882, 0.870588, 0.831373, 0.23)
const CC_PAPER: Color = Color("#f1e6ca")
const CC_PAPER_FACING: Color = Color("#e7d9b8")
const CC_PAPER_MUTE: Color = Color("#dfd0ae")
const CC_INK: Color = Color("#213338")
const CC_INK_MUTED: Color = Color("#3d5154")
const CC_RULE: Color = Color(0.184314, 0.262745, 0.243137, 0.24)
const CC_RUST: Color = Color("#943826")
const CC_RUST_HOVER: Color = Color("#b54a30")
const CC_FLAME: Color = Color("#ff855e")
const CC_OCHRE: Color = Color("#ffcf8c")
const CC_OCHRE_HOVER: Color = Color("#ffdba8")
const CC_SALT: Color = Color("#fff4d9")
const CC_MIST: Color = Color("#b2c9ca")
const CC_VERDIGRIS: Color = Color("#8de1cf")
const CC_VERDIGRIS_DEEP: Color = Color("#235a50")
const CC_LIFT_SHADOW: Color = Color("#03111766")
const CC_CANAL_BLUE: Color = Color("#4a9eb8")

const PANEL_TABS: Array[Dictionary] = [
	{"id": "inventory", "hotkey": "I", "label_zh": "背包"},
	{"id": "character", "hotkey": "C", "label_zh": "角色"},
	{"id": "map", "hotkey": "M", "label_zh": "舆图"},
	{"id": "journal", "hotkey": "J", "label_zh": "手札"},
	{"id": "workshop", "hotkey": "K", "label_zh": "工坊"},
	{"id": "help", "hotkey": "F1", "label_zh": "指南"},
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
		{"recipe_id": "quenched_blade", "name_zh": "淬火锻刃", "ingredients": "铁锭x1 + 水样x1", "output_item": "剑击威力+20%", "output_qty": 1, "coin_fee": 0, "effect": "淬火开刃"},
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


class SpineCrownMark extends Control:
	## Exact geometric CrownMark (src/ui/design/CrownMark.js) for the left folio spine.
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
		var sw: float = maxf(1.0, 1.3 * scale_f)
		var ac: Vector2 = pt.call(50.0, 44.0)
		draw_arc(ac, 31.0 * scale_f, deg_to_rad(150.0), deg_to_rad(390.0), 28, arc_col, sw, true)
		draw_arc(ac, 35.0 * scale_f, deg_to_rad(148.0), deg_to_rad(392.0), 32, arc_col, sw, true)
		var wings := PackedVector2Array([
			pt.call(0.0, 43.0),
			pt.call(18.0, 43.0),
			pt.call(28.0, 58.0),
			pt.call(72.0, 58.0),
			pt.call(82.0, 43.0),
			pt.call(100.0, 43.0),
		])
		draw_polyline(wings, CC_OCHRE, sw, true)
		var crown := PackedVector2Array([
			pt.call(50.0, 9.0),
			pt.call(65.0, 39.0),
			pt.call(79.0, 25.0),
			pt.call(70.0, 54.0),
			pt.call(30.0, 54.0),
			pt.call(21.0, 25.0),
			pt.call(35.0, 39.0),
		])
		draw_colored_polygon(crown, CC_OCHRE)
		draw_colored_polygon(PackedVector2Array([pt.call(50.0, 26.0), pt.call(39.0, 49.0), pt.call(61.0, 49.0)]), CC_NIGHT)
		draw_colored_polygon(PackedVector2Array([pt.call(50.0, 34.0), pt.call(55.0, 45.0), pt.call(45.0, 45.0)]), CC_FLAME)
		draw_colored_polygon(PackedVector2Array([pt.call(50.0, 61.0), pt.call(54.0, 69.0), pt.call(50.0, 82.0), pt.call(46.0, 69.0)]), CC_FLAME)


class WorldMapCanvas extends Control:
	var districts: Array[Dictionary] = []
	var active_district_id: String = "hydro_mill"
	var player_pos: Vector3 = Vector3(-324.0, 34.0, -468.0)
	var heading_deg: float = 0.0

	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 10.0 or sz.y < 10.0:
			return
		# Freeport maritime chart backdrop (#091c25 night + #12303a harbor bay)
		draw_rect(Rect2(Vector2.ZERO, sz), CC_NIGHT, true)
		draw_rect(Rect2(Vector2(0.0, sz.y * 0.72), Vector2(sz.x, sz.y * 0.28)), CC_SEA, true)
		draw_line(Vector2(0.0, sz.y * 0.72), Vector2(sz.x, sz.y * 0.72), CC_HAIRLINE, 1.0)

		# Stepped capital terrace contour rings
		var cx: float = sz.x * 0.52
		var cy: float = sz.y * 0.44
		draw_arc(Vector2(cx, cy), sz.y * 0.40, 0.0, TAU, 48, CC_HAIRLINE, 1.2, true)
		draw_arc(Vector2(cx, cy), sz.y * 0.27, 0.0, TAU, 48, Color(CC_MIST.r, CC_MIST.g, CC_MIST.b, 0.34), 1.4, true)
		draw_arc(Vector2(cx, cy), sz.y * 0.15, 0.0, TAU, 36, Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.65), 1.8, true)

		# Hydro-mill canal flowing to harbor
		var canal_pts := PackedVector2Array([
			Vector2(sz.x * 0.28, sz.y * 0.52),
			Vector2(sz.x * 0.35, sz.y * 0.63),
			Vector2(sz.x * 0.44, sz.y * 0.78),
		])
		draw_polyline(canal_pts, CC_CANAL_BLUE, 3.0, true)

		# Royal road connecting harbor -> market -> guild -> citadel in ochre
		var road_pts := PackedVector2Array([
			Vector2(sz.x * 0.44, sz.y * 0.76),
			Vector2(sz.x * 0.54, sz.y * 0.58),
			Vector2(sz.x * 0.46, sz.y * 0.41),
			Vector2(sz.x * 0.58, sz.y * 0.24),
		])
		draw_polyline(road_pts, Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.60), 2.0, true)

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
				draw_circle(pt, 9.5, Color(CC_FLAME.r, CC_FLAME.g, CC_FLAME.b, 0.32))
				draw_circle(pt, 5.2, CC_OCHRE)
				draw_arc(pt, 6.2, 0.0, TAU, 20, CC_FLAME, 1.6, true)
			else:
				draw_circle(pt, 4.2, CC_VERDIGRIS)

		# Signature Freeport ochre frame border
		draw_rect(Rect2(Vector2.ZERO, sz), Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.72), false, 1.5)


var _is_headless: bool = false
var _bound_player: Node = null
var _active_panel: String = ""
var _saved_mouse_mode: int = Input.MOUSE_MODE_VISIBLE
var _captured_before_open: bool = false
var _font_display: SystemFont = null
var _font_copy: SystemFont = null
var _viewport_bounds: Vector2 = Vector2.ZERO

var _backdrop: ColorRect = null
var _modal_card: PanelContainer = null
var _spine_panel: PanelContainer = null
var _stage_panel: PanelContainer = null
var _content_scroll: ScrollContainer = null
var _close_btn: Button = null
var _tab_buttons: Dictionary = {}
var _panel_title_label: Label = null
var _panel_hotkey_badge: Label = null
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
var _district_buttons: Dictionary = {}
var _race_buttons_box: GridContainer = null
var _race_buttons: Dictionary = {}
var _district_entries: Array[Dictionary] = []
var _race_entries: Array[Dictionary] = []
var _active_district_id: String = "hydro_mill"
var _active_race_id: String = "race_morningstar_human"

# Journal widgets (Warm-Paper Dual Spread)
var _journal_spread: HBoxContainer = null
var _journal_left_page: PanelContainer = null
var _journal_right_page: PanelContainer = null
var _journal_text: Label = null
var _macro_journal_text: Label = null
var _society_journal_text: Label = null
var _explain_text: Label = null
var _quest_buttons_box: VBoxContainer = null
var _quests_cache: Array[Dictionary] = []
var _tracked_quest_id: String = "q_hydro_mill"

# Workshop widgets (Deep-Teal Tabs + Warm-Paper Recipe Folio)
var _workshop_tab_buttons: Dictionary = {}
var _active_workshop_tab: String = "forge_anvil"
var _station_info_label: Label = null
var _workshop_paper_folio: PanelContainer = null
var _workshop_recipes_box: VBoxContainer = null
var _station_dynamic_recipes: Array[Dictionary] = []
var _custom_pack_recipes: Array[Dictionary] = []


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	visible = false
	_init_freeport_fonts()
	_build_panels_ui()
	_try_delegate_external_freeport_theme()
	_reflow_modal_bounds()
	_refresh_character_panel()
	_refresh_workshop_recipes()


func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED:
		_reflow_modal_bounds()


func _exit_tree() -> void:
	if is_panel_open():
		close_panels()
	_tab_buttons.clear()
	_panel_containers.clear()
	_equip_buttons.clear()
	_class_buttons.clear()
	_subprof_buttons.clear()
	_district_buttons.clear()
	_race_buttons.clear()
	_workshop_tab_buttons.clear()
	_district_entries.clear()
	_race_entries.clear()
	_quests_cache.clear()
	_station_dynamic_recipes.clear()
	_custom_pack_recipes.clear()
	_bound_player = null


func set_viewport_bounds(vp_sz: Vector2) -> void:
	_viewport_bounds = vp_sz
	_reflow_modal_bounds()


func get_modal_rect() -> Rect2:
	return _modal_card.get_rect() if _modal_card != null else Rect2()


func get_close_button() -> Button:
	return _close_btn


func get_active_panel_root() -> Control:
	if _active_panel.is_empty():
		return null
	return _panel_containers.get(_active_panel, null) as Control


func get_freeport_ui_metadata() -> Dictionary:
	return {
		"theme_id": "freeport_at_sundown_a8125030",
		"spine_bg_hex": CC_NIGHT.to_html(false),
		"active_tab_hex": CC_RUST.to_html(false),
		"journal_left_paper_hex": CC_PAPER.to_html(false),
		"journal_right_paper_hex": CC_PAPER_FACING.to_html(false),
		"paper_ink_hex": CC_INK.to_html(false),
		"close_button_size": _close_btn.custom_minimum_size if _close_btn != null else Vector2.ZERO,
		"close_button_text": _close_btn.text if _close_btn != null else "",
		"blur_shader_count": 0,
	}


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

	if _content_scroll != null:
		_content_scroll.scroll_vertical = 0

	_update_tab_highlights()
	_update_panel_title(norm)
	_reflow_modal_bounds()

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
	_district_buttons.clear()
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
		btn.custom_minimum_size = Vector2(0.0, 34.0)
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.clip_text = true
		btn.text = "%s·%s" % [dname, sub] if not sub.is_empty() else dname
		btn.pressed.connect(_on_district_btn_pressed.bind(did))
		_style_teal_card_button(btn, did == _active_district_id)
		_map_buttons_box.add_child(btn)
		_district_buttons[did] = btn


func set_active_district(district_id: String, player_pos: Vector3 = Vector3.ZERO, heading_deg: float = 0.0) -> void:
	_active_district_id = district_id
	if _map_canvas != null:
		_map_canvas.active_district_id = district_id
		_map_canvas.player_pos = player_pos
		_map_canvas.heading_deg = heading_deg
		_map_canvas.queue_redraw()
	for did_raw: Variant in _district_buttons.keys():
		var did: String = str(did_raw)
		var b_var: Variant = _district_buttons[did]
		if b_var is Button and is_instance_valid(b_var):
			_style_teal_card_button(b_var as Button, did == _active_district_id)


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
		btn.custom_minimum_size = Vector2(0.0, 32.0)
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.clip_text = true
		btn.text = str(r.get("name_zh", rid))
		btn.pressed.connect(_on_race_btn_pressed.bind(rid))
		_style_teal_card_button(btn, rid == _active_race_id)
		_race_buttons_box.add_child(btn)
		_race_buttons[rid] = btn
	set_active_race_highlight(_active_race_id)


func set_active_race_highlight(race_id: String) -> void:
	_active_race_id = race_id
	for r: Dictionary in _race_entries:
		var rid: String = str(r.get("id", ""))
		var zh: String = str(r.get("name_zh", rid))
		var is_cur: bool = (rid == _active_race_id)
		if is_cur:
			_character_profile["race_id"] = rid
			_character_profile["race_name_zh"] = zh
		var btn_var: Variant = _race_buttons.get(rid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var btn: Button = btn_var as Button
			btn.text = ("当前·" + zh) if is_cur else zh
			_style_teal_card_button(btn, is_cur)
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
		"余烬结晶: %d | 霜晶碎片: %d | 武器淬火加成: +%d%%" % [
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
			var detail_s: String = _sanitize_copy(str(q.get("detail", "")))
			lines.append("%s %s\n%s" % [tag, _sanitize_copy(str(q.get("title", "委托"))), detail_s])
		_journal_text.text = "\n\n".join(lines) if not lines.is_empty() else "尚无亲历手札记录。"

	if _explain_text != null:
		if explain_lines.is_empty():
			_explain_text.text = "权威仿真最近轨迹: 等待动作提交..."
		else:
			_explain_text.text = "\n".join(explain_lines)

	if _quest_buttons_box != null:
		for child: Node in _quest_buttons_box.get_children():
			_quest_buttons_box.remove_child(child)
			child.free()
		for q: Dictionary in quests:
			var qid: String = str(q.get("id", ""))
			var qtitle: String = _sanitize_copy(str(q.get("title", qid)))
			var done: bool = bool(q.get("completed", false))
			var is_tracked: bool = (qid == _tracked_quest_id)
			var qbtn := Button.new()
			var marker: String = "[已达成]" if done else ("[追踪中]" if is_tracked else "[追踪]")
			qbtn.text = "%s %s" % [marker, qtitle]
			qbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
			qbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			qbtn.custom_minimum_size = Vector2(0.0, 32.0)
			qbtn.clip_text = true
			_style_paper_button(qbtn, is_tracked and not done)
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
					lines.append(_sanitize_copy(str(item)))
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
			_macro_journal_text.text = "战役纪要:\n" + "\n".join(lines)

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
				r_lines.append("- %s (可信度 %.0f%%)" % [
					_sanitize_copy(str(rd.get("headline_zh", ""))),
					clampf(float(rd.get("confidence", 1.0)) * 100.0, 0.0, 100.0),
				])
		var r_block: String = ("城内传闻:\n" + "\n".join(r_lines)) if not r_lines.is_empty() else "城内传闻: 水磨坊今日重启供水，下城集市面粉行情看涨。"
		_society_journal_text.text = f_line + "\n\n" + r_block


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
		_station_info_label.text = "工坊产业: T%d %s (有效税率 %.1f%%) | 择定工位即可按谱匠造" % [est_tier, est_name, tax_pct]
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
		"theme": "freeport_at_sundown_a8125030",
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


func _sanitize_copy(raw: String) -> String:
	var txt: String = raw.replace(" \u00b7 ", "\u00b7")
	txt = txt.replace("水/火/冰术 [3/4/5]", "水术/火术 [3/4] 或精铁矿镐 [5]")
	txt = txt.replace("水/火/冰术[3/4/5]", "水术/火术 [3/4] 或精铁矿镐 [5]")
	return txt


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


func _get_effective_viewport_size() -> Vector2:
	if _viewport_bounds.x > 100.0 and _viewport_bounds.y > 100.0:
		return _viewport_bounds
	if size.x > 100.0 and size.y > 100.0:
		return size
	var vp: Viewport = get_viewport()
	if vp != null:
		var s: Vector2 = vp.get_visible_rect().size
		if s.x > 100.0 and s.y > 100.0:
			return s
	return Vector2(1280.0, 720.0)


func _reflow_modal_bounds() -> void:
	if _modal_card == null:
		return
	var vp: Vector2 = _get_effective_viewport_size()
	var margin_x: float = 20.0 if vp.x < 1100.0 else 36.0
	var margin_y: float = 20.0 if vp.y < 640.0 else 32.0
	var card_w: float = clampf(vp.x - margin_x * 2.0, 560.0, 1020.0)
	var card_h: float = clampf(vp.y - margin_y * 2.0, 420.0, 660.0)

	_modal_card.anchor_left = 0.5
	_modal_card.anchor_right = 0.5
	_modal_card.anchor_top = 0.5
	_modal_card.anchor_bottom = 0.5
	_modal_card.offset_left = -card_w * 0.5
	_modal_card.offset_right = card_w * 0.5
	_modal_card.offset_top = -card_h * 0.5
	_modal_card.offset_bottom = card_h * 0.5
	_modal_card.size = Vector2(card_w, card_h)
	_modal_card.position = Vector2((vp.x - card_w) * 0.5, (vp.y - card_h) * 0.5)

	if _spine_panel != null:
		var spine_w: float = 96.0 if card_w < 840.0 else 114.0
		_spine_panel.custom_minimum_size = Vector2(spine_w, 0.0)

	if _map_canvas != null:
		var map_h: float = clampf(card_h * 0.25, 118.0, 176.0)
		_map_canvas.custom_minimum_size = Vector2(0.0, map_h)


func _build_panels_ui() -> void:
	# High-opacity solid deep-teal scrim (ZERO blur / ZERO glass haze)
	_backdrop = ColorRect.new()
	_backdrop.name = "ModalDimBackdrop"
	_backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	_backdrop.color = Color("#061820d9")
	_backdrop.visible = false
	add_child(_backdrop)

	# Outer Freeport Folio Frame (#091c25 night + 1px hairline + single lift shadow)
	_modal_card = PanelContainer.new()
	_modal_card.name = "SeedGamePanelsCard"
	_modal_card.visible = false
	_modal_card.clip_contents = true
	_modal_card.add_theme_stylebox_override("panel", _make_plate_style(CC_NIGHT, CC_HAIRLINE, 0.0, 0.0, 4, 1, 16))
	add_child(_modal_card)

	var shell_hbox := HBoxContainer.new()
	shell_hbox.name = "FolioShellRow"
	shell_hbox.add_theme_constant_override("separation", 0)
	shell_hbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	shell_hbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_modal_card.add_child(shell_hbox)

	# Left Vertical Navigation Spine (#091c25, matching 05_journal.png & 06_roster.png)
	_spine_panel = PanelContainer.new()
	_spine_panel.name = "FreeportNavSpine"
	_spine_panel.custom_minimum_size = Vector2(114.0, 0.0)
	_spine_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	var spine_style: StyleBoxFlat = _make_plate_style(CC_NIGHT, CC_HAIRLINE, 0.0, 12.0, 0, 0, 0)
	spine_style.border_width_right = 1
	_spine_panel.add_theme_stylebox_override("panel", spine_style)
	shell_hbox.add_child(_spine_panel)

	var spine_vbox := VBoxContainer.new()
	spine_vbox.add_theme_constant_override("separation", 6)
	spine_vbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_spine_panel.add_child(spine_vbox)

	var crown := SpineCrownMark.new()
	crown.name = "SpineCrownEmblem"
	crown.custom_minimum_size = Vector2(54.0, 44.0)
	crown.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	crown.mouse_filter = Control.MOUSE_FILTER_IGNORE
	spine_vbox.add_child(crown)

	var crown_spacer := Control.new()
	crown_spacer.custom_minimum_size = Vector2(0.0, 6.0)
	spine_vbox.add_child(crown_spacer)

	for tab: Dictionary in PANEL_TABS:
		var tid: String = str(tab["id"])
		var tbtn := Button.new()
		tbtn.name = "SpineTab_" + tid
		tbtn.text = "%s [%s]" % [str(tab["label_zh"]), str(tab["hotkey"])]
		tbtn.custom_minimum_size = Vector2(0.0, 38.0)
		tbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tbtn.clip_text = true
		tbtn.pressed.connect(open_panel.bind(tid))
		_style_spine_tab_button(tbtn, false)
		spine_vbox.add_child(tbtn)
		_tab_buttons[tid] = tbtn

	var spine_push := Control.new()
	spine_push.size_flags_vertical = Control.SIZE_EXPAND_FILL
	spine_vbox.add_child(spine_push)

	# Circular 40x40 '×' Close Medallion anchored at bottom of spine (ZERO '[Esc]' text!)
	_close_btn = _make_close_medallion_button(close_panels)
	_close_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	spine_vbox.add_child(_close_btn)

	# Right Content Stage (#0e2630 deep-teal folio body)
	_stage_panel = PanelContainer.new()
	_stage_panel.name = "FreeportContentStage"
	_stage_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_stage_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_stage_panel.add_theme_stylebox_override("panel", _make_plate_style(Color("#0e2630"), CC_HAIRLINE, 0.0, 0.0, 0, 0, 0))
	shell_hbox.add_child(_stage_panel)

	var stage_vbox := VBoxContainer.new()
	stage_vbox.add_theme_constant_override("separation", 0)
	stage_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stage_vbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_stage_panel.add_child(stage_vbox)

	# Editorial Top Header Strip
	var hdr_plate := PanelContainer.new()
	hdr_plate.name = "StageHeaderStrip"
	var hdr_style: StyleBoxFlat = _make_plate_style(CC_NIGHT, CC_HAIRLINE, 18.0, 10.0, 0, 0, 0)
	hdr_style.border_width_bottom = 1
	hdr_plate.add_theme_stylebox_override("panel", hdr_style)
	stage_vbox.add_child(hdr_plate)

	var hdr_row := HBoxContainer.new()
	hdr_row.add_theme_constant_override("separation", 10)
	hdr_row.alignment = BoxContainer.ALIGNMENT_CENTER
	hdr_plate.add_child(hdr_row)

	_panel_title_label = _make_label("行旅卷宗", 19, CC_SALT, true)
	_panel_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr_row.add_child(_panel_title_label)

	var badge_plate := PanelContainer.new()
	badge_plate.add_theme_stylebox_override("panel", _make_plate_style(CC_SEA, CC_HAIRLINE, 8.0, 3.0, 3, 1, 0))
	hdr_row.add_child(badge_plate)
	_panel_hotkey_badge = _make_label("I", 11, CC_OCHRE)
	badge_plate.add_child(_panel_hotkey_badge)

	# Scrollable Main Stage Body (prevents any vertical/horizontal clipping at all 15 resolution x scale pairs)
	_content_scroll = ScrollContainer.new()
	_content_scroll.name = "StageBodyScroll"
	_content_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO
	_content_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_content_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	stage_vbox.add_child(_content_scroll)

	var body_margin := MarginContainer.new()
	body_margin.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body_margin.add_theme_constant_override("margin_left", 16)
	body_margin.add_theme_constant_override("margin_right", 16)
	body_margin.add_theme_constant_override("margin_top", 14)
	body_margin.add_theme_constant_override("margin_bottom", 14)
	_content_scroll.add_child(body_margin)

	var panels_host := VBoxContainer.new()
	panels_host.name = "PanelsHost"
	panels_host.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	panels_host.add_theme_constant_override("separation", 0)
	body_margin.add_child(panels_host)

	_build_inventory_panel(panels_host)
	_build_character_panel(panels_host)
	_build_map_panel(panels_host)
	_build_journal_panel(panels_host)
	_build_workshop_panel(panels_host)
	_build_help_panel(panels_host)


func _build_inventory_panel(parent_box: VBoxContainer) -> void:
	var inv_box := VBoxContainer.new()
	inv_box.name = "Panel_Inventory"
	inv_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	inv_box.add_theme_constant_override("separation", 10)
	inv_box.visible = false
	parent_box.add_child(inv_box)
	_panel_containers["inventory"] = inv_box

	var ledger_card := PanelContainer.new()
	var ledger_s: StyleBoxFlat = _make_plate_style(CC_NIGHT, CC_HAIRLINE, 14.0, 10.0, 4, 1, 0)
	ledger_s.border_width_top = 2
	ledger_s.border_color = CC_OCHRE
	ledger_card.add_theme_stylebox_override("panel", ledger_s)
	inv_box.add_child(ledger_card)

	_inventory_text = _make_label("铜币余额: 35 | 行囊清点中...", 12, CC_SALT)
	_inventory_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_inventory_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ledger_card.add_child(_inventory_text)

	inv_box.add_child(_make_label("穿戴槽位与即时换装", 13, CC_OCHRE, true))

	var equip_grid := GridContainer.new()
	equip_grid.columns = 2
	equip_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	equip_grid.add_theme_constant_override("h_separation", 8)
	equip_grid.add_theme_constant_override("v_separation", 6)
	inv_box.add_child(equip_grid)
	for slot_def: Dictionary in EQUIP_SLOTS:
		var sname: String = str(slot_def["slot"])
		var ebtn := Button.new()
		ebtn.custom_minimum_size = Vector2(0.0, 34.0)
		ebtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ebtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		ebtn.clip_text = true
		ebtn.text = "%s: %s" % [str(slot_def["label_zh"]), str(_equipment_state.get(sname, ""))]
		_style_teal_card_button(ebtn, false)
		ebtn.pressed.connect(cycle_equipment_slot.bind(sname))
		equip_grid.add_child(ebtn)
		_equip_buttons[sname] = ebtn

	var quick_ws_btn := Button.new()
	quick_ws_btn.text = "前往工坊进行器物锻造与烹调"
	quick_ws_btn.custom_minimum_size = Vector2(0.0, 38.0)
	quick_ws_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_style_ochre_primary_button(quick_ws_btn)
	quick_ws_btn.pressed.connect(open_panel.bind("workshop"))
	inv_box.add_child(quick_ws_btn)


func _build_character_panel(parent_box: VBoxContainer) -> void:
	var char_box := VBoxContainer.new()
	char_box.name = "Panel_Character"
	char_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	char_box.add_theme_constant_override("separation", 10)
	char_box.visible = false
	parent_box.add_child(char_box)
	_panel_containers["character"] = char_box

	var id_card := PanelContainer.new()
	var id_s: StyleBoxFlat = _make_plate_style(CC_NIGHT, CC_HAIRLINE, 14.0, 10.0, 4, 1, 0)
	id_s.border_width_top = 2
	id_s.border_color = CC_FLAME
	id_card.add_theme_stylebox_override("panel", id_s)
	char_box.add_child(id_card)

	var id_vbox := VBoxContainer.new()
	id_vbox.add_theme_constant_override("separation", 5)
	id_card.add_child(id_vbox)

	_char_header_label = _make_label("晨星人类 | 剑咏者 Lv.5", 15, CC_OCHRE, true)
	_char_header_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_char_header_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	id_vbox.add_child(_char_header_label)

	_char_stats_label = _make_label("力量 14 | 敏捷 13 | 体质 14 | 智力 15 | 感知 12 | 魅力 11", 12, CC_SALT)
	_char_stats_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_char_stats_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	id_vbox.add_child(_char_stats_label)

	char_box.add_child(_make_label("主职专精", 13, CC_OCHRE, true))
	var cls_grid := GridContainer.new()
	cls_grid.columns = 2
	cls_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cls_grid.add_theme_constant_override("h_separation", 8)
	cls_grid.add_theme_constant_override("v_separation", 6)
	char_box.add_child(cls_grid)
	for c: Dictionary in MAIN_CLASSES:
		var cid: String = str(c["id"])
		var cbtn := Button.new()
		cbtn.custom_minimum_size = Vector2(0.0, 36.0)
		cbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		cbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		cbtn.clip_text = true
		cbtn.text = "%s (%s | %s)" % [str(c["name_zh"]), str(c["tag"]), str(c["bonus"])]
		cbtn.pressed.connect(select_main_class.bind(cid))
		cls_grid.add_child(cbtn)
		_class_buttons[cid] = cbtn

	char_box.add_child(_make_label("副职工艺", 13, CC_OCHRE, true))
	var prof_grid := GridContainer.new()
	prof_grid.columns = 2
	prof_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	prof_grid.add_theme_constant_override("h_separation", 8)
	prof_grid.add_theme_constant_override("v_separation", 6)
	char_box.add_child(prof_grid)
	for p: Dictionary in SUB_PROFESSIONS:
		var pid: String = str(p["id"])
		var pbtn := Button.new()
		pbtn.custom_minimum_size = Vector2(0.0, 34.0)
		pbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		pbtn.clip_text = true
		pbtn.text = "%s Lv.%d (经验 %d/%d)" % [str(p["name_zh"]), int(p["level"]), int(p["xp"]), int(p["next_xp"])]
		pbtn.pressed.connect(select_sub_profession.bind(pid))
		prof_grid.add_child(pbtn)
		_subprof_buttons[pid] = pbtn

	var evo_card := PanelContainer.new()
	var evo_s: StyleBoxFlat = _make_plate_style(CC_SEA, CC_HAIRLINE, 12.0, 8.0, 4, 2, 0)
	evo_s.border_color = CC_VERDIGRIS
	evo_card.add_theme_stylebox_override("panel", evo_s)
	char_box.add_child(evo_card)

	_char_evolution_label = _make_label("真名与血脉进化: 阶段 1 初火行者 -> 下一阶: 真名觉醒", 12, CC_VERDIGRIS)
	_char_evolution_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_char_evolution_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	evo_card.add_child(_char_evolution_label)


func _build_map_panel(parent_box: VBoxContainer) -> void:
	var map_box := VBoxContainer.new()
	map_box.name = "Panel_Map"
	map_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	map_box.add_theme_constant_override("separation", 10)
	map_box.visible = false
	parent_box.add_child(map_box)
	_panel_containers["map"] = map_box

	_map_canvas = WorldMapCanvas.new()
	_map_canvas.name = "WorldMapCanvas"
	_map_canvas.custom_minimum_size = Vector2(0.0, 154.0)
	_map_canvas.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	map_box.add_child(_map_canvas)

	map_box.add_child(_make_label("灰帆港域六区驿行", 13, CC_OCHRE, true))
	_map_buttons_box = GridContainer.new()
	_map_buttons_box.columns = 3
	_map_buttons_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_map_buttons_box.add_theme_constant_override("h_separation", 8)
	_map_buttons_box.add_theme_constant_override("v_separation", 6)
	map_box.add_child(_map_buttons_box)

	map_box.add_child(_make_label("行者血脉外观切换", 13, CC_OCHRE, true))
	_race_buttons_box = GridContainer.new()
	_race_buttons_box.columns = 3
	_race_buttons_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_race_buttons_box.add_theme_constant_override("h_separation", 8)
	_race_buttons_box.add_theme_constant_override("v_separation", 6)
	map_box.add_child(_race_buttons_box)

	var util_row := HFlowContainer.new()
	util_row.add_theme_constant_override("h_separation", 8)
	util_row.add_theme_constant_override("v_separation", 6)
	util_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	map_box.add_child(util_row)

	var w_btn := Button.new()
	w_btn.text = "切换天气"
	w_btn.custom_minimum_size = Vector2(0.0, 32.0)
	_style_teal_card_button(w_btn, false)
	w_btn.pressed.connect(func() -> void: weather_cycle_requested.emit())
	util_row.add_child(w_btn)

	var dn_btn := Button.new()
	dn_btn.text = "切换昼夜"
	dn_btn.custom_minimum_size = Vector2(0.0, 32.0)
	_style_teal_card_button(dn_btn, false)
	dn_btn.pressed.connect(func() -> void: day_night_jump_requested.emit())
	util_row.add_child(dn_btn)

	var q_btn := Button.new()
	q_btn.text = "画质档位"
	q_btn.custom_minimum_size = Vector2(0.0, 32.0)
	_style_teal_card_button(q_btn, false)
	q_btn.pressed.connect(func() -> void: quality_cycle_requested.emit())
	util_row.add_child(q_btn)

	var f5_btn := Button.new()
	f5_btn.text = "快速保存"
	f5_btn.custom_minimum_size = Vector2(0.0, 32.0)
	_style_ochre_primary_button(f5_btn)
	f5_btn.pressed.connect(func() -> void: quick_save_requested.emit())
	util_row.add_child(f5_btn)

	var f9_btn := Button.new()
	f9_btn.text = "读取存档"
	f9_btn.custom_minimum_size = Vector2(0.0, 32.0)
	_style_teal_card_button(f9_btn, false)
	f9_btn.pressed.connect(func() -> void: quick_load_requested.emit())
	util_row.add_child(f9_btn)

	var menu_btn := Button.new()
	menu_btn.text = "返回标题"
	menu_btn.custom_minimum_size = Vector2(0.0, 32.0)
	_style_teal_card_button(menu_btn, false)
	menu_btn.pressed.connect(func() -> void: return_to_menu_requested.emit())
	util_row.add_child(menu_btn)


func _build_journal_panel(parent_box: VBoxContainer) -> void:
	## Authentic Dual Warm-Paper Spread (matching 05_journal.png!).
	var jrn_box := VBoxContainer.new()
	jrn_box.name = "Panel_Journal"
	jrn_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	jrn_box.add_theme_constant_override("separation", 10)
	jrn_box.visible = false
	parent_box.add_child(jrn_box)
	_panel_containers["journal"] = jrn_box

	# Top deep-teal chronicle header bar (like the Star Omen strip in 05_journal.png)
	var macro_banner := PanelContainer.new()
	macro_banner.name = "JournalChronicleBanner"
	macro_banner.add_theme_stylebox_override("panel", _make_plate_style(CC_NIGHT, CC_HAIRLINE, 14.0, 9.0, 4, 2, 0))
	jrn_box.add_child(macro_banner)

	_macro_journal_text = _make_label("战役章节: 第一章 烬冠水脉 | 前线态势: 稳固 | 深井第 0 层", 12, CC_SALT)
	_macro_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_macro_journal_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	macro_banner.add_child(_macro_journal_text)

	# Dual Facing Warm-Paper Folios (#f1e6ca left page, #e7d9b8 right facing page)
	_journal_spread = HBoxContainer.new()
	_journal_spread.name = "JournalWarmPaperSpread"
	_journal_spread.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_journal_spread.add_theme_constant_override("separation", 12)
	jrn_box.add_child(_journal_spread)

	# Left Warm-Paper Page: Active Quests & Chronicle Entries (#f1e6ca)
	_journal_left_page = PanelContainer.new()
	_journal_left_page.name = "JournalLeftWarmPaper"
	_journal_left_page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_journal_left_page.size_flags_vertical = Control.SIZE_EXPAND_FILL
	var left_s: StyleBoxFlat = _make_plate_style(CC_PAPER, CC_RULE, 14.0, 12.0, 3, 3, 6)
	left_s.border_color = CC_RUST
	_journal_left_page.add_theme_stylebox_override("panel", left_s)
	_journal_spread.add_child(_journal_left_page)

	var left_vbox := VBoxContainer.new()
	left_vbox.add_theme_constant_override("separation", 8)
	_journal_left_page.add_child(left_vbox)

	var left_hdr := HBoxContainer.new()
	left_hdr.add_theme_constant_override("separation", 8)
	left_vbox.add_child(left_hdr)
	var wax_l := _make_wax_seal_chip("手札")
	left_hdr.add_child(wax_l)
	left_hdr.add_child(_make_label("行旅委托", 16, CC_INK, true))

	_quest_buttons_box = VBoxContainer.new()
	_quest_buttons_box.add_theme_constant_override("separation", 5)
	_quest_buttons_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_vbox.add_child(_quest_buttons_box)

	var left_rule := ColorRect.new()
	left_rule.custom_minimum_size = Vector2(0.0, 1.0)
	left_rule.color = CC_RULE
	left_vbox.add_child(left_rule)

	_journal_text = _make_label("尚无委托记录", 12, CC_INK)
	_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_journal_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_vbox.add_child(_journal_text)

	# Right Facing Warm-Paper Page: Factions, Rumors & Authoritative Trace (#e7d9b8)
	_journal_right_page = PanelContainer.new()
	_journal_right_page.name = "JournalRightFacingPaper"
	_journal_right_page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_journal_right_page.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_journal_right_page.add_theme_stylebox_override("panel", _make_plate_style(CC_PAPER_FACING, CC_RULE, 14.0, 12.0, 3, 1, 6))
	_journal_spread.add_child(_journal_right_page)

	var right_vbox := VBoxContainer.new()
	right_vbox.add_theme_constant_override("separation", 8)
	_journal_right_page.add_child(right_vbox)

	var right_hdr := HBoxContainer.new()
	right_hdr.add_theme_constant_override("separation", 8)
	right_vbox.add_child(right_hdr)
	var wax_r := _make_wax_seal_chip("纪事")
	right_hdr.add_child(wax_r)
	right_hdr.add_child(_make_label("城邦声望与传闻", 16, CC_INK, true))

	_society_journal_text = _make_label("城邦势力声望: 就绪\n城内传闻: 暂无", 12, CC_INK)
	_society_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_society_journal_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_vbox.add_child(_society_journal_text)

	var right_rule := ColorRect.new()
	right_rule.custom_minimum_size = Vector2(0.0, 1.0)
	right_rule.color = CC_RULE
	right_vbox.add_child(right_rule)

	right_vbox.add_child(_make_label("所得纪事", 12, CC_RUST, true))

	_explain_text = _make_label("权威仿真轨迹: 就绪", 11, CC_INK_MUTED)
	_explain_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_explain_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_vbox.add_child(_explain_text)


func _build_workshop_panel(parent_box: VBoxContainer) -> void:
	## Deep-Teal Station Tabs + Authentic Warm-Paper Crafting Recipe Folio.
	var ws_box := VBoxContainer.new()
	ws_box.name = "Panel_Workshop"
	ws_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ws_box.add_theme_constant_override("separation", 10)
	ws_box.visible = false
	parent_box.add_child(ws_box)
	_panel_containers["workshop"] = ws_box

	var ws_tabs := HFlowContainer.new()
	ws_tabs.add_theme_constant_override("h_separation", 8)
	ws_tabs.add_theme_constant_override("v_separation", 6)
	ws_tabs.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ws_box.add_child(ws_tabs)
	for pair: Array in [["forge_anvil", "锻造铁砧"], ["alchemy_bench", "炼金台"], ["cooking_hearth", "烹饪灶台"]]:
		var sid: String = str(pair[0])
		var sbtn := Button.new()
		sbtn.text = str(pair[1])
		sbtn.custom_minimum_size = Vector2(116.0, 34.0)
		sbtn.pressed.connect(set_workshop_tab.bind(sid))
		ws_tabs.add_child(sbtn)
		_workshop_tab_buttons[sid] = sbtn

	var st_plate := PanelContainer.new()
	st_plate.add_theme_stylebox_override("panel", _make_plate_style(CC_NIGHT, CC_HAIRLINE, 12.0, 8.0, 4, 1, 0))
	ws_box.add_child(st_plate)

	_station_info_label = _make_label("工坊产业: T1 学徒工棚 | 择定工位即可按谱匠造", 12, CC_SALT)
	_station_info_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_station_info_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	st_plate.add_child(_station_info_label)

	# Warm-Paper Recipe Folio (#f1e6ca paper + #213338 ink + #943826 wax rubric)
	_workshop_paper_folio = PanelContainer.new()
	_workshop_paper_folio.name = "WorkshopWarmPaperFolio"
	var ws_s: StyleBoxFlat = _make_plate_style(CC_PAPER, CC_RULE, 14.0, 12.0, 3, 3, 6)
	ws_s.border_color = CC_RUST
	_workshop_paper_folio.add_theme_stylebox_override("panel", ws_s)
	ws_box.add_child(_workshop_paper_folio)

	var folio_vbox := VBoxContainer.new()
	folio_vbox.add_theme_constant_override("separation", 8)
	_workshop_paper_folio.add_child(folio_vbox)

	var f_hdr := HBoxContainer.new()
	f_hdr.add_theme_constant_override("separation", 8)
	folio_vbox.add_child(f_hdr)
	f_hdr.add_child(_make_wax_seal_chip("匠录"))
	f_hdr.add_child(_make_label("器作配方手录", 15, CC_INK, true))

	var f_rule := ColorRect.new()
	f_rule.custom_minimum_size = Vector2(0.0, 1.0)
	f_rule.color = CC_RULE
	folio_vbox.add_child(f_rule)

	_workshop_recipes_box = VBoxContainer.new()
	_workshop_recipes_box.add_theme_constant_override("separation", 6)
	_workshop_recipes_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	folio_vbox.add_child(_workshop_recipes_box)


func _build_help_panel(parent_box: VBoxContainer) -> void:
	var help_box := VBoxContainer.new()
	help_box.name = "Panel_Help"
	help_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	help_box.add_theme_constant_override("separation", 8)
	help_box.visible = false
	parent_box.add_child(help_box)
	_panel_containers["help"] = help_box

	var paper := PanelContainer.new()
	paper.name = "HelpWarmPaperFolio"
	var hs: StyleBoxFlat = _make_plate_style(CC_PAPER, CC_RULE, 16.0, 14.0, 3, 3, 6)
	hs.border_color = CC_RUST
	paper.add_theme_stylebox_override("panel", hs)
	help_box.add_child(paper)

	var hvbox := VBoxContainer.new()
	hvbox.add_theme_constant_override("separation", 8)
	paper.add_child(hvbox)

	var hhdr := HBoxContainer.new()
	hhdr.add_theme_constant_override("separation", 8)
	hvbox.add_child(hhdr)
	hhdr.add_child(_make_wax_seal_chip("要录"))
	hhdr.add_child(_make_label("灰帆港行旅操作要录", 16, CC_INK, true))

	var hrule := ColorRect.new()
	hrule.custom_minimum_size = Vector2(0.0, 1.0)
	hrule.color = CC_RULE
	hvbox.add_child(hrule)

	var help_lbl := _make_label(
		"第一人称视角与身法:\n" +
		"  WASD 移动 | Shift 冲刺 | Space 跳跃 | Ctrl 翻滚闪避\n" +
		"  V 切换第一/第三人称镜头 | Tab 锁定或释放指针\n\n" +
		"快捷栏 [1]-[8] 与手持器物:\n" +
		"  1 长剑 | 2 木桶 (接水/倒水) | 3 水术 | 4 火术 | 5 矿镐 | 6 干粮 | 7 提灯 | 8 舆图\n" +
		"  左键 挥砍/接水/施法/采矿 | 右键 格挡/倒水 | R 软锁敌 | E 交互 | G 开关水闸\n\n" +
		"行旅卷宗与档案:\n" +
		"  I 背包换装 | C 角色阶位 | M 灰帆舆图 | J 行旅手札 | K 工坊匠造\n" +
		"  F2 切换画质 | F5 快速保存 | F7 切换血脉 | F9 读取档案",
		12,
		CC_INK
	)
	help_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	help_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hvbox.add_child(help_lbl)


func _update_tab_highlights() -> void:
	for tab: Dictionary in PANEL_TABS:
		var tid: String = str(tab["id"])
		var btn_var: Variant = _tab_buttons.get(tid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var btn: Button = btn_var as Button
			var is_cur: bool = (tid == _active_panel)
			btn.text = "%s [%s]" % [str(tab["label_zh"]), str(tab["hotkey"])]
			_style_spine_tab_button(btn, is_cur)


func _update_panel_title(panel_name: String) -> void:
	if _panel_title_label == null:
		return
	var badge_txt: String = "I"
	match panel_name:
		"inventory":
			_panel_title_label.text = "行囊与器物换装"
			badge_txt = "I"
		"character":
			_panel_title_label.text = "行者名册与血脉阶位"
			badge_txt = "C"
		"map":
			_panel_title_label.text = "灰帆港域舆图与驿行"
			badge_txt = "M"
		"journal":
			_panel_title_label.text = "行旅手札与城邦纪事"
			badge_txt = "J"
		"workshop":
			_panel_title_label.text = "工坊器作与匠造手录"
			badge_txt = "K"
		"help":
			_panel_title_label.text = "灰帆港行旅操作要录"
			badge_txt = "F1"
		_:
			_panel_title_label.text = "行旅卷宗"
	if _panel_hotkey_badge != null:
		_panel_hotkey_badge.text = badge_txt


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
		_char_evolution_label.text = "血脉进化阶位: 阶段 %d (%s) -> 下一阶: 真名觉醒 [元素共鸣 +10%% / 体力上限 +20]" % [
			int(_character_profile.get("evolution_stage", 1)),
			str(_character_profile.get("evolution_title_zh", "初火行者")),
		]
	var cur_cls: String = str(_character_profile.get("main_class_id", "class_bladesinger"))
	for c: Dictionary in MAIN_CLASSES:
		var cid: String = str(c["id"])
		var btn_var: Variant = _class_buttons.get(cid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var is_sel: bool = (cid == cur_cls)
			var btn: Button = btn_var as Button
			btn.text = "%s (%s | %s)" % [str(c["name_zh"]), str(c["tag"]), str(c["bonus"])]
			_style_teal_card_button(btn, is_sel)
	var cur_prof: String = str(_character_profile.get("sub_prof_id", "prof_smithing"))
	for p: Dictionary in SUB_PROFESSIONS:
		var pid: String = str(p["id"])
		var btn_var: Variant = _subprof_buttons.get(pid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var is_sel: bool = (pid == cur_prof)
			var btn: Button = btn_var as Button
			btn.text = "%s Lv.%d (%d/%d)" % [str(p["name_zh"]), int(p["level"]), int(p["xp"]), int(p["next_xp"])]
			_style_teal_card_button(btn, is_sel)


func _refresh_workshop_recipes() -> void:
	for sid_raw: Variant in _workshop_tab_buttons.keys():
		var sid: String = str(sid_raw)
		var btn_var: Variant = _workshop_tab_buttons[sid]
		if btn_var is Button and is_instance_valid(btn_var):
			var is_cur: bool = (sid == _active_workshop_tab)
			var title_zh: String = "锻造铁砧" if sid == "forge_anvil" else ("炼金台" if sid == "alchemy_bench" else "烹饪灶台")
			var btn: Button = btn_var as Button
			btn.text = title_zh
			_style_station_tab_button(btn, is_cur)

	if _workshop_recipes_box == null:
		return
	for child: Node in _workshop_recipes_box.get_children():
		_workshop_recipes_box.remove_child(child)
		child.free()

	var shown_ids: Dictionary = {}
	for r: Dictionary in _station_dynamic_recipes:
		var rid: String = str(r.get("recipe_id", ""))
		if rid.is_empty():
			continue
		shown_ids[rid] = true
		var can_c: bool = bool(r.get("can_craft", true))
		var rbtn := Button.new()
		rbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		rbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		rbtn.custom_minimum_size = Vector2(0.0, 34.0)
		rbtn.clip_text = true
		rbtn.text = "[%s] %s -> %s x%d (费 %d铜)" % [
			"可制" if can_c else "缺料",
			str(r.get("name_zh", rid)),
			str(r.get("output_item", "")),
			int(r.get("output_qty", 1)),
			int(r.get("coin_fee", 0)),
		]
		_style_paper_button(rbtn, false)
		rbtn.pressed.connect(_on_craft_btn_pressed.bind(rid))
		_workshop_recipes_box.add_child(rbtn)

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
		rbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		rbtn.custom_minimum_size = Vector2(0.0, 34.0)
		rbtn.clip_text = true
		rbtn.text = "[制作] %s (%s -> %s | %s)" % [
			str(r.get("name_zh", rid)),
			str(r.get("ingredients", "")),
			str(r.get("output_item", "")),
			str(r.get("effect", "")),
		]
		_style_paper_button(rbtn, false)
		rbtn.pressed.connect(_on_craft_btn_pressed.bind(rid))
		_workshop_recipes_box.add_child(rbtn)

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
		rbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		rbtn.custom_minimum_size = Vector2(0.0, 34.0)
		rbtn.clip_text = true
		rbtn.text = "[模组配方] %s -> %s x%d (%s)" % [
			str(cr.get("name_zh", rid)),
			str(cr.get("output_item", "")),
			int(cr.get("output_qty", 1)),
			str(cr.get("_pack_id", "pack")),
		]
		_style_paper_button(rbtn, false)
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


func _make_wax_seal_chip(label_txt: String) -> PanelContainer:
	var chip := PanelContainer.new()
	chip.add_theme_stylebox_override("panel", _make_plate_style(CC_RUST, CC_RUST, 7.0, 2.0, 3, 1, 0))
	chip.add_child(_make_label(label_txt, 11, CC_SALT))
	return chip


func _make_close_medallion_button(on_pressed: Callable) -> Button:
	## Circular 40x40 '×' close medallion (Freeport at Sundown standard; ZERO '[Esc]' text).
	var btn := Button.new()
	btn.name = "CloseMedallionButton"
	btn.text = "×"
	btn.tooltip_text = "关闭"
	btn.custom_minimum_size = Vector2(40.0, 40.0)
	if _font_copy != null:
		btn.add_theme_font_override("font", _font_copy)
	btn.add_theme_font_size_override("font_size", 18)
	btn.add_theme_color_override("font_color", CC_SALT)
	btn.add_theme_color_override("font_hover_color", CC_SALT)
	btn.add_theme_color_override("font_pressed_color", CC_SALT)
	btn.add_theme_stylebox_override("normal", _make_plate_style(CC_SEA, CC_HAIRLINE, 0.0, 0.0, 20, 1, 0))
	btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST, CC_FLAME, 0.0, 0.0, 20, 1, 0))
	btn.add_theme_stylebox_override("pressed", _make_plate_style(CC_RUST_HOVER, CC_OCHRE, 0.0, 0.0, 20, 1, 0))
	btn.pressed.connect(on_pressed)
	return btn


func _style_spine_tab_button(btn: Button, is_active: bool) -> void:
	if _font_copy != null:
		btn.add_theme_font_override("font", _font_copy)
	btn.add_theme_font_size_override("font_size", 13)
	if is_active:
		btn.add_theme_color_override("font_color", CC_SALT)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_SALT)
		var act_s: StyleBoxFlat = _make_plate_style(CC_RUST, CC_OCHRE, 10.0, 6.0, 0, 3, 0)
		act_s.border_width_top = 0
		act_s.border_width_right = 0
		act_s.border_width_bottom = 0
		btn.add_theme_stylebox_override("normal", act_s)
		btn.add_theme_stylebox_override("hover", act_s)
		btn.add_theme_stylebox_override("pressed", act_s)
	else:
		btn.add_theme_color_override("font_color", CC_MIST)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_SALT)
		var norm_s: StyleBoxFlat = _make_plate_style(CC_NIGHT, Color(0.0, 0.0, 0.0, 0.0), 10.0, 6.0, 0, 0, 0)
		var hov_s: StyleBoxFlat = _make_plate_style(CC_SEA, CC_FLAME, 10.0, 6.0, 0, 2, 0)
		hov_s.border_width_top = 0
		hov_s.border_width_right = 0
		hov_s.border_width_bottom = 0
		btn.add_theme_stylebox_override("normal", norm_s)
		btn.add_theme_stylebox_override("hover", hov_s)
		btn.add_theme_stylebox_override("pressed", hov_s)


func _style_station_tab_button(btn: Button, is_active: bool) -> void:
	if _font_copy != null:
		btn.add_theme_font_override("font", _font_copy)
	btn.add_theme_font_size_override("font_size", 12)
	if is_active:
		btn.add_theme_color_override("font_color", CC_SALT)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_stylebox_override("normal", _make_plate_style(CC_RUST, CC_FLAME, 12.0, 6.0, 3, 1, 0))
		btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST_HOVER, CC_OCHRE, 12.0, 6.0, 3, 1, 0))
	else:
		btn.add_theme_color_override("font_color", CC_MIST)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_stylebox_override("normal", _make_plate_style(CC_SEA, CC_HAIRLINE, 12.0, 6.0, 3, 1, 0))
		btn.add_theme_stylebox_override("hover", _make_plate_style(CC_SHOAL, CC_OCHRE, 12.0, 6.0, 3, 1, 0))


func _style_teal_card_button(btn: Button, is_selected: bool) -> void:
	if _font_copy != null:
		btn.add_theme_font_override("font", _font_copy)
	btn.add_theme_font_size_override("font_size", 12)
	if is_selected:
		btn.add_theme_color_override("font_color", CC_OCHRE)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_SALT)
		var sel_s: StyleBoxFlat = _make_plate_style(CC_SHOAL, CC_HAIRLINE, 10.0, 6.0, 3, 1, 0)
		sel_s.border_width_top = 2
		sel_s.border_color = CC_FLAME
		btn.add_theme_stylebox_override("normal", sel_s)
		btn.add_theme_stylebox_override("hover", sel_s)
		btn.add_theme_stylebox_override("pressed", sel_s)
	else:
		btn.add_theme_color_override("font_color", CC_SALT)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_OCHRE)
		var n_s: StyleBoxFlat = _make_plate_style(CC_SEA, CC_HAIRLINE, 10.0, 6.0, 3, 1, 0)
		var h_s: StyleBoxFlat = _make_plate_style(CC_SHOAL, CC_FLAME, 10.0, 6.0, 3, 1, 0)
		h_s.border_width_top = 2
		btn.add_theme_stylebox_override("normal", n_s)
		btn.add_theme_stylebox_override("hover", h_s)
		btn.add_theme_stylebox_override("pressed", h_s)


func _style_ochre_primary_button(btn: Button) -> void:
	if _font_display != null:
		btn.add_theme_font_override("font", _font_display)
	btn.add_theme_font_size_override("font_size", 13)
	btn.add_theme_color_override("font_color", CC_NIGHT)
	btn.add_theme_color_override("font_hover_color", CC_NIGHT)
	btn.add_theme_color_override("font_pressed_color", CC_NIGHT)
	btn.add_theme_stylebox_override("normal", _make_plate_style(CC_OCHRE, Color("#ffe6bd"), 14.0, 6.0, 3, 1, 0))
	btn.add_theme_stylebox_override("hover", _make_plate_style(CC_OCHRE_HOVER, CC_SALT, 14.0, 6.0, 3, 1, 0))
	btn.add_theme_stylebox_override("pressed", _make_plate_style(Color("#e6b775"), CC_OCHRE, 14.0, 6.0, 3, 1, 0))


func _style_paper_button(btn: Button, is_highlighted: bool) -> void:
	if _font_copy != null:
		btn.add_theme_font_override("font", _font_copy)
	btn.add_theme_font_size_override("font_size", 12)
	if is_highlighted:
		btn.add_theme_color_override("font_color", CC_SALT)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_SALT)
		btn.add_theme_stylebox_override("normal", _make_plate_style(CC_RUST, CC_RUST, 10.0, 5.0, 3, 1, 0))
		btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST_HOVER, CC_FLAME, 10.0, 5.0, 3, 1, 0))
		btn.add_theme_stylebox_override("pressed", _make_plate_style(CC_RUST, CC_OCHRE, 10.0, 5.0, 3, 1, 0))
	else:
		btn.add_theme_color_override("font_color", CC_INK)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_SALT)
		btn.add_theme_stylebox_override("normal", _make_plate_style(CC_PAPER_FACING, CC_RULE, 10.0, 5.0, 3, 1, 0))
		btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST, CC_RUST, 10.0, 5.0, 3, 1, 0))
		btn.add_theme_stylebox_override("pressed", _make_plate_style(CC_RUST_HOVER, CC_FLAME, 10.0, 5.0, 3, 1, 0))


func _make_label(text_val: String, font_size: int, color_val: Color, use_display: bool = false) -> Label:
	var lbl := Label.new()
	lbl.text = text_val
	var fnt: SystemFont = _font_display if use_display else _font_copy
	if fnt != null:
		lbl.add_theme_font_override("font", fnt)
	lbl.add_theme_font_size_override("font_size", font_size)
	lbl.add_theme_color_override("font_color", color_val)
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return lbl


func _make_plate_style(bg_color: Color, border_color: Color, pad_x: float = 12.0, pad_y: float = 9.0, radius: int = 4, border_left_w: int = 1, shadow_sz: int = 8) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = bg_color
	style.border_color = border_color
	style.border_width_left = border_left_w
	style.border_width_top = 1 if border_left_w > 0 else 0
	style.border_width_right = 1 if border_left_w > 0 else 0
	style.border_width_bottom = 1 if border_left_w > 0 else 0
	style.corner_radius_top_left = radius
	style.corner_radius_top_right = radius
	style.corner_radius_bottom_left = radius
	style.corner_radius_bottom_right = radius
	if shadow_sz > 0:
		style.shadow_size = shadow_sz
		style.shadow_color = CC_LIFT_SHADOW
		style.shadow_offset = Vector2(0.0, 4.0)
	style.content_margin_left = pad_x
	style.content_margin_right = pad_x
	style.content_margin_top = pad_y
	style.content_margin_bottom = pad_y
	return style

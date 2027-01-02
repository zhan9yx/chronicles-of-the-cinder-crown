class_name SeedGamePanels
extends Control

## Freeport at Sundown (a8125030) Bound-Folio Modal Panels for The Seed (V05-UI-PARITY).
## 1:1 Historical Parity with astra_ui_showcase/05_journal.png & 06_roster.png & crpg-tactile-craft.css:
## - Left vertical navigation spine (104-120px, #091c25) with CrownMark top, icon-above-label
##   chapter tabs (行者, 手札, 领地, 行囊, 工坊, 要录 — ZERO '[I]/[C]/[M]' bracket clutter!),
##   solid terracotta active tab (#983622->#b54a30 + 3px ochre left bar), and circular 40x40 '×' button.
## - Top freeport.webp-masked "星象沉静" atmospheric omen banner (~72px tall) inside stage frame.
## - Journal/Artifact view rendered as TWO separated warm-parchment cards (#f1e6ca & #e7d9b8)
##   with hexagonal wax-seal icons & filter chips (全部/奇遇/生态/手作), plus bottom "待领匣" footer.
## - Inventory & Equipment render REAL 3D micro-voxel AtlasTexture PNGs via SeedAtlasIconHelper.
## - Roster (行者) renders dual-realm freeport.webp banners + oil portrait cards + 传家匣.
## - ZERO blur shaders, ZERO debug/Rust strings, ZERO ' \u00b7 ', ZERO emoji.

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

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")
const FREEPORT_KEY_ART_PATH: String = "res://assets/ui/freeport.webp"

# Verbatim Freeport at Sundown (src/ui/design/tokens.css & crpg-tactile-craft.css) tokens
const CC_NIGHT: Color = Color("#091c25")
const CC_SPINE_TOP: Color = Color("#0a222b")
const CC_SPINE_BOT: Color = Color("#09181f")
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
const CC_RUST_START: Color = Color("#983622")
const CC_RUST_END: Color = Color("#b54a30")
const CC_WAX_TEAL: Color = Color("#246361")
const CC_FLAME: Color = Color("#ff855e")
const CC_OCHRE: Color = Color("#ffcf8c")
const CC_OCHRE_HOVER: Color = Color("#ffdba8")
const CC_SALT: Color = Color("#fff4d9")
const CC_MIST: Color = Color("#b2c9ca")
const CC_VERDIGRIS: Color = Color("#8de1cf")
const CC_LIFT_SHADOW: Color = Color("#03111766")
const CC_CANAL_BLUE: Color = Color("#4a9eb8")

const PANEL_TABS: Array[Dictionary] = [
	{"id": "character", "hotkey": "C", "label_zh": "行者", "glyph": "roster"},
	{"id": "journal", "hotkey": "J", "label_zh": "手札", "glyph": "journal"},
	{"id": "map", "hotkey": "M", "label_zh": "领地", "glyph": "map"},
	{"id": "inventory", "hotkey": "I", "label_zh": "行囊", "glyph": "bag"},
	{"id": "workshop", "hotkey": "K", "label_zh": "工坊", "glyph": "anvil"},
	{"id": "help", "hotkey": "F1", "label_zh": "要录", "glyph": "guide"},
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

const ARTIFACT_IMPRINTS: Array[Dictionary] = [
	{
		"id": "ember_oath_blade",
		"title": "炽誓古剑",
		"icon_id": "wpn_greatsword",
		"badge": "个人铭刻",
		"origin": "官方精选大陆（第一纪元）",
		"first_holder": "索林·铜砧",
		"current_holder": "索林·铜砧",
		"day_note": "铭刻于第 27 日",
		"story": "灰帆深井第30层守卫战后亲手锻成",
	},
	{
		"id": "boxwood_shuttle",
		"title": "古黄杨织梭",
		"icon_id": "item_wax_sealed_scroll",
		"badge": "匠坊遗铭",
		"origin": "灰帆御工街老织坊",
		"first_holder": "艾琳·银叶",
		"current_holder": "索林·铜砧",
		"day_note": "铭刻于第 14 日",
		"story": "以百年黄杨心材刨成，织造云锦零损耗",
	},
]

const CODEX_SAMPLE_NOTES: Array[Dictionary] = [
	{
		"cat": "奇遇",
		"title": "灰帆灯塔夜雾潮钟",
		"body": "在云泊栈桥协助老司索校准雾钟，获知外海暗礁古航道海图。",
		"teal": false,
	},
	{
		"cat": "手作",
		"title": "御工街老裁缝无损裁绒法",
		"body": "以传世铜剪顺织纹斜裁，珍稀云锦损耗率降至零。",
		"teal": false,
	},
	{
		"cat": "生态",
		"title": "盐滩潮汐巨螯蟹迁徙痕",
		"body": "满月退潮时在礁湾北侧拾得完整的蓝晶甲壳蜕皮。",
		"teal": true,
	},
]

const WORKSHOP_RECIPES: Dictionary = {
	"forge_anvil": [
		{"recipe_id": "quenched_blade", "name_zh": "淬火锻刃", "ingredients": "铁锭x1 + 水样x1", "output_item": "剑击威力+20%", "output_qty": 1, "coin_fee": 0, "effect": "淬火开刃", "icon_id": "wpn_greatsword"},
		{"recipe_id": "ember_lantern", "name_zh": "烬火提灯", "ingredients": "余烬结晶x1 + 铁锭x1", "output_item": "烬火提灯 / 铜币+30", "output_qty": 1, "coin_fee": 0, "effect": "照明驱寒", "icon_id": "tool_storm_oil_lantern"},
		{"recipe_id": "iron_pickaxe_reinforce", "name_zh": "精铁矿镐加固", "ingredients": "铁矿x2 + 木材x1", "output_item": "精铁矿镐", "output_qty": 1, "coin_fee": 8, "effect": "采矿效率+25%", "icon_id": "tool_iron_pickaxe"},
	],
	"alchemy_bench": [
		{"recipe_id": "hydro_tonic", "name_zh": "涌泉魔力药剂", "ingredients": "草药x2 + 水样x1", "output_item": "魔力药剂", "output_qty": 2, "coin_fee": 5, "effect": "魔力+55", "icon_id": "item_potion_sapphire_blue"},
		{"recipe_id": "frost_ward_salve", "name_zh": "霜晶抗寒膏", "ingredients": "霜晶碎片x1 + 草药x1", "output_item": "抗寒药膏", "output_qty": 1, "coin_fee": 6, "effect": "耐寒+180s", "icon_id": "item_potion_emerald_green"},
		{"recipe_id": "ember_oil", "name_zh": "余烬附魔火油", "ingredients": "余烬结晶x1 + 草药x1", "output_item": "附魔火油", "output_qty": 1, "coin_fee": 10, "effect": "火伤+15%", "icon_id": "item_alchemist_fire_bomb"},
	],
	"cooking_hearth": [
		{"recipe_id": "hearth_bread", "name_zh": "烘烤麦饼", "ingredients": "面粉x1 + 水样x1", "output_item": "热麦饼", "output_qty": 1, "coin_fee": 0, "effect": "生命+35 & 饱腹", "icon_id": "food_artisan_crusty_bread_loaf"},
		{"recipe_id": "venison_stew", "name_zh": "荒野鹿肉炖汤", "ingredients": "鹿肉x1 + 草药x1 + 水样x1", "output_item": "鹿肉炖汤", "output_qty": 1, "coin_fee": 4, "effect": "生命上限+20 & 暖意", "icon_id": "food_scorpion_mushroom_hotpot"},
		{"recipe_id": "spiced_flatbread", "name_zh": "香料行军饼", "ingredients": "面粉x1 + 草药x1", "output_item": "行军干粮", "output_qty": 2, "coin_fee": 2, "effect": "精力恢复+30%", "icon_id": "food_artisan_crusty_bread_loaf"},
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


class SpineTabGlyph extends Control:
	## Minimal geometric line icon rendered ABOVE the chapter label on the vertical spine.
	var kind: String = "journal"
	var tint: Color = CC_MIST

	func _draw() -> void:
		var c: Vector2 = size * 0.5
		var r: float = minf(size.x, size.y) * 0.36
		match kind:
			"roster":
				var hex := PackedVector2Array([
					c + Vector2(0.0, -r),
					c + Vector2(r * 0.85, -r * 0.45),
					c + Vector2(r * 0.85, r * 0.45),
					c + Vector2(0.0, r),
					c + Vector2(-r * 0.85, r * 0.45),
					c + Vector2(-r * 0.85, -r * 0.45),
					c + Vector2(0.0, -r),
				])
				draw_polyline(hex, tint, 1.4, true)
				draw_circle(c, r * 0.24, tint)
			"journal":
				var rect := Rect2(c + Vector2(-r * 0.72, -r * 0.84), Vector2(r * 1.44, r * 1.68))
				draw_rect(rect, tint, false, 1.4)
				draw_line(c + Vector2(-r * 0.24, -r * 0.84), c + Vector2(-r * 0.24, r * 0.84), tint, 1.2)
				draw_line(c + Vector2(r * 0.04, -r * 0.24), c + Vector2(r * 0.46, -r * 0.24), tint, 1.1)
				draw_line(c + Vector2(r * 0.04, r * 0.22), c + Vector2(r * 0.46, r * 0.22), tint, 1.1)
			"map":
				var pts := PackedVector2Array([
					c + Vector2(-r * 0.90, -r * 0.55),
					c + Vector2(-r * 0.30, -r * 0.80),
					c + Vector2(r * 0.30, -r * 0.50),
					c + Vector2(r * 0.90, -r * 0.75),
					c + Vector2(r * 0.90, r * 0.55),
					c + Vector2(r * 0.30, r * 0.80),
					c + Vector2(-r * 0.30, r * 0.50),
					c + Vector2(-r * 0.90, r * 0.75),
					c + Vector2(-r * 0.90, -r * 0.55),
				])
				draw_polyline(pts, tint, 1.3, true)
				draw_line(c + Vector2(-r * 0.30, -r * 0.80), c + Vector2(-r * 0.30, r * 0.50), tint, 1.1)
				draw_line(c + Vector2(r * 0.30, -r * 0.50), c + Vector2(r * 0.30, r * 0.80), tint, 1.1)
			"bag":
				var box := Rect2(c + Vector2(-r * 0.78, -r * 0.42), Vector2(r * 1.56, r * 1.24))
				draw_rect(box, tint, false, 1.4)
				draw_arc(c + Vector2(0.0, -r * 0.42), r * 0.42, PI, TAU, 14, tint, 1.3, true)
				draw_line(c + Vector2(-r * 0.78, 0.0), c + Vector2(r * 0.78, 0.0), tint, 1.1)
			"anvil":
				draw_line(c + Vector2(-r * 0.85, -r * 0.25), c + Vector2(r * 0.85, -r * 0.25), tint, 1.8)
				draw_rect(Rect2(c + Vector2(-r * 0.55, -r * 0.25), Vector2(r * 1.10, r * 0.60)), tint, false, 1.4)
				draw_line(c + Vector2(-r * 0.72, r * 0.68), c + Vector2(r * 0.72, r * 0.68), tint, 1.5)
			_:
				draw_arc(c, r * 0.78, 0.0, TAU, 20, tint, 1.4, true)
				draw_circle(c, r * 0.22, tint)


class AstrolabeGlyph extends Control:
	## Circular brass astrolabe emblem for the "星象沉静" omen banner (matching 05_journal.png).
	func _draw() -> void:
		var c: Vector2 = size * 0.5
		var r: float = minf(size.x, size.y) * 0.40
		draw_arc(c, r, 0.0, TAU, 28, CC_OCHRE, 1.6, true)
		draw_arc(c, r * 0.62, 0.0, TAU, 22, Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.75), 1.2, true)
		draw_line(c + Vector2(-r * 1.12, 0.0), c + Vector2(r * 1.12, 0.0), CC_OCHRE, 1.2, true)
		draw_line(c + Vector2(0.0, -r * 1.12), c + Vector2(0.0, r * 1.12), CC_OCHRE, 1.2, true)
		draw_circle(c, r * 0.22, CC_OCHRE)


class HexWaxSeal extends Control:
	## Hexagonal wax-seal medallion (matching 05_journal.png .crpg-wax-seal polygon).
	var fill_color: Color = CC_RUST
	var icon_kind: String = "crest"

	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 12.0 or sz.y < 12.0:
			return
		var pts := PackedVector2Array([
			Vector2(sz.x * 0.50, 0.0),
			Vector2(sz.x, sz.y * 0.18),
			Vector2(sz.x * 0.94, sz.y * 0.78),
			Vector2(sz.x * 0.50, sz.y),
			Vector2(sz.x * 0.06, sz.y * 0.78),
			Vector2(0.0, sz.y * 0.18),
		])
		draw_colored_polygon(pts, fill_color)
		var c: Vector2 = sz * 0.5
		var r: float = minf(sz.x, sz.y) * 0.22
		if icon_kind == "key":
			draw_arc(c + Vector2(-r * 0.65, 0.0), r * 0.52, 0.0, TAU, 14, CC_SALT, 1.4, true)
			draw_line(c + Vector2(-r * 0.10, 0.0), c + Vector2(r * 1.10, 0.0), CC_SALT, 1.4)
			draw_line(c + Vector2(r * 0.75, 0.0), c + Vector2(r * 0.75, r * 0.45), CC_SALT, 1.3)
		elif icon_kind == "leaf":
			draw_arc(c, r * 0.72, 0.0, TAU, 14, CC_SALT, 1.3, true)
			draw_line(c + Vector2(0.0, -r * 0.65), c + Vector2(0.0, r * 0.95), CC_SALT, 1.3)
		else:
			draw_arc(c, r * 0.85, 0.0, TAU, 16, CC_SALT, 1.3, true)
			draw_circle(c, r * 0.28, CC_SALT)


class WorldMapCanvas extends Control:
	var districts: Array[Dictionary] = []
	var active_district_id: String = "hydro_mill"
	var player_pos: Vector3 = Vector3(-324.0, 34.0, -468.0)
	var heading_deg: float = 0.0

	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 10.0 or sz.y < 10.0:
			return
		draw_rect(Rect2(Vector2.ZERO, sz), CC_NIGHT, true)
		draw_rect(Rect2(Vector2(0.0, sz.y * 0.72), Vector2(sz.x, sz.y * 0.28)), CC_SEA, true)
		draw_line(Vector2(0.0, sz.y * 0.72), Vector2(sz.x, sz.y * 0.72), CC_HAIRLINE, 1.0)

		var cx: float = sz.x * 0.52
		var cy: float = sz.y * 0.44
		draw_arc(Vector2(cx, cy), sz.y * 0.40, 0.0, TAU, 48, CC_HAIRLINE, 1.2, true)
		draw_arc(Vector2(cx, cy), sz.y * 0.27, 0.0, TAU, 48, Color(CC_MIST.r, CC_MIST.g, CC_MIST.b, 0.34), 1.4, true)
		draw_arc(Vector2(cx, cy), sz.y * 0.15, 0.0, TAU, 36, Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.65), 1.8, true)

		var canal_pts := PackedVector2Array([
			Vector2(sz.x * 0.28, sz.y * 0.52),
			Vector2(sz.x * 0.35, sz.y * 0.63),
			Vector2(sz.x * 0.44, sz.y * 0.78),
		])
		draw_polyline(canal_pts, CC_CANAL_BLUE, 3.0, true)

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

		draw_rect(Rect2(Vector2.ZERO, sz), Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.72), false, 1.5)


var _is_headless: bool = false
var _bound_player: Node = null
var _active_panel: String = ""
var _saved_mouse_mode: int = Input.MOUSE_MODE_VISIBLE
var _captured_before_open: bool = false
var _font_display: SystemFont = null
var _font_copy: SystemFont = null
var _viewport_bounds: Vector2 = Vector2.ZERO
var _freeport_tex: Texture2D = null

var _backdrop: ColorRect = null
var _modal_card: PanelContainer = null
var _spine_panel: PanelContainer = null
var _stage_panel: PanelContainer = null
var _content_scroll: ScrollContainer = null
var _close_btn: Button = null
var _tab_buttons: Dictionary = {}
var _tab_glyphs: Dictionary = {}
var _tab_labels: Dictionary = {}
var _panel_title_label: Label = null
var _panel_hotkey_badge: Label = null
var _omen_banner: PanelContainer = null
var _omen_title_label: Label = null
var _omen_reading_label: Label = null
var _panel_containers: Dictionary = {}

# Inventory / Equipment widgets (AtlasTexture backed!)
var _inventory_text: Label = null
var _inventory_kpi_values: Dictionary = {}
var _inventory_icon_grid: GridContainer = null
var _equip_buttons: Dictionary = {}
var _equip_icon_rects: Dictionary = {}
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

# Character / Roster widgets
var _char_header_label: Label = null
var _char_meta_chips_row: HFlowContainer = null
var _char_attr_values: Dictionary = {}
var _char_combat_values: Dictionary = {}
var _char_stats_label: Label = null
var _char_evolution_label: Label = null
var _class_buttons: Dictionary = {}
var _subprof_buttons: Dictionary = {}
var _character_profile: Dictionary = {
	"race_id": "race_morningstar_human",
	"race_name_zh": "晨星人类",
	"true_name_zh": "未授真名",
	"level": 8,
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
var _race_options_label: Label
var _race_buttons_box: GridContainer = null
var _race_buttons: Dictionary = {}
var _district_entries: Array[Dictionary] = []
var _race_entries: Array[Dictionary] = []
var _active_district_id: String = "hydro_mill"
var _active_race_id: String = "race_morningstar_human"

# Journal widgets (Warm-Paper Dual Separated Spread + 待领匣)
var _journal_spread: HBoxContainer = null
var _journal_left_page: PanelContainer = null
var _journal_right_page: PanelContainer = null
var _journal_filter_buttons: Dictionary = {}
var _active_journal_filter: String = "全部"
var _journal_entries_box: VBoxContainer = null
var _journal_text: Label = null
var _macro_journal_text: Label = null
var _society_journal_text: Label = null
var _explain_text: Label = null
var _quest_buttons_box: VBoxContainer = null
var _quests_cache: Array[Dictionary] = []
var _tracked_quest_id: String = "q_hydro_mill"
var _active_artifact_idx: int = 0
var _artifact_pills: Array[Button] = []
var _artifact_title_label: Label = null
var _artifact_badge_label: Label = null
var _artifact_meta_label: Label = null
var _artifact_origin_val: Label = null
var _artifact_first_val: Label = null
var _artifact_current_val: Label = null
var _artifact_story_label: Label = null
var _artifact_icon_rect: TextureRect = null
var _faction_chips_row: HFlowContainer = null
var _rumor_rows_box: VBoxContainer = null
var _claim_box_strip: PanelContainer = null
var _claim_count_badge: Label = null
var _claim_item_claimed: bool = false
var _claim_btn: Button = null

# Workshop widgets
var _workshop_tab_buttons: Dictionary = {}
var _active_workshop_tab: String = "forge_anvil"
var _station_info_label: Label = null
var _station_kpi_row: HFlowContainer = null
var _station_market_section: VBoxContainer = null
var _station_market_row: HFlowContainer = null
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
	_freeport_tex = _load_freeport_texture()
	_build_panels_ui()
	_try_delegate_external_freeport_theme()
	_reflow_modal_bounds()
	_refresh_character_panel()
	_refresh_workshop_recipes()
	_refresh_inventory_kpi_strip()
	_refresh_inventory_icon_cards()
	_refresh_codex_entries()
	_refresh_society_widgets({}, [])
	_refresh_station_kpi_strip({}, {})
	_select_artifact(0)


func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED:
		_reflow_modal_bounds()


func _exit_tree() -> void:
	if is_panel_open():
		close_panels()
	_tab_buttons.clear()
	_tab_glyphs.clear()
	_tab_labels.clear()
	_panel_containers.clear()
	_equip_buttons.clear()
	_equip_icon_rects.clear()
	_inventory_kpi_values.clear()
	_char_attr_values.clear()
	_char_combat_values.clear()
	_class_buttons.clear()
	_subprof_buttons.clear()
	_district_buttons.clear()
	_race_buttons.clear()
	_workshop_tab_buttons.clear()
	_journal_filter_buttons.clear()
	_artifact_pills.clear()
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


func get_spine_tab_labels() -> PackedStringArray:
	var out: PackedStringArray = PackedStringArray()
	for tab: Dictionary in PANEL_TABS:
		var tid: String = str(tab["id"])
		var lbl_var: Variant = _tab_labels.get(tid, null)
		if lbl_var is Label and is_instance_valid(lbl_var):
			out.append((lbl_var as Label).text)
	return out


func get_freeport_ui_metadata() -> Dictionary:
	var equip_atlas_count: int = 0
	for k: Variant in _equip_icon_rects.keys():
		var tr_var: Variant = _equip_icon_rects[k]
		if tr_var is TextureRect and is_instance_valid(tr_var) and (tr_var as TextureRect).texture is AtlasTexture:
			equip_atlas_count += 1
	return {
		"theme_id": "freeport_at_sundown_a8125030",
		"spine_bg_hex": CC_NIGHT.to_html(false),
		"active_tab_hex": CC_RUST.to_html(false),
		"journal_left_paper_hex": CC_PAPER.to_html(false),
		"journal_right_paper_hex": CC_PAPER_FACING.to_html(false),
		"paper_ink_hex": CC_INK.to_html(false),
		"spine_tab_labels": Array(get_spine_tab_labels()),
		"omen_banner_mounted": (_omen_banner != null and is_instance_valid(_omen_banner)),
		"claim_box_mounted": (_claim_box_strip != null and is_instance_valid(_claim_box_strip)),
		"equip_atlas_icon_count": equip_atlas_count,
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

	if _omen_banner != null:
		_omen_banner.visible = (norm == "journal" or norm == "inventory" or norm == "workshop" or norm == "help" or norm == "map")

	if _content_scroll != null:
		_content_scroll.scroll_vertical = 0

	_update_tab_highlights()
	_update_panel_title(norm)
	_reflow_modal_bounds()

	if norm == "character":
		_refresh_character_panel()
	elif norm == "workshop":
		_refresh_workshop_recipes()
	elif norm == "inventory":
		_refresh_inventory_icon_cards()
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
		btn.custom_minimum_size = Vector2(0.0, PlayerTheme.CONTROL_H)
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.clip_text = true
		btn.text = dname
		btn.tooltip_text = "%s：%s" % [dname, sub] if not sub.is_empty() else dname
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
	_race_options_label.visible = not _race_entries.is_empty()
	_race_buttons_box.visible = _race_options_label.visible
	for child: Node in _race_buttons_box.get_children():
		_race_buttons_box.remove_child(child)
		child.free()
	for r: Dictionary in _race_entries:
		var rid: String = str(r.get("id", ""))
		var btn := Button.new()
		btn.custom_minimum_size = Vector2(0.0, PlayerTheme.CONTROL_H)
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
			btn.text = ("%s（当前）" % zh) if is_cur else zh
			_style_teal_card_button(btn, is_cur)
	_refresh_character_panel()


func update_inventory(inv: Dictionary, weapon_bonus_pct: int = 0) -> void:
	_inventory_cache = inv.duplicate(true)
	_weapon_bonus_pct = weapon_bonus_pct
	if _inventory_text != null:
		_inventory_text.text = "铜币 %d  淬火 +%d%%  铁矿 %d  木材 %d  鹿肉 %d" % [
			int(inv.get("copper", 0)),
			weapon_bonus_pct,
			int(inv.get("iron_ore", 0)),
			int(inv.get("timber", 0)),
			int(inv.get("venison", 0)),
		]
	_refresh_inventory_kpi_strip()
	_refresh_inventory_icon_cards()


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
			var tr_var: Variant = _equip_icon_rects.get(slot_name, null)
			if tr_var is TextureRect and is_instance_valid(tr_var):
				var icon_tex: AtlasTexture = SeedAtlasIconHelper.get_item_icon(next_item)
				if icon_tex == null:
					icon_tex = SeedAtlasIconHelper.get_item_icon(slot_name)
				(tr_var as TextureRect).texture = icon_tex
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
			_explain_text.text = "铭刻于第 27 日，灰帆水脉已畅通。"
		else:
			var clean_lines: PackedStringArray = PackedStringArray()
			for ln: String in explain_lines:
				clean_lines.append(_sanitize_copy(ln))
			_explain_text.text = "\n".join(clean_lines)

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
			qbtn.custom_minimum_size = Vector2(0.0, 30.0)
			qbtn.clip_text = true
			_style_paper_button(qbtn, is_tracked and not done)
			qbtn.pressed.connect(_on_track_quest_pressed.bind(qid))
			_quest_buttons_box.add_child(qbtn)


func update_macro_and_society_journal(macro_summary: Dictionary, factions: Dictionary, rumors: Array) -> void:
	if _macro_journal_text != null:
		if macro_summary.is_empty():
			_macro_journal_text.text = "战役章节：第一章 烬冠水脉\n前线态势：稳固\n深井进度：第 0 层"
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
				lines.append("战役章节：%s（第 %d 日）" % [ch_title, int(macro_summary.get("day", 1))])
				lines.append("前线态势：%s  压力 %d  补给 %d" % [
					str(wf.get("stance", "稳固")),
					int(wf.get("frontier_pressure_pm", 0)),
					int(wf.get("supply_stock", 0)),
				])
				lines.append("同伴编队：%d 人  阵型 %s  战术 %s" % [
					int(cp.get("party_size", 3)),
					str(cp.get("formation", "前卫")),
					str(cp.get("tactic_order", "随行")),
				])
				lines.append("深井进度：第 %d 层" % int(dw.get("current_floor", 0)))
			_macro_journal_text.text = "战役纪要\n" + "\n".join(lines)

	if _society_journal_text != null:
		var f_parts: PackedStringArray = PackedStringArray()
		var fkeys: Array = factions.keys()
		fkeys.sort()
		for fk: Variant in fkeys:
			var fd_raw: Variant = factions.get(fk, null)
			if fd_raw is Dictionary:
				var fd: Dictionary = fd_raw as Dictionary
				f_parts.append("%s %d（%s）" % [
					str(fd.get("name_zh", PlayerTheme.humanize_identifier(str(fk)))),
					int(fd.get("standing", 0)),
					str(fd.get("tier_zh", "中立")),
				])
		var f_line: String = "城邦势力声望：" + ("、".join(f_parts) if not f_parts.is_empty() else "磨坊公会 25（友善）、铜砧铁匠会 15（中立）")
		var r_lines: PackedStringArray = PackedStringArray()
		for i: int in range(mini(3, rumors.size())):
			var r_raw: Variant = rumors[i]
			if r_raw is Dictionary:
				var rd: Dictionary = r_raw as Dictionary
				r_lines.append("%s（可信度 %.0f%%）" % [
					_sanitize_copy(str(rd.get("headline_zh", ""))),
					clampf(float(rd.get("confidence", 1.0)) * 100.0, 0.0, 100.0),
				])
		var r_block: String = ("城内传闻：\n" + "\n".join(r_lines)) if not r_lines.is_empty() else "城内传闻：水磨坊今日重启供水，下城集市面粉行情看涨。"
		_society_journal_text.text = f_line + "\n\n" + r_block
	_refresh_society_widgets(factions, rumors)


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
		_station_info_label.text = "工坊产业：T%d %s\n有效税率：%.1f%%" % [est_tier, est_name, tax_pct]
		_refresh_station_kpi_strip({}, estate_status)
		_station_dynamic_recipes.clear()
		_refresh_workshop_recipes()
		return

	var st_type: String = str(station_data.get("station_type", _active_workshop_tab))
	if WORKSHOP_RECIPES.has(st_type):
		_active_workshop_tab = st_type
	var st_name: String = str(station_data.get("name_zh", PlayerTheme.humanize_identifier(st_type)))
	var prof_lvl: int = int(station_data.get("profession_level", 1))
	var tool_st: Dictionary = station_data.get("tool_state", {}) as Dictionary
	var est: Dictionary = station_data.get("estate", estate_status) as Dictionary
	var info_lines: PackedStringArray = PackedStringArray([
		"当前工位：%s  副职 Lv.%d" % [st_name, prof_lvl],
		"工具耐久：%d/%d  工坊产业：T%d %s" % [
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
				str(entry.get("name_zh", PlayerTheme.humanize_identifier(str(entry.get("item_id", ""))))),
				int(entry.get("buy_price", 0)),
				int(entry.get("sell_price", 0)),
			])
		info_lines.append("四区行情：" + "、".join(m_parts))

	_station_info_label.text = "\n".join(info_lines)
	_refresh_station_kpi_strip(station_data, estate_status)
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


func _load_freeport_texture() -> Texture2D:
	if ResourceLoader.exists(FREEPORT_KEY_ART_PATH):
		var res: Resource = ResourceLoader.load(FREEPORT_KEY_ART_PATH)
		if res is Texture2D:
			return res as Texture2D
	if FileAccess.file_exists(FREEPORT_KEY_ART_PATH):
		var bytes: PackedByteArray = FileAccess.get_file_as_bytes(FREEPORT_KEY_ART_PATH)
		if not bytes.is_empty():
			var img := Image.new()
			if img.load_webp_from_buffer(bytes) == OK and not img.is_empty():
				return ImageTexture.create_from_image(img)
	return null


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
	var txt: String = PlayerTheme.sanitize_copy(raw)
	txt = txt.replace("水/火/冰术 [3/4/5]", "水术/火术或精铁矿镐")
	txt = txt.replace("水/火/冰术[3/4/5]", "水术/火术或精铁矿镐")
	txt = txt.replace("Rust 权威水力核算", "水磨坊水力记录")
	txt = txt.replace("0 J 守恒误差", "运转顺畅")
	txt = txt.replace("0 模糊滤镜", "")
	return txt.strip_edges()


func _normalize_panel_name(raw_name: String) -> String:
	var k: String = raw_name.strip_edges().to_lower()
	match k:
		"inventory", "bag", "equip", "i":
			return "inventory"
		"character", "char", "roster", "stats", "evolution", "c":
			return "character"
		"map", "world_map", "realm", "travel", "m":
			return "map"
		"journal", "quests", "codex", "factions", "j":
			return "journal"
		"workshop", "craft", "crafting", "forge", "alchemy", "cooking", "k":
			return "workshop"
		"help", "controls", "f1":
			return "help"
		_:
			return "journal"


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
	var margin_x: float = 20.0 if vp.x < 1100.0 else 44.0
	var margin_y: float = 18.0 if vp.y < 640.0 else 36.0
	var card_w: float = clampf(vp.x - margin_x * 2.0, 580.0, 1180.0)
	var card_h: float = clampf(vp.y - margin_y * 2.0, 420.0, 760.0)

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
		var spine_w: float = 96.0 if card_w < 840.0 else 112.0
		_spine_panel.custom_minimum_size = Vector2(spine_w, 0.0)

	if _map_canvas != null:
		var map_h: float = clampf(card_h * 0.24, 118.0, 176.0)
		_map_canvas.custom_minimum_size = Vector2(0.0, map_h)


func _build_panels_ui() -> void:
	_backdrop = ColorRect.new()
	_backdrop.name = "ModalDimBackdrop"
	_backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	_backdrop.color = Color("#031419ac")
	_backdrop.visible = false
	add_child(_backdrop)

	_modal_card = PanelContainer.new()
	_modal_card.name = "SeedGamePanelsCard"
	_modal_card.visible = false
	_modal_card.clip_contents = true
	_modal_card.add_theme_stylebox_override("panel", _make_plate_style(CC_NIGHT, CC_HAIRLINE, 0.0, 0.0, 2, 1, 18))
	add_child(_modal_card)

	var shell_hbox := HBoxContainer.new()
	shell_hbox.name = "FolioShellRow"
	shell_hbox.add_theme_constant_override("separation", 0)
	shell_hbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	shell_hbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_modal_card.add_child(shell_hbox)

	# Left Vertical Navigation Spine (104-112px, #0a222b -> #09181f, matching 05_journal.png)
	_spine_panel = PanelContainer.new()
	_spine_panel.name = "FreeportNavSpine"
	_spine_panel.custom_minimum_size = Vector2(112.0, 0.0)
	_spine_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	var spine_style: StyleBoxFlat = _make_plate_style(CC_NIGHT, CC_HAIRLINE, 0.0, 18.0, 0, 0, 0)
	spine_style.border_width_right = 1
	_spine_panel.add_theme_stylebox_override("panel", spine_style)
	shell_hbox.add_child(_spine_panel)

	var spine_vbox := VBoxContainer.new()
	spine_vbox.add_theme_constant_override("separation", 4)
	spine_vbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_spine_panel.add_child(spine_vbox)

	var crown := SpineCrownMark.new()
	crown.name = "SpineCrownEmblem"
	crown.custom_minimum_size = Vector2(60.0, 48.0)
	crown.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	crown.mouse_filter = Control.MOUSE_FILTER_IGNORE
	spine_vbox.add_child(crown)

	var crown_spacer := Control.new()
	crown_spacer.custom_minimum_size = Vector2(0.0, 10.0)
	spine_vbox.add_child(crown_spacer)

	# Icon-above-label chapter tabs (ZERO [I]/[C]/[M] bracket clutter!)
	for tab: Dictionary in PANEL_TABS:
		var tid: String = str(tab["id"])
		var tbtn := Button.new()
		tbtn.name = "SpineTab_" + tid
		tbtn.text = ""
		tbtn.tooltip_text = "%s (%s)" % [str(tab["label_zh"]), str(tab["hotkey"])]
		tbtn.custom_minimum_size = Vector2(0.0, 62.0)
		tbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tbtn.pressed.connect(open_panel.bind(tid))
		_style_spine_tab_button(tbtn, false)
		spine_vbox.add_child(tbtn)

		var tab_col := VBoxContainer.new()
		tab_col.set_anchors_preset(Control.PRESET_FULL_RECT)
		tab_col.alignment = BoxContainer.ALIGNMENT_CENTER
		tab_col.add_theme_constant_override("separation", 4)
		tab_col.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tbtn.add_child(tab_col)

		var glyph := SpineTabGlyph.new()
		glyph.kind = str(tab["glyph"])
		glyph.tint = CC_MIST
		glyph.custom_minimum_size = Vector2(22.0, 22.0)
		glyph.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		glyph.mouse_filter = Control.MOUSE_FILTER_IGNORE
		tab_col.add_child(glyph)

		var tlbl := _make_label(str(tab["label_zh"]), 15, CC_MIST, true)
		tlbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		tab_col.add_child(tlbl)

		_tab_buttons[tid] = tbtn
		_tab_glyphs[tid] = glyph
		_tab_labels[tid] = tlbl

	var spine_push := Control.new()
	spine_push.size_flags_vertical = Control.SIZE_EXPAND_FILL
	spine_vbox.add_child(spine_push)

	# Circular 40x40 '×' Close Medallion at bottom of spine
	_close_btn = _make_close_medallion_button(close_panels)
	_close_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	spine_vbox.add_child(_close_btn)

	# Main Content Stage (deep teal gradient background)
	_stage_panel = PanelContainer.new()
	_stage_panel.name = "FreeportContentStage"
	_stage_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_stage_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_stage_panel.add_theme_stylebox_override("panel", _make_plate_style(Color("#0d242e"), CC_HAIRLINE, 0.0, 0.0, 0, 0, 0))
	shell_hbox.add_child(_stage_panel)

	var stage_vbox := VBoxContainer.new()
	stage_vbox.add_theme_constant_override("separation", 0)
	stage_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stage_vbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_stage_panel.add_child(stage_vbox)

	# Keep hidden title/badge labels for backward compatibility if inspected by callers
	_panel_title_label = _make_label("行旅手札", 18, CC_SALT, true)
	_panel_title_label.visible = false
	stage_vbox.add_child(_panel_title_label)
	_panel_hotkey_badge = _make_label("J", 11, CC_OCHRE)
	_panel_hotkey_badge.visible = false
	stage_vbox.add_child(_panel_hotkey_badge)

	_content_scroll = ScrollContainer.new()
	_content_scroll.name = "StageBodyScroll"
	_content_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_content_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO
	_content_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_content_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	stage_vbox.add_child(_content_scroll)

	var body_margin := MarginContainer.new()
	body_margin.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body_margin.add_theme_constant_override("margin_left", 24)
	body_margin.add_theme_constant_override("margin_right", 24)
	body_margin.add_theme_constant_override("margin_top", 20)
	body_margin.add_theme_constant_override("margin_bottom", 20)
	_content_scroll.add_child(body_margin)

	var panels_host := VBoxContainer.new()
	panels_host.name = "PanelsHost"
	panels_host.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	panels_host.add_theme_constant_override("separation", 18)
	body_margin.add_child(panels_host)

	# Top freeport.webp-masked "星象沉静" atmospheric omen banner (~72px tall, matching 05_journal.png)
	_build_omen_banner(panels_host)

	_build_inventory_panel(panels_host)
	_build_character_panel(panels_host)
	_build_map_panel(panels_host)
	_build_journal_panel(panels_host)
	_build_workshop_panel(panels_host)
	_build_help_panel(panels_host)


func _build_omen_banner(parent_box: VBoxContainer) -> void:
	_omen_banner = PanelContainer.new()
	_omen_banner.name = "FreeportOmenBanner"
	_omen_banner.custom_minimum_size = Vector2(0.0, 72.0)
	_omen_banner.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_omen_banner.clip_contents = true
	_omen_banner.add_theme_stylebox_override("panel", _make_plate_style(Color("#081d27"), CC_HAIRLINE, 0.0, 0.0, 2, 0, 0))
	parent_box.add_child(_omen_banner)

	if _freeport_tex != null:
		var art := TextureRect.new()
		art.name = "OmenBannerFreeportArt"
		art.texture = _freeport_tex
		art.set_anchors_preset(Control.PRESET_FULL_RECT)
		art.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		art.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		art.modulate = Color(1.0, 1.0, 1.0, 0.34)
		art.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_omen_banner.add_child(art)

	var grad := Gradient.new()
	grad.offsets = PackedFloat32Array([0.0, 1.0])
	grad.colors = PackedColorArray([Color("#071c27f2"), Color("#102935a8")])
	var gtex := GradientTexture2D.new()
	gtex.gradient = grad
	gtex.width = 256
	gtex.height = 16
	gtex.fill = GradientTexture2D.FILL_LINEAR
	gtex.fill_from = Vector2(0.0, 0.5)
	gtex.fill_to = Vector2(1.0, 0.5)
	var mask_rect := TextureRect.new()
	mask_rect.texture = gtex
	mask_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	mask_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	mask_rect.stretch_mode = TextureRect.STRETCH_SCALE
	mask_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_omen_banner.add_child(mask_rect)

	var pad := MarginContainer.new()
	pad.add_theme_constant_override("margin_left", 20)
	pad.add_theme_constant_override("margin_right", 20)
	pad.add_theme_constant_override("margin_top", 14)
	pad.add_theme_constant_override("margin_bottom", 14)
	_omen_banner.add_child(pad)

	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 12)
	pad.add_child(row)

	var astro := AstrolabeGlyph.new()
	astro.custom_minimum_size = Vector2(30.0, 30.0)
	astro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(astro)

	_omen_title_label = _make_label("星象沉静", 22, CC_OCHRE, true)
	row.add_child(_omen_title_label)

	var sp := Control.new()
	sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(sp)

	_omen_reading_label = _make_label("今日风平星稳，道路如常，循步而行自有本分收获。", 13, CC_SALT)
	_omen_reading_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	row.add_child(_omen_reading_label)


func _build_inventory_panel(parent_box: VBoxContainer) -> void:
	var inv_box := VBoxContainer.new()
	inv_box.name = "Panel_Inventory"
	inv_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	inv_box.add_theme_constant_override("separation", 12)
	inv_box.visible = false
	parent_box.add_child(inv_box)
	_panel_containers["inventory"] = inv_box

	var ledger_card := PanelContainer.new()
	var ledger_s: StyleBoxFlat = _make_plate_style(CC_NIGHT, CC_HAIRLINE, 14.0, 10.0, PlayerTheme.RADIUS_MD, 1, 0)
	ledger_s.border_width_top = 2
	ledger_s.border_color = CC_OCHRE
	ledger_card.add_theme_stylebox_override("panel", ledger_s)
	inv_box.add_child(ledger_card)

	var ledger_v := VBoxContainer.new()
	ledger_v.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
	ledger_card.add_child(ledger_v)

	# Hidden compatibility label preserving clean non-pipe inventory summary.
	_inventory_text = _make_label("铜币 145  淬火 +0%", 12, CC_SALT)
	_inventory_text.visible = false
	ledger_v.add_child(_inventory_text)

	var inv_kpi_grid := GridContainer.new()
	inv_kpi_grid.name = "InventoryKpiGrid"
	inv_kpi_grid.columns = 5
	inv_kpi_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	inv_kpi_grid.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	inv_kpi_grid.add_theme_constant_override("v_separation", PlayerTheme.SPACE_SM)
	ledger_v.add_child(inv_kpi_grid)
	_inventory_kpi_values.clear()
	for kpi_spec: Array in [
		["copper", "铜币余额", CC_OCHRE],
		["weapon_bonus", "淬火加成", CC_FLAME],
		["iron_ore", "原矿储量", CC_SALT],
		["timber", "建材木材", CC_SALT],
		["venison", "猎获鹿肉", CC_VERDIGRIS],
	]:
		var tile_info: Dictionary = _make_metric_tile(str(kpi_spec[1]), "0", kpi_spec[2] as Color)
		inv_kpi_grid.add_child(tile_info["card"] as PanelContainer)
		_inventory_kpi_values[str(kpi_spec[0])] = tile_info["value_label"] as Label

	inv_box.add_child(_make_label("行囊物产 (3D 微体素图鉴)", 14, CC_OCHRE, true))
	_inventory_icon_grid = GridContainer.new()
	_inventory_icon_grid.name = "InventoryAtlasGrid"
	_inventory_icon_grid.columns = 4
	_inventory_icon_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_inventory_icon_grid.add_theme_constant_override("h_separation", 8)
	_inventory_icon_grid.add_theme_constant_override("v_separation", 8)
	inv_box.add_child(_inventory_icon_grid)

	inv_box.add_child(_make_label("穿戴槽位与即时换装", 14, CC_OCHRE, true))

	var equip_grid := GridContainer.new()
	equip_grid.columns = 2
	equip_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	equip_grid.add_theme_constant_override("h_separation", 10)
	equip_grid.add_theme_constant_override("v_separation", 8)
	inv_box.add_child(equip_grid)
	for slot_def: Dictionary in EQUIP_SLOTS:
		var sname: String = str(slot_def["slot"])
		var cur_item: String = str(_equipment_state.get(sname, ""))
		var row_card := PanelContainer.new()
		row_card.add_theme_stylebox_override("panel", _make_plate_style(CC_SEA, CC_HAIRLINE, 8.0, 6.0, 3, 1, 0))
		row_card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		equip_grid.add_child(row_card)

		var hbox := HBoxContainer.new()
		hbox.add_theme_constant_override("separation", 10)
		hbox.alignment = BoxContainer.ALIGNMENT_CENTER
		row_card.add_child(hbox)

		var icon_frame := PanelContainer.new()
		icon_frame.custom_minimum_size = Vector2(36.0, 36.0)
		icon_frame.add_theme_stylebox_override("panel", _make_plate_style(CC_NIGHT, CC_HAIRLINE, 2.0, 2.0, 3, 1, 0))
		hbox.add_child(icon_frame)

		var icon_tr := TextureRect.new()
		icon_tr.name = "EquipAtlasIcon_" + sname
		icon_tr.custom_minimum_size = Vector2(30.0, 30.0)
		icon_tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		icon_tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		var itex: AtlasTexture = SeedAtlasIconHelper.get_item_icon(cur_item)
		if itex == null:
			itex = SeedAtlasIconHelper.get_item_icon(sname)
		icon_tr.texture = itex
		icon_frame.add_child(icon_tr)
		_equip_icon_rects[sname] = icon_tr

		var ebtn := Button.new()
		ebtn.custom_minimum_size = Vector2(0.0, PlayerTheme.CONTROL_H)
		ebtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ebtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		ebtn.clip_text = true
		ebtn.text = "%s：%s" % [str(slot_def["label_zh"]), cur_item]
		_style_teal_card_button(ebtn, false)
		ebtn.pressed.connect(cycle_equipment_slot.bind(sname))
		hbox.add_child(ebtn)
		_equip_buttons[sname] = ebtn

	var quick_ws_btn := Button.new()
	quick_ws_btn.text = "前往工坊"
	quick_ws_btn.custom_minimum_size = Vector2(0.0, PlayerTheme.CONTROL_H)
	quick_ws_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_style_ochre_primary_button(quick_ws_btn)
	quick_ws_btn.pressed.connect(open_panel.bind("workshop"))
	inv_box.add_child(quick_ws_btn)


func _refresh_inventory_kpi_strip() -> void:
	if _inventory_kpi_values.is_empty():
		return
	var vals: Dictionary = {
		"copper": "%d 枚" % int(_inventory_cache.get("copper", 145)),
		"weapon_bonus": "+%d%%" % _weapon_bonus_pct,
		"iron_ore": "%d 块" % int(_inventory_cache.get("iron_ore", 0)),
		"timber": "%d 根" % int(_inventory_cache.get("timber", 0)),
		"venison": "%d 份" % int(_inventory_cache.get("venison", 0)),
	}
	for k: String in vals.keys():
		var lbl_v: Variant = _inventory_kpi_values.get(k, null)
		if lbl_v is Label and is_instance_valid(lbl_v):
			(lbl_v as Label).text = str(vals[k])


func _refresh_inventory_icon_cards() -> void:
	if _inventory_icon_grid == null:
		return
	for child: Node in _inventory_icon_grid.get_children():
		_inventory_icon_grid.remove_child(child)
		child.free()
	var items_spec: Array[Dictionary] = [
		{"key": "flour_sacks", "name": "精磨面粉", "icon": "food_artisan_crusty_bread_loaf", "unit": "袋", "def": 3},
		{"key": "hearth_bread", "name": "热麦饼", "icon": "ration", "unit": "枚", "def": 2},
		{"key": "water_vials", "name": "净水瓶", "icon": "item_potion_sapphire_blue", "unit": "瓶", "def": 4},
		{"key": "iron_ingots", "name": "锻造铁锭", "icon": "furn_blacksmith_iron_anvil", "unit": "块", "def": 3},
		{"key": "herbs", "name": "山谷草药", "icon": "item_potion_emerald_green", "unit": "束", "def": 5},
		{"key": "ember_shards", "name": "余烬结晶", "icon": "hud_spell_fireball", "unit": "颗", "def": 2},
		{"key": "frost_crystals", "name": "霜晶碎片", "icon": "hud_spell_ice_crystal", "unit": "片", "def": 1},
		{"key": "copper", "name": "灰帆铜币", "icon": "item_gold_coin_pouch", "unit": "枚", "def": 145},
	]
	for spec: Dictionary in items_spec:
		var card := PanelContainer.new()
		card.add_theme_stylebox_override("panel", _make_plate_style(CC_SEA, CC_HAIRLINE, 8.0, 6.0, 3, 1, 0))
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		_inventory_icon_grid.add_child(card)

		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 8)
		row.alignment = BoxContainer.ALIGNMENT_CENTER
		card.add_child(row)

		var tr := TextureRect.new()
		tr.custom_minimum_size = Vector2(32.0, 32.0)
		tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		tr.texture = SeedAtlasIconHelper.get_item_icon(str(spec["icon"]))
		row.add_child(tr)

		var col := VBoxContainer.new()
		col.add_theme_constant_override("separation", 1)
		col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(col)

		col.add_child(_make_label(str(spec["name"]), 12, CC_SALT))
		var qty: int = int(_inventory_cache.get(str(spec["key"]), int(spec["def"])))
		col.add_child(_make_label("%d %s" % [qty, str(spec["unit"])], 11, CC_VERDIGRIS))


func _build_character_panel(parent_box: VBoxContainer) -> void:
	## 06_roster.png parity: dual-realm banners + party roster with real oil portraits + 传家匣.
	var char_box := VBoxContainer.new()
	char_box.name = "Panel_Character"
	char_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	char_box.add_theme_constant_override("separation", 14)
	char_box.visible = false
	parent_box.add_child(char_box)
	_panel_containers["character"] = char_box

	# Dual-realm atmospheric banner strip (06_roster.png top)
	var realm_strip := HBoxContainer.new()
	realm_strip.add_theme_constant_override("separation", PlayerTheme.SPACE_MD)
	realm_strip.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	char_box.add_child(realm_strip)
	realm_strip.add_child(_make_realm_banner_chip("共享核心区", "联机可见", Color("#352324"), CC_OCHRE))
	realm_strip.add_child(_make_realm_banner_chip("个人野外", "邀友可入", Color("#073333"), CC_VERDIGRIS))

	char_box.add_child(_make_label("行者名册", 18, CC_SALT, true))

	# 3-column party roster cards with real WebP portraits (06_roster.png)
	var roster_grid := GridContainer.new()
	roster_grid.columns = 3
	roster_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	roster_grid.add_theme_constant_override("h_separation", PlayerTheme.SPACE_MD)
	roster_grid.add_theme_constant_override("v_separation", PlayerTheme.SPACE_MD)
	char_box.add_child(roster_grid)

	var party_specs: Array[Dictionary] = [
		{"name": "索林·铜砧", "lv": "Lv.8", "race": "矮人", "role": "战士", "world": "官方精选大陆（第一纪元）", "portrait": "hero_dwarf_ranger", "active": true},
		{"name": "艾琳·银叶", "lv": "Lv.6", "race": "精灵", "role": "游侠", "world": "翠环白桦自由星海", "portrait": "hero_woodelf_druid", "active": false},
		{"name": "凯尔·悬渡", "lv": "Lv.5", "race": "人类", "role": "吟游诗人", "world": "官方精选大陆（第一纪元）", "portrait": "hero_human_mercenary", "active": false},
	]
	for ps: Dictionary in party_specs:
		var card := PanelContainer.new()
		var is_act: bool = bool(ps["active"])
		var cs: StyleBoxFlat = _make_plate_style(Color("#193b42") if is_act else Color("#122d36"), CC_FLAME if is_act else CC_HAIRLINE, 14.0, 12.0, PlayerTheme.RADIUS_MD, 0, 0)
		cs.border_width_top = 2 if is_act else 1
		card.add_theme_stylebox_override("panel", cs)
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		roster_grid.add_child(card)

		var cv := VBoxContainer.new()
		cv.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
		card.add_child(cv)

		var top_r := HBoxContainer.new()
		top_r.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
		cv.add_child(top_r)

		var ptr := TextureRect.new()
		ptr.custom_minimum_size = Vector2(36.0, 36.0)
		ptr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ptr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		ptr.texture = SeedAtlasIconHelper.get_portrait_texture(str(ps["portrait"]))
		top_r.add_child(ptr)

		var name_col := VBoxContainer.new()
		name_col.add_theme_constant_override("separation", PlayerTheme.SPACE_XS)
		name_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		top_r.add_child(name_col)
		name_col.add_child(_make_label("%s %s" % [str(ps["name"]), str(ps["lv"])], 14, CC_SALT, true))
		var tag_row := HBoxContainer.new()
		tag_row.add_theme_constant_override("separation", PlayerTheme.SPACE_XS)
		name_col.add_child(tag_row)
		tag_row.add_child(PlayerTheme.make_status_pill(str(ps["race"]), CC_MIST, true))
		tag_row.add_child(PlayerTheme.make_status_pill(str(ps["role"]), CC_OCHRE if is_act else CC_VERDIGRIS, true))

		cv.add_child(_make_label(str(ps["world"]), 11, CC_MIST))

		var act_btn := Button.new()
		act_btn.text = "当前" if is_act else "切换"
		act_btn.custom_minimum_size = Vector2(68.0, PlayerTheme.CONTROL_H_COMPACT)
		act_btn.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		if is_act:
			_style_teal_card_button(act_btn, false)
		else:
			_style_ochre_primary_button(act_btn)
		cv.add_child(act_btn)

	# Active character detail & class/sub-profession selector
	var id_card := PanelContainer.new()
	var id_s: StyleBoxFlat = _make_plate_style(CC_NIGHT, CC_HAIRLINE, 14.0, 12.0, PlayerTheme.RADIUS_MD, 1, 0)
	id_s.border_width_top = 2
	id_s.border_color = CC_FLAME
	id_card.add_theme_stylebox_override("panel", id_s)
	char_box.add_child(id_card)

	var id_vbox := VBoxContainer.new()
	id_vbox.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
	id_card.add_child(id_vbox)

	_char_header_label = _make_label("晨星人类  剑咏者 Lv.8", 16, CC_OCHRE, true)
	_char_header_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_char_header_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	id_vbox.add_child(_char_header_label)

	_char_meta_chips_row = HFlowContainer.new()
	_char_meta_chips_row.name = "CharacterMetaChips"
	_char_meta_chips_row.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	_char_meta_chips_row.add_theme_constant_override("v_separation", PlayerTheme.SPACE_XS)
	_char_meta_chips_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	id_vbox.add_child(_char_meta_chips_row)

	var attr_grid := GridContainer.new()
	attr_grid.name = "CharacterAttributeGrid"
	attr_grid.columns = 6
	attr_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	attr_grid.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	attr_grid.add_theme_constant_override("v_separation", PlayerTheme.SPACE_SM)
	id_vbox.add_child(attr_grid)
	_char_attr_values.clear()
	for attr_pair: Array in [
		["STR", "力量"], ["DEX", "敏捷"], ["CON", "体质"],
		["INT", "智力"], ["WIS", "感知"], ["CHA", "魅力"],
	]:
		var atile: Dictionary = _make_metric_tile(str(attr_pair[1]), "12", CC_SALT)
		attr_grid.add_child(atile["card"] as PanelContainer)
		_char_attr_values[str(attr_pair[0])] = atile["value_label"] as Label

	var combat_grid := GridContainer.new()
	combat_grid.name = "CharacterCombatStatGrid"
	combat_grid.columns = 4
	combat_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	combat_grid.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	combat_grid.add_theme_constant_override("v_separation", PlayerTheme.SPACE_SM)
	id_vbox.add_child(combat_grid)
	_char_combat_values.clear()
	for c_pair: Array in [
		["atk", "攻击加成", CC_FLAME],
		["armor", "护甲值", CC_SALT],
		["crit", "暴击率", CC_OCHRE],
		["elem", "元素亲和", CC_VERDIGRIS],
	]:
		var ctile: Dictionary = _make_metric_tile(str(c_pair[1]), "--", c_pair[2] as Color)
		combat_grid.add_child(ctile["card"] as PanelContainer)
		_char_combat_values[str(c_pair[0])] = ctile["value_label"] as Label

	# Hidden compatibility summary (zero pipe soup)
	_char_stats_label = _make_label("力量 14  敏捷 13  体质 14  智力 15  感知 12  魅力 11", 12, CC_SALT)
	_char_stats_label.visible = false
	id_vbox.add_child(_char_stats_label)

	char_box.add_child(_make_label("主职专精", 13, CC_OCHRE, true))
	var cls_grid := GridContainer.new()
	cls_grid.columns = 2
	cls_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cls_grid.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	cls_grid.add_theme_constant_override("v_separation", PlayerTheme.SPACE_SM)
	char_box.add_child(cls_grid)
	for c: Dictionary in MAIN_CLASSES:
		var cid: String = str(c["id"])
		var cbtn := Button.new()
		cbtn.custom_minimum_size = Vector2(0.0, PlayerTheme.CONTROL_H)
		cbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		cbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		cbtn.clip_text = true
		cbtn.text = "%s  %s（%s）" % [str(c["name_zh"]), str(c["tag"]), str(c["bonus"])]
		cbtn.pressed.connect(select_main_class.bind(cid))
		cls_grid.add_child(cbtn)
		_class_buttons[cid] = cbtn

	char_box.add_child(_make_label("副职工艺", 13, CC_OCHRE, true))
	var prof_grid := GridContainer.new()
	prof_grid.columns = 2
	prof_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	prof_grid.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	prof_grid.add_theme_constant_override("v_separation", PlayerTheme.SPACE_SM)
	char_box.add_child(prof_grid)
	for p: Dictionary in SUB_PROFESSIONS:
		var pid: String = str(p["id"])
		var pbtn := Button.new()
		pbtn.custom_minimum_size = Vector2(0.0, PlayerTheme.CONTROL_H)
		pbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pbtn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		pbtn.clip_text = true
		pbtn.text = "%s Lv.%d（经验 %d/%d）" % [str(p["name_zh"]), int(p["level"]), int(p["xp"]), int(p["next_xp"])]
		pbtn.pressed.connect(select_sub_profession.bind(pid))
		prof_grid.add_child(pbtn)
		_subprof_buttons[pid] = pbtn

	var evo_card := PanelContainer.new()
	var evo_s: StyleBoxFlat = _make_plate_style(CC_SEA, CC_HAIRLINE, 12.0, 8.0, PlayerTheme.RADIUS_MD, 2, 0)
	evo_s.border_color = CC_VERDIGRIS
	evo_card.add_theme_stylebox_override("panel", evo_s)
	char_box.add_child(evo_card)

	_char_evolution_label = _make_label("血脉进化  阶段 1 初火行者 → 下一阶：真名觉醒", 12, CC_VERDIGRIS)
	_char_evolution_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_char_evolution_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	evo_card.add_child(_char_evolution_label)


func _make_realm_banner_chip(title_txt: String, badge_txt: String, bg_col: Color, fg_col: Color) -> PanelContainer:
	var p := PanelContainer.new()
	p.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	p.custom_minimum_size = Vector2(0.0, 44.0)
	p.clip_contents = true
	p.add_theme_stylebox_override("panel", _make_plate_style(bg_col, CC_HAIRLINE, 14.0, 8.0, PlayerTheme.RADIUS_MD, 0, 0))
	if _freeport_tex != null:
		var bg := TextureRect.new()
		bg.texture = _freeport_tex
		bg.set_anchors_preset(Control.PRESET_FULL_RECT)
		bg.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		bg.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		bg.modulate = Color(1.0, 1.0, 1.0, 0.20)
		bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
		p.add_child(bg)
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
	p.add_child(row)
	var title_lbl := _make_label(title_txt, 14, fg_col, true)
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(title_lbl)
	row.add_child(PlayerTheme.make_status_pill(badge_txt, fg_col, true))
	return p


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

	_race_options_label = _make_label("行者血脉外观切换", 13, CC_OCHRE, true)
	map_box.add_child(_race_options_label)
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

	for pair: Array in [
		["切换天气", func() -> void: weather_cycle_requested.emit(), false],
		["切换昼夜", func() -> void: day_night_jump_requested.emit(), false],
		["画质档位", func() -> void: quality_cycle_requested.emit(), false],
		["快速保存", func() -> void: quick_save_requested.emit(), true],
		["读取存档", func() -> void: quick_load_requested.emit(), false],
		["返回标题", func() -> void: return_to_menu_requested.emit(), false],
	]:
		var b := Button.new()
		b.text = str(pair[0])
		b.custom_minimum_size = Vector2(0.0, 32.0)
		if bool(pair[2]):
			_style_ochre_primary_button(b)
		else:
			_style_teal_card_button(b, false)
		b.pressed.connect(pair[1] as Callable)
		util_row.add_child(b)


func _build_journal_panel(parent_box: VBoxContainer) -> void:
	## 1:1 05_journal.png: TWO separated warm-parchment cards (#f1e6ca & #e7d9b8)
	## with hexagonal wax-seal icons & filter chips, plus bottom "待领匣" footer strip.
	var jrn_box := VBoxContainer.new()
	jrn_box.name = "Panel_Journal"
	jrn_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	jrn_box.add_theme_constant_override("separation", 16)
	jrn_box.visible = false
	parent_box.add_child(jrn_box)
	_panel_containers["journal"] = jrn_box

	# Hidden compatibility label preserving get_macro_journal_text() cleanly
	_macro_journal_text = _make_label("战役章节：第一章 烬冠水脉\n前线态势：稳固\n深井进度：第 0 层", 12, CC_SALT)
	_macro_journal_text.visible = false
	jrn_box.add_child(_macro_journal_text)

	# Dual Separated Warm-Paper Cards (1.36fr : 1fr, 16px separation)
	_journal_spread = HBoxContainer.new()
	_journal_spread.name = "JournalWarmPaperSpread"
	_journal_spread.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_journal_spread.add_theme_constant_override("separation", 16)
	jrn_box.add_child(_journal_spread)

	# Left Warm-Paper Card (#f1e6ca): 行旅手札 + filter chips + hexagonal wax-seal entries
	_journal_left_page = PanelContainer.new()
	_journal_left_page.name = "JournalLeftWarmPaper"
	_journal_left_page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_journal_left_page.size_flags_stretch_ratio = 1.36
	_journal_left_page.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_journal_left_page.add_theme_stylebox_override("panel", _make_plate_style(CC_PAPER, CC_RULE, 20.0, 18.0, 0, 0, 6))
	_journal_spread.add_child(_journal_left_page)

	var left_vbox := VBoxContainer.new()
	left_vbox.add_theme_constant_override("separation", 10)
	_journal_left_page.add_child(left_vbox)

	var left_hdr := HBoxContainer.new()
	left_hdr.add_theme_constant_override("separation", 8)
	left_hdr.alignment = BoxContainer.ALIGNMENT_CENTER
	left_vbox.add_child(left_hdr)
	var left_title := _make_label("行旅手札", 20, CC_INK, true)
	left_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_hdr.add_child(left_title)

	for f_cat: String in ["全部", "奇遇", "生态", "手作"]:
		var fbtn := Button.new()
		fbtn.text = f_cat
		fbtn.custom_minimum_size = Vector2(40.0, 26.0)
		_style_paper_button(fbtn, f_cat == _active_journal_filter)
		fbtn.pressed.connect(_set_journal_filter.bind(f_cat))
		left_hdr.add_child(fbtn)
		_journal_filter_buttons[f_cat] = fbtn

	var left_rule := ColorRect.new()
	left_rule.custom_minimum_size = Vector2(0.0, 1.0)
	left_rule.color = CC_RULE
	left_vbox.add_child(left_rule)

	_journal_entries_box = VBoxContainer.new()
	_journal_entries_box.name = "JournalCodexEntries"
	_journal_entries_box.add_theme_constant_override("separation", 8)
	_journal_entries_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_vbox.add_child(_journal_entries_box)

	_quest_buttons_box = VBoxContainer.new()
	_quest_buttons_box.add_theme_constant_override("separation", 4)
	_quest_buttons_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_vbox.add_child(_quest_buttons_box)

	_journal_text = _make_label("尚无委托记录", 12, CC_INK)
	_journal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_journal_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_vbox.add_child(_journal_text)

	# Right Separated Warm-Paper Card (#e7d9b8): 器物铭刻 + provenance + 所得纪事
	_journal_right_page = PanelContainer.new()
	_journal_right_page.name = "JournalRightFacingPaper"
	_journal_right_page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_journal_right_page.size_flags_stretch_ratio = 1.0
	_journal_right_page.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_journal_right_page.add_theme_stylebox_override("panel", _make_plate_style(CC_PAPER_FACING, CC_RULE, 20.0, 18.0, 0, 0, 6))
	_journal_spread.add_child(_journal_right_page)

	var right_vbox := VBoxContainer.new()
	right_vbox.add_theme_constant_override("separation", 10)
	_journal_right_page.add_child(right_vbox)

	right_vbox.add_child(_make_label("器物铭刻", 20, CC_INK, true))
	var right_rule_top := ColorRect.new()
	right_rule_top.custom_minimum_size = Vector2(0.0, 1.0)
	right_rule_top.color = CC_RULE
	right_vbox.add_child(right_rule_top)

	var pill_row := HBoxContainer.new()
	pill_row.add_theme_constant_override("separation", 8)
	right_vbox.add_child(pill_row)
	_artifact_pills.clear()
	for i: int in range(ARTIFACT_IMPRINTS.size()):
		var ab := Button.new()
		ab.text = str(ARTIFACT_IMPRINTS[i]["title"])
		ab.custom_minimum_size = Vector2(78.0, 28.0)
		_style_paper_button(ab, i == 0)
		ab.pressed.connect(_select_artifact.bind(i))
		pill_row.add_child(ab)
		_artifact_pills.append(ab)

	var art_head := HBoxContainer.new()
	art_head.add_theme_constant_override("separation", 10)
	art_head.alignment = BoxContainer.ALIGNMENT_CENTER
	right_vbox.add_child(art_head)

	var art_wax := HexWaxSeal.new()
	art_wax.fill_color = CC_RUST
	art_wax.icon_kind = "key"
	art_wax.custom_minimum_size = Vector2(26.0, 28.0)
	art_head.add_child(art_wax)

	_artifact_icon_rect = TextureRect.new()
	_artifact_icon_rect.custom_minimum_size = Vector2(28.0, 28.0)
	_artifact_icon_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_artifact_icon_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	art_head.add_child(_artifact_icon_rect)

	_artifact_title_label = _make_label("炽誓古剑", 17, CC_RUST, true)
	_artifact_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	art_head.add_child(_artifact_title_label)

	var tag_bg := PanelContainer.new()
	tag_bg.add_theme_stylebox_override("panel", _make_plate_style(Color(0.24, 0.32, 0.28, 0.12), Color(0, 0, 0, 0), 7.0, 2.0, PlayerTheme.RADIUS_SM, 0, 0))
	_artifact_badge_label = _make_label("个人铭刻", 11, CC_RUST)
	tag_bg.add_child(_artifact_badge_label)
	art_head.add_child(tag_bg)

	var prov_grid := GridContainer.new()
	prov_grid.name = "ArtifactProvenanceGrid"
	prov_grid.columns = 2
	prov_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	prov_grid.add_theme_constant_override("h_separation", PlayerTheme.SPACE_MD)
	prov_grid.add_theme_constant_override("v_separation", PlayerTheme.SPACE_XS)
	right_vbox.add_child(prov_grid)

	prov_grid.add_child(_make_label("出自", 12, CC_INK_MUTED))
	_artifact_origin_val = _make_label("官方精选大陆（第一纪元）", 12, CC_INK)
	_artifact_origin_val.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_artifact_origin_val.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	prov_grid.add_child(_artifact_origin_val)

	prov_grid.add_child(_make_label("首持", 12, CC_INK_MUTED))
	_artifact_first_val = _make_label("索林·铜砧", 12, CC_INK)
	_artifact_first_val.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	prov_grid.add_child(_artifact_first_val)

	prov_grid.add_child(_make_label("现持", 12, CC_INK_MUTED))
	_artifact_current_val = _make_label("索林·铜砧", 12, CC_INK)
	_artifact_current_val.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	prov_grid.add_child(_artifact_current_val)

	# Hidden compatibility label preserving provenance text
	_artifact_meta_label = _make_label("出自 官方精选大陆（第一纪元）\n首持 索林·铜砧\n现持 索林·铜砧", 12, CC_INK)
	_artifact_meta_label.visible = false
	right_vbox.add_child(_artifact_meta_label)

	var right_rule := ColorRect.new()
	right_rule.custom_minimum_size = Vector2(0.0, 1.0)
	right_rule.color = CC_RULE
	right_vbox.add_child(right_rule)

	right_vbox.add_child(_make_label("所得纪事", 13, CC_RUST, true))

	_artifact_story_label = _make_label("铭刻于第 27 日\n灰帆深井第30层守卫战后亲手锻成", 12, CC_INK_MUTED)
	_artifact_story_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	right_vbox.add_child(_artifact_story_label)

	var society_rule := ColorRect.new()
	society_rule.custom_minimum_size = Vector2(0.0, 1.0)
	society_rule.color = CC_RULE
	right_vbox.add_child(society_rule)

	right_vbox.add_child(_make_label("城邦势力声望", 13, CC_RUST, true))
	_faction_chips_row = HFlowContainer.new()
	_faction_chips_row.name = "SocietyFactionChips"
	_faction_chips_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_faction_chips_row.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	_faction_chips_row.add_theme_constant_override("v_separation", PlayerTheme.SPACE_XS)
	right_vbox.add_child(_faction_chips_row)

	right_vbox.add_child(_make_label("城内传闻", 13, CC_RUST, true))
	_rumor_rows_box = VBoxContainer.new()
	_rumor_rows_box.name = "SocietyRumorRows"
	_rumor_rows_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_rumor_rows_box.add_theme_constant_override("separation", PlayerTheme.SPACE_XS)
	right_vbox.add_child(_rumor_rows_box)

	# Hidden compatibility label preserving get_society_journal_text() cleanly
	_society_journal_text = _make_label("城邦势力声望：磨坊公会 25（友善）\n城内传闻：水磨坊今日重启供水。", 11, CC_INK_MUTED)
	_society_journal_text.visible = false
	right_vbox.add_child(_society_journal_text)

	_explain_text = _make_label("水磨坊脉道畅通，静待启程。", 11, CC_INK_MUTED)
	_explain_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_explain_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_vbox.add_child(_explain_text)

	# Bottom "待领匣" footer strip (matching 05_journal.png bottom!)
	_claim_box_strip = PanelContainer.new()
	_claim_box_strip.name = "PendingClaimBoxStrip"
	_claim_box_strip.add_theme_stylebox_override("panel", _make_plate_style(Color("#091e27"), CC_HAIRLINE, 16.0, 12.0, 2, 0, 0))
	jrn_box.add_child(_claim_box_strip)

	var claim_v := VBoxContainer.new()
	claim_v.add_theme_constant_override("separation", 8)
	_claim_box_strip.add_child(claim_v)

	var claim_hdr := HBoxContainer.new()
	claim_hdr.alignment = BoxContainer.ALIGNMENT_CENTER
	claim_v.add_child(claim_hdr)
	var claim_title := _make_label("待领匣", 17, CC_SALT, true)
	claim_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	claim_hdr.add_child(claim_title)
	var badge_box := PanelContainer.new()
	badge_box.add_theme_stylebox_override("panel", _make_plate_style(CC_RUST, CC_RUST, 8.0, 2.0, 2, 0, 0))
	_claim_count_badge = _make_label("1 件待领", 11, CC_SALT)
	badge_box.add_child(_claim_count_badge)
	claim_hdr.add_child(badge_box)

	var claim_rule := ColorRect.new()
	claim_rule.custom_minimum_size = Vector2(0.0, 1.0)
	claim_rule.color = CC_HAIRLINE
	claim_v.add_child(claim_rule)

	var claim_row := HBoxContainer.new()
	claim_row.add_theme_constant_override("separation", 10)
	claim_row.alignment = BoxContainer.ALIGNMENT_CENTER
	claim_v.add_child(claim_row)

	var hammer_tr := TextureRect.new()
	hammer_tr.custom_minimum_size = Vector2(28.0, 28.0)
	hammer_tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	hammer_tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	hammer_tr.texture = SeedAtlasIconHelper.get_item_icon("wpn_warhammer")
	claim_row.add_child(hammer_tr)

	claim_row.add_child(_make_label("霜纹古锻锤", 13, CC_SALT))
	var delivery_tag := PanelContainer.new()
	delivery_tag.add_theme_stylebox_override("panel", _make_plate_style(Color("#193841"), CC_HAIRLINE, 7.0, 2.0, 2, 0, 0))
	delivery_tag.add_child(_make_label("暂存投递", 11, CC_MIST))
	claim_row.add_child(delivery_tag)

	var c_sp := Control.new()
	c_sp.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	claim_row.add_child(c_sp)

	_claim_btn = Button.new()
	_claim_btn.text = "领取"
	_claim_btn.custom_minimum_size = Vector2(68.0, 32.0)
	_style_ochre_primary_button(_claim_btn)
	_claim_btn.pressed.connect(_on_claim_pending_item)
	claim_row.add_child(_claim_btn)


func _set_journal_filter(cat: String) -> void:
	_active_journal_filter = cat
	for k: Variant in _journal_filter_buttons.keys():
		var b_var: Variant = _journal_filter_buttons[k]
		if b_var is Button and is_instance_valid(b_var):
			_style_paper_button(b_var as Button, str(k) == _active_journal_filter)
	_refresh_codex_entries()


func _refresh_codex_entries() -> void:
	if _journal_entries_box == null:
		return
	for child: Node in _journal_entries_box.get_children():
		_journal_entries_box.remove_child(child)
		child.free()
	for i: int in range(CODEX_SAMPLE_NOTES.size()):
		var note: Dictionary = CODEX_SAMPLE_NOTES[i]
		var cat: String = str(note["cat"])
		if _active_journal_filter != "全部" and cat != _active_journal_filter:
			continue
		if _journal_entries_box.get_child_count() > 0:
			var sep := ColorRect.new()
			sep.custom_minimum_size = Vector2(0.0, 1.0)
			sep.color = CC_RULE
			_journal_entries_box.add_child(sep)

		var entry_v := VBoxContainer.new()
		entry_v.add_theme_constant_override("separation", 4)
		_journal_entries_box.add_child(entry_v)

		var head := HBoxContainer.new()
		head.add_theme_constant_override("separation", 10)
		head.alignment = BoxContainer.ALIGNMENT_CENTER
		entry_v.add_child(head)

		var seal := HexWaxSeal.new()
		seal.fill_color = CC_WAX_TEAL if bool(note["teal"]) else CC_RUST
		seal.icon_kind = "leaf" if bool(note["teal"]) else "crest"
		seal.custom_minimum_size = Vector2(26.0, 28.0)
		head.add_child(seal)

		var tlbl := _make_label(str(note["title"]), 15, CC_INK, true)
		tlbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		head.add_child(tlbl)

		var cat_chip := PanelContainer.new()
		cat_chip.add_theme_stylebox_override("panel", _make_plate_style(Color(0.24, 0.32, 0.28, 0.12), Color(0, 0, 0, 0), 7.0, 2.0, 2, 0, 0))
		cat_chip.add_child(_make_label(cat, 11, CC_RUST))
		head.add_child(cat_chip)

		var body_m := MarginContainer.new()
		body_m.add_theme_constant_override("margin_left", 36)
		entry_v.add_child(body_m)
		var blbl := _make_label(str(note["body"]), 12, CC_INK_MUTED)
		blbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		blbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		body_m.add_child(blbl)


func _select_artifact(idx: int) -> void:
	_active_artifact_idx = clampi(idx, 0, ARTIFACT_IMPRINTS.size() - 1)
	for i: int in range(_artifact_pills.size()):
		_style_paper_button(_artifact_pills[i], i == _active_artifact_idx)
	var a: Dictionary = ARTIFACT_IMPRINTS[_active_artifact_idx]
	if _artifact_title_label != null:
		_artifact_title_label.text = str(a["title"])
	if _artifact_badge_label != null:
		_artifact_badge_label.text = str(a.get("badge", "个人铭刻"))
	if _artifact_origin_val != null:
		_artifact_origin_val.text = str(a["origin"])
	if _artifact_first_val != null:
		_artifact_first_val.text = str(a["first_holder"])
	if _artifact_current_val != null:
		_artifact_current_val.text = str(a["current_holder"])
	if _artifact_meta_label != null:
		_artifact_meta_label.text = "出自 %s\n首持 %s\n现持 %s" % [str(a["origin"]), str(a["first_holder"]), str(a["current_holder"])]
	if _artifact_story_label != null:
		_artifact_story_label.text = "%s\n%s" % [str(a["day_note"]), str(a["story"])]
	if _artifact_icon_rect != null:
		_artifact_icon_rect.texture = SeedAtlasIconHelper.get_item_icon(str(a["icon_id"]))


func _refresh_society_widgets(factions: Dictionary, rumors: Array) -> void:
	if _faction_chips_row != null:
		_clear_children(_faction_chips_row)
		var fkeys: Array = factions.keys()
		fkeys.sort()
		var rendered_factions: int = 0
		for fk: Variant in fkeys:
			var fd_raw: Variant = factions.get(fk, null)
			if fd_raw is Dictionary:
				var fd: Dictionary = fd_raw as Dictionary
				var fname: String = str(fd.get("name_zh", PlayerTheme.humanize_identifier(str(fk))))
				var standing: int = int(fd.get("standing", 0))
				var tier: String = str(fd.get("tier_zh", "中立"))
				var accent: Color = CC_WAX_TEAL if standing >= 20 else CC_RUST
				_faction_chips_row.add_child(PlayerTheme.make_status_pill("%s  %d %s" % [fname, standing, tier], accent, false))
				rendered_factions += 1
		if rendered_factions == 0:
			_faction_chips_row.add_child(PlayerTheme.make_status_pill("磨坊公会  25 友善", CC_WAX_TEAL, false))
			_faction_chips_row.add_child(PlayerTheme.make_status_pill("铜砧铁匠会  15 中立", CC_RUST, false))

	if _rumor_rows_box != null:
		_clear_children(_rumor_rows_box)
		var rendered_rumors: int = 0
		for i: int in range(mini(3, rumors.size())):
			var r_raw: Variant = rumors[i]
			if r_raw is Dictionary:
				var rd: Dictionary = r_raw as Dictionary
				var headline: String = _sanitize_copy(str(rd.get("headline_zh", "")))
				if headline.is_empty():
					continue
				var conf_pct: int = roundi(clampf(float(rd.get("confidence", 1.0)) * 100.0, 0.0, 100.0))
				var row := HBoxContainer.new()
				row.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
				row.alignment = BoxContainer.ALIGNMENT_CENTER
				var hl := _make_label(headline, 12, CC_INK)
				hl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
				hl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				row.add_child(hl)
				row.add_child(PlayerTheme.make_status_pill("%d%%" % conf_pct, CC_WAX_TEAL, false))
				_rumor_rows_box.add_child(row)
				rendered_rumors += 1
		if rendered_rumors == 0:
			var fallback_lbl := _make_label("水磨坊今日重启供水，下城集市面粉行情看涨。", 12, CC_INK_MUTED)
			fallback_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			fallback_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			_rumor_rows_box.add_child(fallback_lbl)


func _on_claim_pending_item() -> void:
	_claim_item_claimed = true
	if _claim_count_badge != null:
		_claim_count_badge.text = "已领取"
	if _claim_btn != null:
		_claim_btn.text = "已收"
		_claim_btn.disabled = true


func _build_workshop_panel(parent_box: VBoxContainer) -> void:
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
		sbtn.custom_minimum_size = Vector2(116.0, PlayerTheme.CONTROL_H)
		sbtn.pressed.connect(set_workshop_tab.bind(sid))
		ws_tabs.add_child(sbtn)
		_workshop_tab_buttons[sid] = sbtn

	var st_plate := PanelContainer.new()
	st_plate.add_theme_stylebox_override("panel", _make_plate_style(CC_NIGHT, CC_HAIRLINE, 12.0, 10.0, PlayerTheme.RADIUS_MD, 1, 0))
	ws_box.add_child(st_plate)

	var st_v := VBoxContainer.new()
	st_v.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
	st_plate.add_child(st_v)

	# Hidden compatibility label preserving get_station_info_text() cleanly
	_station_info_label = _make_label("工坊产业：T1 学徒工棚\n择定工位即可按谱匠造", 12, CC_SALT)
	_station_info_label.visible = false
	st_v.add_child(_station_info_label)

	_station_kpi_row = HFlowContainer.new()
	_station_kpi_row.name = "WorkshopStationKpiRow"
	_station_kpi_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_station_kpi_row.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	_station_kpi_row.add_theme_constant_override("v_separation", PlayerTheme.SPACE_XS)
	st_v.add_child(_station_kpi_row)

	_station_market_section = VBoxContainer.new()
	_station_market_section.name = "WorkshopMarketSection"
	_station_market_section.visible = false
	_station_market_section.add_theme_constant_override("separation", PlayerTheme.SPACE_XS)
	st_v.add_child(_station_market_section)
	_station_market_section.add_child(_make_label("四区行情", 11, CC_OCHRE, true))
	_station_market_row = HFlowContainer.new()
	_station_market_row.name = "WorkshopMarketChips"
	_station_market_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_station_market_row.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	_station_market_row.add_theme_constant_override("v_separation", PlayerTheme.SPACE_XS)
	_station_market_section.add_child(_station_market_row)

	_workshop_paper_folio = PanelContainer.new()
	_workshop_paper_folio.name = "WorkshopWarmPaperFolio"
	_workshop_paper_folio.add_theme_stylebox_override("panel", _make_plate_style(CC_PAPER, CC_RULE, 16.0, 14.0, 0, 0, 6))
	ws_box.add_child(_workshop_paper_folio)

	var folio_vbox := VBoxContainer.new()
	folio_vbox.add_theme_constant_override("separation", 8)
	_workshop_paper_folio.add_child(folio_vbox)

	var f_hdr := HBoxContainer.new()
	f_hdr.add_theme_constant_override("separation", 8)
	folio_vbox.add_child(f_hdr)
	var ws_seal := HexWaxSeal.new()
	ws_seal.fill_color = CC_RUST
	ws_seal.custom_minimum_size = Vector2(24.0, 26.0)
	f_hdr.add_child(ws_seal)
	f_hdr.add_child(_make_label("器作配方手录", 16, CC_INK, true))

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
	paper.add_theme_stylebox_override("panel", _make_plate_style(CC_PAPER, CC_RULE, 18.0, 16.0, 0, 0, 6))
	help_box.add_child(paper)

	var hvbox := VBoxContainer.new()
	hvbox.add_theme_constant_override("separation", 8)
	paper.add_child(hvbox)

	var hhdr := HBoxContainer.new()
	hhdr.add_theme_constant_override("separation", 8)
	hvbox.add_child(hhdr)
	var hseal := HexWaxSeal.new()
	hseal.fill_color = CC_RUST
	hseal.custom_minimum_size = Vector2(24.0, 26.0)
	hhdr.add_child(hseal)
	hhdr.add_child(_make_label("灰帆港行旅操作要录", 17, CC_INK, true))

	var hrule := ColorRect.new()
	hrule.custom_minimum_size = Vector2(0.0, 1.0)
	hrule.color = CC_RULE
	hvbox.add_child(hrule)

	var help_sections: Array[Dictionary] = [
		{
			"title": "视角与身法",
			"items": [
				["WASD", "移动"],
				["Shift", "冲刺"],
				["Space", "跳跃"],
				["Ctrl", "翻滚闪避"],
				["V", "切换第一或第三人称"],
				["Tab", "锁定或释放指针"],
			],
		},
		{
			"title": "快捷栏与武库",
			"items": [
				["1 – 4", "武器 / 木桶 / 水术 / 火术"],
				["5 – 8", "矿镐 / 干粮 / 提灯 / 舆图"],
				["左键", "攻击或蓄力松弦"],
				["右键", "格挡或瞄准"],
				["R / Q", "装弩 / 锁敌"],
				["E / G / B", "交互 / 水闸 / 匠造"],
			],
		},
		{
			"title": "卷宗与档案",
			"items": [
				["I / C", "行囊 / 行者"],
				["M / J", "领地舆图 / 行旅手札"],
				["K / F1", "工坊匠造 / 操作要录"],
				["F2", "切换画质档位"],
				["F5 / F9", "快速保存 / 读取档案"],
			],
		},
	]
	for sec: Dictionary in help_sections:
		hvbox.add_child(_make_label(str(sec["title"]), 14, CC_RUST, true))
		var grid := GridContainer.new()
		grid.columns = 2
		grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		grid.add_theme_constant_override("h_separation", PlayerTheme.SPACE_LG)
		grid.add_theme_constant_override("v_separation", PlayerTheme.SPACE_XS)
		hvbox.add_child(grid)
		var items: Array = sec["items"] as Array
		for pair_raw: Variant in items:
			var pair: Array = pair_raw as Array
			var row := HBoxContainer.new()
			row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.alignment = BoxContainer.ALIGNMENT_CENTER
			row.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
			row.add_child(PlayerTheme.make_keycap(str(pair[0]), true))
			var desc := _make_label(str(pair[1]), 12, CC_INK)
			desc.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			row.add_child(desc)
			grid.add_child(row)


func _update_tab_highlights() -> void:
	for tab: Dictionary in PANEL_TABS:
		var tid: String = str(tab["id"])
		var is_cur: bool = (tid == _active_panel)
		var btn_var: Variant = _tab_buttons.get(tid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			_style_spine_tab_button(btn_var as Button, is_cur)
		var g_var: Variant = _tab_glyphs.get(tid, null)
		if g_var is SpineTabGlyph and is_instance_valid(g_var):
			(g_var as SpineTabGlyph).tint = CC_SALT if is_cur else CC_MIST
			(g_var as SpineTabGlyph).queue_redraw()
		var l_var: Variant = _tab_labels.get(tid, null)
		if l_var is Label and is_instance_valid(l_var):
			(l_var as Label).add_theme_color_override("font_color", CC_SALT if is_cur else CC_MIST)


func _update_panel_title(panel_name: String) -> void:
	if _panel_title_label == null:
		return
	var badge_txt: String = "J"
	match panel_name:
		"inventory":
			_panel_title_label.text = "行囊与器物换装"
			badge_txt = "I"
		"character":
			_panel_title_label.text = "行者名册与血脉阶位"
			badge_txt = "C"
		"map":
			_panel_title_label.text = "灰帆港域领地舆图"
			badge_txt = "M"
		"journal":
			_panel_title_label.text = "行旅手札与器物铭刻"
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
	var race_zh: String = str(_character_profile.get("race_name_zh", "晨星人类"))
	var cls_zh: String = str(_character_profile.get("main_class_zh", "剑咏者"))
	var lvl: int = int(_character_profile.get("level", 8))
	var xp: int = int(_character_profile.get("xp", 620))
	var next_xp: int = int(_character_profile.get("next_xp", 1000))
	var sub_zh: String = str(_character_profile.get("sub_prof_zh", "锻造工匠"))
	var sub_lvl: int = int(_character_profile.get("sub_prof_level", 2))
	var true_name: String = str(_character_profile.get("true_name_zh", "未授真名"))

	if _char_header_label != null:
		_char_header_label.text = "%s  %s Lv.%d" % [race_zh, cls_zh, lvl]

	if _char_meta_chips_row != null:
		_clear_children(_char_meta_chips_row)
		_char_meta_chips_row.add_child(PlayerTheme.make_status_pill("经验 %d/%d" % [xp, next_xp], CC_OCHRE, true))
		_char_meta_chips_row.add_child(PlayerTheme.make_status_pill("副职 %s Lv.%d" % [sub_zh, sub_lvl], CC_VERDIGRIS, true))
		_char_meta_chips_row.add_child(PlayerTheme.make_status_pill("真名 %s" % true_name, CC_MIST, true))

	var attrs: Dictionary = _character_profile.get("attributes", {}) as Dictionary
	var attr_defaults: Dictionary = {"STR": 14, "DEX": 13, "CON": 14, "INT": 15, "WIS": 12, "CHA": 11}
	for ak: String in attr_defaults.keys():
		var albl_v: Variant = _char_attr_values.get(ak, null)
		if albl_v is Label and is_instance_valid(albl_v):
			(albl_v as Label).text = str(int(attrs.get(ak, int(attr_defaults[ak]))))

	var combat_vals: Dictionary = {
		"atk": "+%d%%" % _weapon_bonus_pct,
		"armor": "18",
		"crit": "14%",
		"elem": "水/火 +12%",
	}
	for ck: String in combat_vals.keys():
		var clbl_v: Variant = _char_combat_values.get(ck, null)
		if clbl_v is Label and is_instance_valid(clbl_v):
			(clbl_v as Label).text = str(combat_vals[ck])

	if _char_stats_label != null:
		_char_stats_label.text = (
			"力量 %d  敏捷 %d  体质 %d  智力 %d  感知 %d  魅力 %d\n" % [
				int(attrs.get("STR", 14)),
				int(attrs.get("DEX", 13)),
				int(attrs.get("CON", 14)),
				int(attrs.get("INT", 15)),
				int(attrs.get("WIS", 12)),
				int(attrs.get("CHA", 11)),
			] +
			"攻击 +%d%%  护甲 18  暴击 14%%  元素亲和 +12%%" % _weapon_bonus_pct
		)
	if _char_evolution_label != null:
		_char_evolution_label.text = "血脉进化  阶段 %d %s → 下一阶：真名觉醒" % [
			int(_character_profile.get("evolution_stage", 1)),
			str(_character_profile.get("evolution_title_zh", "初火行者")),
		]
	var cur_cls: String = str(_character_profile.get("main_class_id", "class_bladesinger"))
	for c: Dictionary in MAIN_CLASSES:
		var cid: String = str(c["id"])
		var btn_var: Variant = _class_buttons.get(cid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var btn: Button = btn_var as Button
			btn.text = "%s  %s（%s）" % [str(c["name_zh"]), str(c["tag"]), str(c["bonus"])]
			_style_teal_card_button(btn, cid == cur_cls)
	var cur_prof: String = str(_character_profile.get("sub_prof_id", "prof_smithing"))
	for p: Dictionary in SUB_PROFESSIONS:
		var pid: String = str(p["id"])
		var btn_var: Variant = _subprof_buttons.get(pid, null)
		if btn_var is Button and is_instance_valid(btn_var):
			var btn: Button = btn_var as Button
			btn.text = "%s Lv.%d（%d/%d）" % [str(p["name_zh"]), int(p["level"]), int(p["xp"]), int(p["next_xp"])]
			_style_teal_card_button(btn, pid == cur_prof)


func _refresh_station_kpi_strip(station_data: Dictionary, estate_status: Dictionary) -> void:
	if _station_kpi_row != null:
		_clear_children(_station_kpi_row)
		if station_data.is_empty():
			var est_name: String = str(estate_status.get("name_zh", "学徒工棚"))
			var est_tier: int = int(estate_status.get("tier", 1))
			var tax_pct: float = float(estate_status.get("effective_tax_bps", 500)) / 100.0
			_station_kpi_row.add_child(PlayerTheme.make_status_pill("产业 T%d %s" % [est_tier, est_name], CC_OCHRE, true))
			_station_kpi_row.add_child(PlayerTheme.make_status_pill("有效税率 %.1f%%" % tax_pct, CC_VERDIGRIS, true))
			_station_kpi_row.add_child(PlayerTheme.make_status_pill("按谱匠造", CC_MIST, true))
		else:
			var st_type: String = str(station_data.get("station_type", _active_workshop_tab))
			var st_name: String = str(station_data.get("name_zh", PlayerTheme.humanize_identifier(st_type)))
			var prof_lvl: int = int(station_data.get("profession_level", 1))
			var tool_st: Dictionary = station_data.get("tool_state", {}) as Dictionary
			var est: Dictionary = station_data.get("estate", estate_status) as Dictionary
			_station_kpi_row.add_child(PlayerTheme.make_status_pill(st_name, CC_OCHRE, true))
			_station_kpi_row.add_child(PlayerTheme.make_status_pill("副职 Lv.%d" % prof_lvl, CC_VERDIGRIS, true))
			_station_kpi_row.add_child(PlayerTheme.make_status_pill("耐久 %d/%d" % [
				int(tool_st.get("durability", 100)),
				int(tool_st.get("max_durability", 100)),
			], CC_SALT, true))
			_station_kpi_row.add_child(PlayerTheme.make_status_pill("T%d %s" % [
				int(est.get("tier", 1)),
				str(est.get("name_zh", "学徒工棚")),
			], CC_MIST, true))

	if _station_market_section != null and _station_market_row != null:
		_clear_children(_station_market_row)
		var m_board: Array = station_data.get("market_board", []) as Array if not station_data.is_empty() else []
		_station_market_section.visible = not m_board.is_empty()
		for i: int in range(mini(4, m_board.size())):
			if m_board[i] is Dictionary:
				var entry: Dictionary = m_board[i] as Dictionary
				var item_zh: String = str(entry.get("name_zh", PlayerTheme.humanize_identifier(str(entry.get("item_id", "")))))
				_station_market_row.add_child(PlayerTheme.make_status_pill(
					"%s  买%d / 卖%d" % [item_zh, int(entry.get("buy_price", 0)), int(entry.get("sell_price", 0))],
					CC_OCHRE,
					true
				))


func _make_metric_tile(key_txt: String, val_txt: String, val_color: Color) -> Dictionary:
	var card := PanelContainer.new()
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	card.add_theme_stylebox_override("panel", _make_plate_style(CC_SEA, CC_HAIRLINE, 8.0, 6.0, PlayerTheme.RADIUS_SM, 1, 0))
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", 2)
	card.add_child(col)
	var k_lbl := _make_label(key_txt, 11, CC_MIST)
	col.add_child(k_lbl)
	var v_lbl := _make_label(val_txt, 13, val_color, true)
	col.add_child(v_lbl)
	return {"card": card, "value_label": v_lbl}


func _clear_children(container: Node) -> void:
	if container == null:
		return
	for child: Node in container.get_children():
		container.remove_child(child)
		child.free()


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
		rbtn.custom_minimum_size = Vector2(0.0, PlayerTheme.CONTROL_H)
		rbtn.clip_text = true
		rbtn.text = "%s  %s → %s x%d（费 %d铜）" % [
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
		rbtn.custom_minimum_size = Vector2(0.0, PlayerTheme.CONTROL_H)
		rbtn.clip_text = true
		rbtn.text = "%s  %s → %s（%s）" % [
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
		rbtn.custom_minimum_size = Vector2(0.0, PlayerTheme.CONTROL_H)
		rbtn.clip_text = true
		rbtn.text = "模组配方  %s → %s x%d（%s）" % [
			str(cr.get("name_zh", rid)),
			str(cr.get("output_item", "")),
			int(cr.get("output_qty", 1)),
			PlayerTheme.humanize_identifier(str(cr.get("_pack_id", "pack"))),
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


func _make_close_medallion_button(on_pressed: Callable) -> Button:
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
	btn.add_theme_stylebox_override("pressed", _make_plate_style(CC_RUST_END, CC_OCHRE, 0.0, 0.0, 20, 1, 0))
	btn.pressed.connect(on_pressed)
	return btn


func _style_spine_tab_button(btn: Button, is_active: bool) -> void:
	if is_active:
		var act_s: StyleBoxFlat = _make_plate_style(CC_RUST, CC_OCHRE, 6.0, 8.0, 0, 3, 0)
		act_s.border_width_top = 0
		act_s.border_width_right = 0
		act_s.border_width_bottom = 0
		btn.add_theme_stylebox_override("normal", act_s)
		btn.add_theme_stylebox_override("hover", act_s)
		btn.add_theme_stylebox_override("pressed", act_s)
	else:
		var norm_s: StyleBoxFlat = _make_plate_style(Color(0.0, 0.0, 0.0, 0.0), Color(0.0, 0.0, 0.0, 0.0), 6.0, 8.0, 0, 0, 0)
		var hov_s: StyleBoxFlat = _make_plate_style(CC_SEA, CC_OCHRE, 6.0, 8.0, 0, 2, 0)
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
		btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST_END, CC_OCHRE, 12.0, 6.0, 3, 1, 0))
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
	btn.add_theme_stylebox_override("normal", _make_plate_style(CC_OCHRE, Color("#ffe6bd"), 14.0, 6.0, 2, 0, 0))
	btn.add_theme_stylebox_override("hover", _make_plate_style(CC_OCHRE_HOVER, CC_SALT, 14.0, 6.0, 2, 0, 0))
	btn.add_theme_stylebox_override("pressed", _make_plate_style(Color("#e6b775"), CC_OCHRE, 14.0, 6.0, 2, 0, 0))


func _style_paper_button(btn: Button, is_highlighted: bool) -> void:
	if _font_copy != null:
		btn.add_theme_font_override("font", _font_copy)
	btn.add_theme_font_size_override("font_size", 12)
	if is_highlighted:
		btn.add_theme_color_override("font_color", CC_SALT)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_SALT)
		btn.add_theme_stylebox_override("normal", _make_plate_style(CC_RUST, CC_RUST, 10.0, 4.0, 2, 0, 0))
		btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST_END, CC_FLAME, 10.0, 4.0, 2, 0, 0))
		btn.add_theme_stylebox_override("pressed", _make_plate_style(CC_RUST, CC_OCHRE, 10.0, 4.0, 2, 0, 0))
	else:
		btn.add_theme_color_override("font_color", CC_INK)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_SALT)
		btn.add_theme_stylebox_override("normal", _make_plate_style(Color(0.24, 0.32, 0.28, 0.10), Color(0, 0, 0, 0), 10.0, 4.0, 2, 0, 0))
		btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST, CC_RUST, 10.0, 4.0, 2, 0, 0))
		btn.add_theme_stylebox_override("pressed", _make_plate_style(CC_RUST_END, CC_FLAME, 10.0, 4.0, 2, 0, 0))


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

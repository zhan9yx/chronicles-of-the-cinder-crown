class_name SeedHud
extends CanvasLayer

## Freeport at Sundown (a8125030) Live Game HUD for The Seed (V03-F).
## Strict adherence to docs/ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md & tokens.css:
## - ZERO blur shaders / ZERO glassmorphism haze
## - Exact Freeport tokens (#091c25, #12303a, #21434a, #071c25ed, #f1e6ca, #e7d9b8,
##   #213338, #943826, #ff855e, #ffcf8c, #fff4d9, #b2c9ca, #8de1cf, #03111766)
## - All 7 live HUD sections + Warm-Paper Quest Tracker with dynamic auto-wrap height
##   (0 fixed-height clipping, 0 overflow across all viewport resolutions & UI scales)
## - Warm-Paper NPC Dialogue Folio with circular 40x40 '×' close medallion (zero '[Esc]')
## - 100% API compatibility with SeedWorldMain, headless_v02_1p_hud_sdk.gd & live_desktop_playable_e2e.gd.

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
signal hotbar_slot_selected(slot_index: int)
signal equipment_changed(slot_name: String, item_id: String)
signal profession_selected(kind: String, prof_id: String)

const MAX_LOG_LINES: int = 3
const MAX_ACTIVE_POPUPS: int = 24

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
const CC_SALT: Color = Color("#fff4d9")
const CC_MIST: Color = Color("#b2c9ca")
const CC_VERDIGRIS: Color = Color("#8de1cf")
const CC_VERDIGRIS_DEEP: Color = Color("#235a50")
const CC_LIFT_SHADOW: Color = Color("#03111766")

# Vital meter fill tokens (Freeport at Sundown)
const CC_HP_FILL: Color = Color("#c94a34")
const CC_STAMINA_FILL: Color = Color("#5fa87c")
const CC_MANA_FILL: Color = Color("#4a9eb8")

const HOTBAR_DEFS: Array[Dictionary] = [
	{"slot": 1, "id": "sword", "short_zh": "长剑", "name": "晨曦长剑", "tag": "斩击/格挡"},
	{"slot": 2, "id": "bucket", "short_zh": "木桶", "name": "橡木水桶", "tag": "0.0L"},
	{"slot": 3, "id": "water_staff", "short_zh": "水术", "name": "涌泉水术", "tag": "水压/灭火"},
	{"slot": 4, "id": "fire_staff", "short_zh": "火术", "name": "烬焰火术", "tag": "点燃/蒸发"},
	{"slot": 5, "id": "pickaxe", "short_zh": "矿镐", "name": "精铁矿镐", "tag": "采矿/破石"},
	{"slot": 6, "id": "ration", "short_zh": "干粮", "name": "热麦饼", "tag": "生命+35"},
	{"slot": 7, "id": "lantern", "short_zh": "提灯", "name": "烬火提灯", "tag": "照明/驱寒"},
	{"slot": 8, "id": "map", "short_zh": "舆图", "name": "王城舆图", "tag": "大地图"},
]

const CARDINAL_POINTS: Array[Dictionary] = [
	{"deg": 0.0, "zh": "北"},
	{"deg": 45.0, "zh": "东北"},
	{"deg": 90.0, "zh": "东"},
	{"deg": 135.0, "zh": "东南"},
	{"deg": 180.0, "zh": "南"},
	{"deg": 225.0, "zh": "西南"},
	{"deg": 270.0, "zh": "西"},
	{"deg": 315.0, "zh": "西北"},
]


class CompassRibbonCanvas extends Control:
	var heading_deg: float = 0.0
	var markers: Array[Dictionary] = []

	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 40.0 or sz.y < 10.0:
			return
		var mid_x: float = sz.x * 0.5
		var span_deg: float = 136.0
		var px_per_deg: float = sz.x / span_deg

		# Crisp hairline baseline (--cc-hairline)
		draw_line(Vector2(10.0, sz.y - 5.0), Vector2(sz.x - 10.0, sz.y - 5.0), CC_HAIRLINE, 1.0)

		# Degree ticks every 15 degrees: ochre major ticks, mist minor ticks
		var base_tick: int = int(floor((heading_deg - span_deg * 0.5) / 15.0)) * 15
		for k: int in range(-1, 14):
			var deg: float = float(base_tick + k * 15)
			var delta_d: float = _wrap_deg_180(deg - heading_deg)
			if absf(delta_d) > span_deg * 0.5:
				continue
			var tx: float = mid_x + delta_d * px_per_deg
			var major: bool = (int(round(fposmod(deg, 45.0))) == 0)
			var h_len: float = 8.0 if major else 4.5
			var col: Color = CC_OCHRE if major else Color(CC_MIST.r, CC_MIST.g, CC_MIST.b, 0.42)
			draw_line(Vector2(tx, sz.y - 5.0 - h_len), Vector2(tx, sz.y - 5.0), col, 1.5 if major else 1.0)

		# Objective / portal / district diamonds
		for m: Dictionary in markers:
			var bearing: float = float(m.get("bearing_deg", 0.0))
			var delta_d: float = _wrap_deg_180(bearing - heading_deg)
			if absf(delta_d) > span_deg * 0.48:
				continue
			var mx: float = mid_x + delta_d * px_per_deg
			var kind: String = str(m.get("kind", "landmark"))
			var pcol: Color = CC_OCHRE
			if kind == "portal":
				pcol = CC_VERDIGRIS
			elif kind == "district":
				pcol = CC_SALT
			var pts := PackedVector2Array([
				Vector2(mx, 3.0),
				Vector2(mx + 4.5, 8.0),
				Vector2(mx, 13.0),
				Vector2(mx - 4.5, 8.0),
			])
			draw_colored_polygon(pts, pcol)

		# Center heading caret in vermilion flame + ochre tip
		var caret := PackedVector2Array([
			Vector2(mid_x - 5.0, 1.5),
			Vector2(mid_x + 5.0, 1.5),
			Vector2(mid_x, 7.5),
		])
		draw_colored_polygon(caret, CC_FLAME)

	static func _wrap_deg_180(d: float) -> float:
		return fposmod(d + 180.0, 360.0) - 180.0


class MinimapCanvas extends Control:
	var heading_deg: float = 0.0
	var district_id: String = "hydro_mill"
	var blips: Array[Dictionary] = []

	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 24.0 or sz.y < 24.0:
			return
		var center: Vector2 = sz * 0.5
		var rad: float = minf(sz.x, sz.y) * 0.46

		# Freeport maritime radar disc (#091c25 night + #12303a terrace + hairline rings)
		draw_circle(center, rad, CC_NIGHT)
		draw_circle(center, rad * 0.88, Color(CC_SEA.r, CC_SEA.g, CC_SEA.b, 0.72))
		draw_arc(center, rad * 0.66, 0.0, TAU, 36, CC_HAIRLINE, 1.0, true)
		draw_arc(center, rad * 0.34, 0.0, TAU, 28, Color(CC_HAIRLINE.r, CC_HAIRLINE.g, CC_HAIRLINE.b, 0.16), 1.0, true)

		# District road silhouette in warm muted stone
		var road_col := Color(CC_PAPER_FACING.r, CC_PAPER_FACING.g, CC_PAPER_FACING.b, 0.34)
		draw_line(center + Vector2(-rad * 0.66, rad * 0.22), center + Vector2(rad * 0.66, -rad * 0.22), road_col, 3.5)
		draw_line(center + Vector2(-rad * 0.16, rad * 0.68), center + Vector2(rad * 0.18, -rad * 0.66), road_col, 2.5)

		# Hydro-mill canal silhouette in Freeport sea cerulean
		var canal_pts := PackedVector2Array([
			center + Vector2(-rad * 0.60, -rad * 0.44),
			center + Vector2(-rad * 0.12, -rad * 0.16),
			center + Vector2(rad * 0.34, rad * 0.56),
		])
		draw_polyline(canal_pts, Color(CC_MANA_FILL.r, CC_MANA_FILL.g, CC_MANA_FILL.b, 0.85), 3.0, true)

		# Nearby NPC / creature / portal / hydro-mill blips
		var radar_range_m: float = 55.0
		for b: Dictionary in blips:
			var rx: float = float(b.get("rel_x", 0.0)) / radar_range_m
			var rz: float = float(b.get("rel_z", 0.0)) / radar_range_m
			var off := Vector2(rx, rz)
			if off.length() > 0.82:
				off = off.normalized() * 0.82
			var bpos: Vector2 = center + off * rad
			var kind: String = str(b.get("kind", "npc"))
			if kind == "portal":
				var dpts := PackedVector2Array([
					bpos + Vector2(0.0, -4.5),
					bpos + Vector2(4.5, 0.0),
					bpos + Vector2(0.0, 4.5),
					bpos + Vector2(-4.5, 0.0),
				])
				draw_colored_polygon(dpts, CC_VERDIGRIS)
			elif kind == "hydro_mill":
				draw_circle(bpos, 4.2, CC_MANA_FILL)
				draw_arc(bpos, 4.5, 0.0, TAU, 14, CC_SALT, 1.0, true)
			elif kind == "hostile":
				draw_circle(bpos, 3.8, CC_FLAME)
			elif kind == "creature":
				draw_circle(bpos, 3.2, CC_STAMINA_FILL)
			else:
				draw_circle(bpos, 3.6, CC_OCHRE)

		# Player directional arrow at center
		var ang: float = deg_to_rad(heading_deg)
		var fwd := Vector2(sin(ang), -cos(ang))
		var rgt := Vector2(cos(ang), sin(ang))
		var arrow := PackedVector2Array([
			center + fwd * 8.0,
			center - fwd * 4.5 + rgt * 5.0,
			center - fwd * 2.0,
			center - fwd * 4.5 - rgt * 5.0,
		])
		draw_colored_polygon(arrow, CC_SALT)

		# Signature Freeport ochre gold rim + 4 cardinal ticks
		draw_arc(center, rad, 0.0, TAU, 56, CC_OCHRE, 2.0, true)
		for dir: Vector2 in [Vector2(0, -1), Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0)]:
			draw_line(center + dir * (rad - 4.0), center + dir * (rad + 1.5), CC_OCHRE, 1.8, true)


class HotbarIconCanvas extends Control:
	## Clean vector silhouette icon per hotbar slot (no emoji, crisp at any UI scale).
	var item_id: String = "sword"
	var fill_ratio: float = 0.0
	var is_active: bool = false

	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 12.0 or sz.y < 12.0:
			return
		var c: Vector2 = sz * 0.5
		var s: float = minf(sz.x, sz.y) * 0.42
		var fg: Color = CC_OCHRE if is_active else CC_SALT
		match item_id:
			"sword":
				draw_line(c + Vector2(-s * 0.75, s * 0.75), c + Vector2(s * 0.78, -s * 0.78), fg, 2.4, true)
				draw_line(c + Vector2(-s * 0.55, s * 0.15), c + Vector2(-s * 0.10, s * 0.60), CC_OCHRE, 2.2, true)
			"bucket":
				var rim_l: Vector2 = c + Vector2(-s * 0.68, -s * 0.42)
				var rim_r: Vector2 = c + Vector2(s * 0.68, -s * 0.42)
				var bot_r: Vector2 = c + Vector2(s * 0.50, s * 0.68)
				var bot_l: Vector2 = c + Vector2(-s * 0.50, s * 0.68)
				draw_colored_polygon(PackedVector2Array([rim_l, rim_r, bot_r, bot_l]), Color("#7d5b31"))
				if fill_ratio > 0.02:
					var h_lerp: float = clampf(fill_ratio, 0.08, 1.0)
					var wy: float = lerpf(bot_l.y, rim_l.y + 2.0, h_lerp)
					var w_half: float = lerpf(s * 0.46, s * 0.62, h_lerp)
					draw_colored_polygon(PackedVector2Array([
						Vector2(c.x - w_half, wy),
						Vector2(c.x + w_half, wy),
						bot_r - Vector2(1.0, 1.0),
						bot_l + Vector2(1.0, -1.0),
					]), CC_MANA_FILL)
				draw_polyline(PackedVector2Array([rim_l, rim_r, bot_r, bot_l, rim_l]), fg, 1.4, true)
				draw_arc(c + Vector2(0.0, -s * 0.42), s * 0.52, PI, TAU, 14, CC_OCHRE, 1.2, true)
			"water_staff":
				var drop := PackedVector2Array([
					c + Vector2(0.0, -s * 0.82),
					c + Vector2(s * 0.55, s * 0.15),
					c + Vector2(0.0, s * 0.72),
					c + Vector2(-s * 0.55, s * 0.15),
				])
				draw_colored_polygon(drop, CC_MANA_FILL)
				draw_polyline(PackedVector2Array([drop[0], drop[1], drop[2], drop[3], drop[0]]), CC_VERDIGRIS, 1.2, true)
			"fire_staff":
				var flame := PackedVector2Array([
					c + Vector2(0.0, -s * 0.85),
					c + Vector2(s * 0.56, s * 0.10),
					c + Vector2(s * 0.28, s * 0.72),
					c + Vector2(0.0, s * 0.42),
					c + Vector2(-s * 0.28, s * 0.72),
					c + Vector2(-s * 0.56, s * 0.10),
				])
				draw_colored_polygon(flame, CC_FLAME)
				draw_circle(c + Vector2(0.0, s * 0.18), s * 0.22, CC_OCHRE)
			"pickaxe":
				draw_line(c + Vector2(-s * 0.68, s * 0.74), c + Vector2(s * 0.52, -s * 0.46), Color("#b98f4d"), 2.2, true)
				var head := PackedVector2Array([
					c + Vector2(-s * 0.22, -s * 0.78),
					c + Vector2(s * 0.48, -s * 0.48),
					c + Vector2(s * 0.78, s * 0.22),
				])
				draw_polyline(head, fg, 2.6, true)
			"ration":
				draw_circle(c + Vector2(0.0, s * 0.08), s * 0.64, Color("#c9944e"))
				draw_arc(c + Vector2(0.0, s * 0.08), s * 0.64, 0.0, TAU, 18, CC_OCHRE, 1.3, true)
				draw_line(c + Vector2(-s * 0.28, -s * 0.10), c + Vector2(s * 0.28, s * 0.26), CC_NIGHT, 1.2, true)
			"lantern":
				var body := Rect2(c + Vector2(-s * 0.42, -s * 0.34), Vector2(s * 0.84, s * 0.92))
				draw_rect(body, Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.85), true)
				draw_rect(body, fg, false, 1.5)
				draw_circle(c + Vector2(0.0, s * 0.10), s * 0.22, CC_FLAME)
				draw_arc(c + Vector2(0.0, -s * 0.36), s * 0.32, PI, TAU, 12, CC_OCHRE, 1.3, true)
			"map":
				var mrect := Rect2(c + Vector2(-s * 0.70, -s * 0.52), Vector2(s * 1.40, s * 1.04))
				draw_rect(mrect, CC_PAPER, true)
				draw_rect(mrect, CC_OCHRE, false, 1.3)
				draw_line(c + Vector2(-s * 0.22, -s * 0.52), c + Vector2(-s * 0.22, s * 0.52), CC_RULE, 1.1)
				draw_line(c + Vector2(s * 0.22, -s * 0.52), c + Vector2(s * 0.22, s * 0.52), CC_RULE, 1.1)
				draw_circle(c, s * 0.18, CC_RUST)
			_:
				draw_circle(c, s * 0.45, fg)


class FirstPersonReticleCanvas extends Control:
	var reticle_mode: String = "default"

	func _draw() -> void:
		var c: Vector2 = size * 0.5
		if reticle_mode == "combat_lock":
			var col: Color = CC_FLAME
			var r: float = 13.0
			draw_line(c + Vector2(-r, -6.0), c + Vector2(-r, -r), col, 2.0)
			draw_line(c + Vector2(-r, -r), c + Vector2(-6.0, -r), col, 2.0)
			draw_line(c + Vector2(r, -6.0), c + Vector2(r, -r), col, 2.0)
			draw_line(c + Vector2(r, -r), c + Vector2(6.0, -r), col, 2.0)
			draw_line(c + Vector2(-r, 6.0), c + Vector2(-r, r), col, 2.0)
			draw_line(c + Vector2(-r, r), c + Vector2(-6.0, r), col, 2.0)
			draw_line(c + Vector2(r, 6.0), c + Vector2(r, r), col, 2.0)
			draw_line(c + Vector2(r, r), c + Vector2(6.0, r), col, 2.0)
			draw_circle(c, 2.4, CC_OCHRE)
		elif reticle_mode == "interact":
			var pts := PackedVector2Array([
				c + Vector2(0.0, -9.0),
				c + Vector2(9.0, 0.0),
				c + Vector2(0.0, 9.0),
				c + Vector2(-9.0, 0.0),
				c + Vector2(0.0, -9.0),
			])
			draw_polyline(pts, CC_OCHRE, 1.6, true)
			draw_circle(c, 2.2, CC_SALT)
		else:
			var outline := Color(CC_NIGHT.r, CC_NIGHT.g, CC_NIGHT.b, 0.72)
			var fg := Color(CC_SALT.r, CC_SALT.g, CC_SALT.b, 0.88)
			for dir: Vector2 in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]:
				draw_line(c + dir * 4.5, c + dir * 9.5, outline, 3.0)
				draw_line(c + dir * 5.0, c + dir * 9.0, fg, 1.4)
			draw_circle(c, 2.2, outline)
			draw_circle(c, 1.4, fg)


var _root: Control = null
var _popup_layer: Control = null
var _panels: SeedGamePanels = null
var _bound_player: Node = null
var _font_display: SystemFont = null
var _font_copy: SystemFont = null
var _ui_scale_hint: float = 1.0
var _viewport_override: Vector2 = Vector2.ZERO

# 1. Top-center Compass Ribbon
var _compass_panel: PanelContainer = null
var _compass_canvas: CompassRibbonCanvas = null
var _compass_text_label: Label = null
var _compass_heading_deg: float = 0.0
var _compass_markers: Array[Dictionary] = []

# 2. Top-right Minimap + Compact World/FPS Plate
var _minimap_holder: VBoxContainer = null
var _minimap_card: PanelContainer = null
var _minimap_canvas: MinimapCanvas = null
var _minimap_district_label: Label = null
var _world_pill_label: Label = null
var _perf_pill_label: Label = null
var _minimap_blips: Array[Dictionary] = []

# 3. Left Upper Persistent Quest & Objective Tracker (Warm-Paper Editorial Folio, Auto-Wrap Dynamic Height)
var _quest_tracker_panel: PanelContainer = null
var _quest_scroll: ScrollContainer = null
var _quest_chapter_label: Label = null
var _quest_objectives_label: Label = null
var _quest_hint_label: Label = null
var _quests_cache: Array[Dictionary] = []
var _custom_pack_quests: Dictionary = {}

# 4. Bottom Left Vitals + Character Tag + Buffs + Compact Log
var _vitals_stack: VBoxContainer = null
var _vitals_panel: PanelContainer = null
var _char_tag_label: Label = null
var _hp_bar: ProgressBar = null
var _hp_label: Label = null
var _stamina_bar: ProgressBar = null
var _stamina_label: Label = null
var _mana_bar: ProgressBar = null
var _mana_label: Label = null
var _env_status_label: Label = null
var _buff_row: HFlowContainer = null
var _log_label: Label = null

# 5. Bottom Center 8-Slot Hotbar + Contextual [E] Prompt Pill
var _hotbar_holder: VBoxContainer = null
var _hotbar_dock: PanelContainer = null
var _hotbar_row: HBoxContainer = null
var _interact_panel: PanelContainer = null
var _interact_keycap_label: Label = null
var _interact_label: Label = null
var _interact_raw_text: String = ""
var _bucket_liters_bar: ProgressBar = null
var _hotbar_buttons: Array[Button] = []
var _hotbar_panels: Array[PanelContainer] = []
var _hotbar_labels: Array[Label] = []
var _hotbar_num_labels: Array[Label] = []
var _hotbar_icons: Array[HotbarIconCanvas] = []
var _active_slot: int = 1
var _bucket_liters_hint: float = 0.0

# 6. Center FP Reticle + Lock-On + Toast + Floating Popups
var _reticle_canvas: FirstPersonReticleCanvas = null
var _reticle_mode: String = "default"
var _lock_panel: PanelContainer = null
var _lock_name_label: Label = null
var _lock_status_label: Label = null
var _lock_hp_bar: ProgressBar = null
var _lock_reticle: PanelContainer = null
var _lock_reticle_visible: bool = false
var _toast_panel: PanelContainer = null
var _toast_label: Label = null
var _toast_timer: float = 0.0
var _active_popups: Array[Dictionary] = []
var _recent_popup_records: Array[Dictionary] = []

# 7. Warm-Paper NPC Dialogue Folio (with circular 40x40 '×' close medallion, zero '[Esc]')
var _dialogue_panel: PanelContainer = null
var _dialogue_speaker_label: Label = null
var _dialogue_meta_label: Label = null
var _dialogue_close_btn: Button = null
var _dialogue_scroll: ScrollContainer = null
var _dialogue_line_label: Label = null
var _dialogue_choices_row: HFlowContainer = null
var _dialogue_open: bool = false
var _dialogue_context: Dictionary = {}
var _dialogue_choices: Array[Dictionary] = []

# Live HUD Snapshot State Cache
var _district_entries: Array[Dictionary] = []
var _race_entries: Array[Dictionary] = []
var _active_race_id: String = "race_morningstar_human"
var _active_district_id: String = "hydro_mill"
var _district_name_text: String = "水磨坊"
var _clock_text: String = "第1日 09:30"
var _weather_text: String = "晴朗"
var _biome_name_text: String = "水磨坊峡谷"
var _temperature_c: float = 18.0
var _is_turn_based: bool = false
var _fps_value: int = 60
var _quality_tier_text: String = "High"
var _runtime_text_cache: String = ""
var _hydro_text_cache: String = ""
var _hp_val: float = 100.0
var _max_hp_val: float = 100.0
var _stamina_val: float = 100.0
var _max_stamina_val: float = 100.0
var _mana_val: float = 100.0
var _max_mana_val: float = 100.0
var _active_buffs_cache: Array[Dictionary] = []
var _active_buff_ids: Array[String] = []
var _last_env_sig: String = ""
var _log_entries: Array[String] = []
var _chapter_title_text: String = "第一章 烬冠水脉"
var _player_pos_cache: Vector3 = Vector3(-324.0, 34.0, -468.0)
var _lock_target_state: Dictionary = {"active": false, "target_name": "", "hp": 0.0, "max_hp": 100.0, "element_status": ""}


func _ready() -> void:
	layer = 5
	_init_freeport_fonts()
	_build_ui()
	_try_delegate_external_freeport_theme()
	_seed_default_world_data()
	_auto_bind_sibling_player()
	set_active_hotbar_slot(1)
	update_interaction_prompt("", {})
	reflow_for_viewport(_get_logical_viewport_size())
	push_log("已踏入灰帆港水磨坊。按 V 切视角，按 I/C/M/J/K 开启行旅卷宗。")


func _process(delta: float) -> void:
	if _toast_timer > 0.0:
		_toast_timer = maxf(0.0, _toast_timer - delta)
		if _toast_timer <= 0.0 and _toast_panel != null:
			_toast_panel.visible = false

	_step_floating_popups(delta)
	_sync_from_bound_player()


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey:
		var kev: InputEventKey = event as InputEventKey
		if not kev.pressed or kev.echo:
			return
		if _dialogue_open and kev.physical_keycode == KEY_ESCAPE:
			close_npc_dialogue()
			get_viewport().set_input_as_handled()
			return
		if _panels != null and _panels.handle_hotkey(kev.physical_keycode):
			get_viewport().set_input_as_handled()
			return
		if not is_panel_open() and not _dialogue_open:
			match kev.physical_keycode:
				KEY_6:
					set_active_hotbar_slot(6)
					hotbar_slot_selected.emit(6)
					get_viewport().set_input_as_handled()
				KEY_7:
					set_active_hotbar_slot(7)
					hotbar_slot_selected.emit(7)
					get_viewport().set_input_as_handled()
				KEY_8:
					set_active_hotbar_slot(8)
					hotbar_slot_selected.emit(8)
					open_panel("map")
					get_viewport().set_input_as_handled()


func _exit_tree() -> void:
	_clear_floating_popups()
	_hotbar_buttons.clear()
	_hotbar_panels.clear()
	_hotbar_labels.clear()
	_hotbar_num_labels.clear()
	_hotbar_icons.clear()
	_log_entries.clear()
	_district_entries.clear()
	_race_entries.clear()
	_dialogue_choices.clear()
	_active_buff_ids.clear()
	_active_buffs_cache.clear()
	_recent_popup_records.clear()
	_compass_markers.clear()
	_minimap_blips.clear()
	_quests_cache.clear()
	_custom_pack_quests.clear()
	_bound_player = null


func set_ui_scale(scale_val: float, base_viewport: Vector2 = Vector2.ZERO) -> void:
	_ui_scale_hint = clampf(scale_val, 0.75, 1.75)
	if base_viewport.x > 100.0 and base_viewport.y > 100.0:
		_viewport_override = base_viewport / _ui_scale_hint
	else:
		_viewport_override = Vector2.ZERO
	var vp_sz: Vector2 = _get_logical_viewport_size()
	reflow_for_viewport(vp_sz)
	if _panels != null:
		_panels.set_viewport_bounds(vp_sz)


func reflow_for_viewport(vp_sz: Vector2) -> void:
	if _root == null:
		return
	var w: float = maxf(640.0, vp_sz.x)
	var h: float = maxf(440.0, vp_sz.y)
	var edge: float = 12.0 if w < 1180.0 else 14.0

	# 1. Top Center Compass Ribbon
	var compass_w: float = clampf(w * 0.33, 290.0, 440.0)
	if _compass_panel != null:
		_compass_panel.anchor_left = 0.5
		_compass_panel.anchor_right = 0.5
		_compass_panel.anchor_top = 0.0
		_compass_panel.anchor_bottom = 0.0
		_compass_panel.offset_left = -compass_w * 0.5
		_compass_panel.offset_right = compass_w * 0.5
		_compass_panel.offset_top = edge
		_compass_panel.offset_bottom = edge
		if _compass_canvas != null:
			_compass_canvas.custom_minimum_size = Vector2(compass_w - 24.0, 18.0)
		_compass_panel.reset_size()

	# 2. Top Right Minimap + World/FPS Plate
	var mm_w: float = clampf(w * 0.155, 158.0, 196.0)
	var mm_canvas_sz: float = clampf(mm_w - 24.0, 118.0, 152.0)
	if _minimap_holder != null:
		_minimap_holder.anchor_left = 1.0
		_minimap_holder.anchor_right = 1.0
		_minimap_holder.anchor_top = 0.0
		_minimap_holder.anchor_bottom = 0.0
		_minimap_holder.offset_left = -(mm_w + edge)
		_minimap_holder.offset_right = -edge
		_minimap_holder.offset_top = edge
		_minimap_holder.offset_bottom = edge
		if _minimap_canvas != null:
			_minimap_canvas.custom_minimum_size = Vector2(mm_canvas_sz, mm_canvas_sz)
		if _minimap_card != null:
			_minimap_card.custom_minimum_size = Vector2(mm_w, 0.0)
		_minimap_holder.reset_size()

	# 3. Left Upper Warm-Paper Quest Tracker (dynamic height, zero clipping!)
	var quest_w: float = clampf(w * 0.215, 208.0, 292.0)
	if _quest_tracker_panel != null:
		_quest_tracker_panel.anchor_left = 0.0
		_quest_tracker_panel.anchor_right = 0.0
		_quest_tracker_panel.anchor_top = 0.0
		_quest_tracker_panel.anchor_bottom = 0.0
		_quest_tracker_panel.offset_left = edge
		_quest_tracker_panel.offset_right = edge + quest_w
		_quest_tracker_panel.offset_top = edge
		_quest_tracker_panel.offset_bottom = edge
		_quest_tracker_panel.custom_minimum_size = Vector2(quest_w, 0.0)
		var inner_w: float = maxf(160.0, quest_w - 26.0)
		if _quest_chapter_label != null:
			_quest_chapter_label.custom_minimum_size = Vector2(inner_w, 0.0)
		if _quest_objectives_label != null:
			_quest_objectives_label.custom_minimum_size = Vector2(inner_w, 0.0)
		if _quest_hint_label != null:
			_quest_hint_label.custom_minimum_size = Vector2(inner_w, 0.0)
		_update_quest_tracker_dynamic_height(h)

	# 4. Bottom Left Vitals & Buffs Stack
	var vitals_w: float = clampf(w * 0.22, 220.0, 304.0)
	if _vitals_stack != null:
		_vitals_stack.anchor_left = 0.0
		_vitals_stack.anchor_right = 0.0
		_vitals_stack.anchor_top = 1.0
		_vitals_stack.anchor_bottom = 1.0
		_vitals_stack.grow_vertical = Control.GROW_DIRECTION_BEGIN
		_vitals_stack.offset_left = edge
		_vitals_stack.offset_right = edge + vitals_w
		_vitals_stack.offset_bottom = -edge
		_vitals_stack.offset_top = -edge
		_vitals_stack.custom_minimum_size = Vector2(vitals_w, 0.0)
		if _vitals_panel != null:
			_vitals_panel.custom_minimum_size = Vector2(vitals_w, 0.0)
		if _log_label != null:
			_log_label.custom_minimum_size = Vector2(vitals_w, 0.0)
		_vitals_stack.reset_size()

	# 5. Bottom Center 8-Slot Hotbar (guaranteed horizontal clearance from BottomLeftVitals!)
	var max_center_w: float = maxf(360.0, w - (vitals_w + edge * 2.0 + 18.0) * 2.0)
	var sep_px: int = 4 if w < 1160.0 else 5
	var slot_w: float = clampf(floorf((max_center_w - 16.0 - float(sep_px * 7)) / 8.0), 46.0, 68.0)
	var slot_h: float = 50.0 if w < 1160.0 else 56.0
	if _hotbar_row != null:
		_hotbar_row.add_theme_constant_override("separation", sep_px)
	for sp: PanelContainer in _hotbar_panels:
		sp.custom_minimum_size = Vector2(slot_w, slot_h)
	var dock_w: float = slot_w * 8.0 + float(sep_px * 7) + 16.0
	if _hotbar_holder != null:
		_hotbar_holder.anchor_left = 0.5
		_hotbar_holder.anchor_right = 0.5
		_hotbar_holder.anchor_top = 1.0
		_hotbar_holder.anchor_bottom = 1.0
		_hotbar_holder.grow_horizontal = Control.GROW_DIRECTION_BOTH
		_hotbar_holder.grow_vertical = Control.GROW_DIRECTION_BEGIN
		_hotbar_holder.offset_left = -dock_w * 0.5
		_hotbar_holder.offset_right = dock_w * 0.5
		_hotbar_holder.offset_bottom = -edge
		_hotbar_holder.offset_top = -edge
		_hotbar_holder.reset_size()

	# 6. Toast & Lock-On below compass
	if _toast_panel != null:
		var tw: float = clampf(w * 0.34, 280.0, 460.0)
		_toast_panel.offset_left = -tw * 0.5
		_toast_panel.offset_right = tw * 0.5
		_toast_panel.offset_top = edge + 54.0
		_toast_panel.offset_bottom = edge + 54.0
		_toast_panel.reset_size()
	if _lock_panel != null:
		var lw: float = clampf(w * 0.25, 250.0, 330.0)
		_lock_panel.offset_left = -lw * 0.5
		_lock_panel.offset_right = lw * 0.5
		_lock_panel.offset_top = edge + 96.0
		_lock_panel.offset_bottom = edge + 96.0
		_lock_panel.reset_size()

	# 7. NPC Warm-Paper Dialogue Folio above hotbar
	if _dialogue_panel != null:
		var dw: float = clampf(w * 0.54, 460.0, 720.0)
		var bottom_clear: float = -(slot_h + edge + 30.0)
		_dialogue_panel.anchor_left = 0.5
		_dialogue_panel.anchor_right = 0.5
		_dialogue_panel.anchor_top = 1.0
		_dialogue_panel.anchor_bottom = 1.0
		_dialogue_panel.grow_horizontal = Control.GROW_DIRECTION_BOTH
		_dialogue_panel.grow_vertical = Control.GROW_DIRECTION_BEGIN
		_dialogue_panel.offset_left = -dw * 0.5
		_dialogue_panel.offset_right = dw * 0.5
		_dialogue_panel.offset_bottom = bottom_clear
		_dialogue_panel.offset_top = bottom_clear
		_dialogue_panel.custom_minimum_size = Vector2(dw, 0.0)
		if _dialogue_line_label != null:
			_dialogue_line_label.custom_minimum_size = Vector2(maxf(320.0, dw - 44.0), 0.0)
		if _dialogue_scroll != null:
			_dialogue_scroll.custom_minimum_size = Vector2(maxf(320.0, dw - 36.0), clampf(h * 0.13, 56.0, 108.0))
		_dialogue_panel.reset_size()

	if _panels != null:
		_panels.set_viewport_bounds(Vector2(w, h))


func get_hud_island_rects() -> Dictionary:
	var out: Dictionary = {}
	if _compass_panel != null:
		out["compass"] = _compass_panel.get_rect()
	if _minimap_holder != null:
		out["minimap"] = _minimap_holder.get_rect()
	if _quest_tracker_panel != null:
		out["quest_tracker"] = _quest_tracker_panel.get_rect()
	if _vitals_stack != null:
		out["vitals"] = _vitals_stack.get_rect()
	if _hotbar_holder != null:
		out["hotbar"] = _hotbar_holder.get_rect()
	if _dialogue_panel != null and _dialogue_panel.visible:
		out["dialogue"] = _dialogue_panel.get_rect()
	return out


func get_freeport_ui_metadata() -> Dictionary:
	return {
		"theme_id": "freeport_at_sundown_a8125030",
		"hud_plate_hex": CC_HUD_PLATE.to_html(true),
		"paper_hex": CC_PAPER.to_html(false),
		"ink_hex": CC_INK.to_html(false),
		"hp_fill_hex": CC_HP_FILL.to_html(false),
		"stamina_fill_hex": CC_STAMINA_FILL.to_html(false),
		"mana_fill_hex": CC_MANA_FILL.to_html(false),
		"dialogue_close_medallion_size": _dialogue_close_btn.custom_minimum_size if _dialogue_close_btn != null else Vector2.ZERO,
		"quest_autowrap_mode": int(_quest_objectives_label.autowrap_mode) if _quest_objectives_label != null else 0,
		"blur_shader_count": 0,
	}


func bind_player_controller(player_ctrl: Node) -> void:
	_bound_player = player_ctrl
	if _panels != null:
		_panels.bind_player_controller(player_ctrl)
	_sync_from_bound_player()


func get_game_panels() -> SeedGamePanels:
	return _panels


func handle_hotkey(keycode: Key) -> bool:
	if _dialogue_open and keycode == KEY_ESCAPE:
		close_npc_dialogue()
		return true
	if _panels != null:
		return _panels.handle_hotkey(keycode)
	return false


func configure_districts(districts: Array[Dictionary]) -> void:
	_district_entries = districts.duplicate(true)
	if _panels != null:
		_panels.configure_districts(_district_entries)
	_rebuild_compass_markers_from_districts()


func configure_playable_races(races: Array[Dictionary], active_race_id: String) -> void:
	_race_entries = races.duplicate(true)
	_active_race_id = active_race_id
	if _panels != null:
		_panels.configure_playable_races(_race_entries, _active_race_id)
	_refresh_character_tag()


func set_active_race_highlight(race_id: String) -> void:
	_active_race_id = race_id
	if _panels != null:
		_panels.set_active_race_highlight(race_id)
	_refresh_character_tag()


func update_character_identity(profile: Dictionary) -> void:
	if _panels != null:
		_panels.update_character_profile(profile)
	_refresh_character_tag()


func update_header(district_name: String, clock_text: String, weather_text: String, is_turn_based: bool) -> void:
	_district_name_text = district_name
	_clock_text = clock_text
	_weather_text = weather_text
	_is_turn_based = is_turn_based
	if _minimap_district_label != null:
		_minimap_district_label.text = district_name
	_refresh_world_pill()
	_refresh_character_tag()


func update_vitals(hp: float, max_hp: float, stamina: float, max_stamina: float, mana: float, max_mana: float) -> void:
	_hp_val = hp
	_max_hp_val = maxf(1.0, max_hp)
	_stamina_val = stamina
	_max_stamina_val = maxf(1.0, max_stamina)
	_mana_val = mana
	_max_mana_val = maxf(1.0, max_mana)
	if _hp_bar != null:
		_hp_bar.max_value = _max_hp_val
		_hp_bar.value = clampf(_hp_val, 0.0, _max_hp_val)
	if _hp_label != null:
		_hp_label.text = "生命 %d/%d" % [int(round(_hp_val)), int(round(_max_hp_val))]
	if _stamina_bar != null:
		_stamina_bar.max_value = _max_stamina_val
		_stamina_bar.value = clampf(_stamina_val, 0.0, _max_stamina_val)
	if _stamina_label != null:
		_stamina_label.text = "精力 %d/%d" % [int(round(_stamina_val)), int(round(_max_stamina_val))]
	if _mana_bar != null:
		_mana_bar.max_value = _max_mana_val
		_mana_bar.value = clampf(_mana_val, 0.0, _max_mana_val)
	if _mana_label != null:
		_mana_label.text = "魔力 %d/%d" % [int(round(_mana_val)), int(round(_max_mana_val))]


func update_environment_and_buffs(
	biome_name: String,
	temperature_c: float,
	weather_label: String,
	active_buffs: Array[Dictionary]
) -> void:
	_biome_name_text = biome_name
	_temperature_c = temperature_c
	_weather_text = weather_label
	_refresh_world_pill()

	var env_text: String = "%s | %.1f C | %s" % [biome_name, temperature_c, weather_label]
	if _env_status_label != null and _env_status_label.text != env_text:
		_env_status_label.text = env_text

	_active_buffs_cache.clear()
	var ids: Array[String] = []
	var sig_parts: PackedStringArray = PackedStringArray()
	for b: Dictionary in active_buffs:
		var bid: String = str(b.get("id", ""))
		var lbl: String = str(b.get("label", bid))
		var rem: float = float(b.get("remaining_s", -1.0))
		ids.append(bid)
		sig_parts.append("%s:%d" % [lbl, int(round(rem))])
		var bcol: Color = b.get("color", CC_VERDIGRIS) as Color
		_active_buffs_cache.append({
			"id": bid,
			"label": lbl,
			"remaining_s": rem,
			"color": [int(round(bcol.r * 255.0)), int(round(bcol.g * 255.0)), int(round(bcol.b * 255.0))],
		})
	_active_buff_ids = ids

	var next_sig: String = "|".join(sig_parts)
	if next_sig == _last_env_sig or _buff_row == null:
		return
	_last_env_sig = next_sig

	for child: Node in _buff_row.get_children():
		_buff_row.remove_child(child)
		child.free()

	if active_buffs.is_empty():
		var none_lbl := _make_label("状态平稳", 10, CC_MIST)
		_buff_row.add_child(none_lbl)
		if _vitals_stack != null:
			_vitals_stack.reset_size()
		return

	for b: Dictionary in active_buffs:
		var chip := PanelContainer.new()
		chip.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var chip_col: Color = b.get("color", CC_VERDIGRIS) as Color
		var chip_style: StyleBoxFlat = _make_plate_style(CC_SEA, CC_HAIRLINE, 6.0, 2.0, 3, 2, 0)
		chip_style.border_color = chip_col
		chip.add_theme_stylebox_override("panel", chip_style)
		var lbl_txt: String = str(b.get("label", b.get("id", "增益")))
		var rem: float = float(b.get("remaining_s", -1.0))
		if rem > 0.0:
			lbl_txt = "%s %ds" % [lbl_txt, int(ceil(rem))]
		var clbl := _make_label(lbl_txt, 10, CC_SALT)
		chip.add_child(clbl)
		_buff_row.add_child(chip)

	if _vitals_stack != null:
		_vitals_stack.reset_size()


func get_env_status_text() -> String:
	return _env_status_label.text if _env_status_label != null else ""


func get_active_buff_ids() -> Array[String]:
	return _active_buff_ids.duplicate()


func update_compass(heading_deg: float, player_pos: Vector3 = Vector3.ZERO, markers: Array[Dictionary] = []) -> void:
	_compass_heading_deg = fposmod(heading_deg, 360.0)
	_player_pos_cache = player_pos
	if not markers.is_empty():
		_compass_markers = markers.duplicate(true)
	else:
		_rebuild_compass_markers_from_districts()

	if _compass_canvas != null:
		_compass_canvas.heading_deg = _compass_heading_deg
		_compass_canvas.markers = _compass_markers
		_compass_canvas.queue_redraw()
	if _compass_text_label != null:
		var card_zh: String = _cardinal_zh_for_deg(_compass_heading_deg)
		var nearest_str: String = ""
		if not _compass_markers.is_empty():
			var m0: Dictionary = _compass_markers[0]
			nearest_str = " | %s %dm" % [str(m0.get("label_zh", "地标")), int(round(float(m0.get("distance_m", 0.0))))]
		_compass_text_label.text = "%s %03d°%s" % [card_zh, int(round(_compass_heading_deg)) % 360, nearest_str]


func update_minimap(
	player_pos: Vector3,
	heading_deg: float,
	district_id: String = "",
	blips: Array[Dictionary] = []
) -> void:
	_player_pos_cache = player_pos
	_compass_heading_deg = fposmod(heading_deg, 360.0)
	if not district_id.is_empty():
		_active_district_id = district_id
	if not blips.is_empty():
		_minimap_blips = blips.duplicate(true)
	if _minimap_canvas != null:
		_minimap_canvas.heading_deg = _compass_heading_deg
		_minimap_canvas.district_id = _active_district_id
		_minimap_canvas.blips = _minimap_blips
		_minimap_canvas.queue_redraw()
	if _panels != null:
		_panels.set_active_district(_active_district_id, player_pos, _compass_heading_deg)


func set_reticle_mode(mode: String) -> void:
	var norm: String = mode.strip_edges().to_lower()
	if norm != "interact" and norm != "combat_lock":
		norm = "default"
	_reticle_mode = norm
	if _reticle_canvas != null:
		_reticle_canvas.reticle_mode = norm
		_reticle_canvas.queue_redraw()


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
	_lock_target_state = {
		"active": active,
		"target_name": target_name,
		"hp": hp,
		"max_hp": maxf(1.0, max_hp),
		"element_status": element_status,
	}
	if _lock_panel != null:
		_lock_panel.visible = active
	if _lock_reticle != null:
		_lock_reticle.visible = active and on_screen
		if active and on_screen:
			_lock_reticle.position = screen_pos - Vector2(18.0, 18.0)

	if active:
		set_reticle_mode("combat_lock")
	elif _interact_panel != null and _interact_panel.visible:
		set_reticle_mode("interact")
	else:
		set_reticle_mode("default")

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
	color_val: Color = CC_OCHRE,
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
	if _font_copy != null:
		lbl.add_theme_font_override("font", _font_copy)
	lbl.add_theme_font_size_override("font_size", fsize)
	lbl.add_theme_color_override("font_color", color_val)
	lbl.add_theme_color_override("font_outline_color", Color(CC_NIGHT.r, CC_NIGHT.g, CC_NIGHT.b, 0.96))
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
		"world_pos": [world_pos.x, world_pos.y, world_pos.z],
	})
	while _recent_popup_records.size() > 24:
		_recent_popup_records.remove_at(0)

	return {"ok": true, "text": clean, "active_count": _active_popups.size()}


func get_active_popup_count() -> int:
	return _active_popups.size()


func get_recent_popups() -> Array[Dictionary]:
	return _recent_popup_records.duplicate(true)


func open_npc_dialogue(npc_data: Dictionary) -> void:
	_dialogue_context = npc_data.duplicate(true)
	_dialogue_open = true
	if _dialogue_panel != null:
		_dialogue_panel.visible = true

	var speaker: String = str(npc_data.get("name_zh", npc_data.get("label", "灰帆居民")))
	var fac_zh: String = str(npc_data.get("faction_zh", "")).strip_edges()
	var fac_tier: String = str(npc_data.get("faction_tier_zh", "")).strip_edges()
	var shift_zh: String = str(npc_data.get("shift_label_zh", "")).strip_edges()
	if _dialogue_speaker_label != null:
		_dialogue_speaker_label.text = speaker
	if _dialogue_meta_label != null:
		var meta_parts: PackedStringArray = PackedStringArray()
		if not fac_zh.is_empty():
			meta_parts.append("%s/%s" % [fac_zh, fac_tier] if not fac_tier.is_empty() else fac_zh)
		if not shift_zh.is_empty():
			meta_parts.append(shift_zh)
		_dialogue_meta_label.text = " | ".join(meta_parts) if not meta_parts.is_empty() else "当面交谈"

	if _dialogue_line_label != null:
		var raw_line: String = str(npc_data.get("dialogue_line", npc_data.get("greeting_zh", "...")))
		_dialogue_line_label.text = _sanitize_quest_text(raw_line)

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
		if _dialogue_panel != null:
			_dialogue_panel.reset_size()
		return

	var choices: Array[Dictionary] = [{"id": "talk", "label": "继续交谈"}]
	var quest: Dictionary = npc_data.get("quest", {}) as Dictionary
	if not quest.is_empty():
		var q_done: bool = bool(npc_data.get("quest_completed", false))
		choices.append({"id": "quest", "label": "交付委托" if q_done else "接取委托"})
	if not (npc_data.get("trade_offers", []) as Array).is_empty():
		choices.append({"id": "trade", "label": "交易补给"})
	if not (npc_data.get("craft_recipes", []) as Array).is_empty():
		choices.append({"id": "craft", "label": "铁砧锻造"})
	_rebuild_dialogue_choice_buttons(choices)
	if _dialogue_panel != null:
		_dialogue_panel.reset_size()


func update_npc_dialogue_response(response_text: String, next_choices: Array = []) -> void:
	if not _dialogue_open:
		return
	if _dialogue_line_label != null and not response_text.strip_edges().is_empty():
		_dialogue_line_label.text = _sanitize_quest_text(response_text)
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
	if _dialogue_panel != null:
		_dialogue_panel.reset_size()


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
	_fps_value = fps
	_quality_tier_text = quality_tier
	_runtime_text_cache = runtime_text
	_hydro_text_cache = hydro_text
	if _perf_pill_label != null:
		_perf_pill_label.text = "%d FPS | %s" % [fps, quality_tier]
	if _bucket_liters_bar != null:
		_bucket_liters_bar.max_value = 28.0
		_bucket_liters_bar.value = clampf(bucket_liters, 0.0, 28.0)
		_bucket_liters_bar.visible = (_active_slot == 2 or bucket_liters > 0.05)
	if absf(bucket_liters - _bucket_liters_hint) > 0.02:
		_bucket_liters_hint = bucket_liters
		_refresh_hotbar_visuals()
		if _bound_player != null and is_instance_valid(_bound_player) and _bound_player.has_method("update_viewmodel_bucket_water"):
			_bound_player.call("update_viewmodel_bucket_water", bucket_liters, 28.0)


func set_active_hotbar_slot(slot_index: int) -> void:
	_active_slot = clampi(slot_index, 1, HOTBAR_DEFS.size())
	_refresh_hotbar_visuals()
	if _bucket_liters_bar != null:
		_bucket_liters_bar.visible = (_active_slot == 2 or _bucket_liters_hint > 0.05)
	if _bound_player != null and is_instance_valid(_bound_player) and _bound_player.has_method("set_viewmodel_slot"):
		_bound_player.call("set_viewmodel_slot", _active_slot)


func get_active_hotbar_slot() -> int:
	return _active_slot


func update_interaction_prompt(label: String, meta: Dictionary) -> void:
	if _interact_panel == null or _interact_label == null:
		return
	var clean: String = label.strip_edges()
	var formatted: String = str(meta.get("formatted_prompt", "")).strip_edges()
	if clean.is_empty() and formatted.is_empty():
		_interact_raw_text = ""
		_interact_panel.visible = false
		if not _lock_reticle_visible:
			set_reticle_mode("default")
		return

	if not formatted.is_empty():
		_interact_raw_text = formatted
	else:
		var hint: String = str(meta.get("interactable_hint", "按 E 交互"))
		_interact_raw_text = "[E] %s - %s" % [clean, hint]

	var display_txt: String = _interact_raw_text
	if display_txt.begins_with("[E] "):
		display_txt = display_txt.substr(4)
	elif display_txt.begins_with("[E]"):
		display_txt = display_txt.substr(3).strip_edges()

	_interact_label.text = display_txt
	_interact_panel.visible = true
	if _hotbar_holder != null:
		_hotbar_holder.reset_size()
	if not _lock_reticle_visible:
		set_reticle_mode("interact")


func get_interaction_prompt_text() -> String:
	if _interact_panel != null and _interact_panel.visible:
		return _interact_raw_text
	return ""


func show_toast(message: String, duration_s: float = 2.6) -> void:
	var clean: String = message.strip_edges()
	if clean.is_empty() or _toast_panel == null or _toast_label == null:
		return
	_toast_label.text = clean
	_toast_panel.visible = true
	_toast_panel.reset_size()
	_toast_timer = maxf(0.4, duration_s)


func push_log(message: String) -> void:
	var clean: String = _sanitize_quest_text(message.strip_edges())
	if clean.is_empty():
		return
	_log_entries.append(clean)
	while _log_entries.size() > MAX_LOG_LINES:
		_log_entries.remove_at(0)
	if _log_label != null:
		_log_label.text = "\n".join(_log_entries)
		if _vitals_stack != null:
			_vitals_stack.reset_size()


func update_journal(quests: Array[Dictionary], explain_lines: Array[String]) -> void:
	_quests_cache = _sanitize_quest_list(quests)
	var combined: Array[Dictionary] = _get_combined_quests()
	if _panels != null:
		_panels.update_journal(combined, explain_lines)
	_refresh_quest_tracker_card(combined)


func update_macro_and_society_journal(macro_summary: Dictionary, factions: Dictionary, rumors: Array) -> void:
	if macro_summary.has("chapter_title_zh"):
		var ch: String = str(macro_summary.get("chapter_title_zh", "")).strip_edges()
		if not ch.is_empty():
			_chapter_title_text = ch
			if _quest_chapter_label != null:
				_quest_chapter_label.text = _chapter_title_text
	if _panels != null:
		_panels.update_macro_and_society_journal(macro_summary, factions, rumors)


func get_macro_journal_text() -> String:
	return _panels.get_macro_journal_text() if _panels != null else ""


func get_society_journal_text() -> String:
	return _panels.get_society_journal_text() if _panels != null else ""


func update_station_panel(station_data: Dictionary, estate_status: Dictionary = {}) -> void:
	if _panels != null:
		_panels.update_station_panel(station_data, estate_status)


func get_station_info_text() -> String:
	return _panels.get_station_info_text() if _panels != null else ""


func update_inventory(inv: Dictionary, weapon_bonus_pct: int = 0) -> void:
	if _panels != null:
		_panels.update_inventory(inv, weapon_bonus_pct)


func register_world_pack_content(pack_id: String, recipes: Array[Dictionary], quests: Array[Dictionary]) -> void:
	if _panels != null and not recipes.is_empty():
		_panels.add_custom_recipes(pack_id, recipes)
	if not quests.is_empty():
		_custom_pack_quests[pack_id] = _sanitize_quest_list(quests)
		var combined: Array[Dictionary] = _get_combined_quests()
		if _panels != null:
			_panels.update_journal(combined, [])
		_refresh_quest_tracker_card(combined)


func unregister_world_pack_content(pack_id: String) -> void:
	if _panels != null:
		_panels.remove_custom_recipes(pack_id)
	if _custom_pack_quests.has(pack_id):
		_custom_pack_quests.erase(pack_id)
		var combined: Array[Dictionary] = _get_combined_quests()
		if _panels != null:
			_panels.update_journal(combined, [])
		_refresh_quest_tracker_card(combined)


func toggle_panel(panel_name: String) -> bool:
	if _panels == null:
		return false
	if _dialogue_open:
		close_npc_dialogue()
	return _panels.toggle_panel(panel_name)


func open_panel(panel_name: String) -> void:
	if _panels == null:
		return
	if _dialogue_open:
		close_npc_dialogue()
	_panels.open_panel(panel_name)


func close_panels() -> void:
	if _panels != null:
		_panels.close_panels()


func is_panel_open() -> bool:
	return _panels.is_panel_open() if _panels != null else false


func get_active_panel() -> String:
	return _panels.get_active_panel() if _panels != null else ""


## Export the exact live HUD state across all 7 HUD sections for headless proof rendering & tests.
func get_hud_snapshot() -> Dictionary:
	var slots_snap: Array[Dictionary] = []
	for def: Dictionary in HOTBAR_DEFS:
		var s_num: int = int(def["slot"])
		var tag_s: String = str(def["tag"])
		if s_num == 2:
			tag_s = "%.1fL" % _bucket_liters_hint
		slots_snap.append({
			"slot": s_num,
			"id": str(def["id"]),
			"short_zh": str(def["short_zh"]),
			"name_zh": str(def["name"]),
			"tag": tag_s,
			"active": (s_num == _active_slot),
		})

	var cprof: Dictionary = _panels.get_character_profile() if _panels != null else {}
	var combined_q: Array[Dictionary] = _get_combined_quests()
	var quest_items: Array[Dictionary] = []
	for q: Dictionary in combined_q:
		quest_items.append({
			"id": str(q.get("id", "")),
			"title": str(q.get("title", "")),
			"detail": str(q.get("detail", "")),
			"completed": bool(q.get("completed", false)),
		})

	var prompt_text: String = get_interaction_prompt_text()
	var vm_state: Dictionary = {}
	var cam_info: Dictionary = {}
	if _bound_player != null and is_instance_valid(_bound_player):
		if _bound_player.has_method("get_viewmodel_state"):
			vm_state = _bound_player.call("get_viewmodel_state") as Dictionary
		if _bound_player.has_method("get_camera_mode_info"):
			cam_info = _bound_player.call("get_camera_mode_info") as Dictionary

	return {
		"schema": "seed_hud_snapshot_v1",
		"theme": "freeport_at_sundown_a8125030",
		"compass": {
			"heading_deg": _compass_heading_deg,
			"cardinal_zh": _cardinal_zh_for_deg(_compass_heading_deg),
			"markers": _compass_markers.duplicate(true),
		},
		"minimap": {
			"district_id": _active_district_id,
			"district_name_zh": _district_name_text,
			"biome_name": _biome_name_text,
			"world_time": _clock_text,
			"weather": _weather_text,
			"temperature_c": _temperature_c,
			"fps": _fps_value,
			"quality_tier": _quality_tier_text,
			"player_pos": [_player_pos_cache.x, _player_pos_cache.y, _player_pos_cache.z],
			"heading_deg": _compass_heading_deg,
			"blips": _minimap_blips.duplicate(true),
		},
		"quest_tracker": {
			"chapter_title": _chapter_title_text,
			"active_quests": quest_items,
			"fast_travel_hint": "[M] 舆图驿行 | [J] 行旅手札",
		},
		"vitals_and_buffs": {
			"hp": _hp_val,
			"max_hp": _max_hp_val,
			"stamina": _stamina_val,
			"max_stamina": _max_stamina_val,
			"mana": _mana_val,
			"max_mana": _max_mana_val,
			"buffs": _active_buffs_cache.duplicate(true),
			"race_name_zh": str(cprof.get("race_name_zh", "晨星人类")),
			"main_class_zh": str(cprof.get("main_class_zh", "剑咏者")),
			"sub_prof_zh": str(cprof.get("sub_prof_zh", "锻造工匠")),
			"sub_prof_level": int(cprof.get("sub_prof_level", 2)),
			"level": int(cprof.get("level", 5)),
			"character_tag": _char_tag_label.text if _char_tag_label != null else "",
			"combat_mode_zh": "回合战术" if _is_turn_based else "实时动作",
		},
		"hotbar": {
			"active_slot": _active_slot,
			"bucket_liters": _bucket_liters_hint,
			"bucket_max_liters": 28.0,
			"slots": slots_snap,
			"interaction_prompt": {
				"visible": not prompt_text.is_empty(),
				"key": "E",
				"text": prompt_text,
			},
		},
		"reticle_and_notifications": {
			"reticle_mode": _reticle_mode,
			"lock_on": _lock_target_state.duplicate(true),
			"toast": {
				"visible": _toast_panel.visible if _toast_panel != null else false,
				"text": _toast_label.text if _toast_label != null else "",
			},
			"active_popup_count": _active_popups.size(),
			"recent_popups": _recent_popup_records.duplicate(true),
			"recent_logs": _log_entries.duplicate(),
		},
		"panels": _panels.get_panels_snapshot() if _panels != null else {
			"is_open": false,
			"active_panel": "",
			"available_panels": ["inventory", "character", "map", "journal", "workshop", "help"],
		},
		"camera": cam_info,
		"viewmodel": vm_state,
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
	if _root == null:
		return
	_root.set_meta("freeport_theme", true)
	for candidate_path: String in ["res://themes/freeport_sundown_theme.gd", "res://scripts/freeport_sundown_theme.gd", "res://scripts/freeport_theme.gd"]:
		if ResourceLoader.exists(candidate_path):
			var theme_script: Resource = ResourceLoader.load(candidate_path)
			if theme_script != null:
				if theme_script.has_method("apply_to_root"):
					theme_script.call("apply_to_root", _root)
					return
				if theme_script.has_method("apply"):
					theme_script.call("apply", _root)
					return


func _get_logical_viewport_size() -> Vector2:
	if _viewport_override.x > 100.0 and _viewport_override.y > 100.0:
		return _viewport_override
	var vp: Viewport = get_viewport()
	if vp != null:
		var sz: Vector2 = vp.get_visible_rect().size
		if sz.x > 100.0 and sz.y > 100.0:
			return sz
	return Vector2(1280.0, 720.0)


func _build_ui() -> void:
	_root = Control.new()
	_root.name = "SeedHudRoot"
	_root.set_anchors_preset(Control.PRESET_FULL_RECT)
	_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.resized.connect(_on_root_resized)
	add_child(_root)

	_popup_layer = Control.new()
	_popup_layer.name = "FloatingPopupLayer"
	_popup_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	_popup_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_popup_layer)

	_build_top_compass_ribbon()
	_build_top_right_minimap()
	_build_left_quest_tracker()
	_build_bottom_left_vitals_and_buffs()
	_build_bottom_hotbar_and_prompt()
	_build_center_reticle_lock_and_toast()
	_build_npc_dialogue_bar()
	_build_game_panels()


func _on_root_resized() -> void:
	reflow_for_viewport(_get_logical_viewport_size())


func _build_top_compass_ribbon() -> void:
	_compass_panel = PanelContainer.new()
	_compass_panel.name = "TopCompassRibbon"
	_compass_panel.anchor_left = 0.5
	_compass_panel.anchor_right = 0.5
	_compass_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_compass_panel.add_theme_stylebox_override("panel", _make_plate_style(CC_HUD_PLATE, CC_HAIRLINE, 12.0, 5.0, 4, 1, 6))
	_root.add_child(_compass_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 2)
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_compass_panel.add_child(vbox)

	_compass_canvas = CompassRibbonCanvas.new()
	_compass_canvas.name = "CompassRibbonCanvas"
	_compass_canvas.custom_minimum_size = Vector2(360.0, 18.0)
	_compass_canvas.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(_compass_canvas)

	_compass_text_label = _make_label("北 000° | 水磨坊 14m", 11, CC_SALT)
	_compass_text_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vbox.add_child(_compass_text_label)


func _build_top_right_minimap() -> void:
	_minimap_holder = VBoxContainer.new()
	_minimap_holder.name = "TopRightMinimapStack"
	_minimap_holder.anchor_left = 1.0
	_minimap_holder.anchor_right = 1.0
	_minimap_holder.add_theme_constant_override("separation", 5)
	_minimap_holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_minimap_holder)

	_minimap_card = PanelContainer.new()
	_minimap_card.name = "MinimapCard"
	_minimap_card.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var mm_style: StyleBoxFlat = _make_plate_style(CC_HUD_PLATE, CC_OCHRE, 8.0, 7.0, 4, 2, 8)
	mm_style.border_width_top = 2
	mm_style.border_width_right = 2
	mm_style.border_width_bottom = 2
	_minimap_card.add_theme_stylebox_override("panel", mm_style)
	_minimap_holder.add_child(_minimap_card)

	var mm_vbox := VBoxContainer.new()
	mm_vbox.add_theme_constant_override("separation", 3)
	mm_vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_minimap_card.add_child(mm_vbox)

	_minimap_district_label = _make_label("水磨坊", 12, CC_OCHRE, true)
	_minimap_district_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	mm_vbox.add_child(_minimap_district_label)

	_minimap_canvas = MinimapCanvas.new()
	_minimap_canvas.name = "MinimapRadarCanvas"
	_minimap_canvas.custom_minimum_size = Vector2(142.0, 142.0)
	_minimap_canvas.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_minimap_canvas.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mm_vbox.add_child(_minimap_canvas)

	var world_pill := PanelContainer.new()
	world_pill.name = "CompactWorldStatusPill"
	world_pill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	world_pill.add_theme_stylebox_override("panel", _make_plate_style(CC_HUD_PLATE, CC_HAIRLINE, 8.0, 5.0, 4, 1, 6))
	_minimap_holder.add_child(world_pill)

	var wp_vbox := VBoxContainer.new()
	wp_vbox.add_theme_constant_override("separation", 2)
	wp_vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	world_pill.add_child(wp_vbox)

	_world_pill_label = _make_label("第1日 09:30 | 晴朗 | 水磨坊峡谷", 10, CC_SALT)
	_world_pill_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_world_pill_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	wp_vbox.add_child(_world_pill_label)

	_perf_pill_label = _make_label("60 FPS | High", 10, CC_MIST)
	_perf_pill_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_perf_pill_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	wp_vbox.add_child(_perf_pill_label)


func _build_left_quest_tracker() -> void:
	## Warm-Paper Editorial Folio with strictly dynamic height & WORD_SMART autowrap.
	_quest_tracker_panel = PanelContainer.new()
	_quest_tracker_panel.name = "LeftQuestTrackerCard"
	_quest_tracker_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var paper_style: StyleBoxFlat = _make_plate_style(CC_PAPER, CC_RULE, 12.0, 9.0, 3, 3, 8)
	paper_style.border_color = CC_RUST
	paper_style.border_width_top = 1
	paper_style.border_width_right = 1
	paper_style.border_width_bottom = 1
	_quest_tracker_panel.add_theme_stylebox_override("panel", paper_style)
	_root.add_child(_quest_tracker_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 5)
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_quest_tracker_panel.add_child(vbox)

	_quest_chapter_label = _make_label("第一章 烬冠水脉", 13, CC_RUST, true)
	_quest_chapter_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_quest_chapter_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	vbox.add_child(_quest_chapter_label)

	var divider := ColorRect.new()
	divider.custom_minimum_size = Vector2(0.0, 1.0)
	divider.color = CC_RULE
	divider.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(divider)

	_quest_scroll = ScrollContainer.new()
	_quest_scroll.name = "QuestObjectivesScroll"
	_quest_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_quest_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO
	_quest_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_quest_scroll.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(_quest_scroll)

	_quest_objectives_label = _make_label("[ ] 重启水磨坊水轮", 11, CC_INK)
	_quest_objectives_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_quest_objectives_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_quest_scroll.add_child(_quest_objectives_label)

	_quest_hint_label = _make_label("[M] 舆图 | [J] 手札 | [I/C/K] 卷宗", 10, CC_INK_MUTED)
	_quest_hint_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_quest_hint_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	vbox.add_child(_quest_hint_label)


func _build_bottom_left_vitals_and_buffs() -> void:
	_vitals_stack = VBoxContainer.new()
	_vitals_stack.name = "BottomLeftVitalsStack"
	_vitals_stack.anchor_top = 1.0
	_vitals_stack.anchor_bottom = 1.0
	_vitals_stack.grow_vertical = Control.GROW_DIRECTION_BEGIN
	_vitals_stack.alignment = BoxContainer.ALIGNMENT_END
	_vitals_stack.add_theme_constant_override("separation", 5)
	_vitals_stack.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_vitals_stack)

	_log_label = _make_label("", 10, CC_MIST)
	_log_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_log_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_vitals_stack.add_child(_log_label)

	_vitals_panel = PanelContainer.new()
	_vitals_panel.name = "BottomLeftVitalsCard"
	_vitals_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var v_style: StyleBoxFlat = _make_plate_style(CC_HUD_PLATE, CC_HAIRLINE, 11.0, 8.0, 4, 2, 8)
	v_style.border_color = Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.42)
	_vitals_panel.add_theme_stylebox_override("panel", v_style)
	_vitals_stack.add_child(_vitals_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 4)
	vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_vitals_panel.add_child(vbox)

	_char_tag_label = _make_label("晨星人类 | 剑咏者 Lv.5 | 锻造工匠 Lv.2", 11, CC_OCHRE, true)
	_char_tag_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_char_tag_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	vbox.add_child(_char_tag_label)

	var hp_row := HBoxContainer.new()
	hp_row.add_theme_constant_override("separation", 7)
	hp_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(hp_row)
	_hp_label = _make_label("生命 100/100", 11, CC_SALT)
	_hp_label.custom_minimum_size = Vector2(78.0, 0.0)
	hp_row.add_child(_hp_label)
	_hp_bar = _make_bar(CC_HP_FILL)
	hp_row.add_child(_hp_bar)

	var st_row := HBoxContainer.new()
	st_row.add_theme_constant_override("separation", 7)
	st_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(st_row)
	_stamina_label = _make_label("精力 100/100", 11, CC_SALT)
	_stamina_label.custom_minimum_size = Vector2(78.0, 0.0)
	st_row.add_child(_stamina_label)
	_stamina_bar = _make_bar(CC_STAMINA_FILL)
	st_row.add_child(_stamina_bar)

	var mp_row := HBoxContainer.new()
	mp_row.add_theme_constant_override("separation", 7)
	mp_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(mp_row)
	_mana_label = _make_label("魔力 100/100", 11, CC_SALT)
	_mana_label.custom_minimum_size = Vector2(78.0, 0.0)
	mp_row.add_child(_mana_label)
	_mana_bar = _make_bar(CC_MANA_FILL)
	mp_row.add_child(_mana_bar)

	_env_status_label = _make_label("水磨坊峡谷 | 18.0 C | 晴朗", 10, CC_MIST)
	_env_status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_env_status_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	vbox.add_child(_env_status_label)

	_buff_row = HFlowContainer.new()
	_buff_row.add_theme_constant_override("h_separation", 4)
	_buff_row.add_theme_constant_override("v_separation", 4)
	_buff_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_buff_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vbox.add_child(_buff_row)
	_buff_row.add_child(_make_label("状态平稳", 10, CC_MIST))


func _build_bottom_hotbar_and_prompt() -> void:
	_hotbar_holder = VBoxContainer.new()
	_hotbar_holder.name = "BottomCenterHotbar"
	_hotbar_holder.anchor_left = 0.5
	_hotbar_holder.anchor_right = 0.5
	_hotbar_holder.anchor_top = 1.0
	_hotbar_holder.anchor_bottom = 1.0
	_hotbar_holder.grow_horizontal = Control.GROW_DIRECTION_BOTH
	_hotbar_holder.grow_vertical = Control.GROW_DIRECTION_BEGIN
	_hotbar_holder.alignment = BoxContainer.ALIGNMENT_END
	_hotbar_holder.add_theme_constant_override("separation", 6)
	_hotbar_holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_hotbar_holder)

	# Contextual [E] Prompt Pill: ochre keycap (#ffcf8c / #091c25) on #071c25ed plate
	_interact_panel = PanelContainer.new()
	_interact_panel.name = "InteractPromptPill"
	_interact_panel.visible = false
	_interact_panel.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_interact_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_interact_panel.add_theme_stylebox_override("panel", _make_plate_style(CC_HUD_PLATE, CC_OCHRE, 10.0, 5.0, 4, 1, 6))
	_hotbar_holder.add_child(_interact_panel)

	var prompt_row := HBoxContainer.new()
	prompt_row.add_theme_constant_override("separation", 8)
	prompt_row.alignment = BoxContainer.ALIGNMENT_CENTER
	prompt_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_interact_panel.add_child(prompt_row)

	var keycap := PanelContainer.new()
	keycap.name = "InteractKeycapE"
	keycap.custom_minimum_size = Vector2(24.0, 22.0)
	keycap.mouse_filter = Control.MOUSE_FILTER_IGNORE
	keycap.add_theme_stylebox_override("panel", _make_plate_style(CC_OCHRE, Color("#ffe6bd"), 6.0, 1.0, 3, 1, 0))
	prompt_row.add_child(keycap)

	_interact_keycap_label = _make_label("E", 12, CC_NIGHT, true)
	_interact_keycap_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_interact_keycap_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	keycap.add_child(_interact_keycap_label)

	_interact_label = _make_label("交互", 12, CC_SALT)
	_interact_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	_interact_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	prompt_row.add_child(_interact_label)

	_bucket_liters_bar = _make_bar(CC_MANA_FILL)
	_bucket_liters_bar.max_value = 28.0
	_bucket_liters_bar.value = 0.0
	_bucket_liters_bar.custom_minimum_size = Vector2(220.0, 6.0)
	_bucket_liters_bar.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_bucket_liters_bar.visible = false
	_hotbar_holder.add_child(_bucket_liters_bar)

	_hotbar_dock = PanelContainer.new()
	_hotbar_dock.name = "HotbarDock"
	_hotbar_dock.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_hotbar_dock.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_hotbar_dock.add_theme_stylebox_override("panel", _make_plate_style(CC_HUD_PLATE, CC_HAIRLINE, 7.0, 6.0, 4, 1, 8))
	_hotbar_holder.add_child(_hotbar_dock)

	_hotbar_row = HBoxContainer.new()
	_hotbar_row.name = "HotbarRow"
	_hotbar_row.alignment = BoxContainer.ALIGNMENT_CENTER
	_hotbar_row.add_theme_constant_override("separation", 5)
	_hotbar_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_hotbar_dock.add_child(_hotbar_row)

	for i: int in range(HOTBAR_DEFS.size()):
		var slot_num: int = i + 1
		var def: Dictionary = HOTBAR_DEFS[i]
		var slot_panel := PanelContainer.new()
		slot_panel.name = "HotbarSlot_%d" % slot_num
		slot_panel.custom_minimum_size = Vector2(64.0, 54.0)
		slot_panel.mouse_filter = Control.MOUSE_FILTER_PASS
		_hotbar_row.add_child(slot_panel)

		var btn := Button.new()
		btn.flat = true
		btn.set_anchors_preset(Control.PRESET_FULL_RECT)
		btn.focus_mode = Control.FOCUS_NONE
		btn.pressed.connect(_on_hotbar_slot_clicked.bind(slot_num))
		slot_panel.add_child(btn)

		var cell_vbox := VBoxContainer.new()
		cell_vbox.add_theme_constant_override("separation", 1)
		cell_vbox.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_panel.add_child(cell_vbox)

		var top_row := HBoxContainer.new()
		top_row.add_theme_constant_override("separation", 2)
		top_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
		cell_vbox.add_child(top_row)

		var num_lbl := _make_label(str(slot_num), 10, CC_OCHRE)
		top_row.add_child(num_lbl)

		var icon := HotbarIconCanvas.new()
		icon.item_id = str(def["id"])
		icon.custom_minimum_size = Vector2(22.0, 20.0)
		icon.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
		top_row.add_child(icon)

		var lbl := _make_label("", 10, CC_SALT)
		lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		lbl.clip_text = true
		cell_vbox.add_child(lbl)

		_hotbar_panels.append(slot_panel)
		_hotbar_buttons.append(btn)
		_hotbar_labels.append(lbl)
		_hotbar_num_labels.append(num_lbl)
		_hotbar_icons.append(icon)


func _build_center_reticle_lock_and_toast() -> void:
	_reticle_canvas = FirstPersonReticleCanvas.new()
	_reticle_canvas.name = "FirstPersonReticle"
	_reticle_canvas.anchor_left = 0.5
	_reticle_canvas.anchor_right = 0.5
	_reticle_canvas.anchor_top = 0.5
	_reticle_canvas.anchor_bottom = 0.5
	_reticle_canvas.offset_left = -20.0
	_reticle_canvas.offset_top = -20.0
	_reticle_canvas.offset_right = 20.0
	_reticle_canvas.offset_bottom = 20.0
	_reticle_canvas.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_reticle_canvas)

	_toast_panel = PanelContainer.new()
	_toast_panel.name = "ToastPill"
	_toast_panel.anchor_left = 0.5
	_toast_panel.anchor_right = 0.5
	_toast_panel.visible = false
	_toast_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_toast_panel.add_theme_stylebox_override("panel", _make_plate_style(CC_HUD_PLATE, CC_OCHRE, 14.0, 6.0, 4, 2, 6))
	_root.add_child(_toast_panel)

	_toast_label = _make_label("", 12, CC_SALT)
	_toast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_toast_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_toast_panel.add_child(_toast_label)

	_lock_panel = PanelContainer.new()
	_lock_panel.name = "TargetLockPanel"
	_lock_panel.anchor_left = 0.5
	_lock_panel.anchor_right = 0.5
	_lock_panel.visible = false
	_lock_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var lock_s: StyleBoxFlat = _make_plate_style(CC_HUD_PLATE, CC_RUST, 10.0, 6.0, 4, 1, 6)
	lock_s.border_width_top = 2
	lock_s.border_color = CC_FLAME
	_lock_panel.add_theme_stylebox_override("panel", lock_s)
	_root.add_child(_lock_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 3)
	_lock_panel.add_child(vbox)

	var hdr := HBoxContainer.new()
	vbox.add_child(hdr)
	_lock_name_label = _make_label("[锁定] 目标", 12, CC_SALT, true)
	_lock_name_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr.add_child(_lock_name_label)
	_lock_status_label = _make_label("100 / 100", 11, CC_OCHRE)
	hdr.add_child(_lock_status_label)

	_lock_hp_bar = _make_bar(CC_HP_FILL)
	vbox.add_child(_lock_hp_bar)

	_lock_reticle = PanelContainer.new()
	_lock_reticle.name = "TargetReticle"
	_lock_reticle.custom_minimum_size = Vector2(36.0, 36.0)
	_lock_reticle.visible = false
	_lock_reticle.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_lock_reticle.add_theme_stylebox_override("panel", _make_plate_style(Color(0.0, 0.0, 0.0, 0.0), CC_OCHRE, 2.0, 2.0, 18, 1, 0))
	var rlbl := _make_label("+", 16, CC_OCHRE)
	rlbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rlbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_lock_reticle.add_child(rlbl)
	_root.add_child(_lock_reticle)


func _build_npc_dialogue_bar() -> void:
	## Authentic Freeport Warm-Paper NPC Dialogue Folio (for Tomas & all world NPCs).
	_dialogue_panel = PanelContainer.new()
	_dialogue_panel.name = "NpcDialogueBar"
	_dialogue_panel.visible = false
	var outer_style: StyleBoxFlat = _make_plate_style(CC_NIGHT, CC_HAIRLINE, 0.0, 0.0, 4, 1, 12)
	outer_style.border_width_top = 2
	outer_style.border_color = CC_RUST
	_dialogue_panel.add_theme_stylebox_override("panel", outer_style)
	_root.add_child(_dialogue_panel)

	var outer_vbox := VBoxContainer.new()
	outer_vbox.add_theme_constant_override("separation", 0)
	_dialogue_panel.add_child(outer_vbox)

	# Deep-teal speaker header bar with circular 40x40 '×' close medallion (ZERO '[Esc]')
	var header_plate := PanelContainer.new()
	header_plate.add_theme_stylebox_override("panel", _make_plate_style(CC_NIGHT, CC_HAIRLINE, 14.0, 6.0, 0, 0, 0))
	outer_vbox.add_child(header_plate)

	var header_row := HBoxContainer.new()
	header_row.add_theme_constant_override("separation", 10)
	header_row.alignment = BoxContainer.ALIGNMENT_CENTER
	header_plate.add_child(header_row)

	_dialogue_speaker_label = _make_label("磨坊监工托马斯", 16, CC_OCHRE, true)
	header_row.add_child(_dialogue_speaker_label)

	var meta_chip := PanelContainer.new()
	meta_chip.add_theme_stylebox_override("panel", _make_plate_style(CC_SEA, CC_HAIRLINE, 8.0, 2.0, 3, 1, 0))
	header_row.add_child(meta_chip)
	_dialogue_meta_label = _make_label("当面交谈", 11, CC_VERDIGRIS)
	meta_chip.add_child(_dialogue_meta_label)

	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header_row.add_child(spacer)

	_dialogue_close_btn = _make_close_medallion_button(close_npc_dialogue)
	header_row.add_child(_dialogue_close_btn)

	# Warm-Paper dialogue spread (#f1e6ca paper + #213338 ink + #2f433e3d rule)
	var paper_body := PanelContainer.new()
	paper_body.name = "DialogueWarmPaperBody"
	paper_body.add_theme_stylebox_override("panel", _make_plate_style(CC_PAPER, CC_RULE, 14.0, 10.0, 0, 0, 0))
	outer_vbox.add_child(paper_body)

	var body_vbox := VBoxContainer.new()
	body_vbox.add_theme_constant_override("separation", 8)
	paper_body.add_child(body_vbox)

	_dialogue_scroll = ScrollContainer.new()
	_dialogue_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_dialogue_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO
	_dialogue_scroll.custom_minimum_size = Vector2(420.0, 64.0)
	body_vbox.add_child(_dialogue_scroll)

	_dialogue_line_label = _make_label("", 13, CC_INK)
	_dialogue_line_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_dialogue_line_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_dialogue_scroll.add_child(_dialogue_line_label)

	var rule := ColorRect.new()
	rule.custom_minimum_size = Vector2(0.0, 1.0)
	rule.color = CC_RULE
	body_vbox.add_child(rule)

	_dialogue_choices_row = HFlowContainer.new()
	_dialogue_choices_row.add_theme_constant_override("h_separation", 8)
	_dialogue_choices_row.add_theme_constant_override("v_separation", 6)
	_dialogue_choices_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body_vbox.add_child(_dialogue_choices_row)


func _build_game_panels() -> void:
	_panels = SeedGamePanels.new()
	_panels.name = "SeedGamePanels"
	_root.add_child(_panels)
	_panels.panel_visibility_changed.connect(_on_panels_visibility_changed)
	_panels.district_fast_travel_requested.connect(func(did: String) -> void: district_fast_travel_requested.emit(did))
	_panels.craft_recipe_requested.connect(func(rid: String) -> void: craft_recipe_requested.emit(rid))
	_panels.weather_cycle_requested.connect(func() -> void: weather_cycle_requested.emit())
	_panels.day_night_jump_requested.connect(func() -> void: day_night_jump_requested.emit())
	_panels.quality_cycle_requested.connect(func() -> void: quality_cycle_requested.emit())
	_panels.quick_save_requested.connect(func() -> void: quick_save_requested.emit())
	_panels.quick_load_requested.connect(func() -> void: quick_load_requested.emit())
	_panels.return_to_menu_requested.connect(func() -> void: return_to_menu_requested.emit())
	_panels.race_selected.connect(func(rid: String) -> void: race_selected.emit(rid))
	_panels.equipment_changed.connect(func(s: String, item_id: String) -> void: equipment_changed.emit(s, item_id))
	_panels.profession_changed.connect(_on_panel_profession_changed)


func _seed_default_world_data() -> void:
	_district_entries = [
		{"id": "hydro_mill", "name": "水磨坊", "subtitle": "水力磨坊台地", "pos": Vector3(-318.0, 34.0, -482.0)},
		{"id": "harbor_quay", "name": "港湾码头", "subtitle": "灰帆泊位", "pos": Vector3(-36.0, 2.4, 52.0)},
		{"id": "market_plaza", "name": "下城集市", "subtitle": "百货商街", "pos": Vector3(68.0, 12.0, -440.0)},
		{"id": "guild_terrace", "name": "公会台地", "subtitle": "百匠议事", "pos": Vector3(-30.0, 52.0, -720.0)},
		{"id": "citadel_crown", "name": "烬冠王城", "subtitle": "日冠穹顶", "pos": Vector3(344.0, 168.0, -1120.0)},
		{"id": "wilds_camp", "name": "城外荒野", "subtitle": "深井前哨", "pos": Vector3(-810.0, 38.0, -810.0)},
	]
	_minimap_blips = [
		{"id": "hydro_mill_wheel", "kind": "hydro_mill", "label_zh": "水磨坊水车", "rel_x": 6.0, "rel_z": -14.0},
		{"id": "npc_tomas", "kind": "npc", "label_zh": "磨坊监工托马斯", "rel_x": 12.0, "rel_z": -11.0},
		{"id": "deepwell_portal", "kind": "portal", "label_zh": "深井遗迹入口", "rel_x": -34.0, "rel_z": -28.0},
		{"id": "wilds_wolf", "kind": "hostile", "label_zh": "灰鬃林狼", "rel_x": -22.0, "rel_z": 18.0},
	]
	_quests_cache = [
		{"id": "q_hydro_mill", "title": "重启水磨坊水轮", "detail": "开启水闸 [G] 推动水轮磨粉，并用橡木水桶 [2] 接水倒入蓝石槽", "completed": false},
		{"id": "q_capital_tour", "title": "巡行烬冠王城六大城区", "detail": "按 [M] 开启舆图浏览港湾、集市、公会台地与王城穹顶", "completed": false},
	]
	if _panels != null:
		_panels.configure_districts(_district_entries)
	update_compass(0.0, _player_pos_cache)
	update_minimap(_player_pos_cache, 0.0, _active_district_id, _minimap_blips)
	_refresh_quest_tracker_card(_quests_cache)
	_refresh_character_tag()
	_refresh_world_pill()


func _auto_bind_sibling_player() -> void:
	var p: Node = get_parent()
	if p == null:
		return
	var pnode: Node = p.get_node_or_null("Player")
	if pnode != null:
		bind_player_controller(pnode)


func _sync_from_bound_player() -> void:
	if _bound_player == null or not is_instance_valid(_bound_player):
		return
	var h_deg: float = _compass_heading_deg
	if _bound_player.has_method("get_heading_degrees"):
		h_deg = float(_bound_player.call("get_heading_degrees"))
	var p_pos: Vector3 = (_bound_player as Node3D).global_position if _bound_player is Node3D else _player_pos_cache
	if absf(h_deg - _compass_heading_deg) > 0.25 or p_pos.distance_squared_to(_player_pos_cache) > 0.16:
		update_compass(h_deg, p_pos)
		update_minimap(p_pos, h_deg, _active_district_id)


func _rebuild_compass_markers_from_districts() -> void:
	var out: Array[Dictionary] = []
	for d: Dictionary in _district_entries:
		var pos_v: Variant = d.get("pos", Vector3.ZERO)
		if not (pos_v is Vector3):
			continue
		var dpos: Vector3 = pos_v as Vector3
		var dx: float = dpos.x - _player_pos_cache.x
		var dz: float = dpos.z - _player_pos_cache.z
		var dist_m: float = Vector2(dx, dz).length()
		var bearing: float = fposmod(rad_to_deg(atan2(dx, -dz)), 360.0)
		var did: String = str(d.get("id", ""))
		var kind: String = "quest" if did == "hydro_mill" else ("portal" if did == "wilds_camp" else "district")
		out.append({
			"id": did,
			"label_zh": str(d.get("name", did)),
			"kind": kind,
			"bearing_deg": snapped(bearing, 0.1),
			"distance_m": snapped(dist_m, 0.1),
		})
	out.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return float(a.get("distance_m", 9999.0)) < float(b.get("distance_m", 9999.0))
	)
	_compass_markers = out


func _refresh_world_pill() -> void:
	if _world_pill_label != null:
		_world_pill_label.text = "%s | %s | %s" % [_clock_text, _weather_text, _biome_name_text]
		if _minimap_holder != null:
			_minimap_holder.reset_size()


func _refresh_character_tag() -> void:
	if _char_tag_label == null:
		return
	var cprof: Dictionary = _panels.get_character_profile() if _panels != null else {}
	var race_zh: String = str(cprof.get("race_name_zh", "晨星人类"))
	var cls_zh: String = str(cprof.get("main_class_zh", "剑咏者"))
	var lvl: int = int(cprof.get("level", 5))
	var prof_zh: String = str(cprof.get("sub_prof_zh", "锻造工匠"))
	var plvl: int = int(cprof.get("sub_prof_level", 2))
	var mode_tag: String = "回合" if _is_turn_based else "实时"
	_char_tag_label.text = "%s | %s Lv.%d | %s Lv.%d [%s]" % [race_zh, cls_zh, lvl, prof_zh, plvl, mode_tag]


func _sanitize_quest_text(raw: String) -> String:
	var txt: String = raw.replace(" \u00b7 ", "\u00b7")
	txt = txt.replace("水/火/冰术 [3/4/5]", "水术/火术 [3/4] 或精铁矿镐 [5]")
	txt = txt.replace("水/火/冰术[3/4/5]", "水术/火术 [3/4] 或精铁矿镐 [5]")
	return txt


func _sanitize_quest_list(quests: Array[Dictionary]) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for q: Dictionary in quests:
		var qd: Dictionary = q.duplicate(true)
		if qd.has("title"):
			qd["title"] = _sanitize_quest_text(str(qd["title"]))
		if qd.has("detail"):
			qd["detail"] = _sanitize_quest_text(str(qd["detail"]))
		out.append(qd)
	return out


func _refresh_quest_tracker_card(quests: Array[Dictionary]) -> void:
	if _quest_objectives_label == null:
		return
	var lines: PackedStringArray = PackedStringArray()
	var shown: int = 0
	for q: Dictionary in quests:
		if shown >= 3:
			break
		var done: bool = bool(q.get("completed", false))
		var mark: String = "[已完成]" if done else "[进行中]"
		var title: String = str(q.get("title", "委托"))
		var detail: String = str(q.get("detail", ""))
		if shown == 0 and not detail.is_empty():
			lines.append("%s %s\n%s" % [mark, title, detail])
		else:
			lines.append("%s %s" % [mark, title])
		shown += 1
	_quest_objectives_label.text = "\n".join(lines) if not lines.is_empty() else "[进行中] 自由探索灰帆港水磨坊"
	_update_quest_tracker_dynamic_height(_get_logical_viewport_size().y)


func _update_quest_tracker_dynamic_height(vp_h: float) -> void:
	if _quest_tracker_panel == null or _quest_scroll == null or _quest_objectives_label == null:
		return
	var max_scroll_h: float = clampf(vp_h * 0.27, 68.0, 210.0)
	var needed_h: float = _quest_objectives_label.get_combined_minimum_size().y
	# Account cleanly for wrapped line count even before first draw pass in headless mode.
	var est_chars_per_line: float = maxf(12.0, floorf((_quest_objectives_label.custom_minimum_size.x - 4.0) / 11.5))
	var line_count: int = 0
	for raw_ln: String in _quest_objectives_label.text.split("\n"):
		line_count += maxi(1, int(ceilf(float(maxi(1, raw_ln.length())) / est_chars_per_line)))
	var est_h: float = float(line_count) * 18.0 + 4.0
	var target_scroll_h: float = clampf(maxf(needed_h, est_h), 32.0, max_scroll_h)
	_quest_scroll.custom_minimum_size = Vector2(_quest_objectives_label.custom_minimum_size.x, target_scroll_h)
	_quest_tracker_panel.offset_bottom = _quest_tracker_panel.offset_top
	_quest_tracker_panel.reset_size()


func _get_combined_quests() -> Array[Dictionary]:
	var out: Array[Dictionary] = _quests_cache.duplicate(true)
	for pk: Variant in _custom_pack_quests.keys():
		var arr: Variant = _custom_pack_quests[pk]
		if arr is Array:
			for q_raw: Variant in (arr as Array):
				if q_raw is Dictionary:
					out.append((q_raw as Dictionary).duplicate(true))
	return out


func _refresh_hotbar_visuals() -> void:
	for i: int in range(_hotbar_panels.size()):
		var slot_num: int = i + 1
		var is_sel: bool = (slot_num == _active_slot)
		var bg: Color = CC_SEA if is_sel else CC_NIGHT
		var border: Color = CC_FLAME if is_sel else CC_HAIRLINE
		var style: StyleBoxFlat = _make_plate_style(bg, border, 4.0, 3.0, 3, 2 if is_sel else 1, 0)
		if is_sel:
			style.border_width_top = 2
			style.border_width_right = 2
			style.border_width_bottom = 2
		_hotbar_panels[i].add_theme_stylebox_override("panel", style)

		var def: Dictionary = HOTBAR_DEFS[i]
		var tag_str: String = str(def["short_zh"])
		if slot_num == 2 and _bucket_liters_hint > 0.01:
			tag_str = "%.1fL" % _bucket_liters_hint
		_hotbar_labels[i].text = tag_str
		_hotbar_labels[i].add_theme_color_override("font_color", CC_SALT if is_sel else CC_MIST)
		if i < _hotbar_num_labels.size():
			_hotbar_num_labels[i].add_theme_color_override("font_color", CC_OCHRE if is_sel else Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.78))
		if i < _hotbar_icons.size():
			_hotbar_icons[i].is_active = is_sel
			_hotbar_icons[i].fill_ratio = (_bucket_liters_hint / 28.0) if slot_num == 2 else 0.0
			_hotbar_icons[i].queue_redraw()


func _on_hotbar_slot_clicked(slot_num: int) -> void:
	set_active_hotbar_slot(slot_num)
	hotbar_slot_selected.emit(slot_num)
	if slot_num == 8:
		open_panel("map")


func _on_panels_visibility_changed(is_open: bool, panel_name: String) -> void:
	if _reticle_canvas != null:
		_reticle_canvas.visible = not is_open
	modal_visibility_changed.emit(is_open, panel_name)


func _on_panel_profession_changed(kind: String, prof_id: String) -> void:
	_refresh_character_tag()
	profession_selected.emit(kind, prof_id)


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
			btn.text = "%d. %s" % [i + 1, str(ch["label"])]
			btn.custom_minimum_size = Vector2(0.0, 32.0)
			_style_paper_choice_button(btn, i == 0)
			btn.pressed.connect(_on_dialogue_choice_pressed.bind(str(ch["id"])))
			_dialogue_choices_row.add_child(btn)


func _style_paper_choice_button(btn: Button, is_primary: bool) -> void:
	if _font_copy != null:
		btn.add_theme_font_override("font", _font_copy)
	btn.add_theme_font_size_override("font_size", 12)
	if is_primary:
		btn.add_theme_color_override("font_color", CC_SALT)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_SALT)
		btn.add_theme_stylebox_override("normal", _make_plate_style(CC_RUST, CC_RUST, 12.0, 5.0, 3, 1, 0))
		btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST_HOVER, CC_FLAME, 12.0, 5.0, 3, 1, 0))
		btn.add_theme_stylebox_override("pressed", _make_plate_style(CC_RUST, CC_OCHRE, 12.0, 5.0, 3, 1, 0))
	else:
		btn.add_theme_color_override("font_color", CC_INK)
		btn.add_theme_color_override("font_hover_color", CC_SALT)
		btn.add_theme_color_override("font_pressed_color", CC_SALT)
		btn.add_theme_stylebox_override("normal", _make_plate_style(CC_PAPER_FACING, CC_RULE, 12.0, 5.0, 3, 1, 0))
		btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST, CC_RUST, 12.0, 5.0, 3, 1, 0))
		btn.add_theme_stylebox_override("pressed", _make_plate_style(CC_RUST_HOVER, CC_FLAME, 12.0, 5.0, 3, 1, 0))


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


func _on_dialogue_choice_pressed(choice_id: String) -> void:
	var ctx: Dictionary = _dialogue_context.duplicate(true)
	dialogue_choice_selected.emit(choice_id, ctx)


func _project_world_to_screen(world_pos: Vector3, camera: Camera3D) -> Vector2:
	var vp_size: Vector2 = _get_logical_viewport_size()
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


func _cardinal_zh_for_deg(deg: float) -> String:
	var idx: int = int(floor(fposmod(deg + 22.5, 360.0) / 45.0)) % 8
	return str(CARDINAL_POINTS[idx]["zh"])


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


func _make_bar(fill_color: Color) -> ProgressBar:
	var bar := ProgressBar.new()
	bar.min_value = 0.0
	bar.max_value = 100.0
	bar.value = 100.0
	bar.show_percentage = false
	bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bar.custom_minimum_size = Vector2(0.0, 9.0)
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE

	var bg := StyleBoxFlat.new()
	bg.bg_color = CC_NIGHT
	bg.border_color = CC_HAIRLINE
	bg.border_width_left = 1
	bg.border_width_top = 1
	bg.border_width_right = 1
	bg.border_width_bottom = 1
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


func _make_plate_style(bg_color: Color, border_color: Color, pad_x: float = 10.0, pad_y: float = 7.0, radius: int = 4, border_left_w: int = 1, shadow_sz: int = 6) -> StyleBoxFlat:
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
		style.shadow_offset = Vector2(0.0, 3.0)
	style.content_margin_left = pad_x
	style.content_margin_right = pad_x
	style.content_margin_top = pad_y
	style.content_margin_bottom = pad_y
	return style

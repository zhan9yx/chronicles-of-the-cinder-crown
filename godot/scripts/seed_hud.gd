class_name SeedHud
extends CanvasLayer

## Freeport field HUD. Exploration leaves the center open for the world and the
## [E] prompt. Lock-on, turn order, dialogue and the log disclose their own detail.
## Item silhouettes use the cached micro-voxel atlas shared with the folios.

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
signal combat_mode_changed(in_combat: bool)
signal end_turn_requested()
signal character_customizer_confirmed(receipt: Dictionary)
signal character_customizer_closed(committed: bool)
signal field_book_action_requested(action: Dictionary)
signal world_atlas_waypoint_changed(place: Dictionary)
signal hud_mode_changed(mode: String)
signal party_roster_updated(roster: Array[Dictionary], meta: Dictionary)

const CHARACTER_CUSTOMIZER_SCENE_PATH: String = "res://scenes/character_customizer.tscn"
const FieldBookScript := preload("res://scripts/seed_field_book.gd")
const WorldMapScript := preload("res://scripts/seed_world_map.gd")
const EncounterPanelsScript := preload("res://scripts/seed_encounter_panels.gd")
const LifePanelsScript := preload("res://scripts/life_panels.gd")
const EventLog := preload("res://scripts/seed_event_log.gd")
const EventSources := preload("res://scripts/seed_event_sources.gd")
const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")
const ObjectiveCue := preload("res://scripts/player_ui/objective_cue.gd")
const TacticalStrip := preload("res://scripts/player_ui/tactical_action_strip.gd")
const MenuShell := preload("res://scripts/player_ui/player_menu_shell.gd")
const MODE_EXPLORATION: String = "Exploration"
const MODE_REAL_TIME_COMBAT: String = "RealTimeCombat"
const MODE_TACTICAL_TURNS: String = "TacticalTurns"
const MAX_ACTIVE_POPUPS: int = 24

# Freeport at Sundown color tokens routed through FreeportPlayerTheme
const CC_NIGHT: Color = PlayerTheme.NIGHT
const CC_SEA: Color = PlayerTheme.SEA
const CC_SHOAL: Color = PlayerTheme.SHOAL
const CC_HUD_PLATE: Color = PlayerTheme.HUD_PLATE
const CC_HAIRLINE: Color = PlayerTheme.HAIRLINE
const CC_PAPER: Color = PlayerTheme.PAPER
const CC_PAPER_FACING: Color = PlayerTheme.PAPER_FACING
const CC_INK: Color = PlayerTheme.INK
const CC_INK_MUTED: Color = PlayerTheme.INK_MUTED
const CC_RULE: Color = PlayerTheme.PAPER_RULE
const CC_RUST: Color = PlayerTheme.RUST
const CC_RUST_HOVER: Color = PlayerTheme.RUST_HOVER
const CC_FLAME: Color = PlayerTheme.FLAME
const CC_OCHRE: Color = PlayerTheme.OCHRE
const CC_SALT: Color = PlayerTheme.SALT
const CC_MIST: Color = PlayerTheme.MIST
const CC_VERDIGRIS: Color = PlayerTheme.VERDIGRIS
const CC_LIFT_SHADOW: Color = PlayerTheme.LIFT_SHADOW

const CC_HP_FILL: Color = PlayerTheme.HP_FILL
const CC_HP_BG: Color = PlayerTheme.HP_BG
const CC_STAMINA_FILL: Color = PlayerTheme.STAMINA_FILL
const CC_MANA_FILL: Color = PlayerTheme.MANA_FILL

# Dark field surfaces and aged-brass fittings unified with FreeportPlayerTheme.
const FIELD_PLATE: Color = PlayerTheme.OBSIDIAN_PLATE
const FIELD_SCRIM: Color = PlayerTheme.FIELD_SCRIM
const FIELD_INSET: Color = PlayerTheme.FIELD_INSET
const FIELD_BRONZE: Color = PlayerTheme.BRASS_BORDER
const FIELD_RULE: Color = PlayerTheme.BRASS_HAIRLINE
const FIELD_OUTLINE: Color = PlayerTheme.OBSIDIAN_DEEP
const BUFF_SHORT_NAMES: Dictionary = {
	"burning": "灼烧",
	"frozen": "冻结",
	"chilled": "受寒",
	"cold": "受寒",
	"frostbitten": "冻伤",
	"scalded": "烫伤",
	"wet": "潮湿",
	"soaked": "浸透",
	"oiled": "浸油",
	"warmed": "温暖",
	"overheated": "过热",
	"bleeding": "流血",
	"grievous_wound": "重伤",
	"shocked": "感电",
	"silenced": "沉默",
	"stunned": "眩晕",
	"poisoned": "中毒",
	"envenomed": "剧毒",
	"webbed": "蛛网",
	"well_fed": "饱腹",
	"refreshed": "神清",
	"hasted": "迅捷",
	"fortified": "坚壁",
	"blade_quenched": "水淬锋芒",
	"warm_hearth": "炉火暖意",
	"warm_meal": "热食",
	"warm_broth": "热汤",
	"frost_resist": "抗寒",
	"steamed": "蒸汽",
	"sailing_wind_buff": "顺风鼓帆",
}

const STATUS_BADGE_META: Dictionary = {
	"burning": {"category": "debuff", "glyph": "flame", "color": Color("#ff5b2e"), "vignette_priority": 100},
	"scalded": {"category": "debuff", "glyph": "flame", "color": Color("#ff7a4d"), "vignette_priority": 75},
	"overheated": {"category": "thermal", "glyph": "sun", "color": Color("#f59442"), "vignette_priority": 60},
	"frozen": {"category": "debuff", "glyph": "flake", "color": Color("#7be0ff"), "vignette_priority": 95},
	"frostbitten": {"category": "debuff", "glyph": "flake", "color": Color("#5bc2f0"), "vignette_priority": 80},
	"chilled": {"category": "thermal", "glyph": "flake", "color": Color("#7ccce8"), "vignette_priority": 40},
	"cold": {"category": "thermal", "glyph": "flake", "color": Color("#7ccce8"), "vignette_priority": 40},
	"wet": {"category": "thermal", "glyph": "drop", "color": Color("#4aa6e8"), "vignette_priority": 0},
	"soaked": {"category": "thermal", "glyph": "drop", "color": Color("#2d86d6"), "vignette_priority": 20},
	"oiled": {"category": "debuff", "glyph": "oil", "color": Color("#6d5940"), "vignette_priority": 0},
	"warmed": {"category": "buff", "glyph": "sun", "color": Color("#ffb668"), "vignette_priority": 0},
	"warm_hearth": {"category": "buff", "glyph": "sun", "color": Color("#f8943c"), "vignette_priority": 0},
	"bleeding": {"category": "debuff", "glyph": "bleed", "color": Color("#d93232"), "vignette_priority": 90},
	"grievous_wound": {"category": "debuff", "glyph": "wound", "color": Color("#b51f33"), "vignette_priority": 92},
	"shocked": {"category": "debuff", "glyph": "bolt", "color": Color("#76b8ff"), "vignette_priority": 88},
	"silenced": {"category": "debuff", "glyph": "mute", "color": Color("#9f73e8"), "vignette_priority": 82},
	"stunned": {"category": "debuff", "glyph": "stun", "color": Color("#f2c557"), "vignette_priority": 86},
	"poisoned": {"category": "debuff", "glyph": "venom", "color": Color("#5bc257"), "vignette_priority": 72},
	"envenomed": {"category": "debuff", "glyph": "venom", "color": Color("#38a84b"), "vignette_priority": 78},
	"webbed": {"category": "debuff", "glyph": "web", "color": Color("#c8d1d4"), "vignette_priority": 35},
	"well_fed": {"category": "buff", "glyph": "meal", "color": Color("#77d46c"), "vignette_priority": 0},
	"warm_meal": {"category": "buff", "glyph": "meal", "color": Color("#77d46c"), "vignette_priority": 0},
	"warm_broth": {"category": "buff", "glyph": "meal", "color": Color("#8ce07c"), "vignette_priority": 0},
	"refreshed": {"category": "buff", "glyph": "drop", "color": Color("#6ce0ca"), "vignette_priority": 0},
	"hasted": {"category": "buff", "glyph": "speed", "color": Color("#62d4eb"), "vignette_priority": 0},
	"fortified": {"category": "buff", "glyph": "shield", "color": Color("#d6b269"), "vignette_priority": 0},
	"frost_resist": {"category": "buff", "glyph": "shield", "color": Color("#8de1cf"), "vignette_priority": 0},
	"blade_quenched": {"category": "buff", "glyph": "blade", "color": Color("#f5c74c"), "vignette_priority": 0},
	"steamed": {"category": "thermal", "glyph": "drop", "color": Color("#b4dce6"), "vignette_priority": 0},
	"sailing_wind_buff": {"category": "buff", "glyph": "speed", "color": Color("#52dbc2"), "vignette_priority": 0},
}

const HOTBAR_DEFS: Array[Dictionary] = [
	{"slot": 1, "id": "sword", "short_zh": "长剑", "name": "晨曦长剑", "tag": "斩击/格挡", "pip": "ready"},
	{"slot": 2, "id": "bucket", "short_zh": "木桶", "name": "橡木水桶", "tag": "0.0L", "pip": "water"},
	{"slot": 3, "id": "water_staff", "short_zh": "水术", "name": "涌泉水术", "tag": "水压/灭火", "pip": "ready"},
	{"slot": 4, "id": "fire_staff", "short_zh": "火术", "name": "烬焰火术", "tag": "点燃/蒸发", "pip": "amber"},
	{"slot": 5, "id": "pickaxe", "short_zh": "矿镐", "name": "精铁矿镐", "tag": "采矿/破石", "pip": "ready"},
	{"slot": 6, "id": "ration", "short_zh": "干粮", "name": "热麦饼", "tag": "生命+35", "pip": "ready"},
	{"slot": 7, "id": "lantern", "short_zh": "提灯", "name": "烬火提灯", "tag": "照明/驱寒", "pip": "amber"},
	{"slot": 8, "id": "map", "short_zh": "舆图", "name": "王城舆图", "tag": "大地图", "pip": "none"},
	{"slot": 9, "id": "bow", "short_zh": "长弓", "name": "灰帆长弓", "tag": "远程齐射", "pip": "ready"},
]

const PARTY_DEFAULT_ROSTER: Array[Dictionary] = [
	{"id": "leader_thorin", "name_zh": "索林", "full_name": "索林·铜砧", "lv": 8, "hp": 62.0, "max_hp": 74.0, "mp": 0.85, "portrait": "hero_dwarf_ranger", "init_roll": 12},
	{"id": "ally_erin", "name_zh": "艾琳", "full_name": "艾琳·银叶", "lv": 6, "hp": 58.0, "max_hp": 62.0, "mp": 0.90, "portrait": "hero_woodelf_druid", "init_roll": 12},
	{"id": "ally_kael", "name_zh": "凯尔", "full_name": "凯尔·悬渡", "lv": 5, "hp": 49.0, "max_hp": 54.0, "mp": 0.78, "portrait": "hero_human_mercenary", "init_roll": 12},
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


class TopRightGlyphCanvas extends Control:
	## Crisp monochrome geometric line icon for the 5 top-right 38x38 icon-only buttons.
	var kind: String = "bag"
	var tint: Color = CC_SALT

	func _draw() -> void:
		var c: Vector2 = size * 0.5
		var r: float = minf(size.x, size.y) * 0.34
		match kind:
			"bag":
				draw_rect(Rect2(c + Vector2(-r * 0.82, -r * 0.38), Vector2(r * 1.64, r * 1.24)), tint, false, 1.5)
				draw_arc(c + Vector2(0.0, -r * 0.38), r * 0.42, PI, TAU, 14, tint, 1.4, true)
				draw_line(c + Vector2(-r * 0.82, r * 0.10), c + Vector2(r * 0.82, r * 0.10), tint, 1.2)
			"wardrobe":
				var coat := PackedVector2Array([
					c + Vector2(-r * 0.35, -r * 0.78),
					c + Vector2(-r * 0.90, -r * 0.32),
					c + Vector2(-r * 0.58, 0.0),
					c + Vector2(-r * 0.58, r * 0.82),
					c + Vector2(r * 0.58, r * 0.82),
					c + Vector2(r * 0.58, 0.0),
					c + Vector2(r * 0.90, -r * 0.32),
					c + Vector2(r * 0.35, -r * 0.78),
					c + Vector2(0.0, -r * 0.42),
					c + Vector2(-r * 0.35, -r * 0.78),
				])
				draw_polyline(coat, tint, 1.4, true)
			"lute":
				draw_arc(c + Vector2(0.0, -r * 0.18), r * 0.62, 0.0, PI, 16, tint, 1.5, true)
				draw_line(c + Vector2(-r * 0.62, -r * 0.18), c + Vector2(-r * 0.62, -r * 0.65), tint, 1.4)
				draw_line(c + Vector2(r * 0.62, -r * 0.18), c + Vector2(r * 0.62, -r * 0.65), tint, 1.4)
				draw_line(c + Vector2(-r * 0.62, -r * 0.65), c + Vector2(r * 0.62, -r * 0.65), tint, 1.4)
				draw_line(c + Vector2(0.0, r * 0.44), c + Vector2(0.0, r * 0.82), tint, 1.5)
				draw_line(c + Vector2(-r * 0.46, r * 0.82), c + Vector2(r * 0.46, r * 0.82), tint, 1.5)
			"journal":
				draw_rect(Rect2(c + Vector2(-r * 0.68, -r * 0.82), Vector2(r * 1.36, r * 1.64)), tint, false, 1.4)
				draw_line(c + Vector2(-r * 0.22, -r * 0.82), c + Vector2(-r * 0.22, r * 0.82), tint, 1.2)
				draw_line(c + Vector2(r * 0.04, -r * 0.28), c + Vector2(r * 0.44, -r * 0.28), tint, 1.1)
				draw_line(c + Vector2(r * 0.04, r * 0.16), c + Vector2(r * 0.44, r * 0.16), tint, 1.1)
			"codex":
				draw_arc(c + Vector2(-r * 0.42, 0.0), r * 0.42, 0.0, TAU, 16, tint, 1.4, true)
				draw_line(c + Vector2(0.0, 0.0), c + Vector2(r * 0.90, 0.0), tint, 1.5)
				draw_line(c + Vector2(r * 0.56, 0.0), c + Vector2(r * 0.56, r * 0.36), tint, 1.4)
				draw_line(c + Vector2(r * 0.84, 0.0), c + Vector2(r * 0.84, r * 0.36), tint, 1.4)


class BrassCompassDial extends Control:
	## Circular brass compass dial (N/E/S/W + rotating vermilion/ochre needle, matching 03_hud_explore.png).
	var heading_deg: float = 18.0

	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 24.0 or sz.y < 24.0:
			return
		var c: Vector2 = sz * 0.5
		var rad: float = minf(sz.x, sz.y) * 0.46
		draw_circle(c, rad, FIELD_PLATE)
		draw_arc(c, rad, 0.0, TAU, 36, FIELD_BRONZE, 1.2, true)
		draw_arc(c, rad * 0.78, 0.0, TAU, 28, Color(CC_OCHRE.r, CC_OCHRE.g, CC_OCHRE.b, 0.28), 1.0, true)

		# Cardinal ticks (N/E/S/W)
		for dir_i: int in range(4):
			var ang: float = float(dir_i) * PI * 0.5 - PI * 0.5
			var d := Vector2(cos(ang), sin(ang))
			var col: Color = CC_FLAME if dir_i == 0 else CC_OCHRE
			draw_line(c + d * (rad * 0.68), c + d * (rad * 0.96), col, 1.8 if dir_i == 0 else 1.2, true)

		# Rotating compass needle
		var rad_h: float = deg_to_rad(heading_deg)
		var north_v := Vector2(sin(rad_h), -cos(rad_h))
		var side_v := Vector2(cos(rad_h), sin(rad_h))
		var tip_n := PackedVector2Array([
			c + north_v * (rad * 0.58),
			c + side_v * 3.2,
			c - side_v * 3.2,
		])
		var tip_s := PackedVector2Array([
			c - north_v * (rad * 0.50),
			c + side_v * 2.8,
			c - side_v * 2.8,
		])
		draw_colored_polygon(tip_n, CC_FLAME)
		draw_colored_polygon(tip_s, CC_MIST)
		draw_circle(c, 2.4, CC_OCHRE)


class StatusBadgeChip extends Control:
	## Compact 20x20 status medallion with color-coded countdown arc & procedural geometric glyph.
	var status_id: String = ""
	var glyph_kind: String = "sun"
	var category: String = "buff"
	var accent_color: Color = CC_VERDIGRIS
	var remaining_s: float = -1.0
	var max_duration_s: float = 10.0
	var stacks: int = 1

	func _draw() -> void:
		var sz: Vector2 = size
		var c: Vector2 = sz * 0.5
		var rad: float = minf(sz.x, sz.y) * 0.45
		if rad < 4.0:
			return
		var bg_col: Color = Color(0.11, 0.08, 0.09, 0.90) if category == "debuff" else Color(0.07, 0.12, 0.14, 0.90)
		var ring_bg: Color = Color(accent_color.r, accent_color.g, accent_color.b, 0.24)
		draw_circle(c, rad, bg_col)
		draw_arc(c, rad - 0.6, 0.0, TAU, 24, ring_bg, 1.4, true)
		var frac: float = 1.0
		if remaining_s >= 0.0 and max_duration_s > 0.01:
			frac = clampf(remaining_s / max_duration_s, 0.04, 1.0)
		draw_arc(c, rad - 0.6, -PI * 0.5, -PI * 0.5 + TAU * frac, 24, accent_color, 1.8, true)

		var r: float = rad * 0.52
		var ink: Color = accent_color.lightened(0.28)
		match glyph_kind:
			"flame":
				var pts := PackedVector2Array([
					c + Vector2(0.0, -r * 1.05),
					c + Vector2(r * 0.72, r * 0.22),
					c + Vector2(0.0, r * 0.95),
					c + Vector2(-r * 0.72, r * 0.22),
				])
				draw_colored_polygon(pts, ink)
			"flake":
				draw_line(c + Vector2(0.0, -r), c + Vector2(0.0, r), ink, 1.3, true)
				draw_line(c + Vector2(-r * 0.86, -r * 0.5), c + Vector2(r * 0.86, r * 0.5), ink, 1.2, true)
				draw_line(c + Vector2(-r * 0.86, r * 0.5), c + Vector2(r * 0.86, -r * 0.5), ink, 1.2, true)
			"drop":
				var dpts := PackedVector2Array([
					c + Vector2(0.0, -r),
					c + Vector2(r * 0.68, r * 0.25),
					c + Vector2(0.0, r * 0.92),
					c + Vector2(-r * 0.68, r * 0.25),
				])
				draw_colored_polygon(dpts, ink)
			"oil":
				draw_circle(c + Vector2(0.0, r * 0.12), r * 0.66, ink)
				draw_circle(c + Vector2(-r * 0.22, -r * 0.12), r * 0.20, Color(0.95, 0.90, 0.78, 0.75))
			"bleed":
				draw_circle(c + Vector2(-r * 0.28, r * 0.28), r * 0.42, ink)
				draw_circle(c + Vector2(r * 0.34, -r * 0.22), r * 0.30, ink)
			"wound":
				draw_line(c + Vector2(-r * 0.75, -r * 0.75), c + Vector2(r * 0.75, r * 0.75), ink, 1.7, true)
				draw_line(c + Vector2(r * 0.75, -r * 0.75), c + Vector2(-r * 0.75, r * 0.75), ink, 1.7, true)
			"bolt":
				var zpts := PackedVector2Array([
					c + Vector2(r * 0.20, -r),
					c + Vector2(-r * 0.52, r * 0.05),
					c + Vector2(r * 0.08, r * 0.05),
					c + Vector2(-r * 0.24, r),
				])
				draw_polyline(zpts, ink, 1.6, true)
			"mute":
				draw_arc(c, r * 0.72, 0.0, TAU, 16, ink, 1.4, true)
				draw_line(c + Vector2(-r * 0.58, r * 0.58), c + Vector2(r * 0.58, -r * 0.58), ink, 1.5, true)
			"stun":
				draw_arc(c, r * 0.68, 0.2, PI * 1.65, 16, ink, 1.4, true)
				draw_circle(c + Vector2(r * 0.62, -r * 0.36), 1.5, CC_SALT)
			"venom":
				draw_circle(c + Vector2(-r * 0.34, -r * 0.16), r * 0.34, ink)
				draw_circle(c + Vector2(r * 0.34, -r * 0.16), r * 0.34, ink)
				draw_circle(c + Vector2(0.0, r * 0.38), r * 0.36, ink)
			"web":
				draw_arc(c, r * 0.78, 0.0, TAU, 8, ink, 1.1, true)
				draw_line(c + Vector2(-r * 0.78, 0.0), c + Vector2(r * 0.78, 0.0), ink, 1.0, true)
				draw_line(c + Vector2(0.0, -r * 0.78), c + Vector2(0.0, r * 0.78), ink, 1.0, true)
			"shield":
				var spts := PackedVector2Array([
					c + Vector2(-r * 0.68, -r * 0.68),
					c + Vector2(r * 0.68, -r * 0.68),
					c + Vector2(r * 0.56, r * 0.20),
					c + Vector2(0.0, r * 0.90),
					c + Vector2(-r * 0.56, r * 0.20),
					c + Vector2(-r * 0.68, -r * 0.68),
				])
				draw_polyline(spts, ink, 1.4, true)
			"speed":
				var fpts := PackedVector2Array([
					c + Vector2(-r * 0.72, -r * 0.55),
					c + Vector2(r * 0.12, 0.0),
					c + Vector2(-r * 0.72, r * 0.55),
				])
				var fpts2 := PackedVector2Array([
					c + Vector2(-r * 0.05, -r * 0.55),
					c + Vector2(r * 0.78, 0.0),
					c + Vector2(-r * 0.05, r * 0.55),
				])
				draw_polyline(fpts, ink, 1.4, true)
				draw_polyline(fpts2, ink, 1.4, true)
			"meal":
				draw_arc(c + Vector2(0.0, r * 0.10), r * 0.74, 0.0, PI, 14, ink, 1.6, true)
				draw_line(c + Vector2(-r * 0.76, r * 0.10), c + Vector2(r * 0.76, r * 0.10), ink, 1.4, true)
				draw_line(c + Vector2(-r * 0.24, -r * 0.20), c + Vector2(-r * 0.16, -r * 0.72), ink, 1.1, true)
				draw_line(c + Vector2(r * 0.24, -r * 0.20), c + Vector2(r * 0.32, -r * 0.72), ink, 1.1, true)
			"blade":
				draw_line(c + Vector2(-r * 0.65, r * 0.65), c + Vector2(r * 0.72, -r * 0.72), ink, 1.7, true)
				draw_line(c + Vector2(-r * 0.48, r * 0.08), c + Vector2(-r * 0.08, r * 0.48), ink, 1.4, true)
			_:
				draw_circle(c, r * 0.46, ink)
				draw_arc(c, r * 0.82, 0.0, TAU, 12, Color(ink.r, ink.g, ink.b, 0.62), 1.1, true)

		if stacks > 1:
			var pips: int = mini(stacks, 4)
			for p_i: int in range(pips):
				var px: float = sz.x - 3.5 - float(p_i) * 3.4
				draw_circle(Vector2(px, sz.y - 3.2), 1.45, CC_SALT)


class StatusEdgeVignette extends Control:
	## Pure _draw() diegetic screen-edge tint for thermal/shock/bleed/silence/poison states (0 blur shaders).
	var active_status: String = ""
	var tint_color: Color = Color(0.0, 0.0, 0.0, 0.0)
	var intensity_01: float = 0.0
	var pulse_phase: float = 0.0

	func _draw() -> void:
		if intensity_01 <= 0.005 or size.x < 32.0 or size.y < 32.0:
			return
		var pulse_mod: float = 0.84 + 0.16 * sin(pulse_phase)
		var base_alpha: float = clampf(intensity_01 * 0.34 * pulse_mod, 0.0, 0.42)
		var edge_w: float = clampf(minf(size.x, size.y) * 0.095, 22.0, 76.0)
		var bands: int = 5
		for bi: int in range(bands):
			var t0: float = float(bi) / float(bands)
			var t1: float = float(bi + 1) / float(bands)
			var falloff: float = (1.0 - t0) * (1.0 - t0)
			var band_col := Color(tint_color.r, tint_color.g, tint_color.b, base_alpha * falloff)
			var d0: float = edge_w * t0
			var d1: float = edge_w * t1
			var thick: float = maxf(1.0, d1 - d0)
			# Top & bottom strips
			draw_rect(Rect2(d0, d0, maxf(0.0, size.x - d0 * 2.0), thick), band_col, true)
			draw_rect(Rect2(d0, size.y - d1, maxf(0.0, size.x - d0 * 2.0), thick), band_col, true)
			# Left & right strips
			draw_rect(Rect2(d0, d1, thick, maxf(0.0, size.y - d1 * 2.0)), band_col, true)
			draw_rect(Rect2(size.x - d1, d1, thick, maxf(0.0, size.y - d1 * 2.0)), band_col, true)


class MinimapCanvas extends Control:
	## TRUE CIRCULAR parchment-terrain minimap with warm ochre rim & 北/东/南/西 cardinal ticks
	## (matching astra_ui_showcase/03_hud_explore.png top-right!).
	var heading_deg: float = 0.0
	var district_id: String = "hydro_mill"
	var blips: Array[Dictionary] = []
	var waypoint_offset: Variant = null

	func _draw() -> void:
		var sz: Vector2 = size
		if sz.x < 32.0 or sz.y < 32.0:
			return
		var center: Vector2 = sz * 0.5
		var outer_r: float = minf(sz.x, sz.y) * 0.44
		var map_r: float = outer_r - 5.0

		# The painted map is set into a dark housing with a narrow bronze bezel.
		draw_circle(center + Vector2(0.0, 1.0), outer_r + 2.0, FIELD_OUTLINE)
		draw_circle(center, outer_r, FIELD_PLATE)
		draw_circle(center, map_r, Color("#a5a176"))
		draw_circle(center + Vector2(-map_r * 0.16, -map_r * 0.14), map_r * 0.62, Color("#bfb488", 0.72))
		draw_circle(center + Vector2(map_r * 0.22, map_r * 0.20), map_r * 0.46, Color("#7d895d", 0.55))

		# Stylized topographic elevation contour arcs inside the circular map
		draw_arc(center + Vector2(-map_r * 0.18, -map_r * 0.22), map_r * 0.45, 0.2, 2.8, 22, Color("#5d6243", 0.42), 1.2, true)
		draw_arc(center + Vector2(map_r * 0.24, map_r * 0.18), map_r * 0.36, 2.6, 5.4, 22, Color("#5d6243", 0.42), 1.2, true)

		# Harbor canal / river in slate cerulean + cobbled road in warm ochre-sand
		var canal_pts := PackedVector2Array([
			center + Vector2(-map_r * 0.64, -map_r * 0.32),
			center + Vector2(-map_r * 0.14, -map_r * 0.08),
			center + Vector2(map_r * 0.36, map_r * 0.52),
		])
		draw_polyline(canal_pts, Color("#497e8c", 0.85), 4.0, true)
		var road_pts := PackedVector2Array([
			center + Vector2(-map_r * 0.58, map_r * 0.28),
			center + Vector2(0.0, map_r * 0.02),
			center + Vector2(map_r * 0.60, -map_r * 0.26),
		])
		draw_polyline(road_pts, Color("#e8dab5", 0.78), 3.0, true)

		# Nearby NPC / creature / portal / hydro-mill blips
		var radar_range_m: float = 55.0
		for b: Dictionary in blips:
			var rx: float = float(b.get("rel_x", 0.0)) / radar_range_m
			var rz: float = float(b.get("rel_z", 0.0)) / radar_range_m
			var off := Vector2(rx, rz)
			if off.length() > 0.76:
				off = off.normalized() * 0.76
			var bpos: Vector2 = center + off * map_r
			var kind: String = str(b.get("kind", "npc"))
			if kind == "portal":
				var dpts := PackedVector2Array([
					bpos + Vector2(0.0, -4.0),
					bpos + Vector2(4.0, 0.0),
					bpos + Vector2(0.0, 4.0),
					bpos + Vector2(-4.0, 0.0),
				])
				draw_colored_polygon(dpts, CC_VERDIGRIS)
			elif kind == "hydro_mill":
				draw_circle(bpos, 3.8, CC_MANA_FILL)
			elif kind == "hostile":
				draw_circle(bpos, 3.5, CC_RUST)
			else:
				draw_circle(bpos, 3.4, CC_NIGHT)
				draw_circle(bpos, 2.2, CC_OCHRE)
		if waypoint_offset is Vector2:
			var offset: Vector2 = (waypoint_offset as Vector2) / radar_range_m
			var waypoint_pos: Vector2 = center + offset.limit_length(0.81) * map_r
			draw_colored_polygon(PackedVector2Array([
				waypoint_pos + Vector2.UP * 6.0, waypoint_pos + Vector2.RIGHT * 5.0,
				waypoint_pos + Vector2.DOWN * 6.0, waypoint_pos + Vector2.LEFT * 5.0,
			]), FIELD_OUTLINE)
			draw_colored_polygon(PackedVector2Array([
				waypoint_pos + Vector2.UP * 4.0, waypoint_pos + Vector2.RIGHT * 3.0,
				waypoint_pos + Vector2.DOWN * 4.0, waypoint_pos + Vector2.LEFT * 3.0,
			]), CC_OCHRE)

		# Player directional chevron at center
		var ang: float = deg_to_rad(heading_deg)
		var fwd := Vector2(sin(ang), -cos(ang))
		var rgt := Vector2(cos(ang), sin(ang))
		var arrow := PackedVector2Array([
			center + fwd * 8.0,
			center - fwd * 4.5 + rgt * 5.0,
			center - fwd * 2.0,
			center - fwd * 4.5 - rgt * 5.0,
		])
		draw_colored_polygon(arrow, CC_NIGHT)
		var arrow_in := PackedVector2Array([
			center + fwd * 6.2,
			center - fwd * 3.5 + rgt * 3.6,
			center - fwd * 1.4,
			center - fwd * 3.5 - rgt * 3.6,
		])
		draw_colored_polygon(arrow_in, CC_SALT)

		# Inner shadow ring + signature warm ochre circular bezel rim + 4 cardinal badges
		draw_arc(center, map_r, 0.0, TAU, 56, Color("#24332a", 0.75), 2.5, true)
		draw_arc(center, outer_r, 0.0, TAU, 64, FIELD_BRONZE, 1.3, true)
		for dir: Vector2 in [Vector2(0, -1), Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0)]:
			var bp: Vector2 = center + dir * outer_r
			draw_circle(bp, 7.5, CC_NIGHT)
			draw_arc(bp, 7.5, 0.0, TAU, 16, CC_OCHRE, 1.1, true)


class FirstPersonReticleCanvas extends Control:
	var reticle_mode: String = "default"

	func _draw() -> void:
		var c: Vector2 = size * 0.5
		if reticle_mode == "combat_lock":
			for corner: Vector2 in [Vector2(-1, -1), Vector2(1, -1), Vector2(-1, 1), Vector2(1, 1)]:
				var bracket := PackedVector2Array([
					c + corner * Vector2(12.0, 6.0),
					c + corner * Vector2(12.0, 12.0),
					c + corner * Vector2(6.0, 12.0),
				])
				draw_polyline(bracket, FIELD_OUTLINE, 4.0, true)
				draw_polyline(bracket, CC_OCHRE, 1.7, true)
		elif reticle_mode == "interact":
			var pts := PackedVector2Array([
				c + Vector2(0.0, -8.0), c + Vector2(8.0, 0.0),
				c + Vector2(0.0, 8.0), c + Vector2(-8.0, 0.0),
				c + Vector2(0.0, -8.0),
			])
			draw_polyline(pts, FIELD_OUTLINE, 3.5, true)
			draw_polyline(pts, CC_OCHRE, 1.5, true)
		else:
			for dir: Vector2 in [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)]:
				draw_line(c + dir * 4.0, c + dir * 7.0, FIELD_OUTLINE, 3.0, true)
				draw_line(c + dir * 4.0, c + dir * 7.0, CC_SALT, 1.0, true)
		draw_circle(c, 2.6, FIELD_OUTLINE)
		draw_circle(c, 1.5, CC_SALT)


var _root: Control = null
var _popup_layer: Control = null
var _panels: SeedGamePanels = null
var _field_book: FieldBookScript
var _world_map: WorldMapScript
var _encounter_panels: EncounterPanelsScript
var _field_book_profile: Dictionary = {}
var _atlas_waypoint_position: Variant = null
var _character_customizer: CharacterCustomizer = null
var _customizer_open: bool = false
var _bound_player: Node = null
var _font_display: SystemFont = null
var _font_copy: SystemFont = null
var _ui_scale_hint: float = 1.0
var _viewport_override: Vector2 = Vector2.ZERO
var _layout_viewport: Vector2 = Vector2.ZERO
var _world_hud_visible: bool = true
var _debug_telemetry_visible: bool = false
var _quest_popover_visible: bool = false

# 1. Top-Left: Vertical Party Portrait Rail + F阶 Chip + Season/Weather Capsule
var _party_rail: VBoxContainer = null
var _party_cards: Array[PanelContainer] = []
var _party_hp_bars: Array[ProgressBar] = []
var _party_portraits: Array[TextureRect] = []
var _rank_chip: PanelContainer = null
var _rank_label: Label = null
var _season_capsule: PanelContainer = null
var _season_label: Label = null

# Optional collapsible quest popover (hidden by default in exploration!)
var _quest_tracker_panel: PanelContainer = null
var _quest_scroll: ScrollContainer = null
var _quest_chapter_label: Label = null
var _quest_objectives_label: Label = null
var _objective_cue: ObjectiveCue = null
var _quests_cache: Array[Dictionary] = []
var _journal_input_quests: Array[Dictionary] = []
var _journal_explain_lines: Array[String] = []
var _journal_initialized: bool = false
var _custom_pack_quests: Dictionary = {}

# 2. Top-Center: Initiative Turn Ribbon (COMBAT ONLY! Hidden in Exploration!)
var _init_ribbon_panel: HBoxContainer = null
var _init_round_label: Label = null
var _compass_heading_deg: float = 18.0
var _compass_markers: Array[Dictionary] = []
var _compass_uses_custom_markers: bool = false

# 3. Top-Right: 5 Square Icon Buttons + Brass Compass Dial + 共享核心 + Circular Minimap + Coords + [F3] Debug Pill
var _top_right_stack: VBoxContainer = null
var _icon_bar_row: HBoxContainer = null
var _quick_icon_buttons: Array[Button] = []
var _brass_compass: BrassCompassDial = null
var _realm_pill: PanelContainer = null
var _realm_pill_label: Label = null
var _minimap_holder: VBoxContainer = null
var _minimap_card: Control = null
var _minimap_canvas: MinimapCanvas = null
var _minimap_coords_label: Label = null
var _debug_perf_panel: PanelContainer = null
var _perf_pill_label: Label = null
var _minimap_blips: Array[Dictionary] = []

# 4. Bottom-Left: Minimal Translucent Location Pin Chip (NO 3-bar vitals card!)
var _location_pin_panel: PanelContainer = null
var _location_pin_label: Label = null

# 5. Bottom-Center: Unified Dark Dock (Portrait + HP/MP + 9 AtlasTexture Slots + 骑乘/+/回合 + Combat End Turn)
var _hotbar_holder: VBoxContainer = null
var _interact_panel: PanelContainer = null
var _interact_keycap_label: Label = null
var _interact_label: Label = null
var _interact_raw_text: String = ""
var _dock_cue_row: HBoxContainer = null
var _bucket_liters_bar: ProgressBar = null
var _bucket_meter: PanelContainer = null
var _bucket_label: Label = null
var _vessel_thermal_chip: PanelContainer = null
var _vessel_thermal_icon: StatusBadgeChip = null
var _vessel_thermal_label: Label = null
var _vessel_thermal_state: Dictionary = {}
var _hotbar_dock: PanelContainer = null
var _dock_hbox: HBoxContainer = null
var _dock_portrait_frame: PanelContainer = null
var _dock_vitals: VBoxContainer = null
var _leader_portrait_rect: TextureRect = null
var _leader_combat_header: Label = null
var _status_strip_wrap: Control = null
var _status_badge_strip: HBoxContainer = null
var _status_badge_chips: Array[StatusBadgeChip] = []
var _status_vignette: StatusEdgeVignette = null
var _buff_summary_label: Label = null
var _hp_bar: ProgressBar = null
var _hp_label: Label = null
var _stamina_bar: ProgressBar = null
var _mana_bar: ProgressBar = null
var _hotbar_row: HBoxContainer = null
var _hotbar_buttons: Array[Button] = []
var _hotbar_panels: Array[PanelContainer] = []
var _hotbar_icons: Array[TextureRect] = []
var _hotbar_num_labels: Array[Label] = []
var _hotbar_pips: Array[ColorRect] = []
var _slot_idle_style: StyleBoxFlat = null
var _slot_active_style: StyleBoxFlat = null
var _explore_right_wing: HBoxContainer = null
var _explore_action_buttons: Array[Button] = []
var _combat_end_turn_btn: Button = null
var _tactical_strip: TacticalStrip = null
var _available_hotbar_slots: int = HOTBAR_DEFS.size()
var _can_end_turn: bool = true
var _active_slot: int = 1
var _presented_slot: int = 0
var _bucket_liters_hint: float = 0.0

# 6. Bottom-right event log. Keep the existing dice_log island ID for hosts.
var _event_log := EventLog.new()
var _event_sources := EventSources.new()
var _restore_world_capture := false

# 7. Center Reticle + Lock-On + Toast + Popups
var _reticle_canvas: FirstPersonReticleCanvas = null
var _reticle_mode: String = "default"
var _lock_panel: PanelContainer = null
var _lock_name_label: Label = null
var _lock_status_label: Label = null
var _lock_hp_bar: ProgressBar = null
var _lock_reticle: PanelContainer = null
var _lock_reticle_visible: bool = false
var _lock_marker_visible: bool = false
var _toast_panel: PanelContainer = null
var _toast_label: Label = null
var _toast_timer: float = 0.0
var _active_popups: Array[Dictionary] = []
var _recent_popup_records: Array[Dictionary] = []

# 8. Dark Deep-Teal Over-the-Shoulder NPC Dialogue Bar (dialogue.css parity)
var _dialogue_panel: PanelContainer = null
var _dialogue_portrait_rect: TextureRect = null
var _dialogue_speaker_label: Label = null
var _dialogue_speaker_col: VBoxContainer = null
var _dialogue_demeanor_label: Label = null
var _dialogue_meta_label: Label = null
var _dialogue_close_btn: Button = null
var _dialogue_scroll: ScrollContainer = null
var _dialogue_line_label: Label = null
var _dialogue_choices_row: HFlowContainer = null
var _dialogue_choices_scroll: ScrollContainer = null
var _dialogue_open: bool = false
var _dialogue_context: Dictionary = {}
var _dialogue_choices: Array[Dictionary] = []

# Live HUD Snapshot State Cache (100% API compatibility with all callers)
var _district_entries: Array[Dictionary] = []
var _race_entries: Array[Dictionary] = []
var _active_race_id: String = "race_morningstar_human"
var _character_race_locked: bool = false
var _active_district_id: String = "hydro_mill"
var _district_name_text: String = "水磨坊"
var _clock_text: String = "初春"
var _weather_text: String = "天气晴朗"
var _biome_name_text: String = "水磨坊峡谷"
var _temperature_c: float = 18.0
var _env_status_text_cache: String = "水磨坊峡谷  18.0 °C  天气晴朗"
var _char_tag_text_cache: String = "晨星人类  剑咏者 Lv.8  锻造工匠 Lv.2"
var _is_turn_based: bool = false
var _real_time_combat: bool = false
var _hud_mode: String = MODE_EXPLORATION
## -1 standalone (legacy F3 behavior), 0 player mode, 1 developer mode.
var _developer_mode: int = -1
var _combat_round: int = 2
var _fps_value: int = 60
var _frame_time_ms: float = 16.67
var _active_style_code: String = "B"
var _active_style_name: String = "Aldermere Slate"
var _quality_tier_text: String = "High"
var _clean_hud_hidden: bool = false
var _runtime_text_cache: String = ""
var _hydro_text_cache: String = ""
var _hp_val: float = 62.0
var _max_hp_val: float = 74.0
var _stamina_val: float = 86.0
var _max_stamina_val: float = 100.0
var _mana_val: float = 78.0
var _max_mana_val: float = 100.0
var _active_buffs_cache: Array[Dictionary] = []
var _active_buff_ids: Array[String] = []
var _chapter_title_text: String = "第一章 烬冠水脉"
var _player_pos_cache: Vector3 = Vector3(124.0, 34.0, 713.0)
var _lock_target_state: Dictionary = {"active": false, "target_name": "", "hp": 0.0, "max_hp": 100.0, "element_status": ""}
var _party_roster: Array[Dictionary] = []
var _party_meta: Dictionary = {
	"formation": "vanguard",
	"tactic_order": "follow",
	"party_size": 3,
	"synced_from_runtime": false,
}
var _life_panels: LifePanels = null
var _life_panels_open: bool = false
var _life_receipt_seq: int = 0


func _ready() -> void:
	layer = 5
	_party_roster = PARTY_DEFAULT_ROSTER.duplicate(true)
	_init_freeport_fonts()
	_build_ui()
	get_viewport().size_changed.connect(_on_viewport_resized)
	_try_delegate_external_freeport_theme()
	_seed_default_world_data()
	_auto_bind_sibling_player()
	set_active_hotbar_slot(1)
	update_interaction_prompt("", {})
	set_combat_mode(false)
	_apply_vessel_thermal_chip_visuals()
	reflow_for_viewport(_get_logical_viewport_size())
	push_log("已踏入灰帆自由港。")


func _process(delta: float) -> void:
	if _toast_timer > 0.0:
		_toast_timer = maxf(0.0, _toast_timer - delta)
		if _toast_timer <= 0.0 and _toast_panel != null:
			_toast_panel.visible = false
	_step_floating_popups(delta)
	if _status_vignette != null and _status_vignette.visible and _status_vignette.intensity_01 > 0.005:
		var pulse_hz: float = 7.5 if _status_vignette.active_status == "shocked" else 3.2
		_status_vignette.pulse_phase = fmod(_status_vignette.pulse_phase + delta * pulse_hz, TAU)
		_status_vignette.queue_redraw()
	_sync_from_bound_player()


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey:
		var kev: InputEventKey = event as InputEventKey
		if not kev.pressed or kev.echo:
			return
		if handle_hotkey(kev.physical_keycode):
			get_viewport().set_input_as_handled()
			return
		if not is_panel_open() and not _dialogue_open and not _customizer_open:
			var slot_num: int = kev.physical_keycode - KEY_0
			if slot_num >= 6 and slot_num <= _available_hotbar_slots:
				_on_hotbar_slot_clicked(slot_num)
				get_viewport().set_input_as_handled()


func _exit_tree() -> void:
	if get_viewport().size_changed.is_connected(_on_viewport_resized):
		get_viewport().size_changed.disconnect(_on_viewport_resized)
	if _character_customizer != null and is_instance_valid(_character_customizer):
		_character_customizer.cleanup()
	_character_customizer = null
	_customizer_open = false
	_life_panels = null
	_life_panels_open = false
	_clear_floating_popups()
	_party_cards.clear()
	_party_hp_bars.clear()
	_party_portraits.clear()
	_party_roster.clear()
	_quick_icon_buttons.clear()
	_hotbar_buttons.clear()
	_hotbar_panels.clear()
	_hotbar_icons.clear()
	_hotbar_num_labels.clear()
	_hotbar_pips.clear()
	_explore_action_buttons.clear()
	_event_sources.bind_sources(null)
	_district_entries.clear()
	_race_entries.clear()
	_dialogue_choices.clear()
	_active_buff_ids.clear()
	_active_buffs_cache.clear()
	_status_badge_chips.clear()
	_status_vignette = null
	_vessel_thermal_state.clear()
	_vessel_thermal_chip = null
	_vessel_thermal_icon = null
	_vessel_thermal_label = null
	_dock_cue_row = null
	_recent_popup_records.clear()
	_compass_markers.clear()
	_minimap_blips.clear()
	_quests_cache.clear()
	_journal_input_quests.clear()
	_journal_explain_lines.clear()
	_custom_pack_quests.clear()
	_bound_player = null


func set_ui_scale(scale_val: float, base_viewport: Vector2 = Vector2.ZERO) -> void:
	_ui_scale_hint = clampf(scale_val, 0.75, 1.75)
	if base_viewport.x > 100.0 and base_viewport.y > 100.0:
		_viewport_override = base_viewport / _ui_scale_hint
	else:
		_viewport_override = Vector2.ZERO
	reflow_for_viewport(_get_logical_viewport_size())


func set_debug_telemetry_visible(vis: bool) -> void:
	if vis == _debug_telemetry_visible:
		return
	_debug_telemetry_visible = vis
	if _debug_perf_panel != null:
		_debug_perf_panel.visible = vis
		if vis:
			_refresh_live_status_pill_text()


func toggle_debug_telemetry() -> bool:
	set_debug_telemetry_visible(not _debug_telemetry_visible)
	return _debug_telemetry_visible


func is_debug_telemetry_visible() -> bool:
	return _debug_telemetry_visible


func set_live_status_pill_visible(vis: bool) -> void:
	set_debug_telemetry_visible(vis)


func is_live_status_pill_visible() -> bool:
	return (
		_debug_telemetry_visible
		and not _clean_hud_hidden
		and _debug_perf_panel != null
		and _debug_perf_panel.is_visible_in_tree()
	)


## Live controls own the developer gate. Player mode hides telemetry and
## ignores F3; standalone HUD hosts keep the legacy F3 toggle.
func set_developer_mode(enabled: bool) -> void:
	var leaving: bool = _developer_mode == 1 and not enabled
	_developer_mode = 1 if enabled else 0
	if not enabled:
		set_debug_telemetry_visible(false)
	if leaving and _toast_panel != null:
		# Any toast on screen came from a developer hotkey.
		_toast_panel.visible = false
		_toast_timer = 0.0


func is_developer_mode() -> bool:
	return _developer_mode == 1


func update_live_status_pill(
	fps: int,
	frame_time_ms: float,
	style_code: String,
	quality_tier: String,
	style_name: String = ""
) -> void:
	_fps_value = maxi(0, fps)
	if not is_nan(frame_time_ms) and not is_inf(frame_time_ms) and frame_time_ms >= 0.0:
		_frame_time_ms = frame_time_ms
	var clean_code: String = style_code.strip_edges().to_upper()
	if clean_code == "A" or clean_code == "B" or clean_code == "C":
		_active_style_code = clean_code
	var clean_tier: String = quality_tier.strip_edges()
	if not clean_tier.is_empty():
		_quality_tier_text = clean_tier
	var clean_name: String = style_name.strip_edges()
	if not clean_name.is_empty():
		_active_style_name = clean_name
	_refresh_live_status_pill_text()


func get_live_status_pill_text() -> String:
	return _perf_pill_label.text if _perf_pill_label != null else ""


func get_live_status_pill_rect() -> Rect2:
	if is_live_status_pill_visible():
		return _debug_perf_panel.get_global_rect()
	return Rect2()


func set_clean_hud_hidden(hidden: bool) -> bool:
	if hidden:
		set_event_log_open(false)
	_clean_hud_hidden = hidden
	if _root != null:
		_root.visible = not hidden
	return _clean_hud_hidden


func toggle_clean_hud() -> bool:
	return set_clean_hud_hidden(not _clean_hud_hidden)


func is_clean_hud_hidden() -> bool:
	return _clean_hud_hidden


func _refresh_live_status_pill_text() -> void:
	_set_label_text(_perf_pill_label, "%d FPS  %.1f ms  Style %s  %s" % [
		_fps_value, _frame_time_ms, _active_style_code, _quality_tier_text,
	])


func set_quest_tracker_visible(vis: bool) -> void:
	_quest_popover_visible = vis
	_refresh_world_context()


## Hosts may support only a subset of the atlas. Keep the presentation
## contract intact without advertising commands the world cannot consume.
func configure_world_actions(slot_count: int, can_end_turn: bool) -> void:
	_available_hotbar_slots = clampi(slot_count, 1, HOTBAR_DEFS.size())
	_can_end_turn = can_end_turn
	for i: int in range(_hotbar_panels.size()):
		_hotbar_panels[i].visible = i < _available_hotbar_slots
	if _active_slot > _available_hotbar_slots:
		set_active_hotbar_slot(1)
	if _combat_end_turn_btn != null:
		_combat_end_turn_btn.visible = _can_end_turn and _is_turn_based


func set_combat_mode(in_combat: bool) -> void:
	var mode_changed: bool = _is_turn_based != in_combat
	_is_turn_based = in_combat
	if _explore_right_wing != null:
		_explore_right_wing.visible = not in_combat
	if _combat_end_turn_btn != null:
		_combat_end_turn_btn.visible = in_combat and _can_end_turn
	if _leader_combat_header != null:
		_leader_combat_header.visible = in_combat
	if _tactical_strip != null:
		_tactical_strip.visible = in_combat
	_refresh_world_context()
	if mode_changed and _layout_viewport != Vector2.ZERO:
		_reflow_target_and_toast()
	_refresh_hud_mode()
	combat_mode_changed.emit(in_combat)


func is_combat_mode() -> bool:
	return _is_turn_based


## Real-time engagement without a lock target, e.g. while a creature is aggroed.
func set_real_time_combat_active(active: bool) -> void:
	if _real_time_combat == active:
		return
	_real_time_combat = active
	_refresh_world_context()
	_refresh_hud_mode()


func get_hud_mode() -> String:
	return _hud_mode


func _refresh_hud_mode() -> void:
	var mode: String = MODE_EXPLORATION
	if _is_turn_based:
		mode = MODE_TACTICAL_TURNS
	elif _real_time_combat or _lock_reticle_visible:
		mode = MODE_REAL_TIME_COMBAT
	if mode == _hud_mode:
		return
	_hud_mode = mode
	hud_mode_changed.emit(mode)


## Turn resources and initiative for TacticalTurns. Missing keys keep their value.
func set_tactical_state(state: Dictionary) -> void:
	if _tactical_strip != null:
		var cur: Dictionary = _tactical_strip.get_resources()
		_tactical_strip.set_resources(
			int(state.get("action", cur.action)), int(state.get("max_action", cur.max_action)),
			int(state.get("bonus", cur.bonus)), int(state.get("max_bonus", cur.max_bonus)),
			float(state.get("movement", cur.movement)), float(state.get("max_movement", cur.max_movement))
		)
	if state.has("round"):
		_combat_round = maxi(1, int(state["round"]))
		_set_label_text(_init_round_label, str(_combat_round))


func get_tactical_state() -> Dictionary:
	var out: Dictionary = _tactical_strip.get_resources() if _tactical_strip != null else {}
	out["round"] = _combat_round
	out["visible"] = _tactical_strip != null and _tactical_strip.is_visible_in_tree()
	return out


func _set_world_hud_visibility(vis: bool) -> void:
	_world_hud_visible = vis
	if _party_rail != null:
		_party_rail.visible = vis
	if _top_right_stack != null:
		_top_right_stack.visible = vis
	if _location_pin_panel != null:
		_location_pin_panel.visible = vis
	if _hotbar_holder != null:
		_hotbar_holder.visible = vis
	if not vis:
		set_event_log_open(false)
	_event_log.visible = vis
	if _reticle_canvas != null:
		_reticle_canvas.visible = vis
	if _popup_layer != null:
		_popup_layer.visible = vis
	_refresh_world_context()


func _refresh_world_context() -> void:
	if _rank_chip == null:
		return
	_rank_chip.visible = _world_hud_visible and not _is_turn_based
	_season_capsule.visible = _world_hud_visible and not _is_turn_based
	_init_ribbon_panel.visible = _world_hud_visible and _is_turn_based
	_refresh_party_density()
	_quest_tracker_panel.visible = _world_hud_visible and _quest_popover_visible and not _lock_reticle_visible and not _is_turn_based
	_objective_cue.visible = (
		_world_hud_visible and not _quest_popover_visible and not _lock_reticle_visible
		and not _is_turn_based and not _real_time_combat and _objective_cue.has_objective()
		and _layout_viewport.x >= 700.0
	)
	_interact_panel.visible = _world_hud_visible and not _interact_raw_text.is_empty()
	_lock_panel.visible = _world_hud_visible and _lock_reticle_visible
	_lock_reticle.visible = _world_hud_visible and _lock_marker_visible


func _refresh_party_density() -> void:
	var show_companions: bool = _is_turn_based or _layout_viewport.x >= 700.0
	for i: int in range(1, _party_cards.size()):
		_party_cards[i].visible = show_companions


func reflow_for_viewport(vp_sz: Vector2) -> void:
	if _root == null or vp_sz == _layout_viewport:
		return
	var w: float = vp_sz.x
	var h: float = vp_sz.y
	_layout_viewport = vp_sz
	_root.size = vp_sz
	var compact: bool = w < 1160.0 or h < 700.0
	var narrow: bool = w < 900.0
	var edge: float = 12.0 if compact else 16.0
	var rail_w: float = 42.0 if compact else 48.0
	var card_h: float = 42.0 if compact else 52.0

	for card: PanelContainer in _party_cards:
		card.custom_minimum_size = Vector2(rail_w, card_h)
	_place_island(_party_rail, Vector2.ZERO, Vector2(edge, edge), Vector2(rail_w, 0.0))
	var rank_x: float = edge + rail_w + 8.0
	_place_island(_rank_chip, Vector2.ZERO, Vector2(rank_x, edge), Vector2(58.0, 24.0))
	_place_island(_season_capsule, Vector2.ZERO, Vector2(rank_x + 66.0, edge), Vector2(136.0 if compact else 160.0, 24.0))

	var quest_w: float = 208.0 if narrow else 250.0
	_place_island(_quest_tracker_panel, Vector2.ZERO, Vector2(rank_x, edge + 36.0), Vector2(quest_w, 0.0))
	_place_objective_cue()

	var ribbon_w: float = 192.0
	_place_island(_init_ribbon_panel, Vector2(0.5, 0.0), Vector2(-ribbon_w * 0.5, edge), Vector2(ribbon_w, 0.0))

	var btn_sz: float = 28.0 if w < 700.0 else (29.0 if compact else 36.0)
	var compass_sz: float = 32.0 if w < 700.0 else (34.0 if compact else 42.0)
	var mm_sz: float = 76.0 if w < 700.0 else (92.0 if compact else 124.0)
	for qb: Button in _quick_icon_buttons:
		qb.custom_minimum_size = Vector2(btn_sz, btn_sz)
	_brass_compass.custom_minimum_size = Vector2(compass_sz, compass_sz)
	_minimap_card.custom_minimum_size = Vector2(mm_sz, mm_sz)
	_minimap_canvas.custom_minimum_size = Vector2(mm_sz, mm_sz)
	_perf_pill_label.add_theme_font_size_override("font_size", 10 if compact else 11)
	var toolbar_w: float = btn_sz * float(_quick_icon_buttons.size()) + compass_sz + 25.0
	_place_island(_top_right_stack, Vector2(1.0, 0.0), Vector2(-edge - toolbar_w, edge), Vector2(toolbar_w, 0.0))
	_top_right_stack.notification(Container.NOTIFICATION_SORT_CHILDREN)

	# Give narrow viewports a second footer line for the location and log.
	var corner_floor: float = edge + (64.0 if narrow else 0.0)
	var location_w: float = 128.0 if w < 700.0 else (142.0 if compact else 170.0)
	_place_island(_location_pin_panel, Vector2(0.0, 1.0), Vector2(edge, -corner_floor - 26.0), Vector2(location_w, 26.0))
	var chip_size := Vector2(110.0, 30.0)
	_place_island(_event_log, Vector2.ONE, Vector2(-edge, -corner_floor) - chip_size, chip_size)
	_event_log.reflow(vp_sz, narrow)

	var slot_sz: float = 27.0 if w < 700.0 else (32.0 if compact else 39.0)
	_dock_portrait_frame.visible = w >= 740.0
	_leader_portrait_rect.custom_minimum_size = Vector2.ONE * (34.0 if compact else 40.0)
	_dock_vitals.custom_minimum_size.x = 78.0 if w < 700.0 else (92.0 if compact else 112.0)
	_dock_hbox.add_theme_constant_override("separation", 6 if compact else 10)
	_hotbar_row.add_theme_constant_override("separation", 2 if compact else 4)
	for slot: PanelContainer in _hotbar_panels:
		slot.custom_minimum_size = Vector2.ONE * slot_sz
	for action: Button in _explore_action_buttons:
		action.custom_minimum_size = Vector2.ONE * slot_sz
	_combat_end_turn_btn.custom_minimum_size = Vector2(56.0, 38.0) if compact else Vector2(66.0, 48.0)
	_place_island(_hotbar_holder, Vector2(0.5, 1.0), Vector2(0.0, -edge), Vector2.ZERO)

	_refresh_world_context()
	_reflow_interaction_prompt()
	_reflow_target_and_toast()
	_reflow_dialogue()

	if _panels != null:
		_panels.set_viewport_bounds(vp_sz)
	if _life_panels != null and is_instance_valid(_life_panels):
		_life_panels.set_viewport_bounds(vp_sz)
	if _character_customizer != null and is_instance_valid(_character_customizer):
		_character_customizer.set_viewport_bounds(vp_sz)


func _place_island(control: Control, anchor: Vector2, offset: Vector2, extent: Vector2) -> void:
	control.set_anchor_and_offset(SIDE_LEFT, anchor.x, offset.x, true)
	control.set_anchor_and_offset(SIDE_RIGHT, anchor.x, offset.x + extent.x, true)
	control.set_anchor_and_offset(SIDE_TOP, anchor.y, offset.y, true)
	control.set_anchor_and_offset(SIDE_BOTTOM, anchor.y, offset.y + extent.y, true)


func _place_objective_cue() -> void:
	if _layout_viewport == Vector2.ZERO:
		return
	var compact: bool = _layout_viewport.x < 1160.0 or _layout_viewport.y < 700.0
	var edge: float = 12.0 if compact else 16.0
	var rank_x: float = edge + (42.0 if compact else 48.0) + 8.0
	var max_w: float = 208.0 if _layout_viewport.x < 900.0 else 250.0
	_place_island(_objective_cue, Vector2.ZERO, Vector2(rank_x, edge + 36.0), Vector2(_objective_cue.preferred_width(max_w), 24.0))


func _reflow_target_and_toast() -> void:
	var w: float = _layout_viewport.x
	var header_w: float = clampf(w * 0.41, 188.0, 310.0)
	var header_top: float = 68.0 if _is_turn_based else 47.0
	_place_island(_lock_panel, Vector2(0.5, 0.0), Vector2(-header_w * 0.5, header_top), Vector2(header_w, 0.0))
	_place_island(_toast_panel, Vector2(0.5, 0.0), Vector2(-header_w * 0.5, header_top + 48.0), Vector2(header_w, 0.0))


func _reflow_interaction_prompt() -> void:
	if _layout_viewport == Vector2.ZERO or _interact_panel == null:
		return
	var font: Font = _interact_label.get_theme_font("font")
	var font_size: int = _interact_label.get_theme_font_size("font_size")
	var text_size: float = font.get_string_size(_interact_label.text, HORIZONTAL_ALIGNMENT_LEFT, -1, font_size).x
	var max_width: float = clampf(_layout_viewport.x * 0.50, 190.0, 460.0)
	var prompt_w: float = clampf(ceilf(text_size) + 54.0, 96.0, max_width)
	_place_island(_interact_panel, Vector2(0.5, 0.5), Vector2(-prompt_w * 0.5, 24.0), Vector2(prompt_w, 0.0))


func _reflow_dialogue() -> void:
	if _layout_viewport == Vector2.ZERO:
		return
	var w: float = _layout_viewport.x
	var dlg_w: float = minf(920.0, w - 24.0)
	var chip_min_w: float = 126.0
	var choices_per_row: int = maxi(1, int((dlg_w - 40.0) / (chip_min_w + 6.0)))
	var rows: int = ceili(float(_dialogue_choices.size()) / float(choices_per_row))
	_dialogue_panel.custom_minimum_size = Vector2(dlg_w, 0.0)
	_dialogue_speaker_col.custom_minimum_size.x = 106.0 if w < 760.0 else 152.0
	_dialogue_scroll.custom_minimum_size = Vector2(100.0, 58.0)
	_dialogue_choices_scroll.visible = rows > 0
	_dialogue_choices_scroll.custom_minimum_size.y = 34.0 if rows <= 1 else 74.0
	_place_island(_dialogue_panel, Vector2(0.5, 1.0), Vector2(-dlg_w * 0.5, -12.0), Vector2(dlg_w, 0.0))


func get_hud_island_rects() -> Dictionary:
	## Returns ONLY currently visible persistent HUD island bounding rects.
	if not visible or _clean_hud_hidden or (_root != null and not _root.visible):
		return {}
	var out: Dictionary = {}
	if _party_rail != null and _party_rail.visible:
		out["party_rail"] = _party_rail.get_global_rect()
	if _rank_chip != null and _rank_chip.visible:
		out["rank_chip"] = _rank_chip.get_global_rect()
	if _season_capsule != null and _season_capsule.visible:
		out["season_capsule"] = _season_capsule.get_global_rect()
	if _init_ribbon_panel != null and _init_ribbon_panel.visible:
		out["init_ribbon"] = _init_ribbon_panel.get_global_rect()
	if _objective_cue != null and _objective_cue.visible:
		out["objective_cue"] = _objective_cue.get_global_rect()
	if _tactical_strip != null and _tactical_strip.is_visible_in_tree():
		out["tactical_strip"] = _tactical_strip.get_global_rect()
	if _icon_bar_row != null and _top_right_stack != null and _top_right_stack.visible:
		out["top_right_bar"] = _icon_bar_row.get_global_rect()
	if _realm_pill != null and _realm_pill.visible and _top_right_stack != null and _top_right_stack.visible:
		out["realm_pill"] = _realm_pill.get_global_rect()
	if _minimap_holder != null and _top_right_stack != null and _top_right_stack.visible:
		out["minimap"] = _minimap_holder.get_global_rect()
	if _location_pin_panel != null and _location_pin_panel.visible:
		out["location_pin"] = _location_pin_panel.get_global_rect()
	if _hotbar_dock != null and _hotbar_holder != null and _hotbar_holder.visible:
		out["action_dock"] = _hotbar_dock.get_global_rect()
	if _event_log.visible:
		out["dice_log"] = _event_log.toggle.get_global_rect()
		if _event_log.drawer.visible:
			out["event_drawer"] = _event_log.drawer.get_global_rect()
	if _dialogue_panel != null and _dialogue_panel.visible:
		out["dialogue"] = _dialogue_panel.get_global_rect()
	return out


func compute_visible_coverage_ratio(vp_sz: Vector2 = Vector2.ZERO) -> float:
	var sz: Vector2 = vp_sz if (vp_sz.x > 100.0 and vp_sz.y > 100.0) else _get_logical_viewport_size()
	var total_area: float = 0.0
	var islands: Dictionary = get_hud_island_rects()
	for k: Variant in islands.keys():
		var r: Rect2 = islands[k] as Rect2
		var clipped: Rect2 = r.intersection(Rect2(Vector2.ZERO, sz))
		total_area += clipped.size.x * clipped.size.y
	return total_area / maxf(1.0, sz.x * sz.y)


func is_world_hud_pointer_control(viewport_pos: Vector2) -> bool:
	## Let Godot dispatch a pointer over a HUD button before the world handles an attack.
	if not visible or not _world_hud_visible or _clean_hud_hidden:
		return false
	for button: Button in _quick_icon_buttons:
		if _button_contains_pointer(button, viewport_pos):
			return true
	for button: Button in _hotbar_buttons:
		if _button_contains_pointer(button, viewport_pos):
			return true
	for button: Button in _explore_action_buttons:
		if _button_contains_pointer(button, viewport_pos):
			return true
	var drawer := _event_log.drawer
	if drawer.is_visible_in_tree() and Rect2(Vector2.ZERO, drawer.size).has_point(drawer.get_global_transform_with_canvas().affine_inverse() * viewport_pos):
		return true
	return _button_contains_pointer(_combat_end_turn_btn, viewport_pos) or _button_contains_pointer(_event_log.toggle, viewport_pos)


func _button_contains_pointer(button: Button, viewport_pos: Vector2) -> bool:
	return (
		button != null and not button.disabled and button.is_visible_in_tree()
		and Rect2(Vector2.ZERO, button.size).has_point(button.get_global_transform_with_canvas().affine_inverse() * viewport_pos)
	)


func get_freeport_ui_metadata() -> Dictionary:
	var atlas_slot_count: int = 0
	for tr: TextureRect in _hotbar_icons:
		if tr != null and is_instance_valid(tr) and tr.texture is AtlasTexture:
			atlas_slot_count += 1
	var portrait_count: int = 0
	for ptr: TextureRect in _party_portraits:
		if ptr != null and is_instance_valid(ptr) and ptr.texture != null:
			portrait_count += 1
	return {
		"theme_id": "freeport_at_sundown_a8125030",
		"hud_plate_hex": CC_HUD_PLATE.to_html(true),
		"paper_hex": CC_PAPER.to_html(false),
		"ink_hex": CC_INK.to_html(false),
		"hp_fill_hex": CC_HP_FILL.to_html(false),
		"top_center_empty_in_explore": (not _is_turn_based) and (_init_ribbon_panel == null or not _init_ribbon_panel.visible),
		"circular_minimap": (_minimap_canvas != null and is_instance_valid(_minimap_canvas)),
		"hotbar_slot_count": _hotbar_panels.size(),
		"available_hotbar_slots": _available_hotbar_slots,
		"can_end_turn": _can_end_turn,
		"hotbar_atlas_icon_count": atlas_slot_count,
		"party_portrait_count": portrait_count,
		"leader_portrait_loaded": (_leader_portrait_rect != null and _leader_portrait_rect.texture != null),
		"debug_telemetry_hidden_by_default": not _debug_telemetry_visible,
		"developer_mode": _developer_mode == 1,
		"hud_mode": _hud_mode,
		"objective_cue_visible": _objective_cue != null and _objective_cue.is_visible_in_tree(),
		"tactical_strip_visible": _tactical_strip != null and _tactical_strip.is_visible_in_tree(),
		"dialogue_close_medallion_size": _dialogue_close_btn.custom_minimum_size if _dialogue_close_btn != null else Vector2.ZERO,
		"dialogue_dark_teal_ots": true,
		"dialogue_portrait_loaded": (_dialogue_portrait_rect != null and _dialogue_portrait_rect.texture != null),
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
	if handle_event_log_key(keycode):
		return true
	if keycode == KEY_F3:
		if _developer_mode == 0:
			return false
		toggle_debug_telemetry()
		return true
	if _customizer_open and keycode == KEY_ESCAPE:
		close_character_customizer(true)
		return true
	if _dialogue_open and keycode == KEY_ESCAPE:
		close_npc_dialogue()
		return true
	if is_station_workshop_open() and keycode == KEY_ESCAPE:
		close_station_workshop()
		return true
	if _life_panels_open:
		if keycode == KEY_ESCAPE or keycode == KEY_L:
			close_life_panels()
			return true
		if keycode == KEY_RIGHT or keycode == KEY_TAB:
			if _life_panels != null:
				_life_panels.handle_input_action("ui_focus_next", "keyboard_mouse")
			return true
		if keycode == KEY_LEFT:
			if _life_panels != null:
				_life_panels.handle_input_action("ui_focus_prev", "keyboard_mouse")
			return true
	if keycode == KEY_L and not _customizer_open and not _dialogue_open and not is_station_workshop_open():
		toggle_life_panels()
		return true
	if not _customizer_open and not _dialogue_open and not is_station_workshop_open() and _panels != null:
		return _panels.handle_hotkey(keycode)
	return false


func configure_districts(districts: Array[Dictionary]) -> void:
	_district_entries = districts.duplicate(true)
	if _panels != null:
		_panels.configure_districts(_district_entries)
	if _world_map != null:
		_world_map.configure_districts(_district_entries)
	_rebuild_compass_markers_from_districts()


func configure_playable_races(races: Array[Dictionary], active_race_id: String) -> void:
	_race_entries = races.duplicate(true)
	_active_race_id = active_race_id
	if _panels != null:
		var selectable: Array[Dictionary] = []
		if not _character_race_locked:
			selectable = _race_entries
		_panels.configure_playable_races(selectable, _active_race_id)
	_refresh_character_tag()
	_refresh_leader_portrait()


func set_character_race_locked(locked: bool) -> void:
	if _character_race_locked == locked:
		return
	_character_race_locked = locked
	configure_playable_races(_race_entries, _active_race_id)


func set_active_race_highlight(race_id: String) -> void:
	_active_race_id = race_id
	if _panels != null:
		_panels.set_active_race_highlight(race_id)
	_refresh_character_tag()
	_refresh_leader_portrait()


func update_character_identity(profile: Dictionary) -> void:
	if _panels != null:
		_panels.update_character_profile(profile)
	_refresh_character_tag()
	_refresh_leader_portrait()


func update_header(district_name: String, clock_text: String, weather_text: String, is_turn_based: bool) -> void:
	if _is_turn_based != is_turn_based:
		set_combat_mode(is_turn_based)
	if _district_name_text != district_name:
		_district_name_text = _sanitize_quest_text(district_name)
		_set_label_text(_location_pin_label, _district_name_text)
	if _clock_text != clock_text or _weather_text != weather_text:
		_clock_text = _sanitize_quest_text(clock_text)
		_weather_text = _sanitize_quest_text(weather_text)
		_refresh_season_capsule()


func set_vitals(hp: float, max_hp: float, stamina: float = 100.0, max_stamina: float = 100.0, mana: float = 100.0, max_mana: float = 100.0) -> void:
	update_vitals(hp, max_hp, stamina, max_stamina, mana, max_mana)


func update_vitals(hp: float, max_hp: float, stamina: float, max_stamina: float, mana: float, max_mana: float) -> void:
	if hp == _hp_val and max_hp == _max_hp_val and stamina == _stamina_val and max_stamina == _max_stamina_val and mana == _mana_val and max_mana == _max_mana_val:
		return
	_hp_val = hp
	_max_hp_val = maxf(1.0, max_hp)
	_stamina_val = stamina
	_max_stamina_val = maxf(1.0, max_stamina)
	_mana_val = mana
	_max_mana_val = maxf(1.0, max_mana)
	if _hp_bar != null:
		_hp_bar.max_value = _max_hp_val
		_hp_bar.value = clampf(_hp_val, 0.0, _max_hp_val)
	_set_label_text(_hp_label, "%d/%d" % [int(round(_hp_val)), int(round(_max_hp_val))])
	if _stamina_bar != null:
		_stamina_bar.max_value = _max_stamina_val
		_stamina_bar.value = clampf(_stamina_val, 0.0, _max_stamina_val)
	if _mana_bar != null:
		_mana_bar.max_value = _max_mana_val
		_mana_bar.value = clampf(_mana_val, 0.0, _max_mana_val)
	if not _party_hp_bars.is_empty() and _party_hp_bars[0] != null:
		_party_hp_bars[0].max_value = _max_hp_val
		_party_hp_bars[0].value = clampf(_hp_val, 0.0, _max_hp_val)
	if _field_book != null:
		_field_book.update_vitals(hp, max_hp, stamina, max_stamina, mana, max_mana)


func update_environment_and_buffs(
	biome_name: String,
	temperature_c: float,
	weather_label: String,
	active_buffs: Array[Dictionary]
) -> void:
	_biome_name_text = _sanitize_quest_text(biome_name)
	_temperature_c = temperature_c
	_weather_text = _sanitize_quest_text(weather_label)
	_env_status_text_cache = "%s  %.1f °C  %s" % [_biome_name_text, temperature_c, _weather_text]
	_refresh_season_capsule()

	_active_buffs_cache.clear()
	var ids: Array[String] = []
	for b: Dictionary in active_buffs:
		var bid: String = str(b.get("id", ""))
		var lbl: String = str(b.get("label", bid))
		var rem: float = float(b.get("remaining_s", -1.0))
		var max_dur: float = float(b.get("max_duration_s", maxf(rem, 10.0) if rem > 0.0 else -1.0))
		var stks: int = maxi(1, int(b.get("stacks", 1)))
		ids.append(bid)
		var meta: Dictionary = STATUS_BADGE_META.get(bid, {}) as Dictionary
		var default_col: Color = meta.get("color", CC_VERDIGRIS) as Color
		var bcol: Color = b.get("color", default_col) as Color
		_active_buffs_cache.append({
			"id": bid,
			"label": lbl,
			"remaining_s": rem,
			"max_duration_s": max_dur,
			"stacks": stks,
			"category": str(b.get("category", meta.get("category", "buff"))),
			"color": [int(round(bcol.r * 255.0)), int(round(bcol.g * 255.0)), int(round(bcol.b * 255.0))],
		})
	_active_buff_ids = ids
	_refresh_buff_summary(active_buffs)


func _refresh_buff_summary(buffs: Array[Dictionary]) -> void:
	if _buff_summary_label == null:
		return
	var names := PackedStringArray()
	var badge_entries: Array[Dictionary] = []
	var best_vig_prio: int = 0
	var best_vig_id: String = ""
	var best_vig_col: Color = Color(0.0, 0.0, 0.0, 0.0)
	var best_vig_intensity: float = 0.0

	for buff: Dictionary in buffs:
		var id: String = str(buff.get("id", "")).strip_edges().to_lower()
		var label: String = str(buff.get("label", id)).strip_edges()
		if label.is_empty() and id.is_empty():
			continue
		if label.is_empty() or label.to_utf8_buffer().size() == label.length():
			label = str(BUFF_SHORT_NAMES.get(id, PlayerTheme.humanize_identifier(label if not label.is_empty() else id)))
		names.append(label)

		var meta: Dictionary = STATUS_BADGE_META.get(id, {}) as Dictionary
		var col: Color = meta.get("color", buff.get("color", CC_VERDIGRIS)) as Color
		var rem: float = float(buff.get("remaining_s", -1.0))
		var max_dur: float = float(buff.get("max_duration_s", maxf(rem, 10.0) if rem > 0.0 else 10.0))
		var stks: int = maxi(1, int(buff.get("stacks", 1)))
		var cat: String = str(buff.get("category", meta.get("category", "buff")))
		badge_entries.append({
			"id": id,
			"label": label,
			"glyph": str(meta.get("glyph", "sun")),
			"category": cat,
			"color": col,
			"remaining_s": rem,
			"max_duration_s": max_dur,
			"stacks": stks,
		})
		var v_prio: int = int(meta.get("vignette_priority", 0))
		if v_prio > best_vig_prio:
			best_vig_prio = v_prio
			best_vig_id = id
			best_vig_col = col
			best_vig_intensity = clampf(0.42 + float(v_prio) / 180.0, 0.45, 0.95)

	var has_any: bool = not names.is_empty()
	if _status_strip_wrap != null:
		_status_strip_wrap.visible = has_any
	_buff_summary_label.visible = has_any
	_dock_vitals.tooltip_text = "\n".join(names)

	if _status_badge_strip != null:
		var max_chips: int = mini(badge_entries.size(), 6)
		while _status_badge_chips.size() < max_chips:
			var chip := StatusBadgeChip.new()
			chip.name = "StatusBadgeChip_%d" % _status_badge_chips.size()
			chip.custom_minimum_size = Vector2(18.0, 18.0)
			chip.size_flags_vertical = Control.SIZE_SHRINK_CENTER
			chip.mouse_filter = Control.MOUSE_FILTER_STOP
			_status_badge_strip.add_child(chip)
			_status_badge_chips.append(chip)
		for idx: int in range(_status_badge_chips.size()):
			var chip: StatusBadgeChip = _status_badge_chips[idx]
			if idx < max_chips:
				var entry: Dictionary = badge_entries[idx]
				chip.visible = true
				chip.status_id = str(entry["id"])
				chip.glyph_kind = str(entry["glyph"])
				chip.category = str(entry["category"])
				chip.accent_color = entry["color"] as Color
				chip.remaining_s = float(entry["remaining_s"])
				chip.max_duration_s = float(entry["max_duration_s"])
				chip.stacks = int(entry["stacks"])
				var rem_v: float = chip.remaining_s
				chip.tooltip_text = "%s (%ds)" % [str(entry["label"]), ceili(rem_v)] if rem_v > 0.0 else str(entry["label"])
				chip.queue_redraw()
			else:
				chip.visible = false

	if _status_vignette != null:
		_status_vignette.active_status = best_vig_id
		_status_vignette.tint_color = best_vig_col
		_status_vignette.intensity_01 = best_vig_intensity if best_vig_prio > 0 else 0.0
		_status_vignette.visible = best_vig_prio > 0 and not _clean_hud_hidden and _world_hud_visible
		_status_vignette.queue_redraw()

	if not has_any:
		_set_label_text(_buff_summary_label, "")
		return
	var summary: String = names[0] if names.size() == 1 else "%s +%d" % [names[0], names.size() - 1]
	_set_label_text(_buff_summary_label, summary)


func get_status_strip_state() -> Dictionary:
	var ids: Array[String] = []
	for chip: StatusBadgeChip in _status_badge_chips:
		if chip != null and is_instance_valid(chip) and chip.visible:
			ids.append(chip.status_id)
	return {
		"visible": _status_strip_wrap != null and _status_strip_wrap.visible,
		"badge_count": ids.size(),
		"badge_ids": ids,
	}


func get_status_vignette_state() -> Dictionary:
	if _status_vignette == null or not is_instance_valid(_status_vignette):
		return {"visible": false, "active_status": "", "intensity": 0.0, "blur_shader_count": 0}
	return {
		"visible": _status_vignette.visible,
		"active_status": _status_vignette.active_status,
		"intensity": snappedf(_status_vignette.intensity_01, 0.001),
		"color_hex": _status_vignette.tint_color.to_html(false),
		"blur_shader_count": 0,
	}


## Surfaces an active vessel thermal or fill state (`boiling`, `steaming`,
## `chilled`, `brimming`, etc.) in the compact bottom-dock cue row using
## FreeportPlayerTheme.HUMAN_LABELS without adding idle exploration clutter.
func present_vessel_thermal_state(signal_payload: Dictionary) -> Dictionary:
	var cue: Dictionary = PlayerTheme.resolve_vessel_thermal_cue(signal_payload)
	_vessel_thermal_state = cue.duplicate(true)
	_apply_vessel_thermal_chip_visuals()
	return get_vessel_thermal_cue_state()


func _apply_vessel_thermal_chip_visuals() -> void:
	var is_active: bool = bool(_vessel_thermal_state.get("active", false))
	if _vessel_thermal_chip != null and is_instance_valid(_vessel_thermal_chip):
		_vessel_thermal_chip.visible = is_active
		if is_active:
			var accent: Color = _vessel_thermal_state.get("accent", CC_VERDIGRIS) as Color
			var display_text: String = str(_vessel_thermal_state.get("label", ""))
			PlayerTheme.style_status_pill(_vessel_thermal_chip, _vessel_thermal_label, display_text, accent, true)
			if _vessel_thermal_icon != null and is_instance_valid(_vessel_thermal_icon):
				_vessel_thermal_icon.status_id = str(_vessel_thermal_state.get("cue_key", ""))
				_vessel_thermal_icon.glyph_kind = str(_vessel_thermal_state.get("glyph", "drop"))
				_vessel_thermal_icon.category = "thermal"
				_vessel_thermal_icon.accent_color = accent
				_vessel_thermal_icon.remaining_s = -1.0
				_vessel_thermal_icon.stacks = 1
				_vessel_thermal_icon.queue_redraw()
			var temp_c: float = float(_vessel_thermal_state.get("matter_temp_c", 20.0))
			var fill_pct: int = roundi(clampf(float(_vessel_thermal_state.get("fill_ratio", 0.0)), 0.0, 1.0) * 100.0)
			_vessel_thermal_chip.tooltip_text = "%s  %.0f°C  %d%%" % [display_text, temp_c, fill_pct]
		else:
			_vessel_thermal_chip.tooltip_text = ""
			_set_label_text(_vessel_thermal_label, "")
	_refresh_dock_cue_row_visibility()


func clear_vessel_thermal_state() -> void:
	_vessel_thermal_state.clear()
	if _vessel_thermal_chip != null and is_instance_valid(_vessel_thermal_chip):
		_vessel_thermal_chip.visible = false
		_vessel_thermal_chip.tooltip_text = ""
	_set_label_text(_vessel_thermal_label, "")
	_refresh_dock_cue_row_visibility()


func get_vessel_thermal_cue_state() -> Dictionary:
	var is_active: bool = bool(_vessel_thermal_state.get("active", false))
	var chip_vis: bool = (
		_vessel_thermal_chip != null
		and is_instance_valid(_vessel_thermal_chip)
		and _vessel_thermal_chip.is_visible_in_tree()
	)
	return {
		"active": is_active,
		"visible": chip_vis,
		"cue_key": str(_vessel_thermal_state.get("cue_key", "")),
		"label": str(_vessel_thermal_state.get("label", "")),
		"vfx_kind": str(_vessel_thermal_state.get("vfx_kind", "none")),
		"matter_temp_c": float(_vessel_thermal_state.get("matter_temp_c", 20.0)),
		"fill_ratio": float(_vessel_thermal_state.get("fill_ratio", 0.0)),
	}


func _refresh_dock_cue_row_visibility() -> void:
	if _dock_cue_row == null or not is_instance_valid(_dock_cue_row):
		return
	var bucket_vis: bool = _bucket_meter != null and is_instance_valid(_bucket_meter) and _bucket_meter.visible
	var thermal_vis: bool = _vessel_thermal_chip != null and is_instance_valid(_vessel_thermal_chip) and _vessel_thermal_chip.visible
	_dock_cue_row.visible = bucket_vis or thermal_vis


func get_env_status_text() -> String:
	return _env_status_text_cache


func get_active_buff_ids() -> Array[String]:
	return _active_buff_ids.duplicate()


func update_compass(heading_deg: float, player_pos: Vector3 = Vector3.ZERO, markers: Array[Dictionary] = []) -> void:
	var moved: bool = player_pos != _player_pos_cache
	_player_pos_cache = player_pos
	if not markers.is_empty():
		if markers != _compass_markers:
			_compass_markers = markers.duplicate(true)
	elif moved or _compass_uses_custom_markers or _compass_markers.is_empty():
		_rebuild_compass_markers_from_districts()
	_compass_uses_custom_markers = not markers.is_empty()
	_refresh_hud_heading(heading_deg)


func update_minimap(
	player_pos: Vector3,
	heading_deg: float,
	district_id: String = "",
	blips: Array[Dictionary] = []
) -> void:
	var district_changed: bool = not district_id.is_empty() and district_id != _active_district_id
	_player_pos_cache = player_pos
	if district_changed:
		_active_district_id = district_id
	var blips_changed: bool = not blips.is_empty() and blips != _minimap_blips
	if blips_changed:
		_minimap_blips = blips.duplicate(true)
	_refresh_hud_heading(heading_deg)
	if _minimap_canvas != null:
		if _minimap_canvas.heading_deg != _compass_heading_deg or _minimap_canvas.district_id != _active_district_id or _minimap_canvas.blips != _minimap_blips:
			_minimap_canvas.heading_deg = _compass_heading_deg
			_minimap_canvas.district_id = _active_district_id
			_minimap_canvas.blips = _minimap_blips
			_minimap_canvas.queue_redraw()
		_refresh_minimap_waypoint()
	if _panels != null and district_changed:
		_panels.set_active_district(_active_district_id, player_pos, _compass_heading_deg)
	if _layout_viewport != Vector2.ZERO:
		update_world_atlas_position(player_pos, heading_deg)


func configure_world_atlas(atlas: Dictionary) -> void:
	if _world_map != null:
		_world_map.configure_atlas(atlas)


func update_world_atlas_position(player_pos: Vector3, heading_deg: float) -> void:
	if _world_map != null:
		_world_map.set_player_pose(player_pos, heading_deg, _active_district_id)


func get_world_atlas_waypoint() -> Dictionary:
	return _world_map.get_waypoint() if _world_map != null else {}


func _on_map_waypoint_selected(place: Dictionary) -> void:
	_atlas_waypoint_position = place.get("world_position", null)
	_refresh_minimap_waypoint()
	world_atlas_waypoint_changed.emit(place)


func _refresh_minimap_waypoint() -> void:
	if _minimap_canvas == null:
		return
	var offset: Variant = null
	if _atlas_waypoint_position is Vector3:
		var relative: Vector3 = (_atlas_waypoint_position as Vector3) - _player_pos_cache
		offset = Vector2(relative.x, relative.z)
	if offset != _minimap_canvas.waypoint_offset:
		_minimap_canvas.waypoint_offset = offset
		_minimap_canvas.queue_redraw()


func _refresh_hud_heading(heading_deg: float) -> void:
	_compass_heading_deg = fposmod(heading_deg, 360.0)
	if _brass_compass != null and _brass_compass.heading_deg != _compass_heading_deg:
		_brass_compass.heading_deg = _compass_heading_deg
		_brass_compass.queue_redraw()
	_set_label_text(_realm_pill_label, _cardinal_zh_for_deg(_compass_heading_deg))
	_set_label_text(_minimap_coords_label, "%d, %d" % [roundi(_player_pos_cache.x), roundi(_player_pos_cache.z)])


func set_reticle_mode(mode: String) -> void:
	var norm: String = mode.strip_edges().to_lower()
	if norm != "interact" and norm != "combat_lock":
		norm = "default"
	if _reticle_mode == norm:
		return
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
	if not active and not _lock_reticle_visible:
		return
	_lock_reticle_visible = active
	_lock_target_state["active"] = active
	_lock_target_state["target_name"] = target_name
	_lock_target_state["hp"] = hp
	_lock_target_state["max_hp"] = maxf(1.0, max_hp)
	_lock_target_state["element_status"] = element_status
	var inset: Vector2 = Vector2(18.0, 18.0)
	var safe_marker_area := Rect2(inset, _layout_viewport - inset * 2.0)
	_lock_marker_visible = active and on_screen and safe_marker_area.has_point(screen_pos)
	if _lock_marker_visible and _lock_reticle != null:
		_lock_reticle.position = screen_pos - inset
	_refresh_world_context()
	_refresh_hud_mode()

	if active:
		set_reticle_mode("combat_lock")
	elif not _interact_raw_text.is_empty():
		set_reticle_mode("interact")
	else:
		set_reticle_mode("default")

	if not active:
		return
	_set_label_text(_lock_name_label, target_name)
	if _lock_hp_bar != null:
		_lock_hp_bar.max_value = maxf(1.0, max_hp)
		_lock_hp_bar.value = clampf(hp, 0.0, maxf(1.0, max_hp))
	if _lock_status_label != null:
		var st_raw: String = element_status.strip_edges()
		var st_low: String = st_raw.to_lower()
		var hp_txt: String = "%d / %d" % [roundi(hp), roundi(maxf(1.0, max_hp))]
		var localized_status: String = str(BUFF_SHORT_NAMES.get(st_low, PlayerTheme.humanize_identifier(st_raw))) if not st_raw.is_empty() and st_low != "normal" else ""
		_set_label_text(_lock_status_label, "%s  %s" % [hp_txt, localized_status] if not localized_status.is_empty() else hp_txt)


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


func show_dialogue(npc_data: Dictionary) -> void:
	open_npc_dialogue(npc_data)


func open_npc_dialogue(npc_data: Dictionary) -> void:
	if is_panel_open():
		close_panels()
	if _customizer_open:
		close_character_customizer(true)
	var was_open: bool = _dialogue_open
	_dialogue_context = npc_data.duplicate(true)
	_dialogue_open = true
	if _encounter_panels != null:
		_encounter_panels.open_dialogue(npc_data)
		_set_world_hud_visibility(false)
		if not was_open:
			modal_visibility_changed.emit(true, "dialogue")
		return
	_set_world_hud_visibility(false)
	if _dialogue_panel != null:
		_dialogue_panel.visible = true

	var speaker: String = str(npc_data.get("name_zh", npc_data.get("label", "灰帆居民")))
	var portrait_key: String = str(npc_data.get("portrait_id", npc_data.get("npc_id", npc_data.get("role", speaker))))
	if _dialogue_portrait_rect != null:
		_dialogue_portrait_rect.texture = SeedAtlasIconHelper.get_portrait_texture(portrait_key)

	var fac_zh: String = str(npc_data.get("faction_zh", "")).strip_edges()
	var fac_tier: String = str(npc_data.get("faction_tier_zh", "友善")).strip_edges()
	var shift_zh: String = str(npc_data.get("shift_label_zh", "")).strip_edges()
	if _dialogue_speaker_label != null:
		_dialogue_speaker_label.text = speaker
	if _dialogue_demeanor_label != null:
		_dialogue_demeanor_label.text = fac_tier if not fac_tier.is_empty() else "友善"
	if _dialogue_meta_label != null:
		var meta_parts: PackedStringArray = PackedStringArray()
		if not fac_zh.is_empty():
			meta_parts.append(fac_zh)
		if not shift_zh.is_empty():
			meta_parts.append(shift_zh)
		_dialogue_meta_label.text = " / ".join(meta_parts)
		_dialogue_meta_label.visible = not meta_parts.is_empty()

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
		_reflow_dialogue()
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
	_reflow_dialogue()


func update_npc_dialogue_response(response_text: String, next_choices: Array = []) -> void:
	if not _dialogue_open:
		return
	if _encounter_panels != null:
		_encounter_panels.update_dialogue_response(response_text, next_choices)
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
	_reflow_dialogue()


func close_npc_dialogue() -> void:
	if not _dialogue_open:
		return
	_dialogue_open = false
	_dialogue_context.clear()
	_dialogue_choices.clear()
	_set_world_hud_visibility(not is_panel_open() and not _customizer_open)
	if _encounter_panels != null:
		_encounter_panels.close()
		modal_visibility_changed.emit(false, "dialogue")
	if _dialogue_panel != null:
		_dialogue_panel.visible = false


func is_npc_dialogue_open() -> bool:
	return _dialogue_open


func get_dialogue_choice_count() -> int:
	if _encounter_panels != null:
		return _encounter_panels.get_dialogue_choice_count()
	return _dialogue_choices.size()


func trigger_dialogue_choice_index(idx_1_based: int) -> bool:
	if not _dialogue_open:
		return false
	if _encounter_panels != null:
		return _encounter_panels.trigger_dialogue_choice_index(idx_1_based)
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
	_refresh_live_status_pill_text()
	_refresh_bucket_meter(bucket_liters)
	if absf(bucket_liters - _bucket_liters_hint) > 0.02:
		_bucket_liters_hint = bucket_liters
		if _bound_player != null and is_instance_valid(_bound_player) and _bound_player.has_method("update_viewmodel_bucket_water"):
			_bound_player.call("update_viewmodel_bucket_water", bucket_liters, 28.0)


func set_hotbar_slot(slot_index: int) -> void:
	set_active_hotbar_slot(slot_index)


func set_active_hotbar_slot(slot_index: int, sync_player: bool = true) -> void:
	if slot_index > _available_hotbar_slots:
		return
	_active_slot = clampi(slot_index, 1, HOTBAR_DEFS.size())
	_refresh_hotbar_visuals()
	_refresh_bucket_meter(_bucket_liters_hint)
	if sync_player and _bound_player != null and is_instance_valid(_bound_player) and _bound_player.has_method("set_viewmodel_slot"):
		_bound_player.call("set_viewmodel_slot", _active_slot)


func _refresh_bucket_meter(liters: float) -> void:
	if _bucket_meter == null:
		return
	_bucket_meter.visible = _active_slot == 2
	if _bucket_meter.visible:
		_bucket_liters_bar.value = clampf(liters, 0.0, _bucket_liters_bar.max_value)
		_set_label_text(_bucket_label, "%.1f L" % _bucket_liters_bar.value)
	_refresh_dock_cue_row_visibility()


func get_active_hotbar_slot() -> int:
	return _active_slot


func set_interaction_prompt(label: String, meta: Dictionary = {}) -> void:
	update_interaction_prompt(label, meta)


func update_interaction_prompt(label: String, meta: Dictionary) -> void:
	if _interact_panel == null or _interact_label == null:
		return
	var clean: String = label.strip_edges()
	var formatted: String = str(meta.get("formatted_prompt", "")).strip_edges()
	if formatted.is_empty() and not clean.is_empty():
		var hint: String = str(meta.get("interactable_hint", "")).strip_edges()
		formatted = "[E] %s" % clean if hint.is_empty() else "[E] %s - %s" % [clean, hint]
	if _interact_raw_text == formatted:
		return
	_interact_raw_text = formatted
	_refresh_world_context()

	var display_txt: String = formatted
	if display_txt.begins_with("[E]"):
		display_txt = display_txt.substr(3).strip_edges()

	_set_label_text(_interact_label, display_txt)
	_reflow_interaction_prompt()
	if not _lock_reticle_visible:
		set_reticle_mode("default" if formatted.is_empty() else "interact")


func get_interaction_prompt_text() -> String:
	if _interact_panel != null and _interact_panel.visible:
		return _interact_raw_text
	return ""


func show_toast(message: String, duration_s: float = 2.6) -> void:
	var clean: String = message.strip_edges()
	if clean.is_empty() or _toast_panel == null or _toast_label == null:
		return
	_set_label_text(_toast_label, clean)
	_toast_panel.visible = true
	_toast_timer = maxf(0.4, duration_s)


func push_log(message: String, category: String = "system") -> void:
	_event_log.record(_sanitize_quest_text(message.strip_edges()), category)


func bind_event_sources(world: Node) -> void:
	if world != _event_sources.world:
		set_event_log_open(false)
	_event_sources.bind_sources(world)


func set_event_log_open(opened: bool) -> void:
	if not opened or _event_log.is_visible_in_tree():
		_event_log.set_open(opened)


func select_event_log_category(category: String) -> void:
	_event_log.select_category(category)


func get_event_log_snapshot() -> Dictionary:
	return _event_log.snapshot()


func handle_event_log_key(keycode: Key) -> bool:
	return _event_log.is_visible_in_tree() and _event_log.handle_key(keycode)


func _on_event_log_expanded(opened: bool) -> void:
	var world := _event_sources.world
	if not is_instance_valid(world) or not world.has_method("_set_cursor_locked"):
		return
	if opened:
		_restore_world_capture = bool(world.get("_cursor_locked"))
		if _restore_world_capture:
			world.call("_set_cursor_locked", false)
	else:
		# A modal that replaces the log owns the pointer until it closes.
		if _restore_world_capture and _world_hud_visible and not bool(world.get("_cursor_locked")):
			world.call("_set_cursor_locked", true)
		_restore_world_capture = false


func update_journal(quests: Array[Dictionary], explain_lines: Array[String]) -> void:
	if _journal_initialized and quests == _journal_input_quests and explain_lines == _journal_explain_lines:
		return
	_journal_initialized = true
	_journal_input_quests = quests.duplicate(true)
	_journal_explain_lines = explain_lines.duplicate()
	_quests_cache = _sanitize_quest_list(quests)
	_refresh_combined_journal()


func _refresh_combined_journal() -> void:
	var combined: Array[Dictionary] = _get_combined_quests()
	if _panels != null:
		_panels.update_journal(combined, _journal_explain_lines)
	_refresh_quest_tracker_card(combined)


func update_macro_and_society_journal(macro_summary: Dictionary, factions: Dictionary, rumors: Array) -> void:
	if macro_summary.has("chapter_title_zh"):
		var ch: String = str(macro_summary.get("chapter_title_zh", "")).strip_edges()
		if not ch.is_empty():
			_chapter_title_text = ch
			if _quest_chapter_label != null:
				_quest_chapter_label.text = _chapter_title_text
	if macro_summary.has("companion_party") and macro_summary["companion_party"] is Dictionary:
		var cp: Dictionary = macro_summary["companion_party"] as Dictionary
		if cp.has("party_members") or cp.has("members") or cp.has("roster"):
			update_companion_party(cp)
		else:
			if cp.has("formation"):
				_party_meta["formation"] = str(cp["formation"])
			if cp.has("tactic_order"):
				_party_meta["tactic_order"] = str(cp["tactic_order"])
	if _panels != null:
		_panels.update_macro_and_society_journal(macro_summary, factions, rumors)


func update_companion_party(party_state: Dictionary) -> Array[Dictionary]:
	var leader_rec: Dictionary = {}
	if not _party_roster.is_empty():
		leader_rec = (_party_roster[0] as Dictionary).duplicate(true)
	else:
		leader_rec = (PARTY_DEFAULT_ROSTER[0] as Dictionary).duplicate(true)
	leader_rec["hp"] = _hp_val
	leader_rec["max_hp"] = _max_hp_val
	leader_rec["mp"] = clampf(_mana_val / maxf(1.0, _max_mana_val), 0.0, 1.0)
	if party_state.has("leader") and party_state["leader"] is Dictionary:
		var l_in: Dictionary = party_state["leader"] as Dictionary
		for lk: Variant in l_in.keys():
			leader_rec[str(lk)] = l_in[lk]

	var next_roster: Array[Dictionary] = [leader_rec]
	var raw_members_v: Variant = party_state.get("party_members", party_state.get("members", party_state.get("roster", [])))
	var role_portraits: Dictionary = {
		"warrior": "hero_human_mercenary",
		"tank": "hero_dwarf_ranger",
		"mage": "hero_high_elf_wizard",
		"healer": "hero_aasimar_cleric",
		"ranger": "hero_woodelf_druid",
		"assassin": "hero_drow_rogue",
	}
	if raw_members_v is Array:
		var raw_arr: Array = raw_members_v as Array
		for idx: int in range(raw_arr.size()):
			var entry_v: Variant = raw_arr[idx]
			if entry_v is Dictionary:
				var md: Dictionary = entry_v as Dictionary
				var mid: String = str(md.get("resident_id", md.get("id", "companion_%d" % (idx + 1))))
				if mid == str(leader_rec.get("id", "")) or mid == "player_hero":
					continue
				var role_s: String = str(md.get("role", "warrior")).strip_edges().to_lower()
				var name_s: String = str(md.get("name_zh", md.get("name", PlayerTheme.humanize_identifier(mid))))
				var full_s: String = str(md.get("full_name", name_s))
				var max_hp_m: float = maxf(1.0, float(md.get("max_hp", 60.0)))
				var hp_m: float = clampf(float(md.get("hp", max_hp_m)), 0.0, max_hp_m)
				var status_s: String = str(md.get("status", md.get("health", "healthy"))).strip_edges().to_lower()
				next_roster.append({
					"id": mid,
					"name_zh": name_s.substr(0, 4),
					"full_name": full_s,
					"role": role_s,
					"status": status_s,
					"lv": maxi(1, int(md.get("lv", md.get("level", 5)))),
					"hp": hp_m,
					"max_hp": max_hp_m,
					"mp": clampf(float(md.get("mp", 0.85)), 0.0, 1.0),
					"portrait": str(md.get("portrait", role_portraits.get(role_s, "hero_woodelf_druid"))),
					"init_roll": int(md.get("init_roll", 11)),
				})
			elif entry_v is String:
				var sid: String = str(entry_v).strip_edges()
				if sid.is_empty() or sid == "player_hero":
					continue
				var sid_label: String = PlayerTheme.humanize_identifier(sid)
				next_roster.append({
					"id": sid,
					"name_zh": sid_label.substr(0, 4),
					"full_name": sid_label,
					"role": "warrior",
					"status": "healthy",
					"lv": 5,
					"hp": 58.0,
					"max_hp": 60.0,
					"mp": 0.85,
					"portrait": "hero_woodelf_druid" if idx % 2 == 0 else "hero_human_mercenary",
					"init_roll": 11,
				})

	_party_roster = next_roster
	_party_meta["formation"] = str(party_state.get("formation", _party_meta.get("formation", "vanguard")))
	_party_meta["tactic_order"] = str(party_state.get("tactic_order", party_state.get("order", _party_meta.get("tactic_order", "follow"))))
	_party_meta["party_size"] = _party_roster.size()
	_party_meta["synced_from_runtime"] = true
	_rebuild_party_rail_cards()
	_rebuild_init_ribbon_cards()
	_refresh_leader_portrait()
	party_roster_updated.emit(_party_roster.duplicate(true), _party_meta.duplicate(true))
	return _party_roster.duplicate(true)


func get_party_roster() -> Array[Dictionary]:
	return _party_roster.duplicate(true)


func get_party_formation_state() -> Dictionary:
	return _party_meta.duplicate(true)


func get_life_panels() -> LifePanels:
	return _life_panels


func is_life_panels_open() -> bool:
	return _life_panels_open and _life_panels != null and is_instance_valid(_life_panels) and _life_panels.visible


func bind_life_panels_player(audience: Dictionary) -> Dictionary:
	if _life_panels == null or not is_instance_valid(_life_panels):
		return {"ok": false, "reason": "life_panels_unavailable"}
	return _life_panels.bind_player(audience)


func apply_life_panels_receipt(receipt: Dictionary) -> Dictionary:
	if _life_panels == null or not is_instance_valid(_life_panels):
		return {"ok": false, "reason": "life_panels_unavailable"}
	return _life_panels.apply_receipt(receipt)


func sync_life_panels_from_runtime(
	rpg_node: Node = null,
	economy_node: Node = null,
	delve_node: Node = null,
	society_factions: Dictionary = {},
	inventory: Dictionary = {},
	player_id: String = "player_hero"
) -> Dictionary:
	if _life_panels == null or not is_instance_valid(_life_panels):
		return {"ok": false, "reason": "life_panels_unavailable"}
	_life_panels.bind_player({"player_id": player_id})
	_life_receipt_seq += 1
	var receipt_id: String = "hud_life_%05d" % _life_receipt_seq
	var receipt: Dictionary = LifePanels.build_live_receipt(
		_life_receipt_seq,
		receipt_id,
		rpg_node,
		economy_node,
		delve_node,
		society_factions,
		inventory,
		player_id
	)
	var applied: Dictionary = _life_panels.apply_receipt(receipt)
	if delve_node != null and is_instance_valid(delve_node) and delve_node.has_method("manage_companion_party"):
		var pstate: Variant = delve_node.call("manage_companion_party", {"cmd": "status"})
		if pstate is Dictionary:
			update_companion_party(pstate as Dictionary)
	return applied


func open_life_panels(tab_name: String = "") -> bool:
	if _life_panels == null or not is_instance_valid(_life_panels):
		return false
	if _customizer_open:
		close_character_customizer(true)
	if _dialogue_open:
		close_npc_dialogue()
	if is_station_workshop_open():
		close_station_workshop()
	if _panels != null and _panels.is_panel_open():
		_panels.close_panels()
	if not tab_name.strip_edges().is_empty():
		_life_panels.select_tab(tab_name)
	_life_panels.set_viewport_bounds(_get_logical_viewport_size())
	_life_panels_open = true
	_life_panels.visible = true
	_set_world_hud_visibility(false)
	modal_visibility_changed.emit(true, "life_panels")
	return true


func close_life_panels() -> void:
	if not _life_panels_open:
		return
	_life_panels_open = false
	if _life_panels != null and is_instance_valid(_life_panels):
		_life_panels.visible = false
	var folio_open: bool = _panels != null and _panels.is_panel_open()
	_set_world_hud_visibility(not folio_open and not is_station_workshop_open() and not _dialogue_open and not _customizer_open)
	modal_visibility_changed.emit(false, "life_panels")


func toggle_life_panels(tab_name: String = "") -> bool:
	if is_life_panels_open():
		close_life_panels()
		return false
	return open_life_panels(tab_name)


func get_macro_journal_text() -> String:
	return _panels.get_macro_journal_text() if _panels != null else ""


func get_society_journal_text() -> String:
	return _panels.get_society_journal_text() if _panels != null else ""


func update_station_panel(station_data: Dictionary, estate_status: Dictionary = {}) -> void:
	if _panels != null:
		_panels.update_station_panel(station_data, estate_status)


func get_station_info_text() -> String:
	return _panels.get_station_info_text() if _panels != null else ""


func enable_encounter_panels() -> void:
	if _encounter_panels != null:
		return
	if _dialogue_open:
		close_npc_dialogue()
	_encounter_panels = EncounterPanelsScript.new()
	add_child(_encounter_panels)
	_encounter_panels.dialogue_choice_selected.connect(func(id: String, context: Dictionary) -> void: dialogue_choice_selected.emit(id, context))
	_encounter_panels.craft_recipe_requested.connect(func(id: String) -> void: craft_recipe_requested.emit(id))
	_encounter_panels.close_requested.connect(_close_encounter)


func open_station_workshop(payload: Dictionary) -> void:
	enable_encounter_panels()
	if _dialogue_open:
		close_npc_dialogue()
	if _customizer_open:
		close_character_customizer(true)
	if _panels != null and _panels.is_panel_open():
		_panels.close_panels()
	var was_open: bool = is_station_workshop_open()
	_encounter_panels.open_station(payload)
	_set_world_hud_visibility(false)
	if not was_open:
		modal_visibility_changed.emit(true, "station_workshop")


func update_station_workshop(payload: Dictionary) -> void:
	if is_station_workshop_open():
		_encounter_panels.update_station(payload)


func show_station_craft_result(result: Dictionary) -> void:
	if is_station_workshop_open():
		_encounter_panels.show_craft_result(result)


func close_station_workshop() -> void:
	if not is_station_workshop_open():
		return
	var folio_open: bool = _panels != null and _panels.is_panel_open()
	_set_world_hud_visibility(not folio_open and not _dialogue_open and not _customizer_open)
	_encounter_panels.close()
	modal_visibility_changed.emit(false, "station_workshop")


func is_station_workshop_open() -> bool:
	return _encounter_panels != null and _encounter_panels.is_station_open()


func _close_encounter() -> void:
	if _dialogue_open:
		close_npc_dialogue()
	else:
		close_station_workshop()


func update_inventory(inv: Dictionary, weapon_bonus_pct: int = 0) -> void:
	if _panels != null:
		_panels.update_inventory(inv, weapon_bonus_pct)
	if _field_book != null:
		_field_book.update_inventory(inv, weapon_bonus_pct)


func update_field_book_profile(profile: Dictionary) -> void:
	_field_book_profile = profile.duplicate(true)
	if _field_book != null:
		_field_book.update_profile(profile)


func show_field_book_action_status(message: String) -> void:
	if _field_book != null:
		_field_book.set_action_status(message)


func register_world_pack_content(pack_id: String, recipes: Array[Dictionary], quests: Array[Dictionary]) -> void:
	if _panels != null and not recipes.is_empty():
		_panels.add_custom_recipes(pack_id, recipes)
	if not quests.is_empty():
		_custom_pack_quests[pack_id] = _sanitize_quest_list(quests)
		_refresh_combined_journal()


func unregister_world_pack_content(pack_id: String) -> void:
	if _panels != null:
		_panels.remove_custom_recipes(pack_id)
	if _custom_pack_quests.has(pack_id):
		_custom_pack_quests.erase(pack_id)
		_refresh_combined_journal()


func toggle_panel(panel_name: String) -> bool:
	if _panels == null:
		return false
	if _customizer_open:
		close_character_customizer(true)
	if _dialogue_open:
		close_npc_dialogue()
	if is_station_workshop_open():
		close_station_workshop()
	if is_life_panels_open():
		close_life_panels()
	return _panels.toggle_panel(panel_name)


func open_panel(panel_name: String) -> void:
	if panel_name.strip_edges().to_lower() == "life_panels":
		open_life_panels()
		return
	if _panels == null:
		return
	if _customizer_open:
		close_character_customizer(true)
	if _dialogue_open:
		close_npc_dialogue()
	if is_station_workshop_open():
		close_station_workshop()
	if is_life_panels_open():
		close_life_panels()
	_panels.open_panel(panel_name)


func close_panels() -> void:
	if is_life_panels_open():
		close_life_panels()
	if is_station_workshop_open():
		close_station_workshop()
	if _panels != null:
		_panels.close_panels()


func is_panel_open() -> bool:
	return is_life_panels_open() or is_station_workshop_open() or (_panels != null and _panels.is_panel_open())


func get_active_panel() -> String:
	if is_life_panels_open():
		return "life_panels"
	if is_station_workshop_open():
		return "station_workshop"
	return _panels.get_active_panel() if _panels != null else ""


func open_character_customizer(
	hub: Node = null,
	actor_id: String = "player_hero",
	preview_assembler: CharacterAssembler = null,
	initial_recipe: Dictionary = {},
	mode: String = "creation",
	commit_callback: Callable = Callable()
) -> Dictionary:
	if _character_race_locked and (mode != "mirror" or not commit_callback.is_valid()):
		return {"ok": false, "code": "mirror_site_required", "error": "请在住所、旅店或营地使用魔镜。"}
	if _dialogue_open:
		close_npc_dialogue()
	if is_panel_open():
		close_panels()

	_ensure_character_customizer_mounted()
	if _character_customizer == null or not is_instance_valid(_character_customizer):
		return {"ok": false, "code": "customizer_init_failed", "error": "Failed to instantiate CharacterCustomizer"}

	_character_customizer.set_viewport_bounds(_get_logical_viewport_size())
	var open_res: Dictionary = _character_customizer.open_customizer(
		hub, actor_id, preview_assembler, initial_recipe, mode, commit_callback
	)
	if not bool(open_res.get("ok", false)):
		if _character_customizer.visible:
			_character_customizer.close_customizer(true)
		return open_res
	_customizer_open = true
	_set_world_hud_visibility(false)
	modal_visibility_changed.emit(true, "character_customizer")
	return open_res


func close_character_customizer(cancel_draft: bool = true) -> void:
	if not _customizer_open and (_character_customizer == null or not is_instance_valid(_character_customizer) or not _character_customizer.visible):
		return
	_customizer_open = false
	if _character_customizer != null and is_instance_valid(_character_customizer) and _character_customizer.visible:
		_character_customizer.close_customizer(cancel_draft)
	_set_world_hud_visibility(not is_panel_open() and not _dialogue_open)
	modal_visibility_changed.emit(false, "character_customizer")
	character_customizer_closed.emit(not cancel_draft)


func toggle_character_customizer(
	hub: Node = null,
	actor_id: String = "player_hero",
	preview_assembler: CharacterAssembler = null,
	initial_recipe: Dictionary = {},
	mode: String = "creation",
	commit_callback: Callable = Callable()
) -> bool:
	if is_character_customizer_open():
		close_character_customizer(true)
		return false
	return bool(open_character_customizer(
		hub, actor_id, preview_assembler, initial_recipe, mode, commit_callback
	).get("ok", false))


func is_character_customizer_open() -> bool:
	return (
		_customizer_open
		and _character_customizer != null
		and is_instance_valid(_character_customizer)
		and _character_customizer.visible
	)


func get_character_customizer() -> CharacterCustomizer:
	return _character_customizer


func _ensure_character_customizer_mounted() -> void:
	if _character_customizer != null and is_instance_valid(_character_customizer):
		return
	var inst: CharacterCustomizer = null
	if ResourceLoader.exists(CHARACTER_CUSTOMIZER_SCENE_PATH):
		var packed: PackedScene = ResourceLoader.load(CHARACTER_CUSTOMIZER_SCENE_PATH) as PackedScene
		if packed != null:
			inst = packed.instantiate() as CharacterCustomizer
	if inst == null:
		inst = CharacterCustomizer.new()
	inst.name = "CharacterCustomizerOverlay"
	inst.visible = false
	if _root != null:
		_root.add_child(inst)
	else:
		add_child(inst)
	inst.confirmed.connect(_on_character_customizer_confirmed)
	inst.closed.connect(_on_character_customizer_closed_internal)
	_character_customizer = inst


func _on_character_customizer_confirmed(receipt: Dictionary) -> void:
	var rec: Dictionary = receipt.get("recipe", {}) as Dictionary
	var new_race: String = str(rec.get("raceId", "")).strip_edges()
	if not new_race.is_empty():
		_active_race_id = new_race
		_refresh_character_tag()
		_refresh_leader_portrait()
		if not bool(receipt.get("live_applied", false)):
			race_selected.emit(new_race)
	character_customizer_confirmed.emit(receipt)


func _on_character_customizer_closed_internal(was_committed: bool) -> void:
	if not _customizer_open:
		return
	_customizer_open = false
	_set_world_hud_visibility(not is_panel_open() and not _dialogue_open)
	modal_visibility_changed.emit(false, "character_customizer")
	character_customizer_closed.emit(was_committed)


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
			"atlas_id": SeedAtlasIconHelper.resolve_icon_id(str(def["id"])),
			"short_zh": str(def["short_zh"]),
			"name_zh": str(def["name"]),
			"tag": tag_s,
			"active": (s_num == _active_slot),
		})

	var cprof: Dictionary = _panels.get_character_profile() if _panels != null else {}
	var panels_snapshot: Dictionary = _panels.get_panels_snapshot() if _panels != null else {
		"available_panels": ["inventory", "character", "map", "journal", "workshop", "help"],
	}
	panels_snapshot["is_open"] = is_panel_open()
	panels_snapshot["active_panel"] = get_active_panel()
	panels_snapshot["world_atlas_waypoint"] = get_world_atlas_waypoint()
	if _field_book != null and not _field_book_profile.is_empty():
		panels_snapshot["equipment"] = _field_book.get_equipment()
		panels_snapshot["character_profile"] = _field_book_profile.duplicate(true)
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
		"schema": "seed_hud_snapshot_v2_historical_freeport",
		"theme": "freeport_at_sundown_a8125030",
		"mode": "combat" if _is_turn_based else "exploration",
		"hud_mode": _hud_mode,
		"developer_mode": _developer_mode == 1,
		"tactical": get_tactical_state(),
		"party": _party_roster.duplicate(true),
		"party_meta": _party_meta.duplicate(true),
		"life_panels": _life_panels.get_panel_snapshot() if (_life_panels != null and is_instance_valid(_life_panels)) else {},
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
			"frame_time_ms": snappedf(_frame_time_ms, 0.01),
			"style_code": _active_style_code,
			"style_name": _active_style_name,
			"quality_tier": _quality_tier_text,
			"clean_hud_hidden": _clean_hud_hidden,
			"player_pos": [_player_pos_cache.x, _player_pos_cache.y, _player_pos_cache.z],
			"heading_deg": _compass_heading_deg,
			"blips": _minimap_blips.duplicate(true),
		},
		"quest_tracker": {
			"chapter_title": _chapter_title_text,
			"active_quests": quest_items,
			"visible_by_default": _quest_popover_visible,
			"objective": _objective_cue.get_objective() if _objective_cue != null else {},
		},
		"vitals_and_buffs": {
			"hp": _hp_val,
			"max_hp": _max_hp_val,
			"stamina": _stamina_val,
			"max_stamina": _max_stamina_val,
			"mana": _mana_val,
			"max_mana": _max_mana_val,
			"buffs": _active_buffs_cache.duplicate(true),
			"vessel_thermal": get_vessel_thermal_cue_state(),
			"race_name_zh": str(cprof.get("race_name_zh", "晨星人类")),
			"main_class_zh": str(cprof.get("main_class_zh", "剑咏者")),
			"sub_prof_zh": str(cprof.get("sub_prof_zh", "锻造工匠")),
			"sub_prof_level": int(cprof.get("sub_prof_level", 2)),
			"level": int(cprof.get("level", 8)),
			"character_tag": _char_tag_text_cache,
			"combat_mode_zh": "回合战术" if _is_turn_based else "实时探索",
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
			"recent_logs": _event_log.recent_messages(),
		},
		"panels": panels_snapshot,
		"camera": cam_info,
		"viewmodel": vm_state,
	}


func _init_freeport_fonts() -> void:
	if OS.has_feature("headless") or DisplayServer.get_name() == "headless":
		_font_display = null
		_font_copy = null
		return
	_font_display = PlayerTheme.make_display_font()
	_font_copy = PlayerTheme.make_copy_font()


func _try_delegate_external_freeport_theme() -> void:
	if _root == null:
		return
	_root.set_meta("freeport_theme", true)
	PlayerTheme.apply_to_control(_root)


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
	_root.visible = not _clean_hud_hidden
	_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	PlayerTheme.apply_to_control(_root)
	add_child(_root)

	_status_vignette = StatusEdgeVignette.new()
	_status_vignette.name = "StatusEdgeVignette"
	_status_vignette.set_anchors_preset(Control.PRESET_FULL_RECT)
	_status_vignette.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_status_vignette.visible = false
	_root.add_child(_status_vignette)

	_popup_layer = Control.new()
	_popup_layer.name = "FloatingPopupLayer"
	_popup_layer.set_anchors_preset(Control.PRESET_FULL_RECT)
	_popup_layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_popup_layer)

	_build_top_left_party_rail_and_status()
	_build_collapsible_quest_popover()
	_build_combat_initiative_ribbon()
	_build_top_right_tools_compass_and_minimap()
	_build_bottom_left_location_pin()
	_build_bottom_center_unified_dock()
	_build_bottom_right_event_log()
	_build_center_reticle_lock_and_toast()
	_build_dark_teal_ots_dialogue_bar()
	_build_game_panels()


func _on_viewport_resized() -> void:
	reflow_for_viewport(_get_logical_viewport_size())


func _build_top_left_party_rail_and_status() -> void:
	## 03_hud_explore.png Top-Left: Vertical Party Portrait Rail + F阶 chip + 初春 | 天气晴朗 capsule.
	_party_rail = VBoxContainer.new()
	_party_rail.name = "TopLeftPartyRail"
	_party_rail.add_theme_constant_override("separation", 5)
	_party_rail.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_party_rail)

	_party_cards.clear()
	_party_hp_bars.clear()
	_party_portraits.clear()
	_rebuild_party_rail_cards()

	# Compact F阶 chip
	_rank_chip = PanelContainer.new()
	_rank_chip.name = "GuildRankChip"
	_rank_chip.add_theme_stylebox_override("panel", _make_plate_style(FIELD_SCRIM, FIELD_RULE, 7.0, 3.0, 2, 1, 3))
	_root.add_child(_rank_chip)
	var r_row := HBoxContainer.new()
	r_row.add_theme_constant_override("separation", 5)
	r_row.alignment = BoxContainer.ALIGNMENT_CENTER
	_rank_chip.add_child(r_row)
	var r_ico := TextureRect.new()
	r_ico.custom_minimum_size = Vector2(14.0, 14.0)
	r_ico.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r_ico.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	r_ico.texture = SeedAtlasIconHelper.get_item_icon("item_guild_plaque_f")
	r_row.add_child(r_ico)
	_rank_label = _make_label("F阶", 12, CC_SALT, true)
	r_row.add_child(_rank_label)

	# Compact season and weather capsule
	_season_capsule = PanelContainer.new()
	_season_capsule.name = "SeasonWeatherCapsule"
	_season_capsule.add_theme_stylebox_override("panel", _make_plate_style(FIELD_SCRIM, FIELD_RULE, 8.0, 3.0, 2, 1, 3))
	_root.add_child(_season_capsule)
	var s_row := HBoxContainer.new()
	s_row.add_theme_constant_override("separation", 6)
	s_row.alignment = BoxContainer.ALIGNMENT_CENTER
	_season_capsule.add_child(s_row)
	var s_ico := TextureRect.new()
	s_ico.custom_minimum_size = Vector2(14.0, 14.0)
	s_ico.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	s_ico.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	s_ico.texture = SeedAtlasIconHelper.get_item_icon("hud_seasons_sun_wheel")
	s_row.add_child(s_ico)
	_season_label = _make_label("初春  天气晴朗", 12, CC_SALT, true)
	_season_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_season_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	s_row.add_child(_season_label)


func _build_collapsible_quest_popover() -> void:
	## Collapsible quest objective card — HIDDEN by default in exploration (zero paper clutter over sky/port!).
	_quest_tracker_panel = PanelContainer.new()
	_quest_tracker_panel.name = "CollapsibleQuestPopover"
	_quest_tracker_panel.visible = false
	_quest_tracker_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var paper_style: StyleBoxFlat = _make_plate_style(CC_PAPER, CC_RUST, 12.0, 9.0, 2, 3, 6)
	_quest_tracker_panel.add_theme_stylebox_override("panel", paper_style)
	_root.add_child(_quest_tracker_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 5)
	_quest_tracker_panel.add_child(vbox)

	_quest_chapter_label = _make_label("第一章 烬冠水脉", 13, CC_RUST, true)
	_quest_chapter_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vbox.add_child(_quest_chapter_label)

	_quest_scroll = ScrollContainer.new()
	_quest_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_quest_scroll.custom_minimum_size = Vector2(0.0, 56.0)
	vbox.add_child(_quest_scroll)

	_quest_objectives_label = _make_label("重启水磨坊水轮", 11, CC_INK)
	_quest_objectives_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_quest_objectives_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_quest_scroll.add_child(_quest_objectives_label)


	_objective_cue = ObjectiveCue.new()
	_root.add_child(_objective_cue)
	_objective_cue.setup(_font_copy)
	_objective_cue.visible = false


func _build_combat_initiative_ribbon() -> void:
	## 04_hud_combat.png Top-Center Initiative Turn Ribbon (STRICTLY hidden in Exploration!).
	_init_ribbon_panel = HBoxContainer.new()
	_init_ribbon_panel.name = "CombatInitiativeRibbon"
	_init_ribbon_panel.visible = false
	_init_ribbon_panel.add_theme_constant_override("separation", 5)
	_init_ribbon_panel.alignment = BoxContainer.ALIGNMENT_CENTER
	_root.add_child(_init_ribbon_panel)

	var round_box := PanelContainer.new()
	round_box.custom_minimum_size = Vector2(42.0, 48.0)
	round_box.add_theme_stylebox_override("panel", _make_plate_style(FIELD_PLATE, FIELD_BRONZE, 4.0, 3.0, 2, 1, 4))
	_init_ribbon_panel.add_child(round_box)
	round_box.tooltip_text = "回合"
	_init_round_label = _make_label(str(_combat_round), 20, CC_OCHRE, true)
	_init_round_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_init_round_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	round_box.add_child(_init_round_label)

	_rebuild_init_ribbon_cards()


func _rebuild_party_rail_cards() -> void:
	if _party_rail == null or not is_instance_valid(_party_rail):
		return
	for child: Node in _party_rail.get_children():
		_party_rail.remove_child(child)
		child.free()
	_party_cards.clear()
	_party_hp_bars.clear()
	_party_portraits.clear()

	var compact: bool = _layout_viewport.x > 0.0 and (_layout_viewport.x < 1160.0 or _layout_viewport.y < 700.0)
	var rail_w: float = 42.0 if compact else 48.0
	var card_h: float = 42.0 if compact else 52.0
	var roster: Array[Dictionary] = []
	if not _party_roster.is_empty():
		roster.assign(_party_roster)
	else:
		roster.assign(PARTY_DEFAULT_ROSTER)
	for i: int in range(roster.size()):
		var mem: Dictionary = roster[i]
		var is_leader: bool = (i == 0)
		var st_low: String = str(mem.get("status", "healthy")).to_lower()
		var distressed: bool = st_low in ["injured", "downed", "dead", "deceased"]
		var card := PanelContainer.new()
		card.name = "PartyPortraitCard_%d" % i
		card.custom_minimum_size = Vector2(rail_w, card_h)
		var border_col: Color = CC_FLAME if distressed else (FIELD_BRONZE if is_leader else FIELD_RULE)
		var st: StyleBoxFlat = _make_plate_style(FIELD_SCRIM, border_col, 2.0, 2.0, 2, 1, 3)
		card.add_theme_stylebox_override("panel", st)
		card.tooltip_text = str(mem.get("full_name", mem.get("name_zh", "同伴")))
		_party_rail.add_child(card)
		_party_cards.append(card)

		var cv := VBoxContainer.new()
		cv.add_theme_constant_override("separation", 2)
		cv.mouse_filter = Control.MOUSE_FILTER_IGNORE
		card.add_child(cv)

		var port_box := Control.new()
		port_box.custom_minimum_size = Vector2(30.0, 28.0)
		port_box.size_flags_vertical = Control.SIZE_EXPAND_FILL
		port_box.clip_contents = true
		port_box.mouse_filter = Control.MOUSE_FILTER_IGNORE
		cv.add_child(port_box)

		var ptr := TextureRect.new()
		ptr.name = "PartyBustPortrait_%d" % i
		ptr.set_anchors_preset(Control.PRESET_FULL_RECT)
		ptr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ptr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		ptr.texture = SeedAtlasIconHelper.get_portrait_texture(str(mem.get("portrait", "hero_human_paladin")))
		ptr.mouse_filter = Control.MOUSE_FILTER_IGNORE
		port_box.add_child(ptr)
		_party_portraits.append(ptr)

		var lv_bg := PanelContainer.new()
		lv_bg.anchor_left = 1.0
		lv_bg.anchor_right = 1.0
		lv_bg.anchor_top = 1.0
		lv_bg.anchor_bottom = 1.0
		lv_bg.offset_left = -22.0
		lv_bg.offset_top = -14.0
		lv_bg.offset_right = 0.0
		lv_bg.offset_bottom = 0.0
		lv_bg.add_theme_stylebox_override("panel", _make_plate_style(CC_NIGHT, Color(0, 0, 0, 0), 3.0, 0.0, 0, 0, 0))
		lv_bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
		port_box.add_child(lv_bg)
		lv_bg.add_child(_make_label("L%d" % int(mem.get("lv", 1)), 10, CC_OCHRE, true))

		var hp_b := _make_bar(CC_HP_FILL, 4.0)
		hp_b.max_value = maxf(1.0, float(mem.get("max_hp", 60.0)))
		hp_b.value = clampf(float(mem.get("hp", 60.0)), 0.0, hp_b.max_value)
		cv.add_child(hp_b)
		_party_hp_bars.append(hp_b)

		var mp_b := _make_bar(CC_VERDIGRIS, 2.0)
		mp_b.max_value = 1.0
		mp_b.value = clampf(float(mem.get("mp", 0.8)), 0.0, 1.0)
		cv.add_child(mp_b)
	_refresh_party_density()


func _rebuild_init_ribbon_cards() -> void:
	if _init_ribbon_panel == null or not is_instance_valid(_init_ribbon_panel):
		return
	var children: Array[Node] = _init_ribbon_panel.get_children()
	for idx: int in range(1, children.size()):
		var ch: Node = children[idx]
		_init_ribbon_panel.remove_child(ch)
		ch.free()

	var roster: Array[Dictionary] = []
	if not _party_roster.is_empty():
		roster.assign(_party_roster)
	else:
		roster.assign(PARTY_DEFAULT_ROSTER)
	for i: int in range(roster.size()):
		var mem: Dictionary = roster[i]
		var card := PanelContainer.new()
		card.custom_minimum_size = Vector2(42.0, 48.0)
		var st: StyleBoxFlat = _make_plate_style(FIELD_PLATE, CC_OCHRE if i == 0 else FIELD_RULE, 1.0, 1.0, 2, 1, 4)
		if i == 0:
			st.border_width_bottom = 3
		card.add_theme_stylebox_override("panel", st)
		_init_ribbon_panel.add_child(card)

		var wrap := Control.new()
		wrap.set_anchors_preset(Control.PRESET_FULL_RECT)
		wrap.clip_contents = true
		card.add_child(wrap)

		var ptr := TextureRect.new()
		ptr.set_anchors_preset(Control.PRESET_FULL_RECT)
		ptr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		ptr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		ptr.texture = SeedAtlasIconHelper.get_portrait_texture(str(mem.get("portrait", "hero_human_paladin")))
		wrap.add_child(ptr)

		var roll_lbl := _make_label(str(mem.get("init_roll", 12)), 10, CC_OCHRE, true)
		roll_lbl.anchor_left = 1.0
		roll_lbl.anchor_right = 1.0
		roll_lbl.offset_left = -16.0
		roll_lbl.offset_right = -2.0
		roll_lbl.offset_top = 1.0
		wrap.add_child(roll_lbl)

		var name_bg := PanelContainer.new()
		name_bg.anchor_top = 1.0
		name_bg.anchor_bottom = 1.0
		name_bg.anchor_left = 0.0
		name_bg.anchor_right = 1.0
		name_bg.offset_top = -17.0
		name_bg.offset_bottom = -3.0
		name_bg.add_theme_stylebox_override("panel", _make_plate_style(Color("#071c25d8"), Color(0, 0, 0, 0), 2.0, 0.0, 0, 0, 0))
		wrap.add_child(name_bg)
		var nl := _make_label(str(mem.get("name_zh", "同伴")), 10, CC_SALT)
		nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		name_bg.add_child(nl)


func _build_top_right_tools_compass_and_minimap() -> void:
	## Common folios, a compass heading and the local map. Coordinates are diagnostic detail.
	_top_right_stack = VBoxContainer.new()
	_top_right_stack.name = "TopRightToolsAndMinimap"
	_top_right_stack.add_theme_constant_override("separation", 6)
	_top_right_stack.alignment = BoxContainer.ALIGNMENT_BEGIN
	_top_right_stack.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_top_right_stack)

	# Row 1: 5 square icon-only buttons + circular brass compass dial
	_icon_bar_row = HBoxContainer.new()
	_icon_bar_row.name = "TopRightIconToolbar"
	_icon_bar_row.add_theme_constant_override("separation", 5)
	_icon_bar_row.alignment = BoxContainer.ALIGNMENT_END
	_icon_bar_row.size_flags_horizontal = Control.SIZE_SHRINK_END
	_top_right_stack.add_child(_icon_bar_row)

	_quick_icon_buttons.clear()
	for entry: Dictionary in MenuShell.ENTRIES:
		var btn := Button.new()
		btn.name = "QuickToolBtn_" + str(entry.glyph)
		btn.text = ""
		btn.tooltip_text = MenuShell.tooltip_for(entry)
		btn.custom_minimum_size = Vector2(38.0, 38.0)
		btn.focus_mode = Control.FOCUS_NONE
		btn.add_theme_stylebox_override("normal", _make_plate_style(FIELD_SCRIM, FIELD_RULE, 0.0, 0.0, 2, 1, 3))
		btn.add_theme_stylebox_override("hover", _make_plate_style(FIELD_INSET, CC_OCHRE, 0.0, 0.0, 2, 1, 3))
		btn.add_theme_stylebox_override("pressed", _make_plate_style(FIELD_INSET, CC_FLAME, 0.0, 0.0, 2, 1, 3))
		btn.pressed.connect(open_panel.bind(str(entry.panel)))
		_icon_bar_row.add_child(btn)
		_quick_icon_buttons.append(btn)

		var icon: AtlasTexture = SeedAtlasIconHelper.get_item_icon(str(entry.icon))
		if icon != null:
			_add_button_icon(btn, icon)
		else:
			var glyph := TopRightGlyphCanvas.new()
			glyph.kind = str(entry.glyph)
			glyph.set_anchors_preset(Control.PRESET_FULL_RECT)
			glyph.mouse_filter = Control.MOUSE_FILTER_IGNORE
			btn.add_child(glyph)

	_brass_compass = BrassCompassDial.new()
	_brass_compass.name = "CircularBrassCompass"
	_brass_compass.custom_minimum_size = Vector2(48.0, 48.0)
	_brass_compass.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_icon_bar_row.add_child(_brass_compass)

	_realm_pill = PanelContainer.new()
	_realm_pill.name = "SharedCoreRealmPill"
	_realm_pill.custom_minimum_size = Vector2(56, 22)
	_realm_pill.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_realm_pill.size_flags_horizontal = Control.SIZE_SHRINK_END
	var rp_s: StyleBoxFlat = _make_plate_style(FIELD_SCRIM, FIELD_RULE, 8.0, 2.0, 2, 1, 3)
	_realm_pill.add_theme_stylebox_override("panel", rp_s)
	_top_right_stack.add_child(_realm_pill)
	_realm_pill_label = _make_label("北", 11, CC_OCHRE, true)
	_realm_pill_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_realm_pill.add_child(_realm_pill_label)

	# Circular local navigation map.
	_minimap_holder = VBoxContainer.new()
	_minimap_holder.name = "CircularMinimapStack"
	_minimap_holder.size_flags_horizontal = Control.SIZE_SHRINK_END
	_minimap_holder.add_theme_constant_override("separation", 3)
	_top_right_stack.add_child(_minimap_holder)

	_minimap_card = Control.new()
	_minimap_card.name = "CircularMinimapWrap"
	_minimap_card.custom_minimum_size = Vector2(138.0, 138.0)
	_minimap_card.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_minimap_holder.add_child(_minimap_card)

	_minimap_canvas = MinimapCanvas.new()
	_minimap_canvas.name = "MinimapRadarCanvas"
	_minimap_canvas.set_anchors_preset(Control.PRESET_FULL_RECT)
	_minimap_canvas.custom_minimum_size = Vector2(136.0, 136.0)
	_minimap_canvas.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_minimap_card.add_child(_minimap_canvas)

	# Crisp 北 / 东 / 南 / 西 labels centered over the 4 circular rim badges
	var cardinal_offsets: Array[Array] = [
		["北", 0.5, 0.0, -7.0, 1.0],
		["东", 1.0, 0.5, -14.0, -7.0],
		["南", 0.5, 1.0, -7.0, -15.0],
		["西", 0.0, 0.5, 1.0, -7.0],
	]
	for co: Array in cardinal_offsets:
		var cl := _make_label(str(co[0]), 9, CC_OCHRE, true)
		cl.anchor_left = float(co[1])
		cl.anchor_right = float(co[1])
		cl.anchor_top = float(co[2])
		cl.anchor_bottom = float(co[2])
		cl.offset_left = float(co[3])
		cl.offset_top = float(co[4])
		cl.offset_right = float(co[3]) + 14.0
		cl.offset_bottom = float(co[4]) + 14.0
		cl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		cl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		_minimap_card.add_child(cl)

	# [F3] / Live Desktop Status Pill — hidden on standalone SeedHud until enabled by live controls or [F3].
	_debug_perf_panel = PanelContainer.new()
	_debug_perf_panel.name = "F3DebugTelemetryPill"
	_debug_perf_panel.visible = false
	_debug_perf_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_debug_perf_panel.size_flags_horizontal = Control.SIZE_SHRINK_END
	var perf_st: StyleBoxFlat = _make_plate_style(FIELD_PLATE, FIELD_BRONZE, 8.0, 3.0, 2, 1, 4)
	perf_st.border_width_top = 1
	perf_st.border_width_right = 1
	perf_st.border_width_bottom = 1
	_debug_perf_panel.add_theme_stylebox_override("panel", perf_st)
	_top_right_stack.add_child(_debug_perf_panel)
	var perf_column := VBoxContainer.new()
	perf_column.add_theme_constant_override("separation", 1)
	_debug_perf_panel.add_child(perf_column)
	_perf_pill_label = _make_label("60 FPS  16.7 ms  Style B  High", 10, CC_SALT)
	_perf_pill_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	perf_column.add_child(_perf_pill_label)
	_minimap_coords_label = _make_label("124, 713", 10, CC_MIST)
	_minimap_coords_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	perf_column.add_child(_minimap_coords_label)


func _build_bottom_left_location_pin() -> void:
	_location_pin_panel = PanelContainer.new()
	_location_pin_panel.name = "BottomLeftLocationPin"
	_location_pin_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var lp_s: StyleBoxFlat = _make_plate_style(FIELD_SCRIM, FIELD_RULE, 9.0, 3.0, 3, 1, 3)
	_location_pin_panel.add_theme_stylebox_override("panel", lp_s)
	_root.add_child(_location_pin_panel)

	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 7)
	_location_pin_panel.add_child(row)

	var pin_dot := ColorRect.new()
	pin_dot.custom_minimum_size = Vector2(4.0, 4.0)
	pin_dot.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	pin_dot.color = CC_OCHRE
	pin_dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
	row.add_child(pin_dot)

	_location_pin_label = _make_label(_district_name_text, 12, CC_SALT, true)
	_location_pin_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_location_pin_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	row.add_child(_location_pin_label)


func _build_bottom_center_unified_dock() -> void:
	_hotbar_holder = VBoxContainer.new()
	_hotbar_holder.name = "BottomCenterUnifiedDock"
	_hotbar_holder.alignment = BoxContainer.ALIGNMENT_END
	_hotbar_holder.add_theme_constant_override("separation", 4)
	_hotbar_holder.grow_horizontal = Control.GROW_DIRECTION_BOTH
	_hotbar_holder.grow_vertical = Control.GROW_DIRECTION_BEGIN
	_hotbar_holder.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_hotbar_holder)

	# A world-space affordance in screen coordinates stays near the aiming point.
	_interact_panel = PanelContainer.new()
	_interact_panel.name = "InteractPromptPill"
	_interact_panel.visible = false
	_interact_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_interact_panel.add_theme_stylebox_override("panel", _make_plate_style(FIELD_PLATE, FIELD_BRONZE, 8.0, 5.0, 3, 1, 4))
	_root.add_child(_interact_panel)

	var prompt_row := HBoxContainer.new()
	prompt_row.add_theme_constant_override("separation", 8)
	prompt_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_interact_panel.add_child(prompt_row)

	var keycap := PanelContainer.new()
	keycap.custom_minimum_size = Vector2(22.0, 21.0)
	keycap.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	keycap.mouse_filter = Control.MOUSE_FILTER_IGNORE
	keycap.add_theme_stylebox_override("panel", _make_plate_style(CC_OCHRE, Color("#ffe6bd"), 5.0, 1.0, 2, 0, 0))
	prompt_row.add_child(keycap)

	_interact_keycap_label = _make_label("E", 11, CC_NIGHT, true)
	_interact_keycap_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	keycap.add_child(_interact_keycap_label)

	_interact_label = _make_label("", 13, CC_SALT)
	_interact_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_interact_label.max_lines_visible = 2
	_interact_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_interact_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_interact_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	prompt_row.add_child(_interact_label)

	_dock_cue_row = HBoxContainer.new()
	_dock_cue_row.name = "DockCueChipRow"
	_dock_cue_row.visible = false
	_dock_cue_row.alignment = BoxContainer.ALIGNMENT_CENTER
	_dock_cue_row.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_dock_cue_row.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
	_dock_cue_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_hotbar_holder.add_child(_dock_cue_row)

	_bucket_meter = PanelContainer.new()
	_bucket_meter.name = "SelectedBucketMeter"
	_bucket_meter.visible = false
	_bucket_meter.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_bucket_meter.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_bucket_meter.add_theme_stylebox_override("panel", _make_plate_style(FIELD_PLATE, FIELD_RULE, 6.0, 2.0, 2, 1, 3))
	_dock_cue_row.add_child(_bucket_meter)
	var bucket_row := HBoxContainer.new()
	bucket_row.alignment = BoxContainer.ALIGNMENT_CENTER
	bucket_row.add_theme_constant_override("separation", 6)
	bucket_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_bucket_meter.add_child(bucket_row)
	_bucket_liters_bar = _make_bar(CC_MANA_FILL, 5.0)
	_bucket_liters_bar.max_value = 28.0
	_bucket_liters_bar.value = 0.0
	_bucket_liters_bar.custom_minimum_size = Vector2(60.0, 5.0)
	_bucket_liters_bar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	bucket_row.add_child(_bucket_liters_bar)
	_bucket_label = _make_label("0.0 L", 10, CC_SALT)
	_bucket_label.custom_minimum_size.x = 39.0
	_bucket_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	bucket_row.add_child(_bucket_label)

	_vessel_thermal_chip = PanelContainer.new()
	_vessel_thermal_chip.name = "VesselThermalCueChip"
	_vessel_thermal_chip.visible = false
	_vessel_thermal_chip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_vessel_thermal_chip.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_dock_cue_row.add_child(_vessel_thermal_chip)
	var vt_row := HBoxContainer.new()
	vt_row.alignment = BoxContainer.ALIGNMENT_CENTER
	vt_row.add_theme_constant_override("separation", PlayerTheme.SPACE_XS)
	vt_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_vessel_thermal_chip.add_child(vt_row)
	_vessel_thermal_icon = StatusBadgeChip.new()
	_vessel_thermal_icon.name = "VesselThermalGlyph"
	_vessel_thermal_icon.custom_minimum_size = Vector2(16.0, 16.0)
	_vessel_thermal_icon.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_vessel_thermal_icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vt_row.add_child(_vessel_thermal_icon)
	_vessel_thermal_label = _make_label("", PlayerTheme.FONT_CAPTION, CC_SALT)
	PlayerTheme.configure_single_line_label(_vessel_thermal_label, false)
	vt_row.add_child(_vessel_thermal_label)
	PlayerTheme.style_status_pill(_vessel_thermal_chip, _vessel_thermal_label, "", CC_VERDIGRIS, true)

	# Turn resources rise above the dock only in TacticalTurns.
	_tactical_strip = TacticalStrip.new()
	_tactical_strip.visible = false
	_tactical_strip.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_hotbar_holder.add_child(_tactical_strip)

	# Unified Slim Dark Dock
	_hotbar_dock = PanelContainer.new()
	_hotbar_dock.name = "UnifiedActionDock"
	_hotbar_dock.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	var dock_s: StyleBoxFlat = _make_plate_style(FIELD_PLATE, FIELD_BRONZE, 6.0, 5.0, 4, 1, 5)
	_hotbar_dock.add_theme_stylebox_override("panel", dock_s)
	_hotbar_holder.add_child(_hotbar_dock)

	_dock_hbox = HBoxContainer.new()
	_dock_hbox.name = "UnifiedDockRow"
	_dock_hbox.alignment = BoxContainer.ALIGNMENT_CENTER
	_dock_hbox.add_theme_constant_override("separation", 10)
	_hotbar_dock.add_child(_dock_hbox)

	# Left Wing inside dock: Leader WebP Bust Portrait + Crimson HP bar + Thin Stamina/Mana bar
	var left_wing := HBoxContainer.new()
	left_wing.name = "DockLeaderVitalsWing"
	left_wing.add_theme_constant_override("separation", 8)
	left_wing.alignment = BoxContainer.ALIGNMENT_CENTER
	_dock_hbox.add_child(left_wing)

	_dock_portrait_frame = PanelContainer.new()
	_dock_portrait_frame.clip_contents = true
	_dock_portrait_frame.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_dock_portrait_frame.add_theme_stylebox_override("panel", _make_plate_style(FIELD_INSET, FIELD_RULE, 1.0, 1.0, 4, 1, 0))
	left_wing.add_child(_dock_portrait_frame)

	_leader_portrait_rect = TextureRect.new()
	_leader_portrait_rect.name = "LeaderBustPortrait"
	_leader_portrait_rect.custom_minimum_size = Vector2(38.0, 38.0)
	_leader_portrait_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_leader_portrait_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_leader_portrait_rect.texture = SeedAtlasIconHelper.get_portrait_texture("hero_dwarf_ranger")
	_dock_portrait_frame.add_child(_leader_portrait_rect)

	_dock_vitals = VBoxContainer.new()
	_dock_vitals.custom_minimum_size = Vector2(102.0, 0.0)
	_dock_vitals.add_theme_constant_override("separation", 3)
	_dock_vitals.alignment = BoxContainer.ALIGNMENT_CENTER
	left_wing.add_child(_dock_vitals)

	_leader_combat_header = _make_label("Lv.8 索林·铜砧", 11, CC_OCHRE, true)
	_leader_combat_header.visible = false
	_leader_combat_header.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_dock_vitals.add_child(_leader_combat_header)

	var hp_wrap := Control.new()
	hp_wrap.custom_minimum_size = Vector2(0.0, 16.0)
	_dock_vitals.add_child(hp_wrap)

	_hp_bar = _make_bar(CC_HP_FILL, 16.0, CC_HP_BG)
	_hp_bar.set_anchors_preset(Control.PRESET_FULL_RECT)
	_hp_bar.max_value = 74.0
	_hp_bar.value = 62.0
	hp_wrap.add_child(_hp_bar)

	_hp_label = _make_label("62/74", 11, CC_SALT, true)
	_hp_label.set_anchors_preset(Control.PRESET_FULL_RECT)
	_hp_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_hp_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_hp_label.add_theme_color_override("font_outline_color", FIELD_OUTLINE)
	_hp_label.add_theme_constant_override("outline_size", 3)
	hp_wrap.add_child(_hp_label)

	var sub_bars := HBoxContainer.new()
	sub_bars.add_theme_constant_override("separation", 3)
	_dock_vitals.add_child(sub_bars)
	_stamina_bar = _make_bar(CC_VERDIGRIS, 3.0)
	_stamina_bar.max_value = _max_stamina_val
	_stamina_bar.value = _stamina_val
	_stamina_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sub_bars.add_child(_stamina_bar)
	_mana_bar = _make_bar(CC_MANA_FILL, 3.0)
	_mana_bar.max_value = _max_mana_val
	_mana_bar.value = _mana_val
	_mana_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sub_bars.add_child(_mana_bar)

	_status_strip_wrap = Control.new()
	_status_strip_wrap.name = "ActiveStatusStripWrap"
	_status_strip_wrap.custom_minimum_size = Vector2(0.0, 20.0)
	_status_strip_wrap.visible = false
	_status_strip_wrap.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_dock_vitals.add_child(_status_strip_wrap)

	_status_badge_strip = HBoxContainer.new()
	_status_badge_strip.name = "ActiveStatusBadgeStrip"
	_status_badge_strip.set_anchors_preset(Control.PRESET_FULL_RECT)
	_status_badge_strip.add_theme_constant_override("separation", 3)
	_status_badge_strip.alignment = BoxContainer.ALIGNMENT_BEGIN
	_status_badge_strip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_status_strip_wrap.add_child(_status_badge_strip)

	# Zero-footprint compatibility node keeping localized primary status text accessible to headless audits.
	_buff_summary_label = _make_label("", 10, CC_MIST)
	_buff_summary_label.name = "ActiveStatusSummary"
	_buff_summary_label.visible = false
	_buff_summary_label.modulate = Color(1.0, 1.0, 1.0, 0.0)
	_buff_summary_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_buff_summary_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_status_strip_wrap.add_child(_buff_summary_label)

	# Center Wing inside dock: 9 Square Hotbar Slots with REAL 3D micro-voxel AtlasTexture PNGs
	_hotbar_row = HBoxContainer.new()
	_hotbar_row.name = "HotbarRow9"
	_hotbar_row.alignment = BoxContainer.ALIGNMENT_CENTER
	_hotbar_row.add_theme_constant_override("separation", 4)
	_dock_hbox.add_child(_hotbar_row)

	_hotbar_panels.clear()
	_hotbar_buttons.clear()
	_hotbar_icons.clear()
	_hotbar_num_labels.clear()
	_hotbar_pips.clear()
	_slot_idle_style = _make_plate_style(FIELD_INSET, FIELD_RULE, 2.0, 2.0, 2, 1, 0)
	_slot_active_style = _make_plate_style(Color("#42352c"), CC_FLAME, 2.0, 2.0, 2, 2, 0)
	_slot_active_style.set_border_width_all(2)
	var keycap_style: StyleBoxFlat = _make_plate_style(FIELD_PLATE, FIELD_RULE, 2.0, 0.0, 2, 1, 0)
	var slot_hover: StyleBoxFlat = _make_plate_style(Color.TRANSPARENT, CC_OCHRE, 0.0, 0.0, 2, 1, 0)

	for i: int in range(HOTBAR_DEFS.size()):
		var slot_num: int = i + 1
		var def: Dictionary = HOTBAR_DEFS[i]
		var slot_panel := PanelContainer.new()
		slot_panel.name = "HotbarSlot_%d" % slot_num
		slot_panel.custom_minimum_size = Vector2(38.0, 38.0)
		slot_panel.clip_contents = true
		slot_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_panel.add_theme_stylebox_override("panel", _slot_idle_style)
		_hotbar_row.add_child(slot_panel)

		var icon_rect := TextureRect.new()
		icon_rect.name = "VoxelAtlasIcon_%d" % slot_num
		icon_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
		icon_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		icon_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		icon_rect.texture = SeedAtlasIconHelper.get_item_icon(str(def["id"]))
		icon_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_panel.add_child(icon_rect)

		var overlay := Control.new()
		overlay.set_anchors_preset(Control.PRESET_FULL_RECT)
		overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
		slot_panel.add_child(overlay)

		var key_badge := PanelContainer.new()
		key_badge.add_theme_stylebox_override("panel", keycap_style)
		key_badge.mouse_filter = Control.MOUSE_FILTER_IGNORE
		overlay.add_child(key_badge)
		var num_lbl := _make_label(str(slot_num), 9, CC_SALT)
		key_badge.add_child(num_lbl)

		var pip := ColorRect.new()
		pip.name = "SlotReadinessPip"
		pip.mouse_filter = Control.MOUSE_FILTER_IGNORE
		pip.anchor_left = 1.0
		pip.anchor_right = 1.0
		pip.anchor_top = 1.0
		pip.anchor_bottom = 1.0
		pip.offset_left = -7.0
		pip.offset_top = -7.0
		pip.offset_right = -2.0
		pip.offset_bottom = -2.0
		var pip_kind: String = str(def.get("pip", "none"))
		pip.visible = (pip_kind != "none")
		pip.color = CC_OCHRE if pip_kind == "amber" else (CC_MANA_FILL if pip_kind == "water" else CC_VERDIGRIS)
		overlay.add_child(pip)

		var btn := Button.new()
		btn.name = "HotbarButton_%d" % slot_num
		btn.flat = true
		btn.set_anchors_preset(Control.PRESET_FULL_RECT)
		btn.focus_mode = Control.FOCUS_NONE
		btn.tooltip_text = "%s [%d]" % [str(def["name"]), slot_num]
		btn.add_theme_stylebox_override("hover", slot_hover)
		btn.pressed.connect(_on_hotbar_slot_clicked.bind(slot_num))
		slot_panel.add_child(btn)

		_hotbar_panels.append(slot_panel)
		_hotbar_buttons.append(btn)
		_hotbar_icons.append(icon_rect)
		_hotbar_num_labels.append(num_lbl)
		_hotbar_pips.append(pip)

	_explore_right_wing = HBoxContainer.new()
	_explore_right_wing.name = "ExploreQuickActionChips"
	_explore_right_wing.add_theme_constant_override("separation", 4)
	_dock_hbox.add_child(_explore_right_wing)

	var mount_btn := _make_dock_action_btn("mount", "骑乘")
	mount_btn.pressed.connect(func() -> void: show_toast("坐骑呼哨待命", 1.8))
	_explore_right_wing.add_child(mount_btn)

	var plus_btn := _make_dock_action_btn("backpack", "打开行囊 [I]")
	plus_btn.pressed.connect(open_panel.bind("inventory"))
	_explore_right_wing.add_child(plus_btn)

	var turn_btn := _make_dock_action_btn("hourglass", "切换回合战术 [T]")
	turn_btn.pressed.connect(_on_turn_mode_clicked)
	_explore_right_wing.add_child(turn_btn)

	_combat_end_turn_btn = Button.new()
	_combat_end_turn_btn.name = "EndTurnMedallionButton"
	_combat_end_turn_btn.text = "结束回合"
	_combat_end_turn_btn.visible = false
	_combat_end_turn_btn.custom_minimum_size = Vector2(66.0, 48.0)
	_combat_end_turn_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_combat_end_turn_btn.focus_mode = Control.FOCUS_NONE
	if _font_display != null:
		_combat_end_turn_btn.add_theme_font_override("font", _font_display)
	_combat_end_turn_btn.add_theme_font_size_override("font_size", 11)
	_combat_end_turn_btn.add_theme_color_override("font_color", CC_SALT)
	_combat_end_turn_btn.add_theme_stylebox_override("normal", _make_plate_style(CC_RUST, FIELD_BRONZE, 4.0, 4.0, 18, 1, 3))
	_combat_end_turn_btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST_HOVER, CC_OCHRE, 4.0, 4.0, 18, 1, 3))
	_combat_end_turn_btn.pressed.connect(func() -> void:
		_combat_round += 1
		_set_label_text(_init_round_label, str(_combat_round))
		end_turn_requested.emit()
	)
	_dock_hbox.add_child(_combat_end_turn_btn)


func _make_dock_action_btn(icon_id: String, hint: String) -> Button:
	var btn := Button.new()
	btn.name = "DockAction_" + icon_id
	btn.tooltip_text = hint
	btn.custom_minimum_size = Vector2(36.0, 36.0)
	btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	btn.focus_mode = Control.FOCUS_NONE
	if _font_copy != null:
		btn.add_theme_font_override("font", _font_copy)
	btn.add_theme_font_size_override("font_size", 12)
	btn.add_theme_color_override("font_color", CC_SALT)
	btn.add_theme_color_override("font_hover_color", CC_OCHRE)
	btn.add_theme_stylebox_override("normal", _make_plate_style(FIELD_INSET, FIELD_RULE, 2.0, 2.0, 2, 1, 0))
	btn.add_theme_stylebox_override("hover", _make_plate_style(FIELD_INSET, CC_OCHRE, 2.0, 2.0, 2, 1, 0))
	var icon: AtlasTexture = SeedAtlasIconHelper.get_item_icon(icon_id)
	if icon != null:
		_add_button_icon(btn, icon)
	else:
		btn.text = hint.left(2)
	_explore_action_buttons.append(btn)
	return btn


func _add_button_icon(button: Button, texture: AtlasTexture) -> void:
	var sprite := TextureRect.new()
	sprite.name = "VoxelIcon"
	sprite.texture = texture
	sprite.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	sprite.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	sprite.mouse_filter = Control.MOUSE_FILTER_IGNORE
	button.add_child(sprite)
	sprite.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	sprite.offset_left = 4.0
	sprite.offset_top = 4.0
	sprite.offset_right = -4.0
	sprite.offset_bottom = -4.0


func _on_turn_mode_clicked() -> void:
	if _bound_player != null and is_instance_valid(_bound_player) and _bound_player.has_method("toggle_combat_mode") and _bound_player.has_method("is_turn_based_mode"):
		_bound_player.call("toggle_combat_mode")
		set_combat_mode(bool(_bound_player.call("is_turn_based_mode")))
	else:
		set_combat_mode(not _is_turn_based)


func _build_bottom_right_event_log() -> void:
	_root.add_child(_event_log)
	_event_log.setup(_font_copy, _font_display)
	_event_log.expanded_changed.connect(_on_event_log_expanded)
	_event_sources.received.connect(push_log)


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
	_toast_panel.add_theme_stylebox_override("panel", _make_plate_style(FIELD_PLATE, FIELD_BRONZE, 10.0, 5.0, 3, 1, 4))
	_root.add_child(_toast_panel)

	_toast_label = _make_label("", 12, CC_SALT)
	_toast_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_toast_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_toast_label.max_lines_visible = 2
	_toast_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_toast_panel.add_child(_toast_label)

	_lock_panel = PanelContainer.new()
	_lock_panel.name = "TargetLockPanel"
	_lock_panel.anchor_left = 0.5
	_lock_panel.anchor_right = 0.5
	_lock_panel.visible = false
	_lock_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var lock_s: StyleBoxFlat = _make_plate_style(FIELD_PLATE, FIELD_BRONZE, 10.0, 5.0, 3, 1, 4)
	_lock_panel.add_theme_stylebox_override("panel", lock_s)
	_root.add_child(_lock_panel)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 3)
	_lock_panel.add_child(vbox)
	var hdr := HBoxContainer.new()
	vbox.add_child(hdr)
	_lock_name_label = _make_label("", 13, CC_SALT, true)
	_lock_name_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_lock_name_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	hdr.add_child(_lock_name_label)
	_lock_status_label = _make_label("", 11, CC_OCHRE)
	_lock_status_label.custom_minimum_size.x = 84.0
	_lock_status_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_lock_status_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	hdr.add_child(_lock_status_label)
	_lock_hp_bar = _make_bar(CC_HP_FILL, 8.0)
	vbox.add_child(_lock_hp_bar)

	_lock_reticle = PanelContainer.new()
	_lock_reticle.name = "TargetReticle"
	_lock_reticle.custom_minimum_size = Vector2(36.0, 36.0)
	_lock_reticle.visible = false
	_lock_reticle.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_lock_reticle.add_theme_stylebox_override("panel", _make_plate_style(Color.TRANSPARENT, CC_OCHRE, 2.0, 2.0, 18, 1, 2))
	_lock_reticle.size = Vector2(36.0, 36.0)
	var rlbl := _make_label("+", 16, CC_OCHRE)
	rlbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rlbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	rlbl.add_theme_color_override("font_outline_color", FIELD_OUTLINE)
	rlbl.add_theme_constant_override("outline_size", 3)
	_lock_reticle.add_child(rlbl)
	_root.add_child(_lock_reticle)


func _build_dark_teal_ots_dialogue_bar() -> void:
	## Exact dialogue.css parity: Bottom-center dark deep-teal over-the-shoulder bar
	## (width: min(1020px, 96%), max-height: 172px, #091c25fa -> #12303af5, 3px flame #ff855e left bar).
	_dialogue_panel = PanelContainer.new()
	_dialogue_panel.name = "NpcDialogueBar"
	_dialogue_panel.visible = false
	_dialogue_panel.grow_vertical = Control.GROW_DIRECTION_BEGIN
	var dlg_s: StyleBoxFlat = PlayerTheme.ots_plate(Vector2(14.0, 10.0))
	dlg_s.set_corner_radius_all(0)
	dlg_s.shadow_size = 14
	_dialogue_panel.add_theme_stylebox_override("panel", dlg_s)
	_root.add_child(_dialogue_panel)

	var outer_vbox := VBoxContainer.new()
	outer_vbox.add_theme_constant_override("separation", 8)
	_dialogue_panel.add_child(outer_vbox)

	# Top Row: Speaker Portrait + Speaker Badge (Name/Demeanor/Role) | Spoken Line Center | Close Medallion
	var top_row := HBoxContainer.new()
	top_row.add_theme_constant_override("separation", 12)
	top_row.alignment = BoxContainer.ALIGNMENT_CENTER
	outer_vbox.add_child(top_row)

	var port_frame := PanelContainer.new()
	port_frame.custom_minimum_size = Vector2(50.0, 50.0)
	port_frame.clip_contents = true
	port_frame.add_theme_stylebox_override("panel", _make_plate_style(CC_SEA, CC_OCHRE, 1.0, 1.0, 2, 1, 0))
	top_row.add_child(port_frame)

	_dialogue_portrait_rect = TextureRect.new()
	_dialogue_portrait_rect.name = "DialogueSpeakerPortrait"
	_dialogue_portrait_rect.custom_minimum_size = Vector2(48.0, 48.0)
	_dialogue_portrait_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_dialogue_portrait_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	_dialogue_portrait_rect.texture = SeedAtlasIconHelper.get_portrait_texture("npc_homestead_farmer")
	port_frame.add_child(_dialogue_portrait_rect)

	_dialogue_speaker_col = VBoxContainer.new()
	_dialogue_speaker_col.custom_minimum_size = Vector2(152.0, 0.0)
	_dialogue_speaker_col.add_theme_constant_override("separation", 2)
	top_row.add_child(_dialogue_speaker_col)

	_dialogue_speaker_label = _make_label("磨坊监工托马斯", 15, CC_OCHRE, true)
	_dialogue_speaker_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_dialogue_speaker_col.add_child(_dialogue_speaker_label)

	var dem_bg := PanelContainer.new()
	dem_bg.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	dem_bg.add_theme_stylebox_override("panel", _make_plate_style(FIELD_INSET, FIELD_RULE, 5.0, 1.0, 3, 1, 0))
	_dialogue_demeanor_label = _make_label("友善", 11, CC_VERDIGRIS)
	_dialogue_demeanor_label.custom_minimum_size.x = 60.0
	_dialogue_demeanor_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	dem_bg.add_child(_dialogue_demeanor_label)
	_dialogue_speaker_col.add_child(dem_bg)

	_dialogue_meta_label = _make_label("灰帆港磨坊公会", 11, CC_MIST)
	_dialogue_meta_label.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_dialogue_speaker_col.add_child(_dialogue_meta_label)

	_dialogue_scroll = ScrollContainer.new()
	_dialogue_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_dialogue_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO
	_dialogue_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_dialogue_scroll.custom_minimum_size = Vector2(100.0, 58.0)
	top_row.add_child(_dialogue_scroll)

	_dialogue_line_label = _make_label("", 16, CC_SALT, true)
	_dialogue_line_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_dialogue_line_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_dialogue_scroll.add_child(_dialogue_line_label)

	_dialogue_close_btn = _make_close_medallion_button(close_npc_dialogue)
	top_row.add_child(_dialogue_close_btn)

	_dialogue_choices_scroll = ScrollContainer.new()
	_dialogue_choices_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_dialogue_choices_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO
	outer_vbox.add_child(_dialogue_choices_scroll)

	_dialogue_choices_row = HFlowContainer.new()
	_dialogue_choices_row.name = "DialogueChipsBar"
	_dialogue_choices_row.add_theme_constant_override("h_separation", 6)
	_dialogue_choices_row.add_theme_constant_override("v_separation", 6)
	_dialogue_choices_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_dialogue_choices_scroll.add_child(_dialogue_choices_row)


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
	_panels.race_selected.connect(func(rid: String) -> void:
		if not _character_race_locked:
			race_selected.emit(rid)
	)
	_panels.equipment_changed.connect(func(s: String, item_id: String) -> void: equipment_changed.emit(s, item_id))
	_panels.profession_changed.connect(_on_panel_profession_changed)

	_field_book = FieldBookScript.new()
	_field_book.display_font = _font_display
	_field_book.copy_font = _font_copy
	_field_book.hide()
	_root.add_child(_field_book)
	_field_book.action_requested.connect(func(action: Dictionary) -> void: field_book_action_requested.emit(action))
	_world_map = WorldMapScript.new()
	_world_map.display_font = _font_display
	_world_map.copy_font = _font_copy
	_world_map.hide()
	_root.add_child(_world_map)
	_world_map.waypoint_selected.connect(_on_map_waypoint_selected)
	_world_map.fast_travel_requested.connect(_on_map_fast_travel_requested)

	_life_panels = LifePanelsScript.new() as LifePanels
	_life_panels.name = "SeedLifePanels"
	_life_panels.visible = false
	_life_panels.bind_player({"player_id": "player_hero"})
	_life_panels.close_requested.connect(close_life_panels)
	_root.add_child(_life_panels)


func _on_map_fast_travel_requested(district_id: String) -> void:
	close_panels()
	district_fast_travel_requested.emit(district_id)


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
		{"id": "q_hydro_mill", "title": "重启水磨坊水轮", "detail": "开启水闸推动水轮磨粉，并用橡木水桶接水倒入蓝石槽", "completed": false},
		{"id": "q_capital_tour", "title": "巡行灰帆港六大城区", "detail": "开启舆图浏览港湾、集市、公会台地与王城穹顶", "completed": false},
	]
	configure_districts(_district_entries)
	update_compass(18.0, _player_pos_cache)
	update_minimap(_player_pos_cache, 18.0, _active_district_id, _minimap_blips)
	_refresh_quest_tracker_card(_quests_cache)
	_refresh_character_tag()
	_refresh_season_capsule()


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
		h_deg = fposmod(float(_bound_player.call("get_heading_degrees")), 360.0)
	var p_pos: Vector3 = (_bound_player as Node3D).global_position if _bound_player is Node3D else _player_pos_cache
	var heading_delta: float = wrapf(h_deg - _compass_heading_deg, -180.0, 180.0)
	if absf(heading_delta) > 0.25 or p_pos.distance_squared_to(_player_pos_cache) > 0.16:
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


func _refresh_season_capsule() -> void:
	if _season_label != null:
		var clock_parts: PackedStringArray = _clock_text.rsplit(" ", true, 1)
		var clock_display: String = clock_parts[-1] if not clock_parts.is_empty() else "初春"
		var w_part: String = _weather_text if not _weather_text.is_empty() else "天气晴朗"
		_set_label_text(_season_label, "%s  %s" % [clock_display, w_part])
		_season_capsule.tooltip_text = "%s\n%s" % [_clock_text, _env_status_text_cache]


func _refresh_character_tag() -> void:
	var cprof: Dictionary = _panels.get_character_profile() if _panels != null else {}
	var race_zh: String = str(cprof.get("race_name_zh", "晨星人类"))
	var cls_zh: String = str(cprof.get("main_class_zh", "剑咏者"))
	var lvl: int = int(cprof.get("level", 8))
	var prof_zh: String = str(cprof.get("sub_prof_zh", "锻造工匠"))
	var plvl: int = int(cprof.get("sub_prof_level", 2))
	_char_tag_text_cache = "%s  %s Lv.%d  %s Lv.%d" % [race_zh, cls_zh, lvl, prof_zh, plvl]
	_set_label_text(_leader_combat_header, "%s Lv.%d" % [cls_zh, lvl])


func _refresh_leader_portrait() -> void:
	var tex: Texture2D = SeedAtlasIconHelper.get_portrait_texture(_active_race_id)
	if tex == null:
		return
	if _leader_portrait_rect != null:
		_leader_portrait_rect.texture = tex
	if not _party_portraits.is_empty() and _party_portraits[0] != null:
		_party_portraits[0].texture = tex


func _sanitize_quest_text(raw: String) -> String:
	var txt: String = PlayerTheme.sanitize_copy(raw)
	txt = txt.replace("水/火/冰术 [3/4/5]", "水术/火术或精铁矿镐")
	txt = txt.replace("水/火/冰术[3/4/5]", "水术/火术或精铁矿镐")
	txt = txt.replace("Rust 权威水力核算", "水磨坊水力记录")
	txt = txt.replace("0 J 守恒误差", "运转顺畅")
	txt = txt.replace("0 模糊滤镜", "")
	return txt.strip_edges()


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


## Only open objectives reach the field; finished ones live in the journal.
func _refresh_quest_tracker_card(quests: Array[Dictionary]) -> void:
	if _quest_objectives_label == null:
		return
	var lines: PackedStringArray = PackedStringArray()
	var first_title: String = ""
	var first_detail: String = ""
	for q: Dictionary in quests:
		if lines.size() >= 3:
			break
		if bool(q.get("completed", false)):
			continue
		var title: String = str(q.get("title", "委托"))
		var detail: String = str(q.get("detail", ""))
		if lines.is_empty():
			first_title = title
			first_detail = detail
			lines.append(title if detail.is_empty() else "%s\n%s" % [title, detail])
		else:
			lines.append(title)
	_quest_objectives_label.text = "\n".join(lines) if not lines.is_empty() else "自由探索灰帆自由港"
	if _objective_cue != null and _objective_cue.set_objective(first_title, first_detail):
		_refresh_world_context()
		_place_objective_cue()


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
	if _hotbar_panels.is_empty() or _presented_slot == _active_slot:
		return
	if _presented_slot > 0:
		var prev: int = _presented_slot - 1
		_hotbar_panels[prev].add_theme_stylebox_override("panel", _slot_idle_style)
		_hotbar_num_labels[prev].add_theme_color_override("font_color", CC_SALT)
	var current: int = _active_slot - 1
	_hotbar_panels[current].add_theme_stylebox_override("panel", _slot_active_style)
	_hotbar_num_labels[current].add_theme_color_override("font_color", CC_OCHRE)
	_presented_slot = _active_slot


func _on_hotbar_slot_clicked(slot_num: int) -> void:
	if slot_num < 1 or slot_num > _available_hotbar_slots:
		return
	set_active_hotbar_slot(slot_num, not hotbar_slot_selected.has_connections())
	hotbar_slot_selected.emit(slot_num)
	if slot_num == 8 and get_active_panel() != "map":
		open_panel("map")


func _on_panels_visibility_changed(is_open: bool, panel_name: String) -> void:
	if is_open:
		match panel_name:
			"inventory", "character":
				_mount_live_panel(_field_book)
				var avatar: Node3D = null
				if is_instance_valid(_bound_player):
					avatar = _bound_player.get_node_or_null("AvatarVisual") as Node3D
				_field_book.open_page(panel_name, avatar, str(_field_book_profile.get("portrait_id", _active_race_id)))
			"map":
				_mount_live_panel(_world_map)
				_world_map.open_atlas()
	_set_world_hud_visibility(not is_open and not is_station_workshop_open() and not _dialogue_open and not _customizer_open)
	modal_visibility_changed.emit(is_open, panel_name)


func _mount_live_panel(page: Control) -> void:
	var host: Control = _panels.get_active_panel_root()
	if host == null:
		return
	for child: Node in host.get_children():
		if child is Control and child != page:
			(child as Control).hide()
	var banner := host.get_parent().get_node_or_null("FreeportOmenBanner") as Control
	if banner != null:
		banner.hide()
	if page.get_parent() != host:
		page.reparent(host, false)
	page.show()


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
			btn.text = str(ch["label"])
			btn.tooltip_text = btn.text
			btn.custom_minimum_size = Vector2(126.0, 34.0)
			btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			btn.clip_text = true
			_style_ots_dialogue_chip(btn, i == 0)
			btn.pressed.connect(_on_dialogue_choice_pressed.bind(str(ch["id"])))
			_dialogue_choices_row.add_child(btn)
	if _dialogue_choices_scroll != null:
		_dialogue_choices_scroll.scroll_vertical = 0


func _style_ots_dialogue_chip(btn: Button, is_primary: bool) -> void:
	if _font_copy != null:
		btn.add_theme_font_override("font", _font_copy)
	btn.add_theme_font_size_override("font_size", 12)
	btn.add_theme_color_override("font_color", CC_SALT)
	btn.add_theme_color_override("font_hover_color", CC_SALT)
	btn.add_theme_color_override("font_pressed_color", CC_SALT)
	var bg: Color = CC_RUST if is_primary else CC_SHOAL
	btn.add_theme_stylebox_override("normal", _make_plate_style(bg, Color(0, 0, 0, 0), 10.0, 5.0, 2, 0, 0))
	btn.add_theme_stylebox_override("hover", _make_plate_style(CC_RUST, CC_OCHRE, 10.0, 5.0, 2, 1, 0))
	btn.add_theme_stylebox_override("pressed", _make_plate_style(CC_RUST_HOVER, CC_FLAME, 10.0, 5.0, 2, 1, 0))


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


func _set_label_text(label: Label, value: String) -> void:
	if label != null and label.text != value:
		label.text = value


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


func _make_bar(fill_color: Color, height_px: float = 8.0, bg_col: Color = PlayerTheme.TRACK_BG) -> ProgressBar:
	var bar := ProgressBar.new()
	bar.min_value = 0.0
	bar.max_value = 100.0
	bar.value = 100.0
	bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	PlayerTheme.style_meter_bar(bar, fill_color, bg_col, height_px, 0)
	bar.add_theme_stylebox_override("background", PlayerTheme.plate(bg_col, Color.TRANSPARENT, Vector2.ZERO, 0, 0))
	bar.add_theme_stylebox_override("fill", PlayerTheme.plate(fill_color, Color.TRANSPARENT, Vector2.ZERO, 0, 0))
	return bar


func _make_plate_style(bg_color: Color, border_color: Color, pad_x: float = 10.0, pad_y: float = 7.0, radius: int = 2, border_left_w: int = 1, shadow_sz: int = 6) -> StyleBoxFlat:
	var style := PlayerTheme.plate(bg_color, border_color, Vector2(pad_x, pad_y), radius, 1 if border_left_w > 0 else 0)
	style.border_width_left = border_left_w
	if shadow_sz > 0:
		style.shadow_size = shadow_sz
		style.shadow_color = CC_LIFT_SHADOW
		style.shadow_offset = Vector2(0.0, 3.0)
	return style

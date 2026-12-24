extends Control

## Turn resources for TacticalTurns: action pips, bonus pips and a movement
## rail. Shape and color carry the meaning, so the strip has no captions.

const Tokens := preload("res://scripts/player_ui/freeport_player_theme.gd")
const PIP := 12.0
const GAP := 5.0
const GROUP_GAP := 12.0
const RAIL_W := 88.0
const RAIL_H := 4.0
const PAD := Vector2(10.0, 7.0)
const PLATE := Color("#071c25e6")
const SPENT := Color("#2e4a50")

var action := 1
var max_action := 1
var bonus := 1
var max_bonus := 1
var movement := 9.0
var max_movement := 9.0


func _init() -> void:
	name = "TacticalActionStrip"
	mouse_filter = MOUSE_FILTER_PASS
	_refresh_size()


func set_resources(action_left: int, action_max: int, bonus_left: int, bonus_max: int, move_left: float, move_max: float) -> void:
	var a_max := clampi(action_max, 0, 6)
	var b_max := clampi(bonus_max, 0, 4)
	var m_max := maxf(0.0, move_max)
	var a := clampi(action_left, 0, a_max)
	var b := clampi(bonus_left, 0, b_max)
	var m := clampf(move_left, 0.0, m_max)
	if a == action and a_max == max_action and b == bonus and b_max == max_bonus and m == movement and m_max == max_movement:
		return
	action = a
	max_action = a_max
	bonus = b
	max_bonus = b_max
	movement = m
	max_movement = m_max
	tooltip_text = "%d/%d  %d/%d  %.1f m" % [action, max_action, bonus, max_bonus, movement]
	_refresh_size()
	queue_redraw()


func get_resources() -> Dictionary:
	return {
		"action": action, "max_action": max_action, "bonus": bonus, "max_bonus": max_bonus,
		"movement": movement, "max_movement": max_movement,
	}


func _refresh_size() -> void:
	var pips := float(max_action + max_bonus)
	var width := PAD.x * 2.0 + pips * PIP + maxf(0.0, pips - 2.0) * GAP + GROUP_GAP * 2.0 + RAIL_W
	custom_minimum_size = Vector2(width, PIP + PAD.y * 2.0)


func _draw() -> void:
	draw_style_box(Tokens.plate(PLATE, Tokens.HAIRLINE, Vector2.ZERO, 3), Rect2(Vector2.ZERO, size))
	var x := PAD.x
	var cy := size.y * 0.5
	for i: int in range(max_action):
		var fill := Tokens.VERDIGRIS if i < action else SPENT
		draw_circle(Vector2(x + PIP * 0.5, cy), PIP * 0.5, fill)
		x += PIP + GAP
	x += GROUP_GAP - GAP
	for i: int in range(max_bonus):
		var fill := Tokens.OCHRE if i < bonus else SPENT
		var c := Vector2(x + PIP * 0.5, cy)
		var r := PIP * 0.55
		draw_colored_polygon(PackedVector2Array([c + Vector2(0, -r), c + Vector2(r, 0), c + Vector2(0, r), c + Vector2(-r, 0)]), fill)
		x += PIP + GAP
	x += GROUP_GAP - GAP
	var rail := Rect2(x, cy - RAIL_H * 0.5, RAIL_W, RAIL_H)
	draw_rect(rail, SPENT)
	var ratio := movement / max_movement if max_movement > 0.0 else 0.0
	draw_rect(Rect2(rail.position, Vector2(RAIL_W * ratio, RAIL_H)), Tokens.FLAME)

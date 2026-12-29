extends Control
## Transparent title ornaments drawn independently of the key art and localized text.

const Tokens = preload("res://themes/freeport_sundown_tokens.gd")
const PlayerTheme = preload("res://scripts/player_ui/freeport_player_theme.gd")

enum Ornament { CROWN, RULE, FOCUS }

@export var ornament: Ornament = Ornament.CROWN

var _crown: Texture2D


func _ready() -> void:
	mouse_filter = MOUSE_FILTER_IGNORE
	resized.connect(queue_redraw)
	if ornament == Ornament.CROWN:
		_crown = Tokens.load_crown_mark_texture(3.0)


func _draw() -> void:
	match ornament:
		Ornament.CROWN:
			_draw_crown()
		Ornament.RULE:
			_draw_rule()
		Ornament.FOCUS:
			var center := size * 0.5
			var radius := clampf(size.x * 0.285, 4.0, 8.0)
			_draw_lozenge(center, radius, PlayerTheme.OCHRE)
			draw_colored_polygon(_lozenge(center, radius * 0.56), PlayerTheme.FLAME)


func _draw_crown() -> void:
	var unit := minf(size.y / 74.0, size.x / 265.0)
	var center := Vector2(size.x * 0.5, size.y * 0.78)
	_draw_rail(center, 44.0 * unit)
	for side: float in [-1.0, 1.0]:
		var curve := Curve2D.new()
		curve.add_point(Vector2(39 * side, -1))
		curve.add_point(Vector2(65 * side, -17), Vector2(-13 * side, -1), Vector2(13 * side, 0))
		curve.add_point(Vector2(82 * side, -9), Vector2(1 * side, -5), Vector2(-1 * side, 6))
		curve.add_point(Vector2(68 * side, -9), Vector2(1 * side, 5), Vector2(-1 * side, -4))
		curve.add_point(Vector2(74 * side, -12))
		var curl := PackedVector2Array()
		for point: Vector2 in curve.get_baked_points():
			curl.append(center + point * unit)
		draw_polyline(curl, PlayerTheme.BRASS, maxf(1.0, 1.15 * unit), true)
		var outer := PackedVector2Array([
			center + Vector2(60 * side, 0) * unit,
			center + Vector2(88 * side, -8) * unit,
			center + Vector2(110 * side, -2) * unit,
		])
		draw_polyline(outer, PlayerTheme.COPPER, 1.0, true)
	if _crown != null:
		var crest_size := Vector2(88, 74) * unit
		var crest_pos := Vector2(center.x - crest_size.x * 0.5, size.y - crest_size.y)
		draw_texture_rect(_crown, Rect2(crest_pos + Vector2(0, 2), crest_size), false, PlayerTheme.BEVEL)
		draw_texture_rect(_crown, Rect2(crest_pos, crest_size), false)


func _draw_rule() -> void:
	var center := size * 0.5
	_draw_rail(center, 20.0)
	_draw_lozenge(center, 6.0, PlayerTheme.BRASS)
	_draw_lozenge(center + Vector2(-10, 0), 3.0, PlayerTheme.COPPER)
	_draw_lozenge(center + Vector2(10, 0), 3.0, PlayerTheme.COPPER)


func _draw_rail(center: Vector2, gap: float) -> void:
	var edge := maxf(0.0, size.x * 0.5 - 9.0)
	if edge <= gap:
		return
	for side: float in [-1.0, 1.0]:
		var outside := center + Vector2(edge * side, 0)
		var inside := center + Vector2(gap * side, 0)
		draw_line(outside + Vector2.DOWN, inside + Vector2.DOWN, PlayerTheme.BEVEL, 1.0, true)
		draw_line(outside, inside, PlayerTheme.COPPER, 1.0, true)
		_draw_lozenge(outside, 3.0, PlayerTheme.BRASS)


func _draw_lozenge(center: Vector2, radius: float, color: Color) -> void:
	var points := _lozenge(center, radius)
	points.append(points[0])
	draw_polyline(points, color, 1.0, true)


func _lozenge(center: Vector2, radius: float) -> PackedVector2Array:
	return PackedVector2Array([
		center + Vector2(0, -radius),
		center + Vector2(radius, 0),
		center + Vector2(0, radius),
		center + Vector2(-radius, 0),
	])

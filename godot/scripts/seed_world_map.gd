extends VBoxContainer
## Cartography over authored X/Z positions. The atlas and the city inset use
## the same world coordinates, with north at -Z.

signal waypoint_selected(place: Dictionary)
signal fast_travel_requested(district_id: String)

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")

const PAPER := PlayerTheme.PAPER_FACING
const INK := PlayerTheme.INK
const RULE := PlayerTheme.BRASS_MUTED
const NIGHT := PlayerTheme.NIGHT
const MIST := PlayerTheme.MIST
const SEA := PlayerTheme.SEA
const OCHRE := PlayerTheme.OCHRE
const RUST := PlayerTheme.RUST
const BIOME_LABELS := {
	"coastal_bay": "海湾", "wildflower_meadow": "花草原", "whispering_forest": "密林",
	"terracotta_canyon": "赤岩峡谷", "alpine_snowpeak": "雪岭", "highland_steppe": "高原草地", "marsh_fen": "沼泽",
}
const KIND_LABELS := {"capital": "城邦", "town": "驿镇", "district": "城区"}

class MapSheet extends Control:
	signal pin_selected(id: String)

	const BIOME_TINT := {
		"alpine_snowpeak": Color("#f6eee0"), "whispering_forest": Color("#839274"),
		"wildflower_meadow": Color("#a8a36c"), "terracotta_canyon": Color("#b68766"),
		"highland_steppe": Color("#ac9c75"), "marsh_fen": Color("#789785"),
	}
	var copy_font: Font
	var bounds := Rect2(Vector2(-500.0, -500.0), Vector2(1000.0, 1000.0))
	var places: Array[Dictionary] = []
	var belts: Array[Dictionary] = []
	var rivers: Array[Dictionary] = []
	var roads: Array[Dictionary] = []
	var selected_id: String = ""
	var waypoint: Dictionary = {}
	var player: Vector2 = Vector2.ZERO
	var heading: float = 0.0
	var player_known: bool = false
	var show_routes: bool = true
	var zoom: float = 1.0
	var center: Vector2 = Vector2.ZERO
	var _pressed: bool = false
	var _press_button: MouseButton
	var _press_pos: Vector2 = Vector2.ZERO
	var _dragged: bool = false
	var _pin_labels: Dictionary = {}

	func _ready() -> void:
		name = "AtlasSheet"
		clip_contents = true
		mouse_force_pass_scroll_events = false
		mouse_default_cursor_shape = Control.CURSOR_DRAG
		custom_minimum_size.y = 345.0
		size_flags_horizontal = Control.SIZE_EXPAND_FILL
		size_flags_vertical = Control.SIZE_EXPAND_FILL
		resized.connect(queue_redraw)

	func reset_view() -> void:
		zoom = 1.0
		center = bounds.get_center()
		_pressed = false
		queue_redraw()

	func zoom_at(factor: float, pivot: Vector2) -> void:
		var before: Vector2 = _world_pos(pivot)
		zoom = clampf(zoom * factor, 1.0, 12.0)
		center += before - _world_pos(pivot)
		center = center.clamp(bounds.position, bounds.end)
		queue_redraw()

	func map_pos(world: Vector2) -> Vector2:
		return size * 0.5 + (world - center) * _scale()

	func _world_pos(local: Vector2) -> Vector2:
		return center + (local - size * 0.5) / _scale()

	func _scale() -> float:
		var inset: Vector2 = (size - Vector2(84.0, 74.0)).max(Vector2.ONE)
		return minf(inset.x / bounds.size.x, inset.y / bounds.size.y) * zoom

	func _gui_input(event: InputEvent) -> void:
		if event is InputEventMouseButton:
			var button := event as InputEventMouseButton
			if button.pressed and button.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
				zoom_at(1.23 if button.button_index == MOUSE_BUTTON_WHEEL_UP else 1.0 / 1.23, button.position)
				accept_event()
			elif button.pressed and button.button_index in [MOUSE_BUTTON_LEFT, MOUSE_BUTTON_MIDDLE]:
				_pressed = true
				_press_button = button.button_index
				_press_pos = button.position
				_dragged = false
				accept_event()
			elif not button.pressed and _pressed and button.button_index == _press_button:
				_pressed = false
				if not _dragged and _press_button == MOUSE_BUTTON_LEFT:
					var pin: String = _pin_at(button.position)
					if not pin.is_empty():
						pin_selected.emit(pin)
				accept_event()
		elif event is InputEventMouseMotion and _pressed:
			var motion := event as InputEventMouseMotion
			if not _dragged and motion.position.distance_to(_press_pos) < 4.0:
				return
			center = (center - motion.relative / _scale()).clamp(bounds.position, bounds.end)
			_dragged = true
			queue_redraw()
			accept_event()

	func _pin_at(at: Vector2) -> String:
		var match_id: String = ""
		var nearest: float = 17.0
		for place: Dictionary in places:
			var point: Vector2 = map_pos(place["point"])
			var distance: float = point.distance_to(at)
			if distance < nearest:
				nearest = distance
				match_id = place["id"]
		if not match_id.is_empty():
			return match_id
		for id: Variant in _pin_labels:
			if (_pin_labels[id] as Rect2).has_point(at):
				return str(id)
		return ""

	func _draw() -> void:
		var frame := Rect2(Vector2.ZERO, size)
		draw_rect(frame, Color("#d6c5a2"))
		draw_rect(frame.grow(-4.0), PAPER)
		var ink_sheet := Rect2(map_pos(bounds.position), bounds.size * _scale())
		draw_rect(ink_sheet, Color("#d6caac"))
		_draw_graticule()
		for belt: Dictionary in belts:
			var path: PackedVector2Array = _project_path(belt)
			if path.size() >= 2:
				var width: float = clampf(float(belt.get("width_m", 0.0)) * _scale(), 5.0, size.y * 0.4)
				var color: Color = BIOME_TINT.get(belt.get("biome_id", ""), Color("#988c70"))
				var margin: Color = color.lerp(Color("#d6caac"), 0.49)
				_draw_belt(path, width, margin, color)
				_draw_biome_symbols(path, width, str(belt.get("biome_id", "")))
				var middle: Vector2 = path[floori(path.size() * 0.5)]
				_draw_text(str(belt.get("name", "")), middle + Vector2(8.0, -18.0), 12, INK.lerp(color, 0.22))
		for river: Dictionary in rivers:
			var path: PackedVector2Array = _project_path(river)
			if path.size() >= 2:
				var width: float = maxf(2.5, float(river.get("width_m", 0.0)) * _scale())
				draw_polyline(path, Color("#e1dabb"), width + 3.0, true)
				draw_polyline(path, Color("#648992"), width, true)
				if zoom > 1.6:
					var middle: Vector2 = path[floori(path.size() * 0.5)]
					_draw_text(str(river.get("name", "")), middle + Vector2(6.0, -5.0), 12, Color("#355964"))
		if show_routes:
			for road: Dictionary in roads:
				var path: PackedVector2Array = _project_path(road)
				for i: int in range(1, path.size()):
					draw_line(path[i - 1], path[i], Color("#f2dbab"), 3.5, true)
					draw_dashed_line(path[i - 1], path[i], Color("#805e45"), 1.4, 4.0, true, true)
				if path.size() >= 2 and zoom > 1.6:
					var middle: Vector2 = path[floori(path.size() * 0.5)]
					_draw_text(str(road.get("name", "")), middle + Vector2(6.0, -7.0), 12, Color("#694a37"))
		_draw_pins(frame)
		_draw_navigation(frame)
		draw_rect(frame.grow(-4.0), RULE, false, 1.0)
		draw_rect(frame.grow(-9.0), Color("#8e76516b"), false, 1.0)

	func _draw_graticule() -> void:
		var step: float = _scale_distance(100.0)
		var world_min: Vector2 = _world_pos(Vector2.ZERO).max(bounds.position)
		var world_max: Vector2 = _world_pos(size).min(bounds.end)
		var ink := Color("#605d5228")
		for x: int in range(ceili(world_min.x / step), floori(world_max.x / step) + 1):
			var p: float = map_pos(Vector2(float(x) * step, 0.0)).x
			draw_line(Vector2(p, 10.0), Vector2(p, size.y - 10.0), ink)
		for z: int in range(ceili(world_min.y / step), floori(world_max.y / step) + 1):
			var p: float = map_pos(Vector2(0.0, float(z) * step)).y
			draw_line(Vector2(10.0, p), Vector2(size.x - 10.0, p), ink)

	func _draw_belt(path: PackedVector2Array, width: float, margin: Color, tint: Color) -> void:
		for i: int in range(1, path.size()):
			draw_line(path[i - 1], path[i], margin, width, true)
		for p: Vector2 in path:
			draw_circle(p, width * 0.5, margin, true, -1.0, true)
		var center_tint: Color = margin.lerp(tint, 0.42)
		for i: int in range(1, path.size()):
			draw_line(path[i - 1], path[i], center_tint, width * 0.66, true)
		for p: Vector2 in path:
			draw_circle(p, width * 0.33, center_tint, true, -1.0, true)

	func _draw_biome_symbols(path: PackedVector2Array, width: float, biome: String) -> void:
		if width < 16.0:
			return
		var stroke: Color = Color("#55523f65")
		var visible_area := Rect2(Vector2.ZERO, size).grow(10.0)
		for segment: int in range(1, path.size()):
			var start: Vector2 = path[segment - 1]
			var finish: Vector2 = path[segment]
			var tangent: Vector2 = (finish - start).normalized()
			var normal := Vector2(-tangent.y, tangent.x)
			var steps: int = clampi(int(start.distance_to(finish) / maxf(24.0, width * 0.24)), 1, 45)
			for i: int in range(steps):
				var width_offset: float = width * 0.23 * sin(float(i + segment) * 2.3)
				var point: Vector2 = start.lerp(finish, (i + 0.5) / steps) + normal * width_offset
				if not visible_area.has_point(point):
					continue
				match biome:
					"alpine_snowpeak", "terracotta_canyon":
						draw_polyline(PackedVector2Array([point + Vector2(-7, 3), point + Vector2(0, -6), point + Vector2(6, 3)]), stroke, 1.1, true)
					"whispering_forest":
						draw_polyline(PackedVector2Array([point + Vector2(-4, 2), point + Vector2(0, -6), point + Vector2(4, 2), point + Vector2(-4, 2)]), stroke, 1.0, true)
						draw_line(point + Vector2(0, 2), point + Vector2(0, 5), stroke)
					_:
						draw_line(point + Vector2(-3, 2), point + Vector2(1, -1), stroke)
						draw_line(point + Vector2(2, 3), point + Vector2(6, 1), stroke)

	func _draw_pins(frame: Rect2) -> void:
		_pin_labels.clear()
		var occupied: Array[Rect2] = []
		for place: Dictionary in places:
			var point: Vector2 = map_pos(place["point"])
			if not frame.grow(-9.0).has_point(point):
				continue
			var active: bool = place["id"] == selected_id
			var capital: bool = place["kind"] == "capital"
			var radius: float = 7.0 if capital else 5.0
			if active:
				draw_arc(point, 13.0, 0.0, TAU, 24, RUST, 2.0, true)
			_draw_diamond(point, radius + 2.0, PAPER)
			_draw_diamond(point, radius, RUST if active else INK)
			if capital:
				draw_circle(point, 2.0, OCHRE, true, -1.0, true)
		for place: Dictionary in places:
			if place["id"] == selected_id:
				_draw_pin_label(place, frame, occupied, true)
				break
		for place: Dictionary in places:
			if place["id"] != selected_id:
				_draw_pin_label(place, frame, occupied, false)

	func _draw_pin_label(place: Dictionary, frame: Rect2, occupied: Array[Rect2], active: bool) -> void:
		var point: Vector2 = map_pos(place["point"])
		if not frame.grow(-9.0).has_point(point):
			return
		var name_text: String = place["name"]
		var font: Font = copy_font if copy_font != null else ThemeDB.fallback_font
		var label_w: float = font.get_string_size(name_text, HORIZONTAL_ALIGNMENT_LEFT, -1.0, 13).x + 12.0
		var left: float = clampf(point.x - label_w * 0.5, 12.0, maxf(12.0, size.x - label_w - 12.0))
		var label_rect := Rect2(Vector2(left, point.y + 13.0), Vector2(label_w, 22.0))
		if label_rect.end.y > size.y - 10.0:
			label_rect.position.y = point.y - 35.0
		for taken: Rect2 in occupied:
			if taken.grow(2.0).intersects(label_rect):
				return
		draw_rect(label_rect, RUST if active else Color("#203337ee"))
		draw_rect(label_rect, RULE.lightened(0.15), false, 1.0)
		_draw_text(name_text, label_rect.position + Vector2(6.0, 15.0), 13, Color("#fff4d9"))
		_pin_labels[place["id"]] = label_rect
		occupied.append(label_rect)

	func _draw_navigation(frame: Rect2) -> void:
		if player_known:
			var point: Vector2 = map_pos(player)
			if frame.grow(-8.0).has_point(point):
				var direction: Vector2 = Vector2.UP.rotated(deg_to_rad(heading))
				var side := Vector2(-direction.y, direction.x)
				draw_circle(point, 10.0, PAPER, true, -1.0, true)
				draw_colored_polygon(PackedVector2Array([point + direction * 12.0, point - direction * 7.0 + side * 5.0, point - direction * 7.0 - side * 5.0]), Color("#1f6e75"))
		if not waypoint.is_empty():
			var world_pos: Vector3 = waypoint["world_position"]
			if bounds.has_point(Vector2(world_pos.x, world_pos.z)):
				var point: Vector2 = map_pos(Vector2(world_pos.x, world_pos.z))
				if frame.grow(-8.0).has_point(point):
					_draw_diamond(point + Vector2(10.0, -12.0), 7.0, Color("#483621"))
					_draw_diamond(point + Vector2(10.0, -12.0), 4.7, OCHRE)
		var rose := Vector2(size.x - 35.0, 39.0)
		draw_circle(rose, 17.0, Color("#e7d9b8d9"), true, -1.0, true)
		draw_circle(rose, 16.0, RULE, false, 1.0, true)
		draw_colored_polygon(PackedVector2Array([rose + Vector2(0, -14), rose + Vector2(-5, 9), rose, rose + Vector2(5, 9)]), INK)
		_draw_text("N", rose + Vector2(-5.0, -20.0), 12, INK)
		var edge := Vector2(19.0, size.y - 21.0)
		var distance: float = _scale_distance(65.0)
		var length: float = distance * _scale()
		draw_line(edge, edge + Vector2(length, 0.0), INK, 2.0)
		draw_line(edge + Vector2(0.0, -4.0), edge + Vector2(0.0, 4.0), INK, 1.0)
		draw_line(edge + Vector2(length, -4.0), edge + Vector2(length, 4.0), INK, 1.0)
		_draw_text("%d m" % int(distance), edge + Vector2(0.0, -7.0), 11, INK)

	func _scale_distance(target_px: float) -> float:
		var target: float = maxf(1.0, target_px / _scale())
		var multiple: float = pow(10.0, floorf(log(target) / log(10.0)))
		return (5.0 if target >= 5.0 * multiple else (2.0 if target >= 2.0 * multiple else 1.0)) * multiple

	func _project_path(feature: Dictionary) -> PackedVector2Array:
		var out := PackedVector2Array()
		for raw: Variant in feature.get("points", []):
			if raw is Array and raw.size() >= 2:
				out.append(map_pos(Vector2(float(raw[0]), float(raw[1]))))
		return out

	func _draw_diamond(point: Vector2, radius: float, color: Color) -> void:
		draw_colored_polygon(PackedVector2Array([point + Vector2.UP * radius, point + Vector2.RIGHT * radius, point + Vector2.DOWN * radius, point + Vector2.LEFT * radius]), color)

	func _draw_text(value: String, at: Vector2, font_size: int, tint: Color) -> void:
		if not value.is_empty():
			draw_string(copy_font if copy_font != null else ThemeDB.fallback_font, at, value, HORIZONTAL_ALIGNMENT_LEFT, -1.0, font_size, tint)


var display_font: Font
var copy_font: Font
var _atlas: Dictionary = {}
var _sites: Array[Dictionary] = []
var _districts: Array[Dictionary] = []
var _selection: Dictionary = {}
var _waypoint: Dictionary = {}
var _shown_places: Array[Dictionary] = []
var _view: String = "world"
var _filter: String = "all"
var _district_id: String = ""
var _player_pos: Vector3 = Vector3.ZERO
var _player_known: bool = false

var _sheet: MapSheet
var _canvas_row: BoxContainer
var _world_button: Button
var _local_button: Button
var _place_picker: OptionButton
var _filter_row: HFlowContainer
var _filter_buttons: Dictionary = {}
var _routes_button: Button
var _place_name: Label
var _place_kind: Label
var _place_facts: Label
var _waypoint_status: Label
var _mark_btn: Button
var _travel_btn: Button


func _ready() -> void:
	name = "SeedWorldMap"
	size_flags_horizontal = Control.SIZE_EXPAND_FILL
	PlayerTheme.apply_to_control(self)
	if display_font == null:
		display_font = PlayerTheme.get_display_font()
	if copy_font == null:
		copy_font = PlayerTheme.get_copy_font()
	add_theme_constant_override("separation", PlayerTheme.SPACE_MD)
	add_child(_label("世界舆图", PlayerTheme.FONT_H1, OCHRE, true))
	_build_controls()
	_build_sheet()
	_reset_layer()
	resized.connect(_reflow)
	_reflow()


func configure_atlas(atlas: Dictionary) -> void:
	if atlas == _atlas:
		return
	_atlas = atlas.duplicate(true)
	_selection.clear()
	_filter = "all"
	if not _waypoint.is_empty():
		_waypoint = {}
		_sheet.waypoint = {}
		waypoint_selected.emit({})
	_sites.clear()
	for site: Dictionary in _records(atlas.get("sites", [])):
		if str(site.get("id", "")).is_empty() or not site.has("x") or not site.has("z"):
			continue
		site["kind"] = str(site.get("kind", "town"))
		site["name"] = str(site.get("name", site["id"]))
		site["point"] = Vector2(float(site["x"]), float(site["z"]))
		site["world_position"] = Vector3(float(site["x"]), float(site.get("elevation_m", 0.0)), float(site["z"]))
		_sites.append(site)
	_view = "world" if not _sites.is_empty() else "local"
	_reset_layer()


func configure_districts(districts: Array[Dictionary]) -> void:
	_districts.clear()
	for entry: Dictionary in districts:
		var where: Variant = entry.get("pos", null)
		var id: String = str(entry.get("id", ""))
		if id.is_empty() or not where is Vector3:
			continue
		var district := entry.duplicate(true)
		district["name"] = str(entry.get("name", id))
		district["kind"] = "district"
		district["point"] = Vector2(where.x, where.z)
		district["world_position"] = where
		district["elevation_m"] = where.y
		_districts.append(district)
	if _sites.is_empty() or _view == "local":
		_reset_layer()


func set_player_pose(position_world: Vector3, heading_deg: float, district_id: String) -> void:
	if _player_known and _player_pos.is_equal_approx(position_world) and is_equal_approx(_sheet.heading, heading_deg) and district_id == _district_id:
		return
	_player_known = true
	_player_pos = position_world
	_district_id = district_id
	_sheet.player = Vector2(position_world.x, position_world.z)
	_sheet.heading = heading_deg
	_sheet.player_known = true
	if is_visible_in_tree():
		_sheet.queue_redraw()
		_refresh_place_card()


func open_atlas() -> void:
	if _selection.is_empty():
		_select_initial_place()
	_sheet.queue_redraw()
	_refresh_place_card()


func get_waypoint() -> Dictionary:
	return _waypoint.duplicate(true)


func _build_controls() -> void:
	var modes := HFlowContainer.new()
	modes.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	modes.add_theme_constant_override("v_separation", PlayerTheme.SPACE_SM)
	add_child(modes)
	_world_button = _button("各地城镇")
	_world_button.pressed.connect(_set_view.bind("world"))
	modes.add_child(_world_button)
	_local_button = _button("灰帆港区")
	_local_button.pressed.connect(_set_view.bind("local"))
	modes.add_child(_local_button)
	_filter_row = HFlowContainer.new()
	_filter_row.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	_filter_row.add_theme_constant_override("v_separation", PlayerTheme.SPACE_SM)
	modes.add_child(_filter_row)
	for pair: Array in [["all", "全部"], ["capital", "城邦"], ["town", "驿镇"]]:
		var button := _button(pair[1])
		button.pressed.connect(_set_filter.bind(pair[0]))
		_filter_row.add_child(button)
		_filter_buttons[pair[0]] = button
	_routes_button = _button("商道")
	_routes_button.tooltip_text = "显示或隐藏商道"
	_routes_button.toggle_mode = true
	_routes_button.button_pressed = true
	_routes_button.toggled.connect(_set_routes_visible)
	_filter_row.add_child(_routes_button)


func _build_sheet() -> void:
	_canvas_row = BoxContainer.new()
	_canvas_row.add_theme_constant_override("separation", 10)
	add_child(_canvas_row)
	_sheet = MapSheet.new()
	_sheet.copy_font = copy_font
	_sheet.pin_selected.connect(_select_place)
	_canvas_row.add_child(_sheet)
	var details := PanelContainer.new()
	details.custom_minimum_size.x = 228.0
	details.add_theme_stylebox_override("panel", PlayerTheme.glass_plate(Vector2(14.0, 12.0), Color.TRANSPARENT, PlayerTheme.RADIUS_MD, true))
	_canvas_row.add_child(details)
	var col := VBoxContainer.new()
	col.add_theme_constant_override("separation", PlayerTheme.SPACE_SM)
	details.add_child(col)
	_place_picker = OptionButton.new()
	_place_picker.name = "AtlasPlacePicker"
	_place_picker.clip_text = true
	PlayerTheme.style_option_button(_place_picker, PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	_place_picker.item_selected.connect(_select_place_index)
	if copy_font != null:
		_place_picker.add_theme_font_override("font", copy_font)
		_place_picker.get_popup().add_theme_font_override("font", copy_font)
	col.add_child(_place_picker)
	_place_name = _label("选择地点", 20, OCHRE, true)
	col.add_child(_place_name)
	_place_kind = _label("", 14, MIST)
	col.add_child(_place_kind)
	col.add_child(PlayerTheme.make_divider())
	_place_facts = _label("", 14, PAPER)
	col.add_child(_place_facts)
	_waypoint_status = _label("", 13, OCHRE)
	col.add_child(_waypoint_status)
	var spacer := Control.new()
	spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	col.add_child(spacer)
	_mark_btn = _button("设为航点")
	_mark_btn.name = "AtlasWaypointButton"
	_mark_btn.pressed.connect(_toggle_waypoint)
	col.add_child(_mark_btn)
	_travel_btn = _button("前往城区")
	_travel_btn.name = "AtlasTravelButton"
	PlayerTheme.style_button(_travel_btn, &"primary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	_travel_btn.pressed.connect(_request_travel)
	col.add_child(_travel_btn)
	var foot := HFlowContainer.new()
	foot.add_theme_constant_override("h_separation", PlayerTheme.SPACE_SM)
	add_child(foot)
	for pair: Array in [["−", 1.0 / 1.23], ["＋", 1.23]]:
		var button := _button(pair[0])
		button.custom_minimum_size.x = PlayerTheme.CONTROL_H
		button.tooltip_text = "放大" if float(pair[1]) > 1.0 else "缩小"
		button.pressed.connect(_zoom_center.bind(pair[1]))
		foot.add_child(button)
	var reset_button := _button("全图")
	reset_button.pressed.connect(_sheet.reset_view)
	foot.add_child(reset_button)


func _set_view(view: String) -> void:
	if _view == view:
		return
	_view = view
	_filter = "all"
	_selection.clear()
	_reset_layer()


func _set_filter(filter: String) -> void:
	_filter = filter
	_refresh_pins()


func _set_routes_visible(enabled: bool) -> void:
	_sheet.show_routes = enabled
	_sheet.queue_redraw()


func _reset_layer() -> void:
	var world_view: bool = _view == "world" and not _sites.is_empty()
	var places: Array[Dictionary] = []
	if world_view:
		places.assign(_sites)
	else:
		places.assign(_districts)
	_sheet.bounds = _place_bounds(places)
	if world_view:
		var raw: Variant = _atlas.get("bounds", [])
		if raw is Array and raw.size() == 4:
			var position: Vector2 = Vector2(raw[0], raw[1])
			var extent: Vector2 = Vector2(raw[2], raw[3]) - position
			if extent.x > 0.0 and extent.y > 0.0:
				_sheet.bounds = Rect2(position, extent)
	_sheet.belts.clear()
	_sheet.roads.clear()
	_sheet.rivers.clear()
	if world_view:
		_sheet.belts = _records(_atlas.get("belts", []))
		_sheet.roads = _records(_atlas.get("roads", []))
		_sheet.rivers = _records(_atlas.get("rivers", []))
	_sheet.reset_view()
	_world_button.disabled = _sites.is_empty()
	_local_button.disabled = _districts.is_empty()
	_style_tab(_world_button, world_view)
	_style_tab(_local_button, not world_view)
	_filter_row.visible = world_view
	_refresh_pins()


func _refresh_pins() -> void:
	var world_view: bool = _view == "world" and not _sites.is_empty()
	var source: Array[Dictionary] = []
	if world_view:
		source.assign(_sites)
	else:
		source.assign(_districts)
	_shown_places.clear()
	_place_picker.clear()
	var prior: String = str(_selection.get("id", ""))
	_selection = {}
	for place: Dictionary in source:
		if _filter != "all" and _filter != place["kind"]:
			continue
		_shown_places.append(place)
		_place_picker.add_item(str(place["name"]))
	_sheet.places = _shown_places.duplicate()
	for key: Variant in _filter_buttons:
		_style_tab(_filter_buttons[key], key == _filter)
	_select_place(prior)
	if _selection.is_empty():
		_select_initial_place()
	_place_picker.disabled = _shown_places.is_empty()
	_refresh_place_card()
	_sheet.queue_redraw()


func _select_initial_place() -> void:
	if _shown_places.is_empty():
		return
	var nearest: Dictionary = _shown_places[0]
	if _player_known:
		var nearest_distance: float = INF
		for place: Dictionary in _shown_places:
			if place["id"] == _district_id:
				nearest = place
				break
			var point: Vector2 = place["point"]
			var distance: float = _sheet.player.distance_squared_to(point)
			if distance < nearest_distance:
				nearest = place
				nearest_distance = distance
	_select_place(str(nearest["id"]))


func _select_place_index(index: int) -> void:
	if index >= 0 and index < _shown_places.size():
		_select_place(str(_shown_places[index]["id"]))


func _select_place(id: String) -> void:
	for i: int in range(_shown_places.size()):
		if id == _shown_places[i]["id"]:
			_selection = _shown_places[i].duplicate(true)
			_place_picker.select(i)
			_refresh_place_card()
			_sheet.queue_redraw()
			return


func _refresh_place_card() -> void:
	var active: bool = not _selection.is_empty()
	var id: String = str(_selection.get("id", ""))
	var kind: String = str(_selection.get("kind", ""))
	_sheet.selected_id = id
	_place_name.text = PlayerTheme.humanize_identifier(str(_selection.get("name", "没有已登记地点")))
	var details := PackedStringArray()
	var title: String = str(KIND_LABELS.get(kind, PlayerTheme.humanize_identifier(kind)))
	var biome: String = str(_selection.get("biome_id", ""))
	if BIOME_LABELS.has(biome):
		title += "  " + str(BIOME_LABELS[biome])
	elif not biome.is_empty():
		title += "  " + PlayerTheme.humanize_identifier(biome)
	_place_kind.text = title
	if active:
		var position_world: Vector3 = _selection["world_position"]
		var subtitle: String = str(_selection.get("subtitle", ""))
		if not subtitle.is_empty():
			details.append(subtitle)
		if _selection.has("elevation_m"):
			details.append("海拔 %.0f m" % position_world.y)
		if _player_known:
			var distance: float = Vector2(_player_pos.x, _player_pos.z).distance_to(_selection["point"])
			details.append("距当前位置 %.1f km" % (distance / 1000.0) if distance >= 1000.0 else "距当前位置 %.0f m" % distance)
	_place_facts.text = "\n".join(details)
	_waypoint_status.text = "航点  %s" % str(_waypoint["name"]) if not _waypoint.is_empty() else ""
	_waypoint_status.visible = not _waypoint.is_empty()
	_mark_btn.visible = active
	_mark_btn.text = "移除航点" if active and id == _waypoint.get("id", "") else "设为航点"
	_travel_btn.visible = kind == "district"
	_travel_btn.disabled = id == _district_id


func _toggle_waypoint() -> void:
	if _selection.is_empty():
		return
	_waypoint = {} if _selection["id"] == _waypoint.get("id", "") else _selection.duplicate(true)
	_sheet.waypoint = _waypoint
	_sheet.queue_redraw()
	_refresh_place_card()
	waypoint_selected.emit(get_waypoint())


func _request_travel() -> void:
	if str(_selection.get("kind", "")) == "district" and not _travel_btn.disabled:
		fast_travel_requested.emit(str(_selection["id"]))


func _zoom_center(factor: float) -> void:
	_sheet.zoom_at(factor, _sheet.size * 0.5)


func _reflow() -> void:
	_canvas_row.vertical = size.x > 0.0 and size.x < 640.0
	_sheet.custom_minimum_size.y = 310.0 if _canvas_row.vertical else 380.0


func _place_bounds(places: Array[Dictionary]) -> Rect2:
	if places.is_empty():
		return Rect2(-500.0, -500.0, 1000.0, 1000.0)
	var out := Rect2(places[0]["point"], Vector2.ZERO)
	for place: Dictionary in places:
		out = out.expand(place["point"])
	return out.grow(230.0)


func _records(raw: Variant) -> Array[Dictionary]:
	var records: Array[Dictionary] = []
	if raw is Array:
		for entry: Variant in raw:
			if entry is Dictionary:
				records.append((entry as Dictionary).duplicate(true))
	return records


func _button(text: String) -> Button:
	var b := Button.new()
	b.text = text
	PlayerTheme.style_button(b, &"secondary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	if copy_font != null:
		b.add_theme_font_override("font", copy_font)
	return b


func _label(text: String, font_size: int, tint: Color, display: bool = false) -> Label:
	var out := Label.new()
	out.text = text
	out.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	out.add_theme_color_override("font_color", tint)
	out.add_theme_font_size_override("font_size", font_size)
	var font: Font = display_font if display else copy_font
	if font != null:
		out.add_theme_font_override("font", font)
	return out


func _style_tab(button: Button, active: bool) -> void:
	PlayerTheme.style_button(button, &"tab_active" if active else &"tab", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	if copy_font != null:
		button.add_theme_font_override("font", copy_font)


func _plate(background: Color, border: Color, padding: float) -> StyleBoxFlat:
	return PlayerTheme.plate(background, border, Vector2(padding, padding), PlayerTheme.RADIUS_MD, 1)

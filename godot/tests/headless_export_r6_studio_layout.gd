extends RefCounted
## Read native, settled Control geometry and Theme values. TextServer shapes
## and rasterizes the actual fonts, including CJK fallback. The offline layer
## approximates style box corners and clipping without a GPU canvas.

var layer: Image
var _rows: Array[Dictionary] = []
var _stage: Control
var _ts := TextServerManager.get_primary_interface()
var _glyphs := {}


static func bounds(control: Control) -> Array:
	var r := Rect2i(control.get_global_rect())
	return [r.position.x, r.position.y, r.size.x, r.size.y]


func capture(root: Control, size: Vector2i, stage: Control) -> Array[Dictionary]:
	layer = Image.create_empty(size.x, size.y, false, Image.FORMAT_RGBA8)
	_stage = stage
	_visit(root, Rect2i(Vector2i.ZERO, size))
	return _rows


func _visit(node: Control, clip: Rect2i) -> void:
	if not node.is_visible_in_tree():
		return
	var r := Rect2i(node.get_global_rect())
	if not r.intersects(clip):
		return
	var row := {"name": str(node.name), "class": node.get_class(), "bounds": bounds(node),
		"theme": str(node.theme_type_variation)}
	_rows.append(row)
	if node == _stage:
		layer.fill_rect(r.intersection(clip), Color.TRANSPARENT)
		return
	if node is Panel or node is PanelContainer or node is HSeparator:
		var key := "separator" if node is HSeparator else "panel"
		var box := node.get_theme_stylebox(key)
		if node is HSeparator:
			r = Rect2i(r.position.x, r.get_center().y, r.size.x, 1)
		_box(box, r, clip, row, node.modulate.a)
	elif node is Button or node is Label:
		var ink := "font_color"
		if node is Button:
			row.disabled = node.disabled
			var state := "disabled" if node.disabled else "normal"
			ink = "font_disabled_color" if node.disabled else "font_color"
			var box := node.get_theme_stylebox(state)
			_box(box, r, clip, row, node.modulate.a)
			r.position += Vector2i(box.get_offset())
			r.size -= Vector2i(box.get_minimum_size())
		var text: String = node.get("text")
		var color := node.get_theme_color(ink)
		row.text = text
		row.ink = color.to_html()
		row.font_size = node.get_theme_font_size("font_size")
		if not text.is_empty() and r.has_area():
			_text(node, text, r, clip.intersection(r), color, row.font_size)
	elif node is TextureRect and node.texture != null:
		row.texture = node.texture.resource_path
		var image := Image.new()
		if row.texture.ends_with(".svg") and image.load_svg_from_string(FileAccess.get_file_as_string(row.texture), 2.0) == OK:
			var ratio := minf(float(r.size.x) / image.get_width(), float(r.size.y) / image.get_height())
			var size := Vector2i((Vector2(image.get_size()) * ratio).round())
			image.resize(size.x, size.y, Image.INTERPOLATE_LANCZOS)
			layer.blend_rect(image, Rect2i(Vector2i.ZERO, size), r.get_center() - size / 2)
	elif node is VScrollBar:
		var height := maxi(1, roundi(node.page / node.max_value * r.size.y))
		var scroll_range := maxf(node.max_value - node.min_value - node.page, 1.0)
		var y := roundi((node.value - node.min_value) / scroll_range * (r.size.y - height))
		var thumb := Rect2i(r.position + Vector2i(0, y), Vector2i(r.size.x, height))
		_box(node.get_theme_stylebox("grabber"), thumb, clip, row, node.modulate.a)
	if node.clip_contents:
		clip = clip.intersection(r)
	for child in node.get_children(true):
		if child is Control:
			_visit(child, clip)


func _box(box: StyleBox, rect: Rect2i, clip: Rect2i, row: Dictionary, opacity: float) -> void:
	if not box is StyleBoxFlat or not rect.has_area():
		return
	var fill: Color = box.bg_color
	var edge: Color = box.border_color
	fill.a *= opacity
	edge.a *= opacity
	row.background = fill.to_html()
	row.border = edge.to_html()
	var radius := mini(box.corner_radius_top_left, mini(rect.size.x, rect.size.y) / 2)
	var local := Image.create_empty(rect.size.x, rect.size.y, false, Image.FORMAT_RGBA8)
	local.fill(fill)
	for y in rect.size.y:
		var dy := maxf(0, radius - minf(y + 0.5, rect.size.y - y - 0.5))
		var dx := roundi(radius - sqrt(maxf(0, radius * radius - dy * dy)))
		if dx > 0:
			local.fill_rect(Rect2i(0, y, dx, 1), Color.TRANSPARENT)
			local.fill_rect(Rect2i(rect.size.x - dx, y, dx, 1), Color.TRANSPARENT)
		if edge.a <= 0:
			continue
		if y < box.border_width_top or y >= rect.size.y - box.border_width_bottom:
			local.fill_rect(Rect2i(dx, y, rect.size.x - 2 * dx, 1), edge)
		else:
			local.fill_rect(Rect2i(dx, y, box.border_width_left, 1), edge)
			local.fill_rect(Rect2i(rect.size.x - dx - box.border_width_right, y, box.border_width_right, 1), edge)
	var visible := rect.intersection(clip)
	if visible.has_area():
		layer.blend_rect(local, Rect2i(visible.position - rect.position, visible.size), visible.position)


func _text(node: Control, text: String, rect: Rect2i, clip: Rect2i, ink: Color, size: int) -> void:
	var paragraph := TextParagraph.new()
	paragraph.width = rect.size.x
	paragraph.break_flags = TextServer.BREAK_MANDATORY
	if node is Label and node.autowrap_mode != TextServer.AUTOWRAP_OFF:
		paragraph.break_flags = TextServer.BREAK_MANDATORY | TextServer.BREAK_WORD_BOUND | TextServer.BREAK_ADAPTIVE
	paragraph.add_string(text, node.get_theme_font("font"), size)
	var center: bool = node is Button or node.horizontal_alignment == HORIZONTAL_ALIGNMENT_CENTER
	var y := float(rect.position.y)
	if node is Button or node.vertical_alignment == VERTICAL_ALIGNMENT_CENTER:
		y += (rect.size.y - paragraph.get_size().y) * 0.5
	for i in paragraph.get_line_count():
		var line := paragraph.get_line_rid(i)
		var x := float(rect.position.x)
		if center:
			x += (rect.size.x - _ts.shaped_text_get_width(line)) * 0.5
		var baseline := y + _ts.shaped_text_get_ascent(line)
		for glyph: Dictionary in _ts.shaped_text_get_glyphs(line):
			for n in glyph.repeat:
				_glyph(glyph, Vector2(x, baseline), clip, ink)
				x += glyph.advance
		y += _ts.shaped_text_get_size(line).y


func _glyph(g: Dictionary, pen: Vector2, clip: Rect2i, ink: Color) -> void:
	var font: RID = g.font_rid
	if not font.is_valid() or g.index == 0:
		return
	var sz := Vector2i(g.font_size, 0)
	var id: int = g.index
	var key := [font, sz, id, ink]
	if not _glyphs.has(key):
		var idx := _ts.font_get_glyph_texture_idx(font, sz, id)
		var rect := Rect2i(_ts.font_get_glyph_uv_rect(font, sz, id))
		if idx < 0 or not rect.has_area():
			return
		var atlas := _ts.font_get_texture_image(font, sz, idx)
		var tile := atlas.get_region(rect)
		tile.convert(Image.FORMAT_RGBA8)
		for y in tile.get_height():
			for x in tile.get_width():
				tile.set_pixel(x, y, Color(ink, ink.a * tile.get_pixel(x, y).a))
		_glyphs[key] = tile
	var bitmap: Image = _glyphs[key]
	var at := Vector2i((pen + _ts.font_get_glyph_offset(font, sz, id) + g.offset).round())
	var visible := Rect2i(at, bitmap.get_size()).intersection(clip)
	if visible.has_area():
		layer.blend_rect(bitmap, Rect2i(visible.position - at, visible.size), visible.position)

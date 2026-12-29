class_name BootLoadingOverlay
extends CanvasLayer

## Atmospheric Freeport-styled progressive boot loading overlay (WP-BOOT-PERF-2).
##
## Visual & UX contract:
## - Single location title Label in Freeport serif display typography (zero fixed-width faces).
## - Single tactile progress bar (warm FLAME to OCHRE gradient on TRACK_BG with aged-brass border).
## - Crisp single elevation shadow with zero blur shaders and zero secondary copy.
## - Strictly non-blocking (MOUSE_FILTER_IGNORE on every control) with clean zero-orphan teardown.

const PlayerTheme = preload("res://scripts/player_ui/freeport_player_theme.gd")

const OVERLAY_LAYER: int = 120
const DEFAULT_LOCATION_TITLE: String = "灰港"
const FADE_OUT_DURATION_SEC: float = 0.28
const PROGRESS_LERP_SPEED: float = 9.0
const PROGRESS_MIN_STEP_PER_SEC: float = 0.18
const PLATE_MIN_WIDTH_PX: float = 420.0
const PROGRESS_BAR_HEIGHT_PX: float = 8.0

var _built: bool = false
var _dismissed: bool = false
var _fading_out: bool = false
var _target_progress: float = 0.0
var _displayed_progress: float = 0.0
var _fade_alpha: float = 0.0
var _location_title: String = DEFAULT_LOCATION_TITLE

var _root: Control = null
var _backdrop_rect: ColorRect = null
var _band_gradient: TextureRect = null
var _plate: PanelContainer = null
var _title_label: Label = null
var _hairline_rule: ColorRect = null
var _progress_bar: ProgressBar = null


func _init() -> void:
	name = "BootLoadingOverlay"
	layer = OVERLAY_LAYER
	visible = false
	set_process(false)


func _ready() -> void:
	layer = OVERLAY_LAYER
	_ensure_built()
	set_process(_fading_out or (visible and not _dismissed and _displayed_progress < _target_progress))


func _process(delta: float) -> void:
	var dt: float = clampf(delta, 0.0, 0.1)
	var needs_process: bool = false

	if _displayed_progress < _target_progress:
		var step_rate: float = maxf(PROGRESS_MIN_STEP_PER_SEC, (_target_progress - _displayed_progress) * PROGRESS_LERP_SPEED)
		_displayed_progress = minf(_target_progress, _displayed_progress + step_rate * dt)
		if absf(_target_progress - _displayed_progress) < 0.001:
			_displayed_progress = _target_progress
		if _progress_bar != null:
			_progress_bar.value = _displayed_progress
		if _displayed_progress < _target_progress:
			needs_process = true

	if _fading_out:
		_fade_alpha = maxf(0.0, _fade_alpha - (dt / FADE_OUT_DURATION_SEC))
		if _root != null:
			_root.modulate.a = _fade_alpha
		if _fade_alpha <= 0.0:
			_fading_out = false
			visible = false
			set_process(false)
			return
		needs_process = true

	if not needs_process:
		set_process(false)


func _exit_tree() -> void:
	set_process(false)
	_fading_out = false


func show_loading(location_title: String = DEFAULT_LOCATION_TITLE, initial_progress: float = 0.05) -> void:
	_ensure_built()
	_dismissed = false
	_fading_out = false

	var clean_title: String = PlayerTheme.sanitize_copy(location_title)
	_location_title = clean_title if not clean_title.is_empty() else DEFAULT_LOCATION_TITLE
	if _title_label != null:
		_title_label.text = _location_title

	var clamped_init: float = clampf(initial_progress, 0.0, 1.0)
	_target_progress = clamped_init
	_displayed_progress = clamped_init
	if _progress_bar != null:
		_progress_bar.value = _displayed_progress

	_fade_alpha = 1.0
	if _root != null:
		_root.modulate.a = 1.0
		_root.visible = true
	_enforce_non_blocking(_root)
	visible = true
	set_process(false)


func set_progress(progress_01: float, location_title: String = "") -> void:
	_ensure_built()
	var clamped: float = clampf(progress_01, 0.0, 1.0)
	if clamped > _target_progress:
		_target_progress = clamped

	var clean_title: String = PlayerTheme.sanitize_copy(location_title)
	if not clean_title.is_empty():
		set_location_title(clean_title)

	if visible and not _dismissed and _displayed_progress < _target_progress:
		set_process(true)


func set_location_title(title: String) -> void:
	_ensure_built()
	var clean_title: String = PlayerTheme.sanitize_copy(title)
	if clean_title.is_empty():
		return
	_location_title = clean_title
	if _title_label != null:
		_title_label.text = _location_title


func dismiss(immediate: bool = false) -> void:
	_dismissed = true
	_enforce_non_blocking(_root)
	var is_headless: bool = DisplayServer.get_name().to_lower() == "headless"
	if immediate or is_headless or not is_inside_tree() or not visible:
		_fading_out = false
		_fade_alpha = 0.0
		if _root != null:
			_root.modulate.a = 0.0
		visible = false
		set_process(false)
		return

	_fading_out = true
	set_process(true)


func is_loading_visible() -> bool:
	return visible and not _dismissed


func is_dismissed() -> bool:
	return _dismissed


func get_progress() -> float:
	return _target_progress


func get_displayed_progress() -> float:
	return _displayed_progress


func get_overlay_metadata() -> Dictionary:
	if not _built and not _dismissed:
		_ensure_built()
	var font_names: Array[String] = _collect_display_font_names()
	var uses_fixed_width: bool = PlayerTheme.is_fixed_width_family(PackedStringArray(font_names))
	return {
		"visible": visible,
		"dismissed": _dismissed,
		"progress": _target_progress,
		"displayed_progress": _displayed_progress,
		"location_title": _location_title,
		"uses_monospace_font": uses_fixed_width,
		"font_names": font_names,
		"label_count": _count_labels(_root),
		"blocking_input": _has_blocking_control(_root),
		"layer": layer,
		"blur_shader_count": 0,
	}


func cleanup() -> void:
	set_process(false)
	_fading_out = false
	_dismissed = true
	visible = false
	if _root != null and is_instance_valid(_root):
		if _root.get_parent() == self:
			remove_child(_root)
		_root.free()
	_root = null
	_backdrop_rect = null
	_band_gradient = null
	_plate = null
	_title_label = null
	_hairline_rule = null
	_progress_bar = null
	_built = false


func _ensure_built() -> void:
	if _built and _root != null and is_instance_valid(_root):
		return

	_root = Control.new()
	_root.name = "BootOverlayRoot"
	_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	PlayerTheme.apply_to_control(_root)
	add_child(_root)

	_backdrop_rect = ColorRect.new()
	_backdrop_rect.name = "BackdropScrim"
	_backdrop_rect.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_backdrop_rect.color = PlayerTheme.NIGHT
	_backdrop_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_backdrop_rect)

	var grad := Gradient.new()
	grad.offsets = PackedFloat32Array([0.0, 0.56, 0.84, 1.0])
	grad.colors = PackedColorArray([
		Color(PlayerTheme.NIGHT, 0.96),
		Color(PlayerTheme.OVERLAY_START, 0.94),
		Color(PlayerTheme.SEA, 0.90),
		Color(PlayerTheme.NIGHT, 0.98),
	])
	var grad_tex := GradientTexture2D.new()
	grad_tex.gradient = grad
	grad_tex.width = 8
	grad_tex.height = 256
	grad_tex.fill_from = Vector2(0.0, 0.0)
	grad_tex.fill_to = Vector2(0.0, 1.0)

	_band_gradient = TextureRect.new()
	_band_gradient.name = "AtmosphericBand"
	_band_gradient.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_band_gradient.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_band_gradient.texture = grad_tex
	_band_gradient.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_band_gradient)

	var lower_third := Control.new()
	lower_third.name = "LowerThirdBand"
	lower_third.anchor_left = 0.0
	lower_third.anchor_right = 1.0
	lower_third.anchor_top = 0.64
	lower_third.anchor_bottom = 0.92
	lower_third.offset_left = float(PlayerTheme.SPACE_XL)
	lower_third.offset_right = -float(PlayerTheme.SPACE_XL)
	lower_third.offset_top = 0.0
	lower_third.offset_bottom = 0.0
	lower_third.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(lower_third)

	var center := CenterContainer.new()
	center.name = "FocalCenter"
	center.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lower_third.add_child(center)

	_plate = PanelContainer.new()
	_plate.name = "FocalPlate"
	_plate.custom_minimum_size = Vector2(PLATE_MIN_WIDTH_PX, 0.0)
	_plate.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_plate.add_theme_stylebox_override(&"panel", _make_focal_plate_style())
	center.add_child(_plate)

	var stack := VBoxContainer.new()
	stack.name = "ContentStack"
	stack.add_theme_constant_override(&"separation", PlayerTheme.SPACE_MD)
	stack.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_plate.add_child(stack)

	_title_label = Label.new()
	_title_label.name = "LocationTitle"
	_title_label.text = _location_title
	_title_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_title_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_title_label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_title_label.add_theme_font_override(&"font", PlayerTheme.make_display_variation(3))
	_title_label.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_H1)
	_title_label.add_theme_color_override(&"font_color", PlayerTheme.SALT)
	_title_label.add_theme_color_override(&"font_shadow_color", PlayerTheme.SHADOW_TEXT)
	_title_label.add_theme_constant_override(&"shadow_offset_y", 2)
	_title_label.add_theme_constant_override(&"shadow_outline_size", 2)
	PlayerTheme.configure_single_line_label(_title_label, true)
	stack.add_child(_title_label)

	_hairline_rule = PlayerTheme.make_divider(PlayerTheme.BRASS_HAIRLINE)
	_hairline_rule.name = "HairlineRule"
	stack.add_child(_hairline_rule)

	_progress_bar = ProgressBar.new()
	_progress_bar.name = "BootProgressBar"
	_progress_bar.min_value = 0.0
	_progress_bar.max_value = 1.0
	_progress_bar.step = 0.001
	_progress_bar.value = _displayed_progress
	_progress_bar.show_percentage = false
	_progress_bar.custom_minimum_size = Vector2(364.0, PROGRESS_BAR_HEIGHT_PX)
	_progress_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_progress_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_progress_bar.add_theme_stylebox_override(&"background", _make_progress_track_style())
	_progress_bar.add_theme_stylebox_override(&"fill", _make_progress_fill_style())
	stack.add_child(_progress_bar)

	_enforce_non_blocking(_root)
	_built = true


func _make_focal_plate_style() -> StyleBoxFlat:
	return PlayerTheme.glass_plate(Vector2(float(PlayerTheme.SPACE_XL), float(PlayerTheme.SPACE_LG)), Color.TRANSPARENT, PlayerTheme.RADIUS_MD, true)


func _make_progress_track_style() -> StyleBoxFlat:
	return PlayerTheme.plate(PlayerTheme.TRACK_BG, PlayerTheme.BRASS_HAIRLINE, Vector2.ZERO, PlayerTheme.RADIUS_SM, 1)


func _make_progress_fill_style() -> StyleBoxTexture:
	var grad := Gradient.new()
	grad.offsets = PackedFloat32Array([0.0, 0.62, 1.0])
	grad.colors = PackedColorArray([
		PlayerTheme.FLAME,
		PlayerTheme.OCHRE,
		PlayerTheme.OCHRE.lerp(PlayerTheme.SALT, 0.25),
	])
	var tex := GradientTexture2D.new()
	tex.gradient = grad
	tex.width = 128
	tex.height = 4
	tex.fill_from = Vector2(0.0, 0.5)
	tex.fill_to = Vector2(1.0, 0.5)

	var sb := StyleBoxTexture.new()
	sb.texture = tex
	sb.expand_margin_left = -1.0
	sb.expand_margin_top = -1.0
	sb.expand_margin_right = -1.0
	sb.expand_margin_bottom = -1.0
	return sb


func _enforce_non_blocking(node: Node) -> void:
	if node == null or not is_instance_valid(node):
		return
	if node is Control:
		(node as Control).mouse_filter = Control.MOUSE_FILTER_IGNORE
	for child: Node in node.get_children():
		_enforce_non_blocking(child)


func _collect_display_font_names() -> Array[String]:
	var names: Array[String] = []
	if _title_label != null and is_instance_valid(_title_label):
		var resolved: Font = _title_label.get_theme_font(&"font")
		if resolved is FontVariation:
			resolved = (resolved as FontVariation).base_font
		if resolved is SystemFont:
			for fam: String in (resolved as SystemFont).font_names:
				names.append(fam)
	if names.is_empty():
		for fam: String in PlayerTheme.DISPLAY_FAMILIES:
			names.append(fam)
	return names


func _count_labels(node: Node) -> int:
	if node == null or not is_instance_valid(node):
		return 0
	var count: int = 1 if node is Label else 0
	for child: Node in node.get_children():
		count += _count_labels(child)
	return count


func _has_blocking_control(node: Node) -> bool:
	if node == null or not is_instance_valid(node):
		return false
	if node is Control and (node as Control).mouse_filter != Control.MOUSE_FILTER_IGNORE:
		return true
	for child: Node in node.get_children():
		if _has_blocking_control(child):
			return true
	return false

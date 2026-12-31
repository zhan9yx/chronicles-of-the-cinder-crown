extends Control

## Native controls keep keyboard focus, controller navigation, scrolling, and
## pointer capture on sliders. The viewport stays mounted while drawer content changes.
const Style = preload("res://themes/studio_freeport.gd")
const T = preload("res://themes/freeport_sundown_tokens.gd")
const Draft = preload("res://scripts/appearance_draft.gd")
const AXES := {"height": "身高", "shoulder": "肩宽", "waist": "腰围", "hip": "胯宽", "muscle": "肌肉"}
const STEP_NAMES := ["出身", "体型", "面容", "衣橱", "确认"]
const NUMERALS := ["I", "II", "III", "IV", "V"]
const CROWN_MARK_SVG_PATH := "res://themes/freeport_crown_mark.svg"

var host: Control
var draft: Draft
var drawer := PanelContainer.new()
var spine := VBoxContainer.new()
var stage_area := Control.new()
var status: Label
var close_button: Button
var _footer := PanelContainer.new()
var _back := Panel.new()
var _heading: Label
var _subtitle: Label
var _page := VBoxContainer.new()
var _scroll := ScrollContainer.new()
var _tabs := {}
var _stage_chips := {}
var _outfit_button: Button
var _hat_button: Button
var _quick: Button
var _confirm: Button
var _undo: Button
var _redo: Button
var _reset: Button
var _slot := "headwear_hat"
var _slider_refs := {}
var _build_refs := {}
var _voice_refs := {}
var _summary_paper := Style.plate(T.PAPER, Style.BRONZE, 14)
var _wardrobe_options := {}
var _summary_label: Label
var _mode_label: Label


func setup(controller: Control) -> void:
	host = controller
	draft = host.draft
	theme = Style.make_theme()
	clip_contents = true
	_back.name = "Night"
	_back.add_theme_stylebox_override("panel", Style.plate(T.NIGHT, Color.TRANSPARENT, 0, 0))
	add_child(_back)
	_back.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	stage_area.name = "CenterStage"
	stage_area.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(stage_area)
	_build_spine()
	_build_tools()
	_build_drawer()
	_build_footer()


func mount_stage(stage: SubViewportContainer) -> void:
	stage_area.add_child(stage)
	stage_area.move_child(stage, 0)
	stage.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)


func reflow(bounds: Vector2) -> void:
	size = bounds
	var left := floorf(bounds.x * 0.095)
	var right := floorf(bounds.x * 0.255)
	var top := clampf(bounds.y * 0.026, 10, 32)
	var bottom := clampf(bounds.y * 0.093, 60, 86)
	_place(_footer, 0, bounds.y - bottom, bounds.x, bottom)
	_place(stage_area, left, 0, bounds.x - left - right, bounds.y - bottom)
	_place(drawer, bounds.x - right + 2, top, right - 12, bounds.y - bottom - top * 2)
	for btn: Button in _tabs.values():
		btn.custom_minimum_size.y = clampf(bounds.y * 0.088, 54, 98)
	_place(spine, 10, top, left - 20, bounds.y - bottom - top * 2)
	_heading.add_theme_font_size_override("font_size", 18 if bounds.x < 1200 else 22)
	_summary_label.visible = bounds.x > 1150


func _place(control: Control, x: float, y: float, w: float, h: float) -> void:
	control.position = Vector2(x, y)
	control.size = Vector2(w, h)


static func _load_crown_mark_texture() -> Texture2D:
	if FileAccess.file_exists(CROWN_MARK_SVG_PATH):
		var svg_text := FileAccess.get_file_as_string(CROWN_MARK_SVG_PATH)
		if not svg_text.is_empty():
			var img := Image.new()
			if img.load_svg_from_string(svg_text, 2.0) == OK and img.get_width() > 0 and img.get_height() > 0:
				return ImageTexture.create_from_image(img)
	if DisplayServer.get_name() != "headless" and ResourceLoader.exists(CROWN_MARK_SVG_PATH):
		var res: Resource = ResourceLoader.load(CROWN_MARK_SVG_PATH)
		if res is Texture2D:
			return res as Texture2D
	return null


func _build_spine() -> void:
	spine.name = "NavSpine"
	add_child(spine)
	var crown := TextureRect.new()
	crown.texture = _load_crown_mark_texture()
	crown.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	crown.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	crown.custom_minimum_size.y = 46
	spine.add_child(crown)
	_mode_label = _label(spine, "角色创建", T.OCHRE, 14)
	_mode_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_flex(spine, true)
	var index := 0
	for key: String in host.TABS:
		var btn := _button(spine, "Step_" + key, NUMERALS[index] + "\n" + STEP_NAMES[index], host.select_tab.bind(key))
		btn.tooltip_text = host.TABS[key]
		btn.clip_text = false
		_tabs[key] = btn
		index += 1
	_flex(spine, true)


func _build_tools() -> void:
	var top := HBoxContainer.new()
	top.name = "CameraAndLight"
	stage_area.add_child(top)
	_anchor_strip(top, true)
	_chips(top, "Zoom", host.ZOOMS, host.set_preview_zoom, 40, 12, 30)
	_flex(top)
	_chips(top, "Style", host.FACE_STYLES, host.select_face_style, 54, 12, 30)
	_flex(top)
	_chips(top, "Light", host.LIGHTS, host.set_preview_lighting, 40, 12, 30)
	var bottom := VBoxContainer.new()
	bottom.name = "PoseAndOutfit"
	bottom.mouse_filter = Control.MOUSE_FILTER_IGNORE
	bottom.add_theme_constant_override("separation", 4)
	stage_area.add_child(bottom)
	bottom.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
	bottom.offset_left = 14
	bottom.offset_right = -14
	bottom.offset_top = -98
	bottom.offset_bottom = -10
	var expr_row := HBoxContainer.new()
	expr_row.name = "ExpressionRow"
	expr_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	expr_row.add_theme_constant_override("separation", 4)
	bottom.add_child(expr_row)
	var expr_grid := GridContainer.new()
	expr_grid.name = "ExpressionGrid"
	expr_grid.columns = 6
	expr_grid.mouse_filter = Control.MOUSE_FILTER_IGNORE
	expr_grid.add_theme_constant_override("h_separation", 3)
	expr_grid.add_theme_constant_override("v_separation", 3)
	expr_row.add_child(expr_grid)
	_chips_in_grid(expr_grid, "Expr", host.EXPRESSIONS, host.set_preview_expression, 40, 11, 24)
	_flex(expr_row)
	var actions := VBoxContainer.new()
	actions.name = "StageActions"
	actions.mouse_filter = Control.MOUSE_FILTER_IGNORE
	actions.add_theme_constant_override("separation", 3)
	expr_row.add_child(actions)
	var act_top := HBoxContainer.new()
	act_top.mouse_filter = Control.MOUSE_FILTER_IGNORE
	act_top.add_theme_constant_override("separation", 3)
	actions.add_child(act_top)
	_outfit_button = _button(act_top, "ShowBody", "看素体", func(): host.set_preview_outfit_visible(not host._show_outfit))
	_hat_button = _button(act_top, "HideHat", "隐藏帽子", func(): host.set_preview_hat_visible(not draft.preview_wardrobe.hat_visible))
	var rand_btn := _button(actions, "Randomize", "随机外貌", host.randomize_appearance)
	for action_btn in [_outfit_button, _hat_button, rand_btn]:
		action_btn.custom_minimum_size = Vector2(0, 24)
		action_btn.add_theme_font_size_override("font_size", 11)
	var pose_row := HBoxContainer.new()
	pose_row.name = "PoseRow"
	pose_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pose_row.add_theme_constant_override("separation", 3)
	bottom.add_child(pose_row)
	_chips(pose_row, "Pose", host.POSES, host.set_preview_pose, 38, 11, 26)


func _chips_in_grid(grid: GridContainer, group: String, options: Dictionary, action: Callable, min_w := 40, font_px := 11, min_h := 24) -> void:
	var chips := {}
	for key: String in options:
		var btn := _button(grid, group + "_" + key, options[key], action.bind(key))
		btn.custom_minimum_size = Vector2(min_w, min_h)
		btn.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
		btn.clip_text = false
		if font_px > 0:
			btn.add_theme_font_size_override("font_size", font_px)
		chips[key] = btn
	_stage_chips[group] = chips


func _anchor_strip(strip: HBoxContainer, top: bool) -> void:
	strip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	strip.set_anchors_and_offsets_preset(Control.PRESET_TOP_WIDE if top else Control.PRESET_BOTTOM_WIDE)
	strip.offset_left = 14
	strip.offset_right = -14
	strip.offset_top = 16 if top else -54
	strip.offset_bottom = 54 if top else -16


func _chips(row: HBoxContainer, group: String, options: Dictionary, action: Callable, min_w := 50, font_px := 0, min_h := 34) -> void:
	var chips := {}
	for key: String in options:
		var btn := _button(row, group + "_" + key, options[key], action.bind(key))
		btn.custom_minimum_size = Vector2(min_w, min_h)
		if font_px > 0:
			btn.add_theme_font_size_override("font_size", font_px)
		chips[key] = btn
	_stage_chips[group] = chips


func sync_stage_controls() -> void:
	if _stage_chips.is_empty():
		return
	_mark(_stage_chips.Zoom, host._preview_zoom_mode)
	_mark(_stage_chips.Light, host._lighting)
	_mark(_stage_chips.Pose, host._preview_pose_id)
	if _stage_chips.has("Style"):
		_mark(_stage_chips.Style, host.get_active_face_style())
	if _stage_chips.has("Expr"):
		_mark(_stage_chips.Expr, host._expression)
	_outfit_button.text = "看素体" if host._show_outfit else "看穿搭"
	_hat_button.text = "隐藏帽子" if draft.preview_wardrobe.hat_visible else "显示帽子"
	_hat_button.disabled = not host._show_outfit


func _build_drawer() -> void:
	drawer.name = "RightFolioColumn"
	var frame := Style.plate(Style.OBSIDIAN, Style.BRONZE, 12, 5)
	frame.border_width_top = 2
	frame.border_width_bottom = 2
	drawer.add_theme_stylebox_override("panel", frame)
	add_child(drawer)
	var column := VBoxContainer.new()
	drawer.add_child(column)
	var title_row := HBoxContainer.new()
	column.add_child(title_row)
	_heading = _label(title_row, "", T.OCHRE, 22)
	_heading.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	close_button = _button(title_row, "Close", "×", host.cancel_changes)
	close_button.custom_minimum_size = Vector2(40, 40)
	close_button.theme_type_variation = "CloseMedallionButton"
	close_button.tooltip_text = "取消修改并关闭"
	_subtitle = _label(column, "", T.MIST, 13)
	_subtitle.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	column.add_child(HSeparator.new())
	_scroll.name = "Choices"
	_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_scroll.follow_focus = true
	column.add_child(_scroll)
	_page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_scroll.add_child(_page)


func _build_footer() -> void:
	_footer.name = "FooterBar"
	var footer_style := Style.plate(Color("#07171cf5"), Style.RULE, 9, 0)
	footer_style.border_width_top = 2
	_footer.add_theme_stylebox_override("panel", footer_style)
	add_child(_footer)
	var row := HBoxContainer.new()
	_footer.add_child(row)
	_undo = _button(row, "Undo", "撤销", host.undo_edit)
	_redo = _button(row, "Redo", "重做", host.redo_edit)
	_reset = _button(row, "Reset", "重置", host.reset_to_default)
	for btn in [_undo, _redo, _reset]:
		btn.custom_minimum_size = Vector2(66, 40)
		btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	status = _label(row, "", T.MIST, 13)
	status.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	status.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	status.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_summary_label = _label(row, "", T.OCHRE, 13)
	var cancel := _button(row, "Cancel", "取消", host.cancel_changes)
	cancel.custom_minimum_size = Vector2(66, 40)
	cancel.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_quick = _button(row, "RecommendedQuickStart", "推荐开局", host.recommended_quick_start)
	_quick.custom_minimum_size = Vector2(102, 40)
	_quick.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_quick.tooltip_text = "采用当前种族的推荐外观，直接开始旅程"
	_confirm = _button(row, "Confirm", "踏入烬冠世界", host.confirm_changes)
	_confirm.custom_minimum_size = Vector2(182, 42)
	_confirm.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_confirm.theme_type_variation = "StudioPrimary"


func reset_session() -> void:
	_slot = "headwear_hat"
	_wardrobe_options.clear()
	_mode_label.text = "整容魔镜" if draft.mirror_mode else "角色创建"
	_quick.visible = not draft.mirror_mode
	_reset.tooltip_text = "恢复照镜前的外貌" if draft.mirror_mode else "恢复所选种族的默认外观"
	_confirm.text = "确认改妆" if draft.mirror_mode else "踏入烬冠世界"
	for key in ["race", "body"]:
		_tabs[key].disabled = draft.mirror_mode
		_tabs[key].tooltip_text = "魔镜不能改变种族、出身、体型或声音" if draft.mirror_mode else host.TABS[key]


func refresh(new_page := false) -> void:
	var tab: String = host.get_active_tab()
	var rec := draft.get_draft_recipe()
	_undo.disabled = not draft.can_undo()
	_redo.disabled = not draft.can_redo()
	_summary_label.text = "未保存  " if draft.is_dirty() else ""
	_heading.text = host.TABS[tab]
	_subtitle.text = "%s   /   %s   /   %d cm" % [Draft.RACE_LABELS_ZH.get(rec.raceId, rec.raceId), Draft.BUILD_LABELS_ZH[draft.draft_build_id], rec.heightCm]
	for key in _tabs:
		_tabs[key].theme_type_variation = "StudioActiveStep" if key == tab else "StudioStep"
	sync_stage_controls()
	if tab == "body" and not new_page and not _slider_refs.is_empty():
		_sync_body(rec)
		return
	var old_focus := get_viewport().gui_get_focus_owner()
	var focus_id: StringName = old_focus.name if old_focus != null and _page.is_ancestor_of(old_focus) else &""
	var previous := _scroll.scroll_vertical
	for child in _page.get_children():
		_page.remove_child(child)
		child.queue_free()
	_slider_refs.clear()
	match tab:
		"race": _race(rec)
		"body": _body(rec)
		"face": _face(rec)
		"wardrobe": _wardrobe(rec)
		"confirm": _summary(rec)
	if not new_page and not focus_id.is_empty():
		var control := _page.find_child(focus_id, true, false) as Control
		if control and control.is_visible_in_tree():
			control.grab_focus()
	_scroll.scroll_vertical = 0 if new_page else previous
	drawer.queue_sort()


func _race(rec: Dictionary) -> void:
	_label(_page, "出身", T.OCHRE)
	_choices("Origin", Draft.ORIGINS, rec.get("originId", "harbor"), host.select_origin, 3)
	_label(_page, "种族", T.OCHRE)
	_choices("Race", _labels(draft.get_race_options()), rec.raceId, host.select_race)


func _body(rec: Dictionary) -> void:
	_label(_page, "声线", T.OCHRE)
	_voice_refs = _choices("Voice", Draft.VOICES, rec.get("voiceId", "warm"), host.select_voice, 3)
	_label(_page, "体型", T.OCHRE)
	_build_refs = _choices("Build", Draft.BUILD_LABELS_ZH, draft.draft_build_id, host.select_body_build, 4)
	for key: String in AXES:
		var row := HBoxContainer.new()
		_page.add_child(row)
		_label(row, AXES[key], Style.IVORY)
		_flex(row)
		var amount := _label(row, "", T.OCHRE)
		var slider := HSlider.new()
		slider.name = "Slider_" + key
		slider.custom_minimum_size.y = 24
		slider.step = 1
		slider.scrollable = false
		_page.add_child(slider)
		slider.drag_started.connect(draft.begin_slider_edit)
		slider.drag_ended.connect(draft.end_slider_edit)
		slider.value_changed.connect(_adjust.bind(key))
		_slider_refs[key] = [slider, amount]
	_sync_body(rec)


func _adjust(value: float, key: String) -> void:
	if key == "height":
		host.set_height_scale(value / 1000.0)
	else:
		var body: Dictionary = draft.get_draft_recipe().bodyProfile
		body[key + "Permille"] = roundi(value)
		host.set_body_morphs(body.shoulderPermille, body.waistPermille, body.hipPermille, body.musclePermille)


func _sync_body(rec: Dictionary) -> void:
	_mark(_voice_refs, rec.get("voiceId", "warm"))
	_mark(_build_refs, draft.draft_build_id)
	var bounds := draft.get_race_morph_bounds()
	for key: String in _slider_refs:
		var slider: HSlider = _slider_refs[key][0]
		var amount: Label = _slider_refs[key][1]
		var limits: Array = bounds[key + "PermilleRange"]
		var value: int = rec.bodyProfile[key + "Permille"]
		slider.set_block_signals(true)
		slider.min_value = limits[0]
		slider.max_value = limits[1]
		slider.value = value
		slider.set_block_signals(false)
		amount.text = "%d cm" % rec.heightCm if key == "height" else "%.1f %%" % (value / 10.0)


func _face(rec: Dictionary) -> void:
	var active_style: String = host.get_active_face_style()
	var is_opt3: bool = active_style == str(host.DEFAULT_FACE_STYLE)
	var o3: Dictionary = host.get_option3_state()
	_label(_page, "面容风格", T.OCHRE)
	_choices("FaceStyle", host.FACE_STYLES, active_style, host.select_face_style, 3)
	_choices("Detail", host.FACE_TABS, host._face_tab, host.select_face_tab, 4)
	match host._face_tab:
		"features":
			_label(_page, "脸型", T.OCHRE)
			if is_opt3:
				_choices("Face", host.get_option3_face_shape_options(), o3["faceShapeId"], host.select_face_preset, 2)
			else:
				_choices("Face", _labels(draft.get_face_preset_options()), rec.facePresetId, host.select_face_preset)
			_label(_page, "鼻型", T.OCHRE)
			if is_opt3:
				_choices("Nose", host.get_option3_nose_options(), o3["noseStyleId"], host.select_nose_style, 2)
			else:
				_choices("Nose", _labels(draft.get_nose_style_options()), rec.get("noseStyleId", Draft.DEFAULT_NOSE_STYLE_ID), host.select_nose_style)
			_label(_page, "唇形", T.OCHRE)
			if is_opt3:
				_choices("Mouth", host.get_option3_mouth_options(), o3["mouthStyleId"], host.select_mouth_style, 2)
			else:
				_choices("Mouth", _labels(draft.get_mouth_style_options()), rec.get("mouthStyleId", Draft.DEFAULT_MOUTH_STYLE_ID), host.select_mouth_style)
			_swatches("唇色", host.get_option3_lip_color_options(), "lipBase", str(o3["lipColorHex"]), host.select_lip_color)
			_swatches("肤色", draft.get_skin_palettes_for_race(), "skinBase", rec.skinToneHex, host.select_skin_color)
		"eyes":
			_label(_page, "眼型", T.OCHRE)
			if is_opt3:
				_choices("EyeShape", host.get_option3_eye_shape_options(), o3["eyeShapeId"], host.select_eye_shape, 2)
			else:
				_choices("EyeShape", _labels(draft.get_eye_shape_options()), rec.get("eyeShapeId", Draft.DEFAULT_EYE_SHAPE_ID), host.select_eye_shape)
				_label(_page, "瞳型", T.OCHRE)
				_choices("Pupil", _labels(draft.get_eye_pupil_options()), rec.get("eyePupilStyle", "round"), host.select_eye_pupil_style, 4)
			_label(_page, "眉形", T.OCHRE)
			if is_opt3:
				_choices("Brows", host.get_option3_eyebrow_options(), o3["eyebrowId"], host.select_eyebrow, 3)
				_swatches("瞳色", host.get_option3_iris_color_options(), "irisDark", str(o3.get("eyeIrisHex", rec.eyeIrisHex)), host.select_eye_iris_color)
			else:
				_choices("Brows", _labels(draft.get_eyebrow_options()), rec.eyebrowId, host.select_eyebrow)
				_swatches("瞳色", draft.get_iris_palettes_for_race(), "irisDark", rec.eyeIrisHex, host.select_eye_iris_color)
		"hair":
			_label(_page, "发型", T.OCHRE)
			if is_opt3:
				_choices("Hair", host.get_option3_hairstyle_options(), o3["hairstyleId"], host.select_hairstyle, 3)
				_swatches("发色", host.get_option3_hair_color_options(), "hairBase", str(o3.get("hairColorHex", rec.hairColorHex)), host.select_hair_color)
				_label(_page, "胡须", T.OCHRE)
				_choices("Beard", host.get_option3_beard_options(), o3["beardId"], host.select_beard, 2)
			else:
				_choices("Hair", _labels(draft.get_hairstyle_options()), rec.hairstyleId, host.select_hairstyle)
				_swatches("发色", draft.get_hair_palettes_for_race(), "hairBase", rec.hairColorHex, host.select_hair_color)
				_label(_page, "胡须", T.OCHRE)
				_choices("Beard", _labels(draft.get_beard_options()), rec.get("beardId"), host.select_beard)
			if not draft.mirror_mode:
				_label(_page, "耳形与角", T.OCHRE)
				_choices("Ears", _labels(draft.get_ear_horn_options()), rec.get("earHornAttachmentId"), host.select_ear_horn)
		"marks":
			_label(_page, "纹身与伤痕", T.OCHRE)
			_choices("Mark", _labels(draft.get_tattoo_scar_options()), rec.get("tattooScarId"), host.select_tattoo_scar, 1)
			_label(_page, "面饰", T.OCHRE)
			_choices("FaceAcc", _labels(draft.get_face_accessory_options()), rec.get("faceAccessoryId"), host.select_face_accessory, 1)


func _wardrobe(rec: Dictionary) -> void:
	_choices("Slot", Draft.SLOTS, _slot, _select_slot, 4)
	var pieces := draft.get_studio_wardrobe()
	if not pieces.is_empty():
		_note("试穿时显示种族默认面容。切到素体可查看自定义脸型和发型。")
	var current: Dictionary = pieces.get(_slot, {})
	var cache_key := "%s/%s/%s" % [rec.raceId, _slot, JSON.stringify(rec.bodyProfile)]
	if not _wardrobe_options.has(cache_key):
		if _wardrobe_options.size() >= 14:
			_wardrobe_options.clear()
		_wardrobe_options[cache_key] = Draft.Wardrobe.options_for(rec.raceId, _slot, draft.studio_body_profile())
	var choices := {"": "卸下" + str(Draft.SLOTS[_slot])}
	var channels := []
	var body_mismatch := false
	for option: Dictionary in _wardrobe_options[cache_key]:
		if option.get("ok", false):
			choices[option.id] = option.name_zh
			if current.get("asset_id", "") == option.id:
				channels = option.dye_channels.values()
		elif option.reason == "unverified_body_profile":
			body_mismatch = true
	if choices.size() == 1 and current.is_empty():
		if body_mismatch and not draft.mirror_mode and not Draft.Wardrobe.fitted_profile(rec.raceId).is_empty() and Draft.Wardrobe.options_for(rec.raceId, _slot).any(func(row: Dictionary): return row.ok):
			_note("切换会调整身高和体格，保留容貌和出身。启程前可撤销。")
			_button(_page, "UseFittedBody", "使用已验证的试衣体型", host.select_fitted_body)
		elif body_mismatch:
			_note("当前体型暂无合身的%s。可以试试其他部位。" % Draft.SLOTS[_slot])
		else:
			_note("这个种族暂无合身的%s。可以试试其他部位。" % Draft.SLOTS[_slot])
	else:
		_choices("Piece", choices, current.get("asset_id", ""), _equip, 1)
	var palettes := draft.get_dye_palette_options()
	for channel: String in ["primary", "secondary"]:
		var action := _dye.bind(channel + "_dye")
		var disabled := not channels.has(channel + "_dye")
		_swatches("主色" if channel == "primary" else "辅色", palettes, channel, current.get(channel + "_dye", ""), action, disabled, true)
	_note("试穿和染色只用于预览，离开后保留原有装备。" if draft.mirror_mode else "试穿和染色只用于预览，启程时领取初始装备。")


func _select_slot(slot: String) -> void:
	_slot = slot
	refresh(true)


func _equip(asset_id: String) -> void:
	host.select_wardrobe_piece(_slot, asset_id)


func _dye(hex: String, channel: String) -> void:
	host.set_wardrobe_dye(_slot, channel, hex)


func _summary(rec: Dictionary) -> void:
	var folio := PanelContainer.new()
	folio.name = "PaperFolio"
	folio.add_theme_stylebox_override("panel", _summary_paper)
	_page.add_child(folio)
	var sheet := VBoxContainer.new()
	folio.add_child(sheet)
	_label(sheet, "镜中人" if draft.mirror_mode else "启程名册", T.RUST, 19)
	var active_style: String = host.get_active_face_style()
	var is_opt3: bool = active_style == str(host.DEFAULT_FACE_STYLE)
	var o3: Dictionary = host.get_option3_state()
	var fields := {
		"种族": Draft.RACE_LABELS_ZH.get(rec.raceId, rec.raceId),
		"出身": Draft.ORIGINS.get(rec.get("originId"), "未指定"),
		"体型": Draft.BUILD_LABELS_ZH[draft.draft_build_id],
		"声线": Draft.VOICES.get(rec.get("voiceId"), "未指定"),
		"面容风格": host.FACE_STYLES.get(active_style, "Option 3"),
		"脸型": host.get_option3_face_shape_options().get(o3["faceShapeId"], "匀称鹅蛋") if is_opt3 else _labels(draft.get_face_preset_options()).get(rec.facePresetId, "原有脸型"),
		"眼型": host.get_option3_eye_shape_options().get(o3["eyeShapeId"], "经典杏眸") if is_opt3 else _labels(draft.get_eye_shape_options()).get(rec.get("eyeShapeId", Draft.DEFAULT_EYE_SHAPE_ID), "杏仁常目"),
		"鼻型": host.get_option3_nose_options().get(o3["noseStyleId"], "经典直鼻") if is_opt3 else _labels(draft.get_nose_style_options()).get(rec.get("noseStyleId", Draft.DEFAULT_NOSE_STYLE_ID), "匀称直鼻"),
		"唇形": host.get_option3_mouth_options().get(o3["mouthStyleId"], "自然薄唇") if is_opt3 else _labels(draft.get_mouth_style_options()).get(rec.get("mouthStyleId", Draft.DEFAULT_MOUTH_STYLE_ID), "匀称平唇"),
		"发型": host.get_option3_hairstyle_options().get(o3["hairstyleId"], "蓬松刘海") if is_opt3 else _labels(draft.get_hairstyle_options()).get(rec.hairstyleId, "原有发型"),
		"表情": host.EXPRESSIONS.get(host._expression, "平静"),
		"面饰": _labels(draft.get_face_accessory_options()).get("none" if rec.get("faceAccessoryId") == null else str(rec.get("faceAccessoryId")), "无面饰"),
	}
	for key in fields:
		var line := _label(sheet, "%s    %s" % [key, fields[key]], T.INK)
		line.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_note("确认后只保存外貌，原有装备不变。" if draft.mirror_mode else "启程后不能再更换种族、出身和体型。以后仍可在魔镜前调整面容。")
	_button(_page, "RevisitFace", "返回调整面容", host.select_tab.bind("face"))


func _swatches(title: String, options: Array, channel: String, selected: String, action: Callable, disabled := false, dye := false) -> void:
	var heading := _label(_page, title, T.OCHRE)
	var grid := _grid(5)
	for option: Dictionary in options:
		var hex: String = option[channel]
		var picked := hex.to_lower() == selected.to_lower()
		# The same palette can pair a blue base with a red trim. Label the trim
		# as the palette's companion colour, not as its base colour.
		var caption: String = option.label_zh + "配色" if channel == "secondary" else option.label_zh
		var btn := _button(grid, "Swatch_" + channel + "_" + option.id, "", action.bind(hex if dye else option.id))
		btn.tooltip_text = caption + "  " + hex.to_upper()
		btn.accessibility_name = title + " " + caption
		btn.disabled = disabled
		btn.custom_minimum_size = Vector2(24, 32)
		var frame := Style.plate(Color(hex), T.OCHRE if picked else Style.BRONZE, 2, 5)
		if picked:
			heading.text = "%s   /   %s" % [title, caption]
			frame.set_border_width_all(3)
		var highlight := frame.duplicate() as StyleBoxFlat
		highlight.border_color = T.SALT
		highlight.set_border_width_all(3)
		btn.add_theme_stylebox_override("normal", frame)
		btn.add_theme_stylebox_override("disabled", frame)
		btn.add_theme_stylebox_override("hover", highlight)
		btn.add_theme_stylebox_override("pressed", highlight)
		if disabled:
			btn.modulate.a = 0.36
	if dye:
		var clear := _button(grid, "Original_" + channel, "原色", action.bind(""))
		clear.disabled = disabled
		clear.add_theme_font_size_override("font_size", 12)


func _choices(prefix: String, options: Dictionary, active: Variant, action: Callable, columns := 2) -> Dictionary:
	var grid := _grid(columns)
	var group := {}
	var compact := columns >= 3 or options.size() >= 10
	for key: String in options:
		var btn := _button(grid, prefix + "_" + key, options[key], action.bind(key))
		if columns >= 3:
			btn.add_theme_font_size_override("font_size", 12)
		elif options[key].length() >= 7 or compact:
			btn.add_theme_font_size_override("font_size", 13)
		btn.tooltip_text = options[key]
		btn.custom_minimum_size = Vector2(0, 30 if columns >= 3 else (32 if compact else 36))
		group[key] = btn
	_mark(group, "none" if active == null else active)
	return group


func _grid(columns: int) -> GridContainer:
	var grid := GridContainer.new()
	grid.columns = columns
	_page.add_child(grid)
	return grid


func _labels(options: Array) -> Dictionary:
	var labels := {}
	for option: Dictionary in options:
		labels[option.id] = option.label_zh
	return labels


func _mark(group: Dictionary, selected: String) -> void:
	for key in group:
		group[key].theme_type_variation = "StudioSelected" if key == selected else "StudioChoice"


func _note(message: String) -> void:
	var note := _label(_page, "", T.MIST, 13)
	note.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	note.text = message


func _label(parent: Node, message: String, color: Color, pixels := 14) -> Label:
	var label := Label.new()
	label.text = message
	label.add_theme_color_override("font_color", color)
	label.add_theme_font_size_override("font_size", pixels)
	parent.add_child(label)
	return label


func _button(parent: Node, id: String, caption: String, action: Callable) -> Button:
	var btn := Button.new()
	btn.name = id
	btn.theme_type_variation = "StudioChoice"
	btn.custom_minimum_size = Vector2(0, 34)
	if parent is GridContainer:
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.clip_text = true
	btn.text = caption
	btn.pressed.connect(action)
	parent.add_child(btn)
	return btn


func _flex(parent: Node, vertical := false) -> void:
	var spacer := Control.new()
	spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if vertical:
		spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	else:
		spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	parent.add_child(spacer)


func metadata() -> Dictionary:
	var picked := _tabs[host.get_active_tab()] as Button
	return {
		"theme_id": "freeport_at_sundown_a8125030",
		"shell_bg_hex": _back.get_theme_stylebox("panel").bg_color.to_html(false),
		"paper_folio_hex": _summary_paper.bg_color.to_html(false),
		"drawer_hex": drawer.get_theme_stylebox("panel").bg_color.to_html(),
		"active_tab_hex": picked.get_theme_stylebox("normal").bg_color.to_html(false),
		"confirm_ochre_hex": _confirm.get_theme_stylebox("normal").bg_color.to_html(false),
		"paper_ink_hex": T.INK.to_html(false),
		"close_button_size": close_button.custom_minimum_size,
		"close_button_text": close_button.text,
		"tab_count": _tabs.size(), "blur_shader_count": 0,
	}

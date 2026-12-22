class_name CharacterCustomizer
extends Control

## WP-AC27: Player Character Customizer UI (Freeport at Sundown a8125030 Style).
##
## Architecture:
## - Strictly follows Freeport at Sundown visual hierarchy via FreeportSundownTheme &
##   FreeportSundownTokens: deep-teal structural frame (#091c25 / #12303a / #21434a),
##   vermilion active chapter spine (#943826 + 3px #ffcf8c ochre left bar), warm-parchment
##   customizer folio (#f1e6ca / #e7d9b8 with #213338 ink), and apricot-ochre primary
##   confirm button (#ffcf8c + #091c25 ink). Zero blur, zero emoji, zero spaced middot.
## - Backed by `AppearanceDraftController` (non-destructive Undo/Redo, Reset to racial default,
##   Cancel with zero committed mutation, atomic Confirm via `SeedSubsystemHub`).
## - Live 3D preview binding to `AvatarRig` + `CharacterAssembler`: real sculpted modular parts,
##   per-instance palette sync, Steppe Plan A / Plan B wardrobe preview, and non-destructive
##   hat on/off hair coexistence (`hair.under_hat` <-> `hair.default` without mutating
##   `saved_hairstyle_id`). Preview wardrobe NEVER grants unowned items.

signal confirmed(receipt: Dictionary)
signal cancelled(restored_recipe: Dictionary)
signal closed(committed: bool)
signal draft_updated(snapshot: Dictionary)

const Tokens = preload("res://themes/freeport_sundown_tokens.gd")
const FreeportTheme = preload("res://themes/freeport_sundown_theme.gd")

const TAB_SPECS: Array[Dictionary] = [
	{"id": "body", "label_zh": "体格与种族", "short_zh": "体格", "glyph": "body"},
	{"id": "face", "label_zh": "五官与毛发", "short_zh": "五官", "glyph": "face"},
	{"id": "palette", "label_zh": "肤发瞳色", "short_zh": "色板", "glyph": "palette"},
	{"id": "wardrobe", "label_zh": "衣橱试穿", "short_zh": "试穿", "glyph": "wardrobe"},
]

const PREVIEW_POSES: Array[Dictionary] = [
	{"id": "idle", "label_zh": "待机"},
	{"id": "walk", "label_zh": "步行"},
	{"id": "1h_sword", "label_zh": "剑技"},
	{"id": "magic_staff", "label_zh": "施法"},
]


class CustomizerTabGlyph extends Control:
	## Minimal geometric line glyph matching Freeport at Sundown spine iconography.
	var kind: String = "body"
	var tint: Color = Tokens.MIST

	func _draw() -> void:
		var c: Vector2 = size * 0.5
		var r: float = minf(size.x, size.y) * 0.36
		match kind:
			"body":
				draw_circle(c + Vector2(0.0, -r * 0.62), r * 0.28, tint)
				draw_line(c + Vector2(-r * 0.65, -r * 0.12), c + Vector2(r * 0.65, -r * 0.12), tint, 1.5)
				draw_line(c + Vector2(0.0, -r * 0.28), c + Vector2(0.0, r * 0.36), tint, 1.5)
				draw_line(c + Vector2(0.0, r * 0.36), c + Vector2(-r * 0.42, r * 0.88), tint, 1.5)
				draw_line(c + Vector2(0.0, r * 0.36), c + Vector2(r * 0.42, r * 0.88), tint, 1.5)
			"face":
				draw_arc(c, r * 0.78, 0.0, TAU, 20, tint, 1.4, true)
				draw_circle(c + Vector2(-r * 0.28, -r * 0.14), r * 0.10, tint)
				draw_circle(c + Vector2(r * 0.28, -r * 0.14), r * 0.10, tint)
				draw_arc(c + Vector2(0.0, r * 0.12), r * 0.30, 0.2, PI - 0.2, 12, tint, 1.3, true)
			"palette":
				draw_arc(c, r * 0.82, 0.0, TAU, 24, tint, 1.4, true)
				draw_circle(c + Vector2(-r * 0.30, -r * 0.24), r * 0.15, tint)
				draw_circle(c + Vector2(r * 0.26, -r * 0.26), r * 0.15, tint)
				draw_circle(c + Vector2(r * 0.30, r * 0.24), r * 0.15, tint)
			_:
				var coat := PackedVector2Array([
					c + Vector2(-r * 0.36, -r * 0.80),
					c + Vector2(-r * 0.88, -r * 0.32),
					c + Vector2(-r * 0.54, 0.0),
					c + Vector2(-r * 0.54, r * 0.82),
					c + Vector2(r * 0.54, r * 0.82),
					c + Vector2(r * 0.54, 0.0),
					c + Vector2(r * 0.88, -r * 0.32),
					c + Vector2(r * 0.36, -r * 0.80),
					c + Vector2(0.0, -r * 0.44),
					c + Vector2(-r * 0.36, -r * 0.80),
				])
				draw_polyline(coat, tint, 1.4, true)


var draft: AppearanceDraftController = null

var _is_headless: bool = false
var _is_built: bool = false
var _is_cleaned_up: bool = false
var _viewport_bounds: Vector2 = Vector2.ZERO
var _active_tab: String = "body"
var _syncing_controls: bool = false
var _bound_hub: Node = null
var _external_assembler: CharacterAssembler = null
var _owned_assembler: CharacterAssembler = null
var _owned_rig: AvatarRig = null
var _owned_stage_root: Node3D = null
var _preview_turntable: Node3D = null
var _preview_camera: Camera3D = null
var _preview_viewport: SubViewport = null
var _preview_yaw_deg: float = 18.0
var _preview_zoom_mode: String = "full" # "full" | "face"
var _preview_pose_id: String = "idle"
var _preview_sim_time: float = 0.0
var _last_mounted_outfit_sig: String = ""
var _last_rig_tier: String = ""

# Core layout nodes (from character_customizer.tscn or built dynamically)
var _scrim: ColorRect = null
var _modal_shell: PanelContainer = null
var _nav_spine: PanelContainer = null
var _nav_spine_vbox: VBoxContainer = null
var _center_stage: PanelContainer = null
var _center_stage_vbox: VBoxContainer = null
var _right_folio_col: PanelContainer = null
var _right_folio_vbox: VBoxContainer = null
var _footer_bar: PanelContainer = null
var _footer_hbox: HBoxContainer = null

# Spine widgets
var _tab_buttons: Dictionary = {}
var _tab_glyphs: Dictionary = {}
var _tab_labels: Dictionary = {}
var _close_btn: Button = null

# Center Stage widgets
var _stage_title_label: Label = null
var _stage_meta_label: Label = null
var _stage_dirty_badge: PanelContainer = null
var _stage_dirty_label: Label = null
var _stage_viewport_frame: PanelContainer = null
var _stage_hair_status_label: Label = null
var _pose_buttons: Dictionary = {}
var _zoom_buttons: Dictionary = {}

# Right Warm-Parchment Folio widgets
var _folio_card: PanelContainer = null
var _folio_header_label: Label = null
var _folio_scroll: ScrollContainer = null
var _tab_pages: Dictionary = {}

# Tab 0: Body & Race
var _race_buttons: Dictionary = {}
var _build_buttons: Dictionary = {}
var _height_slider: HSlider = null
var _height_value_label: Label = null
var _shoulder_slider: HSlider = null
var _shoulder_value_label: Label = null
var _waist_slider: HSlider = null
var _waist_value_label: Label = null
var _hip_slider: HSlider = null
var _hip_value_label: Label = null
var _muscle_slider: HSlider = null
var _muscle_value_label: Label = null

# Tab 1: Face & Hair
var _face_buttons: Dictionary = {}
var _hair_buttons: Dictionary = {}
var _brow_buttons: Dictionary = {}
var _beard_buttons: Dictionary = {}
var _ear_horn_buttons: Dictionary = {}
var _tattoo_scar_buttons: Dictionary = {}

# Tab 2: Palette Swatches
var _skin_swatch_grid: GridContainer = null
var _hair_swatch_grid: GridContainer = null
var _iris_swatch_grid: GridContainer = null
var _skin_swatch_buttons: Dictionary = {}
var _hair_swatch_buttons: Dictionary = {}
var _iris_swatch_buttons: Dictionary = {}
var _skin_active_label: Label = null
var _hair_active_label: Label = null
var _iris_active_label: Label = null
var _last_palette_race_id: String = ""

# Tab 3: Wardrobe Preview
var _outfit_buttons: Dictionary = {}
var _hat_toggle: CheckButton = null
var _hat_hair_notice_label: Label = null
var _dye_buttons: Dictionary = {}

# Footer Action Buttons
var _footer_status_label: Label = null
var _undo_btn: Button = null
var _redo_btn: Button = null
var _reset_btn: Button = null
var _cancel_btn: Button = null
var _confirm_btn: Button = null


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	if draft == null:
		draft = AppearanceDraftController.new()
	_ensure_ui_built()
	_connect_draft_signals()
	select_tab(_active_tab)
	_refresh_all_controls()
	_sync_preview_rig(true)
	_reflow_layout()


func _process(delta: float) -> void:
	if not visible or _is_cleaned_up:
		return
	var rig: AvatarRig = _get_active_preview_rig()
	if rig == null or not is_instance_valid(rig):
		return
	_preview_sim_time += minf(delta, 0.05)
	if _preview_pose_id == "walk":
		rig.apply_action_pose("walk", _preview_sim_time)
	elif _preview_pose_id == "idle":
		rig.apply_action_pose("idle", _preview_sim_time)
	var asm: CharacterAssembler = _get_active_preview_assembler()
	if asm != null and is_instance_valid(asm):
		asm.step(minf(delta, 0.033), Vector3.ZERO, Vector3(0.4, 0.0, -0.8))


func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED and _is_built:
		_reflow_layout()


func _exit_tree() -> void:
	cleanup()


# ============================================================================
# Public Entry Points & Lifecycle
# ============================================================================

func open_customizer(
	hub: Node = null,
	p_actor_id: String = "player_hero",
	preview_assembler: CharacterAssembler = null,
	initial_recipe: Dictionary = {}
) -> Dictionary:
	_is_cleaned_up = false
	if draft == null:
		draft = AppearanceDraftController.new()
	_ensure_ui_built()
	_connect_draft_signals()

	_bound_hub = hub
	if preview_assembler != null and is_instance_valid(preview_assembler):
		bind_preview_assembler(preview_assembler)
	else:
		_ensure_internal_preview_stage()

	var begin_res: Dictionary = {}
	if not initial_recipe.is_empty():
		begin_res = draft.begin_from_recipe(initial_recipe)
	elif hub != null and is_instance_valid(hub) and hub.has_method("get_character_appearance"):
		begin_res = draft.begin_from_hub(hub, p_actor_id)
		if not bool(begin_res.get("ok", false)):
			var fallback_rec: Dictionary = draft.build_default_recipe_for_race("c2_rc_race_steppe_nomad_human", p_actor_id, 1)
			begin_res = draft.begin_from_recipe(fallback_rec, 1)
	else:
		var def_rec: Dictionary = draft.build_default_recipe_for_race("c2_rc_race_steppe_nomad_human", p_actor_id, 1)
		begin_res = draft.begin_from_recipe(def_rec, 1)

	visible = true
	mouse_filter = Control.MOUSE_FILTER_STOP
	_last_mounted_outfit_sig = ""
	_last_rig_tier = ""
	_refresh_all_controls()
	_sync_preview_rig(true)
	_reflow_layout()
	_set_footer_status("已载入角色档案，修改仅在确认后写入", Tokens.MIST)
	return begin_res


func close_customizer(cancel_draft: bool = true) -> void:
	if cancel_draft and draft != null:
		draft.cancel()
		_last_mounted_outfit_sig = ""
		_sync_preview_rig(true)
	visible = false
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	closed.emit(not cancel_draft)


func bind_hub(hub: Node) -> void:
	_bound_hub = hub


func bind_preview_assembler(assembler: CharacterAssembler) -> void:
	_external_assembler = assembler
	_last_mounted_outfit_sig = ""
	_last_rig_tier = ""
	if _is_built and draft != null:
		_sync_preview_rig(true)


func get_draft_controller() -> AppearanceDraftController:
	if draft == null:
		draft = AppearanceDraftController.new()
	return draft


func get_preview_assembler() -> CharacterAssembler:
	return _get_active_preview_assembler()


func get_preview_rig() -> AvatarRig:
	return _get_active_preview_rig()


func set_viewport_bounds(vp_sz: Vector2) -> void:
	_viewport_bounds = vp_sz
	if _is_built:
		_reflow_layout()


func get_modal_rect() -> Rect2:
	return _modal_shell.get_rect() if (_modal_shell != null and is_instance_valid(_modal_shell)) else Rect2()


func get_close_button() -> Button:
	return _close_btn


func get_active_tab() -> String:
	return _active_tab


func get_freeport_ui_metadata() -> Dictionary:
	var folio_bg: Color = Color.BLACK
	if _folio_card != null:
		var sb: StyleBox = _folio_card.get_theme_stylebox("panel")
		if sb is StyleBoxFlat:
			folio_bg = (sb as StyleBoxFlat).bg_color
	var shell_bg: Color = Color.BLACK
	if _modal_shell != null:
		var ssb: StyleBox = _modal_shell.get_theme_stylebox("panel")
		if ssb is StyleBoxFlat:
			shell_bg = (ssb as StyleBoxFlat).bg_color
	var active_tab_bg: Color = Color.BLACK
	var active_btn: Button = _tab_buttons.get(_active_tab, null) as Button
	if active_btn != null:
		var tsb: StyleBox = active_btn.get_theme_stylebox("normal")
		if tsb is StyleBoxFlat:
			active_tab_bg = (tsb as StyleBoxFlat).bg_color
	var confirm_bg: Color = Color.BLACK
	if _confirm_btn != null:
		var csb: StyleBox = _confirm_btn.get_theme_stylebox("normal")
		if csb is StyleBoxFlat:
			confirm_bg = (csb as StyleBoxFlat).bg_color
	return {
		"theme_id": "freeport_at_sundown_a8125030",
		"shell_bg_hex": shell_bg.to_html(false),
		"paper_folio_hex": folio_bg.to_html(false),
		"active_tab_hex": active_tab_bg.to_html(false),
		"confirm_ochre_hex": confirm_bg.to_html(false),
		"paper_ink_hex": Tokens.INK.to_html(false),
		"close_button_size": _close_btn.custom_minimum_size if _close_btn != null else Vector2.ZERO,
		"close_button_text": _close_btn.text if _close_btn != null else "",
		"tab_count": TAB_SPECS.size(),
		"blur_shader_count": 0,
	}


func cleanup() -> void:
	if _is_cleaned_up:
		return
	_is_cleaned_up = true

	if _owned_assembler != null and is_instance_valid(_owned_assembler):
		_owned_assembler.teardown()
		if _owned_assembler.get_parent() != null:
			_owned_assembler.get_parent().remove_child(_owned_assembler)
		_owned_assembler.free()
	_owned_assembler = null

	if _owned_rig != null and is_instance_valid(_owned_rig):
		_owned_rig.clear_modular_parts(true)
		if _owned_rig.get_parent() != null:
			_owned_rig.get_parent().remove_child(_owned_rig)
		_owned_rig.free()
	_owned_rig = null

	if _owned_stage_root != null and is_instance_valid(_owned_stage_root):
		if _owned_stage_root.get_parent() != null:
			_owned_stage_root.get_parent().remove_child(_owned_stage_root)
		_owned_stage_root.free()
	_owned_stage_root = null

	_preview_turntable = null
	_preview_camera = null
	_preview_viewport = null
	_external_assembler = null
	_bound_hub = null

	_tab_buttons.clear()
	_tab_glyphs.clear()
	_tab_labels.clear()
	_tab_pages.clear()
	_pose_buttons.clear()
	_zoom_buttons.clear()
	_race_buttons.clear()
	_build_buttons.clear()
	_face_buttons.clear()
	_hair_buttons.clear()
	_brow_buttons.clear()
	_beard_buttons.clear()
	_ear_horn_buttons.clear()
	_tattoo_scar_buttons.clear()
	_skin_swatch_buttons.clear()
	_hair_swatch_buttons.clear()
	_iris_swatch_buttons.clear()
	_outfit_buttons.clear()
	_dye_buttons.clear()


# ============================================================================
# Interactive Control Handlers (UI + Programmatic Parity)
# ============================================================================

func select_tab(tab_id: String) -> void:
	var norm: String = tab_id.strip_edges().to_lower()
	var valid_found: bool = false
	var header_zh: String = "体格与种族"
	for spec: Dictionary in TAB_SPECS:
		if str(spec["id"]) == norm:
			valid_found = true
			header_zh = str(spec["label_zh"])
			break
	if not valid_found:
		norm = "body"
		header_zh = "体格与种族"
	_active_tab = norm

	for tid_raw: Variant in _tab_pages.keys():
		var tid: String = str(tid_raw)
		var page: Control = _tab_pages[tid_raw] as Control
		if page != null and is_instance_valid(page):
			page.visible = (tid == _active_tab)

	if _folio_header_label != null:
		_folio_header_label.text = header_zh
	if _folio_scroll != null:
		_folio_scroll.scroll_vertical = 0

	_update_spine_tab_styles()


func select_race(race_id: String) -> Dictionary:
	var res: Dictionary = draft.set_race(race_id)
	_handle_mutation_result(res, "已切换种族血统")
	return res


func select_body_build(build_id: String) -> Dictionary:
	var res: Dictionary = draft.set_body_build(build_id)
	_handle_mutation_result(res, "已调整体型基础")
	return res


func set_height_scale(height_scale: float) -> Dictionary:
	var res: Dictionary = draft.set_height_scale(height_scale)
	_handle_mutation_result(res, "已调整身高比例")
	return res


func set_body_morphs(shoulder_pm: int, waist_pm: int, hip_pm: int, muscle_pm: int) -> Dictionary:
	var res: Dictionary = draft.set_body_morphs(shoulder_pm, waist_pm, hip_pm, muscle_pm)
	_handle_mutation_result(res, "已微调体态比例")
	return res


func select_face_preset(face_id: String) -> Dictionary:
	var res: Dictionary = draft.set_face_preset(face_id)
	_handle_mutation_result(res, "已更换脸型")
	return res


func select_hairstyle(hair_id: String) -> Dictionary:
	var res: Dictionary = draft.set_hairstyle(hair_id)
	_handle_mutation_result(res, "已更换发型")
	return res


func select_eyebrow(brow_id: String) -> Dictionary:
	var res: Dictionary = draft.set_eyebrow(brow_id)
	_handle_mutation_result(res, "已更换眉形")
	return res


func select_beard(beard_id: Variant) -> Dictionary:
	var res: Dictionary = draft.set_beard(beard_id)
	_handle_mutation_result(res, "已更新胡须")
	return res


func select_ear_horn(attachment_id: Variant) -> Dictionary:
	var res: Dictionary = draft.set_ear_horn_attachment(attachment_id)
	_handle_mutation_result(res, "已更新种族耳角")
	return res


func select_tattoo_scar(mark_id: Variant) -> Dictionary:
	var res: Dictionary = draft.set_tattoo_scar(mark_id)
	_handle_mutation_result(res, "已更新纹身与伤疤")
	return res


func select_skin_color(hex_or_id: String) -> Dictionary:
	var res: Dictionary = draft.set_skin_color(hex_or_id)
	_handle_mutation_result(res, "已更新肤色")
	return res


func select_hair_color(hex_or_id: String) -> Dictionary:
	var res: Dictionary = draft.set_hair_color(hex_or_id)
	_handle_mutation_result(res, "已更新发色")
	return res


func select_eye_iris_color(hex_or_id: String) -> Dictionary:
	var res: Dictionary = draft.set_eye_iris_color(hex_or_id)
	_handle_mutation_result(res, "已更新瞳色")
	return res


func select_preview_outfit(outfit_id: String) -> Dictionary:
	var res: Dictionary = draft.set_preview_outfit(outfit_id)
	_handle_mutation_result(res, "已切换试穿预览套装 (仅预览)")
	return res


func set_preview_hat_visible(hat_visible: bool) -> Dictionary:
	var res: Dictionary = draft.set_preview_hat_visible(hat_visible)
	_handle_mutation_result(res, "已佩戴试穿头饰" if hat_visible else "已摘下试穿头饰，恢复完整发型")
	return res


func select_preview_dye(dye_palette_id: String) -> Dictionary:
	var res: Dictionary = draft.set_preview_dye_palette(dye_palette_id)
	_handle_mutation_result(res, "已切换预览染坊色板 (仅预览)")
	return res


func rotate_preview(delta_deg: float, absolute: bool = false) -> float:
	_preview_yaw_deg = fposmod(delta_deg if absolute else (_preview_yaw_deg + delta_deg), 360.0)
	if _preview_turntable != null and is_instance_valid(_preview_turntable):
		_preview_turntable.rotation.y = deg_to_rad(_preview_yaw_deg)
	return _preview_yaw_deg


func set_preview_zoom(mode: String) -> void:
	_preview_zoom_mode = "face" if mode == "face" else "full"
	if _preview_camera != null and is_instance_valid(_preview_camera):
		if _preview_zoom_mode == "face":
			_preview_camera.position = Vector3(0.0, 1.56, 0.92)
			_preview_camera.look_at(Vector3(0.0, 1.54, 0.0), Vector3.UP)
		else:
			_preview_camera.position = Vector3(0.0, 1.06, 2.55)
			_preview_camera.look_at(Vector3(0.0, 0.96, 0.0), Vector3.UP)
	for zk_raw: Variant in _zoom_buttons.keys():
		var zk: String = str(zk_raw)
		var zb: Button = _zoom_buttons[zk_raw] as Button
		if zb != null and is_instance_valid(zb):
			_style_stage_chip_button(zb, zk == _preview_zoom_mode)


func set_preview_pose(pose_id: String) -> Dictionary:
	var pid: String = pose_id.strip_edges().to_lower()
	_preview_pose_id = pid
	var rig: AvatarRig = _get_active_preview_rig()
	var res: Dictionary = {"ok": false}
	if rig != null and is_instance_valid(rig):
		if pid == "1h_sword" or pid == "magic_staff":
			res = rig.apply_combat_set_v2(pid, 0.25)
		else:
			res = rig.apply_action_pose(pid, 0.25)
	for pk_raw: Variant in _pose_buttons.keys():
		var pk: String = str(pk_raw)
		var pb: Button = _pose_buttons[pk_raw] as Button
		if pb != null and is_instance_valid(pb):
			_style_stage_chip_button(pb, pk == _preview_pose_id)
	return res


func undo_edit() -> Dictionary:
	var res: Dictionary = draft.undo()
	if bool(res.get("ok", false)):
		_set_footer_status("已撤销上一步修改", Tokens.OCHRE)
	else:
		_set_footer_status("暂无可撤销记录", Tokens.MIST)
	return res


func redo_edit() -> Dictionary:
	var res: Dictionary = draft.redo()
	if bool(res.get("ok", false)):
		_set_footer_status("已重做修改", Tokens.OCHRE)
	else:
		_set_footer_status("暂无可重做记录", Tokens.MIST)
	return res


func reset_to_default() -> Dictionary:
	var res: Dictionary = draft.reset_to_default()
	_handle_mutation_result(res, "已恢复当前种族默认外观")
	return res


func cancel_changes() -> Dictionary:
	var res: Dictionary = draft.cancel()
	_last_mounted_outfit_sig = ""
	_sync_preview_rig(true)
	_set_footer_status("已取消修改并恢复原角色档案", Tokens.MIST)
	cancelled.emit(draft.get_committed_recipe())
	close_customizer(false)
	return res


func confirm_changes(cmd_id: String = "") -> Dictionary:
	if _bound_hub == null or not is_instance_valid(_bound_hub):
		var err_res: Dictionary = {
			"ok": false,
			"code": "hub_unavailable",
			"error": "No SeedSubsystemHub bound for appearance commit",
		}
		_set_footer_status("无法提交：未连接权威角色档案服务", Tokens.STATUS_DANGER)
		return err_res

	var res: Dictionary = draft.commit(_bound_hub, cmd_id)
	if bool(res.get("ok", false)):
		_set_footer_status("外观已原子提交至权威档案 (v%d)" % int(res.get("committed_revision", 1)), Tokens.STATUS_SUCCESS)
		confirmed.emit(res)
		close_customizer(false)
	else:
		_set_footer_status("提交被拒绝: %s" % str(res.get("error", res.get("code", "unknown"))), Tokens.STATUS_DANGER)
	return res


# ============================================================================
# Live 3D AvatarRig + CharacterAssembler Preview Synchronization
# ============================================================================

func _get_active_preview_assembler() -> CharacterAssembler:
	if _external_assembler != null and is_instance_valid(_external_assembler):
		return _external_assembler
	return _owned_assembler


func _get_active_preview_rig() -> AvatarRig:
	var asm: CharacterAssembler = _get_active_preview_assembler()
	if asm != null and is_instance_valid(asm):
		var r: AvatarRig = asm.get_avatar_rig()
		if r != null and is_instance_valid(r):
			return r
	return _owned_rig


func _ensure_internal_preview_stage() -> void:
	if _owned_assembler != null and is_instance_valid(_owned_assembler) and _owned_rig != null and is_instance_valid(_owned_rig):
		return
	if _preview_viewport == null or not is_instance_valid(_preview_viewport):
		return

	_owned_stage_root = Node3D.new()
	_owned_stage_root.name = "PreviewStageRoot"
	_preview_viewport.add_child(_owned_stage_root)

	# Warm Freeport at Sundown 3-point studio lighting (zero blur/post shaders)
	var key_light := DirectionalLight3D.new()
	key_light.name = "SundownKeyLight"
	key_light.light_color = Color("#ffdfb5")
	key_light.light_energy = 1.65
	key_light.rotation_degrees = Vector3(-34.0, 28.0, 0.0)
	_owned_stage_root.add_child(key_light)

	var rim_light := DirectionalLight3D.new()
	rim_light.name = "HarborTealRimLight"
	rim_light.light_color = Color("#7ec4c0")
	rim_light.light_energy = 0.72
	rim_light.rotation_degrees = Vector3(-16.0, -142.0, 0.0)
	_owned_stage_root.add_child(rim_light)

	_preview_camera = Camera3D.new()
	_preview_camera.name = "PreviewCamera"
	_preview_camera.fov = 34.0
	_preview_camera.position = Vector3(0.0, 1.06, 2.55)
	_owned_stage_root.add_child(_preview_camera)
	_preview_camera.look_at(Vector3(0.0, 0.96, 0.0), Vector3.UP)

	_preview_turntable = Node3D.new()
	_preview_turntable.name = "PreviewTurntable"
	_preview_turntable.rotation.y = deg_to_rad(_preview_yaw_deg)
	_owned_stage_root.add_child(_preview_turntable)

	_owned_rig = AvatarRig.new()
	_owned_rig.name = "PreviewAvatarRig"
	_preview_turntable.add_child(_owned_rig)
	_owned_rig.initialize_rig_v2("standard", {
		"include_facial_bones": true,
		"include_split_skirt_bones": true,
		"enable_motion_v2": true,
	})
	_attach_body_region_meshes(_owned_rig)

	_owned_assembler = CharacterAssembler.new()
	_owned_assembler.name = "PreviewCharacterAssembler"
	_owned_stage_root.add_child(_owned_assembler)
	_owned_assembler.bind_avatar(_owned_rig, null, "customizer_preview")


func _attach_body_region_meshes(rig: AvatarRig) -> void:
	if rig == null or not is_instance_valid(rig):
		return
	var specs: Dictionary = {
		"HEAD": [Vector3(0.0, 1.66, 0.0), Vector3(0.11, 0.21, 0.115)],
		"NECK": [Vector3(0.0, 1.50, 0.0), Vector3(0.055, 0.10, 0.055)],
		"CHEST": [Vector3(0.0, 1.32, 0.0), Vector3(0.20, 0.30, 0.14)],
		"BACK": [Vector3(0.0, 1.32, -0.04), Vector3(0.18, 0.28, 0.10)],
		"ABDOMEN": [Vector3(0.0, 1.08, 0.0), Vector3(0.16, 0.22, 0.12)],
		"PELVIS": [Vector3(0.0, 0.92, 0.0), Vector3(0.17, 0.18, 0.13)],
		"UPPER_ARM_L": [Vector3(-0.24, 1.24, 0.0), Vector3(0.055, 0.26, 0.055)],
		"UPPER_ARM_R": [Vector3(0.24, 1.24, 0.0), Vector3(0.055, 0.26, 0.055)],
		"FOREARM_L": [Vector3(-0.26, 0.98, 0.0), Vector3(0.046, 0.24, 0.046)],
		"FOREARM_R": [Vector3(0.26, 0.98, 0.0), Vector3(0.046, 0.24, 0.046)],
		"HAND_L": [Vector3(-0.26, 0.82, 0.01), Vector3(0.042, 0.10, 0.036)],
		"HAND_R": [Vector3(0.26, 0.82, 0.01), Vector3(0.042, 0.10, 0.036)],
		"THIGH_L": [Vector3(-0.105, 0.69, 0.0), Vector3(0.082, 0.42, 0.082)],
		"THIGH_R": [Vector3(0.105, 0.69, 0.0), Vector3(0.082, 0.42, 0.082)],
		"SHIN_L": [Vector3(-0.105, 0.30, 0.0), Vector3(0.062, 0.38, 0.062)],
		"SHIN_R": [Vector3(0.105, 0.30, 0.0), Vector3(0.062, 0.38, 0.062)],
		"FOOT_L": [Vector3(-0.105, 0.05, 0.04), Vector3(0.058, 0.10, 0.11)],
		"FOOT_R": [Vector3(0.105, 0.05, 0.04), Vector3(0.058, 0.10, 0.11)],
	}
	for reg_raw: Variant in specs.keys():
		var reg: String = str(reg_raw)
		if rig.get_node_or_null("PreviewBody_" + reg) != null:
			continue
		var entry: Array = specs[reg_raw] as Array
		var pos: Vector3 = entry[0] as Vector3
		var rads: Vector3 = entry[1] as Vector3
		var mi := MeshInstance3D.new()
		mi.name = "PreviewBody_" + reg
		mi.mesh = _make_sculpted_shell_mesh(rads.x, rads.y, rads.z, 10)
		mi.position = pos
		mi.set_meta("body_region", reg)
		mi.set_meta("palette_channel", "skin_living")
		rig.add_child(mi)


func _sync_preview_rig(force_wardrobe: bool = false) -> void:
	if draft == null:
		return
	var asm: CharacterAssembler = _get_active_preview_assembler()
	var rig: AvatarRig = _get_active_preview_rig()
	if asm == null or not is_instance_valid(asm) or rig == null or not is_instance_valid(rig):
		return

	var rec: Dictionary = draft.get_draft_recipe()
	var bp: Dictionary = rec.get("bodyProfile", {}) as Dictionary
	var prev_w: Dictionary = draft.get_preview_wardrobe()
	var dye: Dictionary = draft.get_current_dye_colors()

	# 1. Body build & height scale
	var target_tier: String = draft.draft_build_id
	if not AvatarRig.PROFILE_SCALES.has(target_tier):
		target_tier = str(bp.get("archetype", "standard"))
	var h_scale: float = float(rec.get("heightScale", 1.0))
	var sh_scale: float = float(bp.get("shoulderPermille", 1000)) / 1000.0
	var wa_scale: float = float(bp.get("waistPermille", 1000)) / 1000.0
	var xz_scale: float = clampf((sh_scale + wa_scale) * 0.5, 0.80, 1.32)
	rig.scale = Vector3(xz_scale, clampf(h_scale, 0.88, 1.14), xz_scale)
	rig.set_meta("preview_race_id", str(rec.get("raceId", "")))
	rig.set_meta("preview_build_id", target_tier)
	rig.set_meta("preview_face_preset_id", str(rec.get("facePresetId", "")))

	# 2. Modular Face / Hair / Brow / Beard / Racial Ears & Horns / Tattoo & Scar
	var face_id: String = str(rec.get("facePresetId", "steppe_heroic_01"))
	var face_node := Node3D.new()
	face_node.name = "FacePreset_" + face_id
	var face_mi := MeshInstance3D.new()
	face_mi.mesh = _make_sculpted_shell_mesh(0.095, 0.16, 0.10, 10)
	face_mi.set_meta("palette_channel", "skin_living")
	face_node.add_child(face_mi)
	var iris_mi := MeshInstance3D.new()
	iris_mi.name = "EyeIrisPreview"
	iris_mi.mesh = _make_sculpted_shell_mesh(0.018, 0.018, 0.014, 8)
	iris_mi.position = Vector3(0.0, 0.012, 0.088)
	iris_mi.set_meta("palette_channel", "eye_iris")
	face_node.add_child(iris_mi)
	rig.attach_modular_part("face", face_node, "head.face")

	# Hair coexistence variants: register ONLY when hairstyleId changed or missing,
	# preserving non-destructive hair coexistence across hat toggles!
	var hair_id: String = str(rec.get("hairstyleId", "steppe_braid_03"))
	if rig.get_saved_hairstyle_id() != hair_id or rig.get_modular_part("hair") == null:
		var v_default := Node3D.new()
		v_default.name = "HairDefault_" + hair_id
		var hd_mi := MeshInstance3D.new()
		hd_mi.mesh = _make_sculpted_shell_mesh(0.12, 0.14, 0.125, 10)
		hd_mi.set_meta("palette_channel", "hair")
		v_default.add_child(hd_mi)

		var v_under_hat := Node3D.new()
		v_under_hat.name = "HairUnderHat_" + hair_id
		var hu_mi := MeshInstance3D.new()
		hu_mi.mesh = _make_sculpted_shell_mesh(0.108, 0.09, 0.112, 10)
		hu_mi.set_meta("palette_channel", "hair")
		v_under_hat.add_child(hu_mi)

		var v_under_helmet := Node3D.new()
		v_under_helmet.name = "HairUnderHelmet_" + hair_id
		var hh_mi := MeshInstance3D.new()
		hh_mi.mesh = _make_sculpted_shell_mesh(0.098, 0.06, 0.102, 8)
		hh_mi.set_meta("palette_channel", "hair")
		v_under_helmet.add_child(hh_mi)

		var r_crown := Node3D.new()
		r_crown.name = "HairRegion_scalp_crown"
		var r_crest := Node3D.new()
		r_crest.name = "HairRegion_upper_crest_locks"
		rig.register_hair_variants(
			hair_id,
			{
				"hair.default": v_default,
				"hair.under_hat": v_under_hat,
				"hair.under_helmet": v_under_helmet,
			},
			{
				"scalp_crown": r_crown,
				"upper_crest_locks": r_crest,
			}
		)
		force_wardrobe = true

	var brow_id: String = str(rec.get("eyebrowId", "straight_02"))
	var brow_node := Node3D.new()
	brow_node.name = "Brow_" + brow_id
	var brow_mi := MeshInstance3D.new()
	brow_mi.mesh = _make_sculpted_shell_mesh(0.055, 0.012, 0.012, 6)
	brow_mi.set_meta("palette_channel", "hair")
	brow_node.add_child(brow_mi)
	rig.attach_modular_part("brow", brow_node, "head.face")

	var beard_v: Variant = rec.get("beardId", null)
	if beard_v == null or str(beard_v).is_empty():
		rig.detach_modular_part("beard", true)
	else:
		var beard_node := Node3D.new()
		beard_node.name = "Beard_" + str(beard_v)
		var beard_mi := MeshInstance3D.new()
		beard_mi.mesh = _make_sculpted_shell_mesh(0.068, 0.055, 0.052, 8)
		beard_mi.set_meta("palette_channel", "hair")
		beard_node.add_child(beard_mi)
		rig.attach_modular_part("beard", beard_node, "head.beard")

	var ear_v: Variant = rec.get("earHornAttachmentId", null)
	if ear_v == null or str(ear_v).is_empty():
		rig.detach_modular_part("ear.L", true)
		rig.detach_modular_part("ear.R", true)
		rig.detach_modular_part("horn.L", true)
		rig.detach_modular_part("horn.R", true)
	else:
		var ear_id: String = str(ear_v)
		var is_horn: bool = ear_id.contains("horn")
		if is_horn:
			rig.detach_modular_part("ear.L", true)
			rig.detach_modular_part("ear.R", true)
			for side: String in ["horn.L", "horn.R"]:
				var hn := Node3D.new()
				hn.name = "Attachment_%s_%s" % [ear_id, side.replace(".", "_")]
				var hmi := MeshInstance3D.new()
				hmi.mesh = _make_sculpted_shell_mesh(0.024, 0.11, 0.024, 8)
				hmi.set_meta("palette_channel", "hair")
				hn.add_child(hmi)
				rig.attach_modular_part(side, hn, "head." + side)
		else:
			rig.detach_modular_part("horn.L", true)
			rig.detach_modular_part("horn.R", true)
			for side_e: String in ["ear.L", "ear.R"]:
				var en := Node3D.new()
				en.name = "Attachment_%s_%s" % [ear_id, side_e.replace(".", "_")]
				var emi := MeshInstance3D.new()
				emi.mesh = _make_sculpted_shell_mesh(0.026, 0.048, 0.018, 8)
				emi.set_meta("palette_channel", "skin_living")
				en.add_child(emi)
				rig.attach_modular_part(side_e, en, "head." + side_e)

	var mark_v: Variant = rec.get("tattooScarId", null)
	if mark_v == null or str(mark_v).is_empty():
		rig.detach_modular_part("tattoo", true)
	else:
		var mn := Node3D.new()
		mn.name = "Mark_" + str(mark_v)
		var mmi := MeshInstance3D.new()
		mmi.mesh = _make_sculpted_shell_mesh(0.016, 0.032, 0.006, 6)
		mmi.set_meta("palette_channel", "cloth_secondary")
		mn.add_child(mmi)
		rig.attach_modular_part("tattoo", mn, "face.cheek.L")

	# 3. Preview Wardrobe via CharacterAssembler (strictly preview-only!)
	var outfit_id: String = str(prev_w.get("outfit_id", "steppe_deel_a"))
	var hat_vis: bool = bool(prev_w.get("hat_visible", true))
	var outfit_sig: String = "%s|%s|%s" % [outfit_id, "hat" if hat_vis else "nohat", hair_id]
	if force_wardrobe or outfit_sig != _last_mounted_outfit_sig:
		_apply_preview_wardrobe_to_assembler(asm, outfit_id, hat_vis)
		_last_mounted_outfit_sig = outfit_sig

	# 4. Per-instance shader palette uniforms (skin, hair, eye iris, preview cloth dyes)
	asm.set_actor_palette({
		"skin_living": str(rec.get("skinToneHex", "#c28a5e")),
		"hair": str(rec.get("hairColorHex", "#1b1817")),
		"eye_iris": str(rec.get("eyeIrisHex", "#8f511c")),
		"cloth_primary": str(dye.get("cloth_primary", "#284c7a")),
		"cloth_secondary": str(dye.get("cloth_secondary", "#9b2c26")),
		"cloth_accent": str(dye.get("cloth_accent", "#d9a441")),
	})

	_refresh_stage_header_and_hair_status()


func _apply_preview_wardrobe_to_assembler(asm: CharacterAssembler, outfit_id: String, hat_visible: bool) -> void:
	if asm == null or not is_instance_valid(asm):
		return
	var existing_ids: Array[String] = []
	for k_raw: Variant in asm.get_mounted_records().keys():
		existing_ids.append(str(k_raw))

	if outfit_id == "none":
		if not existing_ids.is_empty():
			var prep_clear: Dictionary = asm.prepare_batch([], existing_ids, true)
			if bool(prep_clear.get("ok", false)):
				asm.commit_tx(str(prep_clear["tx_id"]))
		return

	var presets: Dictionary = draft.steppe_outfits.get("outfitPresets", {}) as Dictionary
	var preset: Dictionary = presets.get(outfit_id, {}) as Dictionary
	var piece_ids: Array = (preset.get("pieces", []) as Array).duplicate()
	var plans: Array = []
	for pid_v: Variant in piece_ids:
		var pid: String = str(pid_v)
		var is_hat_piece: bool = (pid == "steppe_deel_hat_a" or pid == "steppe_falconer_headband_b")
		if is_hat_piece and not hat_visible:
			continue
		plans.append(_build_preview_piece_plan(pid))

	var prep: Dictionary = asm.prepare_batch(plans, existing_ids, true)
	if bool(prep.get("ok", false)):
		asm.commit_tx(str(prep["tx_id"]))


func _build_preview_piece_plan(piece_id: String) -> Dictionary:
	var pieces: Dictionary = draft.steppe_outfits.get("wearablePieces", {}) as Dictionary
	var spec: Dictionary = (pieces.get(piece_id, {}) as Dictionary).duplicate(true)
	var plan: Dictionary = {
		"item_id": piece_id,
		"item_instance_id": "preview_" + piece_id,
		"host_slot": str(spec.get("hostSlot", "upper_outfit")),
		"mount_slots": (spec.get("mountSlots", ["outer_top"]) as Array).duplicate(),
		"layer": int(spec.get("layer", 2)),
		"opt_tier": str(spec.get("optTier", "G-OPT1")),
		"required_bones": (spec.get("requiredBones", []) as Array).duplicate(),
		"required_sockets": (spec.get("requiredSockets", []) as Array).duplicate(),
		"body_mask": ((spec.get("bodyMask", {}) as Dictionary).get("coverageMask", []) as Array).duplicate(),
		"hair_coexistence": (spec.get("hairCoexistence", {}) as Dictionary).duplicate(true),
		"cloth_parts": (spec.get("clothParts", []) as Array).duplicate(true),
	}

	if piece_id == "steppe_deel_coat_a":
		var torso_m: ArrayMesh = _make_sculpted_shell_mesh(0.24, 0.56, 0.18, 12)
		var sleeve_m: ArrayMesh = _make_sculpted_shell_mesh(0.07, 0.28, 0.07, 8)
		plan["bone_parts"] = [
			{"part_id": "deel_chest", "primary_bone": "chest", "mesh": torso_m, "palette_channel": "cloth_primary"},
			{"part_id": "deel_arm_l", "primary_bone": "upperArm.L", "mesh": sleeve_m, "palette_channel": "cloth_primary"},
			{"part_id": "deel_arm_r", "primary_bone": "upperArm.R", "mesh": sleeve_m, "palette_channel": "cloth_primary"},
		]
		plan["split_skirt_panels"] = [
			{
				"part_id": "deel_skirt_front",
				"side": "front",
				"bone": "skirt_F",
				"vertices": [[-0.16, 0.0, 0.04], [0.16, 0.0, 0.04], [0.20, -0.44, 0.07], [-0.20, -0.44, 0.07]],
				"triangles": [[0, 1, 2], [0, 2, 3]],
				"palette_channel": "cloth_primary",
			},
			{
				"part_id": "deel_skirt_back",
				"side": "back",
				"bone": "skirt_B",
				"vertices": [[-0.16, 0.0, -0.04], [0.16, 0.0, -0.04], [0.20, -0.44, -0.07], [-0.20, -0.44, -0.07]],
				"triangles": [[0, 1, 2], [0, 2, 3]],
				"palette_channel": "cloth_primary",
			},
		]
	elif piece_id == "steppe_deel_sash_a" or piece_id == "steppe_falconer_belt_b":
		plan["bone_parts"] = [
			{"part_id": piece_id + "_band", "primary_bone": "pelvis", "mesh": _make_sculpted_shell_mesh(0.22, 0.11, 0.17, 10), "palette_channel": "cloth_secondary"},
		]
	elif piece_id == "steppe_deel_hat_a" or piece_id == "steppe_falconer_headband_b":
		plan["rigid_sockets"] = [
			{"part_id": piece_id + "_crown", "socket_id": "head.crown", "mesh": _make_sculpted_shell_mesh(0.14, 0.15, 0.14, 10), "uniform_scale": 1.0, "palette_channel": "cloth_accent"},
		]
	elif piece_id == "steppe_deel_boots_a" or piece_id == "steppe_falconer_boots_b":
		var boot_m: ArrayMesh = _make_sculpted_shell_mesh(0.065, 0.30, 0.11, 8)
		plan["bone_parts"] = [
			{"part_id": piece_id + "_l", "primary_bone": "foot.L", "mesh": boot_m, "palette_channel": "cloth_secondary"},
			{"part_id": piece_id + "_r", "primary_bone": "foot.R", "mesh": boot_m, "palette_channel": "cloth_secondary"},
		]
	elif piece_id == "steppe_deel_bracers_a" or piece_id == "steppe_falconer_gauntlet_b":
		var cuff_m: ArrayMesh = _make_sculpted_shell_mesh(0.055, 0.18, 0.055, 8)
		plan["bone_parts"] = [
			{"part_id": piece_id + "_l", "primary_bone": "forearm.L", "mesh": cuff_m, "palette_channel": "cloth_accent"},
			{"part_id": piece_id + "_r", "primary_bone": "forearm.R", "mesh": cuff_m, "palette_channel": "cloth_accent"},
		]
	elif piece_id == "steppe_falconer_brigandine_b":
		plan["bone_parts"] = [
			{"part_id": "brigandine_chest", "primary_bone": "chest", "mesh": _make_sculpted_shell_mesh(0.25, 0.50, 0.19, 10), "palette_channel": "cloth_primary"},
		]
		plan["rigid_sockets"] = [
			{"part_id": "pauldron_l", "socket_id": "shoulder.L", "mesh": _make_sculpted_shell_mesh(0.10, 0.11, 0.10, 8), "uniform_scale": 1.0, "palette_channel": "cloth_accent"},
			{"part_id": "pauldron_r", "socket_id": "shoulder.R", "mesh": _make_sculpted_shell_mesh(0.10, 0.11, 0.10, 8), "uniform_scale": 1.0, "palette_channel": "cloth_accent"},
		]
	elif piece_id == "steppe_falconer_cloak_b":
		plan["rigid_sockets"] = [
			{"part_id": "wolf_mantle_clasp", "socket_id": "cape.root", "mesh": _make_sculpted_shell_mesh(0.22, 0.11, 0.14, 10), "uniform_scale": 1.0, "palette_channel": "cloth_secondary"},
		]
	else:
		plan["bone_parts"] = [
			{"part_id": piece_id + "_shell", "primary_bone": "chest", "mesh": _make_sculpted_shell_mesh(0.20, 0.30, 0.16, 8), "palette_channel": "cloth_primary"},
		]
	return plan


static func _make_sculpted_shell_mesh(radius_x: float, height_y: float, radius_z: float, sides: int = 10) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var half_h: float = height_y * 0.5
	for i: int in range(sides):
		var a0: float = float(i) / float(sides) * TAU
		var a1: float = float(i + 1) / float(sides) * TAU
		var p00 := Vector3(cos(a0) * radius_x, -half_h, sin(a0) * radius_z)
		var p10 := Vector3(cos(a1) * radius_x, -half_h, sin(a1) * radius_z)
		var p11 := Vector3(cos(a1) * radius_x * 0.94, half_h, sin(a1) * radius_z * 0.94)
		var p01 := Vector3(cos(a0) * radius_x * 0.94, half_h, sin(a0) * radius_z * 0.94)
		st.set_color(Color(0.92, 0.92, 0.92, 1.0))
		st.set_uv(Vector2(float(i) / float(sides), 0.0))
		st.add_vertex(p00)
		st.set_uv(Vector2(float(i + 1) / float(sides), 0.0))
		st.add_vertex(p10)
		st.set_uv(Vector2(float(i + 1) / float(sides), 1.0))
		st.add_vertex(p11)
		st.set_uv(Vector2(float(i) / float(sides), 0.0))
		st.add_vertex(p00)
		st.set_uv(Vector2(float(i + 1) / float(sides), 1.0))
		st.add_vertex(p11)
		st.set_uv(Vector2(float(i) / float(sides), 1.0))
		st.add_vertex(p01)
	st.generate_normals()
	return st.commit()


# ============================================================================
# UI Construction (Freeport at Sundown Bound-Folio Layout)
# ============================================================================

func _ensure_ui_built() -> void:
	if _is_built:
		return
	_is_built = true
	FreeportTheme.apply_to_root(self, false)

	_bind_or_create_shell_nodes()
	_build_nav_spine_contents()
	_build_center_stage_contents()
	_build_right_folio_contents()
	_build_footer_contents()


func _bind_or_create_shell_nodes() -> void:
	_scrim = get_node_or_null("ScrimBackdrop") as ColorRect
	if _scrim == null:
		_scrim = ColorRect.new()
		_scrim.name = "ScrimBackdrop"
		_scrim.set_anchors_preset(Control.PRESET_FULL_RECT)
		add_child(_scrim)
	_scrim.color = Tokens.MODAL_SCRIM
	_scrim.mouse_filter = Control.MOUSE_FILTER_STOP

	_modal_shell = get_node_or_null("ModalShell") as PanelContainer
	if _modal_shell == null:
		_modal_shell = PanelContainer.new()
		_modal_shell.name = "ModalShell"
		_modal_shell.clip_contents = true
		add_child(_modal_shell)
	_modal_shell.add_theme_stylebox_override("panel", Tokens.make_modal_shell(true))

	var shell_vbox: VBoxContainer = _modal_shell.get_node_or_null("ShellVBox") as VBoxContainer
	if shell_vbox == null:
		shell_vbox = VBoxContainer.new()
		shell_vbox.name = "ShellVBox"
		shell_vbox.add_theme_constant_override("separation", 0)
		_modal_shell.add_child(shell_vbox)

	var main_hbox: HBoxContainer = shell_vbox.get_node_or_null("MainBodyHBox") as HBoxContainer
	if main_hbox == null:
		main_hbox = HBoxContainer.new()
		main_hbox.name = "MainBodyHBox"
		main_hbox.size_flags_vertical = Control.SIZE_EXPAND_FILL
		main_hbox.add_theme_constant_override("separation", 0)
		shell_vbox.add_child(main_hbox)

	_nav_spine = main_hbox.get_node_or_null("NavSpine") as PanelContainer
	if _nav_spine == null:
		_nav_spine = PanelContainer.new()
		_nav_spine.name = "NavSpine"
		_nav_spine.custom_minimum_size = Vector2(104.0, 0.0)
		main_hbox.add_child(_nav_spine)
	_nav_spine.add_theme_stylebox_override("panel", Tokens.make_modal_spine())

	_nav_spine_vbox = _nav_spine.get_node_or_null("NavSpineVBox") as VBoxContainer
	if _nav_spine_vbox == null:
		_nav_spine_vbox = VBoxContainer.new()
		_nav_spine_vbox.name = "NavSpineVBox"
		_nav_spine_vbox.add_theme_constant_override("separation", 8)
		_nav_spine.add_child(_nav_spine_vbox)

	_center_stage = main_hbox.get_node_or_null("CenterStage") as PanelContainer
	if _center_stage == null:
		_center_stage = PanelContainer.new()
		_center_stage.name = "CenterStage"
		_center_stage.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		_center_stage.size_flags_stretch_ratio = 0.9
		main_hbox.add_child(_center_stage)
	var stage_style: StyleBoxFlat = Tokens.make_modal_body(14, 14)
	stage_style.bg_color = Tokens.SEA
	stage_style.border_width_right = 1
	stage_style.border_color = Tokens.HAIRLINE
	_center_stage.add_theme_stylebox_override("panel", stage_style)

	_center_stage_vbox = _center_stage.get_node_or_null("CenterStageVBox") as VBoxContainer
	if _center_stage_vbox == null:
		_center_stage_vbox = VBoxContainer.new()
		_center_stage_vbox.name = "CenterStageVBox"
		_center_stage_vbox.add_theme_constant_override("separation", 8)
		_center_stage.add_child(_center_stage_vbox)

	_right_folio_col = main_hbox.get_node_or_null("RightFolioColumn") as PanelContainer
	if _right_folio_col == null:
		_right_folio_col = PanelContainer.new()
		_right_folio_col.name = "RightFolioColumn"
		_right_folio_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		_right_folio_col.size_flags_stretch_ratio = 1.35
		main_hbox.add_child(_right_folio_col)
	_right_folio_col.add_theme_stylebox_override("panel", Tokens.make_modal_body(14, 14))

	_right_folio_vbox = _right_folio_col.get_node_or_null("RightFolioVBox") as VBoxContainer
	if _right_folio_vbox == null:
		_right_folio_vbox = VBoxContainer.new()
		_right_folio_vbox.name = "RightFolioVBox"
		_right_folio_vbox.add_theme_constant_override("separation", 8)
		_right_folio_col.add_child(_right_folio_vbox)

	_footer_bar = shell_vbox.get_node_or_null("FooterBar") as PanelContainer
	if _footer_bar == null:
		_footer_bar = PanelContainer.new()
		_footer_bar.name = "FooterBar"
		_footer_bar.custom_minimum_size = Vector2(0.0, 56.0)
		shell_vbox.add_child(_footer_bar)
	var foot_s := StyleBoxFlat.new()
	foot_s.bg_color = Tokens.NIGHT
	foot_s.border_width_top = 1
	foot_s.border_color = Tokens.HAIRLINE
	foot_s.content_margin_left = 16.0
	foot_s.content_margin_right = 16.0
	foot_s.content_margin_top = 8.0
	foot_s.content_margin_bottom = 8.0
	_footer_bar.add_theme_stylebox_override("panel", foot_s)

	_footer_hbox = _footer_bar.get_node_or_null("FooterHBox") as HBoxContainer
	if _footer_hbox == null:
		_footer_hbox = HBoxContainer.new()
		_footer_hbox.name = "FooterHBox"
		_footer_hbox.add_theme_constant_override("separation", 10)
		_footer_bar.add_child(_footer_hbox)


func _build_nav_spine_contents() -> void:
	var crown_wrap := CenterContainer.new()
	crown_wrap.custom_minimum_size = Vector2(0.0, 48.0)
	_nav_spine_vbox.add_child(crown_wrap)
	var crown_rect: TextureRect = Tokens.make_crown_mark_rect(46.0)
	crown_wrap.add_child(crown_rect)

	var spine_title := Label.new()
	spine_title.text = "塑形谱录"
	spine_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	Tokens.apply_display_typography(spine_title, 13, Tokens.OCHRE)
	Tokens.configure_single_line_label(spine_title)
	_nav_spine_vbox.add_child(spine_title)

	var sep := HSeparator.new()
	sep.add_theme_stylebox_override("separator", Tokens.make_hairline_separator(false))
	_nav_spine_vbox.add_child(sep)

	for spec: Dictionary in TAB_SPECS:
		var tid: String = str(spec["id"])
		var btn := Button.new()
		btn.name = "CustomizerTab_" + tid
		btn.text = ""
		btn.tooltip_text = str(spec["label_zh"])
		btn.custom_minimum_size = Vector2(0.0, 62.0)
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.focus_mode = Control.FOCUS_ALL
		btn.pressed.connect(select_tab.bind(tid))
		_nav_spine_vbox.add_child(btn)
		_tab_buttons[tid] = btn

		var vb := VBoxContainer.new()
		vb.set_anchors_preset(Control.PRESET_FULL_RECT)
		vb.alignment = BoxContainer.ALIGNMENT_CENTER
		vb.add_theme_constant_override("separation", 3)
		vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
		btn.add_child(vb)

		var gl := CustomizerTabGlyph.new()
		gl.kind = str(spec["glyph"])
		gl.custom_minimum_size = Vector2(22.0, 22.0)
		gl.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		gl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		vb.add_child(gl)
		_tab_glyphs[tid] = gl

		var lbl := Label.new()
		lbl.text = str(spec["short_zh"])
		lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
		Tokens.apply_display_typography(lbl, 13, Tokens.MIST)
		Tokens.configure_single_line_label(lbl)
		vb.add_child(lbl)
		_tab_labels[tid] = lbl

	var spacer := Control.new()
	spacer.size_flags_vertical = Control.SIZE_EXPAND_FILL
	spacer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_nav_spine_vbox.add_child(spacer)

	var close_wrap := CenterContainer.new()
	_nav_spine_vbox.add_child(close_wrap)
	_close_btn = Button.new()
	_close_btn.name = "CustomizerCloseMedallion"
	Tokens.configure_circular_close_button_40px(_close_btn)
	_close_btn.pressed.connect(cancel_changes)
	close_wrap.add_child(_close_btn)


func _build_center_stage_contents() -> void:
	# Header row: Actor Identity & Revision/Dirty Pill
	var hdr := HBoxContainer.new()
	hdr.add_theme_constant_override("separation", 8)
	_center_stage_vbox.add_child(hdr)

	var title_col := VBoxContainer.new()
	title_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_col.add_theme_constant_override("separation", 2)
	hdr.add_child(title_col)

	_stage_title_label = Label.new()
	_stage_title_label.text = "行者塑形台"
	Tokens.apply_display_typography(_stage_title_label, 18, Tokens.SALT)
	Tokens.configure_single_line_label(_stage_title_label)
	title_col.add_child(_stage_title_label)

	_stage_meta_label = Label.new()
	_stage_meta_label.text = "草原游牧人类 | 标准 | 1.76m"
	Tokens.apply_copy_typography(_stage_meta_label, 12, Tokens.MIST)
	Tokens.configure_single_line_label(_stage_meta_label)
	title_col.add_child(_stage_meta_label)

	_stage_dirty_badge = PanelContainer.new()
	_stage_dirty_badge.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_stage_dirty_badge.add_theme_stylebox_override("panel", Tokens.make_wax_badge(true))
	hdr.add_child(_stage_dirty_badge)

	_stage_dirty_label = Label.new()
	_stage_dirty_label.text = "已同步"
	Tokens.apply_copy_typography(_stage_dirty_label, 11, Tokens.SALT)
	_stage_dirty_badge.add_child(_stage_dirty_label)

	# Framed Live 3D Studio Viewport
	_stage_viewport_frame = PanelContainer.new()
	_stage_viewport_frame.name = "PreviewViewportFrame"
	_stage_viewport_frame.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_stage_viewport_frame.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_stage_viewport_frame.custom_minimum_size = Vector2(220.0, 220.0)
	var vp_style := StyleBoxFlat.new()
	vp_style.bg_color = Tokens.NIGHT
	vp_style.border_width_left = 1
	vp_style.border_width_top = 2
	vp_style.border_width_right = 1
	vp_style.border_width_bottom = 1
	vp_style.border_color = Tokens.OCHRE
	vp_style.content_margin_left = 2.0
	vp_style.content_margin_right = 2.0
	vp_style.content_margin_top = 2.0
	vp_style.content_margin_bottom = 2.0
	_stage_viewport_frame.add_theme_stylebox_override("panel", vp_style)
	_center_stage_vbox.add_child(_stage_viewport_frame)

	var svc := SubViewportContainer.new()
	svc.name = "PreviewSubViewportContainer"
	svc.stretch = true
	svc.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	svc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_stage_viewport_frame.add_child(svc)

	_preview_viewport = SubViewport.new()
	_preview_viewport.name = "PreviewSubViewport"
	_preview_viewport.own_world_3d = true
	_preview_viewport.transparent_bg = false
	_preview_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED if _is_headless else SubViewport.UPDATE_ALWAYS
	_preview_viewport.size = Vector2i(360, 420)
	svc.add_child(_preview_viewport)

	# Hair coexistence & preview status readout
	_stage_hair_status_label = Label.new()
	_stage_hair_status_label.text = "发型保留中 | 预览试穿不发放未拥有装备"
	Tokens.apply_copy_typography(_stage_hair_status_label, 11, Tokens.VERDIGRIS)
	Tokens.configure_wrapped_label(_stage_hair_status_label, 2)
	_center_stage_vbox.add_child(_stage_hair_status_label)

	# Turntable + Zoom controls
	var turn_row := HBoxContainer.new()
	turn_row.add_theme_constant_override("separation", 6)
	_center_stage_vbox.add_child(turn_row)

	var turn_specs: Array[Array] = [
		["左转", -45.0, false],
		["正面", 0.0, true],
		["右转", 45.0, false],
		["背面", 180.0, true],
	]
	for ts: Array in turn_specs:
		var tb := Button.new()
		tb.text = str(ts[0])
		tb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tb.custom_minimum_size = Vector2(0.0, 30.0)
		_style_stage_chip_button(tb, false)
		tb.pressed.connect(rotate_preview.bind(float(ts[1]), bool(ts[2])))
		turn_row.add_child(tb)

	for zspec: Array in [["full", "全身"], ["face", "近脸"]]:
		var zid: String = str(zspec[0])
		var zb := Button.new()
		zb.text = str(zspec[1])
		zb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		zb.custom_minimum_size = Vector2(0.0, 30.0)
		_style_stage_chip_button(zb, zid == _preview_zoom_mode)
		zb.pressed.connect(set_preview_zoom.bind(zid))
		turn_row.add_child(zb)
		_zoom_buttons[zid] = zb

	# Preview Pose row (idle / walk / 1h_sword / magic_staff)
	var pose_row := HBoxContainer.new()
	pose_row.add_theme_constant_override("separation", 6)
	_center_stage_vbox.add_child(pose_row)

	for pspec: Dictionary in PREVIEW_POSES:
		var pid: String = str(pspec["id"])
		var pb := Button.new()
		pb.text = str(pspec["label_zh"])
		pb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pb.custom_minimum_size = Vector2(0.0, 30.0)
		_style_stage_chip_button(pb, pid == _preview_pose_id)
		pb.pressed.connect(set_preview_pose.bind(pid))
		pose_row.add_child(pb)
		_pose_buttons[pid] = pb


func _build_right_folio_contents() -> void:
	# Warm-Parchment Freeport Reading & Selection Folio (#f1e6ca + #213338 ink + #943826 rubric)
	_folio_card = PanelContainer.new()
	_folio_card.name = "WarmParchmentCustomizerFolio"
	_folio_card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_folio_card.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_folio_card.add_theme_stylebox_override("panel", Tokens.make_paper_folio(false, 16, 12))
	_right_folio_vbox.add_child(_folio_card)

	var folio_inner := VBoxContainer.new()
	folio_inner.add_theme_constant_override("separation", 8)
	_folio_card.add_child(folio_inner)

	_folio_header_label = Label.new()
	_folio_header_label.text = "体格与种族"
	Tokens.apply_paper_typography(_folio_header_label, 19, true)
	Tokens.configure_single_line_label(_folio_header_label)
	folio_inner.add_child(_folio_header_label)

	var header_rule := HSeparator.new()
	header_rule.add_theme_stylebox_override("separator", Tokens.make_hairline_separator(true))
	folio_inner.add_child(header_rule)

	_folio_scroll = ScrollContainer.new()
	_folio_scroll.name = "FolioControlScroll"
	_folio_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_folio_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO
	_folio_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_folio_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	folio_inner.add_child(_folio_scroll)

	var pages_host := VBoxContainer.new()
	pages_host.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	pages_host.add_theme_constant_override("separation", 10)
	_folio_scroll.add_child(pages_host)

	_build_tab_body_and_race(pages_host)
	_build_tab_face_and_hair(pages_host)
	_build_tab_palette_swatches(pages_host)
	_build_tab_wardrobe_preview(pages_host)


func _build_tab_body_and_race(parent: Control) -> void:
	var page := VBoxContainer.new()
	page.name = "TabPage_body"
	page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	page.add_theme_constant_override("separation", 10)
	parent.add_child(page)
	_tab_pages["body"] = page

	page.add_child(_make_paper_rubric("一、选择种族血统 (17 种族)"))
	var race_grid := GridContainer.new()
	race_grid.columns = 3
	race_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	race_grid.add_theme_constant_override("h_separation", 6)
	race_grid.add_theme_constant_override("v_separation", 6)
	page.add_child(race_grid)

	for ropt: Dictionary in draft.get_race_options():
		var rid: String = str(ropt["id"])
		var btn := _make_paper_option_button(str(ropt["label_zh"]), false)
		btn.name = "RaceBtn_" + rid
		btn.pressed.connect(select_race.bind(rid))
		race_grid.add_child(btn)
		_race_buttons[rid] = btn

	page.add_child(_make_paper_rule())
	page.add_child(_make_paper_rubric("二、体型基础"))
	var build_grid := GridContainer.new()
	build_grid.columns = 4
	build_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	build_grid.add_theme_constant_override("h_separation", 6)
	build_grid.add_theme_constant_override("v_separation", 6)
	page.add_child(build_grid)

	for bopt: Dictionary in draft.get_build_options():
		var bid: String = str(bopt["id"])
		var bbtn := _make_paper_option_button(str(bopt["label_zh"]), false)
		bbtn.name = "BuildBtn_" + bid
		bbtn.pressed.connect(select_body_build.bind(bid))
		build_grid.add_child(bbtn)
		_build_buttons[bid] = bbtn

	page.add_child(_make_paper_rule())
	page.add_child(_make_paper_rubric("三、身高与体态比例"))

	var h_row: Dictionary = _make_paper_slider_row("身高比例", 0.88, 1.14, 0.01, 1.0)
	page.add_child(h_row["container"] as Control)
	_height_slider = h_row["slider"] as HSlider
	_height_slider.name = "HeightSlider"
	_height_value_label = h_row["value_label"] as Label
	_height_slider.value_changed.connect(func(v: float) -> void:
		if not _syncing_controls:
			set_height_scale(snappedf(v, 0.01))
	)

	var sh_row: Dictionary = _make_paper_slider_row("肩宽", 750.0, 1350.0, 10.0, 1000.0)
	page.add_child(sh_row["container"] as Control)
	_shoulder_slider = sh_row["slider"] as HSlider
	_shoulder_value_label = sh_row["value_label"] as Label

	var wa_row: Dictionary = _make_paper_slider_row("腰围", 750.0, 1350.0, 10.0, 1000.0)
	page.add_child(wa_row["container"] as Control)
	_waist_slider = wa_row["slider"] as HSlider
	_waist_value_label = wa_row["value_label"] as Label

	var hip_row: Dictionary = _make_paper_slider_row("臀宽", 750.0, 1350.0, 10.0, 1000.0)
	page.add_child(hip_row["container"] as Control)
	_hip_slider = hip_row["slider"] as HSlider
	_hip_value_label = hip_row["value_label"] as Label

	var mu_row: Dictionary = _make_paper_slider_row("体格肌肉", 750.0, 1350.0, 10.0, 1000.0)
	page.add_child(mu_row["container"] as Control)
	_muscle_slider = mu_row["slider"] as HSlider
	_muscle_value_label = mu_row["value_label"] as Label

	var on_morph_changed := func(_v: float) -> void:
		if _syncing_controls:
			return
		set_body_morphs(
			int(round(_shoulder_slider.value)),
			int(round(_waist_slider.value)),
			int(round(_hip_slider.value)),
			int(round(_muscle_slider.value))
		)
	_shoulder_slider.value_changed.connect(on_morph_changed)
	_waist_slider.value_changed.connect(on_morph_changed)
	_hip_slider.value_changed.connect(on_morph_changed)
	_muscle_slider.value_changed.connect(on_morph_changed)


func _build_tab_face_and_hair(parent: Control) -> void:
	var page := VBoxContainer.new()
	page.name = "TabPage_face"
	page.visible = false
	page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	page.add_theme_constant_override("separation", 9)
	parent.add_child(page)
	_tab_pages["face"] = page

	page.add_child(_make_paper_rubric("一、脸型轮廓 (6 款)"))
	_populate_option_grid(page, draft.get_face_preset_options(), 3, _face_buttons, "FaceBtn_", select_face_preset)

	page.add_child(_make_paper_rule())
	page.add_child(_make_paper_rubric("二、发型样式 (7 款)"))
	_populate_option_grid(page, draft.get_hairstyle_options(), 3, _hair_buttons, "HairBtn_", select_hairstyle)

	page.add_child(_make_paper_rule())
	page.add_child(_make_paper_rubric("三、眉形 (5 款)"))
	_populate_option_grid(page, draft.get_eyebrow_options(), 3, _brow_buttons, "BrowBtn_", select_eyebrow)

	page.add_child(_make_paper_rule())
	page.add_child(_make_paper_rubric("四、胡须 (5 款 + 无须)"))
	_populate_option_grid(page, draft.get_beard_options(true), 3, _beard_buttons, "BeardBtn_", select_beard)

	page.add_child(_make_paper_rule())
	page.add_child(_make_paper_rubric("五、种族耳角 (8 款 + 无)"))
	_populate_option_grid(page, draft.get_ear_horn_options(true), 3, _ear_horn_buttons, "EarHornBtn_", select_ear_horn)

	page.add_child(_make_paper_rule())
	page.add_child(_make_paper_rubric("六、纹身与伤疤 (6 款 + 无)"))
	_populate_option_grid(page, draft.get_tattoo_scar_options(true), 3, _tattoo_scar_buttons, "MarkBtn_", select_tattoo_scar)


func _build_tab_palette_swatches(parent: Control) -> void:
	var page := VBoxContainer.new()
	page.name = "TabPage_palette"
	page.visible = false
	page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	page.add_theme_constant_override("separation", 10)
	parent.add_child(page)
	_tab_pages["palette"] = page

	var skin_hdr := HBoxContainer.new()
	page.add_child(skin_hdr)
	var s_rub: Label = _make_paper_rubric("一、肤色色板")
	s_rub.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	skin_hdr.add_child(s_rub)
	_skin_active_label = _make_paper_caption("#c28a5e")
	skin_hdr.add_child(_skin_active_label)

	_skin_swatch_grid = GridContainer.new()
	_skin_swatch_grid.columns = 6
	_skin_swatch_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_skin_swatch_grid.add_theme_constant_override("h_separation", 6)
	_skin_swatch_grid.add_theme_constant_override("v_separation", 6)
	page.add_child(_skin_swatch_grid)

	page.add_child(_make_paper_rule())
	var hair_hdr := HBoxContainer.new()
	page.add_child(hair_hdr)
	var h_rub: Label = _make_paper_rubric("二、发色与眉须色板")
	h_rub.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hair_hdr.add_child(h_rub)
	_hair_active_label = _make_paper_caption("#1b1817")
	hair_hdr.add_child(_hair_active_label)

	_hair_swatch_grid = GridContainer.new()
	_hair_swatch_grid.columns = 6
	_hair_swatch_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_hair_swatch_grid.add_theme_constant_override("h_separation", 6)
	_hair_swatch_grid.add_theme_constant_override("v_separation", 6)
	page.add_child(_hair_swatch_grid)

	page.add_child(_make_paper_rule())
	var iris_hdr := HBoxContainer.new()
	page.add_child(iris_hdr)
	var i_rub: Label = _make_paper_rubric("三、眼瞳虹膜色板")
	i_rub.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	iris_hdr.add_child(i_rub)
	_iris_active_label = _make_paper_caption("#8f511c")
	iris_hdr.add_child(_iris_active_label)

	_iris_swatch_grid = GridContainer.new()
	_iris_swatch_grid.columns = 6
	_iris_swatch_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_iris_swatch_grid.add_theme_constant_override("h_separation", 6)
	_iris_swatch_grid.add_theme_constant_override("v_separation", 6)
	page.add_child(_iris_swatch_grid)


func _build_tab_wardrobe_preview(parent: Control) -> void:
	var page := VBoxContainer.new()
	page.name = "TabPage_wardrobe"
	page.visible = false
	page.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	page.add_theme_constant_override("separation", 10)
	parent.add_child(page)
	_tab_pages["wardrobe"] = page

	# Explicit preview-only parchment notice
	var notice := PanelContainer.new()
	var notice_s: StyleBoxFlat = Tokens.make_paper_folio(true, 12, 8)
	notice_s.border_width_left = 3
	notice_s.border_color = Tokens.RUST
	notice.add_theme_stylebox_override("panel", notice_s)
	page.add_child(notice)

	var notice_lbl := Label.new()
	notice_lbl.text = "衣橱试穿仅作现场外观预览，确认塑形不会向行囊发放任何未拥有服饰。"
	Tokens.apply_paper_typography(notice_lbl, 12, false)
	Tokens.configure_wrapped_label(notice_lbl)
	notice.add_child(notice_lbl)

	page.add_child(_make_paper_rubric("一、试穿套装预览 (草原方案 A / B)"))
	var outfit_col := VBoxContainer.new()
	outfit_col.add_theme_constant_override("separation", 6)
	page.add_child(outfit_col)

	for oopt: Dictionary in draft.get_preview_outfit_options():
		var oid: String = str(oopt["id"])
		var btn := _make_paper_option_button("%s - %s" % [str(oopt["label_zh"]), str(oopt["subtitle_zh"])], false)
		btn.name = "OutfitBtn_" + oid
		btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		btn.custom_minimum_size = Vector2(0.0, 36.0)
		btn.pressed.connect(select_preview_outfit.bind(oid))
		outfit_col.add_child(btn)
		_outfit_buttons[oid] = btn

	page.add_child(_make_paper_rule())
	page.add_child(_make_paper_rubric("二、头饰与发型共存检验"))
	_hat_toggle = CheckButton.new()
	_hat_toggle.name = "PreviewHatToggle"
	_hat_toggle.text = "佩戴试穿头饰 (摘下后自动恢复原发型)"
	_hat_toggle.button_pressed = true
	Tokens.apply_paper_typography(_hat_toggle, 13, false)
	_hat_toggle.toggled.connect(func(pressed_v: bool) -> void:
		if not _syncing_controls:
			set_preview_hat_visible(pressed_v)
	)
	page.add_child(_hat_toggle)

	_hat_hair_notice_label = _make_paper_caption("当前发型 ID 保持独立，戴帽仅切换帽下发型表现。")
	Tokens.configure_wrapped_label(_hat_hair_notice_label)
	page.add_child(_hat_hair_notice_label)

	page.add_child(_make_paper_rule())
	page.add_child(_make_paper_rubric("三、地域染坊预览色板"))
	var dye_grid := GridContainer.new()
	dye_grid.columns = 2
	dye_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	dye_grid.add_theme_constant_override("h_separation", 6)
	dye_grid.add_theme_constant_override("v_separation", 6)
	page.add_child(dye_grid)

	for dopt: Dictionary in draft.get_dye_palette_options():
		var did: String = str(dopt["id"])
		var dbtn := _make_dye_palette_button(dopt)
		dbtn.name = "DyeBtn_" + did
		dbtn.pressed.connect(select_preview_dye.bind(did))
		dye_grid.add_child(dbtn)
		_dye_buttons[did] = dbtn


func _build_footer_contents() -> void:
	_footer_status_label = Label.new()
	_footer_status_label.name = "FooterStatusLabel"
	_footer_status_label.text = "塑形草稿就绪"
	_footer_status_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	Tokens.apply_copy_typography(_footer_status_label, 12, Tokens.MIST)
	Tokens.configure_single_line_label(_footer_status_label)
	_footer_hbox.add_child(_footer_status_label)

	_undo_btn = _make_footer_secondary_button("撤销", "UndoButton")
	_undo_btn.pressed.connect(undo_edit)
	_footer_hbox.add_child(_undo_btn)

	_redo_btn = _make_footer_secondary_button("重做", "RedoButton")
	_redo_btn.pressed.connect(redo_edit)
	_footer_hbox.add_child(_redo_btn)

	_reset_btn = _make_footer_secondary_button("恢复默认", "ResetButton")
	_reset_btn.pressed.connect(reset_to_default)
	_footer_hbox.add_child(_reset_btn)

	_cancel_btn = _make_footer_secondary_button("取消", "CancelButton")
	_cancel_btn.pressed.connect(cancel_changes)
	_footer_hbox.add_child(_cancel_btn)

	_confirm_btn = Button.new()
	_confirm_btn.name = "ConfirmButton"
	_confirm_btn.text = "确认"
	_confirm_btn.custom_minimum_size = Vector2(96.0, 40.0)
	_confirm_btn.focus_mode = Control.FOCUS_ALL
	_confirm_btn.clip_text = true
	_confirm_btn.add_theme_stylebox_override("normal", Tokens.make_primary_ochre_button("normal"))
	_confirm_btn.add_theme_stylebox_override("hover", Tokens.make_primary_ochre_button("hover"))
	_confirm_btn.add_theme_stylebox_override("pressed", Tokens.make_primary_ochre_button("pressed"))
	_confirm_btn.add_theme_stylebox_override("focus", Tokens.make_primary_ochre_button("focus"))
	_confirm_btn.add_theme_stylebox_override("disabled", Tokens.make_primary_ochre_button("disabled"))
	_confirm_btn.add_theme_font_override("font", Tokens.get_display_font())
	_confirm_btn.add_theme_font_size_override("font_size", 14)
	_confirm_btn.add_theme_color_override("font_color", Tokens.NIGHT)
	_confirm_btn.add_theme_color_override("font_hover_color", Tokens.NIGHT)
	_confirm_btn.add_theme_color_override("font_pressed_color", Tokens.NIGHT)
	_confirm_btn.pressed.connect(func() -> void: confirm_changes())
	_footer_hbox.add_child(_confirm_btn)


# ============================================================================
# Reactive UI Refresh & Responsive Viewport Layout
# ============================================================================

func _connect_draft_signals() -> void:
	if draft == null:
		return
	if not draft.draft_changed.is_connected(_on_draft_changed):
		draft.draft_changed.connect(_on_draft_changed)


func _on_draft_changed(snapshot: Dictionary) -> void:
	_refresh_all_controls()
	_sync_preview_rig(false)
	draft_updated.emit(snapshot)


func _handle_mutation_result(res: Dictionary, ok_msg: String) -> void:
	if bool(res.get("ok", false)):
		_set_footer_status(ok_msg, Tokens.SALT)
	else:
		_set_footer_status("参数被拒绝: %s" % str(res.get("error", res.get("code", "invalid"))), Tokens.STATUS_DANGER)


func _set_footer_status(msg: String, col: Color) -> void:
	if _footer_status_label != null and is_instance_valid(_footer_status_label):
		_footer_status_label.text = msg
		_footer_status_label.add_theme_color_override("font_color", col)


func _refresh_all_controls() -> void:
	if not _is_built or draft == null:
		return
	_syncing_controls = true

	var rec: Dictionary = draft.get_draft_recipe()
	var bp: Dictionary = rec.get("bodyProfile", {}) as Dictionary
	var prev_w: Dictionary = draft.get_preview_wardrobe()
	var cur_race: String = str(rec.get("raceId", "c2_rc_race_steppe_nomad_human"))

	# Race & Build highlights
	for rid_raw: Variant in _race_buttons.keys():
		var rid: String = str(rid_raw)
		_style_paper_option_button(_race_buttons[rid_raw] as Button, rid == cur_race)
	for bid_raw: Variant in _build_buttons.keys():
		var bid: String = str(bid_raw)
		_style_paper_option_button(_build_buttons[bid_raw] as Button, bid == draft.draft_build_id)

	# Sliders clamped to current race morphBounds
	var bounds: Dictionary = draft.get_race_morph_bounds(cur_race)
	var h_scale: float = float(rec.get("heightScale", 1.0))
	var h_cm: int = int(rec.get("heightCm", 176))
	if _height_slider != null:
		_height_slider.value = h_scale
	if _height_value_label != null:
		_height_value_label.text = "%.2fx (%d cm)" % [h_scale, h_cm]

	_sync_morph_slider(_shoulder_slider, _shoulder_value_label, int(bp.get("shoulderPermille", 1000)), bounds["shoulderPermilleRange"] as Array)
	_sync_morph_slider(_waist_slider, _waist_value_label, int(bp.get("waistPermille", 1000)), bounds["waistPermilleRange"] as Array)
	_sync_morph_slider(_hip_slider, _hip_value_label, int(bp.get("hipPermille", 1000)), bounds["hipPermilleRange"] as Array)
	_sync_morph_slider(_muscle_slider, _muscle_value_label, int(bp.get("musclePermille", 1000)), bounds["musclePermilleRange"] as Array)

	# Face / Hair / Brow / Beard / Ear-Horn / Tattoo-Scar highlights
	var cur_face: String = str(rec.get("facePresetId", ""))
	var cur_hair: String = str(rec.get("hairstyleId", ""))
	var cur_brow: String = str(rec.get("eyebrowId", ""))
	var cur_beard: String = "none" if (rec.get("beardId", null) == null) else str(rec["beardId"])
	var cur_ear: String = "none" if (rec.get("earHornAttachmentId", null) == null) else str(rec["earHornAttachmentId"])
	var cur_mark: String = "none" if (rec.get("tattooScarId", null) == null) else str(rec["tattooScarId"])

	_sync_button_group_selection(_face_buttons, cur_face)
	_sync_button_group_selection(_hair_buttons, cur_hair)
	_sync_button_group_selection(_brow_buttons, cur_brow)
	_sync_button_group_selection(_beard_buttons, cur_beard)
	_sync_button_group_selection(_ear_horn_buttons, cur_ear)
	_sync_button_group_selection(_tattoo_scar_buttons, cur_mark)

	# Rebuild swatches if race changed, then update active borders
	if _last_palette_race_id != cur_race:
		_rebuild_palette_swatch_grids(cur_race)
		_last_palette_race_id = cur_race
	_refresh_palette_swatch_selection(rec)

	# Preview wardrobe highlights
	var cur_outfit: String = str(prev_w.get("outfit_id", "steppe_deel_a"))
	var cur_hat: bool = bool(prev_w.get("hat_visible", true))
	var cur_dye: String = str(prev_w.get("dye_palette_id", "steppe_blue"))
	_sync_button_group_selection(_outfit_buttons, cur_outfit)
	if _hat_toggle != null:
		_hat_toggle.button_pressed = cur_hat
	for did_raw: Variant in _dye_buttons.keys():
		var did: String = str(did_raw)
		_style_paper_option_button(_dye_buttons[did_raw] as Button, did == cur_dye)

	# Footer Undo/Redo availability
	if _undo_btn != null:
		_undo_btn.disabled = not draft.can_undo()
		_undo_btn.text = ("撤销 (%d)" % draft.get_undo_depth()) if draft.can_undo() else "撤销"
	if _redo_btn != null:
		_redo_btn.disabled = not draft.can_redo()

	_refresh_stage_header_and_hair_status()
	_syncing_controls = false


func _refresh_stage_header_and_hair_status() -> void:
	if draft == null:
		return
	var rec: Dictionary = draft.get_draft_recipe()
	var cur_race: String = str(rec.get("raceId", ""))
	var race_zh: String = str(AppearanceDraftController.RACE_LABELS_ZH.get(cur_race, cur_race))
	var build_zh: String = str(AppearanceDraftController.BUILD_LABELS_ZH.get(draft.draft_build_id, draft.draft_build_id))
	var h_cm: int = int(rec.get("heightCm", 176))
	var h_scale: float = float(rec.get("heightScale", 1.0))

	if _stage_meta_label != null:
		_stage_meta_label.text = "%s | %s | %.2fx (%d cm) | 档案 v%d" % [race_zh, build_zh, h_scale, h_cm, draft.committed_revision]

	if _stage_dirty_badge != null and _stage_dirty_label != null:
		if draft.is_appearance_dirty():
			_stage_dirty_badge.add_theme_stylebox_override("panel", Tokens.make_wax_badge(false))
			_stage_dirty_label.text = "待确认"
		else:
			_stage_dirty_badge.add_theme_stylebox_override("panel", Tokens.make_wax_badge(true))
			_stage_dirty_label.text = "已同步"

	var hair_id: String = str(rec.get("hairstyleId", ""))
	var hair_zh: String = hair_id
	for ho: Dictionary in draft.get_hairstyle_options():
		if str(ho["id"]) == hair_id:
			hair_zh = str(ho["label_zh"])
			break

	var asm: CharacterAssembler = _get_active_preview_assembler()
	var hair_var_zh: String = "完整发型"
	if asm != null and is_instance_valid(asm):
		var hstate: Dictionary = asm.get_hair_coexistence_state()
		var rv: String = str(hstate.get("render_variant", "hair.default"))
		if rv == "hair.under_hat":
			hair_var_zh = "帽下收发 (原发型已保留)"
		elif rv == "hair.under_helmet":
			hair_var_zh = "盔下收发 (原发型已保留)"
	if _stage_hair_status_label != null:
		_stage_hair_status_label.text = "发型: %s | %s" % [hair_zh, hair_var_zh]
	if _hat_hair_notice_label != null:
		_hat_hair_notice_label.text = "当前发型: %s | 头饰共存态: %s" % [hair_zh, hair_var_zh]


func _rebuild_palette_swatch_grids(race_id: String) -> void:
	_clear_swatch_grid(_skin_swatch_grid, _skin_swatch_buttons)
	for sp: Dictionary in draft.get_skin_palettes_for_race(race_id):
		var pid: String = str(sp["id"])
		var hex: String = str(sp.get("skinBase", "#c28a5e")).to_lower()
		var btn := _make_color_swatch_button(pid, hex, str(sp.get("label_zh", pid)))
		btn.pressed.connect(select_skin_color.bind(pid))
		_skin_swatch_grid.add_child(btn)
		_skin_swatch_buttons[pid] = {"button": btn, "hex": hex, "label_zh": str(sp.get("label_zh", pid))}

	_clear_swatch_grid(_hair_swatch_grid, _hair_swatch_buttons)
	for hp: Dictionary in draft.get_hair_palettes_for_race(race_id):
		var pid2: String = str(hp["id"])
		var hex2: String = str(hp.get("hairBase", "#1b1817")).to_lower()
		var btn2 := _make_color_swatch_button(pid2, hex2, str(hp.get("label_zh", pid2)))
		btn2.pressed.connect(select_hair_color.bind(pid2))
		_hair_swatch_grid.add_child(btn2)
		_hair_swatch_buttons[pid2] = {"button": btn2, "hex": hex2, "label_zh": str(hp.get("label_zh", pid2))}

	_clear_swatch_grid(_iris_swatch_grid, _iris_swatch_buttons)
	for ip: Dictionary in draft.get_iris_palettes_for_race(race_id):
		var pid3: String = str(ip["id"])
		var hex3: String = str(ip.get("irisDark", "#8f511c")).to_lower()
		var btn3 := _make_color_swatch_button(pid3, hex3, str(ip.get("label_zh", pid3)))
		btn3.pressed.connect(select_eye_iris_color.bind(pid3))
		_iris_swatch_grid.add_child(btn3)
		_iris_swatch_buttons[pid3] = {"button": btn3, "hex": hex3, "label_zh": str(ip.get("label_zh", pid3))}


func _refresh_palette_swatch_selection(rec: Dictionary) -> void:
	var pids: Dictionary = rec.get("paletteIds", {}) as Dictionary if (rec.get("paletteIds", null) is Dictionary) else {}
	var skin_hex: String = str(rec.get("skinToneHex", "")).to_lower()
	var hair_hex: String = str(rec.get("hairColorHex", "")).to_lower()
	var iris_hex: String = str(rec.get("eyeIrisHex", "")).to_lower()

	var skin_lbl: String = _highlight_swatch_group(_skin_swatch_buttons, str(pids.get("skin", "")), skin_hex)
	var hair_lbl: String = _highlight_swatch_group(_hair_swatch_buttons, str(pids.get("hair", "")), hair_hex)
	var iris_lbl: String = _highlight_swatch_group(_iris_swatch_buttons, str(pids.get("iris", "")), iris_hex)

	if _skin_active_label != null:
		_skin_active_label.text = "%s (%s)" % [skin_lbl, skin_hex]
	if _hair_active_label != null:
		_hair_active_label.text = "%s (%s)" % [hair_lbl, hair_hex]
	if _iris_active_label != null:
		_iris_active_label.text = "%s (%s)" % [iris_lbl, iris_hex]


func _highlight_swatch_group(group: Dictionary, active_id: String, active_hex: String) -> String:
	var found_label: String = active_hex
	for pid_raw: Variant in group.keys():
		var pid: String = str(pid_raw)
		var entry: Dictionary = group[pid_raw] as Dictionary
		var btn: Button = entry["button"] as Button
		var hex: String = str(entry["hex"])
		var is_sel: bool = (pid == active_id) or (hex == active_hex)
		if is_sel:
			found_label = str(entry.get("label_zh", pid))
		if btn != null and is_instance_valid(btn):
			_style_color_swatch_button(btn, Color.from_string(hex, Color.GRAY), is_sel)
	return found_label


func _reflow_layout() -> void:
	if _modal_shell == null or not is_instance_valid(_modal_shell):
		return
	var vp_sz: Vector2 = _get_effective_viewport_size()
	var w: float = maxf(640.0, vp_sz.x)
	var h: float = maxf(440.0, vp_sz.y)
	var pad_x: float = 16.0 if w < 1080.0 else 32.0
	var pad_y: float = 14.0 if h < 660.0 else 28.0
	var modal_w: float = clampf(w - pad_x * 2.0, minf(w - 12.0, 620.0), 1180.0)
	var modal_h: float = clampf(h - pad_y * 2.0, minf(h - 12.0, 420.0), 760.0)
	modal_w = minf(modal_w, w - 8.0)
	modal_h = minf(modal_h, h - 8.0)

	var ox: float = floor((w - modal_w) * 0.5)
	var oy: float = floor((h - modal_h) * 0.5)
	_modal_shell.position = Vector2(ox, oy)
	_modal_shell.size = Vector2(modal_w, modal_h)

	var compact: bool = (modal_w < 880.0)
	if _nav_spine != null:
		_nav_spine.custom_minimum_size = Vector2(82.0 if compact else 104.0, 0.0)
	if _center_stage != null:
		_center_stage.custom_minimum_size = Vector2(210.0 if compact else 280.0, 0.0)
	if _right_folio_col != null:
		_right_folio_col.custom_minimum_size = Vector2(280.0 if compact else 360.0, 0.0)
	if _stage_viewport_frame != null:
		_stage_viewport_frame.custom_minimum_size = Vector2(180.0, 180.0 if h < 640.0 else 240.0)


func _get_effective_viewport_size() -> Vector2:
	if _viewport_bounds.x > 100.0 and _viewport_bounds.y > 100.0:
		return _viewport_bounds
	if size.x > 100.0 and size.y > 100.0:
		return size
	var vp: Viewport = get_viewport()
	if vp != null:
		var r: Vector2 = vp.get_visible_rect().size
		if r.x > 100.0 and r.y > 100.0:
			return r
	return Vector2(1280.0, 720.0)


# ============================================================================
# Freeport at Sundown Styling Helpers
# ============================================================================

func _update_spine_tab_styles() -> void:
	for tid_raw: Variant in _tab_buttons.keys():
		var tid: String = str(tid_raw)
		var is_act: bool = (tid == _active_tab)
		var btn: Button = _tab_buttons[tid_raw] as Button
		if btn != null and is_instance_valid(btn):
			if is_act:
				var act_sb: StyleBoxFlat = Tokens.make_active_tab_vermilion(true)
				btn.add_theme_stylebox_override("normal", act_sb)
				btn.add_theme_stylebox_override("hover", act_sb)
				btn.add_theme_stylebox_override("pressed", act_sb)
			else:
				btn.add_theme_stylebox_override("normal", Tokens.make_inactive_tab_teal(false, true))
				btn.add_theme_stylebox_override("hover", Tokens.make_inactive_tab_teal(true, true))
				btn.add_theme_stylebox_override("pressed", Tokens.make_active_tab_vermilion(true))
		var gl: CustomizerTabGlyph = _tab_glyphs.get(tid, null) as CustomizerTabGlyph
		if gl != null and is_instance_valid(gl):
			gl.tint = Tokens.SALT if is_act else Tokens.MIST
			gl.queue_redraw()
		var lbl: Label = _tab_labels.get(tid, null) as Label
		if lbl != null and is_instance_valid(lbl):
			lbl.add_theme_color_override("font_color", Tokens.SALT if is_act else Tokens.MIST)


func _make_paper_rubric(text_val: String) -> Label:
	var lbl := Label.new()
	lbl.text = text_val
	Tokens.apply_paper_typography(lbl, 14, true)
	Tokens.configure_single_line_label(lbl)
	return lbl


func _make_paper_caption(text_val: String) -> Label:
	var lbl := Label.new()
	lbl.text = text_val
	Tokens.apply_paper_typography(lbl, 12, false)
	return lbl


func _make_paper_rule() -> HSeparator:
	var sep := HSeparator.new()
	sep.add_theme_stylebox_override("separator", Tokens.make_hairline_separator(true))
	return sep


func _make_paper_option_button(text_val: String, active: bool) -> Button:
	var btn := Button.new()
	btn.text = text_val
	btn.custom_minimum_size = Vector2(0.0, 32.0)
	btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	btn.clip_text = true
	btn.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	btn.focus_mode = Control.FOCUS_ALL
	btn.add_theme_font_override("font", Tokens.get_copy_font())
	btn.add_theme_font_size_override("font_size", 12)
	_style_paper_option_button(btn, active)
	return btn


func _style_paper_option_button(btn: Button, active: bool) -> void:
	if btn == null or not is_instance_valid(btn):
		return
	if active:
		btn.add_theme_stylebox_override("normal", Tokens.make_paper_subtab_button(true, false))
		btn.add_theme_stylebox_override("hover", Tokens.make_vermilion_action_button("hover"))
		btn.add_theme_stylebox_override("pressed", Tokens.make_vermilion_action_button("pressed"))
		btn.add_theme_color_override("font_color", Tokens.SALT)
		btn.add_theme_color_override("font_hover_color", Tokens.OCHRE)
		btn.add_theme_color_override("font_pressed_color", Tokens.SALT)
	else:
		btn.add_theme_stylebox_override("normal", Tokens.make_paper_subtab_button(false, false))
		btn.add_theme_stylebox_override("hover", Tokens.make_paper_subtab_button(false, true))
		btn.add_theme_stylebox_override("pressed", Tokens.make_paper_subtab_button(true, false))
		btn.add_theme_color_override("font_color", Tokens.INK)
		btn.add_theme_color_override("font_hover_color", Tokens.RUST)
		btn.add_theme_color_override("font_pressed_color", Tokens.SALT)


func _style_stage_chip_button(btn: Button, active: bool) -> void:
	btn.clip_text = true
	btn.focus_mode = Control.FOCUS_ALL
	btn.add_theme_font_override("font", Tokens.get_copy_font())
	btn.add_theme_font_size_override("font_size", 12)
	if active:
		btn.add_theme_stylebox_override("normal", Tokens.make_vermilion_action_button("normal"))
		btn.add_theme_stylebox_override("hover", Tokens.make_vermilion_action_button("hover"))
		btn.add_theme_color_override("font_color", Tokens.SALT)
	else:
		btn.add_theme_stylebox_override("normal", Tokens.make_secondary_teal_button("normal"))
		btn.add_theme_stylebox_override("hover", Tokens.make_secondary_teal_button("hover"))
		btn.add_theme_color_override("font_color", Tokens.SALT)


func _make_footer_secondary_button(lbl: String, node_name: String) -> Button:
	var btn := Button.new()
	btn.name = node_name
	btn.text = lbl
	btn.custom_minimum_size = Vector2(78.0, 40.0)
	btn.focus_mode = Control.FOCUS_ALL
	btn.clip_text = true
	btn.add_theme_font_override("font", Tokens.get_copy_font())
	btn.add_theme_font_size_override("font_size", 13)
	btn.add_theme_stylebox_override("normal", Tokens.make_secondary_teal_button("normal"))
	btn.add_theme_stylebox_override("hover", Tokens.make_secondary_teal_button("hover"))
	btn.add_theme_stylebox_override("pressed", Tokens.make_secondary_teal_button("pressed"))
	btn.add_theme_stylebox_override("disabled", Tokens.make_secondary_teal_button("disabled"))
	btn.add_theme_color_override("font_color", Tokens.SALT)
	btn.add_theme_color_override("font_hover_color", Tokens.OCHRE)
	return btn


func _make_paper_slider_row(
	label_zh: String,
	min_v: float,
	max_v: float,
	step_v: float,
	init_v: float
) -> Dictionary:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	row.size_flags_horizontal = Control.SIZE_EXPAND_FILL

	var lbl := Label.new()
	lbl.text = label_zh
	lbl.custom_minimum_size = Vector2(68.0, 0.0)
	Tokens.apply_paper_typography(lbl, 12, false)
	Tokens.configure_single_line_label(lbl)
	row.add_child(lbl)

	var slider := HSlider.new()
	slider.min_value = min_v
	slider.max_value = max_v
	slider.step = step_v
	slider.value = init_v
	slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var track := StyleBoxFlat.new()
	track.bg_color = Color("#c8b68e")
	track.border_width_top = 1
	track.border_width_bottom = 1
	track.border_color = Tokens.PAPER_RULE
	track.content_margin_top = 3.0
	track.content_margin_bottom = 3.0
	var fill := StyleBoxFlat.new()
	fill.bg_color = Tokens.RUST
	fill.content_margin_top = 3.0
	fill.content_margin_bottom = 3.0
	slider.add_theme_stylebox_override("slider", track)
	slider.add_theme_stylebox_override("grabber_area", fill)
	slider.add_theme_stylebox_override("grabber_area_highlight", fill)
	row.add_child(slider)

	var val_lbl := Label.new()
	val_lbl.text = str(init_v)
	val_lbl.custom_minimum_size = Vector2(84.0, 0.0)
	val_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	Tokens.apply_paper_typography(val_lbl, 12, true)
	Tokens.configure_single_line_label(val_lbl)
	row.add_child(val_lbl)

	return {"container": row, "slider": slider, "value_label": val_lbl}


func _sync_morph_slider(slider: HSlider, val_lbl: Label, cur_pm: int, bounds_arr: Array) -> void:
	if slider == null:
		return
	var lo: float = float(AppearanceDraftController.BODY_MORPH_MIN)
	var hi: float = float(AppearanceDraftController.BODY_MORPH_MAX)
	if bounds_arr.size() >= 2:
		lo = maxf(lo, float(bounds_arr[0]))
		hi = minf(hi, float(bounds_arr[1]))
	slider.min_value = lo
	slider.max_value = hi
	slider.value = clampf(float(cur_pm), lo, hi)
	if val_lbl != null:
		val_lbl.text = "%d%%" % int(round(float(cur_pm) / 10.0))


func _populate_option_grid(
	parent: Control,
	options: Array[Dictionary],
	cols: int,
	target_map: Dictionary,
	name_prefix: String,
	callback: Callable
) -> void:
	var grid := GridContainer.new()
	grid.columns = cols
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 6)
	grid.add_theme_constant_override("v_separation", 6)
	parent.add_child(grid)
	for opt: Dictionary in options:
		var oid: String = str(opt["id"])
		var btn := _make_paper_option_button(str(opt["label_zh"]), false)
		btn.name = name_prefix + oid
		btn.pressed.connect(callback.bind(oid))
		grid.add_child(btn)
		target_map[oid] = btn


func _sync_button_group_selection(btn_map: Dictionary, active_id: String) -> void:
	for k_raw: Variant in btn_map.keys():
		var k: String = str(k_raw)
		_style_paper_option_button(btn_map[k_raw] as Button, k == active_id)


func _make_color_swatch_button(palette_id: String, hex_str: String, label_zh: String) -> Button:
	var btn := Button.new()
	btn.name = "Swatch_" + palette_id
	btn.text = ""
	btn.tooltip_text = "%s (%s)" % [label_zh, hex_str]
	btn.custom_minimum_size = Vector2(36.0, 32.0)
	btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	btn.focus_mode = Control.FOCUS_ALL
	_style_color_swatch_button(btn, Color.from_string(hex_str, Color.GRAY), false)
	return btn


func _style_color_swatch_button(btn: Button, swatch_color: Color, active: bool) -> void:
	var sb := StyleBoxFlat.new()
	sb.bg_color = swatch_color
	sb.corner_radius_top_left = 2
	sb.corner_radius_top_right = 2
	sb.corner_radius_bottom_left = 2
	sb.corner_radius_bottom_right = 2
	var bw: int = 3 if active else 1
	sb.border_width_left = bw
	sb.border_width_top = bw
	sb.border_width_right = bw
	sb.border_width_bottom = bw
	sb.border_color = Tokens.RUST if active else Tokens.PAPER_RULE
	btn.add_theme_stylebox_override("normal", sb)
	var hov := sb.duplicate() as StyleBoxFlat
	hov.border_width_left = 2
	hov.border_width_top = 2
	hov.border_width_right = 2
	hov.border_width_bottom = 2
	hov.border_color = Tokens.OCHRE
	btn.add_theme_stylebox_override("hover", hov)
	btn.add_theme_stylebox_override("pressed", sb)


func _make_dye_palette_button(dopt: Dictionary) -> Button:
	var btn := _make_paper_option_button("      " + str(dopt["label_zh"]), false)
	btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
	var chip := ColorRect.new()
	chip.color = Color.from_string(str(dopt.get("primary", "#284c7a")), Tokens.SEA)
	chip.custom_minimum_size = Vector2(14.0, 14.0)
	chip.position = Vector2(8.0, 9.0)
	chip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	btn.add_child(chip)
	return btn


func _clear_swatch_grid(grid: GridContainer, map_ref: Dictionary) -> void:
	map_ref.clear()
	if grid == null or not is_instance_valid(grid):
		return
	for ch: Node in grid.get_children():
		grid.remove_child(ch)
		ch.free()

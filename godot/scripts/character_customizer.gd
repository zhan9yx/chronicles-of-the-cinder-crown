class_name CharacterCustomizer
extends Control

## Freeport character creation and in-world mirror share a reversible draft.
## The dedicated studio owns its camera, rig, assembly and viewport. Only callers
## passing a separate preview assembler opt into the older injected preview API.
signal confirmed(receipt: Dictionary)
signal cancelled(restored_recipe: Dictionary)
signal closed(committed: bool)
signal draft_updated(snapshot: Dictionary)

const Tokens = preload("res://themes/freeport_sundown_tokens.gd")
const StudioUI = preload("res://scripts/studio_ui.gd")
const StudioStage = preload("res://scripts/studio_stage.gd")
const CosmeticsScript = preload("res://scripts/studio_stage_cosmetics.gd")
const FacialChannelsScript = preload("res://scripts/facial_channels.gd")
const TABS := {"race": "种族与出身", "body": "体型与声音", "face": "面容与细节", "wardrobe": "衣橱与染色", "confirm": "确认角色"}
const FACE_TABS := {"features": "脸型", "eyes": "眉眼", "hair": "发须", "marks": "印记"}
const POSES := {
	"idle": "待机",
	"walk": "行走",
	"run": "奔跑",
	"combo_slash_1": "斩击",
	"bow_draw": "拉弓",
	"cast_channel": "施法",
	"wave_greet": "招手",
	"sit_chair": "就坐",
	"smith_hammer": "打铁",
	"play_lute": "奏乐",
}
const POSE_ALIASES := {
	"1h_sword": "combo_slash_1",
	"sword_draw": "combo_slash_1",
	"bow": "bow_draw",
	"magic_staff": "cast_channel",
	"cast": "cast_channel",
}
const EXPRESSIONS := {
	"neutral": "平静",
	"happy": "微笑",
	"laugh": "大笑",
	"angry": "怒意",
	"determined": "坚定",
	"surprised": "惊讶",
	"sad": "忧伤",
	"smirk": "轻笑",
	"fear": "惊惧",
	"sleepy": "困倦",
	"talking": "交谈",
	"blink_closed": "闭眼",
}
const LIGHTS := {"daylight": "日光", "candle": "烛光", "moon": "月光"}
const ZOOMS := {"full": "全身", "half": "半身", "face": "面部"}
const DEFAULT_FACE_STYLE := "v7_option3"
const FACE_STYLES := {
	"v7_option3": "Option 3",
	"sculpted_c3": "精雕 C3",
	"planar_noir": "平面 A",
}

var draft: AppearanceDraftController
var _viewport_bounds := Vector2.ZERO
var _active_tab := "race"
var _face_tab := "features"
var _bound_hub: Node
var _external_assembler: CharacterAssembler
var _commit_callback := Callable()
var _preview_yaw_deg := 18.0
var _preview_zoom_mode := "full"
var _preview_pose_id := "idle"
var _expression := "neutral"
var _blink_stage := 0
var _active_face_style := DEFAULT_FACE_STYLE
var _option3_state := {
	"faceShapeId": "oval_balanced",
	"hairstyleId": "tousled_bangs",
	"beardId": "none",
	"hairColorId": "chestnut_warm",
	"hairColorHex": "#663c26",
	"eyebrowId": "soft_straight",
	"eyeShapeId": "standard_almond_4x2",
	"irisColorId": "sapphire_blue",
	"eyeIrisHex": "#3882c6",
	"noseStyleId": "straight_classic",
	"mouthStyleId": "natural_thin",
	"lipColorId": "natural_warm",
	"lipColorHex": "#c9886a",
	"expressionId": "neutral",
	"blinkStage": 0,
}
var _lighting := "daylight"
var _show_outfit := true
var _resume_fitting := false
var _last_mounted_outfit_sig := ""
var _ui: StudioUI
var _stage: StudioStage
var _preview_error := ""
var _submitting := false
var _open := false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_ensure_ui_built()
	resized.connect(_reflow_layout)
	_reflow_layout()


func _ensure_ui_built() -> void:
	if is_instance_valid(_ui):
		return
	get_draft_controller()
	if not draft.draft_changed.is_connected(_on_draft_changed):
		draft.draft_changed.connect(_on_draft_changed)
	_ui = StudioUI.new()
	_ui.name = "ModalShell"
	add_child(_ui)
	_ui.setup(self)
	_reflow_layout()


func _reflow_layout() -> void:
	if is_instance_valid(_ui):
		_ui.reflow(_get_effective_viewport_size())


func _exit_tree() -> void:
	cleanup()


func cleanup() -> void:
	_bound_hub = null
	_commit_callback = Callable()
	_external_assembler = null
	_open = false
	if is_instance_valid(_ui):
		_ui.queue_free()
	_ui = null
	_stage = null


func open_customizer(
	hub: Node = null,
	p_actor_id: String = "player_hero",
	preview_assembler: CharacterAssembler = null,
	initial_recipe: Dictionary = {},
	mode: String = "creation",
	commit_callback: Callable = Callable()
) -> Dictionary:
	_ensure_ui_built()
	_open = false
	_submitting = false
	_bound_hub = hub
	_external_assembler = preview_assembler
	_commit_callback = commit_callback
	draft.mirror_mode = mode == "mirror"
	var result: Dictionary
	var starting_recipe := initial_recipe.duplicate(true)
	var explicit_style := str(starting_recipe.get("faceStyle", "")).strip_edges().to_lower()
	if explicit_style in ["sculpted_c3", "planar_noir"]:
		_active_face_style = explicit_style
	else:
		_active_face_style = DEFAULT_FACE_STYLE
	if starting_recipe.get("faceStyle", "") == DEFAULT_FACE_STYLE:
		starting_recipe["faceStyle"] = "sculpted_c3"
	if not draft.mirror_mode and commit_callback.is_valid():
		# Put the displayed defaults in the initial frame, so Cancel and Undo
		# both restore them without mutating the caller's saved dictionary.
		if starting_recipe.is_empty() and not is_instance_valid(hub):
			starting_recipe = draft.build_default_recipe_for_race("c2_rc_race_steppe_nomad_human", p_actor_id)
		if not starting_recipe.is_empty():
			starting_recipe.merge({"originId": "harbor", "voiceId": "warm"})
	if not starting_recipe.is_empty():
		result = draft.begin_from_recipe(starting_recipe)
	elif is_instance_valid(hub) and hub.has_method("get_character_appearance"):
		result = draft.begin_from_hub(hub, p_actor_id)
	elif draft.mirror_mode:
		result = {"ok": false, "code": "mirror_requires_hero"}
	else:
		result = draft.begin_from_recipe(draft.build_default_recipe_for_race("c2_rc_race_steppe_nomad_human", p_actor_id))
	if not result.get("ok", false):
		hide()
		return result
	_open = true
	show()
	mouse_filter = Control.MOUSE_FILTER_STOP
	_last_mounted_outfit_sig = ""
	_face_tab = "features"
	_blink_stage = 0
	_init_option3_from_recipe(initial_recipe if not initial_recipe.is_empty() else draft.get_draft_recipe())
	_show_outfit = true
	_resume_fitting = false
	_ui.reset_session()
	if not is_instance_valid(_stage):
		_stage = StudioStage.new()
		_stage.name = "StudioStage"
		_ui.mount_stage(_stage)
	_stage.process_mode = Node.PROCESS_MODE_INHERIT
	rotate_preview(18.0, true)
	_set_footer_status("魔镜只可改变外貌，试穿不会替换装备" if draft.mirror_mode else "拖动角色旋转，滚轮拉近或拉远", Tokens.MIST)
	_sync_preview_rig(true)
	set_preview_pose("idle")
	set_preview_expression("neutral")
	set_preview_lighting("daylight")
	select_tab("face" if draft.mirror_mode else "race")
	return result


func close_customizer(cancel_draft: bool = true) -> void:
	if not _open:
		return
	_open = false
	if cancel_draft:
		draft.cancel()
		if is_instance_valid(_external_assembler):
			_sync_external_preview(true)
		cancelled.emit(draft.get_committed_recipe())
	hide()
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	if is_instance_valid(_stage):
		_stage.process_mode = Node.PROCESS_MODE_DISABLED
	_commit_callback = Callable()
	closed.emit(not cancel_draft)


func bind_hub(hub: Node) -> void:
	_bound_hub = hub


func bind_preview_assembler(assembler: CharacterAssembler) -> void:
	_external_assembler = assembler
	if _open:
		_sync_preview_rig(true)


func get_draft_controller() -> AppearanceDraftController:
	if draft == null:
		draft = AppearanceDraftController.new()
	return draft


func get_preview_assembler() -> CharacterAssembler:
	if is_instance_valid(_external_assembler):
		return _external_assembler
	return _stage.assembler if is_instance_valid(_stage) else null


func get_preview_rig() -> AvatarRig:
	if is_instance_valid(_external_assembler):
		return _external_assembler.get_avatar_rig()
	return _stage.rig if is_instance_valid(_stage) else null


func get_studio_stage() -> SubViewportContainer:
	return _stage


func get_active_face_style() -> String:
	return _active_face_style if FACE_STYLES.has(_active_face_style) else DEFAULT_FACE_STYLE


func get_option3_state() -> Dictionary:
	return _option3_state.duplicate(true)


func get_option3_face_shape_options() -> Dictionary:
	return CosmeticsScript.OPTION3_FACE_SHAPES.duplicate()


func get_option3_hairstyle_options() -> Dictionary:
	return CosmeticsScript.OPTION3_HAIRSTYLES.duplicate()


func get_option3_beard_options() -> Dictionary:
	return CosmeticsScript.OPTION3_BEARDS.duplicate()


func get_option3_eyebrow_options() -> Dictionary:
	return CosmeticsScript.OPTION3_EYEBROWS.duplicate()


func get_option3_eye_shape_options() -> Dictionary:
	return CosmeticsScript.OPTION3_EYE_SHAPES.duplicate()


func get_option3_nose_options() -> Dictionary:
	return CosmeticsScript.OPTION3_NOSES.duplicate()


func get_option3_mouth_options() -> Dictionary:
	return CosmeticsScript.OPTION3_MOUTHS.duplicate()


func get_option3_hair_color_options() -> Array:
	var out := []
	for p: Dictionary in CosmeticsScript.OPTION3_HAIR_COLORS:
		out.append({"id": p["id"], "label_zh": p["label_zh"], "hairBase": p["base"]})
	return out


func get_option3_iris_color_options() -> Array:
	var out := []
	for p: Dictionary in CosmeticsScript.OPTION3_IRIS_COLORS:
		out.append({"id": p["id"], "label_zh": p["label_zh"], "irisDark": p["iris"]})
	return out


func get_option3_lip_color_options() -> Array:
	var out := []
	for p: Dictionary in CosmeticsScript.OPTION3_LIP_COLORS:
		out.append({"id": p["id"], "label_zh": p["label_zh"], "lipBase": p["lip"]})
	return out


func _init_option3_from_recipe(rec: Dictionary) -> void:
	var resolved := CosmeticsScript.resolve_option3_spec(rec)
	_option3_state["faceShapeId"] = str(resolved["face_shape"])
	_option3_state["hairstyleId"] = str(resolved["hairstyle"])
	_option3_state["beardId"] = str(resolved["beard"])
	_option3_state["eyebrowId"] = str(resolved["eyebrow"])
	_option3_state["eyeShapeId"] = str(resolved["eye_shape"])
	_option3_state["noseStyleId"] = str(resolved["nose"])
	_option3_state["mouthStyleId"] = str(resolved["mouth"])
	_option3_state["lipColorHex"] = str(resolved["lip_hex"])
	var hpal := CosmeticsScript.find_option3_hair_color(str(resolved["hair_hex"]))
	_option3_state["hairColorId"] = str(hpal["id"])
	_option3_state["hairColorHex"] = str(resolved["hair_hex"])
	var ipal := CosmeticsScript.find_option3_iris_color(str(resolved["iris_hex"]))
	_option3_state["irisColorId"] = str(ipal["id"])
	_option3_state["eyeIrisHex"] = str(resolved["iris_hex"])
	var lpal := CosmeticsScript.find_option3_lip_color(str(resolved["lip_hex"]))
	_option3_state["lipColorId"] = str(lpal["id"])
	_option3_state["expressionId"] = str(resolved["expression"])
	_option3_state["blinkStage"] = int(resolved["blink_stage"])


func get_studio_state() -> Dictionary:
	return {
		"tab": _active_tab, "face_tab": _face_tab, "mirror": draft.mirror_mode,
		"face_style": get_active_face_style(),
		"option3_state": _option3_state.duplicate(true),
		"blink_stage": _blink_stage,
		"zoom": _preview_zoom_mode, "pose": _preview_pose_id, "expression": _expression, "lighting": _lighting,
		"outfit_visible": _show_outfit, "hat_visible": draft.preview_wardrobe.get("hat_visible", true),
		"wardrobe": draft.get_studio_wardrobe(), "drawer_rect": _ui.drawer.get_rect(),
		"stage_rect": _ui.stage_area.get_rect(), "nav_rect": _ui.spine.get_rect(),
	}


func set_viewport_bounds(vp_sz: Vector2) -> void:
	_viewport_bounds = vp_sz
	_reflow_layout()


func get_modal_rect() -> Rect2:
	return _ui.get_rect() if is_instance_valid(_ui) else Rect2()


func get_close_button() -> Button:
	return _ui.close_button


func get_active_tab() -> String:
	return _active_tab


func get_freeport_ui_metadata() -> Dictionary:
	return _ui.metadata()


func select_tab(tab_id: String) -> void:
	if tab_id == "palette":
		_face_tab = "features"
		tab_id = "face"
	if not TABS.has(tab_id) or (draft.mirror_mode and tab_id in ["race", "body"]):
		return
	_active_tab = tab_id
	if tab_id in ["face", "confirm"] and _show_outfit and not draft.get_studio_wardrobe().is_empty():
		# Validated clothing shells include the race's original head. Editing
		# and final review must display the player's actual custom face.
		set_preview_outfit_visible(false)
		_resume_fitting = true
	elif tab_id == "wardrobe" and _resume_fitting:
		set_preview_outfit_visible(true)
	set_preview_zoom("face" if tab_id == "face" else "full")
	_ui.refresh(true)


func select_face_tab(tab_id: String) -> void:
	if FACE_TABS.has(tab_id):
		_face_tab = tab_id
		select_tab("face")


func select_origin(id: String) -> Dictionary:
	return draft.set_background("originId", id)


func select_voice(id: String) -> Dictionary:
	return draft.set_background("voiceId", id)


func randomize_appearance() -> Dictionary:
	if _show_outfit and not draft.get_studio_wardrobe().is_empty():
		set_preview_outfit_visible(false)
	var result := draft.randomize_cosmetics()
	if bool(result.get("ok", false)):
		var f_keys := CosmeticsScript.OPTION3_FACE_SHAPES.keys()
		var h_keys := CosmeticsScript.OPTION3_HAIRSTYLES.keys()
		var b_keys := CosmeticsScript.OPTION3_BEARDS.keys()
		var br_keys := CosmeticsScript.OPTION3_EYEBROWS.keys()
		var e_keys := CosmeticsScript.OPTION3_EYE_SHAPES.keys()
		var n_keys := CosmeticsScript.OPTION3_NOSES.keys()
		var m_keys := CosmeticsScript.OPTION3_MOUTHS.keys()
		_option3_state["faceShapeId"] = str(f_keys[randi() % f_keys.size()])
		_option3_state["hairstyleId"] = str(h_keys[randi() % h_keys.size()])
		_option3_state["beardId"] = str(b_keys[randi() % b_keys.size()])
		_option3_state["eyebrowId"] = str(br_keys[randi() % br_keys.size()])
		_option3_state["eyeShapeId"] = str(e_keys[randi() % e_keys.size()])
		_option3_state["noseStyleId"] = str(n_keys[randi() % n_keys.size()])
		_option3_state["mouthStyleId"] = str(m_keys[randi() % m_keys.size()])
		var hpal: Dictionary = CosmeticsScript.OPTION3_HAIR_COLORS[randi() % CosmeticsScript.OPTION3_HAIR_COLORS.size()]
		_option3_state["hairColorId"] = str(hpal["id"])
		_option3_state["hairColorHex"] = str(hpal["base"])
		var ipal: Dictionary = CosmeticsScript.OPTION3_IRIS_COLORS[randi() % CosmeticsScript.OPTION3_IRIS_COLORS.size()]
		_option3_state["irisColorId"] = str(ipal["id"])
		_option3_state["eyeIrisHex"] = str(ipal["iris"])
		var lpal: Dictionary = CosmeticsScript.OPTION3_LIP_COLORS[randi() % CosmeticsScript.OPTION3_LIP_COLORS.size()]
		_option3_state["lipColorId"] = str(lpal["id"])
		_option3_state["lipColorHex"] = str(lpal["lip"])
		if _open:
			_ui.refresh()
			_sync_preview_rig()
	_handle_mutation_result(result, "已随机搭配面容、发型与颜色，可撤销")
	return result


func recommended_quick_start() -> Dictionary:
	if draft.mirror_mode:
		return {"ok": false, "code": "mirror_locked"}
	var reset := reset_to_default()
	if not reset.get("ok", false):
		return reset
	return confirm_changes()


func select_wardrobe_piece(slot: String, asset_id: String) -> Dictionary:
	var result := draft.set_studio_piece(slot, asset_id)
	_handle_mutation_result(result, "已更新试穿，背包和装备不受影响")
	if result.get("ok", false) and not asset_id.is_empty():
		set_preview_outfit_visible(true)
	return result


func set_wardrobe_dye(slot: String, channel: String, color: String) -> Dictionary:
	var result := draft.set_studio_dye(slot, channel, color)
	_handle_mutation_result(result, "已更新试穿染色")
	return result


func select_race(race_id: String) -> Dictionary:
	var res: Dictionary = draft.set_race(race_id)
	_handle_mutation_result(res, "已切换种族血统")
	return res


func select_fitted_body() -> Dictionary:
	var result := draft.use_fitted_body()
	_handle_mutation_result(result, "已切换到试衣体型，可撤销")
	return result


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
	if CosmeticsScript.OPTION3_FACE_SHAPES.has(face_id):
		_option3_state["faceShapeId"] = face_id
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "faceShapeId": face_id, "face_style": get_active_face_style()}
		_handle_mutation_result(res_o3, "已更换脸型")
		return res_o3
	var res: Dictionary = draft.set_face_preset(face_id)
	if bool(res.get("ok", false)):
		_option3_state["faceShapeId"] = str(CosmeticsScript.LEGACY_TO_OPT3_FACE.get(face_id, _option3_state["faceShapeId"]))
	elif CosmeticsScript.LEGACY_TO_OPT3_FACE.has(face_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_FACE[face_id])
		_option3_state["faceShapeId"] = mapped
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		res = {"ok": true, "faceShapeId": mapped, "face_style": get_active_face_style()}
	_handle_mutation_result(res, "已更换脸型")
	return res


func select_face_style(style_id: String) -> Dictionary:
	var clean := style_id.strip_edges().to_lower()
	if not FACE_STYLES.has(clean):
		var err_res := {"ok": false, "code": "invalid_face_style", "error": "invalid_face_style"}
		_handle_mutation_result(err_res, "")
		return err_res
	_active_face_style = clean
	if clean == DEFAULT_FACE_STYLE:
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "face_style": clean}
		_handle_mutation_result(res_o3, "已切换为 Option 3 精雕面容")
		return res_o3
	var res: Dictionary = draft.set_face_style(clean)
	_handle_mutation_result(res, "已切换面容风格")
	return res


func select_hairstyle(hair_id: String) -> Dictionary:
	if CosmeticsScript.OPTION3_HAIRSTYLES.has(hair_id):
		_option3_state["hairstyleId"] = hair_id
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "hairstyleId": hair_id}
		_handle_mutation_result(res_o3, "已更换发型")
		return res_o3
	var res: Dictionary = draft.set_hairstyle(hair_id)
	if bool(res.get("ok", false)):
		_option3_state["hairstyleId"] = str(CosmeticsScript.LEGACY_TO_OPT3_HAIR.get(hair_id, _option3_state["hairstyleId"]))
	elif CosmeticsScript.LEGACY_TO_OPT3_HAIR.has(hair_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_HAIR[hair_id])
		_option3_state["hairstyleId"] = mapped
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		res = {"ok": true, "hairstyleId": mapped}
	_handle_mutation_result(res, "已更换发型")
	return res


func select_eyebrow(brow_id: String) -> Dictionary:
	if CosmeticsScript.OPTION3_EYEBROWS.has(brow_id):
		_option3_state["eyebrowId"] = brow_id
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "eyebrowId": brow_id}
		_handle_mutation_result(res_o3, "已更换眉形")
		return res_o3
	var res: Dictionary = draft.set_eyebrow(brow_id)
	if bool(res.get("ok", false)):
		_option3_state["eyebrowId"] = str(CosmeticsScript.LEGACY_TO_OPT3_BROW.get(brow_id, _option3_state["eyebrowId"]))
	elif CosmeticsScript.LEGACY_TO_OPT3_BROW.has(brow_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_BROW[brow_id])
		_option3_state["eyebrowId"] = mapped
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		res = {"ok": true, "eyebrowId": mapped}
	_handle_mutation_result(res, "已更换眉形")
	return res


func select_beard(beard_id: Variant) -> Dictionary:
	var clean_b := "none" if beard_id == null else str(beard_id).strip_edges()
	if CosmeticsScript.OPTION3_BEARDS.has(clean_b) and (get_active_face_style() == DEFAULT_FACE_STYLE or clean_b != "none"):
		_option3_state["beardId"] = clean_b
		if clean_b == "none":
			draft.set_beard(null)
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "beardId": clean_b}
		_handle_mutation_result(res_o3, "已更新胡须")
		return res_o3
	var res: Dictionary = draft.set_beard(beard_id)
	if bool(res.get("ok", false)):
		_option3_state["beardId"] = str(CosmeticsScript.LEGACY_TO_OPT3_BEARD.get(clean_b, "none"))
	elif CosmeticsScript.LEGACY_TO_OPT3_BEARD.has(clean_b):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_BEARD[clean_b])
		_option3_state["beardId"] = mapped
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		res = {"ok": true, "beardId": mapped}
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


func select_eye_shape(eye_shape_id: String) -> Dictionary:
	if CosmeticsScript.OPTION3_EYE_SHAPES.has(eye_shape_id):
		_option3_state["eyeShapeId"] = eye_shape_id
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "eyeShapeId": eye_shape_id}
		_handle_mutation_result(res_o3, "已更换眼型")
		return res_o3
	var res: Dictionary = draft.set_eye_shape(eye_shape_id)
	if bool(res.get("ok", false)):
		_option3_state["eyeShapeId"] = str(CosmeticsScript.LEGACY_TO_OPT3_EYE.get(eye_shape_id, _option3_state["eyeShapeId"]))
	elif CosmeticsScript.LEGACY_TO_OPT3_EYE.has(eye_shape_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_EYE[eye_shape_id])
		_option3_state["eyeShapeId"] = mapped
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		res = {"ok": true, "eyeShapeId": mapped}
	_handle_mutation_result(res, "已更换眼型")
	return res


func select_eye_pupil_style(pupil_style: String) -> Dictionary:
	var res: Dictionary = draft.set_eye_pupil_style(pupil_style)
	_handle_mutation_result(res, "已更换瞳型")
	return res


func select_nose_style(nose_style_id: String) -> Dictionary:
	if CosmeticsScript.OPTION3_NOSES.has(nose_style_id):
		_option3_state["noseStyleId"] = nose_style_id
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "noseStyleId": nose_style_id}
		_handle_mutation_result(res_o3, "已更换鼻型")
		return res_o3
	var res: Dictionary = draft.set_nose_style(nose_style_id)
	if bool(res.get("ok", false)):
		_option3_state["noseStyleId"] = str(CosmeticsScript.LEGACY_TO_OPT3_NOSE.get(nose_style_id, _option3_state["noseStyleId"]))
	elif CosmeticsScript.LEGACY_TO_OPT3_NOSE.has(nose_style_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_NOSE[nose_style_id])
		_option3_state["noseStyleId"] = mapped
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		res = {"ok": true, "noseStyleId": mapped}
	_handle_mutation_result(res, "已更换鼻型")
	return res


func select_mouth_style(mouth_style_id: String) -> Dictionary:
	if CosmeticsScript.OPTION3_MOUTHS.has(mouth_style_id):
		_option3_state["mouthStyleId"] = mouth_style_id
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "mouthStyleId": mouth_style_id}
		_handle_mutation_result(res_o3, "已更换唇形")
		return res_o3
	var res: Dictionary = draft.set_mouth_style(mouth_style_id)
	if bool(res.get("ok", false)):
		_option3_state["mouthStyleId"] = str(CosmeticsScript.LEGACY_TO_OPT3_MOUTH.get(mouth_style_id, _option3_state["mouthStyleId"]))
	elif CosmeticsScript.LEGACY_TO_OPT3_MOUTH.has(mouth_style_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_MOUTH[mouth_style_id])
		_option3_state["mouthStyleId"] = mapped
		if _open:
			_ui.refresh()
			_sync_preview_rig()
		res = {"ok": true, "mouthStyleId": mapped}
	_handle_mutation_result(res, "已更换唇形")
	return res


func select_lip_color(hex_or_id: String) -> Dictionary:
	var clean := hex_or_id.strip_edges().to_lower()
	var matched := {}
	for entry: Dictionary in CosmeticsScript.OPTION3_LIP_COLORS:
		if str(entry["id"]) == clean or str(entry["lip"]).to_lower() == clean:
			matched = entry
			break
	if matched.is_empty():
		if clean.begins_with("#") and clean.length() == 7:
			_option3_state["lipColorHex"] = clean
		else:
			var bad := {"ok": false, "code": "invalid_lip_color", "error": "invalid_lip_color"}
			_handle_mutation_result(bad, "")
			return bad
	else:
		_option3_state["lipColorId"] = str(matched["id"])
		_option3_state["lipColorHex"] = str(matched["lip"])
	if _open:
		_ui.refresh()
		_sync_preview_rig()
	var ok_res := {"ok": true, "lipColorId": _option3_state["lipColorId"], "lipColorHex": _option3_state["lipColorHex"]}
	_handle_mutation_result(ok_res, "已更新唇色")
	return ok_res


func select_face_accessory(accessory_id: Variant) -> Dictionary:
	var res: Dictionary = draft.set_face_accessory(accessory_id)
	_handle_mutation_result(res, "已更新面饰")
	return res


func select_skin_color(hex_or_id: String) -> Dictionary:
	var res: Dictionary = draft.set_skin_color(hex_or_id)
	_handle_mutation_result(res, "已更新肤色")
	return res


func select_hair_color(hex_or_id: String) -> Dictionary:
	var key := hex_or_id.strip_edges().to_lower()
	for entry: Dictionary in CosmeticsScript.OPTION3_HAIR_COLORS:
		if str(entry["id"]) == key or str(entry["base"]).to_lower() == key:
			_option3_state["hairColorId"] = str(entry["id"])
			_option3_state["hairColorHex"] = str(entry["base"])
			var res_hex: Dictionary = draft.set_hair_color(str(entry["base"]))
			if not bool(res_hex.get("ok", false)) and _open:
				_ui.refresh()
				_sync_preview_rig()
			_handle_mutation_result({"ok": true, "hairColorId": entry["id"], "hairColorHex": entry["base"]}, "已更新发色")
			return {"ok": true, "hairColorId": entry["id"], "hairColorHex": entry["base"]}
	var res: Dictionary = draft.set_hair_color(hex_or_id)
	if bool(res.get("ok", false)):
		_option3_state["hairColorHex"] = str(draft.get_draft_recipe().get("hairColorHex", _option3_state["hairColorHex"]))
	_handle_mutation_result(res, "已更新发色")
	return res


func select_eye_iris_color(hex_or_id: String) -> Dictionary:
	var key := hex_or_id.strip_edges().to_lower()
	for entry: Dictionary in CosmeticsScript.OPTION3_IRIS_COLORS:
		if str(entry["id"]) == key or str(entry["iris"]).to_lower() == key:
			_option3_state["irisColorId"] = str(entry["id"])
			_option3_state["eyeIrisHex"] = str(entry["iris"])
			var res_hex: Dictionary = draft.set_eye_iris_color(str(entry["iris"]))
			if not bool(res_hex.get("ok", false)) and _open:
				_ui.refresh()
				_sync_preview_rig()
			_handle_mutation_result({"ok": true, "irisColorId": entry["id"], "eyeIrisHex": entry["iris"]}, "已更新瞳色")
			return {"ok": true, "irisColorId": entry["id"], "eyeIrisHex": entry["iris"]}
	var res: Dictionary = draft.set_eye_iris_color(hex_or_id)
	if bool(res.get("ok", false)):
		_option3_state["eyeIrisHex"] = str(draft.get_draft_recipe().get("eyeIrisHex", _option3_state["eyeIrisHex"]))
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
	if is_instance_valid(_stage):
		_preview_yaw_deg = rad_to_deg(_stage.snapshot().yaw)
	var change := delta_deg - _preview_yaw_deg if absolute else delta_deg
	_preview_yaw_deg = fposmod(_preview_yaw_deg + change, 360.0)
	if is_instance_valid(_stage):
		_stage.rotate_by(deg_to_rad(change))
	return _preview_yaw_deg


func set_preview_zoom(mode: String) -> void:
	if not ZOOMS.has(mode):
		return
	_preview_zoom_mode = mode
	if is_instance_valid(_stage):
		_stage.set_framing(mode)
	if is_instance_valid(_ui):
		_ui.sync_stage_controls()


func set_preview_lighting(id: String) -> bool:
	if not LIGHTS.has(id) or not is_instance_valid(_stage) or not _stage.set_lighting(id):
		return false
	_lighting = id
	_ui.sync_stage_controls()
	return true


func set_preview_outfit_visible(enabled: bool) -> void:
	if is_instance_valid(_stage) and not _stage.set_outfit_visible(enabled):
		_set_footer_status("这套服饰无法预览，请更换后重试", Tokens.STATUS_WARNING)
		return
	_show_outfit = enabled
	_resume_fitting = false
	_ui.sync_stage_controls()


func set_preview_pose(pose_id: String) -> Dictionary:
	var id: String = str(POSE_ALIASES.get(pose_id, pose_id))
	if not POSES.has(id) or not is_instance_valid(_stage) or not _stage.set_pose(id):
		return {"ok": false, "code": "invalid_pose"}
	_preview_pose_id = id
	if is_instance_valid(_ui):
		_ui.sync_stage_controls()
	return {"ok": true, "pose": id}


func set_preview_blink_stage(stage: int) -> Dictionary:
	_blink_stage = clampi(stage, 0, 3)
	_option3_state["blinkStage"] = _blink_stage
	var sample := FacialChannelsScript.sample_option3_expression(_expression, 0.0, float(_blink_stage) / 3.0)
	if is_instance_valid(_stage) and _stage.rig != null and _stage.rig.skeleton != null:
		FacialChannelsScript.apply_option3_expression_to_skeleton(_stage.rig.skeleton, sample)
		_stage.set("_facial_sample", sample)
	if _open and get_active_face_style() == DEFAULT_FACE_STYLE:
		_sync_preview_rig()
	return {"ok": true, "blink_stage": _blink_stage, "catchlight_occluded": bool(sample["catchlight_occluded"])}


func set_preview_expression(expr_id: String) -> Dictionary:
	var clean := expr_id.strip_edges().to_lower()
	if not EXPRESSIONS.has(clean):
		return {"ok": false, "code": "invalid_expression"}
	var applied := false
	var opt3_sample := FacialChannelsScript.sample_option3_expression(clean, 0.25, float(_blink_stage) / 3.0)
	if is_instance_valid(_stage):
		if StudioStage.EXPRESSION_CONFIG.has(clean):
			applied = _stage.set_expression(clean)
		else:
			_stage.set("_expression", clean)
			applied = true
		if _stage.rig != null and _stage.rig.skeleton != null:
			FacialChannelsScript.apply_option3_expression_to_skeleton(_stage.rig.skeleton, opt3_sample)
			_stage.set("_facial_sample", opt3_sample)
	if is_instance_valid(_external_assembler):
		var ext_rig := _external_assembler.get_avatar_rig()
		if ext_rig != null and ext_rig.skeleton != null:
			FacialChannelsScript.apply_option3_expression_to_skeleton(ext_rig.skeleton, opt3_sample)
			applied = true
	if not applied:
		return {"ok": false, "code": "expression_stage_unavailable"}
	_expression = clean
	_option3_state["expressionId"] = clean
	if _open and get_active_face_style() == DEFAULT_FACE_STYLE:
		_sync_preview_rig()
	if is_instance_valid(_ui):
		_ui.sync_stage_controls()
	return {"ok": true, "expression": clean, "sample": opt3_sample}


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
	if bool(res.get("ok", false)):
		_init_option3_from_recipe(draft.get_draft_recipe())
		if _open:
			_ui.refresh()
			_sync_preview_rig()
	_handle_mutation_result(res, "已恢复当前种族默认外观")
	return res


func cancel_changes() -> Dictionary:
	close_customizer(true)
	return {"ok": true, "recipe": draft.get_committed_recipe(), "committed_mutated": false, "actor_id": draft.actor_id, "revision": draft.committed_revision}


func confirm_changes(cmd_id: String = "") -> Dictionary:
	if not _open or _submitting:
		return {"ok": false, "code": "inactive_studio"}
	if not draft.mirror_identity_intact():
		_set_footer_status("魔镜不能改变种族、出身或体型", Tokens.STATUS_DANGER)
		return {"ok": false, "code": "mirror_locked"}
	var checked := draft.validate_recipe(draft.get_commit_recipe())
	if not checked.get("ok", false):
		_handle_mutation_result(checked, "")
		return checked
	_submitting = true
	var result: Dictionary
	if _commit_callback.is_valid():
		result = _commit_callback.call(draft, cmd_id)
		if result.get("ok", false) and result.get("recipe") is Dictionary:
			draft.begin_from_recipe(result.recipe, int(result.get("committed_revision", -1)))
	else:
		result = draft.commit(_bound_hub, cmd_id)
	if result.get("ok", false):
		confirmed.emit(result)
		close_customizer(false)
	else:
		_set_footer_status("未保存，请检查角色资料。%s" % str(result.get("error", result.get("code", ""))), Tokens.STATUS_DANGER)
	_submitting = false
	return result


func _on_draft_changed(snapshot: Dictionary) -> void:
	if _open:
		_ui.refresh()
		_sync_preview_rig()
	draft_updated.emit(snapshot)


func _set_footer_status(msg: String, col: Color) -> void:
	if is_instance_valid(_ui):
		_ui.status.text = msg
		_ui.status.tooltip_text = msg
		_ui.status.add_theme_color_override("font_color", col)


func _handle_mutation_result(res: Dictionary, ok_msg: String) -> void:
	if not _preview_error.is_empty():
		_set_footer_status(_preview_error, Tokens.STATUS_WARNING)
	elif bool(res.get("ok", false)):
		_set_footer_status(ok_msg, Tokens.SALT)
	else:
		_set_footer_status("参数被拒绝: %s" % str(res.get("error", res.get("code", "invalid"))), Tokens.STATUS_DANGER)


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


func _sync_preview_rig(force_wardrobe := false) -> void:
	if is_instance_valid(_stage):
		var preview := draft.get_draft_recipe()
		preview["faceStyle"] = get_active_face_style()
		preview["expressionId"] = _expression
		preview["blinkStage"] = _blink_stage
		preview["lipColorHex"] = str(_option3_state.get("lipColorHex", "#c9886a"))
		preview["option3Presets"] = _option3_state.duplicate(true)
		if get_active_face_style() == DEFAULT_FACE_STYLE:
			var hpal := CosmeticsScript.find_option3_hair_color(str(_option3_state.get("hairColorId", "chestnut_warm")))
			preview["hairColorHex"] = str(_option3_state.get("hairColorHex", hpal["base"]))
			var ipal := CosmeticsScript.find_option3_iris_color(str(_option3_state.get("irisColorId", "sapphire_blue")))
			preview["eyeIrisHex"] = str(_option3_state.get("eyeIrisHex", ipal["iris"]))
		preview["buildId"] = draft.draft_build_id
		preview["wardrobe"] = draft.get_studio_wardrobe()
		var applied := _stage.apply_recipe(preview)
		_preview_error = ""
		if not applied.get("ok", false):
			_preview_error = "当前外观无法预览，请换一个选项或撤销"
		elif not _stage.set_outfit_visible(_show_outfit) or not _stage.set_helmet_hidden(not draft.preview_wardrobe.get("hat_visible", true)):
			_preview_error = "这套服饰无法预览，请更换后重试"
		if not _preview_error.is_empty():
			_set_footer_status(_preview_error, Tokens.STATUS_WARNING)
	if is_instance_valid(_external_assembler):
		_sync_external_preview(force_wardrobe)


# Compatibility path for pre-existing, caller-owned preview assemblers only.
func _sync_external_preview(force_wardrobe: bool = false) -> void:
	if draft == null:
		return
	var asm: CharacterAssembler = get_preview_assembler()
	var rig: AvatarRig = get_preview_rig()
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

	var acc_v: Variant = rec.get("faceAccessoryId", null)
	if acc_v == null or str(acc_v).is_empty():
		rig.detach_modular_part("face_accessory", true)
	else:
		var an := Node3D.new()
		an.name = "FaceAcc_" + str(acc_v)
		var ami := MeshInstance3D.new()
		ami.mesh = _make_sculpted_shell_mesh(0.038, 0.022, 0.014, 6)
		ami.set_meta("palette_channel", "cloth_accent")
		an.add_child(ami)
		rig.attach_modular_part("face_accessory", an, "head.face")

	rig.set_meta("preview_eye_shape_id", str(rec.get("eyeShapeId", "almond_neutral_01")))
	rig.set_meta("preview_eye_pupil_style", str(rec.get("eyePupilStyle", "round")))
	rig.set_meta("preview_nose_style_id", str(rec.get("noseStyleId", "straight_classic_01")))
	rig.set_meta("preview_mouth_style_id", str(rec.get("mouthStyleId", "balanced_neutral_01")))
	rig.set_meta("preview_face_accessory_id", "" if acc_v == null else str(acc_v))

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
